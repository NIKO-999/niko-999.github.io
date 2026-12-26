"""the site's pictures out of the raw captures: python prep.py <raw> <site/img>.  The home screen loses the cards that lift off it, so that they really leave a gap."""
import sys, json, os, re
from PIL import Image, ImageDraw, ImageChops
R, O = sys.argv[1] + '/', sys.argv[2] + '/'; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../'); os.makedirs(O, exist_ok=True)
def rnd(im, r):
    k = 4; m = Image.new('L', (im.width * k, im.height * k)); ImageDraw.Draw(m).rounded_rectangle([0, 0, im.width * k - 1, im.height * k - 1], r * k, fill=255); im = im.convert('RGBA'); im.putalpha(m.resize(im.size, 1)); return im
def rim(im, r):
    """glass that catches the light: a pale edge along the top and a warm one round the foot, and the face a shade up from the black behind it"""
    k = 4; W, H = im.size; a = im.getchannel('A'); g = Image.new('RGB', (1, H)); g.putdata([(round(30 - 12 * y / H), round(25 - 11 * y / H), round(25 - 11 * y / H)) for y in range(H)]); o = ImageChops.lighter(im.convert('RGB'), g.resize((W, H)))
    m = Image.new('L', (W * k, H * k)); ImageDraw.Draw(m).rounded_rectangle([k, k, W * k - 1 - k, H * k - 1 - k], r * k, outline=255, width=round(2.6 * k)); m = m.resize((W, H), 1); f = Image.new('L', (1, H)); f.putdata([round(255 * max(.30, .85 - 1.5 * y / H, .55 * (y / H) ** 3)) for y in range(H)]); c = Image.new('RGB', (1, H)); c.putdata([(255, round(226 - 90 * y / H), round(205 - 130 * y / H)) for y in range(H)])
    o.paste(c.resize((W, H)), (0, 0), ImageChops.multiply(m, f.resize((W, H)))); o.putalpha(a); return o
B = json.load(open(R + 'box.json'))['home']; h = Image.open(R + 'home.png').convert('RGB'); d = ImageDraw.Draw(h); bg = h.getpixel((20, 1000))
for i, b in enumerate(B):
    x, y, w, q = [v * 3 for v in b[:4]]; rim(rnd(h.crop((round(x), round(y), round(x + w), round(y + q))), 66), 66).save(O + f'h{i}.webp', quality=92, method=6); d.rectangle([x - 3, y - 3, x + w + 3, y + q + 3], fill=bg)
f = Image.new('RGB', (1206, 2609), bg); f.paste(h, (0, 0)); f.resize((904, 1956), 1).save(O + 'home.webp', quality=90, method=6)
for n in ('e0', 'e1', 'e2', 'f0', 'f1', 'f2', 'm0', 'm1', 'm2'):
    im = Image.open(R + n + '.png').convert('RGB').crop((0, 0, 1086, 783)); rnd(im, 54).save(O + n + '.webp', quality=90, method=6); print(n, im.size)
q = Image.open(R + 'e2.png').convert('RGB'); X, Y = round(q.width * .901), round(q.height * .548); q.crop((X - 62, Y - 62, X + 62, Y + 62)).save(O + 'tick.webp', quality=92)   # a pressed tick, for the last set: the app folds the card up before anybody can photograph it
for n in ('Glow', 'Bars', 'Notebook', 'Light', 'Sticky', 'Receipt', 'Half'): Image.open(R + 'ph-' + n + '.png').convert('RGB').resize((600, 1067), 1).save(O + 'p-' + n.lower() + '.webp', quality=84, method=6)
M = 'st52 sq11 v5m fb7 stormc drakefire leviathan sq5 v1m rp500k sq6 fb4 atlas wo365 sq8 sets20k rp100k dawn'.split(); t = open(ROOT + 'lift/index.html').read(); W = []
KG = {'sq5': 200, 'sq6': 180, 'sq8': 240, 'sq11': 300, 'fb4': 140, 'fb7': 200}
for m in M:
    pass   # the pictures themselves are medals.py's
    if m in KG: W.append([m, f"{KG[m]} kg {'squat' if m[0] == 's' else 'bench'}", f"{'Squat' if m[0] == 's' else 'Bench'} {KG[m]} kilos for a rep."]); continue
    q = re.search(r"\['" + m + r"', '((?:[^'\\]|\\.)*)', '\w+', '((?:[^'\\]|\\.)*)'", t); W.append([m, q[1].replace("\\'", '’'), q[2].replace("\\'", '’')])
S = []
for q in json.load(open(R + 'box.json'))['say']['ppl']['w']:
    S.append({'d': q[2], 'n': 'Rest', 'm': 'Day off'} if q[0] == 'Rest' else {'d': q[2], 'n': q[0][:-2], 'm': q[1], 'x': [[q[i], q[i + 1]] for i in range(4, len(q) - 1, 2)]})
i = t.index('var CY_ONE = {'); j = t.index('};', t.index('var CY_TWO = {')); C = t[i:j + 2]
open(O + '../words.js', 'w').write('/* the app\'s own words, copied by prep.py: do not edit */\n' + C.replace('\nvar CY_TWO', '\nvar CY_TWO') + '\nwindow.MED=' + json.dumps(W, ensure_ascii=False) + ';\nwindow.SPLIT=' + json.dumps(S, ensure_ascii=False) + ';\n'); print(len(W), 'medals', len(S), 'days')
