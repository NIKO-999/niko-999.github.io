/* one medal open in the app, as the phone shows it: node screen.js <out.png> sq5 2026-10-24 */
const fs = require('fs'), path = require('path'), { openApp, seed } = require('../../ads/app.js'), ROOT = path.join(__dirname, '../../..'), [, , OUT, ID, DAY] = process.argv;
(async () => {
  /* the squat it was won with is in the record, so what is next counts from it */
  const s = new Date(DAY + 'T07:00:00').getTime(), wo = seed().wo.filter((w) => w.d < DAY).concat({ id: 'won', d: DAY, s, e: s + 36e5, n: 'Strength & Conditioning', x: [{ id: 'squat', n: 'Barbell squat', sets: [{ w: 200, r: 1 }] }] });
  const p = await openApp({ mode: 'dark', skin: 'ember', dpr: 3, rec: { wo } });
  await p.setViewportSize({ width: 390, height: 844 });
  await p.route(/\/lift\/(index\.html)?(\?.*)?$/, (r) => { let t = fs.readFileSync(ROOT + '/lift/index.html', 'utf8').split('lag / 90 > 37').join('lag / 90 > 1e9'); const i = t.lastIndexOf('})();'); r.fulfill({ contentType: 'text/html', body: t.slice(0, i) + 'window.__b={lfBadges,lfCoinView};' + t.slice(i) }); });
  await p.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); }); await p.goto(p.url().split('?')[0] + '?m'); await p.waitForTimeout(1200);
  await p.evaluate(() => document.addEventListener('click', (e) => { if (e.target.closest('.lf-cv-x')) e.stopImmediatePropagation(); }, true));
  await p.evaluate(([id, d]) => { const x = window.__b.lfBadges().find((q) => q.b.id === id); x.d = d; window.__b.lfCoinView(x); }, [ID, DAY]);
  await p.waitForFunction(() => { const c = document.querySelector('.lf-cv-stage canvas'); return c && c.classList.contains('is-on'); }, null, { timeout: 40000 }); await p.waitForTimeout(9000); await p.screenshot({ path: OUT }); await p.end();
})();
