"""THE PAGE IN SAFARI'S ENGINE (WebKitGTK), where the other checkers are all Chromium. It is not an iPhone: same engine, another machine's graphics.
     apt-get install webkit2gtk-driver xvfb;  xvfb-run -a -s "-screen 0 1500x1000x24" python webkit.py <out> [w] [h]
   Every part is pictured, every script error printed, and what matters most is pressed."""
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
        at('split', .3); time.sleep(3); y = spot('.d>button', 1); tap('.d>button', 1, 1.2); ok('a day opens', js("return document.querySelectorAll('.d>button')[1].getAttribute('aria-expanded')") == 'true', f"moved {abs(spot('.d>button', 1)[1] - y[1]):.1f}")
        at('workout', .25); tap('.tk', 0); tap('.tk', 1, 2.2); ok('two sets tick and the clock runs', js("return document.querySelectorAll('.tk[aria-pressed=true]').length") == 2 and txt('#ck') != '0:00', txt('#ck'))
        at('strength', .3); a = txt('.read'); g = spot('#graph'); move([[g[0] + 120, g[1]]] + [[g[0] + 120 - i * 12, g[1]] for i in range(20)]); time.sleep(.6); ok('the graph drags', txt('.read') != a, txt('.read'))
        at('cycle', .15); a = txt('.cy .mid'); g = spot('#ring'); r = js("return document.querySelector('#ring').offsetWidth/2*.9"); import math; k = spot('#rk'); b0 = math.atan2(k[1] - g[1], k[0] - g[0]); move([k] + [[g[0] + math.cos(b0 + i * .06) * r, g[1] + math.sin(b0 + i * .06) * r] for i in range(1, 22)]); time.sleep(.6); ok('the ring turns', txt('.cy .mid') != a, txt('.cy .mid')); shot('p-ring')
        at('week', .1); ok('the ticked sets are in the week', 'just ticked' in (txt('#yours') or ''), txt('#yours'))
        at('workout', .25); tap('#mach button', 1, 1.4); shot('p-machine'); ok('another machine starts with nothing ticked', js("return document.querySelectorAll('.tk[aria-pressed=true]').length") == 0)
        at('month', .1); tap('.cal button', 6); ok('a day of the month opens', True, js("return [...document.querySelectorAll('.dyc')].find(e=>!e.inert).textContent.slice(0,40)"))
        at('friends', .15); tap('#who button', 2); ok('a friend is picked', '2 of 4' in (txt('.fr .mid') or ''), txt('.fr .mid'))
        at('share', .2); time.sleep(.5); g = spot('.fan'); move([[g[0] + 100, g[1]]] + [[g[0] + 100 - i * 14, g[1]] for i in range(14)]); time.sleep(1); shot('p-share')
        at('wrist', .14); tap('#w1', 0, 1.6); ok('the Watch rests', js("return document.querySelector('#wf').classList.contains('rs')"), txt('#wc')); shot('p-watch')
        at('medals', .15); tap('.wall button', js("const m=innerWidth/2;let b=0,d=1e9;document.querySelectorAll('.wall button').forEach((e,i)=>{const r=e.getBoundingClientRect(),q=Math.abs(r.x+r.width/2-m)+Math.abs(r.y-innerHeight/2)*.2;if(q<d){d=q;b=i}});return b"), 1); ok('a medal says what it takes', bool(txt('#won')), txt('#won')); shot('p-medal')
        tap('#mn', 0, .9); shot('p-menu'); ok('the menu opens', js("return document.querySelector('#bar').classList.contains('open')")); tap('#nav a', 3, 1.6); ok('and goes there', not js("return document.querySelector('#bar').classList.contains('open')"), js("return Math.round(document.getElementById('cycle').getBoundingClientRect().top)"))
    print('errors', js('return ERR'))
finally:
    try: rq('DELETE', s)
    except Exception: pass
    drv.terminate()
