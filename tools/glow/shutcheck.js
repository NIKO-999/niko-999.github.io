/* Real taps: a medal is opened and then sent home by its X, by a tap beside it, by a tap on another part of the page and by Escape. node shutcheck.js */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, 'site');
const MT = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2' };
(async () => {
  const s = http.createServer((q, r) => fs.readFile(path.join(root, q.url.replace(/\/$/, '/index.html')), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': MT[path.extname(q.url)] || 'text/html' }); r.end(b); })).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0;
  await Promise.all([[390, 664], [320, 568], [1280, 800]].map(async ([w, h]) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 500 }); p.on('pageerror', (e) => { bad++; console.log('ERR', e.message); });
    await p.goto('http://127.0.0.1:' + s.address().port + '/'); await p.waitForTimeout(900);
    await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; const r = document.querySelector('#mdl').getBoundingClientRect(); scrollTo(0, scrollY + r.top + r.height / 2 - innerHeight / 2); }); await p.waitForTimeout(1500);
    const open = () => p.evaluate(() => [...document.querySelectorAll('.mb')].filter((e) => !e.inert).length), seen = () => p.evaluate(() => [...document.querySelectorAll('.mc')].filter((e) => getComputedStyle(e).visibility === 'visible').length);
    const at = (q) => p.evaluate((q) => { const l = [...document.querySelectorAll(q)].map((e) => e.getBoundingClientRect()).filter((r) => r.left > 4 && r.right < innerWidth - 4 && r.width); const r = l[l.length >> 1]; return [r.x + r.width / 2, r.y + r.height / 2]; }, q);
    const ways = { 'the X': async () => { const x = await p.evaluate(() => { const r = [...document.querySelectorAll('.mx')].find((e) => !e.inert).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await p.touchscreen.tap(...x); }, 'beside it': async () => p.touchscreen.tap(8, h / 2), 'the page above': async () => p.touchscreen.tap(w / 2, 82), 'Escape': async () => p.keyboard.press('Escape') };
    for (const [n, f] of Object.entries(ways)) { await p.touchscreen.tap(...await at('.wall button')); await p.waitForTimeout(1100); const a = await open(); await f(); await p.waitForTimeout(800); const c = await open(), v = await seen(), ok = a === 1 && c === 0 && v === 0; if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', w, n, a, c, v); }
  }));
  await b.close(); s.close(); console.log(bad ? 'FAIL' : 'all right'); process.exit(bad ? 1 : 0);
})();
