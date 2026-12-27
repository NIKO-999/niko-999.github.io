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
  {
    const first = async (o) => {
      const c = await browser.newContext(Object.assign({}, PHONE, o || {}));
      await c.addInitScript(freeze('2026-12-28T18:00:00')); await c.addInitScript(`window.__lfNoCyAsk = 0; window.__lfNoIntro = 1; window.__lfNoXmas = 1;`);
      await c.route('https://**', (r) => r.fulfill({ status: 503, body: '{}' }));
      const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e))); await p.goto(`${BASE}/lift/`); await p.waitForTimeout(2600); await settled(p); return { c, p };
    };
    const at = (p) => p.evaluate(() => { const o = document.querySelector('.lf-gq.lf-su'); if (!o) return null; const c = o.querySelector('.lf-gq-c').getBoundingClientRect(), g = [...o.querySelectorAll('.lf-su-p')].filter((x) => !x.inert), bs = [...g[0].querySelectorAll('button'), ...o.querySelectorAll('#lfSuNo, #lfSuBack')].filter((b) => getComputedStyle(b).visibility !== 'hidden').map((b) => b.getBoundingClientRect());
      return { n: g.length, t: g[0].querySelector('h2').textContent, box: [c.left, c.top, c.width, c.height].map(Math.round).join(), mid: Math.abs(c.top + c.height / 2 - innerHeight / 2) < 2, tap: bs.every((r) => r.width >= 43.5 && r.height >= 43.5), inside: [...g[0].querySelectorAll('*')].every((x) => { const r = x.getBoundingClientRect(); return !r.width || (r.left >= c.left - .5 && r.right <= c.right + .5 && r.bottom <= c.bottom + .5); }), sheet: document.querySelectorAll('.lf-sheet').length, sw: document.documentElement.scrollWidth, go: (g[0].querySelector('.lf-su-go') || {}).textContent || '', no: o.querySelector('#lfSuNo').textContent }; });
    const st = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1'))), go = async (p) => { await p.click('.lf-su-p:not([inert]) .lf-su-go'); await p.waitForTimeout(450); };
    const walk = async (p) => { const q = [await at(p)]; await go(p); q.push(await at(p)); await p.click('#lfSuSex [data-k="f"]'); await p.click('#lfSuUnit [data-k="lb"]'); await p.click('#lfSuDays button:last-child'); await p.click('#lfSuXp [data-k="adv"]'); await go(p); q.push(await at(p)); return q; };
    for (const vp of [null, { width: 320, height: 568 }]) {
      const f = await first(vp ? { viewport: vp } : null), p = f.p, q = await walk(p);
      await p.click('[data-h="paste"]'); await p.waitForTimeout(2300); q.push(await at(p));
      ok('a first open is met by one card in the middle, not a sheet: welcome, about you, your split, tick your sets' + (vp ? ', at 320 too' : ''), q.every((x) => x && x.n === 1 && x.mid && !x.sheet) && q.map((x) => x.t).join() === 'Welcome to Solva,About you,Your split,Tick your sets', q.map((x) => x && x.t));
      ok('every page is the same card in the same place, everything stays inside it and is at least 44 to press' + (vp ? ', at 320 too' : ''), new Set(q.map((x) => x.box)).size === 1 && q.every((x) => x.inside && x.tap && x.sw <= (vp ? 320 : 390)), q.map((x) => [x.box, x.inside, x.tap, x.sw].join('|')));
      if (!vp) {
        const s1 = await st(p);
        ok('what you press is kept there and then: female, pounds, a day more and years lifting', s1.sex === 'f' && s1.unit === 'lb' && s1.goal === 5 && s1.xp === 'adv' && s1.setup === true, [s1.sex, s1.unit, s1.goal, s1.xp]);
        const tk = await p.evaluate(() => ({ on: document.querySelectorAll('.lf-su-x.is-on').length, r: getComputedStyle(document.querySelector('.lf-su-e em')).opacity, u: document.querySelector('.lf-su-x small').textContent }));
        ok('the last page ticks two sets, shows the rest and uses your unit', tk.on === 2 && tk.r === '1' && tk.u === 'lb' && q[3].go === 'Paste my program', tk);
        await go(p); await p.waitForTimeout(500);
        ok('Paste my program opens the split form with the paste box ready', await p.evaluate(() => !document.querySelector('.lf-gq') && !!document.activeElement && document.activeElement.id === 'lfSpPaste'));
        await p.reload(); await p.waitForTimeout(4600);
        ok('it does not come back, and there is no second female or male question', !(await p.evaluate(() => !!document.querySelector('.lf-gq'))) && (await st(p)).cyQ === 2);
      }
      await f.c.close();
    }
    const w = await first(), wp = w.p; await walk(wp); await wp.click('[data-h="plan"]'); await wp.waitForTimeout(450); await go(wp); await wp.waitForTimeout(600);
    const pl = await wp.evaluate(() => document.querySelectorAll('.pl-card').length); await w.c.close();
    const v = await first(), vp2 = v.p; await walk(vp2); await vp2.click('[data-h="own"]'); await vp2.waitForTimeout(450); await vp2.click('#lfSuBack'); await vp2.waitForTimeout(450); const bk = await at(vp2); await vp2.click('[data-h="own"]'); await vp2.waitForTimeout(450); await go(vp2); await vp2.waitForTimeout(600);
    const ow = await vp2.evaluate(() => document.querySelectorAll('.lf-sp-day').length); await v.c.close();
    ok('a ready-made split opens the plans, building your own opens the form on an empty day, and Back goes back a page', pl > 1 && ow === 1 && bk.t === 'Your split', { pl, ow, bk: bk.t });
    const sk = await first(), sp = sk.p; await sp.click('#lfSuNo'); await sp.waitForTimeout(500);
    ok('Skip leaves you on Home with Create split', await sp.evaluate(() => !document.querySelector('.lf-gq') && !!document.querySelector('#lfCreateSplit')) && !('sex' in (await st(sp)))); await sk.c.close();
  }
  /* ── HOW A WORKOUT FELT IS EVERYONE'S: asked and changed on a past workout, said once at the top of the next one like it, beside each session of a lift and on the dip it explains, and in the week; the month is left alone, and nothing sent carries it ── */











































  /* ── AN EASIER WEEK: offered after three sessions in a row that felt weak or fatigued, never taken for you; same exercises, about a tenth off, one set fewer, for seven days, and the week leaves no trace on what comes after it ── */




























































  /* ── A REMINDER BEFORE A PERIOD, AND THE CYCLE THAT JUST CLOSED: the reminder is off until turned on, private until told otherwise, booked with the phone and only offered where there is one; the recap comes once, in the first days of a new cycle ── */




































  /* ── THE LIGHT FACE IS WHITE AND ITS ACCENT TYPE READS: a sheet is solid, and the accent as words clears 4.5 to 1 on it ── */















  /* ── A DAY ON THE CALENDAR TAKES A FREEZE: pressing an untrained day the freeze sheet would offer shows Use a freeze with how many are ready; a trained day, a day too far back and a day with none ready do not ── */






















































  /* ── PASTE A WORKOUT FOR TODAY: a session not in the program, read from pasted text, is today's workout all day, starts with its sets, and leaves the program where it was ── */





























  /* ── FOOD NEVER TAKES A ROW: on every state of the Today card it is the small flame beside the card's own button, and with no button it is a small pill at the right, never a bar across ── */



















  /* ── DELETE ALL PROGRAMS: Manage splits can delete every program at once, the one in use included; it warns first, the Undo stays up longer, and Undo puts everything back ── */
























  /* ── CALISTHENICS: a plan with a choice of park or gym and three to five days; its workout is one list of moves with a level and today's one step, the open move showing its sets and the rest under the set; a move whose every set reaches the top moves on a step, and after four steps the next rung is offered ── */
  {
    const base = { unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', cyQ: 2, wo: [] };
    const openK = async (at, store) => {
      const c = await browser.newContext(PHONE);
      await c.addInitScript(freeze(at));
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(store || JSON.stringify(base))}); } catch (e) {}`);
      await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
      const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
      /* a handle on the workout, so the rest can be run out without waiting a minute and a half */
      await page.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__ct={get act(){return act},lfTick:lfTick};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      await page.goto(`${BASE}/lift/`); await page.waitForTimeout(1500);
      return { c, page };
    };
    const kst = (pg) => pg.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')));
    const k1 = await openK('2026-12-21T09:00:00'), kp = k1.page;
    await kp.locator('nav button').nth(2).click(); await kp.waitForTimeout(700);
    await kp.click('#lfPlansOpen'); await kp.waitForTimeout(900);
    await kp.locator('.pl-fl button', { hasText: 'Bodyweight' }).click(); await kp.waitForTimeout(500);
    const dk = await kp.evaluate(() => ({ n: [...document.querySelectorAll('.pl-card h3')].map((h) => h.textContent), meta: document.querySelector('.pl-card .pl-mt').textContent, art: !!document.querySelector('.pl-card .pl-bd img') }));
    ok('the Bodyweight filter shows the Calisthenics plan alone, with its picture and three to five days', dk.n.join() === 'Calisthenics' && dk.art && /3–5 days a week/.test(dk.meta), dk);
    await kp.locator('.pl-card .pl-go').first().click(); await kp.waitForTimeout(900);
    const pgOf = () => kp.evaluate(() => ({ where: [...document.querySelectorAll('.cl-rows [data-w]')].map((b) => b.dataset.w + ':' + b.getAttribute('aria-checked')), days: [...document.querySelectorAll('.cl-seg button')].map((b) => b.textContent + ':' + b.getAttribute('aria-checked')), meta: document.querySelector('.pl-meta').textContent, wk: document.querySelectorAll('.pl-wk .pl-day').length, two: !!document.querySelector('#plUseT'), h: [...document.querySelectorAll('.cl-rows button, .cl-seg button')].map((b) => Math.round(b.getBoundingClientRect().height)) }));
    const pg1 = await pgOf();
    ok('its page asks where, Park or Gym (Park chosen), and how many days, 3, 4 or 5 (4 chosen), at about 45 minutes a day', pg1.where.join() === 'park:true,gym:false' && pg1.days.join() === '3:false,4:true,5:false' && /4x week/.test(pg1.meta) && /45 min/.test(pg1.meta) && pg1.wk === 4 && !pg1.two && pg1.h.every((x) => x >= 44), pg1);
    await kp.locator('.cl-seg button', { hasText: '5' }).click(); await kp.waitForTimeout(700);
    const pg2 = await pgOf();
    await kp.locator('.cl-seg button', { hasText: '4' }).click(); await kp.waitForTimeout(700);
    ok('choosing 5 days draws a week of five, and back to 4', pg2.wk === 5 && /5x week/.test(pg2.meta) && (await pgOf()).wk === 4, pg2);
    await kp.click('#plUse'); await kp.waitForTimeout(1500);
    const s1 = await kst(kp), cp = (s1.pg || [])[0] || {};
    ok('Use this plan adds it as a park program of four days, each five moves from the bottom of their ladders', cp.pl === 'calpark' && cp.d.length === 4 && cp.d.map((d) => d.w).join() === '1,2,4,6' && cp.d.every((d) => d.x.length === 5) && cp.d[0].x.map((x) => x[0]).join() === 'bnchdip,kneepush,pikepush,bwsquat,hkr' && s1.goal === 4, cp);
    await kp.keyboard.press('Escape'); await kp.waitForTimeout(500);
    await kp.locator('nav button').nth(0).click(); await kp.waitForTimeout(700);
    await kp.click('#lfGo'); await kp.waitForTimeout(1300);
    const se = await kp.evaluate(() => { const L = document.querySelector('#lfExList'), c = L.querySelector('.lf-ex'); return { cal: L.classList.contains('is-cal') && L.classList.contains('is-park'), cards: L.querySelectorAll('.lf-ex.is-cal').length, lv: c.querySelector('.cl-lv').textContent, ch: c.querySelector('.cl-ch').textContent, pill: c.querySelector('.cl-pill').textContent, kg: getComputedStyle(c.querySelector('.lf-set input')).display, rest: getComputedStyle(document.querySelector('#lfRest')).display, extra: [...c.querySelectorAll('.lf-drop-add, .lf-wu-add, .lf-pin')].filter((x) => getComputedStyle(x).display !== 'none').length }; });
    ok('a park day is the list of moves: five rows, each a level and today\'s step, no kg box, no drop or warm-up, no rest in the foot', se.cal && se.cards === 5 && se.lv === 'L1' && /More reps/.test(se.ch) && /More reps: aim for 6/.test(se.pill) && se.kg === 'none' && se.rest === 'none' && se.extra === 0, se);
    const first = kp.locator('#lfExList .lf-ex').first();
    await first.locator('.lf-set').nth(0).locator('input').nth(1).fill('12'); await first.locator('.lf-set').nth(0).locator('.lf-chk').click(); await kp.waitForTimeout(500);
    const r1 = await kp.evaluate(() => { const c = document.querySelector('#lfExList .lf-ex'), r = c.querySelector('.lf-ex-hd #clRest'); return r ? { t: r.textContent, ch: c.querySelector('.cl-ch').textContent, lv: !!c.querySelector('.cl-lv'), b: [...c.querySelectorAll('.cl-racts button')].map((b) => b.textContent + ':' + Math.round(b.getBoundingClientRect().height)), over: !!document.querySelector('.lf-sheet.is-over') } : null; });
    ok('ticking a set turns the move\'s circle into a ring counting down a minute and a half, with +15 s and Skip under the name', !!r1 && r1.t === '1:30' && !r1.lv && /Resting · 90s target/.test(r1.ch) && r1.b.join() === '+15 s:44,Skip:44' && !r1.over, r1);
    /* it was a green of its own; the app's colour is moved here to one nobody would pick, and everything has to go with it */
    const was = await kp.evaluate(() => { const st = document.documentElement.style, w = ['--log', '--log-g', '--today-ink'].map((k) => [k, st.getPropertyValue(k)]); st.setProperty('--log', 'rgb(1, 2, 3)'); st.setProperty('--log-g', 'rgb(1, 2, 3)'); st.setProperty('--today-ink', 'rgb(4, 5, 6)'); return w; });
    await kp.waitForTimeout(700); /* a tick changes colour over a moment, so it is read once it has */
    const hue = await kp.evaluate(() => { const L = document.querySelector('#lfExList'), g = (q, k) => getComputedStyle(L.querySelector(q))[k]; return { tick: g('.lf-set.is-done .lf-chk span', 'backgroundColor'), dot: g('.lf-ex-dots i.on', 'backgroundColor'), ring: g('.cl-ring-f', 'stroke'), clock: g('.cl-ring b', 'color'), lv: g('.cl-lv', 'color') }; });
    await kp.evaluate((w) => { const st = document.documentElement.style; w.forEach(([k, v]) => (v ? st.setProperty(k, v) : st.removeProperty(k))); }, was);
    ok('calisthenics is in the app\'s own colour, whatever that is: the tick, the dot, the ring, its clock and the level', hue.tick === 'rgb(1, 2, 3)' && hue.dot === 'rgb(1, 2, 3)' && hue.ring === 'rgb(1, 2, 3)' && hue.clock === 'rgb(4, 5, 6)' && hue.lv === 'rgb(4, 5, 6)', hue);
    await kp.evaluate(() => { window.__ct.act.rest -= 100000; window.__ct.lfTick(); }); await kp.waitForTimeout(300);
    const r2 = await kp.evaluate(() => { const sh = document.querySelector('#lfExList').closest('.lf-sheet'), c = document.querySelector('#lfExList .lf-ex'), g = sh.querySelector('.cl-glow'), go = c.querySelector('.cl-go'), gr = g && g.getBoundingClientRect(), sr = sh.getBoundingClientRect(); return { sh: sh.classList.contains('is-over'), card: c.classList.contains('is-over'), bg: getComputedStyle(c).backgroundColor, ring: c.querySelector('#clRest').textContent, ch: c.querySelector('.cl-ch').textContent, go: go ? getComputedStyle(go).display + ':' + go.textContent : '', line: g ? [getComputedStyle(g).animationName, Math.round(gr.height), Math.round(gr.top - sr.top), Math.round(gr.width) === Math.round(sr.width)] : null, rest: getComputedStyle(document.querySelector('#lfRest')).display }; });
    ok('when the rest is up the ring goes red, Go sits by the name, the line says so, and a thin red line breathes across the top, with the card itself not filled red', r2.sh && r2.card && r2.ring === '0:00' && /Rest is up/.test(r2.ch) && /^(inline-)?flex:Go$/.test(r2.go) && !!r2.line && r2.line[0] === 'cl-glow-pulse' && r2.line[1] <= 4 && r2.line[2] === 0 && r2.line[3] && !/1 0\.35/.test(r2.bg) && r2.rest === 'none', r2);
    if (await kp.$('#clRestSkip')) { await kp.click('#clRestSkip'); await kp.waitForTimeout(400); }
    ok('Skip ends the rest: the level circle is back and nothing is red', await kp.evaluate(() => !document.querySelector('#clRest') && !!document.querySelector('#lfExList .lf-ex .cl-lv') && !document.querySelector('.lf-sheet.is-over') && !document.querySelector('.lf-ex.is-over')));
    for (let i = 1; i < 4; i++) { await first.locator('.lf-set').nth(i).locator('input').nth(1).fill('12'); await first.locator('.lf-set').nth(i).locator('.lf-chk').click(); await kp.waitForTimeout(450); }
    const fo = await kp.evaluate(() => { const cs = [...document.querySelectorAll('#lfExList .lf-ex')]; const l = cs[cs.length - 1]; return { done: l.classList.contains('is-alldone'), fold: l.classList.contains('is-fold'), next: !cs[0].classList.contains('is-fold') && !cs[0].classList.contains('is-alldone') }; });
    ok('with every set ticked the move turns done, folds and goes to the bottom, and the next one opens in its place', fo.done && fo.fold && fo.next, fo);
    await kp.click('#lfFinHd'); await kp.waitForTimeout(500);
    await kp.locator('.lf-sheet .lf-btn.is-log', { hasText: 'Finish' }).last().click(); await kp.waitForTimeout(2200);
    const s2 = await kst(kp), w = s2.wo[0] || {};
    ok('finishing saves it as a park workout, and dips at the top of the range on every set have done their first step', w.cal === 'park' && w.x.length === 1 && w.x[0].sets.length === 4 && w.x[0].sets.every((q) => q.w === 0 && q.r === 12) && s2.cal && s2.cal.st.dip === 1 && !s2.cal.st.push, { cal: w.cal, x: w.x, st: s2.cal });
    await kp.reload(); await kp.waitForTimeout(1500);
    ok('and the step is still there after a reload', ((await kst(kp)).cal || {}).st.dip === 1);
    await k1.c.close();
    /* THE NEXT RUNG: four steps done, the move offers the harder version, and taking it changes today's move */
    const st2 = Object.assign({}, s2, { cal: { lv: {}, st: { pull: 4, row: 2 } } });
    const k2 = await openK('2026-12-22T09:00:00', JSON.stringify(st2)), kq = k2.page;
    await kq.click('#lfGo'); await kq.waitForTimeout(1300);
    const n2 = await kq.evaluate(() => [...document.querySelectorAll('#lfExList .lf-ex')].map((c) => (c.querySelector('.lf-ex-n').textContent + ' | ' + c.querySelector('.cl-ch').textContent + ' | ' + (c.querySelector('.cl-pill') || {}).textContent)));
    ok('a move with four steps done asks for the next rung; one on its third step says pause', /Negative pull-ups/.test(n2[0]) && /Ready for pull-ups\?\s*Try it/.test(n2[0]) && /Inverted rows/.test(n2[1]) && /Pause/.test(n2[1]), n2);
    await kq.locator('#lfExList .lf-ex').first().locator('.cl-pill').click(); await kq.waitForTimeout(700);
    const ps = await kq.evaluate(() => { const s = [...document.querySelectorAll('.lf-sheet.cl-sheet')].pop(); return s ? { t: s.querySelector('h2').textContent, steps: [...s.querySelectorAll('.cl-st')].map((x) => x.className.replace('cl-st', '').trim() || '-'), up: (s.querySelector('#clUp') || {}).textContent, stay: (s.querySelector('#clStay') || {}).textContent } : null; });
    ok('its sheet shows the four steps done and offers Move up or Stay', !!ps && /Negative pull-ups · level 1 of 4/.test(ps.t) && ps.steps.join() === 'is-done,is-done,is-done,is-done' && /Move up to pull-ups/.test(ps.up) && /Stay on negative pull-ups/.test(ps.stay), ps);
    await kq.click('#clUp'); await kq.waitForTimeout(800);
    const up = await kq.evaluate(() => ({ st: JSON.parse(localStorage.getItem('lift.v1')).cal, ex: JSON.parse(localStorage.getItem('lift.active.v1')).x[0].id, card: document.querySelector('#lfExList .lf-ex .lf-ex-n').textContent, lv: document.querySelector('#lfExList .lf-ex .cl-lv').textContent, ch: document.querySelector('#lfExList .lf-ex .cl-ch').textContent }));
    ok('moving up puts pull-ups in today\'s workout at level 2, starting again at more reps', up.st.lv.pull === 1 && !up.st.st.pull && up.ex === 'pullupbw' && up.card === 'Pull-ups' && up.lv === 'L2' && /More reps/.test(up.ch), up);
    await kq.locator('#lfExList .lf-ex').nth(1).locator('.cl-lv').click(); await kq.waitForTimeout(600);
    const ps2 = await kq.evaluate(() => { const s = [...document.querySelectorAll('.lf-sheet.cl-sheet')].pop(); return s ? { steps: [...s.querySelectorAll('.cl-st')].map((x) => x.className.replace('cl-st', '').trim() || '-'), nx: (s.querySelector('.cl-nx') || {}).textContent, up: !!s.querySelector('#clUp') } : null; });
    ok('a move part way through shows where it is, with the next rung still locked', !!ps2 && ps2.steps.join() === 'is-done,is-done,is-now,-' && /Next level: Feet-raised inverted rows/.test(ps2.nx) && !ps2.up, ps2);
    await k2.c.close();
    /* AT THE GYM the same plan keeps the weight box, for a belt */
    const st3 = JSON.parse(JSON.stringify(s2)); st3.pg[0].pl = 'calgym';
    const k3 = await openK('2026-12-24T09:00:00', JSON.stringify(st3)), kg = k3.page;
    await kg.click('#lfGo'); await kg.waitForTimeout(1300);
    const g = await kg.evaluate(() => { const L = document.querySelector('#lfExList'), i = L.querySelector('.lf-ex .lf-set input'); return { cal: L.classList.contains('is-cal'), park: L.classList.contains('is-park'), kg: getComputedStyle(i).display, ph: i.placeholder, sw: document.documentElement.scrollWidth }; });
    ok('a gym day is the same list with a weight box that starts at bodyweight', g.cal && !g.park && g.kg !== 'none' && g.ph === 'BW' && g.sw <= 390, g);
    await k3.c.close();
  }
  /* ── LOG A CLASS: Pilates, HIIT and the rest are logged as a kind and minutes, with no sets; it counts toward the week like any workout and reads back as minutes ── */



















  /* ── CARDIO ON ITS OWN, AND ONE CARD FOR ALL OF HOME ── */


















































  /* ── SINGLE SIDE: an exercise done one side at a time logs left and right reps side by side in the same row size; the set keeps both and its reps are the lower of the two ── */












































  /* ── FOOD IS A FLAME BESIDE START: shut it is a round mark that leaves Start the row, the first press grows the word, the second opens FUEL2 ── */






































  /* ── THE PROGRAM IS NEVER RESHAPED: whatever your muscle targets say, a day starts exactly as written, nothing is added, dropped or moved, and nothing is called recommended ── */





















  /* ── A SWAP IS YOUR OWN CHOICE ── */

















  /* ── THE TWO NEW BARS ── */





















  /* ── THE TWO ROWS ARE THE APP'S OWN UNTIL YOU TOUCH THEM ── */







  {
    /* a person who never changed their targets still follows the split they switch to, with the two rows on the end */
    const o = await open({ focus: null });
    await o.page.evaluate(() => { const s = JSON.parse(localStorage.getItem('lift.v1')); delete s.focus; localStorage.setItem('lift.v1', JSON.stringify(s)); });
    await o.page.reload(); await settle(o.page);
    await o.page.click('.lf-bar [data-v="home"]'); await settle(o.page);
    const st = await o.page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')));
    ok('a focus left as the program wrote it is still that, with the two rows marked', st.focus.filter((f) => f.a).length === 2 && st.focus.filter((f) => !f.a).length >= 8, st.focus.map((f) => f.m + (f.a ? '*' : '')));
    await o.c.close();
  }












  /* ── READING A SPLIT: an exercise it cannot place is made, and a line that offers two is a choice ── */












































  /* ── A SPLIT SETS THE WEEK'S GOAL TO ITS DAYS ── */



















  /* ── SAVING TARGETS SAVES WHAT YOU PUT ── */





















  /* ── THE MONTH WRAPPED: a story of the month, and the photos it is shared as ── */































































  {
    const wo = [1, 8, 15].map((n, i) => ({ id: 'r' + i, d: '2026-10-' + String(n).padStart(2, '0'), s: new Date(2026, 9, n, 18).getTime(), e: new Date(2026, 9, n, 19).getTime(), n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60 + i * 5, r: 8 }] }] }));
    const o = await open({ goal: 3, wo }, '2026-11-01T10:00:00', { reducedMotion: 'reduce' });
    await o.page.waitForSelector('#lfMonthSum', { timeout: 9000 }).catch(() => {});
    await o.page.waitForTimeout(2500);
    const idx = () => o.page.evaluate(() => +document.querySelector('#lfMonthSum canvas').dataset.slide);
    ok('with reduced motion it does not play on by itself: it waits on the first card', await idx() === 0);
    const r = await o.page.locator('#lfMonthSum .lf-mw-st').boundingBox();
    await o.page.mouse.click(r.x + r.width * 0.8, r.y + r.height / 2); await o.page.waitForTimeout(150);
    ok('and a press goes on to the next', await idx() === 1);
    await o.c.close();
  }

  /* ── THE PHOTOS: a finished workout as a still picture for a story, in fourteen looks that all say the same things ── */





























































  /* ── STICKERS: a finished workout as a see-through picture for your own story ── */



























































































  /* ── FOUND BY TESTING THE WHOLE APP: a day logged is the day it is, a week keeps the goal it had, and the figures say what happened ── */











































































  /* ── GARMIN: which watch, three steps, and the runs and rides it put into Health land on their days ── */











































  /* ── THE CYCLE FROM HOME: started and ended in one press, spotting that moves nothing, mild and strong, and a word the day before ── */































































  /* ── DESCRIBE YOUR SPLIT: a sentence is read by the AI into facts, the split is built here, and it can always be picked by hand */
















































































  /* ── THE MAKER'S PAGE: six totals, on one phone ── */


















  /* ── THE WEEK SHARED: the weekly review as the same eight photos ── */






















  /* ── THE FIGHT NAMES: fifteen titles, each earned by a challenge of its own, each with its own motion, and a flair that plays with the name and comes with it ── */
  {
    const ids = ['bxnotorious', 'bxgolden', 'bxhitman', 'bxiceman', 'bxspider', 'bxeagle', 'bxdiamond', 'bxnatural', 'bxphenom', 'bxpredator', 'bxemperor', 'bxstyle', 'bxhighlight', 'bxdeal', 'bxstone'];
    const WORDS = ['The Notorious', 'The Golden Boy', 'The Hitman', 'The Iceman', 'The Spider', 'The Eagle', 'The Diamond', 'The Natural', 'The Phenom', 'The Predator', 'The Last Emperor', 'The Last Stylebender', 'The Highlight', 'The Real Deal', 'Hands of Stone'];
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-10-30T18:00:00'));
    await c.addInitScript(`try { localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [] }))}); } catch (e) {} window.__lfNoIntro = 1; window.__lfTf = 1;`);
    const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e)));
    await p.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__tt={lfTitleEl:lfTitleEl,lfNameOn:lfNameOn,RK:RK,RK_TC:RK_TC,lfRkFc:lfRkFc,lfRkName:lfRkName};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
    await p.goto(`${BASE}/lift/`); await p.waitForTimeout(700);
    const r = await p.evaluate((ids) => {
      const box = document.createElement('div'); box.style.cssText = 'position:fixed;top:0;left:0'; document.body.appendChild(box);
      const anim = (n) => [...n.querySelectorAll('*'), n].map((q) => [getComputedStyle(q).animationName, getComputedStyle(q, '::before').animationName, getComputedStyle(q, '::after').animationName]).flat().filter((x) => x && x !== 'none').sort().join('+');
      const T = window.__tt, out = { ti: {}, fl: {}, un: {}, col: [], paths: [], words: [] };
      const all = T.RK.fl.map((x) => x[4]);
      ids.forEach((id) => {
        const a = document.createElement('div'); a.className = 'fr-ti'; const te = T.lfTitleEl(id); a.appendChild(te); box.appendChild(a); out.ti[id] = anim(te);
        const nm = document.createElement('b'); nm.textContent = 'Niko'; T.lfNameOn(nm, { fl: 'nf' + id }); box.appendChild(nm); out.fl[id] = anim(nm);
        const ti = T.RK.ti.filter((x) => x[0] === id)[0], fl = T.RK.fl.filter((x) => x[0] === 'nf' + id)[0];
        const bd = ti && /c\.has\.(\w+)/.exec(String(ti[3]));
        out.un[id] = ti && fl && bd && [bd[1], ti[2], fl[2], ti[3]({ has: {} }), ti[3]({ has: { [bd[1]]: 1 } }), fl[3]({ has: {} }), fl[3]({ has: { [bd[1]]: 1 } })];
        out.paths.push(fl ? all.filter((x) => x === fl[4]).length : 0);
        out.words.push(te.textContent.replace(/\u00a0/g, ' ').trim().toLowerCase());
      });
      out.col = T.RK_TC.filter((c) => c[0] === 'nkc').map((c) => ids.filter((i) => c[3].indexOf(i) >= 0).length);
      out.fc = T.lfRkFc().filter((g) => g[0] === 'fnm')[0][3].filter((i) => ids.some((d) => 'nf' + d === i)).length;
      return out;
    }, ids);
    ok('all fifteen fight names move, and no two do it the same way', ids.every((i) => r.ti[i]) && new Set(ids.map((i) => r.ti[i])).size === 15, r.ti);
    ok('every title reads as its name', JSON.stringify(r.words) === JSON.stringify(WORDS.map((w) => w.toLowerCase())), r.words);
    ok('each comes with a flair that plays with the name, and no two flairs do it the same way', ids.every((i) => r.fl[i]) && new Set(ids.map((i) => r.fl[i])).size === 15 && r.fc === 15, [r.fl, r.fc]);
    ok('and every flair is its own drawing: no other flair shares its picture', r.paths.every((n) => n === 1), r.paths);
    const badges = ids.map((i) => r.un[i] && r.un[i][0]);
    ok('each is earned by a challenge of its own: fifteen different ones', badges.every(Boolean) && new Set(badges).size === 15, badges);
    ok('the title and its flair come from the same challenge: locked without it, unlocked with it', ids.every((i) => r.un[i] && r.un[i][1] === r.un[i][2] && r.un[i][3] === false && r.un[i][4] === true && r.un[i][5] === false && r.un[i][6] === true), r.un);
    ok('they are filed under Challenges', r.col.length === 1 && r.col[0] === 15, r.col);
    await c.close();
  }

  /* ── A MUSCLE'S PAGE: press a muscle and it opens on its status; Stats, top right, opens the parts doing the work ── */


















































  /* ── THE VOLUME CHECK: every muscle is judged against its own range, worked out, never a fixed line of text ── */







































































































  /* ── THE BADGE SHELF IS OPEN: every collection is open to begin with, and only the ones you put away stay away ── */

















  /* ── THE REST ALERT DIES WITH THE WORKOUT, and a friend training is said and joinable ── */














































































































  /* ── A FORGOTTEN WORKOUT FINISHES ITSELF, on a page of its own ── */






























































  /* ── A SECOND WORKOUT IN A DAY IS NOT ANOTHER DAY: the weekly goal counts the days you trained ── */
















  /* ── LET IT COMPOUND FIRST: no change figure against a month with next to nothing in it ── */



















  /* ── A SPLIT AND THE WEEKLY TARGETS AGREE: a split with its own sets asks before it rewrites custom targets ── */































  /* ── HOW YOU LIFT THEM: Heavy, Standard or Volume in the targets sheet, a day of the split shown as it would start, each lift tagged Heavy or Light, and the choice carried into the workout ── */
  {
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-10-30T18:00:00'));
    await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' }))}); } catch (e) {}`);
    await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
    const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
    await page.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__ls={get S(){return S},get act(){return act},lfZonesSheet:lfZonesSheet,lfStart:lfStart,lfProgFirstDay:lfProgFirstDay,lfRestOf:lfRestOf,exById:exById,zVal:zVal,lfRec:lfRec,lfEnd:function(){act=null;lfSaveAct();}};' + tx.slice(i); r.fulfill({ status: 200, contentType: 'text/html', body: tx }); });
    await page.goto(`${BASE}/lift/`); await page.waitForTimeout(900);
    const sheet = () => page.evaluate(() => {
      const on = document.querySelector('#lfLsSeg button.is-on'), rows = [...document.querySelectorAll('#lfLsPv .lf-lsp-r')];
      const tot = +((document.getElementById('lfZnSay').textContent.match(/(\d+) sets a week/) || [])[1] || 0);
      return { on: on && on.getAttribute('aria-label'), pills: document.querySelectorAll('#lfLsSeg button').length, rest: document.querySelectorAll('#lfLsPv .lf-lsp-h span')[1].textContent, tot,
        rows: rows.map((r) => ({ n: r.querySelector('b').textContent, tag: r.querySelector('i').textContent, h: window.__ls.exById(window.__ls.lfProgFirstDay().ex.map((x) => x).filter((id) => window.__ls.exById(id) && window.__ls.exById(id).n === r.querySelector('b').textContent)[0] || '') ? 1 : 0, sr: r.querySelector('em').textContent, cls: r.querySelector('i').className, sm: (() => { const id = window.__ls.lfProgFirstDay().ex.filter((id) => window.__ls.exById(id) && window.__ls.exById(id).n === r.querySelector('b').textContent)[0], e = id && window.__ls.exById(id); return e && !e.c && ['Calves', 'Abs', 'Core', 'Biceps', 'Triceps', 'Shoulders', 'Lower back'].indexOf(e.m) >= 0 ? 1 : 0; })() })) };
    });
    const pick = async (k) => { await page.evaluate((k) => document.querySelector('#lfLsSeg button[data-ls="' + k + '"]').click(), k); await page.waitForTimeout(300); };
    await page.evaluate(() => window.__ls.lfZonesSheet()); await page.waitForTimeout(700);
    /* NO PREVIEW UNTIL YOU PICK A DAY: the split's weekdays may be a list you train in any order, so the sheet does not guess */
    const pv0 = await page.evaluate(() => ({ hid: document.getElementById('lfLsPv').hidden, btns: document.querySelectorAll('.lf-zn-d button').length, small: [...document.querySelectorAll('.lf-zn-d button')].filter((x) => x.getBoundingClientRect().height < 44).length }));
    ok('the sheet opens with no day previewed, and every training day in the split above is a button you can press', pv0.hid && pv0.btns >= 3 && pv0.small === 0, pv0);
    const firstId = await page.evaluate(() => window.__ls.lfProgFirstDay().id);
    await page.click('.lf-zn-d button[data-d="' + firstId + '"]'); await page.waitForTimeout(300);
    const pv1 = await page.evaluate((id) => ({ hid: document.getElementById('lfLsPv').hidden, on: [...document.querySelectorAll('.lf-zn-d button[aria-pressed="true"]')].map((x) => x.dataset.d), head: document.querySelector('#lfLsPv .lf-lsp-h span').textContent }), firstId);
    ok('pressing a day shows that session, marks the day, and names it', !pv1.hid && pv1.on.length >= 1 && pv1.on.every((d) => d === firstId) && pv1.head.length > 0 && !/with/.test(pv1.head), pv1);
    const st = await sheet();
    const tagsOk = st.rows.length >= 3 && st.rows.every((r) => (r.tag === 'Heavy') === (r.cls === 'is-h')) && st.rows.some((r) => r.tag === 'Heavy') && st.rows.some((r) => r.tag === 'Light');
    ok('the targets sheet asks how you lift them, Standard by default, and shows a day of the split with each lift tagged Heavy or Light', st.pills === 3 && st.on === 'Standard volume' && tagsOk, st);
    await pick('h'); const hv = await sheet();
    const stdSr = {}; st.rows.forEach((r) => { stdSr[r.n] = r.sr; });
    ok('Low volume changes compounds only: they drop to 2 × 5–8 with 3–4 min rest, every isolation is lifted as written, and the week asks for fewer sets', hv.on === 'Low volume' && hv.rows.some((r) => r.tag !== 'Heavy') && hv.rows.every((r) => r.sr === (r.tag !== 'Heavy' ? stdSr[r.n] : '2 × 5–8')) && hv.rest === 'rest 3–4 min' && hv.tot < st.tot, { hv, std: st.tot });
    await pick('v'); const vo = await sheet();
    ok('High volume changes compounds only: 4 × 10–12 with a shorter rest, every isolation as written, and more sets a week', vo.rows.every((r) => r.sr === (r.tag !== 'Heavy' ? stdSr[r.n] : '4 × 10–12')) && vo.rest === 'rest 60–90s' && vo.tot > st.tot, { vo, std: st.tot });
    /* INTENSITY IS ITS OWN CHOICE: how close to failure each set goes, read as reps in reserve; the sets do not move */
    const ins = await page.evaluate(() => { const b = [...document.querySelectorAll('#lfLiSeg button')]; return { n: b.length, labs: b.map((x) => x.getAttribute('aria-label')), on: (document.querySelector('#lfLiSeg button.is-on') || {}).getAttribute('aria-label'), vlabs: [...document.querySelectorAll('#lfLsSeg button')].map((x) => x.getAttribute('aria-label')), txt: b.map((x) => x.textContent).join('|') }; });
    ok('there are two choices and two only: Volume (Low, Standard, High volume) and under it Intensity (Low, Standard, High intensity), Standard intensity by default', ins.n === 3 && ins.labs.join('|') === 'Low intensity|Standard intensity|High intensity' && ins.vlabs.join('|') === 'Low volume|Standard volume|High volume' && ins.on === 'Standard intensity' && ins.txt === 'Low|Standard|High', ins);
    /* THE CHOICE IS UNDERLINED: no track behind the three words, a short line under the one you picked, and the press target still 44 */
    const ul = await page.evaluate(() => { const g = document.getElementById('lfLiSeg'), on = g.querySelector('button.is-on'), off = g.querySelector('button:not(.is-on)'); const a = getComputedStyle(on, '::after'), z = getComputedStyle(off, '::after'); return { bg: getComputedStyle(g).backgroundColor, onH: parseFloat(a.height), onC: a.content, offC: z.content, h: on.getBoundingClientRect().height }; });
    ok('Volume and Intensity are underlined: no track behind them, a 2px line under the chosen one only, 44px to press', /rgba\(0, 0, 0, 0\)|transparent/.test(ul.bg) && ul.onH === 2 && ul.onC !== 'none' && (ul.offC === 'none' || ul.offC === 'normal') && ul.h >= 44, ul);
    const rirOf = () => page.evaluate(() => { const T = window.__ls, d = T.lfProgFirstDay(), ids = d.ex.filter((id) => T.exById(id)); const c = ids.filter((id) => T.exById(id).c)[0], i = ids.filter((id) => !T.exById(id).c)[0]; return { c: T.lfRec(c).rir, i: T.lfRec(i).rir, sets: ids.map((id) => T.lfRec(id).sets).join() }; });
    const rS = await rirOf();
    await page.evaluate(() => document.querySelector('#lfLiSeg button[data-li="h"]').click()); await page.waitForTimeout(250); const rH = await rirOf();
    await page.evaluate(() => document.querySelector('#lfLiSeg button[data-li="l"]').click()); await page.waitForTimeout(250); const rL = await rirOf();
    const say = await page.textContent('#lfLiSay');
    ok('Intensity changes compounds only: High takes them to 0–1 in reserve, Low leaves 2–3, an isolation keeps what it was written with, and neither changes a single set', rH.c === '0–1 RIR' && rL.c === '2–3 RIR' && rS.c !== rH.c && rH.i === rS.i && rL.i === rS.i && rH.sets === rS.sets && rL.sets === rS.sets && /2 to 3/.test(say), { rS, rH, rL, say });
    await page.evaluate(() => document.querySelector('#lfLiSeg button[data-li="s"]').click()); await page.waitForTimeout(200);
    const wk = await page.evaluate(() => { const T = window.__ls, f = (z) => ({ calves: T.zVal('Calves', z), quads: T.zVal('Quads', z) }); return [f(0), f(1), f(2)]; });
    ok('the weekly targets move for the big muscles only: quads change across Low, Standard and High, calves stay the same', wk[0].calves === wk[1].calves && wk[2].calves === wk[1].calves && wk[0].quads < wk[1].quads && wk[2].quads > wk[1].quads, wk);
    await pick('s'); const back = await sheet();
    ok('going back to Standard shows the program as written', JSON.stringify(back.rows) === JSON.stringify(st.rows), back);
    await page.click('.lf-zn-d button[data-d="' + firstId + '"]'); await page.waitForTimeout(200);
    ok('pressing the same day again puts the preview away', await page.evaluate(() => document.getElementById('lfLsPv').hidden));
    await pick('h'); await page.click('#lfZnSave'); await page.waitForTimeout(700);
    ok('Save keeps Heavy', await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).ls) === 'h');
    await page.evaluate(() => window.__ls.lfZonesSheet()); await page.waitForTimeout(700);
    await page.evaluate(() => document.querySelector('#lfLiSeg button[data-li="h"]').click()); await page.waitForTimeout(200);
    await page.click('#lfZnSave'); await page.waitForTimeout(700);
    const sv = await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('lift.v1')); return { li: o.li, ls: o.ls }; });
    ok('Save keeps the intensity beside the volume, and the volume is not touched by it', sv.li === 'h' && sv.ls === 'h', sv);
    await page.evaluate(() => { delete window.__ls.S.li; });
    const ses = await page.evaluate(() => {
      const T = window.__ls; T.lfStart(T.lfProgFirstDay());
      return T.act.x.map((e) => ({ id: e.id, heavy: !!T.exById(e.id).c, sm: !T.exById(e.id).c && ['Calves', 'Abs', 'Core', 'Biceps', 'Triceps', 'Shoulders', 'Lower back'].indexOf(T.exById(e.id).m) >= 0, n: e.sets.length, tg: (e.tg || []).slice(0, 3).join(','), rest: T.lfRestOf(e.id).lo }));
    });
    ok('a workout started on Low volume has 2 sets on a compound aiming 5–8 with 3–4 min rest, and every isolation is as written', ses.length >= 3 && ses.some((e) => e.heavy) && ses.some((e) => !e.heavy) && ses.every((e) => !e.heavy || (e.n === 2 && e.tg === '2,5,8' && e.rest === 180)), ses);
    const card = await page.evaluate(() => { const e = [...document.querySelectorAll('#lfExList .lf-ex')].filter((x) => x.querySelector('.lf-tg'))[0]; return e ? e.querySelector('.lf-tg').textContent : ''; });
    ok('and the workout card says it', /^(2 × 5–8|3 × 8–12)/.test(card), card);
    await page.evaluate(() => window.__ls.lfEnd()); await page.waitForTimeout(300);
    /* CHOSEN MID-WORKOUT, THE WORKOUT CHANGES: a Standard workout already going takes Heavy's sets the moment it is saved, and a ticked set is never taken away */
    const mid = await page.evaluate(() => {
      const T = window.__ls; delete T.S.ls; T.lfStart(T.lfProgFirstDay());
      const cs = T.act.x.filter((e) => T.exById(e.id).c);
      cs[0].sets.forEach((q) => { q.ok = 1; q.w = 60; q.r = 8; });
      return { before: T.act.x.map((e) => e.sets.length), keep: cs[0].id };
    });
    await page.evaluate(() => window.__ls.lfZonesSheet()); await page.waitForTimeout(700);
    await pick('h'); await page.click('#lfZnSave'); await page.waitForTimeout(700);
    const aft = await page.evaluate((keep) => {
      const T = window.__ls; return { toast: (document.querySelector('.lf-toast') || {}).textContent || '', x: T.act.x.map((e) => ({ id: e.id, heavy: !!T.exById(e.id).c, sm: !T.exById(e.id).c && ['Calves', 'Abs', 'Core', 'Biceps', 'Triceps', 'Shoulders', 'Lower back'].indexOf(T.exById(e.id).m) >= 0, n: e.sets.length, ok: e.sets.filter((q) => q.ok).length, tg: (e.tg || []).slice(0, 3).join(',') })), keep };
    }, mid.keep);
    ok('Heavy saved mid-workout rewrites it: compounds to 2 sets, isolations as written, and the compound already done keeps every set it ticked',
      aft.x.length === mid.before.length && aft.x.every((e, i) => e.id === aft.keep ? (e.n === mid.before[i] && e.ok === e.n) : !e.heavy ? e.n === mid.before[i] : e.n === 2 && e.tg === '2,5,8') && /Low volume/.test(aft.toast), { mid, aft });
    await page.evaluate(() => window.__ls.lfEnd()); await page.waitForTimeout(300);
    await c.close();
  }

  /* ── RESUME A WORKOUT: for thirty minutes after finishing, Home's card offers Resume in Second session's place, and finishing it again saves it in its place ── */





































  /* ── TRAINING NOW ENDS WHEN THE WORKOUT WOULD: friends stop seeing you as training an hour after your last ticked set, the moment a forgotten workout finishes itself ── */



































  /* CHRISTMAS LIGHTS: the first to the twenty-fifth of December only, ambient and slow. It is the phone's own date that decides, so it ends by itself. */
















































  /* THE CHRISTMAS MEDALS (stickers until they were rebuilt in 3D), THE HOLIDAY TITLE AND THE COLOURS: earned from the log in December (the first to the twenty-fifth, any year), kept after, and each one reacts to a tap in a way of its own. */

















































































































































































































  /* ── THE WEEKLY CARD IS THE EARNED TAGS AND THE WEEK: the thirty days are not on Home, the Calendar tab has them ── */



























































  /* ── THE MONTH IS ONE CARD: the streak, the totals, the days, and a foot with the key, the rest days and the freezes ── */





























  /* ── THE UPDATE SCREEN: a dark glass card with the ember light round its edge, picked by the owner; the website's colours whatever the app wears ── */






























  /* ── THE WEBSITE COPY IS ONE SCREEN: Get Solva, and a way to bring workouts over ── */








































  /* ── PROGRESS SITS UNDER THE WEEK'S TARGETS on Home ── */
  {
    const lift = (id, d, kg) => { const s0 = new Date(2026, 9, d, 9).getTime(); return { id, d: '2026-10-' + String(d).padStart(2, '0'), s: s0, e: s0 + 45 * 60000, n: 'Push', x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: kg, r: 8 }, { w: kg, r: 8 }] }] }; };
    const op = await open({ goal: 3, wo: [lift('p1', 5, 50), lift('p2', 12, 52), lift('p3', 19, 54), lift('p4', 26, 56), lift('p5', 28, 57)] }, '2026-10-30T18:00:00');
    const ord = await op.page.evaluate(() => { const k = [...document.querySelector('#lfHome').children], at = (id) => k.findIndex((e) => e.id === id), R = (e) => e.getBoundingClientRect(); const legs = document.querySelector('#lfLegs'), pv = document.querySelector('#lfPvCard'); return { legs: at('lfLegs'), pv: at('lfPvCard'), stat: k.findIndex((e) => e.classList.contains('lf-row')), under: !!legs && !!pv && R(legs).bottom <= R(pv).top + 0.5, last: k.findIndex((e) => e.querySelector && e.querySelector('#lfVol')), order: k.map((e) => e.id || (e.classList.contains('lf-row') ? 'row' : e.className.split(' ')[1] || e.tagName)).join('>') }; });
    ok('Progress comes under the week\'s targets and before the volume and reps row', ord.legs >= 0 && ord.pv === ord.legs + 1 && ord.under && ord.last > ord.pv, ord);
    await op.c.close();
  }

  /* ── THERE IS NO RECOVERY QUESTION: a training day starts with a start, and an answer stored from before changes nothing ── */










  /* ── TRAIN WITH A FRIEND BRINGS THEIR WHOLE WORKOUT IN. It used to start an empty one: the join button was up while the sheet still said Loading, and the live record only ever carried the exercise they were on and the ones with a tick, so a friend a minute in gave you one exercise or none. Now the record carries every exercise in order, the button waits for it, and an exercise you do not have is made rather than dropped. */














































































  /* ── TRAINING TOGETHER TAKES TURNS: after "Train with <friend> now" you tick a set and it is their set; they tick one and your phone says it is yours. Their live record already carries the sets they have done, so nothing new is sent. A drop set is part of a set, not a turn. The poll is the page's own, every two seconds, so this waits for it rather than calling it. */






















































  /* ── TRAINING TOGETHER IS ONE WORKOUT: what your partner adds, swaps or takes out on their phone happens on yours, an exercise you have logged a set on is never touched, your own change does not bounce back, and the phone that was joined pairs back when it sees its own code in your live record. The partner's record is a stub the page polls on its own clock. */































































  /* ── GIANT SLAYER ON THE LIGHT PAGE. It once had a galaxy painted on a black square behind it, whose corners showed here. It is all solid now, and this holds it to that on real pixels: the page is clean all round it, at any moment of the turn, and the medal is there in the middle. It needs WebGL, so it runs on a browser of its own. */




























  /* ── CYCLE TRACKING: opt-in, on the phone, and honest, and part of the Calendar itself: its marks sit on the same grid as the workouts, its card sits under the grid, and a day's sheet holds both. Off by default and invisible until it is turned on. A period is a run of logged days; the cycle length is the average of the last ones; ovulation is estimated fourteen days before the next period; a day before the first period is unknown. It is never sent to a friend or the worker, and the notes for each phase only say what some people feel. */
























































































































































































































































































































































































































































  /* ── A BADGE'S DETAIL SHOWS WHERE THE SERIES GOES NEXT. Under the name, in place of the "Drag to spin" hint: the next step of its ladder and a thin bar for how far along you are. An earned badge says "Next: 100 workouts · 60 / 100"; one you have not earned has only its own progress; a badge with no series keeps the hint, because there is nothing to count. The bar is the kind's colour at the fraction. Measured on a ladder of workouts (60 logged, so the 50 is earned and the 100 is not). */





























  /* ── EVERY BADGE IS ONE OF SIX TIERS, BY HOW HARD IT IS, AND FOUR BADGES ARE FOR BEHAVIOUR. Tiers: common, uncommon, rare, epic, legendary, mythic, each one colour; only the mythic moves. The tier comes from the effort in weeks of steady training, with a streak counted far heavier because one miss starts it again: a 4-week streak is epic, a 12-week one legendary, a million kg moved legendary. The retired ones are not offered. The four behaviour badges cannot be farmed by doing more of the same: Best Week, Plateau Breaker, The Climb, Back to Form. Each is read off the log and each is proved both ways, earned and not. */





































































































  /* ── A BADGE'S NAME WEARS ITS TIER. The title under an earned badge is drawn in the colour of its tier (grey, green, blue, violet, gold, pink), one set for the dark page and a deeper set for the light one, each past 4.5:1 on its own page; an unearned badge's name stays plain. The detail screen keeps the tier too: the name, the pill, and a wash of the tier's colour behind the badge. Read off the real shelf, in both themes. */
  {
    const NOWN = new Date('2026-12-15T09:00:00').getTime();
    const woN = []; for (let i = 0; i < 60; i++) { const d = new Date(NOWN - i * 2 * 864e5); woN.push({ id: 'n' + i, d: d.toISOString().slice(0, 10), s: i + 1, e: i + 2, n: ['Push', 'Pull', 'Legs'][i % 3], x: [{ id: 'bench', n: 'Bench', sets: [{ w: 60 + i % 7 * 2.5, r: 8 }, { w: 60, r: 8 }] }] }); }
    const hexRgb = (h) => { const n = parseInt(h.replace('#', ''), 16); return 'rgb(' + (n >> 16 & 255) + ', ' + (n >> 8 & 255) + ', ' + (n & 255) + ')'; };
    const lumN = (rgb) => { const m = rgb.match(/[\d.]+/g).map(Number).slice(0, 3).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * m[0] + .7152 * m[1] + .0722 * m[2]; };
    const crN = (a, b) => { const x = lumN(a), y = lumN(b), hi = Math.max(x, y), lo = Math.min(x, y); return (hi + .05) / (lo + .05); };
    const WANT = { dark: { c: '#c9ced8', u: '#5ff0a0', r: '#6db4ff', e: '#b99cff', l: '#ffc94a', m: '#ff7ab8', h: '#e879f9', x: '#ffd27a' }, light: { c: '#555d6b', u: '#0b7a43', r: '#1a62c4', e: '#5b3fd6', l: '#8f5b00', m: '#c21c5f', h: '#a21caf', x: '#8a5a00' } };
    const readNames = async (mode) => {
      const c = await browser.newContext(Object.assign({}, PHONE, { colorScheme: mode }));
      await c.addInitScript(`(() => { const F = ${NOWN}; const R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [F])); } static now() { return F; } }; })();`);
      await c.addInitScript(`try { localStorage.setItem('lift.mode.v1','${mode}'); if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: woN, prog: 'ul', bseen: {} }))}); } catch (e) {} window.__lfNoIntro = 1; window.__lfNoXmas = 1;`);
      await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
      const pg = await c.newPage(); pg.on('pageerror', (e) => errors.push(String(e)));
      await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(900);
      await pg.evaluate(() => document.querySelector('.lf-bar [data-v="you"]').click()); await pg.waitForTimeout(600);
      await pg.evaluate(() => { const r = document.querySelector('#lfBadges'); (r.querySelector('button') || r).click(); }); await pg.waitForTimeout(2500);
      const items = await pg.evaluate(() => [...document.querySelectorAll('.lf-bdi')].map((it) => { const b = it.querySelector('b'); return { r: it.dataset.r || '', c: getComputedStyle(b).color, lock: !!it.querySelector('.lf-coin[data-m="lock"]') }; }));
      const bg = await pg.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
      await pg.evaluate((id) => document.querySelector('.lf-coin[data-b="' + id + '"]').click(), 'wo50'); await pg.waitForTimeout(3200);
      const cv = await pg.evaluate(() => { const v = document.querySelector('.lf-cv'), n = v && v.querySelector('.lf-cv-n'), t = v && v.querySelector('.lf-cv-tier'); return v ? { r: v.dataset.r || '', n: n ? getComputedStyle(n).color : '', wash: getComputedStyle(v).backgroundImage.indexOf('radial-gradient') >= 0, tier: t ? t.textContent : '' } : null; });
      await pg.close(); await c.close();
      return { items, bg, cv };
    };
    for (const mode of ['dark', 'light']) {
      const o = await readNames(mode), earned = o.items.filter((x) => x.r), plain = o.items.filter((x) => !x.r);
      const bgRgb = o.bg.charAt(0) === '#' ? hexRgb(o.bg) : o.bg;
      ok('on the ' + mode + ' page every earned badge name is its tier colour', earned.length >= 3 && earned.every((x) => x.c === hexRgb(WANT[mode][x.r])), earned.slice(0, 4));
      ok('and more than one tier is on show, so the check is not one colour read four times', new Set(earned.map((x) => x.r)).size >= 2, [...new Set(earned.map((x) => x.r))]);
      ok('and an unearned badge name is not a tier colour', plain.length > 10 && plain.every((x) => Object.keys(WANT[mode]).every((k) => x.c !== hexRgb(WANT[mode][k]))), plain.slice(0, 2));
      ok('and each tier colour clears 4.5:1 on the ' + mode + ' page', Object.keys(WANT[mode]).every((k) => crN(hexRgb(WANT[mode][k]), bgRgb) >= 4.5), Object.keys(WANT[mode]).map((k) => k + ':' + crN(hexRgb(WANT[mode][k]), bgRgb).toFixed(2)));
      ok('the detail screen keeps the tier: its name in the tier colour, the tier pill, and a wash of that colour behind the badge', !!o.cv && o.cv.r === 'r' && o.cv.n === hexRgb(WANT[mode].r) && o.cv.wash && /^Rare/.test(o.cv.tier), o.cv);
    }
  }
  /* ── LEVELS AND XP. XP is worked out from the log, never stored, so a level can never drift from the record and anyone already on the app has the level their history earns. It rewards showing up (a workout, a new best up to three a workout, a week on goal) and winning (a week finished ahead of friends). Two boosts amplify a week's XP and both are capped: weeks on goal in a row add 10% each up to double, weeks ahead of friends in a row add 5% each up to a quarter. A week that is not kept starts the run again. The level shows on Home, beside each name on the friends board, and on a friend's page; the first time on a phone it is taken as it stands with no banner, and after that one banner a level. */































































































































  /* ── THE FRIENDS ROWS ON A SMALL PHONE: "Training now" shared a column with the badges and broke over four lines */







































  /* ── FRIENDS IS A CARD A PERSON, on request, with this week as seven bars in place of thirty days. A phone's thirty days end on the day it SENT them, so each is checked against a record sent today, on Monday and last week ── */





















  /* ── ONE MESSAGE AT A TIME from the top: training with a friend says several things close together, and they lay on top of each other */





































  /* ── AN EARNED COLOUR IS PLAIN: its blend was painted over every button and pressed choice, with a grey streak through the middle. It is on the swatch and the name, and nowhere else */



































  /* ── TWO THINGS IN THE RIGHT COLOUR: a freeze on the Friends list, and the Progress bar under Solvas ── */

























  /* ── EVERY SCREEN ON EVERY IPHONE: found by walking the whole app at thirteen sizes. Each check is a thing that was drawn over another, cut, or broken in two on a small one ── */






















































  /* ── THE APP COLOUR AND ICON, AND THE PROFILE COLOUR: seven colours dress the app and its icon and are never sent; one bar of hues is what friends see and touches nothing in the app ── */



















































































  /* ── A WORKOUT KEEPS WHAT YOU DID: found by running whole workouts by hand. Every one of these lost something, or put it back wrong. */
  {
    const AT = Date.parse('2026-12-15T09:00:00'), st = (w, r, ok, o) => Object.assign({ w, r, ok: ok ? 1 : 0 }, o || {});
    const X3 = () => [
      { id: 'bench', n: 'Bench press', sets: [st(60, 8), st(60, 8), st(60, 8)] },
      { id: 'dbrow', n: 'Dumbbell row', sets: [st(30, 8, 0, { rl: 8, rr: 8 }), st(30, 8, 0, { rl: 8, rr: 8 })] },
      { id: 'squat', n: 'Squat', sets: [st(100, 5), st(100, 5)] }];
    const wo1 = (id, d, n) => ({ id, d, n, s: Date.parse(d + 'T07:00:00'), e: Date.parse(d + 'T08:00:00'), x: [{ id: 'dbrow', n: 'Dumbbell row', sets: [{ w: 30, r: 10, rl: 10, rr: 12 }, { w: 30, r: 9, rl: 9, rr: 9 }] }] });
    const open = async (o) => {
      const c = await browser.newContext(Object.assign({}, PHONE, o.w ? { viewport: { width: o.w, height: 667 } } : {}, { colorScheme: o.mode || 'dark' }));
      const seed = { unit: o.unit || 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: o.wo || [], prog: 'ul', sex: 'm' };
      await c.addInitScript(freeze('2026-12-15T09:00:00'));
      await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) { localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); ${o.x ? "localStorage.setItem('lift.active.v1', " + JSON.stringify(JSON.stringify({ id: 'live', n: 'Test day', d: '2026-12-15', s: AT - 6e5, x: o.x, rest: 0, restEx: '', rang: 0 })) + ');' : ''} } localStorage.setItem('lift.mode.v1', '${o.mode || 'dark'}'); } catch (e) {} window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; window.__lfNoXmas = 1;`);
      await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' }));
      const pg = await c.newPage(); pg.setDefaultTimeout(4000); pg.on('pageerror', (e) => errors.push(String(e)));
      await pg.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__q={get act(){return act},S:S,lfPaintSession:lfPaintSession,lfFinish:lfFinish,lfResume:lfResume,lfAim0:lfAim0,lfNextTime:lfNextTime,lfToast:lfToast,lfAsk:lfAsk,lfPrevSheet:lfPrevSheet,lfWoSheet:lfWoSheet,lfWoEdit:lfWoEdit,lfOpenAt:lfOpenAt,lfPicker:lfPicker,lfExRemove:lfExRemove,lfGo:lfGo,lfSum:lfSum,lfAddEx:lfAddEx};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(700);
      if (o.x) { await pg.evaluate(() => { __q.lfGo('session'); __q.lfPaintSession(); }); await pg.waitForTimeout(400); }
      return { c, pg, names: () => pg.evaluate(() => __q.act.x.map((e) => e.id).join()), cards: () => pg.evaluate(() => [...document.querySelectorAll('.lf-ex .lf-ex-n')].map((b) => b.textContent).join('|')),
        openEx: async (i) => { await pg.evaluate((k) => __q.lfOpenAt(__q.act.x[k]), i); await pg.waitForTimeout(450); },
        toast: () => pg.evaluate(() => { const t = document.querySelector('.lf-toast'); return t ? t.textContent : ''; }),
        undo: async () => { await pg.evaluate(() => { const b = [...document.querySelectorAll('.lf-toast button')].find((x) => /Undo/.test(x.textContent)); if (b) b.click(); }); await pg.waitForTimeout(350); },
        swipe: async (sel, n) => { await pg.evaluate(async ([q, k]) => { const rd = document.querySelectorAll(q)[k]; if (!rd) return; const r = rd.getBoundingClientRect(), y = r.top + r.height / 2, ev = (t, x) => rd.dispatchEvent(new PointerEvent(t, { pointerId: 7, clientX: x, clientY: y, button: 0, bubbles: true })); ev('pointerdown', r.right - 40); [-30, -80, -160, -240].forEach((d) => ev('pointermove', r.right - 40 + d)); ev('pointerup', r.right - 280); await new Promise((z) => setTimeout(z, 700)); }, [sel, n || 0]); } };
    };
    const SET = '.lf-ex:not(.is-fold) .lf-set.is-sw:not(.is-wu):not(.is-drop)';

    /* UNDO PUTS BACK ONE SET: the exercises stay in their order, and a set ticked in between stays ticked */
    const a = await open({ x: X3() }); await a.openEx(0);
    const c0 = await a.cards(); await a.swipe(SET, 2); const took = await a.pg.evaluate(() => __q.act.x[0].sets.length);
    await a.pg.evaluate((q) => document.querySelectorAll(q)[0].querySelector('.lf-chk').click(), SET); await a.pg.waitForTimeout(350); await a.undo();
    const un = await a.pg.evaluate(() => ({ n: __q.act.x[0].sets.length, ok: __q.act.x[0].sets[0].ok, k: JSON.parse(localStorage.getItem('lift.active.v1')).x[0].sets.length })), c1 = await a.cards();
    ok('Undo on a swiped set puts that set back, leaves the exercises in order and keeps a set ticked in between', took === 2 && un.n === 3 && un.ok === 1 && un.k === 3 && c0 === c1 && c0.split('|').length === 3, { took, un, c0, c1 });
    /* and pressed after the workout has gone it does nothing, rather than throwing */
    const e0 = errors.length; await a.openEx(0); await a.swipe(SET, 2); await a.pg.evaluate(() => { const b = [...document.querySelectorAll('.lf-toast button')].find((x) => /Undo/.test(x.textContent)); window.__late = b; __q.lfFinish(); if (b) b.click(); }); await a.pg.waitForTimeout(500);
    ok('an Undo pressed after the workout is finished does nothing', errors.length === e0 && await a.pg.evaluate(() => !!window.__late && !__q.act), errors.slice(e0));
    /* FINISHED BY MISTAKE, RESUMED WHOLE: the exercises not started come back with it */
    const saved = await a.pg.evaluate(() => { const w = __q.S.wo[__q.S.wo.length - 1]; return { n: w.x.length, id: w.id }; });
    const back = await a.pg.evaluate(() => { const w = __q.S.wo[__q.S.wo.length - 1]; __q.lfResume(w); return __q.act ? __q.act.x.map((e) => e.id + ':' + e.sets.length + ':' + e.sets.filter((s) => s.ok).length).join() : ''; });
    ok('a workout finished by mistake comes back whole: the exercises still to do and the sets not ticked with it', saved.n === 1 && back === 'bench:2:1,dbrow:2:0,squat:2:0', { saved, back });
    await a.c.close();
    /* …unless the record was changed since, which then wins */
    const a2 = await open({ x: X3() });
    const ed = await a2.pg.evaluate(() => { __q.act.x[0].sets[0].ok = 1; __q.lfFinish(); const w = __q.S.wo[__q.S.wo.length - 1]; w.x[0].sets[0].r = 11; __q.lfResume(w); return __q.act.x.map((e) => e.id + ':' + e.sets.map((s) => s.r).join('/')).join(); });
    ok('one edited since it was finished comes back as it was edited', /^bench:11/.test(ed), ed); await a2.c.close();

    /* REMOVE EXERCISE can be undone, in its own place */
    const r1 = await open({ x: X3() }), r0 = await r1.cards();
    await r1.pg.evaluate(() => __q.lfExRemove(__q.act.x[1])); await r1.pg.waitForTimeout(400); const rq = await r1.names(), rt = await r1.toast(); await r1.undo();
    ok('an exercise removed from the workout can be put back where it was', rq === 'bench,squat' && /Dumbbell row removed/.test(rt) && await r1.names() === 'bench,dbrow,squat' && await r1.cards() === r0, { rq, rt });
    /* ADDING ONE YOU ALREADY HAVE says so and opens it */
    await r1.pg.click('#lfAddEx'); await r1.pg.waitForTimeout(600); await r1.pg.fill('.lf-sheet input[type=search]', 'squat'); await r1.pg.waitForTimeout(500);
    const pk = await r1.pg.evaluate(() => { const b = [...document.querySelectorAll('.lf-sheet .lf-list button')].find((x) => /^(Barbell )?squat/i.test(x.textContent.trim())); if (b) b.click(); return b ? b.textContent.trim().slice(0, 30) : ''; }); await r1.pg.waitForTimeout(700);
    const pk2 = { ids: await r1.names(), t: await r1.toast(), open: await r1.pg.evaluate(() => [...document.querySelectorAll('.lf-ex:not(.is-fold) .lf-ex-n')].map((e) => e.textContent).join('|')) };
    ok('adding an exercise that is already there says so and opens the one you have, instead of a second card nothing can open', pk2.ids === 'bench,dbrow,squat' && /already in this workout/.test(pk2.t) && /squat/i.test(pk2.open), { pk, pk2 });
    /* A COMMA IS A DECIMAL POINT */
    await r1.openEx(0); await r1.pg.locator(SET).first().locator('input').first().fill('62,5'); const cm = await r1.pg.evaluate(() => __q.act.x[0].sets[0].w);
    ok('62,5 typed on a phone that uses a comma is 62.5', cm === 62.5, cm);
    /* FINISH is 44 to press though it is drawn small */
    const fin = await r1.pg.evaluate(() => { const b = document.querySelector('#lfFinHd'); window.scrollTo(0, 0); const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; let u = 0, d = 0; const own = (yy) => { const h = document.elementFromPoint(x, yy); return h === b || h && b.contains(h); }; while (u < 60 && own(y - u - 1)) u++; while (d < 60 && own(y + d + 1)) d++; return { h: Math.round(r.height), own: u + d + 1 }; });
    ok('Finish is drawn small and is at least 44px to press', fin.h <= 30 && fin.own >= 44, fin);
    /* A LONG MESSAGE WRAPS, and it is gone when a question comes up */
    await r1.c.close();
    const n1 = await open({ x: X3(), w: 320 });
    const tl = await n1.pg.evaluate(async () => { __q.lfToast('That exercise is already in this superset with another one'); await new Promise((z) => setTimeout(z, 400)); const t = document.querySelector('.lf-toast'), s = t.querySelector('span'), rg = document.createRange(); rg.selectNodeContents(s); const r = rg.getBoundingClientRect(), b = t.getBoundingClientRect(); const o = { l: r.left, r: r.right, bl: b.left, br: b.right, W: innerWidth }; __q.lfAsk('Discard?', 'The sets you logged go.', 'Discard', () => {}); await new Promise((z) => setTimeout(z, 300)); o.left = document.querySelectorAll('.lf-toast').length; o.ask = !!document.querySelector('.lf-sheet'); return o; });
    ok('a long message wraps inside a small phone, and never lies over a question', tl.l >= 0 && tl.r <= tl.W && tl.bl >= 0 && tl.br <= tl.W && tl.l >= tl.bl && tl.r <= tl.br && tl.left === 0 && tl.ask, tl); await n1.c.close();

    /* SUPERSETS: the one reps box is both sides; a round added by mistake comes out, and an ordinary one does not */
    const sx = X3().slice(0, 2); sx.forEach((e) => { e.ss = 'aa'; e.sets.forEach((s) => { if (s.rl) { s.rl = 8; s.rr = 8; } }); }); sx[0].sets.length = 2;
    const s1 = await open({ x: sx }); await s1.openEx(0);
    const bx = await s1.pg.evaluate(() => { const rows = [...document.querySelectorAll('.lf-ssr')][0].querySelectorAll('.lf-ssr-r'), i = rows[1].querySelectorAll('input')[1]; i.value = '11'; i.dispatchEvent(new Event('input', { bubbles: true })); const s = __q.act.x[1].sets[0]; return { r: s.r, rl: s.rl, rr: s.rr, sw: document.querySelectorAll('.lf-ssr.is-sw').length }; });
    ok('reps typed in a superset count for both sides of a single-side lift', bx.r === 11 && bx.rl === 11 && bx.rr === 11, bx);
    await s1.pg.evaluate(() => { [...document.querySelectorAll('button')].find((b) => /^\+ Round$/.test(b.textContent.trim())).click(); }); await s1.pg.waitForTimeout(400);
    const rn = await s1.pg.evaluate(() => ({ n: __q.act.x.map((e) => e.sets.length).join(), sw: [...document.querySelectorAll('.lf-ssr')].map((r) => +r.classList.contains('is-sw')).join() }));
    await s1.swipe('.lf-ssr.is-sw', 0); const rm = await s1.pg.evaluate(() => __q.act.x.map((e) => e.sets.length).join()); await s1.undo(); const ru = await s1.pg.evaluate(() => __q.act.x.map((e) => e.sets.length).join());
    ok('a round added with + Round can be swiped away again and put back, and the rounds of the plan cannot', bx.sw === 0 && rn.n === '3,3' && rn.sw === '0,0,1' && rm === '2,2' && ru === '3,3', { rn, rm, ru }); await s1.c.close();

    /* A DROP IN POUNDS is a weight there is a plate for */
    const LBK = 0.45359237, l1 = await open({ unit: 'lb', x: [{ id: 'bench', n: 'Bench press', sets: [st(Math.round(185 * LBK * 1e4) / 1e4, 8, 1), st('', '')] }] }); await l1.openEx(0);
    await l1.pg.evaluate(() => document.querySelector('.lf-ex:not(.is-fold) .lf-drop-add').click()); await l1.pg.waitForTimeout(400);
    const dp = await l1.pg.evaluate(() => { const i = document.querySelector('.lf-set.is-drop input'); return i ? i.value : ''; });
    ok('a drop set in pounds suggests a weight in fives', dp === '150', dp); await l1.c.close();

    /* EDITING A FINISHED WORKOUT keeps the left and the right, and the list under it follows */
    const h1 = await open({ wo: [wo1('w1', '2026-12-10', 'First'), wo1('w2', '2026-12-12', 'Second')] });
    const hs = await h1.pg.evaluate(async () => {
      const wait = (n) => new Promise((r) => setTimeout(r, n)), o = {}, btn = (t) => [...document.querySelectorAll('.lf-sheet button')].reverse().find((b) => b.textContent.trim() === t), rows = () => [...document.querySelectorAll('.lf-sheet .lf-list')][0].textContent;
      __q.lfPrevSheet(); await wait(500); o.n0 = rows();
      __q.lfWoEdit(__q.S.wo[0]); await wait(500);
      const nm = [...document.querySelectorAll('#lfEdN')].pop(); nm.value = 'Renamed'; nm.dispatchEvent(new Event('input', { bubbles: true })); btn('+ Add set').click(); await wait(100);
      const sv = [...document.querySelectorAll('.lf-sheet button')].reverse().find((b) => /^Save/.test(b.textContent.trim())); o.sv = !!sv; if (sv) sv.click(); await wait(600);
      o.sets = __q.S.wo[0].x[0].sets.map((q) => [q.r, q.rl, q.rr].join('/')).join(); o.n1 = rows(); return o;
    });
    ok('saving an edited workout keeps the reps of each side, and an added set has both', hs.sv && hs.sets === '10/10/12,9/9/9,9/9/9', hs);
    ok('the list of workouts behind it shows the change straight away', /First/.test(hs.n0) && /Renamed/.test(hs.n1) && !/First/.test(hs.n1), hs);
    const dl = await h1.pg.evaluate(async () => {
      const wait = (n) => new Promise((r) => setTimeout(r, n)), rows = () => [...document.querySelectorAll('.lf-sheet .lf-list')][0].textContent, o = {};
      __q.lfWoEdit(__q.S.wo[1]); await wait(500); const d = [...document.querySelectorAll('#lfEdDel')].pop(); if (d) d.click(); await wait(500);
      const y = [...document.querySelectorAll('button')].filter((b) => b.textContent.trim() === 'Delete' && b.id !== 'lfEdDel').pop(); if (y) y.click(); await wait(700); o.n = __q.S.wo.length; o.gone = !/Second/.test(rows());
      const u = [...document.querySelectorAll('.lf-toast button')].find((x) => /Undo/.test(x.textContent)); if (u) u.click(); await wait(300); o.back = /Second/.test(rows()) && __q.S.wo.length === 2; return o;
    });
    ok('a workout deleted leaves the list it was opened from, and Undo brings it back there', dl.n === 1 && dl.gone && dl.back, dl); await h1.c.close();

    /* WORDS: a hold is seconds, a bodyweight lift is not told to find a weight, and one set is a set */
    const z1 = await open({ x: X3() });
    const wd = await z1.pg.evaluate(() => { const f = (id, tg) => __q.lfAim0({ id, n: id, tg, sets: [] }, null).note, sm = __q.lfSum([[1, 'sets'], [2, 'sets'], [1, 'workouts']]); return { plank: f('plank', [3, 30, 45, 'seconds']), pull: f('pullup', [3, 8, 12]), bench: f('bench', [3, 8, 12]), sum: sm ? [...sm.querySelectorAll('span')].map((x) => x.textContent).join() : '' }; });
    ok('first times read right: a hold in seconds, a bodyweight lift by its reps, a weight to find for the rest', /Hold for 30\D+45 seconds/.test(wd.plank) && /^First time\. Aim for/.test(wd.pull) && /Find a weight/.test(wd.bench), wd);
    ok('one set is a set and one workout is a workout', wd.sum === 'set,sets,workout', wd.sum); await z1.c.close();
    /* THE GREYED FIGURES can be read, light and dark */
    const lum = (c) => { const f = c.map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; }, rat = (x, y) => (Math.max(x, y) + .05) / (Math.min(x, y) + .05), out = {};
    for (const mode of ['dark', 'light']) { const g = await open({ x: X3(), mode }); out[mode] = await g.pg.evaluate(() => { const d = document.createElement('i'); document.body.appendChild(d); const v = (n) => { d.style.color = 'var(' + n + ')'; const cv = document.createElement('canvas'); cv.width = cv.height = 1; const x = cv.getContext('2d'); x.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--bg'); x.fillRect(0, 0, 1, 1); x.fillStyle = getComputedStyle(d).color; if (n !== '--bg') x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3); }; return { ph: v('--ph'), card: v('--card') }; }); await g.c.close(); out[mode] = rat(lum(out[mode].ph), lum(out[mode].card)); }
    ok('a suggested figure in an empty box is at least 4 to 1 on its card, light and dark', out.dark >= 4 && out.light >= 4, out);
  }
  /* ── THE CYCLE SCREENS AGREE: one record, read the same way on every screen of it. The predictions were right; the history, the ring and the words beside them were not always. */

































































  /* ── AROUND A WORKOUT: splits, the library, the plans and the week, found by going through them by hand */


















































































































  /* ── EVERY LOG HAS ITS OWN ADVICE: 355 different days once got 18 answers between them, heavy flow read the same whatever came with it, and spotting said nothing */





































































  /* ── A DAY TO REST ON: heavy flow with something else rough is a day the coach says to rest, and says as plainly that you can still train. Offered, never taken. */




































  /* ── PASTE ANYTHING: the AI returns names and figures; the library, the gaps and every number shown are the app's own */













































































  /* ── A WEEK IS JUDGED BY THE GOAL IT HAD, everywhere it is drawn: three weeks of three days on a goal of three, and then the goal goes to five ── */














  /* ── A TAB SLIDING IN NEVER MAKES THE PAGE WIDER: read every frame of the change, on every tab to the right ── */







  /* ── ADD CARDIO OPENS AT THE FOOT OF THE WORKOUT, under the rest bar, and is brought up to where it can be pressed ── */









  /* ── WHAT FINISHING PROMISES IS WHAT THE NEXT SESSION ASKS FOR: the same weight, reps and number of sets, at every volume ── */
  {
    const said = [], S0 = (more) => Object.assign({ rt: [{ id: 'r1', n: 'Press', sp: '', ex: ['bench'], tg: { bench: [3, 5, 8] } }], pick: { d: '2026-11-02', id: 'r1' }, wo: [{ id: 'a', d: '2026-10-28', s: 1, e: 2, n: 'Press', rt: 'r1', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 6 }, { w: 60, r: 6 }, { w: 60, r: 6 }] }] }] }, more);
    for (const [ls, reps, want] of [['', 8, 'Add a set'], ['', 6, 'Same weight, more reps'], ['v', 9, 'Same weight, more reps']]) {
      const { c, page } = await open(S0(ls ? { ls } : {}), '2026-11-02T07:00:00'); await page.click('#lfGo'); await settle(page);
      const rows = page.locator('.lf-session .lf-ex').first().locator('.lf-set:not(.is-hd)');
      for (let i = 0, n = await rows.count(); i < n; i++) { await rows.nth(i).locator('input').nth(0).fill('60'); await rows.nth(i).locator('input').nth(1).fill(String(reps)); await rows.nth(i).locator('.lf-chk').click(); await page.waitForTimeout(120); }
      await page.click('#lfFinHd'); await settle(page); await page.locator('.lf-sheet').last().locator('.lf-btn.is-log').click(); await page.waitForSelector('#lfFinNext .lf-nx', { timeout: 8000 });
      const fin = { kind: await page.locator('#lfFinNext .lf-nx span').first().textContent(), txt: await page.locator('#lfFinNext .lf-nx em').first().textContent() };
      const rec = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1'))); await c.close(); rec.pick = { d: '2026-11-05', id: 'r1' };
      const nx = await open(rec, '2026-11-05T07:00:00'); await nx.page.click('#lfGo'); await settle(nx.page);
      const aim = await nx.page.locator('.lf-session .lf-ex').first().locator('.lf-aim').textContent(); await nx.c.close();
      said.push([fin.kind, fin.txt, aim, fin.kind === want && aim.endsWith(fin.txt)]);
    }
    ok('Next time, on a finished workout, is what the next session then asks for: a set before more weight, and the range of the volume chosen', said.every((q) => q[3]), said);
  }

  /* ── TWO TABS, ONE RECORD: a save in one never writes its old copy over what the other logged, changed or deleted ── */




























  /* ── THE SAME WORKOUT, UP IN TWO TABS and finished in both, is one workout: the fuller of the two ── */














  /* ── PREVIOUS WORKOUTS, opened and closed again and again, lets each list go ── */












  /* ── A TIME IS WRITTEN ONE WAY: a phone set to the 24-hour clock read 17:00 in the week and the month, and 5:00 pm for the same workout everywhere else ── */












  /* ── LAST TIME IS READ WHOLE on the narrowest phone: its weight and its reps ── */











  /* ── A NAME TYPED IN EDIT WORKOUT is the name after the next open: the box stops where the record does ── */









  /* ── A FRIEND WITH A LONG NAME: their page is as wide as the screen, and the name ends in an ellipsis ── */














  /* ── A TITLE AND A FLAIR YOU CHOSE ARE KEPT, whatever their id is called, and so is the refusal of anything that is not one ── */






  /* ── TWO SETS SWIPED AWAY ONE AFTER THE OTHER: the two that were swiped go, whatever the first did to the places of the rest ── */
  {
    const run = async (kind) => {
      const { c, page } = await open({ rt: [{ id: 'r1', n: 'Press', sp: '', ex: ['bench'], tg: { bench: [6, 8, 12] } }], pick: { d: '2026-10-30', id: 'r1' } });
      const sets = [10, 20, 30, 40, 50, 60].map((w) => ({ w, r: 8, ok: 0 }));
      await page.evaluate(([sets, kind]) => localStorage.setItem('lift.active.v1', JSON.stringify({ id: 'a1', s: Date.now() - 6e4, n: 'Press', rt: 'r1', rest: 0, x: [kind === 'wu' ? { id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8, ok: 0 }], wu: sets } : { id: 'bench', n: 'Bench press', sets, tg: [6, 8, 12] }] })), [sets, kind]);
      await page.reload(); await page.waitForTimeout(600); if (!(await page.locator('.lf-session').count())) await page.click('#lfLive'); await page.waitForTimeout(700);
      /* the list has stopped moving under the finger */
      await page.waitForFunction(() => { const r = document.querySelector('.lf-session .lf-ex').getBoundingClientRect(), k = r.top + '|' + r.height, same = window.__at === k; window.__at = k; return same; }, null, { polling: 250 });
      const rows = page.locator(kind === 'wu' ? '.lf-session .lf-set.is-wu' : '.lf-session .lf-ex .lf-set:not(.is-hd):not(.is-wu)');
      const b = await rows.evaluateAll((n) => n.map((e) => { const r = e.getBoundingClientRect(); return [r.right, r.top + r.height / 2]; }));
      for (const i of [1, 2]) { await page.mouse.move(b[i][0] - 30, b[i][1]); await page.mouse.down(); await page.mouse.move(b[i][0] - 250, b[i][1] + 2, { steps: 4 }); await page.mouse.up(); }
      await page.waitForTimeout(1300);
      const left = await page.evaluate((k) => JSON.parse(localStorage.getItem('lift.active.v1')).x[0][k].map((s) => s.w).join(), kind); await page.click('.lf-toast button'); await settle(page);
      const back = await page.evaluate((k) => JSON.parse(localStorage.getItem('lift.active.v1')).x[0][k].map((s) => s.w).join(), kind); await c.close(); return left + ' / ' + back;
    };
    const s = await run('sets'), w = await run('wu');
    ok('swiping row two and then row three takes 20 and 30, not 40, and Undo puts the last back in its place', s === '10,40,50,60 / 10,30,40,50,60' && w === s, [s, w]);
  }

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
