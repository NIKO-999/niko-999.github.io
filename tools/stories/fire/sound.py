"""The sound, made from nothing: a low D under the dark, a boom each time the light flares (2, 5, 8 s), a swell, the fire catching at 10 s, and a warm chord the name comes out on. python3 sound.py <out.wav>"""
import numpy as np, sys
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR = 48000; L = 17.6; N = int(SR * L); t = np.arange(N) / SR; rng = np.random.default_rng(3); TAU = 2 * np.pi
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
D1 = 36.708
dry = np.zeros((N, 2)); wet = np.zeros((N, 2))
# THE DARK: low D and its octave, with enough above it that a phone's speaker can say it too
dr = pad(D1, .004, 5, 10) * 1.0 + pad(D1 * 2, .003, 5, 8) * .56 + pad(D1 * 3, .003, 5, 4) * .16
br = 1 + .16 * np.sin(TAU * t / 4.1 - 1.2); dr *= (env((0, 0), (1.4, .75), (7.6, .85), (8.4, .7), (9.7, 1.0), (9.86, .25), (10.02, 1.25), (12, .85), (15.4, .62), (17.4, 0)) * br)[:, None]
dry += dr * .34; wet += dr * .10
# far above it, glass: two bare fifths that come and go with the light
gl = np.zeros((N, 2))
for f, a, b, c in ((587.33, .6, 1.9, 3.6), (1318.5, 1.6, 3.6, 5.2), (880, 3.0, 4.9, 6.6), (1174.7, 5.2, 6.6, 8.4), (1760, 6.2, 7.6, 9.4)):
    gl += pad(f, .0016, 4, 2, 9) * (ss((t - a) / (b - a)) * (1 - ss((t - b) / (c - b))))[:, None]
dry += gl * .010; wet += gl * .055
# THE LIGHT PASSING: air that follows it across, left and right as it goes
ns = rng.standard_normal((N, 2)); nx = rng.standard_normal(N)
def air(c, w, f0, f1, g, p0, p1):
    k = np.exp(-.5 * ((t - c) / w) ** 2); a = filt(nx, 'bandpass', [f0, f1]); p = np.interp(t, [c - 2 * w, c + 2 * w], [p0, p1]); return st(a * np.sqrt(1 - p), a * np.sqrt(p)) * (k * g)[:, None]
for q in ((1.3, .55, 500, 2400, .050, .2, .45), (3.6, .6, 700, 3200, .050, .4, .65), (4.7, .3, 900, 5200, .06, .5, .6), (6.3, .55, 420, 2000, .055, .7, .25), (8.7, .6, 600, 3600, .060, .2, .8)):
    a = air(*q); dry += a * .20; wet += a * .5
# THE BOOMS
def boom(c, g, f0=62, f1=D1, dec=1.5):
    x = np.maximum(0, t - c); on = (t >= c) * (1 - np.exp(-x / .006)); f = f1 + (f0 - f1) * np.exp(-x / .11); ph = TAU * np.cumsum(f * (t >= c)) / SR
    b = np.sin(ph) * np.exp(-x / dec) * on; b = np.tanh(b * 1.9) / np.tanh(1.9); b += .30 * np.sin(2 * ph) * np.exp(-x / (dec * .5)) * on + .10 * np.sin(3 * ph) * np.exp(-x / (dec * .3)) * on
    th = filt(nx, 'lowpass', 190) * np.exp(-x / .16) * on * 2.2; return g * (b + th)
for c, g in ((2.0, .44), (5.0, .50), (8.0, .58)):
    b = boom(c, g); s2 = st(b, b); dry += s2; wet += s2 * .20
