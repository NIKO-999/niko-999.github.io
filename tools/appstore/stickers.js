/* THE APP'S OWN STORY STICKERS, each on nothing, in one look (SKIN=ember, or gold), off one invented workout.
     OUT=raw node stickers.js [index.html to read them from; the app in this folder when left out] */
const fs = require('fs'), path = require('path'), { openApp } = require('../ads/app.js'), OUT = process.env.OUT || 'raw', SRC = process.argv[2] || path.join(__dirname, '../../lift/index.html');
(async () => {
  const p = await openApp({ mode: 'dark', skin: process.env.SKIN || 'ember', dpr: 2 }); let t = fs.readFileSync(SRC, 'utf8'); const i = t.lastIndexOf('})();');
  t = t.slice(0, i) + 'window.__tk = { S, lfCardWorkout, lfTkData, lfTkPal, lfTkFonts, lfTkNames, lfTkDraw };' + t.slice(i);
  await p.route(/\/lift\/(index\.html)?(\?.*)?$/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: t })); await p.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); }); await p.goto(p.url().split('?')[0] + '?tk'); await p.waitForTimeout(1500);
  const L = await p.evaluate(async () => {
    await document.fonts.ready; const k = window.__tk, s = new Date(2026, 9, 28, 17, 42).getTime(), sets = (w, r, n = 3) => Array.from({ length: n }, () => ({ w, r }));
    const w = { id: 'stk', d: '2026-10-28', s, e: s + 52 * 60000, n: 'Strength & Conditioning', rt: 'p-mon', x: [{ id: 'hack', n: 'Hack squat', sets: sets(142.5, 9) }, { id: 'legpress', n: 'Leg press', sets: sets(260, 10) }, { id: 'legext', n: 'Leg extensions', sets: sets(70, 12) }, { id: 'rdl', n: 'Romanian deadlift', sets: sets(150, 8) }, { id: 'seatcurl', n: 'Seated leg curls', sets: sets(70, 10) }, { id: 'hackcalf', n: 'Linear hack calf raises', sets: sets(100, 12) }] };
    k.S.wo.push(w); let prs = [{ id: 'hack', n: 'Hack squat', w: 142.5, r: 9 }], c; try { c = k.lfCardWorkout(w, prs); } catch (e) { prs = []; c = k.lfCardWorkout(w, prs); }
    const d = k.lfTkData(w, c), P = k.lfTkPal(), o = {}; await k.lfTkFonts(P); for (const n of k.lfTkNames(d)) { const cv = document.createElement('canvas'); k.lfTkDraw(n, d, P, 4, cv, 24); await new Promise((z) => setTimeout(z, 250)); k.lfTkDraw(n, d, P, 4, cv, 24); o[n] = cv.toDataURL(); } o._ = JSON.stringify(d); return o;
  });
  console.log(L._.slice(0, 700)); delete L._; fs.mkdirSync(OUT + '/stk', { recursive: true });
  for (const n in L) fs.writeFileSync(OUT + '/stk/' + n.toLowerCase().replace(/[^a-z]+/g, '-') + '.png', Buffer.from(L[n].split(',')[1], 'base64')); console.log(Object.keys(L).join(', ')); await p.end();
})();
