/* THE MIDDLE OF EVERY CHANGE. The page's transitions are slowed to a tenth and photographed on the way, because a change that is only right at both ends still looks broken.
     node mid.js <out> [split,card,...]     one row a change, five moments across: <out>/<change>-<n>.png */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), out = process.argv[2], root = path.join(__dirname, 'site');
const MT = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const DO = {
  split: ['split', .25, (p) => p.locator('.d button').nth(2).click(), 5200],
  card: ['workout', .2, async (p) => { await p.locator('.tk').nth(0).click(); await p.waitForTimeout(500); await p.locator('.tk').nth(1).click(); await p.waitForTimeout(500); await p.locator('.tk').nth(2).click(); }, 600, 1],
  fan: ['share', .15, (p) => p.evaluate(() => document.querySelectorAll('#fan button')[1].click()), 1500],
  friend: ['friends', .12, (p) => p.locator('#who button').nth(3).click(), 1500],
  medal: ['medals', .2, (p) => p.evaluate(() => { const v = [...document.querySelectorAll('.wall button')].filter((b) => { const r = b.getBoundingClientRect(); return r.x > 120 && r.right < 390; }); v[0].click(); }), 1500],
  menu: ['cycle', .1, (p) => p.click('#mn'), 900],
  symptom: ['cycle', .3, (p) => p.evaluate(() => document.querySelectorAll('.cy .sy')[1].click()), 1500],
  day: ['month', .15, (p) => p.locator('#cal button').nth(8).click(), 1500],
  muscle: ['week', .3, (p) => p.locator('.bars li>button').nth(2).click(), 1500],
  also: ['also', .2, (p) => p.evaluate(() => document.querySelectorAll('#alx .sy')[3].click()), 1500],
  played: ['recap', .25, (p) => p.click('#tn'), 1500, 1],
};
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const s = http.createServer((q, r) => { const f = path.join(root, q.url.replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': MT[path.extname(f)] || 'x' }); r.end(b); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  await Promise.all(Object.entries(DO).filter(([k]) => !process.argv[3] || process.argv[3].split(',').includes(k)).map(async ([k, [id, off, go, wait, js]]) => {
    const p = await b.newPage({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true });
    p.on('pageerror', (e) => console.log(k, e.message));
    /* no 3D: it is slow here and has nothing to do with these */
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
    await p.goto('http://127.0.0.1:' + s.address().port + '/'); await p.waitForTimeout(600);
    await p.evaluate(([i, o]) => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, document.getElementById(i).offsetTop + innerHeight * o); }, [id, off]);
    await p.waitForTimeout(wait);
    const c = await p.context().newCDPSession(p); await c.send('Animation.enable');
    if (!js) await c.send('Animation.setPlaybackRate', { playbackRate: .1 });
    await go(p);
    for (let i = 0; i < 5; i++) { await p.screenshot({ path: out + '/' + k + '-' + i + '.png' }); await p.waitForTimeout(js ? 190 : 1150); }
  }));
  await b.close(); s.close();
})();
