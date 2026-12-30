/* The unbroken take, set into a picture: a phone, a camera on a spring, a
   finger, and words that change one at a time. Nothing cuts.
     node tools/ads/take-film.js <dir> <look>
     FRAMES=0,1500 node tools/ads/take-film.js <dir> <look>   stills */
const fs = require('fs'), path = require('path'), http = require('http'), { spawn } = require('child_process'), { chromium } = require('playwright');
const { LOOKS } = require('./looks.js'), A = require('./ads.js'), [DIR, look] = process.argv.slice(2), ROOT = path.join(__dirname, '..', '..');
const L = LOOKS.lift.find((l) => l.id === look), M = JSON.parse(fs.readFileSync(path.join(DIR, 'take', look, 'events.json'))), FPS = M.fps, ENDS = 3000;
const endAt = M.ev.find((e) => e.k === 'end').t, N = Math.round((endAt + ENDS) * FPS / 1000);
/* THE CAMERA IS A WEIGHT ON A SPRING: it is always chasing one framing, so a new one arriving mid-move bends its path and never jerks it */
const CUTS = JSON.parse(fs.readFileSync(path.join(DIR, 'take', look, 'cuts.json')));
const cams = M.ev.filter((e) => e.k === 'cam'), track = []; { let c = cams[0], v = [c.x, c.y, c.z], g = v.slice(), u = [0, 0, 0], q = 0;
  for (let i = 0; i < N; i++) { const t = i * 1000 / FPS; while (cams[q + 1] && cams[q + 1].t <= t) c = cams[++q]; const w = 6200 / Math.max(700, c.d), to = [c.x, c.y, c.z]; for (let s = 0; s < 4; s++) { const h = 1 / FPS / 4; for (let k = 0; k < 3; k++) { g[k] += (to[k] - g[k]) * Math.min(1, h * w * 1.6); u[k] += (w * w * (g[k] - v[k]) - 2 * w * u[k]) * h; v[k] += u[k] * h; } } track.push(v.map((x) => +x.toFixed(4))); } }
