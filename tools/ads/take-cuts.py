"""Where the app itself changes screen in a single frame (a tab, a filter), so the film can
dissolve it: a frame unlike both its neighbours' movement.   python3 tools/ads/take-cuts.py <take dir>"""
import glob, json, sys
from PIL import Image, ImageChops, ImageStat
D = sys.argv[1]; pr = None; d = []
for f in sorted(glob.glob(D + '/[0-9]*.jpg')):
    i = Image.open(f); i.draft('L', (146, 316)); i = i.convert('L').resize((98, 211)); d.append(ImageStat.Stat(ImageChops.difference(i, pr)).mean[0] if pr else 0); pr = i
c = [k for k in range(1, len(d) - 1) if d[k] > 5 and d[k] > 3 * max(d[k - 1], d[k + 1], .3)]
json.dump(c, open(D + '/cuts.json', 'w')); print('dissolves at', c)
