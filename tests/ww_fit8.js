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




































  /* ── THE LIGHT FACE IS WHITE AND ITS ACCENT TYPE READS: a sheet is solid, and the accent as words clears 4.5 to 1 on it ── */
  {
    const LT = async (acc) => {
      const c = await browser.newContext(Object.assign({}, PHONE, { colorScheme: 'light' })); await c.addInitScript(freeze('2026-12-22T09:00:00'));
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; try { localStorage.setItem('lift.mode.v1', 'light'); if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', JSON.stringify({ unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, sex: 'm', wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo: [{ id: 'a', d: '2026-12-15', n: 'Legs', s: 1, e: 2, x: [{ id: 'squat', n: 'Squat', sets: [{ w: 60, r: 8 }] }] }] })); } catch (e) {}`);
      await c.route('https://**', (r) => r.fulfill({ status: 503, body: '{}' })); const pg = await c.newPage(); pg.on('pageerror', (e) => errors.push(String(e)));
      await pg.route(/\/lift\/(index\.html)?$/, (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(900);
      const out = await pg.evaluate((hs) => { const lum = (s) => { const v = s.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, i = document.createElement('i'); i.className = 'lf-orig-h'; document.body.appendChild(i); const read = () => +(1.05 / (lum(getComputedStyle(i).color) + .05)).toFixed(2); const o = [read()]; i.parentNode.removeChild(i); return o; });
      await pg.click('#lfPick, button[data-v="lib"]').catch(() => {}); await pg.evaluate(() => { const b = [...document.querySelectorAll('button')].filter((x) => x.offsetParent && /^Edit targets$/.test(x.textContent.trim()))[0]; if (b) b.click(); }); await pg.waitForTimeout(700);
      const sh = await pg.evaluate(() => [...document.querySelectorAll('.lf-sheet')].map((x) => getComputedStyle(x).backgroundColor + ' ' + (getComputedStyle(x).backdropFilter || 'none'))); await c.close(); return { out, sh };
    };
    const l = await LT();
    ok('a sheet on the light page is solid white', l.sh.length > 0 && l.sh.every((x) => x === 'rgb(255, 255, 255) none'), l.sh);
    ok('the app colour reads as words on it', l.out[0] >= 4.5, l.out);
  }
  /* ── A DAY ON THE CALENDAR TAKES A FREEZE: pressing an untrained day the freeze sheet would offer shows Use a freeze with how many are ready; a trained day, a day too far back and a day with none ready do not ── */






















































  /* ── PASTE A WORKOUT FOR TODAY: a session not in the program, read from pasted text, is today's workout all day, starts with its sets, and leaves the program where it was ── */





























  /* ── FOOD NEVER TAKES A ROW: on every state of the Today card it is the small flame beside the card's own button, and with no button it is a small pill at the right, never a bar across ── */



















  /* ── DELETE ALL PROGRAMS: Manage splits can delete every program at once, the one in use included; it warns first, the Undo stays up longer, and Undo puts everything back ── */
























  /* ── CALISTHENICS: a plan with a choice of park or gym and three to five days; its workout is one list of moves with a level and today's one step, the open move showing its sets and the rest under the set; a move whose every set reaches the top moves on a step, and after four steps the next rung is offered ── */





















































































  /* ── LOG A CLASS: Pilates, HIIT and the rest are logged as a kind and minutes, with no sets; it counts toward the week like any workout and reads back as minutes ── */



















  /* ── CARDIO ON ITS OWN, AND ONE CARD FOR ALL OF HOME ── */


















































  /* ── SINGLE SIDE: an exercise done one side at a time logs left and right reps side by side in the same row size; the set keeps both and its reps are the lower of the two ── */












































  /* ── FOOD IS A FLAME BESIDE START: shut it is a round mark that leaves Start the row, the first press grows the word, the second opens FUEL2 ── */
  {
    const o = await open();
    const p = o.page;
    /* FOOD IS HIDDEN BY DEFAULT: nothing on the home screen opens Fuel until LF_FOOD comes back on */
    const hid = await p.evaluate(() => ({ food: !!document.querySelector('#lfFood'), go: !!document.querySelector('#lfGo'), row: !!document.querySelector('.lf-gorow') }));
    ok('Food is hidden for now: no Food button and no row built for it, and Start is still there', !hid.food && !hid.row && hid.go, hid);
    await o.c.addInitScript('window.__lfFood = 1'); await p.reload(); await p.waitForTimeout(1200);
    await p.evaluate(() => { window.__opened = []; window.open = (u) => { window.__opened.push(u); return null; }; });
    const geo = () => p.evaluate(() => { const g = document.querySelector('#lfGo'), f = document.querySelector('#lfFood'); if (!g || !f) return { g: !!g, f: !!f }; const a = g.getBoundingClientRect(), b = f.getBoundingClientRect(), w = f.querySelector('span'); return { g: true, f: true, row: g.parentNode === f.parentNode, top: Math.abs(a.top - b.top) < 1, h: Math.abs(a.height - b.height) < 1, right: b.left > a.right, fw: Math.round(b.width), fh: Math.round(b.height), gw: Math.round(a.width), word: Math.round(w.getBoundingClientRect().width), op: getComputedStyle(w).opacity, sw: document.documentElement.scrollWidth, vw: innerWidth, name: f.getAttribute('aria-label') }; });
    const shut = await geo();
    ok('shut, Food is a round flame beside Start on one row, the same height, at least 44 each way, named for what it opens, with no word drawn', shut.g && shut.f && shut.row && shut.top && shut.h && shut.right && shut.fw >= 44 && shut.fw <= 48 && shut.fh >= 44 && shut.word === 0 && /Solva Food/.test(shut.name || '') && shut.sw <= shut.vw, shut);
    await p.click('#lfFood'); await p.waitForTimeout(500);
    const grown = await geo(); const op1 = await p.evaluate(() => window.__opened.length);
    ok('the first press grows the word out of the flame and Start gives it the room, and nothing opens yet', grown.word > 20 && grown.op === '1' && grown.fw > shut.fw && grown.gw < shut.gw && grown.top && op1 === 0 && grown.sw <= grown.vw, { grown, op1 });
    await p.click('#lfFood'); await p.waitForTimeout(250);
    const op = await p.evaluate(() => window.__opened);
    const after = await geo();
    ok('the second press opens FUEL2 (its page on the web in a browser, where there is no other app to hand over to) and the flame folds back', op.length === 1 && /\/fuel2\/about\/$/.test(op[0]) && after.fw <= 48, { op, after: after.fw });
    await p.click('#lfFood'); await p.waitForTimeout(3900);
    const back = await geo();
    ok('left alone the word folds back by itself', back.word === 0 && back.fw <= 48, back);
    await o.c.close();
    /* in the app the second press waits to see whether FUEL2 came up: the pill says Opening and the flame breathes, then it folds back */
    const n = await open(undefined, undefined, { serviceWorkers: 'block' });
    await n.page.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); tx = tx.replace("if (!LF_NATIVE) { window.open(FU_WEB, '_blank'); return false; }", 'if (false) {}'); r.fulfill({ status: 200, contentType: 'text/html', body: tx }); });
    await n.c.addInitScript('window.__lfFood = 1');
    await n.page.reload(); await n.page.waitForTimeout(600);
    await n.page.evaluate(() => { window.__opened = []; window.open = (u) => { window.__opened.push(u); return null; }; });
    await n.page.click('#lfFood'); await n.page.waitForTimeout(450); await n.page.click('#lfFood'); await n.page.waitForTimeout(300);
    const going = await n.page.evaluate(() => { const f = document.querySelector('#lfFood'); return { going: f.classList.contains('is-going'), txt: f.querySelector('span').textContent, anim: getComputedStyle(f.querySelector('svg')).animationName, opened: window.__opened.length }; });
    await n.page.click('#lfFood'); await n.page.waitForFunction(() => window.__opened.length > 0, null, { timeout: 5000 }).catch(() => {});
    const fell = await n.page.evaluate(() => window.__opened.slice());
    await n.page.waitForTimeout(800);
    const rest = await n.page.evaluate(() => { const f = document.querySelector('#lfFood'); return { going: f.classList.contains('is-going'), open: f.classList.contains('is-open'), txt: f.querySelector('span').textContent }; });
    ok('in the app the second press says Opening with the flame breathing while it waits, a third press mid-wait does nothing more, no app found falls back once, and it folds back to the flame', going.going && going.txt === 'Opening\u2026' && going.anim === 'lfFoodPulse' && going.opened === 0 && fell.length === 1 && /\/fuel2\/about\/$/.test(fell[0]) && !rest.going && !rest.open && rest.txt === 'Food', { going, fell, rest });
    await n.c.close();
  }

  /* ── THE PROGRAM IS NEVER RESHAPED: whatever your muscle targets say, a day starts exactly as written, nothing is added, dropped or moved, and nothing is called recommended ── */





















  /* ── A SWAP IS YOUR OWN CHOICE ── */

















  /* ── THE TWO NEW BARS ── */





















  /* ── THE TWO ROWS ARE THE APP'S OWN UNTIL YOU TOUCH THEM ── */





























  /* ── READING A SPLIT: an exercise it cannot place is made, and a line that offers two is a choice ── */












































  /* ── A SPLIT SETS THE WEEK'S GOAL TO ITS DAYS ── */



















  /* ── SAVING TARGETS SAVES WHAT YOU PUT ── */
  {
    const mine = [['Quads', 18, 18], ['Hamstrings', 9, 9], ['Calves', 15, 15], ['Glutes', 7, 7], ['Chest', 12, 12], ['Back', 12, 16], ['Shoulders', 20, 20]];
    const o = await open({ focus: focus(mine) });
    const p = o.page, saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).focus.filter((f) => !f.a).map((f) => f.m + ':' + f.lo + '-' + f.hi).join(' '));
    await p.click('.lf-bar [data-v="home"]'); await settle(p);
    await p.click('#lfTgEdit'); await settle(p);
    const shown = await p.evaluate(() => [...document.querySelectorAll('#lfZnRows .lf-zr')].map((r) => r.querySelector('.lf-zr-l span').textContent + ':' + r.querySelector('b').textContent).filter((x) => !/Rear|Lower/.test(x)).join(' '));
    ok('the sheet opens on the targets you saved, not on the suggestion', shown === 'Quads:18 Hamstrings:9 Calves:15 Glutes:7 Chest:12 Back:12 Shoulders:20', shown);
    ok('and no Back to the suggestion button is offered before you have touched anything', await p.locator('#lfZnBack').isHidden());
    await p.evaluate(() => { const r = [...document.querySelectorAll('#lfZnRows .lf-zr')].find((x) => /Glutes/.test(x.textContent)); const i = r.querySelector('input'); i.value = 10; i.dispatchEvent(new Event('input', { bubbles: true })); });
    await p.waitForTimeout(200);
    await p.click('#lfZnSave'); await settle(p);
    ok('changing one figure changes that one: the others are as saved, and a range you did not touch is still a range', await saved() === 'Quads:18-18 Hamstrings:9-9 Calves:15-15 Glutes:10-10 Chest:12-12 Back:12-16 Shoulders:20-20', await saved());
    await p.click('#lfTgEdit'); await settle(p);
    await p.click('#lfLsSeg button >> nth=1'); await p.waitForTimeout(200);
    await p.click('#lfZnSave'); await settle(p);
    const z = await saved();
    ok('pressing a volume is the one thing that puts the suggestions over all of them', z !== 'Quads:18-18 Hamstrings:9-9 Calves:15-15 Glutes:10-10 Chest:12-12 Back:12-16 Shoulders:20-20' && /Back:\d+-\d+/.test(z) && !/Back:12-16/.test(z), z);
    await o.c.close();
  }

  /* ── THE MONTH WRAPPED: a story of the month, and the photos it is shared as ── */












































































  /* ── THE PHOTOS: a finished workout as a still picture for a story, in fourteen looks that all say the same things ── */





























































  /* ── STICKERS: a finished workout as a see-through picture for your own story ── */



























































































  /* ── FOUND BY TESTING THE WHOLE APP: a day logged is the day it is, a week keeps the goal it had, and the figures say what happened ── */











































































  /* ── GARMIN: which watch, three steps, and the runs and rides it put into Health land on their days ── */
  {
    const T = (d, h) => new Date(`${d}T${h}:00`).getTime(), RUNS = [{ t: 'running', s: T('2026-12-22', '06:40'), e: T('2026-12-22', '07:12'), m: 32, km: 5.42 }, { t: 'cycling', s: T('2026-12-20', '09:00'), e: T('2026-12-20', '10:30'), m: 90, km: 38 },
      { t: 'running', s: T('2026-12-19', '07:00'), e: T('2026-12-19', '07:31'), m: 31, km: 5 }, { t: 'strength', s: T('2026-12-18', '07:00'), e: T('2026-12-18', '08:00'), m: 60 }, { t: 'running', s: T('2026-12-17', '07:00'), e: T('2026-12-17', '07:03'), m: 3 }];
    const lift1 = { id: 'l1', d: '2026-12-21', s: T('2026-12-21', '07:00'), e: T('2026-12-21', '08:00'), n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }, hand = { id: 'h1', d: '2026-12-19', s: T('2026-12-19', '18:00'), e: T('2026-12-19', '18:30'), n: 'Run', rt: null, x: [], cd: { k: 'run', m: 30 } };
    const go = async (seed, o) => { o = o || {}; const c = await browser.newContext(Object.assign({}, PHONE, o.vp ? { viewport: o.vp } : {})); await c.addInitScript(freeze('2026-12-23T18:00:00'));
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; window.__runs = ${JSON.stringify(o.runs || RUNS)}; window.__calls = []; window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: { caps: () => Promise.resolve({ health: true, group: false, version: '9.9' }), setSnapshot: () => Promise.resolve({}), healthAuth: () => Promise.resolve({ ok: true }), healthReadAuth: (a) => { window.__calls.push(['auth', a]); return Promise.resolve({ ok: true }); }, healthDay: () => Promise.resolve({ ok: true, steps: 9240, stepsAvg: 7900, energy: 610, energyAvg: 520, exercise: 0, exerciseAvg: 0, distance: 6.8, distanceAvg: 5.6, sleep: { total: 441, deep: 78, rem: 96, awake: 18 }${o.nog ? '' : ', garmin: ' + T('2026-12-23', '16:52')} }), healthWorkouts: (a) => { window.__calls.push(['runs', a]); return Promise.resolve({ list: window.__runs }); } } } };
        try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({ unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo: [hand, lift1] }, seed)))}); } catch (e) {}`);
      const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e))); await p.goto(`${BASE}/lift/`); await p.waitForTimeout(700);
      const hit = async (q) => { await p.waitForSelector(q, { state: 'attached', timeout: 5000 }).catch(() => {}); return p.evaluate((q) => { const l = [...document.querySelectorAll(q)], e = l.find((x) => x.offsetParent) || l[0]; if (e) e.click(); return !!e; }, q); };
      return { c, p, hit, st: () => p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1'))), top: () => p.evaluate(() => { const s = [...document.querySelectorAll('.lf-sheet')].pop(); return s ? s.getAttribute('aria-label') : ''; }), seen: () => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))) }; };
    const x = await go({});
    ok('nothing is read from a Garmin until it is set up', !(await x.p.evaluate(() => window.__calls.length)), await x.p.evaluate(() => window.__calls));
    await x.hit('.lf-bar [data-v="you"]'); await x.p.waitForTimeout(350); await x.hit('#lfHealthRow'); await x.p.waitForTimeout(500);
    const pick = await x.p.$$eval('.lf-wcp .lf-wcb', (l) => l.map((e) => e.textContent + ':' + (e.getBoundingClientRect().height >= 44)));
    ok('Apple Health asks which watch you wear', pick.join() === 'Apple Watch:true,Garmin:true,Just my phone:true', pick);
    await x.hit('.lf-wcb[data-w="garmin"]'); await x.p.waitForTimeout(500);
    const setu = await x.p.evaluate(() => ({ n: document.querySelectorAll('.lf-gs-r').length, on: document.querySelector('#lfGsRuns').getAttribute('aria-checked'), fr: !!document.querySelector('#lfGsFr') }));
    ok('Garmin gets three steps and a switch for runs and rides, on; no word about friends while Friends is off', await x.top() === 'Set up Garmin' && setu.n === 3 && setu.on === 'true' && !setu.fr, setu);
    await x.hit('#lfGsGo'); await x.p.waitForTimeout(1100);
    /* the runs themselves are waited for: a busy machine can take longer than any fixed wait */ await x.p.waitForFunction(() => JSON.parse(localStorage.getItem('lift.v1')).wo.some((w) => w.src === 'garmin'), null, { timeout: 15000 }).catch(() => {});
    const s1 = await x.st(), got = s1.wo.filter((w) => w.src === 'garmin').map((w) => [w.d, w.cd.k, w.cd.m, w.cd.km].join(' ')), src = await x.p.textContent('#lfHiSrc');
    ok('Allow asks Health for workouts, and the insights say how far Garmin goes', (await x.p.evaluate(() => window.__calls[0])).join !== undefined && (await x.p.evaluate(() => window.__calls[0][1].workouts)) === true && src === 'Garmin, up to 4:52 pm', src);
    ok('the run and the ride land on their days, in order, with how far', got.join('|') === '2026-12-20 bike 90 38|2026-12-22 run 32 5.42' && s1.wo.map((w) => w.d).join() === '2026-12-19,2026-12-20,2026-12-21,2026-12-22', [got, s1.wo.map((w) => w.d)]);
    ok('one you logged by hand is not added twice, lifting is left out, and neither is three minutes', s1.wo.length === 4, s1.wo.map((w) => w.n + w.d));
    await x.p.evaluate(() => [...document.querySelectorAll('.lf-sheet .lf-x')].pop().click()); await x.p.waitForTimeout(450);
    await x.hit('.lf-bar [data-v="cal"]'); await x.p.waitForTimeout(300); await x.hit('.lf-bar [data-v="lib"]'); await x.p.waitForTimeout(300); await x.hit('#lfPrevOpen'); await x.p.waitForTimeout(500);
    const row = await x.p.$eval('.lf-sheet .lf-li', (e) => e.innerText.replace(/\n+/g, '|')); ok('it reads as cardio from Garmin', /Run\|Tue 22 Dec · 32 min · 5\.4 km\|From Garmin/.test(row), row);
    await x.p.evaluate(() => { const S = JSON.parse(localStorage.getItem('lift.v1')); window.__n = S.wo.length; }); await x.seen(); await x.p.waitForTimeout(350);
    ok('coming back adds nothing twice', (await x.st()).wo.length === 4);
    await x.hit('.lf-sheet .lf-li'); await x.p.waitForTimeout(450); const line = await x.p.evaluate(() => [...document.querySelectorAll('.lf-sheet')].pop().innerText); ok('and its own page says so', /6:40 am · From Garmin/.test(line) && /32 min run, 5\.4 km/i.test(line), line.slice(0, 200));
    await x.c.close();
    /* deleted stays deleted, written again by Garmin or not */
    const dl = await go({ hkr: true, hkw: 'garmin', hkg: T('2026-12-21', '12:00'), hki: { [String(Math.round(T('2026-12-22', '06:40') / 6e4))]: 1 } }, { runs: [Object.assign({}, RUNS[0], { s: RUNS[0].s + 5e4 })] }); await dl.p.waitForTimeout(700);
    ok('a session you deleted is not brought back, even when Garmin writes it again', (await dl.st()).wo.length === 2); await dl.c.close();
    const off = await go({ hkr: true, hkw: 'garmin' }, { nog: 1 }); await off.p.waitForTimeout(500); await off.hit('.lf-bar [data-v="you"]'); await off.p.waitForTimeout(300); await off.hit('#lfHealthRow'); await off.p.waitForTimeout(700);
    ok('with the switch off nothing is asked for, and with nothing sent it says what to do', !(await off.p.evaluate(() => window.__calls.some((q) => q[0] === 'runs'))) && /Nothing from Garmin yet/.test(await off.p.textContent('#lfHiSrc'))); await off.hit('#lfHiW'); await off.p.waitForTimeout(450);
    ok('the watch can be changed later', await off.top() === 'What do you wear?' && await off.p.$eval('.lf-wcb[data-w="garmin"]', (e) => e.getAttribute('aria-current')) === 'true'); await off.c.close();
    const sm = await go({ unit: 'lb' }, { vp: { width: 320, height: 568 } }); await sm.hit('.lf-bar [data-v="you"]'); await sm.p.waitForTimeout(300); await sm.hit('#lfHealthRow'); await sm.p.waitForTimeout(450); await sm.hit('.lf-wcb[data-w="garmin"]'); await sm.p.waitForTimeout(500);
    const wide = await sm.p.evaluate(() => [...document.querySelectorAll('.lf-gs *')].filter((e) => e.getBoundingClientRect().right > 321).length); await sm.hit('#lfGsGo'); await sm.p.waitForTimeout(900);
    const mi = (await sm.st()).wo.filter((w) => w.src).length; await sm.p.evaluate(() => [...document.querySelectorAll('.lf-sheet .lf-x')].pop().click()); await sm.p.waitForTimeout(400); await sm.hit('.lf-bar [data-v="lib"]'); await sm.p.waitForTimeout(400); await sm.hit('#lfPrevOpen'); await sm.p.waitForTimeout(450);
    ok('at 320 the steps fit, and in pounds the distance is in miles', !wide && mi === 2 && /3\.4 mi/.test(await sm.p.$eval('.lf-sheet .lf-li', (e) => e.innerText)), [wide, mi]); await sm.c.close();
  }

  /* ── THE CYCLE FROM HOME: started and ended in one press, spotting that moves nothing, mild and strong, and a word the day before ── */































































  /* ── DESCRIBE YOUR SPLIT: a sentence is read by the AI into facts, the split is built here, and it can always be picked by hand */
















































































  /* ── THE MAKER'S PAGE: six totals, on one phone ── */


















  /* ── THE WEEK SHARED: the weekly review as the same eight photos ── */






















  /* ── THE FIGHT NAMES: fifteen titles, each earned by a challenge of its own, each with its own motion, and a flair that plays with the name and comes with it ── */






































  /* ── A MUSCLE'S PAGE: press a muscle and it opens on its status; Stats, top right, opens the parts doing the work ── */


















































  /* ── THE VOLUME CHECK: every muscle is judged against its own range, worked out, never a fixed line of text ── */







































































































  /* ── THE BADGE SHELF IS OPEN: every collection is open to begin with, and only the ones you put away stay away ── */

















  /* ── THE REST ALERT DIES WITH THE WORKOUT, and a friend training is said and joinable ── */
  {
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-10-30T18:00:00'));
    await c.addInitScript(`window.__lfNoIntro = 1; window.__ends = 0; window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: { caps: () => Promise.resolve({ health: false, group: false, version: '9.9' }), setSnapshot: () => Promise.resolve({}), startRest: () => Promise.resolve({}), endRest: () => { window.__ends++; return Promise.resolve({}); }, keepAwake: () => Promise.resolve({}), haptic: () => Promise.resolve({}), duck: () => Promise.resolve({}), watchAct: () => Promise.resolve({}), idleSet: (a) => { (window.__idle = window.__idle || []).push(a); return Promise.resolve({}); }, idleClear: () => { window.__idleClr = (window.__idleClr || 0) + 1; return Promise.resolve({}); } } } }; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' }))}); } catch (e) {}`);
    await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 200, body: '{}', contentType: 'application/json' }));
    const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e)));
    await p.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__ft={lfRkSt:lfRkSt,lfAddEx:lfAddEx,lfPaintSession:lfPaintSession,lfRkAll:lfRkAll,lfRkCtx:lfRkCtx,lfAppearance:lfAppearance,lfTick:lfTick,S:S,lfTgWatch:lfTgWatch,lfMuscleSets:lfMuscleSets,lfEffM:lfEffM,exById:exById,monday:monday,today:today,addDays:addDays,lfLockStop:lfLockStop,lfStart:lfStart,lfSaveAct:lfSaveAct,lfIdleCheck:lfIdleCheck,lfOkCount:lfOkCount,lfFinish:lfFinish,frSyncNow:frSyncNow,frJoin:frJoin,FRS:FRS,EXERCISES:EXERCISES,get act(){return act},set act(v){act=v}};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
    await p.goto(`${BASE}/lift/`); await p.waitForTimeout(3200);
    ok('a phone opened with no workout clears whatever rest alert it was left holding', await p.evaluate(() => window.__ends) >= 1);
    const r = await p.evaluate(async () => {
      const T = window.__ft, o = {}, now = Date.now();
      /* the page was reloaded mid-rest, so it no longer knows it started one: ending the workout must still cancel the phone's alert */
      T.lfStart(null); T.act = null; window.__ends = 0; T.lfLockStop(); o.endedAfterWorkout = window.__ends;
      T.lfStart(null); window.__ends = 0; T.lfLockStop(); o.notWhileTraining = window.__ends; T.act = null;
      /* friends: said once for each, on any screen, again for a new workout, and joinable */
      T.FRS.on = true; T.FRS.list = [{ c: 'AAAA1111', n: 'Sam', s: { lv: now - 60000, lx: now + 80000 } }, { c: 'BBBB2222', n: 'Alex', s: { lv: 0, lx: 0 } }];
      const say = () => [...document.querySelectorAll('.lf-wkdone')].map((x) => x.textContent);
      T.frSyncNow(); o.idle = say().length;
      T.lfStart(null); T.frSyncNow(); o.first = say(); T.frSyncNow(); o.again = say().length;
      T.FRS.list[1].s = { lv: now - 1000, lx: now + 80000 }; T.frSyncNow(); o.secondNow = say().length; await new Promise((res) => setTimeout(res, 2100)); o.second = say();
      T.act = null; T.frSyncNow();
      /* not training: a friend who starts is announced, one already going is not, and pressing it is the way in */
      document.querySelectorAll('.lf-wkdone').forEach((x) => x.remove());
      T.FRS.list.push({ c: 'CCCC3333', n: 'Casey', s: { lv: 0, lx: 0 } }); T.frSyncNow(); o.quiet = say().length;
      T.FRS.list[2].s = { lv: Date.now() - 500, lx: Date.now() + 80000 }; T.frSyncNow(); o.started = say(); T.frSyncNow(); o.startedOnce = say().length;
      const bn = document.querySelector('.lf-wkdone'); o.pressable = !!bn && getComputedStyle(bn).pointerEvents === 'auto';
      const bench = T.EXERCISES.filter((e) => /bench/i.test(e.n))[0];
      T.frJoin({ c: 'AAAA1111', n: 'Sam' }, { lv: now, cur: { n: 'Push day', x: [{ n: bench.n, d: [[60, 8, 0]], l: 2, c: 1 }, { n: 'Not a real exercise', d: [], l: 3 }] } }, null);
      o.joined = T.act && { n: T.act.n, x: T.act.x.map((e) => e.n + ':' + e.sets.length), w: T.act.x.map((e) => e.sets.map((s) => s.w + '/' + s.r + '/' + s.ok).join()).join() };
      return o;
    });
    ok('ending a workout cancels the phone\'s rest alert even if the page forgot it started one', r.endedAfterWorkout >= 1, r);
    ok('and a workout still going is not interrupted by it', r.notWhileTraining === 0, r);
    ok('a friend already training is announced when you start, and nothing is said while you are not training', r.idle === 0 && r.first.length === 1 && /Sam is training too/.test(r.first[0]), r);
    ok('the same friend is not announced twice, a second one who starts is, once the first has been read', r.again === 1 && r.secondNow === 1 && r.second.length === 1 && /Alex is training too/.test(r.second[0]), r);
    ok('a friend who starts while you are not training is announced once, and the banner can be pressed; one already going is not', r.quiet === 0 && r.started.length === 1 && /Casey just started training/.test(r.started[0]) && r.startedOnce === 1 && r.pressable, r);
    ok('joining starts a workout with ALL their exercises and set counts (one you do not have is made), and none of their weights', r.joined && r.joined.n === 'Push day' && JSON.stringify(r.joined.x) === '["Barbell bench press:3","Not a real exercise:3"]' && /^(\/\/0,){5}\/\/0$/.test(r.joined.w), r.joined);
    /* A WEEKLY SET TARGET MET DURING A WORKOUT SAYS SO ONCE */
    const tg = await p.evaluate(async () => {
      const T = window.__ft, o = {}; const e = T.act.x[0], M = T.lfEffM(T.exById(e.id));
      const got = () => { const m = T.monday(T.today()); return T.lfMuscleSets(m, T.addDays(m, 6))[M] || 0; };
      const toast = () => { const t = document.querySelector('.lf-tgn'); return t ? t.textContent : ''; };
      document.querySelectorAll('.lf-tgn').forEach((t) => t.remove());
      e.sets.forEach((q) => { q.w = 50; q.r = 8; q.ok = 0; }); T.S.tgd = null;
      T.S.focus = [{ m: M, lo: got() + 2, hi: got() + 6, p: 1 }]; T.lfTgWatch();
      e.sets[0].ok = 1; T.lfTgWatch(); o.below = toast();
      e.sets[1].ok = 1; T.lfTgWatch(); o.met = toast(); o.tick = !!document.querySelector('.lf-tgn .lf-tgn-r') && !document.querySelector('.lf-toast .lf-tgck');
      document.querySelectorAll('.lf-tgn').forEach((t) => t.remove());
      e.sets[1].ok = 0; T.lfTgWatch(); e.sets[1].ok = 1; T.lfTgWatch(); o.again = toast();
      e.sets[2].ok = 1; T.lfTgWatch(); o.past = toast(); o.M = M; o.saved = JSON.stringify(T.S.tgd.m);
      e.sets.forEach((q) => { q.ok = 0; }); T.lfTgWatch(); return o;
    });
    ok('a target not yet met says nothing, and the set that meets it says so in a card at the top with its muscle and the sets', tg.below === '' && /WEEKLY TARGET HIT/.test(tg.met) && tg.met.indexOf(tg.M) > 0 && tg.tick, tg);
    ok('unticking and ticking again, or going past it, does not say it twice', tg.again === '' && tg.past === '' && tg.saved === JSON.stringify({ [tg.M]: 1 }), tg);
    /* A SET ONLY ONE EXERCISE OF A SUPERSET HAS can be taken out, with an Undo, and nothing else can */
    const sx = await p.evaluate(async () => {
      const T = window.__ft, o = {}, a = T.act, e0 = a.x[0]; T.lfAddEx('dbcurl'); const e1 = a.x[a.x.length - 1];
      e0.ss = e1.ss = 'sx'; e1.sets = e1.sets.slice(0, 3); while (e0.sets.length < 4) e0.sets.push({ w: '', r: '', ok: 0 });
      const wait = (n) => new Promise((r) => setTimeout(r, n)), n0 = e0.sets.length;
      T.lfPaintSession(); await wait(300); const card = document.querySelector('.lf-ex.is-ssc'); if (card && card.classList.contains('is-fold')) { card.click(); await wait(500); }
      o.xr = document.querySelectorAll('.lf-ssr-x').length; o.rounds = document.querySelectorAll('.lf-ssr').length;
      const rd = document.querySelector('.lf-ssr-x') && document.querySelector('.lf-ssr-x').closest('.lf-ssr');
      if (rd) { const r = rd.getBoundingClientRect(), y = r.top + r.height / 2, ev = (t, x) => rd.dispatchEvent(new PointerEvent(t, { pointerId: 7, clientX: x, clientY: y, button: 0, bubbles: true }));
        ev('pointerdown', r.right - 40); [-30, -80, -160, -240].forEach((d) => ev('pointermove', r.right - 40 + d)); ev('pointerup', r.right - 280); await wait(900); }
      o.after = T.act.x[0].sets.length; o.xrAfter = document.querySelectorAll('.lf-ssr-x').length;
      const un = [...document.querySelectorAll('.lf-toast button')].find((b) => /Undo/.test(b.textContent)); if (un) { un.click(); await wait(300); }
      /* Undo puts back a copy of the whole workout, so the exercises are read again */
      o.undone = T.act.x[0].sets.length; o.n0 = n0;
      const cur = T.act; cur.x[0].sets.length = 3; delete cur.x[0].ss; cur.x.pop(); T.lfPaintSession(); await wait(200); return o;
    });
    ok('a superset round only one exercise has is swiped away like any set, and Undo puts it back', sx.xr === 1 && sx.rounds === 4 && sx.after === sx.n0 - 1 && sx.xrAfter === 0 && sx.undone === sx.n0, sx);
    /* TITLES AND FLAIRS ARE HIDDEN, NOT DELETED: no Title or Flair row in Appearance, nothing earned in them counted as new, nothing sent to a friend and nothing drawn beside a name, while what you chose and earned stays saved exactly as it was. */
    const tfh = await p.evaluate(async () => {
      const T = window.__ft, o = {}, wait = (n) => new Promise((r) => setTimeout(r, n));
      const had = { ti: T.S.ti, fl: T.S.fl }; T.S.ti = 'rookie'; T.S.fl = 'flame';
      const c = T.lfRkCtx(); o.kinds = [...new Set(T.lfRkAll(c).map((k) => k.split(':')[0]))].join(','); o.every = [...new Set(T.lfRkAll(c, true).map((k) => k.split(':')[0]))].sort().join(',');
      o.sent = JSON.stringify(T.lfRkSt());
      const row = T.lfAppearance(); document.body.appendChild(row); row.click(); await wait(700);
      o.rows = document.querySelectorAll('.rk-set').length; o.flair = document.querySelectorAll('.lf-fl').length; o.title = [...document.querySelectorAll('.fr-ti')].filter((x) => x.textContent.trim() || x.firstChild).length;
      o.pills = document.querySelectorAll('.rk-set .lf-nkp').length;
      [...document.querySelectorAll('.lf-sheet')].pop().querySelector('.lf-x').click(); await wait(500); row.remove();
      o.kept = T.S.ti === 'rookie' && T.S.fl === 'flame'; T.S.ti = had.ti; T.S.fl = had.fl; if (had.ti === undefined) delete T.S.ti; if (had.fl === undefined) delete T.S.fl;
      return o;
    });
    ok('Appearance has no Title or Flair row, and nothing is drawn beside a name', tfh.rows === 0 && tfh.flair === 0 && tfh.title === 0 && tfh.pills === 0, tfh);
    ok('titles and flairs earned are not counted as new, but the seen-list still holds them so they do not all arrive as news if they come back', /^(fm)?$/.test(tfh.kinds) && /ti/.test(tfh.every), tfh);
    ok('nothing about them is sent to a friend, and what you chose stays saved', tfh.sent === '{}' && tfh.kept, tfh);
    /* FINISH ASKS WHEN SETS ARE LEFT: the join above left a workout open with unticked sets */
    await p.waitForTimeout(600);
    /* Finish is in the header menu now, not at the foot of the list */
    ok('the list ends with no Finish or Discard button, and the header has a Finish pill with a word on it and no dots', await p.evaluate(() => !document.querySelector('.lf-ss-end') && !document.querySelector('#lfFinish') && !document.querySelector('#lfEndMenu') && !document.querySelector('.lf-ss-more') && document.querySelector('#lfFinHd').textContent.trim() === 'Finish'));
    const fit = await p.evaluate(() => { const f = document.querySelector('#lfFinHd').getBoundingClientRect(), nm = document.querySelector('.lf-ss-name').getBoundingClientRect(), hd = document.querySelector('.lf-ss-hd').getBoundingClientRect(), cards = [...document.querySelectorAll('.lf-session .lf-sh-bd > *')].map((x) => x.getBoundingClientRect()).filter((r) => r.width > 200), tm = document.querySelector('#lfClock').getBoundingClientRect(); const right = Math.max.apply(null, cards.map((r) => r.right)); return { fTop: f.top, fH: f.height, fMid: f.top + f.height / 2, nMid: nm.top + nm.height / 2, tMid: tm.top + tm.height / 2, fRight: f.right, cardsRight: right, nameW: nm.width, hdRight: hd.right, sw: document.documentElement.scrollWidth, iw: innerWidth }; });
    ok('the pill is centred on the header row with the name and the clock, and ends exactly where the cards below end', Math.abs(fit.fMid - fit.nMid) <= 1 && Math.abs(fit.fMid - fit.tMid) <= 1.5 && Math.abs(fit.fRight - fit.cardsRight) <= 1.5 && fit.fH >= 24 && fit.fH <= 28, fit);
    ok('and the name keeps room beside it, with nothing scrolling sideways', fit.nameW >= 80 && fit.sw <= fit.iw, fit);
    await p.click('#lfFinHd'); await p.waitForTimeout(400);
    const endSheet = await p.evaluate(() => { const sh = [...document.querySelectorAll('.lf-sheet')].pop(); return { txt: sh.textContent, btns: [...sh.querySelectorAll('button')].map((b) => b.textContent.trim()).filter(Boolean) }; });
    ok('the pill opens one sheet with Finish and Discard workout side by side and no Keep going, and says how many sets are not ticked', /Finish this workout\?/.test(endSheet.txt) && /6 sets are not ticked/.test(endSheet.txt) && ['Finish', 'Discard workout'].every((x) => endSheet.btns.indexOf(x) >= 0) && endSheet.btns.indexOf('Keep going') < 0 && await p.evaluate(() => !!window.__ft.act), endSheet);
    await p.getByRole('button', { name: 'Discard workout', exact: true }).click(); await p.waitForTimeout(500);
    ok('Discard asks again before anything goes, and Keep it leaves the workout', await p.evaluate(() => /Discard this workout\?/.test([...document.querySelectorAll('.lf-sheet')].pop().textContent) && !!window.__ft.act));
    await p.getByRole('button', { name: 'Keep it', exact: true }).click(); await p.waitForTimeout(500);
    await p.click('#lfFinHd'); await p.waitForTimeout(400);
    await p.locator('.lf-sheet.is-up:not(.lf-session) button[aria-label="Close"]').last().click(); await p.waitForTimeout(500);
    ok('the X puts the sheet away and leaves the workout going', await p.evaluate(() => !!window.__ft.act && !document.querySelector('.lf-sheet.is-up:not(.lf-session)')));
    await p.evaluate(() => { const T = window.__ft; T.act.x.forEach((e) => e.sets.forEach((q) => { q.w = 50; q.r = 8; q.ok = 1; })); T.lfTick(); });
    await p.waitForTimeout(500);
    await p.click('#lfFinishBar'); await p.waitForTimeout(900);
    ok('with every set ticked Finish workout goes straight through, no question', await p.evaluate(() => !window.__ft.act) && await p.locator('#lfFin').count() === 1);
    await c.close();
  }

  /* ── A FORGOTTEN WORKOUT FINISHES ITSELF, on a page of its own ── */






























































  /* ── A SECOND WORKOUT IN A DAY IS NOT ANOTHER DAY: the weekly goal counts the days you trained ── */
















  /* ── LET IT COMPOUND FIRST: no change figure against a month with next to nothing in it ── */



















  /* ── A SPLIT AND THE WEEKLY TARGETS AGREE: a split with its own sets asks before it rewrites custom targets ── */































  /* ── HOW YOU LIFT THEM: Heavy, Standard or Volume in the targets sheet, a day of the split shown as it would start, each lift tagged Heavy or Light, and the choice carried into the workout ── */




















































































  /* ── RESUME A WORKOUT: for thirty minutes after finishing, Home's card offers Resume in Second session's place, and finishing it again saves it in its place ── */





































  /* ── TRAINING NOW ENDS WHEN THE WORKOUT WOULD: friends stop seeing you as training an hour after your last ticked set, the moment a forgotten workout finishes itself ── */



































  /* CHRISTMAS LIGHTS: the first to the twenty-fifth of December only, ambient and slow. It is the phone's own date that decides, so it ends by itself. */
















































  /* THE CHRISTMAS MEDALS (stickers until they were rebuilt in 3D), THE HOLIDAY TITLE AND THE COLOURS: earned from the log in December (the first to the twenty-fifth, any year), kept after, and each one reacts to a tap in a way of its own. */
  {
    const hooks = 'window.__xt={get S(){return S},lfXmEarn:lfXmEarn,lfXmEarnKeys:lfXmEarnKeys,lfThemeOk:lfThemeOk,THEMES:THEMES,lfRkCtx:lfRkCtx,lfRkOk:lfRkOk,lfStart:lfStart,lfAddEx:lfAddEx,lfFinish:lfFinish,ev:function(q){return eval(q)},frStats:frStats,lfShowSk:lfShowSk,lfSkToggle:lfSkToggle,frStickers:frStickers,lfShow:lfShow,lfBadges:lfBadges,lfWidgetRestStart:lfWidgetRestStart,lfTitleEl:lfTitleEl,RK_TC:RK_TC,RK:RK,LF_NX:LF_NX,LF_TX:LF_TX,lfRkFc:lfRkFc,LF_STK:LF_STK,EXERCISES:EXERCISES,get act(){return act}};';
    async function openX(seed, at, ctxo) {
      const xinit = ctxo && ctxo.init, cx = Object.assign({}, ctxo || {}); delete cx.init;
      const c = await browser.newContext(Object.assign({}, PHONE, cx));
      seed = Object.assign({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' }, seed || {});
      await c.addInitScript(freeze(at || '2026-12-10T09:00:00'));
      if (xinit) await c.addInitScript(xinit);
      await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); } catch (e) {} window.__lfNoIntro = 1;`);
      await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
      const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
      await page.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + hooks + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      await page.goto(`${BASE}/lift/`); await page.waitForTimeout(700);
      return { c, page };
    }
    const wo = (d, id, sets) => ({ d, s: Date.parse(d + 'T08:00:00'), e: Date.parse(d + 'T09:00:00'), n: 'Push', x: [{ id, n: id, sets: sets || [{ w: 40, r: 10 }] }] });
    const earned = (page) => page.evaluate(() => window.__xt.lfXmEarnKeys().sort().join(','));
    /* a December that earns everything: ten days in a row, Christmas Eve and Day, a hundred sets, and records on three days */
    const days = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'].map((d) => '2026-12-' + d);
    const rich = { wo: [wo('2026-11-10', 'xm-pr', [{ w: 40, r: 10 }]), wo('2026-11-15', 'xm-pr', [{ w: 40, r: 10 }]), wo('2026-11-20', 'xm-pr', [{ w: 40, r: 10 }])].concat(days.map((d, i) => i === 0 ? wo(d, 'xm-vol', Array.from({ length: 100 }, () => ({ w: 20, r: 10 }))) : i === 2 ? wo(d, 'xm-pr', [{ w: 50, r: 8 }]) : i === 5 ? wo(d, 'xm-pr', [{ w: 55, r: 8 }]) : i === 8 ? wo(d, 'xm-pr', [{ w: 60, r: 8 }]) : wo(d, 'xm-x', [{ w: 20, r: 10 }])), [wo('2026-12-24', 'xm-x'), wo('2026-12-25', 'xm-x')]) };
    const all11 = 'bauble,bell,candycane,gift,gingerbread,hat,snowflake,star,stocking,tree,wreath';
    const a = await openX(rich, '2026-10-30T18:00:00');
    const ek = await earned(a.page);
    ok('a full December earns all eleven Christmas medals', ek === all11, ek);
    ok('and they are still there in October: earned once, kept', (await a.page.evaluate(() => window.__xt.lfXmEarnKeys().length)) === 11);
    const th = await a.page.evaluate(() => { const T = window.__xt; return { ok: T.THEMES.map((t, i) => [t.n, T.lfThemeOk(1200 + i)]).filter((x, i) => i >= 10), title: T.lfRkOk('ti', 'jolly'), n: T.THEMES.length }; });
    ok('with every medal, the twelve Christmas colours open, Yuletide included, and so does the holiday title', th.ok.length === 12 && th.ok.every((x) => x[1]) && th.title, th);
    await a.c.close();
    const b = await openX({ wo: [wo('2026-12-01', 'xm-x'), wo('2026-12-02', 'xm-x')] });
    const eb = await earned(b.page);
    ok('two days in December earn the tree and nothing else: not Gingerbread (three days), not Bell (three in a row)', eb === 'tree', eb);
    const tb = await b.page.evaluate(() => { const T = window.__xt; return { holly: T.lfThemeOk(1210), cran: T.lfThemeOk(1211), yule: T.lfThemeOk(1215), jolly: T.lfRkOk('ti', 'jolly'), n: T.lfRkCtx().xm }; });
    ok('so Holly is open, Cranberry and Yuletide are not, and Jolly Lifter needs three medals', tb.holly && !tb.cran && !tb.yule && !tb.jolly && tb.n === 1, tb);
    await b.c.close();
    for (const [seed, label] of [[{ wo: [wo('2026-11-30', 'xm-x'), wo('2026-12-26', 'xm-x')] }, 'the day before and the day after'], [{ wo: [wo('2025-12-03', 'xm-x')] }, 'last December, seen in October']]) {
      const o = await openX(seed, '2026-10-30T18:00:00'); const k = await earned(o.page);
      ok(label.startsWith('last') ? 'a December from another year counts: ' + label : 'workouts outside the first to the twenty-fifth earn nothing: ' + label, label.startsWith('last') ? k === 'tree' : k === '', k);
      await o.c.close();
    }
    /* THE SHELF, on You: earned ones lit with a New mark, the rest dark with how to earn them */
    const sh = await openX({ wo: [wo('2026-12-01', 'xm-x'), wo('2026-12-02', 'xm-x'), wo('2026-12-03', 'xm-x')] });
    await sh.page.click('.lf-bar [data-v="you"]'); await sh.page.waitForTimeout(500);
    const row = await sh.page.evaluate(() => { const r = document.querySelector('#lfBadges'); return { old: !!document.querySelector('#lfStk'), nk: !!r.querySelector('.lf-nkp') }; });
    ok('the medals have no row of their own on You: they are in Badges, which carries the New mark', !row.old && row.nk, row);
    await sh.page.locator('#lfBadges').click(); await sh.page.waitForTimeout(800);
    const shelf = await sh.page.evaluate(() => ({ tiles: document.querySelectorAll('#lfBgfest .lf-bdi.is-xm').length, dark: [...document.querySelectorAll('#lfBgfest .lf-bdi.is-xm')].filter((x) => !x.dataset.r).length, pills: document.querySelectorAll('#lfBgfest .lf-bdi.is-xm > .lf-nkp').length, pics: [...document.querySelectorAll('#lfBgfest .lf-bdi.is-xm .lf-coin > img')].map((i) => i.getAttribute('src').split('?')[0]), how: [...document.querySelectorAll('#lfBgfest .lf-bdi.is-xm:not([data-r]) span')].slice(0, 2).map((x) => x.textContent), prog: [...document.querySelectorAll('#lfBgfest .lf-bdi.is-xm em')].map((x) => x.parentNode.dataset.id + ' ' + x.textContent).join(), clear: !!document.querySelector('.lf-nkc') }));
    ok('in December the grey ones you count towards say how far along you are', shelf.prog === 'bauble 3 of 5,gift 3 of 10,star 3 of 100,snowflake 0 of 3', shelf.prog);
    ok('the shelf is eleven medals, each its own picture: the ones you hold marked New, the rest in grey with how to earn them', shelf.tiles === 11 && shelf.dark > 0 && shelf.pills === 11 - shelf.dark && shelf.pills >= 3 && new Set(shelf.pics).size === 11 && shelf.pics.filter((x) => /^bd\/xm[a-z]+-l\.webp$/.test(x)).length === shelf.dark && shelf.how.every((t) => t.length > 8) && shelf.clear, shelf);
    const view = () => sh.page.evaluate(() => { const q = (s) => (document.querySelector('.lf-cv ' + s) || {}).textContent; return { k: q('.lf-cv-k'), n: q('.lf-cv-n'), p: q('p'), d: q('.lf-cv-d'), eq: !!document.querySelector('#lfSkEq'), show: !!document.querySelector('#lfShowBtn'), pill: !!document.querySelector('#lfBgfest .lf-bdi.is-xm[data-id="tree"] > .lf-nkp') }; });
    await sh.page.locator('#lfBgfest .lf-bdi.is-xm:not([data-r]) .lf-coin').first().click(); await sh.page.waitForTimeout(600); const lk = await view();
    ok('pressing a grey one opens it, says how to earn it, and offers nothing', /Not yet earned/.test(lk.k) && /December|Christmas/.test(lk.p) && !lk.eq && !lk.show, lk);
    await sh.page.evaluate(() => document.querySelector('.lf-cv-x').click()); await sh.page.waitForTimeout(500);
    await sh.page.locator('#lfBgfest .lf-bdi.is-xm[data-id="tree"] .lf-coin').click(); await sh.page.waitForTimeout(900); const vw = await view();
    ok('opening one you hold takes its New mark off and says what it was for and when', vw.k === 'Christmas medal' && vw.n === 'Christmas Tree' && /December\.$/.test(vw.p) && /^Earned \d+ December \d{4}$/.test(vw.d) && !vw.pill && vw.eq && !vw.show, vw);
    const cap = await sh.page.evaluate(() => [...document.querySelectorAll('#lfBgfest .lf-bdi.is-xm')].map((t) => (t.dataset.r ? 'won ' : 'to win ') + t.querySelector('span').textContent));
    ok('every tile says something beneath it: the day it was won, or how to win it', cap.length === 11 && cap.every((x) => /^won \d+ Dec$|^to win .*(December|Christmas)/.test(x)), cap);
    /* with no finger at all: the page has a name, the focus stays in it, and Enter taps the medal */
    const kb = await sh.page.evaluate(() => { const v = document.querySelector('.lf-cv'), s = v.querySelector('.lf-cv-stage'); return { name: v.getAttribute('aria-label'), held: v.contains(document.activeElement), stage: s.getAttribute('role') + '|' + s.getAttribute('aria-label'), tier: !!v.querySelector('.lf-cv-tier') }; }), where = [];
    for (let i = 0; i < 5; i++) { await sh.page.keyboard.press('Tab'); where.push(await sh.page.evaluate(() => { const a = document.activeElement; return a.closest('.lf-cv') ? a.id || a.className.split(' ')[0] : 'OUT'; })); }
    ok('a medal\'s page has a name, keeps the focus going round inside it, and offers the medal itself to press', kb.name === 'Christmas Tree' && kb.held && kb.stage === 'button|Christmas Tree. Tap it' && !kb.tier && where.join() === 'lf-cv-x,lf-cv-stage,lfSkEq,lf-cv-x,lf-cv-stage', { kb, where });
    await sh.page.evaluate(() => document.querySelector('.lf-cv-x').click()); await sh.page.waitForTimeout(500);
    ok('and leaving it gives the focus back to the medal it came from', await sh.page.evaluate(() => !!document.activeElement.closest('#lfBgfest .lf-bdi.is-xm[data-id="tree"]')));
    await sh.page.locator('#lfBgfest .lf-bdi.is-xm[data-id="tree"] .lf-coin').click(); await sh.page.waitForTimeout(500);
    await sh.page.keyboard.press('Escape'); await sh.page.waitForTimeout(500);
    ok('Escape puts the pop-up away', await sh.page.evaluate(() => !document.querySelector('.lf-cv') && !document.body.classList.contains('lf-lock')));
    await sh.c.close();
    /* EVERY ONE IS A SOLID THING THAT REACTS IN ITS OWN WAY: built without a picture, so no graphics card is needed. deep is how far back it goes for its width */
    const fxp = await openX({}, '2026-10-30T18:00:00');
    const sig = await fxp.page.evaluate(async () => {
      const E = window.__xt.ev; await E('bdThree()'); const T3 = E('BD3');
      const snap = (g) => { const o = []; g.traverse((m) => { o.push(...m.position.toArray(), ...m.rotation.toArray().slice(0, 3), m.scale.x, m.scale.y); if (m.isPoints) o.push(...[...m.geometry.attributes.position.array].slice(0, 60)); if (m.material && m.material.emissiveIntensity !== undefined && m.material.emissive) o.push(m.material.emissive.r, m.material.emissive.g); }); return o; };
      const off = (p, q) => p.reduce((n, v, i) => n + (Math.abs(v - q[i]) > .003 ? 1 : 0), 0);
      return window.__xt.LF_STK.map((it) => { const x = E('lfXmX')(it[0], '2026-12-24'), sp = E('bdSpec')(x), mk = () => E('bdMake')(sp, 'silver', 256), a = mk(), b = mk(); a.userData.cr(2); const box = new T3.Box3(), tmp = new T3.Box3(); a.updateMatrixWorld(true); a.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) { m.geometry.computeBoundingBox(); box.union(tmp.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)); } }); const z = box.getSize(new T3.Vector3());
        a.userData.cr(10.6); b.userData.tap(10); b.userData.cr(10.6); const tap = off(snap(a), snap(b)), w = snap(b).map((v, i) => Math.abs(v - snap(a)[i]) > .003 ? i : '').join(''); a.userData.cr(31); b.userData.cr(31); const rest = off(snap(a), snap(b)); a.userData.cr(31.8);
        return { id: it[0], deep: +(z.z / Math.max(z.x, z.y)).toFixed(2), size: +Math.max(z.x, z.y).toFixed(2), tap, rest, move: off(snap(a), snap(b)), w }; });
    });
    ok('each of the eleven is a solid thing with depth to it, and fits its frame', sig.length === 11 && sig.every((x) => x.deep > .2 && x.size > 1.4 && x.size < 2.35), sig.map((x) => [x.id, x.deep, x.size]));
    ok('each moves by itself, answers a tap, and settles back to where it was', sig.every((x) => x.move > 0 && x.tap > 3 && x.rest === 0), sig.map((x) => [x.id, x.move, x.tap, x.rest]));
    ok('and no two answer it the same way', new Set(sig.map((x) => x.w)).size === 11);
    await fxp.c.close();
    /* THE COLOURS: one opens with each medal, it moves, and only the ones you have are offered */
    const col = await openX({ wo: [wo('2026-12-01', 'xm-x')] });
    await col.page.click('.lf-bar [data-v="you"]'); await col.page.waitForTimeout(500);
    await col.page.locator('#lfTheme').click(); await col.page.waitForTimeout(700);
    const cs = await col.page.evaluate(() => { const th = document.getElementById('lfThemes'), segs = [...th.children].filter((i) => !i.classList.contains('lf-wh-nk')); return { n: segs.length, moving: segs.filter((i) => i.classList.contains('is-an')).length, names: segs.filter((i) => i.classList.contains('is-an')).map((i) => getComputedStyle(i).animationName), anim: segs.filter((i) => i.classList.contains('is-an')).every((i) => getComputedStyle(i).animationName !== 'none'), locked: segs.filter((i) => i.classList.contains('is-lock')).length }; });
    ok('one medal opens one Christmas colour and it sways; the ones not earned are not shown as padlocks', cs.moving === 1 && cs.anim && cs.locked === 0, cs);
    await col.c.close();
    const cal = await openX({ wo: [wo('2026-12-01', 'xm-x')] }, '2026-12-10T09:00:00', { reducedMotion: 'reduce' }); await cal.page.click('.lf-bar [data-v="you"]'); await cal.page.waitForTimeout(500);
    await cal.page.locator('#lfTheme').click(); await cal.page.waitForTimeout(700);
    ok('and under Reduce Motion they stand still', await cal.page.evaluate(() => ((x) => x.length > 0 && x.every((i) => getComputedStyle(i).animationName === 'none'))([...document.querySelectorAll('#lfThemes > i.is-an')])));
    await cal.c.close();
    /* AFTER A WORKOUT: the new medal on the summary, snow over it, and the snowman cheers when it closes */
    const fin = await openX({ wo: ['2026-11-20', '2026-11-25', '2026-11-30', '2026-12-04'].map((d, i) => wo(d.replace('2026-12-04', '2025-11-04'), 'xm-test', [{ w: 40 + i * 2.5, r: 10 }])) }, '2026-12-10T09:00:00');
    await fin.page.evaluate(() => { const T = window.__xt; T.lfStart(null); T.lfAddEx(T.EXERCISES[0].id); T.act.x.forEach((e) => e.sets.forEach((q) => { q.w = 50; q.r = 8; q.ok = 1; })); T.lfFinish(); });
    await fin.page.waitForTimeout(1600);
    const sm = await fin.page.evaluate(() => ({ how: [...document.querySelectorAll('#lfFinStk .lf-stkn small')].map((x) => x.textContent), stk: [...document.querySelectorAll('#lfFinStk .lf-stkn span')].map((x) => x.textContent), snow: !!document.querySelector('.lf-xm-snow'), flakes: document.querySelectorAll('.lf-xm-snow i').length, pic: [...document.querySelectorAll('#lfFinStk .lf-coin > img')].map((x) => x.getAttribute('src')).join() }));
    ok('finishing the first workout of December shows the medal it earned, with snow falling over the summary and nothing else of the season', sm.stk.join() === 'Christmas Tree' && sm.snow && sm.flakes >= 30, sm);
    ok('and it is the medal itself, not a flat drawing', /xmtree\.webp/.test(sm.pic), sm);
    ok('the summary says what the medal was for beneath it', sm.how.length === 1 && /December/.test(sm.how[0]), sm);
    await fin.page.locator('#lfFinDone').click(); await fin.page.waitForTimeout(1300);
    const pop = await fin.page.evaluate(() => ({ up: !!document.querySelector('.lf-ul') && !document.querySelector('.lf-cv'), k: (document.querySelector('.lf-ul-k span') || {}).textContent, n: (document.querySelector('.lf-ul-n') || {}).textContent }));
    ok('closing the summary brings the new medal in on the same card a rare badge gets', pop.up && pop.k === 'Christmas medal' && pop.n === 'Christmas Tree', pop);
    await fin.page.keyboard.press('Escape'); await fin.page.waitForTimeout(400);
    await fin.page.waitForTimeout(8600);
    ok('the snow has cleared again', await fin.page.evaluate(() => !document.querySelector('.lf-xm-snow')));
    await fin.c.close();
    const nos = await openX({ wo: [wo('2026-11-20', 'xm-test', [{ w: 40, r: 10 }])] }, '2026-10-30T18:00:00');
    await nos.page.evaluate(() => { const T = window.__xt; T.lfStart(null); T.lfAddEx(T.EXERCISES[0].id); T.act.x.forEach((e) => e.sets.forEach((q) => { q.w = 50; q.r = 8; q.ok = 1; })); T.lfFinish(); });
    await nos.page.waitForTimeout(1200);
    ok('outside December finishing a workout has no snow and no medal block', await nos.page.evaluate(() => !document.querySelector('.lf-xm-snow') && !document.querySelector('#lfFinStk')));
    await nos.c.close();
    /* THE LOCK-SCREEN REST TIMER: the app tells the phone when the rest began, so the bar can fill from it, and nothing about the season rides along */
    const lockStub = `window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: { caps: () => Promise.resolve({ health: false, group: false, version: '9.9' }), setSnapshot: () => Promise.resolve({}), startRest: (o) => { window.__sr = o; return Promise.resolve({}); }, endRest: () => Promise.resolve({}), keepAwake: () => Promise.resolve({}), haptic: () => Promise.resolve({}), duck: () => Promise.resolve({}), watchAct: () => Promise.resolve({}) } } };`;
    const lkO = await (async () => { const o = await openX({}, '2026-12-10T09:00:00', { init: lockStub }); await o.page.evaluate(() => { const T = window.__xt; T.lfStart(null); T.lfAddEx(T.EXERCISES[0].id); T.lfWidgetRestStart(Date.now() + 90000, 'Bench press'); }); await o.page.waitForTimeout(200); const r = await o.page.evaluate(() => window.__sr || null); await o.c.close(); return r; })();
    ok('the rest timer on the lock screen is told when the rest began, and is only a rest timer: no next exercise, and nothing seasonal', lkO && lkO.start > 0 && lkO.start < lkO.end && lkO.next === '' && !('xmas' in lkO), lkO);
    /* CHRISTMAS MEDALS ON YOUR PROFILE, IN PLACE OF YOUR BADGES: put one up from its page, and the badges you had up come down; put a badge up and these come down; friends are sent one or the other */
    const eqs = await openX({ wo: [wo('2026-12-01', 'xm-x'), wo('2026-12-02', 'xm-x'), wo('2026-12-03', 'xm-x')] });
    await eqs.page.evaluate(() => { const T = window.__xt, med = T.lfBadges().filter((x) => x.d).slice(0, 2).map((x) => x.b.id); T.S.show = med; });
    const pre = await eqs.page.evaluate(() => { const T = window.__xt; return { medals: T.lfShow().length, sk: T.lfShowSk().length, bg: T.frStats().bg.length, sk2: T.frStats().sk.length }; });
    ok('before: badges are up, no Christmas medals', pre.medals === 2 && pre.sk === 0 && pre.bg === 2 && pre.sk2 === 0, pre);
    await eqs.page.click('.lf-bar [data-v="you"]'); await eqs.page.waitForTimeout(500);
    await eqs.page.locator('#lfBadges').click(); await eqs.page.waitForTimeout(800);
    await eqs.page.locator('#lfBgfest .lf-bdi.is-xm[data-id="tree"] .lf-coin').click(); await eqs.page.waitForTimeout(900);
    ok('an earned medal\'s page offers to put it on your profile', await eqs.page.locator('#lfSkEq').count() === 1 && /Put on your profile/.test(await eqs.page.locator('#lfSkEq').textContent()));
    await eqs.page.locator('#lfSkEq').click(); await eqs.page.waitForTimeout(500);
    const post = await eqs.page.evaluate(() => { const T = window.__xt, st = T.frStats(); return { medals: T.lfShow().length, sk: T.lfShowSk(), bg: st.bg.length, sk2: st.sk, label: document.querySelector('#lfSkEq').textContent, toast: (document.querySelector('.lf-toast') || {}).textContent }; });
    ok('putting it up takes the badges down, and the profile sends the medal and no badges', post.medals === 0 && post.sk.join() === 'tree' && post.bg === 0 && post.sk2.length === 1 && post.sk2[0][0] === 'tree' && /take off/.test(post.label) && /badges came down/.test(post.toast || ''), post);
    await eqs.page.evaluate(() => document.querySelector('.lf-cv-x').click()); await eqs.page.waitForTimeout(600);
    const top = await eqs.page.evaluate(() => [...document.querySelectorAll('.lf-bq-g .lf-bdi')].map((x) => x.dataset.id + '|' + x.querySelector('.lf-bq-x').getAttribute('aria-label')).join());
    ok('it is under Equipped at the top of Badges, with a way off', top === 'tree|Unequip Christmas Tree', top);
    await eqs.page.locator('.lf-bq-x').click(); await eqs.page.waitForTimeout(500);
    ok('which takes it off the profile and out of Equipped', await eqs.page.evaluate(() => !window.__xt.lfShowSk().length && !document.querySelector('.lf-bq-g')));
    await eqs.page.locator('#lfBgfest .lf-bdi.is-xm[data-id="tree"] .lf-coin').click(); await eqs.page.waitForTimeout(700); await eqs.page.locator('#lfSkEq').click(); await eqs.page.waitForTimeout(400);
    await eqs.page.locator('#lfSkEq').click(); await eqs.page.waitForTimeout(400);
    ok('and pressing it again takes the medal off', await eqs.page.evaluate(() => window.__xt.lfShowSk().length === 0 && window.__xt.frStats().sk.length === 0));
    await eqs.page.evaluate(() => { const T = window.__xt; T.lfSkToggle('tree'); T.lfSkToggle('gift'); T.lfSkToggle('star'); T.lfSkToggle('bell'); });
    ok('three Christmas medals at most', await eqs.page.evaluate(() => window.__xt.lfShowSk().length) <= 3);
    const fr = await eqs.page.evaluate(() => { const T = window.__xt; return { ok: T.frStickers({ sk: [['tree', '2026-12-01'], ['nope', '2026-12-01'], ['gift', 'bad']] }).map((x) => x.id), many: T.frStickers({ sk: [['tree', '2026-12-01'], ['bell', '2026-12-02'], ['star', '2026-12-03'], ['hat', '2026-12-04']] }).length }; });
    ok('a friend\'s record shows the Christmas medals it knows, with a real date, three at most', fr.ok.join() === 'tree' && fr.many === 3, fr);
    await eqs.c.close();
    /* EVERYONE STARTS ON LIGHT: with nothing stored the face is light even on a phone set to dark; a choice made in Appearance is kept */
    const face = async (stored, scheme) => { const o = await openX({}, '2026-10-30T09:00:00', Object.assign({ colorScheme: scheme, freshMode: true }, stored ? { init: `try { localStorage.setItem('lift.mode.v1', '${stored}'); } catch (e) {}` } : {})); const r = await o.page.evaluate(() => ({ mode: document.documentElement.getAttribute('data-mode'), bg: getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() })); await o.c.close(); return r; };
    const fNone = await face(null, 'light'), fNoneD = await face(null, 'dark'), fLight = await face('light', 'dark'), fAuto = await face('auto', 'light'), fAutoD = await face('auto', 'dark'), fBad = await face('sepia', 'dark');
    ok('with nothing stored the app is light, even on a phone set to dark', fNone.mode === 'light' && fNone.bg === '#f2f2f7' && fNoneD.mode === 'light' && fNoneD.bg === '#f2f2f7', { fNone, fNoneD });
    ok('a stored Light is kept, and a stored Auto still follows the phone', fLight.mode === 'light' && fAuto.mode === 'light' && fAutoD.mode === 'dark', { fLight, fAuto, fAutoD });
    ok('and a stored value the app does not know falls back to light, not to the phone', fBad.mode === 'light', fBad);
    /* A NEW COLOUR IS MARKED NEW: on its segment, on the Earned heading and on the Appearance row, with one Clear new, and the mark goes when you press the colour. People who already held colours are not shown them all as new. */
    const seenOther = {}; for (let h = 1200; h < 1240; h++) if (h !== 1210) seenOther['th:' + h] = 1; seenOther['th:1299'] = 1; /* three sessions also earn a badge colour; mark every colour but Holly seen so Holly is the one new one */
    const colSeed = { wo: [wo('2026-12-01', 'xm-x'), wo('2026-12-02', 'xm-x'), wo('2026-12-03', 'xm-x')], nk: seenOther, nkth: true };
    const nc = await openX(colSeed, '2026-12-10T09:00:00');
    await nc.page.click('.lf-bar [data-v="you"]'); await nc.page.waitForTimeout(500);
    const rowNew = await nc.page.evaluate(() => { const r = document.querySelector('#lfTheme'); return !!(r && r.querySelector('.lf-nkp')); });
    ok('the Appearance row is marked New while a colour is new', rowNew);
    await nc.page.locator('#lfTheme').click(); await nc.page.waitForTimeout(700);
    const before = await nc.page.evaluate(() => ({ segs: [...document.querySelectorAll('#lfThemes > i.is-new')].length, head: !!document.querySelector('#lfEarnT .lf-nkp'), clear: [...document.querySelectorAll('.lf-nkc')].some((b) => /Clear new/.test(b.textContent)), dot: (() => { const s = document.querySelector('#lfThemes > i.is-new'); return s ? getComputedStyle(s, '::after').content : ''; })() }));
    ok('Holly, earned by the Christmas Tree medal, is the one new colour: a dot on its segment, a New on the Earned heading, and a Clear new', before.segs === 1 && before.head && before.clear && before.dot !== 'none' && before.dot !== 'normal', before);
    await nc.page.locator('#lfThemes > i.is-new').click(); await nc.page.waitForTimeout(500);
    const after = await nc.page.evaluate(() => ({ segs: document.querySelectorAll('#lfThemes > i.is-new').length, head: !!document.querySelector('#lfEarnT .lf-nkp'), clear: [...document.querySelectorAll('.lf-nkc')].some((b) => /Clear new/.test(b.textContent)), seen: !!JSON.parse(localStorage.getItem('lift.v1')).nk['th:1210'] }));
    ok('pressing the colour wears it and takes its New away everywhere on the page, and remembers it', after.segs === 0 && !after.head && !after.clear && after.seen, after);
    await nc.c.close();
    const nb = await openX({ wo: colSeed.wo, nk: {} }, '2026-12-10T09:00:00');
    const base = await nb.page.evaluate(() => ({ nk: !!JSON.parse(localStorage.getItem('lift.v1')).nk['th:1210'], flag: JSON.parse(localStorage.getItem('lift.v1')).nkth === true }));
    ok('someone who already held a colour is not shown it as new: it is marked seen once, with a flag', base.nk && base.flag, base);
    await nb.c.close();
    const nk2 = await openX({ wo: colSeed.wo, nk: {}, nkth: true }, '2026-12-10T09:00:00');
    await nk2.page.click('.lf-bar [data-v="you"]'); await nk2.page.waitForTimeout(500);
    await nk2.page.locator('#lfTheme').click(); await nk2.page.waitForTimeout(700);
    await nk2.page.locator('.lf-nkc', { hasText: 'Clear new' }).first().click(); await nk2.page.waitForTimeout(500);
    ok('Clear new takes every new colour mark off at once', await nk2.page.evaluate(() => document.querySelectorAll('#lfThemes > i.is-new').length === 0 && !document.querySelector('#lfEarnT .lf-nkp') && !!JSON.parse(localStorage.getItem('lift.v1')).nk['th:1210']));
    await nk2.c.close();
    /* the holiday title is in the picker under its own heading */
    const tt = await openX(rich, '2026-10-30T18:00:00'); await tt.page.click('.lf-bar [data-v="you"]'); await tt.page.waitForTimeout(500);
    const jl = await tt.page.evaluate(() => { const T = window.__xt, e = T.lfTitleEl('jolly'); document.body.appendChild(e); const cs = getComputedStyle(e.querySelector('em')), g = T.RK_TC.filter((x) => x[0] === 'xm')[0]; const r = { text: e.textContent, cls: e.className, an: cs.animationName, head: g && g[1], ids: g && g[3].join() }; e.remove(); return r; });
    ok('Jolly Lifter is a title of its own with a moving gradient, under a Holiday heading', jl.text === 'Jolly Lifter' && /tt-jolly/.test(jl.cls) && jl.an && jl.an !== 'none' && jl.head === 'Holiday' && jl.ids.split(',')[0] === 'jolly' && jl.ids.split(',').length === 12, jl);
    await tt.c.close();
    /* EVERY CHRISTMAS MEDAL HAS ITS OWN COLOUR, ITS OWN FLAIR THAT PLAYS WITH YOUR NAME, AND ITS OWN ANIMATED TITLE, all of them Christmas and none of them loud */
    const hx = await openX(rich, '2026-12-10T09:00:00');
    const hol = await hx.page.evaluate(() => {
      const T = window.__xt, ids = T.LF_STK.map((x) => x[0]), id10 = /^[a-z0-9]{2,10}$/;
      const lab = (h) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4)); const X = (v[0] * .4124 + v[1] * .3576 + v[2] * .1805) / .95047, Y = v[0] * .2126 + v[1] * .7152 + v[2] * .0722, Z = (v[0] * .0193 + v[1] * .1192 + v[2] * .9505) / 1.08883, f = (q) => q > .008856 ? Math.cbrt(q) : 7.787 * q + 16 / 116; return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))]; };
      const o = { n: ids.length }, cols = [];
      /* a colour each, one for every medal */
      o.colours = ids.map((id) => T.THEMES.filter((x) => x.x === id).length);
      ids.forEach((id) => { const th = T.THEMES.filter((x) => x.x === id)[0]; if (th) cols.push([th.n, th.c]); });
      let min = 999, pair = ''; for (let a = 0; a < cols.length; a++) for (let b = a + 1; b < cols.length; b++) { const A = lab(cols[a][1]), B = lab(cols[b][1]), d = Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); if (d < min) { min = d; pair = cols[a][0] + ' / ' + cols[b][0]; } }
      o.minDE = Math.round(min * 10) / 10; o.pair = pair;
      /* a flair each: it needs that medal and no other, it plays with the name, and the id is one the server will pass on */
      o.flairs = ids.map((id) => { const x = T.RK.fl.filter((q) => /^nxx/.test(q[0]) && q[3]({ xk: (function () { const k = {}; k[id] = 1; return k; })() }) && !q[3]({ xk: {} }))[0]; if (!x) return null; const nx = T.LF_NX[x[0]]; return { id: x[0], ok: id10.test(x[0]), plays: !!nx && (nx[0] > 0 || nx[1] > 0 || nx[2] > 0), key: nx && nx.join() }; });
      o.flairKeys = new Set(o.flairs.filter(Boolean).map((f) => f.key)).size;
      o.group = T.lfRkFc().filter((g) => g[0] === 'fxm' && g[1] === 'Holiday' && g[3].length === ids.length).length === 1;
      /* a title each, in the manner of the nicknames: a small drawing and a motion of its own, drawn where the app draws titles */
      const seen = {}, marks = {};
      o.titles = ids.map((id) => {
        const x = T.RK.ti.filter((q) => /^xt/.test(q[0]) && q[3]({ xk: (function () { const k = {}; k[id] = 1; return k; })() }) && !q[3]({ xk: {} }))[0]; if (!x) return null;
        const wrap = document.createElement('span'); wrap.className = 'fr-ti'; const e = T.lfTitleEl(x[0]); wrap.appendChild(e); document.body.appendChild(wrap);
        const gl = e.querySelector('.zi'), moves = [e, gl, ...e.querySelectorAll('*')].filter(Boolean).some((n) => getComputedStyle(n).animationName !== 'none');
        const r = { id: x[0], ok: id10.test(x[0]), text: e.textContent === x[1], zt: /\bzt\b/.test(e.className) && e.classList.contains('z-' + x[0]), glyph: !!gl && gl.querySelectorAll('path, circle').length > 0, moves, mark: gl ? gl.innerHTML : '', size: Math.round(e.getBoundingClientRect().height) };
        wrap.remove(); seen[x[0]] = 1; marks[r.mark] = 1; return r;
      });
      o.titleN = Object.keys(seen).length; o.markN = Object.keys(marks).length;
      return o;
    });
    ok('every medal has one colour of its own', hol.n === 11 && hol.colours.every((n) => n === 1), hol);
    ok('and no two of them are alike: the closest pair is well apart', hol.minDE >= 20, hol);
    ok('every medal has a flair that needs it, plays with your name and has an id the server passes on, and they sit under a Holiday heading', hol.flairs.every((f) => f && f.ok && f.plays) && hol.flairKeys >= 9 && hol.group, hol);
    ok('every medal has a nickname title of its own: a small drawing and a motion that is its own, with an id the server passes on', hol.titles.every((x) => x && x.ok && x.text && x.zt && x.glyph && x.moves) && hol.titleN === 11 && hol.markN === 11, hol);
    await hx.c.close();
  }

  /* ── THE WEEKLY CARD IS THE EARNED TAGS AND THE WEEK: the thirty days are not on Home, the Calendar tab has them ── */



























































  /* ── THE MONTH IS ONE CARD: the streak, the totals, the days, and a foot with the key, the rest days and the freezes ── */





























  /* ── THE UPDATE SCREEN: a dark glass card with the ember light round its edge, picked by the owner; the website's colours whatever the app wears ── */






























  /* ── THE WEBSITE COPY IS ONE SCREEN: Get Solva, and a way to bring workouts over ── */








































  /* ── PROGRESS SITS UNDER THE WEEK'S TARGETS on Home ── */








  /* ── THERE IS NO RECOVERY QUESTION: a training day starts with a start, and an answer stored from before changes nothing ── */










  /* ── TRAIN WITH A FRIEND BRINGS THEIR WHOLE WORKOUT IN. It used to start an empty one: the join button was up while the sheet still said Loading, and the live record only ever carried the exercise they were on and the ones with a tick, so a friend a minute in gave you one exercise or none. Now the record carries every exercise in order, the button waits for it, and an exercise you do not have is made rather than dropped. */














































































  /* ── TRAINING TOGETHER TAKES TURNS: after "Train with <friend> now" you tick a set and it is their set; they tick one and your phone says it is yours. Their live record already carries the sets they have done, so nothing new is sent. A drop set is part of a set, not a turn. The poll is the page's own, every two seconds, so this waits for it rather than calling it. */






















































  /* ── TRAINING TOGETHER IS ONE WORKOUT: what your partner adds, swaps or takes out on their phone happens on yours, an exercise you have logged a set on is never touched, your own change does not bounce back, and the phone that was joined pairs back when it sees its own code in your live record. The partner's record is a stub the page polls on its own clock. */
  {
    const NOW = new Date('2026-10-30T18:00:00').getTime();
    const c = await browser.newContext(PHONE);
    const seed = { unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' };
    await c.addInitScript(freeze('2026-10-30T18:00:00'));
    await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); } catch (e) {} window.__lfNoIntro = 1;`);
    await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
    const rec = { lv: NOW - 60000, lx: NOW + 3600e3, cur: { n: 'Leg day', x: [] } };
    await c.route('https://sched.nikorapullin.workers.dev/v1/live/*', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(rec) }));
    const page = await c.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__tw={frJoin:frJoin,lfTwBack:lfTwBack,frLiveBody:frLiveBody,lfAddEx:lfAddEx,lfSaveAct:lfSaveAct,FRS:FRS,EXERCISES:EXERCISES,get act(){return act},set act(v){act=v}};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
    await page.goto(`${BASE}/lift/`); await page.waitForTimeout(500);
    const L = await page.evaluate(() => window.__tw.EXERCISES.filter((e) => e.t !== 'c').slice(0, 6).map((e) => e.n));
    const ex = (n, d, l) => ({ n, d: d || [], l: l == null ? 3 : l, c: 0 });
    rec.cur.x = [ex(L[0], [[100, 8, 0]], 2), ex(L[1]), ex(L[2])];
    await page.evaluate(([n, cur]) => { const T = window.__tw; T.FRS.list.push({ c: 'ABCD2345', n: 'Sam', s: { lv: n - 60000, lx: n + 3600e3 } }); T.frJoin({ c: 'ABCD2345', n: 'Sam' }, { lv: n - 60000, cur: JSON.parse(JSON.stringify(cur)) }, null); }, [NOW, rec.cur]);
    const mine = () => page.evaluate(() => window.__tw.act.x.map((e) => e.n));
    const waitList = (want) => page.waitForFunction((w) => JSON.stringify(window.__tw.act.x.map((e) => e.n)) === JSON.stringify(w), want, { timeout: 8000 }).catch(() => {});
    ok('joining copies their list in their order', JSON.stringify(await mine()) === JSON.stringify([L[0], L[1], L[2]]), await mine());
    /* THEY ADD ONE between the second and the third: it lands at their place on yours */
    rec.cur.x.splice(2, 0, ex(L[3], [], 4));
    await waitList([L[0], L[1], L[3], L[2]]);
    /* it waits its turn behind whatever is up */
    await page.waitForFunction(() => /Sam added/.test((document.querySelector('.lf-wkdone b') || {}).textContent || ''), null, { timeout: 5000 }).catch(() => {});
    const a1 = await page.evaluate(() => { const T = window.__tw, e = T.act.x[2]; return { list: T.act.x.map((q) => q.n), sets: e ? e.sets.length : 0, ban: [...document.querySelectorAll('.lf-wkdone b')].map((b) => b.textContent).join('|') }; });
    ok('an exercise they add arrives on yours, at their place, with their number of sets, and it says who added it', JSON.stringify(a1.list) === JSON.stringify([L[0], L[1], L[3], L[2]]) && a1.sets === 4 && new RegExp('Sam added').test(a1.ban), a1);
    /* THEY SWAP the second for another: yours is swapped in place */
    rec.cur.x[1] = ex(L[4]);
    await waitList([L[0], L[4], L[3], L[2]]);
    ok('a swap of theirs swaps yours in place', JSON.stringify(await mine()) === JSON.stringify([L[0], L[4], L[3], L[2]]), await mine());
    /* THEY TAKE OUT one you have not started: it goes from yours */
    rec.cur.x = rec.cur.x.filter((e) => e.n !== L[2]);
    await waitList([L[0], L[4], L[3]]);
    ok('one they take out goes from yours when you have not started it', JSON.stringify(await mine()) === JSON.stringify([L[0], L[4], L[3]]), await mine());
    /* ONE YOU HAVE STARTED IS NEVER TOUCHED: you log a set on the first, they take it out, yours keeps it */
    await page.evaluate(() => { const T = window.__tw; T.act.x[0].sets[0].ok = 1; T.act.x[0].sets[0].w = '80'; T.act.x[0].sets[0].r = '8'; T.lfSaveAct(); });
    rec.cur.x = rec.cur.x.filter((e) => e.n !== L[0]);
    await page.waitForFunction((k) => window.__tw.act.tw && JSON.stringify(window.__tw.act.tw.xs) === JSON.stringify(k), [L[4], L[3]].map((n) => n.toLowerCase().slice(0, 40)), { timeout: 8000 }).catch(() => {});
    const k1 = await page.evaluate(() => { const e = window.__tw.act.x[0]; return { n: e.n, ok: e.sets[0].ok, w: e.sets[0].w, len: window.__tw.act.x.length }; });
    ok('an exercise you have logged a set on stays, with its set, when they take it out', k1.n === L[0] && k1.ok === 1 && k1.w === '80' && k1.len === 3, k1);
    /* YOUR OWN CHANGE DOES NOT BOUNCE: you add one, their phone copies it (the stub does what their phone would), and yours is not changed by it coming back */
    await page.evaluate((n) => { const T = window.__tw, id = T.EXERCISES.filter((e) => e.n === n)[0].id; T.lfAddEx(id); T.lfSaveAct(); }, L[5]);
    const before = await mine();
    rec.cur.x.push(ex(L[5]));
    await page.waitForTimeout(4600);
    const after = await mine();
    ok('your own change coming back from their phone changes nothing', JSON.stringify(before) === JSON.stringify(after) && after.filter((n) => n === L[5]).length === 1, { before, after });
    /* THE LIVE RECORD SAYS WHO YOU ARE TRAINING WITH, so their phone can pair back */
    const body = await page.evaluate(() => window.__tw.frLiveBody());
    ok('your live record names who you are training with', body.tw === 'ABCD2345', body.tw);
    /* THE PHONE THAT WAS JOINED PAIRS BACK: a second workout sees its own code in a friend's live record */
    const back = await page.evaluate((n) => {
      const T = window.__tw; T.act.tw = null; T.FRS.code = 'HOST2345';
      const f = { c: 'JOIN2345', n: 'Ally', s: { lv: n - 30000, lx: n + 3600e3 } };
      T.lfTwBack(f, { lv: n - 30000, lx: n + 3600e3, tw: 'SOMEONE2' }); const other = !!T.act.tw;
      T.lfTwBack(f, { lv: n - 30000, lx: n + 3600e3, tw: 'HOST2345' }); const tw = T.act.tw;
      return { other, c: tw && tw.c, n: tw && tw.n, ban: [...document.querySelectorAll('.lf-wkdone b')].map((b) => b.textContent).join('|') };
    }, NOW);
    ok('the phone that was joined pairs back when it sees its own code, and only its own', !back.other && back.c === 'JOIN2345' && /Ally is training with you/.test(back.ban), back);
    await c.close();
  }

  /* ── GIANT SLAYER ON THE LIGHT PAGE. It once had a galaxy painted on a black square behind it, whose corners showed here. It is all solid now, and this holds it to that on real pixels: the page is clean all round it, at any moment of the turn, and the medal is there in the middle. It needs WebGL, so it runs on a browser of its own. */




























  /* ── CYCLE TRACKING: opt-in, on the phone, and honest, and part of the Calendar itself: its marks sit on the same grid as the workouts, its card sits under the grid, and a day's sheet holds both. Off by default and invisible until it is turned on. A period is a run of logged days; the cycle length is the average of the last ones; ovulation is estimated fourteen days before the next period; a day before the first period is unknown. It is never sent to a friend or the worker, and the notes for each phase only say what some people feel. */
























































































































































































































































































































































































































































  /* ── A BADGE'S DETAIL SHOWS WHERE THE SERIES GOES NEXT. Under the name, in place of the "Drag to spin" hint: the next step of its ladder and a thin bar for how far along you are. An earned badge says "Next: 100 workouts · 60 / 100"; one you have not earned has only its own progress; a badge with no series keeps the hint, because there is nothing to count. The bar is the kind's colour at the fraction. Measured on a ladder of workouts (60 logged, so the 50 is earned and the 100 is not). */





























  /* ── EVERY BADGE IS ONE OF SIX TIERS, BY HOW HARD IT IS, AND FOUR BADGES ARE FOR BEHAVIOUR. Tiers: common, uncommon, rare, epic, legendary, mythic, each one colour; only the mythic moves. The tier comes from the effort in weeks of steady training, with a streak counted far heavier because one miss starts it again: a 4-week streak is epic, a 12-week one legendary, a million kg moved legendary. The retired ones are not offered. The four behaviour badges cannot be farmed by doing more of the same: Best Week, Plateau Breaker, The Climb, Back to Form. Each is read off the log and each is proved both ways, earned and not. */





































































































  /* ── A BADGE'S NAME WEARS ITS TIER. The title under an earned badge is drawn in the colour of its tier (grey, green, blue, violet, gold, pink), one set for the dark page and a deeper set for the light one, each past 4.5:1 on its own page; an unearned badge's name stays plain. The detail screen keeps the tier too: the name, the pill, and a wash of the tier's colour behind the badge. Read off the real shelf, in both themes. */

































  /* ── LEVELS AND XP. XP is worked out from the log, never stored, so a level can never drift from the record and anyone already on the app has the level their history earns. It rewards showing up (a workout, a new best up to three a workout, a week on goal) and winning (a week finished ahead of friends). Two boosts amplify a week's XP and both are capped: weeks on goal in a row add 10% each up to double, weeks ahead of friends in a row add 5% each up to a quarter. A week that is not kept starts the run again. The level shows on Home, beside each name on the friends board, and on a friend's page; the first time on a phone it is taken as it stands with no banner, and after that one banner a level. */































































































































  /* ── THE FRIENDS ROWS ON A SMALL PHONE: "Training now" shared a column with the badges and broke over four lines */







































  /* ── FRIENDS IS A CARD A PERSON, on request, with this week as seven bars in place of thirty days. A phone's thirty days end on the day it SENT them, so each is checked against a record sent today, on Monday and last week ── */





















  /* ── ONE MESSAGE AT A TIME from the top: training with a friend says several things close together, and they lay on top of each other */
  {
    const run = async (W) => {
      const c = await browser.newContext({ ...PHONE, viewport: { width: W, height: 844 }, serviceWorkers: 'block' });
      await c.addInitScript(`try { window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; window.__lfNoXmas = 1; localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' }))}); } catch (e) {}`);
      await c.route((u) => !/^(localhost|127\.0\.0\.1)$/.test(u.hostname), (r) => r.fulfill({ status: 503, body: '{}' }));
      const p = await c.newPage(); p.on('pageerror', (e) => errors.push('banners: ' + e.message));
      await p.route((u) => /^(localhost|127\.0\.0\.1)$/.test(u.hostname) && /\/lift\/(index\.html)?$/.test(u.pathname), async (r) => { const q = await r.fetch(); let b = await q.text(); const i = b.lastIndexOf('})();'); b = b.slice(0, i) + 'window.__bn = { lfBanner, lfTwCall, IC_LINK, lfStart };' + b.slice(i); r.fulfill({ response: q, body: b }); });
      await p.goto(BASE + '/lift/'); await p.waitForTimeout(900);
      const out = await p.evaluate(async () => {
        const T = __bn, wait = (n) => new Promise((r) => setTimeout(r, n)), seen = []; let most = 0, on = true;
        const now = () => [...document.querySelectorAll('.lf-wkdone')];
        (function f() { const n = now(); most = Math.max(most, n.length); const t = n.map((x) => x.querySelector('b').textContent).join(' + '); if (t !== seen[seen.length - 1]) seen.push(t); if (on) requestAnimationFrame(f); })();
        T.lfStart(null); await wait(400); now().forEach((x) => x.remove()); await wait(50); seen.length = 0; most = 0;
        const long = 'Sam added Captain\u2019s chair knee raises', O = {};
        T.lfBanner(T.IC_LINK, long, 'Your workout follows'); await wait(500);
        const b = now()[0].getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(now()[0].querySelector('b')); O.long = { l: b.left, r: innerWidth - b.right, lines: new Set([...g.getClientRects()].map((q) => Math.round(q.top))).size, w: b.width };
        T.lfTwCall({ n: 'Sam' }, 1); await wait(80);
        const y = now(); O.set = y.map((x) => x.textContent).join(' + '); O.setSeen = y.length === 1 && getComputedStyle(y[0]).opacity === '1';
        await wait(2700); O.back = now().map((x) => x.querySelector('b').textContent).join(' + ');
        await wait(3900); O.clear = now().length; O.order = seen.slice(); O.most = most; seen.length = 0; most = 0;
        /* three ordinary ones at once: each has its turn, in order */
        ['One', 'Two', 'Three'].forEach((q) => T.lfBanner(T.IC_LINK, q, 'x')); await wait(5200); O.three = seen.filter(Boolean); O.threeMost = most;
        /* two sets of theirs close together: the newer one, once */
        await wait(2200); seen.length = 0; most = 0; T.lfTwCall({ n: 'Sam' }, 1); await wait(300); T.lfTwCall({ n: 'Sam' }, 2); await wait(100); O.two = now().map((x) => x.querySelector('.lf-wkd-s').textContent).join(' + '); await wait(3900); O.twoEnd = now().length; O.twoMost = most;
        document.documentElement.style.setProperty('--log-g', 'linear-gradient(90deg, #003399, #00aaff)'); T.lfBanner(T.IC_LINK, 'x', 'y', '#3fae6a'); const ic = getComputedStyle(document.querySelector('.lf-wkd-ic')); O.ic = [ic.backgroundImage, ic.backgroundColor].join();
        on = false; return O;
      });
      await c.close(); return out;
    };
    const bs = await Promise.all([320, 390, 430].map(run));
    ok('Your set takes the place of a message that is up, never on top of it, and can be seen at once', bs.every((b) => /^Your setSam just finished a set$/.test(b.set) && b.setSeen && b.most === 1), bs.map((b) => [b.set, b.setSeen, b.most]));
    ok('the message it cut short comes back after it, and then the top of the screen is clear', bs.every((b) => /^Sam added/.test(b.back) && b.clear === 0), bs.map((b) => [b.back, b.clear, b.order]));
    ok('three at once each have their turn, in order, one at a time', bs.every((b) => b.three.join() === 'One,Two,Three' && b.threeMost === 1), bs.map((b) => [b.three, b.threeMost]));
    ok('two sets of theirs close together read as the newer one, not as two pills', bs.every((b) => b.two === 'Sam did 2 sets' && b.twoMost === 1 && b.twoEnd === 0), bs.map((b) => [b.two, b.twoMost, b.twoEnd]));
    ok('the mark in it is their colour, whatever accent you wear', bs.every((b) => b.ic === 'none,rgb(63, 174, 106)'), bs.map((b) => b.ic));
    ok('a long exercise name uses the width of the phone and stays inside it', bs.every((b) => b.long.l >= 15 && b.long.r >= 15 && b.long.lines <= 2 && b.long.w > 260) && bs[2].long.lines === 1, bs.map((b) => b.long));
  }
  /* ── AN EARNED COLOUR IS PLAIN: its blend was painted over every button and pressed choice, with a grey streak through the middle. It is on the swatch and the name, and nowhere else */



































  /* ── TWO THINGS IN THE RIGHT COLOUR: a freeze on the Friends list, and the Progress bar under Solvas ── */

























  /* ── EVERY SCREEN ON EVERY IPHONE: found by walking the whole app at thirteen sizes. Each check is a thing that was drawn over another, cut, or broken in two on a small one ── */






















































  /* ── THE APP COLOUR AND ICON, AND THE PROFILE COLOUR: seven colours dress the app and its icon and are never sent; one bar of hues is what friends see and touches nothing in the app ── */



















































































  /* ── A WORKOUT KEEPS WHAT YOU DID: found by running whole workouts by hand. Every one of these lost something, or put it back wrong. */















































































































  /* ── THE CYCLE SCREENS AGREE: one record, read the same way on every screen of it. The predictions were right; the history, the ring and the words beside them were not always. */

































































  /* ── AROUND A WORKOUT: splits, the library, the plans and the week, found by going through them by hand */


















































































































  /* ── EVERY LOG HAS ITS OWN ADVICE: 355 different days once got 18 answers between them, heavy flow read the same whatever came with it, and spotting said nothing */





































































  /* ── A DAY TO REST ON: heavy flow with something else rough is a day the coach says to rest, and says as plainly that you can still train. Offered, never taken. */
  {
    const T = '2026-12-16', per = {}; ['2026-10-21', '2026-11-18'].forEach((a) => { for (let i = 0; i < 5; i++) per[new Date(Date.parse(a + 'T12:00:00Z') + i * 864e5).toISOString().slice(0, 10)] = 2; });
    const open = async (f, sx, o) => {
      o = o || {}; const c = await browser.newContext(Object.assign({ serviceWorkers: 'block' }, PHONE, o.w ? { viewport: { width: o.w, height: 568 } } : {}));
      const seed = Object.assign({ unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul', sex: 'f', cy: { on: 1, pl: 5, cl: 28, d: Object.assign({}, per, f ? { [T]: f } : {}), sx: sx.length ? { [T]: sx } : {} } }, o.seed || {});
      await c.addInitScript(freeze(T + 'T09:00:00'));
      await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); } catch (e) {} window.__lfNoIntro = 1; window.__lfNoXmas = 1;`);
      await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' }));
      const pg = await c.newPage(); pg.setDefaultTimeout(4000); pg.on('pageerror', (e) => errors.push(String(e)));
      await pg.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__r={get S(){return S},get act(){return act},lfCyLogSheet:lfCyLogSheet,lfCyTrainLine:lfCyTrainLine,lfStart:lfStart,lfProg:lfProg,lfDayStreakNow:lfDayStreakNow};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      const load = async () => { await pg.goto(`${BASE}/lift/`, { timeout: 30000 }); await pg.waitForTimeout(700); }; await load();
      const tap = async (t) => { const ok2 = await pg.evaluate((x) => { const b = [...document.querySelectorAll('button')].filter((e) => e.textContent.trim() === x && e.getBoundingClientRect().width > 0).pop(); if (b) b.click(); return !!b; }, t); await pg.waitForTimeout(500); return ok2; };
      return { c, pg, load, tap, line: () => pg.evaluate((k) => (window.__r.lfCyTrainLine(k) || {}).t, T), home: () => pg.evaluate(() => { const n = document.querySelector('#lfCyNote p'), w = document.querySelector('#lfPick'); return { n: n ? n.textContent : '', nb: (document.querySelector('#lfCyNote b') || {}).textContent, w: w ? w.textContent : '', ask: !!document.querySelector('#lfRdCard'), rest: !!window.__r.S.rd['2026-12-16'] }; }) };
    };
    const only = async (f, sx, o) => { const q = await open(f, sx, o), l = await q.line(), h = await q.home(); await q.c.close(); return { l, a: h.ask }; };
    const [n1, n2, n3, y1, y2, y3, y4, tr, off] = await (async (l) => { const o = []; for (let i = 0; i < l.length; i += 3) o.push(...await Promise.all(l.slice(i, i + 3).map((a) => only(...a)))); return o; })([[3, []], [2, ['cramps', 'tired']], [3, ['bloating']], [3, ['cramps']], [3, ['headache']], [3, ['back']], [3, ['tired']], [3, ['cramps'], { seed: { wo: [{ id: 'a', d: T, n: 'Push', s: 1, e: 2, x: [{ id: 'bench', n: 'Bench', sets: [{ w: 60, r: 8 }] }] }] } }], [3, ['cramps'], { seed: { sex: 'm' } }]]);
    ok('heavy flow with cramps, a headache, back pain or tiredness is a day the coach says to rest', [y1, y2, y3, y4].every((q) => q.l === 'Take a rest day' && q.a), { y1, y2, y3, y4 });
    ok('heavy flow alone, a lighter flow, or bloating is not; nor is a day you have already trained, or with no cycle to go by', [n1, n2, n3, tr].every((q) => q.l && q.l !== 'Take a rest day' && !q.a) && !off.a, { n1, n2, n3, tr, off });

    /* in the log sheet: the words appear as it is logged, and one press rests and one goes back */
    const a = await open(2, []); await a.pg.evaluate((k) => window.__r.lfCyLogSheet(k), T); await a.pg.waitForTimeout(600);
    const re = () => a.pg.evaluate(() => { const e = document.querySelector('#lfCyRe'), b = document.querySelector('#lfCyRd'), r = b.getBoundingClientRect(); return { t: e.querySelector('b').textContent, p: e.querySelector('p').textContent, b: r.width ? b.textContent : '', h: r.height, rest: window.__r.S.rd['2026-12-16'] || 0, toast: document.querySelectorAll('.lf-toast').length }; });
    const a0 = await re(); await a.tap('Heavy'); await a.pg.click('.lf-cy-sx [data-x="cramps"]'); await a.pg.click('.lf-cy-sx [data-x="cramps"]'); await a.pg.waitForTimeout(150); const a1 = await re(); await a.tap('Rest today'); const a2 = await re(); await a.tap('Train anyway'); const a3 = await re(); await a.c.close();
    ok('logging it brings the coach\'s words up there and then, saying you can still train, with one button', a0.b === '' && a1.t === 'Take a rest day' && /You can still train/.test(a1.p) && a1.b === 'Rest today' && a1.h >= 44 && a1.rest === 0, { a0, a1 });
    ok('Rest today makes it a rest day, says so in place with nothing popping up over it, and Train anyway takes it back', a2.rest === 1 && a2.t === 'Resting today' && a2.b === 'Train anyway' && a2.toast === 0 && a3.rest === 0 && a3.t === 'Take a rest day', { a2, a3 });

    /* on Home it is the cycle's line, before the easier week */
    const wk = ['2026-12-11', '2026-12-13', '2026-12-15'].map((d, i) => ({ id: 'w' + i, d, n: 'Push', s: Date.parse(d + 'T07:00:00'), e: Date.parse(d + 'T08:00:00'), x: [{ id: 'bench', n: 'Bench', sets: [{ w: 60, r: 8 }] }] }));
    const h = await open(3, ['cramps'], { w: 320, seed: { wo: wk, ft: { w0: ['weak'], w1: ['weak'], w2: ['fast'] } } }), h0 = await h.home(), both = await h.pg.evaluate(() => document.querySelectorAll('#lfEzCard').length), s0 = await h.pg.evaluate(() => window.__r.lfDayStreakNow());
    await h.pg.evaluate(() => { const b = document.querySelector('#lfRdCard'); if (b) b.click(); }); await h.pg.waitForTimeout(500); const card = await h.pg.evaluate(() => { const c = document.querySelector('#lfRdAsk .lf-gq-c') || document.body, r = c.getBoundingClientRect(); return { t: c.textContent, in: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth }; });
    await h.tap('Rest today'); const h1 = await h.home(), s1 = await h.pg.evaluate(() => window.__r.lfDayStreakNow()); await h.tap('Undo'); const h2 = await h.home();
    ok('Home asks in the cycle\'s own line, before the easier week, and the card says what a rest day costs and that you can still train', h0.ask && h0.nb === 'Take a rest day' && h0.n === 'Heavy flow and cramps' && both === 0 && /Heavy flow and cramps today/.test(card.t) && /Your streakSafe/.test(card.t) && /You can still train/.test(card.t) && card.in, { h0, both, card });
    ok('resting turns the day into a rest day and does keep the streak, and Undo brings the workout back', h1.rest && h1.w === 'Rest day' && s1 >= s0 && s1 > 0 && !h2.rest && h2.w === h0.w, { h0, h1, h2, s0, s1 });
    await h.pg.evaluate(() => { const b = document.querySelector('#lfRdCard'); if (b) b.click(); }); await h.pg.waitForTimeout(500); await h.tap('Train anyway'); const h3 = await h.home(); await h.load(); const h4 = await h.home(); await h.c.close();
    ok('Train anyway puts it away for the day, the next time the app opens too, and nothing about the workout changes', !h3.ask && !h3.rest && h3.w === h0.w && !/rest day/i.test(h3.n) && !h4.ask && !h4.rest, { h3, h4 });
  }
  /* ── PASTE ANYTHING: the AI returns names and figures; the library, the gaps and every number shown are the app's own */













































































  /* ── A WEEK IS JUDGED BY THE GOAL IT HAD, everywhere it is drawn: three weeks of three days on a goal of three, and then the goal goes to five ── */














  /* ── A TAB SLIDING IN NEVER MAKES THE PAGE WIDER: read every frame of the change, on every tab to the right ── */







  /* ── ADD CARDIO OPENS AT THE FOOT OF THE WORKOUT, under the rest bar, and is brought up to where it can be pressed ── */









  /* ── WHAT FINISHING PROMISES IS WHAT THE NEXT SESSION ASKS FOR: the same weight, reps and number of sets, at every volume ── */
















  /* ── TWO TABS, ONE RECORD: a save in one never writes its old copy over what the other logged, changed or deleted ── */




























  /* ── THE SAME WORKOUT, UP IN TWO TABS and finished in both, is one workout: the fuller of the two ── */














  /* ── PREVIOUS WORKOUTS, opened and closed again and again, lets each list go ── */












  /* ── A TIME IS WRITTEN ONE WAY: a phone set to the 24-hour clock read 17:00 in the week and the month, and 5:00 pm for the same workout everywhere else ── */
  {
    const W = (i, d) => ({ id: 'w' + i, d, s: new Date(d + 'T17:00:00').getTime(), e: new Date(d + 'T17:50:00').getTime(), n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] });
    const { c, page } = await open({ goal: 2, wo: [W(1, '2026-10-19'), W(2, '2026-10-21')] }, '2026-10-30T18:00:00', { locale: 'en-GB' });
    await page.click('.lf-bar [data-v="lib"]'); await settle(page); await page.click('#lfLastWeek'); await page.waitForTimeout(1500);
    const wk = await page.locator('.lf-sheet').last().textContent(); await page.keyboard.press('Escape'); await settle(page);
    await page.click('#lfPrevOpen'); await settle(page); await page.locator('.lf-sheet').last().locator('.lf-li').first().click(); await settle(page);
    const one = await page.locator('.lf-sheet').last().textContent();
    ok('the week in review gives a workout the same time its own page does', /5:00 pm/.test(one) && (wk.match(/5:00 pm/g) || []).length === 2 && !/17:00/.test(wk), [one.slice(0, 40), wk.match(/.{12}\d+:\d\d.{4}/g)]);
    ok('and no time in the app is left to the phone to write', (require('fs').readFileSync(__dirname + '/../lift/index.html', 'utf8').match(/toLocaleTimeString/g) || []).length <= 1);
    await c.close();
  }

  /* ── LAST TIME IS READ WHOLE on the narrowest phone: its weight and its reps ── */











  /* ── A NAME TYPED IN EDIT WORKOUT is the name after the next open: the box stops where the record does ── */









  /* ── A FRIEND WITH A LONG NAME: their page is as wide as the screen, and the name ends in an ellipsis ── */














  /* ── A TITLE AND A FLAIR YOU CHOSE ARE KEPT, whatever their id is called, and so is the refusal of anything that is not one ── */






  /* ── TWO SETS SWIPED AWAY ONE AFTER THE OTHER: the two that were swiped go, whatever the first did to the places of the rest ── */



















  /* ── A PHONE WITH NO ROOM LEFT never costs a workout: Finish lets go of it only once it is on the record ── */






















  /* ── LEAVING WHILE IT READS: an answer that comes after you went to make it another way changes nothing ── */























  /* ── FRIENDS COUNTS DAYS, as Home does: two workouts on one day are one day toward a goal, yours and theirs ── */















  /* ── RESTORE TAKES A SOLVA BACKUP AND NOTHING ELSE, however old it is or damaged in places ── */
  {
    const W = (i, d) => ({ id: 'w' + i, d, s: new Date(d + 'T18:00:00').getTime(), e: new Date(d + 'T19:00:00').getTime(), n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] });
    const wo = Array.from({ length: 40 }, (_, i) => { const d = new Date(2026, 9, 29 - i, 12); return W(i, d.toISOString().slice(0, 10)); });
    const { c, page } = await open({ wo }); await page.addStyleTag({ content: '.lf-gol, .lf-ul { display: none !important; }' });
    const put = async (txt) => { await page.evaluate(() => { document.querySelector('.lf-bar [data-v="you"]').click(); }); await settle(page); if (!(await page.locator('#lfRestore').isVisible().catch(() => false))) { await page.evaluate(() => document.querySelector('#lfSet').click()); await settle(page); }
      await page.evaluate(() => { const b = document.querySelector('#lfRestore'); if (b) b.click(); else [...document.querySelectorAll('.lf-sheet button')].find((x) => /Backup/.test(x.textContent)).click(); }); await settle(page); if (!(await page.locator('.lf-sheet textarea').count())) { await page.evaluate(() => document.querySelector('#lfRestore').click()); await settle(page); }
      await page.locator('.lf-sheet textarea').last().fill(typeof txt === 'string' ? txt : JSON.stringify(txt)); await page.locator('.lf-sheet').last().locator('.lf-btn.is-log').click(); await page.waitForTimeout(500);
      const r = await page.evaluate(() => [(document.querySelector('.lf-toast span') || {}).textContent, JSON.parse(localStorage.getItem('lift.v1')).wo.length].join(' ')); if (/^Restored/.test(r)) { await page.click('.lf-toast button'); await page.waitForTimeout(300); }
      for (let k = 0; k < 4 && await page.locator('.lf-sheet').count(); k++) { await page.keyboard.press('Escape'); await settle(page); } return r; };
    const no = []; for (const t of [{ wo: [5] }, { wo: [] }, { wo: [{ date: '2026-10-01', name: 'Leg day' }] }, { wo: [null, 'x'], unit: 'kg' }, { items: [] }, 'hello']) no.push(await put(t));
    ok('a file that is not a Solva backup is refused and the forty workouts stay', no.every((r) => r === 'That is not a backup 40'), no);
    /* the first shape there was, one with rows that cannot be read, a later one with everything in it, and a new phone's with no workouts yet */
    const yes = []; for (const t of [{ wo: [{ d: '2026-10-01', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }] }, { unit: 'lb', wo: [5, null, { d: 'nope' }, W(1, '2026-10-02'), { d: '2026-10-03', x: 'broken' }, W(2, '2026-10-04')], rt: 'broken', bw: 7 }, { v: 1, unit: 'kg', goal: 4, prog: 'ppl', wo: wo.slice(0, 7), rd: { '2026-10-05': 1 }, later: { x: 1 } }, { v: 1, unit: 'kg', goal: 3, wo: [] }]) yes.push(await put(t));
    ok('an old backup, one damaged in places and one with no workouts yet still restore, and Undo gives the forty back', yes.join() === 'Restored 1,Restored 2,Restored 7,Restored 0' && await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).wo.length) === 40, yes);
    await c.close();
  }

  /* ── A DOUBLE TAP ON REMOVE takes one split, not the next one as well ── */


















  /* ── HOLDS, ASSISTED LIFTS AND BADGE GOALS: seconds run past fifty, help is not weight, and a badge is the same in either unit ── */







































  /* ── INTERTWINED ── a one of one, opened by a code: on no shelf until it is won, given to the first phone that uses it, and two koi that wind round each other without ever going through one another */








































  ok('no page errors', errors.length === 0, errors.slice(0, 3));
  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
