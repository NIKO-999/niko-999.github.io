"""pictures of shapes into outlines; also the letters, off the site's own font"""
import cv2, numpy as np, json, sys
from scipy.ndimage import gaussian_filter1d
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
def trace(fn, w, sm=9):
    m = cv2.GaussianBlur(cv2.imread(fn, 0), (0, 0), 2); _, b = cv2.threshold(m, 127, 255, 0); cs, h = cv2.findContours(b, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); out = []
    for c, q in zip(cs, h[0]):
        c = c[:, 0].astype(float)
        if len(c) < 200: continue
        c = np.stack([gaussian_filter1d(c[:, i], sm, mode='wrap') for i in (0, 1)], 1); C = np.r_[c, c[:1]]; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; t = np.linspace(0, s[-1], int(s[-1] / 9), endpoint=False)
        p = np.stack([np.interp(t, s, C[:, i]) for i in (0, 1)], 1); p = (p / 2560 - .5) * w; p[:, 1] *= -1; out.append(p.round(5).tolist())
    return out
O = {'mark': trace('mark.png', 1.0), 'play': trace('play.png', 1.0, 4)}
for k, v in O.items(): a = np.concatenate(v); print(k, len(v), a.min(0).round(3), a.max(0).round(3))
json.dump(O, open('shapes.json', 'w'))
for w in (650, 560):
    f = TTFont(sys.argv[1]); print({a.axisTag: (a.minValue, a.maxValue) for a in f['fvar'].axes}); f = instantiateVariableFont(f, {a.axisTag: (w if a.axisTag == 'wght' else a.defaultValue) for a in f['fvar'].axes}); f.flavor = None; f.save('inter%d.ttf' % w)
