/* WHAT A FRIEND SEES: node friend.js <folder>     board.png, the Friends tab on Chris's phone with Sam's three medals on Sam's row; page.png, Sam's page with the medals on show */
const { openApp } = require('../../ads/app.js'), [, , OUT] = process.argv, DATE = [2026, 9, 30, 18, 40], NOW = new Date(...DATE).getTime();
const f = (i, n, ac, week, bg) => { const wk = week.replace(/0/g, '').length; return { c: 'FRNDAA' + 'ABCD'[i] + 'A', n, at: NOW, s: { wk, goal: 5, streak: 52 - i * 9, d: '1101101101101101011010110' + week, ac, last: '2026-10-' + (26 + week.lastIndexOf('1')), lv: 0, lx: 0, w7: [0, 0, 0, 0, 0, 0, 0], mu: [['Quads', 14, 16], ['Back', 12, 14]], bg, wo30: 19 - i, sets30: 260 - i * 20, vol30: 118000 - i * 9000, pr30: 7 - i, r7: [], v8: [42, 45, 44, 48, 51, 50, 55, 58].map((x) => x * 500) } }; };
const LIST = [f(0, 'Sam', 17, '11111', [['sq5', '2026-10-24'], ['oh7', '2026-09-12'], ['st52', '2026-08-30']]), f(1, 'Maya', 331, '11010', [['fb3', '2026-07-04'], ['night', '2026-06-18']]), f(2, 'Jordan', 206, '10010', [['sq2', '2026-09-02']])];
(async () => {
  const p = await openApp({ mode: 'dark', skin: 'green', dpr: 3, date: DATE }); await p.setViewportSize({ width: 390, height: 844 });
  await p.evaluate((l) => { localStorage.setItem('lift.fr.v1', JSON.stringify({ on: true, code: 'MEMEMEME', key: '0'.repeat(32), name: 'Chris', live: false, list: l })); localStorage.setItem('lift.accent.v1', '152'); }, LIST);
  await p.reload(); await p.waitForTimeout(1200); await p.go('fr'); await p.waitForTimeout(5000); await p.screenshot({ path: OUT + '/board.png' });
  await p.evaluate(() => document.querySelector('.fr-row[data-n="Sam"] .fr-open').click()); await p.waitForTimeout(12000); await p.screenshot({ path: OUT + '/page.png' }); await p.end();
})();
