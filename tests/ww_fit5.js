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
  {
    const DS = ['2026-11-17', '2026-11-24', '2026-12-01', '2026-12-15'], WS = [65, 60, 65, 70];
    const wo = DS.map((d, i) => ({ id: 'w' + i, d, n: 'Legs', s: Date.parse(d + 'T10:00:00'), e: Date.parse(d + 'T11:00:00'), x: [{ id: 'squat', n: 'Barbell squat', sets: [1, 2, 3].map(() => ({ w: WS[i], r: 8 })) }] }));
    const openFt = async (o) => {
      const c = await browser.newContext(Object.assign({}, PHONE, (o || {}).ctx || {})); await c.addInitScript(freeze('2026-12-22T09:00:00'));
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({ unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, sex: 'm', wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo, ft: { w0: ['easy'], w1: ['weak', 'fast'], w3: ['hard', 'nonsense'], gone: 'x' } }, (o || {}).seed || {})))}); } catch (e) {}`);
      await c.route('https://**', (r) => r.fulfill({ status: 503, body: '{}' }));
      const pg = await c.newPage(); pg.on('pageerror', (e) => errors.push(String(e)));
      await pg.route(/\/lift\/(index\.html)?$/, (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__ft={S:S,lfWoSheet:lfWoSheet,lfExSheet:lfExSheet,lfStart:lfStart,lfProg:lfProg,lfAim:lfAim,lfGo:lfGo};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(1200); return { c, pg };
    };
    const on = (pg) => pg.evaluate(() => [...document.querySelectorAll('.lf-sheet .lf-feel-b')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent).join());
    const a = await openFt(), p = a.pg;
    /* the week, and only the week */
    await p.click('button[data-v="cal"]'); await p.waitForTimeout(700); const mo = await p.evaluate(() => document.querySelectorAll('#lfCal .lf-ftl').length);
    await p.click('.lf-seg [data-m="week"]'); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('.lf-calnav button').click()); await p.waitForTimeout(600);
    const wk = () => p.evaluate(() => { const r = document.querySelector('.lf-wk[data-d="2026-12-15"]'), i = r.querySelector('.lf-ftl'); return { l: i && i.getAttribute('aria-label'), n: i ? i.querySelectorAll('svg').length : 0, all: document.querySelectorAll('#lfCal .lf-ftl').length, h: new Set([...document.querySelectorAll('.lf-wk')].map((x) => Math.round(x.getBoundingClientRect().height))).size }; });
    const k0 = await wk();
    ok('the Week view marks the day with how it felt, said in words for a screen reader, every row stays one height, and the Month is left clean', mo === 0 && k0.l === 'Felt hard' && k0.n === 1 && k0.all === 1 && k0.h === 1, { mo, k0 });
    /* a past workout shows it and changes it, and the week behind follows */
    await p.click('.lf-wk[data-d="2026-12-15"]'); await p.waitForTimeout(800); /* a week that can still be frozen opens on the day first, with the workout as a row of it */ await p.evaluate(() => { if (!document.querySelector('.lf-feel')) [...document.querySelectorAll('.lf-sheet .lf-li')].filter((x) => /Legs/.test(x.textContent))[0].click(); }); await p.waitForTimeout(800); const f0 = await on(p);
    await p.click('.lf-feel-b[data-q="fast"]'); const f1 = await on(p); for (let q = 0; q < 2; q++) { await p.evaluate(() => { const x = [...document.querySelectorAll('.lf-sheet .lf-x[aria-label="Close"]')].pop(); if (x) x.click(); }); await p.waitForTimeout(600); } const k1 = await wk(), st = await p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')));
    ok('a past workout shows how it felt and takes a change, which is on the week behind it when you close', f0 === 'Hard' && f1 === 'Hard,Fatigued' && k1.l === 'Felt hard and fatigued' && k1.n === 2 && st.ft.w3.join() === 'hard,fast' && !/hard|fast/.test(JSON.stringify(st.wo)), { f0, f1, k1, ft: st.ft });
    ok('a feeling this build does not know, or an entry that is not a list, costs only itself', !('gone' in st.ft) && st.ft.w0.join() === 'easy' && st.ft.w1.join() === 'weak,fast', st.ft);
    /* the lift's own page */
    await p.evaluate(() => window.__ft.lfExSheet('squat')); await p.waitForTimeout(1100);
    const ex = await p.evaluate(() => { const q = [...document.querySelectorAll('.lf-exd .lf-list .lf-li')], ar = document.querySelector('.lf-exd .lf-area').getBoundingClientRect(), m = [...document.querySelectorAll('.lf-a-ft')].map((x) => { const r = x.getBoundingClientRect(); return [(r.left + r.width / 2 - ar.left) / ar.width, r.top >= ar.top - 1]; }); return { r: q.map((x) => { const i = x.querySelector('.lf-ftl'), w = x.querySelector('.lf-ftr b'); return (i ? i.getAttribute('aria-label') : '-') + (w ? '/' + w.textContent : ''); }).join('|'), m, sw: document.documentElement.scrollWidth }; });
    ok('a lift lists how each session felt, a word beside a single mark and nothing where you never said', ex.r === 'Felt hard and fatigued|-|Felt weak and fatigued|Felt easy/Easy' && ex.sw <= 390, ex.r);
    ok('only the dip you said felt weak is marked on its line, inside the chart: not the tired day that was your best', ex.m.length === 1 && ex.m[0][0] > .2 && ex.m[0][0] < .5 && ex.m[0][1], ex.m);
    await p.evaluate(() => [...document.querySelectorAll('.lf-sheet .lf-x[aria-label="Close"]')].pop().click()); await p.waitForTimeout(600);
    /* the next one like it */
    const line = (pg, n) => pg.evaluate((nm) => { const T = window.__ft, rt = T.lfProg().days.filter((d) => d.tg && d.ex.length > 3)[0]; if (nm) T.S.wo.push({ id: 'q', d: '2026-12-16', s: Date.parse('2026-12-16T10:00'), e: Date.parse('2026-12-16T11:00'), n: rt.n, x: rt.ex.map((id) => ({ id, n: id, sets: [1, 2, 3].map(() => ({ w: 60, r: 8 })) })) }); if (nm) T.S.ft = Object.assign(T.S.ft || {}, { q: nm }); T.lfStart(rt); }, n).then(() => pg.waitForTimeout(2300)).then(() => pg.evaluate(() => { const l = document.querySelectorAll('.lf-session .lf-cy-top'), q = l[0], bd = q && q.closest('.lf-sh-bd').getBoundingClientRect(); return { n: l.length, t: q ? q.textContent : '', seen: !!q && q.getBoundingClientRect().top >= bd.top - 1, h: q ? Math.round(q.getBoundingClientRect().height) : 0 }; }));
    const l1 = await line(p, ['weak', 'hard', 'fast']); await a.c.close();
    ok('the next workout like it opens on one line, in view: Last time felt weak, hard and fatigued', l1.n === 1 && l1.t === 'Last time felt weak, hard and fatigued' && l1.seen, l1);
    const b = await openFt(), l2 = await line(b.pg, null); await b.c.close();
    ok('and there is no line when you never said, or it was a different workout', l2.n === 0, l2);
    const cy = await openFt({ seed: { sex: 'f', cy: { on: 1, pl: 5, cl: 28, d: { '2026-12-01': 2 }, sx: {} } } }), l3 = await line(cy.pg, ['hard']); await cy.c.close();
    ok('with cycle tracking on it rides on that line instead of adding one', l3.n === 1 && l3.t === 'How do you feel today?Last: hard', l3);
    /* the coach, with no cycle: a lighter day that felt weak is not the new normal, the same day unsaid is */
    const aim = async (ft) => { const q = await openFt({ seed: { wo: [Object.assign({}, wo[2]), Object.assign({}, wo[3], { x: [{ id: 'squat', n: 'Barbell squat', sets: [1, 2, 3].map(() => ({ w: 50, r: 8 })) }] })], ft } }); const r = await q.pg.evaluate(() => window.__ft.lfAim({ id: 'squat', sets: [{}, {}, {}], tg: [3, 6, 10] }).fill[0].w); await q.c.close(); return r; };
    const c0 = await aim({}), c1 = await aim({ w3: ['weak'] });
    ok('for everyone, a lighter session you said felt weak is stepped over, and one you said nothing about counts', c0 < 55 && c1 >= 65, [c0, c1]);
  }
  /* ── AN EASIER WEEK: offered after three sessions in a row that felt weak or fatigued, never taken for you; same exercises, about a tenth off, one set fewer, for seven days, and the week leaves no trace on what comes after it ── */




























































  /* ── A REMINDER BEFORE A PERIOD, AND THE CYCLE THAT JUST CLOSED: the reminder is off until turned on, private until told otherwise, booked with the phone and only offered where there is one; the recap comes once, in the first days of a new cycle ── */




































  /* ── THE LIGHT FACE IS WHITE AND ITS ACCENT TYPE READS: a sheet is solid, and the accent as words clears 4.5 to 1 on it ── */















  /* ── A DAY ON THE CALENDAR TAKES A FREEZE: pressing an untrained day the freeze sheet would offer shows Use a freeze with how many are ready; a trained day, a day too far back and a day with none ready do not ── */






















































  /* ── PASTE A WORKOUT FOR TODAY: a session not in the program, read from pasted text, is today's workout all day, starts with its sets, and leaves the program where it was ── */





























  /* ── FOOD NEVER TAKES A ROW: on every state of the Today card it is the small flame beside the card's own button, and with no button it is a small pill at the right, never a bar across ── */



















  /* ── DELETE ALL PROGRAMS: Manage splits can delete every program at once, the one in use included; it warns first, the Undo stays up longer, and Undo puts everything back ── */
























  /* ── CALISTHENICS: a plan with a choice of park or gym and three to five days; its workout is one list of moves with a level and today's one step, the open move showing its sets and the rest under the set; a move whose every set reaches the top moves on a step, and after four steps the next rung is offered ── */





















































































  /* ── LOG A CLASS: Pilates, HIIT and the rest are logged as a kind and minutes, with no sets; it counts toward the week like any workout and reads back as minutes ── */
  {
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-12-17T10:00:00'));
    await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', cyQ: 1, wo: [] }))}); } catch (e) {}`);
    const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${BASE}/lift/`); await page.waitForTimeout(1500);
    await page.click('#lfPick'); await page.waitForTimeout(500);
    await page.locator('.lf-li', { hasText: 'Log a class' }).click(); await page.waitForTimeout(500);
    const k = await page.evaluate(() => ({ kinds: [...document.querySelectorAll('#lfAcK [data-k]')].map((p) => p.getAttribute('aria-label') || p.textContent), off: document.querySelector('#lfAcGo').disabled }));
    ok('Log a class offers Hot mat Pilates, HIIT and the rest, and waits for a length', k.kinds.indexOf('Hot mat Pilates') >= 0 && k.kinds.indexOf('HIIT') >= 0 && k.off, k);
    await page.click('#lfAcK [data-k="hiit"]'); await page.click('#lfAcM .lf-pill[data-m="45"]'); await page.click('#lfAcGo'); await page.waitForTimeout(800);
    const st = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).wo);
    ok('it is saved as a workout with a kind and minutes and no sets', st.length === 1 && st[0].n === 'HIIT' && st[0].ac && st[0].ac.k === 'hiit' && st[0].ac.m === 45 && st[0].x.length === 0, st);
    const home = await page.textContent('#lfHome');
    ok('Today shows it done, with its minutes, and the week counts it', (await page.textContent('#lfPick')).trim() === 'HIIT' && /45 min/.test(home) && /1\s*\/\s*3/.test(home));
    await page.reload(); await page.waitForTimeout(1500);
    ok('and it is still there after a reload', (await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).wo.length)) === 1);
    await c.close();
  }
  /* ── CARDIO ON ITS OWN, AND ONE CARD FOR ALL OF HOME ── */


















































  /* ── SINGLE SIDE: an exercise done one side at a time logs left and right reps side by side in the same row size; the set keeps both and its reps are the lower of the two ── */












































  /* ── FOOD IS A FLAME BESIDE START: shut it is a round mark that leaves Start the row, the first press grows the word, the second opens FUEL2 ── */






































  /* ── THE PROGRAM IS NEVER RESHAPED: whatever your muscle targets say, a day starts exactly as written, nothing is added, dropped or moved, and nothing is called recommended ── */





















  /* ── A SWAP IS YOUR OWN CHOICE ── */

















  /* ── THE TWO NEW BARS ── */





















  /* ── THE TWO ROWS ARE THE APP'S OWN UNTIL YOU TOUCH THEM ── */

















  {
    const o = await open({ focus: focus(BASE_TG) });
    const p = o.page;
    await p.click('.lf-bar [data-v="home"]'); await settle(p);
    await p.click('#lfTgEdit'); await settle(p);
    await p.evaluate(() => { const b = [...document.querySelectorAll('.lf-sheet')].pop(); const m = [...b.querySelectorAll('button')].find((x) => /more|every|muscle|list/i.test(x.textContent)); if (m) m.click(); });
    await p.waitForTimeout(500);
    await p.keyboard.press('Escape'); await settle(p);
    ok('editing happens in the sheets; here only that the bars are on the card', await p.locator('#lfLegs .lf-vr[data-m="Rear delts"]').count() === 1 && await p.locator('#lfLegs .lf-vr[data-m="Lower back"]').count() === 0);
    await o.c.close();
  }

  /* ── READING A SPLIT: an exercise it cannot place is made, and a line that offers two is a choice ── */












































  /* ── A SPLIT SETS THE WEEK'S GOAL TO ITS DAYS ── */



















  /* ── SAVING TARGETS SAVES WHAT YOU PUT ── */





















  /* ── THE MONTH WRAPPED: a story of the month, and the photos it is shared as ── */












































































  /* ── THE PHOTOS: a finished workout as a still picture for a story, in fourteen looks that all say the same things ── */
  {
    const spy = `(() => { const C = CanvasRenderingContext2D.prototype, ft = C.fillText, fr = C.fillRect; window.__tx = []; C.fillRect = function (x, y, w, h) { if (w === 1080 && h === 1920 && this.globalAlpha === 1) window.__tx = []; return fr.apply(this, arguments); };
      C.fillText = function (t, x, y) { if (this.canvas.width === 1080) { const w = this.measureText(t).width, m = this.getTransform(), a = this.textAlign, l = m.a * (a === 'right' ? x - w : a === 'center' ? x - w / 2 : x) + m.c * y + m.e; window.__tx.push({ t: String(t).replace(/\u00a0/g, ' ').trim(), l, r: l + w, y: m.b * x + m.d * y + m.f, px: parseFloat(/([\\d.]+)px/.exec(this.font)[1]), col: typeof this.fillStyle === 'string' ? this.fillStyle : 'light' }); } return ft.apply(this, arguments); }; })();`;
    /* every look, by pressing it: what each one says, where, how large and in what colour */
    const looks = async (p) => { await p.waitForFunction(() => { const b = document.querySelector('#lfPhShare'); return b && !b.disabled; }, null, { timeout: 9000 }).catch(() => {}); await p.waitForTimeout(500); return p.evaluate(() => [...document.querySelectorAll('.lf-ph-g button')].map((b) => { window.__tx = []; b.click(); return { n: b.dataset.n, on: b.getAttribute('aria-pressed'), tx: window.__tx, all: '|' + window.__tx.map((q) => q.t).join('|') + '|' }; })); };
    const outside = (q) => q.l < 40 || q.r > 1040 || q.y < 236 || q.y > 1690, violet = (c) => { const m = /^#(..)(..)(..)/.exec(c); if (!m) return c === 'light'; const [r, g, b] = m.slice(1).map((v) => parseInt(v, 16)); return b > g + 60 && r > g + 20; };
    const names = ['Lat pulldown', 'Seated cable row', 'Chest supported dumbbell row', 'Face pull', 'Hammer curl', 'Incline dumbbell curl', 'Straight arm pulldown', 'Reverse pec deck', 'Preacher curl', 'Shrug', 'Back extension', 'Pullover'];
    const W = (id, d, n, k, w) => { const s = new Date(d + 'T10:00:00').getTime(); return { id, d, s, e: s + 50 * 60000, n, x: names.slice(0, k).map((q, i) => ({ id: 'zz' + i, n: q, sets: [{ w: w + i, r: 12 }, { w: w + i + .5, r: 9 }] })) }; };
    const run = async (wo, vp) => {
      const c = await browser.newContext(vp ? { ...PHONE, viewport: vp } : PHONE);
      await c.addInitScript(freeze('2026-10-30T18:00:00')); await c.addInitScript(spy);
      await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) { localStorage.setItem('lift.skin.v1', 'violet'); localStorage.setItem('lift.accent.v1', '120'); localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo }))}); } } catch (e) {} window.__lfNoIntro = 1;`);
      const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e)));
      const open1 = async () => { await p.click('#lfPick'); await settle(p); await p.evaluate(() => document.querySelector('#lfFinShare').click()); await settle(p); await p.click('#lfShPh'); await settle(p); };
      await p.goto(`${BASE}/lift/`); await p.waitForTimeout(700); await open1();
      return { c, p, open1 };
    };
    const E = (id, n, w, r, k) => ({ id, n, sets: Array.from({ length: k || 3 }, () => ({ w, r })) }), D = (id, d, h, n, x, o) => { const t = new Date(`${d}T${h}:00:00`).getTime(); return Object.assign({ id, d, s: t, e: t + 50 * 60000, n, x }, o || {}); };
    const push = (b, inc) => [E('bench', 'Barbell bench press', b, 5, 4), E('inclbb', 'Incline barbell bench press', inc, 8), E('latraise', 'Lateral raises', 14, 14), E('tripush', 'Triceps pushdowns', 35, 12, 2)];
    const past = ['2026-10-05', '2026-10-12', '2026-10-19'].map((d, i) => D('p' + i, d, '07', 'Push A', push(95, 60)));
    const two = (q) => looks(q.p).then(async (l) => { await q.c.close(); return l; });
    const [big, rec, less, cardio] = await Promise.all([
      run([W('a', '2026-10-23', 'Upper body strength and conditioning', 12, 20), W('b', '2026-10-30', 'Upper body strength and conditioning', 12, 30)]).then(two),
      run([...past, D('z', '2026-10-30', '07', 'Push A', push(97.5, 60))]).then(two), run([...past, D('z', '2026-10-30', '07', 'Push A', push(80, 50))]).then(two), run([...past, D('z', '2026-10-30', '07', 'Cardio', [], { cd: { k: 'row', m: 25 } })]).then(two)]);
    ok('there are fourteen looks, and pressing one picks it', big.map((q) => q.n).join() === 'Poster,Table,Glow,Half,Sheet,Bars,Cards,Huge,Light,Thin,Pen,Notebook,Sticky,Receipt' && big.every((q) => q.on === 'true' && q.tx.length > 20), big.map((q) => [q.n, q.on, q.tx.length]));
    const miss = big.filter((q) => !names.every((n, i) => q.all.includes('|' + n + '|') && q.all.includes((30 + i) + ' × 12') && q.all.includes((30.5 + i) + ' × 9')) || /more/.test(q.all)); ok('twelve exercises are on every one with every set', !miss.length, miss.map((q) => [q.n, q.all.slice(0, 300)]));
    const facts = rec.filter((q) => !(/Push A/i.test(q.all) && /Fri 30 Oct[,|] ?7:00 am/.test(q.all) && /5,3\d\d|\d,\d{3}/.test(q.all) && /12\D{0,3}sets|\|12\|Sets/i.test(q.all) && /reps/i.test(q.all) && /50\D{0,3}min|\|50\|Min/i.test(q.all) && /\|SOLVA\|/i.test(q.all))); ok('and each has the name, the day and time, the weight, the sets, the reps and the minutes', !facts.length, facts.map((q) => [q.n, q.all.slice(0, 300)]));
    for (const [w, l] of [['twelve exercises', big], ['a record', rec], ['cardio', cardio]]) { const bad = l.flatMap((q) => q.tx.filter((z) => outside(z) || z.px < 15).map((z) => [q.n, z])); ok(w + ': nothing is cut off, under Instagram\'s own buttons or too small to read', !bad.length, bad.slice(0, 6)); }
    const lap = big.concat(rec).flatMap((q) => q.tx.filter((a, i) => q.tx.some((b, j) => j > i && Math.abs(a.y - b.y) < 6 && a.l < b.r - 3 && b.l < a.r - 3)).map((a) => [q.n, a.t])); ok('and no two words are on top of each other', !lap.length, lap.slice(0, 8));
    const plus = rec.filter((q) => (q.all.match(/\+2\.5 kg/g) || []).length !== 1); ok('a record says once what it went up by', !plus.length, plus.map((q) => [q.n, q.all]));
    ok('a lighter day claims no record', less.every((q) => !/ecord|\+\d/.test(q.all)));
    /* THE ACCENT HAS TO BE EARNED: the weight and a record, never the workout's name or an exercise */
    const acc = less.flatMap((q) => q.tx.filter((z) => violet(z.col) && !/^(\d,\d{3}|kg)$/.test(z.t)).map((z) => [q.n, z.t])), acr = rec.flatMap((q) => q.tx.filter((z) => violet(z.col) && !/^(\d,\d{3}|kg|(Record, )?\+2\.5 kg|97\.5 × 5)$/.test(z.t)).map((z) => [q.n, z.t]));
    ok('only the weight and a record are ever in the app colour', !acc.length && !acr.length && rec.some((q) => q.tx.some((z) => violet(z.col))), [acc, acr]);
    ok('cardio on its own says its minutes and what it was', cardio.every((q) => /\|25( minutes)?\|/.test(q.all) && /minutes/i.test(q.all) && /\|Rower\|/.test(q.all) && !/ 0 |undefined|NaN/.test(q.all)), cardio.map((q) => q.all));
    { const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'index.html'), 'utf8'), body = (n, z) => { const i = src.indexOf("look === '" + n + "'"); return src.slice(i, src.indexOf("look === '" + z + "'", i)); };
      ok('the written ones carry the icon in their own hand, and the receipt has it printed', /signed\(/.test(body('Pen', 'Notebook')) && /signed\(/.test(body('Notebook', 'Sticky')) && /signed\(/.test(body('Sticky', 'Receipt')) && /sign\(.*ink, 1\)/.test(body('Receipt', 'Poster'))); }
    /* SMALL, AND NOT CROWDED: the size of a sticker, all inside the sheet */
    for (const vp of [{ width: 390, height: 844 }, { width: 320, height: 568 }]) {
      const { c, p, open1 } = await run([W('b', '2026-10-30', 'Pull', 3, 30)], vp); await looks(p);
      const g = await p.evaluate(() => { const r = [...document.querySelectorAll('.lf-ph-g button')].map((q) => q.getBoundingClientRect()); return { n: r.length, w: Math.max(...r.map((q) => q.width)), min: Math.min(...r.map((q) => Math.min(q.width, q.height))), l: Math.min(...r.map((q) => q.left)), rt: Math.max(...r.map((q) => q.right)), rows: new Set(r.map((q) => Math.round(q.top))).size, over: document.documentElement.scrollWidth - innerWidth }; });
      ok(`at ${vp.width} they are small pictures, five to a line, with room at the sides`, g.n === 14 && g.rows === 3 && g.w <= 62 && g.min >= 44 && g.l >= 12 && g.rt <= vp.width - 12 && g.over <= 0, g);
      if (vp.width === 390) {
        await p.click('.lf-ph-g [data-n="Cards"]'); const sent = await p.evaluate(async () => { let f = null; navigator.canShare = () => true; navigator.share = (q) => { f = q.files[0]; return Promise.resolve(); }; document.querySelector('#lfPhShare').click(); for (let i = 0; i < 40 && !f; i++) await new Promise((r) => setTimeout(r, 100)); if (!f) return null; const b = await createImageBitmap(f); return [f.name, f.type, b.width, b.height, f.size > 20000].join(); });
        ok('Share photo hands over a sharp picture the size of a story', sent === 'solva-2026-10-30.png,image/png,1080,1920,true', sent);
        await p.reload(); await p.waitForTimeout(700); await open1();
        ok('and the look you picked is picked next time', await p.locator('.lf-ph-g [aria-pressed="true"]').getAttribute('data-n') === 'Cards');
      }
      await c.close();
    }
    {
      const days = [1, 5, 8, 12, 15, 19, 22, 26], wo = days.map((n, i) => { const s = new Date(2026, 9, n, 18).getTime(); return { id: 'w' + i, d: '2026-10-' + String(n).padStart(2, '0'), s, e: s + 36e5, n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60 + i * 2, r: 8 }] }] }; });
      const o = await open({ wo, goal: 2 }, '2026-11-01T10:00:00'), p = o.page;
      await p.waitForSelector('#lfMonthSum', { timeout: 9000 }).catch(() => {}); await p.waitForTimeout(900);
      const at = () => p.evaluate(() => { const d = document.querySelector('#lfMonthSum canvas').getContext('2d').getImageData(20, 20, 1, 1).data; return d[0]; });
      const a = await at(); await p.click('#lfMonthSum [data-m="light"]'); await p.waitForTimeout(200); const z = await at();
      ok('the month recap plays light or dark, and changes as it plays', a < 30 && z > 240, { a, z });
      await o.c.close();
    }
  }

  /* ── STICKERS: a finished workout as a see-through picture for your own story ── */



























































































  /* ── FOUND BY TESTING THE WHOLE APP: a day logged is the day it is, a week keeps the goal it had, and the figures say what happened ── */











































































  /* ── GARMIN: which watch, three steps, and the runs and rides it put into Health land on their days ── */











































  /* ── THE CYCLE FROM HOME: started and ended in one press, spotting that moves nothing, mild and strong, and a word the day before ── */































































  /* ── DESCRIBE YOUR SPLIT: a sentence is read by the AI into facts, the split is built here, and it can always be picked by hand */
















































































  /* ── THE MAKER'S PAGE: six totals, on one phone ── */


















  /* ── THE WEEK SHARED: the weekly review as the same eight photos ── */






















  /* ── THE FIGHT NAMES: fifteen titles, each earned by a challenge of its own, each with its own motion, and a flair that plays with the name and comes with it ── */






































  /* ── A MUSCLE'S PAGE: press a muscle and it opens on its status; Stats, top right, opens the parts doing the work ── */
  {
    const d1 = '2026-10-26', d2 = '2026-10-27';
    const SS = (w, n) => Array.from({ length: n }, () => ({ w, r: 10 }));
    const wo = [
      { id: 'a', d: d1, s: 1, e: 2, n: 'Legs', x: [{ id: 'squat', n: 'Barbell squat', sets: SS(80, 4) }, { id: 'hipthrust', n: 'Hip thrusts', sets: SS(80, 4) }, { id: 'legpress', n: 'Leg press', sets: SS(120, 2) }] },
      { id: 'b', d: d2, s: 1, e: 2, n: 'Push', x: [{ id: 'bench', n: 'Barbell bench press', sets: SS(60, 4) }, { id: 'inclbb', n: 'Incline barbell press', sets: SS(50, 3) }, { id: 'dips', n: 'Dips', sets: SS(0, 2) }, { id: 'mshp', n: 'Machine shoulder press', sets: SS(40, 3) }, { id: 'latraise', n: 'Lateral raises', sets: SS(8, 3) }, { id: 'facepull', n: 'Face pulls', sets: SS(20, 3) }] },
    ];
    const o = await open({ wo, xp: 'adv', zn: 1 });
    const p = o.page;
    await p.click('.lf-bar [data-v="home"]'); await settle(p);
    const parts = () => p.evaluate(() => [...document.querySelectorAll('.lf-ms-parts .lf-sb')].map((r) => r.querySelector('span').textContent + '=' + r.querySelector('em').textContent));
    ok('the list is plain rows: no chevrons and nothing opens inline', await p.locator('#lfLegs .lf-sub').count() === 0 && await p.locator('#lfLegs .lf-vr[aria-expanded]').count() === 0);
    ok('Lower back is not a line on the list, it lives under Back', await p.locator('#lfLegs .lf-vr[data-m="Lower back"]').count() === 0 && await p.locator('#lfLegs .lf-vr[data-m="Back"]').count() === 1);
    await p.click('#lfLegs .lf-vr[data-m="Glutes"]'); await settle(p);
    ok('a press opens the muscle\'s own page, on its status first: one coloured line and this week\'s sets', await p.locator('#lfMsSay').count() === 1 && /^lf-vnt is-(green|orange|red|yellow)$/.test(await p.getAttribute('#lfMsSay', 'class')) && /sets this week/.test(await p.textContent('#lfMsWk')));
    ok('there is no Priority / Keep progressing choice on the muscle\'s page, and one pill takes you to the targets', await p.locator('#lfFoP').count() === 0 && !/Keep progressing|How hard/.test(await p.evaluate(() => document.body.innerText)) && await p.locator('#lfFoSet').count() === 1);
    await p.click('#lfFoSet'); await settle(p);
    ok('Set targets closes this page and opens the targets sheet', await p.locator('#lfZn').count() === 1 && await p.locator('#lfFoLo').count() === 0);
    await p.keyboard.press('Escape'); await settle(p); await p.click('#lfLegs .lf-vr[data-m="Glutes"]'); await settle(p);
    ok('and the stats are not there until you ask for them', await p.locator('.lf-ms-parts').count() === 0 && await p.getAttribute('#lfMsStats', 'aria-expanded') === 'false');
    await p.click('#lfMsStats'); await p.waitForTimeout(200);
    const g = await parts();
    ok('Stats, top right, opens Glutes into glute max, glute med/min and adductors', g.length === 3 && /^Glute max=/.test(g[0]) && /^Glute med\/min=/.test(g[1]) && /^Adductors=/.test(g[2]), g);
    ok('the adductors show what squatting and pressing give them as indirect sets, and the hip thrusts are glute max', /^Adductors=3 \u00b7 indirect$/.test(g[2]) && /^Glute max=7 \u00b7 3 indirect$/.test(g[0]), g);
    await p.click('#lfMsStats'); await p.waitForTimeout(800); /* they shut on the shutter before they are taken out */
    ok('a second press puts them away: built and removed, not hidden', await p.locator('.lf-ms-parts').count() === 0 && await p.getAttribute('#lfMsStats', 'aria-expanded') === 'false');
    ok('the muscle\'s page has no figures to type and no Save: the targets are set on the targets sheet', await p.locator('#lfFoLo').count() === 0 && await p.locator('.lf-sheet').last().locator('button', { hasText: 'Save' }).count() === 0 && await p.locator('#lfFoSet').count() === 1);
    await p.keyboard.press('Escape'); await settle(p);
    await p.click('#lfLegs .lf-vr[data-m="Chest"]'); await settle(p); await p.click('#lfMsStats'); await p.waitForTimeout(200);
    ok('Chest splits by the kind of press: incline is upper, flat is mid, dips are lower', JSON.stringify(await parts()) === JSON.stringify(['Upper chest=3', 'Mid chest=4', 'Lower chest=2']), await parts());
    await p.keyboard.press('Escape'); await settle(p);
    await p.click('#lfLegs .lf-vr[data-m="Back"]'); await settle(p); await p.click('#lfMsStats'); await p.waitForTimeout(200);
    const bk = await parts();
    ok('Back shows its lats, upper back and traps, and its lower back with the target it keeps', bk.length === 4 && /^Lats=/.test(bk[0]) && /^Lower back=.*target \d/.test(bk[3]), bk);
    await p.keyboard.press('Escape'); await settle(p);
    /* shoulders and back, in their parts, with nothing counted twice */
    const bar = (m) => p.evaluate((m) => parseFloat(document.querySelector('#lfLegs .lf-vr[data-m="' + m + '"] em').textContent), m);
    ok('a face pull counts once: for Rear delts, not for Shoulders as well', await bar('Rear delts') === 3 && await bar('Shoulders') === 6, [await bar('Rear delts'), await bar('Shoulders')]);
    await p.click('#lfLegs .lf-vr[data-m="Shoulders"]'); await settle(p); await p.click('#lfMsStats'); await p.waitForTimeout(200);
    const sh = await parts();
    ok('Shoulders opens into front delts, side delts and rear delts, and the rear delts are the face pulls only', sh.length === 3 && /^Front delts=/.test(sh[0]) && /^Side delts=/.test(sh[1]) && /^Rear delts=3/.test(sh[2]), sh);
    ok('the parts add up to the parent: front plus side plus the press is the 6 on the list, with the rear delts held apart', await p.evaluate(() => { const v = (k) => { const r = [...document.querySelectorAll('.lf-ms-parts .lf-sb')].find((x) => x.querySelector('span').textContent === k); return parseFloat(r.querySelector('em').textContent.replace('\u00bd', '.5')) || 0; }; return v('Front delts') + v('Side delts') === 6; }));
    ok('each part is coloured against its own range', await p.locator('.lf-ms-parts .lf-sb em[class*="is-c-"]').count() === 3);
    await p.keyboard.press('Escape'); await settle(p);
    await p.click('#lfLegs .lf-vr[data-m="Quads"]'); await settle(p);
    ok('a muscle with no parts to show has no Stats button, just its status and target', await p.locator('#lfMsStats').count() === 0 && await p.locator('#lfMsSay').count() === 1 && await p.locator('#lfFoSet').count() === 1);
    ok('the status on that page is the saved figure judged against its range, in one short line', (await p.textContent('#lfMsSay')).length > 0 && (await p.textContent('#lfMsSay')).length < 60);
    await o.c.close();
  }

  /* ── THE VOLUME CHECK: every muscle is judged against its own range, worked out, never a fixed line of text ── */







































































































  /* ── THE BADGE SHELF IS OPEN: every collection is open to begin with, and only the ones you put away stay away ── */

















  /* ── THE REST ALERT DIES WITH THE WORKOUT, and a friend training is said and joinable ── */














































































































  /* ── A FORGOTTEN WORKOUT FINISHES ITSELF, on a page of its own ── */






























































  /* ── A SECOND WORKOUT IN A DAY IS NOT ANOTHER DAY: the weekly goal counts the days you trained ── */
















  /* ── LET IT COMPOUND FIRST: no change figure against a month with next to nothing in it ── */



















  /* ── A SPLIT AND THE WEEKLY TARGETS AGREE: a split with its own sets asks before it rewrites custom targets ── */































  /* ── HOW YOU LIFT THEM: Heavy, Standard or Volume in the targets sheet, a day of the split shown as it would start, each lift tagged Heavy or Light, and the choice carried into the workout ── */




















































































  /* ── RESUME A WORKOUT: for thirty minutes after finishing, Home's card offers Resume in Second session's place, and finishing it again saves it in its place ── */
  {
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-10-30T18:00:00'));
    const at = new Date('2026-10-30T18:00:00').getTime();
    const mk = (id, endAgoMin) => ({ id, d: '2026-10-30', n: id === 'fresh' ? 'Push' : 'Pull', s: at - (endAgoMin + 50) * 60000, e: at - endAgoMin * 60000, x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }, { w: 60, r: 7 }] }] });
    await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo: [mk('fresh', 5)] }))}); } catch (e) {}`);
    await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
    const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
    await page.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__re={get S(){return S},get act(){return act},lfWoSheet:lfWoSheet,lfFinish:lfFinish,lfRenderHome:lfRenderHome,closeAll:function(){while(stack.length)stack[stack.length-1].close(true);}};' + tx.slice(i); r.fulfill({ status: 200, contentType: 'text/html', body: tx }); });
    await page.goto(`${BASE}/lift/`); await page.waitForTimeout(1000);
    const card = () => page.evaluate(() => { const r = document.getElementById('lfHmResume'), g = document.getElementById('lfAgain'), b = r || g || document.getElementById('lfGo');
      const look = b ? (() => { const cs = getComputedStyle(b), sp = b.querySelector('span'), af = (sp ? getComputedStyle(sp, '::after').content : '') + getComputedStyle(b, '::after').content, pr = document.createElement('i'); pr.style.cssText = 'background:var(--card3);color:var(--ink)'; document.body.appendChild(pr); const pc = getComputedStyle(pr), grey = pc.backgroundColor === cs.backgroundColor && pc.color === cs.color; document.body.removeChild(pr); return { grey, bg: cs.backgroundColor, round: parseFloat(cs.borderTopLeftRadius) >= b.offsetHeight / 2, h: b.offsetHeight, fits: b.scrollWidth <= b.clientWidth, mid: cs.justifyContent === 'center', arrow: /\u2192/.test(af), top: Math.round(b.getBoundingClientRect().top - document.querySelector('.lf-today .lf-chips').getBoundingClientRect().bottom) }; })() : null;
      return { re: r ? r.textContent : '', again: !!g, h: r ? r.getBoundingClientRect().height : 0, look }; });
    const h1 = await card();
    ok('five minutes after finishing, Home\'s card offers Resume Workout and no figure that could read as time left, in Second session\'s place', h1.re.trim() === 'Resume Workout' && !h1.again && h1.h >= 44, h1);
    await page.evaluate(() => { const T = window.__re; T.lfWoSheet(T.S.wo.filter((w) => w.id === 'fresh')[0], true); }); await page.waitForTimeout(500);
    ok('the workout opened from the record no longer carries Resume: it lives on Home', await page.evaluate(() => { const n = document.querySelectorAll('#lfWoResume, .lf-sheet .lf-hm-re').length; window.__re.closeAll(); return n === 0; }));
    await page.waitForTimeout(400);
    await page.click('#lfHmResume'); await page.waitForTimeout(1200);
    const on = await page.evaluate(() => { const T = window.__re; return { inLog: T.S.wo.some((w) => w.id === 'fresh'), act: T.act && T.act.id, start: T.act && T.act.s, sets: T.act && T.act.x[0].sets.map((q) => q.w + 'x' + q.r + (q.ok ? 'ok' : '')).join(','), open: !!document.querySelector('#lfExList .lf-ex') }; });
    ok('Resume takes it off the record and puts it back on the bench: same workout, same start, every logged set ticked, the session open', !on.inLog && on.act === 'fresh' && on.start === at - 55 * 60000 && on.sets === '60x8ok,60x7ok' && on.open, on);
    await page.evaluate(() => { window.__re.closeAll(); window.__re.lfRenderHome(); }); await page.waitForTimeout(400);
    const h0 = await card();
    await page.evaluate(() => { const T = window.__re; T.act.x[0].sets.push({ w: 60, r: 6, ok: 1 }); T.closeAll(); T.lfFinish(); });
    await page.waitForTimeout(1200);
    const after = await page.evaluate(() => { const T = window.__re, w = T.S.wo.filter((x) => x.id === 'fresh'); return { n: w.length, all: T.S.wo.length, sets: w[0] && w[0].x[0].sets.length, act: !!T.act }; });
    ok('finishing it again saves it in its place, once, with the set that was added', after.n === 1 && after.all === 1 && after.sets === 3 && !after.act, after);
    /* once the half hour is up the card goes back to Second session */
    await page.evaluate(() => { const T = window.__re; T.closeAll(); T.S.wo[0].e = Date.now() - 31 * 60000; T.lfRenderHome(); }); await page.waitForTimeout(400);
    const h2 = await card();
    ok('thirty minutes after finishing, Resume is gone and Second session is back in its place', h2.re === '' && h2.again, h2);
    /* RESUME MID-WORKOUT, RESUME AFTER AND SECOND SESSION ARE ONE KIND OF BUTTON: the grey pill, words and an arrow in the ink, in the same place on the card. Resume wore the accent once, so the colours are read off the tokens */
    const pill = (l) => !!l && l.grey && l.round && l.h >= 44 && l.fits && l.mid && l.arrow;
    ok('Resume and Second session are the same grey pill, centred words and an arrow, at the same place under the chips, and a workout in progress is not in the accent', pill(h0.look) && pill(h1.look) && pill(h2.look) && h1.look.top === h2.look.top && h0.look.top === h2.look.top, { live: h0.look, r: h1.look, a: h2.look });
    await c.close();
  }

  /* ── TRAINING NOW ENDS WHEN THE WORKOUT WOULD: friends stop seeing you as training an hour after your last ticked set, the moment a forgotten workout finishes itself ── */



































  /* CHRISTMAS LIGHTS: the first to the twenty-fifth of December only, ambient and slow. It is the phone's own date that decides, so it ends by itself. */
















































  /* THE CHRISTMAS MEDALS (stickers until they were rebuilt in 3D), THE HOLIDAY TITLE AND THE COLOURS: earned from the log in December (the first to the twenty-fifth, any year), kept after, and each one reacts to a tap in a way of its own. */

















































































































































































































  /* ── THE WEEKLY CARD IS THE EARNED TAGS AND THE WEEK: the thirty days are not on Home, the Calendar tab has them ── */



























































  /* ── THE MONTH IS ONE CARD: the streak, the totals, the days, and a foot with the key, the rest days and the freezes ── */





























  /* ── THE UPDATE SCREEN: a dark glass card with the ember light round its edge, picked by the owner; the website's colours whatever the app wears ── */






























  /* ── THE WEBSITE COPY IS ONE SCREEN: Get Solva, and a way to bring workouts over ── */








































  /* ── PROGRESS SITS UNDER THE WEEK'S TARGETS on Home ── */








  /* ── THERE IS NO RECOVERY QUESTION: a training day starts with a start, and an answer stored from before changes nothing ── */
  {
    const orc = await open({ goal: 3, rc: { '2026-11-02': 2, '2026-11-01': 1 } }, '2026-11-02T07:00:00');
    const rr = await orc.page.evaluate(() => ({ asks: !!document.querySelector('#lfRec, #lfRecRest, #lfRecAlt, .lf-rq-sg'), text: /recovering|soreness|very sore/i.test(document.querySelector('#lfHome').textContent), go: (document.querySelector('#lfGo') || {}).textContent || '', pick: (document.querySelector('#lfPick') || {}).textContent || '' }));
    ok('a training day no longer asks how you are recovering, and an answer stored for today changes nothing: it is still Start Workout', rr.go.length > 0 && !rr.asks && !rr.text && /Start Workout/.test(rr.go) && !/lighter/.test(rr.go) && rr.pick.trim() !== 'Rest day', rr);
    await orc.page.click('#lfGo'); await settle(orc.page);
    const full = await orc.page.evaluate(() => [...document.querySelectorAll('.lf-session .lf-ex')].map((e) => e.querySelectorAll('.lf-set:not(.is-hd)').length));
    ok('and the workout starts with the plan\'s own sets, none taken off for a day you said was sore', full.length > 0 && full.every((n) => n >= 2), full);
    await orc.c.close();
  }

  /* ── TRAIN WITH A FRIEND BRINGS THEIR WHOLE WORKOUT IN. It used to start an empty one: the join button was up while the sheet still said Loading, and the live record only ever carried the exercise they were on and the ones with a tick, so a friend a minute in gave you one exercise or none. Now the record carries every exercise in order, the button waits for it, and an exercise you do not have is made rather than dropped. */














































































  /* ── TRAINING TOGETHER TAKES TURNS: after "Train with <friend> now" you tick a set and it is their set; they tick one and your phone says it is yours. Their live record already carries the sets they have done, so nothing new is sent. A drop set is part of a set, not a turn. The poll is the page's own, every two seconds, so this waits for it rather than calling it. */






















































  /* ── TRAINING TOGETHER IS ONE WORKOUT: what your partner adds, swaps or takes out on their phone happens on yours, an exercise you have logged a set on is never touched, your own change does not bounce back, and the phone that was joined pairs back when it sees its own code in your live record. The partner's record is a stub the page polls on its own clock. */































































  /* ── GIANT SLAYER ON THE LIGHT PAGE. It once had a galaxy painted on a black square behind it, whose corners showed here. It is all solid now, and this holds it to that on real pixels: the page is clean all round it, at any moment of the turn, and the medal is there in the middle. It needs WebGL, so it runs on a browser of its own. */




























  /* ── CYCLE TRACKING: opt-in, on the phone, and honest, and part of the Calendar itself: its marks sit on the same grid as the workouts, its card sits under the grid, and a day's sheet holds both. Off by default and invisible until it is turned on. A period is a run of logged days; the cycle length is the average of the last ones; ovulation is estimated fourteen days before the next period; a day before the first period is unknown. It is never sent to a friend or the worker, and the notes for each phase only say what some people feel. */
























































































































































































































































































































































































































































  /* ── A BADGE'S DETAIL SHOWS WHERE THE SERIES GOES NEXT. Under the name, in place of the "Drag to spin" hint: the next step of its ladder and a thin bar for how far along you are. An earned badge says "Next: 100 workouts · 60 / 100"; one you have not earned has only its own progress; a badge with no series keeps the hint, because there is nothing to count. The bar is the kind's colour at the fraction. Measured on a ladder of workouts (60 logged, so the 50 is earned and the 100 is not). */





























  /* ── EVERY BADGE IS ONE OF SIX TIERS, BY HOW HARD IT IS, AND FOUR BADGES ARE FOR BEHAVIOUR. Tiers: common, uncommon, rare, epic, legendary, mythic, each one colour; only the mythic moves. The tier comes from the effort in weeks of steady training, with a streak counted far heavier because one miss starts it again: a 4-week streak is epic, a 12-week one legendary, a million kg moved legendary. The retired ones are not offered. The four behaviour badges cannot be farmed by doing more of the same: Best Week, Plateau Breaker, The Climb, Back to Form. Each is read off the log and each is proved both ways, earned and not. */





































































































  /* ── A BADGE'S NAME WEARS ITS TIER. The title under an earned badge is drawn in the colour of its tier (grey, green, blue, violet, gold, pink), one set for the dark page and a deeper set for the light one, each past 4.5:1 on its own page; an unearned badge's name stays plain. The detail screen keeps the tier too: the name, the pill, and a wash of the tier's colour behind the badge. Read off the real shelf, in both themes. */

































  /* ── LEVELS AND XP. XP is worked out from the log, never stored, so a level can never drift from the record and anyone already on the app has the level their history earns. It rewards showing up (a workout, a new best up to three a workout, a week on goal) and winning (a week finished ahead of friends). Two boosts amplify a week's XP and both are capped: weeks on goal in a row add 10% each up to double, weeks ahead of friends in a row add 5% each up to a quarter. A week that is not kept starts the run again. The level shows on Home, beside each name on the friends board, and on a friend's page; the first time on a phone it is taken as it stands with no banner, and after that one banner a level. */
  {
    const NOWL = new Date('2026-12-15T09:00:00').getTime(), DAYL = 864e5, monNow = NOWL - DAYL;
    const isoL = (t) => new Date(t).toISOString().slice(0, 10);
    const buildL = (spec) => {
      const wo = [], wk = {};
      spec.forEach((w, j) => {
        const mon = monNow - 7 * (spec.length - j) * DAYL;
        for (let i = 0; i < w.n; i++) { const t = mon + i * 2 * DAYL; wo.push({ id: 'l' + j + '_' + i, d: isoL(t), s: t + 36e5, e: t + 72e5, n: 'T', x: [{ id: 'bench', n: 'Bench', sets: [{ w: 60, r: 8 }] }] }); }
        if (w.front) wk[isoL(mon)] = [100, 50, 3, 0, isoL(mon + 6 * DAYL)];
      });
      return { wo: wo, fx: { sy: {}, wk: wk } };
    };
    /* the rule, written out again independently of the app's constants */
    const modelL = (spec) => { let sw = 0, fw = 0, xp = 0; spec.forEach((w) => { const ok = w.n >= 3, base = w.n * 100 + (ok ? 250 : 0) + (w.front ? 500 : 0); xp += base * (1 + Math.min(1, .1 * sw) + Math.min(1, .15 * fw)); if (ok) sw++; else sw = 0; if (w.front) fw++; else fw = 0; }); return Math.round(xp); };
    const openLv = async (o) => {
      o = o || {};
      const c = await browser.newContext(PHONE);
      await c.addInitScript(`(() => { const F = ${NOWL}; const R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [F])); } static now() { return F; } }; })();`);
      const seed = Object.assign({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul' }, { wo: o.wo || [], fx: o.fx || { sy: {}, wk: {} } }); if (o.lvs !== undefined) seed.lvs = o.lvs;
      await c.addInitScript(`try { localStorage.setItem('lift.mode.v1','dark'); if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); ${o.fr ? "localStorage.setItem('lift.fr.v1', " + JSON.stringify(JSON.stringify(o.fr)) + ');' : ''} } catch (e) {} window.__lfNoIntro = 1; window.__lfNoXmas = 1; ${o.noPrMin ? '' : 'window.__lfPrMin = 0;'}`);
      await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
      const pg = await c.newPage(); pg.on('pageerror', (e) => errors.push(String(e)));
      await pg.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); tx = tx.replace('var LV_ON = false;', 'var LV_ON = true;'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__xp={lfXp:lfXp,lfLvCum:lfLvCum,lfLvOf:lfLvOf,frStats:frStats,lfEm:lfEm};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(o.wait || 900);
      return { c, pg };
    };
    const xpOf = async (spec, extra) => { const b = buildL(spec), m = await openLv(Object.assign({ wo: b.wo, fx: b.fx }, extra || {})); const x = await m.pg.evaluate(() => window.__xp.lfXp()); await m.c.close(); return x; };
    const near = (a, b) => Math.abs(a - b) < 1e-9;
    const S3 = (n, extra) => Array.from({ length: n }, () => Object.assign({ n: 3 }, extra || {}));

    const x0 = await xpOf([]), x1 = await xpOf([{ n: 1 }]), x3 = await xpOf([{ n: 3 }]);
    ok('with nothing logged you are level 1 with no XP', x0.xp === 0 && x0.lv === 1, x0);
    ok('a workout is worth 100 XP, which is level 2', x1.xp === 100 && x1.lv === 2, x1);
    ok('three workouts and a week on goal are worth 550, which is level 4', x3.xp === 550 && x3.lv === 4, x3);
    const xM = await xpOf(Array.from({ length: 4 }, () => ({ n: 4 })));
    ok('a steady month, four workouts a week on goal, reaches level 10 and the blue tier, and is not past it', xM.lv >= 10 && xM.lv < 20, xM);
    const s12 = S3(12), x12 = await xpOf(s12), x13 = await xpOf(S3(13));
    ok('weeks on goal in a row amplify the XP, exactly as the rule says', x12.xp === modelL(s12), [x12.xp, modelL(s12)]);
    ok('and the boost is capped: the 13th week is worth exactly double, as the 11th and 12th were', x13.xp - x12.xp === 1100 && near(x13.mult, 2), [x13.xp - x12.xp, x13.mult]);
    const sF = S3(1, { front: true }), xF = await xpOf(sF);
    ok('a week finished ahead of your friends is worth 500 more', xF.xp === 1050 && xF.xp === modelL(sF), xF.xp);
    const sF8 = S3(8, { front: true }), xF8 = await xpOf(sF8), xF20 = await xpOf(S3(20, { front: true }));
    ok('weeks ahead of friends in a row amplify as well, summed exactly', xF8.xp === modelL(sF8), [xF8.xp, modelL(sF8)]);
    ok('and that boost is the steepest and is capped too: 15% a week up to double again, never more', near(xF8.mult, 2.8) && near(xF20.mult, 3), [xF8.mult, xF20.mult]);
    const xF1 = await xpOf(S3(1, { front: true })), xF3 = await xpOf(S3(3, { front: true }));
    ok('each week ahead in a row adds more than a week on goal does, so winning is what climbs fastest', near(xF3.mult - 1, 0.1 * 3 + 0.15 * 3) && xF3.fw === 3 && xF1.fw === 1, [xF1.fw, xF3.fw, xF3.mult]);
    const sR = [{ n: 3 }, { n: 3 }, { n: 0 }, { n: 3 }], xR = await xpOf(sR);
    ok('a week that is not kept starts the run again: nothing carries over a gap', xR.xp === modelL(sR) && xR.sw === 1, [xR.xp, xR.sw]);
    /* new bests: up to three a workout */
    const prWo = (n) => { const ex = ['bench', 'squat', 'deadlift', 'ohp', 'row'].slice(0, n); const mk = (id, off, w) => ({ id: id, d: isoL(monNow - 7 * DAYL + off * DAYL), s: monNow - 7 * DAYL + off * DAYL + 36e5, e: monNow - 7 * DAYL + off * DAYL + 72e5, n: 'T', x: ex.map((e) => ({ id: e, n: e, sets: [{ w: w, r: 8 }] })) }); return [mk('pa', 0, 60), mk('pb', 2, 65)]; };
    const prX = async (n) => { const m = await openLv({ wo: prWo(n) }); const x = await m.pg.evaluate(() => window.__xp.lfXp()); await m.c.close(); return x.xp; };
    const pr2 = await prX(2), pr3 = await prX(3), pr5 = await prX(5);
    ok('each new best is worth 30 XP', pr2 === 260 && pr3 === 290, [pr2, pr3]);
    ok('and only three count in a workout, so a heavy day cannot be farmed', pr5 === 290, pr5);
    /* the curve */
    const m0 = await openLv({ wo: buildL([{ n: 3 }]).wo });
    const curve = await m0.pg.evaluate(() => { const T = window.__xp; let mono = true, round = true; for (let L = 1; L <= 100; L++) { if (L > 1 && T.lfLvCum(L) <= T.lfLvCum(L - 1)) mono = false; if (T.lfLvOf(T.lfLvCum(L)) !== L) round = false; if (L > 1 && T.lfLvOf(T.lfLvCum(L) - 1) !== L - 1) round = false; } return { mono: mono, round: round, top: T.lfLvOf(1e9), c100: T.lfLvCum(100) }; });
    await m0.c.close();
    ok('the level curve climbs steadily and every level is reached exactly at its XP', curve.mono && curve.round, curve);
    ok('level 100 is the top, and nothing goes past it', curve.top === 100, curve.top);
    /* backfill, the first open, and the banner */
    const big = buildL(S3(14));
    const mB = await openLv({ wo: big.wo, fx: big.fx });
    const cardB = await mB.pg.evaluate(() => { const c = document.querySelector('#lfLvCard'), x = window.__xp.lfXp(); return c ? { t: c.querySelector('b').textContent, mult: c.querySelector('em').textContent, lv: x.lv, svg: !!c.querySelector('svg.lf-lve'), first: document.querySelector('#lfHome').firstElementChild === c, h: Math.round(c.getBoundingClientRect().height), card: c.classList.contains('lf-card') } : null; });
    await mB.pg.waitForTimeout(1600);
    const firstB = await mB.pg.evaluate(() => ({ banner: !!document.querySelector('.lf-wkdone'), lvs: JSON.parse(localStorage.getItem('lift.v1')).lvs }));
    ok('anyone already on the app has the level their history earns, with nothing stored', !!cardB && cardB.t === 'Level ' + cardB.lv && cardB.lv > 3 && cardB.svg, cardB);
    ok('and the strip shows the boost they are on', !!cardB && /×2/.test(cardB.mult) && /XP/.test(cardB.mult), cardB);
    ok('the level is one slim strip at the very top of Home, not a card, and still a 44px press', !!cardB && cardB.first && !cardB.card && cardB.h >= 44 && cardB.h <= 56, cardB);
    ok('the first open takes the level as it stands: no banner, and it is remembered', !firstB.banner && firstB.lvs === cardB.lv, firstB);
    await mB.pg.click('#lfLvCard'); await mB.pg.waitForTimeout(600);
    const sheet = await mB.pg.evaluate(() => { const sh = document.querySelector('.lf-sheet'); return sh ? { h: sh.querySelector('h2').textContent, t: sh.textContent } : null; });
    ok('pressing the card says how XP works: what earns it, and each boost against its cap', !!sheet && sheet.h === 'Levels' && /A workout\+100/.test(sheet.t) && /ahead of your friends\+500/.test(sheet.t) && /at the cap/.test(sheet.t), sheet && sheet.t.slice(0, 300));
    const road = await mB.pg.evaluate(() => { const sh = document.querySelector('.lf-sheet'), rows = [...sh.querySelectorAll('.lf-lvs-t')], f = sh.querySelector('#lfLvFold'), how = sh.querySelector('#lfLvHow'); return { rows: rows.map((r) => r.querySelector('b').textContent + '|' + r.querySelector('i').textContent), cur: rows.filter((r) => r.classList.contains('is-cur')).map((r) => r.querySelector('b').textContent), lv: window.__xp.lfXp().lv, ex: f && f.getAttribute('aria-expanded'), hid: !!(how && how.hidden), vis: how ? how.getBoundingClientRect().height : -1 }; });
    const wantTier = road.lv < 5 ? 'Silver' : road.lv < 10 ? 'Green' : road.lv < 20 ? 'Blue' : road.lv < 40 ? 'Purple' : road.lv < 70 ? 'Gold' : 'Pink';
    ok('the page shows the six tiers with their levels, and marks only the one you are in', road.rows.length === 6 && road.rows[0] === 'Silver|Level 1–4' && road.rows[5] === 'Pink|Level 70+' && road.cur.length === 1 && road.cur[0] === wantTier, road);
    ok('how XP works is folded away until you open it', road.ex === 'false' && road.hid && road.vis === 0, road);
    await mB.pg.click('#lfLvFold'); await mB.pg.waitForTimeout(300);
    const open1 = await mB.pg.evaluate(() => { const f = document.querySelector('#lfLvFold'), how = document.querySelector('#lfLvHow'); return { ex: f.getAttribute('aria-expanded'), hid: how.hidden, vis: how.getBoundingClientRect().height }; });
    await mB.pg.click('#lfLvFold'); await mB.pg.waitForTimeout(300);
    const shut2 = await mB.pg.evaluate(() => { const f = document.querySelector('#lfLvFold'), how = document.querySelector('#lfLvHow'); return { ex: f.getAttribute('aria-expanded'), hid: how.hidden }; });
    ok('pressing it opens the rules, and pressing again puts them away', open1.ex === 'true' && !open1.hid && open1.vis > 100 && shut2.ex === 'false' && shut2.hid, [open1, shut2]);
    await mB.c.close();
    const mU = await openLv({ wo: big.wo, fx: big.fx, lvs: 1, wait: 2600 });
    const upB = await mU.pg.evaluate(() => { const b = document.querySelector('.lf-wkdone'); return { t: b ? b.textContent : '', lvs: JSON.parse(localStorage.getItem('lift.v1')).lvs, lv: window.__xp.lfXp().lv }; });
    ok('a level gained is one banner, naming the level', /^.*Level \d+/.test(upB.t) && upB.lvs === upB.lv && upB.lv > 1, upB);
    await mU.c.close();
    /* SWITCHED OFF: the app as shipped draws no level, sends none and announces none; the switch is one flag and every level rule above still runs behind it */
    {
      const cO = await browser.newContext(PHONE), pO = await cO.newPage(); pO.on('pageerror', (e) => errors.push(String(e)));
      const sent = [];
      await cO.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: big.wo, fx: big.fx, lvs: 1 }))}); } catch (e) {}`);
      await cO.route('https://sched.nikorapullin.workers.dev/**', (r) => { sent.push(r.request().postData() || ''); r.fulfill({ status: 503, body: '{}' }); });
      await pO.goto(`${BASE}/lift/`); await pO.waitForTimeout(2200);
      const off = await pO.evaluate(() => ({ card: !!document.querySelector('#lfLvCard'), banner: !!document.querySelector('.lf-wkdone'), lvs: JSON.parse(localStorage.getItem('lift.v1')).lvs }));
      ok('with levels switched off Home has no level strip and no level-up banner', !off.card && !off.banner, off);
      ok('and no level or boost is sent to friends', sent.every((t) => !/"xl":[1-9]|"xm":[1-9]|"xr":[1-9]/.test(t)), sent.slice(0, 2));
      await cO.close();
    }
    /* friends: the level beside the name, on the board and on their page; an old record with none draws none */
    const dstr = (pat) => pat.repeat(30).slice(0, 30);
    const fr = (code, n, xl, xf, xr, xm) => ({ c: code, n: n, at: NOWL, s: Object.assign({ wo30: 12, sets30: 140, pr30: 3, wk: 3, goal: 4, streak: 5, ow: 0, d: dstr('11011'), last: '2026-12-14', w7: [3, 0, 4, 0, 5, 0, 0], mu: [], r7: [30, 0, 40, 0, 50, 0, 0], v8: [20000, 24000, 18000, 26000, 30000, 25000, 28000, 31000], sk: [], bg: [], wl: [], ac: '#a259ff', ink: '#ffffff' }, xl ? Object.assign({ xl: xl, xf: xf }, xr ? { xr: xr, xm: xm } : {}) : {}) });
    const frs = { on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'You', list: [fr('MAYA2345', 'Maya', 34, 84, 3, 245), fr('SAMX2345', 'Sam', 0, 0), fr('ALEX2345', 'Alex', 12, 40, 5, 300)] };
    const mF = await openLv({ wo: big.wo, fx: big.fx, fr: frs, wait: 900 });
    await mF.pg.evaluate(() => document.querySelector('.lf-bar [data-v="fr"]').click()); await mF.pg.waitForTimeout(1500);
    const board = await mF.pg.evaluate(() => { const g = (n) => { const r = [...document.querySelectorAll('.fr-row')].filter((x) => x.dataset.n === n)[0]; return r ? { has: !!r.querySelector('.fr-em svg'), t: r.querySelector('.fr-em text') ? r.querySelector('.fr-em text').textContent : '', roll: r.querySelector('.fr-roll') ? r.querySelector('.fr-roll').textContent : '', rc: r.querySelector('.fr-roll') ? r.querySelector('.fr-roll').className : '', anim: r.querySelector('.fr-roll') ? getComputedStyle(r.querySelector('.fr-roll'), '::before').animationName : '', box: r.querySelector('.fr-roll') ? (() => { const b = r.querySelector('.fr-roll').getBoundingClientRect(); return [b.x - 14, b.y - 12, b.width + 28, b.height + 24]; })() : null } : null; }; return { maya: g('Maya'), sam: g('Sam'), alex: g('Alex'), me: g('You'), xr: window.__xp.frStats().xr, fw: window.__xp.lfXp().fw, xm: window.__xp.frStats().xm, mult: window.__xp.lfXp().mult, mine: window.__xp.lfXp().lv, st: window.__xp.frStats().xl }; });
    ok('a friend\'s level shows beside their name on the board, and a record with no level shows none', !!board.maya && board.maya.has && board.maya.t === '34' && !!board.sam && !board.sam.has, board);
    const glowOf = await mF.pg.evaluate(() => { const o = {}; [1, 5, 10, 20, 40, 70].forEach((n) => { const d = document.createElement('div'); d.innerHTML = window.__xp.lfEm(n, 40); o[n] = getComputedStyle(d.firstChild).filter || ''; d.firstChild.getAttribute('style'); o[n] = d.firstChild.getAttribute('style') || ''; }); return o; });
    ok('the three top tiers glow in their own colour and the lower three do not', !/drop-shadow/.test(glowOf[1] + glowOf[5] + glowOf[10]) && /drop-shadow/.test(glowOf[20]) && /drop-shadow/.test(glowOf[40]) && /drop-shadow/.test(glowOf[70]) && glowOf[20] !== glowOf[40] && glowOf[40] !== glowOf[70], glowOf);
    ok('two or three weeks ahead in a row: the board writes their boost with a gold glow behind it', !!board.maya && board.maya.roll === '2.5×' && /is-gold/.test(board.maya.rc) && board.maya.anim === 'lfRoll', board.maya);
    ok('four weeks or more: the same figure with a pink glow', !!board.alex && board.alex.roll === '3×' && /is-pink/.test(board.alex.rc) && board.alex.anim === 'lfRoll', board.alex);
    ok('a record with no streak shows no boost, with a level or without one', !!board.me && board.me.roll === '' && !!board.sam && board.sam.roll === '' && board.xr < 2, [board.me, board.sam, board.xr]);
    const hueOf = async (box) => { const png = await mF.pg.screenshot({ clip: { x: Math.max(0, box[0]), y: Math.max(0, box[1]), width: box[2], height: box[3] } }); return mF.pg.evaluate(async (b64) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let gold = 0, pink = 0; for (let i = 0; i < d.length; i += 4) { const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, s = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1)); if (s < .18 || l < .1) continue; let h = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4; h = (h * 60 + 360) % 360; if (h >= 28 && h <= 62) gold++; if (h >= 318 && h <= 352) pink++; } return { gold: gold, pink: pink }; }, png.toString('base64')); };
    const hm = await hueOf(board.maya.box), ha = await hueOf(board.alex.box);
    ok('the glow really is gold behind the two-week boost and pink behind the four-week one', hm.gold > 25 && hm.gold > hm.pink && ha.pink > 25 && ha.pink > ha.gold, [hm, ha]);
    const bR = buildL(S3(3, { front: true })), mR = await openLv({ wo: bR.wo, fx: bR.fx, fr: frs, wait: 900 });
    await mR.pg.evaluate(() => document.querySelector('.lf-bar [data-v="fr"]').click()); await mR.pg.waitForTimeout(1500);
    const own = await mR.pg.evaluate(() => { const r = [...document.querySelectorAll('.fr-row')].filter((x) => x.dataset.n === 'You')[0], q = r && r.querySelector('.fr-roll'); return { xr: window.__xp.frStats().xr, fw: window.__xp.lfXp().fw, xm: window.__xp.frStats().xm, mult: window.__xp.lfXp().mult, roll: q ? q.textContent : '', cls: q ? q.className : '' }; });
    await mR.c.close();
    ok('three weeks ahead: what you send is that streak and your boost, and your own row shows it in gold', own.fw === 3 && own.xr === 3 && own.xm === Math.round(own.mult * 100) && own.roll !== '' && /is-gold/.test(own.cls), own);
    ok('what you send friends is your own streak and boost, worked out from the same rule', board.xr === board.fw && board.xm === Math.round(board.mult * 100), [board.xr, board.fw, board.xm, board.mult]);
    ok('your own row shows your level, and what you send friends is that same level', !!board.me && board.me.t === String(board.mine) && board.st === board.mine, board);
    await mF.pg.evaluate(() => [...document.querySelectorAll('.fr-row')].filter((x) => x.dataset.n === 'Maya')[0].querySelector('.fr-open').click()); await mF.pg.waitForTimeout(1500);
    const prof = await mF.pg.evaluate(() => { const r = document.querySelector('.fr-prof .fr-lvr'); return r ? { t: r.querySelector('b').textContent, w: r.querySelector('.fr-lvb i').style.width } : null; });
    ok('a friend\'s page shows their level and how far they are to the next', !!prof && prof.t === 'Level 34' && prof.w === '84%', prof);
    await mF.c.close();
  }
  /* ── THE FRIENDS ROWS ON A SMALL PHONE: "Training now" shared a column with the badges and broke over four lines */







































  /* ── FRIENDS IS A CARD A PERSON, on request, with this week as seven bars in place of thirty days. A phone's thirty days end on the day it SENT them, so each is checked against a record sent today, on Monday and last week ── */





















  /* ── ONE MESSAGE AT A TIME from the top: training with a friend says several things close together, and they lay on top of each other */





































  /* ── AN EARNED COLOUR IS PLAIN: its blend was painted over every button and pressed choice, with a grey streak through the middle. It is on the swatch and the name, and nowhere else */



































  /* ── TWO THINGS IN THE RIGHT COLOUR: a freeze on the Friends list, and the Progress bar under Solvas ── */

























  /* ── EVERY SCREEN ON EVERY IPHONE: found by walking the whole app at thirteen sizes. Each check is a thing that was drawn over another, cut, or broken in two on a small one ── */






















































  /* ── THE APP COLOUR AND ICON, AND THE PROFILE COLOUR: seven colours dress the app and its icon and are never sent; one bar of hues is what friends see and touches nothing in the app ── */



















































































  /* ── A WORKOUT KEEPS WHAT YOU DID: found by running whole workouts by hand. Every one of these lost something, or put it back wrong. */















































































































  /* ── THE CYCLE SCREENS AGREE: one record, read the same way on every screen of it. The predictions were right; the history, the ring and the words beside them were not always. */
  {
    const ds = (...runs) => { const o = {}; runs.forEach(([a, n]) => { const d0 = Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10)); for (let i = 0; i < n; i++) o[new Date(d0 + i * 864e5).toISOString().slice(0, 10)] = 2; }); return o; };
    const every = (last, len, k, n) => { const o = [], d0 = Date.UTC(+last.slice(0, 4), +last.slice(5, 7) - 1, +last.slice(8, 10)); for (let i = 0; i < k; i++) o.push([new Date(d0 - i * len * 864e5).toISOString().slice(0, 10), n || 5]); return ds(...o); };
    const open = async (cy, o) => {
      o = o || {}; const c = await browser.newContext(Object.assign({ serviceWorkers: 'block' }, PHONE, o.w ? { viewport: { width: o.w, height: 667 } } : {}));
      const seed = Object.assign({ unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul', sex: 'f', cy: Object.assign({ on: 1, pl: 5, cl: 28, d: {}, sx: {} }, cy) }, o.seed || {});
      await c.addInitScript(`(() => { const F = new Date(localStorage.getItem('__at') || '${o.at || '2026-12-15'}T09:00:00').getTime(), R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [F])); } static now() { return F; } }; })()`);
      await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); } catch (e) {} window.__lfNoIntro = 1; window.__lfNoXmas = 1;`);
      await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' }));
      const pg = await c.newPage(); pg.setDefaultTimeout(4000); pg.on('pageerror', (e) => errors.push(String(e)));
      await pg.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__c={S:S,lfCyOpen:lfCyOpen,lfCyStats:lfCyStats,lfCyPhases:lfCyPhases,lfCyTrainLine:lfCyTrainLine,lfCyFill:lfCyFill,lfEzOn:lfEzOn,ymd:ymd,today:today,set page(v){calCyPage=v},set mode(v){calMode=v},lfRenderCal:lfRenderCal};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      const load = async () => { await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(600); await pg.evaluate(() => document.querySelector('.lf-bar [data-v="cal"]').click()); await pg.waitForTimeout(300); await pg.evaluate(() => { __c.mode = 'cycle'; __c.lfRenderCal(); }); await pg.waitForTimeout(500); };
      await load();
      return { c, pg, load, hist: async () => { await pg.evaluate(() => __c.lfCyOpen('hist')); await pg.waitForTimeout(500); return pg.evaluate(() => { const t = (q) => { const e = document.querySelector('#lfCal ' + q); return e ? e.textContent : ''; }; return { sum: t('#lfCySum'), cap: t('.lf-cyc-c'), note: t('.lf-cyc-note'), lock: t('#lfCyLock p') }; }); },
        at: async (d) => { await pg.evaluate((k) => localStorage.setItem('__at', k), d); await load(); } };
    };
    const ring = (pg) => pg.evaluate(() => { const p = [...document.querySelectorAll('#lfCyCard path')], on = (c) => p.map((x, i) => x.classList.contains(c) ? i + 1 : 0).filter(Boolean).join(); return { m: on('is-m'), o: on('is-o'), t: document.querySelector('#lfCyCard .lf-cyring-c').getAttribute('aria-label') }; });

    /* A GAP WHERE A PERIOD WAS NOT LOGGED is left out everywhere, and its own page says so */
    const g = await open({ d: ds(['2026-04-01', 5], ['2026-04-29', 5], ['2026-05-27', 5], ['2026-11-10', 5], ['2026-12-08', 5]) });
    const gr = await g.pg.evaluate(() => document.querySelector('#lfCyHistRow').textContent), gh = await g.hist();
    await g.pg.evaluate(() => { const r = [...document.querySelectorAll('.lf-cyr')].find((x) => /167 days/.test(x.textContent)); if (r) r.click(); }); await g.pg.waitForTimeout(500);
    const gd = await g.pg.evaluate(() => { const c = document.querySelector('#lfCyOne'), k = c.getBoundingClientRect(), i = [...c.querySelectorAll('.lf-cys-s i')].map((x) => x.getBoundingClientRect()); return { t: c.textContent, n: i.length, out: i.filter((r) => r.right > k.right || r.left < k.left || r.bottom > k.bottom).length }; });
    ok('months with nothing logged are not a cycle: the row, the card and the graph all say 28 days, and that gap has no ovulation day', /usually 28 days/.test(gr) && /28 days/.test(gh.sum) && !/167|Varies/.test(gh.sum) && /28 days/.test(gh.cap) && !/Ovulation/.test(gd.t) && /period may be missing/.test(gd.t), { gr, gh, gd: gd.t });
    ok('and every one of its days is drawn inside the card', gd.n === 167 && gd.out === 0, gd); await g.c.close();
    const g3 = await open({ d: ds(['2026-08-04', 5], ['2026-09-01', 5], ['2026-10-27', 5], ['2026-11-24', 5]) }, { w: 320 }), g3h = await g3.hist();
    const g3p = await g3.pg.evaluate(() => { const l = document.querySelector('#lfCyList').getBoundingClientRect(); return { dots: [...document.querySelectorAll('.lf-cys-s i')].filter((x) => x.getBoundingClientRect().right > l.right - 1).length, pills: [...document.querySelectorAll('.lf-cyc .lf-pill')].filter((b) => { const rg = document.createRange(); rg.selectNodeContents(b); const t = rg.getBoundingClientRect(), k = b.getBoundingClientRect(); return t.left < k.left || t.right > k.right; }).length }; });
    ok('one forgotten period does not make the cycle vary, and at 320 its dots and the graph\'s buttons stay inside', !/56|Varies/.test(g3h.sum) && g3p.dots === 0 && g3p.pills === 0, { g3h, g3p }); await g3.c.close();

    /* LONGER THAN USUAL is against her own */
    const l38 = await open({ d: every('2026-12-01', 38, 5) }), h38 = await l38.hist(); await l38.c.close();
    const l45 = await open({ d: ds(['2026-08-04', 5], ['2026-09-01', 5], ['2026-09-29', 5], ['2026-10-27', 5], ['2026-12-08', 5]) }), h45 = await l45.hist(); await l45.c.close();
    ok('38 days every time is not called longer than usual, and one that is unlike her others still is', h38.note === '' && /Steady/.test(h38.sum) && h45.note === 'Longer than usual' && /Last was long/.test(h45.sum), { h38, h45 });

    /* THE RING IS WHAT WAS LOGGED, and the same three days as everywhere else */
    const r1 = await open({ d: every('2026-12-03', 28, 4) }), q1 = await ring(r1.pg); await r1.c.close();
    const r2 = await open({ d: Object.assign(every('2026-11-01', 28, 3), ds(['2026-11-29', 11])) }, { at: '2026-12-14' }), q2 = await ring(r2.pg); await r2.c.close();
    ok('the ring shows three days around ovulation, and a period as long as it was logged', q1.o === '14,15,16' && q1.m === '1,2,3,4,5' && q2.m === '1,2,3,4,5,6,7,8,9,10,11', { q1, q2 });
    /* NO DAY IN TWO PHASES */
    const sh = await open({ cl: 21, pl: 7, d: every('2026-12-08', 21, 4, 7) }), pl = await sh.pg.evaluate(() => [...__c.lfCyPhases().querySelectorAll('.lf-cyp')].map((r) => r.querySelector('b').textContent + ' ' + r.querySelector('.lf-num').textContent)); await sh.c.close();
    ok('in a short cycle no day is in two phases and no phase is listed without days', pl.join() === 'Period Days 1–7,Ovulation Days 8–9,Before your period Days 10–21', pl);

    /* FLYING WEST does not end a period */
    const fw = await open({ op: '2026-12-16', d: Object.assign(every('2026-11-18', 28, 3), { '2026-12-16': 2 }) }, { at: '2026-12-16' });
    await fw.at('2026-12-15'); const f1 = await fw.pg.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).cy.op); await fw.at('2026-12-17'); const f2 = await fw.pg.evaluate(() => ({ op: __c.S.cy.op, t: document.querySelector('#lfCyCard .lf-cyring-c').getAttribute('aria-label') })); await fw.c.close();
    ok('a period started before flying west is still going when the date catches up', f1 === '2026-12-16' && f2.op === '2026-12-16' && /Period, ongoing Day 2/.test(f2.t), { f1, f2 });

    /* THE DAY'S LINE NEVER ARGUES WITH THE WEIGHTS */
    const ez = await open({ d: every('2026-12-03', 28, 4), sx: { '2026-12-15': ['energy'] } }, { seed: { ez: ['2026-12-14'] } }), e1 = await ez.pg.evaluate(() => ({ on: __c.lfEzOn(), l: __c.lfCyTrainLine('2026-12-15') })); await ez.c.close();
    const cb = await open({ d: every('2026-12-03', 28, 4), sx: { '2026-12-15': ['cramps', 'back'] } }), e2 = await cb.pg.evaluate(() => __c.lfCyTrainLine('2026-12-15')); await cb.c.close();
    ok('in an easier week the line says the weights are lighter, never to take the next step; and holding everything allows for lighter', e1.on && e1.l.t === 'Easier week' && /already lighter/.test(e1.l.s) && !/step up|next step|push/i.test(e1.l.s) && /no heavier than last time today/.test(e2.s), { e1, e2 });

    /* TURNED OFF IS NOT DELETED, so it can be deleted from there */
    const del = async (seed) => { const p = await open({ on: 0, d: every('2026-12-03', 28, 2) }, { seed }); const o = await p.pg.evaluate(async () => { document.querySelector('.lf-bar [data-v="you"]').click(); const w = (n) => new Promise((r) => setTimeout(r, n)); await w(300); const r = document.querySelector('#lfRowCycle'), o = { row: !!r }; const b = document.createElement('div'); document.body.appendChild(b); __c.lfCyFill(b); const d = b.querySelector('#lfCyDel'); o.btn = !!d; if (d) d.click(); await w(400); const y = [...document.querySelectorAll('button')].filter((x) => x.textContent.trim() === 'Delete').pop(); if (y) y.click(); await w(400); o.left = !!__c.S.cy && Object.keys(__c.S.cy.d || {}).length; o.after = !!document.querySelector('#lfRowCycle'); return o; }); await p.c.close(); return o; };
    const d1 = await del({}), d2 = await del({ sex: 'm' });
    ok('what was logged can be deleted with tracking off, whatever sex is chosen, and the row goes once there is nothing to delete', d1.row && d1.btn && !d1.left && d2.row && d2.btn && !d2.left && !d2.after, { d1, d2 });

    /* THE WHOLE CARD OF A FOLD IS THE PRESS; and logging just after a period ended says it was added to it */
    const fo = await open({ d: ds(['2026-10-13', 5], ['2026-11-10', 5], ['2026-12-08', 5]) });
    const fp = await fo.pg.evaluate(() => { const c = document.querySelector('#lfCyPh'), b = c.querySelector('button'); c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(), x = r.left + r.width / 2, own = (y) => { const h = document.elementFromPoint(x, y); return h === b || !!h && b.contains(h); }; return { h: r.height, top: own(r.top + 3), bot: own(r.bottom - 3) }; });
    ok('pressing anywhere on the shut Your cycle, part by part card opens it', fp.h > 44 && fp.top && fp.bot, fp);
    await fo.pg.evaluate(() => { const b = document.querySelector('#lfCyLog'); if (b) b.click(); }); await fo.pg.waitForTimeout(500);
    const ft = await fo.pg.evaluate(() => { const t = document.querySelector('.lf-toast'); return t ? t.textContent : ''; });
    ok('a day logged just after a period ended is said to be part of it', /Added to this period, day 8/.test(ft), ft); await fo.c.close();
  }
  /* ── AROUND A WORKOUT: splits, the library, the plans and the week, found by going through them by hand */


















































































































  /* ── EVERY LOG HAS ITS OWN ADVICE: 355 different days once got 18 answers between them, heavy flow read the same whatever came with it, and spotting said nothing */





































































  /* ── A DAY TO REST ON: heavy flow with something else rough is a day the coach says to rest, and says as plainly that you can still train. Offered, never taken. */




































  /* ── PASTE ANYTHING: the AI returns names and figures; the library, the gaps and every number shown are the app's own */













































































  /* ── A WEEK IS JUDGED BY THE GOAL IT HAD, everywhere it is drawn: three weeks of three days on a goal of three, and then the goal goes to five ── */














  /* ── A TAB SLIDING IN NEVER MAKES THE PAGE WIDER: read every frame of the change, on every tab to the right ── */







  /* ── ADD CARDIO OPENS AT THE FOOT OF THE WORKOUT, under the rest bar, and is brought up to where it can be pressed ── */









  /* ── WHAT FINISHING PROMISES IS WHAT THE NEXT SESSION ASKS FOR: the same weight, reps and number of sets, at every volume ── */
















  /* ── TWO TABS, ONE RECORD: a save in one never writes its old copy over what the other logged, changed or deleted ── */
  {
    const W = (i, d) => ({ id: 'w' + i, d, s: new Date(d + 'T18:00:00').getTime(), e: new Date(d + 'T19:00:00').getTime(), n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] });
    const { c, page: A } = await open({ wo: ['2026-10-06', '2026-10-08', '2026-10-13', '2026-10-15', '2026-10-20'].map((d, i) => W(i, d)) });
    const B = await c.newPage(); B.on('pageerror', (e) => errors.push(String(e))); await B.goto(`${BASE}/lift/`); await B.waitForTimeout(600);
    const rec = () => A.evaluate(() => { const s = JSON.parse(localStorage.getItem('lift.v1')); return { ids: s.wo.map((w) => w.id), goal: s.goal, unit: s.unit }; });
    const goalIn = async (p, g) => { await p.bringToFront(); await p.click('.lf-bar [data-v="you"]'); await settle(p); await p.evaluate((g) => document.querySelector(`#lfGoal [data-g="${g}"]`).click(), g); await settle(p); };
    /* a class logged in one tab, only the weekly goal changed in the other */
    await A.bringToFront(); await A.click('.lf-bar [data-v="lib"]'); await settle(A); await A.click('#lfActOpen'); await settle(A);
    await A.locator('.lf-sheet button', { hasText: /^Yoga$/ }).click(); await A.locator('.lf-sheet button', { hasText: /^20$/ }).click(); await A.click('#lfAcGo'); await settle(A);
    const r0 = await rec(); await B.waitForTimeout(300); const seen = await B.evaluate(() => { const c = document.querySelectorAll('#lfCal .lf-cell.is-on').length; document.querySelector('.lf-bar [data-v="cal"]').click(); return new Promise((r) => setTimeout(() => r(document.querySelector('.lf-cell.is-now').classList.contains('is-on')), 500)); });
    await goalIn(B, 5); const r1 = await rec();
    ok('a workout logged in one tab is still there after the other tab saves, and the tab behind already shows it', r0.ids.length === 6 && r1.ids.length === 6 && r1.goal === 5 && seen, [r0, r1, seen]);
    /* the other way round: the first tab saves next, and the goal set in the second stands */
    await A.bringToFront(); await A.click('.lf-bar [data-v="cal"]'); await settle(A); await A.click('.lf-cell[data-d="2026-10-20"]'); await settle(A);
    if (!(await A.locator('#lfWoEdit').count())) { await A.locator('.lf-sheet').last().locator('.lf-list button').first().click(); await settle(A); } await A.click('#lfWoEdit'); await settle(A); await A.click('#lfEdDel'); await settle(A); await A.locator('.lf-sheet').last().locator('.lf-btn', { hasText: /^Delete$/ }).first().click(); await settle(A);
    const r2 = await rec();
    ok('and a change made in the second is kept when the first saves', r2.goal === 5 && r2.ids.length === 5 && !r2.ids.includes('w4'), r2);
    await goalIn(B, 4); const r3 = await rec();
    ok('a workout deleted in one tab is not brought back by the other', r3.goal === 4 && r3.ids.length === 5 && !r3.ids.includes('w4'), r3);
    /* a tab that never heard (frozen in the background) still takes it all in before it writes */
    const C = await c.newPage(); C.on('pageerror', (e) => errors.push(String(e))); await C.addInitScript(`window.addEventListener('storage', (e) => e.stopImmediatePropagation(), true);`); await C.goto(`${BASE}/lift/`); await C.waitForTimeout(600);
    await A.bringToFront(); for (let k = 0; k < 3 && await A.locator('.lf-sheet').count(); k++) { await A.keyboard.press('Escape'); await settle(A); }
    await A.click('.lf-bar [data-v="lib"]'); await settle(A); await A.click('#lfActOpen'); await settle(A); await A.locator('.lf-sheet button', { hasText: /^Boxing$/ }).click(); await A.locator('.lf-sheet button', { hasText: /^20$/ }).click(); await A.click('#lfAcGo'); await settle(A);
    const heard = await C.evaluate(() => document.querySelectorAll('#lfHome').length); await goalIn(C, 2); const r4 = await rec();
    ok('and one that slept through it takes it all in before it saves', heard === 1 && r4.goal === 2 && r4.ids.length === 6 && !r4.ids.includes('w4'), r4);
    await c.close();
  }

  /* ── THE SAME WORKOUT, UP IN TWO TABS and finished in both, is one workout: the fuller of the two ── */














  /* ── PREVIOUS WORKOUTS, opened and closed again and again, lets each list go ── */












  /* ── A TIME IS WRITTEN ONE WAY: a phone set to the 24-hour clock read 17:00 in the week and the month, and 5:00 pm for the same workout everywhere else ── */












  /* ── LAST TIME IS READ WHOLE on the narrowest phone: its weight and its reps ── */











  /* ── A NAME TYPED IN EDIT WORKOUT is the name after the next open: the box stops where the record does ── */









  /* ── A FRIEND WITH A LONG NAME: their page is as wide as the screen, and the name ends in an ellipsis ── */














  /* ── A TITLE AND A FLAIR YOU CHOSE ARE KEPT, whatever their id is called, and so is the refusal of anything that is not one ── */






  /* ── TWO SETS SWIPED AWAY ONE AFTER THE OTHER: the two that were swiped go, whatever the first did to the places of the rest ── */



















  /* ── A PHONE WITH NO ROOM LEFT never costs a workout: Finish lets go of it only once it is on the record ── */
  {
    /* the storage is given a size, and refuses past it the way a full phone does */
    const full = `(() => { const real = Storage.prototype.setItem; window.__cap = Infinity; const size = () => { let n = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); n += k.length + localStorage.getItem(k).length; } return n; }; window.__size = size; Storage.prototype.setItem = function (k, v) { if (this === localStorage && (window.__shut && k === 'lift.v1' || size() - (localStorage.getItem(k) || '').length + String(v).length > window.__cap)) throw new DOMException('full', 'QuotaExceededError'); return real.call(this, k, v); }; })();`;
    const go = async (room) => {
      const { c, page } = await open({}); await c.addInitScript(full); await page.reload(); await page.waitForTimeout(500);
      await page.click('#lfGo'); await settle(page);
      const tick = async () => { const s = page.locator('.lf-session .lf-ex').first().locator('.lf-set:not(.is-hd):not(.is-done)').first(); await s.locator('input').nth(0).fill('60'); await s.locator('input').nth(1).fill('8'); await s.locator('.lf-chk').click(); await page.waitForTimeout(250); };
      await tick(); await tick();
      /* full to the brim, or not even that much for the record */
      await page.evaluate((room) => { if (room) window.__cap = window.__size() + 20; else window.__shut = 1; }, room);
      await page.click('#lfFinHd'); await settle(page); await page.locator('.lf-sheet').last().locator('.lf-btn.is-log').click(); await page.waitForTimeout(900);
      const said = await page.evaluate(() => (document.querySelector('.lf-toast') || {}).textContent || '');
      const now = await page.evaluate(() => ({ wo: JSON.parse(localStorage.getItem('lift.v1')).wo.length, up: document.querySelectorAll('.lf-session').length }));
      await page.reload(); await page.waitForTimeout(700);
      const after = await page.evaluate(() => { const a = JSON.parse(localStorage.getItem('lift.active.v1') || 'null'), s = JSON.parse(localStorage.getItem('lift.v1')); return { act: a ? a.x[0].sets.filter((q) => q.ok).length : 0, wo: s.wo.map((w) => w.x[0].sets.length).join() }; });
      await c.close(); return { said, now, after };
    };
    const none = await go(false), some = await go(true);
    ok('with no room at all, Finish says so and the workout stays open, both ticked sets still there after a reopen', none.after.act === 2 && none.after.wo === '' && none.now.up === 1 && /still here/.test(none.said), none);
    ok('with only the room the workout itself was taking, it is saved', some.after.wo === '2' && some.after.act === 0, some);
  }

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
