/* THE RACE FILM: D=<work folder> node film.js <out> 0 2 & node film.js <out> 1 2     or     node film.js <out> 0 1 1,9.5,14      for stills at those seconds
   The work folder holds film/0072.jpg ... (the track, from track/race.py) and app/friends, app/you, app/chris (from app.js). */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const [, , OUT, A = 0, B = 1, ST] = process.argv, ROOT = path.join(__dirname, '../../..'), D = path.resolve(process.env.D || '.'), FPS = 30, M = { html: 'text/html', js: 'text/javascript', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', json: 'application/json' };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const s = http.createServer((q, r) => { const u = q.url.split('?')[0], f = u.startsWith('/__w/') ? D + u.slice(4) : ROOT + u; if (!fs.existsSync(f)) { console.log('missing', u); r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => { console.log('ERR', e.message); process.exitCode = 1; }); await p.goto('http://127.0.0.1:' + s.address().port + '/tools/scroll/' + (process.env.PAGE || 'race') + '/film.html'); await p.evaluate(() => READY);
  const N = Math.round(await p.evaluate(() => LEN) * FPS), L = ST ? ST.split(',').map((x) => Math.round(x * FPS)) : Array.from({ length: N }, (_, i) => i).filter((i) => i >= (+process.env.FROM || 0) && i % B === +A), t0 = Date.now(); let n = 0;
  for (const i of L) { const f = OUT + '/' + String(i).padStart(4, '0') + '.jpg'; if (!ST && fs.existsSync(f)) continue; await p.evaluate((t) => SEEK(t), i / FPS); await p.screenshot({ path: f, type: 'jpeg', quality: 96 }); n++; }
  console.log('done', n, 'of', N, ((Date.now() - t0) / n / 1000).toFixed(2) + 's a frame'); await b.close(); s.close();
})();
