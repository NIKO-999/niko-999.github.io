/* Real taps: a medal, and then a day of the calendar, is opened and sent home by its X, by a tap beside it, by a tap on another part of the page and by Escape. node shutcheck.js */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, 'site');
const MT = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2' };
(async () => {
  const s = http.createServer((q, r) => fs.readFile(path.join(root, q.url.replace(/\/$/, '/index.html')), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': MT[path.extname(q.url)] || 'text/html' }); r.end(b); })).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0;
  await Promise.all([[390, 664], [320, 568], [1280, 800]].map(async ([w, h]) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 500 }); p.on('pageerror', (e) => { bad++; console.log('ERR', e.message); });
    await p.goto('http://127.0.0.1:' + s.address().port + '/'); await p.waitForTimeout(900);
    for (const [S, C, V, X, B] of [['#mdl', '.mb', '.mc', '.mx', '.wall button'], ['#cal', '.dyc', '.dyc', '.dyc button', '.cal button'], ['#bars', '.kb', '.kc', '.kx', '.bars li>button']]) {
    await p.evaluate((S) => { document.documentElement.style.scrollBehavior = 'auto'; const r = document.querySelector(S).getBoundingClientRect(); scrollTo(0, scrollY + r.top + r.height / 2 - innerHeight / 2); }, S); await p.waitForTimeout(1500);
    const open = () => p.evaluate((C) => [...document.querySelectorAll(C)].filter((e) => !e.inert).length, C), seen = () => p.evaluate((V) => [...document.querySelectorAll(V)].filter((e) => getComputedStyle(e).visibility === 'visible').length, V);
    const at = (q) => p.evaluate((q) => { const l = [...document.querySelectorAll(q)].map((e) => e.getBoundingClientRect()).filter((r) => r.left > 4 && r.right < innerWidth - 4 && r.width); const r = l[l.length >> 1]; return [r.x + r.width / 2, r.y + r.height / 2]; }, q);
    const ways = { 'the X': async () => { const x = await p.evaluate((X) => { const r = [...document.querySelectorAll(X)].find((e) => !e.inert && !e.closest('[inert]')).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, X); await p.touchscreen.tap(...x); }, 'beside it': async () => p.touchscreen.tap(8, h / 2), 'the page above': async () => p.touchscreen.tap(w / 2, 82), 'Escape': async () => p.keyboard.press('Escape') };
    for (const [n, f] of Object.entries(ways)) { await p.touchscreen.tap(...await at(B)); await p.waitForTimeout(1100); const a = await open(); await f(); await p.waitForTimeout(800); const c = await open(), v = await seen(), ok = a === 1 && c === 0 && v === 0; if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', w, S, n, a, c, v); } }
  }));
  await b.close(); s.close(); console.log(bad ? 'FAIL' : 'all right'); process.exit(bad ? 1 : 0);
})();
