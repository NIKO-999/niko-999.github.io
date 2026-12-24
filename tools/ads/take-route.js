/* THE ROUTE: from the main menu, through the app, the way a person would go.
   cam(x, y, size of a point, how long it takes): the camera only ever eases, and it is back on
   the whole phone before anything at the foot of the screen is pressed. */
module.exports = async (T) => {
  const { wait, tap, mark, scroll, x, say, cam, p } = T, full = (d) => cam(195, 422, 1.62, d || 900);
  /* badges already on the shelf are not news; the one today's 140 kg earns is */
  await x('lfBadges().forEach(function (q) { if (q.b.id !== "plate3") S.bseen[q.b.id] = 1; }); lfSave()');
  /* the main menu */
  say('Your training,', 'all in one app.'); full(1); await wait(1300); await mark('home'); await tap('#lfGo'); await wait(250);
  /* a workout: last time beside every set, the coach's figure, a record */
  say('Last time,', 'beside every set.'); cam(195, 330, 2.36, 1300); await wait(2000); await mark('ses');
  await tap('.lf-aim'); await wait(650); say('Now beat it.', 'New PR.'); await wait(250); await tap('.lf-chk', 0); await wait(1500); await mark('pr'); await tap('.lf-chk', 1); await wait(750); full(900); await wait(650);
  await x('act.s -= 51 * 60000; act.x.forEach(function (e) { e.sets.forEach(function (s) { if (!s.ok) { s.ok = true; if (!(s.w > 0)) s.w = { legpress: 200, legext: 80, rdl: 140, seatcurl: 62.5, cabcrunch: 45 }[e.id] || 100; if (!(s.r > 0)) s.r = 10; } }); })');
  await tap('#lfFinHd'); await wait(600); await tap('.lf-sheet .lf-btn.is-log', -1); say('Lift heavier,', 'earn the badge.'); await wait(500); cam(195, 390, 2.0, 1300); await wait(2400); await mark('badge'); full(800); await wait(500); await tap('.lf-ul-ok'); say('Every session,', 'added up.'); await wait(1500); await mark('sum'); await tap('#lfFinDone'); await wait(900); await mark('home2');
  /* what it adds up to */
  await tap('.lf-bar [data-v="lib"]'); await wait(550); await mark('lib'); say('Progressive overload,', 'on a graph.'); await tap('#lfTrendOpen'); await wait(700); await tap('.lf-pv-g button'); await wait(750); await mark('prog');
  await wait(450); await tap('text=Weighted pull-ups'); cam(195, 590, 2.3, 1200); await wait(2300); await mark('graph'); full(800); await wait(450); await tap('.lf-sheet .lf-x', -1); await wait(330); await tap('.lf-sheet .lf-x', -1); await wait(450);
  /* the record, and the cycle on it */
  say('Your whole month,', 'on the record.'); await tap('.lf-bar [data-v="cal"]'); cam(195, 455, 1.95, 1200); await wait(1800); await mark('cal');
  say('Train with', 'your cycle.'); await tap('text=Cycle'); cam(195, 330, 2.1, 1000); await wait(1700); await mark('cyc'); await tap('text=Log symptoms'); say('Log how you feel.', 'Your coach adapts.'); cam(195, 575, 2.15, 1100); await wait(1300); await mark('sym0'); await tap('text=High energy'); await wait(1700); await mark('sym'); full(800); await wait(350); await tap('text=Done'); await wait(550);
  /* friends */
  say('Keep up with', 'your friends.'); await tap('.lf-bar [data-v="fr"]'); cam(195, 330, 2.0, 1200); await wait(2200); await mark('fr'); await tap('text=Jordan'); say('You vs them,', 'head to head.'); cam(195, 420, 2.2, 1100); await wait(2500); await mark('vs'); full(800); await wait(450); await tap('.lf-sheet .lf-x', -1); await wait(500);
  /* the shelf */
  say('225 badges', 'to chase.'); await tap('.lf-bar [data-v="you"]'); await wait(650); await tap('#lfBadges'); await wait(900); await mark('shelf0');
  await tap('.lf-sheet button[aria-pressed], .lf-sheet [role=switch], .lf-sheet input[type=checkbox]', 0); await wait(700); await mark('shelf1');
  const sc = await p.evaluate(() => { const e = [...document.querySelectorAll('.lf-sheet *')].filter((s) => s.scrollHeight > s.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(s).overflowY)).pop(); if (!e) return null; e.id = e.id || 'takeSh'; return [e.id, e.scrollHeight - e.clientHeight]; });
  if (sc) await scroll('#' + sc[0], Math.min(700, sc[1]), 2400); await mark('shelf2'); await wait(400); T.log('end'); await wait(300);
};
