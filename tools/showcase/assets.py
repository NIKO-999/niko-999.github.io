"""EVERY PICTURE THE PAGE USES, small enough for a phone: DIR=work python3 assets.py site-folder
   It wants raw/, ph/, gym-T.png, gym-W.png, wt/ in DIR (see make.sh)."""
import os, sys, shutil, numpy as np
from PIL import Image, ImageFilter
D = os.environ.get('DIR', '.'); OUT = os.path.join(sys.argv[1], 'img'); R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); os.makedirs(OUT, exist_ok=True)
def save(im, n, q=80): im.save(os.path.join(OUT, n + '.webp'), quality=q, method=6, alpha_quality=90)
def fit(im, w): return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
raw = lambda n: Image.open(f'{D}/raw/{n}.png').convert('RGB'); bar = Image.open(f'{D}/raw/bar-dark.png').convert('RGBA')
# phones, standing on nothing
for n in 'mythics blank'.split(): save(fit(Image.open(f'{D}/ph/{n}.png'), 720), 'p-' + n, 82)
# screens with the iPhone's own top line on them, for the phones the page moves itself
def scr(im, w=603):
    im = im.convert('RGBA'); im.alpha_composite(bar.resize(im.size)); return im.convert('RGB').crop((0, 0, im.width, round(im.width * 2.163))).resize((w, round(w * 2.163)), Image.LANCZOS)
for n in 'home coach plans trend cycle friends'.split(): save(scr(raw(n)), 's-' + n, 84)
# THE PIECES that are not a film: the plans' posters, the Watch, the month's story, the dial, and what stands beside the phone at the top
import json; P3 = lambda im, b: im.crop([round(v * 3) for v in b]); F = f'{D}/film/'
for i in range(16): p = Image.open(f'{D}/raw/poster/{i}.png').convert('RGB'); save(fit(p.crop((0, 0, p.width, round(p.width * 1.585))), 520), f'po-{i}', 80)
W = [Image.open(f'{D}/wt/b-{n}.png').convert('RGBA') for n in 'set rest ready done'.split()]; b = W[0].getbbox(); [save(fit(w.crop(b), 900), 'w-' + n, 84) for w, n in zip(W, 'set rest ready done'.split())]
# and the same Watch with only the time on it, so a face can go out before the next comes in and the Watch never dims: wherever the four differ is put out
A = np.stack([np.asarray(w.crop(b)) for w in W]).astype(int); lo = A[..., :3].min(0); d = (A[..., :3].max(0) - lo).max(-1); e = Image.fromarray(((d > 14) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.GaussianBlur(3)); m = np.asarray(e)[..., None] / 255; h, w = d.shape; q = np.s_[h // 5:h * 9 // 10, w // 10:w * 4 // 5]; ink = np.median(lo[q][d[q] < 3], 0); save(fit(Image.fromarray(np.dstack([lo * (1 - m) + ink * m, A[0, ..., 3]]).astype(np.uint8)), 900), 'w-blank', 84)
for n in 'open wk cal track tm prog pr'.split(): save(fit(raw('story/' + n).crop((0, 190, 1080, 1720)), 720), 'st-' + n, 84)
# the dial is on a card in the app and stands by itself here, so the card's grey is taken down to the page's black
r = json.load(open(F + 'dial.json')); im = Image.open(F + 'dial.png').convert('RGB'); a = np.asarray(P3(im, (r['x'] - 8, r['y'] - 8, r['x'] + r['width'] + 8, r['y'] + r['height'] + 8))).astype(np.float32); g = a[6:12, 6:12].mean((0, 1)); black = lambda a: Image.fromarray(np.clip((a - g - 3) * 255 / (252 - g), 0, 255).astype(np.uint8)); save(black(a), 'dial', 90)
save(black(np.asarray(P3(im, (76, r['y'] + r['height'] + 10, 326, r['y'] + r['height'] + 34))).astype(np.float32)), 'dial-key', 90)
save(fit(raw('sets').crop((0, 0, 1110, 1150)), 900), 'sets', 86); save(fit(raw('card-set'), 1000), 'card-set', 88); save(fit(raw('story/prog').crop((36, 640, 1044, 1590)), 1000), 'grow', 88)
save(scr(raw('describe-0'), 520), 'say', 80); im = raw('describe-2'); save(fit(im.crop((0, 100 * 3, im.width, im.height)), 520), 'say-week', 80); [save(fit(im.crop((0, 100 * 3, im.width, im.height)), 520), f'say-day-{k}', 80) for k, im in enumerate(raw(f'describe-day-{k}') for k in range(3))]
for n in 'glow half huge receipt light bars'.split(): save(fit(Image.open(f'{D}/raw/photo/{n}.png').convert('RGB'), 540), 'f-' + n, 82)
save(Image.open(f'{R}/solva/img/icon-ember.webp').convert('RGB').resize((180, 180), Image.LANCZOS), 'i-ember', 88)
# the gym: the wall taken down so the light is in the ring and not all over the page, and the ring's own light kept apart so it can breathe
def gym(f, n, w, cx, cy, rr, fl):
    a = np.asarray(Image.open(f).convert('RGB').resize((w, round(w * Image.open(f).height / Image.open(f).width)), Image.LANCZOS)).astype(np.float32) / 255; H, W = a.shape[:2]
    l = a.max(2, keepdims=True); k = np.clip(l, 1e-4, 1); y, x = np.mgrid[0:H, 0:W]; ex = 1.62 - .66 * np.clip((y / H - fl) / .06, 0, 1)[..., None]; g = np.where(k < .82, .82 * (k / .82) ** ex, k); a = a * g / k   # the plates and the floor keep theirs
    v = 1 - .42 * np.clip(np.hypot((x / W - .5) * 1.5, (y / H - .47) * 1.25) - .45, 0, 1)[..., None]; a = np.clip(a * v, 0, 1); im = Image.fromarray((a * 255).astype(np.uint8)); save(im, n, 82)
    d = np.hypot(x - cx * W, y - cy * H); ring = np.exp(-((d - rr * W) / (W * .030)) ** 2) * .55 + np.exp(-((d - rr * W) / (W * .085)) ** 2) * .32; ang = np.degrees(np.arctan2(x - cx * W, -(y - cy * H))); on = np.clip(1 - np.maximum(np.abs((ang + 33 + 180) % 360 - 180) - 88, 0) / 26, .12, 1)
    al = (np.clip(ring * on, 0, 1) * 255).astype(np.uint8); hot = np.exp(-((d - rr * W) / (W * .011)) ** 2); L = Image.merge('RGBA', [Image.fromarray((c + (w_ - c) * hot).astype(np.uint8)) for c, w_ in ((255, 255), (122, 238), (66, 224))] + [Image.fromarray(al)])   # white in the tube, ember round it
    save(fit(L, w // 3), n + '-light', 80)
gym(f'{D}/gym-T.png', 'gym-t', 1080, .4986, .491, .4347, .82); gym(f'{D}/gym-W.png', 'gym-w', 1760, .5, .4735, .157, .74)
print(sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) // 1024, 'KB', len(os.listdir(OUT)))
