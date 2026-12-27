"""The park's rendered pictures, made the size of the film and deepened a little, and the facts the page needs to line up with them (park.json).
     python3 grade.py OUT_IMG FOLDER...      a picture found in more than one folder is taken from the first. An opening frame is named for its second (02.0000.png), the rest for their shot (rungs-04.0000.png)"""
import sys, os, re, glob, json, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageFilter
OUT, DIRS = sys.argv[1], sys.argv[2:]; os.makedirs(OUT + '/park', exist_ok=True)
def grade(im):
    a = np.asarray(im).astype(np.float32) / 255; a = a + (a * a * (3 - 2 * a) - a) * .30; l = (a * [.2126, .7152, .0722]).sum(2, keepdims=True); a = l + (a - l) * 1.06
    a += (np.random.default_rng(1).random(a.shape[:2] + (1,)) - .5) * .008      # a hair of noise, or a smooth sky comes out in bands
    return Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))
def one(q):
    f, o = q; im = Image.open(f).convert('RGB'); up = im.width < 1080; im = im.resize((1080, 1920), Image.LANCZOS)
    if up and im.width / Image.open(f).width < 1.6: im = im.filter(ImageFilter.UnsharpMask(1.6, 45, 2))
    grade(im).save(o, quality=94, subsampling=0); return o
if __name__ == '__main__':
    done, jobs, have = set(), [], []
    for d in DIRS:
        for f in sorted(glob.glob(d + '/*.png')):
            b = os.path.basename(f)[:-4]; b = b if '-' in b else 'open-%03d' % round(float(b) * 30)
            if b in done: continue
            done.add(b); o = f'{OUT}/park/{b}.jpg'; have.append(b)
            if not os.path.exists(o) or os.path.getmtime(o) < os.path.getmtime(f) or Image.open(f).width >= 648 and os.environ.get('AGAIN'): jobs.append((f, o))
    with ProcessPoolExecutor(3) as X: list(X.map(one, jobs))
    P = {'eye': [0, -5.7, 1.30], 'aim': [0, 0, 1.86], 'fov': 46, 's': 1.04, 'zc': 1.19, 'have': [h for h in have if h.startswith('open')]}
    logs = ''.join(open(l).read() for d in DIRS for l in glob.glob(d + '*.log') + glob.glob(d + '/*.log'))
    P['posts'] = json.loads(re.search(r'FRAME 4\.0 \S+ (\[\[.*?\]\])', logs)[1]); r = json.loads(re.search(r'FRAME 0\.0 \S+ (\[(?:\[[\d., -]+\](?:, )?){12}\])', logs)[1]); P['rungs'] = [[r[2 * i][0], r[2 * i][1], r[2 * i + 1][0]] for i in range(6)]
    json.dump(P, open(OUT + '/park.json', 'w')); print(len(jobs), 'made,', len(have), 'in all'); print(P['posts'], P['rungs'])
