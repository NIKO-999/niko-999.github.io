/* ═══════════════════════════════════════════════════════════════
   LIFT — THE SETS FOLLOW THE TARGETS. A muscle's weekly target moves
   the sets on its exercises, in the day as it is looked at and in the
   workout as it is started. Lower, higher, left alone, cut to nothing
   and pushed past what a day can hold; the switch that turns it off;
   what you keep in the program; and the rules that go with it (never
   one set of anything, a swap is your own choice).

   Every number is read off the real screens. Nothing here knows how the
   fitting is worked out: it is asserted from what the day says, and
   from what the same day says with the switch off.

   The clock is frozen at Friday 30 October 2026, 18:00.
   ═══════════════════════════════════════════════════════════════ */
const { chromium, chrome, BASE } = require('./lib.js');

let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log(`  \x1b[32m✓\x1b[0m ${name}`); }
  else { fail++; console.log(`  \x1b[31m✗ FAIL\x1b[0m ${name}` + (extra === undefined ? '' : ` → ${JSON.stringify(extra)}`)); }
};
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'en-GB', colorScheme: 'dark' };
const freeze = (at) => `(() => { const F = new Date('${at}').getTime(); const R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [F])); } static now() { return F; } }; })();`;
const focus = (rows) => rows.map((r) => ({ m: r[0], lo: r[1], hi: r[2] === undefined ? r[1] : r[2], p: 0 }));
/* the program's own: every figure the day shows with the switch off */
/* one at a time: several phones at once ran out of time */
const few = async (l) => { const o = []; for (const f of l) o.push(await f()); return o; };
/* the program's own, in EFFECTIVE sets, the way the bars count them: each muscle's direct sets plus half of what other exercises give it (presses for triceps, rows for biceps, squats for glutes) */
const BASE_TG = [['Quads', 17], ['Hamstrings', 16], ['Calves', 15], ['Glutes', 11], ['Chest', 16], ['Back', 16], ['Shoulders', 7], ['Triceps', 14], ['Biceps', 17], ['Abs', 11], ['Rear delts', 9]];
/* which exercises of the seeded program are which muscle, by the names the days print */
const HAM = ['Romanian deadlift', 'Seated leg curls', 'Lying leg curls'];
const CHEST = ['Incline dumbbell press', 'Cable chest flyes', 'Dumbbell bench press', 'Pec deck'];