const say = M.ev.filter((e) => e.k === 'say'), taps = M.ev.filter((e) => e.k === 'tap');
function html() {
  const p = A.pal('lift', L), E = A.D.lift['9-solva']('lift', L, p, A.SHAPE.reel, LOOKS), run = (Q) => {
    const $ = (s) => document.querySelector(s), cl = (x) => Math.max(0, Math.min(1, x)), out = (x) => 1 - Math.pow(1 - cl(x), 4), io = (x) => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    document.querySelectorAll('.say h1').forEach((h) => { h.style.display = 'table'; h.style.margin = '0 auto'; const w = h.getBoundingClientRect().width; if (w > 950) h.style.fontSize = 98 * 950 / w + 'px'; });
    window.seek = async (i) => {
      const t = i * 1000 / Q.fps, im = $('#s'), f = '/take/' + Q.id + '/' + String(Math.min(i, Q.n - 1)).padStart(5, '0') + '.jpg';
      if (im.dataset.f !== f) { im.dataset.f = f; im.src = f; await im.decode(); }
      /* the app changes tab in one frame: the old screen is let go of over a quarter second */
      const ov = $('#o'), c = Q.cuts.filter((k) => i >= k && i < k + 17).pop(); ov.style.opacity = 0; if (c !== undefined) { const g = '/take/' + Q.id + '/' + String(c - 1).padStart(5, '0') + '.jpg'; if (ov.dataset.f !== g) { ov.dataset.f = g; ov.src = g; await ov.decode(); } ov.style.opacity = 1 - io((i - c + 1) / 17); }
      const [x, y, z] = Q.track[i], g = io((t - Q.end) / 1000);
      $('#ph').style.transform = `translate(540px, ${1120 + g * 1750}px) scale(${z / 3}) translate(${-x * 3}px, ${-y * 3}px)`;
      const T = $('#tap'), e = Q.taps.find((q) => t > q.t - 300 && t < q.t + 320); T.style.opacity = 0;
      if (e) { const d = t - e.t; T.style.opacity = d < 0 ? out((d + 300) / 220) : 1 - io(d / 320); T.style.transform = `translate(${e.x * 3}px, ${e.y * 3}px) scale(${d < 0 ? 1.18 - .32 * io((d + 200) / 200) : .86 + .3 * out(d / 320)})`; }
      Q.say.forEach((s, n) => { const el = $('#w' + n), nx = Q.say[n + 1] ? Q.say[n + 1].t : Q.end - 150, a = n ? s.t + 230 : -9999; el.style.visibility = t < a || t > nx + 240 ? 'hidden' : 'visible'; const bye = io((t - nx) / 220); [...el.children].forEach((h, j) => { const k = out((t - a - j * 80) / 620); h.style.opacity = k * (1 - bye); h.style.transform = `translateY(${(1 - k) * 30 - bye * 16}px)`; }); });
      const k = out((t - Q.end - 520) / 1000), en = $('.end'); en.style.opacity = k; en.style.transform = `translateY(${(1 - k) * 90}px)`;
    };
  };
  const Q = { id: look, fps: FPS, n: M.n, end: endAt, track, taps, say, cuts: CUTS };
  return `<!doctype html><meta charset="utf-8"><style>${A.css(p)}
#st{position:absolute;inset:0;-webkit-mask-image:linear-gradient(transparent 412px,#000 470px)}#ph{position:absolute;left:0;top:0;width:1170px;height:2532px;transform-origin:0 0}
.shell{position:absolute;inset:-34px;border-radius:196px;background:#000;border:7px solid ${p.D ? '#3b3f3c' : '#1b1a1e'};box-shadow:0 90px 200px rgba(0,0,0,${p.D ? .6 : .3})}.scr{position:absolute;inset:0;border-radius:160px;overflow:hidden;background:#000}.scr img{position:absolute;left:0;top:0;width:1170px;height:2532px}.scr .st{transform:scale(3);z-index:4;color:${p.D ? '#fff' : '#111'}}
#tap{position:absolute;left:-63px;top:-63px;width:126px;height:126px;border-radius:50%;background:rgba(255,255,255,.34);border:6px solid rgba(255,255,255,.95);box-shadow:0 10px 40px rgba(0,0,0,.4);z-index:5}
.say{position:absolute;left:0;right:0;top:196px;text-align:center;z-index:8}.say h1{font-size:98px;line-height:1.04}.say h1+h1{color:${p.t}}</style>
<div class="a" style="width:1080px;height:1920px">${A.ground(p, 1080, 1920, { sun: null, hill: 1250 })}<div id="st"><div id="ph"><div class="shell"></div><div class="scr"><img id="s"><img id="o"><div class="st"><b>6:40</b><u></u></div><div id="tap"></div></div></div></div>
${say.map((s, i) => `<div class="say" id="w${i}"><h1>${s.a}</h1><h1>${s.b}</h1></div>`).join('')}${E.slice(E.indexOf('<div class="end"'))}</div><script>(${run})(${JSON.stringify(Q)})</script>`;
}
(async () => {
  const sv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end('<p>'); } fs.readFile(u.startsWith('/repo/') ? path.join(ROOT, u.slice(6)) : path.join(DIR, u), (e, d) => { if (e) { console.log('missing', u); r.statusCode = 404; } r.end(d); }); }).listen(0);
  const b = await chromium.launch(), open = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto('http://127.0.0.1:' + sv.address().port + '/'); await p.setContent(html(), { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); return p; };
  if (process.env.FRAMES) { const p = await open(); let i = 0; for (const t of process.env.FRAMES.split(',')) { await p.evaluate((k) => window.seek(k), Math.min(N - 1, Math.round(+t * FPS / 1000))); await p.screenshot({ path: path.join(DIR, 'ff' + String(i++).padStart(2, '0') + '.jpg'), type: 'jpeg', quality: 82 }); } await b.close(); sv.close(); return; }
  const t0 = Date.now(), K = 4, dir = path.join(DIR, 'take', look), parts = [];
  await Promise.all(Array.from({ length: K }, async (_, k) => {
    const p = await open(), out = path.join(dir, 'part' + k + '.mp4'); parts[k] = out;
    const f = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = Math.round(N * k / K); i < Math.round(N * (k + 1) / K); i++) { await p.evaluate((n) => window.seek(n), i); if (!f.stdin.write(await p.screenshot({ type: 'jpeg', quality: 94 }))) await new Promise((r) => f.stdin.once('drain', r)); }
    f.stdin.end(); await new Promise((r) => f.on('close', r)); await p.close();
  }));
  const list = path.join(dir, 'parts.txt'), out = path.join(DIR, 'Solva-Workout-Film-' + L.name + (L.mode === 'dark' ? '' : '-Light') + '.mp4'); fs.writeFileSync(list, parts.map((x) => `file '${x}'`).join('\n'));
  await new Promise((r) => spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', out], { stdio: 'inherit' }).on('close', r));
  console.log('film', look, (N / FPS).toFixed(1) + 's long,', ((Date.now() - t0) / 1000).toFixed(0) + 's to draw,', (fs.statSync(out).size / 1e6).toFixed(1) + 'MB'); await b.close(); sv.close();
})();
