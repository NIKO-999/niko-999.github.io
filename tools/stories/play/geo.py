"""Everything on the card, once: as outlines (for the drawing) and as distances to an edge (for the light). Card is 1 wide, 1.56 high, y up, 0 in the middle."""
import json, numpy as np, cv2
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
H = 1.56; R = .075; L = -.405
S = json.load(open('shapes.json'))
def word(txt, fs, x, y, w=650, tr=-.045, right=False):
    f = TTFont('inter%d.ttf' % w); gs = f.getGlyphSet(); cm = f.getBestCmap(); u = f['head'].unitsPerEm; out = []; px = 0
    for ch in txt:
        g = cm[ord(ch)]; p = DecomposingRecordingPen(gs); gs[g].draw(p); cur = []; cs = []
        for op, a in p.value:
            if op == 'moveTo': cur = [a[0]]
            elif op == 'lineTo': cur += [tuple(np.add(cur[-1], np.multiply(np.subtract(a[0], cur[-1]), k / 6))) for k in range(1, 7)]
            elif op == 'qCurveTo':
                pts = list(a); p0 = cur[-1]
                for i in range(len(pts) - 1):
                    c = pts[i]; e = pts[i + 1] if i == len(pts) - 2 else tuple(np.add(pts[i], pts[i + 1]) / 2)
                    for k in range(1, 9): q = k / 8; cur.append(tuple((1 - q) ** 2 * np.array(p0) + 2 * q * (1 - q) * np.array(c) + q * q * np.array(e)))
                    p0 = e
            elif op == 'curveTo':
                p0 = np.array(cur[-1]); a = [np.array(z) for z in a]; cur += [tuple((1 - q) ** 3 * p0 + 3 * q * (1 - q) ** 2 * a[0] + 3 * q * q * (1 - q) * a[1] + q ** 3 * a[2]) for q in np.arange(1, 9) / 8]
            elif op in ('closePath', 'endPath') and len(cur) > 2: cs.append(np.array(cur, float)); cur = []
        for c in cs: out.append((c + [px, 0]) * fs / u)
        px += gs[g].width + tr * u
    W = (px - tr * u) * fs / u; return [c + [x - (W if right else 0), y] for c in out], W
mk = [np.array(c) * (.81 / .832) + [0, .385] for c in S['mark']]
nm, W1 = word('Solva', .305, L - .018, -.135)
sm = []
for i, q in enumerate(('Training', 'Splits', 'Cycle', 'Progress', 'Friends')): sm += word(q, .050, L, -.370 - i * .0745, 560, -.01)[0]
sm += word('Android', .050, -L, -.668, 560, -.01, True)[0]
pl = [np.array(c) * .66 + [.03, -.235] for c in S['play']]
gp = word('Google', .215, L - .01, .455)[0] + word('Play', .215, L - .012, .245)[0]
if __name__ == '__main__':
    print('Solva is', round(W1, 3), 'wide'); json.dump({k: [np.round(c, 5).tolist() for c in v] for k, v in dict(mk=mk, nm=nm, sm=sm, pl=pl, gp=gp).items()}, open('geo.json', 'w'))
    TW, TH, SS = 2048, 3195, 2
    def dist(cs):
        m = np.zeros((TH * SS, TW * SS), np.uint8); P = [np.round(np.stack([(c[:, 0] + .5) * TW * SS, (H / 2 - c[:, 1]) * TW * SS], 1) * 16).astype(np.int32) for c in cs]
        cv2.fillPoly(m, P, 255, shift=4); a = cv2.distanceTransform(m, cv2.DIST_L2, cv2.DIST_MASK_PRECISE) - cv2.distanceTransform(255 - m, cv2.DIST_L2, cv2.DIST_MASK_PRECISE)
        a = cv2.resize(a, (TW, TH), interpolation=cv2.INTER_AREA) / (TW * SS); return cv2.GaussianBlur(a, (0, 0), 1.2).astype(np.float32)
    np.save('front.npy', np.stack([dist(mk), dist(nm), dist(sm)], -1)); np.save('back.npy', np.stack([dist(pl), dist(gp), np.full((TH, TW), -1, np.float32)], -1))
    v = np.concatenate([np.load('front.npy').max(-1), np.load('back.npy').max(-1)], 1); cv2.imwrite('see.png', cv2.resize(np.clip(v * TW * .5 + .5, 0, 1) * 200 + 40, (1000, 780), interpolation=cv2.INTER_AREA))
