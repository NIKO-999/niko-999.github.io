"""THE FIVE MYTHICS ON THE BOARD, each on its own with nothing behind it, turning for good: once round in five seconds, and it joins up with itself.
     DIR=work AS=turn M=334 node medals.js st52,v10m,v5m    the same with BREATH=1 for sq11,ouroboros    then    DIR=work python3 board.py site-folder
   The second time round is taken, when the turn has settled, from the moment it faces you (all five are turned by one clock, and that is frame 160). The flame, the moons and the glass go on moving by themselves,
   so the last of a turn is melted into the run-up to the first: the same way round, another moment. The dragon and the Spartan are shot with BREATH=1 and need none. A film cannot carry clear glass on every phone, so the
   medal is the top half of the picture and how solid it is the bottom half, and page.js puts the two together."""
import os, sys, glob, subprocess, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
D = os.environ.get('DIR', '.') + '/turn'; OUT = os.path.join(sys.argv[1], 'img'); L, B, Z, s = 150, 24, 560, 160; IDS = 'st52 sq11 v10m ouroboros v5m'.split()
def load(f):
    a = np.asarray(Image.open(f).convert('RGBA')).astype(np.float32); k = a[..., 3:] / 255; return np.concatenate([a[..., :3] * k, a[..., 3:]], -1)
def one(n):
    F = sorted(glob.glob(f'{D}/{n}/*.png')); X = [load(f) for f in F[s - B:s + L]]; X, pre = X[B:], X[:B]; x = np.linspace(0, 1, B + 2)[1:-1]; x = x * x * (3 - 2 * x)
    for k in range(0 if n in ('sq11', 'ouroboros') else B): X[L - B + k] = X[L - B + k] * (1 - x[k]) + pre[k] * x[k]
    m = np.max([a[..., 3] for a in X], 0) > 20; ys = np.where(m.any(1))[0]; cy = (ys[0] + ys[-1]) // 2; cx = m.shape[1] // 2; h = Z // 2; y0 = max(0, min(m.shape[0] - Z, cy - h)); X = [a[y0:y0 + Z, cx - h:cx + h] for a in X]; xs = np.where(m[y0:y0 + Z].any(0))[0]
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{Z}x{Z * 2}', '-r', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '25', '-g', '75', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', f'{OUT}/b-{n}.mp4'], stdin=subprocess.PIPE)
    for a in X: p.stdin.write(np.concatenate([a[..., :3], np.repeat(a[..., 3:], 3, -1)]).round().clip(0, 255).astype(np.uint8).tobytes())
    p.stdin.close(); p.wait(); a = X[0]; s_ = np.maximum(a[..., 3:], 1) / 255; Image.fromarray(np.concatenate([(a[..., :3] / s_).clip(0, 255), a[..., 3:]], -1).round().astype(np.uint8)).save(f'{OUT}/b-{n}.webp', quality=88, method=6, alpha_quality=95)
    step = np.median([np.abs(X[i + 1] - X[i]).mean() for i in range(L - 1)]); return f'{n} from {s}, {xs[-1] - xs[0]} wide {ys[-1] - ys[0]} tall, a step {step:.2f}, the join {np.abs(X[0] - X[-1]).mean():.2f}, {os.path.getsize(f"{OUT}/b-{n}.mp4") // 1024} KB, still {os.path.getsize(f"{OUT}/b-{n}.webp") // 1024} KB'
if __name__ == '__main__':
    with ProcessPoolExecutor(3) as ex: print(*ex.map(one, IDS), sep='\n')
