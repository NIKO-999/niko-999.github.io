/* THE WHOLE PAGE AS IT IS SCROLLED, a screen at a time without a gap, each after it has settled: for judging the rhythm of it.   node strip.js <out> <w>x<h> [from] [to]   (in screens) */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [, , out, size = '390x664', from = 0, to = 99] = process.argv, [w, h] = size.split('x').map(Number), root = path.join(__dirname, 'site'), J = 3;
const MT = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2' };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const s = http.createServer((q, r) => { const f = path.join(root, q.url.replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': MT[path.extname(f)] || 'x' }); r.end(b); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  await Promise.all(Array.from({ length: J }, async (_, k) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 900, isMobile: w < 900 });
    await p.goto('http://127.0.0.1:' + s.address().port + '/'); await p.waitForTimeout(1200);
    const n = Math.min(+to, await p.evaluate(() => Math.ceil(document.documentElement.scrollHeight / innerHeight)));
    for (let i = +from + k; i < n; i += J) { await p.evaluate((i) => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, i * innerHeight); }, i); await p.waitForTimeout(2300); await p.screenshot({ path: path.join(out, String(i).padStart(2, '0') + '.png') }); }
  }));
  await b.close(); s.close();
})();
