"""WHERE THE SCREEN LIES ON THE 3D WATCH: matches the face's own details against the picture it was rendered with, so another face can be laid there.
     python fit.py <face.png> <watch.webp> <raw> <site/img>     prints the CSS matrix3d for a 208 x 248 box over the picture at its own size"""
import sys, cv2, numpy as np
from PIL import Image
F, W, R, O = sys.argv[1:5]
f = cv2.cvtColor(np.array(Image.open(F).convert('RGB')), cv2.COLOR_RGB2GRAY); im = Image.open(W).convert('RGBA'); bg = Image.new('RGBA', im.size, (0, 0, 0, 255)); bg.alpha_composite(im); w = cv2.cvtColor(np.array(bg.convert('RGB')), cv2.COLOR_RGB2GRAY)
s = cv2.SIFT_create(4000); ka, da = s.detectAndCompute(f, None); kb, db = s.detectAndCompute(w, None)
m = [a for a, b in cv2.BFMatcher().knnMatch(da, db, k=2) if a.distance < .78 * b.distance]
A = np.float32([ka[q.queryIdx].pt for q in m]); B = np.float32([kb[q.trainIdx].pt for q in m]); H, ok = cv2.findHomography(A, B, cv2.RANSAC, 2.0)
e = np.linalg.norm(cv2.perspectiveTransform(A[None], H)[0] - B, axis=1)[ok.ravel() == 1]; print('matched', len(m), 'kept', int(ok.sum()), 'off by', round(float(e.mean()), 2), 'px', 'picture', im.size)
S = np.diag([f.shape[1] / 208, f.shape[0] / 248, 1.0]); G = H @ S; G /= G[2, 2]
print('matrix3d(' + ','.join(f'{v:.6g}' for v in (G[0, 0], G[1, 0], 0, G[2, 0], G[0, 1], G[1, 1], 0, G[2, 1], 0, 0, 1, 0, G[0, 2], G[1, 2], 0, 1)) + ')')
for n in ('set2', 'rest', 'ready', 'set3', 'done'):
    Image.open(f'{R}/w-{n}.png').convert('RGB').resize((624, 744), Image.LANCZOS).save(f'{O}/w-{n}.webp', quality=88, method=6)
# a proof: the resting face laid over the picture by the same numbers
q = cv2.imread(f'{R}/w-set3.png'); o = cv2.warpPerspective(q, H, im.size, flags=cv2.INTER_AREA); b = cv2.cvtColor(np.array(bg.convert('RGB')), cv2.COLOR_RGB2BGR); k = cv2.warpPerspective(np.full(q.shape[:2], 255, np.uint8), H, im.size)
d = cv2.absdiff(o, b); d[k < 255] = 0; print('difference inside the screen', round(float(d[k == 255].mean()), 2), 'of 255'); cv2.imwrite(f'{R}/fit.png', np.hstack([b, np.where(k[..., None] > 0, o, b)]))
