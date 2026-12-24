/* Shoots the ads. raw.js has to have run into <dir>/raw first.
     node tools/ads/build.js <dir> [lift|food] [look-substring] [design-substring] */
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const { LOOKS } = require('./looks.js'), A = require('./ads.js');
const [DIR, only, like, what] = process.argv.slice(2), ROOT = path.join(__dirname, '..', '..');
(async () => {
  const jobs = [];
  for (const app of ['lift', 'food']) if (!only || only === app) for (const L of LOOKS[app]) if (!like || L.id.includes(like)) {
    for (const id in A.D[app]) if (!what || id.includes(what)) jobs.push([app, L, id, 'post']);
    for (const id of A.STORIES[app]) if (!what || id.includes(what)) jobs.push([app, L, id, 'story']);
  }
  const sv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end('<p>'); } const f = u.startsWith('/repo/') ? path.join(ROOT, u.slice(6)) : path.join(DIR, u); fs.readFile(f, (e, d) => { if (e) { console.log('missing', u); r.statusCode = 404; } r.setHeader('cache-control', 'max-age=9999'); r.end(d); }); }).listen(0);
  const base = 'http://127.0.0.1:' + sv.address().port, b = await chromium.launch(), n = jobs.length;
  await Promise.all([0, 1, 2, 3].map(async () => {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); let j; await p.goto(base + '/');
    while ((j = jobs.shift())) {
      const [app, L, id, shape] = j, S = A.SHAPE[shape], out = path.join(DIR, 'out', app, L.id); fs.mkdirSync(out, { recursive: true });
      await p.setContent(A.page(app, L, id, shape, LOOKS), { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
      const wide = await p.evaluate(() => [...document.querySelectorAll('.tx h1,.vs b,.end p')].filter((e) => { const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); return q.left < 36 || q.right > 1044; }).map((e) => e.textContent));
      if (wide.length) console.log('TOO WIDE', L.id, id, shape, wide.join('|'));
      await p.screenshot({ path: path.join(out, shape + '-' + id + '.jpg'), type: 'jpeg', quality: 92, clip: { x: 0, y: 0, width: S.W, height: S.H } });
    }
  }));
  console.log('drew', n); await b.close(); sv.close();
})();
