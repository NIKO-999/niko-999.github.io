"""One PDF an app: a contents page, then each look's overview and its pictures
full size, one a page and untouched, then the captions.
     python3 tools/ads/pdf.py <dir>      (after build.js; reads <dir>/pdf.json)"""
import io, json, os, sys
from fontTools.ttLib import TTFont as FT
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image
from reportlab import rl_config
rl_config.useA85 = 0
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader, simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
D = sys.argv[1]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
for name, w in (('R', 450), ('B', 800)):
    f = FT(os.path.join(ROOT, 'arc/fonts/Inter.woff2')); ax = {a.axisTag: a.defaultValue for a in f['fvar'].axes}; ax['wght'] = w
    f = instantiateVariableFont(f, ax); f.flavor = None
    for i in (1, 3, 4, 6, 16): f['name'].setName('SolvaInter' + name, i, 3, 1, 0x409); f['name'].setName('SolvaInter' + name, i, 1, 0, 0)  # two weights under one name draw as one
    p = os.path.join(D, name + '.ttf'); f.save(p); pdfmetrics.registerFont(TTFont(name, p))
W, H = 1080, 1350
def thumb(path, w):
    i = Image.open(path).convert('RGB'); i = i.resize((w, round(w * i.height / i.width)), Image.LANCZOS); b = io.BytesIO(); i.save(b, 'JPEG', quality=86); b.seek(0); return ImageReader(b), i.height / i.width
data = json.load(open(os.path.join(D, 'pdf.json')))
for app, fn in (('lift', 'Solva-Workout-Log-Instagram.pdf'), ('food', 'Solva-Food-Tracking-Instagram.pdf')):
    d, src = data[app], os.path.join(D, 'out', app); c = canvas.Canvas(os.path.join(D, fn), pagesize=(W, H)); c.setTitle(d['c']['title'] + ' Instagram package')
    ids = list(d['c']['posts']); names = ['post-' + i for i in ids] + ['story-' + i for i in d['stories']]
    def page(bg, w=W, h=H): c.setPageSize((w, h)); c.setFillColor(bg); c.rect(0, 0, w, h, stroke=0, fill=1)
    def text(s, x, y, font, size, col): c.setFillColor(col); c.setFont(font, size); c.drawString(x, H - y, s)
    def img(r, x, y, w, h): c.drawImage(r, x, H - y - h, w, h)
    def link(to, x, y, w, h): c.linkAbsolute('', to, (x, H - y - h, x + w, H - y), Border='[0 0 0]')
    # contents: a tap on a look goes to it
    n = len(d['looks']); cols = 4; H0 = H; H = 1350 if n == 16 else 2430; page('#060607', W, H); c.bookmarkPage('contents'); c.addOutlineEntry('Contents', 'contents', 0)
    text(d['c']['title'], 60, 120, 'B', 72, '#ffffff'); text('Tap a look to open it. Captions and ad copy are at the end.', 62, 172, 'R', 29, '#a9a9b2')
    gap = 18; tw = (960 - gap * (cols - 1)) / cols; top = 215; rh = (H - top - 90) / (n // cols); 
    for i, l in enumerate(d['looks']):
        r, k = thumb(f"{src}/{l['id']}/{names[0]}.jpg", round(tw * 2)); th = min(tw * k, rh - 44); w = th / k; x = 60 + i % cols * (tw + gap); y = top + i // cols * rh
        img(r, x, y, w, th); fs = 21; text(f"{l['name']}, {l['mode']}", x, y + th + fs + 7, 'R', fs, '#ffffff'); link(l['id'], x, y, tw, th + 36)
    text('Captions and ad copy', 60, H - 30, 'B', 28, '#ffffff'); link('captions', 60, H - 66, 340, 56); c.showPage(); H = H0
    for l in d['looks']:
        # overview: a tap on a picture goes to it
        page(l['bg']); c.bookmarkPage(l['id']); nm = f"{l['name']}, {l['mode']}"; c.addOutlineEntry(nm, l['id'], 0)
        text(nm, 60, 106, 'B', 60, l['ink']); text('Contents', 890, 100, 'R', 30, l['t']); link('contents', 870, 54, 170, 70)
        text('Posts', 60, 166, 'B', 28, l['ink']); y = 188
        for i, f in enumerate(names):
            post = i < 9; r, k = thumb(f"{src}/{l['id']}/{f}.jpg", 370)
            if post: w = 178; h = w * k; x = 60 + i % 5 * (w + 17.5); yy = y + i // 5 * (h + 18)
            else: w = 178; h = w * k; x = 60 + (i - 9) * (w + 17.5); yy = 742
            img(r, x, yy, w, h); link(l['id'] + f, x, yy, w, h)
        text('Stories', 60, 722, 'B', 28, l['ink'])
        r, k = thumb(f"{src}/profile/{l['id'].rsplit('-', 1)[0]}.jpg", 340); img(r, 60, 1140, 160, 160); text('Profile picture', 244, 1228, 'B', 28, l['ink']); link(l['id'] + 'profile', 60, 1140, 420, 160); c.showPage()
        for f in names + ['profile']:
            p = f"{src}/{l['id']}/{f}.jpg" if f != 'profile' else f"{src}/profile/{l['id'].rsplit('-', 1)[0]}.jpg"
            w, h = Image.open(p).size; c.setPageSize((w, h)); c.bookmarkPage(l['id'] + f); c.drawImage(p, 0, 0, w, h); c.showPage()
    # the words: real text, so it can be held and copied
    y = [0]
    def start(): page('#ffffff'); y[0] = 80
    def para(s, font='R', size=27, col='#1c1c1e', after=14):
        for ln in s.split('\n'):
            for t in simpleSplit(ln, font, size, 960) or ['']:
                if y[0] + size > H - 70: c.showPage(); start()
                y[0] += size * 1.36; text(t, 60, y[0], font, size, col)
        y[0] += after
    start(); c.bookmarkPage('captions'); c.addOutlineEntry('Captions and ad copy', 'captions', 0); C = d['c']
    para('Captions and ad copy', 'B', 56, after=26); para('Bio', 'B', 34, after=2); para(C['bio'], after=26)
    para('Posting order', 'B', 34, after=2); para('Post number 9 first and number 1 last, so the grid on your profile reads 1 to 9. For one carousel, use ' + C['carousel'] + '.', after=26)
    para('Hashtags', 'B', 34, after=2); para(C['tags'], after=26)
    for i in ids:
        t, cap, alt = C['posts'][i]; rows = sum(len(simpleSplit(z, 'R', 27, 960)) or 1 for z in cap.split('\n')) + len(simpleSplit('Alt text: ' + alt, 'R', 23, 960))
        if y[0] + 100 + rows * 37 > H - 70: c.showPage(); start()
        para(f'{i[0]}. {t}', 'B', 34, after=2); para(cap, after=6); para('Alt text: ' + alt, size=23, col='#6a6a72', after=30)
    c.showPage(); start(); para('Paid ads', 'B', 56, after=26)
    for h, t, s, u in C['ads']: para(h, 'B', 34, after=4); para(t, after=6); para('Description: ' + s, after=6); para('Use with ' + u, size=23, col='#6a6a72', after=36)
    c.showPage(); c.save(); print(fn, c.getPageNumber() - 1, 'pages', round(os.path.getsize(os.path.join(D, fn)) / 1e6, 1), 'MB')
