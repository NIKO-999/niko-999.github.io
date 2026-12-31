/* ═══════════════════════════════════════════════════════════════
   SOLVA — THE ICLOUD BACKUP. The iPhone side is a stand-in that keeps
   the plugin's own contract (LiftWidgetsPlugin.swift: cloudGet, cloudPut,
   cloudDrop): one copy, the id of the install that wrote it, and a refusal
   to write over another install's unless told to. What iCloud itself does
   cannot be tested here: SETUP-CLOUD.md says how, on a real iPhone.

   The clock is frozen at Friday 30 October 2026, 18:00.
   ═══════════════════════════════════════════════════════════════ */
const { chromium, chrome, BASE } = require('./lib.js');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log(`  \x1b[32m✓\x1b[0m ${name}`); }
  else { fail++; console.log(`  \x1b[31m✗ FAIL\x1b[0m ${name}` + (extra === undefined ? '' : ` → ${JSON.stringify(extra)}`)); }
};
const SHOT = process.env.ICL_SHOT || '';
const wo = (i, d, src) => Object.assign({ id: 'w' + i, d, s: Date.parse(d + 'T07:00:00'), e: Date.parse(d + 'T08:00:00'), n: 'Push', rt: null, x: src ? [] : [{ id: 'bench', n: 'Bench press', sets: [{ w: 60 + i, r: 8 }] }] }, src ? { src, cd: { k: 'run', m: 30 } } : {});
const many = (n, from) => Array.from({ length: n }, (_, i) => wo((from || 0) + i, new Date(Date.UTC(2026, 6, 1 + i * 2)).toISOString().slice(0, 10)));
const BASEREC = { unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, cyAsk: 1, wkSum: '9999-12-31', wkDone: '9999-12-31', moSum: '9999-12', prog: 'ul' };

