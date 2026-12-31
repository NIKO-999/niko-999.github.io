/* ═══════════════════════════════════════════════════════════════
   SOLVA — THE SPARE. Nothing logged is ever lost: the iPhone app keeps a
   copy in a file of its own, and what goes missing from the page's storage
   is put back as it opens, without a word.

   The iPhone's own half (LiftWidgetsPlugin.swift, sparePut and spareGet) is
   stood in for by three files kept in this process, which outlive the page
   as the real ones do. What the page has stored is wiped, spoiled and cut
   short here the way an iPhone short of room would.
   AND THE SAFE: the same copy in the iPhone's Keychain, which outlives the app
   being deleted. `del` is that: a new page, no files, the safe as it was, and
   the plugin's own rules about when it may be written over kept here too.
   That the Keychain really does keep it is seen on a simulated iPhone
   (ios-wrapper/native/safe-check.sh).
   The clock is frozen at Friday 30 October 2026, 18:00, moved on by hand.
   ═══════════════════════════════════════════════════════════════ */
const { chromium, chrome, BASE } = require('./lib.js');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log(`  \x1b[32m✓\x1b[0m ${name}`); } else { fail++; console.log(`  \x1b[31m✗ FAIL\x1b[0m ${name}` + (extra === undefined ? '' : ` → ${JSON.stringify(extra)}`)); } };
const T0 = Date.parse('2026-10-30T18:00:00Z'), wo = (i) => { const d = new Date(Date.UTC(2026, 6, 1 + i * 2)).toISOString().slice(0, 10); return { id: 'w' + i, d, s: Date.parse(d + 'T07:00:00Z'), e: Date.parse(d + 'T08:00:00Z'), n: 'Push', rt: null, x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60 + i, r: 8 }] }] }; };
const REC = { unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, cyAsk: 1, wkSum: '9999-12-31', wkDone: '9999-12-31', moSum: '9999-12', prog: 'ul' };
(async () => {
  const browser = await chromium.launch({ executablePath: chrome(), args: ['--no-sandbox'] }), errors = [];
  async function phone(rec, extra, o) {
    o = o || {}; const f = [null, null, null], h = { f, puts: [], gets: 0, loads: 0, sent: [], safe: o.safe || null, own: false, no: o.no || 0, slow: o.slow || 0, net: true, cloud: null };
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'en-GB', timezoneId: 'UTC', colorScheme: 'dark', serviceWorkers: 'block' });
    await c.exposeFunction('__put', (o) => { h.puts.push(o); if (o.less) { f[2] = f[1]; f[1] = f[0]; } f[0] = o.json; if (!h.own && !o.take && h.safe) return { ok: true, left: !h.no }; h.safe = { n: JSON.parse(o.json).n, json: o.json }; h.own = true; return { ok: true, left: false }; });
    await c.exposeFunction('__cloud', (w, q) => { (h.cl = h.cl || []).push(w); if (w === 'put') h.cloud = q; if (w === 'drop') h.cloud = null; return w === 'get' ? { ok: true, meta: h.cloud ? h.cloud.meta : '' } : { ok: true }; });
    await c.exposeFunction('__drop', () => { f.fill(null); h.safe = null; h.own = true; return { ok: !o.stuck }; });
    await c.exposeFunction('__get', async (i) => { h.gets++; if (i === 3) { if (h.slow) await new Promise((q) => setTimeout(q, h.slow)); if (h.no) { h.no--; h.own = false; return { ok: false, why: 'busy' }; } if (!h.safe) return { ok: false, why: 'none' }; h.own = false; return h.safe.json === 'x' ? { ok: false, why: 'spoiled' } : { ok: true, json: h.safe.json }; } return f[i] ? { ok: true, json: f[i] } : { ok: false }; });
    await c.addInitScript(`(() => { const R = Date, now = () => ${T0} + (+localStorage.getItem('fake.t') || 0); window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [now()])); } static now() { return now(); } };
      window.__lfCalm = 1; window.__lfNoCyAsk = 1; ${o.pre || ''} if (!sessionStorage.getItem('seeded') && !localStorage.getItem('fake.seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('fake.seeded', '1'); ${rec ? `localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({}, REC, rec)))});` : ''} ${extra || ''} } if (localStorage.getItem('lift.v1')) window.__lfNoIntro = 1;
      const P = { caps: () => Promise.resolve({ version: '9.9', health: ${!!o.hk}, cloud: ${!!o.icl} }), cloudGet: () => window.__cloud('get'), cloudPut: (q) => window.__cloud('put', q), cloudDrop: () => window.__cloud('drop'), healthAuth: () => { window.__hk = 1; return Promise.resolve({ ok: true }); }, healthSave: (w) => { (window.__sv = window.__sv || []).push(!!window.__hk); return Promise.resolve({ ok: !!window.__hk }); }, addListener: () => Promise.resolve({ remove() {} }), sparePut: (o) => window.__put(o), spareGet: (o) => window.__get(o.i), spareDrop: () => window.__drop() };
      window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: new Proxy(P, { get: (t, k) => k === 'then' ? undefined : t[k] || (() => Promise.resolve({})) }) } }; })();`);
    await c.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => { h.sent.push(r.request().postData() || ''); (h.did = h.did || []).push(r.request().method() + ' ' + new URL(r.request().url()).pathname); if (!h.net) return r.abort(); return r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); });
    const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e))); p.on('load', () => { h.loads++; });
    Object.assign(h, { c, p, rec: () => p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1') || 'null')), spare: (i) => f[i || 0] && JSON.parse(f[i || 0]), wait: async (q, ms) => { const t = Date.now(); while (Date.now() - t < (ms || 25000)) { if (await q()) return true; await p.waitForTimeout(120); } return false; },
      open: async (ms) => { await p.reload(); await p.waitForTimeout(ms || 1500); }, toast: () => p.evaluate(() => [...document.querySelectorAll('.lf-toast')].map((x) => x.textContent).join()),
      hide: async () => { await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; }); await p.waitForTimeout(250); } });
    await p.goto(`${BASE}/lift/`); await p.waitForTimeout(900); return h;
  }
  /* the app deleted and put back on: nothing of the page's, none of the files, and the safe as it was left */
  const del = async (a, o) => { const safe = a.safe && Object.assign({}, a.safe); await a.c.close(); return phone(null, '', Object.assign({ safe }, o)); };
  const many = (n) => Array.from({ length: n }, (_, i) => wo(i));
  /* ── THE APP DELETED BY ACCIDENT, on request ── by itself, since how long it takes is what it is about */
  await (async () => {
    let a = await phone({ wo: many(12), goal: 5, sex: 'f', hk: true, hkr: true, prog: 'ul' }, "localStorage.setItem('lift.skin.v1', 'teal'); localStorage.setItem('lift.note.v1', '{\"r\":1}'); localStorage.setItem('lift.fr.v1', JSON.stringify({ on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'Sam', list: [] }));");
    ok('the iPhone is given the same copy for its safe', await a.wait(() => a.safe && a.safe.n === 12), a.safe && a.safe.n);
    a = await del(a, { hk: 1, slow: 500, pre: "new MutationObserver(() => { const c = document.querySelector('.ob-wel .ob-c'); if (c && c.style.getPropertyValue('--nl')) sessionStorage.setItem('sawStart', sessionStorage.getItem('sawStart') || Math.round(performance.now()) + 'ms of ' + document.querySelector('#lfOb').dataset.t); }).observe(document, { subtree: true, childList: true, attributes: true });" });
    const back = await a.wait(async () => { const r = await a.rec().catch(() => null); return r && r.wo.length === 12; }, 9000); await a.p.waitForTimeout(1500); const r = await a.rec(), q = await a.p.evaluate(() => [localStorage.getItem('lift.skin.v1'), JSON.parse(localStorage.getItem('lift.fr.v1')).code, localStorage.getItem('lift.note.v1'), !document.querySelector('#lfOb'), !!document.querySelector('#lfHome').offsetParent, sessionStorage.getItem('sawStart')]);
    ok('DELETED AND PUT BACK ON, IT OPENS AS IT WAS LEFT: workouts, goal, friends and colour', back && r.goal === 5 && r.sex === 'f' && q[0] === 'teal' && q[1] === 'ABCD2345' && q[4], [r && r.wo.length, q]);
    ok('the start is never seen, nothing is asked and nothing is said', q[3] && !q[5] && await a.toast() === '' && await a.p.evaluate(() => !document.querySelector('.lf-sheet.is-up')), q);
    ok('and what went with the app, its answer about notifications, can be asked again', q[2] === null, q[2]);
    ok('the safe goes on from there', await a.wait(() => a.own && a.safe.n === 12 && a.puts.length > 0), [a.own, a.puts.length]);
    /* the iPhone forgot it was allowed to write to Health as well: it is asked again as the next workout is saved, and that one goes in */
    ok('Insights is asked for again, and saving to Health is still on', !r.hkr && r.hk === true, [r.hkr, r.hk]);
    const go = async (q) => a.wait(() => a.p.evaluate((q) => { const e = [...document.querySelectorAll(q)].filter((x) => x.offsetParent && !x.disabled).pop(); if (e) e.click(); return !!e; }, q), 6000);
    await a.p.evaluate(() => localStorage.setItem('lift.active.v1', JSON.stringify({ s: Date.now() - 18e5, n: 'Push', rt: null, note: '', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8, ok: true }, { w: 60, r: 8, ok: true }] }] }))); await a.open(1500); await go('#lfFinHd, #lfFinishBar'); await a.p.waitForTimeout(700); await a.wait(() => a.p.evaluate(() => { const b = [...document.querySelectorAll('.lf-sheet:not(.lf-session) button')].filter((x) => x.offsetParent && x.textContent.trim() === 'Finish').pop(); if (b) b.click(); return !!b; }), 4000);
    ok('the next workout asks for Health again, and is saved there', await a.wait(() => a.p.evaluate(() => (window.__sv || []).join() === 'false,true')) && (await a.rec()).wo.length === 13 && await a.p.evaluate(() => localStorage.getItem('lift.hkre.v1') === null), [await a.p.evaluate(() => window.__sv), (await a.rec()).wo.length]);
    await a.wait(() => a.safe.n === 13); await a.open(1500);
    /* one deleted by hand, and then the app again */
    await a.p.click('.lf-bar [data-v="cal"]'); await a.p.evaluate(() => { const r = JSON.parse(localStorage.getItem('lift.v1')); r.wo = r.wo.filter((w) => w.id !== 'w3'); localStorage.setItem('lift.v1', JSON.stringify(r)); localStorage.setItem('lift.acct.n.v1', r.wo.length); }); await a.open(1500);
    await a.wait(() => a.safe.n === 12); a = await del(a); await a.wait(async () => { const r = await a.rec().catch(() => null); return r && r.wo.length > 5; }); const r2 = await a.rec(); ok('one deleted by hand does not come back with the rest', r2.wo.length === 12 && !r2.wo.some((w) => w.id === 'w3'), r2.wo.length); await a.c.close(); })();
  await Promise.all([
    (async () => {
      const a = await phone({ wo: many(12), goal: 5 }, "localStorage.setItem('lift.skin.v1', 'teal'); localStorage.setItem('lift.fr.v1', JSON.stringify({ on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'Sam', list: [] }));");
      ok('what is on the phone is copied by itself, all of it: the workouts, the friends and the colour', await a.wait(() => a.f[0]) && a.spare().n === 12 && JSON.parse(a.spare().k['lift.v1']).wo.length === 12 && a.spare().k['lift.skin.v1'] === 'teal' && /ABCD2345/.test(a.spare().k['lift.fr.v1']), a.puts.length);
      ok('to the phone and nowhere else', !a.sent.some((x) => /lift\.v1|"sets"/.test(x)), a.sent.map((x) => x.slice(0, 80)));
      const n0 = a.puts.length; await a.p.waitForTimeout(1500); ok('and not again while nothing has changed', a.puts.length === n0, [n0, a.puts.length]);
      /* the iPhone clears what the page had stored */
      await a.p.evaluate(() => localStorage.clear()); a.loads = 0; await a.open(3200); let r = await a.rec();
      ok('EVERYTHING THE PAGE HAD STORED IS GONE, AND IT ALL COMES BACK BY ITSELF', r && r.wo.length === 12 && r.goal === 5 && await a.p.evaluate(() => localStorage.getItem('lift.skin.v1') + JSON.parse(localStorage.getItem('lift.fr.v1')).code) === 'tealABCD2345', r && r.wo.length);
      ok('without a word, and without the start being asked again', await a.toast() === '' && await a.p.evaluate(() => !document.querySelector('#lfOb') && !!document.querySelector('#lfHome').offsetParent) && a.loads >= 1 && a.loads <= 2, [await a.toast(), a.loads]);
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
      const a = await phone(null); await a.p.waitForTimeout(3500); ok('a new phone starts as it always has, and keeps no copy of nothing', await a.p.evaluate(() => !!document.querySelector('#lfOb')) && a.puts.length === 0 && a.gets === 4 && !a.safe, [a.puts.length, a.gets]); await a.c.close(); })(),
    (async () => {
      const a = await phone({ wo: many(6) }); await a.wait(() => a.f[0]); await a.p.click('#lfGo'); await a.p.waitForTimeout(900); const n0 = a.puts.length; for (let i = 0; i < 5; i++) { await a.p.evaluate(() => { const b = [...document.querySelectorAll('.lf-ok')].find((x) => x.offsetParent && x.getAttribute('aria-pressed') !== 'true'); if (b) b.click(); }); await a.p.waitForTimeout(900); }
      ok('a workout is never held up by copying', a.puts.length === n0, [n0, a.puts.length]); await a.hide(); ok('putting the app away keeps where it had got to, sets and all', a.puts.length === n0 + 1 && !!a.spare().k['lift.active.v1'], [n0, a.puts.length]); await a.c.close(); })(),
    (async () => {
      /* EVERYTHING THERE WAS, not only the workouts: the cycle, body weight, pounds, the goal, friends and the colour. The safe will not answer as it opens */
      const RICH = { wo: many(9), goal: 5, unit: 'lb', sex: 'f', cy: { on: 1, cl: 30, pl: 4, d: { '2026-10-02': 2, '2026-10-03': 2 }, sx: {} }, bw: [{ d: '2026-10-01', kg: 61 }, { d: '2026-10-08', kg: 60.5 }] }, XT = "localStorage.setItem('lift.skin.v1', 'teal'); localStorage.setItem('lift.fr.v1', JSON.stringify({ on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'Sam', list: [] }));";
      const all = async (a, n) => { const r = await a.rec(), q = await a.p.evaluate(() => [localStorage.getItem('lift.skin.v1'), (JSON.parse(localStorage.getItem('lift.fr.v1')) || {}).code]); return [r.wo.length === n && r.unit === 'lb' && r.goal === 5 && r.cy && Object.keys(r.cy.d).length === 2 && r.cy.cl === 30 && r.bw.length === 2 && q.join() === 'teal,ABCD2345', [r.wo.length, r.unit, r.goal, r.cy, r.bw, q]]; };
      const past = async (a) => { await a.p.waitForSelector('.ob-wel.i4', { timeout: 40000 }); await a.p.click('#lfObGo'); for (const k of ['sex', 'yrs', 'aim', 'days', 'way']) { await a.p.waitForSelector(`.ob-p.is-on[data-p="${k}"]:not(.is-by)`); await a.p.waitForTimeout(350); await a.p.click('.ob-no'); } await a.p.waitForSelector('#lfOb', { state: 'detached', timeout: 30000 }); };
      let a = await phone(RICH, XT); await a.wait(() => a.safe); a = await del(a, { no: 2 }); const early = await a.wait(async () => { const r = await a.rec().catch(() => null); return r && r.wo.length === 9; }, 9000); await a.p.waitForTimeout(1200); let q = await all(a, 9);
      ok('A SAFE THAT IS BUSY AS IT OPENS IS ASKED AGAIN, and all of it comes back while the start is still up', early && q[0] && await a.p.evaluate(() => !document.querySelector('#lfOb')), q[1]);
      /* it goes on being busy, and somebody has begun again, and trained, before it answers */
      a = await del(a, { no: 1e6 }); const n0 = a.safe.n; await past(a); await a.p.waitForTimeout(400); ok('begun again, what is in it is not touched', a.safe.n === n0 && a.safe.n === 9, a.safe.n);
      await a.p.evaluate(() => { const r = JSON.parse(localStorage.getItem('lift.v1')); r.wo.push({ id: 'new1', d: '2026-10-30', s: Date.now() - 36e5, e: Date.now(), n: 'Pull', rt: null, x: [{ id: 'row', n: 'Row', sets: [{ w: 50, r: 8 }] }] }); localStorage.setItem('lift.v1', JSON.stringify(r)); localStorage.setItem('lift.acct.n.v1', 1); }); a.no = 0; await a.open(1200);
      const mixed = await a.wait(async () => { const r = await a.rec().catch(() => null); return r && r.wo.length === 10; }, 30000); await a.p.waitForTimeout(1500); q = await all(a, 10);
      ok('AND THEN ALL OF IT COMES BACK WITH WHAT WAS LOGGED SINCE, without a word', mixed && q[0] && (await a.rec()).wo.some((w) => w.id === 'new1') && await a.toast() === '', q[1]);
      ok('and that is what the safe keeps from then on, asked for once', await a.wait(() => a.own && a.safe.n === 10 && Object.keys(JSON.parse(JSON.parse(a.safe.json).k['lift.v1']).cy.d).length === 2), [a.own, a.safe.n]); const l0 = a.loads; await a.p.waitForTimeout(6000); ok('it does not open itself again after that', a.loads === l0, [l0, a.loads]); await a.c.close(); })(),
    (async () => {
      /* a cycle and a body weight, and no workout yet */
      let a = await phone({ wo: [], sex: 'f', cy: { on: 1, cl: 28, pl: 5, d: { '2026-10-02': 2 }, sx: {} }, bw: [{ d: '2026-10-01', kg: 61 }] }); await a.wait(() => a.safe); a = await del(a); await a.wait(async () => { const r = await a.rec().catch(() => null); return r && r.setup; }); await a.p.waitForTimeout(1200); const r = await a.rec();
      ok('with no workout logged yet, the cycle and body weight come back all the same', r.setup === true && r.cy && r.cy.d['2026-10-02'] === 2 && r.bw.length === 1 && await a.p.evaluate(() => !document.querySelector('#lfOb')), r); await a.c.close(); })(),
    (async () => {
      /* a copy that cannot be read is given up once there is something better */
      const a = await phone({ wo: many(2) }, '', { safe: { n: 40, json: 'x' } }); ok('a copy in the safe that cannot be read is given up for this one', await a.wait(() => a.safe.n === 2) && (await a.rec()).wo.length === 2, a.safe.n); await a.c.close(); })(),
    /* ── DELETE EVERYTHING ── */
    (async () => {
      const a = await phone({ wo: many(5) }, "localStorage.setItem('lift.fr.v1', JSON.stringify({ on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'Sam', list: [] }));"), tap = async (q) => { await a.wait(() => a.p.evaluate((q) => { const e = [...document.querySelectorAll(q)].filter((x) => x.offsetParent).pop(); if (e) e.click(); return !!e; }, q), 8000); await a.p.waitForTimeout(600); }; await a.wait(() => a.safe);
      const ask = async () => { await tap('.lf-bar [data-v="you"]'); await tap('#lfSet'); await tap('#lfBkT'); for (let i = 0; i < 3; i++) { await tap('#lfErase'); if (await a.p.waitForSelector('.lf-sheet.is-up .is-log', { timeout: 5000 }).then(() => 1, () => 0)) break; } await a.p.waitForTimeout(300); return a.p.evaluate(() => { const s = [...document.querySelectorAll('.lf-sheet.is-up')].pop(); return [s.innerText.replace(/\s+/g, ' '), s.classList.contains('is-rm') || !!s.querySelector('.lf-lt.is-bad, .is-rm') || !!document.querySelector('.is-rm')]; }); };
      const q = await ask(); ok('Delete everything asks first, on the red card, and says what goes', /^Delete everything\? Your 5 workouts, splits and medals go from this iPhone, and cannot be brought back\./.test(q[0]) && q[1], q);
      a.net = false; await tap('.lf-sheet.is-up .is-log'); await a.p.waitForTimeout(900); ok('with no signal and Friends on nothing goes, and it says so', (await a.rec()).wo.length === 5 && a.safe && a.f[0] && /No signal, so nothing on this iPhone was deleted/.test(await a.toast()), await a.toast());
      a.net = true; await a.p.reload(); await a.p.waitForTimeout(1200); await ask(); a.did = []; await tap('.lf-sheet.is-up .is-log'); await a.p.waitForSelector('#lfOb', { timeout: 9000 }); await a.p.waitForTimeout(3000);
      ok('then all of it is gone: the workouts, the files, the safe, and what friends see', a.did.includes('DELETE /v1/lift/ABCD2345') && !a.safe && a.f.every((x) => !x) && !((await a.rec()) || { wo: [] }).wo.length && await a.p.evaluate(() => !localStorage.getItem('lift.fr.v1') || !JSON.parse(localStorage.getItem('lift.fr.v1')).code), [a.did, a.safe]);
      ok('and it opens as it did the first time', await a.p.evaluate(() => !!document.querySelector('#lfOb'))); await a.c.close(); })(),
    (async () => {
      /* NOTHING PUTS ITSELF BACK ON THE WAY OUT: a save waiting for iCloud, and a workout friends are being shown */
      const a = await phone({ wo: many(5) }, "localStorage.setItem('lift.fr.v1', JSON.stringify({ on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'Sam', list: [{ c: 'WXYZ2345', n: 'Alex', s: { secret: 12345 } }] })); localStorage.setItem('lift.active.v1', JSON.stringify({ s: Date.now() - 6e5, n: 'Push', rt: null, note: '', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8, ok: true }, { w: 60, r: 8 }] }] }));", { icl: 1 });
      await a.wait(() => a.cloud && a.safe); ok('iCloud is given who your friends are, never how they are getting on', /WXYZ2345/.test(a.cloud.json) && !/secret|12345/.test(a.cloud.json));
      const tap = async (q) => { await a.wait(() => a.p.evaluate((q) => { const e = [...document.querySelectorAll(q)].filter((x) => x.offsetParent && !x.closest('[inert]')).pop(); if (e) e.click(); return !!e; }, q), 8000); await a.p.waitForTimeout(600); };
      await tap('.lf-session.is-up .lf-x, .lf-session.is-up [aria-label^="Put"], .lf-session.is-up .lf-ss-dn'); await tap('.lf-bar [data-v="you"]'); await tap('#lfGoal button:nth-child(6)'); await tap('#lfSet'); await tap('#lfBkT');
      for (let i = 0; i < 3; i++) { await tap('#lfErase'); if (await a.p.waitForSelector('.lf-sheet.is-rm.is-up .is-log', { timeout: 5000 }).then(() => 1, () => 0)) break; }
      a.did = []; a.cl = []; await tap('.lf-sheet.is-rm.is-up .is-log'); await a.p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; }).catch(() => {}); await a.p.waitForSelector('#lfOb', { timeout: 12000 }); await a.p.waitForTimeout(3000);
      const at = a.did.indexOf('DELETE /v1/lift/ABCD2345'); ok('NOTHING IS SENT AGAIN ONCE IT HAS BEEN DELETED, to iCloud or for friends to see, even with a save waiting and a workout open', at >= 0 && !a.did.slice(at + 1).some((x) => /^PUT/.test(x)) && a.cl.includes('drop') && a.cloud === null && !a.safe, [a.did, a.cl]); await a.c.close(); })(),
  ]);
  ok('no page errors', errors.length === 0, errors.slice(0, 3));
  await browser.close(); console.log(`\n  ${pass} passed, ${fail} failed\n`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
