# Builds offart.json: card name -> the official picture URL on the publisher's own card database.
# Only links are stored here, never the pictures themselves.
import json, urllib.request
out = {}
for off in range(0, 3000, 100):
    req = urllib.request.Request(f'https://api.netdeck.gg/api/cards/cyberpunk?limit=100&offset={off}', headers={'User-Agent': 'deck-choom-build'})
    j = json.load(urllib.request.urlopen(req, timeout=60))
    arr = j if isinstance(j, list) else next((j[k] for k in ('data', 'results', 'cards', 'items') if isinstance(j.get(k), list)), [])
    for o in arr:
        # the plain source link is refused by the picture server, so use the signed link (it expires, hence the frequent refresh)
        u = o.get('image_url') or o.get('thumbnail_url') or o.get('source_image_url')
        n = o.get('display_name') or (o['name'] + (': ' + o['subname'] if o.get('subname') else ''))
        if u and n and n not in out:
            out[n] = u
    if len(arr) < 100:
        break
if len(out) < 50:
    raise SystemExit(f'only {len(out)} cards found, keeping the old file')
json.dump(out, open('offart.json', 'w'), ensure_ascii=False, indent=0, sort_keys=True)
import re, time
ex = [int(m.group(1)) for u in out.values() for m in [re.search(r'Expires=(\d+)', u)] if m]
print(len(out), 'cards; links expire in', round((min(ex) - time.time()) / 3600, 1) if ex else 'never', 'hours')
