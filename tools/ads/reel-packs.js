/* The Reel, a frame at a time: 30 a second, H.264, with a silent sound track so
   music can go under it in Instagram.
     node tools/ads/reel-packs.js <dir> [lift|food] [look-substring] */
const fs = require('fs'), path = require('path'), http = require('http'), { spawn } = require('child_process'), { chromium } = require('playwright');
const { LOOKS } = require('./looks.js'), A = require('./ads.js');
const [DIR, only, like] = process.argv.slice(2), ROOT = path.join(__dirname, '..', '..'), FPS = 30;
(async () => {
  const jobs = []; for (const app of ['lift', 'food']) if (!only || only === app) for (const L of LOOKS[app]) if (!like || L.id.includes(like)) jobs.push([app, L]);
  const sv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end('<p>'); } fs.readFile(u.startsWith('/repo/') ? path.join(ROOT, u.slice(6)) : path.join(DIR, u), (e, d) => { if (e) { console.log('missing', u); r.statusCode = 404; } r.end(d); }); }).listen(0);
  const base = 'http://127.0.0.1:' + sv.address().port, b = await chromium.launch();
  await Promise.all([0, 1, 2, 3].slice(0, +process.env.N || 4).map(async () => {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); let j;
    while ((j = jobs.shift())) {
      const [app, L] = j, R = A.reel(app, L, LOOKS), out = path.join(DIR, 'out', app, L.id), t0 = Date.now(); fs.mkdirSync(out, { recursive: true });
      await p.goto(base + '/'); await p.setContent(R.html, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
      const f = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest', '-c:v', 'libx264', '-preset', 'fast', '-crf', '20', '-pix_fmt', 'yuv420p', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', path.join(out, 'reel.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let i = 0; i < R.ms / 1000 * FPS; i++) { await p.evaluate((ms) => window.seek(ms), i * 1000 / FPS); const s = await p.screenshot({ type: 'jpeg', quality: 93 }); if (!f.stdin.write(s)) await new Promise((r) => f.stdin.once('drain', r)); }
      f.stdin.end(); await new Promise((r) => f.on('close', r)); console.log('reel', app, L.id, ((Date.now() - t0) / 1000).toFixed(0) + 's', (fs.statSync(path.join(out, 'reel.mp4')).size / 1e6).toFixed(1) + 'MB');
    }
  }));
  await b.close(); sv.close();
})();
