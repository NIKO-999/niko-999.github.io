"""EVERY PICTURE THE PAGE USES, small enough for a phone: DIR=work python3 assets.py site-folder
   It wants raw/, ph/, gym-T.png, gym-W.png, watch-front.png and watch-back.png in DIR (see make.sh)."""
import os, sys, shutil, numpy as np
from PIL import Image, ImageFilter
D = os.environ.get('DIR', '.'); OUT = os.path.join(sys.argv[1], 'img'); R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); os.makedirs(OUT, exist_ok=True)
def save(im, n, q=80): im.save(os.path.join(OUT, n + '.webp'), quality=q, method=6, alpha_quality=90)
def fit(im, w): return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
raw = lambda n: Image.open(f'{D}/raw/{n}.png').convert('RGB'); bar = Image.open(f'{D}/raw/bar-dark.png').convert('RGBA')
# phones, standing on nothing
for n in 'home coach trend plans cal month-pr friend cycle mythics blank blank-l'.split(): save(fit(Image.open(f'{D}/ph/{n}.png'), 720), 'p-' + n, 82)
for n in ('front', 'back'): save(fit(Image.open(f'{D}/watch-{n}.png').convert('RGBA'), 760), 'w-' + n, 82)
# screens with the iPhone's own top line on them, for the phones the page moves itself
def scr(im, w=603):
    im = im.convert('RGBA'); im.alpha_composite(bar.resize(im.size)); return im.convert('RGB').crop((0, 0, im.width, round(im.width * 2.163))).resize((w, round(w * 2.163)), Image.LANCZOS)
for n in 'home coach plans trend cycle friends'.split(): save(scr(raw(n)), 's-' + n, 84)
# one card off a screen, big enough to read: [screen, left, top, right, bottom] in points, or the card as screens.js cut it
for n, b in {'graph': (0, 482, 402, 868), 'plan': (0, 140, 402, 454), 'cyclelog': (0, 184, 402, 664)}.items(): save(fit(raw(n).crop([v * 3 for v in b]), 760), 'card-' + n, 86)
for n in 'set streak ring'.split(): save(fit(raw('card-' + n), 760), 'card-' + n, 86)
save(fit(raw('month-track').crop([v * 3 for v in (52, 236, 350, 560)]), 760), 'card-month', 86)
save(scr(raw('describe-0'), 520), 'say', 80); im = raw('describe-2'); save(fit(im.crop((0, 100 * 3, im.width, im.height)), 520), 'say-week', 80)
for k in 'gold violet teal green pink graphite chocolate'.split(): save(scr(raw(f'skin/{k}/plans'), 480), 'c-' + k, 80)
save(scr(raw('plans'), 480), 'c-ember', 80)
for n in 'glow half huge receipt light bars'.split(): save(fit(Image.open(f'{D}/raw/photo/{n}.png').convert('RGB'), 540), 'f-' + n, 82)
for k in 'ember gold violet teal green pink graphite chocolate'.split(): save(Image.open(f'{R}/solva/img/icon-{k}.webp').convert('RGB').resize((180, 180), Image.LANCZOS), 'i-' + k, 88)
# the gym: the wall taken down so the light is in the ring and not all over the page, and the ring's own light kept apart so it can breathe
def gym(f, n, w, cx, cy, rr, fl):
    a = np.asarray(Image.open(f).convert('RGB').resize((w, round(w * Image.open(f).height / Image.open(f).width)), Image.LANCZOS)).astype(np.float32) / 255; H, W = a.shape[:2]
    l = a.max(2, keepdims=True); k = np.clip(l, 1e-4, 1); y, x = np.mgrid[0:H, 0:W]; ex = 1.62 - .66 * np.clip((y / H - fl) / .06, 0, 1)[..., None]; g = np.where(k < .82, .82 * (k / .82) ** ex, k); a = a * g / k   # the plates and the floor keep theirs
    v = 1 - .42 * np.clip(np.hypot((x / W - .5) * 1.5, (y / H - .47) * 1.25) - .45, 0, 1)[..., None]; a = np.clip(a * v, 0, 1); im = Image.fromarray((a * 255).astype(np.uint8)); save(im, n, 82)
    d = np.hypot(x - cx * W, y - cy * H); ring = np.exp(-((d - rr * W) / (W * .030)) ** 2) * .55 + np.exp(-((d - rr * W) / (W * .085)) ** 2) * .32; ang = np.degrees(np.arctan2(x - cx * W, -(y - cy * H))); on = np.clip(1 - np.maximum(np.abs((ang + 33 + 180) % 360 - 180) - 88, 0) / 26, .12, 1)
    al = (np.clip(ring * on, 0, 1) * 255).astype(np.uint8); hot = np.exp(-((d - rr * W) / (W * .011)) ** 2); L = Image.merge('RGBA', [Image.fromarray((c + (w_ - c) * hot).astype(np.uint8)) for c, w_ in ((255, 255), (122, 238), (66, 224))] + [Image.fromarray(al)])   # white in the tube, ember round it; save(fit(L, w // 3), n + '-light', 80)
gym(f'{D}/gym-T.png', 'gym-t', 1080, .4986, .491, .4347, .82); gym(f'{D}/gym-W.png', 'gym-w', 1760, .5, .4735, .157, .74)
print(sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) // 1024, 'KB', len(os.listdir(OUT)))
