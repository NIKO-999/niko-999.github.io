"""The pictures film.js took, laid together into the film: python3 join.py <pictures> <out.mp4>
The ones of a quick moment are averaged the way light adds up, so a fast card streaks as it would in a camera."""
import sys, glob, os, subprocess, collections, numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
src, out = sys.argv[1:3]; G = collections.defaultdict(list)
for f in sorted(glob.glob(src + '/*.jpg')): G[os.path.basename(f)[:4]].append(f)
K = sorted(G); assert [int(k) for k in K] == list(range(int(K[0]), int(K[0]) + len(K))), 'a frame is missing'
UP = ((np.arange(256) / 255) ** 2.2 * 65535).astype(np.uint32); DOWN = (((np.arange(65536) / 65535) ** (1 / 2.2)) * 255 + .5).astype(np.uint8)
def one(k):
    L = G[k]
    if len(L) == 1: return np.asarray(Image.open(L[0]).convert('RGB')).tobytes()
    a = sum(UP[np.asarray(Image.open(f).convert('RGB'))] for f in L) // len(L); return DOWN[a].tobytes()
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1080x1920', '-r', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', os.environ.get('CRF', '15'), '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
with ThreadPoolExecutor(4) as X:
    for i in range(0, len(K), 16):
        for b in X.map(one, K[i:i + 16]): p.stdin.write(b)
p.stdin.close(); p.wait(); print(len(K), 'frames', os.path.getsize(out) // 1024, 'KB')
