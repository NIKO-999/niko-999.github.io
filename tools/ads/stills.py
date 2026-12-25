"""The finished pictures, both shapes. python stills.py <folder> [name-shape ...]
   story is 1080x1920 and post is 1080x1350. The five-phone page is made in each of its six colours."""
import sys, os
import film
from film import *
from PIL import Image
NAMES = {'crossed': '1-just-solva', 'colours': '2-beat-last-time', 'pair': '3-what-to-lift'}
COL = ['', '-gold', '-ember', '-pink', '-teal', '-solvas']
def size(shape): film.H = 1920 if shape == 'story' else 1350; return film.H
def text(ad, shape): return words(ad, 'story' if shape == 'story' else 'feed', 1080, film.H)

def crossed_still(shape):
    h = size(shape); bg = ramp(1080, h, [(0, '#f9f8f6'), (.55, '#f8f7f5'), (1, '#f1eff2')]); r, Q = last('ta'); s, x, y = {'story': (1.13, .612, 1798 / 1920), 'post': (.96, .725, .955)}[shape]
    l = compose(r, Q, [screen('raw3/violet-dark-rest.png', 'bar-dark.png')], s * 1000 / r.shape[1], x * 1080, y * h, ss=3); bg = over(add(bg, shade(l, -14, 40, 60, .30, '#5d5470')), l); return lay(shoulder(bg), text('crossed', shape))
def pair_still(shape):
    h = size(shape); bg = ramp(1080, h, [(0, '#d8d8da'), (.34, '#ebebed'), (.62, '#f1f1f2'), (.78, '#e6e6e8'), (1, '#d3d3d6')]); r, Q = last('pair'); s, y = {'story': (.885, 1090), 'post': (.80, 800)}[shape]
    l = compose(r, Q, [screen('raw3/violet-dark-rest.png', 'bar-dark.png'), screen('raw3/violet-dark-trend.png', 'bar-dark.png')], s * 1080 / r.shape[1], 540, y, ss=3); return lay(shoulder(over(bg, l)), text('pair', shape))
def colours_still(shape, c):
    h = size(shape); y = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]; bg = np.broadcast_to(hexl(SIX[c][1]) * (1 - .17 * np.clip((y - .62) / .38, 0, 1)), (h, 1080, 3)).astype(np.float32)
    return lay(shoulder(row(float(c), bg, 3, {'story': 1180, 'post': 852}[shape])), text('colours', shape))
def jpg(path, a, q=94):
    os.makedirs(os.path.dirname(path), exist_ok=True); im = Image.fromarray((np.clip(grain(a), 0, 1) * 255 + .5).astype(np.uint8)); im.save(path, quality=q, subsampling=0, optimize=True, progressive=True); print(path, os.path.getsize(path) // 1000, 'KB', flush=True)
if __name__ == '__main__':
    out = sys.argv[1]; want = sys.argv[2:]
    for shape in ('story', 'post'):
        for ad in ('crossed', 'pair'):
            if not want or f'{ad}-{shape}' in want: jpg(f'{out}/{shape}/{NAMES[ad]}.jpg', {'crossed': crossed_still, 'pair': pair_still}[ad](shape))
        for c in range(6):
            if not want or f'colours{c}-{shape}' in want: jpg(f'{out}/{shape}/{NAMES["colours"]}{COL[c]}.jpg', colours_still(shape, c))
