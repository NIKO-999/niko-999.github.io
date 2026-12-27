"""Real fire off our flame: heat rises, turns over and cools, in a grid of our own. python3 fire.py <out.npy> [seconds]
   The grid is the icon's own space, P px a unit (the icon is 3.2 wide), x -1.7..1.7, y -1.4..3.0. A frame is the heat, 0..~1.5, 30 a second, from the boom."""
import cv2, numpy as np, sys, scipy.fft as F
cv2.setNumThreads(2); P = 200; W, H = int(3.4 * P), int(4.4 * P); Y0 = 3.0; SUB = 5; DT = 1 / 30 / SUB; SEC = float(sys.argv[2]) if len(sys.argv) > 2 else 7.4
rng = np.random.default_rng(11)
m = cv2.imread('mark.png', 0).astype(np.float32) / 249; s = P * 3.2 / 2560; m = cv2.resize(m, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
M = np.zeros((H, W), np.float32); oy, ox = int((Y0 - 1.6) * P), int(.1 * P); h, w = m.shape; h = min(h, H - oy); M[oy:oy + h, ox:ox + w] = m[:h]
X, Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32)); UY = Y0 - Y / P; UX = X / P - 1.7
edge = np.clip(M - cv2.erode(M, np.ones((3, 3)), iterations=9), 0, 1); edge = cv2.GaussianBlur(edge, (0, 0), 2)
def noise(sz, seed):
    r = np.random.default_rng(seed); n = 0
    a = r.standard_normal((H * 2, W)).astype(np.float32); fy = F.fftfreq(H * 2)[:, None]; fx = F.fftfreq(W)[None]; k = np.sqrt(fx * fx + fy * fy) * sz
    n = F.ifft2(F.fft2(a) * np.exp(-(np.log(np.maximum(k, 1e-6)) ** 2) / .35)).real.astype(np.float32); return n / n.std()
NS = [noise(90, 1), noise(38, 2), noise(16, 3)]; NF = noise(46, 5); NE = noise(20, 6)
def roll(n, up): return np.roll(n, -int(up) % (2 * H), 0)[:H]
kx = F.rfftfreq(W)[None] * 2 * np.pi; ky = F.fftfreq(H)[:, None] * 2 * np.pi; K2 = kx * kx + ky * ky; K2[0, 0] = 1
def project(u, v):
    a, b = F.rfft2(u, workers=2), F.rfft2(v, workers=2); d = (kx * a + ky * b) / K2; return F.irfft2(a - kx * d, s=(H, W), workers=2).astype(np.float32), F.irfft2(b - ky * d, s=(H, W), workers=2).astype(np.float32)
def adv(q, u, v, it=cv2.INTER_LINEAR): return cv2.remap(q, X - u * DT, Y - v * DT, it, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
def adv2(q, u, v):
    a = adv(q, u, v, cv2.INTER_CUBIC); b = cv2.remap(a, X + u * DT, Y + v * DT, cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=0); c = a + .5 * (q - b)
    k = np.ones((3, 3)); lo, hi = cv2.erode(q, k), cv2.dilate(q, k); return np.clip(c, adv(lo, u, v), adv(hi, u, v))
ss = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
def env(t): return float(1.55 * ss(t / .5) - .62 * ss((t - .7) / 1.1) - .33 * ss((t - 2.0) / 1.6) - .30 * ss((t - 2.6) / 1.2))
u = np.zeros((H, W), np.float32); v = u.copy(); T = u.copy(); fade = np.clip(np.minimum(np.minimum(X, W - 1 - X) / 40, np.minimum(Y / 60, 1)), 0, 1)
out = []
for i in range(int(SEC * 30)):
    for _ in range(SUB):
        t = (i + _ / SUB) / 30; e = env(t); up = t * 330
        front = -1.15 + 2.6 * ss(t / .75) + .10 * NF[:H]; lit = ss((front - UY) / .16)
        src = lit * np.clip(edge * 1.0 + M * .16, 0, 1) * np.clip(.62 + .5 * roll(NE, up * .5) * 1.0 + .35 * roll(NF, up * .3), 0, 1.7) * (.55 + .55 * ss((UY + 1.1) / 1.6))
        T = np.maximum(T, np.clip(src * (.55 + .55 * e), 0, 1.45))
        # heat rises; the swirl is put back where the grid blurs it away; big slow gusts bend it
        w_ = cv2.Sobel(v, cv2.CV_32F, 1, 0, scale=.125) - cv2.Sobel(u, cv2.CV_32F, 0, 1, scale=.125); aw = np.abs(w_); gx = cv2.Sobel(aw, cv2.CV_32F, 1, 0, scale=.125); gy = cv2.Sobel(aw, cv2.CV_32F, 0, 1, scale=.125); n = np.sqrt(gx * gx + gy * gy) + 1e-3
        u += DT * (9 * gy / n * w_ + T * (620 * roll(NS[0], up * .5) + 620 * roll(NS[1], up * .9) + 90 * roll(NS[2], up * 1.2)))
        v += DT * (-9 * gx / n * w_ - T * (1900 + 700 * e))
        u *= .965 ** .4; v *= .985 ** .4; u, v = project(u, v); u *= fade; v *= fade
        vv = v - 210; u, v = adv(u, u, vv), adv(v, u, vv); T = adv2(T, u, vv); T += .14 * (cv2.GaussianBlur(T, (0, 0), 1.4) - T)
        T = np.maximum(0, T - DT * ((2.3 - .75 * e + 2.6 * ss((t - 2.4) / 1.2)) + 1.6 * T * T) * (1 + .35 * roll(NS[1], up))) * fade
    out.append(T.astype(np.float16))
    if i % 30 == 0: print(i, round(float(T.max()), 2), round(float(np.abs(v).max())), flush=True)
np.save(sys.argv[1], np.stack(out)); cv2.imwrite('fmark.png', (M * 255).astype(np.uint8))
