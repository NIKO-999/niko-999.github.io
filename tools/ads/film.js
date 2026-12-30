/* THE WORKOUT FILM: one phone, the real app being used in it, and a camera.
   Cuts land on half seconds, so it sits on any 120 beats a minute track.
     node tools/ads/film.js <dir> [look-substring]          the films
     FRAMES=500,3000 node tools/ads/film.js <dir> <look>    stills, to look at */
const fs = require('fs'), path = require('path'), http = require('http'), { spawn } = require('child_process'), { chromium } = require('playwright');
const { LOOKS } = require('./looks.js'), A = require('./ads.js'), [DIR, like] = process.argv.slice(2), ROOT = path.join(__dirname, '..', '..'), FPS = 30, END = 29500, COUNT = 225; /* lfBadges().length in the app on 2026-12-24 */
const mid = (b, dx) => [b[0] + b[2] / 2 + (dx || 0), b[1] + b[3] / 2];
function script(m, p) {
  const B = m.boxes, a = (s) => `<span style="color:${p.t}">${s}</span>`;
  return {
    /* what is on the phone: from, name, how it arrives. A run plays, then holds its last frame until the next */
    scr: [[0, 'ses0'], [3300, 'ses1', 'fade'], [5000, 'tick1*'], [5700, 'set1', 'fade'], [6600, 'tick2*'], [7300, 'set2', 'fade'],
      [8000, 'prog2', 'push'], [8400, 'graph*'], [9700, 'graph', 'fade'], [11000, 'prog', 'fade'], [13000, 'cal', 'push'],
      [15000, 'cycle*'], [16100, 'cyc', 'fade'], [17100, 'sym', 'rise'], [18200, 'sym2', 'fade'],
      [20000, 'rings*'], [21900, 'fr', 'fade'], [22300, 'vs*'], [24000, 'vs', 'fade'], [25000, 'badge*'], [28000, 'badge']],
    /* the camera: when it has arrived, the point of the screen it looks at, how big a point is, tilt */
    cam: [[0, 195, 330, 2.95, 0], [2400, 195, 326, 2.75, 0], [3000, 150, 318, 3.15, 0], [4300, 170, 322, 3.05, 0], [4900, 197, 312, 2.72, 0], [6300, 197, 304, 2.8, 0], [7900, 195, 470, 2.02, 0],
      [8300, 195, B.hack[1] + 60, 2.5, 0], [9200, 195, 590, 2.5, 0], [10600, 195, 612, 2.68, 0], [11400, 195, 440, 2.5, 0], [12900, 195, 560, 2.5, 0], [13500, 195, 465, 2.1, -4], [14800, 195, 465, 2.2, -2],
      [15600, 195, 330, 2.45, 0], [16700, 195, 370, 2.5, 0], [17400, 195, 570, 2.4, 0], [18500, 195, 640, 2.62, 0], [19700, 195, 640, 2.72, 0],
      [20400, 195, 330, 2.45, 0], [21700, 195, 370, 2.4, 0], [22700, 195, B.vs[1] + B.vs[3] / 2 + 12, 2.62, 0], [24700, 195, B.vs[1] + B.vs[3] / 2 + 12, 2.74, 0], [25300, 195, 420, 2.15, 0], [27000, 195, 420, 2.3, 0]],
    tap: [[3150, ...mid(B.aim)], [4950, ...mid(B.chk1)], [6550, ...mid(B.chk2)], [8350, 240, B.hack[1] + B.hack[3] / 2], [16950, ...mid(B.sym)], [18100, ...mid(B.energy)], [22200, ...mid(B.jordan, -40)]],
    /* ticking the first set closes a row above it, so the card moves up: the screen is held down by as much, and the eye stays put */
    hold: [5000, 8000, B.chk2[1] - B.next1[1]],
    /* a lit patch of the screen, the rest let down: from, to, x, y, w, h */
    lit: [[300, 2500, 63, B.chk1[1] - 3, 74, B.chk3[1] + 47 - B.chk1[1]], [2600, 3250, B.aim[0] - 7, B.aim[1] - 6, B.aim[2] + 14, B.aim[3] + 12], [18450, 19900, 14, B.coach[1] - 122, 362, 114]],
    say: [[0, `What did you<br>${a('lift last time?')}`], [2500, `Solva knows.<br>${a('Now beat it.')}`], [5000, `${a('New PR.')}<br>Logged in a tap.`, 'f'], [8000, `That's progressive<br>${a('overload.')}`], [10800, `Every lift.<br>${a('Going up.')}`], [13000, `Every session,<br>${a('on the record.')}`],
      [15000, `Train with<br><span style="color:${p.D ? '#ff6f9c' : '#c42a5f'}">your cycle.</span>`, 'c'], [17500, `Feeling strong?<br><span style="color:${p.D ? '#ff6f9c' : '#c42a5f'}">Your coach adapts.</span>`, 'c'],
      [20000, `Race your<br>${a('friends.')}`], [22400, `You vs them.<br>${a('Every week.')}`], [25000, `Earn the<br>${a('badge.')}`], [26900, `${m.count} badges<br>${a('to chase.')}`], [28000, '']],
    wall: 26900, end: 28000
  };
}
function html(L, m) {
  const p = A.pal('lift', L); m.count = COUNT; const q = script(m, p), W = 1080, H = 1920, hot = A.pal('lift', { key: 'pink', mode: L.mode, id: '' }), BD = ['week', 'onfire', 'stormc', 'pr25', 'wo100', 'drakefire', 'five5', 'valentine', 'v5m', 'lucky7', 'dl3', 'phoenix', 'marathon', 'goal', 'forge', 'clockwork'];
  const run = function (Q) {
    const $ = (s) => document.querySelector(s), out = (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x), io = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x < .5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
    const ph = $('#ph'), im = [$('#s0'), $('#s1')], tap = $('#tap'), lit = $('#lit'), last = (l, t) => { let r = 0; l.forEach((x, i) => { if (x[0] <= t) r = i; }); return r; };
    const src = (e, t) => { if (!e[1].endsWith('*')) return e[1]; const n = e[1].slice(0, -1), at = Q.runs[n]; let i = 0; while (i < at.length - 1 && at[i + 1] <= t - e[0]) i++; return n + '-' + String(i).padStart(3, '0'); };
    const held = (t) => t >= Q.hold[0] && t < Q.hold[1] ? Q.hold[2] * 3 : 0;
    const set = async (el, s) => { s = '/film/' + Q.id + '/' + s + '.jpg'; if (el.dataset.s !== s) { el.dataset.s = s; el.src = s; await el.decode(); } };
    window.seek = async (t) => {
      /* the screen */
      const i = last(Q.scr, t), e = Q.scr[i], d = t - e[0], D = { fade: 160, push: 420, rise: 420 }[e[2]] || 0, k = D ? (e[2] === 'fade' ? Math.min(1, d / D) : out(d / D)) : 1;
      await set(im[1], src(e, t)); im[1].style.opacity = e[2] === 'fade' ? k : 1; im[1].style.transform = e[2] === 'push' ? `translateX(${(1 - k) * 100}%)` : `translateY(${held(t)}px)`; im[1].style.clipPath = e[2] === 'rise' ? `inset(${(1 - k) * 100}% 0 0 0)` : 'none';
      if (k < 1 && i) { await set(im[0], src(Q.scr[i - 1], t)); im[0].style.visibility = 'visible'; im[0].style.transform = e[2] === 'push' ? `translateX(${-k * 30}%)` : `translateY(${held(t)}px)`; } else im[0].style.visibility = 'hidden';
      /* the camera */
      const c = last(Q.cam, t), a = Q.cam[c], b = Q.cam[c + 1] || a, u = io((t - a[0]) / Math.max(1, b[0] - a[0])), v = a.map((x, n) => x + (b[n] - x) * u), inn = out((t + 500) / 900), gone = io((t - Q.wall + 250) / 600);
      ph.style.transform = `translate(540px, ${1180 + (1 - inn) * 260 + gone * 2700}px) rotate(${v[4]}deg) scale(${v[3] / 3 * (.94 + .06 * inn)}) translate(${-v[1] * 3}px, ${-v[2] * 3}px)`;
      /* the finger */
      const f = Q.tap.find((x) => t > x[0] - 420 && t < x[0] + 420); tap.style.opacity = 0;
      if (f) { const g = t - f[0]; tap.style.opacity = g < 0 ? Math.min(1, (g + 420) / 160) : Math.max(0, 1 - g / 380); tap.style.transform = `translate(${f[1] * 3}px, ${f[2] * 3 + (g < 0 ? Math.max(0, -g - 120) * .35 : 0)}px) scale(${g < 0 ? 1 - .28 * Math.max(0, 1 + g / 140) : .72 + g / 420 * 1.5})`; }
      const l = Q.lit.find((x) => t > x[0] && t < x[1]); lit.style.opacity = 0; if (l) { lit.style.opacity = Math.min(1, (t - l[0]) / 260, (l[1] - t) / 200); ['left', 'top', 'width', 'height'].forEach((n, j) => lit.style[n] = l[j + 2] * 3 + 'px'); }
      /* the words: each line up from behind an edge of its own */
      const s = last(Q.say, t); document.querySelectorAll('.say').forEach((el, n) => { const on = n === s || (n === s - 1 && t - Q.say[s][0] < 200); el.style.display = on ? 'block' : 'none'; if (!on) return; const t0 = Q.say[n][0], bye = n < s ? (t - Q.say[s][0]) / 200 : 0; [...el.querySelectorAll('.ln')].forEach((x, j) => { const y = out((t - t0 - (n ? 210 : 60) + (n ? 0 : 900) - j * (n ? 110 : 1150)) / 620); x.firstChild.style.transform = `translateY(${(1 - y) * 112 - bye * 112}%)`; }); });
      /* the ground behind */
      const lay = (c) => { let o = 0; Q.say.forEach((x, n) => { if (x[2] === c) { const z = (Q.say[n + 1] || [1e9])[0]; if (t >= x[0] - 1 && t < z + 300) o = Math.max(o, Math.min(1, (t - x[0]) / (c === 'f' ? 120 : 500), (z + 300 - t) / 300)); } }); return o; };
      $('#gf').style.opacity = lay('f'); $('#gc').style.opacity = Math.min(1, lay('c')); document.body.classList.toggle('onf', lay('f') > .5);
      /* the wall of badges, and the name */
      const w = t - Q.wall; $('#wall').style.display = w > 0 && t < Q.end + 500 ? 'grid' : 'none'; document.querySelectorAll('#wall img').forEach((x, n) => { const r = Math.floor(n / 4), z = out((w - ((n % 4) + r) * 55) / 620), q = io((t - Q.end + 60) / 420); x.style.transform = `translateY(${(1 - z) * 900 - q * 1500}px) rotate(${(1 - z) * (n % 2 ? 60 : -60)}deg) scale(${.4 + .6 * z})`; x.style.opacity = z; });
      const n = out((t - Q.end) / 800); $('.end').style.opacity = n; $('.end').style.transform = `translateY(${(1 - n) * 420}px)`;
    };
  };
  const Q = Object.assign({ id: L.id, runs: m.runs }, q), E = A.D.lift['9-solva']('lift', L, p, A.SHAPE.reel, LOOKS), endh = E.slice(E.indexOf('<div class="end"'));
  const say = q.say.map(([, s, f]) => `<div class="say${f === 'f' ? ' inv' : ''}">${s.split('<br>').map((x) => `<div class="ln"><h1>${x}</h1></div>`).join('')}</div>`).join('');
  return `<!doctype html><meta charset="utf-8"><style>${A.css(p)}
#st{position:absolute;inset:0;-webkit-mask-image:linear-gradient(transparent 505px,#000 640px)}#ph{position:absolute;left:0;top:0;width:1170px;height:2532px;transform-origin:0 0}
.shell{position:absolute;inset:-38px;border-radius:200px;background:#000;border:8px solid ${p.D ? '#3a3942' : '#1b1a1e'};box-shadow:0 90px 200px rgba(0,0,0,${p.D ? .65 : .32})}.scr{position:absolute;inset:0;border-radius:160px;overflow:hidden;background:#000}.scr img{position:absolute;left:0;top:0;width:1170px;height:2532px}
.scr .st{transform:scale(3);z-index:4;color:${p.D ? '#fff' : '#111'}}#lit{position:absolute;border-radius:42px;box-shadow:0 0 0 5px ${p.t},0 0 60px 10px ${p.t}77,0 0 0 4000px ${p.D ? 'rgba(0,0,0,.62)' : 'rgba(20,18,24,.42)'}}
#tap{position:absolute;left:-66px;top:-66px;width:132px;height:132px;border-radius:50%;background:rgba(255,255,255,.42);border:7px solid #fff;box-shadow:0 8px 40px rgba(0,0,0,.45);z-index:5}
.say{position:absolute;left:0;right:0;top:236px;text-align:center;z-index:8}.ln{overflow:hidden;padding:0 20px .16em;margin-bottom:-.16em;font-size:114px}.ln h1{font-size:114px;line-height:1.02}.inv h1,.inv span{color:${p.onA}!important}
#gf,#gc{position:absolute;inset:0;opacity:0}#wall{position:absolute;left:0;right:0;top:560px;grid-template-columns:repeat(4,224px);gap:16px 26px;justify-content:center;z-index:6}#wall img{width:224px;height:224px;filter:drop-shadow(0 22px 26px rgba(0,0,0,${p.D ? .6 : .28}))}</style>
<div class="a" style="width:${W}px;height:${H}px">${A.ground(p, W, H, { sun: null, hill: 1250 })}<div id="gf">${A.field(p)}</div><div id="gc">${A.ground(hot, W, H)}</div>
<div id="st"><div id="ph"><div class="shell"></div><div class="scr"><img id="s0"><img id="s1"><div class="st"><b>9:41</b><u></u></div><div id="lit"></div><div id="tap"></div></div></div></div>${say}
<div id="wall">${BD.map((b) => `<img src="/repo/lift/bd/${b}.webp">`).join('')}</div>${endh}</div><script>(${run})(${JSON.stringify(Q).replace(/</g, '\\u003c')})</script>`;
}
(async () => {
  const sv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end('<p>'); } fs.readFile(u.startsWith('/repo/') ? path.join(ROOT, u.slice(6)) : path.join(DIR, u), (e, d) => { if (e) { console.log('missing', u); r.statusCode = 404; } r.setHeader('cache-control', 'max-age=9999'); r.end(d); }); }).listen(0);
  const base = 'http://127.0.0.1:' + sv.address().port, b = await chromium.launch(), F = process.env.FRAMES;
  const jobs = LOOKS.lift.filter((L) => (!like || L.id.includes(like)) && fs.existsSync(path.join(DIR, 'film', L.id, 'meta.json')));
  /* one look can be cut in parts drawn at once, then joined */
  const open = async (L) => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => console.log(L.id, 'ERR', e.message)); await p.goto(base + '/'); await p.setContent(html(L, JSON.parse(fs.readFileSync(path.join(DIR, 'film', L.id, 'meta.json')))), { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); return p; };
  if (F) { for (const L of jobs) { const p = await open(L); let i = 0; for (const t of F.split(',')) { await p.evaluate((ms) => window.seek(ms), +t); const w = await p.evaluate(() => [...document.querySelectorAll('.say')].filter((e) => e.style.display === 'block').flatMap((e) => [...e.querySelectorAll('h1')]).filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent)); if (w.length) console.log('TOO WIDE', t, w); await p.screenshot({ path: path.join(DIR, 'ff' + String(i++).padStart(2, '0') + '.jpg'), type: 'jpeg', quality: 82 }); } } await b.close(); sv.close(); return; }
  for (const L of jobs) {
    const t0 = Date.now(), N = END / 1000 * FPS, K = 4, parts = [];
    await Promise.all(Array.from({ length: K }, async (_, k) => {
      const p = await open(L), out = path.join(DIR, 'film', L.id, 'part' + k + '.mp4'); parts[k] = out;
      const f = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-crf', '19', '-pix_fmt', 'yuv420p', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let i = Math.round(N * k / K); i < Math.round(N * (k + 1) / K); i++) { await p.evaluate((ms) => window.seek(ms), i * 1000 / FPS); if (!f.stdin.write(await p.screenshot({ type: 'jpeg', quality: 93 }))) await new Promise((r) => f.stdin.once('drain', r)); }
      f.stdin.end(); await new Promise((r) => f.on('close', r)); await p.close();
    }));
    const list = path.join(DIR, 'film', L.id, 'parts.txt'), out = path.join(DIR, 'out', 'lift', L.id, 'reel.mp4'); fs.writeFileSync(list, parts.map((x) => `file '${x}'`).join('\n'));
    await new Promise((r) => spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', out], { stdio: 'inherit' }).on('close', r));
    console.log('film', L.id, ((Date.now() - t0) / 1000).toFixed(0) + 's', (fs.statSync(out).size / 1e6).toFixed(1) + 'MB');
  }
  await b.close(); sv.close();
})();
