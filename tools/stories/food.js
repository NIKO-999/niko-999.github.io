/* SOLVA FOOD'S SCREENS FOR THE STORIES: the real app over the same invented day as fuel2-ios/screenshots.js, dark, in the Ember it starts on.
     DIR=out node tools/stories/food.js        writes out/raw/food-*.png at 1206 x 2609, the size of the standard iPhone's screen */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const root = path.join(__dirname, '../..'), OUT = path.join(process.env.DIR || '.', 'raw');
const seed = fs.readFileSync(path.join(root, 'fuel2-ios/screenshots.js'), 'utf8').match(/function seed\(\) \{[\s\S]*?\n\}\n/)[0];
const T = { html: 'text/html', js: 'text/javascript', png: 'image/png', svg: 'image/svg+xml', json: 'application/json', woff2: 'font/woff2', css: 'text/css' };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const s = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const base = 'http://127.0.0.1:' + s.address().port, b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 402, height: 870 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'en-AU', colorScheme: 'dark', serviceWorkers: 'block' });
  await c.route((u) => !u.href.startsWith(base) && !/^(data|blob):/.test(u.href), (r) => r.abort());
  await c.addInitScript(() => {
    const L = localStorage; L.setItem('fuel2.asked.v1', '1'); L.setItem('fuel2.cel.v1', '100000'); L.setItem('fuel2.mode.v1', 'dark');
    /* the evening of an ordinary day, and the clock stands still */
    const T = new Date(2026, 9, 28, 18, 40).getTime(), R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } };
    /* the phone's own speech reader, stood in for: it hears one sentence */
    const on = {}; window.__say = (t) => (on.heard || []).forEach((f) => f({ text: t })); window.__on = on;
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: { FuelWidgets: { setSnapshot: async () => ({}), caps: async () => ({ group: true, hear: true, read: true }), setIcon: async () => ({}), tap: async () => ({}), addListener: (n, f) => { (on[n] = on[n] || []).push(f); return { remove() {} }; }, hear: () => new Promise((r) => { window.__done = r; }), hearStop: async () => ({}) } } };
    document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = ':root{--safe-t:54px!important;--safe-b:30px!important}::-webkit-scrollbar{display:none}'; document.head.appendChild(st); });
  });
  const p = await c.newPage(); p.on('pageerror', (e) => { console.error('page:', e.message); process.exitCode = 1; });
  await p.goto(base + '/fuel2/'); await p.evaluate(`(${seed})()`); await p.reload(); await p.waitForTimeout(700);
  const shot = async (n) => { await p.waitForTimeout(500); await p.screenshot({ path: path.join(OUT, 'food-' + n + '.png'), clip: { x: 0, y: 0, width: 402, height: 869.667 } }); };
  const shut = async () => { for (let i = 0; i < 3 && await p.$('.fu-sheet'); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(350); } };
  await shot('today');
  await p.click('[data-meal="d"] .fu-add'); await shot('add');
  await p.click('#fuRecent button:has-text("Chicken")'); await p.waitForTimeout(300);
  await p.selectOption('#fuSvs', { label: '1 g' }); await p.fill('#fuQty', '220'); await p.dispatchEvent('#fuQty', 'input'); await p.evaluate(() => document.activeElement && document.activeElement.blur()); await shot('gram');
  await shut();
  await p.evaluate(() => fuSaySheet('d', tk(), '200 grams of chicken, 150 grams of rice and an avocado')); await shot('say');
  await shut();
  await p.click('.fu-bar [data-v="prog"]'); await shot('week');
  await p.click('.fu-bar [data-v="cal"]'); await shot('month');
  await p.click('.fu-bar [data-v="you"]'); await shot('you');
  await b.close(); s.close();
})();
