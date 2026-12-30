/* pictures of view.html: node shot.js <out.png> <w>x<h>[x dpr] '<json pose>' ...  side by side */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [, , out, size, ...P] = process.argv, [w, h, d = 1] = size.split('x').map(Number);
(async () => { const s = http.createServer((q, r) => fs.readFile(path.join(__dirname, q.url.split('?')[0]), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': q.url.endsWith('html') ? 'text/html' : 'application/octet-stream' }); r.end(b); })).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: d });
  p.on('console', m => console.log(m.text().slice(0, 900))); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('http://127.0.0.1:' + s.address().port + '/view.html'); await p.waitForFunction(() => document.title === 'ok', null, { timeout: 40000 });
  for (const [i, j] of P.entries()) { console.log(JSON.stringify(await p.evaluate(o => pose(o), JSON.parse(j)))); await p.screenshot({ path: out.replace('.png', '-' + i + '.png') }); } await b.close(); s.close(); })();
