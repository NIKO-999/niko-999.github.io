/* What is done in the app, in order. boxes are where to point the camera. */
module.exports = async ({ p, shot, run, box, go, shut }) => {
  const x = (s) => p.evaluate((q) => window.__x(q), s), on = (ms) => p.evaluate((m) => { window.__T += m; }, ms);
  const row = async (n) => p.locator('.lf-chk').nth(n);
  /* the workout: last time beside every set, the coach's figure, three ticks */
  await p.click('#lfGo'); await p.waitForTimeout(5200); await on(95000); await shot('ses0', 1100); await box('chk1', '.lf-chk', 0); await box('chk2', '.lf-chk', 1); await box('chk3', '.lf-chk', 2); await box('aim', '.lf-aim');
  await p.locator('.lf-aim').first().click(); await shot('ses1', 500);
  for (let i = 0; i < 3; i++) { const b = await row(i); await run('tick' + (i + 1), 700, 5, () => b.click({ force: true, noWaitAfter: true })); await on(42000); await shot('set' + (i + 1), 1300); if (i < 2) await box('next' + (i + 1), '.lf-chk', i + 1); }
  await x('act = null; try { localStorage.removeItem("lift.active.v1"); } catch (e) {}').catch(() => {}); await p.reload(); await p.waitForTimeout(900);
  /* what it adds up to */
  await x('lfProgressSheet()'); await p.waitForTimeout(500); await p.locator('.lf-pv-g button').first().click(); await shot('prog', 1200); await box('up1', '.lf-pv-i > *', 0); await box('upn', '.lf-pv-i > *', 5);
  const hs = p.locator('.lf-pv-i > *').filter({ hasText: 'Hack squat' }).first(); await hs.evaluate((e) => e.scrollIntoView({ block: 'center' })); await shot('prog2', 700); await box('hack', '.lf-pv-i > *:has-text("Hack squat")');
  await run('graph', 1300, 5, () => hs.click({ noWaitAfter: true })); await shot('graph', 900); await box('gsheet', '.lf-sheet', 1); await shut();
  await go('cal'); await shot('cal', 2300);
  /* the cycle, and one thing logged on it */
  await run('cycle', 1100, 5, () => p.locator('button', { hasText: /^Cycle$/ }).first().click({ noWaitAfter: true })); await shot('cyc', 700); await box('sym', 'button:has-text("Log symptoms")'); await box('ring', '#lfCyCard');
  await p.locator('button:has-text("Log symptoms")').first().click(); await shot('sym', 800); await box('coach', '.lf-sheet button:has-text("Done")'); await box('energy', 'button:has-text("High energy")'); await p.locator('button:has-text("High energy")').first().click(); await shot('sym2', 600); await shut();
  await p.evaluate(() => { const e = [...document.querySelectorAll('*')].filter((q) => q.children.length === 0 && q.textContent.trim() === 'Training today')[0]; if (e) window.scrollBy(0, e.getBoundingClientRect().top - 420); }); await shot('cyc2', 700);
  /* friends: the rings filling, then you against one of them */
  await run('rings', 1900, 5, () => p.click('.lf-bar [data-v="fr"]', { noWaitAfter: true })); await shot('fr', 1500); await box('jordan', '#frBoard .fr-row:has-text("Jordan")');
  await run('vs', 1700, 5, () => p.locator('#frBoard .fr-row').filter({ hasText: 'Jordan' }).locator('.fr-open').click({ force: true, noWaitAfter: true })); await shot('vs', 1200); await box('vs', '#frVs'); await shut();
  /* badges: one earned, then the shelf */
  await go('home'); await p.waitForTimeout(500);
  await run('badge', 3000, 4, () => x('lfUnlock({ x: Object.assign({}, lfBadges().filter(function (q) { return q.b.id === "' + (process.env.BADGE || 'dl3') + '"; })[0], { d: ymd(today()), on: true }), fresh: [] })')); await shot('badge', 700);
};
