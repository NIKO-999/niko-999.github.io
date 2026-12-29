/* ═══════════════════════════════════════════════════════════════
   SOLVA — ACCOUNTS. Continue with Apple and Continue with Google, from the
   press to the workouts being on the next phone.

   THE SERVER IS THE REAL ONE: worker/index.js runs in this process, and
   every phone here talks to it. Only the two ends that cannot be here are
   stood in for: the iPhone's own sign-in box (SolvaSignIn.swift), which
   hands over a token signed with a key made here, and the page Apple and
   Google publish their keys on. So a sign-in that works here is one the
   server checked, and a workout on the second phone went up and came down.

   What this cannot show is Apple's box itself, on a real iPhone.
   The clock is frozen at Friday 30 October 2026, 18:00, moved on by hand.
   ═══════════════════════════════════════════════════════════════ */
const { chromium, chrome, BASE } = require('./lib.js'), C = require('crypto'), path = require('path');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log(`  \x1b[32m✓\x1b[0m ${name}`); }
  else { fail++; console.log(`  \x1b[31m✗ FAIL\x1b[0m ${name}` + (extra === undefined ? '' : ` → ${JSON.stringify(extra)}`)); }
};
const SHOT = process.env.AC_SHOT || '', GID = '123-abc.apps.googleusercontent.com', T0 = Date.parse('2026-10-30T18:00:00Z');
const wo = (i, d, src) => Object.assign({ id: 'w' + i, d, s: Date.parse(d + 'T07:00:00Z'), e: Date.parse(d + 'T08:00:00Z'), n: 'Push', rt: null, x: src ? [] : [{ id: 'bench', n: 'Bench press', sets: [{ w: 60 + i, r: 8 }] }] }, src ? { src, cd: { k: 'run', m: 30 } } : {});
const many = (n, from) => Array.from({ length: n }, (_, i) => wo((from || 0) + i, new Date(Date.UTC(2026, 5, 1 + ((from || 0) + i) * 2)).toISOString().slice(0, 10)));
const REC = { unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, cyAsk: 1, wkSum: '9999-12-31', wkDone: '9999-12-31', moSum: '9999-12', prog: 'ul' };

