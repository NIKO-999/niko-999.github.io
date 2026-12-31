/* THE WIDGETS AND THE LOCK SCREEN, A FRAME AT A TIME, as iOS draws them (screens.html).   node screens.js OUT [scale] [only these frames, comma between] */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), R = path.join(__dirname, '../../../'), [O, K = 4, ONLY] = process.argv.slice(2), LAST = 768, N = 4;
(async () => { fs.mkdirSync(O, { recursive: true }); const ty = { '.html': 'text/html', '.woff2': 'font/woff2', '.png': 'image/png' };
  const s = http.createServer((q, r) => { const f = path.join(R, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'Content-Type': ty[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : b); }); }).listen(0); await new Promise(z => s.on('listening', z));
  const b = await chromium.launch(), L = ONLY ? ONLY.split(',').map(Number) : [...Array(LAST).keys()];
  await Promise.all([...Array(N).keys()].map(async k => { const p = await b.newPage({ viewport: { width: 402, height: 870 }, deviceScaleFactor: +K }); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto(`http://127.0.0.1:${s.address().port}/tools/advert/widgets/screens.html`); await p.evaluate(() => document.fonts.load('650 20px Inter').then(() => document.fonts.ready)); await p.waitForTimeout(400);
    for (let i = k; i < L.length; i += N) { await p.evaluate(t => S(t), (L[i] + .5) / 30); await p.screenshot({ path: `${O}/${String(L[i]).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 95 }); }
    if (!k) { await p.evaluate(() => M()); await p.screenshot({ path: O + '/mask.jpg', type: 'jpeg', quality: 95 }); } }));
  console.log('ok', L.length); await b.close(); process.exit(); })();