(async () => {
  const browser = await chromium.launch({ executablePath: chrome(), args: ['--no-sandbox'] });
  /* THE APP STARTS ON LIGHT NOW and every figure in this file was measured on the dark face, so a context starts on dark unless it says freshMode: the one place that asks what a phone with nothing stored gets. Seeded only when ABSENT, so a context that stores a choice of its own keeps it. */
  { const nc = browser.newContext.bind(browser); browser.newContext = async (o) => { o = Object.assign({}, o); const fresh = o.freshMode; delete o.freshMode; const c = await nc(o); /* nothing in this file ever reaches the live worker: a block that answers for it adds a route of its own, and the later route wins */ await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' })); await c.addInitScript('window.__lfNoCyAsk = 1;'); if (!fresh) await c.addInitScript(`try { if (!localStorage.getItem('lift.mode.v1')) localStorage.setItem('lift.mode.v1', 'dark'); } catch (e) {}`); return c; }; }
  const errors = [];

  async function open(seed, at, ctxo) {
    const c = await browser.newContext(Object.assign({}, PHONE, ctxo || {}));
    seed = Object.assign({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' }, seed || {});
    await c.addInitScript(freeze(at || '2026-10-30T18:00:00'));
    await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); } catch (e) {} window.__lfNoIntro = 1;`);
    await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
    const page = await c.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${BASE}/lift/`); await page.waitForTimeout(500);
    return { c, page };
  }
  const settle = (p) => p.waitForTimeout(450);
  /* a card pops in from 94% of its size: anything that measures one waits for that to end, however busy the machine is */
  const settled = (pg) => pg.evaluate(() => Promise.race([Promise.all([...document.querySelectorAll('.lf-gq-c')].flatMap((c) => c.getAnimations()).map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 3000))]).then(() => new Promise((r) => { /* and for the page to be drawn again: an idle page can answer with the size from before its last frame */ requestAnimationFrame(() => requestAnimationFrame(() => r(1))); setTimeout(() => r(0), 2000); })));
  /* the split's days, each as its sheet prints it */
  async function days(page) {
    await page.click('.lf-bar [data-v="lib"]'); await settle(page);
    await page.click('text=Your split'); await settle(page);
    const n = await page.locator('.lf-sheet').last().locator('.lf-li').count(), out = [];
    for (let i = 0; i < n; i++) {
      await page.locator('.lf-sheet').last().locator('.lf-li').nth(i).click(); await settle(page);
      out.push(await page.evaluate(() => {
        const s = [...document.querySelectorAll('.lf-sheet')].pop();
        return { title: s.querySelector('h2').textContent, rows: [...s.querySelectorAll('.lf-list .lf-li')].map((r) => ({ n: r.querySelector('b').textContent, sets: parseInt((r.querySelector('.lf-li-r') || { textContent: '' }).textContent, 10) || 0, fit: (r.querySelector('.lf-fit') || { textContent: '' }).textContent, off: r.classList.contains('is-off') })) };
      }));
      await page.keyboard.press('Escape'); await settle(page);
    }
    return out;
  }
  const rowsOf = (ds) => [].concat(...ds.map((d) => d.rows.filter((r) => !r.off)));
  const sumOf = (ds, names) => rowsOf(ds).filter((r) => names.indexOf(r.n) >= 0).reduce((a, r) => a + r.sets, 0);
  const notes = (ds) => rowsOf(ds).filter((r) => r.fit);

  /* ── AN EPIC OR RARER BADGE DROPS ONTO THE FINISH IN PLACE OF THE CONFETTI: it lands, bursts once in its tier colour, keeps turning, names the rest it came with, and is not announced again when the summary closes ── */
























































  /* ── FESTIVE: five days a year, each a thing of its own, and one more for all five in a single season. ── */










































































































































  /* a workout finished on Christmas Eve: the festive drop-in, with no question mark in front of it */

























  /* ── THE CYCLE QUESTION IS A CARD IN THE MIDDLE, ASKED ONCE MORE OF EVERYONE: female and male as rows with a sign and an arrow, skip a quiet line; female puts Track your cycle on Home, which opens what it does and then the dates, and stays until it is on or the X takes it away ── */
  {
    const openC = async (seed) => {
      const c = await browser.newContext(PHONE);
      await c.addInitScript(freeze('2026-10-30T18:00:00'));
      await c.addInitScript(`window.__lfNoCyAsk = 0; window.__lfNoIntro = 1; window.__lfNoXmas = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' }, seed || {})))}); } catch (e) {}`);
      await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
      const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto(`${BASE}/lift/`); await page.waitForTimeout(4300);
      return { c, page };
    };
    const st = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')));
    const sheetT = (p) => p.evaluate(() => { const s = document.querySelector('.lf-gq.lf-cyon'); return s ? s.querySelector('h2').textContent : ''; });
    const modal = (p) => p.evaluate(() => { const o = document.querySelector('.lf-gq'); if (!o) return null; const c = o.querySelector('.lf-gq-c').getBoundingClientRect();
      return { t: o.querySelector('h2').textContent, mid: Math.abs(c.top + c.height / 2 - innerHeight / 2), b: [...o.querySelectorAll('.lf-gq-b')].map((b) => [b.textContent.trim(), Math.round(b.getBoundingClientRect().height), b.querySelectorAll('svg').length, getComputedStyle(b).backgroundColor, Math.round(b.getBoundingClientRect().width)]), cw: Math.round(c.width), sheet: document.querySelectorAll('.lf-sheet').length }; });
    const card = (p) => p.evaluate(() => { const c = document.querySelector('#lfCySet'), x = c && c.querySelector('#lfCySetX').getBoundingClientRect(), r = c && c.getBoundingClientRect();
      return c ? { t: c.textContent, x: [Math.round(x.width), Math.round(x.height)], left: x.left + x.width / 2 < r.left + 20 && x.top + x.height / 2 < r.top + 20, drop: getComputedStyle(c.querySelector('.lf-cys-go i')).color } : null; });
    const f = await openC(), fp = f.page;
    const q1 = await modal(fp);
    ok('an existing phone is asked male or female in the middle of the screen, not in a sheet from the foot', !!q1 && q1.t === 'Are you male or female?' && q1.mid < 40 && q1.sheet === 0, q1);
    ok('Female and Male are rows the width of the card, each with its sign and an arrow and no colour, Skip a quiet line, each at least 44 high', !!q1 && q1.b.map((x) => x[0]).join() === 'Female,Male,Skip' && q1.b[0][2] === 2 && q1.b[1][2] === 2 && !q1.b[2][2] && q1.b.every((x) => x[3] === 'rgba(0, 0, 0, 0)' && x[1] >= 44) && q1.b[0][4] === q1.cw && q1.b[1][4] === q1.cw, q1 && [q1.cw, q1.b]);
    await fp.click('.lf-gq-b[data-s="f"]'); await fp.waitForTimeout(800);
    const c1 = await card(fp);
    ok('Female puts a Track your cycle card on Home and opens nothing over it', !(await modal(fp)) && (await sheetT(fp)) === '' && !!c1 && /Track your cycle/.test(c1.t) && /Set up/.test(c1.t), c1);
    ok('the card has an X in its top left corner, 44 square, and its drop is white', !!c1 && c1.left && c1.x[0] >= 44 && c1.x[1] >= 44 && c1.drop === 'rgb(255, 255, 255)', c1);
    await fp.click('#lfCySetGo'); await fp.waitForTimeout(800);
    const pgOf = () => fp.evaluate(() => { const s = document.querySelector('.lf-gq.lf-cyon'), tr = s && s.querySelector('.lf-cya-tr'), ps = s ? [...s.querySelectorAll('.lf-cya-p')] : [], c = s && s.querySelector('.lf-gq-c').getBoundingClientRect(); return s ? { t: s.querySelector('h2').textContent, li: ps[0].querySelectorAll('.lf-cyon-r > div').length, tf: tr.style.transform || '', inert: ps.map((x) => !!x.inert), next: !!s.querySelector('#lfCyNext'), date: !!s.querySelector('#lfCymStart'), on: !!s.querySelector('#lfCymOn'), pink: getComputedStyle(s.querySelector('#lfCymOn')).backgroundColor, own: (() => { const e = document.createElement('i'); e.style.color = 'var(--cy)'; document.body.appendChild(e); const c = getComputedStyle(e).color; e.remove(); return c; })(), mid: Math.abs(c.top + c.height / 2 - innerHeight / 2), sheet: document.querySelectorAll('.lf-sheet').length, sw: document.documentElement.scrollWidth } : null; });
    const q2 = await pgOf();
    ok('the card opens a card in the middle, not a sheet: four things it does and Next, with the dates page put away', !!q2 && q2.t === 'Track your cycle' && q2.li === 4 && q2.next && q2.inert.join() === 'false,true' && q2.mid < 60 && q2.sheet === 0 && q2.sw <= 390, q2);
    await fp.click('#lfCyNext'); await fp.waitForTimeout(500);
    const q3 = await pgOf();
    ok('Next slides to the dates page, with the last period and a Start tracking in the cycle\'s colour, and the first page put away', q3 && /-50%/.test(q3.tf) && q3.inert.join() === 'true,false' && q3.date && q3.on && q3.pink === q3.own && q3.pink !== 'rgb(224, 82, 122)', q3);
    /* from the title, because a swipe that starts on a button is that button */
    const hy = await fp.evaluate(() => { const r = document.querySelectorAll('.lf-cyon h2')[1].getBoundingClientRect(); return r.top + r.height / 2; });
    await fp.mouse.move(120, hy); await fp.mouse.down(); await fp.mouse.move(320, hy + 5, { steps: 8 }); await fp.mouse.up(); await fp.waitForTimeout(500);
    const q4 = await pgOf();
    await fp.mouse.move(320, hy); await fp.mouse.down(); await fp.mouse.move(110, hy + 5, { steps: 8 }); await fp.mouse.up(); await fp.waitForTimeout(500);
    const q5 = await pgOf();
    ok('a swipe right goes back, and a swipe left goes on again', q4 && /\(0%\)/.test(q4.tf) && q5 && /-50%/.test(q5.tf), [q4 && q4.tf, q5 && q5.tf]);
    const w0 = await fp.evaluate(() => ({ b: [...document.querySelectorAll('.lf-cyon-w button')].map((x) => x.textContent + '=' + x.getAttribute('aria-pressed') + '=' + (x.getBoundingClientRect().height >= 44)), wait: [...document.querySelectorAll('.lf-cyon .is-wait')].filter((x) => x.inert).length, ch: document.querySelector('.lf-gq-c').getBoundingClientRect().height }));
    await fp.click('.lf-cyon-w [data-w="now"]'); await fp.waitForTimeout(400);
    const w1 = await fp.evaluate(() => ({ v: document.querySelector('#lfCymStart').value, date: document.querySelector('#lfCymStart').getClientRects().length, wait: document.querySelectorAll('.lf-cyon .is-wait').length, last: document.querySelector('.lf-cyon-v').getClientRects().length, ch: document.querySelector('.lf-gq-c').getBoundingClientRect().height }));
    await fp.click('.lf-cyon-w [data-w="end"]'); await fp.waitForTimeout(400);
    const w2 = await fp.evaluate(() => ({ v: document.querySelector('#lfCymStart').value, last: document.querySelector('.lf-cyon-v').getClientRects().length, ch: document.querySelector('.lf-gq-c').getBoundingClientRect().height, sw: document.documentElement.scrollWidth }));
    ok('it asks On it now or It has ended first, neither chosen for you; now asks only when it started, with today filled in, and ended asks how long it lasted too', w0.b.join() === 'On it now=false=true,It has ended=false=true' && w0.wait === 2 && w1.wait === 0 && w1.v === '2026-10-30' && w1.date === 1 && w1.last === 0 && w2.v === '' && w2.last === 1 && w2.sw <= 390, { w0, w1, w2 });
    const ch0 = await fp.evaluate(() => { document.querySelector('#lfCyBack').click(); return document.querySelector('.lf-gq-c').getBoundingClientRect().height; }); await fp.waitForTimeout(450); await fp.click('#lfCyNext'); await fp.waitForTimeout(450);
    ok('the cycle card is one size: on both pages, and whatever you press on the second', ch0 > 400 && [w0.ch, w1.ch, w2.ch].every((x) => x === ch0), [ch0, w0.ch, w1.ch, w2.ch]);
    await fp.fill('#lfCymStart', '2026-10-20'); await fp.click('#lfCymOn'); await fp.waitForTimeout(700);
    const s1 = await st(fp);
    ok('Start tracking switches it on there and then, keeps the period given, the card goes, and it opens on the cycle itself', s1.sex === 'f' && s1.cyQ === 2 && s1.cy && s1.cy.on === 1 && Object.keys(s1.cy.d).length === 5 && (await sheetT(fp)) === '' && !(await card(fp)) && (await fp.evaluate(() => !!document.querySelector('#lfCyBody #lfCyCard'))), { sex: s1.sex, q: s1.cyQ, cy: s1.cy });
    await fp.reload(); await fp.waitForTimeout(4300);
    ok('and it is never asked again', !(await modal(fp)));
    await f.c.close();
    const m = await openC(), mp = m.page;
    await mp.click('.lf-gq-b[data-s="m"]'); await mp.waitForTimeout(700);
    const sm = await st(mp);
    ok('Male is saved and nothing more is shown', sm.sex === 'm' && sm.cyQ === 2 && !(await modal(mp)) && !(await card(mp)) && !sm.cy, sm.sex);
    await m.c.close();
    const k = await openC(), kp = k.page;
    await kp.click('.lf-gq-b[data-s=""]'); await kp.waitForTimeout(700);
    const sk = await st(kp);
    ok('Skip saves nothing about you, only that it was asked', !('sex' in sk) && sk.cyQ === 2 && !(await modal(kp)) && !(await card(kp)), sk.sex);
    await k.c.close();
    const fo = await openC({ sex: 'f', cyAsk: 1 }), fop = fo.page;
    ok('a phone that answered the old question is asked again', !!(await modal(fop)));
    await fop.click('.lf-gq-b[data-s="f"]'); await fop.waitForTimeout(700);
    await fop.click('#lfCySetX'); await fop.waitForTimeout(600);
    const sn = await st(fop);
    ok('the X takes the card away, leaves tracking off, and it stays away', sn.cyNo === 1 && !(sn.cy && sn.cy.on) && !(await card(fop)));
    await fop.reload(); await fop.waitForTimeout(4300);
    ok('after a reload too, with no question', !(await card(fop)) && !(await modal(fop)));
    await fo.c.close();
    const q1p = await openC({ sex: 'f', cyQ: 1, cyAsk: 1 });
    ok('a phone that answered the first card version is asked once more, in the new look', !!(await modal(q1p.page)));
    await q1p.c.close();
    const ma = await openC({ sex: 'm', cyAsk: 1 });
    ok('a phone already set to Male is asked again as well', !!(await modal(ma.page)));
    await ma.c.close();
  }
  /* ── THE FIRST OPEN SETS YOU UP: one card in the middle, four pages all one size, what you press is kept there and then, and the way in you chose is what opens ── */




































  /* ── HOW A WORKOUT FELT IS EVERYONE'S: asked and changed on a past workout, said once at the top of the next one like it, beside each session of a lift and on the dip it explains, and in the week; the month is left alone, and nothing sent carries it ── */











































  /* ── AN EASIER WEEK: offered after three sessions in a row that felt weak or fatigued, never taken for you; same exercises, about a tenth off, one set fewer, for seven days, and the week leaves no trace on what comes after it ── */




























































  /* ── A REMINDER BEFORE A PERIOD, AND THE CYCLE THAT JUST CLOSED: the reminder is off until turned on, private until told otherwise, booked with the phone and only offered where there is one; the recap comes once, in the first days of a new cycle ── */




































  /* ── THE LIGHT FACE IS WHITE AND ITS ACCENT TYPE READS: a sheet is solid, and the accent as words clears 4.5 to 1 on it ── */















  /* ── A DAY ON THE CALENDAR TAKES A FREEZE: pressing an untrained day the freeze sheet would offer shows Use a freeze with how many are ready; a trained day, a day too far back and a day with none ready do not ── */






















































  /* ── PASTE A WORKOUT FOR TODAY: a session not in the program, read from pasted text, is today's workout all day, starts with its sets, and leaves the program where it was ── */





























  /* ── FOOD NEVER TAKES A ROW: on every state of the Today card it is the small flame beside the card's own button, and with no button it is a small pill at the right, never a bar across ── */



















  /* ── DELETE ALL PROGRAMS: Manage splits can delete every program at once, the one in use included; it warns first, the Undo stays up longer, and Undo puts everything back ── */
  {
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-12-17T10:00:00'));
    const wo = [{ id: 'a', d: '2026-12-15', n: 'Back & V-taper', rt: 'p-thu', x: [{ id: 'curl', n: 'Curl', sets: [{ w: 20, r: 10 }] }], s: 0, e: 0 }];
    await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', cyQ: 1, wo }))}); } catch (e) {}`);
    const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${BASE}/lift/`); await page.waitForTimeout(1500);
    const was = (await page.textContent('#lfPick')).trim();
    await page.click('button[data-v="lib"]'); await page.waitForTimeout(500); await page.click('#lfProgMg'); await page.waitForTimeout(600);
    await page.click('#lfPgDelAll'); await page.waitForTimeout(500);
    const warn = await page.evaluate(() => { const s = [...document.querySelectorAll('.lf-sheet')].pop(); const go = s.querySelector('#lfPgDelGo'); return { t: s.querySelector('h2').textContent, p: s.textContent, red: !!go && go.classList.contains('is-bad') }; });
    ok('Delete all splits asks first, says the one in use goes too, with a red Delete all', warn.t === 'Delete all splits?' && /including the one you are using now/.test(warn.p) && warn.red, warn);
    await page.click('#lfPgDelGo'); await page.waitForTimeout(800);
    await page.click('button[data-v="home"]'); await page.waitForTimeout(500);
    const st = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')));
    const now = (await page.textContent('#lfPick')).trim();
    ok('every program is gone, the workouts stay, and today is an empty workout', st.fresh === true && (st.hp || []).length === 7 && !st.pg && st.wo.length === 1 && now === 'Workout', { hp: st.hp, now });
    await page.waitForTimeout(7000);
    ok('the Undo is still there after seven seconds', !!(await page.$('.lf-toast.is-up button')));
    await page.click('.lf-toast button'); await page.waitForTimeout(700);
    const st2 = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')));
    ok('and Undo puts every program back as it was', !st2.fresh && !st2.hp && st2.prog === 'ul' && (await page.textContent('#lfPick')).trim() !== 'Workout', st2.hp);
    await c.close();
  }
  /* ── CALISTHENICS: a plan with a choice of park or gym and three to five days; its workout is one list of moves with a level and today's one step, the open move showing its sets and the rest under the set; a move whose every set reaches the top moves on a step, and after four steps the next rung is offered ── */





















































































  /* ── LOG A CLASS: Pilates, HIIT and the rest are logged as a kind and minutes, with no sets; it counts toward the week like any workout and reads back as minutes ── */



















  /* ── CARDIO ON ITS OWN, AND ONE CARD FOR ALL OF HOME ── */


















































  /* ── SINGLE SIDE: an exercise done one side at a time logs left and right reps side by side in the same row size; the set keeps both and its reps are the lower of the two ── */












































  /* ── FOOD IS A FLAME BESIDE START: shut it is a round mark that leaves Start the row, the first press grows the word, the second opens FUEL2 ── */






































  /* ── THE PROGRAM IS NEVER RESHAPED: whatever your muscle targets say, a day starts exactly as written, nothing is added, dropped or moved, and nothing is called recommended ── */





















  /* ── A SWAP IS YOUR OWN CHOICE ── */

















  /* ── THE TWO NEW BARS ── */





















  /* ── THE TWO ROWS ARE THE APP'S OWN UNTIL YOU TOUCH THEM ── */
  {
    const o = await open({ focus: focus(BASE_TG.map((r) => r).concat([['Rear delts', 6], ['Lower back', 2]])).map((f) => (f.m === 'Rear delts' || f.m === 'Lower back' ? Object.assign(f, { a: 1 }) : f)) });
    await o.page.click('.lf-bar [data-v="home"]'); await settle(o.page);
    const st = await o.page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')));
    ok('rows the app added survive a reload with their mark', st.focus.filter((f) => f.a).length === 2, st.focus.filter((f) => f.a));
    await o.c.close();
  }






















  /* ── READING A SPLIT: an exercise it cannot place is made, and a line that offers two is a choice ── */












































  /* ── A SPLIT SETS THE WEEK'S GOAL TO ITS DAYS ── */



















  /* ── SAVING TARGETS SAVES WHAT YOU PUT ── */





















  /* ── THE MONTH WRAPPED: a story of the month, and the photos it is shared as ── */






















































  {
    const mkT = (h, mi, n) => Array.from({ length: n }, (_, i) => ({ id: 't' + h + i, d: '2026-10-' + String(2 + i * 3).padStart(2, '0'), s: new Date(2026, 9, 2 + i * 3, h, mi).getTime(), e: new Date(2026, 9, 2 + i * 3, h, mi + 50).getTime(), n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8, ok: true }] }] }));
    const read = async (wo) => { const o = await open({ goal: 3, wo }, '2026-11-01T10:00:00'); await o.page.waitForSelector('#lfMonthSum', { timeout: 9000 }).catch(() => {}); const t = await o.page.evaluate(() => (document.querySelector('#lfMonthSum .lf-mw-sr') || {}).textContent || ''); await o.c.close(); return t; };
    const early = await read(mkT(4, 50, 6)), owl = await read(mkT(19, 35, 6)), aft = await read(mkT(14, 10, 6)), few = await read(mkT(7, 0, 2));
    ok('an early riser is told so, with the time most sessions started at', /Early bird: most sessions started around 4:50 am\. You loved your sunrises\./.test(early), early.slice(0, 300));
    ok('a night owl is told so', /Night owl: most sessions started around 7:35 pm\. You trained when the day was done\./.test(owl), owl.slice(0, 300));
    ok('and so is an afternoon trainer', /Afternoon: most sessions started around 2:10 pm\. You took the heart of the day\./.test(aft), aft.slice(0, 300));
    ok('two sessions are not enough to say anything about when you train', !/Early bird|Night owl|Afternoon|Late morning/.test(few), few.slice(0, 200));
  }













  /* ── THE PHOTOS: a finished workout as a still picture for a story, in fourteen looks that all say the same things ── */





























































  /* ── STICKERS: a finished workout as a see-through picture for your own story ── */



























































































  /* ── FOUND BY TESTING THE WHOLE APP: a day logged is the day it is, a week keeps the goal it had, and the figures say what happened ── */











































































  /* ── GARMIN: which watch, three steps, and the runs and rides it put into Health land on their days ── */











































  /* ── THE CYCLE FROM HOME: started and ended in one press, spotting that moves nothing, mild and strong, and a word the day before ── */































































  /* ── DESCRIBE YOUR SPLIT: a sentence is read by the AI into facts, the split is built here, and it can always be picked by hand */
















































































  /* ── THE MAKER'S PAGE: six totals, on one phone ── */


















  /* ── THE WEEK SHARED: the weekly review as the same eight photos ── */
  {
    const spy = `(() => { const C = CanvasRenderingContext2D.prototype, ft = C.fillText, fr = C.fillRect; window.__tx = []; C.fillRect = function (x, y, w, h) { if (w === 1080 && h === 1920 && this.globalAlpha === 1) window.__tx = []; return fr.apply(this, arguments); };
      C.fillText = function (t, x, y) { if (this.canvas.width === 1080) { const w = this.measureText(t).width, m = this.getTransform(), a = this.textAlign, l = m.a * (a === 'right' ? x - w : a === 'center' ? x - w / 2 : x) + m.c * y + m.e; window.__tx.push({ t: String(t).replace(/\u00a0/g, ' ').trim(), l, r: l + w, y: m.b * x + m.d * y + m.f, px: parseFloat(/([\\d.]+)px/.exec(this.font)[1]), col: typeof this.fillStyle === 'string' ? this.fillStyle : 'light' }); } return ft.apply(this, arguments); }; })();`;
    /* every look, by pressing it: what each one says, where, how large and in what colour */
    const looks = async (p) => { await p.waitForFunction(() => { const b = document.querySelector('#lfPhShare'); return b && !b.disabled; }, null, { timeout: 9000 }).catch(() => {}); await p.waitForTimeout(500); return p.evaluate(() => [...document.querySelectorAll('.lf-ph-g button')].map((b) => { window.__tx = []; b.click(); return { n: b.dataset.n, on: b.getAttribute('aria-pressed'), tx: window.__tx, all: '|' + window.__tx.map((q) => q.t).join('|') + '|' }; })); };
    const outside = (q) => q.l < 40 || q.r > 1040 || q.y < 236 || q.y > 1690, violet = (c) => { const m = /^#(..)(..)(..)/.exec(c); if (!m) return c === 'light'; const [r, g, b] = m.slice(1).map((v) => parseInt(v, 16)); return b > g + 60 && r > g + 20; };
    const S0 = (h) => { const s = new Date(2026, 9, h[0], h[1], 15).getTime(); return { id: 'k' + h.join('-'), d: '2026-10-' + String(h[0]).padStart(2, '0'), s, e: s + 60 * 60000, n: h[2], x: [{ id: 'bench', n: 'Bench press', sets: [{ w: h[3], r: 10 }, { w: h[3], r: 10 }] }] }; };
    const names = ['Push', 'Pull', 'Legs', 'Upper body strength and conditioning', 'Lower', 'Arms', 'Full body'];
    const wo = [S0([13, 7, 'Push', 50]), S0([15, 7, 'Pull', 50])].concat(names.map((n, i) => S0([19 + i, 6, n, 60]))).concat([Object.assign(S0([21, 18, 'Pilates', 0]), { x: [], ac: { k: 'pilates', m: 50 } })]);
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-10-25T20:30:00')); await c.addInitScript(spy);
    await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) { localStorage.setItem('lift.skin.v1', 'violet'); localStorage.setItem('lift.accent.v1', '120'); localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 5, tour: true, wo }))}); } } catch (e) {} window.__lfNoIntro = 1;`);
    const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e)));
    await p.goto(`${BASE}/lift/`); await p.waitForSelector('#lfWeekSum', { timeout: 20000 }).catch(() => {}); await settle(p);
    await p.evaluate(() => document.querySelector('#lfWsShare').click()); await settle(p);
    const l = await looks(p); await c.close();
    ok('the weekly review is shared as the same photos', l.length === 14);
    const bad = l.filter((q) => !(/19–25 Oct/.test(q.all) && /\|Weekly[ |]recap\.?\|/i.test(q.all) && /\|8,400( kg)?\|/.test(q.all) && names.every((n) => q.all.includes('|' + n + '|')) && q.all.includes('|Pilates|') && (q.all.match(/\|6:15 am\|/g) || []).length === 7 && /\|6:15 pm\|/.test(q.all) && ['Mon', 'Tues', 'Wednes', 'Thurs', 'Fri', 'Satur', 'Sun'].every((d) => q.all.includes('|' + d + 'day|')) && !/undefined|NaN/.test(q.all)));
    ok('each says which week, what you lifted, and every workout with its day and the hour you went', !bad.length, bad.map((q) => [q.n, q.all]));
    const off = l.flatMap((q) => q.tx.filter((z) => outside(z) || z.px < 15).map((z) => [q.n, z])); ok('and none of it is cut off or too small to read', !off.length, off.slice(0, 6));
  }

  /* ── THE FIGHT NAMES: fifteen titles, each earned by a challenge of its own, each with its own motion, and a flair that plays with the name and comes with it ── */






































  /* ── A MUSCLE'S PAGE: press a muscle and it opens on its status; Stats, top right, opens the parts doing the work ── */


















































  /* ── THE VOLUME CHECK: every muscle is judged against its own range, worked out, never a fixed line of text ── */







































































































  /* ── THE BADGE SHELF IS OPEN: every collection is open to begin with, and only the ones you put away stay away ── */

















  /* ── THE REST ALERT DIES WITH THE WORKOUT, and a friend training is said and joinable ── */














































































































  /* ── A FORGOTTEN WORKOUT FINISHES ITSELF, on a page of its own ── */






























































  /* ── A SECOND WORKOUT IN A DAY IS NOT ANOTHER DAY: the weekly goal counts the days you trained ── */
















  /* ── LET IT COMPOUND FIRST: no change figure against a month with next to nothing in it ── */



















  /* ── A SPLIT AND THE WEEKLY TARGETS AGREE: a split with its own sets asks before it rewrites custom targets ── */
  {
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-10-30T18:00:00'));
    await c.addInitScript(`window.__lfNoIntro = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' }))}); } catch (e) {}`);
    await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
    const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
    await page.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__sp={lfProgAdd:lfProgAdd,get S(){return S},PROGRAMS:PROGRAMS,EXERCISES:EXERCISES};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
    await page.goto(`${BASE}/lift/`); await page.waitForTimeout(900);
    const run = async (answer) => {
      const r = await page.evaluate(() => {
        const T = window.__sp, ex = (re) => T.EXERCISES.filter((e) => re.test(e.n))[0].id;
        T.S.focus.forEach((f) => { if (f.m === 'Chest') { f.lo = 12; f.hi = 12; } });
        const pk = { n: 'Mine', d: [{ w: 1, n: 'Chest', sp: '', x: [[ex(/bench press/i), 5, 6, 8], [ex(/incline dumbbell press/i), 5, 8, 10]], ss: [] }], c: [], dropped: 0 };
        T.lfProgAdd(pk, 'Mine', { goal: 1, ask: 1 });
        return { sheet: [...document.querySelectorAll('.lf-sheet')].pop().textContent, chest: T.S.focus.filter((f) => f.m === 'Chest')[0].lo };
      });
      await page.waitForTimeout(500);
      await page.getByRole('button', { name: answer, exact: true }).click(); await page.waitForTimeout(600);
      const after = await page.evaluate(() => window.__sp.S.focus.filter((f) => f.m === 'Chest')[0].lo);
      return { r, after };
    };
    const kept = await run('Keep my targets');
    ok('a split with its own sets asks before it rewrites targets you changed, and says what would change', /Match your weekly targets\?/.test(kept.r.sheet) && /Chest 12 → 10/.test(kept.r.sheet), kept.r.sheet.slice(0, 200));
    ok('Keep my targets leaves them as they were', kept.after === 12, kept);
    const set = await run('Set targets');
    ok('Set targets rewrites them from the split', set.after === 10, set);
    await page.getByRole('button', { name: 'Undo', exact: true }).click().catch(() => {}); await page.waitForTimeout(500);
    ok('and Undo puts the targets back', await page.evaluate(() => window.__sp.S.focus.filter((f) => f.m === 'Chest')[0].lo) === 12);
    await c.close();
  }

  /* ── HOW YOU LIFT THEM: Heavy, Standard or Volume in the targets sheet, a day of the split shown as it would start, each lift tagged Heavy or Light, and the choice carried into the workout ── */




















































































  /* ── RESUME A WORKOUT: for thirty minutes after finishing, Home's card offers Resume in Second session's place, and finishing it again saves it in its place ── */





































  /* ── TRAINING NOW ENDS WHEN THE WORKOUT WOULD: friends stop seeing you as training an hour after your last ticked set, the moment a forgotten workout finishes itself ── */



































  /* CHRISTMAS LIGHTS: the first to the twenty-fifth of December only, ambient and slow. It is the phone's own date that decides, so it ends by itself. */
















































  /* THE CHRISTMAS MEDALS (stickers until they were rebuilt in 3D), THE HOLIDAY TITLE AND THE COLOURS: earned from the log in December (the first to the twenty-fifth, any year), kept after, and each one reacts to a tap in a way of its own. */

















































































































































































































  /* ── THE WEEKLY CARD IS THE EARNED TAGS AND THE WEEK: the thirty days are not on Home, the Calendar tab has them ── */



























































  /* ── THE MONTH IS ONE CARD: the streak, the totals, the days, and a foot with the key, the rest days and the freezes ── */





























  /* ── THE UPDATE SCREEN: a dark glass card with the ember light round its edge, picked by the owner; the website's colours whatever the app wears ── */






























  /* ── THE WEBSITE COPY IS ONE SCREEN: Get Solva, and a way to bring workouts over ── */
  {
    const gate = async (seed, clip, w, hash) => {
      const c = await browser.newContext(Object.assign({}, PHONE, { viewport: { width: w || 390, height: 844 } }));
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfGate = 1; window.__cp = null; if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t) => { if (!${clip}) return Promise.reject(new Error('no')); window.__cp = t; return Promise.resolve(); } } });`);
      await c.route('https://**', (r) => r.fulfill({ status: 503, body: '{}' }));
      const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto(`${BASE}/lift/${hash || ''}`); await page.waitForTimeout(2200);
      return { c, page };
    };
    const gs = Date.parse('2026-10-05T09:00:00'), gwo = [{ id: 'gw1', d: '2026-10-05', s: gs, e: gs + 2700000, n: 'Push', x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: 50, r: 8 }] }] }];
    const look = (pg) => pg.evaluate(() => {
      const o = document.querySelector('#lfWeb'); if (!o) return null;
      const R = (e) => e.getBoundingClientRect(), go = o.querySelector('#lfWebGo'), mv = o.querySelector('#lfWebMv');
      return { href: go.getAttribute('href'), goH: R(go).height, mv: mv ? mv.innerText.replace(/\s+/g, ' ').trim() : '', mvH: mv ? R(mv).height : 0, tx: (o.querySelector('#lfWebTx') || {}).value || '',
        covers: R(o).width === innerWidth && R(o).height === innerHeight, wide: document.documentElement.scrollWidth <= innerWidth, behind: [...document.body.querySelectorAll('button,a,input')].filter((e) => !o.contains(e) && R(e).height > 0).length, inn: [...o.querySelectorAll('a,button,p,b,small')].every((e) => R(e).left >= 0 && R(e).right <= innerWidth) };
    });
    const g1 = await gate({ goal: 3, tour: true, wo: gwo }, true), a1 = await look(g1.page);
    ok('the website shows one screen: Get Solva goes to the App Store, it covers the page, and nothing behind it is drawn or can be reached', !!a1 && a1.href === 'https://apps.apple.com/app/id6833453418' && a1.goH >= 44 && a1.covers && a1.behind === 0, a1);
    ok('anyone who logged there is offered their workouts, in a target tall enough to press', !!a1 && /^Copy my workouts/.test(a1.mv) && a1.mvH >= 44, a1);
    if (a1 && a1.mv) { await g1.page.click('#lfWebMv'); await g1.page.waitForTimeout(300); }
    const a2 = await look(g1.page), cp = await g1.page.evaluate(() => window.__cp || '');
    ok('copying says so on that screen and names the button the app carries, and what is copied holds the workout', !!a2 && /^Copied/.test(a2.mv) && /Move from the web version/.test(a2.mv) && /"gw1"/.test(cp), [a2, cp.length]);
    await g1.c.close();
    const g2 = await gate({ goal: 3, tour: true, wo: gwo }, false, 320);
    if (await g2.page.locator('#lfWebMv').count()) { await g2.page.click('#lfWebMv'); await g2.page.waitForTimeout(300); }
    const a3 = await look(g2.page);
    ok('a browser that refuses the clipboard is given the text on the same screen, and at 320 nothing runs off it', !!a3 && /"gw1"/.test(a3.tx) && /Restore/.test(a3.mv) && a3.wide && a3.inn, a3 && Object.assign({}, a3, { tx: a3.tx.length }));
    await g2.c.close();
    const g3 = await gate({ goal: 3, tour: true, wo: [] }, true, 390, '#add=ABCDEFGH'), a4 = await look(g3.page);
    ok('a friend invite opened by somebody new shows the same screen, with nothing to copy', !!a4 && a4.mv === '' && a4.covers && a4.behind === 0, a4);
    await g3.c.close();
    /* THE INSTALLED APP NEVER MEETS IT, whatever the switch says */
    const c5 = await browser.newContext(PHONE);
    await c5.addInitScript(`window.__lfNoIntro = 1; window.__lfGate = 1; const P = new Proxy({}, { get: (t, k) => k === 'then' ? undefined : () => Promise.resolve({ remove() {} }) }); window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: P } };`);
    await c5.route('https://**', (r) => r.fulfill({ status: 503, body: '{}' }));
    const p5 = await c5.newPage(); await p5.goto(`${BASE}/lift/`); await p5.waitForTimeout(1500);
    ok('the installed app never shows it', await p5.locator('#lfWeb').count() === 0 && await p5.locator('#lfHome, .lf-home, main').count() > 0);
    await c5.close();
  }

  /* ── PROGRESS SITS UNDER THE WEEK'S TARGETS on Home ── */








  /* ── THERE IS NO RECOVERY QUESTION: a training day starts with a start, and an answer stored from before changes nothing ── */










  /* ── TRAIN WITH A FRIEND BRINGS THEIR WHOLE WORKOUT IN. It used to start an empty one: the join button was up while the sheet still said Loading, and the live record only ever carried the exercise they were on and the ones with a tick, so a friend a minute in gave you one exercise or none. Now the record carries every exercise in order, the button waits for it, and an exercise you do not have is made rather than dropped. */














































































  /* ── TRAINING TOGETHER TAKES TURNS: after "Train with <friend> now" you tick a set and it is their set; they tick one and your phone says it is yours. Their live record already carries the sets they have done, so nothing new is sent. A drop set is part of a set, not a turn. The poll is the page's own, every two seconds, so this waits for it rather than calling it. */






















































  /* ── TRAINING TOGETHER IS ONE WORKOUT: what your partner adds, swaps or takes out on their phone happens on yours, an exercise you have logged a set on is never touched, your own change does not bounce back, and the phone that was joined pairs back when it sees its own code in your live record. The partner's record is a stub the page polls on its own clock. */































































  /* ── GIANT SLAYER ON THE LIGHT PAGE. It once had a galaxy painted on a black square behind it, whose corners showed here. It is all solid now, and this holds it to that on real pixels: the page is clean all round it, at any moment of the turn, and the medal is there in the middle. It needs WebGL, so it runs on a browser of its own. */




























  /* ── CYCLE TRACKING: opt-in, on the phone, and honest, and part of the Calendar itself: its marks sit on the same grid as the workouts, its card sits under the grid, and a day's sheet holds both. Off by default and invisible until it is turned on. A period is a run of logged days; the cycle length is the average of the last ones; ovulation is estimated fourteen days before the next period; a day before the first period is unknown. It is never sent to a friend or the worker, and the notes for each phase only say what some people feel. */
























































































































































































































































































































































































































































  /* ── A BADGE'S DETAIL SHOWS WHERE THE SERIES GOES NEXT. Under the name, in place of the "Drag to spin" hint: the next step of its ladder and a thin bar for how far along you are. An earned badge says "Next: 100 workouts · 60 / 100"; one you have not earned has only its own progress; a badge with no series keeps the hint, because there is nothing to count. The bar is the kind's colour at the fraction. Measured on a ladder of workouts (60 logged, so the 50 is earned and the 100 is not). */





























  /* ── EVERY BADGE IS ONE OF SIX TIERS, BY HOW HARD IT IS, AND FOUR BADGES ARE FOR BEHAVIOUR. Tiers: common, uncommon, rare, epic, legendary, mythic, each one colour; only the mythic moves. The tier comes from the effort in weeks of steady training, with a streak counted far heavier because one miss starts it again: a 4-week streak is epic, a 12-week one legendary, a million kg moved legendary. The retired ones are not offered. The four behaviour badges cannot be farmed by doing more of the same: Best Week, Plateau Breaker, The Climb, Back to Form. Each is read off the log and each is proved both ways, earned and not. */
  {
    const NOWB = new Date('2026-12-15T09:00:00').getTime();
    const day = (n) => new Date(NOWB - n * 864e5).toISOString().slice(0, 10);
    const sess = (n, id, w, vol) => ({ id: 'w' + n + id, d: day(n), s: n + 1, e: n + 2, n: 'Day', x: [{ id: id, n: id, sets: [{ w: w, r: vol || 8 }] }] });
    const earnedIn = async (wo, pre) => {
      const c = await browser.newContext(PHONE);
      if (pre) await c.addInitScript(pre);
      await c.addInitScript(`(() => { const F = ${NOWB}; const R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [F])); } static now() { return F; } }; })();`);
      await c.addInitScript(`try { localStorage.setItem('lift.mode.v1','dark'); if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: wo, prog: 'ul' }))}); } catch (e) {} window.__lfNoIntro = 1; window.__lfNoXmas = 1;`);
      await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
      const pg = await c.newPage(); pg.on('pageerror', (e) => errors.push(String(e)));
      await pg.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__nb={lfBadges:lfBadges,lfCoinBtn:lfCoinBtn,BD_RET:BD_RET,BD_RAR:BD_RAR};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(700);
      const out = await pg.evaluate(() => { const l = window.__nb.lfBadges(), L = l.list || l; return L.filter((x) => x.d).map((x) => x.b.id); });
      await pg.close(); await c.close();
      return out;
    };
    /* BEST WEEK: ten weeks, each bigger than the last, earns it; ten weeks level does not, and a week still under way is never judged */
    const up = []; for (let k = 0; k < 10; k++) up.push(sess(70 - k * 7 - 0, 'bench', 60, 8 + k));
    const flat = []; for (let k = 0; k < 10; k++) flat.push(sess(70 - k * 7, 'bench', 60, 8));
    const bUp = await earnedIn(up), bFlat = await earnedIn(flat);
    ok('Best Week is earned by a week bigger than every week before it', bUp.indexOf('bestwk') >= 0, bUp);
    ok('and not by weeks that are only level', bFlat.indexOf('bestwk') < 0, bFlat);
    /* PLATEAU BREAKER: a new best after six weeks of not going up, while still training it; a new best after three weeks is not one */
    const pl = [sess(80, 'bench', 60), sess(66, 'bench', 60), sess(52, 'bench', 60), sess(38, 'bench', 60), sess(24, 'bench', 65)];
    const plNo = [sess(80, 'bench', 60), sess(72, 'bench', 60), sess(64, 'bench', 60), sess(56, 'bench', 65)];
    const bPl = await earnedIn(pl), bPlNo = await earnedIn(plNo);
    ok('Plateau Breaker is a new best after six weeks without one', bPl.indexOf('plateau') >= 0, bPl);
    ok('and a new best a few weeks after the last one is not', bPlNo.indexOf('plateau') < 0, bPlNo);
    /* THE CLIMB: heavier than last time, four sessions running; three is not enough */
    const cl = [60, 62.5, 65, 67.5, 70].map((w, i) => sess(30 - i * 4, 'squat', w));
    const clNo = [60, 62.5, 65, 67.5].map((w, i) => sess(30 - i * 4, 'squat', w));
    const bCl = await earnedIn(cl), bClNo = await earnedIn(clNo);
    ok('The Climb is four sessions running, each heavier than the last', bCl.indexOf('climb') >= 0, bCl);
    ok('and three heavier sessions are not enough', bClNo.indexOf('climb') < 0, bClNo);
    /* BACK TO FORM: two weeks off, then your old best again inside a month; coming back lighter is not it, and a short break is not a break */
    const bf = [sess(70, 'bench', 80), sess(60, 'bench', 80), sess(30, 'bench', 80)];
    const bfLight = [sess(70, 'bench', 80), sess(60, 'bench', 80), sess(30, 'bench', 70)];
    const bfShort = [sess(70, 'bench', 80), sess(60, 'bench', 80), sess(48, 'bench', 80)];
    const bBf = await earnedIn(bf), bBfL = await earnedIn(bfLight), bBfS = await earnedIn(bfShort);
    ok('Back to Form is the old best again within a month of two weeks off', bBf.indexOf('formback') >= 0, bBf);
    ok('and coming back lighter is not it', bBfL.indexOf('formback') < 0, bBfL);
    ok('and a break under two weeks is not a break', bBfS.indexOf('formback') < 0, bBfS);
    /* THE HIDDEN ONES: each is earned by a date, an hour, a number or a way of lifting, and each has its edge */
    const at = (d, hh, mm, mins, id, sets) => { const s0 = new Date(d + 'T' + String(hh).padStart(2, '0') + ':' + String(mm || 0).padStart(2, '0') + ':00').getTime(); return { id: 'h' + d + hh + (id || 'x'), d: d, s: s0, e: s0 + (mins || 45) * 60000, n: 'Day', x: [{ id: id || 'bench', n: id || 'bench', sets: sets || [{ w: 60, r: 8 }] }] }; };
    const hol = await earnedIn([at('2025-10-31', 18), at('2025-11-11', 18), at('2025-12-25', 9), at('2025-12-31', 9), at('2026-01-01', 9), at('2026-02-14', 9), at('2026-02-17', 9), at('2026-03-14', 9), at('2026-03-17', 9), at('2026-04-05', 9), at('2026-05-05', 18)]);
    ok('every holiday badge is earned by a workout on its day', ['halloween', 'eleven', 'xmas', 'nyeve', 'nyday', 'valentine', 'lunar', 'piday', 'stpat', 'easter'].every((k) => hol.indexOf(k) >= 0), hol);
    const holNo = await earnedIn([at('2026-05-05', 9), at('2026-06-10', 9), at('2026-04-06', 9), at('2026-02-16', 9)]);
    ok('and an ordinary day, the day after Easter and the day before Lunar New Year earn none of them', ['halloween', 'eleven', 'xmas', 'nyeve', 'nyday', 'valentine', 'lunar', 'piday', 'stpat', 'easter'].every((k) => holNo.indexOf(k) < 0), holNo);
    const lunarYears = await earnedIn([at('2027-02-06', 9), at('2030-02-03', 9)]), eas = await earnedIn([at('2027-03-28', 9)]), easNo = await earnedIn([at('2027-04-04', 9)]);
    ok('Lunar New Year and Easter follow the calendar, year after year', lunarYears.indexOf('lunar') >= 0 && eas.indexOf('easter') >= 0 && easNo.indexOf('easter') < 0, [lunarYears, eas, easNo]);
    const wit = await earnedIn([at('2026-06-01', 3, 30)]), witNo = await earnedIn([at('2026-06-01', 2, 59), at('2026-06-02', 4, 0)]);
    ok('Witching Hour is a workout started between 3 and 4 in the morning', wit.indexOf('witching') >= 0 && witNo.indexOf('witching') < 0, [wit, witNo]);
    const mar = await earnedIn([at('2026-06-01', 7, 0, 151)]), marNo = await earnedIn([at('2026-06-01', 7, 0, 150)]);
    ok('Marathon Session is a workout that runs past two and a half hours, and not one of exactly that', mar.indexOf('marathon') >= 0 && marNo.indexOf('marathon') < 0, [mar, marNo]);
    const wk4 = await earnedIn(['2026-10-05', '2026-10-12', '2026-10-19', '2026-10-26'].map((d) => at(d, 7))), wk3 = await earnedIn(['2026-10-05', '2026-10-12', '2026-10-19'].map((d) => at(d, 7))), wkGap = await earnedIn(['2026-10-05', '2026-10-12', '2026-10-26', '2026-11-02'].map((d) => at(d, 7))), wkHr = await earnedIn([at('2026-10-05', 7), at('2026-10-12', 8), at('2026-10-19', 7), at('2026-10-26', 7)]);
    ok('Clockwork is the same day and the same hour four weeks running', wk4.indexOf('clockwork') >= 0, wk4);
    ok('and three weeks, a missed week, or a different hour is not it', wk3.indexOf('clockwork') < 0 && wkGap.indexOf('clockwork') < 0 && wkHr.indexOf('clockwork') < 0, [wk3, wkGap, wkHr]);
    const f5 = await earnedIn([at('2026-06-01', 7, 0, 45, 'bench', [60, 60, 60, 60, 60].map((w) => ({ w: w, r: 5 })))]), f4 = await earnedIn([at('2026-06-01', 7, 0, 45, 'bench', [60, 60, 60, 60].map((w) => ({ w: w, r: 5 })))]), f5m = await earnedIn([at('2026-06-01', 7, 0, 45, 'bench', [60, 62.5, 65, 67.5, 70].map((w) => ({ w: w, r: 5 })))]);
    ok('Five by Five is five sets of five at one weight on one lift', f5.indexOf('five5') >= 0 && f4.indexOf('five5') < 0 && f5m.indexOf('five5') < 0, [f5, f4, f5m]);
    const hund = (n) => Array.from({ length: n }, (_, i) => ({ id: 'm' + i, d: new Date(Date.UTC(2024, 0, 1) + i * 864e5 * 2).toISOString().slice(0, 10), s: i + 1, e: i + 2, n: 'Day', x: [{ id: 'bench', n: 'bench', sets: [{ w: 60, r: 8 }] }] }));
    const prPair = (n) => { const ids = Array.from({ length: n }, (_, i) => 'lk' + i), mk = (d, w) => ({ id: 'l' + d, d: d, s: 5, e: 6, n: 'Day', x: ids.map((id) => ({ id: id, n: id, sets: [{ w: w, r: 8 }] })) }); return [mk('2026-05-01', 50), mk('2026-05-08', 60)]; };
    const l7 = await earnedIn(prPair(7), 'window.__lfPrMin = 0;'), l6 = await earnedIn(prPair(6), 'window.__lfPrMin = 0;');
    ok('Lucky Seven is seven new bests in one workout, and six is not enough', l7.indexOf('lucky7') >= 0 && l6.indexOf('lucky7') < 0, [l7, l6]);
    const m111 = await earnedIn(hund(111)), m110 = await earnedIn(hund(110));
    ok('Mirror is the hundred and eleventh workout, and not the hundred and tenth', m111.indexOf('mirror') >= 0 && m110.indexOf('mirror') < 0, [m111.indexOf('mirror'), m110.indexOf('mirror')]);
    /* THE SHELF SAYS NOTHING ABOUT THE ONES NOT EARNED */
    const oh = await open({ wo: [at('2026-06-01', 3, 30)] }), ph = oh.page;
    await ph.click('.lf-bar [data-v="you"]'); await settle(ph); await ph.click('#lfBadges'); await settle(ph);
    const hs = await ph.evaluate(() => { const sh = [...document.querySelectorAll('.lf-sheet')].pop(), cols = [...sh.querySelectorAll('.lf-bcol')], last = cols[cols.length - 1], g = document.getElementById('lfBg' + last.dataset.col), tiles = [...g.querySelectorAll('.lf-bdi')]; return { k: last.dataset.col, count: last.querySelector('.lf-num').textContent, names: tiles.map((q) => q.querySelector('b').textContent), hid: tiles.filter((q) => q.classList.contains('is-hid')).length, text: [...sh.querySelectorAll('.lf-bdi:not(.is-xm)')].map((q) => q.textContent).join(' ') + cols.map((q) => q.textContent).join(' ') }; });
    ok('the Hidden section is the last on the shelf and counts what is earned out of all of them', hs.k === 'hid' && hs.count === '1 / 13', hs);
    ok('one is earned and named, and the other twelve are slots that say ???', hs.names.indexOf('Witching Hour') >= 0 && hs.hid === 12 && hs.names.filter((n) => n === '???').length === 12, hs.names);
    /* the Christmas medals are left out: each says how it is won, and two of them are won on a named day */
    ok('and nothing on the shelf names or hints at a hidden badge that is not earned', ['Marathon Session', 'Lucky Seven', 'Clockwork', 'Five by Five', 'Pi Day', 'Mirror', 'Eleven Eleven', 'Easter Sunday', 'Halloween', 'Christmas Day', 'Lunar New Year', "Valentine's Day", "St Patrick's Day", "New Year's Day", "New Year's Eve"].every((n) => hs.text.indexOf(n) < 0), hs.text.slice(-300));
    await ph.evaluate(() => document.querySelector('.lf-coin[data-b="witching"]').click()); await ph.waitForTimeout(2500);
    const hv = await ph.evaluate(() => { const v = document.querySelector('.lf-cv'); return v ? { r: v.dataset.r, n: (v.querySelector('.lf-cv-n') || {}).textContent, tier: (v.querySelector('.lf-cv-tier') || {}).textContent, k: (v.querySelector('.lf-cv-k') || {}).textContent } : null; });
    ok('an earned hidden badge opens as Hidden, named as what it is, never called Rare', !!hv && hv.r === 'h' && /Hidden/.test(hv.tier) && hv.n === 'Witching Hour' && hv.k === 'Secret', hv);
    await oh.c.close();
    /* THE TIERS, read off the app: every badge has one, the examples sit where the difficulty puts them, the retired are gone, and only a mythic moves */
    const c2 = await browser.newContext(PHONE);
    await c2.addInitScript(`try { localStorage.setItem('lift.mode.v1','dark'); localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' }))}); } catch (e) {} window.__lfNoIntro = 1; window.__lfNoXmas = 1;`);
    await c2.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
    const pt = await c2.newPage(); pt.on('pageerror', (e) => errors.push(String(e)));
    await pt.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__nb={lfBadges:lfBadges,lfCoinBtn:lfCoinBtn,BD_RET:BD_RET};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
    await pt.goto(`${BASE}/lift/`); await pt.waitForTimeout(700);
    const tiers = await pt.evaluate(() => {
      const l = window.__nb.lfBadges(), L = l.list || l, t = {}, bad = [], ret = [];
      L.forEach((x) => { t[x.b.id] = x.b.r; if (['c', 'u', 'r', 'e', 'l', 'm', 'h', 'x'].indexOf(x.b.r) < 0) bad.push(x.b.id); if (window.__nb.BD_RET[x.b.id]) ret.push(x.b.id); });
      const anim = L.filter((x) => x.b.r !== 'm' && x.b.r).map((x) => { const b = window.__nb.lfCoinBtn(Object.assign({}, x, { d: '2026-12-01' }), 76); return b.className.indexOf('is-fx') >= 0 || b.className.indexOf('is-t') >= 0; });
      const my = L.filter((x) => x.b.r === 'm').map((x) => { const b = window.__nb.lfCoinBtn(Object.assign({}, x, { d: '2026-12-01' }), 76); return b.className.indexOf('rar-m') >= 0; });
      return { t: t, bad: bad, ret: ret, n: L.length, anim: anim.some(Boolean), animN: anim.length, mythN: my.length, mythOk: my.every(Boolean), counts: ['c', 'u', 'r', 'e', 'l', 'm'].map((k) => L.filter((x) => x.b.r === k).length) };
    });
    ok('every badge on the shelf is one of the six tiers, Festive or Hidden', tiers.bad.length === 0 && tiers.n > 150, tiers.bad.slice(0, 5));
    ok('a 4-week streak is epic, a 12-week one legendary, and a million kg moved is legendary', tiers.t.st4 === 'e' && tiers.t.st12 === 'l' && tiers.t.v1m === 'l', [tiers.t.st4, tiers.t.st12, tiers.t.v1m]);
    ok('the first workout is common, and ten workouts are nowhere near legendary', tiers.t.first === 'c' && tiers.t.wo10 !== 'l' && tiers.t.wo10 !== 'm', [tiers.t.first, tiers.t.wo10]);
    ok('the new four are rare, epic, legendary and epic', tiers.t.bestwk === 'r' && tiers.t.plateau === 'e' && tiers.t.climb === 'l' && tiers.t.formback === 'e', [tiers.t.bestwk, tiers.t.plateau, tiers.t.climb, tiers.t.formback]);
    ok('none of the retired badges is on the shelf', tiers.ret.length === 0, tiers.ret.slice(0, 5));
    ok('the tiers are a pyramid of sorts: more of the lower four than of legendary and mythic together', tiers.counts[0] + tiers.counts[1] + tiers.counts[2] + tiers.counts[3] > 2 * (tiers.counts[4] + tiers.counts[5]), tiers.counts);
    ok('only a mythic is animated: no coin of another tier carries a moving finish, and every mythic is a pink one', !tiers.anim && tiers.animN > 20 && tiers.mythN > 0 && tiers.mythOk, { anim: tiers.anim, n: tiers.animN, m: tiers.mythN });
    await pt.close(); await c2.close();
  }
  /* ── A BADGE'S NAME WEARS ITS TIER. The title under an earned badge is drawn in the colour of its tier (grey, green, blue, violet, gold, pink), one set for the dark page and a deeper set for the light one, each past 4.5:1 on its own page; an unearned badge's name stays plain. The detail screen keeps the tier too: the name, the pill, and a wash of the tier's colour behind the badge. Read off the real shelf, in both themes. */

































  /* ── LEVELS AND XP. XP is worked out from the log, never stored, so a level can never drift from the record and anyone already on the app has the level their history earns. It rewards showing up (a workout, a new best up to three a workout, a week on goal) and winning (a week finished ahead of friends). Two boosts amplify a week's XP and both are capped: weeks on goal in a row add 10% each up to double, weeks ahead of friends in a row add 5% each up to a quarter. A week that is not kept starts the run again. The level shows on Home, beside each name on the friends board, and on a friend's page; the first time on a phone it is taken as it stands with no banner, and after that one banner a level. */































































































































  /* ── THE FRIENDS ROWS ON A SMALL PHONE: "Training now" shared a column with the badges and broke over four lines */







































  /* ── FRIENDS IS A CARD A PERSON, on request, with this week as seven bars in place of thirty days. A phone's thirty days end on the day it SENT them, so each is checked against a record sent today, on Monday and last week ── */





















  /* ── ONE MESSAGE AT A TIME from the top: training with a friend says several things close together, and they lay on top of each other */





































  /* ── AN EARNED COLOUR IS PLAIN: its blend was painted over every button and pressed choice, with a grey streak through the middle. It is on the swatch and the name, and nowhere else */



































  /* ── TWO THINGS IN THE RIGHT COLOUR: a freeze on the Friends list, and the Progress bar under Solvas ── */

























  /* ── EVERY SCREEN ON EVERY IPHONE: found by walking the whole app at thirteen sizes. Each check is a thing that was drawn over another, cut, or broken in two on a small one ── */






















































  /* ── THE APP COLOUR AND ICON, AND THE PROFILE COLOUR: seven colours dress the app and its icon and are never sent; one bar of hues is what friends see and touches nothing in the app ── */
  {
    const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
    const openC = async (o) => {
      const c = await browser.newContext(Object.assign({}, PHONE, { colorScheme: 'dark', serviceWorkers: 'block' })); await c.addInitScript(freeze('2026-11-24T18:00:00'));
      const seed = o.fresh ? '' : `if (!localStorage.getItem('lift.v1')) { localStorage.setItem('lift.v1', JSON.stringify({ unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [] })); ${(o.ls || []).map((q) => `localStorage.setItem('${q[0]}', '${q[1]}');`).join(' ')} }`;
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; window.__calls = []; ${o.native ? "window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: new Proxy({}, { get: (t, k) => (a) => { window.__calls.push([k, a]); return Promise.resolve({}); } }) } };" : ''} try { ${seed} } catch (e) {}`);
      await c.route('https://**', (r) => r.fulfill({ status: 503, body: '{}' })); const p = await c.newPage(); p.on('pageerror', (e) => errors.push('app colour: ' + e.message));
      await p.route(/\/lift\/(index\.html)?$/, (r) => { let tx = fs.readFileSync(path.join(root, 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); r.fulfill({ body: tx.slice(0, i) + 'window.__co = { LF_SKN, lfSknNear, lfSknSet, lfSknKey, lfAccentSet, lfMoveBundle, lfApplyMv, lfApplyMode, frStats, NEUTRALS, lfLum, lfRgb, lfColourSheet };' + tx.slice(i), contentType: 'text/html' }); });
      await p.goto(`${BASE}/lift/`); await p.waitForTimeout(700);
      const at = () => p.evaluate(() => ({ skin: localStorage.getItem('lift.skin.v1'), pro: localStorage.getItem('lift.accent.v1'), log: getComputedStyle(document.documentElement).getPropertyValue('--log').trim(), sent: __co.frStats().ac, icon: __calls.filter((q) => q[0] === 'setIcon').map((q) => q[1].name) }));
      const page = async () => { await p.evaluate(() => { document.querySelectorAll('.lf-gq').forEach((e) => e.remove()); document.querySelector('.lf-bar [data-v="you"]').click(); }); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('#lfTheme').click()); await p.waitForTimeout(700); };
      return { c, p, at, page };
    };
    const [nw, old, pink, junk] = await Promise.all([openC({ fresh: true, native: true }), openC({ native: true }), openC({ native: true, ls: [['lift.accent.v1', '330']] }), openC({ ls: [['lift.accent.v1', '205'], ['lift.skin.v1', 'constructor']] })]);
    const s = { nw: await nw.at(), old: await old.at(), pink: await pink.at(), junk: await junk.at() };
    ok('somebody new starts on Ember, the icon they installed, and their profile on the same orange', s.nw.skin === 'ember' && s.nw.pro === '16' && s.nw.log === '#ff6b35', s.nw);
    { const ph = await old.p.evaluate(() => { localStorage.setItem('lift.skin.v1', 'violet'); const k = __co.LF_SKN[localStorage.getItem('lift.skin.v1')].ic; localStorage.setItem('lift.skin.v1', 'gold'); return k; }), rd = (f) => fs.readFileSync(path.join(root, 'ios-wrapper/assets', f));
      ok('the icon in the build is the ember one, and Violet has a name of its own', ph === 'AppIcon-Violet' && rd('icon-only.png').equals(rd('icons/AppIcon-Ember.png')) && !rd('icons/AppIcon-Violet.png').equals(rd('icon-only.png')), ph); }
    ok('somebody on cream lands on Gold, on pink on Pink, and their profile is left exactly as friends see it', s.old.skin === 'gold' && s.old.pro === null && s.old.sent === null && s.pink.skin === 'pink' && s.pink.sent === 330, s);
    ok('a stored colour the app does not know is replaced by the nearest, not worn', s.junk.skin === 'teal' && s.junk.log === '#36c5b8', s.junk);
    ok('nobody\'s icon is changed for them: the phone is not asked until a colour is pressed', !s.nw.icon.length && !s.old.icon.length && !s.pink.icon.length, s);
    const near = await old.p.evaluate(() => { const f = __co.lfSknNear, n = (nm) => 1000 + __co.NEUTRALS.findIndex((q) => q.n === nm); return { red: f(0), orange: f(25), yellow: f(55), lime: f(83), green: f(140), blue: f(210), indigo: f(245), violet: f(270), pink: f(325), silver: f(n('Silver')), blush: f(n('Blush')), champagne: f(n('Champagne')), navy: f(n('Navy')) }; });
    /* THE CYCLE WEARS THE APP'S COLOUR, on request: dark for the period, light for ovulation, in all eight and on both faces, and readable in every one */
    const cyc = await old.p.evaluate(() => { const lum = (c) => { const v = c.map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, rgb = (n) => { const e = document.createElement('i'); e.style.color = 'var(' + n + ')'; document.body.appendChild(e); const c = getComputedStyle(e).color.match(/[\d.]+/g).slice(0, 3).map(Number); e.remove(); return c; }, R = (x, y) => (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
      const root = document.documentElement, was = root.getAttribute('data-mode'), sk = localStorage.getItem('lift.skin.v1'), out = []; for (const f of ['dark', 'light']) for (const k of ['violet', 'gold', 'graphite', 'ember', 'green', 'teal', 'pink', 'chocolate']) { root.setAttribute('data-mode', f); __co.lfSknSet(k); const cy = lum(rgb('--cy')), ov = lum(rgb('--cyo')), ac = lum(rgb('--log')), on = lum(rgb('--on-cy')), ink = lum(rgb('--cy-i')), cd = f === 'dark' ? .0075 : 1; out.push({ k: f + ' ' + k, dark: cy < ac + .002, light: ov > cy && R(ov, cy) >= 1.5, cy: +R(cy, cd).toFixed(2), ov: +R(ov, cd).toFixed(2), on: +R(on, cy).toFixed(2), ink: +R(ink, cd).toFixed(2) }); }
      __co.lfSknSet(sk || 'violet'); root.setAttribute('data-mode', was || 'dark'); return out; });
    ok('the cycle is in the app\'s own colour in all eight, on both faces: the period darker than it, ovulation lighter, both 3:1 on the card, and the words on and in it 4.5:1', cyc.length === 16 && cyc.every((q) => q.dark && q.light && q.cy >= 3 && q.ov >= 3 && q.on >= 4.5 && q.ink >= 4.5), cyc.filter((q) => !(q.dark && q.light && q.cy >= 3 && q.ov >= 3 && q.on >= 4.5 && q.ink >= 4.5)));
    ok('each old colour goes to the nearest of the first seven', near.red === 'ember' && near.orange === 'ember' && near.yellow === 'gold' && near.lime === 'green' && near.green === 'green' && near.blue === 'teal' && near.indigo === 'violet' && near.violet === 'violet' && near.pink === 'pink' && near.silver === 'graphite' && near.blush === 'pink' && near.champagne === 'gold' && near.navy === 'teal', near);
    /* the two do not touch: pressed on the page, both ways */
    await pink.page();
    await pink.p.click('.lf-skn [data-k="teal"]'); await pink.p.waitForTimeout(400); const t1 = await pink.at();
    ok('pressing a colour dresses the app and asks the phone for its icon, and what friends see stays', t1.skin === 'teal' && t1.log === '#36c5b8' && t1.sent === 330 && t1.icon.join() === 'AppIcon-Teal', t1);
    const say = await pink.p.evaluate(() => ({ row: document.querySelector('#lfTheme em').textContent, on: [...document.querySelectorAll('.lf-skn [aria-checked="true"]')].map((b) => b.dataset.k).join(), link: document.querySelector('link[rel="apple-touch-icon"]').getAttribute('href') }));
    ok('the page and the row say so', say.row === 'Teal' && say.on === 'teal' && say.link === 'icons/teal.png', say);
    const yi = await pink.p.evaluate(() => [...document.querySelectorAll('.lf-menu.is-ic .st-i')].map((e) => getComputedStyle(e.querySelector('svg')).stroke));
    ok('and every icon on You wears the colour just picked, the way Quick actions does', yi.length >= 5 && yi.every((c) => c === 'rgb(54, 197, 184)'), yi);
    await pink.p.locator('#lfWheel').scrollIntoViewIfNeeded(); const wb = await pink.p.locator('#lfWheel').boundingBox();
    /* a violet: were the two still one, the app would leave teal for it */ await pink.p.mouse.click(wb.x + 14 + (wb.width - 28) * .75, wb.y + 20); await pink.p.waitForTimeout(400); const t2 = await pink.at();
    const dot = await pink.p.evaluate(() => getComputedStyle(document.querySelector('.lf-cu-d')).backgroundColor);
    ok('the bar changes what friends see and the dot by your name, and nothing in the app', t2.sent >= 268 && t2.sent <= 272 && t2.log === '#36c5b8' && t2.skin === 'teal' && t2.icon.length === 1 && /^rgb\(1[5-7]\d, 9\d, 2[34]\d\)$/.test(dot), [t2, dot]);
    await pink.p.focus('#lfWheel'); await pink.p.keyboard.press('ArrowRight'); await pink.p.waitForTimeout(200);
    ok('the arrows move it too', (await pink.at()).sent === t2.sent + 5);
    await pink.p.evaluate(() => document.querySelector('.lf-skn [data-k="violet"]').click()); await pink.p.waitForTimeout(300);
    ok('Violet is asked for by its own name, since the build ships Ember', (await pink.at()).icon.join() === 'AppIcon-Teal,AppIcon-Violet');
    await pink.p.reload(); await pink.p.waitForTimeout(600); const t3 = await pink.at();
    ok('both are kept across a reload', t3.skin === 'violet' && t3.sent === t2.sent + 5, t3);
    /* what is on the page */
    await old.page();
    const pg = await old.p.evaluate(() => { const im = [...document.querySelectorAll('.lf-skn img')]; return { n: im.length, ok: im.every((i) => i.naturalWidth === 180), rows: [...new Set([...document.querySelectorAll('.lf-skn button')].map((b) => Math.round(b.getBoundingClientRect().top)))].length, h: Math.min(...[...document.querySelectorAll('.lf-skn button')].map((b) => b.getBoundingClientRect().height)), gone: document.querySelectorAll('#lfNeuBar, #lfShades, #lfSpecial, #lfPal, #lfAccReset').length, wheels: document.querySelectorAll('.lf-wheel').length, earned: [document.querySelector('#lfThemes').hidden, document.querySelector('#lfEarnT').hidden], after: !!(document.querySelector('.lf-skn').compareDocumentPosition(document.querySelector('#lfWheel')) & 4) }; });
    ok('eight icons over one bar: no second bar, no shades, no specials, and no Earned heading over nothing', pg.n === 8 && pg.rows === 2 && pg.ok && pg.h >= 44 && !pg.gone && pg.wheels === 1 && pg.earned.every(Boolean) && pg.after, pg);
    const od = await old.p.evaluate(() => { const y = (q) => Math.round(document.querySelector(q).getBoundingClientRect().top), bx = document.querySelector('.lb-box'); return { y: [y('.lb-pick'), y('#lfMode'), y('.lf-skn'), y('#lfNameIn'), y('#lfWheel')], one: bx.contains(document.querySelector('.lb-pick')) && bx.contains(document.querySelector('#lfMode')) }; });
    ok('the page reads down: the theme with light or dark in the same box, the icons, your name, and your colour last', od.one && od.y.every((v, i) => !i || v > od.y[i - 1]), od);
    await old.p.setViewportSize({ width: 320, height: 640 }); await old.p.waitForTimeout(300);
    ok('at 320 the eight stay inside the page', await old.p.evaluate(() => [...document.querySelectorAll('.lf-skn button')].every((b) => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= 320; })));
    ok('turning friends on asks for the profile colour alone', await old.p.evaluate(() => { const q = __co.lfColourSheet().el; return !!q.querySelector('#lfWheel') && !q.querySelector('.lf-skn'); }));
    /* it reads, on both pages */
    const rd = await junk.p.evaluate(() => { const T = __co, out = [], cr = (a, b) => { a = T.lfLum(T.lfRgb(a)); b = T.lfLum(T.lfRgb(b)); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }; ['dark', 'light'].forEach((m) => { localStorage.setItem('lift.mode.v1', m); T.lfApplyMode(); Object.keys(T.LF_SKN).forEach((k) => { T.lfSknSet(k); const g = getComputedStyle(document.documentElement), v = (n) => g.getPropertyValue(n).trim(); out.push([m, k, +cr(v('--log'), v('--on-log')).toFixed(2), +cr(v('--today-ink'), m === 'dark' ? '#2a2a2e' : '#ececf1').toFixed(2), +cr(v('--log'), m === 'dark' ? '#1c1c1f' : '#ffffff').toFixed(2)]); }); }); return out; });
    ok('every colour reads: what is written on it, and it as words on a card, 4.5 to 1 on both pages, and a filled mark stands off the card', rd.length === 16 && rd.every((q) => q[2] >= 4.5 && q[3] >= 4.5 && q[4] >= 3), rd);
    /* moving to a new phone takes both */
    const mv = await junk.p.evaluate(() => { __co.lfSknSet('ember'); __co.lfAccentSet(120); const m = JSON.parse(__co.lfMoveBundle()).mv; __co.lfSknSet('violet'); __co.lfApplyMv(m); const a = localStorage.getItem('lift.skin.v1'); __co.lfApplyMv({ accent: '320' }); const b = localStorage.getItem('lift.skin.v1'); __co.lfApplyMv({ skin: 'toString' }); return [m.skin, m.accent, a, b, localStorage.getItem('lift.skin.v1')]; });
    ok('moving phones carries both, an older copy gets the nearest, and a made-up one is refused', mv.join() === 'ember,120,ember,pink,pink', mv);
    /* SOLVAS IS ITS OWN: the colours are not offered in it, do not move it, and its icon is its own both ways */
    const sv = await openC({ native: true, ls: [['lift.skin.v1', 'pink'], ['lift.accent.v1', '330']] }); await sv.page();
    await sv.p.evaluate(() => { window.__icons = []; document.querySelector('.lb-t[data-look="bali"]').click(); }); const i1 = (await sv.at()).icon; await sv.p.waitForTimeout(2600);
    await sv.p.evaluate(() => { const h = document.querySelector('#lbHi'); if (h) h.remove(); }); const v1 = await sv.at(); await sv.page();
    const inS = await sv.p.evaluate(() => { const g = document.querySelector('.lf-skn'), was = getComputedStyle(document.documentElement).getPropertyValue('--log').trim(); __co.lfSknSet('ember'); const now = getComputedStyle(document.documentElement).getPropertyValue('--log').trim(); localStorage.setItem('lift.skin.v1', 'pink'); return { shown: g.getBoundingClientRect().height, was, now, link: document.querySelector('link[rel="apple-touch-icon"]').getAttribute('href'), bar: document.querySelector('#lfWheel').getBoundingClientRect().height }; });
    ok('turning Solvas on asks for its own icon, hides the colours and is not moved by one; the profile bar is still there', i1.join() === 'AppIcon-Solvas' && inS.shown === 0 && inS.was === inS.now && inS.link === 'icons/solvas.png' && inS.bar > 30 && v1.sent === 330 && !v1.icon.length, [i1, v1, inS]);
    /* THE WIDGETS FOLLOW IT ALL, on request: the look by name, and light or dark, which Solvas has a face for each of */
    const wg = async () => { await sv.p.waitForTimeout(1500); return sv.p.evaluate(() => { const q = __calls.filter((x) => x[0] === 'setSnapshot').pop(); if (!q) return ''; const j = JSON.parse(q[1].json); return j.look + ' ' + j.mode; }); };
    const wgS = await wg(); await sv.p.evaluate(() => document.querySelector('#lfMode [data-m="light"]').click()); const wgL = await wg(); await sv.p.evaluate(() => document.querySelector('#lfMode [data-m="dark"]').click()); const wgD = await wg();
    await sv.p.evaluate(() => { __calls.length = 0; document.querySelector('.lb-t[data-look="own"]').click(); }); const i2 = (await sv.at()).icon; await sv.p.waitForTimeout(2400); const v2 = await sv.at();
    ok('and going back to Classic brings your colour and its icon back', i2.join() === 'AppIcon-Pink' && v2.skin === 'pink' && v2.log === '#ff7eb6', [i2, v2]);
    const wgP = await wg(); await sv.p.evaluate(() => __co.lfSknSet('teal')); const wgT = await wg();
    ok('the widgets are told of every change: Solvas, its dark and its light, back to Classic, and another colour', /^solvas /.test(wgS) && wgD === 'solvas dark' && wgL === 'solvas light' && wgP === 'pink dark' && wgT === 'teal dark', [wgS, wgL, wgD, wgP, wgT]);
    { const wsw = fs.readFileSync(path.join(root, 'ios-wrapper/native/LiftWatch/LiftWatchApp.swift'), 'utf8'), pl = fs.readFileSync(path.join(root, 'ios-wrapper/capacitor-widget-bridge/ios/Sources/LiftWidgetsPlugin/LiftWidgetsPlugin.swift'), 'utf8'), lw = fs.readFileSync(path.join(root, 'ios-wrapper/native/LiftWidgets/LiftWidgets.swift'), 'utf8');
      ok('on the iPhone all four widgets have a Solvas of their own, the Watch goes by the same name, and a rest timer already up is drawn again', (lw.match(/case \.systemSmall where sv\(/g) || []).length === 4 && /RestCard\(/.test(lw) && /Looks\.named\(link\.snap\?\.look\)\.ring/.test(wsw) && /activities \{ await a\.update\(a\.content\) \}/.test(pl)); }
    await sv.c.close();
    /* the iPhone half names the same icons */
    const names = await junk.p.evaluate(() => Object.keys(__co.LF_SKN).map((k) => __co.LF_SKN[k].ic).filter(Boolean).concat('AppIcon-Solvas')), sw = fs.readFileSync(path.join(root, 'ios-wrapper/capacitor-widget-bridge/ios/Sources/LiftWidgetsPlugin/LiftWidgetsPlugin.swift'), 'utf8');
    const png = names.map((n) => { const b = fs.readFileSync(path.join(root, 'ios-wrapper/assets/icons', n + '.png')); return [b.readUInt32BE(16), b.readUInt32BE(20), b[25]]; });
    ok('every icon the app can ask for is in the iPhone build: 1024 square, no transparency, and known to the plugin', names.length === 8 && png.every((q) => q[0] === 1024 && q[1] === 1024 && q[2] === 2) && names.every((n) => sw.indexOf('"' + n + '"') > 0) && /name: "setIcon"/.test(sw) && names.every((n) => new RegExp('for N in [^;]*\\b' + n.slice(8) + '\\b').test(fs.readFileSync(path.join(root, '.github/workflows/ios-widgets.yml'), 'utf8'))), [names, png]);
    await Promise.all([nw, old, pink, junk].map((q) => q.c.close()));
  }
  /* ── A WORKOUT KEEPS WHAT YOU DID: found by running whole workouts by hand. Every one of these lost something, or put it back wrong. */















































































































  /* ── THE CYCLE SCREENS AGREE: one record, read the same way on every screen of it. The predictions were right; the history, the ring and the words beside them were not always. */

































































  /* ── AROUND A WORKOUT: splits, the library, the plans and the week, found by going through them by hand */


















































































































  /* ── EVERY LOG HAS ITS OWN ADVICE: 355 different days once got 18 answers between them, heavy flow read the same whatever came with it, and spotting said nothing */





































































  /* ── A DAY TO REST ON: heavy flow with something else rough is a day the coach says to rest, and says as plainly that you can still train. Offered, never taken. */




































  /* ── PASTE ANYTHING: the AI returns names and figures; the library, the gaps and every number shown are the app's own */













































































  /* ── A WEEK IS JUDGED BY THE GOAL IT HAD, everywhere it is drawn: three weeks of three days on a goal of three, and then the goal goes to five ── */














  /* ── A TAB SLIDING IN NEVER MAKES THE PAGE WIDER: read every frame of the change, on every tab to the right ── */







  /* ── ADD CARDIO OPENS AT THE FOOT OF THE WORKOUT, under the rest bar, and is brought up to where it can be pressed ── */
  {
    const { c, page } = await open({}); await page.click('#lfGo'); await settle(page);
    const s0 = page.locator('.lf-session .lf-ex').first().locator('.lf-set:not(.is-hd)').first(); await s0.locator('input').nth(0).fill('60'); await s0.locator('input').nth(1).fill('8'); await s0.locator('.lf-chk').click(); await settle(page);
    await page.click('#lfCardio'); await page.waitForTimeout(1500);
    const at = await page.evaluate(() => { const y = (q) => document.querySelector(q).getBoundingClientRect(); return { pan: Math.round(y('#lfCardioPanel').bottom), rest: Math.round(y('#lfRest').top), all: [...document.querySelectorAll('#lfCardioPanel button, #lfCardioPanel input')].every((e) => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }) }; });
    ok('Add cardio, pressed, ends with every machine and minute on the screen above the rest bar', at.pan <= at.rest && at.all, at);
    await c.close();
  }

  /* ── WHAT FINISHING PROMISES IS WHAT THE NEXT SESSION ASKS FOR: the same weight, reps and number of sets, at every volume ── */
















  /* ── TWO TABS, ONE RECORD: a save in one never writes its old copy over what the other logged, changed or deleted ── */




























  /* ── THE SAME WORKOUT, UP IN TWO TABS and finished in both, is one workout: the fuller of the two ── */














  /* ── PREVIOUS WORKOUTS, opened and closed again and again, lets each list go ── */












  /* ── A TIME IS WRITTEN ONE WAY: a phone set to the 24-hour clock read 17:00 in the week and the month, and 5:00 pm for the same workout everywhere else ── */












  /* ── LAST TIME IS READ WHOLE on the narrowest phone: its weight and its reps ── */











  /* ── A NAME TYPED IN EDIT WORKOUT is the name after the next open: the box stops where the record does ── */









  /* ── A FRIEND WITH A LONG NAME: their page is as wide as the screen, and the name ends in an ellipsis ── */














  /* ── A TITLE AND A FLAIR YOU CHOSE ARE KEPT, whatever their id is called, and so is the refusal of anything that is not one ── */
  {
    const keep = [];
    for (const [ti, fl] of [['stairmaster', 'nfbxnotorious'], ['rookie', 'bolt'], ['<b>x</b>', 'A B']]) { const { c, page } = await open({ ti, fl }); keep.push(await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('lift.v1')); return [s.ti || '', s.fl || ''].join(); })); await c.close(); }
    ok('a chosen title or flair is still there after an open, long id or short', keep.join('|') === 'stairmaster,nfbxnotorious|rookie,bolt|,', keep);
  }

  /* ── TWO SETS SWIPED AWAY ONE AFTER THE OTHER: the two that were swiped go, whatever the first did to the places of the rest ── */



















  /* ── A PHONE WITH NO ROOM LEFT never costs a workout: Finish lets go of it only once it is on the record ── */






















  /* ── LEAVING WHILE IT READS: an answer that comes after you went to make it another way changes nothing ── */























  /* ── FRIENDS COUNTS DAYS, as Home does: two workouts on one day are one day toward a goal, yours and theirs ── */















  /* ── RESTORE TAKES A SOLVA BACKUP AND NOTHING ELSE, however old it is or damaged in places ── */

















  /* ── A DOUBLE TAP ON REMOVE takes one split, not the next one as well ── */


















  /* ── HOLDS, ASSISTED LIFTS AND BADGE GOALS: seconds run past fifty, help is not weight, and a badge is the same in either unit ── */







































  /* ── INTERTWINED ── a one of one, opened by a code: on no shelf until it is won, given to the first phone that uses it, and two koi that wind round each other without ever going through one another */








































  ok('no page errors', errors.length === 0, errors.slice(0, 3));
  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
