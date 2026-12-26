"""The Mythics on the phone in front: each medal's frames laid back into the app's own viewer, a five-second film the size of the screen, its first picture, and the small one to press.
   DIR=work python3 medals.py site-folder [ids]"""
import os, sys, glob, json, subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
D = os.environ.get('DIR', '.'); OUT = os.path.join(sys.argv[1], 'img'); W, H = 540, 1168; K = W / 402; ids = sys.argv[2].split(',') if len(sys.argv) > 2 else 'st52 sq11 v10m ouroboros v5m'.split()
bar = Image.open(f'{D}/raw/bar-dark.png').convert('RGBA')
def one(i):
    F = sorted(glob.glob(f'{D}/medal/{i}/*.png')); x, y, w, h = json.load(open(f'{D}/medal/{i}.json'))['at']; base = Image.open(f'{D}/medal/{i}.png').convert('RGBA'); base.alpha_composite(bar.resize(base.size)); base = base.resize((W, round(W * base.height / base.width)), Image.LANCZOS).crop((0, 0, W, H)); at = (round(x * K), round(y * K)); s = (round(w * K), round(h * K))
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', f'{OUT}/m-{i}.mp4'], stdin=subprocess.PIPE)
    for n, f in enumerate(F):
        a = Image.open(f).convert('RGBA').resize(s, Image.LANCZOS); o = base.copy(); o.alpha_composite(a, at); o = o.convert('RGB'); p.stdin.write(o.tobytes())
        if n == 0:
            o.save(f'{OUT}/m-{i}.webp', quality=84, method=6); t = Image.open(f).convert('RGBA'); b = t.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox(); r = max(b[2] - b[0], b[3] - b[1]) * 1.1; cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
            t.crop([round(v) for v in (cx - r / 2, cy - r / 2, cx + r / 2, cy + r / 2)]).resize((168, 168), Image.LANCZOS).save(f'{OUT}/t-{i}.webp', quality=84, method=6)
    p.stdin.close(); p.wait(); return f'{i} {len(F)} {os.path.getsize(f"{OUT}/m-{i}.mp4") // 1024} KB'
with ThreadPoolExecutor(3) as ex: print(*ex.map(one, ids), sep='\n')
