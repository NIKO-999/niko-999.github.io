/* THE FIRST SECONDS, one picture after another from the moment the page is asked for. The 3D is slow here and the page's own clock slows with it, so nothing is skipped.   node open.js <out> <w>x<h> <pictures> */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [, , out, size = '390x664', n = 10] = process.argv, [w, h] = size.split('x').map(Number), root = path.join(__dirname, 'site');
const MT = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2' };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const s = http.createServer((q, r) => { const f = path.join(root, q.url.replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': MT[path.extname(f)] || 'x' }); r.end(b); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 900, isMobile: w < 900 });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('http://127.0.0.1:' + s.address().port + '/', { waitUntil: 'commit' });
  let last = 0;
  for (let i = 0; i < +n; i++) { await p.screenshot({ path: path.join(out, String(i).padStart(2, '0') + '.png') }); const f = await p.evaluate(() => window.READY || 0); console.log(i, 'frames so far', f); await p.waitForFunction((k) => (window.READY || 0) >= k, f + 5, { timeout: 8000 }).catch(() => {}); last = f; }
  await b.close(); s.close();
})();
