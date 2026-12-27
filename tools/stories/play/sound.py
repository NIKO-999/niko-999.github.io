"""The sound of the card, made from nothing, in E. python3 sound.py <out.wav>"""
import numpy as np, sys
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR = 48000; L = 18.6; N = int(SR * L); t = np.arange(N) / SR; rng = np.random.default_rng(3); TAU = 2 * np.pi
ss = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
env = lambda *k: np.interp(t, [a for a, _ in k], [b for _, b in k])
def filt(x, kind, f, o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x, axis=0)
def st(a, b): return np.stack([a, b], 1)
def pad(f, det=.0025, n=7, bright=6, seed=0):
    """one warm note: a few slightly untuned voices, each a short stack of harmonics, wide"""
    r = np.random.default_rng(seed + int(f)); o = np.zeros((N, 2))
    for i in range(n):
        d = 1 + det * (i - (n - 1) / 2) / n * 2 + .0006 * np.sin(TAU * (.07 + .05 * r.random()) * t + r.random() * 6); ph = TAU * np.cumsum(f * d) / SR + r.random() * 6
        v = sum(np.sin(k * ph) / k ** 1.75 for k in range(1, bright + 1)); p = r.random(); o += st(v * np.sqrt(1 - p), v * np.sqrt(p))
    return o / n
D1 = 41.203
dry = np.zeros((N, 2)); wet = np.zeros((N, 2)); HIT, FLIP, TURN, NAME = 6.5, 9.35, 12.55, 14.0
def put(x, d, w):
    global dry, wet; dry += x * d; wet += x * w
ns = rng.standard_normal((N, 2)); nx = rng.standard_normal(N)
def air(c, w, f0, f1, g, p0, p1):
    k = np.exp(-.5 * ((t - c) / w) ** 2); a = filt(nx, 'bandpass', [f0, f1]); p = np.interp(t, [c - 2 * w, c + 2 * w], [p0, p1]); return st(a * np.sqrt(1 - p), a * np.sqrt(p)) * (k * g)[:, None]
def boom(c, g, f0=62, f1=D1, dec=1.5):
    x = np.maximum(0, t - c); on = (t >= c) * (1 - np.exp(-x / .006)); f = f1 + (f0 - f1) * np.exp(-x / .11); ph = TAU * np.cumsum(f * (t >= c)) / SR
    b = np.sin(ph) * np.exp(-x / dec) * on; b = np.tanh(b * 1.9) / np.tanh(1.9); b += .30 * np.sin(2 * ph) * np.exp(-x / (dec * .5)) * on + .10 * np.sin(3 * ph) * np.exp(-x / (dec * .3)) * on
    th = filt(nx, 'lowpass', 190) * np.exp(-x / .16) * on * 2.2; return g * (b + th)

