/* THE PAGE ON A SLOW CONNECTION: what is on screen when, and what is fetched for it.   node slow.js <out> [kilobits a second] [delay ms] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const [, , out, kb = 1600, lag = 150] = process.argv, root = path.join(__dirname, 'site'), MT = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2' };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const s = http.createServer((q, r) => { const f = path.join(root, q.url.replace(/\/$/, '/index.html')), x = path.extname(f); fs.readFile(f, (e, b) => { const z = /html|css|js/.test(x); r.writeHead(e ? 404 : 200, { 'content-type': MT[x] || 'x', ...(z ? { 'content-encoding': 'gzip' } : {}) }); r.end(!e && z ? zlib.gzipSync(b) : b); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 390, height: 664 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }), c = await p.context().newCDPSession(p);
  await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: +lag, downloadThroughput: kb * 125, uploadThroughput: kb * 60 });
  const t0 = Date.now(), L = {}; c.on('Network.requestWillBeSent', (e) => { L[e.requestId] = { u: e.request.url.split('/').pop() || 'page', a: Date.now() - t0 }; }); c.on('Network.loadingFinished', (e) => { if (L[e.requestId]) Object.assign(L[e.requestId], { z: Date.now() - t0, k: Math.round(e.encodedDataLength / 1024) }); });
  p.goto('http://127.0.0.1:' + s.address().port + '/').catch(() => 0);
  for (const t of [600, 1500, 2200, 2600, 3000, 3400, 3900, 5000]) { await new Promise((r) => setTimeout(r, Math.max(0, t - (Date.now() - t0)))); await p.screenshot({ path: out + '/' + String(t).padStart(5, '0') + '.png', timeout: 4000 }).catch(() => 0); }
  Object.values(L).sort((a, b) => a.a - b.a).forEach((e) => console.log(String(e.a).padStart(6), String(e.z || '…').padStart(6), String(e.k || '').padStart(5) + 'K', e.u));
  console.log('first paint', await p.evaluate(() => performance.getEntriesByType('paint').map((e) => e.name + ' ' + Math.round(e.startTime)).join(', ')));
  await b.close(); s.close();
})();
