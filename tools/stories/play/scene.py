"""When everything happens. Seconds in, card and light out."""
import numpy as np, math
from card import rot
ss = lambda x: (lambda q: q * q * (3 - 2 * q))(min(1, max(0, x)))
ez = lambda x: (lambda q: q ** 3 * (q * (6 * q - 15) + 10))(min(1, max(0, x)))
mixv = lambda a, b, k: a + (b - a) * k
T_CUT, T_HIT, T_FLIP, T_TURN, T_NAME, END = 3.45, 6.5, 9.35, 12.55, 14.0, 18.6
IC, W1, FOC = 216, 1080, 2.4
LOCK = dict(ic=IC, cx=None, cy=930)
def pose(t):
    """position and turn of the card, and where it is sharp"""
    if t < T_CUT:  # close: the foil fills the frame
        k = t / T_CUT; D = .84 + .12 * k; M = rot(-.30 + .16 * k, -.46 + .06 * k, .50 + .06 * k); c = np.array([-.17 + .05 * k, .41 - .02 * k, 0]); P = np.array([-.02, .02, -D]) - M @ c; return M, P, D, .012
    # the card, whole
    k = ez((t - T_FLIP) / 1.25); j = ez((t - T_TURN) / 1.45); u = t - T_CUT
    drift = lambda x: .34 - .30 * ss(x / 3.2) - .20 * ss((x - 2.9) / 3.0)
    yaw = drift(u) - math.pi * k - .18 * math.sin(.75 * max(0, t - T_FLIP - .7)) * (1 - j) * k; yaw = yaw * (1 - j) - 2 * math.pi * j
    pit = (.10 - .13 * ss(u / 6)) * (1 - j); rl = (.045 - .05 * ss(u / 5)) * (1 - j)
    D0 = 3.66 - .10 * ss(u / 6); D = mixv(D0, FOC * W1 / IC, j) if j <= 0 else math.exp(mixv(math.log(D0), math.log(FOC * W1 / IC), ez((t - T_TURN) / 1.45)))
    out = ez((t - T_NAME) / 1.25); px = LOCK['cx'] * out if LOCK['cx'] else 0; py = (960 - LOCK['cy']) * j + 10 * (1 - j)
    return rot(yaw, pit, rl), np.array([px / W1 / FOC * D, py / W1 / FOC * D, -D]), D, .035 * (1 - j)
def lights(t, D, M):
    """five soft boxes: a long key, a rim each side, a strip that sweeps, a low warm one. Each: x y z turn / half w, half h, softness, strength / colour"""
    z = -D + 3.0; P, S, C = [], [], []
    n = M[:, 2] * (1 if M[2, 2] > 0 else -1); r = 2 * n[2] * n - np.array([0, 0, 1]); ox, oy = (3 * r[:2] / max(r[2], .28)).clip(-7, 7)  # where a mirror would look
    def add(x, y, r, hw, hh, sf, g, c=(1, .97, .95)): P.append((x, y, z, r)); S.append((hw, hh, sf, g)); C.append(c)
    if t < T_CUT:
        k = t / T_CUT; g = ss(t / 1.1) * (1 - ss((t - 2.75) / .62)); x = ox + mixv(-3.4, 3.4, ss((t - .1) / 3.2))
        add(x, oy, .5, .42, 9, .22, 2.4 * g); add(x - 1.25, oy, .5, .10, 9, .10, 1.5 * g); add(ox + 1.2, oy + 1.8, 1.0, .5, 6, .7, .50 * g); add(ox - 1.4, oy - 1.6, .3, 1.6, .5, .7, .34 * g, (1, .75, .6)); add(ox, oy, 0, 9, 9, 3, .07 * g)
    else:
        g = ss((t - T_HIT + .05) / .5); f = 1 - .85 * ss((t - T_TURN - .55) / .8); g *= f
        sw = lambda a, b: ox + mixv(-2.6, 2.6, ss((t - a) / (b - a)))
        add(-1.25, 1.5, .35, .7, 1.9, .75, .95 * g); add(2.6, .6, -.12, .28, 4.5, .4, .95 * g); add(-3.6, -.6, .10, .35, 4.5, .4, .7 * g)
        x = sw(T_HIT + .3, T_HIT + 2.6) if t < T_HIT + 2.8 else sw(T_FLIP + .7, T_FLIP + 2.9); add(x, .4, .42, .17, 7, .13, 2.1 * g); add(.5, -1.9, 0, 2.2, .35, .8, .30 * g, (1, .72, .52))
    return P, S, C
def state(t):
    M, P, D, ap = pose(t); L = lights(t, D, M); q = t - T_HIT; ig = 9. if t < T_CUT or q > 1.6 else -.2 if q < 0 else 1.9 * (q / .95) ** 1.25 + .0
    j = ez((t - T_TURN) / 1.45)
    return dict(ap=ap, M=M.T, P=P, foc=FOC, fd=D if t > T_CUT else D * .985, T=t, ig=ig, heatg=1. if 0 <= q < 3 else 0., m=ss((t - T_TURN - .38) / .85), g=ss((t - T_TURN - .85) / .6), dim=(1 - ss((t - 2.7) / .68)) if t < T_CUT else 1., edgeL=0. if t < T_CUT else .9 * ss((t - T_HIT) / .8) * (1 - .9 * ss((t - T_TURN - .85) / .6)), tphase=.55 * t, **{'Lp[0]': None} if 0 else dict(Lp=L[0], Ls=L[1], Lc=L[2]))