(async () => {
  const browser = await chromium.launch({ executablePath: chrome(), args: ['--no-sandbox'] });
  const errors = [];
  /* rec: null is a phone with nothing on it. cloud: what is already in iCloud */
  async function phone(rec, o) {
    o = o || {};
    const c = await browser.newContext({ viewport: { width: o.w || 390, height: 844 }, deviceScaleFactor: SHOT ? 2 : 1, isMobile: true, hasTouch: true, locale: 'en-GB', colorScheme: 'dark' }); await c.addInitScript('window.__lfCalm = 1');
    await c.addInitScript(`(() => { const F = new Date('2026-10-30T18:00:00').getTime(), R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [F])); } static now() { return F; } };
      window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; window.__fire = {}; window.__puts = 0;
      const seed = (k, v) => { if (v !== null && localStorage.getItem(k) === null) localStorage.setItem(k, v); };
      seed('lift.mode.v1', 'dark'); seed('lift.v1', ${JSON.stringify(rec ? JSON.stringify(Object.assign({}, BASEREC, rec)) : null)}); seed('lift.ic.v1', ${JSON.stringify(o.ic ? JSON.stringify(o.ic) : null)}); seed('fake.cloud', ${JSON.stringify(o.cloud ? JSON.stringify(o.cloud) : null)}); ${o.look ? "seed('lift.look.v1', 'bali');" : ''}
      const get = () => JSON.parse(localStorage.getItem('fake.cloud') || 'null');
      const P = { caps: () => Promise.resolve({ health: false, group: false, cloud: ${o.nocloud ? 'false' : 'true'}, version: '9.9' }),
        addListener: (n, f) => { window.__fire[n] = f; return Promise.resolve({ remove() {} }); },
        cloudGet: (a) => { const k = get(), r = { ok: true, meta: k ? k.meta : '' }; if (a && a.all && k) r.json = k.json; return Promise.resolve(r); },
        cloudPut: (a) => { const k = get(); if (!a.take && k && k.dev !== a.dev) return Promise.resolve({ ok: false, why: 'held', meta: k.meta }); if (${o.big ? 'true' : 'false'}) return Promise.resolve({ ok: false, why: 'big' }); window.__puts++; localStorage.setItem('fake.cloud', JSON.stringify({ dev: a.dev, meta: a.meta, json: a.json })); return Promise.resolve({ ok: true, size: 1 }); },
        cloudDrop: () => { localStorage.removeItem('fake.cloud'); return Promise.resolve({ ok: true }); } };
      window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: new Proxy(P, { get: (t, k) => k === 'then' ? undefined : t[k] || (() => Promise.resolve({})) }) } }; })();`);
    await c.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
    const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e)));
    await p.goto(`${BASE}/lift/`); await p.waitForTimeout(o.wait || 900);
    const h = { c, p,
      rec: () => p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1'))), ic: () => p.evaluate(() => JSON.parse(localStorage.getItem('lift.ic.v1') || '{}')),
      cloud: () => p.evaluate(() => { const k = JSON.parse(localStorage.getItem('fake.cloud') || 'null'); return k && { dev: k.dev, meta: JSON.parse(k.meta), o: JSON.parse(k.json), raw: k }; }),
      sheet: () => p.evaluate(() => { const s = [...document.querySelectorAll('.lf-sheet.is-up')].pop(); return s ? s.getAttribute('aria-label') + '|' + (s.querySelector('.icl-b') || { textContent: '' }).textContent : ''; }),
      tap: async (q) => { const n = await p.evaluate((q) => { const l = [...document.querySelectorAll(q)], e = l.filter((x) => x.offsetParent).pop(); if (e) e.click(); return !!e; }, q); await p.waitForTimeout(450); return n; },
      settings: async () => { await h.tap('.lf-bar [data-v="you"]'); await h.tap('#lfSet'); await h.tap('#lfBkT'); return p.evaluate(() => { const c = [...document.querySelectorAll('#lfIcl')].filter((x) => x.offsetParent).pop(); return c ? { on: c.querySelector('[role=switch]').getAttribute('aria-checked'), say: [...c.querySelectorAll('.icl-s')].map((e) => e.textContent), btn: [...c.querySelectorAll('.icl-2 button')].map((e) => e.textContent) } : null; }); },
      /* the real way in: a setting pressed in Settings, and the app put away */
      goal: (n) => h.tap(`#lfGoal button:nth-child(${n})`),
      /* somebody new gets the start first, and nothing opens over it: every question skipped, then what waits for it */
      past: async (q) => { await p.waitForSelector('.ob-wel.i4', { timeout: 15000 }); await p.click('#lfObGo'); for (const k of ['sex', 'yrs', 'aim', 'days', 'way']) { await p.waitForSelector(`.ob-p.is-on[data-p="${k}"]:not(.is-by)`); await p.waitForTimeout(350); await p.click('.ob-no'); } await p.waitForSelector('#lfOb', { state: 'detached', timeout: 15000 }); await p.waitForSelector(q, { timeout: 12000 }); await p.waitForTimeout(500); },
      hide: async () => { await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; }); await p.waitForTimeout(250); },
      /* Backup is a card over Settings, so both are put away, the top one first */
      shut: async () => { for (let i = 0; i < 2; i++) { await p.evaluate(() => { const x = [...document.querySelectorAll('.lf-sheet.is-up .lf-x')].pop(); if (x) x.click(); }); await p.waitForTimeout(450); } },
      with: async (w, wait) => { await p.evaluate((w) => { const r = JSON.parse(localStorage.getItem('lift.v1')); r.wo.push(w); r.fresh = false; localStorage.setItem('lift.v1', JSON.stringify(r)); }, w); await p.reload(); await p.waitForTimeout(wait || 2400); },
      shot: async (n) => { if (SHOT) await p.screenshot({ path: `${SHOT}/${n}.png` }); } };
    return h;
  }

  const mine = await phone({ goal: 5, wo: [...many(3), wo(90, '2026-10-20', 'garmin')], bw: [{ d: '2026-10-01', kg: 81.3 }], bwGoal: 78, sex: 'f', cy: { on: 1, cl: 28, pl: 5, d: { '2026-10-02': 2, '2026-10-03': 2 }, sx: { '2026-10-02': ['cramps'] } }, dl: { '2026-10-01': { st: [{ t: 1, v: 9000 }], fd: [], wa: [] } }, hk: true, hkr: true, hkw: 'garmin' }, { look: true });
  let k = await mine.cloud(); const seen = await mine.p.evaluate(() => (document.querySelector('.lf-toast') || {}).textContent || '');
  ok('it backs up by itself on opening, and says so the first time', k && k.meta.n === 3 && /back up to iCloud/.test(seen), { meta: k && k.meta, seen });
  ok('no health data goes: not the cycle, body weight, the day\u2019s log, or anything from Apple Health', k && !['cy', 'cyAsk', 'cyQ', 'cyNo', 'sex', 'bw', 'bwGoal', 'dl', 'dg', 'hk', 'hkr', 'hkd', 'hki', 'hkw', 'hkg'].some((x) => x in k.o) && !/cramps|81\.3|garmin|9000/.test(JSON.stringify(k.o)), k && Object.keys(k.o));
  ok('the copy carries this install\u2019s own id', k && /^[a-z0-9]{10,}$/.test(k.dev) && k.dev === k.meta.dev && k.dev === (await mine.ic()).dev, k && k.dev);
  ok('and the phone still has all of it', await mine.rec().then((r) => r.cy && r.bw.length === 1 && r.wo.length === 4 && r.hkw === 'garmin'));
  const s0 = await mine.settings(); await mine.p.evaluate(() => { const e = [...document.querySelectorAll('#lfIcl')].pop(); if (e) e.scrollIntoView({ block: 'center' }); }); await mine.p.waitForTimeout(2600); await mine.shot('on');
  ok('Settings shows it on, when it was sent, and what is not in it', s0 && s0.on === 'true' && /^Sent to iCloud today at /.test(s0.say[0]) && s0.say[1] === 'Your cycle and body weight stay on this iPhone only.' && !s0.btn.length, s0);
  /* a save reaches it when the app is put away, without waiting for the timer */
  await mine.goal(6); await mine.hide();
  const g6 = (await mine.cloud()).o.goal, puts = await mine.p.evaluate(() => window.__puts);
  await mine.goal(6); await mine.hide();
  ok('leaving the app sends what changed, and nothing when nothing did', g6 === 6 && await mine.p.evaluate(() => window.__puts) === puts, [g6, puts]);
  const COPY = (await mine.cloud()).raw; await mine.c.close();

  const back = await phone(null, { cloud: COPY, wait: 2400 }), over = await back.sheet(); await back.past('#iclGo');
  const off = await back.sheet(); await back.shot('offer');
  ok('a new iPhone is offered the workouts once the start is over and never on top of it, with how many and up to when', over === '' && off === 'Your workouts are in iCloud|3 workouts, up to 5 July.', [over, off]);
  ok('and nothing has been written over them', JSON.stringify((await back.cloud()).raw) === JSON.stringify(COPY));
  await back.tap("#iclGo"); await back.p.waitForTimeout(6000);
  const r1 = await back.rec(), k1 = await back.cloud(), look = await back.p.evaluate(() => localStorage.getItem('lift.look.v1')), i1 = await back.ic();
  ok('Restore brings back the workouts, the goal and the look', r1.wo.map((w) => w.id).join() === 'w0,w1,w2' && r1.wo[1].x[0].sets[0].w === 61 && r1.goal === 6 && look === 'bali', [r1.wo.length, r1.goal, look]);
  ok('and this iPhone keeps the backup from then on, without asking again', k1.dev === i1.dev && k1.dev !== COPY.dev && !i1.take && await back.sheet() === '', [k1.dev, i1]);
  await back.c.close();

  /* NOT NOW: the copy is safe, the offer is made once, and both ways out are in Settings */
  const nn = await phone(null, { cloud: COPY }); await nn.past('#iclNo'); await nn.tap('#iclNo');
  await nn.with(wo(50, '2026-10-29')); await nn.settings(); await nn.goal(4); await nn.hide(); await nn.shut(); await nn.p.waitForTimeout(1800);
  ok('Not now leaves the copy alone, even once you train, and does not ask again', JSON.stringify((await nn.cloud()).raw) === JSON.stringify(COPY) && await nn.sheet() === '', await nn.sheet());
  const s1 = await nn.settings(); await nn.p.evaluate(() => { const e = [...document.querySelectorAll('#lfIcl')].pop(); if (e) e.scrollIntoView({ block: 'center' }); }); await nn.p.waitForTimeout(300); await nn.shot('held');
  ok('Settings says it is waiting, with both ways out, and neither shares a name with the paste one', s1 && /^3 workouts in iCloud from before/.test(s1.say[0]) && s1.btn.join() === 'Get them back,Replace', s1);
  await nn.tap('#iclRp'); const ask = await nn.sheet(), same = JSON.stringify((await nn.cloud()).raw) === JSON.stringify(COPY); await nn.shot('replace');
  ok('Replace says what goes before it goes', same && ask === 'Replace the backup?|The 3 workouts in iCloud will be replaced by the 1 on this iPhone.', ask);
  await nn.tap('#iclYes'); const k2 = await nn.cloud(); ok('and then it is this iPhone\u2019s', k2.meta.n === 1 && k2.o.wo[0].id === 'w50', k2.meta); await nn.c.close();

  /* RESTORE OVER WORKOUTS OF YOUR OWN adds them together */
  const both = await phone({ wo: [wo(50, '2026-10-29')], bw: [{ d: '2026-10-29', kg: 70 }], cy: { on: 1, cl: 30, pl: 4, d: { '2026-10-28': 2 } } }, { cloud: COPY, wait: 2400 }); await both.tap('#iclGo'); await both.p.waitForTimeout(2400); const r2 = await both.rec();
  ok('Restore keeps what was logged here, and this phone\u2019s own cycle and body weight', r2.wo.map((w) => w.id).join() === 'w0,w1,w2,w50' && r2.bw[0].kg === 70 && r2.cy.cl === 30, [r2.wo.map((w) => w.id), r2.bw, r2.cy]); await both.c.close();

  /* IT ARRIVES LATE: iCloud had not answered when the app opened, and a workout was logged first */
  const late = await phone({ wo: [wo(50, '2026-10-29')] }, { ic: { dev: 'latephone1' } });
  await late.p.evaluate((q) => localStorage.setItem('fake.cloud', q), JSON.stringify(COPY)); await late.settings(); await late.goal(2); await late.hide(); const busy = await late.sheet(); await late.shut(); await late.p.waitForTimeout(1800);
  ok('a copy that arrives late is not written over, and is offered once Settings is out of the way', /^Backup/.test(busy) && JSON.stringify((await late.cloud()).raw) === JSON.stringify(COPY) && /^Your workouts are in iCloud/.test(await late.sheet()), await late.sheet()); await late.c.close();

  /* THE SAME PHONE WITH MOST OF IT GONE */
  const own = await phone({ wo: many(20) }, { ic: { dev: 'samephone1' } }); const full = (await own.cloud()).raw; await own.c.close();
  const lost = await phone({ wo: many(2) }, { ic: { dev: 'samephone1' }, cloud: full, wait: 2400 });
  ok('a phone that lost most of its workouts does not save that over the good copy', JSON.parse((await lost.cloud()).raw.meta).n === 20 && /^Your workouts are in iCloud\|20 workouts/.test(await lost.sheet()), await lost.sheet()); await lost.c.close();

  /* A DAMAGED COPY changes nothing here */
  const bad = await phone({ wo: [wo(50, '2026-10-29')] }, { cloud: { dev: 'otherphone', meta: COPY.meta, json: '{"wo":[' }, wait: 2400 }); await bad.tap('#iclGo');
  ok('a copy that cannot be read changes nothing', (await bad.rec()).wo.length === 1 && await bad.p.evaluate(() => /not ready/.test(document.querySelector('.lf-toast').textContent)) && !(await bad.p.isDisabled('#iclGo'))); await bad.c.close();

  /* OFF, and the copy deleted */
  const of = await phone({ wo: many(3) }); await of.settings(); await of.tap('#iclTg'); await of.goal(7); await of.hide();
  const s2 = await of.p.evaluate(() => { const c = [...document.querySelectorAll('#lfIcl')].pop(); return [c.querySelector('[role=switch]').getAttribute('aria-checked'), c.querySelector('.icl-s').textContent, c.querySelector('.icl-2').textContent].join('|'); });
  ok('switched off it sends nothing more, and offers to delete the copy', s2 === 'false|Off|Delete the iCloud copy' && (await of.cloud()).o.goal === 3, s2);
  await of.tap('#iclDl'); const q1 = await of.sheet(); await of.tap('#iclYes'); ok('Delete asks, then the copy is gone and the workouts are not', /3 workouts in iCloud will be deleted/.test(q1) && await of.cloud() === null && (await of.rec()).wo.length === 3, q1);
  await of.tap('#iclTg'); await of.p.waitForTimeout(300); ok('and on again it saves again', (await of.cloud() || { meta: {} }).meta.n === 3); await of.c.close();

  const big = await phone({ wo: many(3) }, { big: true }); const s3 = await big.settings(); ok('too big says so, and what to do', s3 && s3.say[0] === 'Too big for iCloud. Use Copy a backup.', s3); await big.c.close();
  const none = await phone({ wo: many(3) }, { nocloud: true }); ok('a build without iCloud shows nothing and sends nothing', await none.settings() === null && await none.cloud() === null); await none.c.close();
  const em = await phone({ wo: [] }); const s4 = await em.settings(); ok('nothing is sent before the first workout', await em.cloud() === null && s4.say[0] === 'Starts with your first workout', s4); await em.c.close();

  /* the smallest phone */
  const sm = await phone({ wo: [wo(50, '2026-10-29')] }, { cloud: COPY, w: 320, wait: 2400 }); const fit0 = await sm.p.evaluate(() => { const s = document.querySelector('.lf-sheet.is-up'); return [s.scrollWidth - s.clientWidth, ...[...s.querySelectorAll('.lf-sh-ft button')].map((b) => b.getBoundingClientRect().height)]; });
  await sm.tap('#iclNo'); await sm.settings(); const mid = await sm.p.evaluate(() => { const l = [...document.querySelectorAll('.lf-sheet.is-mid.is-up')], r = l[l.length - 1].getBoundingClientRect(); return { n: l.length, off: Math.abs(r.top - (innerHeight - r.bottom)), under: +getComputedStyle(l[0]).opacity, tiles: l[0].querySelectorAll('.st-t').length }; });
  ok('Settings is a card of icons in the middle of the screen, and Backup opens over it with the icons out of the way', mid.n === 2 && mid.off <= 2 && mid.under < .05 && mid.tiles >= 8, mid);
  /* AN IPHONE UP TO iOS 26.0 SHUT THESE CARDS TO THEIR TITLES: the body was a share of a height (flex-basis 0%), which this browser reads as
     the content and WebKit read as nothing. So the basis itself is what is held, with a card too tall for the phone still scrolling */
  const basis = await sm.p.evaluate(async () => { const out = [], rd = (n, s) => { const b = s.querySelector('.lf-sh-bd'), c = getComputedStyle(b); out.push([n, c.flexBasis, c.flexShrink, b.clientHeight >= b.scrollHeight - 1, s.offsetHeight <= innerHeight - 48, c.overflowY]); };
    const up = () => [...document.querySelectorAll('.lf-sheet.is-mid.is-up')]; up().forEach((s, i) => rd(i ? 'backup' : 'settings', s));
    const b = up().pop().querySelector('.lf-sh-bd'), d = document.createElement('div'); d.style.height = '2000px'; b.appendChild(d); rd('tall', up().pop()); d.remove(); return out; });
  ok('every card in the middle is as tall as what is in it, not a share of a height an iPhone reads as nothing, and one too tall scrolls', basis.map((x) => x[0]).join() === 'settings,backup,tall' && basis.every((x) => x[1] === 'auto' && x[2] === '1' && x[4] && x[5] === 'auto' && x[3] === (x[0] !== 'tall')), basis);
  const fit = await sm.p.evaluate(() => { const c = [...document.querySelectorAll('#lfIcl')].pop(), r = c.getBoundingClientRect(); return { over: [...c.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().right > r.right + 1).length, tall: [...c.querySelectorAll('.icl-2 button')].map((b) => b.getBoundingClientRect().height) }; });
  ok('it fits a 320 phone, and every button is 44 tall', fit0[0] <= 0 && fit0.slice(1).every((h) => h >= 44) && fit.over === 0 && fit.tall.length === 2 && fit.tall.every((h) => h >= 43.9), { fit0, fit }); await sm.c.close();

  ok('no page errors', errors.length === 0, errors.slice(0, 3));
  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
