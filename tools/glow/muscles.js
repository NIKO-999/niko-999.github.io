/* WHICH EXERCISES COUNTED for each muscle this week, by the app's own functions over the site's own invented record: a set counts in full for the muscle an exercise is for, and at half for the ones it also works. For a muscle with nothing yet, the last day it was trained.   node muscles.js   prints WKM for site/words.js */
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright'), { seed } = require('../ads/app.js'), root = path.join(__dirname, '../..'), NOW = new Date(2026, 9, 28, 18, 40).getTime();
const Q = fs.readFileSync(path.join(__dirname, '../appstore/screens.js'), 'utf8'), { strong } = new Function('seed', 'NOW', 'CODE', Q.slice(Q.indexOf('const BIG'), Q.indexOf('(async () => {\n  fs.mkdirSync')) + ';return {strong}')(seed, NOW, 'ABCDEFGHJKLMNPQRSTUVWXYZ');
const MT = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png' };
(async () => {
  const s = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': MT[path.extname(f)] || 'x' }); r.end(b); }); }).listen(0);
  const b = await chromium.launch(), p = await (await b.newContext({ serviceWorkers: 'block' })).newPage();
  await p.route('**/lift/index.html', (r) => { let t = fs.readFileSync(path.join(root, 'lift/index.html'), 'utf8'); const i = t.lastIndexOf('})();'); t = t.slice(0, i) + 'window.__m={x:exById,e:lfEffM,a:lfAlso,h:lfHalfOf};' + t.slice(i); r.fulfill({ body: t, contentType: 'text/html' }); });
  await p.goto('http://127.0.0.1:' + s.address().port + '/lift/index.html'); await p.waitForTimeout(1200);
  const W = strong(NOW).wo.map((w) => ({ d: w.d, x: w.x.map((x) => ({ id: x.id, n: x.n, s: x.sets.length })) })).filter((w) => w.d < '2026-10-28');
  const out = await p.evaluate(([W, M]) => { const o = {}, on = (w, m) => w.x.map((e) => { const x = __m.x(e.id); if (!x) throw new Error('no such exercise: ' + e.id); const n = __m.e(x) === m || __m.a(x).includes(m) ? e.s : __m.h(e.id).includes(m) ? e.s / 2 : 0; return n ? [e.n, n] : null; }).filter(Boolean);
    M.forEach((m) => { const l = W.filter((w) => w.d >= '2026-10-26').flatMap((w) => on(w, m).map((e) => [...e, +w.d.slice(8)])); if (l.length) { o[m] = l; return; } const was = W.filter((w) => on(w, m).length).sort((a, b) => a.d < b.d ? 1 : -1)[0]; o[m] = was ? { d: was.d, x: on(was, m) } : {}; }); return o; }, [W, ['Glutes', 'Quads', 'Triceps', 'Chest', 'Calves', 'Shoulders', 'Hamstrings', 'Back', 'Biceps', 'Abs']]);
  await b.close(); s.close(); console.log('window.WKM = ' + JSON.stringify(out) + ';');
  Object.entries(out).forEach(([m, l]) => console.error(m, Array.isArray(l) ? l.reduce((a, e) => a + e[1], 0) : 0));
})();
