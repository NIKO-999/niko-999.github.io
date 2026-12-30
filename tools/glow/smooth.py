"""FRAMES A SECOND IN SAFARI'S ENGINE WHILE THINGS ARE DRAGGED, SWIPED AND SCROLLED. Set up as webkit.py is.
     PRESS=1 xvfb-run -a -s "-screen 0 1500x1000x24" python smooth.py <out>
   There is no graphics chip here, so read it against itself, before and after a change, and never as an iPhone's speed."""
import sys, json, time, base64, threading, subprocess, urllib.request, http.server, functools, os
OUT, W, H = sys.argv[1], int((sys.argv + [390] * 3)[2]), int((sys.argv + [0, 0, 664])[3] or 664); os.makedirs(OUT, exist_ok=True)
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'site')
class Q(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.webp': 'image/webp', '.woff2': 'font/woff2'}
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=SITE)); threading.Thread(target=srv.serve_forever, daemon=True).start()
PT = os.environ.get('PORT', '4457'); D = 'http://127.0.0.1:' + PT; drv = subprocess.Popen(['WebKitWebDriver', '--port=' + PT, '--host=127.0.0.1'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
def rq(m, p, b=None):
    r = urllib.request.Request(D + p, None if b is None else json.dumps(b).encode(), {'content-type': 'application/json'}, method=m)
    try: return json.load(urllib.request.urlopen(r, timeout=60))['value']
    except urllib.error.HTTPError as e: print('driver:', e.read()[:400].decode()); raise
MB = subprocess.getoutput('ls /usr/lib/*/webkit2gtk-4.1/MiniBrowser | head -1')
S = rq('POST', '/session', {'capabilities': {'alwaysMatch': {'webkitgtk:browserOptions': {'binary': MB, 'args': ['--automation']}}}}); s = '/session/' + S['sessionId']
js = lambda c, *a: rq('POST', s + '/execute/sync', {'script': c, 'args': list(a)})
shot = lambda n: open(f'{OUT}/{n}.png', 'wb').write(base64.b64decode(rq('GET', s + '/screenshot')))
try:
    print(S['capabilities'].get('browserName'), S['capabilities'].get('browserVersion'))
    rq('POST', s + '/url', {'url': 'about:blank'}); rq('POST', s + '/window/rect', {'width': W, 'height': H}); time.sleep(.5); w, h = js('return [innerWidth,innerHeight]'); rq('POST', s + '/window/rect', {'width': W + W - w, 'height': H + H - h}); time.sleep(.5); w = js('return innerWidth'); print('window', js('return [innerWidth,innerHeight,devicePixelRatio]'))
    rq('POST', s + '/url', {'url': f'http://127.0.0.1:{srv.server_port}/'})
    js("window.ERR=[];addEventListener('error',e=>ERR.push(e.message+' '+(e.filename||(e.target&&e.target.src)||'')+':'+e.lineno),true);addEventListener('unhandledrejection',e=>ERR.push('promise '+e.reason));document.documentElement.style.scrollBehavior='auto'"); time.sleep(4)
    print(json.dumps(js("const g=document.createElement('canvas').getContext('webgl');return {gl:!!g,p3:document.documentElement.className,wide:document.documentElement.scrollWidth,frames:window.READY,tall:document.documentElement.scrollHeight}")))
    IDS = js("return [...document.querySelectorAll('main>section')].map(e=>e.id)")
    if os.environ.get('ONLY'): IDS = os.environ['ONLY'].split(',')
    if os.environ.get('PRESS'): IDS = []
    for i, k in enumerate(IDS):
        js("const e=document.getElementById(arguments[0]);scrollTo(0,arguments[1]?e.offsetTop+innerHeight*.12:0)", k, i); time.sleep(3.4 if k == 'split' else 2.2); f0 = js('return READY'); time.sleep(1); shot(f'{i:02d}-{k}'); print(k, 'frames a second', js('return READY') - f0)
    if not os.environ.get('ONLY'):
        def at(k, o): js("const e=document.getElementById(arguments[0]);scrollTo(0,e.offsetTop+innerHeight*arguments[1])", k, o); time.sleep(1.6)
        def spot(q, n=0): return js("const e=document.querySelectorAll(arguments[0])[arguments[1]];if(!e)return null;const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]", q, n)
        def move(P, ms=16):
            A = [{'type': 'pointerMove', 'duration': 0, 'x': int(P[0][0]), 'y': int(P[0][1])}, {'type': 'pointerDown', 'button': 0}] + [{'type': 'pointerMove', 'duration': ms, 'x': int(x), 'y': int(y)} for x, y in P[1:]] + [{'type': 'pointerUp', 'button': 0}]
            rq('POST', s + '/actions', {'actions': [{'type': 'pointer', 'id': 'm', 'parameters': {'pointerType': 'mouse'}, 'actions': A}]})
        def tap(q, n=0, z=.9):
            c = spot(q, n)
            if not c or not (0 < c[1] < H and 0 < c[0] < w): print('   out of sight', q, n, c); return
            move([c]); time.sleep(z)
        txt = lambda q: js("const e=document.querySelector(arguments[0]);return e?e.innerText.replace(/\\s+/g,' ').slice(0,90):null", q)
        def ok(n, v, more=''): print('ok  ' if v else 'FAIL', n, more)
        at('strength', .3); time.sleep(2); g = spot('#graph')
        for n in range(2): a = js('return [READY,performance.now()]'); move([[g[0] + 120, g[1]]] + [[g[0] + 120 - i * 4, g[1]] for i in range(60)], 20); b = js('return [READY,performance.now()]'); print('dragging', round((b[0]-a[0])/(b[1]-a[1])*1000, 1), txt('.read'))
        js("document.querySelectorAll('#lifts button')[2].click();window.A0=[READY,performance.now()]"); time.sleep(.8); b = js('return [READY-A0[0],performance.now()-A0[1]]'); print('changing lift', round(b[0]/b[1]*1000, 1))
        at('cycle', .15); time.sleep(1.5); g = spot('#ring'); r = js("return document.querySelector('#ring').offsetWidth/2*.9"); import math; a = js('return [READY,performance.now()]'); move([spot('#rk')] + [[g[0] + math.cos(1 + i * .06) * r, g[1] + math.sin(1 + i * .06) * r] for i in range(60)], 20); b = js('return [READY,performance.now()]'); print('ring', round((b[0]-a[0])/(b[1]-a[1])*1000, 1))
        at('share', .2); time.sleep(1.5); g = spot('.fan'); a = js('return [READY,performance.now()]'); [move([[g[0] + 100, g[1]]] + [[g[0] + 100 - i * 10, g[1]] for i in range(20)], 20) for q in range(3)]; time.sleep(.5); b = js('return [READY,performance.now()]'); print('photos', round((b[0]-a[0])/(b[1]-a[1])*1000, 1))
        js("scrollTo(0,0)"); time.sleep(1.5); js("window.F=[];let l=performance.now(),y=0;(function g(){const n=performance.now();F.push(n-l);l=n;y+=22;scrollTo(0,y);if(y<document.documentElement.scrollHeight-innerHeight)requestAnimationFrame(g);else window.FD=1})()")
        for q in range(30):
            time.sleep(1)
            if js('return !!window.FD'): break
        print('scrolling the whole page', js("const s=F.slice(5).sort((a,b)=>a-b);return {frames:s.length,middle:Math.round(s[s.length>>1]),worst20:Math.round(s[Math.floor(s.length*.95)]),worst:Math.round(s[s.length-1])}"))
    print('errors', js('return ERR'))
finally:
    try: rq('DELETE', s)
    except Exception: pass
    drv.terminate()
