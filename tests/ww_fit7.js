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














































































  /* ── THE FIRST OPEN SETS YOU UP: one card in the middle, four pages all one size, what you press is kept there and then, and the way in you chose is what opens ── */




































  /* ── HOW A WORKOUT FELT IS EVERYONE'S: asked and changed on a past workout, said once at the top of the next one like it, beside each session of a lift and on the dip it explains, and in the week; the month is left alone, and nothing sent carries it ── */











































  /* ── AN EASIER WEEK: offered after three sessions in a row that felt weak or fatigued, never taken for you; same exercises, about a tenth off, one set fewer, for seven days, and the week leaves no trace on what comes after it ── */




























































  /* ── A REMINDER BEFORE A PERIOD, AND THE CYCLE THAT JUST CLOSED: the reminder is off until turned on, private until told otherwise, booked with the phone and only offered where there is one; the recap comes once, in the first days of a new cycle ── */
  {
    const D = (a, n) => { const o = {}, t0 = Date.parse(a + 'T00:00:00Z'); for (let i = 0; i < n; i++) o[new Date(t0 + i * 864e5).toISOString().slice(0, 10)] = 2; return o; };
    const plug = (ok1) => `window.__rm = []; window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: new Proxy({}, { get: (t, k) => k === 'then' ? undefined : (q) => { if (k === 'remindSet') window.__rm.push(q); return Promise.resolve(k === 'remindSet' ? { ok: ${ok1} } : k === 'caps' ? { health: false, group: false, version: '9.9' } : {}); } }) } };`;
    const CY = { on: 1, pl: 5, cl: 28, d: Object.assign({}, D('2026-10-05', 5), D('2026-11-02', 5), D('2026-11-30', 5)), sx: {} };
    const openRm = async (cy, init, now) => {
      const c = await browser.newContext(PHONE); await c.addInitScript(freeze((now || '2026-12-22') + 'T09:00:00')); if (init) await c.addInitScript(init);
      const wo = ['2026-12-01', '2026-12-08'].map((d, i) => ({ id: 'w' + i, d, n: 'Legs', s: Date.parse(d + 'T10:00:00'), e: Date.parse(d + 'T11:00:00'), x: [{ id: 'squat', n: 'Barbell squat', sets: [{ w: 60, r: 8 }] }] }));
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, sex: 'f', wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo, cy: cy || CY }))}); } catch (e) {}`);
      await c.route('https://**', (r) => r.fulfill({ status: 503, body: '{}' }));
      const pg = await c.newPage(); pg.on('pageerror', (e) => errors.push(String(e))); await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(900); return { c, pg };
    };
    const sheet = async (pg) => { await pg.click('button[data-v="you"]'); await pg.waitForTimeout(500); await pg.evaluate(() => document.querySelector('#lfRowCycle').click()); await pg.waitForTimeout(700); };
    const last = (pg) => pg.evaluate(() => window.__rm[window.__rm.length - 1]), tap = async (pg, id) => { await pg.evaluate((q) => document.querySelector(q).click(), id); await pg.waitForTimeout(400); };
    const web = await openRm(); await sheet(web.pg); const w0 = await web.pg.evaluate(() => [!!document.querySelector('#lfCyIr'), !!document.querySelector('#lfCyRm')].join()); await web.c.close();
    ok('the website, which cannot keep a reminder, does not offer one', w0 === 'true,false', w0);
    const a = await openRm(null, plug('true')), p = a.pg; await sheet(p);
    const r0 = await last(p), v0 = await p.evaluate(() => { const t = document.querySelector('#lfCyRm'); return [t.getAttribute('aria-checked'), !!document.querySelector('#lfCyRn'), Math.round(t.closest('.lf-cy-row').getBoundingClientRect().height)].join(); });
    ok('in the app it is off until turned on, and nothing is booked', v0 === 'false,false,44' && r0.items.length === 0, { v0, r0 });
    await tap(p, '#lfCyRm'); const r1 = await last(p), at = r1.items.map((q) => new Date(q.at)).map((q) => q.getFullYear() + '-' + (q.getMonth() + 1) + '-' + q.getDate() + ' ' + q.getHours());
    ok('turned on, it books nine in the morning two days before the next two, asks the phone, and says nothing about a period', r1.ask === true && at.join() === '2026-12-26 9,2027-1-23 9' && r1.items.every((q) => q.title === 'Solva' && q.body === 'You have a reminder.'), { r1, at });
    await tap(p, '#lfCyRn'); const r2 = await last(p); await tap(p, '#lfCyRm'); const r3 = await last(p); await a.c.close();
    ok('the open wording is a choice and names the day, and off takes them all back', r2.items[0].body === 'Your period may start on Monday.' && r2.ask === false && r3.items.length === 0, { r2, r3 });
    const ir = await openRm(Object.assign({}, CY, { ir: 1, rm: 1, rn: 1 }), plug('true'), '2026-12-12'), r4 = await last(ir.pg); await ir.c.close();
    ok('irregular cycles get one, that says might and names no day', r4.items.length === 1 && r4.items[0].body === 'Your period might start this week.', r4);
    const no = await openRm(null, plug('false')); await sheet(no.pg); await tap(no.pg, '#lfCyRm'); const v5 = await no.pg.evaluate(() => [document.querySelector('#lfCyRm').getAttribute('aria-checked'), document.querySelector('.lf-toast').textContent].join('|')); await no.c.close();
    ok('with notifications refused the switch goes back off and says why', /^false\|Allow notifications/.test(v5), v5);
    /* the recap */
    const C2 = Object.assign({}, CY, { d: Object.assign({}, CY.d, D('2026-12-28', 1)) }), RC = 'window.__lfRecap = 1;';
    const q = await openRm(C2, RC, '2026-12-28'); await q.pg.waitForSelector('#lfCyRecap', { timeout: 6000 }).catch(() => {}); await q.pg.waitForTimeout(400); await settled(q.pg);
    const c1 = await q.pg.evaluate(() => { const m = document.querySelector('#lfCyRecap'); return m && { h: Math.round(m.querySelector('.lf-gq-c').getBoundingClientRect().height), t: [...m.querySelectorAll('h2, p, .lf-mid-b, .lf-su-r')].map((x) => x.textContent).join('/') }; });
    ok('a new period brings one card, the size of the others, on the cycle that closed', !!c1 && c1.h === 502 && c1.t === 'Your last cycle/30 Nov – 27 Dec/28daysSame as usual for you/Period5 days/Workouts2', c1);
    if (c1) await q.pg.click('#lfCyRecap .lf-su-go'); await q.pg.waitForTimeout(1200); const c2 = await q.pg.evaluate(() => (document.querySelector('#lfCyOne') || document.body).textContent.slice(0, 40)); await q.pg.evaluate(() => document.querySelector('button[data-v="home"]').click()); await q.pg.waitForTimeout(1700); const c3 = await q.pg.evaluate(() => [!!document.querySelector('#lfCyRecap'), JSON.parse(localStorage.getItem('lift.v1')).cy.rc > 0].join()); await q.c.close();
    ok('See it all opens that cycle, and the card never comes twice', /Period5 days/.test(c2) && c3 === 'false,true', { c2, c3 });
    const lt = await openRm(C2, RC, '2027-01-02'), f1 = await openRm(Object.assign({}, CY, { d: D('2026-12-21', 2) }), RC); await lt.pg.waitForTimeout(600); const c4 = [await lt.pg.evaluate(() => !!document.querySelector('#lfCyRecap')), await f1.pg.evaluate(() => !!document.querySelector('#lfCyRecap'))]; await lt.c.close(); await f1.c.close();
    ok('later than three days in, or with no finished cycle, there is none', c4.join() === 'false,false', c4);
  }
  /* ── THE LIGHT FACE IS WHITE AND ITS ACCENT TYPE READS: a sheet is solid, and the accent as words clears 4.5 to 1 on it ── */















  /* ── A DAY ON THE CALENDAR TAKES A FREEZE: pressing an untrained day the freeze sheet would offer shows Use a freeze with how many are ready; a trained day, a day too far back and a day with none ready do not ── */






















































  /* ── PASTE A WORKOUT FOR TODAY: a session not in the program, read from pasted text, is today's workout all day, starts with its sets, and leaves the program where it was ── */





























  /* ── FOOD NEVER TAKES A ROW: on every state of the Today card it is the small flame beside the card's own button, and with no button it is a small pill at the right, never a bar across ── */



















  /* ── DELETE ALL PROGRAMS: Manage splits can delete every program at once, the one in use included; it warns first, the Undo stays up longer, and Undo puts everything back ── */
























  /* ── CALISTHENICS: a plan with a choice of park or gym and three to five days; its workout is one list of moves with a level and today's one step, the open move showing its sets and the rest under the set; a move whose every set reaches the top moves on a step, and after four steps the next rung is offered ── */





















































































  /* ── LOG A CLASS: Pilates, HIIT and the rest are logged as a kind and minutes, with no sets; it counts toward the week like any workout and reads back as minutes ── */



















  /* ── CARDIO ON ITS OWN, AND ONE CARD FOR ALL OF HOME ── */


















































  /* ── SINGLE SIDE: an exercise done one side at a time logs left and right reps side by side in the same row size; the set keeps both and its reps are the lower of the two ── */
  {
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-12-17T10:00:00'));
    await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', cyQ: 1, wo: [] }))}); } catch (e) {}`);
    const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${BASE}/lift/`); await page.waitForTimeout(1500);
    await page.click('#lfGo'); await page.waitForTimeout(1200);
    const ex1 = page.locator('.lf-ex').first();
    const h0 = await ex1.evaluate((c) => Math.round(c.querySelector('.lf-set').getBoundingClientRect().height));
    await ex1.locator('.lf-more').click(); await page.waitForTimeout(400);
    await page.locator('text=Single side').first().click(); await page.waitForTimeout(600);
    const r = await page.evaluate(() => { const c = document.querySelector('.lf-ex'), row = c.querySelector('.lf-set'); return { lr: c.querySelectorAll('.lf-lr').length, hd: c.querySelector('.lf-lrh') ? c.querySelector('.lf-lrh').textContent : '', h: Math.round(row.getBoundingClientRect().height), sw: document.documentElement.scrollWidth }; });
    ok('Single side splits the reps into Left and Right on every set, in the same row height, with nothing off the side', r.lr === 3 && /Left\s*Right/.test(r.hd) && r.h === h0 && r.sw <= 390, [r, h0]);
    const ins = ex1.locator('.lf-set').first().locator('input');
    await ins.nth(0).fill('10'); await ins.nth(1).fill('12'); await ins.nth(2).fill('11');
    await ex1.locator('.lf-set').first().locator('.lf-chk').click(); await page.waitForTimeout(600);
    const s1 = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.active.v1')).x[0].sets[0]);
    ok('the set keeps each side, and its reps are the lower side', s1.ok === 1 && s1.rl === 12 && s1.rr === 11 && s1.r === 11 && s1.w === 10, s1);
    const in2 = ex1.locator('.lf-set').nth(1).locator('input');
    await in2.nth(0).fill('10'); await in2.nth(1).fill('9');
    await ex1.locator('.lf-set').nth(1).locator('.lf-chk').click(); await page.waitForTimeout(600);
    const s2 = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.active.v1')).x[0].sets[1]);
    ok('one side typed and the other left empty logs both, the empty one as the plan or the side given', s2.ok === 1 && s2.rl === 9 && s2.rr === 9 && s2.r === 9, s2);
    await ex1.locator('.lf-more').click(); await page.waitForTimeout(400);
    ok('the menu now offers to log both sides together', await page.locator('#lfExMenu [aria-label="Both sides together"]').count() === 1);
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    /* FINISHED, it keeps both sides: the record, the history line and the reps total */
    await page.click('#lfFinHd'); await page.waitForTimeout(500);
    await page.locator('.lf-sheet .lf-btn.is-log', { hasText: 'Finish' }).last().click(); await page.waitForTimeout(2200);
    const fin = await page.evaluate(() => (document.querySelector('#lfFin') || {}).textContent || '');
    const sv = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).wo[0].x[0].sets);
    ok('the finished workout keeps each side of every set', sv.length === 2 && sv[0].rl === 12 && sv[0].rr === 11 && sv[0].r === 11 && sv[1].rl === 9 && sv[1].rr === 9, sv);
    ok('and the summary counts the reps of both sides', /41\s*reps/.test(fin), fin.slice(0, 200));
    await page.evaluate(() => { document.querySelectorAll('.lf-cv, .lf-ul').forEach((x) => x.parentNode && x.parentNode.removeChild(x)); });
    for (let i = 0; i < 5; i++) { if (!(await page.$('.lf-sheet'))) break; await page.keyboard.press('Escape'); await page.waitForTimeout(400); }
    await page.evaluate(() => { document.querySelectorAll('.lf-cv, .lf-ul').forEach((x) => x.parentNode && x.parentNode.removeChild(x)); });
    await page.click('button[data-v="cal"]'); await page.waitForTimeout(600);
    await page.locator('button[aria-label*=" 17 Dec"]').first().click(); await page.waitForTimeout(800);
    /* the week can be frozen here, so the day is a list and the workout is a press in it */
    await page.evaluate(() => { const sh = [...document.querySelectorAll('.lf-sheet')].pop(), b = sh && [...sh.querySelectorAll('.lf-list button')].find((x) => /2 sets/.test(x.textContent)); if (b) b.click(); }); await page.waitForTimeout(800);
    const hist = await page.evaluate(() => { const sh = [...document.querySelectorAll('.lf-sheet')].pop(); return sh ? sh.textContent : ''; });
    ok('the day in history reads each side, 10 × 12/11', /10 × 12\/11/.test(hist) && /10 × 9\/9/.test(hist), hist.slice(0, 200));
    await c.close();
  }
  /* ── FOOD IS A FLAME BESIDE START: shut it is a round mark that leaves Start the row, the first press grows the word, the second opens FUEL2 ── */






































  /* ── THE PROGRAM IS NEVER RESHAPED: whatever your muscle targets say, a day starts exactly as written, nothing is added, dropped or moved, and nothing is called recommended ── */





















  /* ── A SWAP IS YOUR OWN CHOICE ── */

















  /* ── THE TWO NEW BARS ── */





















  /* ── THE TWO ROWS ARE THE APP'S OWN UNTIL YOU TOUCH THEM ── */





























  /* ── READING A SPLIT: an exercise it cannot place is made, and a line that offers two is a choice ── */












































  /* ── A SPLIT SETS THE WEEK'S GOAL TO ITS DAYS ── */
  {
    const o = await open({ goal: 4, hp: ['ul'] });
    const p = o.page;
    await p.click('.lf-bar [data-v="lib"]'); await settle(p);
    await p.click('#lfNewSplit'); await settle(p); await p.locator('.ai-seg [data-t="paste"]').last().click();
    await p.locator('.lf-sheet').last().locator('#lfSpPaste').fill('Mon Push\nBench press 4x8\nTue Pull\nBarbell row 4x8\nWed Legs\nBack squat 4x6\nThu Upper\nOverhead press 3x8\nFri Lower\nLeg press 3x10'); await p.waitForTimeout(900);
    const days = await p.locator('.lf-sheet').last().locator('.lf-sp-day').count();
    await p.locator('.lf-sheet').last().locator('#lfSpN').fill('Five days'); await p.locator('.lf-sheet').last().locator('#lfSpSave').click(); await p.waitForTimeout(900);
    /* the split's sets differ from the targets, so it asks; keeping the targets leaves the split as it was and brings up the toast */
    const askShown = /Match your weekly targets\?/.test(await p.locator('.lf-sheet').last().textContent());
    if (askShown) { await p.getByRole('button', { name: 'Keep my targets', exact: true }).click(); await p.waitForTimeout(700); }
    const g = await p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).goal);
    ok('a five day split sets the goal to five instead of leaving it at four', days === 5 && g === 5, [days, g]);
    ok('and the toast says so, with an Undo that puts the goal back', /goal 5 days/.test(await p.locator('.lf-toast').textContent()));
    await p.locator('.lf-toast button').click(); await p.waitForTimeout(500);
    ok('undoing the split puts the goal back to four', (await p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).goal)) === 4);
    await o.c.close();
  }

  /* ── SAVING TARGETS SAVES WHAT YOU PUT ── */





















  /* ── THE MONTH WRAPPED: a story of the month, and the photos it is shared as ── */












































































  /* ── THE PHOTOS: a finished workout as a still picture for a story, in fourteen looks that all say the same things ── */





























































  /* ── STICKERS: a finished workout as a see-through picture for your own story ── */



























































































  /* ── FOUND BY TESTING THE WHOLE APP: a day logged is the day it is, a week keeps the goal it had, and the figures say what happened ── */
  {
    const base = { unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' };
    const go = async (seed, now, o) => { o = o || {}; const c = await browser.newContext(PHONE); await c.addInitScript(freeze(now || '2026-12-23T18:00:00')); if (o.init) await c.addInitScript(o.init);
      await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({}, base, seed)))}); } catch (e) {} window.__lfNoIntro = 1; window.__lfNoCyAsk = 1;`);
      const p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e))); await p.goto(`${BASE}/lift/`); await p.waitForTimeout(700);
      const hit = async (q) => { await p.waitForSelector(q, { state: 'attached', timeout: 6000 }).catch(() => {}); return p.evaluate((q) => { const l = [...document.querySelectorAll(q)], e = l.find((x) => x.offsetParent) || l[0]; if (e) e.click(); return !!e; }, q); };
      const st = () => p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1'))), later = (h, tell) => p.evaluate(([h, tell]) => { const N = window.Date, off = h * 36e5; window.Date = class extends N { constructor(...a) { a.length ? super(...a) : super(N.now() + off); } static now() { return N.now() + off; } }; if (tell) document.dispatchEvent(new Event('visibilitychange')); }, [h, tell]);
      const cyc = async () => { await hit('.lf-bar [data-v="cal"]'); await p.waitForTimeout(250); await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.offsetParent && x.textContent.trim() === 'Cycle'); if (b) b.click(); }); await p.waitForTimeout(450); };
      const ring = () => p.evaluate(() => { const r = document.querySelector('#lfCyCard'); return r ? [r.querySelector('small').textContent, r.querySelector('.lf-cy-h').textContent, r.querySelector('.lf-cy-s').textContent, r.querySelector('.lf-cy-act button').textContent].join('|') : 'none'; });
      return { c, p, errs, hit, st, later, cyc, ring }; };
    const D = (a, n, f) => { const o = {}, t = Date.parse(a + 'T00:00Z'); for (let i = 0; i < n; i++) o[new Date(t + i * 864e5).toISOString().slice(0, 10)] = f || 2; return o; }, F = (o) => ({ sex: 'f', cy: Object.assign({ on: 1, pl: 5, cl: 28, d: {}, sx: {} }, o) }), days = (s) => Object.keys(s.cy.d).sort().map((k) => k.slice(5)).join(' '), span = (a, n) => Object.keys(D(a, n)).map((k) => k.slice(5)).join(' ');
    const W = (id, d, n, x, o) => { const s = new Date(d + 'T07:00:00').getTime(); return Object.assign({ id, d, s, e: s + 50 * 6e4, n, x }, o || {}); }, E = (id, n, w, r) => ({ id, n, sets: Array.from({ length: 3 }, () => ({ w, r })) });
    const hist = (weeks) => { const o = []; for (let w = weeks; w >= 1; w--) for (let i = 0; i < 3; i++) o.push(W('h' + w + i, new Date(Date.UTC(2026, 11, 21) - w * 6048e5 + i * 1728e5).toISOString().slice(0, 10), 'Push', [E('bench', 'Bench press', 60, 8)])); return o; };
    const two = { ...D('2026-10-28', 5), ...D('2026-11-25', 5) };
    /* three at a time: more, and a check that waits is measuring the machine */
    const run = async (fs) => { const out = []; for (let i = 0; i < fs.length; i += 3) out.push(...await Promise.all(fs.slice(i, i + 3).map(async (f) => { let x; try { x = await f(); return x.r; } catch (e) { return ['THREW', String(e).slice(0, 140)]; } finally { if (x && x.c) await x.c.close(); } }))); return out; };
    const [night, press, west, westIr, kept, stale, list, late, off, own, gap] = await run([
      async () => { const x = await go(F({ d: two }), '2026-12-23T22:30:00'); await x.cyc(); await x.later(9.5, 1); await x.p.waitForTimeout(250); const a = await x.ring(); await x.hit('.lf-cy-act button'); await x.p.waitForTimeout(250); const s = await x.st(); return { c: x.c, r: [a, s.cy.op, days(s)] }; },
      async () => { const x = await go(F({ d: two }), '2026-12-23T22:30:00'); await x.cyc(); await x.later(9.5); await x.hit('.lf-cy-act button'); await x.p.waitForTimeout(250); const s = await x.st(); return { c: x.c, r: [s.cy.op, !!s.cy.d['2026-12-23']] }; },
      async () => { const x = await go(F({ d: D('2026-12-24', 1), op: '2026-12-24' })); await x.cyc(); return { c: x.c, r: [await x.ring(), x.errs.length] }; },
      async () => { const x = await go(F({ ir: 1, d: D('2026-12-24', 1) })); return { c: x.c, r: [await x.p.evaluate(() => document.body.innerText.length > 200), x.errs.length] }; },
      async () => { const x = await go(F({ d: { ...D('2026-12-01', 10), ...D('2026-12-17', 5, 3) }, op: '2026-12-01' }), '2027-01-07T12:00:00'); await x.cyc(); return { c: x.c, r: days(await x.st()) }; },
      async () => { const x = await go(F({ d: D('2026-11-26', 5), op: '2026-06-01' })); await x.cyc(); return { c: x.c, r: days(await x.st()) }; },
      async () => { const x = await go(F({ d: D('2026-12-07', 1), op: '2026-12-07' })); await x.cyc(); await x.hit('.lf-cy-act button'); await x.p.waitForTimeout(400); return { c: x.c, r: await x.p.$$eval('.lf-cy-end .lf-li', (l) => l[l.length - 1].dataset.d) }; },
      async () => { const x = await go(F({ d: D('2026-12-08', 1), op: '2026-12-08' })); await x.cyc(); await x.hit('.lf-cy-act button'); await x.p.waitForTimeout(400); await x.hit('.lf-cy-end [data-d="2026-12-22"]'); await x.p.waitForTimeout(350); return { c: x.c, r: [days(await x.st()), await x.ring()] }; },
      async () => { const x = await go(F({ d: D('2026-12-03', 1), op: '2026-12-03' })); await x.cyc(); return { c: x.c, r: [days(await x.st()), await x.ring()] }; },
      async () => { const x = await go(F({ d: { ...D('2026-08-20', 7), ...D('2026-09-17', 7), ...D('2026-10-15', 7), ...D('2026-11-12', 1) }, op: '2026-11-12' })); await x.cyc(); return { c: x.c, r: days(await x.st()) }; },
      async () => { const x = await go(F({ d: { ...D('2026-02-01', 5), ...D('2026-09-01', 5), ...D('2026-09-29', 5), ...D('2026-10-27', 5), ...D('2026-11-24', 5) }, sx: { '2026-09-02': ['cramps'], '2026-09-30': ['cramps'], '2026-10-28': ['cramps'] } })); await x.cyc(); return { c: x.c, r: await x.p.evaluate(() => (document.querySelector('#lfCyPat em') || {}).textContent) }; },
    ]);
    ok('left open overnight, the cycle is redrawn for the new day and logs onto it', /Period late\|1 day/.test(night[0]) && night[1] === '2026-12-24' && !/12-23/.test(night[2]), night);
    ok('and a press before it has redrawn still logs the day it is pressed on', press[0] === '2026-12-24' && press[1] === false, press);
    ok('flying west on day one leaves the cycle standing: day one, not a blank page', /Day 1/.test(west[0]) && west[1] === 0, west);
    ok('and Home too, with irregular cycles', westIr[0] === true && westIr[1] === 0, westIr);
    ok('a forgotten period closes by taking back its guesses and never a day she logged', kept === span('2026-12-01', 5) + ' ' + span('2026-12-17', 5), kept);
    ok('an old one left open cannot take the days of a later period', stale === span('2026-11-26', 5), stale);
    ok('asked when it ended, the first day is still there to choose', list === '2026-12-07', list);
    ok('a late end keeps every day up to it, and the cycle is not started again', late[0] === span('2026-12-08', 15) && /cycle day 16/i.test(late[1]), late);
    ok('unanswered for a week it closes, so the next one can be logged', off[0] === span('2026-12-03', 5) && /Log period/.test(off[1]), off);
    ok('and it closes at her own usual length', own.endsWith(span('2026-11-12', 7)), own);
    ok('a gap with a period missing is not counted as a cycle in the patterns', gap === '3 of 3 cycles', gap);
    const [goal, long, cardio, bw, untimed, quick, empty, rest, bad, none] = await run([
      async () => { const x = await go({ wo: hist(10) }), tag = () => x.p.evaluate(() => (document.body.innerText.match(/\d+-week streak/) || ['none'])[0]); const a = await tag(); await x.p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((q) => /goal/i.test(q.getAttribute('aria-label') || '')); if (b) b.click(); }); await x.p.waitForTimeout(400); await x.hit('#lfGsDays [data-g="5"]'); await x.p.waitForTimeout(250); await x.p.reload(); await x.p.waitForTimeout(800); const s = await x.st(); return { c: x.c, r: [a, await tag(), s.goal, JSON.stringify(s.gh)] }; },
      async () => { const x = await go({ wo: hist(130) }); return { c: x.c, r: await x.p.evaluate(() => (document.body.innerText.match(/\d+-week streak/) || ['none'])[0]) }; },
      async () => { const x = await go({ wo: [W('a', '2026-12-16', 'Push A', [E('bench', 'Bench press', 60, 8)]), W('b', '2026-12-23', 'Push A', [], { cd: { k: 'run', m: 20 } })] }); await x.hit('#lfPick'); await x.p.waitForTimeout(400); return { c: x.c, r: await x.p.textContent('#lfFin .lf-fin-u') }; },
      async () => { const q = (r) => [E('pullup', 'Pull-ups', 0, r)], x = await go({ wo: [W('a', '2026-12-09', 'Calis', q(5)), W('c', '2026-12-16', 'Calis', q(8)), W('b', '2026-12-23', 'Calis', q(10))] }); await x.hit('#lfPick'); await x.p.waitForTimeout(1500); return { c: x.c, r: [await x.p.textContent('#lfFin .lf-fin-vol'), await x.p.textContent('#lfFin .lf-fin-u')].join('|') }; },
      async () => { const q = (w) => [E('bench', 'Bench press', w, 8)], x = await go({ wo: [W('a', '2026-12-04', 'Push A', q(70)), W('c', '2026-12-18', 'Push A', q(100), { s: 0, e: 0 }), W('b', '2026-12-23', 'Push A', q(95))] }); await x.hit('#lfPick'); await x.p.waitForTimeout(400); return { c: x.c, r: await x.p.textContent('#lfFin .lf-fin-u') }; },
      async () => { const s = new Date('2026-12-23T07:00:00').getTime(), x = await go({ wo: [W('b', '2026-12-23', 'Push', [E('bench', 'Bench press', 60, 8)], { s, e: s + 24000 })] }); await x.hit('#lfPick'); await x.p.waitForTimeout(400); return { c: x.c, r: await x.p.$eval('#lfFin .lf-sum', (e) => e.innerText.replace(/\s+/g, ' ')) }; },
      async () => { const x = await go({ wo: [W('a', '2026-12-14', 'Push', [E('bench', 'Bench press', 60, 5)]), W('b', '2026-12-21', 'Push', [E('bench', 'Bench press', 60, 14)])] }, '2026-12-28T09:00:00'); return { c: x.c, r: await x.p.$eval('#lfWeek .lf-hd', (e) => e.innerText.replace(/\s+/g, ' ').trim()) }; },
      async () => { const x = await go({ prog: 'gf' }, '2026-12-26T09:00:00'); const a = [await x.p.textContent('#lfPick'), await x.p.textContent('#lfGo span:last-child'), await x.p.evaluate(() => /~0 min|0 exercises/.test(document.body.innerText))]; await x.hit('#lfGo'); await x.p.waitForTimeout(400); a.push(await x.p.locator('.lf-sheet').count()); return { c: x.c, r: a }; },
      async () => { const x = await go({}, '', { init: `if (!localStorage.getItem('zz')) { localStorage.setItem('zz', 1); localStorage.setItem('lift.v1', '{"v":1,"wo":[{"id":"a","d":"2026-12-01"BROKEN'); }` }); return { c: x.c, r: await x.p.evaluate(() => /BROKEN/.test(localStorage.getItem('lift.v1.bad') || '')) }; },
      async () => { const x = await go({ wo: [W('a', '2026-12-21', 'Push', []), W('b', '2026-12-22', 'Push', [E('bench', 'Bench press', 60, 8)])] }, '', { init: `localStorage.setItem('lift.active.v1', JSON.stringify({ id: 'q', n: 'Push', s: Date.now() - 6e5, x: [{ id: 'bench', n: 'Bench press', sets: [null, { w: '60', r: '8', ok: true }] }] }))` }); return { c: x.c, r: [x.errs.length, (await x.st()).wo.length] }; },
    ]);
    ok('a week keeps the goal it had: asking more of yourself does not take the streak', goal[0] === '10-week streak' && goal[1] === '10-week streak' && goal[2] === 5 && /"g":3/.test(goal[3] || ''), goal);
    ok('a streak goes on counting past two years', long === '130-week streak', long);
    ok('cardio on a lifting day is not 100% down on last time, nor the first of its name', cardio === '', cardio);
    ok('a session with no weight in it is counted in reps, against the last one', bw === '30reps|+25% on last time', bw);
    ok('last time is the last day, whether or not it had a clock on it', untimed === '-5% on last time', untimed);
    ok('under a minute is a minute, as it is everywhere else', /^1 min time/.test(quick), quick);
    ok('an empty week claims no change', empty === '0reps', empty);
    ok('a day the split has off says rest day and offers a workout to choose', rest[0] === 'Rest day' && rest[1] === 'Train anyway' && !rest[2] && rest[3] === 1, rest);
    ok('a record that cannot be read is put aside before a new one is written', bad === true, bad);
    ok('an empty set in a workout does not stop the app, and a workout with nothing in it is not one', none[0] === 0 && none[1] === 1, none);
    /* the same names on the stickers */
    {
      const x = await go({ wo: [W('b', '2026-12-23', 'Leg day \u{1F4AA}\u{1F3FD}\u{1F1E6}\u{1F1FA}', [E('bench', 'Bench press', 60, 8)])] }, '', { init: `(() => { const C = CanvasRenderingContext2D.prototype, ft = C.fillText; window.__g = []; C.fillText = function (t) { window.__g.push(String(t)); return ft.apply(this, arguments); }; const ra = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => ra((n) => { if (window.__hold) { const w = () => window.__hold ? setTimeout(w, 50) : ra(f); w(); } else f(n); }); })();` });
      await x.hit('#lfPick'); await x.p.waitForTimeout(400); await x.p.evaluate(() => document.querySelector('#lfFinShare').click()); await x.p.waitForTimeout(700); await x.p.click('#lfShStk'); await x.p.waitForTimeout(1200); await x.p.evaluate(() => { window.__g = []; document.querySelector('[data-n="Chrome"]').click(); });
      const g = await x.p.evaluate(() => window.__g); ok('an emoji is one letter on a sticker, skin tone, flag and all', g.includes('\u{1F4AA}\u{1F3FD}') && g.includes('\u{1F1E6}\u{1F1FA}') && !g.includes('\u{1F3FD}'), g.slice(0, 20));
      ok('a sticker says when you trained, beside how long it took', g.includes('Wed 23 Dec, 7:00 am') && g.includes('50 min'), g.slice(-12));
      { const y = await go({ wo: [W('b', '2026-12-23', 'Push', [E('bench', 'Bench press', 60, 8)], { s: 0, e: 0 })] }, '', { init: `(() => { const C = CanvasRenderingContext2D.prototype, ft = C.fillText; window.__g = []; C.fillText = function (t) { window.__g.push(String(t)); return ft.apply(this, arguments); }; })();` });
        await y.hit('#lfPick'); await y.p.waitForTimeout(400); await y.p.evaluate(() => document.querySelector('#lfFinShare').click()); await y.p.waitForTimeout(700); await y.p.click('#lfShStk'); await y.p.waitForTimeout(1200); const q = await y.p.evaluate(() => window.__g);
        ok('and one with no clock on it says the day alone', q.includes('Wed 23 Dec') && !q.some((t) => /undefined|, *$|\d:\d\d (am|pm)/.test(t)), [...new Set(q)].slice(0, 30)); await y.c.close(); }
      errors.push(...x.errs); await x.c.close();
    }
  }

  /* ── GARMIN: which watch, three steps, and the runs and rides it put into Health land on their days ── */











































  /* ── THE CYCLE FROM HOME: started and ended in one press, spotting that moves nothing, mild and strong, and a word the day before ── */































































  /* ── DESCRIBE YOUR SPLIT: a sentence is read by the AI into facts, the split is built here, and it can always be picked by hand */
















































































  /* ── THE MAKER'S PAGE: six totals, on one phone ── */


















  /* ── THE WEEK SHARED: the weekly review as the same eight photos ── */






















  /* ── THE FIGHT NAMES: fifteen titles, each earned by a challenge of its own, each with its own motion, and a flair that plays with the name and comes with it ── */






































  /* ── A MUSCLE'S PAGE: press a muscle and it opens on its status; Stats, top right, opens the parts doing the work ── */


















































  /* ── THE VOLUME CHECK: every muscle is judged against its own range, worked out, never a fixed line of text ── */







































































































  /* ── THE BADGE SHELF IS OPEN: every collection is open to begin with, and only the ones you put away stay away ── */
  {
    const o = await open({ wo: [{ id: 'a', d: '2026-10-26', s: 1, e: 2, n: 'Push', x: [{ id: 'bench', n: 'Bench', sets: [{ w: 60, r: 8 }] }] }] });
    const p = o.page;
    await p.click('.lf-bar [data-v="you"]'); await settle(p);
    await p.click('#lfBadges'); await settle(p);
    const st = () => p.evaluate(() => [...[...document.querySelectorAll('.lf-sheet')].pop().querySelectorAll('.lf-bcol')].map((h) => ({ k: h.dataset.col, open: h.querySelector('.lf-bcol-b').getAttribute('aria-expanded') === 'true', shown: !document.getElementById('lfBg' + h.dataset.col).hidden })));
    const a0 = await st();
    ok('every collection on the badge shelf is open when you first see it, and its badges are showing', a0.length >= 6 && a0.every((x) => x.open && x.shown), a0.filter((x) => !x.open || !x.shown));
    ok('the shelf is sorted by rarity, Common first and Mythic last, one section for each', a0.slice(0, 6).map((x) => x.k).join() === 'c,u,r,e,l,m', a0.map((x) => x.k));
    await p.evaluate(() => [...document.querySelectorAll('.lf-sheet')].pop().querySelector('.lf-bcol[data-col="e"] .lf-bcol-b').click()); await p.waitForTimeout(200);
    const a1 = await st();
    ok('putting one away shuts just that one', a1.filter((x) => !x.open).map((x) => x.k).join() === 'e' && a1.filter((x) => x.open).length === a0.length - 1, a1.filter((x) => !x.open));
    ok('and it stays put away across a reload, while the rest are still open', await (async () => { await p.reload(); await p.waitForTimeout(700); await p.click('.lf-bar [data-v="you"]'); await settle(p); await p.click('#lfBadges'); await settle(p); const a2 = await st(); return a2.filter((x) => !x.open).map((x) => x.k).join() === 'e'; })());
    await o.c.close();
  }


  /* ── THE REST ALERT DIES WITH THE WORKOUT, and a friend training is said and joinable ── */














































































































  /* ── A FORGOTTEN WORKOUT FINISHES ITSELF, on a page of its own ── */






























































  /* ── A SECOND WORKOUT IN A DAY IS NOT ANOTHER DAY: the weekly goal counts the days you trained ── */
















  /* ── LET IT COMPOUND FIRST: no change figure against a month with next to nothing in it ── */



















  /* ── A SPLIT AND THE WEEKLY TARGETS AGREE: a split with its own sets asks before it rewrites custom targets ── */































  /* ── HOW YOU LIFT THEM: Heavy, Standard or Volume in the targets sheet, a day of the split shown as it would start, each lift tagged Heavy or Light, and the choice carried into the workout ── */




















































































  /* ── RESUME A WORKOUT: for thirty minutes after finishing, Home's card offers Resume in Second session's place, and finishing it again saves it in its place ── */





































  /* ── TRAINING NOW ENDS WHEN THE WORKOUT WOULD: friends stop seeing you as training an hour after your last ticked set, the moment a forgotten workout finishes itself ── */



































  /* CHRISTMAS LIGHTS: the first to the twenty-fifth of December only, ambient and slow. It is the phone's own date that decides, so it ends by itself. */
  {
    const probe = (page) => page.evaluate(() => {
      const L = document.querySelector('.lf-xm-l'), bb = L ? [...L.querySelectorAll('.bb')] : [], bg = L ? [...L.querySelectorAll('.bg')] : [], card = document.querySelector('#lfHome .lf-card');
      return { lights: !!L, snow: !!document.querySelector('.lf-xm-fl'), bulbs: bb.length, halos: bg.length, name: bb[0] ? getComputedStyle(bb[0]).animationName : '', halo: bg[0] ? getComputedStyle(bg[0]).animationName : '', durs: bb.map((x) => parseFloat(getComputedStyle(x).animationDuration)), delays: bb.map((x) => parseFloat(getComputedStyle(x).animationDelay)),
        haze: L ? getComputedStyle(L, '::before').animationName : '', z: L ? getComputedStyle(L).zIndex : '', mainZ: getComputedStyle(document.querySelector('#lfMain')).zIndex, pe: L ? getComputedStyle(L).pointerEvents : '', bottom: L ? Math.round(L.getBoundingClientRect().bottom) : 0, firstCardTop: card ? Math.round(card.getBoundingClientRect().top) : 0,
        tops: [...document.querySelectorAll('#lfHome > .lf-card, #lfHome > .lf-row')].slice(0, 8).map((c) => Math.round(c.getBoundingClientRect().top)), cls: document.documentElement.classList.contains('lf-xm'), extras: ['.lf-xm-man', '.lf-xm-rs', '.lf-xm-bk', '#lfAdv'].filter((q) => document.querySelector(q)) };
    });
    const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')));
    const on = await open({}, '2026-12-10T09:00:00');
    let pr = await probe(on.page);
    ok('on the 10th of December there are lights across the top', pr.lights && pr.bulbs === 10 && pr.halos === 20, pr);
    ok('they do not blink or chase: every bulb breathes very slowly, each at its own pace (twelve seconds or more)', pr.name === 'lf-xm-br' && pr.halo === 'lf-xm-hb' && pr.durs.every((d) => d >= 11) && new Set(pr.durs).size === 10 && Math.max.apply(null, pr.durs) >= 20, pr.durs);
    ok('and a warm haze under them breathes more slowly still', pr.haze === 'lf-xm-haze', pr);
    ok('they hang behind the cards, in the band above the first one, and take no press', pr.z === '0' && pr.mainZ === '1' && pr.pe === 'none' && pr.bottom <= pr.firstCardTop + 2, pr);
    ok('they never make the page wider than the screen: nothing scrolls sideways', await on.page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth && document.body.scrollWidth <= window.innerWidth), await on.page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]));
    ok('and nothing else of the season is drawn: no snowman, no sprig, no tint on the page', pr.extras.length === 0 && !pr.cls && (await on.page.evaluate(() => getComputedStyle(document.body).backgroundImage === 'none' && getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() === '#000000')), pr);
    const snow = await on.page.evaluate(() => { const f = document.querySelector('.lf-xm-fl'); if (!f) return null; const cs = getComputedStyle(f), i = f.querySelector('i'), ci = getComputedStyle(i); return { n: f.children.length, pos: cs.position, pe: cs.pointerEvents, z: +cs.zIndex, bz: +getComputedStyle(document.querySelector('.lf-bar')).zIndex, name: ci.animationName, top: ci.top, parentIsBody: f.parentNode === document.body }; });
    ok('snow comes down from above the top of the screen: eighteen flakes, fixed, taking no press, under the tab bar', snow && snow.n === 18 && snow.pos === 'fixed' && snow.pe === 'none' && snow.z < snow.bz && snow.name === 'lf-xm-fall' && parseFloat(snow.top) < 0 && snow.parentIsBody, snow);
    const decked = pr.tops;
    await on.page.click('.lf-bar [data-v="you"]'); await on.page.waitForTimeout(500);
    await on.page.locator('#lfTheme').click(); await on.page.waitForTimeout(700);
    const sw = on.page.locator('button[aria-label="Christmas decorations"]');
    ok('Appearance has a Christmas decorations switch while it is December, on', await sw.count() === 1 && await sw.getAttribute('aria-checked') === 'true');
    await sw.click(); await on.page.waitForTimeout(600);
    await on.page.keyboard.press('Escape'); await on.page.waitForTimeout(400);
    await on.page.click('.lf-bar [data-v="home"]'); await on.page.waitForTimeout(600);
    pr = await probe(on.page);
    ok('switched off, the lights and the snow go, and the choice is kept', !pr.lights && !pr.snow && (await stored(on.page)).xmOff === true, pr);
    await on.page.reload(); await on.page.waitForTimeout(600);
    pr = await probe(on.page);
    ok('and they stay off after a reload', !pr.lights && !pr.snow, pr);
    await on.c.close();
    for (const [at, label] of [['2026-12-26T09:00:00', 'the 26th of December'], ['2026-10-30T18:00:00', 'October'], ['2027-01-02T09:00:00', 'January']]) {
      const off = await open({}, at); const q = await probe(off.page);
      if (at.startsWith('2026-12')) ok('NO CARD MOVES for them: every card on Home is exactly where it is without the lights', JSON.stringify(q.tops) === JSON.stringify(decked) && decked.length >= 4, { decked, plain: q.tops });
      ok('on ' + label + ' they are not there', !q.lights && !q.snow, q);
      if (at.startsWith('2026-12')) { await off.page.click('.lf-bar [data-v="you"]'); await off.page.waitForTimeout(400); await off.page.locator('#lfTheme').click(); await off.page.waitForTimeout(600); ok('and the Appearance switch is not offered outside the month', await off.page.locator('button[aria-label="Christmas decorations"]').count() === 0); }
      await off.c.close();
    }
    for (const [at, label] of [['2026-12-01T09:00:00', 'the first'], ['2026-12-25T09:00:00', 'Christmas Day']]) {
      const edge = await open({}, at); pr = await probe(edge.page);
      ok('they are lit on ' + label, pr.lights && pr.bulbs === 10, pr); await edge.c.close();
    }
    const calm = await open({}, '2026-12-10T09:00:00', { reducedMotion: 'reduce' }); pr = await probe(calm.page);
    ok('under Reduce Motion they stand lit and still, and the snow is not drawn', pr.lights && pr.name === 'none' && pr.halo === 'none' && pr.haze === 'none' && (await calm.page.evaluate(() => getComputedStyle(document.querySelector('.lf-xm-fl')).display)) === 'none', pr);
    await calm.c.close();
  }

  /* THE CHRISTMAS MEDALS (stickers until they were rebuilt in 3D), THE HOLIDAY TITLE AND THE COLOURS: earned from the log in December (the first to the twenty-fifth, any year), kept after, and each one reacts to a tap in a way of its own. */

















































































































































































































  /* ── THE WEEKLY CARD IS THE EARNED TAGS AND THE WEEK: the thirty days are not on Home, the Calendar tab has them ── */



























































  /* ── THE MONTH IS ONE CARD: the streak, the totals, the days, and a foot with the key, the rest days and the freezes ── */





























  /* ── THE UPDATE SCREEN: a dark glass card with the ember light round its edge, picked by the owner; the website's colours whatever the app wears ── */






























  /* ── THE WEBSITE COPY IS ONE SCREEN: Get Solva, and a way to bring workouts over ── */








































  /* ── PROGRESS SITS UNDER THE WEEK'S TARGETS on Home ── */








  /* ── THERE IS NO RECOVERY QUESTION: a training day starts with a start, and an answer stored from before changes nothing ── */










  /* ── TRAIN WITH A FRIEND BRINGS THEIR WHOLE WORKOUT IN. It used to start an empty one: the join button was up while the sheet still said Loading, and the live record only ever carried the exercise they were on and the ones with a tick, so a friend a minute in gave you one exercise or none. Now the record carries every exercise in order, the button waits for it, and an exercise you do not have is made rather than dropped. */














































































  /* ── TRAINING TOGETHER TAKES TURNS: after "Train with <friend> now" you tick a set and it is their set; they tick one and your phone says it is yours. Their live record already carries the sets they have done, so nothing new is sent. A drop set is part of a set, not a turn. The poll is the page's own, every two seconds, so this waits for it rather than calling it. */
  {
    const NOW = new Date('2026-10-30T18:00:00').getTime();
    const c = await browser.newContext(PHONE);
    const seed = { unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' };
    await c.addInitScript(freeze('2026-10-30T18:00:00'));
    await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); } catch (e) {} window.__lfNoIntro = 1;`);
    await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
    const rec = { lv: NOW - 60000, lx: NOW + 3600e3, cur: { n: 'Leg day', x: [{ n: 'A', d: [[100, 8, 0]], l: 2, c: 1 }, { n: 'B', d: [], l: 3, c: 0 }] } };
    await c.route('https://sched.nikorapullin.workers.dev/v1/live/*', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(rec) }));
    const page = await c.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__fj={frJoin:frJoin,lfTick:lfTick,FRS:FRS,EXERCISES:EXERCISES,get act(){return act}};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
    await page.goto(`${BASE}/lift/`); await page.waitForTimeout(500);
    const real = await page.evaluate(() => window.__fj.EXERCISES.slice(0, 2).map((e) => e.n));
    rec.cur.x[0].n = real[0]; rec.cur.x[1].n = real[1];
    await page.evaluate(([n, cur]) => { const T = window.__fj; T.FRS.list.push({ c: 'ABCD2345', n: 'Sam', s: { lv: n - 60000, lx: n + 3600e3 } }); T.frJoin({ c: 'ABCD2345', n: 'Sam' }, { lv: n - 60000, cur }, null); }, [NOW, rec.cur]);
    /* two names under the header, a dot a set, and the line under whoever is up; the old bar over the rest timer is not there as well */
    const chip = () => page.evaluate(() => { const c = document.getElementById('lfTwBar'), o = document.getElementById('lfFrLive'); if (!c) return null; const s = [...c.querySelectorAll('span')], u = c.querySelector('u'), r = c.getBoundingClientRect(), q = u.getBoundingClientRect(), n = (e) => e.querySelectorAll('s.d').length + '/' + e.querySelectorAll('s').length; return { lab: c.getAttribute('aria-label') || '', names: s.map((e) => e.querySelector('b').textContent).join(), dots: s.map(n).join(), line: getComputedStyle(u).opacity === '0' ? '' : q.left + 1 < r.left + r.width / 2 ? 'me' : 'them', shown: !c.hidden, h: Math.round(r.height), old: !!o && !o.hidden, over: c.compareDocumentPosition(document.querySelector('.lf-session .lf-sh-bd')) === 4 }; });
    const turn = () => page.evaluate(() => { const t = window.__fj.act && window.__fj.act.tw; return t ? { t: t.t, k: t.k } : null; });
    await page.waitForFunction(() => { const t = window.__fj.act && window.__fj.act.tw; return t && t.k === 1; }, null, { timeout: 8000 }).catch(() => {});
    const c0 = await chip();
    ok('joining pairs you with them: two names at the top of the workout, their sets counted, nobody up yet, and no second bar at the foot', c0 && c0.shown && c0.names === 'You,Sam' && /,1\/3$/.test(c0.dots) && !c0.line && /^Training with Sam/.test(c0.lab) && c0.h >= 44 && c0.over && !c0.old, { c0, t: await turn() });
    ok('the first look only records where they are: no turn is called, no banner', (await turn()).t === '' && await page.evaluate(() => ![...document.querySelectorAll('.lf-wkdone b')].some((b) => /Your set/.test(b.textContent))), await turn());
    /* THEY TICK A SET: it is yours, and the phone says so */
    rec.cur.x[0].d.push([100, 8, 0]);
    await page.waitForFunction(() => { const t = window.__fj.act.tw; return t && t.t === 'me'; }, null, { timeout: 8000 }).catch(() => {});
    const ban = await page.evaluate(() => { const b = [...document.querySelectorAll('.lf-wkdone')].filter((x) => /Your set/.test(x.textContent))[0]; return b ? b.querySelector('b').textContent + '|' + b.querySelector('.lf-wkd-s').textContent : ''; });
    await page.waitForTimeout(700);
    const c1 = await chip();
    ok('when they tick a set the line goes under You, their dot lights, and a banner says who finished', c1 && /^Your set/.test(c1.lab) && c1.line === 'me' && /,2\/4$/.test(c1.dots) && /^Your set\|Sam just finished a set/.test(ban), { c1, ban });
    /* YOU TICK ONE: it is theirs */
    await page.evaluate(() => { const T = window.__fj; T.act.x[0].sets[0].ok = 1; T.lfTick(); });
    await page.waitForTimeout(700);
    const c2 = await chip();
    ok('when you tick a set your dot lights and the line slides under them', c2 && /^Sam.s set/.test(c2.lab) && c2.line === 'them' && /^1\//.test(c2.dots) && (await turn()).t === 'them', { c2, t: await turn() });
    /* A DROP SET IS NOT A TURN */
    rec.cur.x[0].d.push([60, 5, 1]);
    await page.waitForTimeout(4600);
    ok('a drop set of theirs does not take the turn', (await turn()).t === 'them', await turn());
    /* THEY TICK AGAIN: yours again; two at once says how many */
    rec.cur.x[0].d.push([100, 7, 0]); rec.cur.x[1].d.push([50, 10, 0]);
    await page.waitForFunction(() => { const t = window.__fj.act.tw; return t && t.t === 'me'; }, null, { timeout: 8000 }).catch(() => {});
    const ban2 = await page.evaluate(() => { const b = [...document.querySelectorAll('.lf-wkdone')].filter((x) => /Your set/.test(x.textContent)).pop(); return b ? b.querySelector('.lf-wkd-s').textContent : ''; });
    ok('two sets while you were not looking says how many', /Sam did 2 sets/.test(ban2), ban2);
    ok('the pairing is saved with the workout, so a reload keeps it', await page.evaluate(() => Object.keys(localStorage).some((k) => (localStorage.getItem(k) || '').indexOf('"tw":{') >= 0)));
    /* THEY FINISH: the pairing ends, said once */
    rec.lv = 0; rec.lx = 0; rec.cur = null;
    await page.waitForFunction(() => !window.__fj.act.tw, null, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(800);
    const c3 = await chip(), ban3 = await page.evaluate(() => [...document.querySelectorAll('.lf-wkdone b')].map((b) => b.textContent).join('|'));
    ok('when they finish the pairing ends: the names go and it says so', (await turn()) === null && /Sam finished/.test(ban3) && !!c3 && !c3.shown, { c3, ban3 });
    await c.close();
  }

  /* ── TRAINING TOGETHER IS ONE WORKOUT: what your partner adds, swaps or takes out on their phone happens on yours, an exercise you have logged a set on is never touched, your own change does not bounce back, and the phone that was joined pairs back when it sees its own code in your live record. The partner's record is a stub the page polls on its own clock. */































































  /* ── GIANT SLAYER ON THE LIGHT PAGE. It once had a galaxy painted on a black square behind it, whose corners showed here. It is all solid now, and this holds it to that on real pixels: the page is clean all round it, at any moment of the turn, and the medal is there in the middle. It needs WebGL, so it runs on a browser of its own. */




























  /* ── CYCLE TRACKING: opt-in, on the phone, and honest, and part of the Calendar itself: its marks sit on the same grid as the workouts, its card sits under the grid, and a day's sheet holds both. Off by default and invisible until it is turned on. A period is a run of logged days; the cycle length is the average of the last ones; ovulation is estimated fourteen days before the next period; a day before the first period is unknown. It is never sent to a friend or the worker, and the notes for each phase only say what some people feel. */
























































































































































































































































































































































































































































  /* ── A BADGE'S DETAIL SHOWS WHERE THE SERIES GOES NEXT. Under the name, in place of the "Drag to spin" hint: the next step of its ladder and a thin bar for how far along you are. An earned badge says "Next: 100 workouts · 60 / 100"; one you have not earned has only its own progress; a badge with no series keeps the hint, because there is nothing to count. The bar is the kind's colour at the fraction. Measured on a ladder of workouts (60 logged, so the 50 is earned and the 100 is not). */





























  /* ── EVERY BADGE IS ONE OF SIX TIERS, BY HOW HARD IT IS, AND FOUR BADGES ARE FOR BEHAVIOUR. Tiers: common, uncommon, rare, epic, legendary, mythic, each one colour; only the mythic moves. The tier comes from the effort in weeks of steady training, with a streak counted far heavier because one miss starts it again: a 4-week streak is epic, a 12-week one legendary, a million kg moved legendary. The retired ones are not offered. The four behaviour badges cannot be farmed by doing more of the same: Best Week, Plateau Breaker, The Climb, Back to Form. Each is read off the log and each is proved both ways, earned and not. */





































































































  /* ── A BADGE'S NAME WEARS ITS TIER. The title under an earned badge is drawn in the colour of its tier (grey, green, blue, violet, gold, pink), one set for the dark page and a deeper set for the light one, each past 4.5:1 on its own page; an unearned badge's name stays plain. The detail screen keeps the tier too: the name, the pill, and a wash of the tier's colour behind the badge. Read off the real shelf, in both themes. */

































  /* ── LEVELS AND XP. XP is worked out from the log, never stored, so a level can never drift from the record and anyone already on the app has the level their history earns. It rewards showing up (a workout, a new best up to three a workout, a week on goal) and winning (a week finished ahead of friends). Two boosts amplify a week's XP and both are capped: weeks on goal in a row add 10% each up to double, weeks ahead of friends in a row add 5% each up to a quarter. A week that is not kept starts the run again. The level shows on Home, beside each name on the friends board, and on a friend's page; the first time on a phone it is taken as it stands with no banner, and after that one banner a level. */































































































































  /* ── THE FRIENDS ROWS ON A SMALL PHONE: "Training now" shared a column with the badges and broke over four lines */







































  /* ── FRIENDS IS A CARD A PERSON, on request, with this week as seven bars in place of thirty days. A phone's thirty days end on the day it SENT them, so each is checked against a record sent today, on Monday and last week ── */
  {
    const c = await browser.newContext({ ...PHONE, colorScheme: 'dark', serviceWorkers: 'block' }); await c.addInitScript(freeze('2026-12-16T18:00:00'));
    const z = (e) => '0'.repeat(30 - e.length) + e, M = { m: '2026-12-14' }, mk = (n, g, d, last, tr, wk) => ({ c: n.toUpperCase() + 'WK234', n, s: { goal: g, wk, d: z(d), last, tr: Object.assign({ w8: Array.from({ length: 8 }, (_, i) => [i === 7 ? wk : 1, 1, 1, 1]) }, tr), ac: 200 } });
    const fr = { on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'Me', list: [mk('Ana', 4, '101', '2026-12-16', M, 2), mk('Ben', 3, '0101', '2026-12-14', M, 1), mk('Cal', 5, '11111', '', { m: '2026-12-07' }, 5), mk('Dee', 3, '1110f1', '2026-12-15', M, 1), mk('Eve', 6, 'r10', '2026-12-15', M, 1), mk('Fay', 12, '1000', '2026-12-13', M, 0)] };
    await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; window.__lfNoXmas = 1; try { localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, xmOff: true, prog: 'ul', wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [{ id: 'm1', d: '2026-12-15', s: 1765789200000, e: 1765792800000, n: 'Day', x: [{ id: 'bench', n: 'Bench', sets: [{ w: 60, r: 8 }] }] }] }))}); localStorage.setItem('lift.fr.v1', ${JSON.stringify(JSON.stringify(fr))}); } catch (e) {}`);
    await c.route((u) => !/^(localhost|127\.0\.0\.1)$/.test(u.hostname), (r) => r.fulfill({ status: 503, body: '{}' }));
    const p = await c.newPage(); p.on('pageerror', (e) => errors.push('friends week: ' + e.message)); await p.goto(BASE + '/lift/'); await p.waitForTimeout(900); await p.click('.lf-bar [data-v="fr"]'); await p.waitForTimeout(1200);
    const w = await p.evaluate(() => { const rg = document.querySelector('.fr-rg-w').closest('.lf-card'), page = getComputedStyle(document.body).backgroundColor; return { ringOwn: !!rg && !rg.querySelector('.fr-row'), rows: [...document.querySelectorAll('#frBoard .fr-row')].map((r) => { const cs = getComputedStyle(r), wk = r.querySelector('.fr-wk'), g = document.createRange(); g.selectNodeContents(wk); const i = [...r.querySelectorAll('.fr-strip i')], b = i.map((x) => x.getBoundingClientRect()); return { n: r.dataset.n, wk: wk.textContent, d: i.map((x) => (x.classList.contains('is-on') ? 1 : x.classList.contains('is-fz') ? 'f' : 0)).join(''), line: new Set([...g.getClientRects()].map((q) => Math.round(q.bottom))).size, h: Math.round(r.getBoundingClientRect().height), card: cs.backgroundColor !== page && parseFloat(cs.borderTopLeftRadius) >= 16 && !r.parentNode.closest('.lf-card'), row: b.length === 7 && b.every((q, k) => Math.abs(q.top - b[0].top) < 1 && (!k || (q.left > b[k - 1].right + 2 && Math.abs(q.width - b[0].width) < 1))) }; }) }; });
    const by = Object.fromEntries(w.rows.map((x) => [x.n, x]));
    ok('the ring has a card of its own and everybody under it has theirs', w.ringOwn && w.rows.length === 7 && w.rows.every((x) => x.card), w);
    const gl = await p.$$eval('.fr-rg-w .fr-rg-a', (a) => a.map((x) => ({ lead: x.classList.contains('is-lead'), f: getComputedStyle(x).filter })));
    ok('every ring on the Friends card has a slight glow', gl.length >= 4 && gl.some((x) => !x.lead) && gl.every((x) => /drop-shadow/.test(x.f)) && await p.evaluate(() => { const k = [...document.querySelectorAll('.fr-rg-w > svg g > circle')]; return k.findLastIndex((x) => !x.getAttribute('class')) < k.findIndex((x) => x.classList.contains('fr-rg-a')); }), gl);
    ok('each has seven bars side by side, one size, Monday to Sunday', w.rows.every((x) => x.row), w.rows);
    ok('the bars are the days they trained this week, whenever their phone last sent them', by.Me.d === '0100000' && by.Ana.d === '1010000' && by.Ben.d === '1000000' && by.Eve.d === '0100000' && by.Fay.d === '0000000', w.rows.map((x) => [x.n, x.d]));
    ok('last week is not drawn as this one, and a freeze is a mark of its own', by.Cal.d === '0000000' && by.Cal.wk === '0/5' && by.Dee.d === 'f100000', [by.Cal, by.Dee]);
    ok('days done and the goal are side by side on one line, two figures wide too', w.rows.every((x) => x.line === 1 && /^\d+\/\d+$/.test(x.wk)) && by.Fay.wk === '0/12', w.rows.map((x) => [x.wk, x.line]));
    ok('and every card is one height', new Set(w.rows.map((x) => x.h)).size === 1, w.rows.map((x) => x.h));
    await p.locator('#frBoard .fr-row[data-n="Ana"] .fr-open').click({ position: { x: 20, y: 12 } }); await p.waitForTimeout(900);
    ok('the thirty days are on their own page', await p.locator('#frGrid .lf-day').count() === 30);
    await c.close();
  }
  /* ── ONE MESSAGE AT A TIME from the top: training with a friend says several things close together, and they lay on top of each other */





































  /* ── AN EARNED COLOUR IS PLAIN: its blend was painted over every button and pressed choice, with a grey streak through the middle. It is on the swatch and the name, and nowhere else */



































  /* ── TWO THINGS IN THE RIGHT COLOUR: a freeze on the Friends list, and the Progress bar under Solvas ── */

























  /* ── EVERY SCREEN ON EVERY IPHONE: found by walking the whole app at thirteen sizes. Each check is a thing that was drawn over another, cut, or broken in two on a small one ── */






















































  /* ── THE APP COLOUR AND ICON, AND THE PROFILE COLOUR: seven colours dress the app and its icon and are never sent; one bar of hues is what friends see and touches nothing in the app ── */



















































































  /* ── A WORKOUT KEEPS WHAT YOU DID: found by running whole workouts by hand. Every one of these lost something, or put it back wrong. */















































































































  /* ── THE CYCLE SCREENS AGREE: one record, read the same way on every screen of it. The predictions were right; the history, the ring and the words beside them were not always. */

































































  /* ── AROUND A WORKOUT: splits, the library, the plans and the week, found by going through them by hand */


















































































































  /* ── EVERY LOG HAS ITS OWN ADVICE: 355 different days once got 18 answers between them, heavy flow read the same whatever came with it, and spotting said nothing */
  {
    const T = '2026-12-23', run = (a, n) => { const o = {}; for (let i = 0; i < n; i++) o[new Date(Date.parse(a + 'T12:00:00Z') + i * 864e5).toISOString().slice(0, 10)] = 2; return o; };
    const past = Object.assign({}, run('2026-09-28', 5), run('2026-10-26', 5), run('2026-11-23', 5));
    const open = async (cy, o) => {
      o = o || {}; const c = await browser.newContext(Object.assign({ serviceWorkers: 'block' }, PHONE));
      const seed = Object.assign({ unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul', sex: 'f', cy: Object.assign({ on: 1, pl: 5, cl: 28, rc: 99999, d: Object.assign({}, past, run('2026-12-21', 2)), op: '2026-12-21', sx: {}, sv: {}, sp: {} }, cy || {}) }, o.seed || {});
      await c.addInitScript(freeze((o.day || T) + 'T09:00:00')); await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); ${o.look ? `localStorage.setItem('lift.look.v1','${o.look}');` : ''} } catch (e) {} window.__lfNoIntro = 1; window.__lfNoXmas = 1;`);
      await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' })); const pg = await c.newPage(); pg.setDefaultTimeout(6000); pg.on('pageerror', (e) => errors.push(String(e)));
      await pg.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__v=function(q){return eval(q)};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      await pg.goto(`${BASE}/lift/`, { timeout: 30000 }); await pg.waitForTimeout(700);
      const hit = async (s) => { const ok2 = await pg.evaluate((q) => { const e = [...document.querySelectorAll(q)].filter((x) => x.getClientRects().length).pop(); if (e) e.click(); return !!e; }, s); await pg.waitForTimeout(350); return ok2; };
      return { c, pg, hit, tx: (s) => pg.evaluate((q) => { const e = [...document.querySelectorAll(q)].filter((x) => x.getClientRects().length).pop(); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }, s) };
    };
    const BAD = '/swap|instead of|replace|lighter|luteal|follicular|menstrual|hinge|in reserve|\\bRIR\\b|brace\\b|phase|undefined|\\?\\.|\\bpads?\\b|tampon|liner|pack a|change before|doctor/i';
    const a = await open(), all = await a.pg.evaluate((bad) => window.__v(`(function(){var t=ymd(today()),ids=CY_SX.map(function(q){return q[0]}),R={};S.rsn=t;
      var go=function(rest){var seen={},n=0,dup=[],hold=[],words=[],lost=[],gym=[];S.rd={};if(rest)S.rd[t]=1;
        ['','s',1,2,3].forEach(function(f){(function step(i,L,V){if(i===ids.length){if(!L.length&&!f)return;delete S.cy.d[t];S.cy.sp={};if(f==='s')S.cy.sp[t]=1;else if(f)S.cy.d[t]=f;S.cy.sx[t]=L;S.cy.sv={};S.cy.sv[t]=V;lfCyMemo=null;
          var q=lfCyTrainLine(t),nm=(f||'none')+'+'+L.map(function(x){return x+(V[x]||'')}).join('+'),k=JSON.stringify([q.t,q.s,q.x]),txt=q.t+'. '+q.s+' '+q.x.map(function(x){return x.join(' ')}).join(' ');n++;
          if(seen[k])dup.push(seen[k]+' = '+nm);seen[k]=nm;if(${bad}.test(txt))words.push(nm+': '+txt);
          if(!rest){if(!!lfCyDo(t,'bench')!==/no heavier than last time today/.test(q.s))hold.push('bench '+nm);if(!!lfCyDo(t,'squat')!==/no heavier than last time (today|on squats)/.test(q.s))hold.push('squat '+nm);if(!!lfCyDo(t,'crunch')!==/no heavier than last time (today|on .*core work)/.test(q.s))hold.push('crunch '+nm);
            /* the third thing on is always named */ if(L.length>2&&q.x.length<1)lost.push(nm);}
          else if(/last time|weights|your first lift|next step/i.test(txt))gym.push(nm+': '+txt);
          return}step(i+1,L,V);if(L.length>2)return;step(i+1,L.concat(ids[i]),ids[i]==='energy'?V:Object.assign({},V,(function(o){o[ids[i]]=1;return o})({})));if(ids[i]!=='energy')step(i+1,L.concat(ids[i]),Object.assign({},V,(function(o){o[ids[i]]=2;return o})({})));})(0,[],{});});
        return {n:n,u:Object.keys(seen).length,dup:dup.slice(0,3),hold:hold.slice(0,3),words:words.slice(0,3),lost:lost.slice(0,3),gym:gym.slice(0,3)}};
      R.train=go(0);R.rest=go(1);S.rd={};S.rsn='';S.cy.sx={};S.cy.sv={};S.cy.sp={};
      /* a month with nothing logged: the days after a period to the day before the next */
      delete S.cy.d['2026-12-21'];delete S.cy.d['2026-12-22'];delete S.cy.op;lfCyMemo=null;R.calm=[];for(var d=0;d<23;d++){var k=lfCyDk(lfCyDn('2026-11-28')+d),q=lfCyTrainLine(k);R.calm.push(q.t+'|'+q.s)}return R})()`), BAD); await a.c.close();
    ok('no two different logs get the same advice: every mix of bleeding with up to three symptoms, mild or strong, on a training day and on a day off', all.train.n === 2389 && all.train.u === all.train.n && all.rest.u === all.rest.n, { train: all.train, rest: all.rest });
    ok('the words never promise weights the lifts are not doing: the bench, the squat and core work each agree with it, for every one of them', !all.train.hold.length, all.train.hold);
    ok('none of it uses a name for a phase or gym shorthand, changes an exercise or says to go lighter, and a day off is never about the bar', !all.train.words.length && !all.rest.words.length && !all.rest.gym.length && !all.train.lost.length, all);
    ok('with nothing logged, three weeks go by without saying the same thing twice', all.calm.length === 23 && new Set(all.calm).size === 23 && !all.calm.some((q) => /luteal|follicular/i.test(q)), all.calm);

    /* LOGGED BY HAND, AND SEEN EVERYWHERE IT SHOULD BE */
    const by = async (f) => { const x = await open(); await x.hit('.lf-bar [data-v="cal"]'); await x.hit('.lf-seg [data-m="cycle"]'); await x.hit('#lfCySx'); const say = await x.tx('.lf-cy-l.is-sx'); await x.hit(`.lf-cy-fl [data-f="${f}"]`); await x.hit('.lf-cy-sx [data-x="bloating"]'); await x.hit('.lf-cy-sx [data-x="bloating"]'); await x.hit('.lf-cy-sx [data-x="mood"]'); const o = { say, re: await x.tx('#lfCyRe') }; await x.hit('#lfCyDone'); await x.pg.waitForTimeout(400);
      o.day = await x.tx('#lfCyDay .lf-cyday-c'); o.card = await x.tx('#lfCyTr'); o.wk = await x.pg.evaluate(() => [...document.querySelectorAll('.lf-cywk-b')].map((b) => getComputedStyle(b.querySelector('.is-s')).display !== 'none' ? 1 : 0).join('') + '|' + document.querySelector('#lfCyWeek .lf-cykey').textContent); o.ring = await x.tx('#lfCyCard .lf-cykey');
      await x.hit('#lfCyHistRow'); await x.pg.waitForTimeout(400); await x.hit('#lfCyList .lf-cyr:first-child'); await x.pg.waitForTimeout(400); await x.pg.evaluate(() => scrollTo(0, 0)); o.felt = await x.tx('#lfCyFelt'); await x.hit('.lf-bar [data-v="home"]'); o.home = await x.tx('#lfCyNote'); await x.hit('#lfGo'); await x.pg.waitForTimeout(1800); o.top = await x.tx('#lfCyTop'); await x.c.close(); return o; };
    const [hv, lt] = await Promise.all([by(3), by(1)]);
    ok('heavy and bloated is not light and bloated: the coach, the card, Home and the workout all say something else', ['re', 'card', 'home', 'top'].every((k) => hv[k] && lt[k] && hv[k] !== lt[k]) && /Loose clothes, short session/.test(hv.re) && /Wear what feels good/.test(lt.re), { hv, lt });
    ok('the sheet says how to get to strong, and what is logged shows up everywhere it should: the day, a mark on the week with a key, the advice with a line for each thing, Home, the workout, and the cycle\'s own page with how strong', hv.say === 'Symptoms Tap again for strong' && hv.day === 'Heavy flow Bloating, strong Low mood, mild' && /^0010000\|Symptoms/.test(hv.wk) && /Strong bloating: go gently on your core\./.test(hv.card) && /A bit low: put on music you like\./.test(hv.card) && /^Period day 3 · heavy flow, strong bloating \+1/.test(hv.home) && /^Heavy flow, strong bloating \+1 · Loose clothes/.test(hv.top) && /Bloating 1 day · 1 strong/.test(hv.felt) && /Period Ovulation, estimated/.test(hv.ring), hv);

    /* LOGGED FROM HOME IN ONE PRESS, THE WEEK AHEAD, AND PAST PERIODS */
    const five = ['2026-08-03', '2026-08-31', '2026-09-28', '2026-10-26', '2026-11-23'], fd = Object.assign({}, ...five.map((k) => run(k, 5))), fx = {}; five.forEach((k) => { fx[new Date(Date.parse(k + 'T12:00:00Z') - 2 * 864e5).toISOString().slice(0, 10)] = ['bloating']; });
    const hm = await open({ d: fd, op: undefined, sx: fx }, { day: '2026-12-13' }), h1 = await hm.pg.evaluate(() => { const b = document.querySelector('#lfCyPlus'), n = document.querySelector('#lfCyNote'), r = b.getBoundingClientRect(), o = b.parentElement.getBoundingClientRect(); return { n: document.querySelectorAll('#lfHome #lfCyPlus').length, w: r.width, h: r.height, in: r.right <= o.right && r.left >= n.getBoundingClientRect().right - 1, nest: !!b.closest('button button') || n.contains(b), cards: n.parentElement.querySelectorAll('.lf-card').length, name: b.getAttribute('aria-label') }; });
    await hm.hit('#lfCyPlus'); const h2 = await hm.tx('.lf-cy-sx'); await hm.hit('.lf-cy-sx [data-x="tired"]'); await hm.hit('#lfCyDone'); await hm.pg.waitForTimeout(400); const h3 = await hm.tx('#lfCyNote'), h4 = await hm.pg.evaluate(() => window.__v('view')), kept = await hm.pg.evaluate(() => (JSON.parse(localStorage.getItem('lift.v1')).cy.sx['2026-12-13'] || []).join());
    ok('Home logs in one press: a plus on the cycle\'s own card, 44 or more, no second card, and what is logged is on that card when the sheet shuts, still on Home', h1.n === 1 && h1.w >= 44 && h1.h >= 44 && h1.in && !h1.nest && h1.cards === 0 && h1.name === 'Log how you feel' && /Cramps/.test(h2) && /· a little tired/.test(h3) && h4 === 'home' && kept === 'tired', { h1, h3, h4, kept });
    const wk = await hm.pg.evaluate(() => window.__v(`(function(){var b=JSON.stringify(S.cy),o={},say=function(){lfCyMemo=null;return lfCyNext().map(function(r){return r.w+': '+r.t}).join(' | ')},bad=[];
      o.a=say();var soft=/Stop one rep early|Rest a bit longer|Nearly time|Eat before you train|Do not judge today/;
      /* every day of two cycles: a day called good is never one its own line eases off on, or a period day, or one with something that usually comes */
      var T0=today;for(var d=0;d<56;d++){(function(d){today=function(){var x=T0();x.setDate(x.getDate()-13+d-13);return x};S.cy=JSON.parse(b);lfCyMemo=null;lfCyNext().filter(function(r){return r.t==='Good for a hard session'}).forEach(function(r){for(var n=r.a;n<=r.b;n++){var i=lfCyInfo(lfCyDk(n)),l=lfCyTrainLine(lfCyDk(n));if(!i||i.logged||i.predicted||l&&soft.test(l.t)||lfCyLike(n).l.length||n<=lfCyDn(ymd(today())))bad.push(d+':'+lfCyDk(n)+' '+(l&&l.t))}})})(d)}today=T0;o.bad=bad.slice(0,4);
      S.cy=JSON.parse(b);S.cy.ir=1;o.vary=say();S.cy=JSON.parse(b);S.cy.d={'2026-10-10':2,'2026-10-11':2,'2026-11-10':2,'2026-11-11':2};o.late=say();S.cy.d={};o.none=say();S.cy=JSON.parse(b);S.ez=[ymd(today())+':7'];o.ez=say();S.ez=[];lfCyMemo=null;return o})()`));
    ok('the next 7 days: good days for a hard session, what usually comes and when, and never a good day that its own advice, a period or a usual symptom goes against, over two whole cycles', wk.a === 'Mon \u2013 Tue: Good for a hard session | Sat: Bloating likely' && !wk.bad.length && /^Any day: Period due$/.test(wk.late) && wk.none === '' && wk.ez === 'Sat: Bloating likely', wk);
    await hm.c.close();

    const ps = await open({ d: run('2026-11-23', 5), op: undefined }, { day: '2026-12-13' }), P2 = ps.pg; await ps.hit('.lf-bar [data-v="cal"]'); await ps.hit('.lf-seg [data-m="cycle"]'); await ps.hit('#lfCyPast'); await P2.waitForTimeout(300);
    const tapDay = (n) => ps.hit(`.lf-cybk-g.is-d button:nth-of-type(${n})`), days = () => P2.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('lift.v1')).cy.d).sort().join());
    const m0 = await ps.tx('.lf-cybk .lf-cywk-h b'); await tapDay(26); const s1 = await days(); await tapDay(12); const near = await ps.tx('.lf-toast'); await tapDay(28); const s2 = await days(); await tapDay(26); await ps.hit('.lf-cybk [aria-label="More days"]'); const s3 = await days(); await ps.hit('.lf-cybk [aria-label="Fewer days"]'); await ps.hit('.lf-cybk [aria-label="Month before"]'); await tapDay(28);
    await ps.hit('.lf-cybk [aria-label="Month after"]'); await ps.hit('.lf-cybk [aria-label="Month after"]'); const nov = await P2.evaluate(() => [...document.querySelectorAll('.lf-cybk-g.is-d button')].filter((b) => b.className === 'is-o' && b.disabled).map((b) => b.textContent).join()); await ps.hit('.lf-cybk [aria-label="Month after"]'); const dec = await P2.evaluate(() => [...document.querySelectorAll('.lf-cybk-g.is-d button')].filter((b) => !b.disabled).length);
    const size = await P2.evaluate(() => ({ small: [...document.querySelectorAll('.lf-cybk-g.is-d button')].filter((b) => b.getBoundingClientRect().height < 44).length, w: document.documentElement.scrollWidth })), lab = await ps.tx('#lfCyPastDone'); await ps.hit('#lfCyPastDone'); await P2.waitForTimeout(400);
    const said = await ps.tx('.lf-toast'), st4 = await P2.evaluate(() => window.__v('lfCyStats().runs.map(function(r){return r.s+":"+r.n}).join()')); await ps.hit('.lf-toast button'); const undone = await days(); await ps.c.close();
    ok('past periods: pressing the day one started fills it in and keeps it, pressing any day of it takes it off, the length changes all of them, and one Undo takes the lot back', m0 === 'October 2026' && s1.startsWith('2026-10-26,2026-10-27,2026-10-28,2026-10-29,2026-10-30,2026-11-23') && !/2026-10/.test(s2) && /2026-10-31/.test(s3) && lab === 'Done · 2 added' && /^2 periods added/.test(said) && st4 === '2026-09-28:5,2026-10-26:5,2026-11-23:5' && undone === '2026-11-23,2026-11-24,2026-11-25,2026-11-26,2026-11-27', { m0, s1, s2, s3, lab, said, st4, undone });
    ok('two starts under 15 days apart are refused with a word, a period already logged is shown and left alone, and one still going today is left to Log period', /Too close to another period/.test(near) && nov === '23,24,25,26,27' && dec === 8 && size.small === 0 && size.w <= 390, { near, nov, dec, size });

    /* NO DOCTOR NOTES, on request: not for strong cramps every time, spotting between periods, a very long gap or a long period */
    const st3 = {}, sv3 = {}; ['2026-10-26', '2026-11-23', '2026-12-21', T].forEach((k) => { st3[k] = ['cramps', 'headache', 'mood', 'tired']; sv3[k] = { cramps: 2, headache: 2, mood: 2, tired: 2 }; });
    const doc = await Promise.all([{ sx: st3, sv: sv3, d: Object.assign({}, past, run('2026-12-21', 2), { [T]: 3 }) }, { sp: { '2026-11-10': 1, '2026-12-08': 1 } }, { d: run('2026-08-10', 5), op: undefined }, { d: Object.assign({}, past, run('2026-12-12', 12)), op: '2026-12-12', oc: T }].map(async (cy) => { const x = await open(cy); await x.hit('.lf-bar [data-v="cal"]'); await x.hit('.lf-seg [data-m="cycle"]'); const r1 = await x.pg.evaluate(() => document.querySelector('#lfCal').textContent); await x.hit('#lfCySx'); const r2 = await x.tx('#lfCyRe'); await x.c.close(); return [r1.length > 200, /doctor|worth telling/i.test(r1 + r2)].join(); }));
    ok('the cycle side has no doctor notes', doc.join('|') === 'true,false|true,false|true,false|true,false', doc);
    const bl = await open({ d: Object.assign({}, past, run('2026-12-21', 2), { [T]: 3 }), sx: { [T]: ['cramps'] } }, { look: 'bali' }), box = await bl.pg.evaluate(() => { const n = document.querySelector('.lf-duo > .lf-cy-note'); return n ? getComputedStyle(n).borderTopWidth : 'none'; }); await bl.c.close();
    ok('beside another card the cycle\'s line has no box of its own, in the Solvas look too', box === '0px', box);
  }
  /* ── A DAY TO REST ON: heavy flow with something else rough is a day the coach says to rest, and says as plainly that you can still train. Offered, never taken. */




































  /* ── PASTE ANYTHING: the AI returns names and figures; the library, the gaps and every number shown are the app's own */













































































  /* ── A WEEK IS JUDGED BY THE GOAL IT HAD, everywhere it is drawn: three weeks of three days on a goal of three, and then the goal goes to five ── */














  /* ── A TAB SLIDING IN NEVER MAKES THE PAGE WIDER: read every frame of the change, on every tab to the right ── */







  /* ── ADD CARDIO OPENS AT THE FOOT OF THE WORKOUT, under the rest bar, and is brought up to where it can be pressed ── */









  /* ── WHAT FINISHING PROMISES IS WHAT THE NEXT SESSION ASKS FOR: the same weight, reps and number of sets, at every volume ── */
















  /* ── TWO TABS, ONE RECORD: a save in one never writes its old copy over what the other logged, changed or deleted ── */




























  /* ── THE SAME WORKOUT, UP IN TWO TABS and finished in both, is one workout: the fuller of the two ── */














  /* ── PREVIOUS WORKOUTS, opened and closed again and again, lets each list go ── */
  {
    const wo = Array.from({ length: 200 }, (_, i) => { const d = new Date(2026, 9, 29 - i, 12), k = d.toISOString().slice(0, 10); return { id: 'w' + i, d: k, s: d.getTime(), e: d.getTime() + 36e5, n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }; });
    const { c, page } = await open({ wo, wkOver: '9999-12-31' }); await page.addStyleTag({ content: '.lf-gol, .lf-ul { display: none !important; }' });
    const cd = await c.newCDPSession(page); await cd.send('Performance.enable');
    const nodes = async () => { for (let i = 0; i < 2; i++) { await cd.send('HeapProfiler.collectGarbage'); await page.waitForTimeout(150); } return (await cd.send('Performance.getMetrics')).metrics.find((x) => x.name === 'Nodes').value; };
    const oc = async () => { await page.evaluate(() => document.querySelector('#lfPrevOpen').click()); await page.waitForTimeout(500); const n = await page.locator('.lf-sheet .lf-li').count(); await page.keyboard.press('Escape'); await page.waitForTimeout(600); return n; };
    await page.evaluate(() => document.querySelector('.lf-bar [data-v="lib"]').click()); await settle(page);
    const n = await oc(), a = await nodes(); for (let i = 0; i < 8; i++) await oc(); const b = await nodes();
    ok('eight more opens of Previous workouts leave nothing behind', n === 200 && b - a < 1200, [n, a, b]);
    await c.close();
  }

  /* ── A TIME IS WRITTEN ONE WAY: a phone set to the 24-hour clock read 17:00 in the week and the month, and 5:00 pm for the same workout everywhere else ── */












  /* ── LAST TIME IS READ WHOLE on the narrowest phone: its weight and its reps ── */











  /* ── A NAME TYPED IN EDIT WORKOUT is the name after the next open: the box stops where the record does ── */









  /* ── A FRIEND WITH A LONG NAME: their page is as wide as the screen, and the name ends in an ellipsis ── */














  /* ── A TITLE AND A FLAIR YOU CHOSE ARE KEPT, whatever their id is called, and so is the refusal of anything that is not one ── */






  /* ── TWO SETS SWIPED AWAY ONE AFTER THE OTHER: the two that were swiped go, whatever the first did to the places of the rest ── */



















  /* ── A PHONE WITH NO ROOM LEFT never costs a workout: Finish lets go of it only once it is on the record ── */






















  /* ── LEAVING WHILE IT READS: an answer that comes after you went to make it another way changes nothing ── */























  /* ── FRIENDS COUNTS DAYS, as Home does: two workouts on one day are one day toward a goal, yours and theirs ── */
  {
    const W = (i, d, h) => ({ id: 'w' + i, d, s: new Date(d + 'T' + h + ':00:00').getTime(), e: new Date(d + 'T' + h + ':50:00').getTime(), n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }), H = { 'access-control-allow-origin': '*' };
    const z = [0, 0, 0, 0], sam = { lv: 0, wo30: 4, goal: 4, wk: 3, streak: 1, d: '0'.repeat(30), w7: [1, 2, 1, 0, 0, 0, 0], mu: [], bg: [], ac: 215, tr: { m: '2026-10-26', w8: [z, z, z, z, z, z, z, [4, 8, 60, 900]], c30: z, p30: z, cw: z, pw: z, hv: 60 } };
    const { c, page } = await open({ goal: 3, wo: [W(1, '2026-10-28', '07'), W(2, '2026-10-28', '17'), W(3, '2026-10-29', '07')], fx: { sy: {}, wk: { '2026-10-19': [1000, 1000, 1, 1, '2026-10-24', 1] } } });
    await page.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ contentType: 'application/json', headers: H, body: /KLMN2345$/.test(r.request().url()) ? JSON.stringify({ n: 'Sam', at: Date.now(), rx: [], fo: [], s: sam }) : '{}' }));
    await page.evaluate(() => localStorage.setItem('lift.fr.v1', JSON.stringify({ on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'Me', rx: [], no: [], list: [{ c: 'KLMN2345', n: 'Sam', s: null, at: 0, gone: false, rx: [] }] })));
    await page.reload(); await page.waitForTimeout(600); const home = await page.getAttribute('#lfPgr', 'aria-label');
    await page.click('.lf-bar [data-v="fr"]'); await page.waitForSelector('#frBoard .fr-row'); await page.waitForTimeout(1300);
    const board = await page.$$eval('#frBoard .fr-row', (x) => x.map((e) => e.querySelector('.fr-t b').textContent + ' ' + (e.querySelector('.fr-wk') || {}).textContent + (/Goal closed/.test(e.textContent) ? ' closed' : '')).sort().join());
    const fx = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).fx.wk);
    ok('the board says 2 of 3 where Home does, and 3 of 4 for a friend with four workouts on three days', /2 of 3/.test(home) && board === 'Me 2/3,Sam 3/4', [home, board]);
    ok('and a week already won stays won', JSON.stringify(fx['2026-10-19']) === '[1000,1000,1,1,"2026-10-24",1]' && fx['2026-10-26'][0] === 667, fx);
    await c.close();
  }

  /* ── RESTORE TAKES A SOLVA BACKUP AND NOTHING ELSE, however old it is or damaged in places ── */

















  /* ── A DOUBLE TAP ON REMOVE takes one split, not the next one as well ── */


















  /* ── HOLDS, ASSISTED LIFTS AND BADGE GOALS: seconds run past fifty, help is not weight, and a badge is the same in either unit ── */







































  /* ── INTERTWINED ── a one of one, opened by a code: on no shelf until it is won, given to the first phone that uses it, and two koi that wind round each other without ever going through one another */








































  ok('no page errors', errors.length === 0, errors.slice(0, 3));
  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
