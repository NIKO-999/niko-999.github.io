/* THE CLEAR CARDS, drawn by the app's own code over the same invented workout as shares.js, see-through as the app makes them.
     OUT=raw node cards.js */
const fs = require('fs'), path = require('path'), { openApp } = require('../ads/app.js'), OUT = process.env.OUT || 'raw';
const X = [['Hack squat', [[150, 9], [150, 10], [150, 10]]], ['Leg press', [[260, 10], [260, 10], [260, 9]]], ['Leg extensions', [[77.5, 12], [77.5, 12], [77.5, 11]]], ['Romanian deadlift', [[155, 9], [155, 10], [155, 8]]], ['Seated leg curls', [[70, 11], [70, 10], [70, 10]]], ['Linear hack calf raises', [[105, 12], [105, 11], [105, 10]]]];
const all = X.reduce((a, x) => a + x[1].reduce((b, q) => b + q[0] * q[1], 0), 0), reps = X.reduce((a, x) => a + x[1].reduce((b, q) => b + q[1], 0), 0);
const rows = X.map((x, i) => { const t = x[1].reduce((a, q) => q[1] > a[1] ? q : a, x[1][0]); return { n: x[0], s: x[1].map((q) => q[0] + ' × ' + q[1]), tag: i === 1 ? 'PR' : '', k: 3, r: x[1].reduce((a, q) => a + q[1], 0), best: t[0] + ' × ' + t[1], w: t[0], big: [String(t[0]), 'kg'], by: 'for ' + t[1] + ' reps' }; });
const D = { top: rows[1], recs: [rows[1]], mus: ['Quads', 'Hamstrings', 'Glutes', 'Calves'], was: [], up: '', days: ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((n, i) => ({ n, on: i < 3, me: i === 2 })), wkn: '3 of 5 workouts', t: 'Strength & Conditioning', over: 'Today’s work', hero: Math.round(all).toLocaleString('en-GB'), unit: 'kg', u: 'kg', kg: true, sets: 18, reps, time: '52 min', wk: [], rows };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const p = await openApp({ mode: 'dark', skin: 'ember', dpr: 1, date: [2026, 9, 28, 18, 40] });
  let t = fs.readFileSync(path.join(__dirname, '../../lift/index.html'), 'utf8'); const i = t.lastIndexOf('})();');
  t = t.slice(0, i) + 'window.__cd = { lfCdDraw, lfPhPal, LF_CD };' + t.slice(i);
  await p.route(/\/lift\/(index\.html)?(\?.*)?$/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: t }));
  await p.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); });
  await p.goto(p.url().split('?')[0] + '?cd'); await p.waitForTimeout(1500);
  const o = await p.evaluate(async (D) => { const k = window.__cd, o = {}, P = k.lfPhPal(); await document.fonts.ready; for (const b of k.LF_CD) for (const n of [b, b + ' light']) { const c = document.createElement('canvas'); try { k.lfCdDraw(n, D, P, 1, c); await new Promise((r) => setTimeout(r, 200)); k.lfCdDraw(n, D, P, 1, c); o[n] = c.toDataURL(); } catch (e) { o[n] = 'ERR ' + e.message; } } return o; }, D);
  for (const n in o) { if (o[n].startsWith('ERR')) { console.log(n, o[n]); continue; } fs.writeFileSync(OUT + '/cd-' + n.replace(/ /g, '-').toLowerCase() + '.png', Buffer.from(o[n].split(',')[1], 'base64')); }
  console.log(Object.keys(o).length, D.hero); await p.end();
})();
