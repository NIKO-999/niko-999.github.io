/* THE LOOKS A WORKOUT CAN BE SHARED IN, drawn by the app's own code over one invented workout.
     OUT=raw node shares.js */
const fs = require('fs'), path = require('path'), { openApp } = require('../ads/app.js'), OUT = process.env.OUT || 'raw';
const X = [['Hack squat', [[150, 9], [150, 10], [150, 10]]], ['Leg press', [[260, 10], [260, 10], [260, 9]]], ['Leg extensions', [[77.5, 12], [77.5, 12], [77.5, 11]]], ['Romanian deadlift', [[155, 9], [155, 10], [155, 8]]], ['Seated leg curls', [[70, 11], [70, 10], [70, 10]]], ['Linear hack calf raises', [[105, 12], [105, 11], [105, 10]]]];
const kg = (s) => Math.round(s.reduce((a, q) => a + q[0] * q[1], 0)), all = X.reduce((a, x) => a + kg(x[1]), 0), top = Math.max(...X.map((x) => kg(x[1])));
const D = { title: 'Strength & Conditioning', when: 'Wed 28 Oct, 5:42 pm', hero: all.toLocaleString('en-GB'), unit: 'kg', stats: [['18', 'sets'], [String(X.reduce((a, x) => a + x[1].reduce((b, q) => b + q[1], 0), 0)), 'reps'], ['52', 'minutes']], streak: 79, rows: X.map((x) => ({ n: x[0], s: x[1].map((q) => q[0] + ' × ' + q[1]), tag: '', v: kg(x[1]), b: kg(x[1]) / top })), sets: true, hasKg: true, foot: [], lines: X.map((x) => [x[0], x[1].map((q) => q[0] + ' × ' + q[1]).join(', ')]) };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const p = await openApp({ mode: 'dark', skin: 'ember', dpr: 1, date: [2026, 9, 28, 18, 40] });
  let t = fs.readFileSync(path.join(__dirname, '../../lift/index.html'), 'utf8');
  const i = t.lastIndexOf('})();');
  t = t.slice(0, i) + 'window.__ph = { LF_PH, lfPhDraw };' + t.slice(i);
  await p.route(/\/lift\/(index\.html)?(\?.*)?$/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: t }));
  await p.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); });
  await p.goto(p.url().split('?')[0] + '?ph'); await p.waitForTimeout(1500);
  const o = await p.evaluate(async (D) => { const k = window.__ph, o = {}; await document.fonts.ready; for (const n of k.LF_PH) { const c = document.createElement('canvas'); try { k.lfPhDraw(n, D, c); await new Promise((r) => setTimeout(r, 350)); k.lfPhDraw(n, D, c); o[n] = c.toDataURL(); } catch (e) { o[n] = 'ERR ' + e.message; } } return o; }, D);
  for (const n in o) { if (o[n].startsWith('ERR')) { console.log(n, o[n]); continue; } fs.writeFileSync(OUT + '/ph-' + n + '.png', Buffer.from(o[n].split(',')[1], 'base64')); }
  console.log(Object.keys(o).join(' '), D.hero);
  await p.end();
})();
