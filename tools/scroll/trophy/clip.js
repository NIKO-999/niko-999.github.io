/* THE SHOWCASE, filmed in the app at 30 a second: node clip.js mine|his <out folder>
   mine: the medal open and turning, Showcase to friends pressed.   his: Chris's phone; the medal turns up beside Sam's name, he opens Sam's page. */
const fs = require('fs'), path = require('path'), { openApp, seed } = require('../../ads/app.js'), ROOT = path.join(__dirname, '../../..'), [, , WHAT, OUT] = process.argv, FPS = 30;
const DATE = [2026, 9, 30, 18, 40], NOW = new Date(...DATE).getTime(), MINE = WHAT === 'mine', DAY = '2026-10-30';
const f = (i, n, ac, week, bg) => ({ c: 'FRNDAA' + 'ABCD'[i] + 'A', n, at: NOW, s: { wk: week.replace(/0/g, '').length, goal: 5, streak: 52 - i * 9, d: '1101101101101101011010110' + week, ac, last: '2026-10-' + (26 + week.lastIndexOf('1')), lv: 0, lx: 0, w7: [0, 0, 0, 0, 0, 0, 0], mu: [['Quads', 14, 16], ['Back', 12, 14]], bg, wo30: 19 - i, sets30: 260 - i * 20, vol30: 118000 - i * 9000, pr30: 7 - i, r7: [], v8: [42, 45, 44, 48, 51, 50, 55, 58].map((x) => x * 500) } });
const LIST = [f(0, 'Sam', 17, '11111', [['oh7', '2026-09-12'], ['st52', '2026-08-30']]), f(1, 'Maya', 331, '11010', [['fb3', '2026-07-04'], ['night', '2026-06-18']]), f(2, 'Jordan', 206, '10010', [['sq2', '2026-09-02']])];
const LEN = MINE ? 5.4 : 6.4, PRESS = 1.6, SEEN = .9, OPEN = 2.1;     /* seconds: mine's press; on his, when the medal turns up and when the page is opened */
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const s = new Date(DAY + 'T07:00:00').getTime(), wo = seed().wo.filter((w) => w.d < DAY).concat({ id: 'won', d: DAY, s, e: s + 36e5, n: 'Strength & Conditioning', x: [{ id: 'squat', n: 'Barbell squat', sets: [{ w: 200, r: 1 }] }] });
  const p = await openApp({ mode: 'dark', skin: MINE ? 'ember' : 'green', dpr: 3, date: DATE, clock: true, rec: MINE ? { wo } : {} }); await p.setViewportSize({ width: 390, height: 844 });
  await p.route(/\/lift\/(index\.html)?(\?.*)?$/, (r) => { let t = fs.readFileSync(ROOT + '/lift/index.html', 'utf8').split('lag / 90 > 37').join('lag / 90 > 1e9'); const i = t.lastIndexOf('})();'); r.fulfill({ contentType: 'text/html', body: t.slice(0, i) + 'window.__b={lfBadges,lfCoinView,FRS,lfRender};' + t.slice(i) }); });
  await p.evaluate(([l, m]) => { if (!m) { localStorage.setItem('lift.fr.v1', JSON.stringify({ on: true, code: 'MEMEMEME', key: '0'.repeat(32), name: 'Chris', live: false, list: l })); localStorage.setItem('lift.accent.v1', '152'); } }, [LIST, MINE]);
  await p.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); }); await p.goto(p.url().split('?')[0] + '?m'); await p.waitForTimeout(1500);
  if (MINE) {
    await p.evaluate(() => document.addEventListener('click', (e) => { if (e.target.closest('.lf-cv-x')) e.stopImmediatePropagation(); }, true));
    await p.evaluate(([d]) => { const x = window.__b.lfBadges().find((q) => q.b.id === 'sq5'); x.d = d; window.__b.lfCoinView(x); }, [DAY]);
    await p.waitForFunction(() => { const c = document.querySelector('.lf-cv-stage canvas'); return c && c.classList.contains('is-on'); }, null, { timeout: 40000 }); await p.waitForTimeout(6000);
  } else { await p.go('fr'); await p.waitForTimeout(6000); }
  await p.evaluate(() => { const seen = new Map(); let t = 0; window.STEP = (ms) => { window.__run(ms); t += ms; document.getAnimations().forEach((a) => { if (!seen.has(a)) { seen.set(a, t - ms * .5); a.pause(); } const e = a.effect && a.effect.getComputedTiming(), at = t - seen.get(a); if (e && e.endTime !== Infinity && at >= e.endTime) a.finish(); else a.currentTime = at; }); }; });
  let a = 0, b = 0; const N = Math.round(LEN * FPS);
  for (let i = 0; i < N; i++) {
    const t = i / FPS;
    if (MINE && !a && t >= PRESS) { a = 1; await p.evaluate(() => document.querySelector('#lfShowBtn').click()); }
    if (!MINE && !a && t >= SEEN) { a = 1; await p.evaluate(() => { window.__b.FRS.list[0].s.bg.unshift(['sq5', '2026-10-30']); window.__b.lfRender(); }); await p.waitForTimeout(600); }
    if (!MINE && !b && t >= OPEN) { b = 1; await p.evaluate(() => document.querySelector('.fr-row[data-n="Sam"] .fr-open').click()); await p.waitForTimeout(600); }
    await p.evaluate((ms) => window.STEP(ms), 1000 / FPS); await p.screenshot({ path: OUT + '/' + String(i).padStart(3, '0') + '.jpg', type: 'jpeg', quality: 93 });
  }
  console.log(WHAT, N); await p.end();
})();
