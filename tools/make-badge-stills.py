#!/usr/bin/env python3
"""Turns the pictures tools/badge-stills-render.js collected into the files the shelf shows.

THE SHELF DRAWS NOTHING ON THE PHONE. Every badge's picture is made here, with the same code that draws
the badge when it is opened, and shipped as lift/bd/<id>.webp (earned) and <id>-l.webp (locked). Drawing
them on each phone, one at a time with the page let go between, left the shelf full of blank discs for a
while, and the blank ones all looked alike until you opened one. Run after any change to a badge's art or
look, bump BD_VER and the ?v= below, and commit lift/bd/.

  1. start a static server on :8977 in the repo root
  2. node tools/badge-stills-render.js earned ; node tools/badge-stills-render.js locked   (writes sweep/*.json)
  3. python3 tools/make-badge-stills.py <dir holding earned.json and locked.json>

A lift figure (BD_LIFTID in BD_SCENE) says its weight on it, so there is one in pounds as well: render again with
UNIT=lb and run this with UNIT=lb, which writes <id>-lb.webp and <id>-lb-l.webp and leaves the list alone.
"""
import base64, io, json, os, re, sys
from multiprocessing import Pool
from PIL import Image

src = sys.argv[1]
root = os.path.join(os.path.dirname(__file__), '..', 'lift')
out = os.path.join(root, 'bd')
os.makedirs(out, exist_ok=True)
ids = []
# the crystals are kept larger (SIZE=420 QUALITY=88, drawn with BIG=1): they are all fine edges
SIZE = int(os.environ.get('SIZE', 300))
lb = '-lb' if os.environ.get('UNIT') == 'lb' else ''
def one(q):
    u, to = q
    im = Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert('RGBA').resize((SIZE, SIZE), Image.LANCZOS)
    im.save(to, 'WEBP', quality=int(os.environ.get('QUALITY', 82)), method=4)


todo = []
for mode, suffix in (('earned', ''), ('locked', '-l')):
    for k, u, *_ in json.load(open(os.path.join(src, mode + '.json'))):
        if not u:
            continue
        todo.append((u, os.path.join(out, k + lb + suffix + '.webp')))
        if suffix == '':
            ids.append(k)
# several at once: a few hundred one after another is a quarter of an hour
with Pool(4) as pool:
    pool.map(one, todo)
if lb:
    print(len(ids), 'in pounds')
    sys.exit()
p = os.path.join(root, 'index.html')
s = open(p).read()
# MERGE=1 keeps the ids already on the list, for a run over a few new badges (ONLY=<regex> on the render)
if os.environ.get('MERGE'):
    m = re.search(r"/\*BD_STATIC\*/(\[[^\]]*\])/\*END\*/", s)
    ids = sorted(set(ids) | set(json.loads(m.group(1))))
ids.sort()
s = re.sub(r"/\*BD_STATIC\*/\[[^\]]*\]/\*END\*/", "/*BD_STATIC*/" + json.dumps(ids, separators=(',', ':')) + "/*END*/", s)
open(p, 'w').write(s)
print(len(ids), 'badges,', sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out)) // 1024, 'KB')
