"""the site's pictures out of the raw captures: python prep.py <raw> <site/img>.  The home screen loses the cards that lift off it, so that they really leave a gap."""
import sys, json, os, re
from PIL import Image, ImageDraw, ImageFont
R, O = sys.argv[1] + '/', sys.argv[2] + '/'; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../'); os.makedirs(O, exist_ok=True)
def rnd(im, r):
    k = 4; m = Image.new('L', (im.width * k, im.height * k)); ImageDraw.Draw(m).rounded_rectangle([0, 0, im.width * k - 1, im.height * k - 1], r * k, fill=255); im = im.convert('RGBA'); im.putalpha(m.resize(im.size, 1)); return im
B = json.load(open(R + 'box.json'))['home']; h = Image.open(R + 'home.png').convert('RGB'); d = ImageDraw.Draw(h); bg = h.getpixel((20, 1000))
for i, b in enumerate(B):
    x, y, w, q = [v * 3 for v in b[:4]]; rnd(h.crop((round(x), round(y), round(x + w), round(y + q))), 66).save(O + f'h{i}.webp', quality=92, method=6); d.rectangle([x - 3, y - 3, x + w + 3, y + q + 3], fill=bg)
f = Image.new('RGB', (1206, 2609), bg); f.paste(h, (0, 0)); f.resize((904, 1956), 1).save(O + 'home.webp', quality=90, method=6)
for n in ('e0', 'e1', 'e2', 'f0', 'f1', 'f2'):
    im = Image.open(R + n + '.png').convert('RGB'); rnd(im, 54).save(O + n + '.webp', quality=90, method=6); print(n, im.size)
M = 'st52 sq11 v5m fb7 stormc drakefire leviathan sq5 v1m rp500k sq6 fb4 atlas wo365 sq8 sets20k rp100k dawn'.split(); t = open(ROOT + 'lift/index.html').read(); W = []
KG = {'sq5': 200, 'sq6': 180, 'sq8': 240, 'sq11': 300, 'fb4': 140, 'fb7': 200}
for m in M:
    im = Image.open(ROOT + 'lift/bd/' + m + '.webp'); im.save(O + 'm-' + m + '.webp')
    if m in KG: W.append([m, f"{KG[m]} kg {'squat' if m[0] == 's' else 'bench'}", f"{'Squat' if m[0] == 's' else 'Bench'} {KG[m]} kilos for a rep."]); continue
    q = re.search(r"\['" + m + r"', '((?:[^'\\]|\\.)*)', '\w+', '((?:[^'\\]|\\.)*)'", t); W.append([m, q[1].replace("\\'", '’'), q[2].replace("\\'", '’')])
S = []
for q in json.load(open(R + 'box.json'))['say']['ppl']['w']:
    S.append({'d': q[2], 'n': 'Rest', 'm': 'Day off'} if q[0] == 'Rest' else {'d': q[2], 'n': q[0][:-2], 'm': q[1], 'x': [[q[i], q[i + 1]] for i in range(4, len(q) - 1, 2)]})
i = t.index('var CY_ONE = {'); j = t.index('};', t.index('var CY_TWO = {')); C = t[i:j + 2]
open(O + '../words.js', 'w').write('/* the app\'s own words, copied by prep.py: do not edit */\n' + C.replace('\nvar CY_TWO', '\nvar CY_TWO') + '\nwindow.MED=' + json.dumps(W, ensure_ascii=False) + ';\nwindow.SPLIT=' + json.dumps(S, ensure_ascii=False) + ';\n'); print(len(W), 'medals', len(S), 'days')