(async () => {
  /* ── the server, Apple and Google */
  const W = await import('file://' + path.resolve(__dirname, '..', 'worker', 'index.js'));
  const mk = (kid) => { const k = C.generateKeyPairSync('rsa', { modulusLength: 2048 }); return { kid, priv: k.privateKey, jwk: Object.assign(k.publicKey.export({ format: 'jwk' }), { kid, alg: 'RS256' }) }; }, A = mk('a'), G = mk('g');
  const hubs = new Map(), kvm = new Map(), store = () => { const m = new Map(); return { m, /* a copy, and not at once, as the real one does: handing back the thing itself hid two phones saving over each other */ get: async (k) => { await new Promise(setImmediate); return structuredClone(m.get(k)); }, put: async (k, v) => { if (typeof k === 'object') Object.keys(k).forEach((q) => m.set(q, structuredClone(k[q]))); else m.set(k, structuredClone(v)); }, delete: async (k) => { m.delete(k); }, deleteAll: async () => { m.clear(); } }; };
  const env = { GOOGLE_IOS: GID, SCHED: { get: async (k) => kvm.get(k) || null, put: async (k, v) => { kvm.set(k, v); }, delete: async (k) => { kvm.delete(k); }, list: async () => ({ keys: [] }) },
    LIVE: { idFromName: (n) => n, get: (id) => { if (!hubs.has(id)) { const st = store(); hubs.set(id, { st, h: new W.LiveHub({ storage: st }) }); } return { fetch: (u, i) => hubs.get(id).h.fetch(new Request(u, i)) }; } } };
  const real = globalThis.fetch; globalThis.fetch = async (u, i) => { u = String(u); if (u.includes('appleid.apple.com/auth/keys')) return new Response(JSON.stringify({ keys: [A.jwk] })); if (u.includes('oauth2/v3/certs')) return new Response(JSON.stringify({ keys: [G.jwk] })); return real(u, i); };
  const b64 = (x) => Buffer.from(x).toString('base64url'), sign = (p, sub, over) => { const k = p === 'a' ? A : G, nonce = C.randomBytes(32).toString('hex'), n = Math.floor(Date.now() / 1000), t = b64(JSON.stringify({ alg: 'RS256', kid: k.kid })) + '.' + b64(JSON.stringify(Object.assign({ iss: p === 'a' ? 'https://appleid.apple.com' : 'https://accounts.google.com', aud: p === 'a' ? 'com.nikorapullin.lift' : GID, exp: n + 600, iat: n, sub, nonce: C.createHash('sha256').update(nonce).digest('hex') }, over))); return { ok: true, jwt: t + '.' + C.sign('RSA-SHA256', Buffer.from(t), k.priv).toString('base64url'), nonce, code: '' }; };
  const box = () => { const a = [...hubs].filter(([k, v]) => k.startsWith('acct:') && v.st.m.has('a')); return a.map(([k, v]) => { const m = v.st.m, h = m.get('a'); let t = ''; for (let i = 0; i < h.k; i++) t += m.get('r' + i); return { k, h, o: t ? JSON.parse(t) : null, t }; }); };

  const browser = await chromium.launch({ executablePath: chrome(), args: ['--no-sandbox'] }), errors = [], calls = [];
  /* rec: null is a new phone. o.who: which person presses. o.apple false: an app not signed for it. */
  async function phone(rec, o) {
    o = o || {}; let net = true, answer = null;
    const c = await browser.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, deviceScaleFactor: SHOT ? 2 : 1, isMobile: true, hasTouch: true, locale: 'en-GB', timezoneId: 'UTC', colorScheme: 'dark', serviceWorkers: 'block' });
    if (!o.live) await c.addInitScript('window.__lfCalm = 1');
    await c.exposeFunction('__sign', (p, client) => { calls.push([p, client]); if (answer) return answer; return sign(p, o.who || 'sam'); });
    await c.addInitScript(`(() => { const R = Date, k = 'fake.t'; const now = () => ${T0} + (+localStorage.getItem(k) || 0); window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [now()])); } static now() { return now(); } };
      ${rec || o.nostart ? 'window.__lfNoIntro = 1;' : ''} window.__lfNoCyAsk = 1; const seed = (k, v) => { if (v !== null && localStorage.getItem(k) === null) localStorage.setItem(k, v); };
      seed('lift.mode.v1', 'dark'); seed('lift.v1', ${JSON.stringify(rec ? JSON.stringify(Object.assign({}, REC, rec)) : null)}); ${o.fr ? `seed('lift.fr.v1', ${JSON.stringify(JSON.stringify(o.fr))});` : ''} ${o.skin ? `seed('lift.skin.v1', '${o.skin}');` : ''}
      const P = { caps: () => Promise.resolve({ health: false, group: false, cloud: false, apple: ${o.apple === false ? 'false' : 'true'}, version: '9.9' }), addListener: () => Promise.resolve({ remove() {} }), signIn: (a) => window.__sign(a.p, a.client || '') };
      if (${o.web ? 'false' : 'true'}) window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: new Proxy(P, { get: (t, k) => k === 'then' ? undefined : t[k] || (() => Promise.resolve({})) }) } }; })();`);
    await c.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, async (r) => {
      const q = r.request(), u = new URL(q.url()); if (!u.pathname.startsWith('/v1/acct')) return r.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
      if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
      if (!net || net !== true && net(u, q.method())) return r.abort(); h.sent.push(q.method() + ' ' + u.pathname.slice(8) + (q.postData() ? ' ' + q.postData().length : ''));
      const a = await W.default.fetch(new Request(u, { method: q.method(), headers: Object.assign({}, q.headers(), { origin: 'capacitor://localhost' }), body: q.method() === 'GET' ? undefined : q.postData() || undefined }), env);
      await r.fulfill({ status: a.status, headers: Object.assign({}, Object.fromEntries(a.headers), { 'access-control-allow-origin': '*' }), body: await a.text() });
    });
    await c.route(/\/lift\/(\?.*)?$/, async (r) => { const q = await r.fetch(); let t = await q.text(); const i = t.lastIndexOf('})();'); t = t.slice(0, i) + 'window.__lf = { get S() { return S; }, get me() { return acMe; }, save: lfSave, sync: acSync, back: lfApplyBackup, render: lfRender };\n' + t.slice(i); await r.fulfill({ response: q, body: t, headers: Object.assign({}, q.headers(), { 'content-length': undefined }) }); });
    const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e)));
    const h = { c, p, sent: [], net: (v) => { net = v; }, answer: (v) => { answer = v; },
      rec: () => p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1'))), ac: () => p.evaluate(() => JSON.parse(localStorage.getItem('lift.acct.v1'))), ids: async () => (await h.rec()).wo.map((w) => w.id).join(),
      tap: async (q, wait) => { const n = await p.evaluate((q) => { const e = [...document.querySelectorAll(q)].filter((x) => x.offsetParent && !x.disabled).pop(); if (e) e.click(); return !!e; }, q); await p.waitForTimeout(wait || 450); return n; },
      toast: () => p.evaluate(() => [...document.querySelectorAll('.lf-toast')].map((x) => x.textContent).join('|')), card: () => p.evaluate(() => { const w = document.querySelector('.ac-w'); return w ? w.innerText.replace(/\s*\n\s*/g, '|') : ''; }),
      open: async () => { await h.tap('.lf-bar [data-v="you"]'); return h.tap('#lfAcctQ'); }, shut: async () => { await p.evaluate(() => { const x = [...document.querySelectorAll('.lf-sheet.is-up .lf-x')].pop(); if (x) x.click(); }); await p.waitForTimeout(450); },
      until: async (f, ms, a) => { try { await p.waitForFunction(f, a, { timeout: ms || 9000, polling: 100 }); return true; } catch (e) { return false; } },
      settle: () => h.until(() => { const a = JSON.parse(localStorage.getItem('lift.acct.v1')); return a && a.sig && a.rev > 0; }),
      /* away and back, a while later */
      hide: async () => { await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; }); await p.waitForTimeout(500); },
      back: async (min) => { await p.evaluate((m) => { localStorage.setItem('fake.t', (+localStorage.getItem('fake.t') || 0) + m * 60000); document.dispatchEvent(new Event('visibilitychange')); }, min || 5); await p.waitForTimeout(1700); },
      /* what a day of using it does to the record, saved the way the app saves it: with the page closed and opened */
      edit: async (f, a, lost) => { await p.evaluate(([f, a, lost]) => { const r = JSON.parse(localStorage.getItem('lift.v1')), was = r.wo.map((w) => w.id); (0, eval)('(' + f + ')')(r, a); localStorage.setItem('lift.v1', JSON.stringify(r)); /* every save the app makes says how many there are, and what was deleted by hand */ if (!lost) { localStorage.setItem('lift.acct.n.v1', r.wo.length); const d = JSON.parse(localStorage.getItem('lift.acct.del.v1') || '{}'), now = r.wo.map((w) => w.id); was.filter((q) => !now.includes(q)).forEach((q) => { d[q] = Date.now(); }); localStorage.setItem('lift.acct.del.v1', JSON.stringify(d)); } }, [f.toString(), a, lost]); await p.reload(); await p.waitForTimeout(700); },
      saved: async (n) => { const t = Date.now(); while (Date.now() - t < 12000) { const b = box().filter((x) => x.o)[0]; if (b && n(b.o)) return true; await p.waitForTimeout(150); } return false; },
      shot: async (n) => { if (SHOT) await p.screenshot({ path: `${SHOT}/${n}.png` }); } };
    await p.goto(`${BASE}/lift/`); await p.waitForTimeout(o.wait || 900); return h;
  }
  if (process.env.WORLDS) { globalThis.__only = 1; }
  const seen = async (h) => (await h.until(() => { const w = document.querySelector('.ob-wel'); return w && w.classList.contains('i4'); }, 14000)) && h.p.evaluate(() => [...document.querySelectorAll('.ob-wel .ob-f button, .ob-wel .ob-f a')].filter((e) => e.offsetParent).map((e) => ({ t: e.textContent.trim(), y: Math.round(e.getBoundingClientRect().top), b: Math.round(e.getBoundingClientRect().bottom), h: Math.round(e.getBoundingClientRect().height) })).sort((a, b) => a.y - b.y));

  /* ── THE FIRST PAGE */
  const nu = await phone(null, { live: !!SHOT, who: 'new' }); let l = await seen(nu); await nu.p.waitForTimeout(SHOT ? 1500 : 700); l = await seen(nu); await nu.shot('first');
  ok('the first page offers Apple, then Google, with Skip straight under them and the small ways out last', l && l.length === 5 && l[0].t === 'Continue with Apple' && l[1].t === 'Continue with Google' && l[2].t === 'Skip' && l[2].y - l[1].b < 12 && l[3].y >= l[2].b && l[4].y === l[3].y, l);
  ok('and still has the way in for somebody with a backup, and the policy', l && l.some((x) => /used Solva before/.test(x.t)) && l.some((x) => x.t === 'Privacy'), l);
  ok('every one of them is big enough to press, and all of it is on the screen', l && l.every((x) => x.h >= 44 && x.b <= 844), l);
  /* these three have nothing to do with one another, so they are looked at together */
  await Promise.all([(async () => { const s = await phone(null, { w: 320, h: 568 }); const m = await seen(s); await s.p.waitForTimeout(600); const hd = await s.p.evaluate(() => Math.round(document.querySelector('.ob-wel h1').getBoundingClientRect().top)); await s.shot('first-320'); ok('on the smallest iPhone too', m && hd > 120 && m[2].t === 'Skip' && m[m.length - 1].b <= 568 && m[0].y > hd + 60, { hd, m }); await s.c.close(); })(),
  (async () => { const s = await phone(null, { apple: false }); const m = await seen(s); ok('an app that cannot sign in has the page as it was: Get started, and nothing that does nothing', m && m[0].t === 'Get started' && !m.some((x) => /Apple|Google|Skip/.test(x.t)), m); await s.c.close(); })(),
  (async () => { const s = await phone(null, { web: true }); const m = await seen(s); ok('and so has the website', m && m[0].t === 'Get started' && !m.some((x) => /Apple|Google|Skip/.test(x.t)), m); await s.c.close(); })()]);
  nu.answer({ ok: false, why: 'cancel' }); await nu.tap('[data-ac="a"]', 500); ok('changing your mind in Apple\u2019s box says nothing and leaves you where you were', await nu.toast() === '' && await nu.p.evaluate(() => !document.querySelector('.ob-wel').inert && ![...document.querySelectorAll('[data-ac]')].some((b) => b.disabled)));
  nu.answer({ ok: false, why: 'fail' }); await nu.tap('[data-ac="a"]', 500); ok('Apple failing says so', /Apple could not sign you in/.test(await nu.toast()), await nu.toast());
  nu.answer(sign('a', 'new', { aud: 'com.other' })); await nu.tap('[data-ac="a"]', 700); ok('a sign-in the server does not believe signs nobody in', /did not go through/.test(await nu.toast()) && await nu.ac() === null && box().length === 0, await nu.toast());
  nu.answer(null); nu.net(false); await nu.tap('[data-ac="a"]', 700); ok('with no signal it says so and nothing is half done', /No signal/.test(await nu.toast()) && await nu.ac() === null, await nu.toast()); nu.net(true);
  await nu.tap('[data-ac="a"]', 1200); const on2 = await nu.p.evaluate(() => { const p = [...document.querySelectorAll('.ob-p')].find((x) => !x.inert); return p && p.dataset.p; });
  ok('a new person signs in and goes on to the questions', on2 === 'sex' && /^[0-9a-f]{64}$/.test((await nu.ac()).t) && box().length === 1, on2);
  ok('nothing is saved to it while there is nothing to save', box()[0].o === null);
  await nu.c.close(); hubs.clear();
  { const s = await phone(null); await seen(s); await s.tap('#lfObGo', 1000); ok('Skip goes on to the questions with no account', await s.p.evaluate(() => [...document.querySelectorAll('.ob-p')].find((x) => !x.inert).dataset.p) === 'sex' && await s.ac() === null && box().length === 0 && !s.sent.some((x) => x !== 'GET '), s.sent); await s.c.close(); }

  /* ── SOMEBODY WHO ALREADY USES IT */
  const FR = { on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'Sam', list: [] };
  const one = await phone({ goal: 5, wo: [...many(40), wo(900, '2026-10-20', 'garmin')], ex: [{ id: 'c1', n: 'My press', m: 'Chest' }], rd: { '2026-10-02': 1 }, bw: [{ d: '2026-10-01', kg: 81.3 }], bwGoal: 78, sex: 'f', cy: { on: 1, cl: 28, pl: 5, d: { '2026-10-02': 2 }, sx: { '2026-10-02': ['cramps'] } }, dl: { '2026-10-01': { st: [{ t: 1, v: 9000 }], fd: [], wa: [] } }, hk: true, hkr: true, hkw: 'garmin' }, { fr: FR, skin: 'teal' });
  ok('they are not shown the first page, and nothing is sent about them until they sign in', await one.p.evaluate(() => !document.querySelector('#lfOb')) && !one.sent.some((x) => x !== 'GET '), one.sent);
  ok('Account is in Settings, with both buttons', await one.open() && /Continue with Apple\|Continue with Google/.test(await one.card()), await one.card()); await one.p.waitForTimeout(SHOT ? 700 : 0); await one.shot('card-out');
  await one.tap('.ac-w [data-ac="a"]', 300); await one.settle(); await one.p.waitForTimeout(300); let k = box()[0];
  ok('EVERYTHING ON THEIR PHONE GOES INTO THE ACCOUNT the moment they sign in: every workout, their exercises, their split, their goal, their friends and colour', k && k.o && k.o.wo.length === 40 && k.o.ex.some((x) => x.id === 'c1') && k.o.goal === 5 && k.o.prog === 'ul' && k.o.rd['2026-10-02'] === 1 && JSON.parse(k.o.mv.fr).code === 'ABCD2345' && k.o.mv.skin === 'teal' && k.h.n === 40, k && k.o && { n: k.o.wo.length, g: k.o.goal, mv: k.o.mv });
  ok('and it says so', /40 workouts in your account/.test(await one.toast()) && /Signed in with Apple\|40 workouts . saved .+ at \d/.test(await one.card()), [await one.toast(), await one.card()]);
  await one.p.waitForTimeout(SHOT ? 3000 : 0); await one.shot('card-in');
  ok('no health data goes: not the cycle, body weight, the day\u2019s log, or anything from Apple Health', !['cy', 'cyAsk', 'cyQ', 'cyNo', 'sex', 'bw', 'bwGoal', 'dl', 'dg', 'hk', 'hkr', 'hkd', 'hki', 'hkw', 'hkg'].some((x) => x in k.o) && !/cramps|81\.3|garmin|"v":9000/.test(k.t), Object.keys(k.o));
  ok('and the card says only who and how many', !/cycle|body weight/i.test(await one.card()), await one.card());
  ok('the phone keeps all of it', await one.rec().then((r) => r.wo.length === 41 && r.cy && r.bw.length === 1 && r.hkw === 'garmin'));
  ok('nobody\u2019s name for them is in what is kept, nor the phone\u2019s key', await one.ac().then((a) => { const t = JSON.stringify([...hubs].map(([q, v]) => [q, [...v.st.m]])); return !t.includes('"sam"') && !t.includes(a.t); }));
  ok('a copied backup does not carry the account\u2019s key', await one.ac().then((a) => one.p.evaluate((t) => !JSON.stringify(localStorage.getItem('lift.v1')).includes(t), a.t)) && !k.t.includes((await one.ac()).t));
  await one.shut();

  /* ── THE NEXT PHONE */
  const two = await phone(null); await seen(two); await two.tap('[data-ac="a"]', 400); await two.until(() => !document.querySelector('#lfOb') && document.querySelector('#lfHome')); await two.p.waitForTimeout(1500); let r2 = await two.rec();
  ok('ON A NEW PHONE one press brings it all back: the workouts, the split, the goal, the friends and the colour, with no questions asked again', r2.wo.length === 40 && r2.goal === 5 && r2.ex.some((x) => x.id === 'c1') && r2.setup === true && !(await two.p.evaluate(() => !!document.querySelector('#lfOb'))) && await two.p.evaluate(() => JSON.parse(localStorage.getItem('lift.fr.v1')).code + localStorage.getItem('lift.skin.v1')) === 'ABCD2345teal', { n: r2.wo.length, g: r2.goal, s: r2.setup });
  ok('and it is Home, with their streak and their week, not an empty page', await two.p.evaluate(() => document.body.dataset.v === 'home' || !!document.querySelector('#lfHome').offsetParent)); await two.shot('new-phone');
  await two.settle();
  /* a workout on the new one */
  await two.edit((r, w) => { r.wo.push(w); }, wo(200, '2026-10-29')); await two.saved((o) => o.wo.length === 41); await one.back();
  ok('a workout logged on one is on the other when it is next opened', (await one.ids()).split(',').includes('w200') && (await one.rec()).wo.length === 42, (await one.rec()).wo.length);
  /* the same moment on both */
  await one.edit((r, w) => { r.wo.push(w); r.goal = 6; }, wo(201, '2026-10-30')); await two.edit((r, w) => { r.wo.push(w); r.unit = 'lb'; }, wo(202, '2026-10-28'));
  await one.saved((o) => o.wo.some((w) => w.id === 'w201')); await two.hide(); await two.back(); await two.saved((o) => o.wo.some((w) => w.id === 'w201') && o.wo.some((w) => w.id === 'w202')); await one.back();
  { const a = await one.rec(), b = await two.rec(), f = (r) => r.wo.filter((w) => !w.src).map((w) => w.id).sort().join(); ok('used on both at once, both keep both, and a setting changed on each is kept too', f(a) === f(b) && f(a).includes('w201') && f(a).includes('w202') && a.goal === 6 && b.goal === 6 && a.unit === 'lb' && b.unit === 'lb', { a: a.wo.length, b: b.wo.length, ag: a.goal, bg: b.goal, au: a.unit, bu: b.unit }); }
  /* deleting, and changing */
  await two.edit((r) => { r.wo = r.wo.filter((w) => w.id !== 'w3'); r.wo.find((w) => w.id === 'w5').x[0].sets[0].r = 11; }); await two.saved((o) => !o.wo.some((w) => w.id === 'w3')); await one.back();
  { const a = await one.rec(); ok('a workout deleted on one goes from the other and is not brought back, and one changed is changed', !a.wo.some((w) => w.id === 'w3') && a.wo.find((w) => w.id === 'w5').x[0].sets[0].r === 11 && !box()[0].o.wo.some((w) => w.id === 'w3'), a.wo.length); }
  ok('the watch\u2019s own run stays on the phone it came to', (await one.rec()).wo.some((w) => w.src === 'garmin') && !(await two.rec()).wo.some((w) => w.src === 'garmin'));

  /* ── NOTHING IS EVER WIPED */
  const n0 = box()[0].o.wo.length; await one.edit((r) => { r.wo = []; r.goal = 2; }, 0, 1); await one.until((n) => JSON.parse(localStorage.getItem('lift.v1')).wo.length >= n, 9000, n0);
  ok('a phone that has lost its record is given it back, and the account is not emptied', box()[0].o.wo.length === n0 && (await one.rec()).wo.length === n0 && (await one.rec()).goal === 6, [n0, box()[0].o.wo.length, (await one.rec()).wo.length]);
  await one.settle(); await one.edit((r, w) => { r.wo = [w]; }, wo(204, '2026-10-30'), 1); await one.saved((o) => o.wo.some((w) => w.id === 'w204')); await one.p.waitForTimeout(1200);
  ok('nor by the next workout logged on it', box()[0].o.wo.length === n0 + 1 && (await one.rec()).wo.length === n0 + 1, [box()[0].o.wo.length, (await one.rec()).wo.length]);
  await one.settle(); one.net(false); await one.edit((r, w) => { r.wo.push(w); }, wo(203, '2026-10-30')); await one.p.waitForTimeout(3600); await one.open();
  ok('with no signal a workout is kept here and the card says it is waiting', (await one.ids()).includes('w203') && /Waiting for signal/.test(await one.card()) && !box()[0].o.wo.some((w) => w.id === 'w203'), await one.card()); await one.shut();
  one.net(true); await one.back(); ok('and it goes up when the signal is back', await one.saved((o) => o.wo.some((w) => w.id === 'w203')));
  { const s0 = one.sent.length; await one.settle(); await one.p.waitForTimeout(300); const s1 = one.sent.length; await one.p.evaluate(() => 0); await one.hide(); await one.hide(); ok('nothing is sent when nothing has changed', one.sent.length === s1, one.sent.slice(s0)); }

  /* ── ANOTHER PERSON'S PHONE, AND GOOGLE */
  const goo = await phone({ goal: 2, wo: many(3, 300) }, { who: 'gail' }); await goo.open(); await goo.tap('.ac-w [data-ac="g"]', 300); await goo.settle();
  ok('Google works the same, and is handed the ID the server gave', calls[calls.length - 1].join() === 'g,' + GID && box().length === 2 && box()[1].o.wo.length === 3 && /Signed in with Google/.test(await goo.card()), [calls[calls.length - 1], box().length, await goo.card()]);
  ok('and one person never sees another\u2019s', !box()[1].t.includes('"w200"') && !(await goo.ids()).includes('w1,'));
  /* two lots of workouts that have never met */
  const old = await phone({ goal: 2, wo: many(4, 500) }, {}); await old.open(); await old.tap('.ac-w [data-ac="a"]', 300); await old.settle(); { const r = await old.rec(); ok('signing in on a phone with workouts of its own puts the two together, and the fuller one\u2019s settings are kept', r.wo.length === box()[0].o.wo.length && r.wo.some((w) => w.id === 'w500') && r.wo.some((w) => w.id === 'w200') && r.goal === 6 && r.wo.every((w, i) => !i || r.wo[i - 1].d <= w.d), { n: r.wo.length, g: r.goal }); }

  /* ── LEAVING */
  await old.tap('#lfAcOut', 300); await old.until(() => !localStorage.getItem('lift.acct.v1')); await old.p.waitForTimeout(200); ok('signing out keeps the workouts here and in the account', await old.ac() === null && (await old.rec()).wo.length === box()[0].o.wo.length && /Signed out/.test(await old.toast()) && /Continue with Apple/.test(await old.card()), await old.toast());
  await goo.tap('#lfAcDel', 600); const q0 = await goo.p.evaluate(() => { const s = [...document.querySelectorAll('.lf-sheet.is-up')].pop(); return s && s.innerText.replace(/\s*\n\s*/g, '|'); }); await goo.p.waitForTimeout(SHOT ? 700 : 0); await goo.shot('delete');
  ok('deleting asks first, and says what goes and what stays', /Delete your account\?/.test(q0) && /3 workouts saved in it will be deleted\. Everything on this iPhone stays/.test(q0) && box().length === 2, q0);
  goo.net(false); await goo.p.evaluate(() => [...document.querySelectorAll('.lf-sheet.is-up button')].filter((b) => b.textContent === 'Delete account' && b.id !== 'lfAcDel').pop().click()); await goo.p.waitForTimeout(700); ok('with no signal nothing is deleted, and it says so', /nothing was deleted/.test(await goo.toast()) && box().length === 2 && await goo.ac() !== null, await goo.toast());
  goo.net(true); await goo.tap('#lfAcDel', 600); await goo.p.evaluate(() => [...document.querySelectorAll('.lf-sheet.is-up button')].filter((b) => b.textContent === 'Delete account' && b.id !== 'lfAcDel').pop().click()); await goo.p.waitForTimeout(900);
  ok('deleted, there is nothing of it left on the server, and the phone still has its workouts', box().length === 1 && [...hubs.values()].filter((v) => v.st.m.size).length === 1 && await goo.ac() === null && (await goo.rec()).wo.length === 3, box().length);
  /* deleted on one phone, still signed in on another */
  await two.p.evaluate(() => { document.dispatchEvent(new Event('x')); }); await two.open(); await two.tap('#lfAcDel', 600); await two.p.evaluate(() => [...document.querySelectorAll('.lf-sheet.is-up button')].filter((b) => b.textContent === 'Delete account' && b.id !== 'lfAcDel').pop().click()); await two.p.waitForTimeout(900); await one.back();
  ok('another phone on a deleted account is signed out, told, and keeps everything', await one.ac() === null && (await one.rec()).wo.length > 40 && /Signed out of your account/.test(await one.toast()) && box().length === 0, [await one.toast(), box().length]);

  /* ── WHAT A SECOND PAIR OF EYES FOUND, each of which lost something for good. Every phone here is a new one on an account of its own */
  const undoGone = (h) => h.until(() => !document.querySelector('.lf-toast button'), 9000), SI = async (h) => { await h.open(); await h.tap('.ac-w [data-ac="a"]', 300); await h.settle(); await h.shut(); }, mine = (id) => box().filter((x) => x.o && x.o.wo.some((w) => w.id === id)).pop();
  const split = (id, n) => ({ id, n, d: [{ id: id + 'a', w: 0, n: n + ' day', sp: '', x: [['bench', 3, 8, 12]], ss: [] }] }), names = (r) => (r.pg || []).map((p) => p.n).sort().join();
  await Promise.all([
    (async () => { const a = await phone({ wo: many(3, 1000), pg: [split('uaaa1', 'First')], prog: 'uaaa1' }, { who: 'pg' }); await SI(a); const b = await phone({ wo: many(5, 1100), pg: [split('ubbb1', 'Second')], prog: 'ubbb1' }, { who: 'pg' }); await SI(b); await a.back();
      ok('A SPLIT MADE ON EACH PHONE IS KEPT ON BOTH, and in the account', names(await a.rec()) === 'First,Second' && names(await b.rec()) === 'First,Second' && names(mine('w1000').o) === 'First,Second', [names(await a.rec()), names(await b.rec()), names(mine('w1000').o)]); await a.c.close(); await b.c.close(); })(),
    (async () => { /* a tidy signing out, newer edits elsewhere, and back again */
      const a = await phone({ wo: many(6, 1200) }, { who: 'back' }); await SI(a); await a.open(); await a.tap('#lfAcOut', 300); await a.until(() => !localStorage.getItem('lift.acct.v1')); await a.shut();
      const b = await phone(null, { who: 'back' }); await seen(b); await b.tap('[data-ac="a"]', 400); await b.until(() => !document.querySelector('#lfOb')); await b.p.waitForTimeout(1500); await b.settle();
      await b.edit((r) => { r.wo = r.wo.filter((w) => w.id !== 'w1201'); r.wo.find((w) => w.id === 'w1200').x[0].sets[0].r = 11; }); await b.saved(() => !mine('w1200').o.wo.some((w) => w.id === 'w1201'));
      await SI(a); const r = await a.rec(); ok('SIGNING BACK IN takes what has changed since: a set edited on the other phone stays edited, and one deleted there stays deleted', r.wo.length === 5 && r.wo.find((w) => w.id === 'w1200').x[0].sets[0].r === 11 && !r.wo.some((w) => w.id === 'w1201') && mine('w1200').o.wo.length === 5, r.wo.length);
      /* deleted and made again while this one was signed out: what was agreed with the old one says nothing about the new */
      await a.open(); await a.tap('#lfAcOut', 300); await a.until(() => !localStorage.getItem('lift.acct.v1')); await a.shut(); hubs.delete(mine('w1200').k);
      const c = await phone({ wo: many(2, 1290) }, { who: 'back' }); await SI(c); await SI(a); ok('and an account deleted and made again takes nothing off a phone that knew the old one', (await a.rec()).wo.length === 7 && mine('w1290').o.wo.length === 7, [(await a.rec()).wo.length, mine('w1290').o.wo.length]); await a.c.close(); await b.c.close(); await c.c.close(); })(),
    (async () => { /* the signal goes after the workouts are here and before anything is saved */
      const a = await phone({ wo: many(4, 1300) }, { who: 'cut', fr: Object.assign({}, FR, { code: 'QRST2345' }) }); await SI(a); await a.c.close();
      const b = await phone(null, { who: 'cut' }); await seen(b); b.net((u, m) => m === 'PUT'); await b.tap('[data-ac="a"]', 700); await b.until(() => !document.querySelector('#lfOb') && document.querySelector('#lfHome')); await b.p.waitForTimeout(1200); b.net(true);
      ok('signal lost once the workouts are here leaves them here AND signed in', (await b.rec()).wo.length === 4 && await b.ac() !== null, [(await b.rec()).wo.length, !!(await b.ac())]); await b.edit((r, w) => { r.wo.push(w); }, wo(1399, '2026-10-30')); ok('so the next workout still goes up', await b.saved(() => mine('w1300').o.wo.some((w) => w.id === 'w1399'))); await b.c.close(); })(),
  ]);
  await Promise.all([
    (async () => { /* out of room: the workouts cannot be written down here, so what was agreed about them must not be either */
      const a = await phone({ wo: many(5, 1400) }, { who: 'full' }); await SI(a); const b = await phone(null, { who: 'full' }); await seen(b); await b.tap('[data-ac="a"]', 400); await b.until(() => !document.querySelector('#lfOb')); await b.p.waitForTimeout(1500); await b.settle();
      await b.edit((r, w) => { r.wo.push(w); }, wo(1450, '2026-10-29')); await b.saved(() => mine('w1400').o.wo.length === 6);
      await a.p.evaluate(() => { let k = 0, n = 1 << 20; while (n > 0) { try { localStorage.setItem('fill' + k++, 'x'.repeat(n)); } catch (e) { n >>= 1; } } /* all but a word */ const v = localStorage.getItem('fill0'); localStorage.setItem('fill0', v.slice(0, v.length - 60)); }); await a.back(); const t = await a.toast();
      await a.p.evaluate(() => { Object.keys(localStorage).filter((q) => /^fill/.test(q)).forEach((q) => localStorage.removeItem(q)); }); await a.p.reload(); await a.p.waitForTimeout(900); await a.back(); await a.p.waitForTimeout(1500); await b.back();
      ok('A PHONE OUT OF ROOM takes nothing out of the account when it is opened again', /out of room/.test(t) && mine('w1400').o.wo.length === 6 && (await b.rec()).wo.length === 6 && (await a.rec()).wo.length === 6, [t, mine('w1400').o.wo.length, (await a.rec()).wo.length]); await a.c.close(); await b.c.close(); })(),
    (async () => { /* Undo puts a whole old copy back */
      const a = await phone({ wo: many(5, 1500), rt: [{ id: 'r1', n: 'Arms', sp: '', ex: ['bench'] }] }, { who: 'undo' }); await SI(a); const b = await phone(null, { who: 'undo' }); await seen(b); await b.tap('[data-ac="a"]', 400); await b.until(() => !document.querySelector('#lfOb')); await b.p.waitForTimeout(1500); await b.settle();
      await b.edit((r, w) => { r.wo.push(w); }, wo(1550, '2026-10-29')); await b.saved(() => mine('w1500').o.wo.length === 6);
      /* a card with an Undo on it is up while the other phone's workout arrives */
      const held = await a.p.evaluate(async () => { const t = document.createElement('div'); t.className = 'lf-toast is-up'; t.innerHTML = '<span>Deleted Arms</span><button type="button">Undo</button>'; document.body.appendChild(t); localStorage.setItem('fake.t', (+localStorage.getItem('fake.t') || 0) + 300000); document.dispatchEvent(new Event('visibilitychange')); await new Promise((q) => setTimeout(q, 2600)); const n = JSON.parse(localStorage.getItem('lift.v1')).wo.length; t.remove(); return n; });
      await a.p.waitForTimeout(1300); ok('NOTHING COMES IN WHILE UNDO CAN BE PRESSED, since it puts the whole record back, and it does straight after', held === 5 && (await a.rec()).wo.length === 6, [held, (await a.rec()).wo.length]);
      /* and looking is not saving: two phones, opened again and again with nothing changed */
      const p0 = a.sent.concat(b.sent).filter((x) => /^PUT/.test(x)).length; for (let i = 0; i < 3; i++) { await a.back(); await b.back(); } const p1 = a.sent.concat(b.sent).filter((x) => /^PUT/.test(x)).length; ok('two phones that only look do not save it back to each other', p1 === p0, [p0, p1]);
      /* what a newer Solva wrote is not lost by an older one that cannot read it */
      const k0 = mine('w1500'), st = [...hubs].find(([q]) => q === k0.k)[1].st.m, o2 = JSON.parse(k0.t); o2.zz9 = { later: 1 }; o2.wo[0].zq = 'kept'; st.set('r0', JSON.stringify(o2)); const h2 = st.get('a'); st.set('a', Object.assign({}, h2, { rev: h2.rev + 1, k: 1 })); await a.back();
      await a.edit((r, w) => { r.wo.push(w); }, wo(1560, '2026-10-30')); await a.saved(() => mine('w1500').o.wo.length === 7); const o3 = mine('w1500').o; ok('A PHONE ON AN OLDER SOLVA sends back what it cannot read exactly as it came', o3.wo.length === 7 && o3.zz9 && o3.zz9.later === 1 && o3.wo[0].zq === 'kept', { n: o3.wo.length, z: o3.zz9, q: o3.wo[0].zq }); await a.c.close(); await b.c.close(); })(),
    (async () => { /* a backup put back by hand is believed over the account */
      const a = await phone({ wo: many(5, 1600), goal: 5, pg: [split('uccc1', 'New one')], prog: 'uccc1' }, { who: 'rest' }); await SI(a); const old = JSON.stringify(Object.assign({}, REC, { wo: many(5, 1600), goal: 2, pg: [split('uddd1', 'Old favourite')], prog: 'uddd1' }));
      await a.tap('#lfBackQ', 700); const got = await a.p.evaluate(async (t) => { const wait = (n) => new Promise((q) => setTimeout(q, n)), b = [...document.querySelectorAll('.lf-sheet.is-up button')].find((x) => /Restore/.test(x.textContent)); if (b) b.click(); await wait(600); const ta = [...document.querySelectorAll('.lf-sheet.is-up textarea')].pop(); if (!ta) return 'no box'; ta.value = t; ta.dispatchEvent(new Event('input', { bubbles: true })); await wait(200); const g = [...document.querySelectorAll('.lf-sheet.is-up button')].filter((x) => /^Restore/.test(x.textContent.trim()) && !x.disabled).pop(); if (g) g.click(); await wait(300); return [...document.querySelectorAll('.lf-toast')].map((x) => x.textContent).join(); }, old);
      await undoGone(a); await a.p.waitForTimeout(3200); const r = await a.rec(); ok('A BACKUP PUT BACK BY HAND STAYS PUT BACK: its split and its goal are not the account\u2019s again a moment later', /Restored/.test(got) && r.prog === 'uddd1' && r.goal === 2 && r.wo.length === 5, [got, r.prog, r.goal]); await a.c.close(); })(),
  ]);
  await Promise.all([
    (async () => { /* no answer at all, and Skip */
      const a = await phone(null, { who: 'slow' }); await seen(a); await a.c.route(/v1\/acct\/in/, () => {}); await a.tap('[data-ac="a"]', 900); await a.tap('#lfObGo', 1200); const at = await a.p.evaluate(() => [...document.querySelectorAll('.ob-p')].find((x) => !x.inert).dataset.p);
      ok('SKIP WORKS WHILE SIGNING IN IS WAITING FOR AN ANSWER, and nobody is half signed in', at === 'sex' && await a.ac() === null && await a.toast() === '', [at, await a.toast()]); await a.c.close(); })(),
    (async () => { /* friends come with the account, which starts the page again: never in a workout */
      const a = await phone({ wo: many(4, 1700) }, { who: 'mid', fr: Object.assign({}, FR, { code: 'MNPQ2345' }) }); await SI(a); await a.c.close(); const b = await phone({ wo: many(2, 1750) }, { who: 'mid' }); await b.open(); await b.tap('.ac-w [data-ac="a"]', 300); await b.settle(); await b.p.evaluate(() => { window.__same = 1; }); await b.shut(); await b.tap('.lf-bar [data-v="home"]', 300); await b.tap('#lfGo', 3200); const same = await b.p.evaluate(() => [window.__same === 1, !!localStorage.getItem('lift.active.v1')]);
      ok('THE PAGE NEVER STARTS AGAIN IN THE MIDDLE OF A WORKOUT, however much came with the account', same[0] && same[1] && (await b.rec()).wo.length === 6, same); await b.c.close(); })(),
    (async () => { const a = await phone({ wo: many(3, 1800) }, { who: 'dead' }); await SI(a); const k0 = mine('w1800'), st = [...hubs].find(([q]) => q === k0.k)[1].st.m; st.set('a', Object.assign({}, st.get('a'), { dev: [] })); await a.open(); await a.tap('#lfAcDel', 600); await a.p.evaluate(() => [...document.querySelectorAll('.lf-sheet.is-up button')].filter((b) => b.textContent === 'Delete account' && b.id !== 'lfAcDel').pop().click()); await a.p.waitForTimeout(700);
      ok('an account it could not delete is never said to be deleted', /nothing was deleted/.test(await a.toast()) && mine('w1800').o.wo.length === 3 && await a.ac() === null, await a.toast()); await a.c.close(); })(),
  ]);
  hubs.clear();

  /* ── ABSENT IS NOT DELETED. Three more a second look found, all one thing: something missing here was read as something deleted here */
  await Promise.all([
    (async () => { const a = await phone({ wo: many(9, 2000) }, { who: 'res2' }); await SI(a); await a.open(); await a.tap('#lfAcOut', 300); await a.until(() => !localStorage.getItem('lift.acct.v1')); await a.shut();
      await a.p.evaluate((t) => { window.__lf.back(t); }, JSON.stringify(Object.assign({}, REC, { wo: many(3, 2000) }))); await undoGone(a); await SI(a); await a.p.waitForTimeout(600);
      ok('AN OLD BACKUP PUT BACK WHILE SIGNED OUT, then signing in, takes nothing out of the account', mine('w2000').o.wo.length === 9 && (await a.rec()).wo.length === 9, [mine('w2000').o.wo.length, (await a.rec()).wo.length]); await a.c.close(); })(),
    (async () => { const a = await phone({ wo: many(9, 2100), goal: 6 }, { who: 'los2' }); await SI(a); await a.open(); await a.tap('#lfAcOut', 300); await a.until(() => !localStorage.getItem('lift.acct.v1')); await a.shut();
      await a.edit((r) => { r.wo = []; r.goal = 2; }, 0, 1); await SI(a); await a.p.waitForTimeout(600); ok('nor does a record lost while signed out', mine('w2100').o.wo.length === 9 && (await a.rec()).wo.length === 9 && (await a.rec()).goal === 6, [mine('w2100').o.wo.length, (await a.rec()).goal]); await a.c.close(); })(),
    (async () => { const a = await phone({ wo: many(9, 2200) }, { who: 'los3' }); await SI(a); a.net(false); await a.p.evaluate(() => localStorage.setItem('lift.v1', '{"wo":[{"id"')); await a.p.reload(); await a.p.waitForTimeout(700); await a.p.evaluate((w) => { window.__lf.S.wo.push(w); window.__lf.S.setup = true; window.__lf.save(); }, wo(2299, '2026-10-30')); await a.p.reload(); await a.p.waitForTimeout(700); a.net(true); await a.back(); await a.saved(() => mine('w2200').o.wo.some((w) => w.id === 'w2299')); await a.p.waitForTimeout(900);
      ok('nor one lost with no signal, a workout logged on what was left, and the app closed at once', mine('w2200').o.wo.length === 10 && (await a.rec()).wo.length === 10, [mine('w2200').o.wo.length, (await a.rec()).wo.length]);
      /* and by hand it is */
      await a.p.evaluate(() => { const S = window.__lf.S; S.wo.splice(S.wo.findIndex((w) => w.id === 'w2203'), 1); window.__lf.save(); }); ok('WHAT IS DELETED BY HAND IS DELETED, there and here', await a.saved(() => !mine('w2200').o.wo.some((w) => w.id === 'w2203')) && mine('w2200').o.wo.length === 9);
      /* a kind of workout this version has never heard of */
      const k0 = mine('w2200'), st = [...hubs].find(([q]) => q === k0.k)[1].st.m, o2 = JSON.parse(k0.t); o2.wo.push({ zz: 1, kind: 'later' , id: 'w-later' }); o2.rt = (o2.rt || []).concat([{ id: 'r-later', shape: 9 }]); st.set('r0', JSON.stringify(o2)); st.set('a', Object.assign({}, st.get('a'), { rev: st.get('a').rev + 1, k: 1 })); await a.back(); await a.p.evaluate((w) => { window.__lf.S.wo.push(w); window.__lf.save(); }, wo(2298, '2026-10-30')); await a.saved(() => mine('w2200').o.wo.some((w) => w.id === 'w2298'));
      ok('a kind of workout or routine an older Solva cannot read stays in the account when it saves', mine('w2200').o.wo.some((w) => w.id === 'w-later' && w.kind === 'later') && mine('w2200').o.rt.some((x) => x.id === 'r-later' && x.shape === 9), mine('w2200').o.wo.length); await a.c.close(); })(),
  ]);
  /* ── THREE PHONES, ONE ACCOUNT, AND EVERYTHING THAT CAN GO WRONG, in an order nobody chose. What has been logged and not deleted by hand has to be there at the end, on every phone and in the account */
  const world = async (seed, steps) => {
    let z = seed; const rnd = () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; }, any = (l) => l[Math.floor(rnd() * l.length)], who = 'world' + seed, P = [], live = new Set(), dead = new Set(), log = []; let n = seed * 1000 + 10000;
    for (let i = 0; i < 3; i++) P.push(await phone({ wo: [] }, { who }));
    const rdy = (h) => h.p.waitForFunction(() => window.__lf && document.readyState === 'complete', null, { timeout: 9000 }), ids = async (h) => { await rdy(h); return h.p.evaluate(() => window.__lf.S.wo.map((w) => w.id)); }, acct = () => { const b = box().find((x) => x.o && x.o.wo.some((w) => w.zw === seed || +String(w.id).slice(1) >= seed * 1000 + 10000 && +String(w.id).slice(1) < seed * 1000 + 11000)); return b ? b.o.wo.map((w) => w.id) : []; };
    const only = async (h) => { /* what is on this phone and nowhere else goes with it, and nothing can be done about that here */ const el = new Set(acct()); for (const o of P) if (o !== h) (await ids(o)).forEach((q) => el.add(q)); (await ids(h)).forEach((q) => { if (!el.has(q)) live.delete(q); }); };
    const sign = async (h) => { if (await h.ac()) return; await h.p.evaluate(() => { document.querySelectorAll('.lf-sheet .lf-x').forEach((b) => b.click()); }); await h.p.waitForTimeout(350); await h.open(); await h.tap('.ac-w [data-ac="a"]', 500); await h.until(() => { const a = localStorage.getItem('lift.acct.v1'); return !!a && !document.querySelector('[data-ac]:disabled'); }, 5000); await h.shut(); };
    const bk = {}; for (const h of P) await sign(h);
    const act = {
      log: async (h) => { const l = Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => wo(n++, new Date(Date.UTC(2025, 0, 1 + Math.floor(rnd() * 600))).toISOString().slice(0, 10))); await h.p.evaluate((l) => { window.__lf.S.setup = true; window.__lf.S.wo.push(...l); window.__lf.save(); }, l); l.forEach((w) => live.add(w.id)); },
      del: async (h) => { const q = any((await ids(h)).filter((x) => live.has(x))); if (!q) return; live.delete(q); dead.add(q); await h.p.evaluate((q) => { const S = window.__lf.S; S.wo.splice(S.wo.findIndex((w) => w.id === q), 1); window.__lf.save(); }, q); },
      look: async (h) => { await h.p.evaluate(() => window.__lf.sync(1)); }, off: async (h) => { h.net(false); h.dark = 1; }, on: async (h) => { h.net(true); h.dark = 0; await h.p.evaluate(() => window.__lf.sync(1)); },
      open: async (h) => { await h.p.reload(); await h.p.waitForTimeout(600); },
      lose: async (h) => { await only(h); await h.p.evaluate(() => localStorage.setItem('lift.v1', '{"wo":[')); await h.p.reload(); await h.p.waitForTimeout(600); },
      cut: async (h) => { const all = await ids(h), keep = all.filter(() => rnd() < .5); await only(h); keep.forEach((q) => { if (!dead.has(q)) live.add(q); }); await h.p.evaluate((k) => { let r; try { r = JSON.parse(localStorage.getItem('lift.v1')); } catch (e) {} if (!r || !r.wo) return; r.wo = r.wo.filter((w) => k.includes(w.id)); localStorage.setItem('lift.v1', JSON.stringify(r)); }, keep); await h.p.reload(); await h.p.waitForTimeout(600); },
      out: async (h) => { if (h.dark || !await h.ac()) return; await h.p.evaluate(() => { document.querySelectorAll('.lf-sheet .lf-x').forEach((b) => b.click()); }); await h.p.waitForTimeout(350); await h.open(); await h.tap('#lfAcOut', 900); await h.shut(); }, sin: async (h) => { if (!h.dark) await sign(h); },
      copy: async (h) => { bk.t = await h.p.evaluate(() => JSON.stringify(window.__lf.S)); }, put: async (h) => { if (!bk.t || !JSON.parse(bk.t).wo.length) return; await only(h); await h.p.evaluate((t) => { window.__lf.back(t); }, bk.t); JSON.parse(bk.t).wo.forEach((w) => { if (!dead.has(w.id)) live.add(w.id); }); await undoGone(h); },
    }, bag = ['log', 'log', 'log', 'log', 'log', 'log', 'del', 'del', 'look', 'look', 'off', 'on', 'on', 'open', 'lose', 'cut', 'out', 'sin', 'sin', 'copy', 'put'];
    for (let i = 0; i < steps; i++) { const h = any(P), a = any(bag); log.push(P.indexOf(h) + a); await rdy(h); try { await act[a](h); } catch (e) { if (!/context was destroyed|navigation|__lf|reading 'S'/.test(String(e))) throw e; await rdy(h); } if (rnd() < .3) await h.p.waitForTimeout(500); }
    for (const h of P) { h.net(true); h.dark = 0; await rdy(h); await h.p.waitForTimeout(200); await sign(h); }
    for (let i = 0; i < 3; i++) for (const h of P) { await rdy(h); await h.p.evaluate(() => window.__lf.sync(1)).catch(() => {}); await h.p.waitForTimeout(250); }
    const a = acct(), lost = [...live].filter((q) => !a.includes(q)), here = []; for (const h of P) here.push([...live].filter((q) => !h.has && !a.includes(q)).length + (await ids(h).then((l) => [...live].filter((q) => !l.includes(q)).length))); for (const h of P) await h.c.close();
    return { seed, live: live.size, lost, here, log: lost.length || here.some(Boolean) ? log.join(' ') : '' };
  };
  { const seeds = (process.env.WORLDS || '1,2,3').split(',').map(Number), w = await Promise.all(seeds.map((q) => world(q, +process.env.STEPS || 34))); ok('THREE PHONES AT RANDOM, logging, deleting, losing what they had, losing signal, signing out and in, putting back old backups: not one workout gone', w.every((x) => x.live > 3 && !x.lost.length && !x.here.some(Boolean)), w); if (process.env.WORLDS) console.log(JSON.stringify(w.map((x) => [x.seed, x.live, x.lost.length, x.here]))); }
  hubs.clear();

  ok('no page errors', errors.length === 0, errors.slice(0, 3));
  await browser.close(); globalThis.fetch = real;
  console.log(`\n  ${pass} passed, ${fail} failed\n`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