# THE FOIL: a warm open chord that comes up as the light goes over it
op = sum(pad(f, .0035, 7, 5, 2) * g for f, g in ((82.41, .7), (123.47, .62), (164.81, .5), (246.94, .4), (329.63, .30), (369.99, .16), (493.88, .15), (739.99, .05)))
lf = filt(op, 'lowpass', 520); k = np.exp(-.5 * ((t - 1.75) / .8) ** 2)[:, None]; e1 = env((0, 0), (1.5, 1), (2.7, .9), (3.45, .10), (6.0, .10), (6.4, 0))[:, None]
put((lf + (op - lf) * (.25 + .9 * k)) * e1, .36, .30); a = air(1.8, .62, 500, 3600, .055, .25, .75); put(a, .3, .6)
b = boom(3.12, .26, 70, D1, .7); put(st(b, b), 1, .25)
# THE DRAWING: a low hum, and a small glass note as each line sets off
hum = pad(D1 * 2, .003, 5, 7, 4) * .8 + pad(D1 * 3, .003, 5, 4, 4) * .3; put(hum * env((3.2, 0), (4.0, .32), (5.8, .85), (6.36, 1), (6.44, 0), (17, 0))[:, None], .30, .10)
SC = [659.26, 739.99, 830.61, 987.77, 1108.7, 1318.5, 1480, 1661.2, 1975.5]
for i, c in enumerate((3.50, 3.75, 3.92, 4.10, 4.20, 4.35, 4.50, 4.66, 4.80, 4.87, 4.94, 5.01, 5.08, 5.22, 5.34, 5.44, 5.52, 5.60, 5.68, 5.76, 5.86, 5.98)):
    x = np.maximum(0, t - c); on = t >= c; f = SC[(i * 2 + (i // 3)) % 9]; q = np.sin(TAU * f * x + .6 * np.exp(-x / .03) * np.sin(TAU * f * 3.01 * x)) * np.exp(-x / .13) * on * (1 - np.exp(-x / .0012)); q += filt(nx * on * np.exp(-x / .004), 'highpass', 3000) * .35; p = .5 + .33 * np.sin(i * 2.1)
    put(st(q * np.sqrt(1 - p), q * np.sqrt(p)), .020 + .001 * i, .042)
up = ss((t - 4.7) / 1.72) ** 2.2 * (1 - ss((t - 6.40) / .06)); r = np.zeros((N, 2))
for f0, f1, a in ((300, 1100, 4.7), (1100, 3400, 5.2), (3400, 9000, 5.7)): r += filt(ns, 'bandpass', [f0, f1]) * (ss((t - a) / (6.42 - a)) ** 2.3 * (1 - ss((t - 6.40) / .06)))[:, None]
put(r, .060, .08); put(op * up[:, None], .50, .34)
# IT IS REAL: everything at once, then it rings
b = boom(HIT, .80, 78, D1, 1.25); put(st(b, b), 1, .26); x = np.maximum(0, t - HIT); on = t >= HIT
wh = filt(ns, 'bandpass', [120, 1400], 1) * (on * (1 - np.exp(-x / .02)) * np.exp(-x / .32))[:, None] + filt(ns, 'bandpass', [2500, 9000], 1) * (on * np.exp(-x / .5))[:, None] * .22; put(wh, .34, .24)
full = sum(pad(f, .0045, 7, 9, 5) * g for f, g in ((82.41, .34), (123.47, .46), (164.81, .62), (246.94, .52), (329.63, .46), (415.30, .32), (493.88, .24), (739.99, .10)))
fl = filt(full, 'lowpass', 900); sh = np.exp(-.5 * ((t - 7.95) / .55) ** 2) + np.exp(-.5 * ((t - 11.15) / .6) ** 2)
put((fl + (full - fl) * (.62 + 1.0 * sh + .9 * np.exp(-x / .5))[:, None]) * (on * (1 - np.exp(-x / .02)) * env((6, 1), (7.2, 1), (9.3, .72), (12.5, .60), (13.9, .22), (14.4, 0)))[:, None], .33, .24)
for c in (7.95, 11.15): a = air(c, .42, 900, 5200, .05, .2, .8); put(a, .25, .55)
# IT TURNS OVER, and later it turns back into the icon
for c, g, p, q in ((FLIP + .52, 1.0, .85, .15), (TURN + .62, .9, .2, .8)): a = air(c, .24, 260, 2600, .16, p, q) + air(c + .03, .13, 1500, 7000, .06, p, q); put(a, .75 * g, .55 * g)
b = boom(FLIP + .98, .46, 66, D1, .9); put(st(b, b), 1, .24); b = boom(NAME - .12, .34, 60, D1, 1.0); put(st(b, b), 1, .24)
ml = sum(pad(f, .002, 4, 3, 31) * g * (on * ss((t - c) / .12) * np.exp(-np.maximum(0, t - c - .1) / 1.3))[:, None] for f, g, c in ((659.26, .5, 7.35), (830.61, .42, 8.15), (987.77, .36, 8.95), (739.99, .5, 10.4), (987.77, .40, 11.2), (1108.7, .30, 12.0))); put(ml, .035, .10)
# THE NAME comes out: the chord rests
y = np.maximum(0, t - NAME); o2 = t >= NAME; nm = sum(pad(f, .003, 6, 5, 21) * g for f, g in ((82.41, .24), (164.81, .5), (246.94, .5), (369.99, .42), (415.30, .30), (493.88, .26), (739.99, .14), (987.77, .07))) * (ss(y / .7) * np.exp(-np.maximum(0, y - .9) / 2.8))[:, None] * o2[:, None]
put(nm, .22, .28); a = air(NAME + .5, .3, 700, 4200, .06, .35, .75); put(a, .4, .9)
# THE ROOM: long, dark, wide
M = int(SR * 4.2); u = np.arange(M) / SR; ir = rng.standard_normal((M, 2)) * np.exp(-u / .95)[:, None]; ir = filt(ir, 'lowpass', 5200, 1) * (1 - np.exp(-u / .018))[:, None]; ir = filt(ir, 'highpass', 90, 1); ir /= np.sqrt((ir ** 2).sum(0))
rv = np.stack([fftconvolve(wet[:, i], ir[:, i])[:N] for i in (0, 1)], 1)
o = dry + rv * 1.15; lo = filt(o, 'lowpass', 120); m = lo.mean(1, keepdims=True); o = o - lo + m  # the low end in the middle
o = filt(o, 'highpass', 24); o *= (ss(t / .25) * (1 - ss((t - 17.7) / .85)))[:, None]
# level: a gentle squeeze, then a soft ceiling
e = np.sqrt(filt((o ** 2).mean(1), 'lowpass', 6, 1).clip(1e-9)); g = np.minimum(1, (.32 / e).clip(0, 1) ** .35); o *= g[:, None]; o = np.tanh(o * 1.25 / .92) * .92; o *= .90 / np.abs(o).max()
wavfile.write(sys.argv[1], SR, (o * 32767).astype(np.int16)); print('peak', np.abs(o).max().round(2))
