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
  {
    const NM = { squat: 'Barbell squat', rdl: 'Romanian deadlift', pullup: 'Pull-ups' };
    const mk = (d, i, w, r) => ({ id: 'w' + i, d, n: 'Legs', s: Date.parse(d + 'T10:00:00'), e: Date.parse(d + 'T11:00:00'), x: Object.keys(NM).map((id) => ({ id, n: NM[id], sets: [1, 2, 3].map(() => ({ w: id === 'pullup' ? 0 : w, r: r || 8 })) })) });
    const WO = [mk('2026-12-01', 0, 60), mk('2026-12-08', 1, 60), mk('2026-12-15', 2, 62.5), mk('2026-12-19', 3, 62.5)], FT = { w1: ['weak'], w2: ['fast', 'hard'], w3: ['weak'] };
    const openEz = async (seed, now) => {
      const c = await browser.newContext(PHONE); await c.addInitScript(freeze((now || '2026-12-22') + 'T09:00:00'));
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({ unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, sex: 'm', wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo: WO, ft: FT }, seed || {})))}); } catch (e) {}`);
      await c.route('https://**', (r) => r.fulfill({ status: 503, body: '{}' }));
      const pg = await c.newPage(); pg.on('pageerror', (e) => errors.push(String(e)));
      await pg.route(/\/lift\/(index\.html)?$/, (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__ez={S:S,lfStart:lfStart,lfAim:lfAim,lfStalled:lfStalled,act:function(){return act},lfRender:lfRender};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(900); return { c, pg };
    };
    const has = async (seed, now) => { const q = await openEz(seed, now), r = await q.pg.evaluate(() => !!document.querySelector('#lfEzCard')); await q.c.close(); return r; };
    const off = await Promise.all([has(), has({ ft: { w1: ['weak'], w2: ['hard'], w3: ['weak'] } }), has({ ft: { w2: ['weak'], w3: ['fast'] } }), has({}, '2027-01-20'), has({ ezn: 'w3' }), has({ ez: ['2026-12-20'] })]);
    ok('three weak or fatigued sessions in a row offer it on Home; a hard one between, only two, an old run, one turned down and one already going do not', off.join() === 'true,false,false,false,false,false', off);
    const RT = { id: 'r1', n: 'Legs', ex: ['squat', 'rdl', 'pullup'], tg: { squat: [3, 6, 10], rdl: [3, 6, 10] } }; /* pull-ups have no plan, so their count comes from last time */
    const go = (pg) => pg.evaluate((rt) => { window.__ez.lfStart(rt); const a = window.__ez.act(); return a.x.map((e) => { const m = window.__ez.lfAim(e); return [e.id, e.sets.length, m.sets.map((q) => q.w).join('/'), m.note].join('|'); }); }, RT);
    const plain = await openEz({ ft: {} }), n0 = await go(plain.pg); await plain.c.close();
    const a = await openEz(), p = a.pg; await p.click('#lfEzCard'); await p.waitForTimeout(400);
    const cd = await p.evaluate(() => { const r = document.querySelector('.lf-gq-c').getBoundingClientRect(); return { h: Math.round(r.height), t: [...document.querySelectorAll('#lfEzAsk .lf-su-r')].map((x) => x.querySelector('b').textContent + ' ' + x.querySelector('em').textContent).join(), b: [...document.querySelectorAll('#lfEzAsk button')].every((x) => x.getBoundingClientRect().height >= 43.9), ez: window.__ez.S.ez }; });
    ok('it opens on a card the size of the others, says exactly what changes, and nothing has started yet', cd.h === 502 && cd.t === 'Your exercises Same,Weights 10% lighter,Sets 1 fewer each,Lasts 7 days' && cd.b && !cd.ez, cd);
    await p.click('#lfEzAsk .lf-su-go'); await p.waitForTimeout(400); const s1 = await p.evaluate(() => ({ ez: JSON.parse(localStorage.getItem('lift.v1')).ez, card: !!document.querySelector('#lfEzCard') })), n1 = await go(p); await p.waitForTimeout(700);
    ok('started, a workout has the same exercises, one set fewer each and a weight about a tenth lighter, with body weight left alone', s1.ez.join() === '2026-12-22' && !s1.card && n1.map((x) => x.split('|')[0]).join() === n0.map((x) => x.split('|')[0]).join() && n1.every((x, i) => +x.split('|')[1] === +n0[i].split('|')[1] - 1) && /^squat\|2\|57\.5\/.*Easy 57\.5 × 8/.test(n1[0]) && /Easy BW × 8/.test(n1[2]), { n0, n1 });
    const ln = await p.evaluate(() => ({ t: [...document.querySelectorAll('.lf-session .lf-cy-top')].map((x) => x.textContent).join(), }));
    ok('and one line at its top says how long is left', ln.t === 'Easier week · 7 days left', ln);
    /* on Home, the same line: pressed it opens the card, and only End it now ends it */
    const hm = await openEz({ ez: ['2026-12-20'] }), hl = () => hm.pg.evaluate(() => { const l = document.querySelector('#lfEzHome'), r = l && l.getBoundingClientRect(); return { t: l && l.querySelector('b').textContent + ' ' + l.querySelector('small').textContent, h: r ? Math.round(r.height) : 0, off: !!document.querySelector('#lfEzCard'), ez: (JSON.parse(localStorage.getItem('lift.v1')).ez || []).join() }; });
    const tp = (q) => hm.pg.evaluate((x) => { const e = document.querySelector(x); if (e) e.click(); }, q), h0 = await hl(); await tp('#lfEzHome'); await hm.pg.waitForTimeout(500); await tp('#lfEzInfo .lf-su-go'); await hm.pg.waitForTimeout(400); const h1 = await hl();
    await tp('#lfEzHome'); await hm.pg.waitForTimeout(500); await tp('#lfEzInfo .lf-su-no'); await hm.pg.waitForTimeout(500); const h2 = await hl(); await hm.c.close();
    const h9 = await openEz({ ez: ['2026-12-16'] }), hz = await h9.pg.evaluate(() => (document.querySelector('#lfEzHome small') || {}).textContent); await h9.c.close();
    ok('Home says how long is left on a line you can press; Keep going leaves it on, End it now ends it there and then', h0.t === 'Easier week 5 days left' && h0.h >= 44 && !h0.off && h1.t === h0.t && h1.ez === '2026-12-20' && h2.t === null && h2.ez === '2026-12-20:2' && hz === 'Last day', { h0, h1, h2, hz });
    /* the X on each, and never beside the cycle set-up card, which comes first */
    const xs = async (seed, ids) => { const q = await openEz(seed), look = () => q.pg.evaluate(() => { const s = JSON.parse(localStorage.getItem('lift.v1')); return [['lfCySet', 'lfEzCard', 'lfEzHome'].filter((i) => document.getElementById(i)).join('+'), (s.ez || []).join(), s.ezn || ''].join('|'); }), out = [await look()]; for (const x of ids) { const h = await q.pg.evaluate((i) => { const e = document.querySelector(i), r = e && e.getBoundingClientRect(); if (e) e.click(); return r ? Math.min(r.width, r.height) : 0; }, x); await q.pg.waitForTimeout(400); out.push((h >= 43.9 || x === '.lf-toast button' ? '' : 'small ') + await look()); } await q.c.close(); return out; };
    const [x1, x2, x3] = await Promise.all([xs({ sex: 'f' }, ['#lfCySetX', '#lfEzCardX']), xs({ sex: 'f', ez: ['2026-12-20'], ft: {} }, ['#lfCySetX', '#lfEzX', '.lf-toast button']), xs({ sex: 'f', cy: { on: 1, pl: 5, cl: 28, d: { '2026-12-01': 2 }, sx: {} } }, [])]);
    ok('one at a time and the cycle first: its set-up card is there alone, closed it gives way to the offer, and the X on that turns it down', x1.join(' > ') === 'lfCySet|| > lfEzCard|| > ||w3', x1);
    ok('with a week on it is the same, and the X on the line ends it, with an Undo that puts it back', x2.join(' > ') === 'lfCySet|2026-12-20| > lfEzHome|2026-12-20| > |2026-12-20:2|w3 > lfEzHome|2026-12-20|', x2);
    ok('with cycle tracking already on, the offer is there', x3.join() === 'lfEzCard||', x3);
    const duo = async (seed) => { const du = await openEz(Object.assign({ sex: 'f', cy: { on: 1, pl: 5, cl: 28, d: { '2026-12-01': 2 }, sx: {} } }, seed)), o = await du.pg.evaluate(() => { const d = document.querySelector('#lfDuo'), r = (e) => e && e.getBoundingClientRect(), n = r(document.querySelector('#lfCyNote')), b = document.querySelector('#lfEzCard, #lfEzHome'), e = r(b), x = r(document.querySelector('#lfEzCardX, #lfEzX')), pills = [...b.querySelectorAll('em, small')].filter((q) => q.getBoundingClientRect().width > 0); return { tall: d ? Math.round(r(d).height) : 0, line: !!n && !!e && !!x && Math.abs((n.top + n.bottom) / 2 - (e.top + e.bottom) / 2) < 2 && n.right <= e.left + 1 && e.right <= x.left + 1, press: Math.min(n.height, e.height, x.height, x.width), kids: document.querySelectorAll('#lfHome > .lf-cy-note, #lfHome > .lf-ezlw').length, say: document.querySelector('#lfCyNote p').textContent, pill: pills.map((q) => q.textContent).join('|') }; }); await du.c.close(); return o; };
    const d1 = await duo({}), d2 = await duo({ ez: ['2026-12-20'] });
    ok('with the cycle on Home the easier week is part of its line, not a second row: one short card that recommends it, with one press for it and one to put it away', d1.tall > 0 && d1.tall <= 66 && d1.line && d1.press >= 44 && d1.kids === 0 && d1.say === 'Try an easier week' && d1.pill === 'See it', d1);
    ok('and once it is on the same line says how long is left', d2.tall <= 66 && d2.line && d2.press >= 44 && d2.say === 'Easier week' && /^(Last day|\d days left)$/.test(d2.pill), d2);
    /* added weight is a weight: it drops by the same tenth, and the coach says it rather than BW */
    const pu = async (w, ez) => { const q = await openEz(Object.assign({ rt: [{ id: 'rp', n: 'Pull', ex: ['pullup'], tg: { pullup: [3, 6, 10] } }], wo: ['2026-12-10', '2026-12-17'].map((d, i) => ({ id: 'u' + i, d, n: 'Pull', rt: 'rp', s: Date.parse(d + 'T07:00:00'), e: Date.parse(d + 'T08:00:00'), x: [{ id: 'pullup', n: 'Pull-ups', sets: [0, 1, 2].map(() => ({ w, r: 8 })) }] })), ft: {} }, ez ? { ez: ['2026-12-20'] } : {})), o = await q.pg.evaluate(() => { const T = window.__ez, a = T.lfAim({ id: 'pullup', tg: [3, 6, 10], sets: [] }); return a.note + '|' + (a.fill || []).map((x) => x && x.w).join('/'); }); await q.c.close(); return o; };
    const [p1, p2, p3, p4] = await Promise.all([pu(50, 1), pu(0, 1), pu(50, 0), pu(1.25, 1)]);
    ok('a weighted pull-up drops its added weight by a tenth in an easier week and the coach says the figure; with nothing added it stays body weight', /^Easy 45 × 8\|45\/45/.test(p1) && /^Easy BW × 8\|0\/0/.test(p2) && /^Easy BW × 8\|0\/0/.test(p4), { p1, p2, p4 });
    ok('and on any other day the coach names the added weight too', /50|52\.5/.test(p3.split('|')[0]) && !/BW/.test(p3), p3);
    /* one off turned down is gone until three more */
    const no = await openEz(); await no.pg.click('#lfEzCard'); await no.pg.waitForTimeout(400); await no.pg.click('#lfEzAsk .lf-su-no'); await no.pg.waitForTimeout(400);
    const nn = await no.pg.evaluate(() => ({ c: !!document.querySelector('#lfEzCard'), s: JSON.parse(localStorage.getItem('lift.v1')) })); await no.c.close();
    ok('Not now puts it away, and starts nothing', !nn.c && nn.s.ezn === 'w3' && !nn.s.ez, [nn.s.ezn, nn.s.ez]); await a.c.close();
    /* after it: the light sessions are stepped over */
    const LW = [WO[2], WO[3], mk('2026-12-23', 8, 55), mk('2026-12-26', 9, 55)], af = async (seed, now) => { const q = await openEz(Object.assign({ wo: LW, ft: {} }, seed), now), r = await q.pg.evaluate(() => { const m = window.__ez.lfAim({ id: 'squat', sets: [{}, {}, {}], tg: [3, 6, 10] }); return [m.sets[0].w, m.note].join('|'); }); await q.c.close(); return r; };
    const [d6, d7, un, cut] = await Promise.all([af({ ez: ['2026-12-22'] }, '2026-12-28'), af({ ez: ['2026-12-22'] }, '2026-12-29'), af({}, '2026-12-29'), af({ ez: ['2026-12-22:2'] }, '2026-12-29')]);
    ok('it ends after seven days and the coach goes on from the weight before it, where the same light week without it would have become the new normal', /^57\.5\|Easy/.test(d6) && /^62\.5\|/.test(d7) && /^55\|/.test(un), { d6, d7, un });
    const cnt = await openEz({ wo: LW.map((w, i) => i < 2 ? w : Object.assign({}, w, { x: w.x.map((e) => Object.assign({}, e, { sets: e.sets.slice(0, 2) })) })), ft: {}, ez: ['2026-12-22'] }, '2026-12-28'), c6 = await go(cnt.pg); await cnt.c.close();
    ok('a third workout in the week is no lighter and no shorter than the first', c6.map((x) => x.split('|')[1]).join() === '2,2,2' && /Easy 57\.5 × 8/.test(c6[0]), c6);
    ok('ended early, only the days it had are stepped over', /^55\|/.test(cut), cut);
    const bad = await openEz({ ez: ['nope', 7, '2026-12-20'], ft: {} }), bz = await bad.pg.evaluate(() => window.__ez.S.ez); await bad.c.close();
    ok('a damaged entry costs itself', bz.join() === '2026-12-20', bz);
  }
  /* ── A REMINDER BEFORE A PERIOD, AND THE CYCLE THAT JUST CLOSED: the reminder is off until turned on, private until told otherwise, booked with the phone and only offered where there is one; the recap comes once, in the first days of a new cycle ── */




































  /* ── THE LIGHT FACE IS WHITE AND ITS ACCENT TYPE READS: a sheet is solid, and the accent as words clears 4.5 to 1 on it ── */















  /* ── A DAY ON THE CALENDAR TAKES A FREEZE: pressing an untrained day the freeze sheet would offer shows Use a freeze with how many are ready; a trained day, a day too far back and a day with none ready do not ── */






















































  /* ── PASTE A WORKOUT FOR TODAY: a session not in the program, read from pasted text, is today's workout all day, starts with its sets, and leaves the program where it was ── */





























  /* ── FOOD NEVER TAKES A ROW: on every state of the Today card it is the small flame beside the card's own button, and with no button it is a small pill at the right, never a bar across ── */



















  /* ── DELETE ALL PROGRAMS: Manage splits can delete every program at once, the one in use included; it warns first, the Undo stays up longer, and Undo puts everything back ── */
























  /* ── CALISTHENICS: a plan with a choice of park or gym and three to five days; its workout is one list of moves with a level and today's one step, the open move showing its sets and the rest under the set; a move whose every set reaches the top moves on a step, and after four steps the next rung is offered ── */





















































































  /* ── LOG A CLASS: Pilates, HIIT and the rest are logged as a kind and minutes, with no sets; it counts toward the week like any workout and reads back as minutes ── */



















  /* ── CARDIO ON ITS OWN, AND ONE CARD FOR ALL OF HOME ── */
  {
    const mk = async (mode, wo) => {
      const c = await browser.newContext(PHONE);
      await c.addInitScript(freeze('2026-12-17T10:00:00'));
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; try { if (!localStorage.getItem('lift.v1')) { localStorage.setItem('lift.mode.v1', '${mode}'); localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', cyQ: 1, wo: wo || [] }))}); } } catch (e) {}`);
      const page = await c.newPage(); page.setDefaultTimeout(6000); page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto(`${BASE}/lift/`); await page.waitForTimeout(1500);
      return { c, page };
    };
    const { c, page } = await mk('dark');
    const door = await page.evaluate(() => { const b = document.querySelector('#lfCdq'); if (!b) return null; const r = b.getBoundingClientRect(), t = document.querySelector('#lfPick').getBoundingClientRect(); return { h: r.height, x: r.right, w: innerWidth, hit: document.elementFromPoint(t.left + 20, t.top + t.height / 2).id }; });
    ok('Home offers Log cardio on the Today line, 44 high, without covering the workout name', !!door && door.h >= 44 && door.x <= door.w && door.hit === 'lfPick', door);
    if (door) {
      await page.click('#lfCdq'); await page.waitForTimeout(500);
      await page.click('#lfAcK [data-k="run"]'); await page.click('#lfAcM .lf-pill[data-m="30"]'); await page.click('#lfAcGo'); await page.waitForTimeout(800);
    }
    const w = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).wo);
    ok('cardio on its own is saved as a workout of cardio, with no sets and no class', w.length === 1 && w[0].n === 'Run' && !!w[0].cd && w[0].cd.k === 'run' && w[0].cd.m === 30 && !w[0].ac && w[0].x.length === 0, w);
    const h1 = await page.evaluate(() => ({ wk: document.querySelector('.lf-pgr-t b').textContent, t: document.querySelector('#lfPick').textContent, sub: document.querySelector('.lf-today .lf-sub').textContent, chips: document.querySelector('.lf-chips') && document.querySelector('.lf-chips').textContent, done: !!document.querySelector('#lfDone'), door: !!document.querySelector('#lfCdq'), re: !!document.querySelector('#lfHmResume'), cd: document.querySelector('.lf-cd-wk .lf-num').textContent }));
    ok('it counts toward the week, marks the day done, and reads in minutes', h1.wk === '1 / 3' && h1.t === 'Run' && /Cardio/.test(h1.sub) && /30 min/.test(h1.chips || '') && !/sets/.test(h1.chips || '') && h1.done && h1.cd === '30 min this week', h1);
    ok('and there is no Resume for it, nor a second Log cardio beside Completed', !h1.door && !h1.re, h1);
    await page.reload(); await page.waitForTimeout(1500);
    ok('it survives a reload', (await page.evaluate(() => (JSON.parse(localStorage.getItem('lift.v1')).wo[0] || {}).cd || {})).m === 30);
    if (await page.locator('#lfPick').count()) await page.click('#lfPick');
    await page.waitForTimeout(1600);
    const sm = await page.evaluate(() => (document.querySelector('#lfFin') || {}).textContent || '');
    ok('opened, it says 30 min and never 0 kg moved or 0 sets', /30\s*min/.test(sm) && !/moved|\b0\s*sets/.test(sm), sm);
    await page.keyboard.press('Escape'); await page.waitForTimeout(500);
    const again = page.locator('#lfAgain');
    if (await again.count()) await again.click();
    await page.waitForTimeout(500);
    ok('Second session offers cardio as well', await page.locator('.lf-li', { hasText: 'Log cardio' }).count() === 1);
    await c.close();

    /* EVERY CARD ON HOME IS TODAY'S CARD: one ground on all of them on either face, darker than the other tabs' cards in dark, and on a lighter page in light */
    const bench = (d) => ({ id: 'n' + d, d: '2026-12-' + d, s: new Date(2026, 11, d, 9).getTime(), e: new Date(2026, 11, d, 10).getTime(), n: 'Push', x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: 60, r: 8 }] }] });
    const look = {};
    for (const m of ['dark', 'light']) {
      const q = await mk(m, [bench(14)]);
      const rd = (id) => q.page.evaluate((id) => { const cs = [...document.querySelectorAll(id + ' .lf-card')].map((e) => { const g = getComputedStyle(e); return g.backgroundColor + '|' + g.boxShadow + '|' + g.borderTopLeftRadius; }); return { n: cs.length, set: [...new Set(cs)], body: getComputedStyle(document.body).backgroundColor, tc: document.querySelector('meta[name="theme-color"]').content }; }, id);
      look[m] = { home: await rd('#lfHome') };
      await q.page.click('.lf-bar [data-v="cal"]'); await q.page.waitForTimeout(500);
      look[m].cal = await rd('#lfCal');
      await q.c.close();
    }
    const D = look.dark, L = look.light;
    ok('every card on Home is the same card, on both faces', D.home.n >= 7 && L.home.n >= 7 && D.home.set.length === 1 && L.home.set.length === 1, look);
    ok('in dark it lets the black page through, where another tab\'s card is solid', /\/ 0\.45\)/.test(D.home.set[0]) && /^rgb\(20, 20, 23\)/.test(D.cal.set[0]), look);
    ok('in light the cards stay white on a lighter page than the other tabs', /^rgb\(255, 255, 255\)/.test(L.home.set[0]) && L.home.body === 'rgb(249, 249, 251)' && L.home.tc === '#f9f9fb' && L.cal.body === 'rgb(242, 242, 247)' && L.cal.tc === '#f2f2f7', look);
  }
  /* ── SINGLE SIDE: an exercise done one side at a time logs left and right reps side by side in the same row size; the set keeps both and its reps are the lower of the two ── */












































  /* ── FOOD IS A FLAME BESIDE START: shut it is a round mark that leaves Start the row, the first press grows the word, the second opens FUEL2 ── */






































  /* ── THE PROGRAM IS NEVER RESHAPED: whatever your muscle targets say, a day starts exactly as written, nothing is added, dropped or moved, and nothing is called recommended ── */





















  /* ── A SWAP IS YOUR OWN CHOICE ── */

















  /* ── THE TWO NEW BARS ── */





















  /* ── THE TWO ROWS ARE THE APP'S OWN UNTIL YOU TOUCH THEM ── */





























  /* ── READING A SPLIT: an exercise it cannot place is made, and a line that offers two is a choice ── */
  {
    const read = async (text, save) => {
      const o = await open({});
      const p = o.page;
      await p.click('.lf-bar [data-v="lib"]'); await settle(p);
      await p.click('#lfNewSplit'); await settle(p); await p.locator('.ai-seg [data-t="paste"]').last().click();
      await p.locator('.lf-sheet').last().locator('#lfSpPaste').fill(text); await p.waitForTimeout(800);
      return o;
    };
    const exs = (p) => p.evaluate(() => (JSON.parse(localStorage.getItem('lift.v1')).ex || []).map((e) => e.n + ':' + e.m));
    {
      const o = await read('Legs\nHip hinge drill 3x10\nSuper strange lift 3x5\nBack squat 4x6');
      const p = o.page, btns = await p.evaluate(() => [...document.querySelectorAll('.lf-sp-mk')].map((b) => b.textContent));
      ok('an exercise it cannot place offers to be made, with its muscle read off the name', btns.join('|') === 'Create · Lower back|Create · Other', btns);
      await p.evaluate(() => document.querySelector('.lf-sp-mk').click()); await p.waitForTimeout(400);
      ok('making it puts it in the library and matches the row to it', (await exs(p)).join() === 'Hip hinge drill:Lower back' && await p.locator('.lf-sp-mk').count() === 1, await exs(p));
      await p.locator('.lf-sheet').last().locator('#lfSpN').fill('Test split'); await p.locator('.lf-sheet').last().locator('#lfSpSave').click(); await p.waitForTimeout(900);
      ok('saving the split keeps it', (await exs(p)).join() === 'Hip hinge drill:Lower back', await exs(p));
      await o.c.close();
    }
    {
      const o = await read('Legs\nHip hinge drill 3x10\nBack squat 4x6');
      const p = o.page;
      await p.evaluate(() => document.querySelector('.lf-sp-mk').click()); await p.waitForTimeout(400);
      await p.locator('.lf-sheet').last().locator('.lf-x').first().click(); await p.waitForTimeout(700);
      ok('closing the split without saving takes what was made for it out of the library again', (await exs(p)).length === 0, await exs(p));
      await o.c.close();
    }
    {
      const o = await read('Legs\nLying hamstring curls or seated hamstring curls 3x10\nLying / seated hamstring curls 3x8\nFoo bar or Baz lift 3x10\nBack squat 4x6');
      const p = o.page;
      const rows = await p.evaluate(() => [...document.querySelectorAll('.lf-sp-day .lf-li')].map((r) => ({ t: r.querySelector('b').textContent, ch: [...r.querySelectorAll('.lf-sp-ab')].map((b) => b.textContent) })));
      ok('a line offering two exercises is a choice of those two, said once and said by a slash', rows[0].ch.join('|') === 'Lying leg curls|Seated leg curls' && rows[1].ch.join('|') === 'Lying leg curls|Seated leg curls', rows);
      ok('a half it does not know is offered to be made', rows[2].ch.length === 2 && rows[2].ch.every((c) => /^\+ /.test(c)), rows[2]);
      await p.evaluate(() => document.querySelectorAll('.lf-sp-ab')[1].click()); await p.waitForTimeout(400);
      const after = await p.evaluate(() => [...document.querySelectorAll('.lf-sp-day .lf-li b')].map((b) => b.textContent));
      ok('picking one settles the row on it', after[0] === 'Seated leg curls', after);
      await p.evaluate(() => document.querySelector('.lf-sp-ab.is-new').click()); await p.waitForTimeout(400);
      ok('making the unknown half makes just that exercise', (await exs(p)).length === 1, await exs(p));
      ok('and a name with a slash and nothing known stays one name', await (async () => { const o2 = await read('Legs\nFoo bar / Baz lift 3x10\nBack squat 4x6'); const n = await o2.page.locator('.lf-sp-ab').count(); await o2.c.close(); return n === 0; })());
      await o.c.close();
    }
  }

  /* ── A SPLIT SETS THE WEEK'S GOAL TO ITS DAYS ── */



















  /* ── SAVING TARGETS SAVES WHAT YOU PUT ── */





















  /* ── THE MONTH WRAPPED: a story of the month, and the photos it is shared as ── */












































































  /* ── THE PHOTOS: a finished workout as a still picture for a story, in fourteen looks that all say the same things ── */





























































  /* ── STICKERS: a finished workout as a see-through picture for your own story ── */
  {
    const E = (id, n, w, k) => ({ id, n, sets: Array.from({ length: k }, () => ({ w, r: 5 })) }), D = (id, d, n, x, o) => { const t = new Date(`${d}T07:00:00`).getTime(); return Object.assign({ id, d, s: t, e: t + 58 * 60000, n, x }, o || {}); };
    const push = (a, b, c) => [E('bench', 'Barbell bench press', a, 6), E('inclbb', 'Incline barbell bench press', b, 6), E('latraise', 'Lateral raises', c, 6)], past = ['2026-10-05', '2026-10-12', '2026-10-19'].map((d, i) => D('p' + i, d, 'Push A', push(95, 60, 14)));
    /* what the big preview says: its letters in order, with the spaces out, because the tight type is drawn a letter at a time */
    const spy = `(() => { const C = CanvasRenderingContext2D.prototype, ft = C.fillText, cr = C.clearRect, di = C.drawImage; C.drawImage = function () { this.canvas.__m = (this.canvas.__m || 0) + 1; return di.apply(this, arguments); }; C.clearRect = function () { this.canvas.__t = ''; this.canvas.__m = 0; return cr.apply(this, arguments); }; C.fillText = function (t) { this.canvas.__t = (this.canvas.__t || '') + String(t).replace(/\\s/g, ''); return ft.apply(this, arguments); }; })();`;
    const app = `window.__calls = []; window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: new Proxy({}, { get: (t, k) => (a) => { window.__calls.push([k, a]); return Promise.resolve(k === 'shareSticker' ? { ok: true, via: a.kind } : {}); } }) } };`;
    const go = async (last, o) => {
      o = o || {}; const c = await browser.newContext(o.ctx ? Object.assign({}, PHONE, o.ctx) : PHONE); await c.addInitScript(freeze('2026-10-30T18:00:00')); await c.addInitScript(spy); if (o.app) await c.addInitScript(app);
      await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [...past, last] }))}); } catch (e) {} window.__lfNoIntro = 1;`);
      const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e))); await p.goto(`${BASE}/lift/`); await p.waitForTimeout(700);
      await p.click('#lfPick'); await settle(p); await p.evaluate(() => document.querySelector('#lfFinShare').click()); await settle(p); if (o.cards) { await p.waitForFunction(() => { const b = document.querySelector('#lfTkAdd'); return b && !b.disabled; }, null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(200); return { c, p }; } await p.click('#lfShStk');
      await p.waitForFunction(() => { const q = document.querySelector('#lfTkPv canvas'); return q && q.__t; }, null, { timeout: 8000 }).catch(() => {}); return { c, p };
    };
    const every = (p) => p.evaluate(() => [...document.querySelectorAll('.lf-tk-g button')].map((q) => { q.click(); const v = document.querySelector('#lfTkPv canvas'); return [q.dataset.n, v.__t.toLowerCase(), v.width, v.height, v.__m]; }));
    const [A, B, C0, R1, M0, S3] = await Promise.all([go(D('z', '2026-10-30', 'Push A', push(100, 60, 14)), { app: 1 }), go(D('z', '2026-10-30', 'Push A', push(100, 65, 16))), go(D('z', '2026-10-30', 'Push A', push(95, 60, 14))), go(D('z', '2026-10-30', 'Cardio', [], { cd: { k: 'row', m: 25 } })), go(D('z', '2026-10-30', 'Push A', push(95, 60, 14), { s: 0, e: 0 })), go(D('z', '2026-10-30', 'Upper body strength and conditioning', push(100, 60, 14)), { ctx: { viewport: { width: 320, height: 568 } } })]);
    {
      const p = A.p, st = await p.evaluate(() => ({ tabs: ['#lfShCd', '#lfShStk', '#lfShPh'].map((q) => document.querySelector(q).getAttribute('aria-pressed')).join(), n: document.querySelectorAll('.lf-tk-g button').length, vid: document.querySelectorAll('#lfPhShare').length, foot: [...document.querySelectorAll('.lf-sheet:last-of-type .lf-sh-ft button')].map((q) => q.textContent).join('|') }));
      ok('the stickers are a tab of their own, eighteen of them', st.tabs === 'false,true,false' && st.n === 18 && st.vid === 0 && st.foot === 'Copy|Add to story', st);
      const all = await every(p), bad = all.filter(([n, t]) => !(t.includes('pusha') && t.includes('58') && t.includes('18') && t.includes('fri') && t.includes('30') && t.includes('oct') && t.includes('barbellbenchpress') && t.includes('100kg')));
      ok('every one has the name, the minutes, the sets, the day, and the record with its weight', all.length === 18 && !bad.length, bad);
      const pics = all.filter((q) => q[4]).map((q) => q[0] + q[4]).join();
      ok('the app\'s icon is on the three a phone would show it on, its bar is printed on two, and no other has either', pics === 'Notification1,Live activity1,AirDrop1,Receipt1,Boarding pass1', pics);
      ok('and nothing else: no reps, volume or streak', all.every(([, t]) => !/reps|moved|streak|badge|×/.test(t)), all.filter(([, t]) => /reps|moved|streak|badge|×/.test(t)));
      await p.click('.lf-tk-g [data-n="Receipt"]'); await p.click('#lfTkCopy'); await p.waitForFunction(() => window.__calls.some((q) => q[0] === 'shareSticker')); await p.waitForTimeout(200);
      const said = await p.evaluate(() => (document.querySelector('.lf-toast') || {}).textContent || ''); await p.click('#lfTkAdd'); await p.waitForFunction(() => window.__calls.filter((q) => q[0] === 'shareSticker').length === 2);
      const sent = await p.evaluate(async () => { const q = window.__calls.filter((x) => x[0] === 'shareSticker').map((x) => x[1]), i = new Image(); i.src = 'data:image/png;base64,' + q[1].data; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const a = (x, y) => g.getImageData(x, y, 1, 1).data[3]; return { kinds: q.map((x) => x.kind).join(), w: i.width, clear: [a(2, 2), a(i.width - 3, i.height - 3)].join(), mid: a(i.width / 2 | 0, i.height / 2 | 0) }; });
      ok('in the app Copy and Add to story hand over the sticker as a sharp picture with nothing behind it', /Copied/.test(said) && sent.kinds === 'copy,instagram' && sent.w > 900 && sent.clear === '0,0' && sent.mid === 255, [said, sent]);
      await p.click('#lfShPh'); await p.waitForTimeout(900); const v = await p.evaluate(() => [document.querySelectorAll('.lf-ph-g button').length, document.querySelectorAll('.lf-tk-g').length].join());
      await p.click('#lfShStk'); await p.waitForTimeout(900); const w = await p.evaluate(() => [document.querySelectorAll('.lf-ph-g').length, document.querySelectorAll('.lf-tk-g button').length, document.querySelector('.lf-tk-g [data-n="Receipt"]').getAttribute('aria-pressed')].join());
      ok('Photos is one tab away, and the stickers are as they were when you come back', v === '14,0' && w === '0,18,true', [v, w]);
      await p.reload(); await p.waitForTimeout(700); await p.click('#lfPick'); await settle(p); await p.evaluate(() => document.querySelector('#lfFinShare').click()); await settle(p); await p.waitForTimeout(400);
      ok('the one you picked is picked next time', await p.evaluate(() => document.querySelector('.lf-tk-g [aria-pressed="true"]').dataset.n) === 'Receipt');
    }
    {
      const all = await every(B.p), bad = all.filter(([n, t]) => !(/prs/.test(t) && /3/.test(t)) || /barbell|100kg/.test(t)); ok('three records are counted, not listed', !bad.length, bad);
      const no = (await every(C0.p)).filter(([, t]) => /pr[s:!]|newpr|pr$/.test(t.replace(/press/g, ''))); ok('with no record there is no line about one', !no.length, no);
      const s = await B.p.evaluate(async () => { let f = null; navigator.share = (q) => { f = q.files[0]; return Promise.resolve(); }; document.querySelector('#lfTkAdd').click(); await new Promise((r) => setTimeout(r, 700)); return f && [f.name, f.type, f.size > 2000].join(); });
      ok('in a browser Add to story shares the picture as a file', s === 'solva-2026-10-30.png,image/png,true', s);
    }
    {
      const all = await every(R1.p); ok('cardio on its own says its minutes, never "0 sets", and is not offered the one that counts them', all.length === 17 && !all.some(([n]) => n === 'Combo') && all.every(([, t]) => t.includes('25') && !/set/.test(t)), all.filter(([, t]) => !t.includes('25') || /set/.test(t)));
      const m = await every(M0.p); ok('a workout with no times on it has no clock stickers and claims no minutes', m.length === 15 && !m.some(([n, t]) => n === 'Alarm' || n === 'Lock screen' || n === 'Live activity' || /min|time/.test(t)), m.map((q) => q[0]));
      const all3 = await every(S3.p), g = await S3.p.evaluate(() => { const sh = [...document.querySelectorAll('.lf-sheet')].pop(), pv = document.querySelector('#lfTkPv').getBoundingClientRect(), cv = document.querySelector('#lfTkPv canvas').getBoundingClientRect(); return { small: [...sh.querySelectorAll('button')].filter((q) => { const r = q.getBoundingClientRect(); return r.width < 44 || r.height < 38; }).length, side: sh.scrollWidth > sh.clientWidth || document.documentElement.scrollWidth > innerWidth, fits: cv.width <= pv.width + 1 && cv.height <= pv.height + 1 }; });
      ok('a long name is whole on every one, never cut with dots', all3.every(([, t]) => !t.includes('\u2026') && t.includes('upperbodystrength') && t.includes('conditioning')), all3.filter(([, t]) => t.includes('\u2026') || !t.includes('conditioning')));
      ok('on the smallest phone every button can be pressed and nothing runs off the side', g.small === 0 && !g.side && g.fits, g);
    }
    /* ── THE CARDS: a see-through card of the whole workout, to lay on a photo of your own ── */
    {
      const pos = `(() => { const C = CanvasRenderingContext2D.prototype, ft = C.fillText; C.fillText = function (t, x, y) { const w = this.measureText(t).width, k = this.getTransform().a, a = this.textAlign; (this.canvas.__x = this.canvas.__x || []).push({ t: String(t).replace(/\u00a0/g, ' ').trim(), l: a === 'right' ? x - w : x, r: a === 'right' ? x : x + w, y, W: this.canvas.width / k, H: this.canvas.height / k, col: String(this.fillStyle), px: parseFloat(/([\\d.]+)px/.exec(this.font)[1]) }); return ft.apply(this, arguments); }; })();`;
      const deck = async (last, o) => { const g = await go(last, Object.assign({ cards: 1 }, o || {})); await g.p.evaluate(pos); g.l = await g.p.evaluate(() => ['#lfCdDk', '#lfCdLt'].flatMap((t) => { document.querySelector(t).click(); return [...document.querySelectorAll('.lf-cd-g button')]; }).map((b, i, a) => { document.querySelector(i < a.length / 2 ? '#lfCdDk' : '#lfCdLt').click(); const v = document.querySelector('#lfCdPv canvas'); v.__x = []; b.click(); return { n: b.dataset.n, on: b.getAttribute('aria-pressed'), w: v.width, h: v.height, tx: v.__x.slice(), all: '|' + v.__x.map((q) => q.t).join('|') + '|' }; })); return g; };
      const long = Array.from({ length: 12 }, (_, i) => ({ id: 'zz' + i, n: 'Chest supported dumbbell row ' + (i + 1), sets: Array.from({ length: i % 3 ? 3 : 9 }, (_, j) => ({ w: 100 + j * 2.5, r: 12 })) }));
      const [K, L, C1, T0] = await Promise.all([deck(D('z', '2026-10-30', 'Push A', push(100, 60, 14)), { app: 1 }), deck(D('z', '2026-10-30', 'Upper body strength and conditioning', long), { ctx: { viewport: { width: 320, height: 568 } } }), deck(D('z', '2026-10-30', 'Cardio', [], { cd: { k: 'row', m: 25 } })), deck(D('z', '2026-10-30', 'Core', [{ id: 'plank', n: 'Plank', sets: [{ w: 0, r: 60 }] }, { id: 'pushup', n: 'Push-ups', sets: [{ w: 0, r: 20 }, { w: 0, r: 18 }] }]))]);
      const both2 = (q) => q + ',' + q.split(',').map((z) => z + ' light').join(), both = both2('List,Big number,No weights,Small,Strip,Table,Best lift,Records,Last time,Muscles,Names,Tall,Four figures,Week');
      ok('Share to story opens on the cards, every way that suits the workout, dark and light', K.l.map((q) => q.n).join() === both && K.l.every((q) => q.on === 'true') && await K.p.evaluate(() => document.querySelector('#lfShCd').getAttribute('aria-pressed')) === 'true', K.l.map((q) => q.n));
      const at = (q, t) => q.tx.find((z) => z.t === t), side = K.l.filter((q) => { const a = at(q, 'Solva'), b = at(q, 'Push A'), c = at(q, 'Today\u2019s work'); return !(a && b && c && a.r < q.tx[0].W / 2 && Math.abs(b.r - c.r) < 1 && b.r > a.W * .9 && b.l > a.r && c.y < b.y); });
      ok('on every one Solva is on the left, and Today\u2019s work and the name of the workout are on the right', !side.length, side.map((q) => [q.n, q.all]));
      const sets = K.l.filter((q) => /^(List|Big)/.test(q.n) && !((q.all.match(/\|100 × 5(?=\|)/g) || []).length === 6 && (q.all.match(/\|60 × 5(?=\|)/g) || []).length === 6 && (q.all.match(/\|14 × 5(?=\|)/g) || []).length === 6 && /\+5 kg/.test(q.all)));
      ok('the list and the big number have every set of every exercise, and what a record went up by', !sets.length, sets.map((q) => [q.n, q.all]));
      const num = K.l.concat(L.l).filter((q) => q.tx.some((z) => /^\d\d?$/.test(z.t) && z.px < 40 && z.l < z.W * .2)); ok('and no numbers down the left', !num.length, num.map((q) => [q.n, q.all]));
      const nw = K.l.filter((q) => /^No weights/.test(q.n) && (/kg|100|×/.test(q.all) || !/6 sets, 30 reps/.test(q.all))); ok('No weights has none on it', !nw.length, nw.map((q) => q.all));
      ok('the small one says the best set of each', K.l.filter((q) => /^Small/.test(q.n)).every((q) => /\|Barbell bench press\|100 × 5\|/.test(q.all)), K.l.filter((q) => /^Small/.test(q.n)).map((q) => q.all));
      const every4 = [K, L, C1, T0].flatMap((g) => g.l), out = every4.flatMap((q) => q.tx.filter((z) => z.l < 30 || z.r > z.W - 30 || z.y > z.H - 14 || z.px < 21).map((z) => [q.n, z])), lap = every4.flatMap((q) => q.tx.filter((a, i) => q.tx.some((b, j) => j > i && Math.abs(a.y - b.y) < 8 && a.l < b.r - 1 && b.l < a.r - 1)).map((a) => [q.n, a.t]));
      ok('a long workout, cardio and one with no weights in it: nothing runs off a card and no two words touch', !out.length && !lap.length, [out.slice(0, 5), lap.slice(0, 5)]);
      ok('twelve exercises are all on it, and a card is still no taller than a story', L.l.every((q) => (/^(Strip|Best|Four|Week)/.test(q.n) || long.every((e) => q.all.includes(e.n.slice(0, 20)))) && q.h / q.w < 16 / 9 * 1.5) && !L.l.some((q) => /undefined|NaN/.test(q.all)), L.l.map((q) => [q.n, (q.h / q.w).toFixed(2)]));
      ok('cardio has its minutes and never no sets, and seconds held are not counted as reps', C1.l.map((q) => q.n).join() === both2('List,Big number,Strip,Week') && C1.l.every((q) => /25/.test(q.all) && !/\b0 |sets/i.test(q.all)) && T0.l.filter((q) => /^(No weights|List|Strip|Tall|Four)/.test(q.n)).every((q) => /\|Reps\|38\|/.test(q.all)) && !T0.l.some((q) => /\b98\b/.test(q.all)), [C1.l.map((q) => q.all), T0.l.map((q) => q.all)]);
      const says = (g, n, re) => g.l.filter((q) => q.n.startsWith(n)).length === 2 && g.l.filter((q) => q.n.startsWith(n)).every((q) => re.test(q.all)), txt = (g, n) => (g.l.find((q) => q.n === n) || {}).all;
      ok('Table has the sets, the reps and the best of each', says(K, 'Table', /\|Barbell bench press\|6\|30\|100 × 5\|/), txt(K, 'Table'));
      ok('Best lift is the record, and says by how much', says(K, 'Best lift', /\|Barbell bench press\|100\|kg\|for 5 reps, 6 sets\|New record, \+5 kg\|/), txt(K, 'Best lift'));
      ok('Records says how many, and is not there without one', says(K, 'Records', /\|New record\|Barbell bench press\|for 5 reps\|100 kg\|\+5 kg\|/) && ![L, C1, T0].some((g) => txt(g, 'Records')), txt(K, 'Records'));
      ok('Last time puts the two weights side by side in full, and is not there on a first go', says(K, 'Last time', /\+\d+%\|on last time\|Last time\|Today\|Weight, kg\|5,070\|5,220\|/) && ![L, C1, T0].some((g) => txt(g, 'Last time')), txt(K, 'Last time'));
      ok('Muscles has each with its sets', says(K, 'Muscles', /\|Chest\|12 sets\|.*\|6 sets\|/), txt(K, 'Muscles'));
      ok('Week has the seven days and where the week stands', K.l.concat(C1.l).filter((q) => /^Week/.test(q.n)).length === 4 && K.l.concat(C1.l).filter((q) => /^Week/.test(q.n)).every((q) => /\|1 of 3\|workouts this week\|Mon\|Tue\|Wed\|Thu\|Fri\|Sat\|Sun\|/.test(q.all)), txt(K, 'Week'));
      ok('Two columns is for four exercises or more and Tall for eight or fewer', !!txt(L, 'Two columns') && !txt(K, 'Two columns') && !!txt(K, 'Tall') && !txt(L, 'Tall'));
      const one = await K.p.evaluate(() => { document.querySelector('#lfCdDk').click(); const n = document.querySelectorAll('.lf-cd-g button').length, a = document.querySelectorAll('.lf-cd-g [aria-pressed="true"]').length; return [n, a, document.querySelector('#lfCdDk').getAttribute('aria-pressed'), document.querySelector('#lfCdLt').getAttribute('aria-pressed')].join(); });
      ok('Dark and Light is one switch, so each card is there once', one === '14,1,true,false', one);
      const g3 = await L.p.evaluate(() => { const sh = [...document.querySelectorAll('.lf-sheet')].pop(), pv = document.querySelector('#lfCdPv').getBoundingClientRect(), cv = document.querySelector('#lfCdPv canvas').getBoundingClientRect(); return { small: [...sh.querySelectorAll('button')].filter((q) => { const r = q.getBoundingClientRect(); return r.width < 44 || r.height < 38; }).length, side: sh.scrollWidth > sh.clientWidth || document.documentElement.scrollWidth > innerWidth, fits: cv.width <= pv.width && cv.height <= pv.height }; });
      ok('on the smallest phone every button can be pressed and nothing runs off the side of the cards', g3.small === 0 && !g3.side && g3.fits, g3);
      /* what is handed over: see-through, dark enough or pale enough to read, and nothing at its corners */
      const hand = async (n) => { await K.p.click(/ light$/.test(n) ? '#lfCdLt' : '#lfCdDk'); await K.p.click(`.lf-cd-g [data-n="${n}"]`); await K.p.evaluate(() => { window.__calls = window.__calls.filter((q) => q[0] !== 'shareSticker'); }); await K.p.click('#lfTkAdd'); await K.p.waitForFunction(() => window.__calls.some((q) => q[0] === 'shareSticker')); await K.p.waitForTimeout(150); return K.p.evaluate(async () => { const q = window.__calls.find((x) => x[0] === 'shareSticker')[1], i = new Image(); i.src = 'data:image/png;base64,' + q.data; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const a = (x, y) => [...g.getImageData(x, y, 1, 1).data]; return { k: q.kind, w: i.width, c: a(1, 1)[3], m: a(30, i.height / 2 | 0) }; }); };
      const dk = await hand('List'), lt = await hand('List light');
      ok('Add to story hands over a sharp see-through card, dark or light, the photo still showing through it', dk.k === 'instagram' && dk.w === 1720 && dk.c === 0 && lt.c === 0 && dk.m[0] < 40 && lt.m[0] > 235 && [dk, lt].every((q) => q.m[3] > 140 && q.m[3] < 225), [dk, lt]);
      await K.p.reload(); await K.p.waitForTimeout(700); await K.p.click('#lfPick'); await settle(K.p); await K.p.evaluate(() => document.querySelector('#lfFinShare').click()); await settle(K.p);
      ok('the card you picked is picked next time', await K.p.evaluate(() => (document.querySelector('.lf-cd-g [aria-pressed="true"]') || { dataset: {} }).dataset.n) === 'List light');
      await Promise.all([K, L, C1, T0].map((q) => q.c.close()));
    }
    const sw = require('fs').readFileSync(require('path').join(__dirname, '..', 'ios-wrapper/capacitor-widget-bridge/ios/Sources/LiftWidgetsPlugin/LiftWidgetsPlugin.swift'), 'utf8');
    ok('the iPhone side is registered, and what goes to Instagram can be pasted too', /CAPPluginMethod\(name: "shareSticker"/.test(sw) && /@objc func shareSticker/.test(sw) && /sharedSticker\.stickerImage/.test(sw) && /"public\.png": data/.test(sw));
    ok('the loud two say your own workout: Fire is its name and Combo its number of sets, and K.O. has gone', await S3.p.evaluate(() => { const say = (n) => { document.querySelector(`.lf-tk-g [data-n="${n}"]`).click(); return document.querySelector('#lfTkPv canvas').__t; }; return /^UPPERBODY/.test(say('Fire')) && /^(18)+/.test(say('Combo')) && /SET/.test(say('Combo')) && !document.querySelector('.lf-tk-g [data-n="Knock-out"]'); }));
    await Promise.all([A, B, C0, R1, M0, S3].map((q) => q.c.close()));
  }

  /* ── FOUND BY TESTING THE WHOLE APP: a day logged is the day it is, a week keeps the goal it had, and the figures say what happened ── */











































































  /* ── GARMIN: which watch, three steps, and the runs and rides it put into Health land on their days ── */











































  /* ── THE CYCLE FROM HOME: started and ended in one press, spotting that moves nothing, mild and strong, and a word the day before ── */































































  /* ── DESCRIBE YOUR SPLIT: a sentence is read by the AI into facts, the split is built here, and it can always be picked by hand */
















































































  /* ── THE MAKER'S PAGE: six totals, on one phone ── */


















  /* ── THE WEEK SHARED: the weekly review as the same eight photos ── */






















  /* ── THE FIGHT NAMES: fifteen titles, each earned by a challenge of its own, each with its own motion, and a flair that plays with the name and comes with it ── */






































  /* ── A MUSCLE'S PAGE: press a muscle and it opens on its status; Stats, top right, opens the parts doing the work ── */


















































  /* ── THE VOLUME CHECK: every muscle is judged against its own range, worked out, never a fixed line of text ── */
  {
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-10-30T18:00:00'));
    await c.addInitScript(`try { localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul', xp: 'adv', zn: 1 }))}); } catch (e) {} window.__lfNoIntro = 1;`);
    const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e)));
    await p.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__vv={S:S,lfVolAssess:lfVolAssess,lfVolRange:lfVolRange,lfVolWeek:lfVolWeek,lfVolPlan:lfVolPlan,zVal:zVal,LF_REF:LF_REF,zRange:zRange,lfRegion:lfRegion,lfRegionNow:lfRegionNow};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
    await p.goto(`${BASE}/lift/`); await p.waitForTimeout(700);
    const asses = (m, v, o) => p.evaluate(([m, v, o]) => { const V = window.__vv; if (o.xp) V.S.xp = o.xp; const prog = V.lfVolWeek(); return V.lfVolAssess(m, v, Object.assign({ zn: 1, pri: false, prog }, o)); }, [m, v, o || {}]);
    const SCREEN = { Quads: 19, Hamstrings: 20, Calves: 20, Glutes: 19, Abs: 20, Chest: 19, Back: 20, Triceps: 19, Biceps: 19, 'Rear delts': 20, 'Lower back': 20 };
    const all = {}; for (const m of Object.keys(SCREEN)) all[m] = await asses(m, SCREEN[m], { xp: 'adv' });
    const st = Object.keys(all).map((m) => all[m].status), tx = Object.keys(all).map((m) => all[m].say.t);
    ok('the eleven targets on your screen do not all get the same message: they are judged one by one', new Set(st).size >= 3 && new Set(tx).size >= 3, Object.keys(all).map((m) => m + ' ' + SCREEN[m] + ' ' + all[m].status));
    ok('each muscle has its own range, and the ranges differ: back takes more than glutes, lower back about half of chest', all.Back.hi > all.Glutes.hi && all['Lower back'].hi < all.Chest.hi && new Set(Object.keys(all).map((m) => all[m].lo + '-' + all[m].hi)).size >= 5, Object.keys(all).map((m) => m + ' ' + all[m].lo + '-' + all[m].hi));
    ok('the same 20 sets is high for back and calves, very high for hamstrings, and potentially excessive for lower back: each against its own range', all.Back.status === 'high' && all.Calves.status === 'high' && all.Hamstrings.status === 'vhigh' && all['Lower back'].status === 'excess', ['Back', 'Hamstrings', 'Calves', 'Lower back'].map((m) => m + ' ' + all[m].status));
    ok('19 quads and 19 chest are only high, not very high, because their ranges are higher', all.Quads.status === 'high' && all.Chest.status === 'high' && all.Glutes.status === 'vhigh', [all.Quads.status, all.Chest.status, all.Glutes.status]);
    ok('and there is no generic "perfect for growth" anywhere in the app', !/Perfect for growth/.test(require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'index.html'), 'utf8')));
    /* the statuses, in order, for one muscle: below, within, high, very high, excessive */
    const ladder = []; for (const v of [3, 5, 13, 16, 19, 23, 28]) ladder.push((await asses('Chest', v, { xp: 'adv' })).status);
    ok('one muscle walks through the statuses as its target rises: very low and below, within, high, very high, excessive', ladder.join() === 'below,below,within,within,high,vhigh,excess', ladder);
    ok('a short, different sentence for each', (await asses('Chest', 5, { xp: 'adv' })).say.t === 'Below recommended volume.' && (await asses('Chest', 13, { xp: 'adv' })).say.t === 'Within recommended range.' && (await asses('Chest', 19, { xp: 'adv' })).say.t === 'High weekly volume.' && /Very high volume\. Consider lowering volume/.test((await asses('Chest', 23, { xp: 'adv' })).say.t) && /Potentially excessive\. Consider lowering volume/.test((await asses('Chest', 28, { xp: 'adv' })).say.t) && (await asses('Chest', 3, { xp: 'adv' })).say.t === 'Very low volume.');
    /* how long you have trained moves every range */
    const nb = await asses('Chest', 19, { xp: 'new' }), ad = await asses('Chest', 19, { xp: 'adv' });
    ok('how long you have trained moves the range: 19 chest sets is very high for a beginner and only high for an experienced lifter, and the beginner\'s range and ceiling sit lower', nb.status === 'vhigh' && ad.status === 'high' && nb.hi < ad.hi && nb.ceil < ad.ceil, [nb.status, nb.lo + '-' + nb.hi, ad.status, ad.lo + '-' + ad.hi]);
    /* the mode moves it too */
    const mn = await asses('Chest', 13, { xp: 'adv', zn: 0 }), pu = await asses('Chest', 19, { xp: 'adv', zn: 2 }), bu = await asses('Chest', 19, { xp: 'adv', zn: 1 }), pp = await asses('Chest', 19, { xp: 'adv', zn: 2, pri: true });
    ok('Maintain judges against a maintenance range: 13 chest sets is above it, and the wording says maintenance', ['high', 'vhigh'].indexOf(mn.status) >= 0 && mn.hi < ad.hi && (await asses('Chest', 7, { xp: 'adv', zn: 0 })).say.t === 'Within maintenance range.', [mn.status, mn.lo + '-' + mn.hi]);
    ok('Push moves the range up: the same 19 chest sets is high on Build and within range on Push, and a priority muscle on Push has more room, never past the ceiling', bu.status === 'high' && pu.status === 'within' && pp.hi > pu.hi && pp.hi <= pp.ceil, [bu.status, pu.status, pu.hi, pp.hi]);
    /* the reference table: every muscle, in order, with a justification kept beside it */
    const tbl = await p.evaluate(() => { const V = window.__vv; return Object.keys(V.LF_REF).map((m) => [m].concat(V.LF_REF[m])); });
    ok('the reference table is five ordered points for every muscle: maintenance, minimum effective, productive low, productive high, ceiling', tbl.length >= 17 && tbl.every((r) => r[1] <= r[2] && r[2] <= r[3] && r[3] < r[4] && r[4] < r[5]), tbl.filter((r) => !(r[1] <= r[2] && r[2] <= r[3] && r[3] < r[4] && r[4] < r[5])));
    ok('the table says it is a recommendation, not a limit, and names its evidence', /not physiological limits/.test(require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'index.html'), 'utf8')) && /Pelland/.test(require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'index.html'), 'utf8')) && /ACSM/.test(require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'index.html'), 'utf8')));
    const grid = await p.evaluate(() => { const V = window.__vv, o = {}; ['new', 'some', 'adv'].forEach((x) => [0, 1, 2].forEach((z) => { o[x + z] = V.zRange('Chest', z, false, x); })); return o; });
    ok('every mode and every level has its own chest range: Beginner, Intermediate and Experienced sit progressively higher on Build and on Push', grid.new1.hi < grid.some1.hi && grid.some1.hi < grid.adv1.hi && grid.new2.hi < grid.some2.hi && grid.some2.hi < grid.adv2.hi && grid.adv0.hi < grid.adv1.lo + 2 && grid.adv1.hi <= grid.adv2.hi, grid);
    ok('and Maintain sits below Build for everyone', ['new', 'some', 'adv'].every((x) => grid[x + '0'].hi <= grid[x + '1'].lo + 1 && grid[x + '0'].lo < grid[x + '1'].lo));
    ok('the levels are named Beginner, Intermediate and Experienced', await p.evaluate(() => { const t = document.documentElement.innerHTML; return /Beginner/.test(t) && /Intermediate/.test(t) && /Experienced/.test(t); }));
    /* the target is not the programme */
    const w = await p.evaluate(() => { const V = window.__vv, a = V.lfVolWeek({ Chest: 12 }), b = V.lfVolWeek({ Chest: 20 }); return { lo: a.Chest, hi: b.Chest, tri: [a.Triceps, b.Triceps] }; });
    ok('the programme is worked out separately from the target and never moves with it: asking more or less of the week leaves the chest\'s sets exactly as the programme has them', w.hi.d === w.lo.d && w.lo.d > 0 && w.hi.eff === w.lo.eff, w);
    ok('effective volume is direct plus half the indirect, once', Math.abs(w.hi.eff - (w.hi.d + w.hi.i * 0.5)) < 1e-9 && w.hi.i >= 0, w.hi);
    ok('and it leaves the saved targets alone while it works', await p.evaluate(() => { const V = window.__vv; const before = JSON.stringify(V.S.focus); V.lfVolWeek({ Chest: 3, Back: 3 }); return JSON.stringify(V.S.focus) === before; }));
    /* ── REGIONAL BALANCE: related muscles read against their own ranges, one line, nothing changed ── */
    const slide = async (pg, sel) => { const bb = await pg.locator(sel).first().boundingBox(); await pg.mouse.move(bb.x + 20, bb.y + bb.height / 2); await pg.mouse.down(); await pg.mouse.move(bb.x + 80, bb.y + bb.height / 2, { steps: 4 }); await pg.mouse.up(); };
    const reg = (o) => p.evaluate((o) => { const r = window.__vv.lfRegion(o); return { msg: r.msg, kind: r.kind, over: r.issue && r.issue.over, under: r.issue && r.issue.under, detail: r.detail, balanced: r.balanced, issue: !!r.issue, n: r.all.length }; }, o);
    const A = await reg({ v: { Quads: 20, Hamstrings: 12, Glutes: 5, Calves: 15 }, zn: 1, xp: 'some' });
    ok('TEST A: quads 20, hamstrings 12, glutes 5, calves 15 reads as one lower-body finding: high quads, low glutes, and only those two', A.kind === 'pair' && A.over === 'Quads' && A.under === 'Glutes' && /quad/.test(A.msg) && /glute/.test(A.msg) && !/hamstring|calf|calves/i.test(A.msg), A);
    const A2 = await reg({ v: { Quads: 12, Hamstrings: 10, Glutes: 10, Calves: 12 }, s: { Glutes: 2 }, zn: 1, xp: 'some' });
    ok('TEST A: glutes the exercises do not deliver, against the target that was set, read as below target with direct work suggested', A2.kind === 'under' && A2.under === 'Glutes' && /Glutes below target\. Consider additional direct work\./.test(A2.msg) && /you aimed at/.test(A2.detail), A2);
    const B = await reg({ v: { Chest: 20, Back: 10, 'Rear delts': 5 }, s: { 'Front delts': 18 }, ind: { 'Front delts': 6 }, zn: 1, xp: 'some' });
    ok('TEST B: chest 20, back 10, front delts 18, rear delts 5 reads as front-delt overlap from pressing with the rear delts low, and counts the indirect work', B.kind === 'pair' && /front-delt overlap from pressing/i.test(B.msg) && /rear-delts low/.test(B.msg) && /indirect/.test(B.detail), B);
    const C = await reg({ v: { Quads: 12, Hamstrings: 10, Glutes: 8, Calves: 12, Chest: 12, Back: 12, Shoulders: 9, 'Rear delts': 7, Biceps: 10, Triceps: 9 }, zn: 1, xp: 'some' });
    ok('TEST C: muscles that are each inside their own range are not an imbalance because their set counts differ', !C.issue && C.n === 0 && C.balanced.indexOf('Lower') >= 0 && C.balanced.indexOf('Upper') >= 0, C);
    const D1 = await reg({ days: { Quads: { d1: 12, d2: 2, d3: 2 }, Glutes: { d2: 4, d3: 4 } }, hard: { d1: 3 }, dn: { d1: 'Lower A', d2: 'Lower B', d3: 'Lower C' }, zn: 1, xp: 'some' });
    ok('which session a muscle\'s sets sit in is the split\'s business: a session holding most of the quad work, or every heavy lift, is never a finding', !D1.issue && D1.n === 0, D1);
    ok('and the programme reports its sessions and parts alongside the totals', await p.evaluate(() => { const w = window.__vv.lfVolWeek(); return !!w.__days && !!w.__sub && !!w.__hard && !Object.keys(w).some((k) => k.indexOf('__') === 0); }));
    /* custom targets are read, never replaced */
    ok('TEST E: custom figures are judged as written and the saved targets are not touched', await p.evaluate(() => { const V = window.__vv, before = JSON.stringify(V.S.focus), r = V.lfRegionNow({ Quads: 22, Glutes: 3, Hamstrings: 9 }, V.lfVolWeek({ Quads: 22, Glutes: 3, Hamstrings: 9 }), 1, {}); return !!r.msg && JSON.stringify(V.S.focus) === before; }));
    /* the mode and the experience move the answer */
    const F1 = await reg({ v: { Quads: 14, Hamstrings: 10, Glutes: 1, Calves: 12 }, zn: 0, xp: 'some' }), F2 = await reg({ v: { Quads: 14, Hamstrings: 10, Glutes: 1, Calves: 12 }, zn: 2, xp: 'adv' });
    ok('TEST F: the same figures in Maintain pair high quads with low glutes, and in Push for an experienced lifter the quads are fine and only the glutes are short', F1.kind === 'pair' && F2.kind === 'under' && F2.under === 'Glutes', [F1.msg, F2.msg]);
    const F3 = await reg({ v: { Quads: 15, Hamstrings: 10, Glutes: 3, Calves: 12 }, zn: 1, xp: 'new' }), F4 = await reg({ v: { Quads: 15, Hamstrings: 10, Glutes: 3, Calves: 12 }, zn: 1, xp: 'adv' });
    ok('TEST F: and experience moves it too: 15 quad sets are high for a beginner and fine for an experienced lifter', F3.kind === 'pair' && F4.kind === 'under', [F3.msg, F4.msg]);
    /* the screen: statuses are drawn from all that, live */
    const o2 = await open({ prog: 'ul', xp: 'adv', zn: 1, focus: Object.keys(SCREEN).map((m) => ({ m, lo: SCREEN[m], hi: SCREEN[m], p: 0 })) });
    const q = o2.page;
    await q.click('.lf-bar [data-v="home"]'); await settle(q); await q.click('#lfTgEdit'); await settle(q);
    const rows = await q.evaluate(() => [...document.querySelectorAll('#lfZnRows .lf-zr')].map((r) => ({ m: r.querySelector('.lf-zr-l span').textContent, s: r.dataset.status, r: r.dataset.range, t: r.querySelector('.lf-vnt').textContent })));
    ok('on the actual screen the muscles show different statuses, each from its own range', new Set(rows.map((x) => x.s)).size >= 3 && new Set(rows.map((x) => x.t)).size >= 3 && rows.every((x) => x.t && x.r), rows.map((x) => x.m + ' ' + x.s + ' ' + x.r));
    ok('and each shows one short line, never a paragraph', rows.every((x) => x.t.length < 50) && await q.locator('#lfZnRows .lf-vnt').count() === rows.length);
    const move = async (m, v) => q.evaluate(([m, v]) => { const r = [...document.querySelectorAll('#lfZnRows .lf-zr')].find((x) => x.querySelector('.lf-zr-l span').textContent === m); const i = r.querySelector('input'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }, [m, v]);
    const rowOf = (m) => q.evaluate((m) => { const r = [...document.querySelectorAll('#lfZnRows .lf-zr')].find((x) => x.querySelector('.lf-zr-l span').textContent === m); return { s: r.dataset.status, t: r.querySelector('.lf-vnt').textContent, zone: r.querySelector('.zo').style.width, eff: r.dataset.eff }; }, m);
    ok('the regional line is not drawn on the sheet for now: only each muscle\'s own status and the summary', await q.locator('#lfVolReg').count() === 0 && await q.locator('#lfZnRows .lf-vnt').count() === rows.length);
    const sumBefore = await q.textContent('#lfVolSay'), cb = await rowOf('Chest'), hb = await rowOf('Hamstrings');
    await move('Chest', 10); await q.waitForTimeout(150);
    const ca = await rowOf('Chest'), ha = await rowOf('Hamstrings');
    ok('moving a slider updates that muscle at once: its status and its text, while the programme under it stays as written', ca.s !== cb.s && ca.t !== cb.t && ca.s === 'below' && ca.eff === cb.eff, [cb, ca]);
    ok('and the overall summary changes with it, without saving anything', (await q.textContent('#lfVolSay')) !== sumBefore && await q.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).focus.filter((f) => f.m === 'Chest')[0].lo) === 19);
    ok('muscles that were not touched keep their own assessment', ha.s === hb.s && ha.t === hb.t);
    await q.click('#lfLsSeg button >> nth=2'); await q.waitForTimeout(200);
    const pr = await rowOf('Chest');
    ok('changing the mode re-judges every muscle: Push has its own ranges', pr.zone !== ca.zone || pr.s !== ca.s);
    await q.locator('#lfZnRows .lf-vnt').first().click(); await q.waitForTimeout(150);
    ok('a plain tap on a status line opens nothing: it is slid, so brushing past it while scrolling or moving a slider does not', await q.locator('#lfZnRows .lf-vnd').count() === 0);
    await q.locator('#lfZnRows .lf-vnt').first().focus(); await q.keyboard.press('Enter'); await q.waitForTimeout(150);
    ok('but the keyboard still opens it, for anyone not using a finger', await q.locator('#lfZnRows .lf-vnd').count() === 1);
    await slide(q, '#lfZnRows .lf-vnt'); await q.waitForTimeout(150);
    await slide(q, '#lfZnRows .lf-vnt'); await q.waitForTimeout(150);
    ok('a detailed explanation is behind a slide, and only then: range, direct, indirect and effective', await q.locator('#lfZnRows .lf-vnd').count() === 1 && /Range \d+.\d+\. The exercises give it .* effective\./.test(await q.textContent('#lfZnRows .lf-vnd')));
    await slide(q, '#lfZnRows .lf-vnt'); await q.waitForSelector('#lfZnRows .lf-vnd', { state: 'detached', timeout: 8000 }).catch(() => {}); /* it shuts on the shutter before it is taken out, which a busy machine takes longer over */
    ok('and a second slide puts it away', await q.locator('#lfZnRows .lf-vnd').count() === 0);
    ok('a preset alone is not Custom', await q.isHidden('#lfZnCus'));
    await move('Chest', 12); await q.waitForTimeout(150);
    ok('moving a slider makes the targets Custom on its own: a small tag, no extra step', await q.isVisible('#lfZnCus'));
    await q.click('#lfZnBack'); await q.waitForTimeout(450); /* it fades out before it is put away */
    ok('Back to the suggestion restores the preset and the Custom tag goes', await q.isHidden('#lfZnCus'));
    await q.click('#lfLsSeg button >> nth=1'); await q.waitForTimeout(150);
    ok('there is no Optimise button: the modes are the only options', await q.evaluate(() => !/Optimise for me/.test(document.body.innerHTML)));
    await move('Chest', 24); await q.waitForTimeout(150);
    await q.click('#lfZnSave'); await settle(q);
    ok('Save writes what the sheet holds, remembered as Custom, and reopening still says so with your figure', await q.evaluate(() => { const o = JSON.parse(localStorage.getItem('lift.v1')); return o.zc === 1 && o.focus.filter((f) => f.m === 'Chest')[0].lo === 24; }) && await (async () => { await q.click('#lfTgEdit'); await settle(q); const v = await q.isVisible('#lfZnCus'); const ch = await q.evaluate(() => [...document.querySelectorAll('#lfZnRows .lf-zr')].find((x) => /Chest/.test(x.textContent)).querySelector('b').textContent); await q.keyboard.press('Escape'); await settle(q); return v && ch === '24'; })());
    await o2.c.close();
    await c.close();
  }

  /* ── THE BADGE SHELF IS OPEN: every collection is open to begin with, and only the ones you put away stay away ── */

















  /* ── THE REST ALERT DIES WITH THE WORKOUT, and a friend training is said and joinable ── */














































































































  /* ── A FORGOTTEN WORKOUT FINISHES ITSELF, on a page of its own ── */






























































  /* ── A SECOND WORKOUT IN A DAY IS NOT ANOTHER DAY: the weekly goal counts the days you trained ── */
















  /* ── LET IT COMPOUND FIRST: no change figure against a month with next to nothing in it ── */



















  /* ── A SPLIT AND THE WEEKLY TARGETS AGREE: a split with its own sets asks before it rewrites custom targets ── */































  /* ── HOW YOU LIFT THEM: Heavy, Standard or Volume in the targets sheet, a day of the split shown as it would start, each lift tagged Heavy or Light, and the choice carried into the workout ── */




















































































  /* ── RESUME A WORKOUT: for thirty minutes after finishing, Home's card offers Resume in Second session's place, and finishing it again saves it in its place ── */





































  /* ── TRAINING NOW ENDS WHEN THE WORKOUT WOULD: friends stop seeing you as training an hour after your last ticked set, the moment a forgotten workout finishes itself ── */
  {
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-10-30T18:00:00'));
    await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo: [] }))}); } catch (e) {}`);
    await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
    const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
    await page.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__lx={get S(){return S},get act(){return act},lfStart:lfStart,lfSaveAct:lfSaveAct,frLiveBody:frLiveBody,EXERCISES:EXERCISES,lfAddEx:lfAddEx,end:function(){act=null;lfSaveAct();}};' + tx.slice(i); r.fulfill({ status: 200, contentType: 'text/html', body: tx }); });
    await page.goto(`${BASE}/lift/`); await page.waitForTimeout(900);
    const r = await page.evaluate(() => {
      const T = window.__lx, M = 60000, o = {};
      T.lfStart(null); T.lfAddEx(T.EXERCISES[0].id);
      T.act.s = Date.now() - 30 * M; T.lfSaveAct();
      o.noSet = T.frLiveBody().lx - T.act.s;
      T.act.x[0].sets[0].w = 60; T.act.x[0].sets[0].r = 8; T.act.x[0].sets[0].ok = 1; T.lfSaveAct();
      T.act.la = Date.now() - 5 * M;
      o.after5 = T.frLiveBody().lx - Date.now();
      T.act.la = Date.now() - 25 * M;
      o.after25 = T.frLiveBody().lx - Date.now();
      T.act.s = Date.now() - 90 * M; T.act.la = Date.now() - 65 * M;
      o.after65 = T.frLiveBody().lx - Date.now();
      T.act.la = Date.now() - 5 * M; T.S.af = false;
      o.afOff = T.frLiveBody().lx - T.act.s;
      delete T.S.af; T.end();
      o.done = T.frLiveBody().lx;
      return o;
    });
    const M = 60000;
    ok('before the first set the long expiry stands', r.noSet === 4 * 3600e3, r);
    ok('with a set ticked 5 minutes ago a friend sees you training for 55 more minutes, the moment the workout would finish itself', r.after5 === 55 * M && r.after25 === 35 * M, r);
    ok('65 minutes after the last set the expiry is only the next beat, so a phone left in a pocket stops reading as training', r.after65 === 90000, r);
    ok('with the self-finish turned off the long expiry stands', r.afOff === 4 * 3600e3, r);
    ok('and with no workout there is no expiry', r.done === 0, r);
    await c.close();
  }

  /* CHRISTMAS LIGHTS: the first to the twenty-fifth of December only, ambient and slow. It is the phone's own date that decides, so it ends by itself. */
















































  /* THE CHRISTMAS MEDALS (stickers until they were rebuilt in 3D), THE HOLIDAY TITLE AND THE COLOURS: earned from the log in December (the first to the twenty-fifth, any year), kept after, and each one reacts to a tap in a way of its own. */

















































































































































































































  /* ── THE WEEKLY CARD IS THE EARNED TAGS AND THE WEEK: the thirty days are not on Home, the Calendar tab has them ── */



























































  /* ── THE MONTH IS ONE CARD: the streak, the totals, the days, and a foot with the key, the rest days and the freezes ── */





























  /* ── THE UPDATE SCREEN: a dark glass card with the ember light round its edge, picked by the owner; the website's colours whatever the app wears ── */






























  /* ── THE WEBSITE COPY IS ONE SCREEN: Get Solva, and a way to bring workouts over ── */








































  /* ── PROGRESS SITS UNDER THE WEEK'S TARGETS on Home ── */








  /* ── THERE IS NO RECOVERY QUESTION: a training day starts with a start, and an answer stored from before changes nothing ── */










  /* ── TRAIN WITH A FRIEND BRINGS THEIR WHOLE WORKOUT IN. It used to start an empty one: the join button was up while the sheet still said Loading, and the live record only ever carried the exercise they were on and the ones with a tick, so a friend a minute in gave you one exercise or none. Now the record carries every exercise in order, the button waits for it, and an exercise you do not have is made rather than dropped. */
  {
    const NOW = new Date('2026-10-30T18:00:00').getTime();
    const openHooked = async () => {
      const c = await browser.newContext(PHONE);
      const seed = { unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' };
      await c.addInitScript(freeze('2026-10-30T18:00:00'));
      await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); } catch (e) {} window.__lfNoIntro = 1;`);
      await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
      const page = await c.newPage();
      page.on('pageerror', (e) => errors.push(String(e)));
      await page.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__fj={frLiveSheet:frLiveSheet,frCurSets:frCurSets,lfStart:lfStart,exName:exName,S:S,EXERCISES:EXERCISES,get act(){return act}};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      return { c, page, go: async () => { await page.goto(`${BASE}/lift/`); await page.waitForTimeout(500); } };
    };
    const fr = await openHooked();
    const rec = { lv: NOW - 60000, lx: NOW + 3600e3, cur: { n: 'Push day', x: [
      { n: 'Bench Press', d: [[60, 8, 0]], l: 2, c: 1 },
      { n: 'Zzq Cable Fly Thing', d: [], l: 3, c: 0 },
      { n: 'Overhead Press', d: [], l: 4, c: 0 } ] } };
    await fr.c.route('https://sched.nikorapullin.workers.dev/v1/live/*', async (r) => { await new Promise((z) => setTimeout(z, 900)); r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(rec) }); });
    await fr.go();
    /* two names the library really has, so the one made is exactly the one it lacks */
    const real = await fr.page.evaluate(() => window.__fj.EXERCISES.slice(0, 2).map((e) => e.n));
    rec.cur.x[0].n = real[0]; rec.cur.x[2].n = real[1];
    const open0 = await fr.page.evaluate((n) => { window.__fj.frLiveSheet({ c: 'ABCD2345', n: 'Sam', s: { lv: n - 60000, lx: n + 3600e3 } }); return null; }, NOW);
    await fr.page.waitForTimeout(250);
    const early = await fr.page.evaluate(() => { const j = document.querySelector('.fr-lv-join'); return { hidden: j.hidden || getComputedStyle(j).display === 'none' || +getComputedStyle(j).opacity < 0.2, sub: document.querySelector('.fr-lv-p').textContent }; });
    ok('the join button is NOT up while their workout is still loading', early.hidden && /Loading/.test(early.sub), early);
    /* THE SHEET IS A COLUMN: the level emblem once took the class this sheet's root wears, so the root became an inline flex row, the exercises sat beside the title and the join button stood up as a tall pink pill */
    const col = await fr.page.evaluate(() => { const r = document.querySelector('.fr-lv'), h = r.querySelector('.fr-lv-h'), l = r.querySelector('.fr-lv-list'); const rr = r.getBoundingClientRect(), hh = h.getBoundingClientRect(), ll = l.getBoundingClientRect(); return { disp: getComputedStyle(r).display, below: ll.top >= hh.bottom - 1, full: Math.abs(ll.width - rr.width) < 2, tall: rr.height }; });
    ok('their workout sheet is one column: the list sits under the title at the full width', col.disp !== 'inline-flex' && col.below && col.full, col);
    await fr.page.waitForFunction(() => document.querySelectorAll('.fr-lv-x').length === 3, null, { timeout: 8000 }).catch(() => {});
    await fr.page.waitForTimeout(500);
    const late = await fr.page.evaluate(() => { const j = document.querySelector('.fr-lv-join'); return { up: !j.hidden && +getComputedStyle(j).opacity > 0.9, label: j.textContent, rows: [...document.querySelectorAll('.fr-lv-x')].map((r) => r.querySelector('.fr-lv-n b').textContent + '|' + r.querySelector('.fr-lv-n span').textContent) }; });
    ok('it shows once the record has arrived, and every exercise is listed', late.up && /Train with Sam now/.test(late.label) && late.rows.length === 3, late);
    ok('one they have not touched says Up next', /Up next/.test(late.rows[1] || '') && /Now/.test(late.rows[0] || ''), late.rows);
    const before = await fr.page.evaluate(() => window.__fj.S.ex.length);
    await fr.page.click('.fr-lv-join'); await fr.page.waitForTimeout(900);
    const got = await fr.page.evaluate(() => { const T = window.__fj, a = T.act; return { on: !!a, x: a ? a.x.map((e) => T.exName(e.id, e.n) + ':' + e.sets.length) : [], made: T.S.ex.length, madeOne: T.S.ex.some((e) => e.n === 'Zzq Cable Fly Thing') }; });
    ok('Train with them starts a workout with their whole workout already in it', got.on && got.x.length === 3, got);
    const shown = await fr.page.evaluate(() => ({ empty: !!document.querySelector('#lfExList .lf-empty'), cards: document.querySelectorAll('#lfExList .lf-ex').length, names: [...document.querySelectorAll('#lfExList .lf-ex')].map((c) => (c.querySelector('.lf-ex-n') || {}).textContent) }));
    ok('and the screen SHOWS it: no empty state, every exercise drawn', !shown.empty && shown.cards === 3, shown);
    ok('in THEIR order, top to bottom, not reversed', shown.names.join() === got.x.map((r) => r.replace(/:\d+$/, '')).join(), { shown: shown.names, theirs: got.x });
    ok('each exercise has the sets they planned (done + to go)', got.x.join() === real[0] + ':3,Zzq Cable Fly Thing:3,' + real[1] + ':4', got.x);
    ok('an exercise you do not have is made in your library, never dropped', got.madeOne && got.made === before + 1, { before, made: got.made });
    /* the live body they send out carries the WHOLE workout, in order */
    const body = await fr.page.evaluate(() => { const b = window.__fj.frCurSets(); return b && b.x.map((e) => e.n + ':' + e.d.length + '/' + e.l + ':' + e.c); });
    ok('and what you send out is your whole workout too, untouched exercises included', body && body.length === 3 && body.every((r) => /:0\//.test(r)) && /:1$/.test(body[0]) && !/:1$/.test(body[1]), body);
    await fr.c.close();
    /* a friend who shares nothing gives you nothing to bring: no button, no empty workout */
    const nb = await openHooked();
    await nb.c.route('https://sched.nikorapullin.workers.dev/v1/live/*', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ lv: NOW - 60000, lx: NOW + 3600e3, cur: null }) }));
    await nb.go();
    await nb.page.evaluate((n) => { window.__fj.frLiveSheet({ c: 'ABCD2345', n: 'Sam', s: { lv: n - 60000, lx: n + 3600e3 } }); }, NOW);
    await nb.page.waitForTimeout(2600);
    const none = await nb.page.evaluate(() => { const j = document.querySelector('.fr-lv-join'); return { hidden: j.hidden || +getComputedStyle(j).opacity < 0.2, act: !!window.__fj.act }; });
    ok('a friend who is not sharing their sets shows no join button and starts nothing', none.hidden && !none.act, none);
    await nb.c.close();
    /* PICK WHICH OF THEIRS: with a workout already going, a press ticks an exercise, the button says how many, and only the ticked ones come across */
    const pk = await openHooked();
    await pk.c.route('https://sched.nikorapullin.workers.dev/v1/live/*', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(rec) }));
    await pk.go();
    await pk.page.evaluate(() => { window.__fj.lfStart(null); });
    await pk.page.waitForTimeout(600);
    await pk.page.evaluate((n) => { window.__fj.frLiveSheet({ c: 'ABCD2345', n: 'Sam', s: { lv: n - 60000, lx: n + 3600e3 } }); }, NOW);
    await pk.page.waitForFunction(() => document.querySelectorAll('.fr-lv-x.is-pick').length === 3, null, { timeout: 8000 }).catch(() => {});
    const lab0 = (await pk.page.textContent('.fr-lv-join')).trim();
    await pk.page.locator('.fr-lv-x').nth(0).click(); await pk.page.waitForTimeout(300);
    await pk.page.locator('.fr-lv-x').nth(2).click(); await pk.page.waitForTimeout(300);
    const st = await pk.page.evaluate(() => ({ lab: document.querySelector('.fr-lv-join').textContent.trim(), sel: [...document.querySelectorAll('.fr-lv-x')].map((r) => r.getAttribute('aria-pressed')) }));
    ok('with nothing ticked it offers all of them; ticking two says Add 2 exercises', lab0 === 'Add all their exercises' && st.lab === 'Add 2 exercises' && st.sel.join() === 'true,false,true', { lab0, st });
    await pk.page.waitForTimeout(2200);
    ok('the ticks stay through the live refresh', (await pk.page.evaluate(() => [...document.querySelectorAll('.fr-lv-x')].map((r) => r.getAttribute('aria-pressed')).join())) === 'true,false,true');
    await pk.page.click('.fr-lv-join'); await pk.page.waitForTimeout(900);
    const pg = await pk.page.evaluate(() => { const T = window.__fj; return T.act ? T.act.x.map((e) => T.exName(e.id, e.n)) : []; });
    ok('and only the two ticked come across', pg.length === 2 && pg.join() === real.join(), pg);
    await pk.c.close();
  }

  /* ── TRAINING TOGETHER TAKES TURNS: after "Train with <friend> now" you tick a set and it is their set; they tick one and your phone says it is yours. Their live record already carries the sets they have done, so nothing new is sent. A drop set is part of a set, not a turn. The poll is the page's own, every two seconds, so this waits for it rather than calling it. */






















































  /* ── TRAINING TOGETHER IS ONE WORKOUT: what your partner adds, swaps or takes out on their phone happens on yours, an exercise you have logged a set on is never touched, your own change does not bounce back, and the phone that was joined pairs back when it sees its own code in your live record. The partner's record is a stub the page polls on its own clock. */































































  /* ── GIANT SLAYER ON THE LIGHT PAGE. It once had a galaxy painted on a black square behind it, whose corners showed here. It is all solid now, and this holds it to that on real pixels: the page is clean all round it, at any moment of the turn, and the medal is there in the middle. It needs WebGL, so it runs on a browser of its own. */




























  /* ── CYCLE TRACKING: opt-in, on the phone, and honest, and part of the Calendar itself: its marks sit on the same grid as the workouts, its card sits under the grid, and a day's sheet holds both. Off by default and invisible until it is turned on. A period is a run of logged days; the cycle length is the average of the last ones; ovulation is estimated fourteen days before the next period; a day before the first period is unknown. It is never sent to a friend or the worker, and the notes for each phase only say what some people feel. */
























































































































































































































































































































































































































































  /* ── A BADGE'S DETAIL SHOWS WHERE THE SERIES GOES NEXT. Under the name, in place of the "Drag to spin" hint: the next step of its ladder and a thin bar for how far along you are. An earned badge says "Next: 100 workouts · 60 / 100"; one you have not earned has only its own progress; a badge with no series keeps the hint, because there is nothing to count. The bar is the kind's colour at the fraction. Measured on a ladder of workouts (60 logged, so the 50 is earned and the 100 is not). */





























  /* ── EVERY BADGE IS ONE OF SIX TIERS, BY HOW HARD IT IS, AND FOUR BADGES ARE FOR BEHAVIOUR. Tiers: common, uncommon, rare, epic, legendary, mythic, each one colour; only the mythic moves. The tier comes from the effort in weeks of steady training, with a streak counted far heavier because one miss starts it again: a 4-week streak is epic, a 12-week one legendary, a million kg moved legendary. The retired ones are not offered. The four behaviour badges cannot be farmed by doing more of the same: Best Week, Plateau Breaker, The Climb, Back to Form. Each is read off the log and each is proved both ways, earned and not. */





































































































  /* ── A BADGE'S NAME WEARS ITS TIER. The title under an earned badge is drawn in the colour of its tier (grey, green, blue, violet, gold, pink), one set for the dark page and a deeper set for the light one, each past 4.5:1 on its own page; an unearned badge's name stays plain. The detail screen keeps the tier too: the name, the pill, and a wash of the tier's colour behind the badge. Read off the real shelf, in both themes. */

































  /* ── LEVELS AND XP. XP is worked out from the log, never stored, so a level can never drift from the record and anyone already on the app has the level their history earns. It rewards showing up (a workout, a new best up to three a workout, a week on goal) and winning (a week finished ahead of friends). Two boosts amplify a week's XP and both are capped: weeks on goal in a row add 10% each up to double, weeks ahead of friends in a row add 5% each up to a quarter. A week that is not kept starts the run again. The level shows on Home, beside each name on the friends board, and on a friend's page; the first time on a phone it is taken as it stands with no banner, and after that one banner a level. */































































































































  /* ── THE FRIENDS ROWS ON A SMALL PHONE: "Training now" shared a column with the badges and broke over four lines */
  {
    const NOWF = Date.now(), day = '110111011101110111011101111110';
    const rowsAt = async (W, n) => {
      const c = await browser.newContext({ ...PHONE, viewport: { width: W, height: 844 }, colorScheme: 'dark', serviceWorkers: 'block' });
      await c.addInitScript(`try { window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; window.__lfNoXmas = 1; localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' }))}); } catch (e) {}`);
      await c.route((u) => !/^(localhost|127\.0\.0\.1)$/.test(u.hostname), (r) => r.fulfill({ status: 503, body: '{}' }));
      const p = await c.newPage(); p.on('pageerror', (e) => errors.push('friends rows: ' + e.message));
      await p.route((u) => /^(localhost|127\.0\.0\.1)$/.test(u.hostname) && /\/lift\/(index\.html)?$/.test(u.pathname), async (r) => { const q = await r.fetch(); let b = await q.text(); const i = b.lastIndexOf('})();'); b = b.slice(0, i) + 'window.__rw = { S, FRS, lfGo, lfRender, BADGE, LF_STK };' + b.slice(i); r.fulfill({ response: q, body: b }); });
      await p.goto(BASE + '/lift/'); await p.waitForTimeout(900);
      const out = await p.evaluate(async ([n, now, d]) => {
        const T = __rw, B = Object.keys(T.BADGE).slice(3, 6), K = T.LF_STK.slice(0, 3).map((x) => x[0]), live = { lv: now - 18e4, lx: now + 6e5 };
        T.S.bseen = T.S.bseen || {}; Object.keys(T.BADGE).forEach((i) => { T.S.bseen[i] = 1; });
        const mk = (name, s) => ({ c: 'ROW' + name, n: name, s: Object.assign({ goal: 4, wk: 1, d, ac: 200 }, s), at: now, gone: false, rx: [] });
        const badge = B.map((i) => [i, '2026-12-01']), stk = K.map((i) => [i, '2026-12-10']);
        /* Home and the calendar first: every word on them whole */
        const cut = [], look = (v) => { document.querySelectorAll('.lf-title-box, .lf-pgr-t, .lf-sk-h .lf-lab').forEach((e) => { const g = document.createRange(); g.selectNodeContents(e); const ys = [...g.getClientRects()].filter((q) => q.width > 2).map((q) => (q.top + q.bottom) / 2); if (ys.length && (e.scrollWidth > e.clientWidth + 1 || Math.max(...ys) - Math.min(...ys) > 8)) cut.push(v + ' ' + e.textContent); seen.push(e.className); }); }, seen = [];
        T.S.goal = 6; T.lfGo('home'); await new Promise((r) => setTimeout(r, 300)); look('home'); T.lfGo('cal'); await new Promise((r) => setTimeout(r, 300)); look('cal');
        T.FRS.on = true; T.FRS.list = [mk('Sam', { bg: badge, ...live }), mk('Christopher', { bg: badge, sk: stk, ...live }), mk('Maya', { sk: stk.slice(0, 1) }), mk('Alex', { bg: badge.slice(0, 2), ...live }), mk('Riley', {}), mk('Jo', {})].slice(0, n);
        T.lfGo('fr'); T.lfRender(); await new Promise((r) => setTimeout(r, 900));
        const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
        return [...document.querySelectorAll('#frBoard .fr-row:not(.is-me)')].map((r) => {
          const b = r.querySelector('.fr-t > b'), lb = r.querySelector('.fr-live-b'), g = document.createRange(), bg = r.querySelector('.fr-bg').getBoundingClientRect(), wk = r.querySelector('.fr-wk').getBoundingClientRect();
          let lines = 0, over = false;
          if (lb) { g.selectNodeContents(lb); const q = [...g.getClientRects()].filter((x) => x.width > 3); const mid = q.map((x) => (x.top + x.bottom) / 2); lines = Math.max(...mid) - Math.min(...mid) < 6 ? 1 : 2; g.selectNodeContents(lb.firstChild); over = hit(g.getBoundingClientRect(), bg); }
          const nr = document.createRange(); nr.selectNodeContents(b);
          return { n: r.dataset.n, h: Math.round(r.getBoundingClientRect().height), lines, over, name: b.clientWidth >= b.scrollWidth, nameOver: hit(b.getBoundingClientRect(), bg), wkIn: wk.right <= innerWidth, anim: lb ? getComputedStyle(lb, '::before').animationName : '' };
        }).concat([{ n: 'PAGE', cut, seen: new Set(seen).size, sw: document.documentElement.scrollWidth <= innerWidth, ring: [...document.styleSheets].flatMap((s) => [...s.cssRules]).filter((x) => x.name === 'fr-live-c').some((x) => /box-shadow/.test(x.cssText)) }]);
      }, [n, NOWF, day]);
      await c.close(); return out;
    };
    const at = await Promise.all([[320, 4], [375, 4], [390, 4], [320, 6], [390, 6]].map((a) => rowsAt(a[0], a[1])));
    const all = [].concat(...at), rows = all.filter((x) => x.n !== 'PAGE'), liv = rows.filter((x) => x.lines), pg = all.filter((x) => x.n === 'PAGE');
    ok('Training now is one line at 320, 375 and 390 wide, whatever badges they wear', liv.length === 15 && liv.every((x) => x.lines === 1), liv);
    ok('and it never runs into the badges, nor does the name', rows.length === 24 && rows.every((x) => !x.over && !x.nameOver), rows.filter((x) => x.over || x.nameOver));
    ok('a name as long as Christopher is never cut, even beside six badges and stickers', rows.filter((x) => x.n === 'Christopher').length === 5 && rows.every((x) => x.name && x.wkIn), rows.filter((x) => !x.name || !x.wkIn));
    ok('every card is one height, training or not, but for a long name beside six badges, which takes one more line and never two; and nothing runs off the side', at.every((a) => { const h = a.filter((x) => x.h && x.n !== 'Christopher').map((x) => x.h), c = a.find((x) => x.n === 'Christopher').h; return new Set(h).size === 1 && c - h[0] >= 0 && c - h[0] <= 20; }) && pg.every((x) => x.sw), at.map((a) => a.map((x) => x.h)));
    ok('on Home and the calendar the workout name, the goal line and the streak are each one whole line', pg.every((x) => x.seen === 3 && !x.cut.length), pg);
    ok('the dot breathes and throws no ring, which an iPhone drew as a dark square', liv.every((x) => x.anim === 'fr-live-c') && pg.every((x) => !x.ring), [liv[0], pg[0]]);
  }
  /* ── FRIENDS IS A CARD A PERSON, on request, with this week as seven bars in place of thirty days. A phone's thirty days end on the day it SENT them, so each is checked against a record sent today, on Monday and last week ── */





















  /* ── ONE MESSAGE AT A TIME from the top: training with a friend says several things close together, and they lay on top of each other */





































  /* ── AN EARNED COLOUR IS PLAIN: its blend was painted over every button and pressed choice, with a grey streak through the middle. It is on the swatch and the name, and nowhere else */



































  /* ── TWO THINGS IN THE RIGHT COLOUR: a freeze on the Friends list, and the Progress bar under Solvas ── */

























  /* ── EVERY SCREEN ON EVERY IPHONE: found by walking the whole app at thirteen sizes. Each check is a thing that was drawn over another, cut, or broken in two on a small one ── */






















































  /* ── THE APP COLOUR AND ICON, AND THE PROFILE COLOUR: seven colours dress the app and its icon and are never sent; one bar of hues is what friends see and touches nothing in the app ── */



















































































  /* ── A WORKOUT KEEPS WHAT YOU DID: found by running whole workouts by hand. Every one of these lost something, or put it back wrong. */















































































































  /* ── THE CYCLE SCREENS AGREE: one record, read the same way on every screen of it. The predictions were right; the history, the ring and the words beside them were not always. */

































































  /* ── AROUND A WORKOUT: splits, the library, the plans and the week, found by going through them by hand */
  {
    const open = async (o) => {
      o = o || {}; const c = await browser.newContext(Object.assign({ serviceWorkers: 'block' }, PHONE, o.vp ? { viewport: o.vp } : {}));
      const seed = Object.assign({ unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul', sex: 'm' }, o.seed || {});
      await c.addInitScript(freeze('2026-12-16T09:00:00'));
      await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); } catch (e) {} window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; window.__lfNoXmas = 1;`);
      await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' }));
      const pg = await c.newPage(); pg.setDefaultTimeout(4000); pg.on('pageerror', (e) => errors.push(String(e)));
      await pg.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__a={get act(){return act},get S(){return S},RESTORE:lfApplyBackup,PROGRAMS:PROGRAMS,lfProg:lfProg,lfExForm:lfExForm,exById:exById,lfEzDue:lfEzDue,lfEzEnd:lfEzEnd,lfSplitForm:lfSplitForm,lfStart:lfStart,lfDaySpec:lfDaySpec,lfSecondPicker:lfSecondPicker,lfLibSheet:lfLibSheet,lfProgManage:lfProgManage,lfPlansSheet:lfPlansSheet,lfRender:lfRender,lfRenderHome:lfRenderHome,lfWeekSheet:lfWeekSheet,frJoin:frJoin,lfLs:lfLs,allRt:allRt};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      const load = async () => { await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(700); }; await load();
      return { c, pg, load, undo: async () => { await pg.evaluate(() => { const b = [...document.querySelectorAll('.lf-toast button')].find((x) => /Undo/.test(x.textContent)); if (b) b.click(); }); await pg.waitForTimeout(500); }, toast: () => pg.evaluate(() => { const t = document.querySelector('.lf-toast'); return t ? t.textContent : ''; }) };
    };
    const PG = [{ id: 'umine1', n: 'Mine', ic: 'trophy', d: [{ id: 'umine1a', w: 3, n: 'Legs day', sp: 'Quads', x: [['squat', 4, 6, 10], ['xmine', 3, 8, 12]], ss: [] }, { id: 'umine1b', w: 5, n: 'Only mine', sp: '', x: [['xmine', 3, 8, 12]], ss: [] }] }];
    const EX = [{ id: 'xmine', n: 'My machine', m: 'Quads', t: 'w', c: 0 }];
    const L = (id, d, o) => Object.assign({ id, d, n: 'Push', s: Date.parse(d + 'T07:00:00'), e: Date.parse(d + 'T08:00:00'), x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }, o || {});

    /* AN EXERCISE DELETED comes off your splits, and Undo puts it back in them */
    const a = await open({ seed: { pg: PG, ex: EX, prog: 'umine1' } });
    await a.pg.evaluate(() => __a.lfExForm(__a.exById('xmine'))); await a.pg.waitForTimeout(500);
    await a.pg.evaluate(async () => { const w = (n) => new Promise((r) => setTimeout(r, n)); [...document.querySelectorAll('.lf-sheet button')].find((b) => /^Delete/.test(b.textContent.trim())).click(); await w(400); [...document.querySelectorAll('button')].filter((b) => b.textContent.trim() === 'Delete').pop().click(); await w(600); });
    const pgOf = () => a.pg.evaluate(() => ({ s: (__a.S.pg || []).map((g) => g.ic + ':' + g.d.map((d) => d.n + '=' + d.x.map((x) => x[0]).join('+')).join('/')).join(), p: __a.lfProg().days.filter((r) => !r.choice && r.ex.length).map((r) => r.n + '=' + r.ex.join('+')).join('/') }));
    const g1 = await pgOf(); await a.undo(); const g2 = await pgOf();
    ok('an exercise you delete comes off your own splits, a day with nothing left goes with it, and Undo puts both back', g1.s === 'trophy:Legs day=squat' && g1.p === 'Legs day=squat' && /Legs day=squat\+xmine\/Only mine=xmine/.test(g2.s) && /Only mine=xmine/.test(g2.p), { g1, g2 });
    ok('the icon chosen for a split is still there the next time the app opens', /^trophy:/.test(g1.s), g1.s);
    /* THE LIST OF SPLITS follows an Undo over it */
    const m = await a.pg.evaluate(async () => { const w = (n) => new Promise((r) => setTimeout(r, n)), t = () => [...document.querySelectorAll('.lf-sheet')].pop().textContent; __a.lfProgManage(); await w(500); [...document.querySelectorAll('.lf-pgl [data-p="umine1"]')].pop().click(); await w(400); document.querySelector('#lfExMenu [data-a="rm"]').click(); await w(700); const o = { gone: !/Mine/.test(t()) }; [...document.querySelectorAll('.lf-toast button')].find((x) => /Undo/.test(x.textContent)).click(); await w(700); o.back = /Mine/.test(t()); o.ttl = /Your splits/.test(t()); return o; });
    ok('a split removed and put back is back in the list it was removed from', m.gone && m.back && m.ttl, m); await a.c.close();

    /* A BACKUP RESTORED is on your split at once */
    const b = await open(), bk = JSON.stringify({ v: 1, unit: 'kg', goal: 3, tour: true, wo: [], ex: EX, pg: PG, prog: 'umine1' });
    await b.pg.evaluate((t) => { window.__bk = t; }, bk);
    const r0 = await b.pg.evaluate(async () => { const w = (n) => new Promise((r) => setTimeout(r, n)); __a.RESTORE(window.__bk, null); await w(300); document.querySelector('.lf-bar [data-v="home"]').click(); await w(300); return { p: __a.lfProg().n || '', home: document.querySelector('#lfPick').textContent, days: __a.lfProg().days.length }; });
    await b.undo(); const r1 = await b.pg.evaluate(() => ({ prog: __a.S.prog, mine: Object.keys(__a.PROGRAMS).indexOf('umine1') >= 0 }));
    ok('a restored backup is on its own split straight away, and Undo takes that split away again', r0.home === 'Legs day' && r1.prog === 'ul' && !r1.mine, { r0, r1 }); await b.c.close();

    /* AN EASIER WEEK is not offered again for the sessions that brought the last one on */
    const wk = ['2026-12-01', '2026-12-03', '2026-12-05'].map((d, i) => L('w' + i, d)), after = ['2026-12-13', '2026-12-14', '2026-12-15'].map((d, i) => L('n' + i, d)), ft = (l, k) => l.reduce((o, w) => { o[w.id] = [k]; return o; }, {});
    const due = async (seed) => { const p = await open({ seed }); const o = await p.pg.evaluate(() => __a.lfEzDue()); await p.c.close(); return o; };
    const e1 = await due({ wo: wk, ft: ft(wk, 'weak') }), e2 = await due({ wo: wk, ft: ft(wk, 'weak'), ez: ['2026-12-06'] }), e3 = await due({ wo: wk.concat(after), ft: Object.assign(ft(wk, 'weak'), ft(after, 'weak')), ez: ['2026-12-06'] });
    const ee = await open({ seed: { wo: wk, ft: ft(wk, 'weak'), ez: ['2026-12-16'] } }), e4 = await ee.pg.evaluate(() => { __a.lfEzEnd(); return __a.lfEzDue(); }); await ee.c.close();
    ok('an easier week is offered after three rough sessions, not again when it ends or is ended early, and again after three new ones', e1 === true && e2 === false && e3 === true && e4 === false, { e1, e2, e3, e4 });

    /* MAKING A SPLIT loses nothing without saying so */
    const s = await open(), day = (w, n, ids) => ({ w, n, ex: ids.map((i) => ({ id: i[0], raw: i[1] || '', sets: 3, lo: 8, hi: 12 })) });
    await s.pg.evaluate((d) => __a.lfSplitForm(d, 'Test'), [day(1, 'Push', [['bench'], ['', 'Gribble raises']]), day(3, 'Pull', [['dbrow']])]); await s.pg.waitForTimeout(500);
    const wds = () => s.pg.evaluate(() => [...document.querySelectorAll('.lf-sp-day')].map((x) => x.querySelector('select').selectedOptions[0].textContent + ' ' + x.querySelector('.lf-sp-n').value).join());
    await s.pg.locator('.lf-sp-w').first().selectOption('3'); await s.pg.waitForTimeout(200); const w1 = await wds();
    ok('choosing a weekday another day has swaps the two', w1 === 'Wed Push,Mon Pull', w1);
    await s.pg.fill('#lfSpPaste', 'Friday\nBench press 4x8\nOverhead press 3x10'); await s.pg.waitForTimeout(700); const w2 = await wds(), t2 = await s.toast(); await s.undo(); const w3 = await wds();
    ok('pasting over days you built says so and can be undone', /^Fri/.test(w2) && /replaced/.test(t2) && w3 === w1, { w2, t2, w3 });
    await s.pg.click('#lfSpSave'); await s.pg.waitForTimeout(500);
    const q1 = await s.pg.evaluate(async () => { const w = (n) => new Promise((r) => setTimeout(r, n)), o = { t: document.body.textContent.indexOf('1 exercise is not matched') >= 0 && document.body.textContent.indexOf('Gribble raises is left out') >= 0, n: (__a.S.pg || []).length }; const gb = [...document.querySelectorAll('button')].filter((b) => b.textContent.trim() === 'Go back').pop(); if (gb) gb.click(); await w(400); o.still = !!document.querySelector('#lfSpSave'); return o; });
    await s.pg.evaluate(() => { const x = [...document.querySelectorAll('.lf-sheet')].pop().querySelector('[aria-label="Close"]'); if (x) x.click(); else document.querySelector('.lf-scrim').click(); }); await s.pg.waitForTimeout(600);
    const t4 = await s.toast(), cl = await s.pg.evaluate(() => !document.querySelector('#lfSpSave')); await s.undo(); const w4 = await wds();
    ok('an exercise that was not matched is named before it is left out, and Go back keeps the form', q1.t && q1.n === 0 && q1.still, q1);
    ok('a split closed half made can be opened again as it was', cl && /Split not saved/.test(t4) && w4 === w1, { t4, w4 });
    await s.pg.evaluate(() => { const b = document.querySelector('#lfSpSave'); if (b) b.click(); }); await s.pg.waitForTimeout(400); await s.pg.evaluate(() => { const sw = [...document.querySelectorAll('button')].filter((b) => b.textContent.trim() === 'Save without').pop(); if (sw) sw.click(); }); await s.pg.waitForTimeout(700);
    const sv = await s.pg.evaluate(() => (__a.S.pg || []).map((g) => g.n + ':' + g.d.map((d) => d.w + d.x.map((x) => x[0]).join('+')).sort().join('/')).join()); ok('and saved without it, the rest is all there', sv === 'Test:1dbrow/3bench', sv); await s.c.close();

    /* CARDIO IS NOT THE WEIGHTS: after a run and a class the day can still be lifted; after one lift the button says it is a second session, after two it says why not */
    const now = '2026-12-16', T0 = Date.parse(now + 'T06:00:00'), run = { id: 'r', d: now, n: 'Run', s: T0, e: T0 + 18e5, x: [], cd: { k: 'run', m: 30 } }, cls = { id: 'k', d: now, n: 'Yoga', s: T0 + 2e6, e: T0 + 4e6, x: [], ac: { k: 'yoga', m: 30 } }, lift = (i) => L('l' + i, now, { s: T0 - 2e7 + i, e: T0 - 1e7 + i });
    const spec = async (wo) => { const p = await open({ seed: { wo } }); const o = await p.pg.evaluate(async () => { const w = (n) => new Promise((r) => setTimeout(r, n)), o = { n: __a.S.wo.length, home: !!document.querySelector('#lfAgain') }; __a.lfDaySpec(__a.lfProg().days.find((r) => !r.choice && r.ex.length)); await w(400); const b = [...document.querySelectorAll('.lf-sheet .lf-btn.is-log')].pop(); o.t = b.textContent; o.dis = b.disabled; if (!b.disabled) b.click(); await w(400); o.on = !!__a.act; return o; }); await p.c.close(); return o; };
    const c1 = await spec([run, cls]), c2 = await spec([lift(1)]), c3 = await spec([lift(1), lift(2)]);
    ok('after cardio and a class the day\'s weights still start, from Home and from the split', c1.n === 2 && c1.home && /^Start /.test(c1.t) && !/second/.test(c1.t) && c1.on, c1);
    ok('the start button in a split says a second session is one and starts it, and after two says that is the limit', c2.t === 'Start as second session' && c2.on && c3.t === 'Two sessions today is the limit' && c3.dis, { c2, c3 });
    const fj = await open({ seed: { wo: [lift(1)] } }), fj1 = await fj.pg.evaluate(async () => { __a.frJoin({ c: 'ABCD2345', n: 'Sam' }, { cur: { n: 'Leg day', x: [{ n: 'Squat', d: [], l: 3 }] } }); await new Promise((r) => setTimeout(r, 500)); const n = document.querySelector('.lf-ss-name'); return { on: !!__a.act, n: n ? n.value : '' }; }); await fj.c.close();
    ok('training with a friend starts though you have trained today, and the title is the workout\'s name', fj1.on && fj1.n === 'Leg day', fj1);
    /* TODAY'S OWN WORKOUT is there for a second session */
    const td = await open({ seed: { wo: [lift(1)], tdy: { d: now, rt: { id: 'tdy', n: 'Arms and shoulders', sp: '2 exercises', ex: ['bench', 'dbrow'], tg: { bench: [3, 8, 12], dbrow: [3, 8, 12] } } } } });
    const td1 = await td.pg.evaluate(async () => { const w = (n) => new Promise((r) => setTimeout(r, n)); __a.lfSecondPicker(__a.S.wo[0]); await w(400); const b = document.querySelector('.lf-sheet .lf-li'), t = b.textContent; b.click(); await w(400); return { t, n: __a.act && __a.act.n }; }); await td.c.close();
    ok('a workout set for today is first in the list for a second session', /Arms and shoulders/.test(td1.t) && td1.n === 'Arms and shoulders', td1);

    /* THE LIBRARY: a search is of every group, and the list follows what is made over it */
    const l = await open(); await l.pg.evaluate(() => __a.lfLibSheet()); await l.pg.waitForTimeout(500);
    await l.pg.fill('.lf-sheet input[type=search]', 'squat'); await l.pg.waitForTimeout(300); const l1 = await l.pg.evaluate(() => document.querySelectorAll('#lfLibList .lf-li').length);
    await l.pg.fill('.lf-sheet input[type=search]', 'zz my new'); await l.pg.click('#lfNewEx'); await l.pg.waitForTimeout(500);
    const l2 = await l.pg.evaluate(async () => { const w = (n) => new Promise((r) => setTimeout(r, n)), sh = [...document.querySelectorAll('.lf-sheet')].pop(), i = sh.querySelector('input'); i.value = 'Zz my new lift'; i.dispatchEvent(new Event('input', { bubbles: true })); const b = [...sh.querySelectorAll('button')].filter((x) => /^(Save|Create|Add)/.test(x.textContent.trim())).pop(); b.click(); await w(600); return { made: __a.S.ex.map((e) => e.n).join(), list: document.querySelector('#lfLibList').textContent }; });
    ok('the library finds a squat whichever group is open, and a new exercise is in it straight away', l1 > 2 && /Zz my new lift/.test(l2.made) && /Zz my new lift/.test(l2.list), { l1, l2 }); await l.c.close();

    /* THE DAY SHEET says what the workout starts with, whatever volume you train at */
    const v = await open({ seed: { ls: 'h' } }), v1 = await v.pg.evaluate(async () => { const w = (n) => new Promise((r) => setTimeout(r, n)), rt = __a.lfProg().days.find((r) => !r.choice && r.ex.length), o = { ls: __a.lfLs() }; __a.lfDaySpec(rt); await w(400); o.sheet = [...document.querySelectorAll('.lf-sheet .lf-li')].map((x) => x.querySelector('b').textContent + ' ' + x.querySelector('.lf-li-r').textContent).join('|'); [...document.querySelectorAll('.lf-sheet .lf-btn.is-log')].pop().click(); await w(400); o.act = __a.act.x.map((e) => e.n + ' ' + e.tg[0] + ' × ' + e.tg[1] + '–' + e.tg[2] + (e.tg[3] ? ' ' + e.tg[3] : '')).join('|'); return o; }); await v.c.close();
    ok('a day\'s sheet lists the sets and reps the workout will start with at every volume', v1.ls === 'h' && /2 × 5–8/.test(v1.sheet) && v1.sheet === v1.act, v1);

    /* EVERY PLAN CAN BE OPENED on the smallest phone */
    const p = await open({ vp: { width: 320, height: 568 } }); await p.pg.evaluate(() => __a.lfPlansSheet()); await p.pg.waitForTimeout(600);
    const pl = await p.pg.evaluate(async () => { const out = []; for (const c of document.querySelectorAll('.pl-card')) { c.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' }); await new Promise((r) => setTimeout(r, 60)); const b = c.querySelector('.pl-go'); if (!b) continue; const k = c.getBoundingClientRect(), r = b.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); out.push(r.bottom <= k.bottom && r.height >= 40 && (h === b || b.contains(h)) && c.querySelector('.pl-bd').getBoundingClientRect().height >= 50); } return out; }); await p.c.close();
    ok('on a 320 by 568 phone every plan\'s Details button is on its card and can be pressed', pl.length >= 12 && pl.every(Boolean), pl);

    /* THE POSTERS: the words in front, the body behind, the week clear of both, whatever the phone and the colour */
    const post = async (vp, skin, mode) => { const q = await open(vp ? { vp } : {}); await q.pg.evaluate(([s, m]) => { localStorage.setItem('lift.skin.v1', s); localStorage.setItem('lift.mode.v1', m); }, [skin, mode]); await q.load(); await q.pg.evaluate(() => __a.lfPlansSheet()); await q.pg.waitForTimeout(700);
      const o = await q.pg.evaluate(async () => {
        const cv = document.createElement('canvas'); cv.width = cv.height = 1; const x = cv.getContext('2d', { willReadFrequently: true }), rgb = (c) => { x.clearRect(0, 0, 1, 1); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data]; }, lum = (c) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }, cr = (a, b) => { const p = lum(rgb(a)), r = lum(rgb(b)); return (Math.max(p, r) + .05) / (Math.min(p, r) + .05); };
        const d = document.querySelector('#plDeck'); d.style.scrollSnapType = 'none'; const out = [];
        for (const c of d.children) { d.scrollLeft = c.offsetLeft - (d.clientWidth - c.offsetWidth) / 2; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          const R = (e) => e.getBoundingClientRect(), k = R(c), w = [...c.querySelectorAll('.pl-w1 b')], bd = c.querySelector('.pl-bd'), wk = c.querySelector('.pl-wks'), g = c.querySelector('.pl-go'), im = [...bd.querySelectorAll('img')]; await Promise.all(im.map((i) => i.decode().catch(() => 0)));
          const mk = /url\("?([^")]+)/.exec(getComputedStyle(bd.querySelector('.pl-lit')).webkitMaskImage), last = w[w.length - 1], b = R(last), hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2), cs = getComputedStyle, bg = cs(c).backgroundColor;
          out.push({ n: c.querySelector('h3').textContent, mask: mk && mk[1].split('/').pop(), ok: im.every((i) => i.naturalWidth > 600) && (await fetch(mk[1])).ok, right: Math.max(...w.map((e) => R(e).right)) - k.right, front: !!(hit && hit.closest('.pl-w1')), behind: R(bd).top < b.bottom && R(bd).bottom > b.bottom, gap: R(wk).top - R(w[w.length - 1]).bottom, go: R(g).top - R(wk).bottom, days: wk.children.length, one: Math.max(...[...wk.children].map((e) => R(e).height)) < 22, pc: cs(bd.querySelector('.pl-lit'), '::after').backgroundColor, c1: cr(cs(last).color, bg), c2: Math.min(cr(cs(wk.querySelector('em')).color, bg), cr(cs(wk).color, bg), c.querySelector('.pl-mt b') ? cr(cs(c.querySelector('.pl-mt b')).color, bg) : 99), bg }); }
        return out; }); await q.c.close(); return o; };
    const po = await Promise.all([post(null, 'violet', 'light'), post({ width: 320, height: 568 }, 'teal', 'dark'), post(null, 'gold', 'light')]), flat = po.flat();
    ok('every training plan is a poster of its own: its pictures load and each has its own muscles lit', po[0].length === 16 && new Set(po[0].map((x) => x.mask)).size === 16 && flat.every((x) => x.ok), po[0].map((x) => [x.n, x.mask, x.ok]));
    ok('the words are in front and the body goes on behind them, and no word runs off its card', flat.every((x) => x.front && x.behind && x.right <= -8), flat.filter((x) => !(x.front && x.behind && x.right <= -8)));
    ok('the whole week is under the words and over Details, a line a day, on the smallest phone too', flat.every((x) => x.gap >= 8 && x.go >= 6 && x.one && x.days >= 4) && po[0].find((x) => x.n === 'Seven Day Split').days === 7, flat.filter((x) => !(x.gap >= 8 && x.go >= 6 && x.one)));
    ok('the muscles take the app colour at its bright strength, and the words are read on black and on cream', po[0].every((x) => x.pc === 'rgb(163, 90, 237)') && po[1].every((x) => x.pc === 'rgb(54, 197, 184)') && flat.every((x) => x.c1 >= 3 && x.c2 >= 4.5) && po[0][0].bg !== po[1][0].bg, [Math.min(...flat.map((x) => x.c1)), Math.min(...flat.map((x) => x.c2)), po[0][0].pc, po[0][0].bg, po[1][0].bg]);
    const cq = await open(); const crd = await cq.pg.evaluate(async () => { document.querySelector('.lf-bar [data-v="you"]').click(); await new Promise((r) => setTimeout(r, 300)); document.querySelector('#lfSet').click(); await new Promise((r) => setTimeout(r, 500)); const e = document.querySelector('#lfCredit'), b = document.querySelector('#lfCredits'); if (!e || !b) return null; const shut = e.getBoundingClientRect().height, h = b.offsetHeight; b.click(); return [e.getBoundingClientRect().height ? e.textContent : '', e.querySelector('a').href, shut, h, b.getAttribute('aria-expanded')]; }); await cq.c.close();
    ok('the makers of the body are named at the foot of Settings, behind Credits', crd && crd[2] === 0 && crd[3] >= 43.9 && crd[4] === 'true' && /BodyParts3D/.test(crd[0]) && /Database Center for Life Science/.test(crd[0]) && /by-sa\/2\.1\/jp/.test(crd[1]), crd);

    /* THE WEEK'S BARS are in proportion */
    const h = await open({ seed: { wo: [L('b1', '2026-12-14', { x: [{ id: 'bench', n: 'B', sets: [{ w: 60, r: 50 }] }] }), L('b2', '2026-12-15', { x: [{ id: 'bench', n: 'B', sets: [{ w: 60, r: 30 }] }] })] } });
    const br = await h.pg.evaluate(() => { const i = [...document.querySelector('.lf-bars').querySelectorAll('i')].map((x) => x.getBoundingClientRect().height), c = document.querySelector('.lf-bars').getBoundingClientRect(), e = document.querySelector('.lf-bars em').getBoundingClientRect(); return { a: i[0], b: i[1], k: i[1] / i[0], fits: e.top >= c.top - .5 }; }); await h.c.close();
    ok('30 reps draws at six tenths of 50', Math.abs(br.k - .6) < .03 && br.a > 30 && br.fits, br);
    /* LAST WEEK is not this week, and a run has minutes */
    const y = await open({ seed: { wo: [L('y1', '2026-12-08'), Object.assign({}, run, { id: 'y2', d: '2026-12-09' })] } }), y1 = await y.pg.evaluate(async () => { __a.lfWeekSheet(new Date(2026, 11, 7)); await new Promise((r) => setTimeout(r, 900)); return [...document.querySelectorAll('.lf-sheet')].pop().textContent; }); await y.c.close();
    ok('last week\'s review says that week, and a run is in minutes', /kg that week/.test(y1) && !/kg this week/.test(y1) && /30 min/.test(y1) && !/\b0 kg/.test(y1), y1.slice(0, 400));
  }
  /* ── EVERY LOG HAS ITS OWN ADVICE: 355 different days once got 18 answers between them, heavy flow read the same whatever came with it, and spotting said nothing */





































































  /* ── A DAY TO REST ON: heavy flow with something else rough is a day the coach says to rest, and says as plainly that you can still train. Offered, never taken. */




































  /* ── PASTE ANYTHING: the AI returns names and figures; the library, the gaps and every number shown are the app's own */













































































  /* ── A WEEK IS JUDGED BY THE GOAL IT HAD, everywhere it is drawn: three weeks of three days on a goal of three, and then the goal goes to five ── */














  /* ── A TAB SLIDING IN NEVER MAKES THE PAGE WIDER: read every frame of the change, on every tab to the right ── */







  /* ── ADD CARDIO OPENS AT THE FOOT OF THE WORKOUT, under the rest bar, and is brought up to where it can be pressed ── */









  /* ── WHAT FINISHING PROMISES IS WHAT THE NEXT SESSION ASKS FOR: the same weight, reps and number of sets, at every volume ── */
















  /* ── TWO TABS, ONE RECORD: a save in one never writes its old copy over what the other logged, changed or deleted ── */




























  /* ── THE SAME WORKOUT, UP IN TWO TABS and finished in both, is one workout: the fuller of the two ── */
  {
    const { c, page: A } = await open({}); await A.click('#lfGo'); await settle(A);
    const tick = async (p, n) => { for (let i = 0; i < n; i++) { const s = p.locator('.lf-session .lf-ex').first().locator('.lf-set:not(.is-hd):not(.is-done)').first(); await s.locator('input').nth(0).fill('60'); await s.locator('input').nth(1).fill('8'); await s.locator('.lf-chk').click(); await p.waitForTimeout(200); } };
    const end = async (p) => { await p.click('#lfFinHd'); await settle(p); await p.locator('.lf-sheet').last().locator('.lf-btn.is-log').click(); await p.waitForTimeout(900); };
    await tick(A, 1);
    const B = await c.newPage(); B.on('pageerror', (e) => errors.push(String(e))); await B.goto(`${BASE}/lift/`); await B.waitForTimeout(900);
    await A.bringToFront(); await tick(A, 2); await end(A);
    await B.bringToFront(); if (!(await B.locator('.lf-session').count())) await B.click('#lfLive'); await settle(B);
    const mid = await B.locator('.lf-session').count(); await end(B);
    const wo = await A.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).wo.map((w) => w.x.reduce((a, e) => a + e.sets.length, 0)));
    ok('a workout open in two tabs is left alone in the second when the first finishes it, and finished in both it is saved once, with every set', mid === 1 && wo.join() === '3', [mid, wo]);
    await c.close();
  }

  /* ── PREVIOUS WORKOUTS, opened and closed again and again, lets each list go ── */












  /* ── A TIME IS WRITTEN ONE WAY: a phone set to the 24-hour clock read 17:00 in the week and the month, and 5:00 pm for the same workout everywhere else ── */












  /* ── LAST TIME IS READ WHOLE on the narrowest phone: its weight and its reps ── */











  /* ── A NAME TYPED IN EDIT WORKOUT is the name after the next open: the box stops where the record does ── */









  /* ── A FRIEND WITH A LONG NAME: their page is as wide as the screen, and the name ends in an ellipsis ── */














  /* ── A TITLE AND A FLAIR YOU CHOSE ARE KEPT, whatever their id is called, and so is the refusal of anything that is not one ── */






  /* ── TWO SETS SWIPED AWAY ONE AFTER THE OTHER: the two that were swiped go, whatever the first did to the places of the rest ── */



















  /* ── A PHONE WITH NO ROOM LEFT never costs a workout: Finish lets go of it only once it is on the record ── */






















  /* ── LEAVING WHILE IT READS: an answer that comes after you went to make it another way changes nothing ── */
  {
    const slow = async () => {
      const { c, page } = await open({ prog: 'ul' }); await page.evaluate(() => localStorage.setItem('lift.ai.v2', '1')); let n = 0; const go = [];
      const late = (body) => async (r) => { n++; await new Promise((f) => go.push(f)); await r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ f: body }) }).catch(() => {}); };
      await page.route('**/v1/ai/split', late({ days: 3, minutes: 45, kit: 'gym' })); await page.route('**/v1/ai/read', late({ kind: 'plan', days: [{ name: 'Theirs', x: [{ n: 'Squat', sets: 3, lo: 5, hi: 5 }] }] }));
      await page.click('.lf-bar [data-v="lib"]'); await settle(page);
      return { c, page, n: () => n, answer: async () => { go.splice(0).forEach((f) => f()); await page.waitForTimeout(700); } };
    };
    /* Create split: described, then by hand before the answer */
    let q = await slow(); await q.page.click('#lfNewSplit'); await settle(q.page); await q.page.fill('#lfAiT', 'three days in the gym'); await q.page.click('#lfAiGo'); await q.page.waitForTimeout(400);
    await q.page.click('.ai-seg [data-t="hand"]'); await q.page.waitForTimeout(300); await q.page.fill('#lfSpN', 'Mine'); await q.page.click('#lfSpAddDay'); await q.page.waitForTimeout(200); await q.page.fill('.lf-sp-n', 'My own day');
    await q.page.click('.lf-sp-ax'); await settle(q.page); await q.page.locator('.lf-sheet').last().locator('.lf-li').first().click(); await settle(q.page);
    await q.answer(); const seen = await q.page.evaluate(() => [document.querySelector('#lfSpN').value, [...document.querySelectorAll('.lf-sp-n')].map((x) => x.value).join()]);
    await q.page.click('#lfSpSave'); await q.page.waitForTimeout(700); const kept = await q.page.evaluate(() => { const p = JSON.parse(localStorage.getItem('lift.v1')).pg || []; return p.length ? [p[p.length - 1].n, p[p.length - 1].d.map((d) => d.n).join(), p[p.length - 1].d[0].x.length] : []; });
    ok('Save split keeps the day made by hand, not an answer that came in behind it', q.n() === 1 && seen.join('|') === 'Mine|My own day' && kept.join('|') === 'Mine|My own day|1', [q.n(), seen, kept]); await q.c.close();
    /* Workout for the day, both ways round */
    q = await slow(); await q.page.click('#lfPasteOpen'); await settle(q.page); await q.page.fill('#lfAiT', 'chest and arms today'); await q.page.click('#lfAiGo'); await q.page.waitForTimeout(400); await q.page.click('.ai-seg [data-t="paste"]'); await q.page.waitForTimeout(200); await q.answer();
    const d1 = await q.page.evaluate(() => [document.querySelector('.ai-seg').hidden, !!document.querySelector('#lfPaGo'), !!document.querySelector('#lfDayGo')]);
    await q.page.fill('#lfPaT', 'did some squats then a few rows after and finished on the bench for a while'); await q.page.click('#lfPaGo'); await q.page.waitForTimeout(400); await q.page.click('.ai-seg [data-t="say"]'); await q.page.waitForTimeout(200); await q.answer();
    const d2 = await q.page.evaluate(() => [document.querySelector('.ai-seg').hidden, !!document.querySelector('#lfAiGo'), document.querySelector('#lfAiT').value, document.querySelector('#lfPaT') ? document.querySelector('#lfPaT').disabled : 'gone']);
    ok('and in Workout for the day the other way in is left as you have it, with your words still in the box', q.n() === 2 && d1.join() === 'false,true,false' && d2.join('|') === 'false|true|chest and arms today|false', [q.n(), d1, d2]); await q.c.close();
  }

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
