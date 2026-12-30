"""the site's medals from the app's own renderer, larger than the shelf's 300: python medals.py <earned.json> <site/img>
     OUT_DIR=<dir> ONLY='^(st52|sq11|...)$' node tools/badge-stills-render.js earned     (a server on :8977 first)"""
import sys, json, base64, io
from PIL import Image
for k, u, *_ in json.load(open(sys.argv[1])):
    if not u:
        print('none', k)
        continue
    im = Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert('RGBA')
    n = min(560, im.width)
    im.resize((n, n), Image.LANCZOS).save(f'{sys.argv[2]}/m-{k}.webp', quality=84, method=6)
    print(k, im.size, end='  ')
