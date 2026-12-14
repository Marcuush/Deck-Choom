# Builds offart.json: card name -> the official picture URL on the publisher's own card database.
# Only links are stored here, never the pictures themselves.
import json, urllib.request
out = {}
for off in range(0, 3000, 100):
    req = urllib.request.Request(f'https://api.netdeck.gg/api/cards/cyberpunk?limit=100&offset={off}', headers={'User-Agent': 'deck-choom-build'})
    j = json.load(urllib.request.urlopen(req, timeout=60))
    arr = j if isinstance(j, list) else next((j[k] for k in ('data', 'results', 'cards', 'items') if isinstance(j.get(k), list)), [])
    for o in arr:
        u = o.get('source_image_url') or o.get('image_url') or o.get('thumbnail_url')
        n = o.get('display_name') or (o['name'] + (': ' + o['subname'] if o.get('subname') else ''))
        if u and n and n not in out:
            out[n] = u.split('?')[0] if o.get('source_image_url') else u
    if len(arr) < 100:
        break
if len(out) < 50:
    raise SystemExit(f'only {len(out)} cards found, keeping the old file')
json.dump(out, open('offart.json', 'w'), ensure_ascii=False, indent=0, sort_keys=True)
print(len(out), 'cards')
