/* ═══════════════════════════════════════════════════════════════
   SOLVA — THE SPARE. Nothing logged is ever lost: the iPhone app keeps a
   copy in a file of its own, and what goes missing from the page's storage
   is put back as it opens, without a word.

   The iPhone's own half (LiftWidgetsPlugin.swift, sparePut and spareGet) is
   stood in for by three files kept in this process, which outlive the page
   as the real ones do. What the page has stored is wiped, spoiled and cut
   short here the way an iPhone short of room would.
   The clock is frozen at Friday 30 October 2026, 18:00, moved on by hand.
   ═══════════════════════════════════════════════════════════════ */
const { chromium, chrome, BASE } = require('./lib.js');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log(`  \x1b[32m✓\x1b[0m ${name}`); } else { fail++; console.log(`  \x1b[31m✗ FAIL\x1b[0m ${name}` + (extra === undefined ? '' : ` → ${JSON.stringify(extra)}`)); } };
const T0 = Date.parse('2026-10-30T18:00:00Z'), wo = (i) => { const d = new Date(Date.UTC(2026, 6, 1 + i * 2)).toISOString().slice(0, 10); return { id: 'w' + i, d, s: Date.parse(d + 'T07:00:00Z'), e: Date.parse(d + 'T08:00:00Z'), n: 'Push', rt: null, x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60 + i, r: 8 }] }] }; };
const REC = { unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, cyAsk: 1, wkSum: '9999-12-31', wkDone: '9999-12-31', moSum: '9999-12', prog: 'ul' };
(async () => {
  const browser = await chromium.launch({ executablePath: chrome(), args: ['--no-sandbox'] }), errors = [];
  async function phone(rec, extra) {
    const f = [null, null, null], h = { f, puts: [], gets: 0, loads: 0, sent: [] };
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'en-GB', timezoneId: 'UTC', colorScheme: 'dark', serviceWorkers: 'block' });
    await c.exposeFunction('__put', (o) => { h.puts.push(o); if (o.less) { f[2] = f[1]; f[1] = f[0]; } f[0] = o.json; return { ok: true }; });
    await c.exposeFunction('__get', (i) => { h.gets++; return f[i] ? { ok: true, json: f[i] } : { ok: false }; });
    await c.addInitScript(`(() => { const R = Date, now = () => ${T0} + (+localStorage.getItem('fake.t') || 0); window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [now()])); } static now() { return now(); } };
      window.__lfCalm = 1; window.__lfNoCyAsk = 1; ${rec ? 'window.__lfNoIntro = 1;' : ''} if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); ${rec ? `localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({}, REC, rec)))});` : ''} ${extra || ''} }
      const P = { caps: () => Promise.resolve({ version: '9.9' }), addListener: () => Promise.resolve({ remove() {} }), sparePut: (o) => window.__put(o), spareGet: (o) => window.__get(o.i) };
      window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: new Proxy(P, { get: (t, k) => k === 'then' ? undefined : t[k] || (() => Promise.resolve({})) }) } }; })();`);
    await c.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => { h.sent.push(r.request().postData() || ''); return r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); });
    const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e))); p.on('load', () => { h.loads++; });
    Object.assign(h, { c, p, rec: () => p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1') || 'null')), spare: (i) => f[i || 0] && JSON.parse(f[i || 0]), wait: async (q, ms) => { const t = Date.now(); while (Date.now() - t < (ms || 25000)) { if (await q()) return true; await p.waitForTimeout(120); } return false; },
      open: async (ms) => { await p.reload(); await p.waitForTimeout(ms || 1500); }, toast: () => p.evaluate(() => [...document.querySelectorAll('.lf-toast')].map((x) => x.textContent).join()),
      hide: async () => { await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; }); await p.waitForTimeout(250); } });
    await p.goto(`${BASE}/lift/`); await p.waitForTimeout(900); return h;
  }
  const many = (n) => Array.from({ length: n }, (_, i) => wo(i));
  await Promise.all([
    (async () => {
      const a = await phone({ wo: many(12), goal: 5 }, "localStorage.setItem('lift.skin.v1', 'teal'); localStorage.setItem('lift.fr.v1', JSON.stringify({ on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'Sam', list: [] }));");
      ok('what is on the phone is copied by itself, all of it: the workouts, the friends and the colour', await a.wait(() => a.f[0]) && a.spare().n === 12 && JSON.parse(a.spare().k['lift.v1']).wo.length === 12 && a.spare().k['lift.skin.v1'] === 'teal' && /ABCD2345/.test(a.spare().k['lift.fr.v1']), a.puts.length);
      ok('to the phone and nowhere else', !a.sent.some((x) => /lift\.v1|"sets"/.test(x)), a.sent.map((x) => x.slice(0, 80)));
      const n0 = a.puts.length; await a.p.waitForTimeout(1500); ok('and not again while nothing has changed', a.puts.length === n0, [n0, a.puts.length]);
      /* the iPhone clears what the page had stored */
      await a.p.evaluate(() => localStorage.clear()); a.loads = 0; await a.open(3200); let r = await a.rec();
      ok('EVERYTHING THE PAGE HAD STORED IS GONE, AND IT ALL COMES BACK BY ITSELF', r && r.wo.length === 12 && r.goal === 5 && await a.p.evaluate(() => localStorage.getItem('lift.skin.v1') + JSON.parse(localStorage.getItem('lift.fr.v1')).code) === 'tealABCD2345', r && r.wo.length);
      ok('without a word, and without the start being asked again', await a.toast() === '' && await a.p.evaluate(() => !document.querySelector('#lfOb') && !!document.querySelector('#lfHome').offsetParent) && a.loads === 2, [await a.toast(), a.loads]);
      /* it cannot be read */
      await a.p.evaluate(() => localStorage.setItem('lift.v1', localStorage.getItem('lift.v1').slice(0, 300))); await a.open(3200); r = await a.rec(); ok('a record that cannot be read comes back whole', r && r.wo.length === 12 && r.goal === 5, r && r.wo.length);
      await a.c.close(); })(),
    (async () => {
      const a = await phone({ wo: many(12) }); await a.wait(() => a.f[0]);
      /* some of it is gone, and one that is here was changed since */
      await a.p.evaluate(() => { const r = JSON.parse(localStorage.getItem('lift.v1')); r.wo = r.wo.slice(0, 7); r.wo[0].x[0].sets[0].r = 15; localStorage.setItem('lift.v1', JSON.stringify(r)); }); await a.open(2200); let r = await a.rec();
      ok('ONLY SOME OF IT GONE: what is missing is put back, and what is here stays as it is', r.wo.length === 12 && r.wo[0].x[0].sets[0].r === 15 && r.wo.every((w, i) => !i || r.wo[i - 1].d <= w.d) && await a.toast() === '', r.wo.length);
      /* deleted by hand, in the app: that is a save */
      await a.p.click('.lf-bar [data-v="cal"]'); await a.p.waitForTimeout(500); await a.p.evaluate(() => { const r = JSON.parse(localStorage.getItem('lift.v1')); r.wo = r.wo.filter((w) => w.id !== 'w3'); localStorage.setItem('lift.v1', JSON.stringify(r)); localStorage.setItem('lift.acct.n.v1', r.wo.length); }); await a.open(2600); r = await a.rec();
      ok('A WORKOUT DELETED BY HAND STAYS DELETED', r.wo.length === 11 && !r.wo.some((w) => w.id === 'w3'), r.wo.length);
      ok('and the spare catches up', await a.wait(() => a.spare().n === 11), a.spare().n);
      /* the newest copy is spoiled */
      const good = a.f[0]; a.f[1] = good; a.f[0] = '{"v":1,"k":{"lift.v1":"{\\"wo\\":['; await a.p.evaluate(() => localStorage.clear()); await a.open(3200); r = await a.rec(); ok('with the newest copy spoiled, the one before it is used', r && r.wo.length === 11, r && r.wo.length);
      await a.c.close(); })(),
    (async () => {
      const a = await phone({ wo: many(8) }); await a.wait(() => a.f[0]); const kept = a.f[0]; a.puts.length = 0;
      /* no room to put it back */
      await a.p.evaluate(() => { localStorage.clear(); const n = 1 << 20; let k = 0, q = n; while (q > 0) { try { localStorage.setItem('fill' + k++, 'x'.repeat(q)); } catch (e) { q >>= 1; } } }); a.loads = 0; await a.open(3500);
      ok('with no room to put it back it does not open again for ever, and the copy is not written over', a.loads <= 2 && a.f[0] === kept, [a.loads, a.f[0] === kept]);
      await a.p.evaluate(() => { Object.keys(localStorage).filter((q) => /^fill/.test(q)).forEach((q) => localStorage.removeItem(q)); localStorage.removeItem('lift.v1'); localStorage.removeItem('lift.acct.n.v1'); }); await a.open(3200); const r = await a.rec(); ok('and with room again it is all there', r && r.wo.length === 8, r && r.wo && r.wo.length); await a.c.close(); })(),
    (async () => {
      const a = await phone(null); await a.p.waitForTimeout(3500); ok('a new phone starts as it always has, and keeps no copy of nothing', await a.p.evaluate(() => !!document.querySelector('#lfOb')) && a.puts.length === 0 && a.gets === 3, [a.puts.length, a.gets]); await a.c.close(); })(),
    (async () => {
      const a = await phone({ wo: many(6) }); await a.wait(() => a.f[0]); await a.p.click('#lfGo'); await a.p.waitForTimeout(900); const n0 = a.puts.length; for (let i = 0; i < 5; i++) { await a.p.evaluate(() => { const b = [...document.querySelectorAll('.lf-ok')].find((x) => x.offsetParent && x.getAttribute('aria-pressed') !== 'true'); if (b) b.click(); }); await a.p.waitForTimeout(900); }
      ok('a workout is never held up by copying', a.puts.length === n0, [n0, a.puts.length]); await a.hide(); ok('putting the app away keeps where it had got to, sets and all', a.puts.length === n0 + 1 && !!a.spare().k['lift.active.v1'], [n0, a.puts.length]); await a.c.close(); })(),
  ]);
  ok('no page errors', errors.length === 0, errors.slice(0, 3));
  await browser.close(); console.log(`\n  ${pass} passed, ${fail} failed\n`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
