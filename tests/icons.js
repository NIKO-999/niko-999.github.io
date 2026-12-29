/* The screens that are icons: Quick actions, You, the exercise menu, Log cardio, Log a class and the
   cycle log. And holding an exercise to move it, driven with a real touch, because a mouse never scrolls. */
const { chromium, chrome, BASE } = require('./lib.js');
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log(`  \x1b[32m✓\x1b[0m ${n}`); } else { fail++; console.log(`  \x1b[31m✗ FAIL\x1b[0m ${n}`, x === undefined ? '' : '→ ' + JSON.stringify(x)); } };

(async () => {
  const b = await chromium.launch({ executablePath: chrome(), args: ['--no-sandbox'] }), errors = [];
  const day = (n) => { const d = new Date(2026, 9, 28 - n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const wo = Array.from({ length: 12 }, (_, i) => ({ id: 'w' + i, d: day(40 - i * 3), s: 1, e: 3600001, n: 'Push', rt: null, x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: 60, r: 8 }, { w: 60, r: 8 }] }] }));
  const rec = { unit: 'kg', goal: 4, sex: 'f', tour: true, setup: true, cyQ: 2, cyAsk: 1, prog: 'ppl', wkSum: '9999-12-31', wkDone: '9999-12-31', wo, cy: { on: 1, cl: 28, pl: 5, d: { '2026-10-08': 2, '2026-10-09': 2 }, sx: {} } };
  const open = async (o) => {
    const c = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, isMobile: true, hasTouch: true, locale: 'en-GB', colorScheme: 'dark' }); await c.addInitScript('window.__lfCalm = 1');
    await c.addInitScript(([r, app]) => {
      const R = Date, off = new R(2026, 9, 28, 18, 40).getTime() - R.now(); window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [R.now() + off])); } static now() { return R.now() + off; } };
      window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; window.__lfNoXmas = 1;
      new MutationObserver(() => { const v = document.querySelector('.lf-cv'); if (v) v.querySelector('.lf-cv-x').click(); }).observe(document, { childList: true, subtree: true });
      if (app) { const yes = () => Promise.resolve({ ok: true }); window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: { LiftWidgets: new Proxy({ caps: () => Promise.resolve({ health: true }), addListener: () => ({}) }, { get: (t, k) => k === 'then' ? undefined : t[k] || yes }) } }; }
      if (!localStorage.getItem('lift.v1')) { localStorage.setItem('lift.mode.v1', 'dark'); localStorage.setItem('lift.v1', r); }
    }, [JSON.stringify(o.rec || rec), !!o.app]);
    await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    const p = await c.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', (e) => errors.push(String(e)));
    await p.goto(`${BASE}/lift/`); await p.waitForTimeout(1200);
    const tap = async (q, first) => { const n = await p.evaluate(([q, first]) => { const l = [...document.querySelectorAll(q)].filter((x) => x.offsetParent), e = first ? l[0] : l.pop(); if (e) e.click(); return !!e; }, [q, first]); await p.waitForTimeout(500); return n; };
    return { c, p, tap, nav: (v) => tap(`.lf-bar [data-v="${v}"]`), rec: () => p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1'))), top: () => p.evaluate(() => { const s = [...document.querySelectorAll('.lf-sheet.is-up')].pop(); return s ? s.getAttribute('aria-label') : ''; }),
      grid: (q) => p.evaluate((q) => { const g = document.querySelector(q), a = [...g.querySelectorAll('.st-t, .lf-rowl')]; return { n: a.length, t: a.map((e) => e.querySelector('b').firstChild.nodeValue), ic: a.every((e) => e.querySelector('i svg path, i svg circle')), small: a.filter((e) => e.offsetHeight < 44 || e.offsetWidth < 44).length, out: a.filter((e) => e.getBoundingClientRect().right > innerWidth).length, named: a.every((e) => (e.getAttribute('aria-label') || e.textContent).trim()) }; }, q) };
  };

  const a = await open({ app: 1 });
  await a.nav('lib');
  const quick = (p) => p.evaluate(() => { const l = [...document.querySelectorAll('.lf-q2b')], r = l.map((e) => e.getBoundingClientRect()), sp = document.querySelector('#lfSplitOpen'); return { t: l.map((e) => e.textContent), ic: l.every((e) => e.querySelector('svg path, svg circle')), named: l.every((e) => e.getAttribute('aria-label')), h: new Set(r.map((q) => Math.round(q.height))).size, small: r.filter((q) => q.height < 44).length, cut: l.filter((e) => e.scrollWidth > e.clientWidth || e.querySelector('b').scrollWidth > e.querySelector('b').clientWidth).length, out: r.filter((q) => q.right > innerWidth).length, hole: Math.round(r[r.length - 1].right) !== Math.round(document.querySelector('.lf-q2').getBoundingClientRect().right), sp: sp && [sp.querySelector('b').textContent, [...document.querySelectorAll('#lfLib .lf-qwk > span')].map((e) => e.className ? 1 : 0).join('')], over: document.scrollingElement.scrollHeight - innerHeight }; });
  const qa = await quick(a.p), days = '1111110';
  ok('Quick actions is your split with its week, then ten equal buttons in two columns, on one screen with nothing to scroll', qa.t.join() === 'Create,Manage,Day workout,Plans,Log a class,Library,Progress,History,Last week,Last month' && qa.ic && qa.named && qa.h === 1 && !qa.small && !qa.cut && !qa.out && !qa.hole && qa.over <= 0 && !!qa.sp && qa.sp[1] === days, { qa, days });
  await a.tap('#lfSplitOpen'); ok('the split card opens your split', await a.top() === 'Your split', await a.top()); await a.tap('.lf-sheet.is-up .lf-x');
  await a.tap('#lfPlansOpen'); ok('and each still opens what its row did', await a.top() === 'Training plans', await a.top()); await a.tap('.lf-sheet.is-up .lf-x');

  const nu = await open({ rec: { ...rec, fresh: true, wo: [], prog: 'ul', cy: undefined } }); await nu.nav('lib'); const nq = await quick(nu.p);
  ok('with no split yet there is no split card and nothing to manage, and the odd one out is a full row, never a hole', !nq.sp && nq.t[0] === 'Create' && !nq.t.includes('Manage') && nq.t.length % 2 === 1 && await nu.p.locator('.lf-q2b.is-wide').count() === 1 && !nq.hole && !nq.cut, nq); await nu.c.close();
  const sm = await open({ w: 320, h: 568 }); await sm.nav('lib'); const sq = await quick(sm.p); ok('on the smallest iPhone no name is cut and nothing runs off the side', !sq.cut && !sq.out && sq.h === 1, sq); await sm.c.close();
  await a.nav('you'); const you = await a.grid('#lfMenu');
  ok('You is icons in a set order, what you train by first and Settings last', you.t.join() === 'Targets,Cycle,Appearance,Badges,Medals,Health,Solva Food,Units,Backup,Tutorials,More' && you.ic && !you.small, you);
  ok('and each still says how it stands', /^\d+ of \d+$/.test(await a.p.textContent('#lfBadges em')) && await a.p.textContent('#lfHealthRow em') === 'Connect' && /^Badges, \d+ of/.test(await a.p.getAttribute('#lfBadges', 'aria-label')));
  for (const [id, t] of [['#lfBadges', 'Badges'], ['#lfRowCycle', 'Cycle tracking'], ['#lfTheme', 'Appearance'], ['#lfSet', 'Settings']]) { await a.tap(id); ok(`${t} opens from its icon`, await a.top() === t, await a.top()); await a.tap('.lf-sheet.is-up .lf-x'); }

  await a.nav('home'); await a.tap('#lfCdq'); const cd = await a.grid('#lfAcK');
  ok('Log cardio is twelve icons, and how long is one row', cd.n === 12 && cd.ic && !cd.small && (await a.p.$$eval('#lfAcM button', (l) => l.map((e) => e.textContent))).join() === '20,30,45,60,Other' && await a.p.evaluate(() => new Set([...document.querySelectorAll('#lfAcM button')].map((e) => e.offsetTop)).size) === 1, cd);
  ok('there is no box for minutes until Other is pressed, and nothing to log yet', await a.p.locator('#lfAcOwn').isHidden() && await a.p.locator('#lfAcGo').isDisabled());
  await a.tap('#lfAcK [data-k="swim"]'); await a.tap('#lfAcM [data-m="own"]'); await a.p.fill('#lfAcMin', '75'); await a.tap('#lfAcGo');
  const sw = (await a.rec()).wo.slice(-1)[0]; ok('seventy-five minutes of swimming is logged as that', sw.n === 'Swim' && sw.cd.k === 'swim' && sw.cd.m === 75, sw);
  await a.p.evaluate(() => { const u = document.querySelector('.lf-toast button'); if (u) u.click(); }); await a.p.waitForTimeout(400);
  await a.nav('lib'); await a.tap('#lfActOpen'); const cl = await a.grid('#lfAcK'); ok('Log a class is twelve more, each with its full name for a screen reader', cl.n === 12 && cl.ic && await a.p.getAttribute('#lfAcK [data-k="reformer"]', 'aria-label') === 'Reformer Pilates', cl); await a.tap('.lf-sheet.is-up .lf-x');

  await a.nav('home'); await a.tap('#lfCyPlus'); await a.tap('.lf-cy-fl [data-f="3"]'); await a.tap('.lf-cy-sx [data-x="cramps"]'); await a.tap('.lf-cy-sx [data-x="tired"]'); await a.tap('.lf-cy-sx [data-x="tired"]');
  /* read off the screen: the icon's own colour, and whether the square round it is left alone */
  const look = async (q) => { const png = (await (await a.p.$(q + ' i')).screenshot()).toString('base64'); return a.p.evaluate(async (b) => { const im = new Image(); im.src = 'data:image/png;base64,' + b; await im.decode(); const c = document.createElement('canvas'), n = c.width = im.width, h = c.height = im.height, x = c.getContext('2d'); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, n, h).data, P = (u, v) => { const i = (Math.round(v * (h - 1)) * n + Math.round(u * (n - 1))) * 4; return [D[i], D[i + 1], D[i + 2]]; }, L = (q) => .2126 * q[0] + .7152 * q[1] + .0722 * q[2], sat = (q) => Math.max(...q) - Math.min(...q); let ic = [0, 0, 0], top = 0; for (let u = .25; u <= .75; u += .01) for (let v = .25; v <= .75; v += .01) { const q = P(u, v); if (L(q) > top) { top = L(q); ic = q; } } const rim = []; for (let t = .34; t <= .66; t += .04) rim.push(P(t, .02), P(t, .98), P(.02, t), P(.98, t)); return { ic: Math.round(L(ic)), hue: sat(ic), rim: Math.max(...rim.map(L).map(Math.round)), tint: Math.max(...rim.map(sat)) }; }, png); };
  const cy = { on: await look('.lf-cy-fl [data-f="3"]'), off: await look('.lf-cy-fl [data-f="1"]'), mild: await look('.lf-cy-sx [data-x="cramps"]'), strong: await look('.lf-cy-sx [data-x="tired"]'), no: await look('.lf-cy-sx [data-x="back"]'), w: await a.p.evaluate(() => ['cramps', 'tired'].map((x) => document.querySelector('.lf-cy-sx [data-x="' + x + '"] small').textContent).join('')) }, k = (await a.rec()).cy;
  ok('the cycle log colours the icon you press and fills nothing, what is not pressed is grey, and strong is brighter than mild, by light and by word', [cy.on, cy.mild, cy.strong].every((q) => q.hue > 60 && Math.abs(q.rim - cy.off.rim) <= 3) && cy.off.hue < 16 && cy.no.hue < 16 && cy.no.ic < 190 && cy.strong.ic > cy.mild.ic * 1.15 && cy.w === 'MildStrong' && k.d['2026-10-28'] === 3 && k.sx['2026-10-28'].join() === 'cramps,tired', { cy, k });
  await a.tap('#lfCyDone');

  /* THE EXERCISE MENU, AND MOVING ONE */
  await a.tap('#lfGo'); await a.p.waitForTimeout(500); const names = () => a.p.$$eval('#lfExList .lf-ex-n', (l) => l.map((e) => e.textContent)), n0 = await names();
  await a.tap('.lf-ex .lf-more', true); const mn = await a.grid('#lfExMenu'), mid = await a.p.evaluate(() => { const r = document.querySelector('#lfExMenu').getBoundingClientRect(); return Math.abs(r.top - (innerHeight - r.bottom)); });
  ok('the exercise menu is six icons in the middle of the screen, with nothing in it to move one', mn.t.join() === 'Info,Swap,Machine,Single side,Superset,Remove' && mn.ic && mid <= 2, { mn, mid });
  ok('the first time, it says how one is moved', /hold it and drag/.test(await a.p.textContent('.lf-toast')));
  await a.p.keyboard.press('Escape'); await a.p.waitForTimeout(350); ok('Escape puts it away and leaves nothing over the page', await a.p.locator('.lf-xmenu, .lf-xscr').count() === 0);
  await a.tap('.lf-ex .lf-more', true); const xb = await a.p.evaluate(() => { const b = document.querySelector('#lfExMenu .lf-x'), q = b.getBoundingClientRect(), c = document.querySelector('#lfExMenu').getBoundingClientRect(), h = document.createRange(); h.selectNodeContents(document.querySelector('#lfExMenu h2')); return { w: q.width, h: q.height, top: q.top - c.top, right: c.right - q.right, clear: h.getBoundingClientRect().right <= q.left, x: q.left + q.width / 2, y: q.top + q.height / 2 }; });
  await a.p.touchscreen.tap(xb.x, xb.y); await a.p.waitForTimeout(150); await a.p.touchscreen.tap(xb.x, xb.y); await a.p.waitForTimeout(600);
  ok('a close button at its top right puts it away, 44 to press and clear of the name, and a double tap opens nothing under it', xb.w >= 44 && xb.h >= 44 && xb.top < 24 && xb.right < 24 && xb.clear && await a.p.locator('.lf-xmenu, .lf-xscr').count() === 0, xb);
  const cdp = await a.c.newCDPSession(a.p), T = (type, q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [q] : [] }), at = (i) => a.p.evaluate((i) => { const r = document.querySelectorAll('#lfExList .lf-ex-n')[i].getBoundingClientRect(); return { x: r.left + 60, y: r.top + r.height / 2 }; }, i), sc = () => a.p.evaluate(() => document.querySelector('#lfExList').closest('.lf-sh-bd').scrollTop);
  let q = await at(1); await T('touchStart', q); await a.p.waitForTimeout(430); for (let i = 1; i < 9; i++) { await T('touchMove', { x: q.x, y: q.y + i * 20 }); await a.p.waitForTimeout(25); }
  ok('held, it lifts, and the rest shut to their names', await a.p.locator('#lfExList.is-dg .is-lift').count() === 1);
  await T('touchEnd'); await a.p.waitForTimeout(450); const n1 = await names(), kept = await a.p.evaluate(() => JSON.parse(localStorage.getItem('lift.active.v1')).x.map((e) => e.n));
  ok('let go, it stays where it was put, and that is the order the workout keeps', n1.indexOf(n0[1]) >= 3 && n1.filter((x) => x !== n0[1]).join() === n0.filter((x) => x !== n0[1]).join() && kept.join() === n1.join(), { n0, n1, kept });
  const s0 = await sc(); q = await at(4); await T('touchStart', q); for (let i = 1; i < 8; i++) { await T('touchMove', { x: q.x, y: q.y - i * 25 }); await a.p.waitForTimeout(16); } await T('touchEnd'); await a.p.waitForTimeout(500);
  ok('a finger that moves straight away is a scroll, and moves nothing', await sc() > s0 && (await names()).join() === n1.join() && await a.p.locator('.is-dg, .is-lift, .is-shift').count() === 0, [s0, await sc()]);
  await a.p.evaluate(() => { document.querySelector('#lfExList').closest('.lf-sh-bd').scrollTop = 0; }); q = await at(2); await T('touchStart', q); await T('touchEnd'); await a.p.waitForTimeout(600);
  ok('and a tap still opens it', await a.p.evaluate((i) => !document.querySelectorAll('#lfExList .lf-ex')[i].classList.contains('is-fold'), 2)); await a.c.close();

  const s = await open({ app: 1, w: 320, h: 568 }); const at320 = [];
  await s.nav('you'); at320.push(await s.grid('#lfMenu')); await s.nav('home'); await s.tap('#lfCdq'); at320.push(await s.grid('#lfAcK')); await s.tap('.lf-sheet.is-up .lf-x'); await s.tap('#lfGo'); await s.tap('.lf-ex .lf-more', true); at320.push(await s.grid('#lfExMenu'));
  ok('on the smallest iPhone every icon is on the screen and 44 high', at320.every((g) => g.n && !g.small && !g.out), at320.map((g) => [g.n, g.small, g.out])); await s.c.close();
  ok('no page errors', !errors.length, errors.slice(0, 3));
  await b.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
