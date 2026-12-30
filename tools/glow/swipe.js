/* A FINGER ON THE PAGE: sideways on the deck of photos turns it, up and down still scrolls, and the ring and the graph follow a drag.   node swipe.js <out> */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), out = process.argv[2], root = path.join(__dirname, 'site');
const MT = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2' };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const s = http.createServer((q, r) => { const f = path.join(root, q.url.replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': MT[path.extname(f)] || 'x' }); r.end(b); }); }).listen(0);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
  await p.goto('http://127.0.0.1:' + s.address().port + '/'); await p.waitForTimeout(700);
  const c = await p.context().newCDPSession(p), at = async (id, o) => { await p.evaluate(([i, o]) => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, document.getElementById(i).offsetTop + innerHeight * o); }, [id, o]); await p.waitForTimeout(1400); };
  const drag = async (x0, y0, x1, y1, n = 12, shot) => { const T = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); await T('touchStart', x0, y0); for (let i = 1; i <= n; i++) { await T('touchMove', x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); await p.waitForTimeout(16); if (shot && i === Math.round(n * .6)) await p.screenshot({ path: out + '/' + shot + '.png' }); } await T('touchEnd'); };
  const y = () => p.evaluate(() => Math.round(scrollY)), look = () => p.evaluate(() => document.querySelector('#look').textContent);
  await at('share', .12); let y0 = await y(); await drag(300, 360, 130, 366, 12, 'deck-mid'); await p.waitForTimeout(1200); console.log('deck to the left:', await look(), '| page moved', (await y()) - y0); await p.screenshot({ path: out + '/deck-end.png' });
  await drag(120, 360, 300, 360, 5); await p.waitForTimeout(1200); console.log('back:', await look()); await p.touchscreen.tap(370, 400); await p.waitForTimeout(1200); console.log('tap on the one behind, right:', await look());
  y0 = await y(); await drag(200, 460, 204, 200, 10); await p.waitForTimeout(900); console.log('up on the deck scrolls', (await y()) - y0);
  await at('strength', .1); const g = await p.locator('#graph').boundingBox(); y0 = await y(); await drag(g.x + 330, g.y + 90, g.x + 90, g.y + 96); await p.waitForTimeout(800); console.log('graph:', await p.evaluate(() => document.querySelector('.read').innerText.replace(/\n/g, ' ')), '| page moved', (await y()) - y0);
  await at('cycle', .12); const r = await p.locator('#ring').boundingBox(), cx = r.x + r.width / 2, cy = r.y + r.height / 2, R = r.width * .42; y0 = await y(); await drag(cx + R * .7, cy + R * .7, cx + R * .7, cy - R * .7, 14); await p.waitForTimeout(900); console.log('ring:', await p.evaluate(() => document.querySelector('.cy .mid').innerText.replace(/\n/g, ' ')), '| page moved', (await y()) - y0);
  await at('medals', .1); y0 = await p.evaluate(() => document.querySelector('.row').style.transform); await drag(320, 330, 80, 334); await p.waitForTimeout(900); console.log('medals:', y0, '->', await p.evaluate(() => document.querySelector('.row').style.transform), await p.evaluate(() => document.querySelector('#won').textContent));
  await b.close(); s.close();
})();
