"""Copy BLACKWALL's published brain (Firestore blackwall/brain) into blackwall.json,
so every copy of the app can take lessons from it: the phone app when signed out,
and the Claude version, which ships this file beside its page.
Needs the Firestore rule `allow read: if true` on /blackwall/brain (see firestore.rules)."""
import json, re, urllib.request, sys, os
cfg = open('firebase-config.js').read()
key = re.search(r'apiKey:"([^"]+)"', cfg).group(1)
pid = re.search(r'projectId:"([^"]+)"', cfg).group(1)
url = f'https://firestore.googleapis.com/v1/projects/{pid}/databases/(default)/documents/blackwall/brain?key={key}'
# Send the site as Referer, so this still works if the API key is restricted to the site's address.
H = {'Referer': 'https://marcuush.github.io/'}
# With App Check enforced, trade the debug token (repository secret) for an App Check token.
dbg = os.environ.get('FIREBASE_APPCHECK_DEBUG_TOKEN', '').strip()
if dbg:
    app = re.search(r'appId:"([^"]+)"', cfg).group(1)
    try:
        req = urllib.request.Request(f'https://firebaseappcheck.googleapis.com/v1/projects/{pid}/apps/{app}:exchangeDebugToken?key={key}',
                                     data=json.dumps({'debugToken': dbg}).encode(), headers={**H, 'Content-Type': 'application/json'})
        with urllib.request.urlopen(req, timeout=30) as r:
            H['X-Firebase-AppCheck'] = json.load(r)['token']
    except Exception as e:
        print('App Check debug token exchange failed:', e)
try:
    with urllib.request.urlopen(urllib.request.Request(url, headers=H), timeout=30) as r:
        doc = json.load(r)
except Exception as e:
    print('No BLACKWALL brain readable yet:', e); sys.exit(0)
f = doc.get('fields', {})
def val(x):
    if not x: return None
    for k in ('stringValue', 'integerValue', 'doubleValue'):
        if k in x: return x[k]
    return None
W = val(f.get('W'))
if not isinstance(W, str) or len(W) > 150000:
    print('BLACKWALL brain missing or too big'); sys.exit(0)
json.loads(W)  # must be valid JSON
out = {'W': W, 'kept': int(val(f.get('kept')) or 0), 'games': int(float(val(f.get('games')) or 0)), 'at': int(float(val(f.get('at')) or 0)), 'v': 1}
old = None
if os.path.exists('blackwall.json'):
    try: old = json.load(open('blackwall.json'))
    except Exception: pass
if old and old.get('W') == out['W'] and old.get('kept') == out['kept']:
    print('BLACKWALL unchanged at V', out['kept'] + 1); sys.exit(0)
json.dump(out, open('blackwall.json', 'w'), separators=(',', ':'))
print('BLACKWALL V', out['kept'] + 1, 'saved')
