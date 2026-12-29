/* TUTORIALS: icons on a card in the middle, and a guide each on a card of the same size. Every step is let play right through, so a button that is moved or renamed leaves a finger with nothing to press and fails here. */
const { chromium, chrome, BASE } = require('./lib.js');
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log(`  \x1b[32m✓\x1b[0m ${n}`); } else { fail++; console.log(`  \x1b[31m✗ FAIL\x1b[0m ${n}`, x === undefined ? '' : '→ ' + JSON.stringify(x)); } };
(async () => {
  const b = await chromium.launch({ executablePath: chrome(), args: ['--no-sandbox'] }), errors = [];
  const wo = Array.from({ length: 12 }, (_, i) => ({ id: 'w' + i, d: new Date(Date.UTC(2026, 9, 27 - i * 3)).toISOString().slice(0, 10), s: 1, e: 3600001, n: 'Push', rt: null, x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: 60, r: 8 }, { w: 60, r: 8 }] }] }));
  const rec = { unit: 'kg', goal: 4, sex: 'm', tour: true, setup: true, prog: 'ppl', wkSum: '9999-12-31', wkDone: '9999-12-31', wo };
  const open = async (o = {}) => {
    const c = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, isMobile: true, hasTouch: true, locale: 'en-GB', colorScheme: 'dark', reducedMotion: o.still ? 'reduce' : 'no-preference' }); await c.addInitScript('window.__lfCalm = 1');
    await c.addInitScript(([r, mode]) => {
      const R = Date, off = new R(2026, 9, 28, 18, 40).getTime() - R.now(); window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [R.now() + off])); } static now() { return R.now() + off; } };
      window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; window.__lfNoXmas = 1; window.__tuMiss = [];
      new MutationObserver(() => { const v = document.querySelector('.lf-cv'); if (v) v.querySelector('.lf-cv-x').click(); }).observe(document, { childList: true, subtree: true });
      if (!localStorage.getItem('lift.v1')) { localStorage.setItem('lift.mode.v1', mode); localStorage.setItem('lift.v1', r); }
    }, [JSON.stringify(Object.assign({}, rec, o.rec)), o.mode || 'dark']);
    await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => errors.push(String(e))); await p.goto(`${BASE}/lift/`); await p.waitForTimeout(1200);
    await p.click('.lf-bar [data-v="you"]'); await p.waitForTimeout(500); await p.click('#lfTut'); await p.waitForTimeout(700); return { c, p };
  };
  /* once the card has finished coming up: on a busy machine it can still be on its way */
  const box = (p) => p.evaluate(async () => { const f = () => new Promise((r) => requestAnimationFrame(r)); await f(); await f(); await f(); const l = [...document.querySelectorAll('.lf-sheet.is-tut')], e = l[l.length - 1]; e.getAnimations({ subtree: false }).forEach((a) => a.finish()); const r = e.getBoundingClientRect(), d = e.querySelector('.lf-sh-bd'); return [r.x, r.y, r.width, r.height].map(Math.round).join() + (d.scrollHeight > d.clientHeight + 1 ? ' overflows' : ''); });
  const into = async (p, k) => { await p.click(`.tu-g [data-t="${k}"]`); await p.waitForTimeout(450); }, out = async (p) => { await p.locator('.lf-sheet.is-tut .lf-x').last().click(); await p.waitForFunction(() => document.querySelectorAll('.lf-sheet.is-tut').length === 1); };
  /* a step played right through is one that has begun again; and every frame of it something whole and opaque is on the little screen, since "it's quite glitchy" was each loop and each page going by way of black */
  const watch = (p) => p.evaluate(() => { const g = window.__g = { f: 0, bad: 0 }, op = (e) => +getComputedStyle(e).opacity > .99; const go = () => { if (window.__g !== g) return; const s = [...document.querySelectorAll('.tu-st')].pop(); if (s) { g.f++; if (![...s.querySelectorAll('.tu-in')].some((l) => op(l) && [...l.querySelectorAll('.tu-pg')].some((q) => op(q) && getComputedStyle(q).backgroundColor !== 'rgba(0, 0, 0, 0)'))) g.bad++; } requestAnimationFrame(go); }; go(); });
  const through = async (p) => { const n = await last(p, (e) => +e.querySelector('.tu-st').dataset.n); await p.waitForFunction((n) => +[...document.querySelectorAll('.tu-st')].pop().dataset.n > n, n, { timeout: 12000 }); };
  const last = (p, f, a) => p.evaluate(([f, a]) => (0, eval)('(' + f + ')')([...document.querySelectorAll('.lf-sheet.is-tut')].pop(), a), [String(f), a]);

  const a = await open(), g = await a.p.evaluate(() => { const l = [...document.querySelectorAll('.tu-g .st-t')], r = document.querySelector('.lf-sheet.is-tut').getBoundingClientRect(); return { n: l.map((e) => e.textContent), ic: l.every((e) => e.querySelector('i svg path, i svg circle')), said: l.every((e) => e.getAttribute('aria-label')), small: l.filter((e) => e.offsetHeight < 44 || e.offsetWidth < 44).length, mid: Math.abs(r.top - (innerHeight - r.bottom)) }; });
  const NAMES = 'Split,Plans,Workout,Sets,Superset,Swap,Cardio,Progress,History,Calendar,Friends,Share', KEYS = ['split', 'plans', 'work', 'sets', 'ss', 'swap', 'cardio', 'prog', 'hist', 'cal', 'pals', 'share'];
  ok('Tutorials is on You, and is twelve icons on a card in the middle of the screen', g.n.join() === NAMES && g.ic && g.said && !g.small && g.mid <= 2, g);

  /* every guide, all the way through, four pages at once */
  const parts = [KEYS.slice(0, 3), KEYS.slice(3, 6), KEYS.slice(6, 9), KEYS.slice(9)], seen = {};
  await Promise.all(parts.map(async (ks, i) => { const t = i ? await open() : a, m = await box(t.p); seen['menu' + i] = m; await watch(t.p);
    for (const k of ks) { await into(t.p, k); const n = await last(t.p, (e) => e.querySelectorAll('.tu-seg button').length), s = seen[k] = { n, box: [], cap: [], t: await last(t.p, (e) => e.getAttribute('aria-label')) };
      for (let j = 0; j < n; j++) { if (j) await t.p.locator('#lfTuNext').click(); await t.p.waitForTimeout(80); s.box.push(await box(t.p) === m); s.cap.push(await last(t.p, (e) => { const c = e.querySelector('.tu-cap'), p = c.querySelector('p'); return p.textContent.length > 8 && p.getBoundingClientRect().bottom <= c.getBoundingClientRect().bottom + 1; })); await through(t.p); }
      s.end = await last(t.p, (e) => e.querySelector('#lfTuNext').textContent); await out(t.p); }
    seen['g' + i] = await t.p.evaluate(() => { const g = window.__g; window.__g = 0; return g; }); seen['miss' + i] = await t.p.evaluate(() => window.__tuMiss); if (i) await t.c.close(); }));
  ok('each opens on a card exactly the size and place of the icons, and every step keeps it', KEYS.every((k) => seen[k].n >= 2 && seen[k].box.every(Boolean)) && !/over/.test(seen.menu0), seen);
  ok('every step has a line that fits, and the last one says Try it', KEYS.every((k) => seen[k].cap.every(Boolean) && seen[k].end === 'Try it'), seen);
  ok('the finger always has something to press, all the way through all twelve', ![0, 1, 2, 3].some((i) => seen['miss' + i].length), [0, 1, 2, 3].map((i) => seen['miss' + i]));

  ok('one take goes into the next and one page into another with nothing empty in between', [0, 1, 2, 3].every((i) => seen['g' + i].f > 200 && !seen['g' + i].bad), [0, 1, 2, 3].map((i) => seen['g' + i]));

  /* a slow phone: it stands still for almost a second as one step goes to the next, and the picture that was there waits for the new one all the same. Timed by a clock, it was gone first and the screen went black */
  await into(a.p, 'split'); const slow = await a.p.evaluate(() => new Promise((ok) => { document.querySelector('#lfTuNext').click(); const t = performance.now(); while (performance.now() - t < 900); let f = 0, bad = 0, two = 0; const go = () => { const l = [...[...document.querySelectorAll('.tu-st')].pop().querySelectorAll('.tu-in')]; f++; if (!l.some((x) => +getComputedStyle(x).opacity > .99)) bad++; if (l.length > 1) two++; if (performance.now() - t < 2600) requestAnimationFrame(go); else ok({ f, bad, two, left: l.length }); }; requestAnimationFrame(go); })); await out(a.p);
  ok('on a phone that stops for a moment the old picture still waits for the new one', slow.f > 20 && !slow.bad && slow.left === 1, slow);

  /* what leaves fades: Chromium drops a transition on anything an entrance still holds, so a menu, its dim and a sheet each went in one frame */
  await into(a.p, 'swap'); const gone = await a.p.evaluate(() => new Promise((ok) => { const r = {}, t0 = performance.now(); const go = () => { for (const [k, q] of [['menu', '.tr-menu'], ['dim', '.tu-dm'], ['sheet', '.tu-sh']]) { const e = [...document.querySelectorAll('.tu-in ' + q)].find((x) => x.classList.contains('is-off')); if (e) { const o = +getComputedStyle(e).opacity; if (o > .05 && o < .95) r[k] = (r[k] || 0) + 1; } } if (performance.now() - t0 > 5600) ok(r); else requestAnimationFrame(go); }; go(); })); await out(a.p);
  ok('a menu, its dim and a sheet fade away and are not gone in a frame', gone.menu > 3 && gone.dim > 3 && gone.sheet > 3, gone);

  await into(a.p, 'sets'); await a.p.locator('.tu-seg button').last().click(); const back = await a.p.evaluate(() => new Promise((ok) => { const r = document.querySelectorAll('.lf-sheet.is-tut .tu-in:last-child .lf-set')[1], t0 = performance.now(); let low = 1, up = 0, h = r.offsetHeight; const go = () => { if (!r.isConnected || performance.now() - t0 > 4000) return ok({ low, up, gone: !r.isConnected, h }); const o = +getComputedStyle(r).opacity; low = Math.min(low, o); up = Math.max(up, o - low); requestAnimationFrame(go); }; go(); })); await out(a.p);
  ok('a set swiped away does not come back on its way out', back.gone && back.low < .05 && back.up < .05, back);

  /* what they show is what is there */
  await into(a.p, 'split'); await a.p.waitForTimeout(1500); const q1 = await last(a.p, (e) => [...e.querySelectorAll('.lf-q2b b')].map((x) => x.textContent)); await out(a.p);
  await a.p.locator('.lf-sheet.is-tut .lf-x').click(); await a.p.waitForTimeout(500); await a.p.click('.lf-bar [data-v="lib"]'); await a.p.waitForTimeout(500);
  const q2 = await a.p.evaluate(() => [...document.querySelectorAll('#lfLib .lf-q2b b')].map((x) => x.textContent)); ok('the Quick actions in a guide are the real ones, in their order', q1.length === 8 && q1.join() === q2.slice(0, 8).join(), [q1, q2]);

  /* Back and Escape */
  const to = async (k) => { await a.p.click('.lf-bar [data-v="you"]'); await a.p.waitForTimeout(400); await a.p.click('#lfTut'); await a.p.waitForTimeout(600); if (k) await into(a.p, k); };
  await to('split'); await a.p.click('#lfTuNext'); await a.p.click('#lfTuBack'); const s1 = await last(a.p, (e) => e.querySelectorAll('.tu-seg .is-on').length); await a.p.click('#lfTuBack'); await a.p.waitForTimeout(500);
  ok('Back is a step back, and from the first one it is the icons again', s1 === 1 && await a.p.locator('.lf-sheet.is-tut').count() === 1 && await a.p.locator('.tu-g').isVisible(), s1);
  await into(a.p, 'work'); await a.p.keyboard.press('Escape'); await a.p.waitForTimeout(500); const e1 = await a.p.locator('.lf-sheet.is-tut').count(); await a.p.keyboard.press('Escape'); await a.p.waitForTimeout(500);
  ok('Escape puts one away at a time', e1 === 1 && await a.p.locator('.lf-sheet').count() === 0, e1);

  /* Try it goes there */
  const WHERE = { split: 'Create split', plans: 'Training plans', work: 'home', sets: 'home', ss: 'home', swap: 'home', cardio: 'Log cardio', prog: 'Progress', hist: 'Previous workouts', cal: 'cal', pals: 'fr', share: 'home' }, went = {};
  for (const k of KEYS) { await to(k); await a.p.locator('.tu-seg button').last().click(); await a.p.click('#lfTuNext'); await a.p.waitForTimeout(650);
    went[k] = await a.p.evaluate(() => { const s = document.querySelector('.lf-sheet.is-up'); return s ? s.getAttribute('aria-label') : document.querySelector('.lf-bar [aria-current="page"]').dataset.v; });
    const x = a.p.locator('.lf-sheet.is-up .lf-x'); if (await x.count()) { await x.last().click(); await a.p.waitForTimeout(450); } }
  ok('Try it closes the guide and opens the real thing', KEYS.every((k) => went[k] === WHERE[k]), went); await a.c.close();

  const [f, s, r] = await Promise.all([open({ rec: { sex: 'f', cyQ: 2, cyAsk: 1, cy: { on: 1, cl: 28, pl: 5, d: { '2026-10-08': 2 }, sx: {} } } }), open({ w: 320, h: 568, mode: 'light', rec: { sex: 'f', cyQ: 2, cyAsk: 1, cy: { on: 1, cl: 28, pl: 5, d: { '2026-10-08': 2 }, sx: {} } } }), open({ still: 1 })]);
  /* THE CYCLE has a row of its own, three guides, for whoever the app offers it to: asked for as "being able to navigate the cycle for periods area as well" */
  const CY = ['cycle', 'period', 'feel'], names = (p) => p.evaluate(() => [...document.querySelectorAll('.tu-g b')].map((e) => e.textContent).join()), of = await open({ rec: { sex: 'f', cyQ: 2, cyAsk: 1 } }), five = await f.p.evaluate(() => { const l = [...document.querySelectorAll('.tu-g .st-t')], b = document.querySelector('.lf-sheet.is-tut .lf-sh-bd'); return { rows: new Set(l.map((e) => e.offsetTop)).size, cut: b.scrollHeight - b.clientHeight }; });
  ok('for a woman there are three more, a full row: Cycle, Period and Symptoms, with the calendar still there', await names(f.p) === NAMES + ',Cycle,Period,Symptoms' && await names(of.p) === await names(f.p) && five.rows === 5 && five.cut <= 1, [await names(f.p), five]);
  /* the three at once */
  await Promise.all([(async () => {
  await watch(f.p); const st = {}; for (const k of CY) { await into(f.p, k); const n = await last(f.p, (e) => e.querySelectorAll('.tu-seg button').length); st[k] = []; for (let i = 0; i < n; i++) { if (i) await f.p.click('#lfTuNext'); st[k].push(await last(f.p, (e) => e.querySelector('.tu-cap b').textContent)); await through(f.p); } await out(f.p); }
  const fm = await f.p.evaluate(() => [window.__tuMiss, window.__g]); ok('they play right through with something to press every time and nothing empty', !fm[0].length && fm[1].f > 200 && !fm[1].bad && st.cycle.length === 4 && st.period.length === 4 && st.feel.length === 3, [fm, st]);
  /* the words on their buttons are the ones on the real ones */
  const said = {}; for (const [k, i, q] of [['cycle', 1, '.tu-bs .lf-btn'], ['feel', 1, '.tu-sh .tu-ic span'], ['cycle', 3, '.tu-pg .tu-r b']]) { await into(f.p, k); await f.p.locator('.tu-seg button').nth(i).click(); said[k + i] = await last(f.p, (e, q) => [...[...e.querySelectorAll('.tu-in')].pop().querySelectorAll(q)].map((x) => x.textContent.trim()), q); await out(f.p); }
  await into(f.p, 'cycle'); await f.p.locator('.tu-seg button').last().click(); await f.p.click('#lfTuNext'); await f.p.waitForTimeout(600);
  const real = await f.p.evaluate(() => ({ on: document.querySelector('#lfCal .lf-seg [data-m="cycle"]').getAttribute('aria-pressed'), act: [...document.querySelectorAll('.lf-cy-act button')].map((e) => e.textContent.trim()), hist: document.querySelector('#lfCyHistRow').textContent })); await f.p.click('#lfCySx'); await f.p.waitForTimeout(500);
  const sx = await f.p.evaluate(() => document.querySelector('.lf-sheet.is-up').textContent);
  ok('Try it opens Cycle, and what the guides say is what is on it', real.on === 'true' && said.cycle1.join() === real.act.join() && said.feel1.length === 8 && said.feel1.every((x) => sx.includes(x)) && real.hist.startsWith(said.cycle3[0]), [real, said]);
  })(), (async () => {
  await into(of.p, 'cycle'); const one = await last(of.p, (e) => e.querySelector('.tu-cap b').textContent); await through(of.p); const ms = await of.p.evaluate(() => window.__tuMiss); await of.p.locator('.tu-seg button').last().click(); await of.p.click('#lfTuNext'); await of.p.waitForTimeout(700);
  ok('with tracking off it starts with turning it on, and Try it opens that', one === 'Turn it on' && !ms.length && await of.p.locator('.lf-sheet.is-up #lfCyOn').isVisible(), [one, ms]);
  })(), (async () => {
  const m = await box(s.p), sm = []; for (const k of KEYS.concat(CY)) { await into(s.p, k); const n = await last(s.p, (e) => e.querySelectorAll('.tu-seg button').length); for (let i = 0; i < n; i++) { if (i) await s.p.click('#lfTuNext'); const bx = await box(s.p), cp = await last(s.p, (e) => { const c = e.querySelector('.tu-cap'), p = c.querySelector('p'), h = [...e.querySelectorAll('button')].filter((x) => x.closest('.lf-sh-ft') && x.offsetHeight < 44).length; return p.getBoundingClientRect().bottom <= c.getBoundingClientRect().bottom + 1 && !h; }); if (bx !== m || !cp) sm.push([k, i, bx, cp]); } await out(s.p); }
  ok('on the smallest iPhone they are all one size too, and nothing is cut', !sm.length && !/over/.test(m), [m, sm]);
  })(), (async () => {
  await into(r.p, 'split'); const st = async () => last(r.p, (e) => { const h = e.querySelector('.tu-hit'); return e.querySelector('.tu-in').innerHTML.length + '|' + (h ? h.dataset.v : ''); }), r1 = await st(); await r.p.waitForTimeout(2600);
  ok('under Reduce Motion nothing plays, and the ring stands on the thing to press', /\|lib$/.test(r1) && await st() === r1, [r1, await st()]);
  })()]);
  ok('no page errors', !errors.length, errors.slice(0, 3));
  await b.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
