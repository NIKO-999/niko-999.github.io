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
  {
    const hk = 'window.__ut={ev:function(s){return eval(s)},get S(){return S},get act(){return act},lfStart:lfStart,lfAddEx:lfAddEx,lfFinish:lfFinish,EXERCISES:EXERCISES};';
    const openU = async (at, ctxo) => {
      const c = await browser.newContext(Object.assign({}, PHONE, ctxo || {}));
      await c.addInitScript(freeze(at));
      await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' }))}); } catch (e) {} window.__lfNoIntro = 1; window.__lfNoXmas = 1;`);
      await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
      const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
      await page.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + hk + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      await page.goto(`${BASE}/lift/`); await page.waitForTimeout(700);
      await page.evaluate(() => { const T = window.__ut; T.lfStart(null); T.lfAddEx(T.EXERCISES[0].id); T.act.x.forEach((e) => e.sets.forEach((q) => { q.w = 50; q.r = 8; q.ok = 1; })); T.lfFinish(); });
      return { c, page };
    };
    const u = await openU('2026-06-01T03:30:00'), up = u.page;
    await up.waitForTimeout(900);
    const q = await up.evaluate(() => { const v = document.querySelector('.lf-ul'); return v ? { r: [...v.classList].indexOf('is-h') >= 0, q: !!v.querySelector('.lf-ul-q'), k: v.querySelector('.lf-ul-k span').textContent, n: v.querySelector('.lf-ul-n').textContent } : null; });
    ok('a workout started at half past three ends on the Hidden badge dropping in, a locked ? first, named Witching Hour', !!q && q.r && q.q && q.k === 'Hidden' && q.n === 'Witching Hour', q);
    /* THE MEDAL ITSELF COMES IN, never a picture of it: a live canvas over the whole card, and the still is not even asked for */
    await up.waitForSelector('.lf-ul canvas', { timeout: 20000 }); const dark = await up.evaluate(() => { const v = document.querySelector('.lf-ul'); return { land: v.classList.contains('is-land'), words: getComputedStyle(v.querySelector('.lf-ul-tx')).visibility }; });
    await up.waitForSelector('.lf-ul.is-land', { timeout: 30000 }); await up.waitForTimeout(2600);
    const look = () => up.evaluate(() => { const c = document.querySelector('.lf-ul canvas'), k = document.createElement('canvas'); k.width = 78; k.height = 168; const g = k.getContext('2d', { willReadFrequently: true }); return new Promise((res) => requestAnimationFrame(() => { g.drawImage(c, 0, 0, 78, 168); const d = g.getImageData(0, 0, 78, 168).data; let n = 0, s = ''; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 200) n++; if (i % 212 === 0) s += (d[i] >> 4).toString(16); } res({ n, s }); })); });
    const t1 = await up.evaluate(() => { const v = document.querySelector('.lf-ul'), m = v && v.querySelector('.lf-ul-md'); return v ? { conf: window.lfCels || 0, sum: !!document.querySelector('.lf-sheet'), still: !!m.querySelector('img').getAttribute('src') || getComputedStyle(m).display !== 'none', words: [...v.querySelectorAll('.lf-ul-tx > *:not([hidden])')].every((e) => +getComputedStyle(e).opacity > .95), also: v.querySelector('.lf-ul-also').hidden ? '' : v.querySelector('.lf-ul-also').textContent, c: getComputedStyle(v).getPropertyValue('--c').trim(), ok: document.activeElement === v } : null; });
    await up.waitForTimeout(1200);
    const l1 = await look(); await up.waitForTimeout(900); const l2 = await look();
    ok('the words wait in the dark until it lands; then it stands there in 3D in the Hidden colour with the summary behind it, and no picture of it is shown at any point', !dark.land && dark.words === 'hidden' && !!t1 && t1.conf === 0 && t1.sum && !t1.still && t1.words && l1.n > 300 && t1.c === '#d946ef', [dark, t1, l1.n]);
    ok('after landing it keeps turning', l1.n > 300 && l2.n > 300 && l1.s !== l2.s, [l1.n, l2.n]);
    ok('the common badge it came with is named under it, and the card itself takes the focus, so no button wears a ring', t1 && /First workout/.test(t1.also) && t1.ok === true, t1);
    await up.click('.lf-ul-ok'); await up.waitForTimeout(500);
    const after = await up.evaluate(() => ({ gone: !document.querySelector('.lf-ul'), seen: !!(window.__ut.S.bseen || {}).witching && !!(window.__ut.S.bseen || {}).first, tags: [...document.querySelectorAll('#lfFinBg .lf-tag')].map((x) => x.textContent) }));
    ok('Nice puts it away, marks both seen, and the summary still lists them', after.gone && after.seen && after.tags.indexOf('Witching Hour') >= 0, after);
    await up.locator('#lfFinDone').click(); await up.waitForTimeout(1400);
    ok('and closing the summary does not announce them a second time', await up.evaluate(() => !document.querySelector('.lf-cv')));
    await u.c.close();
    /* WHATEVER GOES WRONG, IT LANDS: an iPhone has no Escape, so a card that waited for ever was a phone that had to be shut. Each of these once left it dark. */
    const bk = await openU('2026-06-01T09:00:00'), bp = bk.page; await bp.evaluate(() => { document.querySelectorAll('.lf-ul').forEach((v) => v.remove()); });
    const broke = await bp.evaluate(async () => { const wait = (t) => new Promise((r) => setTimeout(r, t)), E = window.__ut.ev, out = {}; const was = { u: E('bdUpload'), a: E('bdArrive'), c: E('bdArriveCam') }; window.__was = was;
      const show = async (after) => { E("lfUnlock({ x: { b: BADGE.xmaseve, d: '2026-12-24' }, fresh: [] })"); for (let i = 0; i < 200 && !document.querySelector('.lf-ul.is-land'); i++) await wait(100); if (after) { await wait(300); after(); } for (let i = 0; i < 60 && getComputedStyle(document.querySelector('.lf-ul-b')).opacity !== '1'; i++) await wait(100); /* its words fade in, and a busy machine is slow about it */ const v = document.querySelector('.lf-ul'), o = { land: v.classList.contains('is-land'), still: getComputedStyle(v.querySelector('.lf-ul-md')).display !== 'none', nice: getComputedStyle(v.querySelector('.lf-ul-b')).opacity === '1' && getComputedStyle(v.querySelector('.lf-ul-ok')).visibility === 'visible' }; v.querySelector('.lf-ul-ok').click(); await wait(400); o.gone = !document.querySelector('.lf-ul') && !E('bdViewOn'); return o; };
      E('bdUpload = function () { throw new Error("no"); }'); out.upload = await show(); E('bdUpload = window.__was.u'); E('bdArrive = function () { throw new Error("no"); }'); out.arrive = await show(); E('bdArrive = window.__was.a'); E('bdArriveCam = function () { throw new Error("no"); }'); out.cam = await show(); E('bdArriveCam = window.__was.c');
      out.taken = await show(() => E('bdV').r.domElement.dispatchEvent(new Event('webglcontextlost', { cancelable: true }))); out.fresh = !E('bdV'); return out; });
    /* a flat badge faces the studio's wide light square on and came back pale: it has a room of its own on this card, and the shelf has its own light back after */
    const lit = await bp.evaluate(async () => { const wait = (t) => new Promise((r) => setTimeout(r, t)), E = window.__ut.ev, out = {}; for (const id of ['first', 'wo50', 'xmaseve']) { const env = E('bdViewKit()').sc.environment; E("lfUnlock({ x: { b: BADGES.find(function (q) { return q.id === '" + id + "'; }), d: '2026-12-24' }, fresh: [] })"); for (let i = 0; i < 200 && !document.querySelector('.lf-ul.is-land'); i++) await wait(100); await wait(1700); out[id] = { live: !!document.querySelector('.lf-ul canvas'), own: E('bdV').sc.environment !== env }; document.querySelector('.lf-ul-ok').click(); await wait(500); out[id].back = E('bdV').sc.environment === env; } return out; });
    ok('a flat badge comes in under a softer light so its colours stay deep, a solid one under the studio, and the light is put back', lit.first.live && lit.first.own && lit.wo50.own && lit.xmaseve.live && !lit.xmaseve.own && lit.first.back && lit.wo50.back && lit.xmaseve.back, lit);
    ok('a medal that will not build, or a phone that takes its graphics away, still lands with its picture, its words and a button that works', ['upload', 'arrive', 'cam', 'taken'].every((k) => broke[k].land && broke[k].still && broke[k].nice && broke[k].gone) && broke.fresh, broke);
    await bk.c.close();
    /* a workout that earns only a common badge keeps the confetti and no drop-in */
    const cm = await openU('2026-06-01T09:00:00'), cp = cm.page;
    await cp.waitForTimeout(1200);
    ok('a common badge keeps the confetti, with no drop-in', await cp.evaluate(() => (window.lfCels || 0) > 0 && !document.querySelector('.lf-ul')));
    await cm.c.close();
    /* reduced motion: it fades in and stands still */
    const rm = await openU('2026-06-01T03:30:00', { reducedMotion: 'reduce' }), rp = rm.page;
    await rp.waitForSelector('.lf-ul.is-land', { timeout: 30000 }); await rp.waitForTimeout(700);
    const rr = await rp.evaluate(async () => { const v = document.querySelector('.lf-ul'), c = v.querySelector('canvas'), k = document.createElement('canvas'); k.width = 78; k.height = 168; const g = k.getContext('2d', { willReadFrequently: true }), snap = () => new Promise((res) => requestAnimationFrame(() => { g.clearRect(0, 0, 78, 168); g.drawImage(c, 0, 0, 78, 168); res([...g.getImageData(0, 0, 78, 168).data].filter((q, i) => i % 4 < 3 && i % 28 < 4).map((q) => q >> 5).join('')); })), a = await snap(); await new Promise((r) => setTimeout(r, 700)); const b = await snap(); return { same: a === b && /[1-7]/.test(a), words: [...v.querySelectorAll('.lf-ul-tx > *:not([hidden])')].map((e) => +getComputedStyle(e).opacity), q: +getComputedStyle(v.querySelector('.lf-ul-q')).opacity, rays: +getComputedStyle(v.querySelector('.lf-ul-rays')).opacity }; });
    ok('under Reduce Motion it is simply there, standing still, with its words and buttons readable', rr.same && rr.words.length >= 4 && rr.words.every((q) => q === 1) && rr.q === 0 && rr.rays === 0, rr);
    await rm.c.close();
  }
  /* ── FESTIVE: five days a year, each a thing of its own, and one more for all five in a single season. ── */










































































































































  /* a workout finished on Christmas Eve: the festive drop-in, with no question mark in front of it */

























  /* ── THE CYCLE QUESTION IS A CARD IN THE MIDDLE, ASKED ONCE MORE OF EVERYONE: female and male as rows with a sign and an arrow, skip a quiet line; female puts Track your cycle on Home, which opens what it does and then the dates, and stays until it is on or the X takes it away ── */














































































  /* ── THE FIRST OPEN SETS YOU UP: one card in the middle, four pages all one size, what you press is kept there and then, and the way in you chose is what opens ── */




































  /* ── HOW A WORKOUT FELT IS EVERYONE'S: asked and changed on a past workout, said once at the top of the next one like it, beside each session of a lift and on the dip it explains, and in the week; the month is left alone, and nothing sent carries it ── */











































  /* ── AN EASIER WEEK: offered after three sessions in a row that felt weak or fatigued, never taken for you; same exercises, about a tenth off, one set fewer, for seven days, and the week leaves no trace on what comes after it ── */




























































  /* ── A REMINDER BEFORE A PERIOD, AND THE CYCLE THAT JUST CLOSED: the reminder is off until turned on, private until told otherwise, booked with the phone and only offered where there is one; the recap comes once, in the first days of a new cycle ── */




































  /* ── THE LIGHT FACE IS WHITE AND ITS ACCENT TYPE READS: a sheet is solid, and the accent as words clears 4.5 to 1 on it ── */















  /* ── A DAY ON THE CALENDAR TAKES A FREEZE: pressing an untrained day the freeze sheet would offer shows Use a freeze with how many are ready; a trained day, a day too far back and a day with none ready do not ── */
  {
    const wo = ['2026-11-03', '2026-11-05', '2026-11-07', '2026-12-08', '2026-12-16'].map((d, i) => ({ id: 'w' + i, d, n: 'Push', x: [{ id: 'bench', sets: [{ w: 60, r: 8 }] }], s: 0, e: 0 }));
    const openF = async (extra) => {
      const c = await browser.newContext(PHONE);
      await c.addInitScript(freeze('2026-12-17T10:00:00'));
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo }, extra || {})))}); } catch (e) {}`);
      const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto(`${BASE}/lift/`); await page.waitForTimeout(1500);
      await page.click('button[data-v="cal"]'); await page.waitForTimeout(700);
      return { c, page };
    };
    const day = async (pg, lab) => { await pg.locator('button[aria-label*="' + lab + '"]').first().click(); await pg.waitForTimeout(600); const b = await pg.$('#lfFzDay'); const t = b ? (await b.textContent()).trim() : ''; await pg.keyboard.press('Escape'); await pg.waitForTimeout(400); return t; };
    const a1 = await openF(), ap = a1.page;
    /* 17 Dec is a Thursday: this week is 14-20 Dec, last week 7-13 Dec, 1 Dec is two weeks back, 24 Nov three, and 17 Nov four, past the reach */
    const t15 = await day(ap, ' 15 Dec'), t16 = await day(ap, ' 16 Dec'), t19 = await day(ap, ' 19 Dec'), t10 = await day(ap, ' 10 Dec'), t01 = await day(ap, ' 1 Dec');
    await ap.click('.lf-calnav button[aria-label="Earlier"]'); await ap.waitForTimeout(700);
    const t24 = await day(ap, ' 24 Nov'), t17n = await day(ap, ' 17 Nov');
    ok('a day this week, including one still to come and one already trained, and a day up to three weeks back offer Freeze this week; a day four weeks back does not', /Freeze this week/.test(t15) && /1 ready/.test(t15) && /Freeze this week/.test(t19) && /Freeze this week/.test(t10) && /Freeze this week/.test(t16) && /Freeze this week/.test(t01) && /Freeze this week/.test(t24) && t17n === '', [t15, t16, t19, t10, t01, t24, t17n]);
    const why01 = await (async () => { await ap.locator('button[aria-label*=" 17 Nov"]').first().click(); await ap.waitForTimeout(600); const w = await ap.$('#lfFzWhy'); const r = w ? (await w.textContent()).trim() : ''; await ap.keyboard.press('Escape'); await ap.waitForTimeout(400); return r; })();
    ok('a day that cannot take a freeze says why on the day itself', /3 weeks before it/.test(why01), why01);
    await ap.click('.lf-calnav button[aria-label="Later"]'); await ap.waitForTimeout(700);
    await ap.locator('button[aria-label*=" 19 Dec"]').first().click(); await ap.waitForTimeout(600);
    await ap.click('#lfFzDay'); await ap.waitForTimeout(800);
    const st1 = await ap.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).fz);
    const labs = await ap.evaluate(() => ['14', '15', '17', '19', '20', '13'].map((d) => { const e = document.querySelector('.lf-cell[data-d="2026-12-' + d + '"]'); return e.classList.contains('is-fz') ? 'f' : e.classList.contains('is-on') ? 'o' : '-'; }).join(''));
    ok('pressing it from a day still to come freezes the whole week, stored under today, and the calendar marks every untrained day in it and nothing outside it', JSON.stringify(st1) === '["2026-12-17"]' && labs === 'fffff-', [st1, labs]);
    const hit = await ap.evaluate(() => { const r = document.querySelector('#lfPgr'); return r ? r.getAttribute('aria-label') : document.querySelector('.lf-sk-h b').textContent; });
    ok('the frozen week counts as meeting the goal, so the streak holds', await ap.evaluate(() => +document.querySelector('.lf-sk-h b').textContent) >= 1, hit);
    ok('with none left a day last week no longer offers one', (await day(ap, ' 10 Dec')) === '');
    await ap.locator('button[aria-label*=" 15 Dec"]').first().click(); await ap.waitForTimeout(600);
    const hasUndo = !!(await ap.$('#lfFzUndo'));
    if (hasUndo) { await ap.click('#lfFzUndo'); await ap.waitForTimeout(800); }
    const afterUndo = await ap.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).fz || null);
    ok('a frozen week can be unfrozen from one of its days, and the freeze is ready again', hasUndo && afterUndo === null && /Freeze this week/.test(await day(ap, ' 15 Dec')), [hasUndo, afterUndo]);
    await a1.c.close();
    const a2 = await openF({ wo: wo.concat(['2026-12-09', '2026-12-10'].map((d, i) => ({ id: 'v' + i, d, n: 'Pull', x: [{ id: 'row', sets: [{ w: 50, r: 8 }] }], s: 0, e: 0 }))) });
    ok('a week that already met its goal offers no freeze', (await day(a2.page, ' 12 Dec')) === '' && /Freeze this week/.test(await day(a2.page, ' 15 Dec')));
    /* ONE DAY: in a week that met its goal, an untrained day still offers Freeze this day, which keeps the days in a row; it can be taken back */
    await a2.page.locator('button[aria-label*=" 13 Dec"]').first().click(); await a2.page.waitForTimeout(600);
    const one = await a2.page.evaluate(() => { const b = document.getElementById('lfFzOne'); return { b: b ? b.textContent.trim() : '', wk: !!document.getElementById('lfFzDay'), why: !!document.getElementById('lfFzWhy') }; });
    if (one.b) { await a2.page.click('#lfFzOne'); await a2.page.waitForTimeout(800); }
    const after1 = await a2.page.evaluate(() => { const s = JSON.parse(localStorage.getItem('lift.v1')); const c = document.querySelector('.lf-cell[data-d="2026-12-13"]'); return { fzd: s.fzd || null, fz: s.fz || null, mark: !!(c && c.classList.contains('is-fz')) }; });
    ok('a rest day in a week that already met its goal offers Freeze this day, not the week, and pressing it freezes that day alone', /Freeze this day/.test(one.b) && !one.wk && !one.why && JSON.stringify(after1.fzd) === '["2026-12-13"]' && after1.fz === null && after1.mark, [one, after1]);
    const streak1 = await a2.page.evaluate(() => { const c = document.querySelector('.lf-cell[data-d="2026-12-12"]'); return null; });
    await a2.page.locator('button[aria-label*=" 13 Dec"]').first().click(); await a2.page.waitForTimeout(600);
    const hasOU = !!(await a2.page.$('#lfFzOneUndo'));
    if (hasOU) { await a2.page.click('#lfFzOneUndo'); await a2.page.waitForTimeout(800); }
    const after2 = await a2.page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).fzd || null);
    ok('a frozen day can be unfrozen, and the freeze is ready again', hasOU && after2 === null, [hasOU, after2]);
    await a2.page.click('.lf-calz'); await a2.page.waitForTimeout(800);
    const wk = await a2.page.evaluate(() => [...document.querySelectorAll('.lf-sf-w')].map((b) => b.querySelector('b').textContent + ':' + (b.disabled ? 'x' : 'ok')));
    ok('the freezes sheet offers weeks, not days, reaching three back: last week met its goal so it is left out', JSON.stringify(wk) === '["This week:ok","2 weeks ago:ok","3 weeks ago:ok"]' && await a2.page.locator('.lf-sf-d').count() === 0, wk);
    await a2.c.close();
  }
  /* ── PASTE A WORKOUT FOR TODAY: a session not in the program, read from pasted text, is today's workout all day, starts with its sets, and leaves the program where it was ── */





























  /* ── FOOD NEVER TAKES A ROW: on every state of the Today card it is the small flame beside the card's own button, and with no button it is a small pill at the right, never a bar across ── */



















  /* ── DELETE ALL PROGRAMS: Manage splits can delete every program at once, the one in use included; it warns first, the Undo stays up longer, and Undo puts everything back ── */
























  /* ── CALISTHENICS: a plan with a choice of park or gym and three to five days; its workout is one list of moves with a level and today's one step, the open move showing its sets and the rest under the set; a move whose every set reaches the top moves on a step, and after four steps the next rung is offered ── */





















































































  /* ── LOG A CLASS: Pilates, HIIT and the rest are logged as a kind and minutes, with no sets; it counts toward the week like any workout and reads back as minutes ── */



















  /* ── CARDIO ON ITS OWN, AND ONE CARD FOR ALL OF HOME ── */


















































  /* ── SINGLE SIDE: an exercise done one side at a time logs left and right reps side by side in the same row size; the set keeps both and its reps are the lower of the two ── */












































  /* ── FOOD IS A FLAME BESIDE START: shut it is a round mark that leaves Start the row, the first press grows the word, the second opens FUEL2 ── */






































  /* ── THE PROGRAM IS NEVER RESHAPED: whatever your muscle targets say, a day starts exactly as written, nothing is added, dropped or moved, and nothing is called recommended ── */
  {
    const o = await open({ focus: focus(BASE_TG.map((r) => (r[0] === 'Biceps' ? ['Biceps', 40] : r[0] === 'Chest' ? ['Chest', 4] : r))) });
    const p = o.page;
    await p.click('.lf-bar [data-v="lib"]'); await settle(p);
    await p.click('text=Your split'); await settle(p);
    const sheet = () => p.evaluate(() => { const s = [...document.querySelectorAll('.lf-sheet')].pop(); return [...s.querySelectorAll('.lf-list .lf-li')].map((r) => ({ n: r.querySelector('b').textContent, sets: r.querySelector('.lf-li-r') ? r.querySelector('.lf-li-r').textContent : '', note: !!r.querySelector('.lf-fit'), off: r.classList.contains('is-off') })); });
    await p.locator('.lf-sheet').last().locator('.lf-li').nth(0).click(); await settle(p);
    const day = await sheet();
    ok('a day\'s sheet prints the program as written: no note on any row, and no row switched off for a target', day.length >= 3 && day.every((r) => !r.note && !r.off), day);
    await p.locator('.lf-sheet').last().locator('.lf-btn.is-log').click(); await p.waitForTimeout(900);
    const live = await p.evaluate(() => ({ cards: [...document.querySelectorAll('.lf-ex')].map((c) => c.querySelector('.lf-ex-n').textContent), rec: document.querySelectorAll('.lf-rcm').length, txt: /RECOMMENDED/.test(document.querySelector('.lf-session').textContent) }));
    ok('and the workout has exactly those exercises, with no recommended row on any of them', live.cards.length === day.length && live.rec === 0 && !live.txt, { day: day.map((r) => r.n), live });
    await p.keyboard.press('Escape'); await settle(p);
    await o.c.close();
    const tg = await open({});
    await tg.page.click('.lf-bar [data-v="you"]'); await settle(tg.page);
    await tg.page.locator('#lfRowFocus').click(); await tg.page.waitForTimeout(700);
    ok('the muscle targets have no switch to fit your workouts to them', await tg.page.evaluate(() => !/Fit my workouts/.test([...document.querySelectorAll('.lf-sheet')].pop().textContent) && !document.querySelector('button[aria-label^="Fit my workouts"]')));
    await tg.c.close();
  }

  /* ── A SWAP IS YOUR OWN CHOICE ── */

















  /* ── THE TWO NEW BARS ── */





















  /* ── THE TWO ROWS ARE THE APP'S OWN UNTIL YOU TOUCH THEM ── */





























  /* ── READING A SPLIT: an exercise it cannot place is made, and a line that offers two is a choice ── */












































  /* ── A SPLIT SETS THE WEEK'S GOAL TO ITS DAYS ── */



















  /* ── SAVING TARGETS SAVES WHAT YOU PUT ── */





















  /* ── THE MONTH WRAPPED: a story of the month, and the photos it is shared as ── */
  {
    const days = [1, 2, 4, 5, 7, 8, 10, 11, 13, 15, 16, 18, 20, 21, 23, 25, 27];
    const wo = days.map((n, i) => { const d = '2026-10-' + String(n).padStart(2, '0'), s = new Date(2026, 9, n, 18).getTime(); return { id: 'w' + i, d, s, e: s + 60 * 60000, n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60 + i * 2, r: 8 }, { w: 60 + i * 2, r: 8 }] }, { id: 'curl', n: 'Dumbbell curl', sets: [{ w: 14, r: 10 }] }] }; });
    const o = await open({ wo, goal: 3 }, '2026-11-01T10:00:00');
    const p = o.page;
    await p.waitForSelector('#lfMonthSum', { timeout: 9000 }).catch(() => {});
    const cvs = '#lfMonthSum canvas';
    ok('it opens on its own on the first, as a canvas story of 1080 by 1920: the opener, the calendar, the numbers, the climb, the weeks, when you train and the close', await p.evaluate((s) => { const c = document.querySelector(s); return !!c && c.width === 1080 && c.height === 1920 && c.dataset.plan === 'open,cal,track,prog,wk,tm,end'; }, cvs));
    ok('it is read out as words too: the days, the average, what went up', await p.evaluate(() => { const t = document.querySelector('#lfMonthSum .lf-mw-sr').textContent; return /October recap/.test(t) && /17 of 31 days/.test(t) && /Average session 60 minutes/.test(t) && /Up most on .*bench press/i.test(t); }));
    ok('and the count under the title is the days that lit', await p.evaluate(() => /17/.test(document.querySelector('#lfMonthSum .lf-mw-sr').textContent)));
    const idx = () => p.evaluate((s) => +document.querySelector(s).dataset.slide, cvs);
    ok('it starts on the first card', await idx() === 0);
    /* the sheet is still sliding up when it first exists: the box is measured once it has stopped, or the press lands beside the story */
    await p.waitForTimeout(700);
    const r = await p.locator('#lfMonthSum .lf-mw-st').boundingBox();
    /* a press is judged against where the story is when it lands, not against a clock: the story plays on by itself, so on a slow machine it may already be a card on */
    const i0 = await idx();
    await p.mouse.click(r.x + r.width * 0.8, r.y + r.height / 2); await p.waitForTimeout(150);
    const i1 = await idx();
    ok('a press on the right goes on to the next card', i1 >= i0 + 1 && i1 <= i0 + 2, { i0, i1 });
    await p.mouse.click(r.x + r.width * 0.1, r.y + r.height / 2); await p.waitForTimeout(150);
    const i2 = await idx();
    ok('and a press on the left goes back', i2 <= i1 && i2 >= i1 - 2, { i1, i2 });
    await p.waitForTimeout(6600);
    ok('left alone it plays on by itself', await idx() >= 1, await idx());
    await p.click('#lfMoShare'); await settle(p);
    ok('Share photo opens the same looks for the month', await p.locator('.lf-ph-g button').count() === 14 && await p.locator('#lfPhShare').count() === 1);
    await p.keyboard.press('Escape'); await settle(p);
    await p.click('#lfMoDone'); await settle(p);
    ok('Done puts it away: it is built and removed, not hidden', await p.locator('#lfMonthSum').count() === 0);
    await o.c.close();
  }












































  /* ── THE PHOTOS: a finished workout as a still picture for a story, in fourteen looks that all say the same things ── */





























































  /* ── STICKERS: a finished workout as a see-through picture for your own story ── */



























































































  /* ── FOUND BY TESTING THE WHOLE APP: a day logged is the day it is, a week keeps the goal it had, and the figures say what happened ── */











































































  /* ── GARMIN: which watch, three steps, and the runs and rides it put into Health land on their days ── */











































  /* ── THE CYCLE FROM HOME: started and ended in one press, spotting that moves nothing, mild and strong, and a word the day before ── */
  {
    const run5 = (a, n, f) => { const o = {}; for (let i = 0; i < (n || 5); i++) o[new Date(Date.parse(a + 'T00:00Z') + i * 864e5).toISOString().slice(0, 10)] = f || 2; return o; };
    const SIX = Object.assign({}, ...['2026-07-08', '2026-08-05', '2026-09-02', '2026-09-30', '2026-10-28', '2026-11-25'].map((a) => run5(a)));   /* every 28 days, so the next is due on 23 December */
    const go = async (cy, now, o) => { o = o || {}; const c = await browser.newContext(Object.assign({}, PHONE, o.vp ? { viewport: o.vp } : {}, o.mode ? { colorScheme: o.mode } : {})); await c.addInitScript(freeze(now || '2026-12-23T18:00:00'));
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; ${o.mode ? `localStorage.setItem('lift.mode.v1', '${o.mode}');` : ''} try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({ unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo: [], sex: 'f', cy: Object.assign({ on: 1, pl: 5, cl: 28, d: SIX, sx: {} }, cy) }, o.seed)))}); } catch (e) {}`);
      const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e))); await p.goto(`${BASE}/lift/`); await p.waitForTimeout(650);
      const hit = async (q) => { const r = await p.evaluate((q) => { const l = [...document.querySelectorAll(q)], e = l.find((x) => x.offsetParent) || l[0]; if (e) e.click(); return !!e; }, q); await p.waitForTimeout(280); return r; };
      const home = () => p.evaluate(() => { const n = document.querySelector('#lfCyNote'); return n ? [n.querySelector('b').textContent, n.querySelector('p').textContent].concat([...n.querySelectorAll('.lf-cyask-b button')].map((b) => b.textContent)).join('|') : 'none'; });
      return { c, p, hit, home, st: () => p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).cy), log: async () => { await hit('.lf-bar [data-v="cal"]'); await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.offsetParent && x.textContent.trim() === 'Cycle'); if (b) b.click(); }); await p.waitForTimeout(400); await hit('.lf-cy-act .is-cys'); await p.waitForTimeout(350); } }; };
    const pool = async (fs) => { const out = []; for (let i = 0; i < fs.length; i += 3) out.push(...await Promise.all(fs.slice(i, i + 3).map(async (f) => { try { return await f(); } catch (e) { return ['THREW ' + String(e).slice(0, 160)]; } }))); return out; };
    const one = async (cy, now, f, o) => { const x = await go(cy, now, o); try { return await f(x); } finally { await x.c.close(); } };
    const [due, no, late, off14, vary, end, still, bc, mid, sm] = await pool([
      () => one({}, '', async (x) => { const a = await x.home(); await x.hit('#lfCyDid'); const b = await x.home(), s = await x.st(); await x.hit('.lf-toast button'); return [a, b, s.op, s.d['2026-12-23'], await x.home(), (await x.st()).op || '']; }),
      () => one({}, '', async (x) => { await x.hit('#lfCyNot'); const a = await x.home(); await x.p.reload(); await x.p.waitForTimeout(600); return [a, await x.home(), (await x.st()).ny]; }),
      () => one({ ny: '2026-12-25' }, '2026-12-26T09:00:00', async (x) => [await x.home()]),
      () => one({}, '2027-01-07T09:00:00', async (x) => [await x.home()]),
      () => one({ ir: 1 }, '2026-12-18T09:00:00', async (x) => [await x.home()]),
      () => one({ d: Object.assign({}, SIX, run5('2026-12-18')), op: '2026-12-18' }, '', async (x) => { const a = await x.home(); await x.hit('#lfCyDid'); await x.p.waitForTimeout(300); const list = await x.p.$$eval('.lf-cy-end .lf-li', (l) => l.length); await x.hit('.lf-cy-end [data-d="2026-12-22"]'); await x.p.waitForTimeout(300); return [a, list, (await x.st()).op || '', await x.home()]; }),
      () => one({ d: Object.assign({}, SIX, run5('2026-12-18')), op: '2026-12-18' }, '', async (x) => { await x.hit('#lfCyNot'); return [await x.home(), (await x.st()).op, (await x.st()).oc]; }),
      () => one({ bc: 1 }, '2026-12-25T09:00:00', async (x) => [await x.home()]),
      () => one({ d: Object.assign({}, SIX, run5('2026-12-21', 3)), op: '2026-12-21' }, '', async (x) => [await x.home()]),
      () => one({}, '', async (x) => x.p.evaluate(() => { const b = [...document.querySelectorAll('.lf-cyask button')].map((e) => e.getBoundingClientRect()); return [document.documentElement.scrollWidth, Math.min(...b.map((r) => r.height)), Math.max(...b.map((r) => r.right)), document.querySelectorAll('#lfHome > .lf-cy-note, #lfHome > .lf-duo, #lfHome > .lf-ezlw').length]; }), { vp: { width: 320, height: 568 } }),
    ]);
    ok('due today, Home asks, one press starts it, and Undo asks again', due[0] === 'Period due today|Cycle day 29|Not yet|Started' && /^Period day 1\|/.test(due[1]) && !/Started$/.test(due[1]) && due[2] === '2026-12-23' && due[3] === 2 && due[4] === due[0] && due[5] === '', due);
    ok('Not yet puts it away for today, across a reload', !/Started/.test(no[0]) && !/Started/.test(no[1]) && no[2] === '2026-12-23', no);
    ok('and it asks again the day after, saying how late', late[0] === '3 days late|Period due 23 Dec|Not yet|Started', late);
    ok('after two weeks of that it stops asking', !/Started/.test(off14[0]), off14);
    ok('when cycles vary it asks once it could start any day', /^Period any day\|Cycle day 24\|Not yet\|Started$/.test(vary[0]), vary);
    ok('past the usual length it asks if it ended, and Ended asks for the last day', end[0] === 'Period day 6|Usually 5 days|Still going|Ended' && end[1] === 6 && end[2] === '' && !/Ended/.test(end[3]), end);
    ok('Still going keeps it going and does not ask again today', /^Period day 6\|/.test(still[0]) && !/Ended/.test(still[0]) && still[1] === '2026-12-18' && still[2] === '2026-12-23', still);
    ok('on birth control it asks about bleeding, not about being late', bc[0] === 'Cycle day 31|Any bleeding?|Not yet|Started', bc);
    ok('in the middle of a period it asks nothing', /^Period day 3\|/.test(mid[0]) && !/Ended/.test(mid[0]), mid);
    ok('at 320 both buttons are on the screen and 44 high, and it is the only card of its kind', sm[0] <= 320 && sm[1] >= 44 && sm[2] <= 320 && sm[3] === 0, sm);
    const FLOW = (x, f) => x.hit(`.lf-cy-fl [data-f="${f}"]`), SY = (x, id) => x.p.$eval(`.lf-cy-sx [data-x="${id}"]`, (e) => e.innerText.replace(/\s+/g, ' ') + '|' + e.getAttribute('aria-pressed'));
    const [spot, tail, sev, coach, old, ahead, first, bef, none, mildr, bad, con] = await pool([
      () => one({}, '2026-12-14T09:00:00', async (x) => { await x.log(); await FLOW(x, 's'); const a = await x.st(); await x.hit('#lfCyDone'); await x.p.waitForTimeout(500); const day = await x.p.textContent('#lfCyDay .lf-cyday-c'), ring = await x.p.textContent('#lfCyCard'); await x.p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((q) => q.offsetParent && q.textContent.trim() === 'Month'); if (b) b.click(); }); await x.p.waitForTimeout(500); const dots = await x.p.$$eval('.lf-cell .lf-cysp', (l) => l.length), key = await x.p.textContent('.lf-cy-key'); await x.p.reload(); await x.p.waitForTimeout(500); return [JSON.stringify(a.sp), Object.keys(a.d).length, a.op || '', day, /Period in9 days/.test(ring), dots, /Spotting/.test(key), JSON.stringify((await x.st()).sp)]; }),
      () => one({ d: Object.assign({}, SIX, run5('2026-12-20', 4)), op: '2026-12-20' }, '', async (x) => { await x.log(); await FLOW(x, 's'); const t = await x.p.textContent('.lf-toast'), a = await x.st(); await x.hit('.lf-toast button'); const b = await x.st(); return [t, a.op || '', !!a.d['2026-12-23'], !!(a.sp || {})['2026-12-23'], b.op, !!b.d['2026-12-23'], !!(b.sp || {})['2026-12-23']]; }),
      () => one({}, '2026-12-14T09:00:00', async (x) => { await x.log(); const o = []; for (let i = 0; i < 4; i++) { o.push(await SY(x, 'cramps')); await x.hit('.lf-cy-sx [data-x="cramps"]'); } await x.hit('.lf-cy-sx [data-x="energy"]'); o.push(await SY(x, 'energy')); const h = await x.p.$$eval('.lf-cy-sx .st-t', (l) => [new Set(l.map((e) => Math.round(e.getBoundingClientRect().height))).size, l.every((e) => e.scrollWidth <= e.clientWidth + 1)]); return [o.join(' / '), h.join(), JSON.stringify((await x.st()).sv)]; }),
      () => one({}, '2026-12-14T09:00:00', async (x) => { await x.log(); const re = () => x.p.$eval('#lfCyRe', (e) => e.querySelector('b').textContent + '. ' + e.querySelector('p').textContent), o = []; await x.hit('.lf-cy-sx [data-x="cramps"]'); o.push(await re()); await x.hit('.lf-cy-sx [data-x="cramps"]'); o.push(await re()); await x.hit('.lf-cy-sx [data-x="headache"]'); o.push(await re()); return o; }),
      () => one({ sx: { '2026-12-14': ['cramps'] } }, '2026-12-14T09:00:00', async (x) => { const h = await x.home(); await x.log(); return [h, await SY(x, 'cramps')]; }),
      () => one({ sx: { '2026-08-05': ['cramps'], '2026-09-02': ['cramps'], '2026-09-30': ['cramps'], '2026-10-28': ['cramps'] } }, '2026-12-22T09:00:00', async (x) => { const a = await x.home(); await x.log(); await x.hit('.lf-cy-sx [data-x="tired"]'); await x.hit('#lfCyDone'); await x.p.waitForTimeout(400); await x.hit('.lf-bar [data-v="home"]'); return [a, await x.home()]; }),
      () => one({ d: Object.assign({}, SIX, run5('2026-12-23', 1)), op: '2026-12-23', sx: { '2026-07-09': ['tired'], '2026-09-03': ['tired'], '2026-10-01': ['tired'], '2026-10-29': ['tired'] } }, '', async (x) => [await x.home()]),
      () => one({ sx: { '2026-08-03': ['bloating'], '2026-08-31': ['bloating'], '2026-09-01': ['bloating'], '2026-09-28': ['bloating'], '2026-10-26': ['bloating'], '2026-11-23': ['bloating'] } }, '2026-12-20T09:00:00', async (x) => [await x.home()]),
      () => one({ sx: { '2026-08-05': ['cramps'], '2026-09-02': ['cramps'] } }, '2026-12-22T09:00:00', async (x) => [await x.home()]),
      () => one({ d: Object.assign({}, SIX, run5('2026-12-22', 2, 3)), op: '2026-12-22', sx: { '2026-12-23': ['cramps'] }, sv: { '2026-12-23': { cramps: 1 } } }, '', async (x) => [await x.home()]),
      () => one({ sp: { '2026-12-01': 1, '2026-11-25': 1, nope: 1, '2026-02-31': 1 }, sv: { '2026-12-02': { cramps: 9 }, '2026-12-03': { cramps: 2 } }, sx: { '2026-12-02': ['cramps'] }, ny: 'soon' }, '', async (x) => { const s = await x.st(); return [JSON.stringify(s.sp), JSON.stringify(s.sv), s.ny || '']; }),
      () => Promise.all(['light', 'dark'].map((m) => one({}, '', async (x) => { const L = () => x.p.evaluate(() => { const lum = (c) => { const k = document.createElement('canvas').getContext('2d'); k.fillStyle = '#000'; k.fillStyle = c; k.fillRect(0, 0, 1, 1); const q = k.getImageData(0, 0, 1, 1).data; return [q[0], q[1], q[2], q[3] / 255]; }, mix = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])), g = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }, Y = (c) => .2126 * g(c[0]) + .7152 * g(c[1]) + .0722 * g(c[2]);
        return [...document.querySelectorAll('.lf-cyask-b button, .lf-cy-sx [aria-pressed="true"]')].filter((e) => e.offsetParent).map((e) => { let bg = document.documentElement.classList.contains('x') ? [0, 0, 0] : null, st = [], n = e; while (n) { const c = lum(getComputedStyle(n).backgroundColor); if (c[3] > 0) st.push(c); if (c[3] === 1) break; n = n.parentElement; } let b = [255, 255, 255]; st.reverse().forEach((c) => { b = mix(c, b); }); const f = mix(lum(getComputedStyle(e).color), b), a = Y(f), d = Y(b); return Math.round((Math.max(a, d) + .05) / (Math.min(a, d) + .05) * 100) / 100; }); }); const a = await L(); await x.log(); await x.hit('.lf-cy-sx [data-x="cramps"]'); await x.hit('.lf-cy-sx [data-x="tired"]'); await x.hit('.lf-cy-sx [data-x="tired"]'); await x.p.waitForTimeout(250); return a.concat(await L()); }, { mode: m }))),
    ]);
    ok('spotting is logged, shown and kept, and moves nothing: no period, no new day, the next one still in nine days', spot[0] === '{"2026-12-14":1}' && spot[1] === 30 && spot[2] === '' && spot[3] === 'Spotting' && spot[4] && spot[5] === 1 && spot[6] && spot[7] === spot[0], spot);
    ok('spotting on the last day of a period ends it the day before, says so, and Undo puts it all back', /^Spotting\. Period ended/.test(tail[0]) && tail.slice(1).join() === ',false,true,2026-12-20,true,false', tail);
    ok('once is mild, again is strong, again takes it off; high energy is on or off; every box stays the same and nothing is cut', sev[0] === 'Cramps|false / Cramps Mild|true / Cramps Strong|true / Cramps|false / High energy|true' && sev[1] === '1,true', sev);
    ok('mild changes nothing about the weights, strong holds them, and a mild one beside it does not double it up', /^Warm up first\. .*Your weights go on as planned\.$/.test(coach[0]) && /^Take it slowly\. .*Go no heavier than last time today\.$/.test(coach[1]) && /^Slow and quiet\. .*Go no heavier than last time today\.$/.test(coach[2]), coach);
    ok('one logged before there was a strength is read as it always was, and never called mild', /· cramps\|Take it slowly\./.test(old[0]) && old[1] === 'Cramps|true', old);
    ok('the day before a symptom that keeps coming back, Home says so and how often, until something is logged', ahead[0] === 'Cramps likely tomorrow|On day 1 of your period in 4 of your last 6 cycles.' && !/likely/.test(ahead[1]), ahead);
    ok('from the day it starts it counts from there', first[0] === 'Tiredness likely tomorrow|On day 2 of your period in 4 of your last 6 cycles.', first);
    ok('and it can come before one, said from the first such day', bef[0] === 'Bloating likely tomorrow|2 days before your period in 5 of your last 6 cycles.', bef);
    ok('twice is not a pattern', !/likely/.test(none[0]), none);
    ok('heavy flow with only mild cramps is not a day to be sent to rest', !/rest day/i.test(mildr[0]) && /^Period day 2 · heavy flow, mild cramps\|Warm up, then keep it short\./.test(mildr[0]), mildr);
    ok('damaged entries cost themselves', bad.join('|') === '{"2026-12-01":1}||' || bad.join('|') === '{"2026-12-01":1}|{}|', bad);
    ok('every word on those buttons reads at 4.5 or better, light and dark', con.length === 2 && con.every((l) => l.length === 4 && l.every((v) => v >= 4.5)), con);
  }

  /* ── DESCRIBE YOUR SPLIT: a sentence is read by the AI into facts, the split is built here, and it can always be picked by hand */
















































































  /* ── THE MAKER'S PAGE: six totals, on one phone ── */


















  /* ── THE WEEK SHARED: the weekly review as the same eight photos ── */






















  /* ── THE FIGHT NAMES: fifteen titles, each earned by a challenge of its own, each with its own motion, and a flair that plays with the name and comes with it ── */






































  /* ── A MUSCLE'S PAGE: press a muscle and it opens on its status; Stats, top right, opens the parts doing the work ── */


















































  /* ── THE VOLUME CHECK: every muscle is judged against its own range, worked out, never a fixed line of text ── */







































































































  /* ── THE BADGE SHELF IS OPEN: every collection is open to begin with, and only the ones you put away stay away ── */

















  /* ── THE REST ALERT DIES WITH THE WORKOUT, and a friend training is said and joinable ── */














































































































  /* ── A FORGOTTEN WORKOUT FINISHES ITSELF, on a page of its own ── */
  {
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-10-30T18:00:00'));
    await c.addInitScript(`window.__lfNoIntro = 1; window.__ends = 0; window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: { caps: () => Promise.resolve({ health: false, group: false, version: '9.9' }), setSnapshot: () => Promise.resolve({}), startRest: () => Promise.resolve({}), endRest: () => { window.__ends++; return Promise.resolve({}); }, keepAwake: () => Promise.resolve({}), haptic: () => Promise.resolve({}), duck: () => Promise.resolve({}), watchAct: () => Promise.resolve({}), idleSet: (a) => { (window.__idle = window.__idle || []).push(a); return Promise.resolve({}); }, idleClear: () => { window.__idleClr = (window.__idleClr || 0) + 1; return Promise.resolve({}); } } } }; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' }))}); } catch (e) {}`);
    await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 200, body: '{}', contentType: 'application/json' }));
    const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e)));
    await p.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__ft={lfAddEx:lfAddEx,lfPaintSession:lfPaintSession,lfRkAll:lfRkAll,lfRkCtx:lfRkCtx,lfAppearance:lfAppearance,lfTick:lfTick,S:S,lfTgWatch:lfTgWatch,lfMuscleSets:lfMuscleSets,lfEffM:lfEffM,exById:exById,monday:monday,today:today,addDays:addDays,lfLockStop:lfLockStop,lfStart:lfStart,lfSaveAct:lfSaveAct,lfAccentSet:lfAccentSet,lfRender:lfRender,get view(){return view},set view(v){view=v},lfIdleCheck:lfIdleCheck,lfOkCount:lfOkCount,lfFinish:lfFinish,frSyncNow:frSyncNow,frJoin:frJoin,FRS:FRS,EXERCISES:EXERCISES,get act(){return act},set act(v){act=v}};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
    await p.goto(`${BASE}/lift/`); await p.waitForTimeout(3200);
    /* A FORGOTTEN WORKOUT FINISHES ITSELF: twenty minutes without a set ticked, ended at the time of the last set. Ten minutes in it asks, and the phone is told to ask even with the app shut. Nothing ticked is never finished. Off in Settings. */
    const af = await p.evaluate(async () => {
      const T = window.__ft, o = {}, now = Date.now(), min = 60000, wait = (n) => new Promise((r) => setTimeout(r, n));
      const begin = (idle, ticked) => { T.S.wo.length = 0; T.act = null; T.lfStart(null); T.lfAddEx(T.EXERCISES[0].id); if (ticked) T.act.x.forEach((e) => e.sets.forEach((q) => { q.w = 50; q.r = 8; q.ok = 1; })); T.lfSaveAct(); T.act.s = now - 90 * min; T.act.la = now - idle * min; T.act.iw = 0; };
      const was = T.S.wo.length;
      /* the phone is told when the ten minutes are up, from the last tick */
      window.__idle = []; window.__idleClr = 0;
      begin(0, true); T.act.la = Date.now(); T.act.on = -1; T.lfSaveAct(); await wait(50);
      const sent = (window.__idle || []).slice(-1)[0] || {};
      o.setAt = Math.abs(sent.at - (T.act.la + 50 * min)) < 1500 && /50 minutes/.test(sent.body || '') && /Forgotten your workout/.test(sent.title || '') && /ending at/.test(sent.body || '');
      /* twenty-five minutes without a tick: finished, and ended at the last tick, not now */
      begin(65, true); const la = T.act.la; T.lfIdleCheck(); await wait(50);
      const w = T.S.wo[T.S.wo.length - 1];
      o.done = !T.act && T.S.wo.length === was + 1 && w.e === la && w.s === now - 90 * min;
      o.cleared = window.__idleClr >= 1;
      await wait(900); o.said = /Finished for you/.test((document.querySelector('.lf-toast') || {}).textContent || '');
      /* fifteen minutes: not finished, asked once */
      document.querySelectorAll('.lf-toast').forEach((x) => x.remove());
      begin(55, true); T.lfIdleCheck(); await wait(60);
      o.asked = !!T.act && /Forgotten your workout/.test((document.querySelector('.lf-toast') || {}).textContent || '');
      document.querySelectorAll('.lf-toast').forEach((x) => x.remove()); T.lfIdleCheck(); await wait(60);
      o.once = !document.querySelector('.lf-toast');
      /* nothing ticked: left alone, however long */
      begin(90, false); T.lfIdleCheck(); await wait(60); o.empty = !!T.act && T.S.wo.length === was;
      /* switched off */
      T.S.af = false; begin(90, true); T.lfIdleCheck(); await wait(60); o.off = !!T.act && T.S.wo.length === was; T.S.af = true;
      return o;
    });
    ok('fifty minutes after the last set the phone is told to ask if it was forgotten, with the time it will end at', af.setAt, af);
    ok('sixty-five minutes without a tick finishes the workout, ended at the last tick and not at the moment it was found, and takes the notice back', af.done && af.cleared, af);
    ok('and it says so', af.said, af);
    ok('at fifty-five minutes it asks once, in the app, and leaves the workout going', af.asked && af.once, af);
    ok('a workout with nothing ticked is never finished for you, and the switch in Settings turns it all off', af.empty && af.off, af);
    /* A FRIEND'S "TRAINING NOW" IS THEIR COLOUR, never yours: wearing a special or earned colour paints some words in its gradient, and this label on a friend's row was one of them */
    const fl = await p.evaluate(async () => {
      const T = window.__ft, wait = (n) => new Promise((r) => setTimeout(r, n)), o = {};
      T.act = null; T.lfSaveAct();
      T.FRS.on = true; T.FRS.code = 'ABCD2345'; T.FRS.key = 'a'.repeat(32); T.FRS.name = 'Me';
      T.FRS.list = [{ c: 'AAAA1111', n: 'Sam', s: { ac: 200, goal: 4, wk: 3, lv: Date.now() - 2000, lx: Date.now() + 80000 } }, { c: 'BBBB2222', n: 'Alex', s: { ac: 30, goal: 4, wk: 2, lv: 0, lx: 0 } }];
      T.view = 'fr'; T.lfRender(); await wait(500);
      const read = () => [...document.querySelectorAll('.fr-row .fr-live-b')].map((x) => { const cs = getComputedStyle(x); return { fill: cs.webkitTextFillColor, color: cs.color, bg: cs.backgroundImage, anim: cs.animationName }; });
      o.n = read().length;
      o.plain = read();
      const app = () => getComputedStyle(document.documentElement).getPropertyValue('--log').trim(); o.app = app();
      T.lfAccentSet(1200); T.lfRender(); await wait(600);
      o.earned = read(); o.worn = app();
      T.lfAccentSet(null); T.lfRender();
      return o;
    });
    const same = (a) => a.length === 1 && a[0].fill === a[0].color && a[0].bg === 'none' && a[0].anim === 'none';
    ok('a friend\'s Training now is drawn in their own colour, and wearing an earned colour of your own leaves it alone', fl.n === 1 && fl.worn === fl.app && fl.worn !== '#5a5a66' && same(fl.plain) && same(fl.earned) && fl.earned[0].color === fl.plain[0].color, fl);
    await c.close();
  }

  /* ── A SECOND WORKOUT IN A DAY IS NOT ANOTHER DAY: the weekly goal counts the days you trained ── */
















  /* ── LET IT COMPOUND FIRST: no change figure against a month with next to nothing in it ── */



















  /* ── A SPLIT AND THE WEEKLY TARGETS AGREE: a split with its own sets asks before it rewrites custom targets ── */































  /* ── HOW YOU LIFT THEM: Heavy, Standard or Volume in the targets sheet, a day of the split shown as it would start, each lift tagged Heavy or Light, and the choice carried into the workout ── */




















































































  /* ── RESUME A WORKOUT: for thirty minutes after finishing, Home's card offers Resume in Second session's place, and finishing it again saves it in its place ── */





































  /* ── TRAINING NOW ENDS WHEN THE WORKOUT WOULD: friends stop seeing you as training an hour after your last ticked set, the moment a forgotten workout finishes itself ── */



































  /* CHRISTMAS LIGHTS: the first to the twenty-fifth of December only, ambient and slow. It is the phone's own date that decides, so it ends by itself. */
















































  /* THE CHRISTMAS MEDALS (stickers until they were rebuilt in 3D), THE HOLIDAY TITLE AND THE COLOURS: earned from the log in December (the first to the twenty-fifth, any year), kept after, and each one reacts to a tap in a way of its own. */

















































































































































































































  /* ── THE WEEKLY CARD IS THE EARNED TAGS AND THE WEEK: the thirty days are not on Home, the Calendar tab has them ── */
  {
    const mk = (n, i) => { const s = new Date(2026, 9, n, 9).getTime(); return { id: 'f' + i, d: '2026-10-' + String(n).padStart(2, '0'), s, e: s + 45 * 60000, n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }; };
    const o = await open({ goal: 1, wo: [mk(28, 0), mk(29, 1), mk(30, 2)] }, '2026-10-30T18:00:00');
    const p = o.page;
    const f = await p.evaluate(() => {
      const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
      const card = document.querySelector('#lfPgCard'), tags = document.querySelector('#lfTags'), pgr = document.querySelector('#lfPgr');
      return {
        strip: document.querySelectorAll('#lfGrid, #lfHome .lf-days, #lfHome .lf-day').length, cards: document.querySelectorAll('#lfHome > .lf-pgc').length,
        inside: !!card && card.contains(tags) && card.contains(pgr), parts: card ? card.children.length : 0,
        tagText: tags ? [...tags.children].map((x) => x.textContent) : [], tagBg: tags ? getComputedStyle(tags.firstChild).backgroundColor : '',
        above: tags ? R(tags).b <= R(pgr).t + 0.5 : false, tagsBare: tags ? [...tags.children].every((x) => getComputedStyle(x).paddingLeft === '0px') : false,
      };
    });
    ok('the 30 days are gone from Home: the weekly card is only the earned tags and the week', f.strip === 0 && f.cards === 1 && f.inside && f.parts === 2, f);
    ok('the earned tags sit at the top of that card as a plain caption line, above the week, with no chip behind them', f.above && f.tagText.join('|') === 'Week goal hit|3-day streak' && f.tagBg === 'rgba(0, 0, 0, 0)' && f.tagsBare, f);
    await p.click('#lfPgr'); await settle(p);
    ok('and pressing the week still opens the goal sheet', await p.locator('#lfGsDays').count() === 1);
    await o.c.close();
    /* THE CAPTION LINE NEVER GOES DOWNWARDS: on a narrow phone, and with more tags than usual, it keeps to one line */
    const nar = await open({ goal: 1, wo: [mk(28, 0), mk(29, 1), mk(30, 2)] }, '2026-10-30T18:00:00', { viewport: { width: 320, height: 760 } });
    const nf = await nar.page.evaluate(() => {
      const row = document.querySelector('#lfTags'), fit = () => window.dispatchEvent(new Event('resize'));
      const grow = (n) => { while (row.children.length < n) { const g = row.lastElementChild.cloneNode(true); g.dataset.full = 'New best week'; g.dataset.short = 'Best week'; row.appendChild(g); } };
      const read = () => { const tg = [...row.querySelectorAll('.lf-tag')], tops = new Set(tg.map((x) => Math.round(x.getBoundingClientRect().top))); return { n: tg.length, lines: tops.size, words: tg.map((x) => x.textContent), tight: row.classList.contains('is-tight'), bare: row.classList.contains('is-bare'), cut: tg.some((x) => { const q = x.querySelector('span'); return q.getBoundingClientRect().width < q.scrollWidth - 0.5; }), pane: document.documentElement.scrollWidth <= window.innerWidth }; };
      const two = read(); grow(3); fit(); const three = read(); grow(4); fit(); const four = read();
      return { two, three, four };
    });
    ok('on a 320px phone the earned tags stay on one line: two keep their full words, three and four drop to the short words, and nothing is cut at three', nf.two.lines === 1 && !nf.two.tight && nf.three.lines === 1 && nf.three.tight && !nf.three.cut && nf.four.lines === 1 && nf.three.pane && nf.four.pane, nf);
    await nar.c.close();
    /* only ever three at a time: with a goal hit, a week streak, a day streak and a best week all earned, the goal is left to the ring and the other three stay */
    const wk = (n, i) => { const s0 = new Date(2026, 9, n, 9).getTime(); return { id: 'q' + i, d: '2026-10-' + String(n).padStart(2, '0'), s: s0, e: s0 + 45 * 60000, n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }; };
    const o4 = await open({ goal: 1, wo: [wk(24, 0), wk(28, 1), wk(29, 2), wk(30, 3)] }, '2026-10-30T18:00:00');
    const f4 = await o4.page.evaluate(() => { const row = document.querySelector('#lfTags'), tg = [...row.querySelectorAll('.lf-tag')]; return { n: tg.length, kinds: tg.map((x) => x.dataset.k), lines: new Set(tg.map((x) => Math.round(x.getBoundingClientRect().top))).size }; });
    ok('even with four earned there are only ever three tags, on one line, and the week goal is the one left out', f4.n === 3 && f4.kinds.join('|') === 'streak|dstreak|bestwk' && f4.lines === 1, f4);
    /* pressing the caption line opens every tag you have earned, the one left off the line included, in full words */
    await o4.page.click('#lfTags'); await settle(o4.page);
    const sh4 = await o4.page.evaluate(() => { const sh = [...document.querySelectorAll('.lf-sheet')].pop(); return sh ? { title: sh.querySelector('h2').textContent, rows: [...sh.querySelectorAll('.lf-ts-r b')].map((x) => x.textContent), why: [...sh.querySelectorAll('.lf-ts-w')].every((x) => x.textContent.length > 10), icons: sh.querySelectorAll('.lf-ts-r svg').length } : null; });
    ok('pressing the tags opens a sheet with all four, week goal included, in full words and each with what it means', !!sh4 && sh4.rows.length === 4 && /Week goal hit/.test(sh4.rows.join('|')) && /2-week streak/.test(sh4.rows.join('|')) && /New best week/.test(sh4.rows.join('|')) && sh4.why && sh4.icons === 4, sh4);
    const hl = await o4.page.evaluate(() => { const ic = [...document.querySelectorAll('.lf-sheet .lf-ts-r .lf-ts-ic')]; return { n: ic.length, round: ic.every((x) => getComputedStyle(x).borderTopLeftRadius === '50%' && x.tagName === 'SPAN' && x.querySelector('svg') && getComputedStyle(x.querySelector('svg')).animationName === 'none'), name: new Set(ic.map((x) => getComputedStyle(x).animationName)).size === 1 && getComputedStyle(ic[0]).animationName === 'none', flat: ic.every((x) => getComputedStyle(x).boxShadow === 'none') }; });
    /* no halo on a streak, on request */
    ok('in the sheet each icon sits in a round tile, and nothing glows or moves round it', hl.n === 4 && hl.round && hl.name && hl.flat, hl);
    await o4.page.keyboard.press('Escape'); await settle(o4.page);
    await o4.c.close();
    /* and nor does the card, on request */
    const pc = await open({ goal: 1, wo: [mk(28, 0), mk(29, 1), mk(30, 2)] }, '2026-10-30T18:00:00');
    const cd = await pc.page.evaluate(() => { const ic = [...document.querySelectorAll('#lfTags .lf-ic')]; const tg = [...document.querySelectorAll('#lfTags .lf-tag')]; const pe = tg.map((x) => getComputedStyle(x, '::before')); return { n: ic.length, still: pe.every((x) => x.content === 'none' || x.animationName === 'none' && x.boxShadow === 'none') && ic.concat(tg).every((x) => getComputedStyle(x).animationName === 'none' && getComputedStyle(x).boxShadow === 'none'), slot: tg.map((x) => Math.round(x.getBoundingClientRect().height)), clipped: getComputedStyle(document.querySelector('#lfTags')).overflow === 'visible' }; });
    ok('the earned tags on the card have no halo either, and the row is one line of text high', cd.n >= 2 && cd.still && cd.clipped && cd.slot.every((h) => h <= 18), cd);
    await pc.c.close();
    /* and none of it moves for anyone who has asked for less motion */
    const rm = await open({ goal: 1, wo: [mk(28, 0), mk(29, 1), mk(30, 2)] }, '2026-10-30T18:00:00', { reducedMotion: 'reduce' });
    ok('with reduced motion the halos hold still', await rm.page.evaluate(() => [...document.querySelectorAll('#lfTags .lf-tag')].every((x) => getComputedStyle(x, '::before').animationName === 'none')));
    await rm.c.close();
    /* a day with nothing earned has no caption line at all */
    const o2 = await open({ goal: 3, wo: [mk(20, 0)] }, '2026-10-30T18:00:00');
    ok('with nothing earned there is no caption line, only the week', await o2.page.evaluate(() => !document.querySelector('#lfTags') && !!document.querySelector('#lfPgCard #lfPgr') && document.querySelector('#lfPgCard').children.length === 1));
    await o2.c.close();
  }

  /* ── THE MONTH IS ONE CARD: the streak, the totals, the days, and a foot with the key, the rest days and the freezes ── */





























  /* ── THE UPDATE SCREEN: a dark glass card with the ember light round its edge, picked by the owner; the website's colours whatever the app wears ── */






























  /* ── THE WEBSITE COPY IS ONE SCREEN: Get Solva, and a way to bring workouts over ── */








































  /* ── PROGRESS SITS UNDER THE WEEK'S TARGETS on Home ── */








  /* ── THERE IS NO RECOVERY QUESTION: a training day starts with a start, and an answer stored from before changes nothing ── */










  /* ── TRAIN WITH A FRIEND BRINGS THEIR WHOLE WORKOUT IN. It used to start an empty one: the join button was up while the sheet still said Loading, and the live record only ever carried the exercise they were on and the ones with a tick, so a friend a minute in gave you one exercise or none. Now the record carries every exercise in order, the button waits for it, and an exercise you do not have is made rather than dropped. */














































































  /* ── TRAINING TOGETHER TAKES TURNS: after "Train with <friend> now" you tick a set and it is their set; they tick one and your phone says it is yours. Their live record already carries the sets they have done, so nothing new is sent. A drop set is part of a set, not a turn. The poll is the page's own, every two seconds, so this waits for it rather than calling it. */






















































  /* ── TRAINING TOGETHER IS ONE WORKOUT: what your partner adds, swaps or takes out on their phone happens on yours, an exercise you have logged a set on is never touched, your own change does not bounce back, and the phone that was joined pairs back when it sees its own code in your live record. The partner's record is a stub the page polls on its own clock. */































































  /* ── GIANT SLAYER ON THE LIGHT PAGE. It once had a galaxy painted on a black square behind it, whose corners showed here. It is all solid now, and this holds it to that on real pixels: the page is clean all round it, at any moment of the turn, and the medal is there in the middle. It needs WebGL, so it runs on a browser of its own. */
  {
    const { PNG } = require('pngjs');
    const gl = await chromium.launch({ executablePath: chrome(), args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const c = await gl.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, colorScheme: 'light' });
    await c.addInitScript(`try { localStorage.setItem('lift.mode.v1', 'light'); localStorage.setItem('lift.v1', JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul', slay: '2026-12-13' })); } catch (e) {} window.__lfNoIntro = 1; window.__lfNoXmas = 1;`);
    await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
    const pg = await c.newPage(); pg.on('pageerror', (e) => errors.push(String(e)));
    await pg.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__fj={lfBadges:lfBadges,lfCoinView:lfCoinView};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
    await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(800);
    const opened = await pg.evaluate(() => { const l = window.__fj.lfBadges(), x = (l.list || l).filter((q) => q.b.id === 'slayer')[0]; if (!x) return false; window.__fj.lfCoinView(x, false); return true; });
    ok('the Giant Slayer opens in the viewer', opened);
    const lum = (img, x, y) => { x = Math.max(0, Math.min(img.width - 1, Math.round(x))); y = Math.max(0, Math.min(img.height - 1, Math.round(y))); const k = (y * img.width + x) * 4; return .2126 * img.data[k] + .7152 * img.data[k + 1] + .0722 * img.data[k + 2]; };
    const rounds = [];
    for (let t = 0; t < 3; t++) {
      await pg.waitForTimeout(t ? 2500 : 3500);
      const box = await pg.evaluate(() => { const e = document.querySelector('.lf-cv-stage canvas.lf-cv-gl'); const r = e && e.getBoundingClientRect(); return r ? { x: r.x, y: r.y, w: r.width, h: r.height } : null; });
      const img = PNG.sync.read(await pg.screenshot());
      if (!box) { rounds.push({ none: 1 }); continue; }
      const cx = box.x + box.w / 2, cy = box.y + box.h / 2, rr = Math.min(box.w, box.h) * .52, ring = [];
      for (let a = 0; a < 16; a++) ring.push(lum(img, cx + rr * Math.cos(a * Math.PI / 8), cy + rr * Math.sin(a * Math.PI / 8)));
      const inner = []; [.12, .2, .28].forEach((f) => { for (let a = 0; a < 8; a++) inner.push(lum(img, cx + box.w * f * Math.cos(a * Math.PI / 4 + f), cy + box.w * f * Math.sin(a * Math.PI / 4 + f))); });
      rounds.push({ ringMin: Math.round(Math.min.apply(null, ring)), innerMin: Math.round(Math.min.apply(null, inner)) });
    }
    ok('on the light page, just outside the Giant Slayer is the page and not a black corner, at every moment of the turn', rounds.length === 3 && rounds.every((r) => r.ringMin > 120), rounds);
    ok('and the medal itself is drawn, in deep colour (the page is about 240)', rounds.every((r) => r.innerMin < 160), rounds);
    await c.close(); await gl.close();
  }

  /* ── CYCLE TRACKING: opt-in, on the phone, and honest, and part of the Calendar itself: its marks sit on the same grid as the workouts, its card sits under the grid, and a day's sheet holds both. Off by default and invisible until it is turned on. A period is a run of logged days; the cycle length is the average of the last ones; ovulation is estimated fourteen days before the next period; a day before the first period is unknown. It is never sent to a friend or the worker, and the notes for each phase only say what some people feel. */
























































































































































































































































































































































































































































  /* ── A BADGE'S DETAIL SHOWS WHERE THE SERIES GOES NEXT. Under the name, in place of the "Drag to spin" hint: the next step of its ladder and a thin bar for how far along you are. An earned badge says "Next: 100 workouts · 60 / 100"; one you have not earned has only its own progress; a badge with no series keeps the hint, because there is nothing to count. The bar is the kind's colour at the fraction. Measured on a ladder of workouts (60 logged, so the 50 is earned and the 100 is not). */





























  /* ── EVERY BADGE IS ONE OF SIX TIERS, BY HOW HARD IT IS, AND FOUR BADGES ARE FOR BEHAVIOUR. Tiers: common, uncommon, rare, epic, legendary, mythic, each one colour; only the mythic moves. The tier comes from the effort in weeks of steady training, with a streak counted far heavier because one miss starts it again: a 4-week streak is epic, a 12-week one legendary, a million kg moved legendary. The retired ones are not offered. The four behaviour badges cannot be farmed by doing more of the same: Best Week, Plateau Breaker, The Climb, Back to Form. Each is read off the log and each is proved both ways, earned and not. */





































































































  /* ── A BADGE'S NAME WEARS ITS TIER. The title under an earned badge is drawn in the colour of its tier (grey, green, blue, violet, gold, pink), one set for the dark page and a deeper set for the light one, each past 4.5:1 on its own page; an unearned badge's name stays plain. The detail screen keeps the tier too: the name, the pill, and a wash of the tier's colour behind the badge. Read off the real shelf, in both themes. */

































  /* ── LEVELS AND XP. XP is worked out from the log, never stored, so a level can never drift from the record and anyone already on the app has the level their history earns. It rewards showing up (a workout, a new best up to three a workout, a week on goal) and winning (a week finished ahead of friends). Two boosts amplify a week's XP and both are capped: weeks on goal in a row add 10% each up to double, weeks ahead of friends in a row add 5% each up to a quarter. A week that is not kept starts the run again. The level shows on Home, beside each name on the friends board, and on a friend's page; the first time on a phone it is taken as it stands with no banner, and after that one banner a level. */































































































































  /* ── THE FRIENDS ROWS ON A SMALL PHONE: "Training now" shared a column with the badges and broke over four lines */







































  /* ── FRIENDS IS A CARD A PERSON, on request, with this week as seven bars in place of thirty days. A phone's thirty days end on the day it SENT them, so each is checked against a record sent today, on Monday and last week ── */





















  /* ── ONE MESSAGE AT A TIME from the top: training with a friend says several things close together, and they lay on top of each other */





































  /* ── AN EARNED COLOUR IS PLAIN: its blend was painted over every button and pressed choice, with a grey streak through the middle. It is on the swatch and the name, and nowhere else */
  {
    const run = async (mode) => {
      const c = await browser.newContext({ ...PHONE, colorScheme: mode, serviceWorkers: 'block' });
      await c.addInitScript(`try { window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; window.__lfNoXmas = 1; localStorage.setItem('lift.mode.v1', '${mode}'); localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' }))}); } catch (e) {}`);
      await c.route((u) => !/^(localhost|127\.0\.0\.1)$/.test(u.hostname), (r) => r.fulfill({ status: 503, body: '{}' }));
      const p = await c.newPage(); p.on('pageerror', (e) => errors.push('plain colours: ' + e.message));
      await p.route((u) => /^(localhost|127\.0\.0\.1)$/.test(u.hostname) && /\/lift\/(index\.html)?$/.test(u.pathname), async (r) => { const q = await r.fetch(); let b = await q.text(); const i = b.lastIndexOf('})();'); b = b.slice(0, i) + 'window.__pc = { THEMES, OWNER_TH, lfAccentSet, lfRender, lfAccOn, lfNameOn, lfStart, lfLum, lfRgb, lfPaintSession, get act() { return act; } };' + b.slice(i); r.fulfill({ response: q, body: b }); });
      await p.goto(BASE + '/lift/'); await p.waitForTimeout(900);
      const out = await p.evaluate(async () => {
        const T = __pc, wait = (n) => new Promise((r) => setTimeout(r, n)), bad = [], low = []; let n = 0, seen = 0;
        T.lfStart(null); await wait(300); T.lfRender();
        /* a pressed choice fades to its colour: read where it lands */
        const still = document.createElement('style'); still.textContent = '* { transition: none !important; }'; document.head.appendChild(still);
        const box = document.createElement('div'); document.body.appendChild(box);
        box.innerHTML = '<button class="lf-feel-b" aria-pressed="true"><i></i></button><button class="lf-btn is-log">Save</button><div class="lf-set is-done"><button class="lf-chk"><span></span></button></div><div class="lf-glow"></div><div class="lf-vr is-met"><i><b></b></i></div><span class="lf-wh-cap">x</span><div class="lf-cell is-now">1</div><div class="lf-ss-rest is-ready"><b class="lf-rs-c">1</b></div>';
        const app0 = getComputedStyle(document.documentElement).getPropertyValue('--log').trim();
        const sheet = document.createElement('div'); sheet.innerHTML = '<button class="lf-feel-b" aria-pressed="true"><i></i></button>'; document.body.appendChild(sheet);
        for (let i = 0; i < T.THEMES.length; i++) {
          T.lfAccentSet(1200 + i); if (getComputedStyle(document.documentElement).getPropertyValue('--log').trim() !== app0) bad.push(T.THEMES[i].n + ' moved the app'); T.lfAccOn(box, 1200 + i); T.lfAccOn(sheet, 1200 + i); n++;
          const th = T.THEMES[i], root = getComputedStyle(sheet), rgb = 'rgb(' + T.lfRgb(th.c).join(', ') + ')';
          if (root.getPropertyValue('--log').trim() !== th.c) bad.push(th.n + ' not worn');
          [...document.querySelectorAll('body *')].forEach((e) => { if (e.closest('.lf-ng, #lfThemes, .lf-em, canvas')) return; const g = getComputedStyle(e).backgroundImage; seen++; if (e.closest('div') && (box.contains(e) || sheet.contains(e)) && /gradient/.test(g) && !e.matches('.lf-glow')) bad.push(th.n + ' ' + e.className); });
          [box, sheet].forEach((b) => { const bg = getComputedStyle(b.querySelector('.lf-feel-b i')); if (bg.backgroundColor !== rgb || bg.backgroundImage !== 'none') bad.push(th.n + ' choice ' + bg.backgroundColor); });
          const on = root.getPropertyValue('--on-log').trim(), a = T.lfLum(T.lfRgb(th.c)), b = T.lfLum(T.lfRgb(on)), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); if (k < 4.4) low.push(th.n + ' ' + k.toFixed(2));
        }
        const nm = document.createElement('b'); nm.textContent = 'Sam'; document.body.appendChild(nm); T.lfNameOn(nm, { ac: 1203 });
        return { n, seen, bad: bad.slice(0, 8), nb: bad.length, low, name: /gradient/.test(getComputedStyle(nm).backgroundImage), svg: document.querySelectorAll('#lfAccG, #lfAccGF').length };
      });
      await c.close(); return out;
    };
    const pc = await Promise.all(['dark', 'light'].map(run));
    ok('every earned colour is one plain colour on the buttons, the ticks, the bars and the pressed choices of the page that wears it, and never moves the app\'s own, light and dark', pc.every((x) => x.n >= 20 && x.seen > 500 && !x.nb && !x.svg), pc);
    ok('what is written on it reads: at least 4.4 to 1 on every one of them', pc.every((x) => !x.low.length), pc.map((x) => x.low));
    ok('and the blend is still on a name', pc.every((x) => x.name), pc.map((x) => x.name));
  }
  /* ── TWO THINGS IN THE RIGHT COLOUR: a freeze on the Friends list, and the Progress bar under Solvas ── */

























  /* ── EVERY SCREEN ON EVERY IPHONE: found by walking the whole app at thirteen sizes. Each check is a thing that was drawn over another, cut, or broken in two on a small one ── */






















































  /* ── THE APP COLOUR AND ICON, AND THE PROFILE COLOUR: seven colours dress the app and its icon and are never sent; one bar of hues is what friends see and touches nothing in the app ── */



















































































  /* ── A WORKOUT KEEPS WHAT YOU DID: found by running whole workouts by hand. Every one of these lost something, or put it back wrong. */















































































































  /* ── THE CYCLE SCREENS AGREE: one record, read the same way on every screen of it. The predictions were right; the history, the ring and the words beside them were not always. */

































































  /* ── AROUND A WORKOUT: splits, the library, the plans and the week, found by going through them by hand */


















































































































  /* ── EVERY LOG HAS ITS OWN ADVICE: 355 different days once got 18 answers between them, heavy flow read the same whatever came with it, and spotting said nothing */





































































  /* ── A DAY TO REST ON: heavy flow with something else rough is a day the coach says to rest, and says as plainly that you can still train. Offered, never taken. */




































  /* ── PASTE ANYTHING: the AI returns names and figures; the library, the gaps and every number shown are the app's own */
  {
    const D0 = Date.UTC(2026, 9, 28), hist = []; for (let i = 40, n = 0; i > 0; i -= 2, n++) { const d = new Date(D0 - i * 864e5).toISOString().slice(0, 10), s0 = new Date(d + 'T07:00').getTime(); hist.push({ id: 'h' + i, d, s: s0, e: s0 + 33e5, n: n % 2 ? 'Pull' : 'Push', x: n % 2 ? [{ id: 'bbrow', n: 'Barbell rows', sets: [{ w: 60, r: 8 }, { w: 60, r: 8 }] }] : [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: 80, r: 6 }, { w: 80, r: 6 }] }] }); }
    const go = async (reply, o = {}) => {
      const cx = await browser.newContext({ viewport: { width: o.w || 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'en-GB' }), sent = [];
      await cx.route((u) => !/^http:\/\/127\.0\.0\.1/.test(u.href) && !/^(data|blob):/.test(u.href), (r) => r.abort());
      await cx.route('**/v1/ai/*', async (r) => { const b = JSON.parse(r.request().postData()); sent.push([r.request().url().split('/').pop(), b]); const v = reply(b); await r.fulfill({ status: v.s || 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(v.s ? { error: v.e } : { f: v }) }); });
      await cx.addInitScript(freeze('2026-10-28T18:10:00'));
      await cx.addInitScript((v) => { window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; window.__lfNoXmas = 1; if (v.ok) localStorage.setItem('lift.ai.v2', v.ok); if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', JSON.stringify(Object.assign({ unit: 'kg', goal: 4, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo: v.wo }, v.seed))); }, { ok: o.ok || '', wo: o.wo || hist, seed: o.seed || {} });
      const p = await cx.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', (e) => errors.push(String(e))); await p.goto(BASE + '/lift/'); await p.waitForTimeout(800); await p.click('.lf-bar [data-v="lib"]'); await p.waitForTimeout(300);
      return { p, sent, cx, st: () => p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1'))), txt: (q) => p.evaluate((x) => [...document.querySelectorAll(x)].map((y) => y.textContent), q) };
    };
    const PLAN = { kind: 'plan', when: '', unit: '', days: [{ day: 'mon', name: 'Push', ex: [{ name: 'Bench press', said: 'bench', sets: 4, lo: 6, hi: 8 }, { name: 'Cable fly', said: 'some flys', sets: 0, lo: 0, hi: 0 }] }, { day: 'wed', name: '', ex: [{ name: 'Back squat', said: 'squat', sets: 5, lo: 5, hi: 5 }, { name: 'Zottman spider thing', said: 'zotts', sets: 3, lo: 12, hi: 12 }] }] };
    const MSG = 'hey mate heres next block\nmon push - bench 4 sets of 6-8ish then some flys\nweds legs!! squat 5x5, zotts 3x12\nrest 2-3 min on the big ones';
    const a = await go((b) => PLAN); await a.p.click('#lfNewSplit'); await a.p.waitForTimeout(400); await a.p.click('.ai-seg [data-t="paste"]');
    await a.p.fill('#lfSpPaste', 'Monday\nBench press 4x8\nOverhead press 3x10'); await a.p.waitForTimeout(500);
    ok('a plain list is still read at once, by the app, with nothing sent', await a.p.locator('.lf-sp-day').count() === 1 && !(await a.p.$('#lfRdGo')) && a.sent.length === 0);
    await a.p.fill('#lfSpPaste', ''); await a.p.waitForTimeout(400); await a.p.evaluate(() => { const b = document.querySelector('.lf-sp-rm'); if (b) b.click(); }); await a.p.fill('#lfSpPaste', MSG); await a.p.waitForTimeout(500);
    ok('a message waits for Read it instead of guessing', await a.p.isVisible('#lfRdGo') && await a.p.locator('.lf-sp-day').count() === 0 && a.sent.length === 0);
    { const e = await go((b) => PLAN), pg = e.p; await pg.click('#lfNewSplit'); await pg.waitForTimeout(400); await pg.click('.ai-seg [data-t="paste"]'); await pg.waitForTimeout(200);
      const bare = await pg.evaluate(() => [document.getElementById('lfSpPaste').placeholder, document.getElementById('lfSpN').hidden, document.getElementById('lfSpAddDay').hidden].join());
      await pg.evaluate(() => { const x = document.getElementById('lfSpPaste'); x.focus(); x.dispatchEvent(new ClipboardEvent('paste', { bubbles: true })); document.execCommand('insertText', false, 'Monday Push\nBench press 4x8\nOverhead press 3x10\nThursday Legs\nBack squat 4x6'); }); await pg.waitForSelector('#lfRd .ai-dh');
      const w = await e.txt('#lfRd .ai-dh b'), m = await e.txt('#lfRd .ai-dh em'), nm = await pg.inputValue('#lfSpN'), off = await pg.locator('#lfRd .ai-off button').count(), bar = await pg.evaluate(() => { const k = document.querySelector('#lfRd .ai-k'), q = document.createElement('i'); q.style.background = 'var(--log)'; document.querySelector('#lfRd').appendChild(q); const same = getComputedStyle(k).backgroundColor === getComputedStyle(q).backgroundColor; q.remove(); return same && k.getBoundingClientRect().width === 5; });
      ok('the Paste tab is only the box until something is in it', bare === 'Paste it here,true,true', bare);
      ok('a pasted list opens as the whole week, the way Describe shows one: a bar in the app colour, what each day trains, and the days off quiet', w.join() === 'Push,Rest,Rest,Legs,Rest,Rest,Rest' && /^Chest, shoulders$|^Shoulders, chest$/.test(m[0]) && m[1] === 'Day off' && off === 0 && nm === '2-day split' && bar && e.sent.length === 0, { w, m, nm, bar });
      await e.cx.close(); }
    await a.p.click('#lfRdGo'); await a.p.waitForTimeout(400); const ask = await a.txt('#lfAiAsk .lf-su-r'); await a.p.click('#lfAiAsk .lf-su-go'); await a.p.waitForSelector('#lfRd .ai-dh'); await a.p.waitForTimeout(300);
    ok('it says what is sent first, once', ask.length === 3 && /type or paste/.test(ask[0]) && /^The split or workout on screen/.test(ask[1]) && /name.*Never/.test(ask[2]) && a.sent.length === 1 && a.sent[0][0] === 'read' && /some flys/.test(a.sent[0][1].t), ask);
    const dh = await a.txt('#lfRd .ai-dh b'), dw = await a.txt('#lfRd .ai-dh u'), shut = await a.p.locator('#lfRd [aria-expanded="true"]').count(); await a.p.click('#lfRd button.ai-dh >> nth=0'); await a.p.waitForTimeout(150); const r1 = await a.txt('#lfRd .ai-d:not(.ai-fl) .ai-r'), fl = await a.txt('#lfRd .ai-fl .ai-r');
    ok('it becomes days on their weekdays, matched to the library, with the figures as they were written', dh[0] === 'Push' && dw.join() === 'Mon,Tue,Wed,Thu,Fri,Sat,Sun' && dh[1] === 'Rest' && dh[2] !== 'Rest' && dh.length === 7 && /Barbell bench press4 \u00d7 6\u20138/.test(r1[0]), [dh, r1]); ok('every day starts shut, so the whole week is seen at once', shut === 0, shut);
    ok('and what was left out is filled in and says so', fl.length === 1 && /\u201csome flys\u201d.*3.\u00d7.10\u201315/.test(fl[0]), fl);
    await a.p.click('#lfRd button.ai-dh >> nth=1'); await a.p.waitForTimeout(200); const no = await a.txt('#lfRd .ai-r.is-no'); await a.p.click('#lfSpSave'); await a.p.waitForTimeout(500);
    ok('an exercise it does not know is not dropped in silence', no.length === 1 && /Zottman spider thing.*Choose/.test(no[0]) && /1 exercise is not matched/.test(await a.p.evaluate(() => document.body.innerText)), no);
    await a.cx.close();
    const f = await go(() => ({ s: 429, e: 'day' }), { ok: '1' }); await f.p.click('#lfNewSplit'); await f.p.waitForTimeout(400); await f.p.click('.ai-seg [data-t="paste"]'); await f.p.fill('#lfSpPaste', MSG); await f.p.waitForTimeout(500); await f.p.click('#lfRdGo'); await f.p.waitForSelector('#lfRdWhy:not([hidden])'); await f.p.waitForTimeout(200);
    ok('with the free AI used up it says so, and still gives what the list reader finds', /used up for today/.test(await f.p.textContent('#lfRdWhy')) && await f.p.isVisible('#lfRdWhy') && await f.p.locator('.lf-sp-day').count() >= 1); await f.cx.close();
    const DONE = { kind: 'done', when: 'yesterday', unit: 'lb', days: [{ day: '', name: 'Push', ex: [{ name: 'Bench press', said: 'bench', did: [{ w: 180, r: 8, n: 2 }, { w: 180, r: 6, n: 1 }] }, { name: 'Lateral raise', said: 'lat raises', did: [{ w: 25, r: 15, n: 3 }] }] }] };
    const d = await go(() => DONE, { ok: '1' }); await d.p.click('#lfPasteOpen'); await d.p.waitForTimeout(400); await d.p.click('.ai-seg [data-t="paste"]'); await d.p.fill('#lfPaT', 'Cable curl 3x10-12\nRope pushdown 3x12'); const plain = await d.p.textContent('#lfPaGo'); await d.p.fill('#lfPaT', 'yday push. bench 180lb 8 8 6, lat raises 25s 3x15'); const need = await d.p.textContent('#lfPaGo');
    await d.p.click('#lfPaGo'); await d.p.waitForSelector('.lf-sheet .ai-r'); await d.p.waitForTimeout(200); const rows = await d.txt('.lf-sheet .ai-r'), btn = await d.p.textContent('.lf-sheet .lf-sh-ft .is-ink'), n0 = (await d.st()).wo.length; await d.p.click('.lf-sheet .lf-sh-ft .is-ink'); await d.p.waitForTimeout(700); const s1 = await d.st(), w = s1.wo.filter((x) => x.d === '2026-10-27')[0];
    ok('a session already done is read as one, a plain list is not', plain === 'Use for today' && need === 'Read it' && btn === 'Add to yesterday' && /81\.6 \u00d7 8, 8, 6/.test(rows[0]), [plain, need, btn, rows]);
    ok('and it goes into the history on its own day, pounds turned into kilos', s1.wo.length === n0 + 1 && w && w.n === 'Push' && w.x[0].id === 'bench' && w.x[0].sets.length === 3 && Math.abs(w.x[0].sets[0].w - 81.65) < .02 && w.x[1].sets.length === 3 && !s1.rd['2026-10-27'], w);
    await d.p.click('.lf-toast button'); await d.p.waitForTimeout(400); ok('Undo takes it out again', (await d.st()).wo.length === n0 && !(await d.st()).wo.some((x) => x.d === '2026-10-27')); await d.cx.close();
    /* WORKOUT FOR THE DAY, DESCRIBED: the AI reads what was asked for and the app builds one workout from the library, for today and nothing else */
    let df = { focus: ['chest', 'triceps'], minutes: 45, kit: 'dumbbells', avoid: ['shoulder'] }; const dy = await go(() => df), q = dy.p, rows2 = () => dy.txt('#lfDayAi .ai-r span');
    await q.click('#lfPasteOpen'); await q.waitForTimeout(400); const seg = await dy.txt('.lf-sheet .ai-seg button'), off = await q.isDisabled('#lfAiGo'); await q.fill('#lfAiT', 'chest and triceps, 45 min, dumbbells, sore shoulder'); await q.click('#lfAiGo'); await q.waitForTimeout(400); const none0 = dy.sent.length; await q.click('#lfAiAsk .lf-su-go'); await q.waitForSelector('#lfDayAi .ai-r'); await q.waitForTimeout(200);
    const l1 = await rows2(), hd = await dy.txt('#lfDayAi .ai-dh b'), pl1 = await dy.txt('#lfDayAi .ai-p span'), ttl = await q.textContent('.lf-sheet .lf-sh-hd h2');
    ok('Workout for the day has Describe and Paste, asks before anything is sent, and builds one day of what was asked for: the muscles, the kit, the time, and nothing that hurts', seg.join() === 'Describe,Paste' && off && none0 === 0 && dy.sent[0][0] === 'split' && dy.sent[0][1].day === 1 && hd.join() === 'Chest and triceps' && ttl === 'Your workout' && l1.length >= 4 && l1.every((x) => /dumbbell|kickback/i.test(x)) && !l1.some((x) => /overhead|shoulder press|\bdips?\b/i.test(x)) && pl1.includes('45 min') && pl1.includes('Dumbbells') && pl1[0] === l1.length + ' exercises', { seg, hd, l1, pl1, ttl });
    df = Object.assign({}, df, { minutes: 30 }); await q.fill('#lfAiC', 'make it shorter'); await q.press('#lfAiC', 'Enter'); await q.waitForSelector('#lfDayAi .ai-n'); const l2 = await rows2(), nt = await q.textContent('#lfDayAi .ai-n p'), wasF = dy.sent[1][1].was; await q.click('#lfDayAi .ai-n button'); await q.waitForTimeout(200); const l3 = await rows2();
    ok('a change is asked for with what the day is for still in it, says what it did without a weekday, and Undo puts it back', l2.length < l1.length && wasF.focus.join() === 'chest,triceps' && !('today' in wasF) && !('mus' in wasF) && / came out\.$/.test(nt) && !/day:/i.test(nt) && l3.join() === l1.join(), { l2, nt, wasF });
    const prog0 = (await dy.st()).prog; await q.click('#lfDayGo'); await q.waitForTimeout(500); const sd = await dy.st();
    ok('Use for today makes it today\u2019s workout and leaves the split alone', sd.tdy && sd.tdy.d === '2026-10-28' && sd.tdy.rt.n === 'Chest and triceps' && sd.tdy.rt.ex.length === l1.length && sd.tdy.rt.ex.every((x) => sd.tdy.rt.tg[x]) && sd.pick.id === 'tdy' && sd.prog === prog0, sd.tdy); await dy.cx.close();
    /* WHAT THE REAL AI SENT BACK FOR THESE WORDS, tried on it: facts dropped, muscles added, a sore back nobody has. The day still has to be the one asked for */
    const dayFor = async (words, back, chg) => { let nx = back; const z = await go(() => nx, { ok: '1' }); await z.p.click('#lfPasteOpen'); await z.p.waitForTimeout(400); await z.p.fill('#lfAiT', words); await z.p.click('#lfAiGo'); await z.p.waitForSelector('#lfDayAi .ai-r'); const read = async () => ({ n: (await z.txt('#lfDayAi .ai-dh b')).join(), ex: await z.txt('#lfDayAi .ai-r span'), pl: await z.txt('#lfDayAi .ai-p span') }); let o = await read(); if (chg) { nx = chg[1]; await z.p.fill('#lfAiC', chg[0]); await z.p.press('#lfAiC', 'Enter'); await z.p.waitForSelector('#lfDayAi .ai-n'); o = await read(); } await z.cx.close(); return o; };
    const LEG = /squat|leg |lunge|deadlift|hip thrust|calf/i, all9 = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads', 'hamstrings', 'glutes', 'calves'];
    const [nl, bk2, pj, xl, fuB, fb, ab] = await few([() => dayFor('no legs today, 40 min', { minutes: 40, goal: 'fitness', avoid: ['back'] }), () => dayFor('first day back at the gym, take it easy, 30 min', { minutes: 30 }), () => dayFor('push day', { focus: ['chest', 'hamstrings', 'triceps', 'shoulders', 'biceps', 'back'] }), () => dayFor('everything except legs', { focus: ['chest', 'hamstrings', 'glutes', 'calves', 'back', 'shoulders', 'biceps', 'triceps'] }), () => dayFor('full body but more chest', { focus: ['chest'] }), () => dayFor('chest and triceps, 45 min', { focus: ['chest', 'triceps'], minutes: 45 }, ['make it full body', { days: 1, minutes: 45, kit: 'gym', focus: all9 }]), () => dayFor('chest and triceps, 45 min', { focus: ['chest', 'triceps'], minutes: 45 }, ['add abs', { days: 1, minutes: 45 }])]);
    ok('no legs is a day without legs, with no sore back made up', nl.ex.length > 3 && !nl.ex.some((x) => LEG.test(x)) && !nl.pl.some((x) => /Easy on|Fitness/.test(x)) && nl.pl.includes('40 min'), nl);
    ok('and so is everything except legs', xl.ex.length > 3 && !xl.ex.some((x) => LEG.test(x)), xl);
    ok('being back at the gym is not a back day', bk2.n === 'Full body', bk2);
    ok('a push day is a push day whatever muscles the AI adds to it', pj.n === 'Push' && !pj.ex.some((x) => LEG.test(x) || /row|pull-?up|pulldown|(?<!leg )curl/i.test(x)), pj);
    ok('full body with more chest is a full body day, and so is one changed to it, by a short name', fuB.n === 'Full body' && fuB.ex.some((x) => LEG.test(x)) && fb.n === 'Full body' && fb.ex.some((x) => LEG.test(x)), [fuB, fb]);
    const qa = await dayFor('quick arms and abs at home with dumbbells, dodgy elbow', { minutes: 30, kit: 'dumbbells', avoid: ['elbow'], focus: ['abs', 'biceps', 'triceps'] });
    ok('a short arms and abs day still has the abs', qa.n === 'Arms and abs' && qa.ex.some((x) => /plank|crunch|leg raise|dead bug/i.test(x)), qa);
    const qk = await dayFor('quick arms and abs at home with dumbbells', { kit: 'dumbbells', focus: ['abs', 'biceps', 'triceps'] }); ok('quick is half an hour when the AI gives no time', qk.pl.includes('30 min'), qk);
    ok('add abs keeps the chest and triceps', /Chest/.test(ab.n) && /triceps/i.test(ab.n) && /abs/i.test(ab.n), ab);
    /* a coach's message, answered "none" by the real AI five times out of five */
    const tm = await go(() => ({ kind: 'none', when: '', unit: '', days: [] }), { ok: '1' }); await tm.p.click('#lfPasteOpen'); await tm.p.waitForTimeout(400); await tm.p.click('.ai-seg [data-t="paste"]'); await tm.p.fill('#lfPaT', 'Hey mate, monday do some squats 4x6-8 and RDLs 3x10, then lat raises till they burn. Thursday bench 5x5 and rows each arm'); await tm.p.click('#lfPaGo'); await tm.p.waitForTimeout(700); const tmt = await tm.p.evaluate(() => [...document.querySelectorAll('.lf-sheet')].pop().innerText), tmn = tm.sent.length; await tm.cx.close();
    ok('a message from a coach is read even when the AI says there is nothing in it', tmn === 1 && /squat/i.test(tmt) && /Romanian deadlift/.test(tmt) && /Lateral raises/.test(tmt) && /4 \u00d7 6/.test(tmt) && !/No exercises found/.test(tmt), tmt);
    df = {}; const pu = await go(() => df, { ok: '1', w: 320 }); await pu.p.click('#lfPasteOpen'); await pu.p.waitForTimeout(400); await pu.p.fill('#lfAiT', 'push day please'); await pu.p.click('#lfAiGo'); await pu.p.waitForSelector('#lfDayAi .ai-r'); const pd = await pu.txt('#lfDayAi .ai-dh b'), wide = await pu.p.evaluate(() => [...document.querySelectorAll('.lf-sheet *')].filter((x) => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).length); await pu.cx.close();
    ok('push day is a push day even when the AI leaves it out, and it all fits a small phone', pd.join() === 'Push' && wide === 0, { pd, wide });
    const pk = await go(() => ({ s: 429, e: 'day' }), { ok: '1' }); await pk.p.click('#lfPasteOpen'); await pk.p.waitForTimeout(400); await pk.p.fill('#lfAiT', 'legs'); await pk.p.click('#lfAiGo'); await pk.p.waitForSelector('.ai-ch'); const pw = (await pk.txt('#lfDayAi .ai-l'))[0], pg2 = await pk.txt('#lfDayAi .lf-flab'); await pk.p.click('.ai-ch [data-k="legs"]'); await pk.p.click('.ai-ch [data-k="bodyweight"]'); await pk.p.click('#lfAiGo'); await pk.p.waitForSelector('#lfDayAi .ai-r'); const lg = await pk.txt('#lfDayAi .ai-dh b'), lr = await pk.txt('#lfDayAi .ai-r span'); await pk.cx.close();
    ok('with no AI left the same workout can be picked by hand', /used up for today/.test(pw) && pg2[0] === 'What to train' && lg.join() === 'Legs' && lr.length >= 3 && !lr.some((x) => /dumbbell|barbell|machine|cable/i.test(x)), { pw, pg2, lg, lr });
    /* ASK YOUR COACH IS GONE, on request: not in Quick actions with a history to go on, and tracking a cycle adds nothing to what is said to be sent */
    const cyc = { sex: 'f', cy: { on: 1, cl: 28, pl: 5, d: { '2026-10-27': 2, '2026-10-28': 2 }, sx: { '2026-10-28': ['cramps'] }, op: '2026-10-27' } }, y = await go(() => PLAN, { seed: cyc });
    const gone = await y.p.evaluate(() => [document.querySelectorAll('#lfPasteOpen').length, document.querySelectorAll('#lfCoachOpen').length, /ask your coach/i.test(document.body.textContent)].join());
    await y.p.click('#lfNewSplit'); await y.p.waitForTimeout(400); await y.p.click('.ai-seg [data-t="paste"]'); await y.p.fill('#lfSpPaste', MSG); await y.p.waitForTimeout(500); await y.p.click('#lfRdGo'); await y.p.waitForTimeout(400); const yr = await y.txt('#lfAiAsk .lf-su-r'); await y.p.click('#lfAiAsk .lf-su-go'); await y.p.waitForSelector('#lfRd .ai-dh');
    ok('Ask your coach is gone, and with a cycle tracked nothing about it is sent or asked for', gone === '1,0,false' && yr.length === 3 && !yr.some((x) => /cycle/i.test(x)) && !/cycle|cramps/i.test(JSON.stringify(y.sent)), { gone, yr }); await y.cx.close();
  }

  /* ── A WEEK IS JUDGED BY THE GOAL IT HAD, everywhere it is drawn: three weeks of three days on a goal of three, and then the goal goes to five ── */














  /* ── A TAB SLIDING IN NEVER MAKES THE PAGE WIDER: read every frame of the change, on every tab to the right ── */







  /* ── ADD CARDIO OPENS AT THE FOOT OF THE WORKOUT, under the rest bar, and is brought up to where it can be pressed ── */









  /* ── WHAT FINISHING PROMISES IS WHAT THE NEXT SESSION ASKS FOR: the same weight, reps and number of sets, at every volume ── */
















  /* ── TWO TABS, ONE RECORD: a save in one never writes its old copy over what the other logged, changed or deleted ── */




























  /* ── THE SAME WORKOUT, UP IN TWO TABS and finished in both, is one workout: the fuller of the two ── */














  /* ── PREVIOUS WORKOUTS, opened and closed again and again, lets each list go ── */












  /* ── A TIME IS WRITTEN ONE WAY: a phone set to the 24-hour clock read 17:00 in the week and the month, and 5:00 pm for the same workout everywhere else ── */












  /* ── LAST TIME IS READ WHOLE on the narrowest phone: its weight and its reps ── */
  {
    const got = [];
    for (const w of [82.5, 182.5]) {
      const { c, page } = await open({ rt: [{ id: 'r1', n: 'Press', sp: '', ex: ['bench'], tg: { bench: [2, 8, 12] } }], pick: { d: '2026-10-30', id: 'r1' }, wo: [{ id: 'a', d: '2026-10-26', s: 1, e: 2, n: 'Press', rt: 'r1', x: [{ id: 'bench', n: 'Bench press', sets: [{ w, r: 10 }, { w, r: 12 }] }] }] }, null, { viewport: { width: 320, height: 640 } });
      await page.click('#lfGo'); await settle(page); await page.click('.lf-session .lf-aim'); await settle(page);
      got.push(...await page.evaluate(() => { const fits = (e, t, pad) => { const s = document.createElement('span'); s.style.cssText = 'position:absolute;white-space:nowrap;font:' + getComputedStyle(e).font + ';letter-spacing:' + getComputedStyle(e).letterSpacing; s.textContent = t; document.body.appendChild(s); const w = s.getBoundingClientRect().width; s.remove(); return [t, Math.round(w), e.clientWidth, w <= e.clientWidth - pad]; }; return [...document.querySelectorAll('.lf-session .lf-prev')].map((e) => { const r = document.createRange(); r.selectNodeContents(e); const w = r.getBoundingClientRect().width; return [e.textContent, Math.round(w), e.clientWidth, w <= e.clientWidth + .5]; }).concat([...document.querySelectorAll('.lf-session .lf-set input')].map((e) => fits(e, e.value, 6))); }));
      await c.close();
    }
    ok('82.5×10 and 182.5×12 are not cut in the last-time column at 320, and what you type still has room beside them', got.length === 12 && got.every((g) => g[3]), got);
  }

  /* ── A NAME TYPED IN EDIT WORKOUT is the name after the next open: the box stops where the record does ── */









  /* ── A FRIEND WITH A LONG NAME: their page is as wide as the screen, and the name ends in an ellipsis ── */














  /* ── A TITLE AND A FLAIR YOU CHOSE ARE KEPT, whatever their id is called, and so is the refusal of anything that is not one ── */






  /* ── TWO SETS SWIPED AWAY ONE AFTER THE OTHER: the two that were swiped go, whatever the first did to the places of the rest ── */



















  /* ── A PHONE WITH NO ROOM LEFT never costs a workout: Finish lets go of it only once it is on the record ── */






















  /* ── LEAVING WHILE IT READS: an answer that comes after you went to make it another way changes nothing ── */























  /* ── FRIENDS COUNTS DAYS, as Home does: two workouts on one day are one day toward a goal, yours and theirs ── */















  /* ── RESTORE TAKES A SOLVA BACKUP AND NOTHING ELSE, however old it is or damaged in places ── */

















  /* ── A DOUBLE TAP ON REMOVE takes one split, not the next one as well ── */
  {
    const { c, page } = await open({});
    const list = () => page.evaluate(() => [...document.querySelectorAll('.lf-pgl .lf-card:not(.is-gone) .lf-li')].map((e) => e.dataset.p));
    const rmAt = async () => { await page.locator('.lf-pgl .lf-li').first().click(); await page.waitForTimeout(400); const q = await page.locator('#lfExMenu [data-a="rm"]').boundingBox(); return [q.x + q.width / 2, q.y + q.height / 2]; };
    await page.click('.lf-bar [data-v="lib"]'); await settle(page); await page.click('#lfProgMg'); await settle(page); await page.waitForTimeout(400);
    const a = await list(), [x, y] = await rmAt();
    await page.mouse.click(x, y); await page.waitForTimeout(350); await page.mouse.click(x, y); await page.waitForTimeout(600); const l1 = await list(), shut = await page.locator('#lfExMenu:not(.is-out)').count();
    await page.waitForTimeout(300); const [x2, y2] = await rmAt(); await page.mouse.click(x2, y2); await page.waitForTimeout(600); const l2 = await list();
    ok('one split goes and no menu opens under the second tap, and the next one can be removed a moment later', shut === 0 && l1.join() === a.slice(1).join() && l2.join() === a.slice(2).join(), [a, l1, l2]);
    await c.close();
    const o = await open({ prog: 'ugood1', pg: [{ id: 'ugood1', n: 'Mine', d: [{ id: 'ugood1-1', w: 1, n: 'Mon', sp: '', x: [['bench', 3, 8, 10]], ss: [] }] }] });
    await o.page.click('.lf-bar [data-v="lib"]'); await settle(o.page); await o.page.click('#lfProgMg'); await settle(o.page);
    await o.page.evaluate(async () => { const w = (n) => new Promise((r) => setTimeout(r, n)); document.querySelector('.lf-pgl [data-p="ugood1"]').click(); await w(400); document.querySelector('#lfExMenu [data-a="rm"]').click(); await w(350); document.querySelector('.lf-pgl .lf-li').click(); }); await settle(o.page);
    await o.page.click('.lf-toast button'); await settle(o.page); const back = await o.page.evaluate(() => { const s = JSON.parse(localStorage.getItem('lift.v1')); return [s.pg && s.pg.length, s.prog, (s.hp || []).length].join(); });
    ok('and Undo after a double tap brings your own split back', back === '1,ugood1,0', back);
    await o.c.close();
  }

  /* ── HOLDS, ASSISTED LIFTS AND BADGE GOALS: seconds run past fifty, help is not weight, and a badge is the same in either unit ── */







































  /* ── INTERTWINED ── a one of one, opened by a code: on no shelf until it is won, given to the first phone that uses it, and two koi that wind round each other without ever going through one another */








































  ok('no page errors', errors.length === 0, errors.slice(0, 3));
  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
