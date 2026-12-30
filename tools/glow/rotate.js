/* turned on its side and back in every part; then left open and scrolled up and down for a while: is it still quick, does it grow */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, 'site');
const MT = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2' };
(async () => {
  const s = http.createServer((q, r) => { const f = path.join(root, q.url.replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': MT[path.extname(f)] || 'x' }); r.end(b); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true });
  p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()); });
  await p.goto('http://127.0.0.1:' + s.address().port + '/'); await p.waitForTimeout(1500); await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  const ids = await p.evaluate(() => [...document.querySelectorAll('main>section')].map((e) => e.id)), where = () => p.evaluate(() => { const y = innerHeight / 2; for (const e of document.querySelectorAll('main>section')) { const r = e.getBoundingClientRect(); if (r.top <= y && r.bottom > y) return e.id; } });
  for (const k of ids) {
    await p.evaluate((k) => { const e = document.getElementById(k); scrollTo(0, e.offsetTop + Math.max(0, e.offsetHeight / 2 - innerHeight / 2)); }, k); await p.waitForTimeout(500); const a = await where();
    await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(500); const l = await where(), wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); await p.setViewportSize({ width: 390, height: 664 }); await p.waitForTimeout(500); const c = await where();
    console.log(a === l && a === c && wide <= 0 ? 'ok  ' : 'look', k, a, l, c, wide);
  }
  const c = await p.context().newCDPSession(p); await c.send('Performance.enable'); const m = async () => { await c.send('HeapProfiler.collectGarbage'); const o = {}; (await c.send('Performance.getMetrics')).metrics.forEach((x) => { o[x.name] = x.value; }); return [Math.round(o.JSHeapUsedSize / 1e5) / 10 + ' MB', o.Nodes + ' nodes', o.JSEventListeners + ' listeners'].join(', '); };
  console.log('start', await m());
  for (let r = 0; r < 3; r++) { await p.evaluate(async () => { const h = document.documentElement.scrollHeight; for (let d = 0; d < 2; d++) for (let i = 0; i <= 60; i++) { scrollTo(0, (d ? 60 - i : i) / 60 * h); await new Promise((r) => setTimeout(r, 60)); } }); console.log('after', r + 1, await m()); }
  await b.close(); s.close();
})();
