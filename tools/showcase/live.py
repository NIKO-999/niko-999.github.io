# Puts the finished page on solvas.app: DIR=<work folder> python3 live.py
# solvas.app is the solva/ folder on main, sent by Cloudflare by itself a minute after a push. The page is copied as it is; only its head is the site's own.
import os, re, shutil
H = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(os.environ['DIR'], 'site'); T = os.path.join(H, '../../solva')
s = open(os.path.join(H, 'index.html')).read()
s, n = re.subn(r'<title>.*?</title>\n<meta name="claude:search".*?>\n', '<title>Solva</title>\n', s, flags=re.S); assert n == 1
a = '<link rel="preload"'; assert s.count(a) == 1
s = s.replace(a, '''<meta property="og:title" content="Solva"><meta property="og:description" content="A workout log for iPhone. It remembers every set and tells you what to beat."><meta property="og:type" content="website"><meta property="og:url" content="https://solvas.app/"><meta property="og:image" content="https://solvas.app/img/icon-512.png">
<link rel="canonical" href="https://solvas.app/"><link rel="icon" href="img/icon-192.png"><link rel="apple-touch-icon" href="img/icon-180.png">
''' + a)
open(os.path.join(T, 'index.html'), 'w').write(s)
for f in ('page.css', 'page.js'): shutil.copy(os.path.join(H, f), T)
k = 0
for f in sorted(os.listdir(S + '/img')): shutil.copy(f'{S}/img/{f}', T + '/img'); k += 1
for f in ('Inter.woff2', 'phone3d.js', 'three.min.js'): assert open(f'{S}/{f}', 'rb').read() == open(f'{T}/{f}', 'rb').read(), f
print(k, 'pictures and films')