# THE SWELL: the chord opens, air climbs, and it all drops away for a breath
CH = [(D1 * 2, .8), (110, .55), (146.83, .62), (220, .52), (293.66, .46), (369.99, .30), (440, .20), (587.33, .12)]
sw = sum(pad(f, .004, 7, 7, 3) * g for f, g in CH); up = (ss((t - 8.05) / 1.7) ** 2.0) * (1 - ss((t - 9.74) / .10))
sw2 = filt(sw, 'lowpass', 900) * (1 - ss((t - 8.6) / 1.2))[:, None] + sw * ss((t - 8.6) / 1.2)[:, None]
dry += sw2 * (up * .78)[:, None]; wet += sw2 * (up * .48)[:, None]
r = np.zeros((N, 2))
for f0, f1, a in ((400, 1200, 8.4), (1200, 3600, 8.9), (3600, 9000, 9.25)): r += filt(ns, 'bandpass', [f0, f1]) * (ss((t - a) / (9.76 - a)) ** 2.4 * (1 - ss((t - 9.74) / .07)))[:, None]
dry += r * .055; wet += r * .07
# IT CATCHES: the deepest boom, the whoomph of air going in, and the chord in full
b = boom(10.0, .74, 74, D1, 2.3); s2 = st(b, b); dry += s2; wet += s2 * .24
x = np.maximum(0, t - 10); on = t >= 10
wh = filt(ns, 'bandpass', [90, 900], 1) * (on * (1 - np.exp(-x / .05)) * np.exp(-x / .55))[:, None] + filt(ns, 'bandpass', [900, 5200], 1) * (on * (1 - np.exp(-x / .09)) * np.exp(-x / .30))[:, None] * .5
dry += wh * .40; wet += wh * .22
bl = sw * (on * (1 - np.exp(-x / .10)) * (.62 * np.exp(-x / 1.5) + .38 * np.exp(-x / 6)))[:, None]; dry += bl * .34; wet += bl * .26
# THE FIRE after it: a soft roar that breathes, and crackle, quieter as the icon forms round it
gu = np.interp(t, np.arange(0, L + .3, .11), .55 + .45 * rng.random(int(L / .11) + 4)[:len(np.arange(0, L + .3, .11))]); fe = on * env((9.9, 0), (10.35, 1), (11.6, .8), (13.2, .42), (16.2, .34), (17.3, 0))
ro = filt(ns, 'bandpass', [70, 520], 1) * (gu * fe)[:, None]; dry += ro * .085; wet += ro * .02
ck = np.zeros((N, 2)); q = 10.12
while q < 17:
    e = np.interp(q, t[::480], fe[::480]); q += rng.exponential(.045 / max(.15, e)); i = int(q * SR); n = int(SR * rng.uniform(.001, .006))
    if i + n * 6 < N: p = rng.uniform(.25, .75); c = rng.standard_normal(n * 6) * np.exp(-np.arange(n * 6) / n) * rng.pareto(2.6) * .05 * min(1, e + .15); ck[i:i + n * 6] += st(c * np.sqrt(1 - p), c * np.sqrt(p))
ck = filt(np.clip(ck, -.35, .35), 'bandpass', [900, 7000], 1); dry += ck * .42; wet += ck * .08
# THE NAME comes out: the chord turns over once, a ninth on top, and rests
y = np.maximum(0, t - 13.3); o2 = t >= 13.3
nm = sum(pad(f, .003, 6, 5, 21) * g for f, g in ((146.83, .5), (220, .5), (329.63, .42), (369.99, .30), (440, .26), (659.26, .14), (880, .07))) * (ss(y / .9) * np.exp(-np.maximum(0, y - .9) / 2.6))[:, None] * o2[:, None]
dry += nm * .15; wet += nm * .26
a = air(13.75, .32, 700, 4200, .06, .35, .75); dry += a * .4; wet += a
b = boom(14.75, .20, 50, D1, 1.6); s2 = st(b, b); dry += s2; wet += s2 * .2
# THE ROOM: long, dark, wide
M = int(SR * 4.2); u = np.arange(M) / SR; ir = rng.standard_normal((M, 2)) * np.exp(-u / .95)[:, None]; ir = filt(ir, 'lowpass', 5200, 1) * (1 - np.exp(-u / .018))[:, None]; ir = filt(ir, 'highpass', 90, 1); ir /= np.sqrt((ir ** 2).sum(0))
rv = np.stack([fftconvolve(wet[:, i], ir[:, i])[:N] for i in (0, 1)], 1)
o = dry + rv * 1.15; lo = filt(o, 'lowpass', 120); m = lo.mean(1, keepdims=True); o = o - lo + m  # the low end in the middle
o = filt(o, 'highpass', 24); o *= (ss(t / .25) * (1 - ss((t - 16.7) / .85)))[:, None]
# level: a gentle squeeze, then a soft ceiling
e = np.sqrt(filt((o ** 2).mean(1), 'lowpass', 6, 1).clip(1e-9)); g = np.minimum(1, (.32 / e).clip(0, 1) ** .35); o *= g[:, None]; o = np.tanh(o * 1.25 / .92) * .92; o *= .90 / np.abs(o).max()
wavfile.write(sys.argv[1], SR, (o * 32767).astype(np.int16)); print('peak', np.abs(o).max().round(2))
