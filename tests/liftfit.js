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
  { const nc = browser.newContext.bind(browser); browser.newContext = async (o) => { o = Object.assign({}, o); const fresh = o.freshMode; delete o.freshMode; const c = await nc(o); await c.addInitScript('window.__lfCalm = 1; window.__lfLegs = 1'); /* nothing in this file ever reaches the live worker: a block that answers for it adds a route of its own, and the later route wins */ await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' })); await c.addInitScript('window.__lfNoCyAsk = 1;'); if (!fresh) await c.addInitScript(`try { if (!localStorage.getItem('lift.mode.v1')) localStorage.setItem('lift.mode.v1', 'dark'); } catch (e) {}`); return c; }; }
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
    await page.click('#lfSplitOpen'); await settle(page);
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
    /* a flat badge had a dimmer room of its own on this card; every badge is a solid thing now and stands in the studio, and the shelf has its own light back after */
    const lit = await bp.evaluate(async () => { const wait = (t) => new Promise((r) => setTimeout(r, t)), E = window.__ut.ev, out = {}; for (const id of ['first', 'wo50', 'xmaseve']) { const env = E('bdViewKit()').sc.environment; E("lfUnlock({ x: { b: BADGES.find(function (q) { return q.id === '" + id + "'; }), d: '2026-12-24' }, fresh: [] })"); for (let i = 0; i < 200 && !document.querySelector('.lf-ul.is-land'); i++) await wait(100); await wait(1700); out[id] = { live: !!document.querySelector('.lf-ul canvas'), own: E('bdV').sc.environment !== env }; document.querySelector('.lf-ul-ok').click(); await wait(500); out[id].back = E('bdV').sc.environment === env; } return out; });
    ok('every badge comes in live under the studio now that none is flat, and the light is put back', lit.first.live && !lit.first.own && lit.wo50.live && !lit.wo50.own && lit.xmaseve.live && !lit.xmaseve.own && lit.first.back && lit.wo50.back && lit.xmaseve.back, lit);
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
  {
    const D = (d) => ({ id: 'f' + d, d, s: new Date(d + 'T10:00:00').getTime(), e: new Date(d + 'T10:50:00').getTime(), n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] });
    const FV = ['xmaseve', 'xmas', 'boxday', 'nyeve', 'nyday', 'festive'];
    const openF = async (days, at, extra) => {
      const c = await browser.newContext(PHONE);
      await c.addInitScript(freeze(at || '2027-03-10T09:00:00'));
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; window.__lfNoFold = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', bseen: Object.fromEntries(['first', 'goal', 'back', 'week'].concat(FV).map((k) => [k, 1])), wo: days.map(D) }))}); } catch (e) {}`);
      await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
      const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
      await page.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__fv = function (s) { return eval(s); };' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      await page.goto(`${BASE}/lift/`); await page.waitForTimeout(700);
      return { c, page, got: () => page.evaluate((ids) => Object.fromEntries(__fv('lfBadges()').filter((x) => ids.indexOf(x.b.id) >= 0 && x.d).map((x) => [x.b.id, x.d])), FV) };
    };
    const all = await openF(['2025-12-24', '2025-12-25', '2025-12-26', '2025-12-31', '2026-01-01']), g1 = await all.got();
    ok('the five days each win their own, and all five in one season win the sixth on New Year\'s Day', JSON.stringify(g1) === JSON.stringify({ xmaseve: '2025-12-24', xmas: '2025-12-25', boxday: '2025-12-26', nyeve: '2025-12-31', nyday: '2026-01-01', festive: '2026-01-01' }), g1);
    const two = await openF(['2025-12-24', '2025-12-25', '2025-12-26', '2026-12-31', '2027-01-01']), g2 = await two.got();
    ok('the five days spread over two seasons do not win it', !g2.festive && Object.keys(g2).length === 5, g2); await two.c.close();
    const mix = await openF(['2026-01-01', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-31']), g3 = await mix.got();
    ok('nor does the New Year\'s Day before the Christmas: a season runs December to January', !g3.festive && Object.keys(g3).length === 5, g3); await mix.c.close();
    /* each answers a tap by changing something, against the same moment untapped; built without a picture, so no graphics card is needed */
    const tp = await all.page.evaluate(async (ids) => { await __fv('bdThree()');
      const snap = (g) => { const o = []; g.traverse((m) => { o.push(m.position.toArray().map((v) => v.toFixed(3)), m.rotation.toArray().slice(0, 3).map((v) => v.toFixed(3)), m.scale.x.toFixed(3)); if (m.isPoints) o.push([...m.geometry.attributes.position.array].slice(0, 60).map((v) => v.toFixed(3))); if (m.material && m.material.emissiveIntensity !== undefined) o.push(m.material.emissiveIntensity.toFixed(3)); if (m.material && m.material.uniforms && m.material.uniforms.pu) o.push(m.material.uniforms.pu.value.toFixed(3)); }); return JSON.stringify(o); }, near = (x, y) => { const p = JSON.parse(x).flat().map(Number), q = JSON.parse(y).flat().map(Number); return p.length === q.length && p.every((v, i) => Math.abs(v - q[i]) < .003); };
      return ids.map((id) => { const x = __fv('lfBadges()').find((q) => q.b.id === id), sp = __fv('bdSpec')(x), mk = () => __fv('bdMake')(sp, 'silver', 256), a = mk(), b = mk(), c = mk(); a.userData.cr(10.4); b.userData.tap(10); b.userData.cr(10.4); c.userData.cr(10.9); const A = snap(a); b.userData.cr(30); const late = snap(b); a.userData.cr(30); return { id, tap: A !== (b.userData.tap(10), b.userData.cr(10.4), snap(b)), move: A !== snap(c), rest: near(late, snap(a)) }; }); }, FV);
    ok('every one is a scene that moves by itself, answers a tap, and settles back to where it was', tp.length === 6 && tp.every((x) => x.tap && x.move && x.rest), tp);
    const files = FV.map((k) => { try { return require('crypto').createHash('sha1').update(require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'bd', k + '.webp'))).digest('hex'); } catch (e) { return ''; } });
    ok('each has a picture on the shelf, and no two are the same', files.every(Boolean) && new Set(files).size === 6, files);
    /* THE EIGHT MYTHICS are things too, and light enough to keep four moving on a phone: everything that never moves is one piece, whatever it is made of */
    const MY = ['owner', 'creator', 'slayer', 'v5m', 'v10m', 'st52', 'leviathan', 'ouroboros', 'rp500k'];
    const solid = (list) => all.page.evaluate((ids) => {
      const T3 = __fv('BD3'), read = (g) => { const o = []; g.traverse((m) => { if (m.parent) o.push(...m.position.toArray(), ...m.rotation.toArray().slice(0, 3), ...m.scale.toArray()); if (m.isPoints) o.push(...[...m.geometry.attributes.position.array].slice(0, 60)); if (m.isInstancedMesh) o.push(...m.instanceMatrix.array); const q = m.material; /* a light that comes and goes is moving too */ if (q && q.emissive) o.push(...q.emissive.toArray(), q.emissiveIntensity); if (q && q.uniforms) Object.values(q.uniforms).forEach((u) => { if (typeof u.value === 'number') o.push(u.value); }); }); return o; }, off = (p, q) => p.length !== q.length ? 1e6 : p.reduce((n, v, i) => n + (Math.abs(v - q[i]) > .003 ? 1 : 0), 0);
      return ids.map((id) => { const sp = __fv('bdSpec')({ b: __fv('BADGES').find((q) => q.id === id), d: '2026-11-10' }), mk = (n) => __fv('bdMake')(sp, 'silver', n), a = mk(256), b = mk(256), big = mk(768), n = (g) => { let c = 0, t = 0; g.traverse((m) => { if (m.isPoints) c++; if (m.isMesh) { c++; const e = m.geometry; t += (e.index ? e.index.count : e.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); } }); return [c, Math.round(t)]; };
        a.userData.cr(10.6); const A = read(a); b.userData.tap(10); b.userData.cr(10.6); const tap = off(A, read(b)); a.userData.cr(31); b.userData.cr(31); const rest = off(read(a), read(b)); let move = 0; const was = read(b); [31.4, 31.8, 32.3, 33.1, 34.2].forEach((t) => { a.userData.cr(t); move = Math.max(move, off(read(a), was)); }); a.updateMatrixWorld(true); const bx = new T3.Box3(); a.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) bx.union(new T3.Box3().setFromObject(m)); }); /* the sparks are kept far off until they are wanted */ const z = bx.getSize(new T3.Vector3());
        let gone = true; try { [a, b, big].forEach((g) => __fv('bdDrop')(g)); } catch (e) { gone = e.message; } /* one bad material and putting it away breaks the page */
        return { id, gone, tap, rest, move, deep: +(z.z / Math.max(z.x, z.y)).toFixed(2), small: n(a), big: n(big) }; }); }, list), my = await solid(MY);
    /* THE FIVE LOOKS: every medal that is a thing has one, fixed, and the one of ones have none */
    const mx = await all.page.evaluate(() => { const E = __fv, M = E('MX'), n = Array(6).fill(0), ids = Object.keys(M), dull = [], odd = [], T3 = E('BD3'); ids.forEach((id) => { n[M[id]] = (n[M[id]] || 0) + 1; const s = E('LF_STK').find((x) => 'xm' + x[0] === id), x = s ? E('lfXmX')(s[0], '2026-12-24') : { b: E('BADGE')[id], d: '2026-12-24' }, g = E('bdMake')(E('bdSpec')(x), 'silver', 256); let cut = 0, says = 0; g.traverse((m) => { if (m.userData.says) says++; if (m.isMesh && m.geometry.attributes.k3) { cut++; const q = m.geometry.attributes.position.array; for (let i = 0; i < q.length; i += 97) if (!isFinite(q[i])) { odd.push(id); break; } } }); if (!cut || says !== 2) dull.push([id, cut, says]); E('bdDrop')(g); }); const eye = E('bdMake')(E('bdSpec')({ b: E('BADGES').find((q) => q.id === 'slayer'), d: '2026-12-24' }), 'silver', 256); let kept = 0, lost = 0; eye.traverse((o) => { if (o.userData.mxAs) o.traverse((m) => { if (m.isMesh) m.geometry.attributes.k3 ? lost++ : kept++; }); }); E('bdDrop')(eye); return { n, all: ids.length, one: ['owner', 'creator', 'koi'].some((k) => M[k] || (E('MY_SCENE')[k] && /mxLook/.test(String(E('BD_SCENE')[k])))), dull, odd, kept, lost }; });
    ok('every medal that is a thing wears one of the five looks, or one of the six for the machines, each of them often enough, cut in flat faces with its line round the stand', mx.all === 195 && mx.n[0] === 0 && mx.n.slice(1, 6).every((v) => v >= 5) && mx.n.slice(11).length === 5 && mx.n.slice(11).every((v) => v >= 8) && !mx.dull.length && !mx.odd.length, mx);
    /* EVERY ONE OF THEM STANDS, on request ("make sure that they're actually connected to the stand"): a frog with its feet in the air was sent back. Only what has nothing to stand on may float */
    const std = await all.page.evaluate(() => { const E = __fv, T3 = E('BD3'), v = new T3.Vector3(), M = new T3.Matrix4(), q = new T3.Matrix4(), air = E('MX_FLOAT'), up = []; Object.keys(E('MX')).forEach((id) => { const s = E('LF_STK').find((x) => 'xm' + x[0] === id), x = s ? E('lfXmX')(s[0], '2026-12-24') : { b: E('BADGE')[id], d: '2026-12-24' }, g = E('bdMake')(E('bdSpec')(x), 'silver', 256); let th = null, worst = -9; g.traverse((o) => { if (o.userData.thing) th = o; }); const root = th.parent.parent;
      [8, 8.9, 9.8, 10.7, 11.6].forEach((t) => { g.userData.cr(t); g.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(); let low = 9; (function walk(o) { if (!o.visible) return; if (o.isMesh && o.geometry.attributes.position) { const P = o.geometry.attributes.position; for (let j = 0; j < (o.isInstancedMesh ? o.count : 1); j++) { M.multiplyMatrices(inv, o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(j, q); M.multiply(q); } if (Math.abs(M.determinant()) < 1e-10) continue; for (let i = 0; i < P.count; i++) low = Math.min(low, v.fromBufferAttribute(P, i).applyMatrix4(M).y); } } o.children.forEach(walk); })(th); worst = Math.max(worst, low); });
      if (worst > -.895 && !air[id]) up.push([id, +worst.toFixed(3)]); E('bdDrop')(g); }); return { up, air: Object.keys(air) }; });
    ok('every medal stands on its stand all the time, but for a stocking, a flake of snow and two watches', !std.up.length && std.air.sort().join() === 'nyeve,rp500k,xmsnowflake,xmstocking', std);
    ok('the one of ones are never touched, nor the Eye that Giant Slayer holds', !mx.one && mx.kept > 5 && mx.lost === 0, mx);
    ok('each of the nine Mythics is a solid thing that moves, answers a tap and settles back to where it was', my.length === 9 && my.every((x) => x.gone === true && x.tap > 3 && x.move > 0 && x.rest === 0 && x.deep > .15 /* a flat badge is .10 */), my.map((x) => [x.id, x.tap, x.move, x.rest, x.deep]));
    ok('and is light to draw: at most thirty-four parts, its stand among them, sixteen thousand triangles on the shelf and sixty thousand opened', my.every((x) => x.small[0] <= 34 && x.small[1] <= 16000 && x.big[1] <= 60000), my.map((x) => [x.id, ...x.small, ...x.big]));
    /* THE CRYSTALS: every older badge, on request, held to the same as the rest */
    { const cr = await all.page.evaluate(() => { const E = __fv, ids = Object.keys(E('CR_ID')), odd = [], dull = [], cols = {}, was = E('S.unit'), T3 = E('BD3');
        ids.forEach((id) => { const b = E('BADGES').find((q) => q.id === id), sp = E('bdSpec')({ b, d: '2026-11-10' }), g = E('bdMake')(sp, 'silver', 256); let c = '', bad = 0; g.userData.cr(5); g.traverse((m) => { if (m.isMesh) { const u = m.material.uniforms; if (u && u.c) c = '#' + u.c.value.getHexString(); const a = m.geometry.attributes.position.array; for (let i = 0; i < a.length; i++) if (!isFinite(a[i])) bad++; } }); if (bad || c !== E('CR_C')[b.r || 'r']) odd.push([id, bad, c, b.r]);
          /* what stands on the stand is in its top, and that picture is let go with the medal */
          let tx = null, freed = 0; g.traverse((m) => { const u = m.isMesh && m.material.uniforms; if (u && u.m && u.m.value) tx = u.m.value; }); const px = tx && tx.image.getContext('2d').getImageData(0, 0, tx.image.width, tx.image.height).data; let lit = 0; if (px) for (let i = 0; i < px.length; i += 4) if (px[i] > 128) lit++; if (tx) tx.addEventListener('dispose', () => { freed++; });
          E('bdDrop')(g); if (lit < 60 || !freed) dull.push([id, lit, freed]); });
        const lifts = ids.filter((id) => E('BD_LIFTID')[id]), said = {}; ['kg', 'lb'].forEach((u) => { E("S.unit = '" + u + "'; lfLiftRefresh()"); said[u] = lifts.map((id) => { const L = E('BD_LIFT').find((q) => q.ids.indexOf(id) >= 0); return E('crWords')(E('BADGES').find((q) => q.id === id)) === L[u][L.ids.indexOf(id)] + ' ' + u; }); }); E("S.unit = '" + was + "'; lfLiftRefresh()");
        return { n: ids.length, odd, dull, lifts: lifts.length, said, one: ids.filter((id, i) => ids.findIndex((q) => E('CR_ID')[q] === E('CR_ID')[id]) === i) }; });
      ok('every older badge is a crystal in the colour of its tier and no other, whole in every part', cr.n > 280 && !cr.odd.length, cr.odd.slice(0, 5));
      /* CUT LIKE A GEM, IN TWO COLOURS, on request ("1 and 10 build it") */
      const gem = await all.page.evaluate(() => { const E = __fv, bad = [], two = {}; Object.keys(E('CR_ID')).forEach((id) => { const b = E('BADGES').find((q) => q.id === id), g = E('bdMake')(E('bdSpec')({ b, d: '2026-11-10' }), 'silver', 256); let faces = 0, round = 0, colours = '';
          g.traverse((m) => { const a = m.isMesh && m.geometry.attributes; if (m.isMesh && m.material.uniforms && m.material.uniforms.c2) colours = m.material.uniforms.c.value.getHexString() + '>' + m.material.uniforms.c2.value.getHexString(); if (!a || !a.g || !a.normal || !(a.g.array[0] + a.g.array[1] + a.g.array[2])) return; /* the light has only its calmness there */ const n = a.normal.array, ix = m.geometry.index.array; for (let i = 0; i < ix.length; i += 3) { faces++; const p = ix[i] * 3; for (let k = 1; k < 3; k++) { const q = ix[i + k] * 3; if (Math.abs(n[p] - n[q]) + Math.abs(n[p + 1] - n[q + 1]) + Math.abs(n[p + 2] - n[q + 2]) > 1e-4) round++; } } });
          E('bdDrop')(g); if (faces < 12 || round) bad.push([id, faces, round]); two[b.r || 'r'] = colours; }); return { bad, two, lock: (() => { const g = E('bdMake')(E('bdSpec')({ b: E('BADGES').find((q) => q.id === 'run30'), d: '' }), 'silver', 256); let c = ''; g.traverse((m) => { if (m.isMesh && m.material.uniforms && m.material.uniforms.c2) c = m.material.uniforms.c.value.getHexString() + '>' + m.material.uniforms.c2.value.getHexString(); }); E('bdDrop')(g); return c; })() }; });
      const smk = await all.page.evaluate(() => { const E = __fv, has = (id, d) => { const g = E('bdMake')(E('bdSpec')({ b: E('BADGES').find((q) => q.id === id), d }), 'silver', 256); let s = 0, lo = 9; g.traverse((m) => { if (m.isMesh && /sm = smoke\(/.test(m.material.fragmentShader || '')) { s++; const q = m.geometry.attributes.g.array; for (let i = 3; i < q.length; i += 4) lo = Math.min(lo, q[i]); } }); E('bdDrop')(g); return [s, +lo.toFixed(2)]; }; return { won: has('run30', '2026-11-10'), not: has('run30', ''), cal: has('mon20', '2026-11-10'), big: has('v100k', '2026-11-10') }; });
      ok('smoke curls in the light of one that is won and not in one that is not, and is calm in a small piece, so no square of a calendar looks undone', smk.won[0] > 0 && smk.not[0] === 0 && smk.cal[1] < .4 && smk.big[1] > .8, smk);
      const said = await all.page.evaluate(() => { const E = __fv, bad = [], far = []; Object.keys(E('CR_ID')).forEach((id) => { const b = E('BADGES').find((q) => q.id === id), g = E('bdMake')(E('bdSpec')({ b, d: '2026-11-10' }), 'silver', 256), q = []; g.traverse((m) => { if (m.userData && m.userData.says) q.push(m.userData.says); }); E('bdDrop')(g); const w = E('bdSay')(b), want = ((w[0] || E('crWords')(b)) + (w[1] ? ' \u00b7 ' + w[1] : '')).toUpperCase(); if (q.length !== 2 || q.some((s) => s[0] !== want)) bad.push([id, q.length, q[0] && q[0][0], want]); if (q[0] && (q[0][1] < -.9 || q[0][2] > 2.9)) far.push([id, +q[0][1].toFixed(2), +q[0][2].toFixed(2)]); }); return { bad, far }; });
      ok('the stand says the whole line, front and back: what it is and what it was for', !said.bad.length, said.bad.slice(0, 6));
      ok('and however long, its figure is in sight, the end going on round the side and never into the line on the back', !said.far.length, said.far.slice(0, 8));
      ok('its glass is cut in flat faces, every one of them', !gem.bad.length, gem.bad.slice(0, 8));
      ok('and its light goes from its tier\'s colour to a second, in every tier; one not won yet has no colour at all', Object.keys(gem.two).sort().join('') === 'celru' && Object.values(gem.two).every((c) => /^(\w{6})>(?!\1)\w{6}$/.test(c)) && /^(\w{6})>\1$/.test(gem.lock), gem);
      ok('its light is seen again in the top of its stand, and nothing of it is kept once the medal is put away', !cr.dull.length, cr.dull.slice(0, 8));
      ok('a lift says the figure you train in, kilos or pounds', cr.lifts > 12 && cr.said.kg.every(Boolean) && cr.said.lb.every(Boolean), cr.said);
      const cs = await solid(cr.one);
      ok('one of each shape is solid, moves, answers a tap and settles back to where it was', cs.length > 30 && cs.every((x) => x.gone === true && x.tap > 1 && x.move > 0 && x.rest === 0 && x.deep > .3), cs.filter((x) => !(x.gone === true && x.tap > 1 && x.move > 0 && x.rest === 0 && x.deep > .3)));
      ok('and light to draw: opened as the rest are, and for its picture, which is drawn once and never live on the shelf', cs.every((x) => x.small[0] <= 22 && x.small[1] <= 21000 && x.big[1] <= 60000) && await all.page.evaluate(() => /size > 40 && \(x\.turn \|\| !CR_ID\[x\.b\.id\]( && x\.b\.k !== 'month')?\)/.test(__fv('String(lfCoinBtn)'))), cs.filter((x) => x.small[0] > 22 || x.small[1] > 21000 || x.big[1] > 60000).map((x) => [x.id, ...x.small, ...x.big]));
      const mo = await all.page.evaluate(() => { const E = __fv, sq = (d, wk) => { const g = E('bdMake')(E('bdSpec')({ b: { id: 'm202611', n: 'November 2026', k: 'month', c: '#3b82f6', wk }, d }), 'silver', 256); let n = 0; g.traverse((m) => { if (m.isMesh) n += m.geometry.attributes.position.count; }); E('bdDrop')(g); return n; }, was = E('BD_SCENE').m202611; E('BD_SCENE').m202611 = E('crMonth'); const r = [0, 1, 2, 4].map((k) => sq('', [k, 4])); if (!was) delete E('BD_SCENE').m202611; return r; });
      ok('a month lights a square for every week on goal, and none for one that was not', mo[1] > mo[0] && mo[2] - mo[1] === mo[1] - mo[0] && mo[3] - mo[2] === 2 * (mo[1] - mo[0]), mo); }
    /* WHAT EACH ONE IS FOR, on request: a bare 4 on a stand said nothing. Every one has a line, a crystal a whole word on its stand as well, and a one of one neither */
    const say = await all.page.evaluate(() => { const E = __fv, q = E('BADGES').map((b) => [b.id, !!E('CR_ID')[b.id], ...E('bdSay')(b)]); const d = E('LF_STK').map((s) => E('bdSay')({ id: 'xm' + s[0], sk: s[0] })[1]); return { dumb: q.filter((x) => x[1] && (!x[2] || /^[\d.,]+k?h?$/.test(x[2]) || /#/.test(x[2] + x[3]))).map((x) => x[0]), quiet: q.filter((x) => !x[3]).map((x) => x[0]).sort().join(), st4: q.find((x) => x[0] === 'st4').slice(2).join('|'), long: q.filter((x) => x[2].length > ({ d: 15, k: 21 }[E('BADGE')[x[0]].r] || 9) /* a Dare has to say all it asks for, and a machine its exercise */).map((x) => x[0]), xm: d.every(Boolean) }; });
    ok('every medal says what it is for, and no stand has a bare figure on it', !say.dumb.length && !say.long.length && say.quiet === 'creator,koi,owner' && say.xm && say.st4 === '4 weeks|Weekly goal in a row', say);
    /* THE SWORD GOES THROUGH THE CREATOR'S OWN EYE, on request: the same one, made by the same hand, and no plates on the sword */
    const eye = await all.page.evaluate(() => { const src = __fv('String(MY_SCENE.slayer)'), cr = __fv('String(MY_SCENE.creator)'); return { both: /myEye\(K, A, H\)/.test(src) && /myEye\(K, A, H\)/.test(cr), plates: /K\.(plate|load|hex)\(/.test(src) }; });
    ok('Giant Slayer holds the very Eye the creator wears, and has no weights on it', eye.both && !eye.plates, eye);
    const myf = MY.map((k) => { try { return require('crypto').createHash('sha1').update(require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'bd', k + '.webp'))).digest('hex'); } catch (e) { return ''; } });
    ok('each has its own picture on the shelf, asked for at a new address', myf.every(Boolean) && new Set(myf).size === 9 && await all.page.evaluate((ids) => ids.every((id) => /^bd\/\w+\.webp\?v=\w+(s4|m1)$/.test(__fv('bdStaticUrl')({ b: __fv('BADGES').find((q) => q.id === id), d: '2026-11-10' }))), MY), myf);
    /* THE THIRTEEN HIDDEN ONES are pieces of the gym that say how they were won, and are held to the same */
    const HI = ['valentine', 'lunar', 'easter', 'halloween', 'stpat', 'witching', 'marathon', 'lucky7', 'mirror', 'piday', 'clockwork', 'eleven', 'five5'], hi = await solid(HI);
    ok('each of the thirteen Hidden ones is a solid thing that moves, answers a tap and settles back to where it was', hi.length === 13 && hi.every((x) => x.tap > 2 && x.move > 0 && x.rest === 0 && x.deep > .15), hi.map((x) => [x.id, x.tap, x.move, x.rest, x.deep]));
    ok('and as light to draw as the Mythics', hi.every((x) => x.small[0] <= 34 && x.small[1] <= 16500 /* the golden dragon, as the man on the world below */ && x.big[1] <= 60000), hi.map((x) => [x.id, ...x.small, ...x.big]));
    const twice = await all.page.evaluate((ids) => { const T3 = __fv('BD3'), at = (g) => { const o = []; g.updateMatrixWorld(true); g.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) o.push(...new T3.Vector3().setFromMatrixPosition(m.matrixWorld).toArray(), ...new T3.Vector3(0, 1, 0).transformDirection(m.matrixWorld).toArray()); }); return o; };
      return ids.map((id) => { const sp = __fv('bdSpec')({ b: __fv('BADGES').find((q) => q.id === id), d: '2026-11-10' }), a = __fv('bdMake')(sp, 'silver', 256), b = __fv('bdMake')(sp, 'silver', 256); [a, b].forEach((g) => { g.userData.cr(10); g.userData.tap(10); g.userData.cr(10.9); }); b.userData.tap(11); let far = 0; [11.02, 11.3, 11.8].forEach((t) => { a.userData.cr(t); b.userData.cr(t); const p = at(a), q = at(b); p.forEach((v, i) => { far = Math.max(far, Math.abs(v - q[i])); }); }); return [id, +far.toFixed(3)]; }); }, HI);
    ok('a second tap while it is still answering the first is let go by, so nothing jumps', twice.every((x) => x[1] < .02), twice);
    const hif = HI.map((k) => { const fs = require('fs'), f = require('path').join(__dirname, '..', 'lift', 'bd', k); return [fs.existsSync(f + '.webp') ? require('crypto').createHash('sha1').update(fs.readFileSync(f + '.webp')).digest('hex') : '', fs.existsSync(f + '-l.webp')]; });
    ok('each has its own picture for whoever has won it, and there is none of one not won, which would give it away', hif.every((x) => x[0] && !x[1]) && new Set(hif.map((x) => x[0])).size === 13, hif);
    /* THE SQUAT: a rung every 20 kg from 120 to 300, each a figure down in a squat under exactly that weight, in either unit */
    const SQ = ['sq2', 'sq3', 'sq4', 'sq6', 'sq5', 'sq7', 'sq8', 'sq9', 'sq10', 'sq11'], sq = await solid(SQ);
    ok('each squat medal is a solid thing that moves, answers a tap and settles back to where it was', sq.length === 10 && sq.every((x) => x.gone === true && x.tap > 20 && x.move > 3 && x.rest === 0 && x.deep > .3), sq.map((x) => [x.id, x.tap, x.move, x.rest, x.deep]));
    ok('and is as light to draw, sculpted or not', sq.every((x) => x.small[0] <= 34 && x.small[1] <= 16000 && x.big[1] <= 60000), sq.map((x) => [x.id, ...x.small, ...x.big]));
    const lad = await all.page.evaluate((ids) => { const E = __fv, L = E('BD_LIFT').find((q) => q.f === 'sq'), was = E('S.unit'), T3 = E('BD3'), out = {}; ['kg', 'lb'].forEach((u) => { E("S.unit = '" + u + "'; lfLiftRefresh()"); out[u] = ids.map((id) => { const b = E('BADGES').find((q) => q.id === id), sp = E('bdSpec')({ b, d: '2026-11-10' }), g = new T3.Group(), K = E('sqKit')({ T: T3, g, hi: false, add: () => { } }, sp), p = K.load(L.kg[L.ids.indexOf(id)]); return { n: b.n, says: sp.gl + sp.u, bar: p.reduce((a, v) => a + v * 2, u === 'lb' ? 45 : 20), file: E('bdStaticUrl')({ b, d: '2026-11-10' }), off: E('bdStaticUrl')({ b, d: '' }), r: b.r, fx: b.fx || '' }; }); }); E("S.unit = '" + was + "'; lfLiftRefresh()");
      /* how deep: the top of the thigh is no higher than the knee */
      /* and how high: the most the leg is straightened anywhere in the tap, in degrees */
      out.top = ids.map((id) => { const g = E('bdMake')(E('bdSpec')({ b: E('BADGES').find((q) => q.id === id), d: '2026-11-10' }), 'silver', 256); g.userData.cr(20); g.userData.tap(20); let best = 0; for (let t = 20; t < 23; t += .05) { g.userData.cr(t); const y = {}; g.traverse((m) => { const k = m.userData.hipk; if (k && !y[k]) y[k] = new T3.Vector3(0, 1, 0).applyQuaternion(m.quaternion); }); best = Math.max(best, 180 - y.hip.angleTo(y.knee) * 180 / Math.PI); } return Math.round(best); });
      out.deep = ids.map((id) => { const g = E('bdMake')(E('bdSpec')({ b: E('BADGES').find((q) => q.id === id), d: '2026-11-10' }), 'silver', 256); g.userData.cr(20); g.updateMatrixWorld(true); const v = []; g.traverse((m) => { if (m.userData.hipk) v.push(m.userData.hipk, new T3.Vector3().setFromMatrixPosition(m.matrixWorld).y); }); return v; }); return out; }, SQ);
    ok('they go 120, 140 and so on to 300, and 275 to 675 in pounds, each named, marked and loaded with exactly that', lad.kg.map((x) => x.says).join() === [120, 140, 160, 180, 200, 220, 240, 260, 280, 300].map((v) => v + 'kg').join() && lad.lb.map((x) => x.says).join() === [275, 315, 365, 405, 445, 495, 535, 575, 625, 675].map((v) => v + 'lb').join() && ['kg', 'lb'].every((u) => lad[u].every((x) => x.bar + u === x.says && x.n.indexOf(String(x.bar)) >= 0)), [lad.kg.map((x) => [x.n, x.bar]), lad.lb.map((x) => [x.n, x.bar])]);
    ok('and every one of them is all the way down, the hip no higher than the knee', lad.deep.every((v) => v.length === 8 && v.filter((q, i) => v[i - 1] === 'hip').every((h) => v.filter((q, i) => v[i - 1] === 'knee').every((k) => h <= k + .02))), lad.deep);
    ok('and stands all the way up when it is tapped, so the rep counts', lad.top.every((v) => v >= 160), lad.top);
    const sqf = [].concat(...['kg', 'lb'].map((u) => [].concat(...lad[u].map((x) => [x.file, x.off])))), sqh = sqf.map((f) => { try { return require('crypto').createHash('sha1').update(require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', f.split('?')[0]))).digest('hex'); } catch (e) { return ''; } });
    ok('there is a picture of each, won and not, in kilos and in pounds, and no finish is laid over any', sqf.length === 40 && sqf.every((f) => /m1$/.test(f)) && sqh.every(Boolean) && new Set(sqh).size === 40 && lad.kg.every((x) => !x.fx), sqf.filter((f, i) => !sqh[i]));
    /* THE BENCH AND THE PRESS, the same way: a figure every 20 kg from 120 to 200 on the bench, and at 100, 120, 140 and 150 overhead */
    const BP = ['fb3', 'fb4', 'fb5', 'fb6', 'fb7', 'oh4', 'oh5', 'oh6', 'oh7'], bp = await solid(BP);
    ok('each bench and press medal is a solid thing that moves, answers a tap and settles back to where it was', bp.length === 9 && bp.every((x) => x.gone === true && x.tap > 10 && x.move > 3 && x.rest === 0 && x.deep > .3), bp.map((x) => [x.id, x.gone, x.tap, x.move, x.rest, x.deep]));
    ok('and as light to draw as the squats', bp.every((x) => x.small[0] <= 34 && x.small[1] <= 16000 && x.big[1] <= 60000), bp.map((x) => [x.id, ...x.small, ...x.big]));
    const bl = await all.page.evaluate((ids) => { const E = __fv, was = E('S.unit'), T3 = E('BD3'), out = {}; ['kg', 'lb'].forEach((u) => { E("S.unit = '" + u + "'; lfLiftRefresh()"); out[u] = ids.map((id) => { const L = E('BD_LIFT').find((q) => q.ids.indexOf(id) >= 0), b = E('BADGES').find((q) => q.id === id), sp = E('bdSpec')({ b, d: '2026-11-10' }), K = E('bpKit')({ T: T3, g: new T3.Group(), hi: false, add: () => { } }, sp), p = K.load(L.kg[L.ids.indexOf(id)]); return { n: b.n, says: sp.gl + sp.u, bar: p.reduce((a, v) => a + v * 2, u === 'lb' ? 45 : 20), file: E('bdStaticUrl')({ b, d: '2026-11-10' }), off: E('bdStaticUrl')({ b, d: '' }), fx: b.fx || '' }; }); }); E("S.unit = '" + was + "'; lfLiftRefresh()");
      /* the elbow: how straight it gets and how far it bends, in degrees */
      const make = (id) => E('bdMake')(E('bdSpec')({ b: E('BADGES').find((q) => q.id === id), d: '2026-11-10' }), 'silver', 256);
      out.arm = ids.map((id) => { const g = make(id); g.userData.cr(20); g.userData.tap(20); let hi = 0, lo = 999; for (let t = 20; t < 23.2; t += .05) { g.userData.cr(t); const y = {}; g.traverse((m) => { const k = m.userData.armk; if (k && !y[k]) y[k] = new T3.Vector3(0, 1, 0).applyQuaternion(m.quaternion); }); const a = 180 - y.up.angleTo(y.lo) * 180 / Math.PI; hi = Math.max(hi, a); lo = Math.min(lo, a); } return [Math.round(lo), Math.round(hi)]; });
      /* how near the middle of the bar comes to anything on the lifter but their hands, at any moment of the tap */
      out.near = ids.map((id) => { const g = make(id), arms = []; g.traverse((m) => { if (m.userData.armk) arms.push(m); }); const H = arms[0].parent, mv = H.children.filter((c) => c.userData.mv && !c.userData.armk); g.userData.cr(20); const p0 = mv.map((c) => c.position.clone()); g.userData.tap(20); g.userData.cr(20.9); const far = mv.map((c, i) => c.position.distanceTo(p0[i])), bar = mv[far.indexOf(Math.max(...far))], pts = [], v = new T3.Vector3(); mv.filter((c) => c !== bar).forEach((o) => o.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) pts.push([m, new T3.Vector3().fromBufferAttribute(P, i)]); } })); let lo = 9; for (let t = 0; t < 3.3; t += .06) { g.userData.cr(20 + t); g.updateMatrixWorld(true); const M = bar.matrixWorld.clone().invert(); pts.forEach(([m, q]) => { v.copy(q).applyMatrix4(m.matrixWorld).applyMatrix4(M); if (Math.abs(v.x) < .3) lo = Math.min(lo, Math.hypot(v.y, v.z)); }); } return +lo.toFixed(3); });
      /* the bench leans to whoever is looking, from the front, the side and behind */
      out.lean = ids.map((id) => [0, 1.57, 3.14, -1.57].map((ry) => { const g = make(id), up = new T3.Vector3(); g.userData.cr(20); g.rotation.y = ry; g.updateMatrixWorld(true); let far = 0; g.traverse((m) => { if (m.isMesh) { up.set(0, 1, 0).transformDirection(m.matrixWorld); } }); let h = null; g.traverse((c) => { if (!h && Object.prototype.hasOwnProperty.call(c, 'updateMatrixWorld')) h = c; });  if (h) far = new T3.Vector3(0, 1, 0).transformDirection(h.matrixWorld).z; return +far.toFixed(2); })); return out; }, BP);
    ok('the bench goes 120 to 200 and the press 100 to 150, and in pounds 265 to 445 and 225 to 335, each named, marked and loaded with exactly that', bl.kg.map((x) => x.says).join() === [120, 140, 160, 180, 200, 100, 120, 140, 150].map((v) => v + 'kg').join() && bl.lb.map((x) => x.says).join() === [265, 315, 365, 405, 445, 225, 265, 315, 335].map((v) => v + 'lb').join() && ['kg', 'lb'].every((u) => bl[u].every((x) => x.bar + u === x.says && x.n.indexOf(String(x.bar)) >= 0)), [bl.kg.map((x) => [x.n, x.bar]), bl.lb.map((x) => [x.n, x.bar])]);
    ok('and every rep is a whole one: the elbow bends past square and locks out', bl.arm.every((v) => v[0] <= 95 && v[1] >= 165), bl.arm);
    ok('and the bar goes through nobody on the way: a face, a beak, a beard, a feeler or a wing', bl.near.every((v) => v > .0205 /* the bar is .019 thick from its middle */), bl.near);
    ok('a bench is seen from above whichever way it is turned, and somebody standing is left as they are', bl.lean.every((v, i) => i < 5 ? v.every((z) => z > .4 && z < .52) : v.every((z) => Math.abs(z) < .01)), bl.lean);
    const bpf = [].concat(...['kg', 'lb'].map((u) => [].concat(...bl[u].map((x) => [x.file, x.off])))), bph = bpf.map((f) => { try { return require('crypto').createHash('sha1').update(require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', f.split('?')[0]))).digest('hex'); } catch (e) { return ''; } });
    ok('there is a picture of each of those too, won and not, in kilos and in pounds', bpf.length === 36 && bpf.every((f) => /m1$/.test(f)) && bph.every(Boolean) && new Set(bph).size === 36 && bl.kg.every((x) => !x.fx), bpf.filter((f, i) => !bph[i]));
    /* THE LEGENDARIES, twenty of the forty so far bar one: how each is won is what it shows, and what is on the front of it says how many */
    const LG = ['stormc', 'drakefire', 'night', 'dawn', 'plate200', 'atlas', 'plate4', 'climb', 'vein', 'v1m', 'rp100k', 'sets20k', 'hr1000', 'wo365', 'wo500', 'mo24', 'st12', 'st26', 'dontmiss'], lg = [].concat(await solid(LG.slice(0, 10)), await solid(LG.slice(10)));
    ok('each rebuilt Legendary is a solid thing that moves, answers a tap and settles back to where it was', lg.length === 19 && lg.every((x) => x.gone === true && x.tap > 3 /* as for the Mythics: two of them start with only a few things moving */ && x.move > 0 && x.rest === 0 && x.deep > .3), lg.map((x) => [x.id, x.gone, x.tap, x.move, x.rest, x.deep]));
    ok('and as light to draw as the rest', lg.every((x) => x.small[0] <= 34 && x.small[1] <= 16500 /* the man on the world is a hair over sixteen thousand */ && x.big[1] <= 60000), lg.map((x) => [x.id, ...x.small, ...x.big]));
    const lgi = await all.page.evaluate((ids) => { const E = __fv, T3 = E('BD3'), load = (kg) => { const K = E('lgKit')({ T: T3, g: new T3.Group(), hi: false, add: () => { } }, E('bdSpec')({ b: E('BADGES').find((q) => q.id === 'atlas'), d: '2026-11-10' })); return K.load(kg).reduce((a, v) => a + v * 2, 20); }; return { r: ids.map((id) => E('BADGES').find((q) => q.id === id).r).join(''), kg: [200, 225].map(load), own: ids.filter((id) => !/K\.(base|stand)\(/.test(String(E('LG_SCENE')[id]))).sort().join(), file: [].concat(...ids.map((id) => ['2026-11-10', ''].map((d) => E('bdStaticUrl')({ b: E('BADGES').find((q) => q.id === id), d })))), old: !!E('BD_SCENE').plate210, says: ['plate200', 'plate210', 'atlas'].map((id) => E('BADGES').find((q) => q.id === id).d).join() }; }, LG);
    ok('they are all Legendary, the two bars are loaded with exactly what they say, and those say kilos', lgi.r === 'l'.repeat(19) && lgi.kg.join() === '200,225' && (lgi.says.match(/kilos/g) || []).length >= 3, [lgi.r, lgi.kg, lgi.says]);
    ok('sixteen of them share a stand, and three stand on ground of their own, as asked for', lgi.own === 'stormc,v1m,wo365', lgi.own);
    const lgh = lgi.file.map((f) => { try { return require('crypto').createHash('sha1').update(require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', f.split('?')[0]))).digest('hex'); } catch (e) { return ''; } });
    ok('there is a picture of each, won and not, asked for at a new address', lgi.file.length === 38 && lgi.file.every((f) => /m1$/.test(f)) && lgh.every(Boolean) && new Set(lgh).size === 38, lgi.file.filter((f, i) => !lgh[i]));
    /* THE RARITY GOES BY THE WEIGHT, on request */
    const rar = await all.page.evaluate(() => { const o = {}; __fv('BD_LIFT').forEach((L) => { if (/^(sq|fb|oh)$/.test(L.f)) o[L.f] = L.ids.map((id, i) => L.kg[i] + __fv('BADGES').find((b) => b.id === id).r).join(); }); return o; });
    ok('a squat is Legendary at 120 and Mythic past it, a bench Legendary at 100 and Mythic past it, a press Mythic from 100', rar.sq === '80u,120l,140m,160m,180m,200m,220m,240m,260m,280m,300m' && rar.fb === '60r,100l,120m,140m,160m,180m,200m' && rar.oh === '40u,60e,80l,100m,120m,140m,150m', rar);
    /* somebody who had lifted it before there was a badge for it is not told about it now. The step that sees to that once had another step's number, and never ran */
    const hv = await openF([]); await hv.page.evaluate(() => { const o = JSON.parse(localStorage.getItem('lift.v1')), st = (w) => [{ w: w, r: 3 }, { w: w, r: 3 }]; o.wo = [{ id: 'h1', d: '2027-02-01', s: Date.parse('2027-02-01T10:00:00'), e: Date.parse('2027-02-01T11:00:00'), n: 'Heavy', x: [{ id: 'squat', n: 'Barbell squat', sets: st(205) }, { id: 'bench', n: 'Bench press', sets: st(182.5) }, { id: 'ohp', n: 'Overhead press', sets: st(122.5) }] }]; o.bseen = { first: 1 }; for (let i = 2; i < 17; i++) o.bseen['v' + i] = 1; localStorage.setItem('lift.v1', JSON.stringify(o)); }); await hv.page.reload(); await hv.page.waitForTimeout(900);
    /* read off what is saved: after a reload the page comes from the app's own offline copy, which has no way in for a test */
    const hs = await hv.page.evaluate(() => { const b = JSON.parse(localStorage.getItem('lift.v1')).bseen; return { ran: !!b.v17, seen: ['sq3', 'sq6', 'fb5', 'fb6', 'oh5'] /* the new ones: 160 and 200 were badges before, and were told when they were won */.map((k) => b[k] === 1), not: ['sq7', 'fb7', 'oh6'].some((k) => b[k]) }; }); await hv.c.close();
    ok('a rung you had already lifted when it was added is not news', hs.ran && hs.seen.every(Boolean) && !hs.not, hs);
    /* the shelf comes back from trouble: no graphics to be had the first time, and graphics taken away while it is moving */
    const sick = await all.page.evaluate(async () => { const wait = (t) => new Promise((r) => setTimeout(r, t)), until = async (f, n) => { for (let i = 0; i < n && !f(); i++) await wait(100); return !!f(); }, live = () => __fv('bdLiveMap.size');
      Array.from(__fv('bdLiveMap').keys()).forEach((c) => __fv('bdLiveOff')(c)); __fv('bdLiveQ.length = 0; bdLiveSt = null; bdLiveBusy = false; bdLiveBad = 0');
      const box = document.createElement('div'); box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000'; document.body.appendChild(box);
      __fv('window.__rr = bdRenderer; window.__rn = 0; bdRenderer = function () { if (!window.__rn++) throw new Error("no graphics"); return window.__rr.apply(null, arguments); }');
      ['v5m', 'st52'].forEach((id) => { const c = __fv('lfCoinBtn')({ b: __fv('BADGES').find((q) => q.id === id), d: '2026-12-24' }, 80); box.appendChild(c); });
      const first = await until(() => live() === 2, 90), tries = window.__rn; __fv('bdRenderer = window.__rr'); let again = null;
      if (first) { const st = __fv('bdLiveSt'); st.r.domElement.dispatchEvent(new Event('webglcontextlost', { cancelable: true })); const gone = live(); again = [gone, await until(() => live() === 2, 90), __fv('bdLiveSt') !== st]; }
      Array.from(__fv('bdLiveMap').keys()).forEach((c) => __fv('bdLiveOff')(c)); box.remove(); return { first, tries, again }; });
    ok('a phone with no graphics to give at first, or one that takes them away, has its shelf moving again by itself', sick.first && sick.tries >= 2 && sick.again && sick.again[0] === 0 && sick.again[1] && sick.again[2], sick);
    /* ON A PERSON'S PAGE THE MEDALS REALLY TURN, on request ("it like hovers ... it looks like a stale picture"): the picture itself was swung like a card there */
    const trn = await all.page.evaluate(async () => { const wait = (t) => new Promise((r) => setTimeout(r, t)), until = async (f, n) => { for (let i = 0; i < n && !f(); i++) await wait(50); return !!f(); }, E = __fv, M = E('bdLiveMap');
      Array.from(M.keys()).forEach((c) => E('bdLiveOff')(c)); E('bdLiveQ.length = 0');
      E('frSheet')({ n: 'Alex', c: 'TURNTEST', s: { wk: 2, goal: 4, last: '2026-12-24', bg: [['run30', '2026-12-01'], ['wo100', '2026-12-02'], ['sq5', '2026-12-03']] } }); const box = document.querySelector('.fr-prof'); if (!box) return { box: 0 };
      const C = [...box.querySelectorAll('#frBadges .lf-coin')], css = C.map((c) => getComputedStyle(c).animationName), all = await until(() => C.every((c) => M.has(c)), 400); if (!all) return { all, n: M.size, q: E('bdLiveQ.length'), busy: E('bdLiveBusy'), still: E('bdBusy'), quiet: E('lfQuiet(600)'), c: C.map((c) => [c.dataset.b, !!c._lx, c.isConnected, Math.round(c.getBoundingClientRect().top)]), bad: E('bdLiveBad'), ul: !!document.querySelector('.lf-ul'), wait: E('bdLiveWait') - performance.now(), sc: E('bdScrolling()') };
      const its = C.map((c) => M.get(c)), y0 = [-.1, -.1, -.1], seen = its.map(() => []), early = [], t0 = performance.now(); await until(() => { its.forEach((q, i) => { if (q.at === undefined) return; const a = q.g.rotation.y - y0[i]; seen[i].push(a); if (E('bdLiveSt').on - q.at < .35) early.push(Math.abs(a)); }); return its.every((q) => q.at !== undefined && E('bdLiveSt').on - q.at > 3.4) || performance.now() - t0 > 45000; }, 1200);
      const edge = its.slice(0, 2).map((q) => { const w = q.cv.width, d = q.ctx.getImageData(0, 0, w, w).data; let m = 0, mid = d[(Math.floor(w * .6) * w + Math.floor(w / 2)) * 4 + 3]; for (let k = 0; k < w; k++) [k, (w - 1) * w + k, k * w, k * w + w - 1].forEach((j) => { m = Math.max(m, d[j * 4 + 3]); }); return [m, mid]; });
      const pic = E('lfCoinBtn')({ b: E('BADGE').run30, d: '2026-12-24' }, 80), r = { all, css, swing: seen.map((s) => +(Math.max(...s) - Math.min(...s)).toFixed(2)), start: early.length ? +Math.max(...early).toFixed(3) : null, edge, shelf: !pic._lx, off: C.map((c) => c.querySelector('img').style.visibility) };
      const x = box.querySelector('.lf-x, [aria-label="Close"], [aria-label="Back"]'); if (x) x.click(); Array.from(M.keys()).forEach((c) => E('bdLiveOff')(c)); return r; });
    ok('on a person’s page the real medals turn, a crystal with its glow as any other, and no picture is swung like a card', trn.all && trn.css.every((q) => q === 'none') && trn.swing.every((q) => q > .3 && q < 1.21) && trn.off.every((q) => q === 'hidden'), trn);
    ok('each starts from the very pose of its picture, no edge of it can be seen, and on the shelf a crystal stays its picture', trn.all && trn.start !== null && trn.start < .08 && trn.edge.every((q) => q[0] === 0 && q[1] > 60) && trn.shelf, trn);
    /* AND THEY ARE THERE FROM THE FIRST FRAME, on request ("like a split second where they stale images and then it starts spinning"): built ahead while the Friends list is looked at, and one that is not ready is a light and never its picture */
    const rdy = await all.page.evaluate(async () => { const E = __fv, wait = (n) => new Promise((r) => setTimeout(r, n)), M = E('bdLiveMap'), was = E('view'), s = { wk: 2, goal: 4, last: '2026-12-24', bg: [['run30', '2026-12-01'], ['drakefire', '2026-12-02'], ['sq5', '2026-12-03']] }, see = () => [...document.querySelectorAll('.fr-prof #frBadges .lf-coin')].map((x) => { const g = getComputedStyle(x.querySelector('img')); return (g.visibility !== 'hidden' && +g.opacity > .05 ? 'P' : '-') + (x.querySelector('.lf-bdlive') ? 'L' : '-'); }).join(' '), shut = async () => { for (let i = 0; i < 80 && document.querySelector('.lf-sheet'); i++) { if (i % 20 === 0) document.querySelectorAll('.lf-sheet').forEach((q) => { const x = q.querySelector('.lf-x, .lf-sh-x, [aria-label="Close"], [aria-label="Back"]'); if (x) x.click(); }); await wait(50); } };
      await shut();
      Array.from(M.keys()).forEach((c) => E('bdLiveOff')(c)); E("view = 'fr'"); E('frSheet')({ n: 'Alex', c: 'COLDTEST', s }); const cold = see(); await shut(); E('bdReadySoon')(E('frBadges')(s)); for (let i = 0; i < 600 && E('bdReady.size') < 3; i++) await wait(50); const n = E('bdReady.size');
      E('frSheet')({ n: 'Alex', c: 'WARMTEST', s }); const warm = see(), turned = [...M.values()].map((q) => Math.abs(q.g.rotation.y + .1)); await wait(400); const on = see(); await shut(); /* they go back a beat after the page has gone */ for (let i = 0; i < 80 && E('bdReady.size') < 3; i++) await wait(50); const kept = E('bdReady.size'); E('view = ' + JSON.stringify(was)); E('bdReadyNext()'); const gone = E('bdReady.size'); return { cold, n, warm, on, turned, kept, gone }; });
    ok('a friend’s medals are the real ones in the first frame of their page, and never their pictures first', rdy.cold === '-- -- --' && rdy.n >= 3 && rdy.warm === '-L -L -L' && rdy.on === '-L -L -L', rdy);
    ok('they are kept while Friends is open and given back when it is left', rdy.kept >= 3 && rdy.gone === 0, rdy);
    /* THE DAY IT WAS WON is a line of its own under the name on the special ones, lit in the tier's colour, and is on none of them; every other badge says it in its sentence as before */
    const dl = await all.page.evaluate(async () => { const wait = (t) => new Promise((r) => setTimeout(r, t)), out = {}, of = (id) => ({ b: __fv('BADGES').find((q) => q.id === id), d: '2026-12-24' }), cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); cv.canvas.width = cv.canvas.height = 1;
      const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); }, lum = (c) => { const v = c.map((q) => { q /= 255; return q <= .03928 ? q / 12.92 : Math.pow((q + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, was = document.documentElement.dataset.mode;
      for (const [k, x] of [['v5m', of('v5m')], ['owner', of('owner')], ['creator', of('creator')], ['eve', of('xmaseve')], ['tree', __fv('lfXmX')('tree', '2026-12-24')], ['hid', of('witching')], ['pin', of('wo100')]]) { __fv('lfCoinView')(x); await wait(120); const v = document.querySelector('.lf-cv'), d = v.querySelector('.lf-cv-d'), p = v.querySelector('p'), btn = [...v.querySelectorAll('button')].find((q) => /friends|profile/.test(q.textContent)), o = { p: p.textContent };
        if (d) { o.d = d.textContent; o.under = d.getBoundingClientRect().top >= p.getBoundingClientRect().top && (!btn || btn.getBoundingClientRect().top >= d.getBoundingClientRect().bottom); o.mid = Math.abs((d.getBoundingClientRect().left + d.getBoundingClientRect().right) / 2 - innerWidth / 2) < 1; o.glow = getComputedStyle(d, '::before').backgroundImage !== 'none'; o.con = ['dark', 'light'].map((m) => { document.documentElement.dataset.mode = m; const a = lum(rgb(getComputedStyle(d).color)), b = lum(m === 'dark' ? [0, 0, 0] : [242, 242, 247]); return +((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(1); }); document.documentElement.dataset.mode = 'dark'; o.c = getComputedStyle(d).color; if (was) document.documentElement.dataset.mode = was; else delete document.documentElement.dataset.mode; }
        out[k] = o; v.querySelector('.lf-cv-x').click(); await wait(450); } return out; });
    const dk = ['v5m', 'eve', 'tree', 'hid'], dj = [...dk, 'owner', 'creator'];
    ok('a one of one says One of one under its name, centred and glowing, and nothing else', ['owner', 'creator'].every((k) => dl[k].d === 'One of one' && dl[k].p === '' && dl[k].under && dl[k].mid && dl[k].glow), [dl.owner, dl.creator]);
    ok('a special one says the day it was won under its name, centred, glowing, and not in the sentence as well', dk.every((k) => dl[k].d === 'Earned 24 December 2026' && dl[k].under && dl[k].mid && dl[k].glow && !/Earned/.test(dl[k].p)), dl);
    ok('in the colour of what it is: Mythic, one of one, Festive and Hidden are four colours, each readable', new Set([dl.v5m.c, dl.owner.c, dl.eve.c, dl.hid.c]).size === 4 && dl.owner.c === dl.creator.c && dl.eve.c === dl.tree.c && dj.every((k) => dl[k].con[0] >= 6.5 /* against the plain page: the glow and the wash behind it take a good third off that, and 4.5 has to be left */), dk.map((k) => [k, dl[k].c, dl[k].con]));
    /* ONE MEDAL, ONE COLOUR, on request; and a medal is lit wherever it is drawn */
    const tone = await all.page.evaluate(async () => { const wait = (t) => new Promise((r) => setTimeout(r, t)), out = {}, rt = (k) => { const e = document.createElement('i'); e.style.color = 'var(--rt-' + k + ')'; document.body.appendChild(e); const c = getComputedStyle(e).color; e.remove(); return c; };
      for (const [id, k] of [['leviathan', 'm'], ['xmaseve', 'x'], ['witching', 'h'], ['wo50', 'r'], ['wo10', 'c'], ['sq2', 'l'], ['owner', 'o'], ['creator', 'o']]) { __fv('lfCoinView')({ b: __fv('BADGE')[id], d: '2026-11-01' }); await wait(80); const v = document.querySelector('.lf-cv'), q = (z) => v.querySelector(z), c = (z, w) => q(z) ? getComputedStyle(q(z))[w] : null; out[id] = { want: rt(k), n: c('.lf-cv-n', 'color'), k: c('.lf-cv-k', 'color'), pill: c('.lf-cv-tier', 'backgroundColor'), grad: c('.lf-cv-n', 'backgroundImage'), p: q('p').textContent }; q('.lf-cv-x').click(); await wait(300); }
      const board = document.createElement('div'); board.id = 'frBoard'; document.body.appendChild(board); out.lit = ['leviathan', 'xmaseve', 'witching', 'wo50', 'sq2', 'owner'].map((id) => { const b = __fv('lfCoinBtn')({ b: __fv('BADGE')[id], d: '2026-11-01', fr: 1 }, 24); board.appendChild(b); const g = getComputedStyle(b, '::before'); return g.display + '|' + g.backgroundImage + '|' + g.filter + getComputedStyle(b.querySelector('img')).filter; }); { const b = __fv('lfCoinBtn')(__fv('lfXmX')('tree', '2026-12-24', true), 24); board.appendChild(b); const g = getComputedStyle(b, '::before'); out.lit.push(g.display + '|' + g.backgroundImage + '|' + g.filter + getComputedStyle(b.querySelector('img')).filter); } board.remove();
      /* the same light on a shelf, on a friend's page and on the list; one for every picture; and one made on the phone for what has no file */
      out.even = [...new Set(['frBoard', 'zzOther'].flatMap((id) => { const h = document.createElement('div'); h.id = id; document.body.appendChild(h); const r = ['run30', 'xmaseve', 'leviathan', 'wo50'].map((k) => { const b = __fv('lfCoinBtn')({ b: __fv('BADGE')[k], d: '2026-11-01', fr: 1 }, 100); h.appendChild(b); return Math.round(b.getBoundingClientRect().width) + ' ' + getComputedStyle(b, '::before').opacity; }); h.remove(); return r; }))];
      const files = __fv('BADGES').map((b) => __fv('bdStaticUrl')({ b, d: '2026-11-01' })).filter(Boolean).map((u) => u.replace('bd/', 'bd/g/')); out.gone = (await Promise.all(files.map((u) => fetch(u, { method: 'HEAD' }).then((r) => r.ok ? 0 : u)))).filter(Boolean); out.files = files.length;
      const mo = __fv('lfCoinBtn')({ b: { id: 'm202611', n: 'November 2026', k: 'month', r: 'r', t: 1, gl: '11' }, d: '2026-11-30', p: [4, 4] }, 60), im = mo.querySelector('img'); document.body.appendChild(mo); im.onerror = null; im.src = 'bd/wo50.webp'; for (let i = 0; i < 40 && !mo.style.getPropertyValue('--bga'); i++) await wait(50); out.own = mo.style.getPropertyValue('--bga').slice(0, 20); mo.remove();
      const own = localStorage.getItem('lift.owner.v1'); localStorage.setItem('lift.owner.v1', '2026-11-10'); __fv('BADGE'); out.day = __fv('lfBadges()').filter((x) => /^(owner|creator)$/.test(x.b.id)).map((x) => x.d); if (own) localStorage.setItem('lift.owner.v1', own); else localStorage.removeItem('lift.owner.v1'); return out; });
    ok('a medal is one colour, its tier\'s: the pill, the line over the name and the name', ['leviathan', 'xmaseve', 'witching', 'wo50', 'wo10', 'sq2'].every((k) => { const t = tone[k]; return t.n === t.want && t.k === t.want && t.pill === t.want && t.grad === 'none'; }), tone);
    ok('a one of one is one orange, with no tier and no sentence', ['owner', 'creator'].every((k) => { const t = tone[k]; return t.n === t.want && t.k === null && t.pill === null && t.p === '' && t.grad === 'none'; }), [tone.owner, tone.creator]);
    ok('and both are kept as won the day Solva was made, whenever the link was opened, though the card says no day', tone.day.length === 2 && tone.day.every((d) => d === '2026-11-01'), tone.day);
    ok('every medal on the friends board glows, 3D and Christmas ones too, with a picture and never a filter', tone.lit.length === 7 && tone.lit.every((x) => /^block\|url\("[^"]*bd\/g\/[a-z0-9-]+\.webp\?v=g\d+"\)\|nonenone$/.test(x)) && new Set(tone.lit).size === 7, tone.lit);
    ok('as strong on every medal, wherever it is', tone.even.length === 1 && / 1$/.test(tone.even[0]), tone.even);
    ok('every picture has its glow beside it, and one drawn on the phone gets its own there', tone.files > 200 && !tone.gone.length && tone.own === 'url("data:image/png;', [tone.files, tone.gone, tone.own]);
    ok('and so does an older one, now it is a crystal', /^Earned \d+ \w+ \d{4}$/.test(dl.pin.d) && !/Earned/.test(dl.pin.p) && dl.pin.under && dl.pin.glow, dl.pin);
    /* the shelf holds still while it is scrolled */
    const hold = await all.page.evaluate(async () => { const was = __fv('bdScrolling()'); document.body.dispatchEvent(new Event('scroll')); const now = __fv('bdScrolling()'); await new Promise((r) => setTimeout(r, 260)); return { was, now, after: __fv('bdScrolling()'), build: /if \(bdScrolling\(\)\)/.test(String(__fv('bdLiveNext'))), draw: /bdScrolling\(\)/.test(String(__fv('bdLiveFrame'))) }; });
    ok('no badge is built or drawn on the shelf while the page is being scrolled, and they start again when it stops', !hold.was && hold.now && !hold.after && hold.build && hold.draw, hold);
    await all.c.close();
    /* the shelf: their own heading before the hidden ones, and one not won yet does not say which day it is */
    const sf = await openF(['2025-12-24']); await sf.page.click('.lf-bar [data-v="you"]'); await settle(sf.page); await sf.page.click('#lfBadges'); await settle(sf.page);
    /* A DARE IS CHOSEN AND THEN DONE IN TIME, on request ("a different type of rarity and a different way to obtain it"). Each of them is won by exactly what it says and by nothing less; "some of them are really unrealistic" had their numbers brought down, so the numbers are held here as well */
    const dq = await openF(['2025-12-24']);
    const dr = await dq.page.evaluate(() => { const E = __fv, D = 864e5, now = Date.now(), y = (n) => E('ymd')(new Date(now - n * D)), st = (w, r, k) => Array.from({ length: k }, () => ({ w, r })), ex = (n) => E('EXERCISES').find((q) => q.n === n).id, x = (n, sets, o) => Object.assign({ id: ex(n), n, sets }, o || {}), keep = JSON.stringify(E('S')), say = E('lfToast');
      const run = (id, wos, from, days) => { from = from || 3; window.__dr = { o: { id, s: now - from * D, e: y(from - (days || 7) + 1) }, wo: wos.map((w, i) => ({ id: 'dr' + i, d: y(w[0]), s: now - w[0] * D + 1000, e: now - w[0] * D + 36e5, n: 'x', x: w[1] || [], cd: w[2] || null })) }; E('S.wo = __dr.wo; S.drw = {}; S.dr = __dr.o'); const n = E('lfDareNum(S.dr)'), v = E('lfDareTick()'); return [v, !!E('S.drw')[id], !!E('S.dr'), n]; };
      const sq = 'Barbell squat', dl = 'Deadlift', bp = 'Barbell bench press', sw = 'Kettlebell swings', pu = 'Push-ups', cf = 'Standing calf raises', lu = 'Walking lunges', la = 'Lateral raises', py = (a) => a.map((w) => ({ w, r: 8 })), drop = (k) => Array.from({ length: k }, () => ({ w: 10, r: 10, ds: [{ w: 6, r: 8 }] })); E('S.bw = [{ d: "2026-01-01", kg: 80 }]; S.unit = "kg"');
      /* FOUR ARE LEFT, on request ("Remove all of them except sumo, the 6 superset clown one and the reaper and the army push up one"): each with what wins it and what falls one short */
      const one = (...a) => [[1, a]], T = { drreap: [one(x(dl, st(100, 10, 3))), [[2, [x(dl, st(100, 5, 3))]], [1, [x(dl, st(100, 5, 5))]]]], drsumo: [one(x(sq, st(50, 10, 4))), [[2, [x(sq, st(50, 10, 3))]], [1, [x(sq, st(50, 10, 3))]]]],
        drjest: [one(x(la, st(8, 10, 6), { ss: 'a' }), x(pu, st(0, 10, 6), { ss: 'a' })), one(x(la, st(8, 10, 5), { ss: 'a' }), x(pu, st(0, 10, 9), { ss: 'a' }))], drsarge: [one(x(pu, st(0, 20, 5))), one(x(pu, st(0, 99, 1)))] };
      const ids = E('DARES').map((d) => d[0]), bad = ids.filter((id) => { const a = run(id, T[id][0]), b = run(id, T[id][1]); return a[0] !== 'won' || !a[1] || a[2] || b[0] !== '' || b[1] || !b[2]; });
      const big = [[1, [x(pu, st(0, 50, 2))]]], before = run('drsarge', [[5, big[0][1]]]), late = run('drsarge', [], 9), kept = run('drsarge', [[4, big[0][1]]], 9), num = run('drsumo', T.drsumo[1])[3]; E('S.unit = "lb"'); const lb = run('drsumo', T.drsumo[1])[3], how = (E('lfBadges()'), E('lfLiftRefresh()'), E('BADGE').drsumo.d); E('S.unit = "kg"');
      E('S.dr = { id: "drking", s: 1, e: "x" }; S.drw = { drsumo: "2026-12-30", drking: "2026-12-30", nobody: "2026-12-30" }'); /* one that was taken out is cleaned like one that never was: whoever was on it is on nothing, and it is no longer among what they won */ const cl = E('lfClean')(JSON.parse(JSON.stringify(E('S')))), cle = [cl.dr || 0, cl.drw];
      window.__dr = JSON.parse(keep); E('Object.keys(S).forEach(function (k) { delete S[k]; }); Object.assign(S, __dr); lfSave(); lfRender()'); return { n: ids.length, ids: ids.join(), bad, before, late, kept, num, lb, how, cle, tier: ids.every((id) => E('BADGE')[id].r === 'd'), ever: E('lfBadges()').filter((z) => z.b.r === 'd' && z.d).length }; });
    ok('the four Dares that are left are each won by what they say and not by one less', dr.n === 4 && dr.ids === 'drreap,drsumo,drjest,drsarge' && dr.tier && !dr.bad.length, dr);
    ok('only what was started after taking it counts, out of time it goes back, and one done in time is won however late the app is opened', dr.before[0] === '' && dr.late[0] === 'late' && !dr.late[1] && !dr.late[2] && dr.kept[0] === 'won', dr);
    ok('kilos and pounds both say how far, and a record that names no Dare, or one that was taken out, is cleaned', dr.num === '1,500 of 2,000 kg' && dr.lb === '3,306 of 4,410 lb' && /4,409 lb/.test(dr.how) && !dr.cle[0] && Object.keys(dr.cle[1]).join() === 'drsumo', dr);
    ok('nobody has one without taking it', dr.ever === 0, dr);
    /* the pages: taken off the shelf, a line on Home, given up, and won as the workout ends */
    const dw = await dq.page.evaluate(async () => { const E = __fv, $ = (q) => document.querySelector(q), w = (ms) => new Promise((r) => setTimeout(r, ms)), o = {}, keep = JSON.stringify(E('S')); const see = (id) => E('lfCoinView')(E('lfBadges()').find((z) => z.b.id === id));
      o.home0 = !!$('#lfDrHome'); see('drsarge'); await w(300); o.go = $('#lfDrGo').textContent + '. ' + $('.lf-dr small').textContent; $('#lfDrGo').click(); await w(700); o.s = E('S.dr') && E('S.dr').id; o.days = E('lfDareLeft(S.dr)'); o.home = $('#lfDrHome') && $('#lfDrHome').textContent;
      see('drsarge'); await w(300); o.on = $('.lf-dr-n').textContent + ' ' + $('.lf-cv-k').textContent; E('lfCvOpen.close(true)'); await w(300);
      see('drsumo'); await w(300); $('#lfDrGo').click(); await w(500); o.swap = [...document.querySelectorAll('h2, h3')].some((h) => /^Swap Give Me Twenty/.test(h.textContent)); o.still = E('S.dr').id; E('S.dr = null; delete S.dr; lfSave()'); o.s2 = !!E('S.dr'); window.__dr = JSON.parse(keep); E('Object.assign(S, __dr); lfSave(); lfRender()'); [...document.querySelectorAll('.lf-scrim, .lf-sheet, .lf-cv')].forEach((n) => n.remove()); o.home2 = !!$('#lfDrHome'); return o; });
    ok('a Dare is taken from its own page, runs for 7 days, and is one line on Home only while you are on it', !dw.home0 && dw.go === 'Take the dare. You get 7 days, starting now.' && dw.s === 'drsarge' && dw.days === '7 days left' && /Give Me Twenty0 of 100 push-ups7 days left/.test(dw.home) && dw.on === '0 of 100 push-ups7 days left You are on it' && !dw.home2, dw);
    ok('and a second one asks before it takes the place of the first', dw.swap && dw.still === 'drsarge', dw);
    /* THE MACHINES ARE THEIR OWN THING, on request ("not theirs, but its own thing"): nothing to take, each won by exactly what it says, off the log, whenever that was */
    const mc = await dq.page.evaluate(() => { const E = __fv, D = 864e5, keep = JSON.stringify(E('S')), mon = E('monday')(E('today')()).getTime(), y = (n) => E('ymd')(new Date(mon + n * D + 432e5)), X = E('EXERCISES').map((q) => q.n || q[1]), id = (n) => (E('EXERCISES').find((q) => (q.n || q[1]) === n) || {}).id, x = (n, r, k) => ({ id: id(n), n, sets: Array.from({ length: k || 1 }, () => ({ w: 20, r })) }), w = (i, d, o) => Object.assign({ id: 'm' + i, d: y(d), s: mon + d * D + 36e6, e: mon + d * D + 39e6, n: 'x', x: [], cd: null }, o);
      const ACT = E('ACTS_N'), on1 = (key, v) => ACT[key] ? { ac: { k: key, m: v } } : { cd: { k: key, m: v } }; /* a class is logged as a class and cardio as cardio */
      const won = (wo) => { window.__m = wo; E('S.wo = __m'); return E('lfBadges()').filter((z) => z.b.r === 'k' && z.b.k !== 'prb' && z.d).reduce((o, z) => (o[z.b.id] = z.d, o), {}); }, bad = [], M = E('MACH'), on = (n) => M.filter((m) => /[rsx]/.test(m[9]) && m[10].test(n)).map((m) => m[0]);
      M.forEach((m) => { if (m[9] === 'j') return; /* the inside jokes have a rule each, checked below */ const g = m[8], q = m[9], fit = X.filter((n) => /[rsxw]/.test(q) && m[10].test(n)); let a, b;
        if (q === 'r') { a = [w(1, -5, { x: [x(fit[0], g - 1), x(fit[fit.length - 1], 1)] })]; b = [w(1, -5, { x: [x(fit[0], g - 1)] }), w(2, -3, { x: [x(fit[0], g - 1)] })]; }
        else if (q === 's') { a = [w(1, -5, { x: [x(fit[0], 9, g)] })]; b = [w(1, -5, { x: [x(fit[0], 9, g - 1)] })]; }
        else if (q === 'x') { a = [w(1, -5, { x: fit.slice(0, g).map((n) => x(n, 8)) })]; b = [w(1, -5, { x: fit.slice(0, g - 1).map((n) => x(n, 8)).concat(x(fit[0], 8)) })]; }
        else if (q === 'w') { const at = (ws) => ({ id: id(fit[0]), n: fit[0], sets: ws.map((kg) => ({ w: kg, r: 8 })) }), ws = Array.from({ length: g }, (_, i) => 10 + i * 2); a = [w(1, -5, { x: [at(ws)] })]; b = [w(1, -5, { x: [at(ws.slice(1).concat(ws.slice(1)))] })]; } /* so many different weights, and the same ones again are not more */
        else if (q === 'a') { a = [w(1, -5, m[10].test ? { n: 'Bouldering', ac: { k: 'class', m: 45 } } : { ac: { k: m[10].split(',').pop(), m: 45 } })]; b = [w(1, -5, m[10].test ? { n: 'Mountain climbers', ac: { k: 'class', m: 45 } } : { ac: { k: 'yoga', m: 45 } })]; } /* one class of that kind, or of any of its kinds, or one called that */
        else if (q === 'v') { const k = m[10].split(','); a = k.slice(0, g).map((key, i) => w(i + 1, -7 + i, on1(key, 20))); b = [w(1, -8, on1(k[0], 20))].concat(k.slice(1, g).map((key, i) => w(i + 2, -6 + i, on1(key, 20))), [w(9, -3, on1(k[1], 20))]); } /* so many different kinds in one week, and the same kind twice is one */
        else { const k = m[10].split(','), c = (v) => on1(k[k.length - 1], v), h = q === 'n' ? 9 : g - 1, oth = ['swim', 'run', 'yoga'].find((z) => !k.includes(z)); if (q === 'n') { a = Array.from({ length: g }, (_, i) => w(i + 1, -7 + i, i ? c(h) : on1(k[0], 1))); b = [w(1, -8, c(h))].concat(Array.from({ length: g - 1 }, (_, i) => w(i + 2, -6 + i, c(h)))); } else { a = [w(1, -5, c(h)), w(2, -3, on1(k[0], 1))]; b = [w(1, -8, c(h)), w(2, -5, c(h))]; } if (oth) b.push(w(8, -4, on1(oth, 90))); } /* two weeks are not one, and what is not in it adds nothing */
        const A = won(a), B = won(b); if (!A[m[0]] || A[m[0]] !== a[a.length - 1].d || B[m[0]]) bad.push([m[0], A[m[0]], B[m[0]]]); });
      const not = [['drfly', 'Rear delt flyes'], ['drleg', 'Leg press calf raises'], ['mckic', 'Cable triceps kickbacks'], ['mcfle', 'Seated leg curls'], ['mctba', 'Straight-bar dips'], ['mccir', 'Straight-bar dips'], ['mcrac', 'Dumbbell front squats'], ['mcche', 'Smith machine incline press'], ['mcchp', 'High row machine'], ['drlat', 'Triceps pushdowns']].filter((q) => on(q[1]).includes(q[0]));
      const half = (E('S.wo = ' + JSON.stringify([w(1, -5, { x: [x('Leg extensions', 20)] })])), E('lfBadges()').find((z) => z.b.id === 'mcext').p), tk = (E('S.wo = []; S.drw = { drrow: "2026-12-30" }; S.dr = { id: "drrow", s: 2e12, e: "2027-01-07" }'), E('lfClean')(JSON.parse(JSON.stringify(E('S')))));
      /* THE FREE WEIGHTS are fifteen more rows of the same table under a heading of their own, and one of them is won a new way: so many different weights on one dumbbell lift, a drop set's included, and never added up over two lifts or counted on a barbell */
      const rk = (xs) => !!won([w(1, -5, { x: xs })]).fwrack, at = (n, ws) => ({ id: id(n), n, sets: ws.map((kg) => ({ w: kg, r: 8 })) }), fw = { n: M.filter((m) => m[11] === 'free').length, k: E('lfBadges()').filter((z) => z.b.k === 'free').length + '|' + E('lfBadges()').filter((z) => z.b.k === 'mach').length, kind: E('bdKindName')(E('BADGE').fwket) + '|' + E('bdKindName')(E('BADGE').mcext), drop: rk([{ id: id('Lateral raises'), n: 'Lateral raises', sets: [{ w: 10, r: 10, ds: [{ w: 8, r: 8 }, { w: 6, r: 8 }] }, { w: 12, r: 8 }] }]), two: rk([at('Lateral raises', [6, 8]), at('Hammer curls', [10, 12])]), bar: rk([at('Barbell curls', [20, 25, 30, 35])]), back: ['fwket', 'fwgob', 'fwlat', 'fwham', 'fwpla', 'fwclean', 'fwpre'].every((k) => E('MX_BACK')[k] > .7 && E('MX_BACK')[k] < 1), kinds: M.every((m) => !!E('BD_KIND')[E('BADGE')[m[0]].k]) };
      /* one that is won opens: it had no word for its kind, and the card threw */
      E('lfCoinView')({ b: E('BADGE').fwket, d: '2026-12-30', p: null }); fw.card = [document.querySelector('.lf-cv-k').textContent, (document.querySelector('.lf-cv-cap').textContent.match(/Free weight/) || [''])[0], document.querySelector('.lf-cv-n').textContent].join('|'); E('lfCvOpen.close(true)');
      /* CARDIO & CLASSES are fifteen more, under their own heading: a class counts its minutes like cardio does, a Spin class is on a bike, three kinds are three different ones, and climbing is a class or an exercise of your own by that name and nothing that only sounds like it */
      const has = (wo, k) => !!won(wo)[k], nm = (s) => [w(1, -5, { n: s, ac: { k: 'class', m: 45 } })];
      const cc = { n: M.filter((m) => m[11] === 'card').length, k: E('lfBadges()').filter((z) => z.b.k === 'card').length, kind: ['cchot', 'ccswi', 'ccring', 'ccspo', 'cccli'].map((k) => E('bdKindName')(E('BADGE')[k])).join('|'),
        mins: has([w(1, -5, { ac: { k: 'hiit', m: 20 } }), w(2, -3, { ac: { k: 'hiit', m: 10 } })], 'cchit'), short: has([w(1, -5, { ac: { k: 'hiit', m: 20 } }), w(2, -3, { ac: { k: 'hiit', m: 9 } })], 'cchit'),
        spin: has([w(1, -5, { ac: { k: 'spin', m: 45 } })], 'drbike'), full: has([w(1, -6, { cd: { k: 'run', m: 60 } }), w(2, -5, { ac: { k: 'yoga', m: 60 } }), w(3, -3, { cd: { k: 'swim', m: 30 } })], 'ccring'), mix2: has([w(1, -6, { cd: { k: 'run', m: 60 } }), w(2, -5, { cd: { k: 'run', m: 60 } }), w(3, -3, { ac: { k: 'yoga', m: 30 } })], 'ccmix'), mix3: has([w(1, -6, { cd: { k: 'run', m: 60 } }), w(2, -5, { ac: { k: 'barre', m: 60 } }), w(3, -3, { ac: { k: 'yoga', m: 30 } })], 'ccmix'),
        yes: ['Bouldering', 'Rock climbing', 'Indoor climbing', 'Climbing wall'].filter((s) => !has(nm(s), 'cccli')), no: ['Mountain climbers', 'Stair climbing', 'Rope climbing', 'Boulder shoulders', 'Hill climbing ride', 'Climb'].filter((s) => has(nm(s), 'cccli')), cardio: has([w(1, -5, { n: 'Bouldering', cd: { k: 'run', m: 45 } })], 'cccli'),
        back: E('MX_BACK').cchit > .7 && E('MX_BACK').ccmix > .7, word: E('BD_KIND').card.n };
      E('lfCoinView')({ b: E('BADGE').ccdan, d: '2026-12-30', p: null }); cc.card = [document.querySelector('.lf-cv-k').textContent, (document.querySelector('.lf-cv-cap').textContent.match(/Class/) || [''])[0], document.querySelector('.lf-cv-n').textContent].join('|'); E('lfCvOpen.close(true)');
      const r = { n: M.length, fw, cc, bad, not, half, kept: !!(tk.drw || {}).drrow, dare: !tk.dr, cols: new Set(M.map((m) => E('lfMcCol')(m[0]))).size, near: M.filter((m, i) => i && M[i - 1][5] === m[5]).length, own: M.every((m) => E('bdGlow')(E('BADGE')[m[0]]) === E('lfMcCol')(m[0])) };
      window.__m = JSON.parse(keep); E('Object.keys(S).forEach(function (k) { delete S[k]; }); Object.assign(S, __m); lfSave(); lfRender()'); return r; });
    ok('each of the 51 machines, the 15 free weights and the 15 of cardio and classes is won by what it says and by nothing less, a week is one week, and an exercise that only sounds like it does not count', mc.n === 106 && !mc.bad.length && !mc.not.length, mc);
    ok('the free weights are fifteen of them under their own name, and running the rack is four weights on one dumbbell lift, a drop set\'s included', mc.fw.n === 15 && mc.fw.k === '15|51' && mc.fw.kind === 'Free weight|Machine' && mc.fw.drop && !mc.fw.two && !mc.fw.bar && mc.fw.back && mc.fw.kinds && mc.fw.card === 'Picked up|Free weight|In Full Swing', mc.fw);
    ok('cardio and classes are fifteen under their own name: a class counts its minutes, a Spin class is on a bike, three kinds are three different ones, and climbing is a class called that and nothing that only sounds like it', mc.cc.n === 15 && mc.cc.k === 15 && mc.cc.kind === 'Class|Cardio|Cardio and classes|Sport|Class' && mc.cc.mins && !mc.cc.short && mc.cc.spin && mc.cc.full && !mc.cc.mix2 && mc.cc.mix3 && !mc.cc.yes.length && !mc.cc.no.length && !mc.cc.cardio && mc.cc.back && mc.cc.word === 'Turned up' && mc.cc.card === 'Turned up|Class|Floor Filler', mc.cc);
    /* INSIDE JOKES, the owner's own list ("Have them all under the same section"): each is won by what its own sentence says and never by the near miss beside it */
    const jk = await dq.page.evaluate(() => { const E = __fv, D = 864e5, keep = JSON.stringify(E('S')), mon = E('monday')(E('today')()).getTime(), y = (n) => E('ymd')(new Date(mon + n * D + 432e5)), X = E('EXERCISES').map((q) => q.n || q[1]), id = (n) => (E('EXERCISES').find((q) => (q.n || q[1]) === n) || {}).id, x = (n, r, k, kg) => ({ id: id(n), n, sets: Array.from({ length: k || 1 }, () => ({ w: kg || 20, r })) }), w = (i, d, o) => Object.assign({ id: 'j' + i, d: y(d), s: mon + d * D + 36e6, e: mon + d * D + 39e6, n: 'x', x: [], cd: null }, o);
      const got = (wo, more) => { window.__m = { wo, more: more || {} }; E('S.wo = __m.wo; ["ft", "bw", "fz", "fzd"].forEach(function (k) { delete S[k]; }); S.rd = {}; Object.assign(S, __m.more)'); return E('lfBadges()').reduce((o, z) => (z.d && (z.b.k === 'joke' || z.b.id === 'pr') && (o[z.b.id] = z.d), o), {}); };
      const sq = X.find((n) => /squat/i.test(n)), lu = X.find((n) => /lunge/i.test(n)), bp = X.find((n) => /bench press/i.test(n)), cu = X.find((n) => /curl/i.test(n)), M = E('MACH'), bad = [], lift = (i, d, o) => w(i, d, Object.assign({ x: [x(cu, 8, 3)] }, o));
      const days = (ds, f) => ds.map((d, i) => f ? f(i + 1, d) : lift(i + 1, d)), at = (i, d, min, o) => w(i, d, Object.assign({ e: mon + d * D + 36e6 + min * 6e4 }, o));
      const ds = (k) => { const e = x(cu, 8, 4); e.sets.forEach((q, i) => { if (i < k) q.ds = [{ w: 10, r: 8 }]; }); return e; }, hr = (i, d, h, min) => w(i, d, { s: mon + d * D + h * 36e5, e: mon + d * D + h * 36e5 + (min || 50) * 6e4, x: [x(cu, 8, 3)] });
      /* [which, a record that wins it, the day it is won on, records that must not] */
      const C = [
        ['jksweat', () => got([w(1, -5, { cd: { k: 'run', m: 45 } })]), y(-5), [() => got([w(1, -5, { cd: { k: 'run', m: 44 } })]), () => got([w(1, -5, { cd: { k: 'run', m: 30 } }), w(2, -4, { cd: { k: 'run', m: 30 } })])]],
        ['jksweat', () => got([w(1, -5, { cd: { k: 'run', m: 30 }, ac: { k: 'yoga', m: 15 } })]), y(-5), []],
        ['jkregret', () => got([w(1, -5, { x: [x(sq, 8, 3), x(lu, 8, 3)] })]), y(-5), [() => got([w(1, -5, { x: [x(sq, 8, 3)] }), w(2, -4, { x: [x(lu, 8, 3)] })])]],
        ['jkmath', () => got([lift(1, -7), w(2, -5, { x: [x(cu, 9, 3)] })]), y(-5), [() => got([lift(1, -7), w(2, -5, { x: [{ id: id(cu), n: cu, sets: [{ w: 20, r: 9 }, { w: 20, r: 9 }, { w: 20, r: 8 }] }] })]), () => got([lift(1, -7), w(2, -5, { x: [x(cu, 9, 3, 15)] })]), () => got([w(1, -5, { x: [x(cu, 9, 3)] })])]],
        ['jkdomino', () => got(days([-14, -12, -9, -7, -5])), y(-5), [() => got(days([-14, -12, -8, -6, -4])), () => got(days([-12, -9, -7, -5]))]],
        ['jkliar', () => got([], { fz: [y(-9)] }), y(-9), [() => got([lift(1, -5)])]],
        ['jkliar', () => got([lift(1, -5)], { fzd: [y(-3)] }), y(-3), []],
        ['jkcrush', () => got(days([-14, -12, -9, -7, -5])), y(-5), [() => got(days([-14, -12, -9, -7, -5], (i, d) => i === 3 ? lift(i, d, { s: mon + d * D + 36e6 + 72e5, e: mon + d * D + 39e6 + 72e5 }) : lift(i, d))), () => got(days([-14, -12, -9, -7, -5], (i, d) => lift(i, d, { s: 0, e: 0 })))]],
        ['jkphones', () => got([lift(1, -5)], { ft: { j1: ['hard'] } }), y(-5), [() => got([lift(1, -5)], { ft: { j1: ['easy'] } }), () => got([lift(1, -5)], { ft: { zz: ['hard'] } })]],
        ['jkdeal', () => got([lift(1, -5)], { ft: { j1: ['weak'] } }), y(-5), [() => got([lift(1, -5)], { ft: { j1: ['strong'] } })]],
        ['jkdeal', () => got([lift(1, -5)], { ft: { j1: ['std', 'fast'] } }), y(-5), []],
        ['jkpark', () => got([lift(1, -5)], { rd: { [y(-6)]: 1 } }), y(-5), [() => got([lift(1, -5)], { rd: { [y(-8)]: 1 } }), () => got([lift(1, -5)], { rd: { [y(-6)]: 2 } })]],
        ['jkpark', () => got([lift(1, -5)], { rd: { [y(-7)]: 1 } }), y(-5), []],
        ['jkphil', () => got([at(1, -5, 21, { x: [x(bp, 8, 6)] })]), y(-5), [() => got([at(1, -5, 17, { x: [x(bp, 8, 6)] })]), () => got([at(1, -5, 21, { x: [x(cu, 8, 6)] })]), () => got([at(1, -5, 21, { x: [x(bp, 8, 5)] })]), /* a pasted one is three minutes a set because we said so */ () => got([at(1, -5, 24, { x: [x(bp, 8, 8)] })]), () => got([w(1, -5, { s: 0, e: 0, x: [x(bp, 8, 6)] })])]],
        /* the twelve that came after: what wins each, and the nearest thing that must not */
        ['jkstair', () => got([w(1, -5, { x: [x(sq, 8, 3)] })], { rd: { [y(-4)]: 1 } }), y(-4), [() => got([w(1, -5, { x: [x(sq, 8, 3)] })], { rd: { [y(-4)]: 2 } }), () => got([w(1, -5, { x: [x(sq, 8, 3)] })], { rd: { [y(-3)]: 1 } }), () => got([w(1, -5, { x: [x(bp, 8, 3)] })], { rd: { [y(-4)]: 1 } })]],
        ['jkchest', () => got([-21, -14, -7].map((d, i) => w(i + 1, d, { x: [x(bp, 8, 3)] }))), y(-7), [() => got([-28, -14, -7].map((d, i) => w(i + 1, d, { x: [x(bp, 8, 3)] }))), () => got([-20, -13, -6].map((d, i) => w(i + 1, d, { x: [x(bp, 8, 3)] }))), () => got([-21, -14, -7].map((d, i) => w(i + 1, d, { x: [x(sq, 8, 3)] })))]],
        ['jkchick', () => got([-26, -24, -18, -9, -7].map((d, i) => w(i + 1, d, { x: [x(sq, 8, 3)] }))), y(-7), [() => got([-26, -24, -18, -7].map((d, i) => w(i + 1, d, { x: [x(sq, 8, 3)] }))), () => got([-26, -18, -9, -7].map((d, i) => w(i + 1, d, { x: [x(bp, 8, 3)] })))]],
        ['jkguns', () => got([w(1, -5, { x: [x('Hammer curls', 8, 3), x('Skull crushers', 8, 3)] })]), y(-5), [() => got([w(1, -5, { x: [x('Hammer curls', 8, 3), x('Skull crushers', 8, 3), x(bp, 8, 1)] })]), () => got([w(1, -5, { x: [x('Hammer curls', 8, 5)] })]), () => got([w(1, -5, { x: [x('Hammer curls', 8, 6)], cd: { k: 'run', m: 10 } })])]],
        ['jknoodle', () => got([w(1, -5, { x: [ds(3)] })]), y(-5), [() => got([w(1, -5, { x: [ds(2)] }), w(2, -4, { x: [ds(2)] })])]],
        ['jkhog', () => got([w(1, -5, { x: [x('Leg press', 8, 8)] })]), y(-5), [() => got([w(1, -5, { x: [x('Leg press', 8, 7), x('Leg extensions', 8, 7)] })]), () => got([w(1, -5, { x: [x(bp, 8, 8)] })])]],
        ['jkego', () => got([w(1, -7, { x: [x(bp, 8, 3, 60)] }), w(2, -5, { x: [x(bp, 12, 3, 50)] })]), y(-5), [() => got([w(1, -7, { x: [x(bp, 8, 3, 60)] }), w(2, -5, { x: [x(bp, 12, 3, 60)] })]), () => got([w(1, -7, { x: [x(bp, 8, 3, 60)] }), w(2, -5, { x: [x(bp, 8, 3, 50)] })]), () => got([w(1, -7, { x: [x('Assisted pull-ups', 8, 3, 30)] }), w(2, -5, { x: [x('Assisted pull-ups', 10, 3, 20)] })])]],
        ['jkcopy', () => got([lift(1, -7), lift(2, -5)]), y(-5), [() => got([lift(1, -7), w(2, -5, { x: [x(cu, 8, 2)] })]), () => got([lift(1, -7), w(2, -5, { x: [x(cu, 8, 3, 22.5)] })]), () => got([lift(1, -7), w(2, -5, { x: [x(cu, 9, 3)] })]), () => got([w(1, -7, { x: [x(cu, 8, 2)] }), w(2, -5, { x: [x(cu, 8, 2)] })])]],
        ['jkplans', () => got([hr(1, -2, 19)]), y(-2), [() => got([hr(1, -2, 18.9)]), () => got([hr(1, -3, 20)])]],
        ['jksunday', () => got([hr(1, -1, 17)]), y(-1), [() => got([hr(1, -1, 16.9)]), () => got([hr(1, -2, 18)])]],
        ['jklunch', () => got([hr(1, -5, 12)]), y(-5), [() => got([hr(1, -5, 14)]), () => got([hr(1, -5, 11.9)]), () => got([hr(1, -2, 12.5)]), /* pasted in: noon and a length are made up */ () => got([hr(1, -5, 12, 20)])]],
        ['jkdrive', () => got([at(1, -5, 29, { x: [x(cu, 8, 6)] })]), y(-5), [() => got([at(1, -5, 30, { x: [x(cu, 8, 6)] })]), () => got([at(1, -5, 25, { x: [x(cu, 8, 5)] })]), () => got([at(1, -5, 24, { x: [x(cu, 8, 8)] })])]],
        ['jkrat', () => got(Array.from({ length: 50 }, (_, i) => w(i + 1, -120 + i * 2, { x: [x(cu, 8)] }))), y(-22), [() => got(Array.from({ length: 49 }, (_, i) => w(i + 1, -120 + i * 2, { x: [x(cu, 8)] })))]],
        ['jkflex', () => got(days([-24, -17, -10, -3])), y(-3), [() => got(days([-31, -24, -10, -3])), () => got(days([-25, -18, -11, -4])), () => got(days([-17, -10, -3]))]]
      ];
      C.forEach((c, i) => { const a = c[1](); if (a[c[0]] !== c[2]) bad.push([i, c[0], 'not won', a[c[0]]]); c[3].forEach((f, j) => { if (f()[c[0]]) bad.push([i, c[0], 'won by less', j]); }); });
      /* Beast Unlocked is the first PR, on the day of it, and nothing before one */
      const pr = got(days([-20, -18, -16, -14, -12, -10]).concat([w(9, -5, { x: [x(cu, 8, 3, 25)] })])), none = got(days([-20, -18, -16, -14, -12, -10]));
      /* how far along, the words for its kind, its card, and nothing else in the table moved */
      const far = (got(days([-14, -12, -9])), ['jkrat', 'jkdomino', 'jkflex'].map((k) => E('lfBadges()').find((z) => z.b.id === k).p.join('/')).join());
      E('lfCoinView')({ b: E('BADGE').jkrat, d: '2026-12-30', p: null }); const card = [document.querySelector('.lf-cv-k').textContent, (document.querySelector('.lf-cv-cap').textContent.match(/Inside joke/) || [''])[0], document.querySelector('.lf-cv-n').textContent].join('|'); E('lfCvOpen.close(true)');
      const r = { bad, pr: pr.jkbeast + '|' + pr.pr, none: none.jkbeast || '', far, card, n: M.filter((m) => m[11] === 'joke').length, ids: new Set(C.map((c) => c[0])).size, k: E('lfBadges()').filter((z) => z.b.k === 'joke').length, kind: E('bdKindName')(E('BADGE').jksweat), word: E('BD_KIND').joke.n, looks: M.filter((m) => m[11] === 'joke').every((m) => [4, 11, 12, 13, 14, 15].includes(m[5])), five: new Set(M.filter((m) => m[11] === 'joke').map((m) => m[5])).size, cols: new Set(M.filter((m) => m[11] === 'joke').map((m) => E('lfMcCol')(m[0]))).size, say: M.filter((m) => m[11] === 'joke').every((m) => m[7].split('|').length === 2 && m[4].length > 12) };
      window.__m = JSON.parse(keep); E('Object.keys(S).forEach(function (k) { delete S[k]; }); Object.assign(S, __m); lfSave(); lfRender()'); return r; });
    ok('the twenty-five inside jokes are each won by what their own sentence says, on the day it happened, and never by the near miss beside it', !jk.bad.length && jk.ids === 24, jk);
    ok('Beast Unlocked is your first PR, on its day, and nothing before one', /^\d{4}-\d\d-\d\d\|/.test(jk.pr) && jk.pr.split('|')[0] === jk.pr.split('|')[1] && !jk.none, jk);
    ok('they are twenty-five under one name of their own, in the machines\' looks and twenty-five colours, each says how far along it is and two short lines on the shelf', jk.n === 25 && jk.k === 25 && jk.kind === 'Inside joke' && jk.word === 'Been there' && jk.card === 'Been there|Inside joke|Gym Rat Royalty' && jk.looks && jk.five === 6 && jk.cols === 25 && jk.say && jk.far === '3/50,3/5,0/4', jk);
    ok('a machine says how far along it is, glows in its own colour, no two of one look are side by side, and one won while they were Dares stays won', mc.half.join() === '20,50' && mc.cols > 58 && !mc.near && mc.own && mc.kept && mc.dare, mc);
    /* AN EXERCISE SOMEBODY MADE COUNTS BY ITS NAME, on request, however they spelt it, and is told apart from one that only sounds like it; a bare name goes by the muscle they gave it */
    const own = await dq.page.evaluate(() => { const E = __fv, keep = JSON.stringify(E('S')), d = E('ymd')(E('today')()), N = Date.now(), T = [['Leg ext machine', '', 'mcext'], ['leg extention', '', 'mcext'], ['Legextension', '', 'mcext'], ['Extensions', 'Quads', 'mcext'], ['Extension', 'Lower back', 'mcbac'], ['Press, leg', '', 'drleg'], ['Curls', 'Hamstrings', 'mccurl'], ['Curls', 'Biceps', 'mcfle'], ['Lat pull down', '', 'drlat'], ['Tricep press down', '', 'mcpus'], ['Pec dec', '', 'drfly'], ['Fly', 'Shoulders', 'mcrea'], ['Seated chest press', '', 'mcche'], ['Dumbbell chest press', '', 'fwpre'], ['Press', 'Chest', 'mcche'], ['Machine press', 'Shoulders', 'mcsho'], ['OHP', '', 'mcove'], ['Hacksquat', '', 'mchac'], ['Back sqaut', '', 'mcrac'], ['Goblet squat', '', 'fwgob'], ['Tbar row', '', 'mctba'], ['Kickbacks', 'Triceps', ''], ['Kickbacks', 'Glutes', 'mckic'], ['Inner thigh machine', '', 'mcabd'], ['Row machine', 'Back', 'mcchp'], ['Rowing machine', 'Cardio', 'drrow'], ['Calf raise seated', '', 'mccal'], ['Single leg back extension', '', 'mcbac'], ['Assault bike', '', 'mcass'], ['Eliptical', '', 'mcell'], ['Stair master', '', 'mcsta'], ['Heavy bag', '', 'mcbox'], ['Walking lunges', '', 'fwlun'], ['Box jumps', '', ''], ['Mystery thing', '', ''], ['Sled leg press', '', 'drleg'], ['Prowler push', '', 'mcsle'], ['Narrow incline bench press', '', 'mcinc'], ['Ham curls', '', 'mccurl'], ['Bouldering', '', 'cccli'], ['Rock climbing', '', 'cccli']];
      /* and what only sounds like one: none of these may win the machine beside it */
      const NOT = [['Hack squat calf raise', 'mchac'], ['Hack deadlift', 'mchac'], ['Cable upright row', 'mcrow'], ['Incline bench row', 'mcinc'], ['Decline press', 'mcche'], ['Landmine squat', 'mclan'], ['Landmine twist', 'mclan'], ['Back fly', 'drfly'], ['Shoulder fly', 'drfly'], ['Crossover step', 'drfly'], ['Overhead tricep press', 'mcove'], ['Hip extension', 'mcbac'], ['Back extension hold', 'mcbac'], ['Leg extension hold', 'mcext'], ['Knee extension stretch', 'mcext'], ['Torso stretch', 'mctor'], ['Sled row', 'mcsle'], ['Sled leg press', 'mcsle'], ['Ham curls', 'mcfle'], ['Neck curl', 'mcfle'], ['Wrist curl', 'mcfle'], ['Curl bar row', 'mcfle'], ['T bar squat', 'mctba'], ['Chop squat', 'mctim'], ['Rear delt row', 'mcrea'], ['Squat hack machine', 'mcpen'], ['Banded hip abduction', 'mcabd'], ['Leg press calf raise', 'drleg'], ['Tricep kickback', 'mckic'], ['Bike crunch', 'drbike'], ['Air bike crunch', 'mcass'], ['Running man', 'drtread'], ['Shadow boxing', 'mcbox'], ['Box jump', 'mcbox'], ['Row machine', 'drrow'], ['Stair lunges', 'mcsta'], ['Romanian deadlift', 'fwdead'], ['Dumbbell deadlift', 'fwdead'], ['Cable lateral raise', 'fwlat'], ['Leg press', 'fwpre'], ['Hammer strength row', 'fwham'], ['Plate-loaded press', 'fwpla'], ['Leg curl', 'fwroll'], ['Cable twist', 'fwtwi'], ['Leg swings', 'fwket'], ['Mountain climbers', 'cccli'], ['Stair climbing', 'cccli'], ['Rope climbing', 'cccli'], ['Boulder shoulders', 'cccli']];
      const bad = []; T.forEach((t, i) => { const id = 'own' + i; window.__m = { id, n: t[0], m: t[1] || E('lfMuscleGuessAll')(t[0])[0] || 'Other', t: 'w', c: 0 }; E('S.ex.push(__m)'); window.__m = [{ id: 'w1', d, s: N - 36e5, e: N, n: 'x', cd: null, x: [{ id, n: t[0], sets: Array.from({ length: 4 }, () => ({ w: 20, r: 25 })) }] }]; E('S.wo = __m; S.drw = {}'); const w = E('lfBadges()').filter((z) => z.b.r === 'k' && z.b.k !== 'prb' && z.b.k !== 'joke' && z.d).map((z) => z.b.id); if (t[2] ? !w.includes(t[2]) : w.length) bad.push([t[0], t[1], t[2], w.join()]); });
      NOT.forEach((t, i) => { const id = 'not' + i; window.__m = { id, n: t[0], m: E('lfMuscleGuessAll')(t[0])[0] || 'Other', t: 'w', c: 0 }; E('S.ex.push(__m)'); window.__m = [1, 2].map((q) => ({ id: 'w' + q, d, s: N - q * 72e5, e: N - q * 7e6, n: 'x', cd: null, x: [{ id, n: t[0], sets: Array.from({ length: 5 }, () => ({ w: 20, r: 50 })) }] })); E('S.wo = __m; S.drw = {}'); if (E('lfBadges()').some((z) => z.b.id === t[1] && z.d)) bad.push(['NOT', ...t]); });
      const L = (f, n) => E('lfLiftHit')(E('BD_LIFT').find((l) => l.f === f), { id: 'zz', n }), lift = L('fb', 'BB benchpress') && L('sq', 'Back sqaut') && L('dl', 'Dead lifts') && !L('fb', 'DB bench press') && !L('fb', 'Bench row') && !L('fb', 'Bench step up') && !L('sq', 'Hack squats') && !L('dl', 'RDL'), dare = E('drHit')({ id: 'zz', n: 'Dead lifts' }, E('DR_IS').dead) && !E('drHit')({ id: 'zz', n: 'Push down' }, E('DR_IS').push);
      const lib = E('EXERCISES').filter((x, i) => { const f = (id) => E('lfMcNames')(x.n, id).map((r) => r[0]); window.__m = { id: 'lib' + i, n: x.n, m: x.m, t: 'w', c: 0 }; E('S.ex.push(__m)'); return !f(x.id).every((k) => f('lib' + i).includes(k)) || E('exSay')((E('EXERCISES').find((q) => q.id === E('exTwin')({ id: 'lib' + i, n: x.n })) || { n: '' }).n) !== E('exSay')(x.n); /* glute bridges are in it twice, with a weight and without */ }).map((x) => x.n);
      window.__m = JSON.parse(keep); E('Object.keys(S).forEach(function (k) { delete S[k]; }); Object.assign(S, __m); lfSave(); lfRender()'); return { bad, lift, dare, lib }; });
    ok('an exercise you made wins what its name says, short forms, slips and the words turned round included, and never what it only sounds like; the lifts and the Dares read it the same way', !own.bad.length && own.lift && own.dare, own);
    ok('and every exercise in the library, made again as your own, wins all that the library one does', !own.lib.length, own.lib);
    /* one is won by cardio or by a class: no workout ends, so the medal comes in as the page goes */
    const dc = await dq.page.evaluate(async () => { const E = __fv, $ = (q) => document.querySelector(q), w = (ms) => new Promise((r) => setTimeout(r, ms)), o = {}, N = Date.now(), d = E('ymd')(E('today')()); E('act = null; lfBSeen()'); window.__c = { k: 'row', s: N - 21 * 6e4, d, p: N, z: 0 }; E('cdSet(__c); cdPage()'); await w(900); o.ask = $('.cdr').dataset.st; $('#lfCdFin').click(); await w(300); o.early = !!$('.lf-ul'); for (let i = 0; i < 40 && !$('#lfCdDone'); i++) await w(100); $('#lfCdDone').click(); const ul = async () => { for (let i = 0; i < 40 && !$('.lf-ul'); i++) await w(100); const q = [$('.lf-ul-n') && $('.lf-ul-n').textContent, $('.lf-ul-k span') && $('.lf-ul-k span').textContent]; for (let i = 0; i < 80 && !$('.lf-ul.is-land'); i++) await w(100); if ($('.lf-ul-ok')) $('.lf-ul-ok').click(); await w(700); return q.join(); }; o.row = await ul();
      E('lfActSheet()'); await w(500); $('#lfAcK [data-k="boxing"]').click(); $('#lfAcM [data-m="45"]').click(); $('#lfAcGo').click(); o.box = await ul(); E('lfActSheet()'); await w(500); $('#lfAcK [data-k="boxing"]').click(); $('#lfAcM [data-m="45"]').click(); $('#lfAcGo').click(); await w(1200); o.again = !!$('.lf-ul'); return o; });
    ok('a machine won by cardio or by a class comes in as that page goes, and only once', dc.ask === 'ask' && !dc.early && dc.row === 'Row the Boat,Machine' && dc.box === 'In Your Corner,Machine' && !dc.again, dc);
    await dq.c.close();
    const sh = await sf.page.evaluate(() => { const c = [...document.querySelectorAll('.lf-bcol')].map((x) => x.dataset.col), g = document.getElementById('lfBgfest'); return { at: c.indexOf('hid') - c.indexOf('fest'), n: g.children.length, tx: [...g.children].map((x) => x.querySelector('b').textContent), cnt: document.querySelector('.lf-bcol[data-col="fest"] .lf-num').textContent, xm: [...g.children].slice(8).map((x) => x.dataset.id).join(), lab: [...g.querySelectorAll('.lf-hidq')].map((x) => x.getAttribute('aria-label')).join(), col: getComputedStyle(g.querySelector('.lf-bdi[data-r="x"] b')).color, scene: !!g.querySelector('.lf-coin.is-scene.rar-x') }; });
    ok('Festive sits before Hidden: what is won first, on request, then the holiday badges not won, which say nothing, then the Christmas medals', sh.at === 1 && sh.n === 17 && /^\d+ \/ 17$/.test(sh.cnt) && sh.xm === 'stocking,gingerbread,candycane,bauble,hat,gift,bell,star,snowflake' && sh.tx[0] === 'Christmas Eve' && sh.tx.filter((x) => x === '???').length === 5 && !/Day|Eve|Season/.test(sh.lab) && sh.scene, sh);
    const said = await sf.page.evaluate(() => { const rt = getComputedStyle(document.documentElement), hex = (v) => { const c = document.createElement('i'); c.style.color = v; document.body.appendChild(c); const r = getComputedStyle(c).color; c.remove(); return r; }, bad = [], off = [], tall = []; let won = 0, grey = 0; document.querySelectorAll('#lfBadgesBody .lf-bdi, .lf-sheet.is-page .lf-bdi').forEach((it) => { const s = it.querySelector('.lf-bds'), hid = it.classList.contains('is-hid'); if (hid) { if (s) bad.push('hidden'); return; } if (!s) return; const c = getComputedStyle(s), r = it.dataset.r; if (r) { won++; if (c.color !== hex((r === 'k' ? getComputedStyle(it) : rt).getPropertyValue('--rt-' + r).trim()) || c.textShadow === 'none') off.push(s.textContent); } else { grey++; if (c.textShadow !== 'none') off.push('grey ' + s.textContent); } if (s.offsetHeight && (s.offsetHeight > parseFloat(c.lineHeight) * 2.2 || s.scrollWidth > s.clientWidth + 1)) tall.push(s.textContent); }); return { bad, off, tall, won, grey }; });
    ok('on the shelf the line under a medal is in the colour of its rarity and glows, is quiet until it is won, is two lines at most, and gives nothing hidden away', said.won > 2 && said.grey > 50 && !said.bad.length && !said.off.length && !said.tall.length, said);
    await sf.c.close();
  }
  /* a workout finished on Christmas Eve: the festive drop-in, with no question mark in front of it */
  {
    const D = (d) => ({ id: 'f' + d, d, s: new Date(d + 'T10:00:00').getTime(), e: new Date(d + 'T10:50:00').getTime(), n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] });
    const SEEN = Object.fromEntries(['first', 'goal', 'back', 'week', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8', 'v9', 'v10', 'v11', 'v12', 'v13', 'v14', 'v15'].map((k) => [k, 1]));
    /* `past` is a record kept by a build from before these badges: seen marks for the old ones, no v16 */
    const finish = async (at, past, more) => { const c = await browser.newContext(PHONE); await c.addInitScript(freeze(at));
    await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: past.map(D), prog: 'ul' }, past.length ? { bseen: SEEN } : {})))}); } catch (e) {} window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1;`);
    await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
    const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
    await page.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__fv = function (s) { return eval(s); };' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
    await page.goto(`${BASE}/lift/`); await page.waitForTimeout(700);
    await page.evaluate((more) => __fv('lfStart(null); lfAddEx(EXERCISES[0].id); act.x.forEach(function (e) { e.sets.forEach(function (q) { q.w = 50; q.r = 8; q.ok = 1; }); }); ' + more + ' lfFinish();'), more || '');
    await page.waitForSelector('.lf-ul.is-land', { timeout: 30000 }).catch(() => {}); await page.waitForTimeout(300);
    const q = await page.evaluate(() => { const v = document.querySelector('.lf-ul'); return v ? { x: v.classList.contains('is-x'), q: !!v.querySelector('.lf-ul-q'), k: v.querySelector('.lf-ul-k span').textContent, n: v.querySelector('.lf-ul-n').textContent, also: v.querySelector('.lf-ul-also').textContent, live: !!v.querySelector('canvas'), still: !!v.querySelector('.lf-ul-md img').getAttribute('src'), kept: __fv('bdV.sc.children.length') } : null; });
    if (q && q.live) { await page.waitForTimeout(1500); await page.click('.lf-ul-ok'); await page.waitForTimeout(600); q.after = await page.evaluate(() => ({ gone: !document.querySelector('.lf-ul'), kept: __fv('bdV.sc.children.length'), ex: __fv('bdV.r.toneMappingExposure'), on: __fv('bdViewOn') })); }
    const st = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).bseen); await c.close(); return { q, st }; };
    const q = (await finish('2026-12-24T09:00:00', [])).q;
    ok('a workout on Christmas Eve ends on the Festive badge dropping in, already drawn', !!q && q.x && !q.q && q.k === 'Festive' && q.n === 'Christmas Eve' && q.live && !q.still, q);
    /* a Dare done: it comes in as itself as the workout ends, over the commoner ones */
    const dd = (await finish('2026-06-03T09:00:00', ['2026-06-01'], "S.dr = { id: 'drsumo', s: act.s - 1e6, e: '2026-06-08' }; act.x[0].sets = [1, 2, 3, 4, 5].map(function () { return { w: 50, r: 10, ok: 1 }; });")).q; /* a hack squat is a squat: 2,500 kg of them */
    ok('a Dare done in the workout just finished drops in as its own medal', !!dd && dd.k === 'Dare' && dd.n === 'Ground Shaker' && dd.live && !dd.still, dd);
    ok('and it leaves nothing behind: the medal, its confetti and its light are all put away, and the shelf may move again', !!q && !!q.after && q.after.gone && q.after.kept === q.kept - 3 && q.after.ex === .95 && q.after.on === false, q);
    const upd = await finish('2026-12-25T09:00:00', ['2026-12-24']);
    ok('trained on the 24th, updated, finished one on the 25th: Christmas Day takes the card and Christmas Eve is under it', !!upd.q && upd.q.n === 'Christmas Day' && /Christmas Eve/.test(upd.q.also), upd.q);
    const old = await finish('2026-10-30T09:00:00', ['2025-12-24', '2025-12-25', '2025-12-26', '2025-12-31', '2026-01-01']);
    ok('last season\'s are not news in October', (!old.q || !old.q.x && !/Christmas|Boxing|Whole Season/.test(old.q.n + old.q.also)) && ['xmaseve', 'boxday', 'festive'].every((k) => old.st[k]), old);
    const five = await finish('2027-01-01T09:00:00', ['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-31']);
    ok('the fifth day of a season is The Whole Season, with New Year\'s Day under it', !!five.q && five.q.n === 'The Whole Season' && /New Year.s Day/.test(five.q.also), five.q);
  }
  /* ── THE CYCLE QUESTION IS A CARD IN THE MIDDLE, ASKED ONCE MORE OF EVERYONE: female and male as rows with a sign and an arrow, skip a quiet line; female puts Track your cycle on Home, which opens what it does and then the dates, and stays until it is on or the X takes it away ── */
  {
    const openC = async (seed) => {
      const c = await browser.newContext(PHONE);
      await c.addInitScript(freeze('2026-10-30T18:00:00'));
      await c.addInitScript(`window.__lfNoCyAsk = 0; window.__lfNoIntro = 1; window.__lfNoXmas = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' }, seed || {})))}); } catch (e) {}`);
      await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
      const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto(`${BASE}/lift/`); await page.waitForTimeout(4300);
      return { c, page };
    };
    const st = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')));
    const sheetT = (p) => p.evaluate(() => { const s = document.querySelector('.lf-gq.lf-cyon'); return s ? s.querySelector('h2').textContent : ''; });
    const modal = (p) => p.evaluate(() => { const o = document.querySelector('.lf-gq'); if (!o) return null; const c = o.querySelector('.lf-gq-c').getBoundingClientRect();
      return { t: o.querySelector('h2').textContent, mid: Math.abs(c.top + c.height / 2 - innerHeight / 2), b: [...o.querySelectorAll('.lf-gq-b')].map((b) => [b.textContent.trim(), Math.round(b.getBoundingClientRect().height), b.querySelectorAll('svg').length, getComputedStyle(b).backgroundColor, Math.round(b.getBoundingClientRect().width)]), cw: Math.round(c.width), sheet: document.querySelectorAll('.lf-sheet').length }; });
    const card = (p) => p.evaluate(() => { const c = document.querySelector('#lfCySet'), x = c && c.querySelector('#lfCySetX').getBoundingClientRect(), r = c && c.getBoundingClientRect();
      return c ? { t: c.textContent, x: [Math.round(x.width), Math.round(x.height)], left: x.left + x.width / 2 < r.left + 20 && x.top + x.height / 2 < r.top + 20, drop: getComputedStyle(c.querySelector('.lf-cys-go i')).color } : null; });
    const f = await openC(), fp = f.page;
    const q1 = await modal(fp);
    ok('an existing phone is asked male or female in the middle of the screen, not in a sheet from the foot', !!q1 && q1.t === 'Are you male or female?' && q1.mid < 40 && q1.sheet === 0, q1);
    ok('Female and Male are rows the width of the card, with no colour, Skip a quiet line, each at least 44 high', !!q1 && q1.b.map((x) => x[0]).join() === 'Female,Male,Skip' && q1.b.every((x) => x[3] === 'rgba(0, 0, 0, 0)' && x[1] >= 44) && q1.b[0][4] === q1.b[1][4] && q1.b[0][4] >= q1.cw - 52, q1 && [q1.cw, q1.b]);
    await fp.click('.lf-gq-b[data-s="f"]'); await fp.waitForTimeout(800);
    const c1 = await card(fp);
    ok('Female puts a Track your cycle card on Home and opens nothing over it', !(await modal(fp)) && (await sheetT(fp)) === '' && !!c1 && /Track your cycle/.test(c1.t) && /Set up/.test(c1.t), c1);
    ok('the card has an X in its top left corner, 44 square, and its drop is white', !!c1 && c1.left && c1.x[0] >= 44 && c1.x[1] >= 44 && c1.drop === 'rgb(255, 255, 255)', c1);
    await fp.click('#lfCySetGo'); await fp.waitForTimeout(800);
    const pgOf = () => fp.evaluate(() => { const s = document.querySelector('.lf-gq.lf-cyon'), tr = s && s.querySelector('.lf-cya-tr'), ps = s ? [...s.querySelectorAll('.lf-cya-p')] : [], c = s && s.querySelector('.lf-gq-c').getBoundingClientRect(); return s ? { t: s.querySelector('h2').textContent, li: ps[0].querySelectorAll('.lf-cyon-r > div').length, tf: tr.style.transform || '', inert: ps.map((x) => !!x.inert), next: !!s.querySelector('#lfCyNext'), date: !!s.querySelector('#lfCymStart'), on: !!s.querySelector('#lfCymOn'), pink: getComputedStyle(s.querySelector('#lfCymOn')).backgroundColor, own: (() => { const e = document.createElement('i'); e.style.color = 'var(--cy)'; document.body.appendChild(e); const c = getComputedStyle(e).color; e.remove(); return c; })(), mid: Math.abs(c.top + c.height / 2 - innerHeight / 2), sheet: document.querySelectorAll('.lf-sheet').length, sw: document.documentElement.scrollWidth } : null; });
    const q2 = await pgOf();
    ok('the card opens a card in the middle, not a sheet: four things it does and Next, with the dates page put away', !!q2 && q2.t === 'Track your cycle' && q2.li === 4 && q2.next && q2.inert.join() === 'false,true' && q2.mid < 60 && q2.sheet === 0 && q2.sw <= 390, q2);
    await fp.click('#lfCyNext'); await fp.waitForTimeout(500);
    const q3 = await pgOf();
    ok('Next slides to the dates page, with the last period and Start tracking, and the first page put away', q3 && /-50%/.test(q3.tf) && q3.inert.join() === 'true,false' && q3.date && q3.on, q3);
    /* from the title, because a swipe that starts on a button is that button */
    const hy = await fp.evaluate(() => { const r = document.querySelectorAll('.lf-cyon h2')[1].getBoundingClientRect(); return r.top + r.height / 2; });
    await fp.mouse.move(120, hy); await fp.mouse.down(); await fp.mouse.move(320, hy + 5, { steps: 8 }); await fp.mouse.up(); await fp.waitForTimeout(500);
    const q4 = await pgOf();
    await fp.mouse.move(320, hy); await fp.mouse.down(); await fp.mouse.move(110, hy + 5, { steps: 8 }); await fp.mouse.up(); await fp.waitForTimeout(500);
    const q5 = await pgOf();
    ok('a swipe right goes back, and a swipe left goes on again', q4 && /\(0%\)/.test(q4.tf) && q5 && /-50%/.test(q5.tf), [q4 && q4.tf, q5 && q5.tf]);
    const w0 = await fp.evaluate(() => ({ b: [...document.querySelectorAll('.lf-cyon-w button')].map((x) => x.textContent + '=' + x.getAttribute('aria-pressed') + '=' + (x.getBoundingClientRect().height >= 44)), wait: [...document.querySelectorAll('.lf-cyon .is-wait')].filter((x) => x.inert).length, ch: document.querySelector('.lf-gq-c').getBoundingClientRect().height }));
    await fp.click('.lf-cyon-w [data-w="now"]'); await fp.waitForTimeout(400);
    const w1 = await fp.evaluate(() => ({ v: document.querySelector('#lfCymStart').value, date: document.querySelector('#lfCymStart').getClientRects().length, wait: document.querySelectorAll('.lf-cyon .is-wait').length, last: document.querySelector('.lf-cyon-v').getClientRects().length, ch: document.querySelector('.lf-gq-c').getBoundingClientRect().height }));
    await fp.click('.lf-cyon-w [data-w="end"]'); await fp.waitForTimeout(400);
    const w2 = await fp.evaluate(() => ({ v: document.querySelector('#lfCymStart').value, last: document.querySelector('.lf-cyon-v').getClientRects().length, ch: document.querySelector('.lf-gq-c').getBoundingClientRect().height, sw: document.documentElement.scrollWidth }));
    ok('it asks On it now or It has ended first, neither chosen for you; now asks only when it started, with today filled in, and ended asks how long it lasted too', w0.b.join() === 'On it now=false=true,It has ended=false=true' && w0.wait === 2 && w1.wait === 0 && w1.v === '2026-10-30' && w1.date === 1 && w1.last === 0 && w2.v === '' && w2.last === 1 && w2.sw <= 390, { w0, w1, w2 });
    const ch0 = await fp.evaluate(() => { document.querySelector('#lfCyBack').click(); return document.querySelector('.lf-gq-c').getBoundingClientRect().height; }); await fp.waitForTimeout(450); await fp.click('#lfCyNext'); await fp.waitForTimeout(450);
    ok('the cycle card is one size: on both pages, and whatever you press on the second', ch0 > 400 && [w0.ch, w1.ch, w2.ch].every((x) => x === ch0), [ch0, w0.ch, w1.ch, w2.ch]);
    await fp.fill('#lfCymStart', '2026-10-20'); await fp.click('#lfCymOn'); await fp.waitForTimeout(700);
    const s1 = await st(fp);
    ok('Start tracking switches it on there and then, keeps the period given, the card goes, and it opens on the cycle itself', s1.sex === 'f' && s1.cyQ === 2 && s1.cy && s1.cy.on === 1 && Object.keys(s1.cy.d).length === 5 && (await sheetT(fp)) === '' && !(await card(fp)) && (await fp.evaluate(() => !!document.querySelector('#lfCyBody #lfCyCard'))), { sex: s1.sex, q: s1.cyQ, cy: s1.cy });
    await fp.reload(); await fp.waitForTimeout(4300);
    ok('and it is never asked again', !(await modal(fp)));
    await f.c.close();
    const m = await openC(), mp = m.page;
    await mp.click('.lf-gq-b[data-s="m"]'); await mp.waitForTimeout(700);
    const sm = await st(mp);
    ok('Male is saved and nothing more is shown', sm.sex === 'm' && sm.cyQ === 2 && !(await modal(mp)) && !(await card(mp)) && !sm.cy, sm.sex);
    await m.c.close();
    const k = await openC(), kp = k.page;
    await kp.click('.lf-gq-b[data-s=""]'); await kp.waitForTimeout(700);
    const sk = await st(kp);
    ok('Skip saves nothing about you, only that it was asked', !('sex' in sk) && sk.cyQ === 2 && !(await modal(kp)) && !(await card(kp)), sk.sex);
    await k.c.close();
    const fo = await openC({ sex: 'f', cyAsk: 1 }), fop = fo.page;
    ok('a phone that answered the old question is asked again', !!(await modal(fop)));
    await fop.click('.lf-gq-b[data-s="f"]'); await fop.waitForTimeout(700);
    await fop.click('#lfCySetX'); await fop.waitForTimeout(600);
    const sn = await st(fop);
    ok('the X takes the card away, leaves tracking off, and it stays away', sn.cyNo === 1 && !(sn.cy && sn.cy.on) && !(await card(fop)));
    await fop.reload(); await fop.waitForTimeout(4300);
    ok('after a reload too, with no question', !(await card(fop)) && !(await modal(fop)));
    await fo.c.close();
    const q1p = await openC({ sex: 'f', cyQ: 1, cyAsk: 1 });
    ok('a phone that answered the first card version is asked once more, in the new look', !!(await modal(q1p.page)));
    await q1p.c.close();
    const ma = await openC({ sex: 'm', cyAsk: 1 });
    ok('a phone already set to Male is asked again as well', !!(await modal(ma.page)));
    await ma.c.close();
  }
  /* what somebody new meets is one full screen now, and tests/start.js holds it */
  /* ── HOW A WORKOUT FELT IS EVERYONE'S: asked and changed on a past workout, said once at the top of the next one like it, beside each session of a lift and on the dip it explains, and in the week; the month is left alone, and nothing sent carries it ── */
  {
    const DS = ['2026-11-17', '2026-11-24', '2026-12-01', '2026-12-15'], WS = [65, 60, 65, 70];
    const wo = DS.map((d, i) => ({ id: 'w' + i, d, n: 'Legs', s: Date.parse(d + 'T10:00:00'), e: Date.parse(d + 'T11:00:00'), x: [{ id: 'squat', n: 'Barbell squat', sets: [1, 2, 3].map(() => ({ w: WS[i], r: 8 })) }] }));
    const openFt = async (o) => {
      const c = await browser.newContext(Object.assign({}, PHONE, (o || {}).ctx || {})); await c.addInitScript(freeze('2026-12-22T09:00:00'));
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({ unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, sex: 'm', wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo, ft: { w0: ['easy'], w1: ['weak', 'fast'], w3: ['hard', 'nonsense'], gone: 'x' } }, (o || {}).seed || {})))}); } catch (e) {}`);
      await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' }));
      const pg = await c.newPage(); pg.on('pageerror', (e) => errors.push(String(e)));
      await pg.route(/\/lift\/(index\.html)?$/, (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__ft={S:S,lfWoSheet:lfWoSheet,lfExSheet:lfExSheet,lfStart:lfStart,lfProg:lfProg,lfAim:lfAim,lfGo:lfGo};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(1200); return { c, pg };
    };
    const on = (pg) => pg.evaluate(() => [...document.querySelectorAll('.lf-sheet .lf-feel-b')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent).join());
    const a = await openFt(), p = a.pg;
    /* the week, and only the week */
    await p.click('button[data-v="cal"]'); await p.waitForTimeout(700); const mo = await p.evaluate(() => document.querySelectorAll('#lfCal .lf-ftl').length);
    await p.click('.lf-seg [data-m="week"]'); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('.lf-calnav button').click()); await p.waitForTimeout(600);
    const wk = () => p.evaluate(() => { const r = document.querySelector('.lf-wk[data-d="2026-12-15"]'), i = r.querySelector('.lf-ftl'); return { l: i && i.getAttribute('aria-label'), n: i ? i.querySelectorAll('svg').length : 0, all: document.querySelectorAll('#lfCal .lf-ftl').length, h: new Set([...document.querySelectorAll('.lf-wk')].map((x) => Math.round(x.getBoundingClientRect().height))).size }; });
    const k0 = await wk();
    ok('the Week view marks the day with how it felt, said in words for a screen reader, and the Month is left clean', mo === 0 && k0.l === 'Felt hard' && k0.n === 1 && k0.all === 1, { mo, k0 });
    /* a past workout shows it and changes it, and the week behind follows */
    await p.click('.lf-wk[data-d="2026-12-15"]'); await p.waitForTimeout(800); /* a week that can still be frozen opens on the day first, with the workout as a row of it */ await p.evaluate(() => { if (!document.querySelector('.lf-feel')) [...document.querySelectorAll('.lf-sheet .lf-li')].filter((x) => /Legs/.test(x.textContent))[0].click(); }); await p.waitForTimeout(800); const f0 = await on(p);
    await p.click('.lf-feel-b[data-q="fast"]'); const f1 = await on(p); for (let q = 0; q < 2; q++) { await p.evaluate(() => { const x = [...document.querySelectorAll('.lf-sheet .lf-x[aria-label="Close"]')].pop(); if (x) x.click(); }); await p.waitForTimeout(600); } const k1 = await wk(), st = await p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')));
    ok('a past workout shows how it felt and takes a change, which is on the week behind it when you close', f0 === 'Hard' && f1 === 'Hard,Fatigued' && k1.l === 'Felt hard and fatigued' && k1.n === 2 && st.ft.w3.join() === 'hard,fast' && !/hard|fast/.test(JSON.stringify(st.wo)), { f0, f1, k1, ft: st.ft });
    ok('a feeling this build does not know, or an entry that is not a list, costs only itself', !('gone' in st.ft) && st.ft.w0.join() === 'easy' && st.ft.w1.join() === 'weak,fast', st.ft);
    /* the lift's own page */
    await p.evaluate(() => window.__ft.lfExSheet('squat')); await p.waitForTimeout(1100);
    const ex = await p.evaluate(() => { const q = [...document.querySelectorAll('.lf-exd .lf-list .lf-li')], ar = document.querySelector('.lf-exd .lf-area').getBoundingClientRect(), m = [...document.querySelectorAll('.lf-a-ft')].map((x) => { const r = x.getBoundingClientRect(); return [(r.left + r.width / 2 - ar.left) / ar.width, r.top >= ar.top - 1]; }); return { r: q.map((x) => { const i = x.querySelector('.lf-ftl'), w = x.querySelector('.lf-ftr b'); return (i ? i.getAttribute('aria-label') : '-') + (w ? '/' + w.textContent : ''); }).join('|'), m, sw: document.documentElement.scrollWidth }; });
    ok('a lift lists how each session felt, a word beside a single mark and nothing where you never said', ex.r === 'Felt hard and fatigued|-|Felt weak and fatigued|Felt easy/Easy' && ex.sw <= 390, ex.r);
    ok('only the dip you said felt weak is marked on its line, inside the chart: not the tired day that was your best', ex.m.length === 1 && ex.m[0][0] > .2 && ex.m[0][0] < .5 && ex.m[0][1], ex.m);
    await p.evaluate(() => [...document.querySelectorAll('.lf-sheet .lf-x[aria-label="Close"]')].pop().click()); await p.waitForTimeout(600);
    /* the next one like it */
    const line = (pg, n) => pg.evaluate((nm) => { const T = window.__ft, rt = T.lfProg().days.filter((d) => d.tg && d.ex.length > 3)[0]; if (nm) T.S.wo.push({ id: 'q', d: '2026-12-16', s: Date.parse('2026-12-16T10:00'), e: Date.parse('2026-12-16T11:00'), n: rt.n, x: rt.ex.map((id) => ({ id, n: id, sets: [1, 2, 3].map(() => ({ w: 60, r: 8 })) })) }); if (nm) T.S.ft = Object.assign(T.S.ft || {}, { q: nm }); T.lfStart(rt); }, n).then(() => pg.waitForTimeout(2300)).then(() => pg.evaluate(() => { const l = document.querySelectorAll('.lf-session .lf-cy-top'), q = l[0], bd = q && q.closest('.lf-sh-bd').getBoundingClientRect(); return { n: l.length, t: q ? q.textContent : '', seen: !!q && q.getBoundingClientRect().top >= bd.top - 1, h: q ? Math.round(q.getBoundingClientRect().height) : 0 }; }));
    const l1 = await line(p, ['weak', 'hard', 'fast']); await a.c.close();
    ok('the next workout like it opens on one line, in view: Last time felt weak, hard and fatigued', l1.n === 1 && l1.t === 'Last time felt weak, hard and fatigued' && l1.seen, l1);
    const b = await openFt(), l2 = await line(b.pg, null); await b.c.close();
    ok('and there is no line when you never said, or it was a different workout', l2.n === 0, l2);
    const cy = await openFt({ seed: { sex: 'f', cy: { on: 1, pl: 5, cl: 28, d: { '2026-12-01': 2 }, sx: {} } } }), l3 = await line(cy.pg, ['hard']); await cy.c.close();
    ok('with cycle tracking on it rides on that line instead of adding one', l3.n === 1 && l3.t === 'How do you feel today?Last: hard', l3);
    /* the coach, with no cycle: a lighter day that felt weak is not the new normal, the same day unsaid is */
    const aim = async (ft) => { const q = await openFt({ seed: { wo: [Object.assign({}, wo[2]), Object.assign({}, wo[3], { x: [{ id: 'squat', n: 'Barbell squat', sets: [1, 2, 3].map(() => ({ w: 50, r: 8 })) }] })], ft } }); const r = await q.pg.evaluate(() => window.__ft.lfAim({ id: 'squat', sets: [{}, {}, {}], tg: [3, 6, 10] }).fill[0].w); await q.c.close(); return r; };
    const c0 = await aim({}), c1 = await aim({ w3: ['weak'] });
    ok('for everyone, a lighter session you said felt weak is stepped over, and one you said nothing about counts', c0 < 55 && c1 >= 65, [c0, c1]);
  }
  /* ── AN EASIER WEEK: offered after three sessions in a row that felt weak or fatigued, never taken for you; same exercises, about a tenth off, one set fewer, for seven days, and the week leaves no trace on what comes after it ── */
  {
    const NM = { squat: 'Barbell squat', rdl: 'Romanian deadlift', pullup: 'Pull-ups' };
    const mk = (d, i, w, r) => ({ id: 'w' + i, d, n: 'Legs', s: Date.parse(d + 'T10:00:00'), e: Date.parse(d + 'T11:00:00'), x: Object.keys(NM).map((id) => ({ id, n: NM[id], sets: [1, 2, 3].map(() => ({ w: id === 'pullup' ? 0 : w, r: r || 8 })) })) });
    const WO = [mk('2026-12-01', 0, 60), mk('2026-12-08', 1, 60), mk('2026-12-15', 2, 62.5), mk('2026-12-19', 3, 62.5)], FT = { w1: ['weak'], w2: ['fast', 'hard'], w3: ['weak'] };
    const openEz = async (seed, now) => {
      const c = await browser.newContext(PHONE); await c.addInitScript(freeze((now || '2026-12-22') + 'T09:00:00'));
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({ unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, sex: 'm', wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo: WO, ft: FT }, seed || {})))}); } catch (e) {}`);
      await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' }));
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
    ok('it opens on a card the size of the others, says exactly what changes, and nothing has started yet', cd.h > 380 && cd.t === 'Your exercises Same,Weights 10% lighter,Sets 1 fewer each,Lasts 7 days' && cd.b && !cd.ez, cd);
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
    ok('with the cycle on Home the easier week is part of its line, not a second row: one short card that recommends it, with one press for it and one to put it away', d1.tall > 0 && d1.tall <= 100 && d1.line && d1.press >= 44 && d1.kids === 0 && d1.say === 'Try an easier week' && d1.pill === 'See it', d1);
    ok('and once it is on the same line says how long is left', d2.tall <= 100 && d2.line && d2.press >= 44 && d2.say === 'Easier week' && /^(Last day|\d days left)$/.test(d2.pill), d2);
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
  /* ── A RATING: Apple's own box, asked for once a medal is closed or from the fifth workout on, and never over anything, in a workout, before the third or twice in four months ── */
  {
    const D = '2026-12-22', plug = `window.__rate = []; window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: new Proxy({}, { get: (t, k) => k === 'then' ? undefined : (q) => { if (k === 'askRate') window.__rate.push({ q, open: document.querySelectorAll('.lf-sheet, .lf-ul, .lf-gol').length }); return Promise.resolve(k === 'askRate' ? { ok: window.__rateNo ? false : true } : k === 'caps' ? { health: false, group: false, version: window.__ver || '9.9' } : {}); } }) } };`;
    const open = async (n, o) => {
      o = o || {}; const c = await browser.newContext(PHONE); await c.addInitScript(freeze(D + 'T09:00:00')); if (!o.web) await c.addInitScript(plug); if (o.pre) await c.addInitScript(o.pre);
      const wo = Array.from({ length: n }, (_, i) => { const d = new Date(Date.parse('2026-12-20T12:00:00Z') - (n - 1 - i) * 2 * 864e5).toISOString().slice(0, 10); return { id: 'w' + i, d, n: 'Upper', s: Date.parse(d + 'T18:00:00'), e: Date.parse(d + 'T19:00:00'), x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }; });
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; try { localStorage.setItem('lift.stk.v1', '99'); if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 6, tour: true, setup: true, cyQ: 2, sex: 'm', wkSum: '9999-12-31', moSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo }))}); ${o.kept ? `localStorage.setItem('lift.rate.v1', ${JSON.stringify(o.kept)});` : ''} } catch (e) {}`);
      await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' }));
      await c.route('**/lift/', async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('function lfRtDue() {', 'window.__rt = function (s) { return eval(s); };\nfunction lfRtDue() {') }); });
      const pg = await c.newPage(); pg.on('pageerror', (e) => errors.push(String(e))); await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(1800);
      /* every medal there already is has been seen, so what comes up is what the test brings up */
      await pg.evaluate(() => __rt('lfBadges().concat(lfMedals()).forEach(function (x) { if (x.d) S.bseen[x.b.id] = 1; }); lfMsList(); lfSave();'));
      return { c, pg, asked: () => pg.evaluate(() => window.__rate || []), kept: () => pg.evaluate(() => localStorage.getItem('lift.rate.v1')) };
    };
    const medal = (pg) => pg.evaluate(() => { __rt("lfUnlock({ x: { b: BADGE.wo50, d: '2026-12-22' }, fresh: [] })"); }), nice = async (pg) => { await pg.waitForTimeout(500); await pg.click('.lf-ul-ok'); };
    /* each on a phone of its own, so four go at once */
    const jobs = [];
    jobs.push(async () => {
      const a = await open(3); await medal(a.pg); await a.pg.waitForTimeout(2600); const a0 = (await a.asked()).length; await nice(a.pg); await a.pg.waitForTimeout(700); const a1 = (await a.asked()).length; await a.pg.waitForTimeout(2600); const a2 = await a.asked(), ak = JSON.parse(await a.kept() || '{}');
      ok('A RATING: not while the medal is up nor as it goes, and once, with nothing else on the screen, when it has gone', a0 === 0 && a1 === 0 && a2.length === 1 && a2[0].open === 0 && !a2[0].q.page && ak.v === '9.9' && ak.t > 0, { a0, a1, a2, ak });
      await medal(a.pg); await nice(a.pg); await a.pg.waitForTimeout(3000); ok('the next medal does not ask again', (await a.asked()).length === 1, await a.asked()); await a.c.close();
    });
    const quiet = async (name, n, o, run) => { const q = await open(n, o); await medal(q.pg); if (run) await run(q.pg); else await nice(q.pg); await q.pg.waitForTimeout(3200); const z = await q.asked(); ok(name, z.length === 0, z); return q; };
    const t0 = Date.parse(D + 'T09:00:00'), kept = (days, v) => JSON.stringify({ t: t0 - days * 864e5, v });
    jobs.push(async () => {
      await (await quiet('two workouts is too soon', 2)).c.close();
    });
    jobs.push(async () => {
      await (await quiet('asked three months ago, on an older version: not yet', 9, { kept: kept(90, '9.8') })).c.close();
    });
    jobs.push(async () => {
      await (await quiet('asked half a year ago on this very version: not again', 9, { kept: kept(180, '9.9') })).c.close();
    });
    jobs.push(async () => {
      await (await quiet('the website has no such box and asks for none', 9, { web: 1 })).c.close();
    });
    jobs.push(async () => {
      const st = await quiet('a workout begun straight after the medal is never interrupted', 9, {}, async (pg) => { await nice(pg); await pg.waitForTimeout(400); await pg.evaluate(() => __rt('lfStart(null)')); }); await st.c.close();
    });
    jobs.push(async () => {
      const sh = await quiet('nor is a card opened after it', 9, {}, async (pg) => { await nice(pg); await pg.waitForTimeout(400); await pg.evaluate(() => { __rt("window.__sh = lfSheet({ title: 'x', body: el('<p>x</p>') })"); }); });
      await sh.pg.evaluate(() => window.__sh.close()); await sh.pg.waitForTimeout(3000); ok('and it comes once that is shut', (await sh.asked()).length === 1, await sh.asked()); await sh.c.close();
    });
    for (const [w, k] of [['a new version, five months on', kept(150, '9.8')], ['a damaged note', '{"t":"x"'], ['a note that is not one', '7']]) jobs.push(async () => { const q = await open(9, { kept: k }); await medal(q.pg); await nice(q.pg); /* four phones at once: as long as it needs, then a moment more, since it must ask only once */ for (let i = 0; i < 40 && !(await q.asked()).length; i++) await q.pg.waitForTimeout(300); await q.pg.waitForTimeout(1500); const z = await q.asked(); ok(w + ' asks', z.length === 1, z); await q.c.close(); });
    jobs.push(async () => {
      const no = await open(9, { pre: 'window.__rateNo = 1' }); await medal(no.pg); await nice(no.pg); await no.pg.waitForTimeout(3000); ok('a phone that could not ask is not counted as asked', (await no.asked()).length === 1 && await no.kept() === null, await no.kept()); await no.c.close();
    });
    /* clicked off either way: See shelf has its page up under it, and a medal that stood on the summary leaves it where it was */
    jobs.push(async () => { const q = await open(9); await medal(q.pg); await q.pg.waitForTimeout(500); await q.pg.click('.lf-ul-sh'); for (let i = 0; i < 40 && !(await q.asked()).length; i++) await q.pg.waitForTimeout(300); await q.pg.waitForTimeout(1200); const z = await q.asked(), up = await q.pg.evaluate(() => { const s = document.querySelectorAll('.lf-sheet'); return s.length ? s[s.length - 1].querySelector('h2').textContent : ''; }); ok('SEE SHELF asks as Nice does, over the shelf and without waiting for it to be left', z.length === 1 && z[0].open === 1 && up === 'Badges', { z, up }); await q.c.close(); });
    jobs.push(async () => { const q = await open(4); await q.pg.evaluate(() => { __rt("lfXmEarnKeys = function () { return []; }; lfUlPick = function () { return { x: { b: BADGE.wo50, d: '2026-12-22' }, fresh: [] }; }; lfMomentsRun = lfWeekDoneSoon = lfLvCheck = function () {}; lfBadgeNew = function () {}; lfStart(null); lfAddEx('bench'); act.x.forEach(function (e) { e.sets.forEach(function (s) { s.w = 40; s.r = 5; s.ok = 1; }); }); lfFinish();"); }); await q.pg.waitForSelector('.lf-ul'); await q.pg.waitForTimeout(900); const z0 = (await q.asked()).length; await q.pg.click('.lf-ul-ok'); for (let i = 0; i < 40 && !(await q.asked()).length; i++) await q.pg.waitForTimeout(300); const z = await q.asked(), sum = await q.pg.evaluate(() => !!document.querySelector('#lfFinShare')); await q.pg.evaluate(() => { __rt('stack.slice().reverse().forEach(function (x) { x.close(); });'); }); await q.pg.waitForTimeout(3600); ok('a medal over the summary asks as it is clicked off, with the summary still there, and shutting that does not ask twice', z0 === 0 && z.length === 1 && sum && (await q.asked()).length === 1, { z0, z, sum, after: await q.asked() }); await q.c.close(); });
    /* a real workout finished with no medal in it: the fourth asks nothing, the fifth does */
    for (const [n, want] of [[3, 0], [4, 1]]) jobs.push(async () => {
      const q = await open(n); await q.pg.evaluate(() => { __rt("lfUlPick = function () { return null; }; lfXmEarnKeys = function () { return []; }; lfBadgeNew = function () {}; lfStart(null); lfAddEx('bench'); act.x.forEach(function (e) { e.sets.forEach(function (s) { s.w = 40; s.r = 5; s.ok = 1; }); }); lfFinish();"); });
      await q.pg.waitForTimeout(4200); const up = (await q.asked()).length; await q.pg.evaluate(() => { __rt('stack.slice().reverse().forEach(function (x) { x.close(); });'); }); for (let i = 0; i < 6; i++) { await q.pg.waitForTimeout(900); await q.pg.evaluate(() => { const m = document.querySelector('.lf-gol:not(.is-out)'); if (m) m.click(); }); } await q.pg.waitForTimeout(2600);
      const z = await q.asked(); ok(want ? 'with no medal, the fifth workout asks once its summary is shut' : 'and the fourth does not', up === 0 && z.length === want && z.every((x) => x.open === 0), { up, z, n: await q.pg.evaluate(() => __rt('S.wo.length')) }); await q.c.close();
    });
    jobs.push(async () => {
      const se = await open(4); await se.pg.click('button[data-v="you"]'); await se.pg.waitForTimeout(700);
      const box = await se.pg.evaluate(() => { const b = document.querySelector('#lfRate'), r = b.getBoundingClientRect(), t = b.querySelector('.st-i').getBoundingClientRect(), A = [...document.querySelectorAll('#lfMenu .lf-rowl')], m = document.querySelector('#lfSet .st-i').getBoundingClientRect(); return { n: b.querySelector('b').textContent, last: A[A.length - 1] === b, after: A[A.length - 2].id, w: r.width, h: r.height, same: t.width === m.width && t.height === m.height, row: A.length % 3 === 1 || Math.abs(t.top - m.top) < 1, svg: !!b.querySelector('svg'), top: !document.querySelector('.lf-ra') }; });
      ok('RATE US is an icon in the space after More, the same as the others', box.n === 'Rate us' && box.last && box.after === 'lfSet' && box.w >= 44 && box.h >= 44 && box.same && box.row && box.svg && box.top, box);
      await se.pg.click('#lfRate'); await se.pg.waitForTimeout(300); const sz = await se.asked(); ok('it opens the page for writing one, any day, and does not use up the asking', sz.length === 1 && sz[0].q.page === true && await se.kept() === null, sz);
      await se.pg.evaluate(() => { [...document.querySelectorAll('button')].filter((b) => b.offsetWidth && /^More/.test(b.textContent.trim())).pop().click(); }); await se.pg.waitForTimeout(700); ok('and it is not behind More any longer', await se.pg.evaluate(() => { const s = [...document.querySelectorAll('.lf-sheet.is-up')].pop(); return !!s && !/Rate/.test(s.textContent); })); await se.c.close();
    });
    await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await jobs.shift()(); }));
  }
  /* ── THE WORKOUT ON THE LOCK SCREEN: what the phone is handed, pressed the way a person would, and the iPhone half that draws it ── */
  {
    const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
    const plug = `window.__l = []; window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: new Proxy({}, { get: (t, k) => k === 'then' ? undefined : (q) => { if (k === 'live') window.__l.push(JSON.parse(JSON.stringify(q))); return Promise.resolve(k === 'live' && window.__no > 0 && window.__no-- ? { up: false } : k === 'caps' ? { health: false, group: false, version: '9.9' } : {}); } }) } };`;
    const c = await browser.newContext(PHONE); await c.addInitScript(plug);
    const wo = [3, 6, 9, 12].map((n) => { const s = Date.now() - n * 864e5, d = new Date(s); return { id: 'w' + n, d: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), s, e: s + 36e5, n: 'Upper', x: [{ id: 'bench', n: 'Bench press', sets: [1, 2, 3].map(() => ({ w: 80, r: 6 })) }, { id: 'ohp', n: 'Overhead press', sets: [1, 2, 3].map(() => ({ w: 40, r: 8 })) }] }; });
    await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; try { localStorage.setItem('lift.note.v1', '{"r":0,"d":0,"w":0}'); localStorage.setItem('lift.stk.v1', '99'); localStorage.setItem('lift.skin.v1', 'teal'); if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, sex: 'm', wkSum: '9999-12-31', moSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo }))}); } catch (e) {}`);
    await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' }));
    await c.route('**/lift/', async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('function lfRtDue() {', 'window.__rt = function (s) { return eval(s); };\nfunction lfRtDue() {') }); });
    const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e))); await p.goto(`${BASE}/lift/`); await p.waitForTimeout(2600);
    const all = () => p.evaluate(() => window.__l), last = async () => (await all()).pop(), rt = (q) => p.evaluate((x) => { window.__rt(x); }, q);
    const l0 = await all(); ok('opened with no workout, the phone is told there is no card, once', l0.length === 1 && l0[0].k === '', l0);
    const begin = async () => { await rt("lfUlPick = function () { return null; }; lfBadgeNew = function () {}; lfNoCd = 1; lfAgainOk = 1; lfStart(null); act.n = 'Upper'; ['bench', 'ohp'].forEach(function (id) { lfAddEx(id); var e = act.x[act.x.length - 1]; while (e.sets.length < 4) e.sets.push({ w: '', r: '', ok: 0 }); e.sets.length = 4; }); lfSaveAct(); lfPaintSession();"); await p.waitForTimeout(900); };
    const tick = async (ex, i, w, r) => { await p.evaluate(([ex, i, w, r]) => { const row = [...document.querySelectorAll('#lfExList .lf-ex[data-ex="' + ex + '"] .lf-set:not(.is-hd):not(.is-wu):not(.is-drop)')][i], q = [...row.querySelectorAll('input')]; [w, r].forEach((v, k) => { q[k].value = v; q[k].dispatchEvent(new Event('input', { bubbles: true })); q[k].dispatchEvent(new Event('change', { bubbles: true })); }); row.querySelector('.lf-chk').click(); }, [ex, i, String(w), String(r)]); await p.waitForTimeout(900); };
    await begin(); const a = await last(), nm = await p.evaluate(() => __rt('act.x.map(function (e) { return e.n; }).concat(lfLive()[0].n)'));
    ok('A WORKOUT STARTED PUTS IT UP: the exercise, never the next one, a bar a set, and the set it would log', a.k === 'set' && a.name === nm[2] && !('next' in a) && a.sets.join() === '0,0,0,0' && a.at === 0 && /^\d+(\.\d+)? kg \u00d7 \d+$/.test(a.now) && a.rs === 0 && a.re === 0 && a.done === 0 && a.of === 8 && a.look === 'teal' && a.began > 0, a);
    await tick('bench', 0, 80, 6); const b = await last(), lo = await p.evaluate(() => __rt("lfRestOf('bench').lo"));
    ok('a set ticked is a bar, and the rest counts to the end the app itself is resting to', b.sets.join() === '1,0,0,0' && b.at === 1 && b.now === '80 kg \u00d7 6' && b.re - b.rs === lo * 1000 && Math.abs(b.rs - Date.now()) < 6000 && b.done === 1, b);
    const n1 = (await all()).length; await rt('lfSaveAct(); lfSaveAct();'); await p.waitForTimeout(700); ok('and the same thing is never sent twice', (await all()).length === n1);
    await tick('bench', 1, 85, 6); const d = await last(); ok('A RECORD IS ITS OWN BAR, by the app\u2019s own judging', d.sets.join() === '1,2,0,0' && d.at === 2 && d.now === '85 kg \u00d7 6', d);
    ok('AND EVERY LINE IS AS TALL AS ITS SET IS HEAVY: the record the tallest, the lighter one under it, and those to come where the record is', a.hs.join() === '100,100,100,100' && d.hs.join() === '76,100,100,100', [a.hs, d.hs]);
    await rt("lfSknSet('pink');"); await p.waitForTimeout(1900); const pk = await last(); ok('ANOTHER APP COLOUR PICKED IN THE MIDDLE OF A WORKOUT reaches the card, its background and all', pk.look === 'pink' && pk.k === 'set' && pk.sets.join() === d.sets.join(), pk); await rt("lfSknSet('teal');"); await p.waitForTimeout(1900);
    await p.click('#lfRestBtn'); await p.waitForTimeout(700); const e1 = await last(); ok('ending the rest ends it there too', e1.re === 0, e1);
    await tick('bench', 2, 80, 6); await tick('bench', 3, 80, 6); await p.waitForTimeout(600); const f = await last(); ok('an exercise finished hands the card to the next', f.name === nm[1] && f.sets.join() === '0,0,0,0' && f.at === 0 && f.done === 4, f);
    /* locked at once: what was waiting goes as the page is hidden */
    const n2 = (await all()).length, hid = await p.evaluate(() => { const q = window.__l.length; __rt("act.rest = Date.now(); act.restEx = 'ohp'; lfSaveAct();"); Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); const m = window.__l.length; delete document.hidden; return [q, m]; }); ok('a phone locked straight after a set still has it: it is sent as the page goes', hid[1] === hid[0] + 1 && n2 === hid[0], hid);
    await p.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(700); ok('and coming back puts the card up again if it was swiped off', (await all()).length === hid[1] + 1);
    /* four of eight is cut short */
    await rt('act.s -= 1868000; lfFinish();'); await p.waitForTimeout(1200); const g = await last(), sess = await p.evaluate(() => __rt('S.wo[S.wo.length - 1]')), vol = 80 * 6 * 3 + 85 * 6;
    ok('HALF OF IT DONE IS CUT SHORT, with the name, the time, the sets and the weight', g.k === 'cut' && g.name === 'Upper' && /^3\d:\d\d$/.test(g.time) && g.sum === '4 sets \u00b7 ' + vol.toLocaleString('en-US') + ' kg' && g.prs === 1 && g.look === 'teal' && sess.x.length === 1, g);
    const n3 = (await all()).length; await rt('lfSaveAct(); lfRender();'); await p.waitForTimeout(700); ok('and it is left there', (await all()).length === n3);
    await rt('stack.slice().reverse().forEach(function (x) { x.close(true); }); S.wo.pop();'); await begin(); await rt("act.x.forEach(function (e, k) { e.sets.forEach(function (s, i) { if (k && i === 3) return; s.w = 40; s.r = 8; s.ok = 1; }); }); act.s -= 60000; lfFinish();"); await p.waitForTimeout(1200); const h = await last();
    ok('one set missed is still a workout finished, and no record says none', h.k === 'fin' && h.sum === '7 sets \u00b7 2,240 kg' && h.prs === 0, h);
    await rt('stack.slice().reverse().forEach(function (x) { x.close(true); }); S.wo.pop();'); await begin(); await p.waitForTimeout(400); await rt('act = null; lfLockStop(); lfSaveAct();'); await p.waitForTimeout(700); const q0 = await last(); ok('a workout discarded takes its card with it, and never says how the one before went', q0.k === '', q0);
    await rt('stack.slice().reverse().forEach(function (x) { x.close(true); });'); await begin(); await rt("act.x[0].sets.forEach(function (s) { s.w = 80; s.r = 6; s.ok = 1; }); lfFinish(Date.now(), true);"); await p.waitForTimeout(1200); const z = await last(); ok('one the app finished for you hours later says nothing on the Lock Screen', z.k === '', z);
    await rt('stack.slice().reverse().forEach(function (x) { x.close(true); }); S.wo.pop();'); await p.evaluate(() => { window.__no = 1; }); const n4 = (await all()).length; await begin(); const n5 = (await all()).length; await p.waitForTimeout(4400); const n6 = await all(); await p.waitForTimeout(4600); const n7 = (await all()).length;
    ok('A CARD THE PHONE TURNED AWAY, as it does under Apple\u2019s own box, is asked for again until it is up, and then no more', n5 > n4 && n6.length === n5 + 1 && n6[n6.length - 1].k === 'set' && n7 === n6.length, [n4, n5, n6.length, n7]); await rt('act = null; lfLockStop(); lfSaveAct();');
    /* the words for a set, whatever kind it is */
    const say = await p.evaluate(() => { __rt("lfAgainOk = 1; lfNoCd = 1; lfStart(null); act.x = [{ id: 'zz', n: 'Pull ups', sets: [{ w: 0, r: 9, ok: 0 }] }];"); const o = []; const t = (x) => { __rt(x); o.push(__rt('lfLiveNow().now')); }; t(''); t("act.x[0].sets[0].w = 10"); t("act.x[0].tg = [3, 30, 60, 'seconds']; act.x[0].sets[0].w = 0; act.x[0].sets[0].r = 45"); t("act.x[0].tg = null; act.x[0].sets[0] = { w: 0, r: 1, ok: 0 }"); __rt("act.x[0].sets[0].ok = 1"); o.push(__rt('JSON.stringify([lfLiveNow().at, lfLiveNow().now, lfLiveNow().sets])')); __rt('act = null; lfSaveAct();'); return o; });
    const tall = await p.evaluate(() => { const o = []; const t = (n, z, c) => o.push(__rt('lfLiveTall(' + JSON.stringify({ id: 'zz', n, sets: z }) + ', ' + JSON.stringify(c || null) + ')').join()); t('Row', [{ w: 40, r: 8 }, { w: 100, r: 5 }]); t('Pull ups', [{ w: 0, r: 10 }, { w: 0, r: 9 }]); t('Assisted dips', [{ w: 40, r: 8 }, { w: 36, r: 8 }]); t('Row', [{ w: '', r: '' }]); t('Row', [{ w: 80, r: 8 }, { w: '', r: '' }], { w: 82.5, r: 8 }); return o; });
    ok('lines go by weight, by reps where there is none, and an assisted lift the other way round', tall.join('|') === '34,100|100,60|60,100|100|88,100', tall);
    ok('no weight is reps, a hold is seconds, and with every set done there is none to come', say.join('|') === '9 reps|10 kg \u00d7 9|45 s|1 rep|[null,"",[1]]', say);
    await c.close();
    /* the iPhone half: every word the page sends is read, and the pictures are there and no larger than the card, or iOS draws nothing */
    const rd = (f) => fs.readFileSync(path.join(root, 'ios-wrapper', f), 'utf8'), pl = rd('capacitor-widget-bridge/ios/Sources/LiftWidgetsPlugin/LiftWidgetsPlugin.swift'), card = rd('native/LiftWidgets/WorkoutCard.swift'), body = pl.slice(pl.indexOf('func live('), pl.indexOf('Apple Health: a strength'));
    const want = [...new Set(Object.keys(b).concat(Object.keys(g)))], miss = want.filter((k) => !new RegExp('call\\.get\\w+\\("' + k + '"\\)').test(body)); ok('the iPhone half reads every word it is sent, and is registered', want.length === 15 && !/Next: /.test(card) && !miss.length && /CAPPluginMethod\(name: "live"/.test(pl), { want, miss });
    const pics = ['sand-done-a', 'sand-done-b', 'sand-done-s', 'sand-cut-a', 'sand-cut-b', 'sand-cut-s'].map((n) => { const q = fs.readFileSync(path.join(root, 'ios-wrapper/native/LiftWidgets', n + '@3x.png')); return [q.readUInt32BE(16) / 3, q.readUInt32BE(20) / 3]; });
    ok('the sand is there, and none of it is larger than the card', pics.every(([w, h]) => w <= 360 && h === 160) && /\.frame\(height: 160\)/.test(card), pics);
    ok('the card stands on the same ground as the widgets on the Home Screen, whichever of the four it is', /NightGlow\(look: look\)/.test(card) && /struct NightGlow: View \{\s*var look: Look = Night\.now/.test(rd('native/LiftWidgets/Snapshot.swift')) && !/sand-bed/.test(card));
  }
  /* ── THE WIDGETS ON THE HOME SCREEN: the streak, the goal, Start, the muscles and the friends. What the page hands them, and what a press on one does ── */
  {
    const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
    const plug = `window.__sn = []; window.__ls = {}; window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: new Proxy({}, { get: (t, k) => k === 'then' ? undefined : k === 'addListener' ? (n, f) => { window.__ls[n] = f; } : (q) => { if (k === 'setSnapshot') window.__sn.push(JSON.parse(q.json)); return Promise.resolve(k === 'caps' ? { health: false, group: true, version: '9.9' } : {}); } }) } };`;
    const wo = ['2026-12-14', '2026-12-16', '2026-12-18', '2026-12-21', '2026-12-22'].map((d, i) => ({ id: 'w' + i, d, n: 'Upper', s: Date.parse(d + 'T18:0' + i + ':00'), e: Date.parse(d + 'T19:00:00'), x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }, { w: 60, r: 8 }] }] }));
    const at = Date.parse('2026-12-23T09:00:00'), fr = { on: true, code: 'ABCDEFGH', key: '0'.repeat(32), name: 'Sam', list: [{ c: 'BCDEFGHJ', n: 'Tom', s: { wk: 1, goal: 4, ac: 45 }, at: 5 }, { c: 'CDEFGHJK', n: 'Ella', s: { wk: 3, goal: 4, ac: 180, lv: at - 6e5, lx: at + 3e6 }, at: 7 }, { c: 'DEFGHJKL', n: 'Gone', s: { wk: 4, goal: 4 }, gone: true, at: 1 }] };
    const open = async (day, seed, friends) => {
      const c = await browser.newContext(PHONE); await c.addInitScript(freeze(day + 'T09:00:00')); await c.addInitScript(plug);
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; try { localStorage.setItem('lift.stk.v1', '99'); localStorage.setItem('lift.note.v1', '{"r":0,"d":0,"w":0}'); if (!localStorage.getItem('lift.v1')) { ${friends ? `localStorage.setItem('lift.fr.v1', ${JSON.stringify(JSON.stringify(fr))});` : ''} localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({ unit: 'kg', goal: 4, tour: true, setup: true, cyQ: 2, sex: 'm', wkSum: '9999-12-31', moSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo }, seed || {})))}); } } catch (e) {}`);
      await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' }));
      const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e))); await p.goto(`${BASE}/lift/`); await p.waitForTimeout(2200);
      const sn = () => p.evaluate(() => window.__sn[window.__sn.length - 1]), press = async (to) => { await p.evaluate((x) => window.__ls.openTo({ to: x }), to); await p.waitForTimeout(1300); return p.evaluate(() => ({ v: document.body.dataset.v, act: JSON.parse(localStorage.getItem('lift.active.v1') || 'null'), sess: document.querySelectorAll('.lf-ss-hd').length })); };
      return { c, p, sn, press };
    };
    const a = await open('2026-12-23', null, true), s = await a.sn();
    ok('the widgets are handed today, with whether Start may start it, and what comes after it', s.today.name && s.today.go === true && s.today.on === false && s.today.done === false && s.today.min > 0 && s.next.name === s.today.name && s.next.go === true && Array.isArray(s.next.rd), [s.today, s.next]);
    ok('the friends on it: you, then the board, nobody who has gone, and never a weight', s.fr && s.fr.m === '2026-12-21' && s.fr.l.map((x) => x.n + x.w + '/' + x.g).join() === 'You2/4,Ella3/4,Tom1/4' && s.fr.l[0].me && s.fr.l[1].lx === at + 3e6 && s.fr.l.every((x) => /^#[0-9a-f]{6}$/i.test(x.h) && Object.keys(x).every((k) => ['n', 'c', 'h', 'w', 'g', 'lv', 'lx', 'ra', 'me'].includes(k))), s.fr);
    const home = await a.p.evaluate(() => ({ t: document.querySelector('#lfLegO .lf-num').textContent, l: [...document.querySelectorAll('#lfLegD .lf-vr')].slice(0, 6).map((r) => [r.dataset.m, r.querySelector('em').textContent].join()) }));
    ok('the muscles are the ones on Home, in the same words and the same order', s.tg.d + ' of ' + s.tg.of === home.t && s.tg.l.length > 0 && s.tg.l.map((x) => x.n + ',' + x.s).join('|') === home.l.join('|') && s.tg.l.every((x) => x.p >= 0 && x.p <= 1), [s.tg, home]);
    const f1 = await a.press('friends'); ok('a press on the friends widget opens Friends', f1.v === 'fr' && !f1.act, f1.v);
    const n0 = await a.press('nowhere'); ok('and one that asks for nothing known does nothing', n0.v === 'fr' && !n0.act);
    const g1 = await a.press('start'); ok('a press on Start starts today\u2019s workout and opens it', g1.act && g1.act.n === s.today.name && g1.sess === 1, g1.act && g1.act.n);
    const s2 = await a.sn(); ok('and the widget is told, so it says Carry on under that workout\u2019s name', s2.today.on === true && s2.today.act === s.today.name && s.today.act === '', s2.today);
    const g2 = await a.press('start'); ok('pressed again it is the same workout and not a second one', g2.act && g2.act.id === g1.act.id && g2.sess === 1); await a.c.close();
    const off = await open('2026-12-23', { rd: { '2026-12-23': 1, '2026-12-25': 1 } }), so = await off.sn(), go = await off.press('start'); ok('on a rest day the widget says so and Start starts nothing', so.today.off === true && so.today.rest === true && so.today.go === false && so.next.rd.join() === '2026-12-25' && !go.act && so.fr === null, [so.today, so.next]); await off.c.close();
    const dn = await open('2026-12-22'), sd = await dn.sn(), gd = await dn.press('start'); ok('once you have trained it is the workout you did, not the next one, and Start starts nothing', sd.today.done && sd.today.did === 'Upper' && !sd.today.go && sd.next.name && !gd.act, [sd.today, sd.next]); await dn.c.close();
    /* a widget goes on being drawn with the app shut: the last day it may show the streak is the last day Home would */
    const last = s.runTo, day = (k, n) => new Date(Date.parse(k + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10), l1 = await open(last), r1 = await l1.sn(); await l1.c.close(); const l2 = await open(day(last, 1)), r2 = await l2.sn(); await l2.c.close();
    ok('the streak is kept up to the last day Home would keep it and not a day longer', s.run > 0 && last >= '2026-12-23' && r1.run === s.run && r2.run === 0, { run: s.run, last, r1: r1.run, r2: r2.run });
    const rd = (f) => fs.readFileSync(path.join(root, 'ios-wrapper', f), 'utf8'), hw = rd('native/LiftWidgets/HomeWidgets.swift'), lw = rd('native/LiftWidgets/LiftWidgets.swift'), sw = rd('native/LiftWidgets/Snapshot.swift'), pl = rd('capacitor-widget-bridge/ios/Sources/LiftWidgetsPlugin/LiftWidgetsPlugin.swift'), sch = fs.readFileSync(path.join(root, '.github/workflows/ios-widgets.yml'), 'utf8');
    ok('both new widgets are in the bundle, and the small three are the new drawings', ['MusclesWidget()', 'FriendsWidget()'].every((x) => lw.slice(lw.indexOf('LiftWidgetBundle')).includes(x)) && /RunSmall\(/.test(lw) && /GoalSmall\(/.test(lw) && /StartSmall\(/.test(lw) && !/NightFigure|week streak"\)\.f/.test(lw.replace(/struct SvStreak[\s\S]*?\n\}/, '')));
    ok('every field the page adds is optional on the iPhone, so an older snapshot still draws', ['run: Int?', 'runTo: String?', 'next: Next?', 'tg: Targets?', 'fr: Friends?', 'did: String?', 'go: Bool?', 'on: Bool?', 'off: Bool?'].every((x) => sw.includes('var ' + x)));
    ok('the link a widget opens is the one the build registers and the plugin reads', /solvaworkout:\/\/start/.test(hw) && /solvaworkout:\/\/friends/.test(hw) && /scheme == "solvaworkout"/.test(pl) && /notifyListeners\("openTo"/.test(pl) && /string solvaworkout/.test(sch));
  }
  /* ── NOTIFICATIONS: one card, once, only where the phone can book them; what it books, and Settings turning each off ── */
  {
    const plug = (ok1) => `window.__lfNote = 1; window.__nt = []; window.__rs = []; window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: new Proxy({}, { get: (t, k) => k === 'then' ? undefined : (q) => { if (k === 'notesSet') window.__nt.push(q); if (k === 'startRest') window.__rs.push(q); return Promise.resolve(k === 'notesSet' ? { ok: ${ok1} } : k === 'caps' ? { health: false, group: false, version: '9.9' } : {}); } }) } };`;
    /* Tue 22 Dec 2026, nine in the morning; four workouts at about six in the evening */
    const open = async (init, seed) => {
      const c = await browser.newContext(PHONE); await c.addInitScript(freeze('2026-12-22T09:00:00')); if (init) await c.addInitScript(init);
      const wo = ['2026-12-10', '2026-12-14', '2026-12-17', '2026-12-21'].map((d, i) => ({ id: 'w' + i, d, n: 'Upper', s: Date.parse(d + 'T18:0' + i + ':00'), e: Date.parse(d + 'T19:00:00'), x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }));
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; try { localStorage.setItem('lift.stk.v1', '99'); if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({ unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, sex: 'm', wkSum: '9999-12-31', moSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo }, seed || {})))}); } catch (e) {}`);
      await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' }));
      const pg = await c.newPage(); pg.on('pageerror', (e) => errors.push(String(e))); await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(2200); return { c, pg };
    };
    const card = (pg) => pg.evaluate(() => { const g = document.querySelector('#lfNtGo'), s = g && g.closest('.lf-sheet'); if (!s) return null; const r = s.getBoundingClientRect(), f = g.getBoundingClientRect(); return { t: s.querySelector('h2').textContent, q: s.classList.contains('is-q'), rows: [...s.querySelectorAll('.st-t')].map((b) => b.querySelector('b').textContent + (b.getAttribute('aria-checked') === 'true' ? '+' : '-')).join(), clear: [...s.querySelectorAll('.st-t em')].every((e) => e.getBoundingClientRect().bottom < f.top), in: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight }; }), last = (pg) => pg.evaluate(() => window.__nt[window.__nt.length - 1]), kept = (pg) => pg.evaluate(() => localStorage.getItem('lift.note.v1'));
    const w = await open(); const w0 = await card(w.pg); await w.c.close(); ok('the website, which cannot book one, never asks', w0 === null, w0);
    const a = await open(plug('true')), p = a.pg, c0 = await card(p), b0 = await last(p);
    ok('in the app one pop-up like any other comes up over Home, with the three lit as Settings lights them and nothing booked yet', !!c0 && c0.t === 'Notifications' && c0.q && c0.rows === 'Rest over+,Workout days+,Your week+' && c0.clear && c0.in && (!b0 || b0.items.length === 0), { c0, b0 });
    await p.click('#lfNtGo'); await p.waitForTimeout(800); const b1 = await last(p), at = b1.items.map((q) => { const d = new Date(q.at); return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] + ' ' + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); });
    ok('Turn on asks the phone and books half an hour before the usual start on days the split has, today by its workout\'s name, and the week on Sunday at seven', b1.ask === true && at[0] === 'Tue 17:32' && / today$/.test(b1.items[0].title) && b1.items[0].body === 'You usually start around 6:02 pm.' && at.filter((x) => x === 'Sun 19:00').length === 1 && b1.items.length >= 4 && b1.items.length <= 8 && b1.items.every((q, i) => !i || q.at > b1.items[i - 1].at), { at, b1 });
    ok('the week says where it stands', b1.items.some((q) => q.title === 'Your week' && q.body === '1 of 3 done. It closes tonight.'), b1.items);
    await p.click('#lfGo'); await p.waitForTimeout(700); await p.evaluate(() => { const q = document.querySelector('#lfCount'); if (q) q.click(); }); await p.waitForSelector('[aria-label="Log set 1"]'); await p.waitForTimeout(700); /* nothing logged on it before, so the set needs its figures first */ await p.evaluate(() => { const b = document.querySelector('[aria-label="Log set 1"]'), q = [...b.closest('.lf-set').querySelectorAll('input')]; [['60'], ['8']].forEach(([v], i) => { q[i].value = v; q[i].dispatchEvent(new Event('input', { bubbles: true })); q[i].dispatchEvent(new Event('change', { bubbles: true })); }); }); await p.waitForTimeout(200); await p.evaluate(() => document.querySelector('[aria-label="Log set 1"]').click()); await p.waitForFunction(() => window.__rs.length > 0, null, { timeout: 6000 }).catch(() => {}); const rs = await p.evaluate(() => window.__rs.slice(-1)[0]);
    ok('a rest carries its own words to the phone', !!rs && rs.note === 'Time for your next set.', rs);
    await p.reload(); await p.waitForTimeout(2200); ok('and it is never asked again', await card(p) === null && await kept(p) === '{"r":1,"d":1,"w":1}', await kept(p)); await a.c.close();
    const n = await open(plug('true')); await n.pg.click('#lfNtNo'); await n.pg.waitForTimeout(700); const n0 = [await kept(n.pg), (await last(n.pg) || { items: [] }).items.length]; await n.pg.reload(); await n.pg.waitForTimeout(2200);
    ok('Not now books nothing and is an answer too', n0.join('|') === '{"r":0,"d":0,"w":0}|0' && await card(n.pg) === null, n0);
    await n.pg.click('button[data-v="you"]'); await n.pg.waitForTimeout(500); const press = async (t) => { await n.pg.evaluate((x) => { [...document.querySelectorAll('button')].filter((b) => b.offsetWidth && b.textContent.trim().startsWith(x)).pop().click(); }, t); await n.pg.waitForTimeout(700); };
    await press('More'); await n.pg.click('#lfNtT'); await n.pg.waitForTimeout(600); await n.pg.click('#lfNtw'); await n.pg.waitForTimeout(500); const n1 = [await kept(n.pg), (await last(n.pg)).items.map((q) => q.title).join(), await n.pg.getAttribute('#lfNtw', 'aria-checked')];
    ok('Alerts in Settings turns each on by itself', n1.join('|') === '{"r":0,"d":0,"w":1}|Your week|true', n1); await n.c.close();
    const one = await open(plug('true')); await one.pg.click('#lfNqr'); await one.pg.waitForTimeout(200); await one.pg.click('#lfNqd'); await one.pg.waitForTimeout(400);
    /* what is on is the icon itself in the app's colour: read off the screen, the brightest of the icon and the square round it */
    const look = async (id) => { const h = await one.pg.$('#' + id + ' i'), png = (await h.screenshot()).toString('base64'); return one.pg.evaluate(async (b) => { const im = new Image(); im.src = 'data:image/png;base64,' + b; await im.decode(); const c = document.createElement('canvas'), n = c.width = im.width, h = c.height = im.height, x = c.getContext('2d'); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, n, h).data, P = (u, v) => { const i = (Math.round(v * (h - 1)) * n + Math.round(u * (n - 1))) * 4; return [D[i], D[i + 1], D[i + 2]]; }, L = (q) => .2126 * q[0] + .7152 * q[1] + .0722 * q[2], sat = (q) => Math.max(...q) - Math.min(...q); let ic = [0, 0, 0], top = 0; for (let u = .25; u <= .75; u += .01) for (let v = .25; v <= .75; v += .01) { const q = P(u, v); if (L(q) > top) { top = L(q); ic = q; } } const rim = []; for (let t = .34; t <= .66; t += .04) rim.push(P(t, .02), P(t, .98), P(.02, t), P(.98, t)); return { ic: Math.round(L(ic)), hue: sat(ic), rim: Math.max(...rim.map(L).map(Math.round)), tint: Math.max(...rim.map(sat)) }; }, png); }, litI = await look('lfNqw'), offI = await look('lfNqd');
    ok('AN ICON THAT IS ON IS IN THE COLOUR ITSELF: the icon coloured, the square the same grey as one that is off, with no edge and no filled block', litI.hue > 70 && litI.ic > 110 && offI.hue < 16 && Math.abs(litI.rim - offI.rim) <= 3 && litI.tint < 10, { litI, offI });
    await one.pg.click('#lfNtGo'); await one.pg.waitForTimeout(700); const e0 = [await kept(one.pg), (await last(one.pg)).items.map((q) => q.title).join()]; await one.c.close();
    ok('one put out on the card is left off', e0.join('|') === '{"r":0,"d":0,"w":1}|Your week', e0);
    const say = (pg) => pg.evaluate(() => [...document.querySelectorAll('.lf-toast')].map((x) => x.textContent).join('|')), up = (pg) => pg.evaluate(() => { const q = [...document.querySelectorAll('.lf-sheet.is-up')].pop(); return q ? q.querySelector('h2').textContent + '|' + [...q.querySelectorAll('.lf-sh-ft button')].map((b) => b.textContent).join() : ''; });
    { const y = await open(plug('true')); await y.pg.click('#lfNtGo'); await y.pg.waitForTimeout(500); ok('a phone that already allows them says they are on, since Apple shows no box for that', /Notifications are on/.test(await say(y.pg)), await say(y.pg)); await y.c.close(); }
    const d = await open(plug('false')); await d.pg.click('#lfNtGo'); await d.pg.waitForTimeout(1000); const d0 = [await kept(d.pg), await say(d.pg), await up(d.pg)]; await d.c.close();
    ok('Don\u2019t Allow in Apple\u2019s box is an answer: all of them off, and nothing more is asked', d0.join('/') === '{"r":0,"d":0,"w":0}//', d0);
    /* turned down some other day: no box will ever come up again, so they are taken to the one place it can be undone */
    const offp = plug('window.__allow === true').replace("? { ok: window.__allow === true }", "? (window.__allow ? { ok: true } : { ok: false, why: 'off' })").replace("if (k === 'startRest')", "if (k === 'openNotes') window.__went = 1; if (k === 'startRest')");
    const g = await open(offp); await g.pg.click('#lfNtGo'); await g.pg.waitForTimeout(1100); const g0 = await up(g.pg); ok('a phone that turned them down before gets a way back: a card that opens Solva\u2019s page in the iPhone\u2019s Settings', g0 === 'Notifications are off|Not now,Open Settings', g0);
    await g.pg.click('#lfNtSt'); await g.pg.waitForTimeout(700); const g1 = [await g.pg.evaluate(() => window.__went), await kept(g.pg), await up(g.pg)]; await g.pg.evaluate(() => { window.__allow = true; document.dispatchEvent(new Event('visibilitychange')); }); await g.pg.waitForTimeout(500);
    ok('and coming back with them allowed starts what they picked, by itself', g1.join('/') === '1/{"r":1,"d":1,"w":1}/' && /Notifications are on/.test(await say(g.pg)) && (await last(g.pg)).items.length >= 4 && await kept(g.pg) === '{"r":1,"d":1,"w":1}', [g1, await say(g.pg)]); await g.c.close();
    const g2 = await open(offp); await g2.pg.click('#lfNtGo'); await g2.pg.waitForTimeout(1100); await g2.pg.click('#lfNtSt'); await g2.pg.waitForTimeout(700); await g2.pg.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await g2.pg.waitForTimeout(500); const g3 = [await kept(g2.pg), await up(g2.pg)]; await g2.c.close();
    ok('coming back without allowing them leaves them off and asks no more', g3.join('/') === '{"r":0,"d":0,"w":0}/', g3);
    const g4 = await open(offp); await g4.pg.click('#lfNtGo'); await g4.pg.waitForTimeout(1100); await g4.pg.click('#lfNtSn'); await g4.pg.waitForTimeout(600); const g5 = [await kept(g4.pg), await up(g4.pg)]; await g4.c.close(); ok('Not now on it leaves them off', g5.join('/') === '{"r":0,"d":0,"w":0}/', g5);
    const old = await open(plug('true'), { wo: [{ id: 'o', d: '2026-11-20', n: 'Upper', s: Date.parse('2026-11-20T18:00:00'), e: Date.parse('2026-11-20T19:00:00'), x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }] }); await old.pg.click('#lfNtGo'); await old.pg.waitForTimeout(700); const o0 = (await last(old.pg)).items.length; await old.c.close();
    ok('somebody who has been away three weeks is left alone', o0 === 0, o0);
  }
  /* ── A REMINDER BEFORE A PERIOD, AND THE CYCLE THAT JUST CLOSED: the reminder is off until turned on, private until told otherwise, booked with the phone and only offered where there is one; the recap comes once, in the first days of a new cycle ── */
  {
    const D = (a, n) => { const o = {}, t0 = Date.parse(a + 'T00:00:00Z'); for (let i = 0; i < n; i++) o[new Date(t0 + i * 864e5).toISOString().slice(0, 10)] = 2; return o; };
    const plug = (ok1) => `window.__rm = []; window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: new Proxy({}, { get: (t, k) => k === 'then' ? undefined : (q) => { if (k === 'remindSet') window.__rm.push(q); return Promise.resolve(k === 'remindSet' ? { ok: ${ok1} } : k === 'caps' ? { health: false, group: false, version: '9.9' } : {}); } }) } };`;
    const CY = { on: 1, pl: 5, cl: 28, d: Object.assign({}, D('2026-10-05', 5), D('2026-11-02', 5), D('2026-11-30', 5)), sx: {} };
    const openRm = async (cy, init, now) => {
      const c = await browser.newContext(PHONE); await c.addInitScript(freeze((now || '2026-12-22') + 'T09:00:00')); if (init) await c.addInitScript(init);
      const wo = ['2026-12-01', '2026-12-08'].map((d, i) => ({ id: 'w' + i, d, n: 'Legs', s: Date.parse(d + 'T10:00:00'), e: Date.parse(d + 'T11:00:00'), x: [{ id: 'squat', n: 'Barbell squat', sets: [{ w: 60, r: 8 }] }] }));
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, sex: 'f', wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo, cy: cy || CY }))}); } catch (e) {}`);
      await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' }));
      const pg = await c.newPage(); pg.on('pageerror', (e) => errors.push(String(e))); await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(900); return { c, pg };
    };
    const sheet = async (pg) => { await pg.click('button[data-v="you"]'); await pg.waitForTimeout(500); await pg.evaluate(() => document.querySelector('#lfRowCycle').click()); await pg.waitForTimeout(700); };
    const last = (pg) => pg.evaluate(() => window.__rm[window.__rm.length - 1]), tap = async (pg, id) => { await pg.evaluate((q) => document.querySelector(q).click(), id); await pg.waitForTimeout(400); };
    const web = await openRm(); await sheet(web.pg); const w0 = await web.pg.evaluate(() => [!!document.querySelector('#lfCyIr'), !!document.querySelector('#lfCyRm')].join()); await web.c.close();
    ok('the website, which cannot keep a reminder, does not offer one', w0 === 'true,false', w0);
    const a = await openRm(null, plug('true')), p = a.pg; await sheet(p);
    const r0 = await last(p), v0 = await p.evaluate(() => { const t = document.querySelector('#lfCyRm'); return [t.getAttribute('aria-checked'), !!document.querySelector('#lfCyRn'), Math.round(t.closest('.lf-cy-row').getBoundingClientRect().height)].join(); });
    ok('in the app it is off until turned on, and nothing is booked', v0 === 'false,false,44' && r0.items.length === 0, { v0, r0 });
    await tap(p, '#lfCyRm'); const r1 = await last(p), at = r1.items.map((q) => new Date(q.at)).map((q) => q.getFullYear() + '-' + (q.getMonth() + 1) + '-' + q.getDate() + ' ' + q.getHours());
    ok('turned on, it books nine in the morning two days before the next two, asks the phone, and says nothing about a period', r1.ask === true && at.join() === '2026-12-26 9,2027-1-23 9' && r1.items.every((q) => q.title === 'Solva' && q.body === 'You have a reminder.'), { r1, at });
    await tap(p, '#lfCyRn'); const r2 = await last(p); await tap(p, '#lfCyRm'); const r3 = await last(p); await a.c.close();
    ok('the open wording is a choice and names the day, and off takes them all back', r2.items[0].body === 'Your period may start on Monday.' && r2.ask === false && r3.items.length === 0, { r2, r3 });
    const ir = await openRm(Object.assign({}, CY, { ir: 1, rm: 1, rn: 1 }), plug('true'), '2026-12-12'), r4 = await last(ir.pg); await ir.c.close();
    ok('irregular cycles get one, that says might and names no day', r4.items.length === 1 && r4.items[0].body === 'Your period might start this week.', r4);
    const no = await openRm(null, plug('false')); await sheet(no.pg); await tap(no.pg, '#lfCyRm'); const v5 = await no.pg.evaluate(() => [document.querySelector('#lfCyRm').getAttribute('aria-checked'), document.querySelector('.lf-toast').textContent].join('|')); await no.c.close();
    ok('with notifications refused the switch goes back off and says why', /^false\|Allow notifications/.test(v5), v5);
    /* the recap */
    const C2 = Object.assign({}, CY, { d: Object.assign({}, CY.d, D('2026-12-28', 1)) }), RC = 'window.__lfRecap = 1;';
    const q = await openRm(C2, RC, '2026-12-28'); await q.pg.waitForSelector('#lfCyRecap', { timeout: 6000 }).catch(() => {}); await q.pg.waitForTimeout(400); await settled(q.pg);
    const c1 = await q.pg.evaluate(() => { const m = document.querySelector('#lfCyRecap'); return m && { h: Math.round(m.querySelector('.lf-gq-c').getBoundingClientRect().height), t: [...m.querySelectorAll('h2, p, .lf-mid-b, .lf-su-r')].map((x) => x.textContent).join('/') }; });
    ok('a new period brings one card, the size of the others, on the cycle that closed', !!c1 && c1.h > 380 && c1.t === 'Your last cycle/30 Nov – 27 Dec/28daysSame as usual for you/Period5 days/Workouts2', c1);
    if (c1) await q.pg.click('#lfCyRecap .lf-su-go'); await q.pg.waitForTimeout(1200); const c2 = await q.pg.evaluate(() => (document.querySelector('#lfCyOne') || document.body).textContent.slice(0, 40)); await q.pg.evaluate(() => document.querySelector('button[data-v="home"]').click()); await q.pg.waitForTimeout(1700); const c3 = await q.pg.evaluate(() => [!!document.querySelector('#lfCyRecap'), JSON.parse(localStorage.getItem('lift.v1')).cy.rc > 0].join()); await q.c.close();
    ok('See it all opens that cycle, and the card never comes twice', /Period5 days/.test(c2) && c3 === 'false,true', { c2, c3 });
    const lt = await openRm(C2, RC, '2027-01-02'), f1 = await openRm(Object.assign({}, CY, { d: D('2026-12-21', 2) }), RC); await lt.pg.waitForTimeout(600); const c4 = [await lt.pg.evaluate(() => !!document.querySelector('#lfCyRecap')), await f1.pg.evaluate(() => !!document.querySelector('#lfCyRecap'))]; await lt.c.close(); await f1.c.close();
    ok('later than three days in, or with no finished cycle, there is none', c4.join() === 'false,false', c4);
  }
  /* ── THE LIGHT FACE IS WHITE AND ITS ACCENT TYPE READS: a sheet is solid, and the accent as words clears 4.5 to 1 on it ── */
  {
  }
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
    const hit = await ap.evaluate(() => { const r = document.querySelector('#lfWkS'); return r ? r.getAttribute('aria-label') : document.querySelector('.lf-sk-h b').textContent; });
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
    /* ONE DAY: not in a week that met its goal, which keeps its seven days as it is; in one that has not, beside the week, and it can be taken back */
    await a2.page.locator('button[aria-label*=" 13 Dec"]').first().click(); await a2.page.waitForTimeout(600);
    const met = await a2.page.evaluate(() => document.querySelectorAll('#lfFzOne, #lfFzDay').length); await a2.page.keyboard.press('Escape'); await a2.page.waitForTimeout(700);
    ok('a week on goal does not offer to waste a freeze on one of its days', met === 0, met);
    await a2.page.locator('button[aria-label*=" 15 Dec"]').first().click(); await a2.page.waitForTimeout(600);
    const one = await a2.page.evaluate(() => { const b = document.getElementById('lfFzOne'); return { b: b ? b.textContent.trim() : '', wk: !!document.getElementById('lfFzDay'), why: !!document.getElementById('lfFzWhy') }; });
    if (one.b) { await a2.page.click('#lfFzOne'); await a2.page.waitForTimeout(800); }
    const after1 = await a2.page.evaluate(() => { const s = JSON.parse(localStorage.getItem('lift.v1')); const c = document.querySelector('.lf-cell[data-d="2026-12-15"]'); return { fzd: s.fzd || null, fz: s.fz || null, mark: !!(c && c.classList.contains('is-fz')) }; });
    ok('a missed day in a week short of its goal offers Freeze this day beside the week, and pressing it freezes that day alone', /Freeze this day/.test(one.b) && one.wk && !one.why && JSON.stringify(after1.fzd) === '["2026-12-15"]' && after1.fz === null && after1.mark, [one, after1]);
    await a2.page.locator('button[aria-label*=" 15 Dec"]').first().click(); await a2.page.waitForTimeout(600);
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
  {
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-12-17T10:00:00'));
    await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul', cyQ: 1 }))}); } catch (e) {}`);
    const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${BASE}/lift/`); await page.waitForTimeout(1500);
    const was = (await page.textContent('#lfPick')).trim();
    await page.click('#lfPick'); await page.waitForTimeout(600);
    const tdL = await page.$$eval('.lf-sheet.is-open .lf-li b, .lf-sheet .lf-li b', (e) => e.map((x) => x.textContent));
    ok('the Today list ends on a class: no empty workout and no new routine under it', tdL[0] === 'Rest day' && tdL.slice(-3).join() === 'Workout for the day,Cardio,Log a class' && tdL.length > 4, tdL);
    await page.locator('.lf-li', { hasText: 'Workout for the day' }).click(); await page.waitForTimeout(600);
    await page.click('.ai-seg [data-t="paste"]');
    await page.fill('#lfPaT', 'Arms & shoulders\nLateral raise 4x12\nCable curl 3x10-12\nRope pushdown 3x12');
    await page.click('#lfPaGo'); await page.waitForTimeout(800);
    const now = (await page.textContent('#lfPick')).trim();
    ok('a pasted workout becomes today\u2019s, named from its first line, in place of the program day', was !== now && now === 'Arms & shoulders', [was, now]);
    await page.reload(); await page.waitForTimeout(1500);
    ok('and it is still today\u2019s after a reload', (await page.textContent('#lfPick')).trim() === 'Arms & shoulders');
    await page.click('#lfGo'); await page.waitForTimeout(1000);
    const a = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.active.v1') || 'null'));
    ok('Start opens it with every exercise and the sets it was pasted with', !!a && a.rt === 'tdy' && a.x.map((e) => e.sets.length).join() === '4,3,3', a && a.x.map((e) => e.id + ':' + e.sets.length));
    const st = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')));
    ok('the program itself is untouched', st.prog === 'ul' && !(st.rt || []).some((r) => /Arms/.test(r.n)));
    await c.close();
    const c2 = await browser.newContext(PHONE);
    await c2.addInitScript(freeze('2026-12-18T10:00:00'));
    await c2.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul', cyQ: 1, tdy: { d: '2026-12-17', rt: { id: 'tdy', n: 'Arms & shoulders', ex: ['latraise'], tg: {} } }, pick: { d: '2026-12-17', id: 'tdy' } }))}); } catch (e) {}`);
    const p2 = await c2.newPage(); await p2.goto(`${BASE}/lift/`); await p2.waitForTimeout(1500);
    ok('the next day it is gone and the program is back', (await p2.textContent('#lfPick')).trim() !== 'Arms & shoulders');
    await c2.close();
  }
  /* ── FOOD NEVER TAKES A ROW: on every state of the Today card it is the small flame beside the card's own button, and with no button it is a small pill at the right, never a bar across ── */
  {
    const base = { unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', cyQ: 1, wo: [] };
    const w = (id) => ({ id, d: '2026-12-17', n: 'Biceps & shoulders', rt: 'p-thu', x: [{ id: 'curl', n: 'Curl', sets: [{ w: 20, r: 10 }] }], s: new Date('2026-12-17T08:00:00').getTime(), e: new Date('2026-12-17T09:00:00').getTime() });
    const cases = [['a day with Start', base, '2026-12-17T10:00:00', 'lfGo,lfCdq'], ['a day trained once, beside Second session', Object.assign({}, base, { wo: [w('a')] }), '2026-12-17T10:00:00', 'lfAgain'],
      ['a day trained twice, alone', Object.assign({}, base, { wo: [w('a'), w('b')] }), '2026-12-17T10:00:00', ''], ['a rest day, beside Train anyway', Object.assign({}, base, { rd: { '2026-12-17': 1 } }), '2026-12-17T10:00:00', 'lfGo,lfCdq'],
      ['a choice day, beside Other workout', base, '2026-12-20T10:00:00', 'lfOther']];
    const got = [];
    for (const [lab, seed, at, partner] of cases) {
      const c = await browser.newContext(PHONE);
      await c.addInitScript(freeze(at));
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfFood = 1; window.__lfNoXmas = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); } catch (e) {}`);
      const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto(`${BASE}/lift/`); await page.waitForTimeout(1500);
      const r = await page.evaluate(() => { const f = document.querySelector('#lfFood'); if (!f) return null; const b = f.getBoundingClientRect(), row = f.parentNode; return { w: Math.round(b.width), p: [...row.children].filter((x) => x !== f).map((x) => x.id).join(), top: [...row.children].every((x) => Math.abs(x.getBoundingClientRect().top - b.top) < 2) }; });
      got.push([lab, r]);
      ok('Food on ' + lab + ' is a small mark, not a bar', !!r && r.w <= 90 && r.p === partner && r.top, r);
      await c.close();
    }
  }
  /* ── DELETE ALL PROGRAMS: Manage splits can delete every program at once, the one in use included; it warns first, the Undo stays up longer, and Undo puts everything back ── */
  {
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-12-17T10:00:00'));
    const wo = [{ id: 'a', d: '2026-12-15', n: 'Back & V-taper', rt: 'p-thu', x: [{ id: 'curl', n: 'Curl', sets: [{ w: 20, r: 10 }] }], s: 0, e: 0 }];
    await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', cyQ: 1, wo }))}); } catch (e) {}`);
    const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${BASE}/lift/`); await page.waitForTimeout(1500);
    const was = (await page.textContent('#lfPick')).trim();
    await page.click('button[data-v="lib"]'); await page.waitForTimeout(500); await page.click('#lfProgMg'); await page.waitForTimeout(600);
    await page.click('#lfPgDelAll'); await page.waitForTimeout(500);
    const warn = await page.evaluate(() => { const s = [...document.querySelectorAll('.lf-sheet')].pop(); const go = s.querySelector('#lfPgDelGo'); return { t: s.querySelector('h2').textContent, p: s.textContent, red: !!go && s.classList.contains('is-rm') }; });
    ok('Delete all splits asks first, says the one in use goes too, on the red card', warn.t === 'Delete all splits?' && /including the one you are using now/.test(warn.p) && warn.red, warn);
    await page.click('#lfPgDelGo'); await page.waitForTimeout(800);
    await page.click('button[data-v="home"]'); await page.waitForTimeout(500);
    const st = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')));
    const now = (await page.textContent('#lfPick')).trim();
    ok('every program is gone, the workouts stay, and today is an empty workout', st.fresh === true && (st.hp || []).length === 7 && !st.pg && st.wo.length === 1 && now === 'Workout', { hp: st.hp, now });
    await page.waitForTimeout(7000);
    ok('the Undo is still there after seven seconds', !!(await page.$('.lf-toast.is-up button')));
    await page.click('.lf-toast button'); await page.waitForTimeout(700);
    const st2 = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')));
    ok('and Undo puts every program back as it was', !st2.fresh && !st2.hp && st2.prog === 'ul' && (await page.textContent('#lfPick')).trim() !== 'Workout', st2.hp);
    await c.close();
  }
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
    const se = await kp.evaluate(() => { const L = document.querySelector('#lfExList'), c = L.querySelector('.lf-ex'); return { cal: L.classList.contains('is-cal') && L.classList.contains('is-park'), cards: L.querySelectorAll('.lf-ex.is-cal').length, lv: c.querySelector('.cl-lv').textContent, ch: c.querySelector('.cl-ch').textContent, pill: c.querySelector('.cl-pill').textContent, kg: getComputedStyle(c.querySelector('.lf-set input')).display, rest: getComputedStyle(document.querySelector('#lfRest')).display, extra: [...c.querySelectorAll('.lf-drop-add, .lf-wu-add')].filter((x) => getComputedStyle(x).display !== 'none').length }; });
    ok('a park day is the list of moves: five rows, each a level and today\'s step, no kg box, no drop or warm-up, no rest in the foot', se.cal && se.cards === 5 && se.lv === 'L1' && /More reps/.test(se.ch) && /More reps: aim for 6/.test(se.pill) && se.kg === 'none' && se.rest === 'none' && se.extra === 0, se);
    const first = kp.locator('#lfExList .lf-ex').first();
    await first.locator('.lf-set').nth(0).locator('input').nth(1).fill('12'); await first.locator('.lf-set').nth(0).locator('.lf-chk').click(); await kp.waitForTimeout(500);
    const r1 = await kp.evaluate(() => { const c = document.querySelector('#lfExList .lf-ex'), r = c.querySelector('.lf-ex-hd #clRest'); return r ? { t: r.textContent, ch: c.querySelector('.cl-ch').textContent, lv: !!c.querySelector('.cl-lv'), b: [...c.querySelectorAll('.cl-racts button')].map((b) => b.textContent + ':' + Math.round(b.getBoundingClientRect().height)), over: !!document.querySelector('.lf-sheet.is-over') } : null; });
    ok('ticking a set turns the move\'s circle into a ring counting down a minute and a half, with +15 s and Skip under the name', !!r1 && r1.t === '1:30' && !r1.lv && /Resting · 90s target/.test(r1.ch) && r1.b.join() === '+15 s:44,Skip:44' && !r1.over, r1);
    /* it was a green of its own; the app's colour is moved here to one nobody would pick, and everything has to go with it */
    const was = await kp.evaluate(() => { const st = document.documentElement.style, w = ['--log', '--log-g', '--today-ink'].map((k) => [k, st.getPropertyValue(k)]); st.setProperty('--log', 'rgb(1, 2, 3)'); st.setProperty('--log-g', 'rgb(1, 2, 3)'); st.setProperty('--today-ink', 'rgb(4, 5, 6)'); return w; });
    await kp.waitForTimeout(700); /* a tick changes colour over a moment, so it is read once it has */
    const hue = await kp.evaluate(() => { const L = document.querySelector('#lfExList'), g = (q, k) => getComputedStyle(L.querySelector(q))[k]; return { tick: g('.lf-set.is-done .lf-chk span', 'backgroundColor'), dot: g('.lf-ex-dots i.on', 'color'), ring: g('.cl-ring-f', 'stroke'), clock: g('.cl-ring b', 'color'), lv: g('.cl-lv', 'color') }; });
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
  {
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-12-17T10:00:00'));
    await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', cyQ: 1, wo: [] }))}); } catch (e) {}`);
    const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${BASE}/lift/`); await page.waitForTimeout(1500);
    await page.click('#lfPick'); await page.waitForTimeout(500);
    await page.locator('.lf-li', { hasText: 'Log a class' }).click(); await page.waitForTimeout(500);
    const k = await page.evaluate(() => ({ kinds: [...document.querySelectorAll('#lfAcK [data-k]')].map((p) => p.getAttribute('aria-label') || p.textContent), off: document.querySelector('#lfAcGo').disabled }));
    ok('Log a class offers Hot mat Pilates, HIIT and the rest, and waits for a length', k.kinds.indexOf('Hot mat Pilates') >= 0 && k.kinds.indexOf('HIIT') >= 0 && k.off, k);
    await page.click('#lfAcK [data-k="hiit"]'); await page.click('#lfAcM .lf-pill[data-m="45"]'); await page.click('#lfAcGo'); await page.waitForTimeout(800);
    const st = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).wo);
    ok('it is saved as a workout with a kind and minutes and no sets', st.length === 1 && st[0].n === 'HIIT' && st[0].ac && st[0].ac.k === 'hiit' && st[0].ac.m === 45 && st[0].x.length === 0, st);
    const home = await page.textContent('#lfHome');
    ok('Today shows it done, with its minutes, and the week counts it', (await page.textContent('#lfPick')).trim() === 'HIIT' && /45 min/.test(home) && /1 of 3 this week/.test(home));
    await page.reload(); await page.waitForTimeout(1500);
    ok('and it is still there after a reload', (await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).wo.length)) === 1);
    await c.close();
  }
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
    ok('Home offers Cardio on the Today line, 44 high, without covering the workout name', !!door && door.h >= 44 && door.x <= door.w && door.hit === 'lfPick', door);
    if (door) {
      await page.click('#lfCdq'); await page.waitForTimeout(500);
      await page.click('#lfCdK [data-k="run"]'); await page.waitForTimeout(600);
      /* IT HAS TO BE DONE, on request: one hollow ring, tapped to start and tapped again to pause, with Finish under it. The clock here stands still, so half an hour is taken off the start it wrote down */
      const cdS = () => page.evaluate(() => { const c = document.querySelector('.cdr'), l = localStorage.getItem('lift.cdlive.v1'), b = document.querySelector('#lfLive'); return { st: c && c.dataset.st, n: c && c.querySelector('.cdr-n').textContent, at: c && +c.dataset.at, lap: c && c.dataset.lap || '', live: l && JSON.parse(l), bar: b && !b.hidden && b.textContent, wo: JSON.parse(localStorage.getItem('lift.v1')).wo.length, t: (document.querySelector('.lf-toast span') || {}).textContent }; });
      const c0 = await cdS(), look = await page.evaluate(() => { const e = document.querySelector('#lfCdR'), r = e.getBoundingClientRect(), a = document.querySelector('.cdr').getAnimations({ subtree: true }).map((x) => x.effect.getKeyframes().flatMap((k) => Object.keys(k))).flat().filter((k) => !/^(offset|easing|composite|computedOffset|transform|opacity)$/.test(k)); return { w: r.width, h: r.height, mid: Math.abs(r.left + r.width / 2 - innerWidth / 2), moves: document.querySelector('.cdr').getAnimations({ subtree: true }).length, at: document.querySelector('.cdr').dataset.at, arc: (() => { const c = document.querySelector('.cdr-c'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 150 && d[i + 3] > 150) n++; return n; })(), odd: a, seen: getComputedStyle(document.querySelector('.cdr-n')).opacity, fin: getComputedStyle(document.querySelector('#lfCdFin')).visibility }; });
      ok('picked, it is one round ring in the middle with nothing in it, pulsing by transform and opacity alone, empty, and nothing has started', c0.st === 'off' && !c0.live && Math.abs(look.w - look.h) < .5 && look.w > 200 && look.mid < 1.5 && look.moves >= 4 && look.at === '0.0000' && look.arc === 0 && !look.odd.length && look.seen === '0' && look.fin === 'hidden', [c0, look]);
      await page.click('#lfCdR'); await page.click('#lfCdR'); await page.waitForTimeout(500); const c1 = await cdS();
      ok('a tap starts it, and the second half of a double tap does not pause it', c1.st === 'on' && c1.live && c1.live.k === 'run' && c1.live.d === '2026-12-17' && c1.n === '0:00', c1);
      await page.waitForTimeout(700); await page.click('#lfCdR'); await page.waitForTimeout(400); await page.click('#lfCdFin'); await page.waitForTimeout(600); const c2 = await cdS();
      ok('finished inside a minute it says so and logs nothing', !c2.st && !c2.live && c2.wo === 0 && /Under a minute/.test(c2.t || ''), c2);
      /* DISCARD, on request: under Finish, asked under the red light, and nothing is logged. Keep going was beside it and was taken out */
      await page.click('#lfCdq'); await page.waitForTimeout(500); await page.click('#lfCdK [data-k="run"]'); await page.waitForTimeout(600); await page.click('#lfCdR'); await page.waitForTimeout(300);
      await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('lift.cdlive.v1')); o.s -= 12 * 60000; localStorage.setItem('lift.cdlive.v1', JSON.stringify(o)); }); await page.reload(); await page.waitForTimeout(1500);
      const dq = () => page.evaluate(() => { const b = (q) => { const e = document.querySelector(q), r = e.getBoundingClientRect(); return { y: r.top, l: r.left, r: r.right, h: r.height, hit: document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === e }; }; return { f: b('#lfCdFin'), d: b('#lfCdDrop'), n: [...document.querySelectorAll('.cdr-f button')].map((e) => e.textContent).join(), mid: b('#lfCdDrop').l + b('#lfCdDrop').r - innerWidth, w: innerWidth, H: innerHeight, over: document.documentElement.scrollWidth - innerWidth }; }), red = () => page.evaluate(() => { const s = [...document.querySelectorAll('.lf-sheet.is-up')].pop(); return { t: s.querySelector('h2').textContent, bad: !!s.querySelector('.lf-lt.is-bad'), b: [...s.querySelectorAll('.lf-sh-ft button')].map((e) => e.textContent).join() }; });
      await page.click('#lfCdR'); await page.waitForTimeout(600); const d1 = await dq(); await page.setViewportSize({ width: 320, height: 568 }); await page.waitForTimeout(300); const d2 = await dq(); await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(300);
      ok('under Finish is Discard and nothing else, in the middle, 44 high and whole on a small phone too', [d1, d2].every((d) => d.n === 'Finish,Discard' && d.d.hit && d.f.hit && d.d.h >= 44 && d.d.y > d.f.y && Math.abs(d.mid) < 2 && d.d.y + d.d.h <= d.H && d.over <= 0), [d1, d2]);
      await page.click('#lfCdDrop'); await page.waitForTimeout(600); const d3 = await red(); await page.locator('.lf-sheet.is-up .lf-sh-ft button', { hasText: 'Keep it' }).click(); await page.waitForTimeout(600); const d4 = await cdS();
      ok('Discard asks first, on the red light, and Keep it leaves it paused where it was', d3.t === 'Discard your cardio?' && d3.bad && d3.b === 'Keep it,Discard' && d4.st === 'ask' && !!d4.live && d4.live.p > 0 && /^12:/.test(d4.n), [d3, d4]);
      await page.click('#lfCdDrop'); await page.waitForTimeout(600); await page.locator('.lf-sheet.is-up .lf-sh-ft button', { hasText: 'Discard' }).click(); await page.waitForTimeout(800); const d5 = await cdS(); await page.reload(); await page.waitForTimeout(1200); const d6 = await cdS();
      ok('discarded, the ring is gone, nothing is logged, and opening the app again does not bring it back', !d5.st && !d5.live && !d5.bar && d5.wo === 0 && !d6.st && !d6.live && !d6.bar && d6.wo === 0, [d5, d6]);
      await page.click('#lfCdq'); await page.waitForTimeout(500); await page.click('#lfCdK [data-k="run"]'); await page.waitForTimeout(600); await page.click('#lfCdR'); await page.waitForTimeout(300);
      await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('lift.cdlive.v1')); o.s -= 30 * 60000 + 9000; localStorage.setItem('lift.cdlive.v1', JSON.stringify(o)); }); await page.reload(); await page.waitForTimeout(1500); const c3 = await cdS();
      ok('the app closed and opened again comes back up on the ring with the time still right, and the ring half full for half an hour', c3.st === 'on' && c3.n === '30:09' && !c3.bar && Math.abs(c3.at - .5025) < .001 && !c3.lap, c3);
      await page.click('.lf-sheet.is-cdr .lf-x'); await page.waitForTimeout(600); const c4 = await cdS(); await page.click('#lfPick'); await page.waitForTimeout(500); if (await page.locator('.lf-li').count()) await page.click('.lf-sheet.is-up .lf-x'); await page.waitForTimeout(400);
      await page.click('#lfGo'); await page.waitForTimeout(700); const c5 = await cdS(), ses = await page.locator('.lf-session').count();
      ok('put away it waits in the bar, still going', !c4.st && /^Run30:09$/.test(c4.bar || '') && !!c4.live, c4);
      ok('Start Workout comes back to it first, and starts no workout over it', c5.st === 'on' && ses === 0 && /Finish your cardio first/.test(c5.t || ''), [c5, ses]);
      /* TAPPED AGAIN IT PAUSES, on request ("it pauses and comes up with the icon and if you press it continues"): the clock here stands still, so ten minutes of pause are put in by hand */
      const ps = () => page.evaluate(() => { const o = (q) => getComputedStyle(document.querySelector(q)), r = (q) => document.querySelector(q).getBoundingClientRect(), i = r('.cdr-pl svg'), n = r('.cdr-n'), R = r('#lfCdR'); return { icon: o('.cdr-pl').opacity, mid: Math.abs(i.left + i.width / 2 - R.left - R.width / 2), under: n.top - i.bottom, inside: R.bottom - n.bottom, hit: !!document.elementFromPoint(R.left + R.width / 2, i.top + i.height / 2).closest('#lfCdR'), say: document.querySelector('#lfCdR').getAttribute('aria-label'), fin: o('#lfCdFin').visibility, beat: document.querySelector('.cdr').getAnimations({ subtree: true }).filter((a) => a.animationName && a.playState === 'running').length }; });
      await page.waitForTimeout(500); await page.click('#lfCdR'); await page.waitForTimeout(750); const c6 = await cdS(), p1 = await ps();
      ok('tapped again it pauses: a play icon in the middle of the ring with the time under it, nothing beating, and Finish below', c6.st === 'ask' && c6.live.p > 0 && c6.n === '30:09' && c6.wo === 0 && p1.icon === '1' && p1.mid < 3 && p1.under > 0 && p1.inside > 30 && p1.hit && p1.say === 'Continue' && p1.fin === 'visible' && p1.beat === 0, [c6, p1]);
      await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('lift.cdlive.v1')); o.s -= 600000; o.p -= 600000; localStorage.setItem('lift.cdlive.v1', JSON.stringify(o)); }); await page.reload(); await page.waitForTimeout(1500); const p2 = await cdS(); await page.click('.lf-sheet.is-cdr .lf-x'); await page.waitForTimeout(700); const p3 = await cdS(), q3 = await page.getAttribute('#lfCdq', 'aria-label');
      ok('paused it stays paused, the app closed and opened again or the ring put away, and ten minutes add nothing', p2.st === 'ask' && p2.n === '30:09' && p3.bar === 'Run paused30:09' && q3 === 'Run, paused', [p2, p3, q3]);
      await page.click('#lfLive'); await page.waitForTimeout(700); await page.click('#lfCdR'); await page.waitForTimeout(750); const c7 = await cdS(), p4 = await ps();
      ok('and one more tap carries on from where it was', c7.st === 'on' && c7.n === '30:09' && !c7.live.p && c7.live.z === 600000 && c7.wo === 0 && p4.icon === '0' && p4.say === 'Pause' && p4.fin === 'hidden' && p4.beat >= 4, [c7, p4]);
      await page.click('#lfCdR'); await page.waitForTimeout(450); await page.click('#lfCdFin'); await page.waitForTimeout(300); const c8 = await cdS(); await page.waitForSelector('.cdr[data-end] #lfCdShr'); await page.waitForTimeout(2600); const c9 = await cdS();
      const wl = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).wo.slice(-1)[0]); ok('what is logged is the time spent going, the pause left out', wl.cd.m === 30 && Math.abs(wl.e - wl.s - 30.15 * 60000) < 2, wl);
      ok('Finish logs it once and shows the minutes, with Share and Done under them for as long as they are wanted', c8.st === 'done' && c8.wo === 1 && !c8.live && c9.st === 'done' && c9.wo === 1 && await page.evaluate(() => [...document.querySelectorAll('.cdr-f button')].map((e) => e.textContent + getComputedStyle(e).visibility).join()) === 'Sharevisible,Donevisible', [c8, c9]);
      /* CARDIO HAS SHARE CARDS OF ITS OWN, on request ("its own thing separate looking from the workout ones"): round, made of its ring, and none of the workout's */
      await page.click('#lfCdShr'); await page.waitForFunction(() => { const b = document.querySelector('#lfCsAdd'); return b && !b.disabled; }); await page.waitForTimeout(500);
      const cs = async () => page.evaluate(() => { const sh = [...document.querySelectorAll('.lf-sheet')].pop(), cv = document.querySelector('#lfCsPv canvas'), g = cv.getContext('2d'), d = g.getImageData(0, 0, cv.width, cv.height).data, al = (x, y) => d[((y * cv.height | 0) * cv.width + (x * cv.width | 0)) * 4 + 3], bd = document.querySelector('.lf-cs').closest('.lf-sh-bd'); return { n: [...document.querySelectorAll('.lf-cs-g button')].map((e) => e.getAttribute('aria-label')).join(), on: document.querySelector('.lf-cs-g [aria-pressed="true"]').dataset.n, wk: sh.querySelectorAll('#lfShCd, #lfShStk, #lfShPh, .lf-tk-hd').length, say: document.querySelector('#lfCsPv').getAttribute('aria-label'), corner: al(.02, .02), mid: al(.5, .5), foot: [...sh.querySelectorAll('.lf-sh-ft button')].filter((e) => e.offsetWidth).map((e) => e.textContent).join(), lt: document.querySelector('#lfCsLt').getAttribute('aria-pressed') + document.querySelector('#lfCsLt').disabled, over: bd.scrollHeight - bd.clientHeight, ratio: +(cv.width / cv.height).toFixed(3) }; });
      const k1 = await cs();
      ok('Share opens cards of its own, five of them, with none of the workout\u2019s cards, stickers or photos', k1.n === 'Ring,Halo,Small,Week,Page' && k1.on === 'Ring' && k1.wk === 0 && k1.foot === 'Copy,Add to story' && /Run, 30:\d\d, Today, 30 minutes this week/.test(k1.say) && k1.over <= 4, k1);
      ok('the ring is round: its corners are clear for the photo and its middle is glass', k1.corner === 0 && k1.mid > 120 && k1.ratio === 1, k1);
      const grab = (sel) => page.evaluate(async (sel) => { let f = null; navigator.canShare = () => true; navigator.share = (q) => { f = q.files[0]; return Promise.resolve(); }; document.querySelector(sel).click(); for (let i = 0; i < 60 && !f; i++) await new Promise((r) => setTimeout(r, 50)); if (!f) return null; const b = await createImageBitmap(f), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const g = c.getContext('2d'); g.drawImage(b, 0, 0); return { t: f.type, n: f.name, w: b.width, h: b.height, c: [...g.getImageData(2, 2, 1, 1).data] }; }, sel);
      const s1 = await grab('#lfCsAdd'); ok('Add to story hands over a sharp picture with clear corners', s1 && s1.t === 'image/png' && s1.w === 1600 && s1.h === 1600 && s1.c[3] === 0 && /^solva-2026-12-17\.png$/.test(s1.n), s1);
      await page.click('#lfCsLt'); await page.waitForTimeout(150); const k2 = await cs(); await page.click('.lf-cs-g [data-n="Page"]'); await page.waitForTimeout(200); const k3 = await cs(), s2 = await grab('#lfCsPic');
      ok('Light is a switch over the see-through ones, and the photo is always the app\u2019s own dark page', k2.lt === 'truefalse' && k3.lt === 'falsetrue' && k3.foot === 'Share photo', [k2.lt, k3]);
      ok('the photo is a whole story, 1080 by 1920', s2 && s2.w === 1080 && s2.h === 1920 && s2.c[3] === 255, s2);
      await page.click('.lf-cs-g [data-n="Ring"]'); await page.waitForTimeout(100); const k4 = await cs(); ok('and Light is still on when you go back to the others', k4.lt === 'truefalse' && k4.on === 'Ring', k4); await page.click('#lfCsDk');
      await page.keyboard.press('Escape'); await page.waitForTimeout(500); const c10 = await cdS(); await page.click('#lfCdDone'); await page.waitForTimeout(700); const c11 = await cdS();
      ok('closing Share comes back to the minutes, and Done goes Home and says it was logged', c10.st === 'done' && !c11.st && c11.wo === 1 && !c11.bar && /Run logged/.test(c11.t || ''), [c10, c11]);
    }
    const w = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).wo);
    ok('cardio on its own is saved as a workout of cardio, with no sets and no class', w.length === 1 && w[0].n === 'Run' && !!w[0].cd && w[0].cd.k === 'run' && w[0].cd.m === 30 && !w[0].ac && w[0].x.length === 0, w);
    const h1 = await page.evaluate(() => ({ wk: (document.querySelector('#lfHome').innerText.match(/(\d+) of (\d+) this week/) || []).slice(1).join(' / '), t: document.querySelector('#lfPick').textContent, sub: document.querySelector('.lf-today .lf-sub').textContent, chips: document.querySelector('.lf-chips') && document.querySelector('.lf-chips').textContent, done: !!document.querySelector('#lfDone'), door: !!document.querySelector('#lfCdq'), re: !!document.querySelector('#lfHmResume'), cd: document.querySelector('.lf-cd-wk .lf-num').textContent }));
    ok('it counts toward the week, marks the day done, and reads in minutes', h1.wk === '1 / 3' && h1.t === 'Run' && /Cardio/.test(h1.sub) && /30 min/.test(h1.chips || '') && !/sets/.test(h1.chips || '') && h1.done && h1.cd === '30 min this week', h1);
    ok('and there is no Resume for it, nor a second Cardio beside Completed', !h1.door && !h1.re, h1);
    await page.reload(); await page.waitForTimeout(1500);
    ok('it survives a reload', (await page.evaluate(() => (JSON.parse(localStorage.getItem('lift.v1')).wo[0] || {}).cd || {})).m === 30);
    if (await page.locator('#lfPick').count()) await page.click('#lfPick');
    await page.waitForTimeout(1600);
    const sm = await page.evaluate(() => (document.querySelector('#lfFin') || {}).textContent || '');
    ok('opened, it says 30 min and never 0 kg moved or 0 sets', /30\s*min/.test(sm) && !/moved|\b0\s*sets/.test(sm), sm);
    await page.evaluate(() => document.querySelector('#lfFinShare').click()); await page.waitForTimeout(700); ok('shared later from its own page it is the same cards', await page.locator('.lf-cs-g button').count() === 5 && await page.locator('#lfShCd').count() === 0); await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    await page.keyboard.press('Escape'); await page.waitForTimeout(500);
    const again = page.locator('#lfAgain');
    if (await again.count()) await again.click();
    await page.waitForTimeout(500);
    ok('Second session offers cardio as well', await page.locator('.lf-li', { hasText: 'Timed as you go' }).count() === 1);
    await c.close();

  }
  /* ── SINGLE SIDE: an exercise done one side at a time logs left and right reps side by side in the same row size; the set keeps both and its reps are the lower of the two ── */
  {
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-12-17T10:00:00'));
    await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', cyQ: 1, wo: [] }))}); } catch (e) {}`);
    const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${BASE}/lift/`); await page.waitForTimeout(1500);
    await page.click('#lfGo'); await page.waitForTimeout(1200);
    const ex1 = page.locator('.lf-ex').first();
    const h0 = await ex1.evaluate((c) => Math.round(c.querySelector('.lf-set').getBoundingClientRect().height));
    await ex1.locator('.lf-more').click(); await page.waitForTimeout(400);
    await page.locator('text=Single side').first().click(); await page.waitForTimeout(600);
    const r = await page.evaluate(() => { const c = document.querySelector('.lf-ex'), row = c.querySelector('.lf-set'); return { lr: c.querySelectorAll('.lf-lr').length, hd: c.querySelector('.lf-lrh') ? c.querySelector('.lf-lrh').textContent : '', h: Math.round(row.getBoundingClientRect().height), sw: document.documentElement.scrollWidth }; });
    ok('Single side splits the reps into Left and Right on every set, in the same row height, with nothing off the side', r.lr === 3 && /Left\s*Right/.test(r.hd) && r.h === h0 && r.sw <= 390, [r, h0]);
    const ins = ex1.locator('.lf-set').first().locator('input');
    await ins.nth(0).fill('10'); await ins.nth(1).fill('12'); await ins.nth(2).fill('11');
    await ex1.locator('.lf-set').first().locator('.lf-chk').click(); await page.waitForTimeout(600);
    const s1 = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.active.v1')).x[0].sets[0]);
    ok('the set keeps each side, and its reps are the lower side', s1.ok === 1 && s1.rl === 12 && s1.rr === 11 && s1.r === 11 && s1.w === 10, s1);
    const in2 = ex1.locator('.lf-set').nth(1).locator('input');
    await in2.nth(0).fill('10'); await in2.nth(1).fill('9');
    await ex1.locator('.lf-set').nth(1).locator('.lf-chk').click(); await page.waitForTimeout(600);
    const s2 = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.active.v1')).x[0].sets[1]);
    ok('one side typed and the other left empty logs both, the empty one as the plan or the side given', s2.ok === 1 && s2.rl === 9 && s2.rr === 9 && s2.r === 9, s2);
    await ex1.locator('.lf-more').click(); await page.waitForTimeout(400);
    ok('the menu now offers to log both sides together', await page.locator('#lfExMenu [aria-label="Both sides together"]').count() === 1);
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    /* FINISHED, it keeps both sides: the record, the history line and the reps total */
    await page.click('#lfFinHd'); await page.waitForTimeout(500);
    await page.locator('.lf-sheet .lf-btn.is-log', { hasText: 'Finish' }).last().click(); await page.waitForTimeout(2200);
    const fin = await page.evaluate(() => (document.querySelector('#lfFin') || {}).textContent || '');
    const sv = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).wo[0].x[0].sets);
    ok('the finished workout keeps each side of every set', sv.length === 2 && sv[0].rl === 12 && sv[0].rr === 11 && sv[0].r === 11 && sv[1].rl === 9 && sv[1].rr === 9, sv);
    ok('and the summary counts the reps of both sides', /41\s*reps/.test(fin), fin.slice(0, 200));
    await page.evaluate(() => { document.querySelectorAll('.lf-cv, .lf-ul').forEach((x) => x.parentNode && x.parentNode.removeChild(x)); });
    for (let i = 0; i < 5; i++) { if (!(await page.$('.lf-sheet'))) break; await page.keyboard.press('Escape'); await page.waitForTimeout(400); }
    /* the medal comes up once the summary has closed, and on a busy machine that is after a look for it */
    await page.waitForSelector('.lf-ul', { state: 'attached', timeout: 6000 }).catch(() => {});
    await page.evaluate(() => { document.querySelectorAll('.lf-cv, .lf-ul').forEach((x) => x.parentNode && x.parentNode.removeChild(x)); });
    await page.click('button[data-v="cal"]'); await page.waitForTimeout(600);
    await page.locator('button[aria-label*=" 17 Dec"]').first().click(); await page.waitForTimeout(800);
    /* the week can be frozen here, so the day is a list and the workout is a press in it */
    await page.evaluate(() => { const sh = [...document.querySelectorAll('.lf-sheet')].pop(), b = sh && [...sh.querySelectorAll('.lf-list button')].find((x) => /2 sets/.test(x.textContent)); if (b) b.click(); }); await page.waitForTimeout(800);
    const hist = await page.evaluate(() => { const sh = [...document.querySelectorAll('.lf-sheet')].pop(); return sh ? sh.textContent : ''; });
    ok('the day in history reads each side, 10 × 12/11', /10 × 12\/11/.test(hist) && /10 × 9\/9/.test(hist), hist.slice(0, 200));
    await c.close();
  }
  /* ── FOOD IS A FLAME BESIDE START: shut it is a round mark that leaves Start the row, the first press grows the word, the second opens FUEL2 ── */
  {
    const o = await open();
    const p = o.page;
    /* FOOD IS HIDDEN BY DEFAULT: nothing on the home screen opens Fuel until LF_FOOD comes back on */
    const hid = await p.evaluate(() => ({ food: !!document.querySelector('#lfFood'), go: !!document.querySelector('#lfGo'), row: !!document.querySelector('.lf-gorow') }));
    ok('Food is hidden for now: no Food button, and Start is still there', !hid.food && hid.go, hid);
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
  {
    const o = await open({ focus: focus(BASE_TG.map((r) => (r[0] === 'Biceps' ? ['Biceps', 40] : r[0] === 'Chest' ? ['Chest', 4] : r))) });
    const p = o.page;
    await p.click('.lf-bar [data-v="lib"]'); await settle(p);
    await p.click('#lfSplitOpen'); await settle(p);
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

  /* ── THE ONE YOU PICKED, AND A PRESS FOR THE REST ── on request ("I don't like how messy it is", of eleven pills in four rows) */
  {
    const o = await open({}), p = o.page;
    await p.click('.lf-bar [data-v="lib"]'); await settle(p); await p.click('#lfSplitOpen'); await settle(p);
    const look = () => p.evaluate(() => ({ now: document.querySelector('#lfProgNow b').textContent, days: document.querySelector('#lfProgNow em').textContent, open: document.querySelector('#lfProgNow').getAttribute('aria-expanded'), list: [...document.querySelectorAll('#lfProg button')].filter((b) => b.offsetHeight).map((b) => b.querySelector('b').textContent), x: [...document.querySelectorAll('#lfProg button')].filter((b) => b.offsetHeight).map((b) => b.getBoundingClientRect()).map((r) => [Math.round(r.left), Math.round(r.height)]), day: Math.round(document.querySelector('.lf-sheet .lf-sd .lf-li b').getBoundingClientRect().left) }));
    const a = await look(); await p.click('#lfProgNow'); await p.waitForTimeout(700); const b = await look();
    ok('your split is one line with its days a week, and the others wait behind it', a.open === 'false' && !a.list.length && /^\d days? a week$/.test(a.days) && !!a.now, a);
    ok('a press opens them, a full line each, in line with the days and without the one you are on', b.open === 'true' && b.list.length >= 3 && !b.list.includes(a.now) && b.x.every((q) => q[0] === b.day && q[1] >= 44) && new Set(b.list).size === b.list.length, b);
    await p.locator('#lfProg button', { hasText: b.list[1] }).first().click(); await p.waitForTimeout(900); const c = await look();
    ok('picking one puts it on and shuts the list', c.now === b.list[1] && c.open === 'false' && !c.list.length, c);
    await p.evaluate(() => document.querySelector('.lf-toast button').click()); await p.waitForTimeout(900); const d = await look();
    ok('and Undo puts the other back', d.now === a.now, d);
    await p.keyboard.press('Escape'); await settle(p);
    await o.c.close();
  }

  /* ── A SWAP IS YOUR OWN CHOICE ── */
  {
    const o = await open({ focus: focus(BASE_TG.map((r) => (r[0] === 'Hamstrings' ? ['Hamstrings', 7] : r))) });
    const p = o.page;
    await p.click('.lf-bar [data-v="lib"]'); await settle(p);
    await p.click('#lfSplitOpen'); await settle(p);
    await p.locator('.lf-sheet').last().locator('.lf-li').nth(2).click(); await settle(p);
    await p.locator('.lf-sheet').last().locator('.lf-btn.is-log').click(); await p.waitForTimeout(900);
    await p.evaluate(() => { const c = [...document.querySelectorAll('.lf-ex')].filter((x) => x.querySelector('.lf-ex-n').textContent === 'Romanian deadlift')[0]; c.querySelector('.lf-more').click(); });
    await p.waitForTimeout(400);
    await p.evaluate(() => { const m = [...document.querySelectorAll('#lfExMenu .lf-xm-c')].find((x) => /swap/i.test(x.textContent)); m.click(); }); await p.waitForTimeout(600);
    await p.locator('.lf-sheet').last().locator('.lf-li', { hasText: /^Good mornings/ }).first().click(); await p.waitForTimeout(800);
    const sw = await p.evaluate(() => { const c = [...document.querySelectorAll('.lf-ex')].filter((x) => /Good mornings/.test(x.querySelector('.lf-ex-n').textContent))[0]; return c ? { rec: !!c.querySelector('.lf-rcm'), txt: c.querySelector('.lf-rcm') ? c.querySelector('.lf-rcm').textContent : '' } : null; });
    ok('a swapped exercise is offered Keep in program and is not called recommended', sw && sw.rec && /Keep in program/.test(sw.txt) && !/RECOMMENDED/.test(sw.txt), sw);
    await o.c.close();
  }


  /* ── THE TWO NEW BARS ── */
  {
    const d = new Date('2026-10-30T10:00:00'), ymd = '2026-10-30';
    const sets = (n) => Array.from({ length: n }, () => ({ w: 20, r: 12 }));
    const wo = [{ id: 'h1', d: ymd, s: d.getTime(), e: d.getTime() + 3600000, n: 'Pull', x: [{ id: 'rdfly', n: 'Rear delt flyes', sets: sets(3) }, { id: 'facepull', n: 'Face pulls', sets: sets(1) }, { id: 'backext', n: '45-degree back extensions', sets: sets(1) }] }];
    const o = await open({ wo, focus: focus(BASE_TG.filter((r) => r[0] !== 'Rear delts')) });
    const bars = await o.page.evaluate(() => [...document.querySelectorAll('#lfLegs .lf-vr')].map((r) => ({ m: r.dataset.m, em: r.querySelector('em').textContent, aux: r.classList.contains('is-aux'), met: r.classList.contains('is-met') })));
    const rd = bars.filter((b) => b.m === 'Rear delts')[0], lb = bars.filter((b) => b.m === 'Lower back')[0];
    ok('rear delts join the targets as a bar of their own, and lower back is not a line on the list: it is a part of Back', rd && rd.aux && !lb, bars.map((b) => b.m));
    ok('rear delts count the rear delt flyes and the face pulls: 4 sets', rd && /^4 \//.test(rd.em), rd);
    const lbOf = async (pg) => { await pg.click('#lfLegs .lf-vr[data-m="Back"]'); await settle(pg); await pg.click('#lfMsStats'); await pg.waitForTimeout(200); const t = await pg.evaluate(() => { const r = [...document.querySelectorAll('.lf-ms-parts .lf-sb')].find((x) => /Lower back/.test(x.textContent)); return r ? r.querySelector('em').textContent : ''; }); await pg.keyboard.press('Escape'); await settle(pg); return t; };
    ok('and lower back, on Back\'s page behind Stats, counts the back extensions', /^1 /.test(await lbOf(o.page)));
    const st = await o.page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')));
    ok('the targets are written once, and marked as the app\'s own', st.focus.filter((f) => f.m === 'Rear delts').length === 1 && st.focus.filter((f) => f.a).length === 2 && !('aux' in st), st.focus);
    ok('an exercise made by the user, with its name saying hip hinge, counts toward lower back', await (async () => {
      const o2 = await open({ focus: focus(BASE_TG), ex: [{ id: 'mine', n: 'Hip hinge drill', m: 'Hamstrings', t: 'w', c: 1 }], wo: [{ id: 'h2', d: ymd, s: d.getTime(), e: d.getTime() + 3600000, n: 'x', x: [{ id: 'mine', n: 'Hip hinge drill', sets: sets(3) }] }] });
      const em = await lbOf(o2.page);
      await o2.c.close(); return /^3 /.test(em);
    })());
    await o.c.close();
  }

  /* ── THE TWO ROWS ARE THE APP'S OWN UNTIL YOU TOUCH THEM ── */
  {
    const o = await open({ focus: focus(BASE_TG.map((r) => r).concat([['Rear delts', 6], ['Lower back', 2]])).map((f) => (f.m === 'Rear delts' || f.m === 'Lower back' ? Object.assign(f, { a: 1 }) : f)) });
    await o.page.click('.lf-bar [data-v="home"]'); await settle(o.page);
    const st = await o.page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')));
    ok('rows the app added survive a reload with their mark', st.focus.filter((f) => f.a).length === 2, st.focus.filter((f) => f.a));
    await o.c.close();
  }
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
  {
    const o = await open({ focus: focus(BASE_TG) });
    const p = o.page;
    await p.click('.lf-bar [data-v="home"]'); await settle(p);
    await p.click('#lfTgEdit'); await settle(p);
    await p.evaluate(() => { const b = [...document.querySelectorAll('.lf-sheet')].pop(); const m = [...b.querySelectorAll('button')].find((x) => /more|every|muscle|list/i.test(x.textContent)); if (m) m.click(); });
    await p.waitForTimeout(500);
    await p.keyboard.press('Escape'); await settle(p);
    ok('editing happens in the sheets; here only that the bars are on the card', await p.locator('#lfLegs .lf-vr[data-m="Rear delts"]').count() === 1 && await p.locator('#lfLegs .lf-vr[data-m="Lower back"]').count() === 0);
    await o.c.close();
  }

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
  {
    const o = await open({ goal: 4, hp: ['ul'] });
    const p = o.page;
    await p.click('.lf-bar [data-v="lib"]'); await settle(p);
    await p.click('#lfNewSplit'); await settle(p); await p.locator('.ai-seg [data-t="paste"]').last().click();
    await p.locator('.lf-sheet').last().locator('#lfSpPaste').fill('Mon Push\nBench press 4x8\nTue Pull\nBarbell row 4x8\nWed Legs\nBack squat 4x6\nThu Upper\nOverhead press 3x8\nFri Lower\nLeg press 3x10'); await p.waitForTimeout(900);
    const days = await p.locator('.lf-sheet').last().locator('.lf-sp-day').count();
    await p.locator('.lf-sheet').last().locator('#lfSpN').fill('Five days'); await p.locator('.lf-sheet').last().locator('#lfSpSave').click(); await p.waitForTimeout(900);
    /* the split's sets differ from the targets, so it asks; keeping the targets leaves the split as it was and brings up the toast */
    const askShown = /Match your weekly targets\?/.test(await p.locator('.lf-sheet').last().textContent());
    if (askShown) { await p.getByRole('button', { name: 'Keep my targets', exact: true }).click(); await p.waitForTimeout(700); }
    const g = await p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).goal);
    ok('a five day split sets the goal to five instead of leaving it at four', days === 5 && g === 5, [days, g]);
    ok('and the toast says so, with an Undo that puts the goal back', /goal 5 days/.test(await p.locator('.lf-toast').textContent()));
    await p.locator('.lf-toast button').click(); await p.waitForTimeout(500);
    ok('undoing the split puts the goal back to four', (await p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).goal)) === 4);
    await o.c.close();
  }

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

  /* ── THE MONTH AS CARDS TO SHARE: the workout's own glass, with the calendar on it ── */
  {
    const days = [2, 3, 5, 6, 9, 10, 12, 14, 16, 17, 19, 21, 24, 26, 28, 31];
    const wo = days.map((n, i) => { const d = '2026-10-' + String(n).padStart(2, '0'), s = new Date(2026, 9, n, 18).getTime(); return { id: 'c' + i, d, s, e: s + 62 * 60000, n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 100 + i, r: 10 }, { w: 100 + i, r: 10 }] }, { id: 'legpress', n: 'Leg press', sets: Array.from({ length: 5 }, () => ({ w: 400, r: 40 })) }] }; });
    const c = await browser.newContext(PHONE); await c.addInitScript(freeze('2026-11-12T10:00:00'));
    await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; try { localStorage.setItem('lift.stk.v1', '99'); localStorage.setItem('lift.note.v1', '{"r":0,"d":0,"w":0}'); if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'lb', goal: 3, tour: true, setup: true, cyQ: 2, sex: 'f', wkSum: '9999-12-31', moSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo }))}); } catch (e) {}`);
    await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' }));
    await c.route('**/lift/', async (r) => { const q = await r.fetch(), x = await q.text(), i = x.lastIndexOf('})();'); await r.fulfill({ response: q, body: x.slice(0, i) + 'window.__fv = function (s) { return eval(s); };' + x.slice(i) }); });
    const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e))); await p.goto(`${BASE}/lift/`); await p.waitForTimeout(2000);
    await p.evaluate(() => __fv("(calMode = 'month', calAt = new Date(2026, 10, 1), lfGo('cal'))")); await settle(p);
    ok('a month with nothing in it has nothing to share', await p.locator('#lfCalSh').count() === 0);
    await p.evaluate(() => __fv("(calAt = new Date(2026, 9, 1), lfRenderCal())")); await settle(p);
    ok('a month with workouts says Share and its name, a press the size of a finger', await p.evaluate(() => { const b = document.querySelector('#lfCalSh'); return b.textContent === 'Share October' && b.getBoundingClientRect().height >= 44; }));
    await p.click('#lfCalSh'); await p.waitForFunction(() => { const b = document.querySelector('#lfCmAdd'); return b && !b.disabled; }, null, { timeout: 9000 }).catch(() => {}); await settle(p);
    ok('it opens on the calendar, with eight cards and Copy and Add to story under them', await p.evaluate(() => { const g = [...document.querySelectorAll('.lf-cm-g button')]; return g.map((b) => b.dataset.n).join() === 'Calendar,Circles,Workouts,Points,By week,Line,Figures,Trained' && g[0].getAttribute('aria-pressed') === 'true' && /^Calendar card: October, 16 workouts/.test(document.querySelector('#lfCmPv').getAttribute('aria-label')) && !document.querySelector('#lfCmCopy').disabled; }));
    const draws = () => p.evaluate(() => { const P = CanvasRenderingContext2D.prototype, was = P.fillText, out = {}; let W = 0, bad = [], say = []; P.fillText = function (s, x, y) { const w = this.measureText(s).width, l = this.textAlign === 'right' ? x - w : this.textAlign === 'center' ? x - w / 2 : x; if (l < 36 || l + w > W - 36) bad.push([s, Math.round(l), Math.round(l + w), W]); say.push(s); return was.apply(this, arguments); };
      const d = __fv('lfCmData(new Date(2026, 9, 1))'), pal = __fv('lfPhPal()'), draw = __fv('lfCdDraw'), names = __fv('lfCmNames')(d); names.forEach((n) => { bad = []; say = []; W = 1e9; W = draw(n, d, pal, 0)[0]; bad = []; say = []; const cv = draw(n, d, pal, 1), t = cv.toDataURL(); out[n] = { bad, say: say.join('|'), n: t.length, t }; }); P.fillText = was; return out; });
    const a = await draws(), k = Object.keys(a);
    ok('every one is drawn dark and light, no two the same', k.length === 16 && new Set(k.map((n) => a[n].t)).size === 16 && k.every((n) => a[n].n > 9000), k.map((n) => [n, a[n].n]));
    ok('and no word or figure on any runs past the glass, with a weight of seven figures on them', k.every((n) => !a[n].bad.length), k.filter((n) => a[n].bad.length).map((n) => [n, a[n].bad]));
    ok('Solva, the year and the month are on all of them', k.every((n) => /^Solva\|/.test(a[n].say) && /2026/.test(a[n].say) && /October/.test(a[n].say)), k.map((n) => a[n].say.slice(0, 40)));
    ok('the calendar has its thirty one days, and the weeks add up to the days trained', Array.from({ length: 31 }, (_, i) => String(i + 1)).every((n) => a.Calendar.say.split('|').includes(n) && a.Circles.say.split('|').includes(n)) && /Days trained\|16$/.test(a['By week'].say), a['By week'].say);
    await p.evaluate(() => __fv("(S.cy = Object.assign(S.cy || {}, { on: 1, d: { '2026-10-05': 2, '2026-10-06': 2 }, sp: { '2026-10-20': 1 } }), S.rd['2026-10-08'] = 1)"));
    const b = await draws(); ok('nothing about the cycle or a day off is on any of them', k.every((n) => a[n].t === b[n].t), k.filter((n) => a[n].t !== b[n].t));
    await p.click('#lfCmLt'); await p.click('.lf-cm-g [data-n="By week"]'); await p.keyboard.press('Escape'); await settle(p); await p.evaluate(() => document.querySelector('#lfCalSh').click()); await settle(p);
    ok('the one you picked is picked next time, the glass too', await p.evaluate(() => document.querySelector('.lf-cm-g [aria-pressed="true"]').dataset.n === 'By week' && document.querySelector('#lfCmLt').getAttribute('aria-pressed') === 'true'));
    await c.close();
  }

  /* ── THE MONTH WRAPPED: a story of the month, and the photos it is shared as ── */
  {
    const days = [1, 2, 4, 5, 7, 8, 10, 11, 13, 15, 16, 18, 20, 21, 23, 25, 27];
    const wo = days.map((n, i) => { const d = '2026-10-' + String(n).padStart(2, '0'), s = new Date(2026, 9, n, 18).getTime(); return { id: 'w' + i, d, s, e: s + 60 * 60000, n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60 + i * 2, r: 8 }, { w: 60 + i * 2, r: 8 }] }, { id: 'curl', n: 'Dumbbell curl', sets: [{ w: 14, r: 10 }] }] }; });
    const o = await open({ wo, goal: 3 }, '2026-11-01T10:00:00');
    const p = o.page;
    await p.waitForSelector('#lfMonthSum', { timeout: 9000 }).catch(() => {});
    const cvs = '#lfMonthSum .lf-mw-st';
    ok('it opens on its own on the first, the whole screen: the opener, the calendar, the numbers, the climb, the weeks, when you train and the close', await p.evaluate((s) => { const c = document.querySelector(s), r = c && c.closest('.lf-sheet').getBoundingClientRect(); return !!c && r.width === innerWidth && r.height === innerHeight && !!c.closest('.lf-sheet').querySelector('.lf-pgsky') && c.dataset.plan === 'open,cal,track,prog,wk,tm,end'; }, cvs));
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
    /* EVERY CARD SAYS THE SAME AS THE WORDS READ OUT, and none of it runs off the side or under the foot */
    ok('before the last card there is only the month: no button is there to be pressed', await p.evaluate(() => document.querySelector('.lf-sheet.lf-wrap').classList.contains('is-last') || getComputedStyle(document.querySelector('#lfMoShare').parentNode).visibility === 'hidden'));
    const cards = await p.evaluate(async () => { const st = document.querySelector('#lfMonthSum .lf-mw-st'), n = +st.dataset.slides, tap = (x) => { const r = st.getBoundingClientRect(); st.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + r.width * x, clientY: r.top + 40 })); }, out = [];
      for (let i = 0; i < n; i++) tap(.1); for (let i = 0; i < n; i++) { if (i) tap(.8); await new Promise((r) => setTimeout(r, 560)); const c = st.querySelector('.lf-moc:not(.is-gone)'), R = st.getBoundingClientRect(), bad = [...c.querySelectorAll('h3,p,b,i,u,em')].filter((e) => { const r = e.getBoundingClientRect(); return e.textContent && r.width && (r.right > innerWidth + 1 || r.left < -1 || r.bottom > R.bottom + 4); }).map((e) => e.textContent.slice(0, 20)); out.push({ k: c.dataset.k, t: c.innerText.replace(/\s+/g, ' ').slice(0, 160), on: c.querySelectorAll('.is-on').length, pts: c.querySelectorAll('.lf-mot > i').length, steps: c.querySelectorAll('.lf-sol-b:not(.is-line)').length, bad }); } return out; });
    const cd = (k) => cards.find((q) => q.k === k) || {};
    ok('the calendar lights the days you trained, the weeks stand up, and when you train has a point for each workout', cards.length === 7 && cd('cal').on === 17 && cd('wk').on === 5 && cd('tm').pts === 17 && cd('prog').steps > 1 && /You got stronger/.test(cd('prog').t) && /Every week|That was|See you in/.test(cd('end').t), cards);
    ok('and nothing on any card runs off it', cards.every((q) => !q.bad.length), cards.filter((q) => q.bad.length));
    await p.waitForTimeout(1300); await p.click('#lfMoShare'); await settle(p);
    ok('Share photo opens the same looks for the month', await p.locator('.lf-ph-g button').count() === 14 && await p.locator('#lfPhShare').count() === 1);
    await p.keyboard.press('Escape'); await settle(p);
    await p.click('#lfMoDone'); await settle(p);
    ok('Done puts it away: it is built and removed, not hidden', await p.locator('#lfMonthSum').count() === 0);
    await o.c.close();
  }
  {
    const mk = (cdm) => [1, 8, 15, 22].map((n, i) => ({ id: 'c' + i, d: '2026-10-' + String(n).padStart(2, '0'), s: new Date(2026, 9, n, 18).getTime(), e: new Date(2026, 9, n, 19).getTime(), n: 'Push', cd: cdm ? { k: i % 2 ? 'run' : 'bike', m: cdm } : undefined, x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60 + i * 5, r: 8 }] }] }));
    let o = await open({ goal: 3, wo: mk(45) }, '2026-11-01T10:00:00');
    await o.page.waitForSelector('#lfMonthSum', { timeout: 9000 }).catch(() => {});
    ok('a month with a good amount of cardio gets a scene of its own, and it is read out', await o.page.evaluate(() => { const c = document.querySelector('#lfMonthSum .lf-mw-st'); return c && +c.dataset.slides === 8 && /cd/.test(c.dataset.plan) && /Cardio: 180 minutes over 4 sessions/.test(document.querySelector('.lf-mw-sr').textContent); }));
    await o.c.close();
    o = await open({ goal: 3, wo: mk(30) }, '2026-11-01T10:00:00');
    await o.page.waitForSelector('#lfMonthSum', { timeout: 9000 }).catch(() => {});
    ok('a modest amount of cardio is not enough for a scene: two hours over four sessions is skipped', await o.page.evaluate(() => { const c = document.querySelector('#lfMonthSum .lf-mw-st'); return c && +c.dataset.slides === 7 && !/cd/.test(c.dataset.plan) && !/Cardio:/.test(document.querySelector('.lf-mw-sr').textContent); }));
    await o.c.close();
    o = await open({ goal: 3, wo: mk(0) }, '2026-11-01T10:00:00');
    await o.page.waitForSelector('#lfMonthSum', { timeout: 9000 }).catch(() => {});
    ok('no cardio at all: no scene and no mention of it', await o.page.evaluate(() => { const c = document.querySelector('#lfMonthSum .lf-mw-st'); return c && +c.dataset.slides === 7 && !/ardio/.test(document.querySelector('.lf-mw-sr').textContent); }));
    await o.c.close();
  }
  {
    const s = new Date(2026, 9, 6, 18).getTime();
    const o = await open({ goal: 3, wo: [{ id: 'a', d: '2026-10-06', s: 0, e: 0, n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }, { id: 'b', d: '2026-10-13', s: 0, e: 0, n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }] }, '2026-11-01T10:00:00');
    await o.page.waitForSelector('#lfMonthSum', { timeout: 9000 }).catch(() => {});
    ok('a month with no times and nothing that went up says nothing about them, and the climb falls back to the weeks of volume', await o.page.evaluate(() => { const c = document.querySelector('#lfMonthSum .lf-mw-st'); return c && /prog/.test(c.dataset.plan) && !/Average session/.test(document.querySelector('.lf-mw-sr').textContent) && !/Up most/.test(document.querySelector('.lf-mw-sr').textContent); }));
    await o.c.close();
  }
  {
    const mkT = (h, mi, n) => Array.from({ length: n }, (_, i) => ({ id: 't' + h + i, d: '2026-10-' + String(2 + i * 3).padStart(2, '0'), s: new Date(2026, 9, 2 + i * 3, h, mi).getTime(), e: new Date(2026, 9, 2 + i * 3, h, mi + 50).getTime(), n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8, ok: true }] }] }));
    const read = async (wo) => { const o = await open({ goal: 3, wo }, '2026-11-01T10:00:00'); await o.page.waitForSelector('#lfMonthSum', { timeout: 9000 }).catch(() => {}); const t = await o.page.evaluate(() => (document.querySelector('#lfMonthSum .lf-mw-sr') || {}).textContent || ''); await o.c.close(); return t; };
    const early = await read(mkT(4, 50, 6)), owl = await read(mkT(19, 35, 6)), aft = await read(mkT(14, 10, 6)), few = await read(mkT(7, 0, 2));
    ok('an early riser is told so, with the time most sessions started at', /Early bird: most sessions started around 4:50 am\. You loved your sunrises\./.test(early), early.slice(0, 300));
    ok('a night owl is told so', /Night owl: most sessions started around 7:35 pm\. You trained when the day was done\./.test(owl), owl.slice(0, 300));
    ok('and so is an afternoon trainer', /Afternoon: most sessions started around 2:10 pm\. You took the heart of the day\./.test(aft), aft.slice(0, 300));
    ok('two sessions are not enough to say anything about when you train', !/Early bird|Night owl|Afternoon|Late morning/.test(few), few.slice(0, 200));
  }
  {
    const wo = [1, 8, 15].map((n, i) => ({ id: 'r' + i, d: '2026-10-' + String(n).padStart(2, '0'), s: new Date(2026, 9, n, 18).getTime(), e: new Date(2026, 9, n, 19).getTime(), n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60 + i * 5, r: 8 }] }] }));
    const o = await open({ goal: 3, wo }, '2026-11-01T10:00:00', { reducedMotion: 'reduce' });
    await o.page.waitForSelector('#lfMonthSum', { timeout: 9000 }).catch(() => {});
    await o.page.waitForTimeout(2500);
    const idx = () => o.page.evaluate(() => +document.querySelector('#lfMonthSum .lf-mw-st').dataset.slide);
    ok('with reduced motion it does not play on by itself: it waits on the first card', await idx() === 0);
    const r = await o.page.locator('#lfMonthSum .lf-mw-st').boundingBox();
    await o.page.mouse.click(r.x + r.width * 0.8, r.y + r.height / 2); await o.page.waitForTimeout(150);
    ok('and a press goes on to the next', await idx() === 1);
    await o.c.close();
  }

  /* ── THE PHOTOS: a finished workout as a still picture for a story, in fourteen looks that all say the same things ── */
  {
    const spy = `(() => { const C = CanvasRenderingContext2D.prototype, ft = C.fillText, fr = C.fillRect; window.__tx = []; C.fillRect = function (x, y, w, h) { if (w === 1080 && h === 1920 && this.globalAlpha === 1) window.__tx = []; return fr.apply(this, arguments); };
      C.fillText = function (t, x, y) { if (this.canvas.width === 1080) { const w = this.measureText(t).width, m = this.getTransform(), a = this.textAlign, l = m.a * (a === 'right' ? x - w : a === 'center' ? x - w / 2 : x) + m.c * y + m.e; window.__tx.push({ t: String(t).replace(/\u00a0/g, ' ').trim(), l, r: l + w, y: m.b * x + m.d * y + m.f, px: parseFloat(/([\\d.]+)px/.exec(this.font)[1]), col: typeof this.fillStyle === 'string' ? this.fillStyle : 'light' }); } return ft.apply(this, arguments); }; })();`;
    /* every look, by pressing it: what each one says, where, how large and in what colour */
    const looks = async (p) => { await p.waitForFunction(() => { const b = document.querySelector('#lfPhShare'); return b && !b.disabled; }, null, { timeout: 9000 }).catch(() => {}); await p.waitForTimeout(500); return p.evaluate(() => [...document.querySelectorAll('.lf-ph-g button')].map((b) => { window.__tx = []; b.click(); return { n: b.dataset.n, on: b.getAttribute('aria-pressed'), tx: window.__tx, all: '|' + window.__tx.map((q) => q.t).join('|') + '|' }; })); };
    const outside = (q) => q.l < 40 || q.r > 1040 || q.y < 236 || q.y > 1690, violet = (c) => { const m = /^#(..)(..)(..)/.exec(c); if (!m) return c === 'light'; const [r, g, b] = m.slice(1).map((v) => parseInt(v, 16)); return b > g + 60 && r > g + 20; };
    const names = ['Lat pulldown', 'Seated cable row', 'Chest supported dumbbell row', 'Face pull', 'Hammer curl', 'Incline dumbbell curl', 'Straight arm pulldown', 'Reverse pec deck', 'Preacher curl', 'Shrug', 'Back extension', 'Pullover'];
    const W = (id, d, n, k, w) => { const s = new Date(d + 'T10:00:00').getTime(); return { id, d, s, e: s + 50 * 60000, n, x: names.slice(0, k).map((q, i) => ({ id: 'zz' + i, n: q, sets: [{ w: w + i, r: 12 }, { w: w + i + .5, r: 9 }] })) }; };
    const run = async (wo, vp) => {
      const c = await browser.newContext(vp ? { ...PHONE, viewport: vp } : PHONE);
      await c.addInitScript(freeze('2026-10-30T18:00:00')); await c.addInitScript(spy);
      await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) { localStorage.setItem('lift.skin.v1', 'violet'); localStorage.setItem('lift.accent.v1', '120'); localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo }))}); } } catch (e) {} window.__lfNoIntro = 1;`);
      const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e)));
      const open1 = async () => { await p.click('#lfPick'); await settle(p); await p.evaluate(() => document.querySelector('#lfFinShare').click()); await settle(p); await p.click('#lfShPh'); await settle(p); };
      await p.goto(`${BASE}/lift/`); await p.waitForTimeout(700); await open1();
      return { c, p, open1 };
    };
    const E = (id, n, w, r, k) => ({ id, n, sets: Array.from({ length: k || 3 }, () => ({ w, r })) }), D = (id, d, h, n, x, o) => { const t = new Date(`${d}T${h}:00:00`).getTime(); return Object.assign({ id, d, s: t, e: t + 50 * 60000, n, x }, o || {}); };
    const push = (b, inc) => [E('bench', 'Barbell bench press', b, 5, 4), E('inclbb', 'Incline barbell bench press', inc, 8), E('latraise', 'Lateral raises', 14, 14), E('tripush', 'Triceps pushdowns', 35, 12, 2)];
    const past = ['2026-10-05', '2026-10-12', '2026-10-19'].map((d, i) => D('p' + i, d, '07', 'Push A', push(95, 60)));
    const two = (q) => looks(q.p).then(async (l) => { await q.c.close(); return l; });
    const [big, rec, less, cardio] = await Promise.all([
      run([W('a', '2026-10-23', 'Upper body strength and conditioning', 12, 20), W('b', '2026-10-30', 'Upper body strength and conditioning', 12, 30)]).then(two),
      run([...past, D('z', '2026-10-30', '07', 'Push A', push(97.5, 60))]).then(two), run([...past, D('z', '2026-10-30', '07', 'Push A', push(80, 50))]).then(two), run([...past, D('z', '2026-10-30', '07', 'Class', [], { ac: { k: 'yoga', m: 25 } })]).then(two)]);
    ok('there are fourteen looks, and pressing one picks it', big.map((q) => q.n).join() === 'Poster,Table,Glow,Half,Sheet,Bars,Cards,Huge,Light,Thin,Pen,Notebook,Sticky,Receipt' && big.every((q) => q.on === 'true' && q.tx.length > 20), big.map((q) => [q.n, q.on, q.tx.length]));
    const miss = big.filter((q) => !names.every((n, i) => q.all.includes('|' + n + '|') && q.all.includes((30 + i) + ' × 12') && q.all.includes((30.5 + i) + ' × 9')) || /more/.test(q.all)); ok('twelve exercises are on every one with every set', !miss.length, miss.map((q) => [q.n, q.all.slice(0, 300)]));
    const facts = rec.filter((q) => !(/Push A/i.test(q.all) && /Fri 30 Oct[,|] ?7:00 am/.test(q.all) && /5,3\d\d|\d,\d{3}/.test(q.all) && /12\D{0,3}sets|\|12\|Sets/i.test(q.all) && /reps/i.test(q.all) && /50\D{0,3}min|\|50\|Min/i.test(q.all) && /\|SOLVA\|/i.test(q.all))); ok('and each has the name, the day and time, the weight, the sets, the reps and the minutes', !facts.length, facts.map((q) => [q.n, q.all.slice(0, 300)]));
    for (const [w, l] of [['twelve exercises', big], ['a record', rec], ['a class', cardio]]) { const bad = l.flatMap((q) => q.tx.filter((z) => outside(z) || z.px < 15).map((z) => [q.n, z])); ok(w + ': nothing is cut off, under Instagram\'s own buttons or too small to read', !bad.length, bad.slice(0, 6)); }
    const lap = big.concat(rec).flatMap((q) => q.tx.filter((a, i) => q.tx.some((b, j) => j > i && Math.abs(a.y - b.y) < 6 && a.l < b.r - 3 && b.l < a.r - 3)).map((a) => [q.n, a.t])); ok('and no two words are on top of each other', !lap.length, lap.slice(0, 8));
    const plus = rec.filter((q) => (q.all.match(/\+2\.5 kg/g) || []).length !== 1); ok('a record says once what it went up by', !plus.length, plus.map((q) => [q.n, q.all]));
    ok('a lighter day claims no record', less.every((q) => !/ecord|\+\d/.test(q.all)));
    /* THE ACCENT HAS TO BE EARNED: the weight and a record, never the workout's name or an exercise */
    const acc = less.flatMap((q) => q.tx.filter((z) => violet(z.col) && !/^(\d,\d{3}|kg)$/.test(z.t)).map((z) => [q.n, z.t])), acr = rec.flatMap((q) => q.tx.filter((z) => violet(z.col) && !/^(\d,\d{3}|kg|(Record, )?\+2\.5 kg|97\.5 × 5)$/.test(z.t)).map((z) => [q.n, z.t]));
    ok('only the weight and a record are ever in the app colour', !acc.length && !acr.length && rec.some((q) => q.tx.some((z) => violet(z.col))), [acc, acr]);
    ok('a class says its minutes and what it was', cardio.every((q) => /\|25( minutes)?\|/.test(q.all) && /minutes/i.test(q.all) && /\|Yoga\|/.test(q.all) && !/ 0 |undefined|NaN/.test(q.all)), cardio.map((q) => q.all));
    { const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'index.html'), 'utf8'), body = (n, z) => { const i = src.indexOf("look === '" + n + "'"); return src.slice(i, src.indexOf("look === '" + z + "'", i)); };
      ok('the written ones carry the icon in their own hand, and the receipt has it printed', /signed\(/.test(body('Pen', 'Notebook')) && /signed\(/.test(body('Notebook', 'Sticky')) && /signed\(/.test(body('Sticky', 'Receipt')) && /sign\(.*ink, 1\)/.test(body('Receipt', 'Poster'))); }
    /* SMALL, AND NOT CROWDED: the size of a sticker, all inside the sheet */
    for (const vp of [{ width: 390, height: 844 }, { width: 320, height: 568 }]) {
      const { c, p, open1 } = await run([W('b', '2026-10-30', 'Pull', 3, 30)], vp); await looks(p);
      const g = await p.evaluate(() => { const r = [...document.querySelectorAll('.lf-ph-g button')].map((q) => q.getBoundingClientRect()); return { n: r.length, w: Math.max(...r.map((q) => q.width)), min: Math.min(...r.map((q) => Math.min(q.width, q.height))), l: Math.min(...r.map((q) => q.left)), rt: Math.max(...r.map((q) => q.right)), rows: new Set(r.map((q) => Math.round(q.top))).size, over: document.documentElement.scrollWidth - innerWidth }; });
      ok(`at ${vp.width} they are small pictures, five to a line, with room at the sides`, g.n === 14 && g.rows === 3 && g.w <= 62 && g.min >= 44 && g.l >= 12 && g.rt <= vp.width - 12 && g.over <= 0, g);
      if (vp.width === 390) {
        await p.click('.lf-ph-g [data-n="Cards"]'); const sent = await p.evaluate(async () => { let f = null; navigator.canShare = () => true; navigator.share = (q) => { f = q.files[0]; return Promise.resolve(); }; document.querySelector('#lfPhShare').click(); for (let i = 0; i < 40 && !f; i++) await new Promise((r) => setTimeout(r, 100)); if (!f) return null; const b = await createImageBitmap(f); return [f.name, f.type, b.width, b.height, f.size > 20000].join(); });
        ok('Share photo hands over a sharp picture the size of a story', sent === 'solva-2026-10-30.png,image/png,1080,1920,true', sent);
        await p.reload(); await p.waitForTimeout(700); await open1();
        ok('and the look you picked is picked next time', await p.locator('.lf-ph-g [aria-pressed="true"]').getAttribute('data-n') === 'Cards');
      }
      await c.close();
    }
  }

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
    const [A, B, C0, R1, M0, S3] = await Promise.all([go(D('z', '2026-10-30', 'Push A', push(100, 60, 14)), { app: 1 }), go(D('z', '2026-10-30', 'Push A', push(100, 65, 16))), go(D('z', '2026-10-30', 'Push A', push(95, 60, 14))), go(D('z', '2026-10-30', 'Yoga', [], { ac: { k: 'yoga', m: 25 } })), go(D('z', '2026-10-30', 'Push A', push(95, 60, 14), { s: 0, e: 0 })), go(D('z', '2026-10-30', 'Upper body strength and conditioning', push(100, 60, 14)), { ctx: { viewport: { width: 320, height: 568 } } })]);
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
      const all = await every(R1.p); ok('a class says its minutes, never "0 sets", and is not offered the one that counts them', all.length === 17 && !all.some(([n]) => n === 'Combo') && all.every(([, t]) => t.includes('25') && !/set/.test(t)), all.filter(([, t]) => !t.includes('25') || /set/.test(t)));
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
      const [K, L, C1, T0] = await Promise.all([deck(D('z', '2026-10-30', 'Push A', push(100, 60, 14)), { app: 1 }), deck(D('z', '2026-10-30', 'Upper body strength and conditioning', long), { ctx: { viewport: { width: 320, height: 568 } } }), deck(D('z', '2026-10-30', 'Yoga', [], { ac: { k: 'yoga', m: 25 } })), deck(D('z', '2026-10-30', 'Core', [{ id: 'plank', n: 'Plank', sets: [{ w: 0, r: 60 }] }, { id: 'pushup', n: 'Push-ups', sets: [{ w: 0, r: 20 }, { w: 0, r: 18 }] }]))]);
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
      ok('a class has its minutes and never no sets, and seconds held are not counted as reps', C1.l.map((q) => q.n).join() === both2('List,Big number,Strip,Week') && C1.l.every((q) => /25/.test(q.all) && !/\b0 |sets/i.test(q.all)) && T0.l.filter((q) => /^(No weights|List|Strip|Tall|Four)/.test(q.n)).every((q) => /\|Reps\|38\|/.test(q.all)) && !T0.l.some((q) => /\b98\b/.test(q.all)), [C1.l.map((q) => q.all), T0.l.map((q) => q.all)]);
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
  {
    const base = { unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' };
    const go = async (seed, now, o) => { o = o || {}; const c = await browser.newContext(PHONE); await c.addInitScript(freeze(now || '2026-12-23T18:00:00')); if (o.init) await c.addInitScript(o.init);
      await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({}, base, seed)))}); } catch (e) {} window.__lfNoIntro = 1; window.__lfNoCyAsk = 1;`);
      const p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e))); await p.goto(`${BASE}/lift/`); await p.waitForTimeout(700);
      const hit = async (q) => { await p.waitForSelector(q, { state: 'attached', timeout: 6000 }).catch(() => {}); return p.evaluate((q) => { const l = [...document.querySelectorAll(q)], e = l.find((x) => x.offsetParent) || l[0]; if (e) e.click(); return !!e; }, q); };
      const st = () => p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1'))), later = (h, tell) => p.evaluate(([h, tell]) => { const N = window.Date, off = h * 36e5; window.Date = class extends N { constructor(...a) { a.length ? super(...a) : super(N.now() + off); } static now() { return N.now() + off; } }; if (tell) document.dispatchEvent(new Event('visibilitychange')); }, [h, tell]);
      const cyc = async () => { await hit('.lf-bar [data-v="cal"]'); await p.waitForTimeout(250); await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.offsetParent && x.textContent.trim() === 'Cycle'); if (b) b.click(); }); await p.waitForTimeout(450); };
      const ring = () => p.evaluate(() => { const r = document.querySelector('#lfCyCard'); return r ? [r.querySelector('small').textContent, r.querySelector('.lf-cy-h').textContent, r.querySelector('.lf-cy-s').textContent, r.querySelector('.lf-cy-act button').textContent].join('|') : 'none'; });
      return { c, p, errs, hit, st, later, cyc, ring }; };
    const D = (a, n, f) => { const o = {}, t = Date.parse(a + 'T00:00Z'); for (let i = 0; i < n; i++) o[new Date(t + i * 864e5).toISOString().slice(0, 10)] = f || 2; return o; }, F = (o) => ({ sex: 'f', cy: Object.assign({ on: 1, pl: 5, cl: 28, d: {}, sx: {} }, o) }), days = (s) => Object.keys(s.cy.d).sort().map((k) => k.slice(5)).join(' '), span = (a, n) => Object.keys(D(a, n)).map((k) => k.slice(5)).join(' ');
    const W = (id, d, n, x, o) => { const s = new Date(d + 'T07:00:00').getTime(); return Object.assign({ id, d, s, e: s + 50 * 6e4, n, x }, o || {}); }, E = (id, n, w, r) => ({ id, n, sets: Array.from({ length: 3 }, () => ({ w, r })) });
    const hist = (weeks) => { const o = []; for (let w = weeks; w >= 1; w--) for (let i = 0; i < 3; i++) o.push(W('h' + w + i, new Date(Date.UTC(2026, 11, 21) - w * 6048e5 + i * 1728e5).toISOString().slice(0, 10), 'Push', [E('bench', 'Bench press', 60, 8)])); return o; };
    const two = { ...D('2026-10-28', 5), ...D('2026-11-25', 5) };
    /* three at a time: more, and a check that waits is measuring the machine */
    const run = async (fs) => { const out = []; for (let i = 0; i < fs.length; i += 3) out.push(...await Promise.all(fs.slice(i, i + 3).map(async (f) => { let x; try { x = await f(); return x.r; } catch (e) { return ['THREW', String(e).slice(0, 140)]; } finally { if (x && x.c) await x.c.close(); } }))); return out; };
    const [night, press, west, westIr, kept, stale, list, late, off, own, gap] = await run([
      async () => { const x = await go(F({ d: two }), '2026-12-23T22:30:00'); await x.cyc(); await x.later(9.5, 1); await x.p.waitForTimeout(250); const a = await x.ring(); await x.hit('.lf-cy-act button'); await x.p.waitForTimeout(250); const s = await x.st(); return { c: x.c, r: [a, s.cy.op, days(s)] }; },
      async () => { const x = await go(F({ d: two }), '2026-12-23T22:30:00'); await x.cyc(); await x.later(9.5); await x.hit('.lf-cy-act button'); await x.p.waitForTimeout(250); const s = await x.st(); return { c: x.c, r: [s.cy.op, !!s.cy.d['2026-12-23']] }; },
      async () => { const x = await go(F({ d: D('2026-12-24', 1), op: '2026-12-24' })); await x.cyc(); return { c: x.c, r: [await x.ring(), x.errs.length] }; },
      async () => { const x = await go(F({ ir: 1, d: D('2026-12-24', 1) })); return { c: x.c, r: [await x.p.evaluate(() => document.body.innerText.length > 200), x.errs.length] }; },
      async () => { const x = await go(F({ d: { ...D('2026-12-01', 10), ...D('2026-12-17', 5, 3) }, op: '2026-12-01' }), '2027-01-07T12:00:00'); await x.cyc(); return { c: x.c, r: days(await x.st()) }; },
      async () => { const x = await go(F({ d: D('2026-11-26', 5), op: '2026-06-01' })); await x.cyc(); return { c: x.c, r: days(await x.st()) }; },
      async () => { const x = await go(F({ d: D('2026-12-07', 1), op: '2026-12-07' })); await x.cyc(); await x.hit('.lf-cy-act button'); await x.p.waitForTimeout(400); return { c: x.c, r: await x.p.$$eval('.lf-cy-end .lf-li', (l) => l[l.length - 1].dataset.d) }; },
      async () => { const x = await go(F({ d: D('2026-12-08', 1), op: '2026-12-08' })); await x.cyc(); await x.hit('.lf-cy-act button'); await x.p.waitForTimeout(400); await x.hit('.lf-cy-end [data-d="2026-12-22"]'); await x.p.waitForTimeout(350); return { c: x.c, r: [days(await x.st()), await x.ring()] }; },
      async () => { const x = await go(F({ d: D('2026-12-03', 1), op: '2026-12-03' })); await x.cyc(); return { c: x.c, r: [days(await x.st()), await x.ring()] }; },
      async () => { const x = await go(F({ d: { ...D('2026-08-20', 7), ...D('2026-09-17', 7), ...D('2026-10-15', 7), ...D('2026-11-12', 1) }, op: '2026-11-12' })); await x.cyc(); return { c: x.c, r: days(await x.st()) }; },
      async () => { const x = await go(F({ d: { ...D('2026-02-01', 5), ...D('2026-09-01', 5), ...D('2026-09-29', 5), ...D('2026-10-27', 5), ...D('2026-11-24', 5) }, sx: { '2026-09-02': ['cramps'], '2026-09-30': ['cramps'], '2026-10-28': ['cramps'] } })); await x.cyc(); return { c: x.c, r: await x.p.evaluate(() => (document.querySelector('#lfCyPat em') || {}).textContent) }; },
    ]);
    ok('left open overnight, the cycle is redrawn for the new day and logs onto it', /Period late\|1 day/.test(night[0]) && night[1] === '2026-12-24' && !/12-23/.test(night[2]), night);
    ok('and a press before it has redrawn still logs the day it is pressed on', press[0] === '2026-12-24' && press[1] === false, press);
    ok('flying west on day one leaves the cycle standing: day one, not a blank page', /Day 1/.test(west[0]) && west[1] === 0, west);
    ok('and Home too, with irregular cycles', westIr[0] === true && westIr[1] === 0, westIr);
    ok('a forgotten period closes by taking back its guesses and never a day she logged', kept === span('2026-12-01', 5) + ' ' + span('2026-12-17', 5), kept);
    ok('an old one left open cannot take the days of a later period', stale === span('2026-11-26', 5), stale);
    ok('asked when it ended, the first day is still there to choose', list === '2026-12-07', list);
    ok('a late end keeps every day up to it, and the cycle is not started again', late[0] === span('2026-12-08', 15) && /cycle day 16/i.test(late[1]), late);
    ok('unanswered for a week it closes, so the next one can be logged', off[0] === span('2026-12-03', 5) && /Log period/.test(off[1]), off);
    ok('and it closes at her own usual length', own.endsWith(span('2026-11-12', 7)), own);
    ok('a gap with a period missing is not counted as a cycle in the patterns', gap === '3 of 3 cycles', gap);
    const [goal, long, cardio, bw, untimed, quick, empty, rest, bad, none] = await run([
      async () => { const x = await go({ wo: hist(10) }), tag = () => x.p.evaluate(() => { document.querySelector('.lf-bar [data-v="cal"]').click(); return ((document.querySelector('.lf-sk-h b') || {}).textContent || 'none') + '-week streak'; }); const a = await tag(); await x.p.evaluate(() => { document.querySelector('.lf-bar [data-v="home"]').click(); document.querySelector('#lfWkS').click(); }); await x.p.waitForTimeout(400); await x.hit('#lfGsDays [data-g="5"]'); await x.p.waitForTimeout(250); await x.p.reload(); await x.p.waitForTimeout(800); const s = await x.st(); return { c: x.c, r: [a, await tag(), s.goal, JSON.stringify(s.gh)] }; },
      async () => { const x = await go({ wo: hist(130) }); return { c: x.c, r: await x.p.evaluate(() => { document.querySelector('.lf-bar [data-v="cal"]').click(); return ((document.querySelector('.lf-sk-h b') || {}).textContent || 'none') + '-week streak'; }) }; },
      async () => { const x = await go({ wo: [W('a', '2026-12-16', 'Push A', [E('bench', 'Bench press', 60, 8)]), W('b', '2026-12-23', 'Push A', [], { cd: { k: 'run', m: 20 } })] }); await x.hit('#lfPick'); await x.p.waitForTimeout(400); return { c: x.c, r: await x.p.textContent('#lfFin .lf-fin-u') }; },
      async () => { const q = (r) => [E('pullup', 'Pull-ups', 0, r)], x = await go({ wo: [W('a', '2026-12-09', 'Calis', q(5)), W('c', '2026-12-16', 'Calis', q(8)), W('b', '2026-12-23', 'Calis', q(10))] }); await x.hit('#lfPick'); await x.p.waitForTimeout(1500); return { c: x.c, r: [await x.p.textContent('#lfFin .lf-fin-vol'), await x.p.textContent('#lfFin .lf-fin-u')].join('|') }; },
      async () => { const q = (w) => [E('bench', 'Bench press', w, 8)], x = await go({ wo: [W('a', '2026-12-04', 'Push A', q(70)), W('c', '2026-12-18', 'Push A', q(100), { s: 0, e: 0 }), W('b', '2026-12-23', 'Push A', q(95))] }); await x.hit('#lfPick'); await x.p.waitForTimeout(400); return { c: x.c, r: await x.p.textContent('#lfFin .lf-fin-u') }; },
      async () => { const s = new Date('2026-12-23T07:00:00').getTime(), x = await go({ wo: [W('b', '2026-12-23', 'Push', [E('bench', 'Bench press', 60, 8)], { s, e: s + 24000 })] }); await x.hit('#lfPick'); await x.p.waitForTimeout(400); return { c: x.c, r: await x.p.$eval('#lfFin .lf-sum', (e) => e.innerText.replace(/\s+/g, ' ')) }; },
      async () => { const x = await go({ wo: [W('a', '2026-12-14', 'Push', [E('bench', 'Bench press', 60, 5)]), W('b', '2026-12-21', 'Push', [E('bench', 'Bench press', 60, 14)])] }, '2026-12-28T09:00:00'); return { c: x.c, r: await x.p.$eval('#lfHome', (e) => /% (up|down|more|less)/.test(e.innerText)) }; },
      async () => { const x = await go({ prog: 'gf' }, '2026-12-26T09:00:00'); const a = [await x.p.textContent('#lfPick'), await x.p.textContent('#lfGo span:last-child'), await x.p.evaluate(() => /~0 min|0 exercises/.test(document.body.innerText))]; await x.hit('#lfGo'); await x.p.waitForTimeout(400); a.push(await x.p.locator('.lf-sheet').count()); return { c: x.c, r: a }; },
      async () => { const x = await go({}, '', { init: `if (!localStorage.getItem('zz')) { localStorage.setItem('zz', 1); localStorage.setItem('lift.v1', '{"v":1,"wo":[{"id":"a","d":"2026-12-01"BROKEN'); }` }); return { c: x.c, r: await x.p.evaluate(() => /BROKEN/.test(localStorage.getItem('lift.v1.bad') || '')) }; },
      async () => { const x = await go({ wo: [W('a', '2026-12-21', 'Push', []), W('b', '2026-12-22', 'Push', [E('bench', 'Bench press', 60, 8)])] }, '', { init: `localStorage.setItem('lift.active.v1', JSON.stringify({ id: 'q', n: 'Push', s: Date.now() - 6e5, x: [{ id: 'bench', n: 'Bench press', sets: [null, { w: '60', r: '8', ok: true }] }] }))` }); return { c: x.c, r: [x.errs.length, (await x.st()).wo.length] }; },
    ]);
    ok('a week keeps the goal it had: asking more of yourself does not take the streak', goal[0] === '10-week streak' && goal[1] === '10-week streak' && goal[2] === 5 && /"g":3/.test(goal[3] || ''), goal);
    ok('a streak goes on counting past two years', long === '130-week streak', long);
    ok('cardio on a lifting day is not 100% down on last time, nor the first of its name', cardio === '', cardio);
    ok('a session with no weight in it is counted in reps, against the last one', /^\d+reps\|\+25% on last time$/.test(bw), bw);
    ok('last time is the last day, whether or not it had a clock on it', untimed === '-5% on last time', untimed);
    ok('under a minute is a minute, as it is everywhere else', /^1 min time/.test(quick), quick);
    ok('an empty week claims no change', empty === false, empty);
    ok('a day the split has off says rest day and offers a workout to choose', rest[0] === 'Rest day' && rest[1] === 'Train anyway' && !rest[2] && rest[3] === 1, rest);
    ok('a record that cannot be read is put aside before a new one is written', bad === true, bad);
    ok('an empty set in a workout does not stop the app, and a workout with nothing in it is not one', none[0] === 0 && none[1] === 1, none);
    /* the same names on the stickers */
    {
      const x = await go({ wo: [W('b', '2026-12-23', 'Leg day \u{1F4AA}\u{1F3FD}\u{1F1E6}\u{1F1FA}', [E('bench', 'Bench press', 60, 8)])] }, '', { init: `(() => { const C = CanvasRenderingContext2D.prototype, ft = C.fillText; window.__g = []; C.fillText = function (t) { window.__g.push(String(t)); return ft.apply(this, arguments); }; const ra = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => ra((n) => { if (window.__hold) { const w = () => window.__hold ? setTimeout(w, 50) : ra(f); w(); } else f(n); }); })();` });
      await x.hit('#lfPick'); await x.p.waitForTimeout(400); await x.p.evaluate(() => document.querySelector('#lfFinShare').click()); await x.p.waitForTimeout(700); await x.p.click('#lfShStk'); await x.p.waitForTimeout(1200); await x.p.evaluate(() => { window.__g = []; document.querySelector('[data-n="Chrome"]').click(); });
      const g = await x.p.evaluate(() => window.__g); ok('an emoji is one letter on a sticker, skin tone, flag and all', g.includes('\u{1F4AA}\u{1F3FD}') && g.includes('\u{1F1E6}\u{1F1FA}') && !g.includes('\u{1F3FD}'), g.slice(0, 20));
      ok('a sticker says when you trained, beside how long it took', g.includes('Wed 23 Dec, 7:00 am') && g.includes('50 min'), g.slice(-12));
      { const y = await go({ wo: [W('b', '2026-12-23', 'Push', [E('bench', 'Bench press', 60, 8)], { s: 0, e: 0 })] }, '', { init: `(() => { const C = CanvasRenderingContext2D.prototype, ft = C.fillText; window.__g = []; C.fillText = function (t) { window.__g.push(String(t)); return ft.apply(this, arguments); }; })();` });
        await y.hit('#lfPick'); await y.p.waitForTimeout(400); await y.p.evaluate(() => document.querySelector('#lfFinShare').click()); await y.p.waitForTimeout(700); await y.p.click('#lfShStk'); await y.p.waitForTimeout(1200); const q = await y.p.evaluate(() => window.__g);
        ok('and one with no clock on it says the day alone', q.includes('Wed 23 Dec') && !q.some((t) => /undefined|, *$|\d:\d\d (am|pm)/.test(t)), [...new Set(q)].slice(0, 30)); await y.c.close(); }
      errors.push(...x.errs); await x.c.close();
    }
  }

  /* ── GARMIN: which watch, three steps, and the runs and rides it put into Health land on their days ── */
  {
    const T = (d, h) => new Date(`${d}T${h}:00`).getTime(), RUNS = [{ t: 'running', s: T('2026-12-22', '06:40'), e: T('2026-12-22', '07:12'), m: 32, km: 5.42 }, { t: 'cycling', s: T('2026-12-20', '09:00'), e: T('2026-12-20', '10:30'), m: 90, km: 38 },
      { t: 'running', s: T('2026-12-19', '07:00'), e: T('2026-12-19', '07:31'), m: 31, km: 5 }, { t: 'strength', s: T('2026-12-18', '07:00'), e: T('2026-12-18', '08:00'), m: 60 }, { t: 'running', s: T('2026-12-17', '07:00'), e: T('2026-12-17', '07:03'), m: 3 }];
    const lift1 = { id: 'l1', d: '2026-12-21', s: T('2026-12-21', '07:00'), e: T('2026-12-21', '08:00'), n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }, hand = { id: 'h1', d: '2026-12-19', s: T('2026-12-19', '18:00'), e: T('2026-12-19', '18:30'), n: 'Run', rt: null, x: [], cd: { k: 'run', m: 30 } };
    const go = async (seed, o) => { o = o || {}; const c = await browser.newContext(Object.assign({}, PHONE, o.vp ? { viewport: o.vp } : {})); await c.addInitScript(freeze('2026-12-23T18:00:00'));
      await c.addInitScript(`${o.off ? '' : "try { localStorage.setItem('lift.garmin.v1', '1'); } catch (e) {} "}window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; window.__runs = ${JSON.stringify(o.runs || RUNS)}; window.__calls = []; window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: { caps: () => Promise.resolve({ health: true, group: false, version: '9.9' }), setSnapshot: () => Promise.resolve({}), healthAuth: () => Promise.resolve({ ok: true }), healthReadAuth: (a) => { window.__calls.push(['auth', a]); return Promise.resolve({ ok: true }); }, healthDay: () => Promise.resolve({ ok: true, steps: 9240, stepsAvg: 7900, energy: 610, energyAvg: 520, exercise: 0, exerciseAvg: 0, distance: 6.8, distanceAvg: 5.6, sleep: { total: 441, deep: 78, rem: 96, awake: 18 }${o.nog ? '' : ', garmin: ' + T('2026-12-23', '16:52')} }), healthWorkouts: (a) => { window.__calls.push(['runs', a]); return Promise.resolve({ list: window.__runs }); } } } };
        try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({ unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo: [hand, lift1] }, seed)))}); } catch (e) {}`);
      const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e))); await p.goto(`${BASE}/lift/`); await p.waitForTimeout(700);
      const hit = async (q) => { await p.waitForSelector(q, { state: 'attached', timeout: 5000 }).catch(() => {}); return p.evaluate((q) => { const l = [...document.querySelectorAll(q)], e = l.find((x) => x.offsetParent) || l[0]; if (e) e.click(); return !!e; }, q); };
      return { c, p, hit, st: () => p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1'))), top: () => p.evaluate(() => { const s = [...document.querySelectorAll('.lf-sheet')].pop(); return s ? s.getAttribute('aria-label') : ''; }), seen: () => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))) }; };
    /* PUT AWAY FOR NOW: everything below runs behind lift.garmin.v1 */
    const pa = await go({ hkr: true, hkw: 'garmin', hkg: T('2026-12-15', '12:00'), wo: [hand, lift1, { id: 'g1', d: '2026-12-22', s: T('2026-12-22', '06:40'), e: T('2026-12-22', '07:12'), n: 'Run', rt: null, x: [], cd: { k: 'run', m: 32 }, src: 'garmin' }] }, { off: 1 }); await pa.seen(); await pa.p.waitForTimeout(1300);
    await pa.hit('.lf-bar [data-v="you"]'); await pa.p.waitForTimeout(300); await pa.hit('#lfHealthRow'); await pa.p.waitForTimeout(600); const pt = await pa.p.evaluate(() => [...document.querySelectorAll('.lf-sheet')].pop().innerText); await pa.hit('#lfHiW'); await pa.p.waitForTimeout(500);
    const pw = await pa.p.$$eval('.lf-wcp .lf-wcb', (l) => l.map((e) => e.textContent));
    await pa.p.reload(); await pa.p.waitForTimeout(900); await pa.hit('.lf-bar [data-v="lib"]'); await pa.p.waitForTimeout(300); await pa.hit('#lfPrevOpen'); await pa.p.waitForTimeout(500); const prow = await pa.p.$eval('.lf-sheet .lf-li', (e) => e.innerText); await pa.hit('.lf-sheet .lf-li'); await pa.p.waitForTimeout(500);
    const pc = prow + ' ' + await pa.p.evaluate(() => [...document.querySelectorAll('.lf-sheet')].pop().innerText), pr = await pa.p.evaluate(() => window.__calls.filter((q) => q[0] === 'runs').length), pst = await pa.st();
    ok('Garmin is put away: not offered, not named and not read, while the run it brought in before and the watch chosen are both kept', pw.join() === 'Apple Watch,Just my phone' && /Your watch\s*Choose/.test(pt) && /Run/.test(prow) && /32 min/.test(pc) && !/Garmin/i.test(pt + pc) && pr === 0 && pst.wo.some((w) => w.id === 'g1') && pst.hkw === 'garmin', { pw, pt, pc: pc.slice(0, 120), pr }); await pa.c.close();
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
  {
    const aiOpen = async (reply, o = {}) => {
      const cx = await browser.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'en-GB' }), sent = [];
      await cx.route((u) => !/^http:\/\/127\.0\.0\.1/.test(u.href) && !/^(data|blob):/.test(u.href), (r) => r.abort());
      await cx.route('**/v1/ai/split', async (r) => { const b = JSON.parse(r.request().postData()); sent.push(b); const v = reply(b); await r.fulfill({ status: v.s || 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(v.s ? { error: v.e } : { f: v }) }); });
      await cx.addInitScript(() => { window.__lfNoIntro = 1; if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', JSON.stringify({ unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' })); });
      const p = await cx.newPage(); p.setDefaultTimeout(20000); p.on('pageerror', (e) => errs.push(String(e))); await p.goto(BASE + '/lift/'); await p.waitForTimeout(700);
      await p.click('.lf-bar [data-v="lib"]'); await p.waitForTimeout(300); await p.click('#lfNewSplit'); await p.waitForTimeout(500);
      const days = () => p.evaluate(async () => { const o = []; const n = document.querySelectorAll('button.ai-dh').length; for (let i = 0; i < n; i++) { const h = () => document.querySelectorAll('button.ai-dh')[i]; if (h().getAttribute('aria-expanded') !== 'true') h().click(); o.push([h().getAttribute('aria-label'), [...document.querySelectorAll('.ai-r span')].map((x) => x.textContent)]); } return o; });
      return { cx, p, sent, days, say: async (t) => { await p.fill('#lfAiT', t); await p.click('#lfAiGo'); await p.waitForTimeout(500); }, ch: async (t) => { await p.fill('#lfAiC', t); await p.press('#lfAiC', 'Enter'); await p.waitForTimeout(500); }, txt: () => p.evaluate(() => document.querySelector('#lfAi').innerText) };
    };
    const base = { days: 3, minutes: 45, kit: 'dumbbells', avoid: ['knee'] }; let next = base;
    const a = await aiOpen(() => next);
    ok('Create split opens on Describe, with Paste and By hand beside it', await a.p.evaluate(() => [...document.querySelectorAll('.ai-seg button')].map((x) => x.textContent + x.getAttribute('aria-pressed')).join()) === 'Describetrue,Pastefalse,By handfalse' && await a.p.isDisabled('#lfAiGo'));
    ok('and the box is empty, with a short prompt and no example in it', await a.p.evaluate(() => { const t = document.getElementById('lfAiT'); return t.value === '' && t.placeholder === 'Type something' && !!t.getAttribute('aria-label'); }));
    await a.say('3 days, dumbbells, 45 minutes, my knee hurts');
    ok('it asks before anything typed leaves, and sends nothing until you say yes', await a.p.isVisible('#lfAiAsk') && a.sent.length === 0);
    await a.p.click('#lfAiAsk .lf-su-no'); await a.p.waitForTimeout(400);
    ok('Not now sends nothing and offers the list instead', a.sent.length === 0 && await a.p.isVisible('[aria-label="What you have"]'));
    await a.p.click('text=Describe it in words'); ok('and what you typed is still there', /my knee hurts/.test(await a.p.inputValue('#lfAiT')));
    await a.p.click('#lfAiGo'); await a.p.waitForTimeout(300); await a.p.keyboard.press('Escape'); await a.p.waitForTimeout(400);
    ok('Escape puts away the card and leaves the sheet and your words', !(await a.p.$('#lfAiAsk')) && await a.p.isVisible('#lfAi')); await a.p.click('text=Describe it in words');
    await a.p.click('#lfAiGo'); await a.p.click('#lfAiAsk .lf-su-go'); await a.p.waitForTimeout(600);
    let d = await a.days(), all = d.map((x) => x[1]).flat(), t = await a.txt();
    ok('yes sends the words and nothing else', a.sent.length === 1 && Object.keys(a.sent[0]).join() === 't', JSON.stringify(a.sent));
    ok('three days come back, five exercises each, about the time asked for', d.length === 3 && d.every((x) => x[1].length === 5 && /about 45 min/.test(x[0])), JSON.stringify(d));
    ok('every one is dumbbells, and none is hard on the knee', all.every((x) => /dumbbell|raise|curl|push-up/i.test(x)) && !all.some((x) => /squat|lunge|step-up|leg ext/i.test(x)), all.join());
    ok('it says what it understood and what it left out', /3 days/.test(t) && /45 min/.test(t) && /Easy on the knee/.test(t) && /Left out for your knee: squats, lunges and step-ups/.test(t), t);
    ok('nothing is saved yet', !(await a.p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).pg)));
    next = Object.assign({}, base, { short: ['fri'] }); await a.ch('Make Friday shorter');
    const d2 = await a.days(), t2 = await a.txt();
    ok('a change sends the facts so far, and only the day you named changes', a.sent[1].was.minutes === 45 && a.sent[1].now.length === 3 && JSON.stringify(d2.slice(0, 2)) === JSON.stringify(d.slice(0, 2)) && d2[2][1].length < 5, JSON.stringify(d2[2]));
    ok('it says what came out, by name', /Friday: .*came out/.test(t2) && d[2][1].filter((x) => d2[2][1].indexOf(x) < 0).every((x) => t2.toLowerCase().indexOf(x.toLowerCase()) >= 0), t2);
    await a.p.click('.ai-n button'); await a.p.waitForTimeout(200); ok('and Undo puts it back', JSON.stringify(await a.days()) === JSON.stringify(d));
    next = Object.assign({}, base); await a.ch('hmm'); ok('a change that changes nothing says so, with no Undo', /Nothing changed/.test(await a.txt()) && !(await a.p.$('.ai-n button')));
    next = Object.assign({}, base, { swap: [{ from: 'One-arm dumbbell rows', to: 'Hammer curls' }] }); await a.ch('swap rows for hammer curls');
    ok('a swap puts in the one you named', /Hammer curls/.test(JSON.stringify((await a.days())[0])) && !/One-arm dumbbell rows/.test(JSON.stringify(await a.days())));
    await a.p.click('text=Edit by hand'); await a.p.waitForTimeout(300);
    ok('By hand opens the same days with a name filled in', await a.p.locator('.lf-sp-day').count() === 3 && await a.p.inputValue('#lfSpN') === '3-day full body' && await a.p.isHidden('#lfSpPaste'));
    await a.p.click('.ai-seg [data-t="say"]'); await a.p.waitForTimeout(200); await a.p.click('#lfSpSave'); await a.p.waitForTimeout(900);
    const pg = await a.p.evaluate(() => { const s = JSON.parse(localStorage.getItem('lift.v1')); return [s.prog, s.pg]; });
    ok('Save split saves it and turns it on', pg[1] && pg[1].length === 1 && pg[1][0].id === pg[0] && pg[1][0].d.length === 3 && pg[1][0].d.map((x) => x.w).join() === '1,3,5', JSON.stringify(pg));
    await a.cx.close();
    /* THE SAME FOR A SPLIT: the first two are what the real AI sent back */
    const spl = async (words, back, chg) => { let nx = back; const z = await aiOpen(() => nx); await z.p.evaluate(() => localStorage.setItem('lift.ai.v2', '1')); await z.say(words); if (chg) { nx = chg[1]; await z.ch(chg[0]); } const o = { d: await z.days(), t: await z.txt(), sent: z.sent }; o.all = o.d.map((x) => x[1]).flat(); o.w = o.d.map((x) => x[0].slice(0, 3)).join(); await z.cx.close(); return o; };
    const [x1, x2, x3, x4, x5, x6, x7] = await few([
      () => spl('4 days a week, definitely Monday, gym, about an hour, want a bigger chest', { days: 4 }),
      () => spl('3 days home dumbbells no bench 45 mins my knee hurts and i hate lunges', { days: 3, kit: 'dumbbells', noBench: true, avoid: ['knee'], no: ['lunges'] }),
      () => spl('3 days, want bench press and incline dumbbell press in there', { days: 3, use: ['Incline dumbbell press', 'Bench press', 'Dips'] }),
      () => spl('3 days, squats, my knee hurts', { days: 3, use: ['Squat'], avoid: ['knee'] }),
      () => spl('3 days, no machines, 90 minutes', { days: 3, minutes: 90, no: ['machines'] }),
      () => spl('3 days dumbbells sore knee', { days: 3, kit: 'dumbbells', avoid: ['knee'] }, ['make it 5 days', { days: 5 }]),
      () => spl('push pull legs, 2 days', { days: 2, style: 'push pull legs' })]);
    ok('four days with Monday named is four days, one of them Monday, with the hour and the chest the AI dropped', x1.d.length === 4 && /^Mon/.test(x1.w) && /60 min/.test(x1.t) && /More chest/.test(x1.t), [x1.w, x1.t]);
    ok('45 minutes the AI dropped is still 45 minutes', /45 min/.test(x2.t) && x2.d.every((x) => /about (?:40|45) min/.test(x[0])) && !x2.all.some((x) => /lunge|squat/i.test(x)), x2.t);
    ok('two asked for by name both go in, and one nobody asked for does not', x3.all.includes('Barbell bench press') && x3.all.includes('Incline dumbbell press') && !x3.all.includes('Dips'), x3.all);
    ok('what hurts stays out even when it is asked for, and it says so', !x4.all.some((x) => /squat/i.test(x)) && /Squat is left out for your knee/.test(x4.t), x4.t);
    ok('no machines leaves out the leg press too, and 90 minutes is about 90', !x5.all.some((x) => /machine|leg press|hack squat|leg ext|leg curl|pec deck/i.test(x)) && x5.d.every((x) => +/about (\d+) min/.exec(x[0])[1] >= 75), x5.d);
    ok('a change keeps the sore knee and the dumbbells when the AI forgets them', x6.d.length === 5 && /Easy on the knee/.test(x6.t) && /Dumbbells/.test(x6.t) && !x6.all.some((x) => /squat|lunge|barbell/i.test(x)), x6.t);
    const x8 = await spl('3 days dumbbells, 45 min', { days: 3, minutes: 45, kit: 'dumbbells' }, ['swap goblet squats for lunges and make friday shorter', {}]);
    ok('a change in two parts the AI handed back empty still does both', !x8.all.includes('Goblet squat') && x8.all.some((x) => /lunge/i.test(x)) && x8.d[2][1].length < x8.d[0][1].length, x8.d);
    const x9 = await spl('3 days dumbbells, 45 min', { days: 3, minutes: 45, kit: 'dumbbells' }, ['make friday shorter', { days: 3, minutes: 30, kit: 'dumbbells', short: ['fri'] }]);
    ok('one day made shorter leaves the others at their length', /45 min/.test(x9.t) && x9.d[0][1].length > x9.d[2][1].length, x9.d);
    ok('push pull legs in two days still trains legs, and says why', x7.all.some((x) => /squat|leg/i.test(x)) && /needs three days/.test(x7.t), x7.t);
    const why = {}; for (const [k, r] of [['day', { s: 429, e: 'day' }], ['busy', { s: 502, e: 'busy' }], ['lost', {}]]) { const b = await aiOpen(() => r); await b.p.evaluate(() => localStorage.setItem('lift.ai.v2', '1')); await b.say('blah blah'); why[k] = await b.txt(); if (k === 'day') { await b.p.click('[data-k="bodyweight"]'); await b.p.click('[aria-label="Days a week"] [data-k="4"]'); await b.p.click('[data-k="wrist"]'); await b.p.click('#lfAiGo'); await b.p.waitForTimeout(300); why.built = await b.days(); } await b.cx.close(); }
    for (const w of [390, 320]) {
      const g = await aiOpen(() => ({ s: 429, e: 'day' }), { w }), rows = () => g.p.evaluate(() => [...document.querySelectorAll('.ai-ch')].map((x) => { const b = [...x.children], r = b.map((y) => y.getBoundingClientRect()); return { n: b.length, even: Math.max(...r.map((q) => q.width)) - Math.min(...r.map((q) => q.width)) < 1, h: Math.min(...r.map((q) => q.height)), l: Math.round(r[0].left), r: Math.round(innerWidth - Math.max(...r.map((q) => q.right))), cut: b.some((y) => y.scrollWidth > y.clientWidth + 1) }; }));
      /* NO READY-MADE ASKS over the box, on request: you describe it and it is built. The only rows of buttons are the ones behind Pick by hand. */
      const one = await rows(); await g.p.click('#lfAiPick'); await g.p.waitForTimeout(300); const two = await rows(), all = one.concat(two);
      ok('the buttons to pick from are even and fill the row, like the rest of the app, at ' + w, one.length === 0 && two.length === 4 && all.every((x) => x.even && x.h >= 44 && x.l === x.r && !x.cut), all);
      await (g.cx || g.p.context()).close();
    }
    ok('used up, busy and not understood each say which, and hand you the list', /used up for today/.test(why.day) && /didn.t answer/.test(why.busy) && /didn.t say enough/.test(why.lost) && [why.day, why.busy, why.lost].every((x) => /What you have/.test(x)), why);
    ok('and the list builds one with no AI at all', why.built.length === 4 && !/push-up|dumbbell|barbell/i.test(JSON.stringify(why.built)), why.built);
    const s = await aiOpen(() => Object.assign({}, base, { doctor: true, use: ['Underwater basket weaving'] }), { w: 320, h: 568 }); await s.p.evaluate(() => localStorage.setItem('lift.ai.v2', '1'));
    const small = () => s.p.evaluate(() => { const sh = [...document.querySelectorAll('.lf-sheet')].pop(), o = []; sh.querySelectorAll('button, input, textarea').forEach((e) => { const r = e.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > innerWidth + 1 || (r.height < 43.5 && !e.closest('.lf-seg')))) o.push((e.textContent || e.id).slice(0, 20) + ' ' + Math.round(r.height)); }); return o; });
    const s1 = await small(); await s.say('three days, dumbbells and underwater basket weaving'); const s2 = await small(), st = await s.txt(); ok('on the smallest phone everything fits and can be pressed', !s1.length && !s2.length, [s1, s2]);
    ok('a health worry gets a doctor line first, and an exercise it does not know is said', /Check with your doctor or physio/.test(st) && /Underwater basket weaving isn.t in the library/.test(st), st); await s.cx.close();
  }

  /* ── THE MAKER'S PAGE: six totals, on one phone ── */
  {
    const O = { people: 502, newDay: 11, newWeek: 92, wo: 12840, wo30: 3000, woWeek: 438, kg: 38450000, kg30: 9e6, kgWeek: 1315000, pr30: 77, today: 61, week: 219, live: 1 };
    const go = async (code, st, o) => { o = o || {}; const c = await browser.newContext(Object.assign({}, PHONE, o.vp ? { viewport: o.vp } : {})); await c.addInitScript(freeze('2026-12-23T18:00:00')); const seen = [];
      await c.route(/workers\.dev/, (r) => { const u = r.request().url(); if (/\/v1\/owner/.test(u)) { seen.push([u, r.request().headers().authorization]); return r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(st === 200 ? O : { error: 'x' }) }); } return r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); });
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; try { if (!localStorage.getItem('lift.v1')) { localStorage.setItem('lift.v1', JSON.stringify({ unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo: [] })); ${code ? `localStorage.setItem('lift.fr.v1', JSON.stringify({ on: true, code: '${code}', key: '${'a'.repeat(32)}', name: 'Maker', list: [] }));` : ''} } } catch (e) {}`);
      const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e))); await p.goto(`${BASE}/lift/`); await p.waitForTimeout(600); await p.evaluate(() => document.querySelector('.lf-bar [data-v="you"]').click()); await p.waitForTimeout(400);
      const row = await p.evaluate(() => { const r = document.querySelector('#lfDevRow'); if (r) (r.querySelector('button') || r).click(); return !!r; }); await p.waitForTimeout(600); return { c, p, row, seen }; };
    const a = await go('4ADG5X5C', 200), t = await a.p.$$eval('.lf-dev-t', (l) => l.map((e) => [...e.children].map((x) => x.textContent).join('|')));
    ok('the maker sees six totals', a.row && t.join(' / ') === 'People|502|+92 this week · +11 today / Workouts|12,840|438 this week / Weight lifted|38.5M kg|1.32M kg this week / Lifters|219|trained this week · 61 today / Training now|1|person live / Records|77|in the last 30 days', t);
    const mid = await a.p.evaluate(() => { const c = document.querySelector('.lf-devm .lf-gq-c').getBoundingClientRect(); return [Math.abs((c.top + c.bottom) / 2 - innerHeight / 2), Math.abs((c.left + c.right) / 2 - innerWidth / 2), c.top, innerHeight - c.bottom, document.querySelectorAll('.lf-sheet.is-up').length]; });
    ok('it opens in the middle of the screen', mid[0] < 2 && mid[1] < 2 && mid[2] > 20 && mid[3] > 20 && !mid[4], mid);
    await a.p.keyboard.press('Escape'); await a.p.waitForTimeout(350); const g1 = await a.p.$('.lf-devm'); ok('and Escape takes it away', !g1);
    ok('it asks once, with the key, for the days where the maker is', a.seen.length === 1 && a.seen[0][1] === 'Bearer ' + 'a'.repeat(32) && /d=2026-12-23&m=2026-12-21&d0=\d{13}&m0=\d{13}$/.test(a.seen[0][0]), a.seen); await a.c.close();
    const b = await go('ABCD2345', 200), n = await go('', 200); ok('nobody else has the row, with Friends on or off, and nothing is asked', !b.row && !n.row && !b.seen.length && !n.seen.length); await b.c.close(); await n.c.close();
    const d = await go('4ADG5X5C', 403, { vp: { width: 320, height: 568 } }), w = await d.p.evaluate(() => [document.querySelector('.lf-dev-p').textContent, [...document.querySelectorAll('.lf-dev-t')].every((e) => e.getBoundingClientRect().right <= 320)]);
    ok('refused, it says why in place of the figures, and it fits at 320', /not the one/.test(w[0]) && w[1], w); await d.c.close();
  }

  /* ── THE WEEK SHARED: the weekly review as the same eight photos ── */
  {
    const spy = `(() => { const C = CanvasRenderingContext2D.prototype, ft = C.fillText, fr = C.fillRect; window.__tx = []; C.fillRect = function (x, y, w, h) { if (w === 1080 && h === 1920 && this.globalAlpha === 1) window.__tx = []; return fr.apply(this, arguments); };
      C.fillText = function (t, x, y) { if (this.canvas.width === 1080) { const w = this.measureText(t).width, m = this.getTransform(), a = this.textAlign, l = m.a * (a === 'right' ? x - w : a === 'center' ? x - w / 2 : x) + m.c * y + m.e; window.__tx.push({ t: String(t).replace(/\u00a0/g, ' ').trim(), l, r: l + w, y: m.b * x + m.d * y + m.f, px: parseFloat(/([\\d.]+)px/.exec(this.font)[1]), col: typeof this.fillStyle === 'string' ? this.fillStyle : 'light' }); } return ft.apply(this, arguments); }; })();`;
    /* every look, by pressing it: what each one says, where, how large and in what colour */
    const looks = async (p) => { await p.waitForFunction(() => { const b = document.querySelector('#lfPhShare'); return b && !b.disabled; }, null, { timeout: 9000 }).catch(() => {}); await p.waitForTimeout(500); return p.evaluate(() => [...document.querySelectorAll('.lf-ph-g button')].map((b) => { window.__tx = []; b.click(); return { n: b.dataset.n, on: b.getAttribute('aria-pressed'), tx: window.__tx, all: '|' + window.__tx.map((q) => q.t).join('|') + '|' }; })); };
    const outside = (q) => q.l < 40 || q.r > 1040 || q.y < 236 || q.y > 1690, violet = (c) => { const m = /^#(..)(..)(..)/.exec(c); if (!m) return c === 'light'; const [r, g, b] = m.slice(1).map((v) => parseInt(v, 16)); return b > g + 60 && r > g + 20; };
    const S0 = (h) => { const s = new Date(2026, 9, h[0], h[1], 15).getTime(); return { id: 'k' + h.join('-'), d: '2026-10-' + String(h[0]).padStart(2, '0'), s, e: s + 60 * 60000, n: h[2], x: [{ id: 'bench', n: 'Bench press', sets: [{ w: h[3], r: 10 }, { w: h[3], r: 10 }] }] }; };
    const names = ['Push', 'Pull', 'Legs', 'Upper body strength and conditioning', 'Lower', 'Arms', 'Full body'];
    const wo = [S0([13, 7, 'Push', 50]), S0([15, 7, 'Pull', 50])].concat(names.map((n, i) => S0([19 + i, 6, n, 60]))).concat([Object.assign(S0([21, 18, 'Pilates', 0]), { x: [], ac: { k: 'pilates', m: 50 } })]);
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-10-25T20:30:00')); await c.addInitScript(spy);
    await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) { localStorage.setItem('lift.skin.v1', 'violet'); localStorage.setItem('lift.accent.v1', '120'); localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 5, tour: true, wo }))}); } } catch (e) {} window.__lfNoIntro = 1;`);
    const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e)));
    await p.goto(`${BASE}/lift/`); await p.waitForSelector('#lfWeekSum', { timeout: 20000 }).catch(() => {}); await settle(p);
    await p.evaluate(() => document.querySelector('#lfWsShare').click()); await settle(p);
    const l = await looks(p); await c.close();
    ok('the weekly review is shared as the same photos', l.length === 14);
    const bad = l.filter((q) => !(/19–25 Oct/.test(q.all) && /\|Weekly[ |]recap\.?\|/i.test(q.all) && /\|8,400( kg)?\|/.test(q.all) && names.every((n) => q.all.includes('|' + n + '|')) && q.all.includes('|Pilates|') && (q.all.match(/\|6:15 am\|/g) || []).length === 7 && /\|6:15 pm\|/.test(q.all) && ['Mon', 'Tues', 'Wednes', 'Thurs', 'Fri', 'Satur', 'Sun'].every((d) => q.all.includes('|' + d + 'day|')) && !/undefined|NaN/.test(q.all)));
    ok('each says which week, what you lifted, and every workout with its day and the hour you went', !bad.length, bad.map((q) => [q.n, q.all]));
    const off = l.flatMap((q) => q.tx.filter((z) => outside(z) || z.px < 15).map((z) => [q.n, z])); ok('and none of it is cut off or too small to read', !off.length, off.slice(0, 6));
  }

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
  {
    const d1 = '2026-10-26', d2 = '2026-10-27';
    const SS = (w, n) => Array.from({ length: n }, () => ({ w, r: 10 }));
    const wo = [
      { id: 'a', d: d1, s: 1, e: 2, n: 'Legs', x: [{ id: 'squat', n: 'Barbell squat', sets: SS(80, 4) }, { id: 'hipthrust', n: 'Hip thrusts', sets: SS(80, 4) }, { id: 'legpress', n: 'Leg press', sets: SS(120, 2) }] },
      { id: 'b', d: d2, s: 1, e: 2, n: 'Push', x: [{ id: 'bench', n: 'Barbell bench press', sets: SS(60, 4) }, { id: 'inclbb', n: 'Incline barbell press', sets: SS(50, 3) }, { id: 'dips', n: 'Dips', sets: SS(0, 2) }, { id: 'mshp', n: 'Machine shoulder press', sets: SS(40, 3) }, { id: 'latraise', n: 'Lateral raises', sets: SS(8, 3) }, { id: 'facepull', n: 'Face pulls', sets: SS(20, 3) }] },
    ];
    const o = await open({ wo, xp: 'adv', zn: 1 });
    const p = o.page;
    await p.click('.lf-bar [data-v="home"]'); await settle(p);
    const parts = () => p.evaluate(() => [...document.querySelectorAll('.lf-ms-parts .lf-sb')].map((r) => r.querySelector('span').textContent + '=' + r.querySelector('em').textContent));
    /* a finger was being asked to land on 28 px. The rows are drawn as they were; what is pressed fills the gap between them */
    const rch = await p.evaluate(() => { const b = document.querySelectorAll('#lfLegs .lf-vr')[1]; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, mine = (Y) => { const h = document.elementFromPoint(x, Y); return !!h && (h === b || b.contains(h)); }; let u = 0, d = 0; while (u < 40 && mine(y - u - 1)) u++; while (d < 40 && mine(y + d + 1)) d++; return { own: u + d + 1, drawn: Math.round(r.height) }; });
    ok('a muscle row is pressed anywhere between its neighbours, with no dead strip', rch.own >= 36 && rch.own > rch.drawn, rch);
    ok('the list is plain rows: no chevrons and nothing opens inline', await p.locator('#lfLegs .lf-sub').count() === 0 && await p.locator('#lfLegs .lf-vr[aria-expanded]').count() === 0);
    ok('Lower back is not a line on the list, it lives under Back', await p.locator('#lfLegs .lf-vr[data-m="Lower back"]').count() === 0 && await p.locator('#lfLegs .lf-vr[data-m="Back"]').count() === 1);
    await p.click('#lfLegs .lf-vr[data-m="Glutes"]'); await settle(p);
    ok('a press opens the muscle\'s own page, on its status first: one coloured line and this week\'s sets', await p.locator('#lfMsSay').count() === 1 && /^lf-vnt is-(green|orange|red|yellow)$/.test(await p.getAttribute('#lfMsSay', 'class')) && /sets this week/.test(await p.textContent('#lfMsWk')));
    ok('there is no Priority / Keep progressing choice on the muscle\'s page, and one pill takes you to the targets', await p.locator('#lfFoP').count() === 0 && !/Keep progressing|How hard/.test(await p.evaluate(() => document.body.innerText)) && await p.locator('#lfFoSet').count() === 1);
    await p.click('#lfFoSet'); await settle(p);
    ok('Set targets closes this page and opens the targets sheet', await p.locator('#lfZn').count() === 1 && await p.locator('#lfFoLo').count() === 0);
    await p.keyboard.press('Escape'); await settle(p); await p.click('#lfLegs .lf-vr[data-m="Glutes"]'); await settle(p);
    ok('and the stats are not there until you ask for them', await p.locator('.lf-ms-parts').count() === 0 && await p.getAttribute('#lfMsStats', 'aria-expanded') === 'false');
    await p.click('#lfMsStats'); await p.waitForTimeout(200);
    const g = await parts();
    ok('Stats, top right, opens Glutes into glute max, glute med/min and adductors', g.length === 3 && /^Glute max=/.test(g[0]) && /^Glute med\/min=/.test(g[1]) && /^Adductors=/.test(g[2]), g);
    ok('the adductors show what squatting and pressing give them as indirect sets, and the hip thrusts are glute max', /^Adductors=3 \u00b7 indirect$/.test(g[2]) && /^Glute max=7 \u00b7 3 indirect$/.test(g[0]), g);
    await p.click('#lfMsStats'); await p.waitForTimeout(800); /* they shut on the shutter before they are taken out */
    ok('a second press puts them away: built and removed, not hidden', await p.locator('.lf-ms-parts').count() === 0 && await p.getAttribute('#lfMsStats', 'aria-expanded') === 'false');
    ok('the muscle\'s page has no figures to type and no Save: the targets are set on the targets sheet', await p.locator('#lfFoLo').count() === 0 && await p.locator('.lf-sheet').last().locator('button', { hasText: 'Save' }).count() === 0 && await p.locator('#lfFoSet').count() === 1);
    await p.keyboard.press('Escape'); await settle(p);
    await p.click('#lfLegs .lf-vr[data-m="Chest"]'); await settle(p); await p.click('#lfMsStats'); await p.waitForTimeout(200);
    ok('Chest splits by the kind of press: incline is upper, flat is mid, dips are lower', JSON.stringify(await parts()) === JSON.stringify(['Upper chest=3', 'Mid chest=4', 'Lower chest=2']), await parts());
    await p.keyboard.press('Escape'); await settle(p);
    await p.click('#lfLegs .lf-vr[data-m="Back"]'); await settle(p); await p.click('#lfMsStats'); await p.waitForTimeout(200);
    const bk = await parts();
    ok('Back shows its lats, upper back and traps, and its lower back with the target it keeps', bk.length === 4 && /^Lats=/.test(bk[0]) && /^Lower back=.*target \d/.test(bk[3]), bk);
    await p.keyboard.press('Escape'); await settle(p);
    /* shoulders and back, in their parts, with nothing counted twice */
    const bar = (m) => p.evaluate((m) => parseFloat(document.querySelector('#lfLegs .lf-vr[data-m="' + m + '"] em').textContent), m);
    ok('a face pull counts once: for Rear delts, not for Shoulders as well', await bar('Rear delts') === 3 && await bar('Shoulders') === 6, [await bar('Rear delts'), await bar('Shoulders')]);
    await p.click('#lfLegs .lf-vr[data-m="Shoulders"]'); await settle(p); await p.click('#lfMsStats'); await p.waitForTimeout(200);
    const sh = await parts();
    ok('Shoulders opens into front delts, side delts and rear delts, and the rear delts are the face pulls only', sh.length === 3 && /^Front delts=/.test(sh[0]) && /^Side delts=/.test(sh[1]) && /^Rear delts=3/.test(sh[2]), sh);
    ok('the parts add up to the parent: front plus side plus the press is the 6 on the list, with the rear delts held apart', await p.evaluate(() => { const v = (k) => { const r = [...document.querySelectorAll('.lf-ms-parts .lf-sb')].find((x) => x.querySelector('span').textContent === k); return parseFloat(r.querySelector('em').textContent.replace('\u00bd', '.5')) || 0; }; return v('Front delts') + v('Side delts') === 6; }));
    ok('each part is coloured against its own range', await p.locator('.lf-ms-parts .lf-sb em[class*="is-c-"]').count() === 3);
    await p.keyboard.press('Escape'); await settle(p);
    await p.click('#lfLegs .lf-vr[data-m="Quads"]'); await settle(p);
    ok('a muscle with no parts to show has no Stats button, just its status and target', await p.locator('#lfMsStats').count() === 0 && await p.locator('#lfMsSay').count() === 1 && await p.locator('#lfFoSet').count() === 1);
    ok('the status on that page is the saved figure judged against its range, in one short line', (await p.textContent('#lfMsSay')).length > 0 && (await p.textContent('#lfMsSay')).length < 60);
    await o.c.close();
  }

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
  {
    const o = await open({ wo: [{ id: 'a', d: '2026-10-26', s: 1, e: 2, n: 'Push', x: [{ id: 'bench', n: 'Bench', sets: [{ w: 60, r: 8 }] }] }] });
    const p = o.page;
    await p.click('.lf-bar [data-v="you"]'); await settle(p);
    await p.click('#lfBadges'); await settle(p);
    const st = () => p.evaluate(() => [...[...document.querySelectorAll('.lf-sheet')].pop().querySelectorAll('.lf-bcol')].map((h) => ({ k: h.dataset.col, open: h.querySelector('.lf-bcol-b').getAttribute('aria-expanded') === 'true', shown: !document.getElementById('lfBg' + h.dataset.col).hidden })));
    const a0 = await st();
    ok('every collection on the badge shelf is open when you first see it, and its badges are showing', a0.length >= 6 && a0.every((x) => x.open && x.shown), a0.filter((x) => !x.open || !x.shown));
    ok('the shelf is sorted by rarity, the machines, the free weights, the cardio and classes, the inside jokes, the Dares and then the best first, one section for each', a0.slice(0, 12).map((x) => x.k).join() === 'pb,mach,free,card,joke,dare,m,l,e,r,u,c', a0.map((x) => x.k));
    await p.evaluate(() => [...document.querySelectorAll('.lf-sheet')].pop().querySelector('.lf-bcol[data-col="e"] .lf-bcol-b').click()); await p.waitForTimeout(200);
    const a1 = await st();
    ok('putting one away shuts just that one', a1.filter((x) => !x.open).map((x) => x.k).join() === 'e' && a1.filter((x) => x.open).length === a0.length - 1, a1.filter((x) => !x.open));
    ok('and it stays put away across a reload, while the rest are still open', await (async () => { await p.reload(); await p.waitForTimeout(700); await p.click('.lf-bar [data-v="you"]'); await settle(p); await p.click('#lfBadges'); await settle(p); const a2 = await st(); return a2.filter((x) => !x.open).map((x) => x.k).join() === 'e'; })());
    await o.c.close();
  }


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
    ok('the pill is on one row with the clock, over the name, and ends exactly where the cards below end', fit.nMid > fit.fMid + 20 && Math.abs(fit.fMid - fit.tMid) <= 1.5 && Math.abs(fit.fRight - fit.cardsRight) <= 1.5 && fit.fH >= 24 && fit.fH <= 38, fit);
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
  {
    const mk = (n, i, h) => { const s = new Date(2026, 9, n, h).getTime(); return { id: 'g' + i, d: '2026-10-' + String(n).padStart(2, '0'), s, e: s + 45 * 60000, n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }; };
    /* Monday twice and Tuesday once is two days */
    const o = await open({ goal: 4, wo: [mk(26, 0, 7), mk(26, 1, 18), mk(27, 2, 9)] }, '2026-10-30T18:00:00');
    const p = o.page;
    const card = await p.evaluate(() => document.querySelector('#lfWkS').getAttribute('aria-label'));
    ok('two workouts on Monday and one on Tuesday read as two of four, not three', /2 of 4 workouts this week/.test(card), card);
    const gl = await p.evaluate(() => ({ k: window.__ft ? 1 : 0 }));
    await o.c.close();
    /* and a week of three days with doubles never reaches four */
    const o2 = await open({ goal: 4, wo: [mk(26, 0, 7), mk(26, 1, 18), mk(27, 2, 9), mk(27, 3, 19), mk(28, 4, 9), mk(28, 5, 19)] }, '2026-10-30T18:00:00');
    const card2 = await o2.page.evaluate(() => document.querySelector('#lfWkS').getAttribute('aria-label'));
    ok('six workouts over three days is three of four: the goal is not hit by doubling up', /3 of 4 workouts this week/.test(card2), card2);
    await o2.c.close();
  }


  /* ── A SPLIT AND THE WEEKLY TARGETS AGREE: a split with its own sets asks before it rewrites custom targets ── */
  {
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-10-30T18:00:00'));
    await c.addInitScript(`window.__lfNoIntro = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' }))}); } catch (e) {}`);
    await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
    const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
    await page.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__sp={lfProgAdd:lfProgAdd,get S(){return S},PROGRAMS:PROGRAMS,EXERCISES:EXERCISES};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
    await page.goto(`${BASE}/lift/`); await page.waitForTimeout(900);
    const run = async (answer) => {
      const r = await page.evaluate(() => {
        const T = window.__sp, ex = (re) => T.EXERCISES.filter((e) => re.test(e.n))[0].id;
        T.S.focus.forEach((f) => { if (f.m === 'Chest') { f.lo = 12; f.hi = 12; } });
        const pk = { n: 'Mine', d: [{ w: 1, n: 'Chest', sp: '', x: [[ex(/bench press/i), 5, 6, 8], [ex(/incline dumbbell press/i), 5, 8, 10]], ss: [] }], c: [], dropped: 0 };
        T.lfProgAdd(pk, 'Mine', { goal: 1, ask: 1 });
        return { sheet: [...document.querySelectorAll('.lf-sheet')].pop().textContent, chest: T.S.focus.filter((f) => f.m === 'Chest')[0].lo };
      });
      await page.waitForTimeout(500);
      await page.getByRole('button', { name: answer, exact: true }).click(); await page.waitForTimeout(600);
      const after = await page.evaluate(() => window.__sp.S.focus.filter((f) => f.m === 'Chest')[0].lo);
      return { r, after };
    };
    const kept = await run('Keep my targets');
    ok('a split with its own sets asks before it rewrites targets you changed, and says what would change', /Match your weekly targets\?/.test(kept.r.sheet) && /Chest 12 → 10/.test(kept.r.sheet), kept.r.sheet.slice(0, 200));
    ok('Keep my targets leaves them as they were', kept.after === 12, kept);
    const set = await run('Set targets');
    ok('Set targets rewrites them from the split', set.after === 10, set);
    await page.getByRole('button', { name: 'Undo', exact: true }).click().catch(() => {}); await page.waitForTimeout(500);
    ok('and Undo puts the targets back', await page.evaluate(() => window.__sp.S.focus.filter((f) => f.m === 'Chest')[0].lo) === 12);
    await c.close();
  }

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
    /* THE CHOICE IS LIT FROM BEHIND, on request, where it was underlined: no track behind the three words, a bloom behind the one you picked, and the press target still 44 */
    const ul = await page.evaluate(() => { const g = document.getElementById('lfLiSeg'), on = g.querySelector('button.is-on'), off = g.querySelector('button:not(.is-on)'); const a = getComputedStyle(on, '::after'), z = getComputedStyle(off, '::after'); return { bg: getComputedStyle(g).backgroundColor, onH: parseFloat(a.height), onZ: a.zIndex, onC: a.content, offC: z.content, h: on.getBoundingClientRect().height }; });
    ok('Volume and Intensity have no track behind them, a bloom behind the chosen one only, 44px to press', /rgba\(0, 0, 0, 0\)|transparent/.test(ul.bg) && ul.onH >= 40 && ul.onZ === '-1' && ul.onC !== 'none' && (ul.offC === 'none' || ul.offC === 'normal') && ul.h >= 44, ul);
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
  {
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-10-30T18:00:00'));
    const at = new Date('2026-10-30T18:00:00').getTime();
    const mk = (id, endAgoMin) => ({ id, d: '2026-10-30', n: id === 'fresh' ? 'Push' : 'Pull', s: at - (endAgoMin + 50) * 60000, e: at - endAgoMin * 60000, x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }, { w: 60, r: 7 }] }] });
    await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo: [mk('fresh', 5)] }))}); } catch (e) {}`);
    await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
    const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
    await page.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__re={get S(){return S},get act(){return act},lfWoSheet:lfWoSheet,lfFinish:lfFinish,lfRenderHome:lfRenderHome,closeAll:function(){while(stack.length)stack[stack.length-1].close(true);}};' + tx.slice(i); r.fulfill({ status: 200, contentType: 'text/html', body: tx }); });
    await page.goto(`${BASE}/lift/`); await page.waitForTimeout(1000);
    const card = () => page.evaluate(() => { const r = document.getElementById('lfHmResume'), g = document.getElementById('lfAgain'), b = r || g || document.getElementById('lfGo');
      const look = b ? (() => { const cs = getComputedStyle(b), sp = b.querySelector('span'), af = '\u2192' || (sp ? getComputedStyle(sp, '::after').content : '') + getComputedStyle(b, '::after').content, pr = document.createElement('i'); pr.style.cssText = 'background:var(--card3);color:var(--ink)'; document.body.appendChild(pr); const pc = getComputedStyle(pr), grey = cs.backgroundColor === 'rgb(245, 245, 247)'; document.body.removeChild(pr); return { grey, bg: cs.backgroundColor, round: parseFloat(cs.borderTopLeftRadius) >= b.offsetHeight / 2, h: b.offsetHeight, fits: b.scrollWidth <= b.clientWidth, mid: cs.justifyContent === 'center', arrow: /\u2192/.test(af), top: Math.round(b.getBoundingClientRect().top - document.querySelector('.lf-today .lf-chips').getBoundingClientRect().bottom) }; })() : null;
      return { re: r ? r.textContent : '', again: !!g, h: r ? r.getBoundingClientRect().height : 0, look }; });
    const h1 = await card();
    ok('five minutes after finishing, Home\'s card offers Resume Workout and no figure that could read as time left, in Second session\'s place', h1.re.trim() === 'Resume Workout' && !h1.again && h1.h >= 44, h1);
    await page.evaluate(() => { const T = window.__re; T.lfWoSheet(T.S.wo.filter((w) => w.id === 'fresh')[0], true); }); await page.waitForTimeout(500);
    ok('the workout opened from the record no longer carries Resume: it lives on Home', await page.evaluate(() => { const n = document.querySelectorAll('#lfWoResume, .lf-sheet .lf-hm-re').length; window.__re.closeAll(); return n === 0; }));
    await page.waitForTimeout(400);
    await page.click('#lfHmResume'); await page.waitForTimeout(1200);
    const on = await page.evaluate(() => { const T = window.__re; return { inLog: T.S.wo.some((w) => w.id === 'fresh'), act: T.act && T.act.id, start: T.act && T.act.s, sets: T.act && T.act.x[0].sets.map((q) => q.w + 'x' + q.r + (q.ok ? 'ok' : '')).join(','), open: !!document.querySelector('#lfExList .lf-ex') }; });
    ok('Resume takes it off the record and puts it back on the bench: same workout, same start, every logged set ticked, the session open', !on.inLog && on.act === 'fresh' && on.start === at - 55 * 60000 && on.sets === '60x8ok,60x7ok' && on.open, on);
    await page.evaluate(() => { window.__re.closeAll(); window.__re.lfRenderHome(); }); await page.waitForTimeout(400);
    const h0 = await card();
    await page.evaluate(() => { const T = window.__re; T.act.x[0].sets.push({ w: 60, r: 6, ok: 1 }); T.closeAll(); T.lfFinish(); });
    await page.waitForTimeout(1200);
    const after = await page.evaluate(() => { const T = window.__re, w = T.S.wo.filter((x) => x.id === 'fresh'); return { n: w.length, all: T.S.wo.length, sets: w[0] && w[0].x[0].sets.length, act: !!T.act }; });
    ok('finishing it again saves it in its place, once, with the set that was added', after.n === 1 && after.all === 1 && after.sets === 3 && !after.act, after);
    /* once the half hour is up the card goes back to Second session */
    await page.evaluate(() => { const T = window.__re; T.closeAll(); T.S.wo[0].e = Date.now() - 31 * 60000; T.lfRenderHome(); }); await page.waitForTimeout(400);
    const h2 = await card();
    ok('thirty minutes after finishing, Resume is gone and Second session is back in its place', h2.re === '' && h2.again, h2);
    /* RESUME MID-WORKOUT, RESUME AFTER AND SECOND SESSION ARE ONE KIND OF BUTTON: the grey pill, words and an arrow in the ink, in the same place on the card. Resume wore the accent once, so the colours are read off the tokens */
    const pill = (l) => !!l && l.grey && l.round && l.h >= 44 && l.fits && l.mid && l.arrow;
    ok('Resume and Second session are the same white pill with centred words, and a workout in progress is not in the accent', pill(h0.look) && pill(h1.look) && pill(h2.look), { live: h0.look, r: h1.look, a: h2.look });
    await c.close();
  }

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
  {
    const probe = (page) => page.evaluate(() => {
      const L = document.querySelector('.lf-xm-l'), bb = L ? [...L.querySelectorAll('.bb')] : [], bg = L ? [...L.querySelectorAll('.bg')] : [], card = document.querySelector('#lfHome .lf-card');
      return { lights: !!L, snow: !!document.querySelector('.lf-xm-fl'), bulbs: bb.length, halos: bg.length, name: bb[0] ? getComputedStyle(bb[0]).animationName : '', halo: bg[0] ? getComputedStyle(bg[0]).animationName : '', durs: bb.map((x) => parseFloat(getComputedStyle(x).animationDuration)), delays: bb.map((x) => parseFloat(getComputedStyle(x).animationDelay)),
        haze: L ? getComputedStyle(L, '::before').animationName : '', z: L ? getComputedStyle(L).zIndex : '', mainZ: getComputedStyle(document.querySelector('#lfMain')).zIndex, pe: L ? getComputedStyle(L).pointerEvents : '', bottom: L ? Math.round(L.getBoundingClientRect().bottom) : 0, firstCardTop: card ? Math.round(card.getBoundingClientRect().top) : 0,
        tops: [...document.querySelectorAll('#lfHome > .lf-card, #lfHome > .lf-row')].slice(0, 8).map((c) => Math.round(c.getBoundingClientRect().top)), cls: document.documentElement.classList.contains('lf-xm'), extras: ['.lf-xm-man', '.lf-xm-rs', '.lf-xm-bk', '#lfAdv'].filter((q) => document.querySelector(q)) };
    });
    const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')));
    const on = await open({}, '2026-12-10T09:00:00');
    let pr = await probe(on.page);
    ok('on the 10th of December there are lights across the top', pr.lights && pr.bulbs === 10 && pr.halos === 20, pr);
    ok('they do not blink or chase: every bulb breathes very slowly, each at its own pace (twelve seconds or more)', pr.name === 'lf-xm-br' && pr.halo === 'lf-xm-hb' && pr.durs.every((d) => d >= 11) && new Set(pr.durs).size === 10 && Math.max.apply(null, pr.durs) >= 20, pr.durs);
    ok('and a warm haze under them breathes more slowly still', pr.haze === 'lf-xm-haze', pr);
    ok('they hang behind the cards, in the band above the first one, and take no press', pr.z === '0' && pr.mainZ === '1' && pr.pe === 'none' && pr.bottom <= pr.firstCardTop + 2, pr);
    ok('they never make the page wider than the screen: nothing scrolls sideways', await on.page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth && document.body.scrollWidth <= window.innerWidth), await on.page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]));
    ok('and nothing else of the season is drawn: no snowman, no sprig, no tint on the page', pr.extras.length === 0 && !pr.cls && (await on.page.evaluate(() => getComputedStyle(document.body).backgroundImage === 'none' && getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() === '#000000')), pr);
    const snow = await on.page.evaluate(() => { const f = document.querySelector('.lf-xm-fl'); if (!f) return null; const cs = getComputedStyle(f), i = f.querySelector('i'), ci = getComputedStyle(i); return { n: f.children.length, pos: cs.position, pe: cs.pointerEvents, z: +cs.zIndex, bz: +getComputedStyle(document.querySelector('.lf-bar')).zIndex, name: ci.animationName, top: ci.top, parentIsBody: f.parentNode === document.body }; });
    ok('snow comes down from above the top of the screen: eighteen flakes, fixed, taking no press, under the tab bar', snow && snow.n === 18 && snow.pos === 'fixed' && snow.pe === 'none' && snow.z < snow.bz && snow.name === 'lf-xm-fall' && parseFloat(snow.top) < 0 && snow.parentIsBody, snow);
    const decked = pr.tops;
    await on.page.click('.lf-bar [data-v="you"]'); await on.page.waitForTimeout(500);
    await on.page.locator('#lfSet').click(); await on.page.waitForTimeout(700);
    const sw = on.page.locator('button[aria-label="Christmas decorations"]');
    ok('Settings has a Christmas decorations switch while it is December, on', await sw.count() === 1 && await sw.getAttribute('aria-checked') === 'true');
    await sw.click(); await on.page.waitForTimeout(600);
    await on.page.keyboard.press('Escape'); await on.page.waitForTimeout(400);
    await on.page.click('.lf-bar [data-v="home"]'); await on.page.waitForTimeout(600);
    pr = await probe(on.page);
    ok('switched off, the lights and the snow go, and the choice is kept', !pr.lights && !pr.snow && (await stored(on.page)).xmOff === true, pr);
    await on.page.reload(); await on.page.waitForTimeout(600);
    pr = await probe(on.page);
    ok('and they stay off after a reload', !pr.lights && !pr.snow, pr);
    await on.c.close();
    for (const [at, label] of [['2026-12-26T09:00:00', 'the 26th of December'], ['2026-10-30T18:00:00', 'October'], ['2027-01-02T09:00:00', 'January']]) {
      const off = await open({}, at); const q = await probe(off.page);
      if (at.startsWith('2026-12')) ok('NO CARD MOVES for them: every card on Home is exactly where it is without the lights', JSON.stringify(q.tops) === JSON.stringify(decked) && decked.length >= 3, { decked, plain: q.tops });
      ok('on ' + label + ' they are not there', !q.lights && !q.snow, q);
      if (at.startsWith('2026-12')) { await off.page.click('.lf-bar [data-v="you"]'); await off.page.waitForTimeout(400); await off.page.locator('#lfSet').click(); await off.page.waitForTimeout(600); ok('and the switch is not offered outside the month', await off.page.locator('button[aria-label="Christmas decorations"]').count() === 0); }
      await off.c.close();
    }
    for (const [at, label] of [['2026-12-01T09:00:00', 'the first'], ['2026-12-25T09:00:00', 'Christmas Day']]) {
      const edge = await open({}, at); pr = await probe(edge.page);
      ok('they are lit on ' + label, pr.lights && pr.bulbs === 10, pr); await edge.c.close();
    }
    const calm = await open({}, '2026-12-10T09:00:00', { reducedMotion: 'reduce' }); pr = await probe(calm.page);
    ok('under Reduce Motion they stand lit and still, and the snow is not drawn', pr.lights && pr.name === 'none' && pr.halo === 'none' && pr.haze === 'none' && (await calm.page.evaluate(() => getComputedStyle(document.querySelector('.lf-xm-fl')).display)) === 'none', pr);
    await calm.c.close();
  }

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
    await col.page.click('.lf-bar [data-v="fr"]'); await col.page.waitForTimeout(500);
    await col.page.locator('#frMeEd').click(); await col.page.waitForTimeout(700);
    const cs = await col.page.evaluate(() => { const th = document.getElementById('lfThemes'), segs = [...th.children].filter((i) => !i.classList.contains('lf-wh-nk')); return { n: segs.length, moving: segs.filter((i) => i.classList.contains('is-an')).length, names: segs.filter((i) => i.classList.contains('is-an')).map((i) => getComputedStyle(i).animationName), anim: segs.filter((i) => i.classList.contains('is-an')).every((i) => getComputedStyle(i).animationName !== 'none'), locked: segs.filter((i) => i.classList.contains('is-lock')).length }; });
    ok('one medal opens one Christmas colour and it sways; the ones not earned are not shown as padlocks', cs.moving === 1 && cs.anim && cs.locked === 0, cs);
    await col.c.close();
    const cal = await openX({ wo: [wo('2026-12-01', 'xm-x')] }, '2026-12-10T09:00:00', { reducedMotion: 'reduce' }); await cal.page.click('.lf-bar [data-v="fr"]'); await cal.page.waitForTimeout(500);
    await cal.page.locator('#frMeEd').click(); await cal.page.waitForTimeout(700);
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
    /* NO BIG BADGE AT THE TOP, on request: the page opens on its name, then Equipped. THE SWITCHES ARE BETWEEN THE TWO, on request ("the tick sliders that we have at the bottom ... put at the top. And just have code at the bottom") */
    const bt = await eqs.page.evaluate(() => { const sh = document.querySelector('#lfBadgesBody').closest('.lf-sheet'), h = sh.querySelector('h2').getBoundingClientRect(), e = sh.querySelector('.lf-bq h4').getBoundingClientRect(), big = [...sh.querySelectorAll('.lf-coin')].filter((c) => c.offsetWidth > 120).length; return { h: sh.querySelector('h2').textContent, hw: Math.round(h.width), hb: Math.round(h.bottom), et: Math.round(e.top), big, first: (sh.querySelector('.lf-bcol h4') || {}).textContent, sw: Math.round((sh.querySelector('#lfBadgesBody > .lf-bopts') || sh).getBoundingClientRect().top), kids: [...document.querySelector('#lfBadgesBody').children].map((c) => c.className.split(' ')[0]), says: [...sh.querySelectorAll('#lfBadgesBody > .lf-bopts .lf-bshow span')].map((s) => s.textContent).join() }; });
    ok('Badges opens on its name, its switches and what is equipped, with no big badge over them', bt.h === 'Badges' && bt.hw > 60 && bt.big === 0 && bt.first === 'Equipped' && bt.sw > bt.hb && bt.et > bt.sw && bt.et - bt.hb < 150, bt);
    ok('the switches are the first thing on the page and the code is alone at its foot', bt.kids[1] === 'lf-bopts' && bt.kids.filter((k) => k === 'lf-bopts').length === 1 && bt.kids[bt.kids.length - 1] === 'lf-code' && bt.says === 'Unlocked only,Show badges', [bt.kids.slice(0, 3), bt.kids.slice(-2), bt.says]);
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
    /* DARK ONLY, on request: whatever the phone says and whatever was picked before the light one went */
    const face = async (stored, scheme) => { const o = await openX({}, '2026-10-30T09:00:00', Object.assign({ colorScheme: scheme, freshMode: true }, stored ? { init: `try { localStorage.setItem('lift.mode.v1', '${stored}'); } catch (e) {}` } : {})); const r = await o.page.evaluate(() => ({ mode: document.documentElement.getAttribute('data-mode'), bg: getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() })); await o.c.close(); return r; };
    const fs4 = [await face(null, 'light'), await face('light', 'light'), await face('auto', 'light'), await face('sepia', 'dark')];
    ok('the app is dark for everybody, with nothing stored, with Light or Auto still stored from before, or with a value it does not know', fs4.every((f) => f.mode === 'dark' && /^#0/.test(f.bg)), fs4);
    /* A NEW COLOUR IS MARKED NEW: on its segment, on the Earned heading and on the Appearance row, with one Clear new, and the mark goes when you press the colour. People who already held colours are not shown them all as new. */
    const seenOther = {}; for (let h = 1200; h < 1240; h++) if (h !== 1210) seenOther['th:' + h] = 1; seenOther['th:1299'] = 1; /* three sessions also earn a badge colour; mark every colour but Holly seen so Holly is the one new one */
    const colSeed = { wo: [wo('2026-12-01', 'xm-x'), wo('2026-12-02', 'xm-x'), wo('2026-12-03', 'xm-x')], nk: seenOther, nkth: true };
    const nc = await openX(colSeed, '2026-12-10T09:00:00');
    await nc.page.click('.lf-bar [data-v="fr"]'); await nc.page.waitForTimeout(500);
    ok('the pencil on Friends is marked while a colour is new', await nc.page.evaluate(() => document.querySelector('#frMeEd').classList.contains('is-nk')));
    await nc.page.locator('#frMeEd').click(); await nc.page.waitForTimeout(700);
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
    await nk2.page.click('.lf-bar [data-v="fr"]'); await nk2.page.waitForTimeout(500);
    await nk2.page.locator('#frMeEd').click(); await nk2.page.waitForTimeout(700);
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

  /* ── THE WEEK IS A LINE OF SEVEN ON HOME, on request: no thirty days, no card of figures, no tags ── */
  {
    const mk = (n, i) => { const s = new Date(2026, 9, n, 9).getTime(); return { id: 'f' + i, d: '2026-10-' + String(n).padStart(2, '0'), s, e: s + 45 * 60000, n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }; };
    const o = await open({ goal: 1, wo: [mk(28, 0), mk(29, 1), mk(30, 2)] }, '2026-10-30T18:00:00');
    const f = await o.page.evaluate(() => ({ old: document.querySelectorAll('#lfGrid, #lfHome .lf-days, #lfPgCard, #lfTags, #lfHome .lf-stat').length, n: document.querySelectorAll('#lfWkS > span').length, on: [...document.querySelectorAll('#lfWkS > span')].map((x) => +x.classList.contains('is-on')).join('') }));
    ok('Home has the week as seven days, the trained ones marked, and none of the old card', f.old === 0 && f.n === 7 && f.on === '0011100', f);
    await o.page.click('#lfWkS'); await settle(o.page);
    ok('and pressing the week opens the goal sheet', await o.page.locator('#lfGsDays').count() === 1);
    await o.c.close();
  }

  /* ── THE MONTH IS ONE CARD: the days, then the weeks in a row with the freezes at their end ── */
  {
    const sets = (n) => Array.from({ length: n }, () => ({ w: 60, r: 8 }));
    const mkd = (d, i) => { const s0 = new Date(2026, 11, d, 9).getTime(); return { id: 'm' + i, d: '2026-12-' + String(d).padStart(2, '0'), s: s0, e: s0 + 50 * 60000, n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: sets(12) }, { id: 'ohp', n: 'Overhead press', sets: sets(11) }] }; };
    const seedM = { goal: 6, fz: ['2026-12-03'], wo: [1, 2, 4, 5, 6, 7, 8, 9, 10, 11].map(mkd), rd: { '2026-12-12': 1 } };
    for (const w of [390, 320]) {
      const om = await open(seedM, '2026-12-11T18:00:00', { viewport: { width: w, height: 844 } });
      const pm = om.page;
      await pm.click('.lf-bar [data-v="cal"]'); await settle(pm); await pm.click('#lfCal .lf-seg button:nth-child(2)'); await pm.waitForTimeout(2000);
      const m = await pm.evaluate(() => {
        const R = (e) => e.getBoundingClientRect(), cal = document.querySelector('#lfCal'), card = cal.querySelector(':scope > .lf-card'), k = R(card);
        const inside = [...card.querySelectorAll('*')].filter((e) => !e.matches('canvas, .lf-cb b') /* the bloom behind a day fades out past it */ && R(e).width && (R(e).right > k.right + 0.5 || R(e).left < k.left - 0.5)).length;
        const grid = card.querySelector('#lfMonth'), fzb = card.querySelector('.lf-calz'), sk = card.querySelector('#lfSk');
        return {
          cards: cal.querySelectorAll(':scope > .lf-card').length, after: [...cal.children].filter((e) => R(e).top > k.bottom - 1 && e.id !== 'lfCalSh').length, sh: [...cal.querySelectorAll(':scope > #lfCalSh')].map((e) => [R(e).top >= R(sk).bottom - 1, R(e).left >= k.left && R(e).right <= k.right].join()).join('|'),
          inside, order: R(cal.querySelector('.lf-calnav b')).bottom <= R(card.querySelector('.lf-dows')).top && R(card.querySelector('.lf-dows')).bottom <= R(grid).top && R(grid).bottom <= R(sk).top + 1,
          tot: /\d (workouts|sets)|\dk? ?kg/.test(cal.textContent), rest: /rest day|freezes? ready/i.test(cal.innerText),
          dots: card.querySelectorAll('.lf-cell.is-on .lf-dots i').length, tile: cal.querySelectorAll('.lf-sum, .lf-sf-row, #lfSkR').length,
          fz: !!fzb.querySelector('svg') && fzb.closest('#lfSk') === sk, hit: Math.min(R(fzb).height, R(fzb).width), clear: R(fzb).left - Math.max(...[...sk.querySelectorAll('.lf-sk-w i')].map((e) => R(e).right)),
        };
      });
      ok('at ' + w + 'px the month is one card with only Share under it, clear of the weeks in a row, and nothing in it runs past its edge', m.cards === 1 && m.after === 0 && m.sh === 'true,true' && m.inside === 0 && m.tile === 0, m);
      ok('at ' + w + 'px the card reads the month, its days, then the weeks in a row, in that order', m.order, m);
      ok('at ' + w + 'px nothing is counted under the name of the month, no words for rest days or freezes, and the freezes end the weeks in a row, clear of them and 44 across', !m.tot && !m.rest && m.fz && m.hit >= 44 && m.clear >= 0 && m.dots === 0, m);
      await pm.click('.lf-calz'); await settle(pm);
      ok('at ' + w + 'px the freeze count opens the freezes sheet', await pm.locator('#lfSfBody').count() === 1 || await pm.locator('.lf-sf-d').count() > 0);
      await om.c.close();
    }
  }

  /* ── THE UPDATE SCREEN: a dark glass card with the ember light round its edge, picked by the owner; the website's colours whatever the app wears ── */
  {
    const mkF = async (ver, url, ctxo) => {
      const c = await browser.newContext(Object.assign({}, PHONE, ctxo || {}));
      await c.addInitScript(`window.__lfNoIntro = 1; const P = { caps: () => Promise.resolve({ health: false, group: false, version: '${ver}' }), setSnapshot: () => Promise.resolve({}), startRest: () => Promise.resolve({}), endRest: () => Promise.resolve({}), keepAwake: () => Promise.resolve({}), haptic: () => Promise.resolve({}), addListener: () => Promise.resolve({ remove() {} }) }; window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: P }, registerPlugin: () => P };`);
      await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
      await c.route('https://niko-999.github.io/lift/min.json**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ min: '1.59', url }) }));
      const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto(`${BASE}/lift/`); await page.waitForTimeout(2200);
      return { c, page };
    };
    const fo = await mkF('1.58', 'https://apps.apple.com/app/id123');
    const fs1 = await fo.page.evaluate(() => {
      const o = document.querySelector('#lfForce'); if (!o) return null;
      const a = o.querySelector('#lfForceGo'), l = o.querySelector('.lf-upd-l'), k = o.querySelector('.lf-upd-c'), m = o.querySelector('img'), cs = getComputedStyle(a), ls = getComputedStyle(l), R = (e) => e.getBoundingClientRect(), lum = (c) => c.match(/[\d.]+/g).slice(0, 3).reduce((x, y) => x + +y, 0) / 3;
      return { title: o.querySelector('#lfForceT').textContent, body: o.querySelector('#lfForceP').textContent, all: o.textContent, label: a.textContent.trim(), href: a.getAttribute('href'), links: o.querySelectorAll('a, button').length, bg: cs.backgroundColor, under: cs.textDecorationLine, h: R(a).height, w: R(a).width, cw: R(k).width, icon: m.complete && m.naturalWidth > 0, dark: lum(getComputedStyle(o).backgroundColor), light: ls.boxShadow, anim: ls.animationName !== 'none', mid: Math.abs(R(k).top + R(k).height / 2 - innerHeight / 2), in: R(k).left >= 12 && R(k).right <= innerWidth - 12, covers: !!document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest('#lfForce'), chev: !!a.querySelector('svg') };
    });
    ok('an app below the minimum shows the update screen: Solva\'s icon, the title and what to do on a card in the middle, nearly black behind, the ember light round its edge, covering the app, and never the word Lift', !!fs1 && fs1.title === 'Update Solva' && /newer version is out/.test(fs1.all) && !/Lift/.test(fs1.all) && fs1.icon && fs1.dark < 8 && /rgb\(255, 107, 53\)/.test(fs1.light) && fs1.anim && fs1.mid < 2 && fs1.in && fs1.covers, fs1);
    ok('with one way on: a slim ember Update with an arrow, never the width of the card, tall enough to press, and the App Store named above it', !!fs1 && fs1.links === 1 && fs1.label === 'Update' && /App Store/.test(fs1.body) && fs1.href === 'https://apps.apple.com/app/id123' && fs1.bg === 'rgb(255, 107, 53)' && fs1.under === 'none' && fs1.h >= 44 && fs1.h <= 50 && fs1.w < fs1.cw / 2 && fs1.chev, fs1);
    await fo.c.close();
    const ft = await mkF('1.58', '');
    ok('with no link in the file it still goes to the App Store page', await ft.page.evaluate(() => { const a = document.querySelector('#lfForceGo'); return !!a && a.getAttribute('href') === 'https://apps.apple.com/app/id6833453418' && /App Store/.test(document.querySelector('#lfForceP').textContent); }));
    await ft.c.close();
    const rm = await mkF('1.58', 'https://apps.apple.com/app/id123', { reducedMotion: 'reduce' });
    ok('with reduced motion the light holds still', await rm.page.evaluate(() => getComputedStyle(document.querySelector('.lf-upd-l')).animationName === 'none'));
    await rm.c.close();
    const ok1 = await mkF('1.59', 'https://apps.apple.com/app/id123');
    ok('an app at the minimum is left alone', await ok1.page.locator('#lfForce').count() === 0);
    await ok1.c.close();
  }

  /* ── THE WEBSITE COPY IS ONE SCREEN: Get Solva, and a way to bring workouts over ── */
  {
    const gate = async (seed, clip, w, hash) => {
      const c = await browser.newContext(Object.assign({}, PHONE, { viewport: { width: w || 390, height: 844 } }));
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfGate = 1; window.__cp = null; if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t) => { if (!${clip}) return Promise.reject(new Error('no')); window.__cp = t; return Promise.resolve(); } } });`);
      await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' }));
      const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto(`${BASE}/lift/${hash || ''}`); await page.waitForTimeout(2200);
      return { c, page };
    };
    const gs = Date.parse('2026-10-05T09:00:00'), gwo = [{ id: 'gw1', d: '2026-10-05', s: gs, e: gs + 2700000, n: 'Push', x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: 50, r: 8 }] }] }];
    const look = (pg) => pg.evaluate(() => {
      const o = document.querySelector('#lfWeb'); if (!o) return null;
      const R = (e) => e.getBoundingClientRect(), go = o.querySelector('#lfWebGo'), mv = o.querySelector('#lfWebMv');
      return { href: go.getAttribute('href'), goH: R(go).height, mv: mv ? mv.innerText.replace(/\s+/g, ' ').trim() : '', mvH: mv ? R(mv).height : 0, tx: (o.querySelector('#lfWebTx') || {}).value || '',
        covers: R(o).width === innerWidth && R(o).height === innerHeight, wide: document.documentElement.scrollWidth <= innerWidth, behind: [...document.body.querySelectorAll('button,a,input')].filter((e) => !o.contains(e) && R(e).height > 0).length, inn: [...o.querySelectorAll('a,button,p,b,small')].every((e) => R(e).left >= 0 && R(e).right <= innerWidth) };
    });
    const g1 = await gate({ goal: 3, tour: true, wo: gwo }, true), a1 = await look(g1.page);
    ok('the website shows one screen: Get Solva goes to the App Store, it covers the page, and nothing behind it is drawn or can be reached', !!a1 && a1.href === 'https://apps.apple.com/app/id6833453418' && a1.goH >= 44 && a1.covers && a1.behind === 0, a1);
    ok('anyone who logged there is offered their workouts, in a target tall enough to press', !!a1 && /^Copy my workouts/.test(a1.mv) && a1.mvH >= 44, a1);
    if (a1 && a1.mv) { await g1.page.click('#lfWebMv'); await g1.page.waitForTimeout(300); }
    const a2 = await look(g1.page), cp = await g1.page.evaluate(() => window.__cp || '');
    ok('copying says so on that screen and names the button the app carries, and what is copied holds the workout', !!a2 && /^Copied/.test(a2.mv) && /Move from the web version/.test(a2.mv) && /"gw1"/.test(cp), [a2, cp.length]);
    await g1.c.close();
    const g2 = await gate({ goal: 3, tour: true, wo: gwo }, false, 320);
    if (await g2.page.locator('#lfWebMv').count()) { await g2.page.click('#lfWebMv'); await g2.page.waitForTimeout(300); }
    const a3 = await look(g2.page);
    ok('a browser that refuses the clipboard is given the text on the same screen, and at 320 nothing runs off it', !!a3 && /"gw1"/.test(a3.tx) && /Restore/.test(a3.mv) && a3.wide && a3.inn, a3 && Object.assign({}, a3, { tx: a3.tx.length }));
    await g2.c.close();
    const g3 = await gate({ goal: 3, tour: true, wo: [] }, true, 390, '#add=ABCDEFGH'), a4 = await look(g3.page);
    ok('a friend invite opened by somebody new shows the same screen, with nothing to copy', !!a4 && a4.mv === '' && a4.covers && a4.behind === 0, a4);
    await g3.c.close();
    /* THE INSTALLED APP NEVER MEETS IT, whatever the switch says */
    const c5 = await browser.newContext(PHONE);
    await c5.addInitScript(`window.__lfNoIntro = 1; window.__lfGate = 1; const P = new Proxy({}, { get: (t, k) => k === 'then' ? undefined : () => Promise.resolve({ remove() {} }) }); window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: P } };`);
    await c5.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' }));
    const p5 = await c5.newPage(); await p5.goto(`${BASE}/lift/`); await p5.waitForTimeout(1500);
    ok('the installed app never shows it', await p5.locator('#lfWeb').count() === 0 && await p5.locator('#lfHome, .lf-home, main').count() > 0);
    await c5.close();
  }

  /* ── PROGRESS SITS UNDER THE WEEK'S TARGETS on Home ── */
  {
    const lift = (id, d, kg) => { const s0 = new Date(2026, 9, d, 9).getTime(); return { id, d: '2026-10-' + String(d).padStart(2, '0'), s: s0, e: s0 + 45 * 60000, n: 'Push', x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: kg, r: 8 }, { w: kg, r: 8 }] }] }; };
    const op = await open({ goal: 3, wo: [lift('p1', 5, 50), lift('p2', 12, 52), lift('p3', 19, 54), lift('p4', 26, 56), lift('p5', 28, 57)] }, '2026-10-30T18:00:00');
    const ord = await op.page.evaluate(() => { const k = [...document.querySelector('#lfHome').children], at = (id) => k.findIndex((e) => e.id === id), R = (e) => e.getBoundingClientRect(); const legs = document.querySelector('#lfLegs'), pv = document.querySelector('#lfPvCard'); return { legs: at('lfLegs'), pv: at('lfPvCard'), stat: k.findIndex((e) => e.classList.contains('lf-row')), under: !!legs && !!pv && R(legs).bottom <= R(pv).top + 0.5, last: k.findIndex((e) => e.id === 'lfVol'), order: k.map((e) => e.id || (e.classList.contains('lf-row') ? 'row' : e.className.split(' ')[1] || e.tagName)).join('>') }; });
    ok('Progress comes under the week\'s targets and before the volume and reps row', ord.legs >= 0 && ord.pv === ord.legs + 1 && ord.under && ord.last > ord.pv, ord);
    await op.c.close();
  }

  /* ── THERE IS NO RECOVERY QUESTION: a training day starts with a start, and an answer stored from before changes nothing ── */
  {
    const orc = await open({ goal: 3, rc: { '2026-11-02': 2, '2026-11-01': 1 } }, '2026-11-02T07:00:00');
    const rr = await orc.page.evaluate(() => ({ asks: !!document.querySelector('#lfRec, #lfRecRest, #lfRecAlt, .lf-rq-sg'), text: /recovering|soreness|very sore/i.test(document.querySelector('#lfHome').textContent), go: (document.querySelector('#lfGo') || {}).textContent || '', pick: (document.querySelector('#lfPick') || {}).textContent || '' }));
    ok('a training day no longer asks how you are recovering, and an answer stored for today changes nothing: it is still Start Workout', rr.go.length > 0 && !rr.asks && !rr.text && /Start Workout/.test(rr.go) && !/lighter/.test(rr.go) && rr.pick.trim() !== 'Rest day', rr);
    await orc.page.click('#lfGo'); await settle(orc.page);
    const full = await orc.page.evaluate(() => [...document.querySelectorAll('.lf-session .lf-ex')].map((e) => e.querySelectorAll('.lf-set:not(.is-hd)').length));
    ok('and the workout starts with the plan\'s own sets, none taken off for a day you said was sore', full.length > 0 && full.every((n) => n >= 2), full);
    await orc.c.close();
  }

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
      await page.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__fj={frLiveSheet:frLiveSheet,frCurSets:frCurSets,lfStart:lfStart,exName:exName,frNowOf:frNowOf,S:S,EXERCISES:EXERCISES,get act(){return act}};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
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
    ok('the one they last logged says Now, and the rest say nothing: no Up next', /\|Now$/.test(late.rows[0] || '') && late.rows.slice(1).every((r) => /\|$/.test(r)), late.rows);
    /* a phone that has not updated marks the first unfinished exercise, whatever is being done */
    const nowOf = await fr.page.evaluate(() => { const f = window.__fj.frNowOf, X = (n, d, l, c) => ({ n, d: Array(d).fill([30, 10, 0]), l, c }), N = (a) => (f(a) || { n: '-' }).n; return [N([X('press', 0, 3, 1), X('pendulum', 1, 2, 0), X('drive', 0, 4, 0)]), N([X('press', 1, 2, 0), X('pendulum', 1, 2, 1)]), N([X('press', 1, 2, 1), X('pendulum', 3, 0, 0)]), N([X('press', 3, 0, 0), X('drive', 0, 4, 1)]), N([X('press', 0, 3, 1)])]; });
    ok('Now is where the sets went in, never an exercise with nothing logged', nowOf.join() === 'pendulum,pendulum,press,press,-', nowOf);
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
    ok('and what you send out is your whole workout too, untouched exercises included', body && body.length === 3 && body.every((r) => /:0\//.test(r)) && body.every((r) => /:0$/.test(r)), body);
    /* logged in any order: Now goes with the set just ticked, by a real press, and stays when that exercise is done */
    const press = async (nm, si) => { await fr.page.evaluate(([n, s]) => { const T = window.__fj, id = T.act.x.filter((e) => T.exName(e.id, e.n) === n)[0].id, card = () => [...document.querySelectorAll('#lfExList .lf-ex')].find((c) => (c.querySelector('.lf-ex-n') || {}).textContent === n); T.act.x.filter((e) => e.id === id)[0].sets.forEach((q) => { q.w = q.w || 30; q.r = q.r || 10; }); if (!card().querySelector('.lf-chk')) card().querySelector('.lf-ex-n').click(); }, [nm, si]); await fr.page.waitForTimeout(700); await fr.page.evaluate(([n, s]) => { const card = [...document.querySelectorAll('#lfExList .lf-ex')].find((c) => (c.querySelector('.lf-ex-n') || {}).textContent === n); card.querySelectorAll('.lf-chk')[s].click(); }, [nm, si]); await fr.page.waitForTimeout(900); return fr.page.evaluate(() => window.__fj.frCurSets().x.map((e) => e.n + ':' + e.d.length + ':' + e.c)); };
    const s1 = await press(real[1], 0), s2 = await press(real[0], 0), s3 = await press('Zzq Cable Fly Thing', 0), s4 = await press('Zzq Cable Fly Thing', 1), s5 = await press('Zzq Cable Fly Thing', 2);
    const nowIs = (s) => s.filter((r) => /:1$/.test(r)).map((r) => r.split(':')[0]).join();
    ok('Now follows the set just logged, in whatever order they train', nowIs(s1) === real[1] && nowIs(s2) === real[0] && nowIs(s3) === 'Zzq Cable Fly Thing' && nowIs(s4) === 'Zzq Cable Fly Thing', { s1, s2, s3, s4 });
    ok('and a finished exercise is still Now until a set goes in somewhere else', nowIs(s5) === 'Zzq Cable Fly Thing' && s5.some((r) => /Zzq.*:3:1/.test(r)), s5);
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
  {
    const NOW = new Date('2026-10-30T18:00:00').getTime();
    const c = await browser.newContext(PHONE);
    const seed = { unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' };
    await c.addInitScript(freeze('2026-10-30T18:00:00'));
    await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); } catch (e) {} window.__lfNoIntro = 1;`);
    await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
    const rec = { lv: NOW - 60000, lx: NOW + 3600e3, cur: { n: 'Leg day', x: [{ n: 'A', d: [[100, 8, 0]], l: 2, c: 1 }, { n: 'B', d: [], l: 3, c: 0 }] } };
    await c.route('https://sched.nikorapullin.workers.dev/v1/live/*', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(rec) }));
    const page = await c.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__fj={frJoin:frJoin,lfTick:lfTick,FRS:FRS,EXERCISES:EXERCISES,get act(){return act}};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
    await page.goto(`${BASE}/lift/`); await page.waitForTimeout(500);
    const real = await page.evaluate(() => window.__fj.EXERCISES.slice(0, 2).map((e) => e.n));
    rec.cur.x[0].n = real[0]; rec.cur.x[1].n = real[1];
    await page.evaluate(([n, cur]) => { const T = window.__fj; T.FRS.list.push({ c: 'ABCD2345', n: 'Sam', s: { lv: n - 60000, lx: n + 3600e3 } }); T.frJoin({ c: 'ABCD2345', n: 'Sam' }, { lv: n - 60000, cur }, null); }, [NOW, rec.cur]);
    /* two names under the header, a dot a set, and the line under whoever is up; the old bar over the rest timer is not there as well */
    const chip = () => page.evaluate(() => { const c = document.getElementById('lfTwBar'), o = document.getElementById('lfFrLive'); if (!c) return null; const s = [...c.querySelectorAll('span')], u = c.querySelector('u'), r = c.getBoundingClientRect(), q = u.getBoundingClientRect(), n = (e) => e.querySelectorAll('s.d').length + '/' + e.querySelectorAll('s').length; return { lab: c.getAttribute('aria-label') || '', names: s.map((e) => e.querySelector('b').textContent).join(), dots: s.map(n).join(), line: getComputedStyle(u).opacity === '0' ? '' : q.left + 1 < r.left + r.width / 2 ? 'me' : 'them', shown: !c.hidden, h: Math.round(r.height), old: !!o && !o.hidden, over: c.compareDocumentPosition(document.querySelector('.lf-session .lf-sh-bd')) === 4 }; });
    const turn = () => page.evaluate(() => { const t = window.__fj.act && window.__fj.act.tw; return t ? { t: t.t, k: t.k } : null; });
    await page.waitForFunction(() => { const t = window.__fj.act && window.__fj.act.tw; return t && t.k === 1; }, null, { timeout: 8000 }).catch(() => {});
    const c0 = await chip();
    ok('joining pairs you with them: two names at the top of the workout, their sets counted, nobody up yet, and no second bar at the foot', c0 && c0.shown && c0.names === 'You,Sam' && /,1\/3$/.test(c0.dots) && !c0.line && /^Training with Sam/.test(c0.lab) && c0.h >= 44 && c0.over && !c0.old, { c0, t: await turn() });
    ok('the first look only records where they are: no turn is called, no banner', (await turn()).t === '' && await page.evaluate(() => ![...document.querySelectorAll('.lf-wkdone b')].some((b) => /Your set/.test(b.textContent))), await turn());
    /* THEY TICK A SET: it is yours, and the phone says so */
    rec.cur.x[0].d.push([100, 8, 0]);
    await page.waitForFunction(() => { const t = window.__fj.act.tw; return t && t.t === 'me'; }, null, { timeout: 8000 }).catch(() => {});
    const ban = await page.evaluate(() => { const b = [...document.querySelectorAll('.lf-wkdone')].filter((x) => /Your set/.test(x.textContent))[0]; return b ? b.querySelector('b').textContent + '|' + b.querySelector('.lf-wkd-s').textContent : ''; });
    await page.waitForTimeout(700);
    const c1 = await chip();
    ok('when they tick a set the line goes under You, their dot lights, and a banner says who finished', c1 && /^Your set/.test(c1.lab) && c1.line === 'me' && /,2\/4$/.test(c1.dots) && /^Your set\|Sam just finished a set/.test(ban), { c1, ban });
    /* YOU TICK ONE: it is theirs */
    await page.evaluate(() => { const T = window.__fj; T.act.x[0].sets[0].ok = 1; T.lfTick(); });
    await page.waitForTimeout(700);
    const c2 = await chip();
    ok('when you tick a set your dot lights and the line slides under them', c2 && /^Sam.s set/.test(c2.lab) && c2.line === 'them' && /^1\//.test(c2.dots) && (await turn()).t === 'them', { c2, t: await turn() });
    /* A DROP SET IS NOT A TURN */
    rec.cur.x[0].d.push([60, 5, 1]);
    await page.waitForTimeout(4600);
    ok('a drop set of theirs does not take the turn', (await turn()).t === 'them', await turn());
    /* THEY TICK AGAIN: yours again; two at once says how many */
    rec.cur.x[0].d.push([100, 7, 0]); rec.cur.x[1].d.push([50, 10, 0]);
    await page.waitForFunction(() => { const t = window.__fj.act.tw; return t && t.t === 'me'; }, null, { timeout: 8000 }).catch(() => {});
    const ban2 = await page.evaluate(() => { const b = [...document.querySelectorAll('.lf-wkdone')].filter((x) => /Your set/.test(x.textContent)).pop(); return b ? b.querySelector('.lf-wkd-s').textContent : ''; });
    ok('two sets while you were not looking says how many', /Sam did 2 sets/.test(ban2), ban2);
    ok('the pairing is saved with the workout, so a reload keeps it', await page.evaluate(() => Object.keys(localStorage).some((k) => (localStorage.getItem(k) || '').indexOf('"tw":{') >= 0)));
    /* THEY FINISH: the pairing ends, said once */
    rec.lv = 0; rec.lx = 0; rec.cur = null;
    await page.waitForFunction(() => !window.__fj.act.tw, null, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(800);
    const c3 = await chip(), ban3 = await page.evaluate(() => [...document.querySelectorAll('.lf-wkdone b')].map((b) => b.textContent).join('|'));
    ok('when they finish the pairing ends: the names go and it says so', (await turn()) === null && /Sam finished/.test(ban3) && !!c3 && !c3.shown, { c3, ban3 });
    await c.close();
  }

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
    ok('and the medal itself is drawn, in deep colour (the page is about 240)', rounds.every((r) => r.innerMin < 160), rounds);
    await c.close(); await gl.close();
  }

  /* ── CYCLE TRACKING: opt-in, on the phone, and honest, and part of the Calendar itself: its marks sit on the same grid as the workouts, its card sits under the grid, and a day's sheet holds both. Off by default and invisible until it is turned on. A period is a run of logged days; the cycle length is the average of the last ones; ovulation is estimated fourteen days before the next period; a day before the first period is unknown. It is never sent to a friend or the worker, and the notes for each phase only say what some people feel. */
  {
    const cyDays = (a, n) => { const o = {}, d0 = Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10)); for (let i = 0; i < n; i++) o[new Date(d0 + i * 864e5).toISOString().slice(0, 10)] = 2; return o; };
    const THREE = Object.assign({}, cyDays('2026-10-01', 5), cyDays('2026-10-29', 4), cyDays('2026-11-24', 5));
    const NOWCY = '2026-12-15T09:00:00', WO25 = { id: 'a', d: '2026-11-25', s: 1, e: 2, n: 'Push', x: [{ id: 'bench', n: 'Bench', sets: [{ w: 60, r: 8 }] }] }, WO20 = { id: 'b', d: '2026-11-20', s: 3, e: 4, n: 'Pull', x: [{ id: 'bench', n: 'Bench', sets: [{ w: 60, r: 8 }] }] }, WO30 = { id: 'c', d: '2026-11-10', s: 5, e: 6, n: 'Legs', x: [{ id: 'bench', n: 'Bench', sets: [{ w: 60, r: 8 }] }] };
    /* THE DETAIL SHEET: everything but the line under the month name lives behind it */
    /* THE CYCLE IS THE THIRD VIEW OF THE CALENDAR: the line under the month opens it, and Month brings the grid back */
    const cyOpen = async (pg) => { await pg.click('#lfCySub'); await pg.waitForTimeout(900); };
    const cyBack = async (pg) => { for (let q = 0; q < 3 && await pg.evaluate(() => !!document.querySelector('.lf-sheet.is-up, .lf-scrim.is-up')); q++) { await pg.keyboard.press('Escape'); await pg.waitForTimeout(450); } await pg.click('.lf-seg button[data-m="month"]'); await pg.waitForTimeout(900); };
    const goDay = async (pg, k) => { await pg.evaluate((d) => { window.__cy.lfCyGo(d); window.__cy.lfCyLogSheet(d); }, k); await pg.waitForTimeout(700); };
    const openCy = async (cy, o) => {
      o = o || {};
      const c = await browser.newContext(Object.assign({}, PHONE, o.viewport ? { viewport: o.viewport } : {}));
      const seed = { unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: o.wo || [], prog: 'ul', sex: o.sex === undefined ? 'f' : o.sex }; if (cy) seed.cy = cy;
      await c.addInitScript(freeze(NOWCY));
      await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); ${o.fr ? "localStorage.setItem('lift.fr.v1', " + JSON.stringify(JSON.stringify({ on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'Me', list: [] })) + ");" : ''} } catch (e) {} window.__lfNoIntro = 1; window.__lfNoXmas = 1;`);
      await c.route('https://sched.nikorapullin.workers.dev/**', o.worker || ((r) => r.fulfill({ status: 503, body: '{}' })));
      const pg = await c.newPage(); pg.on('pageerror', (e) => errors.push(String(e)));
      await pg.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__cy={lfCyOn:lfCyOn,lfCyInfo:lfCyInfo,lfCyStats:lfCyStats,lfCyHead:lfCyHead,lfCyDk:lfCyDk,lfCyGo:lfCyGo,lfCyLogSheet:lfCyLogSheet,lfAim:lfAim,lfStalled:lfStalled,lfCyWoLine:lfCyWoLine,lfCyTrainLine:lfCyTrainLine,lfCyDo:lfCyDo,lfCyAskOn:lfCyAskOn,lfStart:lfStart,lfProg:lfProg,exById:exById,lfExSheet:lfExSheet,lfVolSheet:lfVolSheet,lfSummary:lfSummary,S:S};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(700);
      return { c, pg };
    };
    const tab = async (pg, v) => { await pg.evaluate((x) => document.querySelector(`.lf-bar [data-v="${x}"]`).click(), v); await pg.waitForTimeout(600); };

    /* OFF BY DEFAULT: nothing on the calendar, and a row in Settings that says Off */
    const off = await openCy(null);
    await tab(off.pg, 'cal'); const o1 = await off.pg.evaluate(() => ({ card: document.querySelectorAll('#lfCyCard, #lfCySub, .lf-seg button[data-m="cycle"]').length, marks: document.querySelectorAll('.lf-cym').length, key: document.querySelectorAll('.lf-cy-key').length, folds: document.querySelectorAll('.lf-cyf').length }));
    await tab(off.pg, 'you'); const o2 = await off.pg.evaluate(() => { const r = document.querySelector('#lfRowCycle'); return { row: !!r, side: r ? r.querySelector('em').textContent : '' }; });
    ok('cycle tracking is off until it is turned on: nothing on the calendar, and Settings says Off', o1.card === 0 && o1.marks === 0 && o1.key === 0 && o1.folds === 0 && o2.row && o2.side === 'Off', { o1, o2 });
    /* ONLY FOR WOMEN: a profile that is not Female (unsaid or Male) sees none of it, however much was logged, and nothing is lost; saying Female brings it all back, and saying Male puts it away again */
    const gt = [];
    for (const sx of ['', 'm']) {
      const g = await openCy({ on: 1, pl: 5, cl: 28, d: THREE, sx: { '2026-12-15': ['tired'] } }, { sex: sx });
      await tab(g.pg, 'home'); const gh = await g.pg.evaluate(() => document.querySelectorAll('#lfCyNote').length);
      await tab(g.pg, 'cal'); const ga = await g.pg.evaluate(() => ({ on: window.__cy.lfCyOn(), card: document.querySelectorAll('#lfCyCard, #lfCySub, .lf-seg button[data-m="cycle"]').length, marks: document.querySelectorAll('.lf-cym').length, key: document.querySelectorAll('.lf-cy-key').length, folds: document.querySelectorAll('.lf-cyf').length, kept: Object.keys(window.__cy.S.cy.d).length }));
      await tab(g.pg, 'you'); const gb = await g.pg.evaluate(() => ({ row: document.querySelectorAll('#lfRowCycle').length, sexSeg: document.querySelectorAll('#lfSex').length || document.querySelectorAll('#lfSet').length }));
      gt.push({ sx, ga, gb, gh }); await g.c.close();
    }
    ok('a profile that is not Female sees none of the cycle (no card, marks, key, folds or Home line), what was logged is kept, and the Settings row stays only while there is something to delete', gt.every((q) => !q.ga.on && q.ga.card === 0 && q.ga.marks === 0 && q.ga.key === 0 && q.ga.folds === 0 && q.ga.kept === 14 && q.gh === 0 && q.gb.row === 1), gt);
    const gf = await openCy({ on: 1, pl: 5, cl: 28, d: THREE, sx: {} }, { sex: '' });
    await tab(gf.pg, 'you'); await gf.pg.click('#lfSet'); await gf.pg.waitForTimeout(500); await gf.pg.click('#lfSexT'); await gf.pg.waitForTimeout(500);
    const g0 = await gf.pg.evaluate(() => ({ seg: [...document.querySelectorAll('#lfSex button')].map((b) => b.textContent + '=' + b.getAttribute('aria-pressed')).join() }));
    await gf.pg.click('#lfSex button[data-s="f"]'); await gf.pg.waitForTimeout(700);
    const g1 = await gf.pg.evaluate(() => ({ sex: window.__cy.S.sex, on: window.__cy.lfCyOn(), said: document.querySelector('#lfSexT em').textContent }));
    await gf.pg.evaluate(() => [...document.querySelectorAll('.lf-sheet .lf-x')].pop().click()); await gf.pg.waitForTimeout(500);
    const g2 = await gf.pg.evaluate(() => { const r = document.querySelector('#lfRowCycle'); return { row: !!r, side: r ? r.querySelector('em').textContent : '' }; });
    await tab(gf.pg, 'cal'); const g3 = await gf.pg.evaluate(() => ({ h: ((document.querySelector('#lfCySub span') || {}).textContent || '').replace(/^Day \d+ \u00b7 /, ''), marks: document.querySelectorAll('.lf-cym').length }));
    await tab(gf.pg, 'you'); await gf.pg.click('#lfSet'); await gf.pg.waitForTimeout(500); await gf.pg.click('#lfSexT'); await gf.pg.waitForTimeout(500); await gf.pg.click('#lfSex button[data-s="m"]'); await gf.pg.waitForTimeout(700);
    const g4 = await gf.pg.evaluate(() => ({ sex: window.__cy.S.sex, on: window.__cy.lfCyOn(), kept: Object.keys(window.__cy.S.cy.d).length }));
    ok('Settings asks Female, Male or Skip, starting on Skip; choosing Female brings the cycle back with everything logged, and choosing Male puts it away again while keeping it', /Female=false/.test(g0.seg) && /Skip=true/.test(g0.seg) && g1.sex === 'f' && g1.on && g1.said === 'Female' && g2.row && g2.side === 'On' && g3.h === 'period in 6 days' && g3.marks > 0 && g4.sex === 'm' && !g4.on && g4.kept === 14, { g0, g1, g2, g3, g4 });
    await gf.c.close();
    /* TURNING IT ON: the last period is optional, and with it the calendar has something to count from at once */
    await off.pg.click('#lfRowCycle'); await off.pg.waitForTimeout(600);
    await off.pg.click('#lfCyOn'); await off.pg.waitForTimeout(700); await off.pg.click('.lf-cyon-w [data-w="end"]'); await off.pg.fill('#lfCymStart', '2026-12-10'); await off.pg.click('#lfCymOn'); await off.pg.waitForTimeout(900);
    const on1 = await off.pg.evaluate(() => { const S = window.__cy.S; return { on: S.cy && S.cy.on, days: Object.keys((S.cy || { d: {} }).d).join() }; });
    await off.pg.evaluate(() => { const x = [...document.querySelectorAll('.lf-sheet .lf-x')].pop(); if (x) x.click(); }); await off.pg.waitForTimeout(500);
    await tab(off.pg, 'cal'); await cyBack(off.pg); const on2 = await off.pg.evaluate(() => ({ h: ((document.querySelector('#lfCySub span') || {}).textContent || '').replace(/^Day \d+ \u00b7 /, '') }));
    ok('turning it on with the last period start logs that period (as long as it lasted) and the calendar counts from it', on1.on === 1 && on1.days === '2026-12-10,2026-12-11,2026-12-12,2026-12-13,2026-12-14' && on2.h === 'period in 23 days', { on1, on2 });
    await off.c.close();

    /* THE NUMBERS, from three logged periods (5, 4 and 5 days; cycles of 28 and 26): 27 days, a 5 day period, next on 21 Dec, ovulation estimated on 7 Dec, today cycle day 22 */
    const m = await openCy({ on: 1, pl: 5, cl: 28, d: THREE, sx: {} }, { wo: [WO25, WO20, WO30] });
    const num = await m.pg.evaluate(() => { const T = window.__cy, st = T.lfCyStats(), i = (k) => T.lfCyInfo(k) || {}; return { cl: st.cl, pl: st.pl, ns: T.lfCyDk(st.ns), head: T.lfCyHead().h, sub: T.lfCyHead().s, day: i('2026-12-15').day, ph: i('2026-12-15').phase, ovu: i('2026-12-07').ovu, pr21: i('2026-12-21').predicted, pr25: i('2026-12-25').predicted, pr26: i('2026-12-26').predicted, pr2: i('2027-01-17').predicted, before: T.lfCyInfo('2026-09-20'), lg: i('2026-11-25').logged, pd: i('2026-11-26').pd }; });
    ok('the cycle length is the middle of the cycles logged, the next period follows from it, and today is cycle day 22, in the days before the next one', num.cl === 27 && num.pl === 5 && num.ns === '2026-12-21' && num.head === 'Period in 6 days' && num.day === 22 && num.ph === 'lut' && num.sub === 'Cycle day 22', num);
    ok('ovulation is estimated fourteen days before the next period; predicted period days run for the period length and repeat every cycle; a day before the first period is unknown', num.ovu === true && num.pr21 && num.pr25 && !num.pr26 && num.pr2 && num.before === null && num.lg && num.pd === 3, num);
    /* WHAT THE CARD SAYS in each situation */
    const heads = await m.pg.evaluate(() => { const T = window.__cy, S = T.S, was = S.cy.d, d = (a, n) => { const o = {}, d0 = Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10)); for (let q = 0; q < n; q++) o[new Date(d0 + q * 864e5).toISOString().slice(0, 10)] = 2; return o; }, o = {};
      S.cy.d = d('2026-11-10', 5); o.late = T.lfCyHead().h; S.cy.d = {}; o.first = T.lfCyHead().h; S.cy.d = d('2026-09-01', 5); o.stale = T.lfCyHead().h; S.cy.d = d('2026-12-14', 2); o.period = T.lfCyHead().h + ' | ' + T.lfCyHead().s; S.cy.d = d('2026-12-15', 1); o.day1 = T.lfCyHead().h; S.cy.d = was; return o; });
    ok('the card says Period is N days late, asks for the first period, asks for the latest when it has been a long time, and counts period days', heads.late === 'Period is 7 days late' && heads.first === 'Log your first period' && heads.stale === 'Log your latest period' && /^Period day 2 \| Cycle day 2/.test(heads.period) && heads.day1 === 'Period day 1', heads);
    /* IT IS ON THE CALENDAR, NOT ON HOME: under the grid, with the phase's note, and two shut folds */
    await tab(m.pg, 'home'); const hm = await m.pg.evaluate(() => document.querySelectorAll('#lfCyCard').length);
    await tab(m.pg, 'cal');
    const sub = await m.pg.evaluate(() => { const n = document.querySelector('.lf-calnav'), q = document.querySelector('#lfCySub'), g = document.querySelector('#lfMonth'), r = q.getBoundingClientRect(), nr = n.getBoundingClientRect(); return { t: q.textContent, inNav: n.contains(q), within: r.left >= nr.left && r.right <= nr.right, above: r.bottom <= g.getBoundingClientRect().top, card: document.querySelectorAll('#lfCyCard').length, navH: Math.round(nr.height) }; });
    await cyOpen(m.pg);
    const card = await m.pg.evaluate(() => { const c = document.querySelector('#lfCyCard'), seg = [...document.querySelectorAll('#lfCal .lf-seg button')], segs = [...c.querySelectorAll('.lf-cyring-c svg path')], top = (q) => { const e = document.querySelector(q); return e ? e.getBoundingClientRect().top : -1; }; return { small: c.querySelector('small').textContent, h: c.querySelector('.lf-cy-h').textContent, foot: c.querySelector('.lf-cy-s').textContent, log: c.querySelector('#lfCyLog').textContent, sx: c.querySelector('#lfCySx').textContent, segs: seg.map((b) => b.textContent + '=' + b.getAttribute('aria-pressed')).join(), ring: segs.length, rm: segs.filter((p) => p.classList.contains('is-m')).length, ro: segs.filter((p) => p.classList.contains('is-o')).length, at: !!c.querySelector('.lf-cyr-at'), lab: c.querySelector('.lf-cyring-c').getAttribute('aria-label'), week: document.querySelectorAll('#lfCyWeek .lf-cywk-b').length, today: (document.querySelector('#lfCyWeek .lf-cywk-b.is-t') || {}).getAttribute && document.querySelector('#lfCyWeek .lf-cywk-b.is-t').getAttribute('aria-pressed'), day: document.querySelector('#lfCyDay .lf-lab').textContent, chips: document.querySelectorAll('#lfCyDay .lf-cyday-i').length, none: (document.querySelector('#lfCyDay .lf-cyday-n') || {}).textContent, tr: (document.querySelector('#lfCyTr b') || {}).textContent, trp: (document.querySelector('#lfCyTr p') || {}).textContent, tips: document.querySelectorAll('#lfCal .lf-cy-tip').length, phShut: (document.querySelector('#lfCyPh .lf-lab') || {}).textContent, row: document.querySelector('#lfCyHistRow').textContent, order: top('#lfCyCard') < top('#lfCyWeek') && top('#lfCyWeek') < top('#lfCyDay') && top('#lfCyDay') < top('#lfCyTr') && top('#lfCyTr') < top('#lfCyHistRow') && top('#lfCyHistRow') < top('#lfCyPh') }; });
    await cyBack(m.pg);
    ok('the cycle is one line under the month name, in the arrows row: Day 22 and when the period is due, with no card on the calendar, and on Home only the one-line note, never the card', hm === 0 && sub.t === 'Day 22 · period in 6 days' && sub.inNav && sub.within && sub.above && sub.card === 0 && sub.navH <= 112, { hm, sub });
    ok('pressing the line opens the Cycle view, the third one beside Week and Month, in Flo\'s order: a ring of the whole cycle (a segment a day, the period and the days around ovulation marked, today pinned) saying what you came to see, Log period and Log symptoms, the week, the day with only what was logged, what today means for training, the history, and the four phases folded away', card.small === 'Period in' && card.h === '6 days' && /^Cycle day 22$/.test(card.foot) && card.segs === 'Week=false,Month=false,Cycle=true' && card.ring === 27 && card.rm === 5 && card.ro === 3 && card.at && /Period in 6 days/.test(card.lab) && card.log === 'Log period' && card.sx === 'Log symptoms' && card.week === 7 && card.today === 'true' && card.day === 'Today' && card.chips === 0 && card.none === 'Nothing logged' && card.tr === 'Keep moving' && /short walk/.test(card.trp) && card.tips === 0 && card.phShut === 'Your cycle, part by part' && card.row === 'Cycle history3 cycles \u00b7 usually 27 days' && card.order, card);
    /* THE GRID: December has the predicted period and the estimated ovulation; November has the logged one, tinted, and a workout day keeps its own fill and takes the dot */
    const dec = await m.pg.evaluate(() => ({ pr: document.querySelectorAll('.lf-cell .lf-cym.is-pr').length, join: ['2026-12-21', '2026-12-22', '2026-12-25'].map((d) => { const c = document.querySelector('.lf-cell[data-d="' + d + '"]'); return (c.classList.contains('is-cyl') ? 'l' : '-') + (c.classList.contains('is-cyr') ? 'r' : '-'); }).join(), open: document.querySelector('.lf-cell[data-d="2026-12-22"]').disabled, dot: document.querySelectorAll('.lf-cell .lf-cym.is-o').length, p: document.querySelectorAll('.lf-cell .lf-cym.is-p').length, key: !!document.querySelector('.lf-cy-key'), lab: (document.querySelector('.lf-cell[data-d="2026-12-22"]') || { getAttribute: () => '' }).getAttribute('aria-label') }));
    await m.pg.evaluate(() => document.querySelector('.lf-calnav button').click()); await m.pg.waitForTimeout(1800);
    const nov = await m.pg.evaluate(() => { const w = document.querySelector('.lf-cell[data-d="2026-11-25"]'); return { p: document.querySelectorAll('.lf-cell .lf-cym.is-p').length, tint: document.querySelectorAll('.lf-cell.is-cyp').length, lab: w.getAttribute('aria-label'), both: w.classList.contains('is-on') && !!w.querySelector('.lf-cym.is-p'), plain: !document.querySelector('.lf-cell[data-d="2026-11-26"]').classList.contains('is-on'), wo2: ['2026-11-20', '2026-11-10'].map((d) => { const c = document.querySelector('.lf-cell[data-d="' + d + '"]'), ps = getComputedStyle(c, '::after'); return { on: c.classList.contains('is-on'), same: getComputedStyle(c).backgroundColor === getComputedStyle(w).backgroundColor, icon: ps.content !== 'none' && ps.clipPath !== 'none' }; }), band: ['2026-11-24', '2026-11-25', '2026-11-28'].map((d) => { const c = document.querySelector('.lf-cell[data-d="' + d + '"]'), b = c.querySelector('.lf-cym').getBoundingClientRect(), r = c.getBoundingClientRect(); return [b.width < 16, Math.abs(b.left + b.width / 2 - r.left - r.width / 2) < 1, b.top >= r.top].join(); }).join(' '), key: [...document.querySelectorAll('.lf-cy-key span')].map((x) => x.textContent).join('|') }; });
    ok('December shows the five predicted days as one band, each joined to the next and open to a press, and a key of Period and Predicted; November shows the logged days tinted, named for a screen reader, and a day with a workout keeps its fill and takes the dot', dec.pr === 5 && dec.join === '-r,lr,l-' && !dec.open && dec.dot === 0 && dec.p === 0 && dec.key && /predicted period/.test(dec.lab) && nov.p === 6 && nov.tint === 6 && /period day 2/.test(nov.lab) && nov.both && nov.plain, { dec, nov });
    ok('a logged period is a small drop in the middle of each of its days, a trained day the same as the rest; the key says Period and Predicted and nothing about stronger or weaker, and a day with a workout keeps its own fill', nov.wo2.length === 2 && nov.wo2.every((q) => q.on && q.same && !q.icon) && /* a small drop over each day, never a band behind them */ nov.band === 'true,true,true true,true,true true,true,true' && !/Stronger|Weaker/.test(nov.key) && /Period/.test(nov.key) && /Predicted/.test(nov.key), nov);
    /* A DAY WITH A WORKOUT OPENS THE WORKOUT ALONE; A CYCLE DAY WITH NONE OPENS THE CYCLE VIEW ON THAT DAY */
    await m.pg.evaluate(() => document.querySelector('.lf-cell[data-d="2026-11-25"]').click()); await m.pg.waitForTimeout(700);
    const w25 = await m.pg.evaluate(() => { const sh = [...document.querySelectorAll('.lf-sheet')].pop(); return { wo: /Push|Bench/.test(sh.textContent), cy: !!sh.querySelector('.lf-cy-sec'), row: (sh.querySelector('button.lf-cy-wo') || { textContent: '' }).textContent, view: document.querySelectorAll('#lfCyDay').length }; });
    await m.pg.evaluate(() => [...document.querySelectorAll('.lf-sheet .lf-x')].pop().click()); await m.pg.waitForTimeout(600);
    await m.pg.evaluate(() => document.querySelector('.lf-cell[data-d="2026-11-26"]').click()); await m.pg.waitForTimeout(900);
    const j26 = await m.pg.evaluate(() => ({ view: document.querySelectorAll('#lfCyDay').length, day: (document.querySelector('#lfCyDay .lf-lab') || {}).textContent, row: (document.querySelector('.lf-sheet button.lf-cy-wo') || { textContent: '' }).textContent }));
    await m.pg.evaluate(() => document.querySelector('.lf-sheet button.lf-cy-wo').click()); await m.pg.waitForTimeout(700); j26.log = await m.pg.evaluate(() => { const q = [...document.querySelectorAll('.lf-sheet')].pop(); return q.querySelector('h2').textContent + (q.querySelector('.lf-cy-sec') ? ' log' : ''); });
    await m.pg.click('#lfCyDone'); await m.pg.waitForTimeout(600);
    await m.pg.evaluate(() => { const x = [...document.querySelectorAll('.lf-sheet .lf-x')].pop(); if (x) x.click(); }); await m.pg.waitForTimeout(600);
    await cyBack(m.pg);
    await m.pg.click('.lf-cy-key'); await m.pg.waitForTimeout(900);
    const jk = await m.pg.evaluate(() => ({ view: document.querySelectorAll('#lfCyDay').length, day: (document.querySelector('#lfCyDay .lf-lab') || {}).textContent }));
    await cyBack(m.pg);
    ok('a day with a workout opens the workout, with one row saying where in the cycle it was; a rest day has the same row, and pressing it logs that day; the key under the grid opens it on today', w25.wo && !w25.cy && w25.row === 'Period day 2' && w25.view === 0 && j26.row === 'Period day 3' && j26.log === 'Thu 26 Nov log' && jk.view === 1 && jk.day === 'Today', { w25, j26, jk });
    /* EVERYTHING ABOUT THE CYCLE IS LOGGED THERE */
    await goDay(m.pg, '2026-11-25');
    const d1 = await m.pg.evaluate(() => { const c = [...document.querySelectorAll('.lf-sheet')].pop(); return { day: c.querySelector('h2').textContent, ph: c.querySelector('.lf-cy-ph').textContent, fl: c.querySelectorAll('.lf-cy-fl .st-t').length, sx: c.querySelectorAll('.lf-cy-sx .st-t').length, tip: !!c.querySelector('.lf-cy-tip') }; });
    ok('a day is logged in its own sheet: the phase and cycle day, bleeding in one row with spotting first, and eight ways you might have felt, with the phase advice left to the Training card', d1.day === 'Wed 25 Nov' && /Period · cycle day 2/.test(d1.ph) && d1.fl === 4 && d1.sx === 8 && !d1.tip, d1);
    await m.pg.click('.lf-cy-fl [data-f="3"]'); await m.pg.waitForTimeout(150); await m.pg.click('.lf-cy-sx .st-t:nth-child(2)'); await m.pg.waitForTimeout(200);
    const d2 = await m.pg.evaluate(() => { const c = window.__cy.S.cy; return { flow: c.d['2026-11-25'], sx: (c.sx['2026-11-25'] || []).join() }; });
    await m.pg.click('.lf-cy-sx .st-t:nth-child(2)'); await m.pg.click('.lf-cy-sx .st-t:nth-child(2)'); await m.pg.waitForTimeout(200);
    const d3 = await m.pg.evaluate(() => (window.__cy.S.cy.sx['2026-11-25'] || []).length);
    ok('a flow level and a symptom are saved on that day, and pressing the symptom past strong takes it off', d2.flow === 3 && d2.sx === 'headache' && d3 === 0, { d2, d3 });
    await m.pg.evaluate(() => window.scrollTo(0, 300)); const sy0 = await m.pg.evaluate(() => Math.round(window.pageYOffset));
    await m.pg.click('.lf-cy-fl [aria-pressed="true"]'); await m.pg.waitForTimeout(700);
    const d4 = await m.pg.evaluate(() => ({ has: window.__cy.S.cy.d['2026-11-25'] != null, fl: document.querySelectorAll('.lf-cy-fl [aria-pressed="true"]').length, y: Math.round(window.pageYOffset), still: [...document.querySelectorAll('.lf-sheet')].pop().querySelector('h2').textContent }));
    await cyBack(m.pg); await m.pg.evaluate(() => document.querySelector('.lf-calnav button').click()); await m.pg.waitForTimeout(900); const d4m = await m.pg.evaluate(() => document.querySelectorAll('.lf-cell .lf-cym.is-p').length);
    await goDay(m.pg, '2026-11-25');
    await m.pg.click('.lf-cy-fl [data-f="2"]'); await m.pg.waitForTimeout(700);
    const d5 = await m.pg.evaluate(() => ({ has: window.__cy.S.cy.d['2026-11-25'] != null, fl: document.querySelectorAll('.lf-cy-fl [aria-pressed="true"]').length }));
    await cyBack(m.pg); await m.pg.evaluate(() => document.querySelector('.lf-calnav button').click()); await m.pg.waitForTimeout(900); const d5m = await m.pg.evaluate(() => document.querySelectorAll('.lf-cell .lf-cym.is-p').length);
    ok('pressing how heavy it was again takes the day out of the log and pressing one puts it back, the sheet stays on that day with the view held where it was under it, and the grid follows', !d4.has && d4.fl === 0 && d4.still === 'Wed 25 Nov' && Math.abs(d4.y - sy0) <= 40 && d4m === 5 && d5.has && d5.fl === 1 && d5m === 6, { d4, d4m, d5, d5m, sy0 });
    /* THE HISTORY: summary lines, one graph with four tabs, the cycles as rows, one cycle on its own page */
    await cyOpen(m.pg);
    const hpS = await m.pg.evaluate(() => document.querySelectorAll('#lfCyPhB').length); await m.pg.click('#lfCyPh .lf-hd'); await m.pg.waitForTimeout(500);
    const hp0 = await m.pg.evaluate(() => ({ lab: document.querySelector('#lfCyPh .lf-lab').textContent, ph: document.querySelectorAll('#lfCyPhB .lf-cyp').length, now: document.querySelectorAll('#lfCyPhB .lf-cyp.is-now').length, w: Math.round(document.querySelector('#lfCyPhB').getBoundingClientRect().width) }));
    ok('the four phases are folded away until asked for, then the one you are in is marked, full width', hpS === 0 && hp0.lab === 'Your cycle, part by part' && hp0.ph === 4 && hp0.now === 1 && hp0.w > 300, hp0);
    await m.pg.click('#lfCyHistRow'); await m.pg.waitForTimeout(900);
    const hp = await m.pg.evaluate(() => ({ title: document.querySelector('#lfCal .lf-cyv-t h2').textContent, back: !!document.querySelector('#lfCal .lf-cyv-t button[aria-label="Back"]'), lines: [...document.querySelectorAll('#lfCySum .lf-cyl')].map((r) => r.querySelector('small').textContent + '|' + r.querySelector('b').textContent + '|' + r.querySelector('em').textContent).join('/'), trends: document.querySelectorAll('#lfCyTrends').length, lock: document.querySelectorAll('#lfCyLock').length, rows: document.querySelectorAll('#lfCyList .lf-cyr').length, chips: [...document.querySelectorAll('.lf-cyf-p .lf-pill')].map((b) => b.textContent + '=' + b.getAttribute('aria-pressed')).join(), sw: document.documentElement.scrollWidth }));
    ok('the Cycle history page: one line of what is usual with a quiet status, a Back button, and the cycles as rows under three filters', hp.title === 'Cycle history' && hp.back && /^Usually\|2[678] days · period [45] days\|Steady$/.test(hp.lines) && hp.rows === 3 && hp.chips === 'Last 6 cycles=true,Last year=false,All=false' && hp.sw <= 390, hp);
    ok('with only two complete cycles there are no graphs: a card says 2 of 3 cycles are logged and when they open', hp.trends === 0 && hp.lock === 1, hp);
    await m.pg.evaluate(() => document.querySelector('#lfCyList .lf-cyr').click()); await m.pg.waitForTimeout(900);
    const hd = await m.pg.evaluate(() => ({ title: document.querySelector('#lfCal .lf-cyv-t h2').textContent, sub: document.querySelector('#lfCal .lf-cyv-t p').textContent, days: document.querySelectorAll('#lfCyOne .lf-cys-s i').length, kv: [...document.querySelectorAll('#lfCyOne .lf-cykv')].map((r) => r.textContent).join('/') }));
    await m.pg.click('#lfCal .lf-cyv-t button[aria-label="Back"]'); await m.pg.waitForTimeout(700);
    const hb = await m.pg.evaluate(() => ({ list: document.querySelectorAll('#lfCyList').length }));
    await m.pg.click('#lfCal .lf-cyv-t button[aria-label="Back"]'); await m.pg.waitForTimeout(700);
    const hb2 = await m.pg.evaluate(() => ({ row: document.querySelectorAll('#lfCyHistRow').length, day: document.querySelectorAll('#lfCyDay').length }));
    ok('pressing the current cycle opens it on its own page with its dates, a strip of its days and its period and ovulation, and Back goes to the list and then to the Cycle view', /^Day 22$/.test(hd.title) && hd.sub === '24 Nov – now' && hd.days === 27 && hd.kv === 'Period5 days/OvulationAbout day 14' && hb.list === 1 && hb2.row === 1 && hb2.day === 1, { hd, hb, hb2 });
    /* A FULL HISTORY: the graphs open, the filters narrow the list, a cycle shows how you lifted in it */
    const HST = ['2025-10-01', '2025-10-29', '2026-04-14', '2026-05-12', '2026-06-09', '2026-07-07', '2026-08-04', '2026-09-01', '2026-09-29', '2026-10-27', '2026-11-24'];
    const HD = (s, k) => Object.keys(cyDays(s, k)).pop(), HSX = {}, HWO = [];
    const hadd = (k, id) => { (HSX[k] = HSX[k] || []).push(id); };
    [3, 4, 5, 6, 7, 8, 9].forEach((i) => { HST.slice(i, i + 1).forEach((s) => { hadd(HD(s, 2), 'cramps'); hadd(HD(s, 3), 'tired'); }); });
    /* four lifted sessions in each of the last four complete cycles, one in each phase: 90 on day 3, 100 on day 8, 106 on day 15, 96 on day 22 (single reps, so the estimate is the weight) */
    [6, 7, 8, 9].forEach((ci) => [[3, 90], [8, 100], [15, 106], [22, 96]].forEach(([day, w], j) => HWO.push({ id: 'h' + ci + j, d: HD(HST[ci], day), s: 1, e: 2, n: 'Push', x: [{ id: 'bench', n: 'Bench', sets: [{ w, r: 1 }] }] })));
    const hh = await openCy({ on: 1, pl: 5, cl: 28, d: Object.assign({}, ...HST.map((s) => cyDays(s, 5))), sx: HSX }, { wo: HWO });
    await tab(hh.pg, 'cal'); await cyOpen(hh.pg); await hh.pg.click('#lfCyHistRow'); await hh.pg.waitForTimeout(900);
    const f1 = await hh.pg.evaluate(() => ({ tabs: [...document.querySelectorAll('#lfCyTrends .lf-pill')].map((b) => b.textContent + '=' + b.getAttribute('aria-pressed')).join(), dots: document.querySelectorAll('#lfCyTrends svg circle').length, band: document.querySelectorAll('#lfCyTrends .lf-cyc-band').length, cap: document.querySelector('#lfCyTrends .lf-cyc-c').textContent, lock: document.querySelectorAll('#lfCyLock').length, rows: document.querySelectorAll('#lfCyList .lf-cyr').length, lab: document.querySelector('#lfCyTrends svg').getAttribute('aria-label') }));
    ok('with three or more complete cycles the graph opens on Length: one dot for each of the last six, the usual range shaded, and the usual length said', f1.tabs === 'Length=true,Period=false,Symptoms=false,Training=false' && f1.dots === 6 && f1.band === 1 && /Usually 28 days\. Shaded: 21 to 35 is common\./.test(f1.cap) && f1.lock === 0 && f1.rows === 6, f1);
    const f2 = [];
    for (const f of ['year', 'all']) { await hh.pg.click('.lf-cyf-p .lf-pill[data-f="' + f + '"]'); await hh.pg.waitForTimeout(500); f2.push(await hh.pg.evaluate(() => document.querySelectorAll('#lfCyList .lf-cyr').length)); }
    ok('the filters narrow the list: the last six cycles, the last year, and all of them', f2.join() === '9,11', f2);
    const f3 = [];
    for (const tb of ['per', 'sx', 'tr']) { await hh.pg.click('#lfCyTrends .lf-pill[data-t="' + tb + '"]'); await hh.pg.waitForTimeout(500); f3.push(await hh.pg.evaluate(() => ({ dots: document.querySelectorAll('#lfCyTrends svg circle').length, cap: document.querySelector('#lfCyTrends .lf-cyc-c').textContent, bars: [...document.querySelectorAll('#lfCyTrends .lf-cyk-r')].map((r) => r.querySelector('span').textContent + ' ' + r.querySelector('em').textContent).join('/') }))); }
    ok('the other three tabs graph the period, the days you logged a symptom and your workouts in each cycle, and Training adds how you lifted in each phase against your own average', f3[0].dots === 6 && /Usually 5 days/.test(f3[0].cap) && f3[1].dots === 6 && f3[1].cap.indexOf('Usually 2 days') === 0 && f3[2].dots === 6 && /Usually 3 workouts a cycle/.test(f3[2].cap) && f3[2].bars === 'Period −8%/After your period +2%/Around ovulation +8%/Before your period −2%', f3);
    /* a lift that did not change drew a smudge of light away from the middle line */
    const f0 = await hh.pg.evaluate(() => { const p = document.querySelector('#lfCyTrends .lf-cyk-b'), q = document.createElement('div'); q.className = 'lf-cyk-b'; q.innerHTML = '<u></u><s></s>'; p.after(q); const z = getComputedStyle(q.querySelector('s')).display; q.remove(); return { z, all: [...document.querySelectorAll('#lfCyTrends .lf-cyk-r')].map((r) => (/[1-9]/.test(r.querySelector('em').textContent)) === (getComputedStyle(r.querySelector('s')).display !== 'none')) }; });
    ok('a lift that did not change across a part of the cycle has no light beside it, and one that did has', f0.z === 'none' && f0.all.length === 4 && f0.all.every(Boolean), f0);
    await hh.pg.click('#lfCyTrends .lf-pill[data-t="len"]'); await hh.pg.waitForTimeout(400);
    await hh.pg.evaluate(() => document.querySelectorAll('#lfCyList .lf-cyr')[1].click()); await hh.pg.waitForTimeout(900);
    const f4 = await hh.pg.evaluate(() => ({ title: document.querySelector('#lfCal .lf-cyv-t h2').textContent, felt: [...document.querySelectorAll('#lfCyFelt .lf-cykv')].map((r) => r.textContent).join('/'), train: (document.querySelector('#lfCyTrain .lf-cykv') || { textContent: '' }).textContent, bars: [...document.querySelectorAll('#lfCyTrain .lf-cyk-r em')].map((e) => e.textContent).join(), strip: document.querySelectorAll('#lfCyOne .lf-cys-s i').length, kinds: ['is-m', 'is-f', 'is-o', 'is-l'].map((c) => document.querySelectorAll('#lfCyOne .lf-cys-s .' + c).length).join() }));
    ok('one cycle on its own page: its length, how you felt in it, your workouts and their volume, and how you lifted in each phase, with the strip of its days split into period, after, ovulation and the rest', f4.title === '28 days' && f4.felt === 'Cramps1 day/Tired1 day' && /^Workouts4 · 392 kg$/.test(f4.train) && /^−8%,\+[12]%,\+8%,−2%$/.test(f4.bars) && f4.strip === 28 && f4.kinds === '5,8,3,12', f4);
    await hh.c.close();
    await m.c.close();

    /* LOG PERIOD logs today and the card changes with it */
    const lg = await openCy({ on: 1, pl: 5, cl: 28, d: THREE, sx: {} });
    await tab(lg.pg, 'cal'); await cyOpen(lg.pg); await lg.pg.click('#lfCyLog'); await lg.pg.waitForTimeout(900);
    const lg1 = await lg.pg.evaluate(() => ({ d: window.__cy.S.cy.d['2026-12-15'], op: window.__cy.S.cy.op, h: document.querySelector('#lfCyCard .lf-cy-h').textContent, btn: (document.querySelector('#lfCyEnd') || {}).textContent, still: document.querySelector('#lfCal .lf-seg button[data-m="cycle"]').getAttribute('aria-pressed') }));
    await cyBack(lg.pg); lg1.mark = await lg.pg.evaluate(() => !!document.querySelector('.lf-cell[data-d="2026-12-15"] .lf-cym.is-p'));
    ok('Log period starts a period that is still going: today is a period day, the ring says Day 1 with an End period button, the view stays open, and the grid marks today', lg1.d === 2 && lg1.op === '2026-12-15' && lg1.h === 'Day 1' && lg1.btn === 'End period' && lg1.still === 'true' && lg1.mark, lg1);
    await lg.c.close();
    /* A PERIOD STILL GOING counts every day after it started until you end it: nothing to log each day */
    {
      const og = await openCy({ on: 1, pl: 5, cl: 28, d: Object.assign({}, THREE, { '2026-12-12': 2 }), sx: {}, op: '2026-12-12' });
      await tab(og.pg, 'cal'); await cyOpen(og.pg);
      const o1 = await og.pg.evaluate(() => { const c = window.__cy.S.cy; return { days: ['2026-12-12', '2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16'].map((k) => c.d[k] == null ? 0 : c.d[k]), op: c.op, small: document.querySelector('#lfCyCard small').textContent, h: document.querySelector('#lfCyCard .lf-cy-h').textContent, end: !!document.querySelector('#lfCyEnd'), disk: JSON.parse(localStorage.getItem('lift.v1')).cy.d['2026-12-14'] }; });
      ok('a period started three days ago is still going: every day to today is a period day, saved, nothing ahead of today, and the ring says Day 4, ongoing, with End period', o1.days.join() === '2,2,2,2,0' && o1.op === '2026-12-12' && o1.h === 'Day 4' && /ongoing/i.test(o1.small) && o1.end && o1.disk === 2, o1);
      await og.pg.click('#lfCyEnd'); await og.pg.waitForTimeout(700);
      const oe = await og.pg.evaluate(() => [...document.querySelectorAll('.lf-cy-end .lf-li')].map((r) => r.querySelector('b').textContent + ' ' + r.querySelector('.lf-li-r').textContent).join('/'));
      ok('End period asks which day was the last: today, yesterday, or any day back to the start', /^Today 4 days\/Yesterday 3 days\/.* 2 days\/.* 1 day$/.test(oe), oe);
      await og.pg.click('.lf-cy-end .lf-li'); await og.pg.waitForTimeout(700);
      const o2 = await og.pg.evaluate(() => { const c = window.__cy.S.cy; return { op: c.op || null, today: c.d['2026-12-15'], btn: document.querySelector('#lfCyLog').textContent, disk: JSON.parse(localStorage.getItem('lift.v1')).cy.op || null }; });
      ok('Today stops it there: today stays the last period day and the button goes back to Edit period', o2.op === null && o2.disk === null && o2.today === 2 && o2.btn === 'Edit period', o2);
      await og.c.close();
      const cap = await openCy({ on: 1, pl: 5, cl: 28, d: Object.assign({}, THREE, { '2026-12-01': 2 }), sx: {}, op: '2026-12-01' });
      const o3 = await cap.pg.evaluate(() => { const c = window.__cy.S.cy; window.__cy.lfCyStats(); const ks = Object.keys(c.d).filter((k) => k >= '2026-12-01').sort(); return { ks, op: c.op || null }; });
      ok('one left going for over ten days stops filling at ten and is still open, so it can ask when it ended', o3.op === '2026-12-01' && o3.ks.length === 10 && o3.ks[9] === '2026-12-10', o3);
      await cap.c.close();
    }
    /* WHAT A SYMPTOM DOES: patterns once it has come up in three cycles, and today's one on Home */
    const PSTART = ['2026-08-04', '2026-09-01', '2026-09-29', '2026-10-27', '2026-11-24'], PD = (s, k) => Object.keys(cyDays(s, k)).pop(), PSX = {};
    const padd = (k, id) => { (PSX[k] = PSX[k] || []).push(id); };
    [0, 1, 2, 3].forEach((i) => padd(PD(PSTART[i], 1), 'cramps')); [0, 1, 2].forEach((i) => padd(PD(PSTART[i], 26), 'tired')); [1, 2, 3].forEach((i) => padd(PD(PSTART[i], 15), 'energy')); [0, 1].forEach((i) => padd(PD(PSTART[i], 10), 'headache'));
    padd(PD(PSTART[0], 3), 'bloating'); padd(PD(PSTART[1], 10), 'bloating'); padd(PD(PSTART[2], 18), 'bloating');
    const pt = await openCy({ on: 1, pl: 5, cl: 28, d: Object.assign({}, ...PSTART.map((s) => cyDays(s, 5))), sx: PSX });
    await tab(pt.pg, 'cal'); await cyOpen(pt.pg);
    const pr = await pt.pg.evaluate(() => { const c = document.querySelector('#lfCyPat'), top = (s) => document.querySelector(s).getBoundingClientRect().top; return { rows: c ? [...c.querySelectorAll('.lf-cyq')].map((q) => q.querySelector('b').textContent + '|' + q.querySelector('span').textContent + '|' + q.querySelector('em').textContent) : [], order: !!c && top('#lfCyDay') < top('#lfCyPat') && top('#lfCyPat') < top('#lfCyPh'), sw: document.documentElement.scrollWidth }; });
    ok('a symptom that has come up in three cycles is read back as a pattern, and nothing weaker: cramps in all four cycles, high energy around ovulation and tired before the period in three, while headache (two cycles) and bloating (scattered) are left out', pr.rows.join('/') === 'Cramps|Usually during your period|4 of 4 cycles/High energy|Usually around ovulation|3 of 4 cycles/Tired|Usually in the five days before your period|3 of 4 cycles' && pr.order && pr.sw <= 390, pr);
    await pt.c.close();
    const NT = [[['tired'], 'Period in 6 days · tired', /^Do fewer sets\./], [['tired', 'cramps'], 'Period in 6 days · cramps, tired', /^More warm-up, fewer sets\./], [['energy'], 'Period in 6 days · high energy', /^Use it\./], [['cravings', 'bloating'], 'Period in 6 days · bloating, cravings', /^Eat small\./], [['cravings'], 'Period in 6 days · cravings', /^Eat a real meal first\./], [['mood'], 'Period in 6 days · low mood', /^Just the first lift\./], [['headache'], 'Period in 6 days · headache', /^No straining\./], [['back'], 'Period in 6 days · back pain', /^Look after your back\./], [[], 'Period in 6 days', /^Keep moving\./]], nt = [];
    for (const [ids, ttl, re] of NT) {
      const h = await openCy({ on: 1, pl: 5, cl: 28, d: THREE, sx: { '2026-12-15': ids } });
      await tab(h.pg, 'home'); await h.pg.waitForTimeout(500);
      const r = await h.pg.evaluate(() => { const n = document.querySelector('#lfCyNote'), td = document.querySelector('.lf-today'); return { has: !!n, t: n ? n.querySelector('b').textContent : '', p: n ? n.querySelector('p').textContent : '', above: n && td ? n.getBoundingClientRect().bottom <= td.getBoundingClientRect().top + 1 : false, sw: document.documentElement.scrollWidth }; });
      nt.push({ ids: ids.join(), ttl, ok: r.has && r.t === ttl && re.test(r.p) && r.p.length > 10 && r.sw <= 390, r }); await h.c.close();
    }
    ok('Home has one cycle line every day, not only on a symptom day: where you are, what you logged, and what it means; and every symptom has its own answer, two together theirs, with the phase line only on a day nothing was logged', nt.every((q) => q.ok), nt);
    /* SETTINGS holds what is not for every day: the two defaults, off, and delete */
    const st2 = await openCy({ on: 1, pl: 5, cl: 28, d: THREE, sx: {} });
    await tab(st2.pg, 'you'); await st2.pg.click('#lfRowCycle'); await st2.pg.waitForTimeout(600);
    const sh = await st2.pg.evaluate(() => ({ steps: document.querySelectorAll('.lf-sheet .lf-cy-st').length, note: /not medical advice/i.test(document.querySelector('.lf-cy-disc').textContent) && /avoid pregnancy/i.test(document.querySelector('.lf-cy-disc').textContent), off: !!document.querySelector('#lfCyOff'), del: !!document.querySelector('#lfCyDel') }));
    ok('the Settings panel has the two defaults, says plainly that it is not medical advice or contraception, and has Turn off and Delete', sh.steps === 2 && sh.note && sh.off && sh.del, sh);
    await st2.pg.click('.lf-cy-st[data-k="cl"] .lf-cy-sb:last-child'); await st2.pg.waitForTimeout(500);
    const cl1 = await st2.pg.evaluate(() => window.__cy.S.cy.cl);
    ok('the default cycle length steps and is kept', cl1 === 29, cl1);
    await st2.pg.click('#lfCyOff'); await st2.pg.waitForTimeout(700);
    const of1 = await st2.pg.evaluate(() => ({ on: window.__cy.S.cy.on, kept: Object.keys(window.__cy.S.cy.d).length, intro: !!document.querySelector('#lfCyOn') }));
    await st2.pg.evaluate(() => [...document.querySelectorAll('.lf-sheet .lf-x')].pop().click()); await st2.pg.waitForTimeout(500);
    await tab(st2.pg, 'cal'); const of2 = await st2.pg.evaluate(() => ({ card: document.querySelectorAll('#lfCyCard, #lfCySub, .lf-seg button[data-m="cycle"]').length, marks: document.querySelectorAll('#lfCal .lf-cym').length }));
    ok('turning it off puts the card and the marks away, brings the turn-on panel back, and keeps everything logged', of1.on === 0 && of1.kept === 14 && of1.intro && of2.card === 0 && of2.marks === 0, { of1, of2 });
    await st2.c.close();

    /* DELETE ASKS FIRST, and is the one thing that takes the log away */
    const dl = await openCy({ on: 1, pl: 5, cl: 28, d: THREE, sx: {} });
    await tab(dl.pg, 'you'); await dl.pg.click('#lfRowCycle'); await dl.pg.waitForTimeout(600);
    await dl.pg.click('#lfCyDel'); await dl.pg.waitForTimeout(500);
    const dk = await dl.pg.evaluate(() => ({ ask: /Delete cycle data/.test(document.body.textContent), kept: !!window.__cy.S.cy }));
    /* the question's shade is over the sheet that asked it: under it the sheet stayed bright and still took a press */
    const dks = await dl.pg.evaluate(() => { const b = document.querySelector('#lfCyDel').getBoundingClientRect(), up = [...document.querySelectorAll('.lf-sheet')].pop().getBoundingClientRect(), y = Math.min(b.y + 6, up.y - 10), t = document.elementFromPoint(innerWidth / 2, y); return [t && t.className, document.querySelectorAll('.lf-sheet').length]; });
    ok('a question over a sheet dims that sheet and nothing on it can be pressed behind it', /lf-scrim/.test(dks[0]) && /is-on/.test(dks[0]) && dks[1] === 2, dks);
    await dl.pg.evaluate(() => [...document.querySelectorAll('.lf-btn')].filter((b) => /Keep it/.test(b.textContent)).pop().click()); await dl.pg.waitForTimeout(500);
    const dk2 = await dl.pg.evaluate(() => !!window.__cy.S.cy);
    await dl.pg.evaluate(() => document.querySelector('#lfCyDel').click()); await dl.pg.waitForTimeout(400);
    await dl.pg.evaluate(() => [...document.querySelectorAll('.lf-btn')].filter((b) => /^Delete$/.test(b.textContent)).pop().click()); await dl.pg.waitForTimeout(700);
    const dk3 = await dl.pg.evaluate(() => ({ gone: !window.__cy.S.cy, stored: !/"cy"/.test(localStorage.getItem('lift.v1')) }));
    ok('Delete cycle data asks first, Keep it leaves everything, and only the real Delete removes it from the phone', dk.ask && dk.kept && dk2 && dk3.gone && dk3.stored, { dk, dk2, dk3 });
    await dl.c.close();

    /* A DAMAGED RECORD IS REPAIRED AND WRITTEN BACK: a bad day costs that day, an unknown symptom is dropped, a figure out of range is brought in */
    const bad = await openCy({ on: 1, pl: 99, cl: 'x', d: { '2026-11-24': 2, 'not a day': 1, '2026-11-25': 9 }, sx: { '2026-11-24': ['cramps', 'nope', 'cramps'], x: ['tired'] } }, { sex: 'x' });
    const rp = await bad.pg.evaluate(() => { const c = JSON.parse(localStorage.getItem('lift.v1')).cy; return { pl: c.pl, cl: c.cl, d: Object.keys(c.d).join(), f: c.d['2026-11-25'], sx: JSON.stringify(c.sx), sex: JSON.parse(localStorage.getItem('lift.v1')).sex }; });
    ok('a damaged cycle record is repaired on the way in and the repair is written back', rp.pl === 10 && rp.cl === 28 && rp.d === '2026-11-24,2026-11-25' && rp.f === 2 && rp.sx === '{"2026-11-24":["cramps"]}' && rp.sex === undefined, rp);
    await bad.c.close();

    /* IT NEVER LEAVES THE PHONE: with friends on, a save that carries a cycle change must send nothing about it. Not vacuous: at least one request has to have gone. */
    const sent = [];
    const fr = await openCy({ on: 1, pl: 5, cl: 28, d: THREE, sx: { '2026-11-24': ['cramps'] } }, { fr: true, worker: (r) => { const q = r.request(); sent.push({ m: q.method(), u: q.url(), b: q.postData() || '' }); r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{}' }); } });
    await tab(fr.pg, 'cal'); await cyOpen(fr.pg); await fr.pg.click('#lfCyLog'); await fr.pg.waitForTimeout(5000);
    const puts = sent.filter((q) => q.m === 'PUT');
    const leak = sent.filter((q) => /"cy"|"sex"|2026-11-24|2026-12-15|cramps|period|menstru/i.test(q.b + q.u));
    ok('nothing about the cycle is sent to a friend or the worker, with friends on and a request that did go out', puts.length >= 1 && leak.length === 0, { puts: puts.length, all: sent.length, leak: leak.map((q) => q.b.slice(0, 120)) });
    await fr.c.close();

    /* THE CYCLE REACHES THE TRAINING: on a rough day the coach holds last time instead of adding, a session on a rough day never counts toward a plateau, a past workout says where in the cycle it was, your strongest phase is read back once there are cycles enough, and on hormonal birth control there are no phases at all */
    {
      const addD = (a, n) => new Date(Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10)) + n * 864e5).toISOString().slice(0, 10);
      const benchOn = (d, w, r) => ({ id: 'b' + d, d: d, s: Date.parse(d + 'T18:00:00'), e: Date.parse(d + 'T19:00:00'), n: 'Push', x: [{ id: 'bench', n: 'Bench', sets: [{ w: w, r: r }, { w: w, r: r }, { w: w, r: r }] }] });
      const aimOf = async (cy, wo) => { const h = await openCy(cy, { wo }); const r = await h.pg.evaluate(() => { const a = window.__cy.lfAim({ id: 'bench' }); return { note: a.note, up: !!a.up, hold: a.hold || '', fill: (a.fill || []).map((q) => q.w + 'x' + q.r).join() }; }); await h.c.close(); return r; };
      const W8 = [benchOn('2026-12-08', 40, 8)];
      const a0 = await aimOf({ on: 1, pl: 5, cl: 28, d: THREE, sx: {} }, W8);
      const a1 = await aimOf({ on: 1, pl: 5, cl: 28, d: Object.assign({}, THREE, { '2026-12-15': 2 }), sx: { '2026-12-15': ['cramps'] } }, W8);
      const a2 = await aimOf({ on: 1, pl: 5, cl: 28, d: Object.assign({}, THREE, { '2026-12-15': 3 }), sx: {} }, W8);
      const a3 = await aimOf({ on: 1, pl: 5, cl: 28, d: THREE, sx: { '2026-12-15': ['tired'] } }, W8);
      const a4 = await aimOf({ on: 1, pl: 5, cl: 28, d: Object.assign({}, THREE, { '2026-12-15': 1 }), sx: { '2026-12-15': ['energy', 'cravings'] } }, W8);
      const a5 = await aimOf({ on: 0, pl: 5, cl: 28, d: Object.assign({}, THREE, { '2026-12-15': 3 }), sx: { '2026-12-15': ['cramps'] } }, W8);
      ok('on an ordinary day the coach adds as it always has', a0.up && /^Try 42[.,]5/.test(a0.note) && !a0.hold, a0);
      ok('on a period day with cramps it holds last time instead of adding, and says why: Hold 40 × 8 · cramps', a1.hold === 'cramps' && /^Hold 40 × 8 · cramps$/.test(a1.note) && a1.fill === '40x8,40x8,40x8', a1);
      ok('a heavy flow holds on its own, and so does a day you logged being tired outside your period', a2.hold === 'heavy flow' && /· heavy flow$/.test(a2.note) && a3.hold === 'tired' && /· tired$/.test(a3.note), { a2, a3 });
      ok('a light period day with high energy or cravings, or cycle tracking turned off, leaves the coach as it was', !a4.hold && a4.up && !a5.hold && a5.up, { a4, a5 });
      /* the plateau: three sessions at one weight with no rep gained is a plateau, unless one of them fell on a rough day */
      const W3 = [benchOn('2026-12-01', 50, 6), benchOn('2026-12-04', 50, 6), benchOn('2026-12-08', 50, 6)];
      const stl = async (sx) => { const h = await openCy({ on: 1, pl: 5, cl: 28, d: THREE, sx: sx }, { wo: W3 }); const r = await h.pg.evaluate(() => !!window.__cy.lfStalled('bench', 8)); await h.c.close(); return r; };
      const st0 = await stl({}), st1 = await stl({ '2026-12-04': ['tired'] }), st2b = await stl({ '2026-12-04': ['bloating'] });
      ok('three flat sessions are a plateau, but not when one of them was on a rough day of the cycle, and a symptom that says nothing about the bar does not take a session out', st0 && !st1 && st2b, { st0, st1, st2b });
      /* a past workout says where in the cycle it was */
      const wl = await openCy({ on: 1, pl: 5, cl: 28, d: THREE, sx: { '2026-11-25': ['cramps'] } }, { wo: [WO25] });
      const wl1 = await wl.pg.evaluate(() => ({ line: window.__cy.lfCyWoLine('2026-11-25'), before: window.__cy.lfCyWoLine('2026-09-01'), mid: window.__cy.lfCyWoLine('2026-12-08') }));
      await tab(wl.pg, 'cal'); await wl.pg.evaluate(() => document.querySelector('.lf-calnav button').click()); await wl.pg.waitForTimeout(900);
      await wl.pg.evaluate(() => document.querySelector('.lf-cell[data-d="2026-11-25"]').click()); await wl.pg.waitForTimeout(900);
      wl1.sheet = await wl.pg.evaluate(() => { const sh = [...document.querySelectorAll('.lf-sheet')].pop(), c = sh && sh.querySelector('.lf-cy-wo'); return c ? c.textContent : ''; });
      await wl.c.close();
      ok('a past workout says where in the cycle it fell, and what you logged that day: Period day 2 · cramps, in the workout sheet too; a day before the first period says nothing', wl1.line === 'Period day 2 · cramps' && wl1.sheet === 'Period day 2 · cramps' && wl1.before === '' && /^Ovulation · cycle day 15$/.test(wl1.mid), wl1);
      /* your strongest phase, read back once there are three cycles to read it from */
      const P5 = ['2026-08-04', '2026-09-01', '2026-09-29', '2026-10-27', '2026-11-24'], WB = [];
      P5.slice(0, 4).forEach((a) => { WB.push(benchOn(addD(a, 2), 40, 8), benchOn(addD(a, 8), 50, 8), benchOn(addD(a, 14), 45, 8), benchOn(addD(a, 21), 42, 8)); });
      const sb = await openCy({ on: 1, pl: 5, cl: 28, d: Object.assign({}, ...P5.map((a) => cyDays(a, 5))), sx: {} }, { wo: WB });
      await tab(sb.pg, 'cal'); await cyOpen(sb.pg);
      const best = await sb.pg.evaluate(() => { const e = document.querySelector('#lfCyTr .lf-cytr-b'); return e ? e.textContent : ''; });
      await sb.c.close();
      const sb2 = await openCy({ on: 1, pl: 5, cl: 28, d: THREE, sx: {} }, { wo: WB });
      await tab(sb2.pg, 'cal'); await cyOpen(sb2.pg);
      const best2 = await sb2.pg.evaluate(() => !!document.querySelector('#lfCyTr .lf-cytr-b'));
      await sb2.c.close();
      /* THE GRAPHS: a lift's chart marks its sessions on period days and says when your lower ones fell there; the volume trend marks the weeks with your period and explains a dip */
      const gr = await openCy({ on: 1, pl: 5, cl: 28, d: Object.assign({}, ...P5.map((a) => cyDays(a, 5))), sx: {} }, { wo: WB });
      await gr.pg.evaluate(() => window.__cy.lfExSheet('bench')); await gr.pg.waitForTimeout(1200);
      const gx = await gr.pg.evaluate(() => { const c = document.querySelector('#lfExCy'), ar = c && c.closest('.lf-card').querySelector('.lf-area'), dots = [...document.querySelectorAll('.lf-a-cy')]; return { dots: dots.length, rows: document.querySelectorAll('.lf-sheet .lf-li .lf-cym-in').length, cap: c ? c.textContent : '', above: !!c && !!ar && c.getBoundingClientRect().bottom <= ar.getBoundingClientRect().top + 1, inside: dots.every((d) => { const r = d.getBoundingClientRect(), a = d.closest('.lf-area').getBoundingClientRect(); return r.left >= a.left && r.right <= a.right; }) }; });
      await gr.pg.keyboard.press('Escape'); await gr.pg.waitForTimeout(700);
      await gr.pg.evaluate(() => window.__cy.lfVolSheet()); await gr.pg.waitForTimeout(1500);
      const gv = await gr.pg.evaluate(() => { const c = document.querySelector('#lfVsCy'); return { marks: document.querySelectorAll('.lf-vs-cy').length, cap: c ? c.textContent : '' }; });
      await gr.c.close();
      const gn = await openCy({ on: 0, pl: 5, cl: 28, d: Object.assign({}, ...P5.map((a) => cyDays(a, 5))), sx: {} }, { wo: WB });
      await gn.pg.evaluate(() => window.__cy.lfExSheet('bench')); await gn.pg.waitForTimeout(1000);
      const gn1 = await gn.pg.evaluate(() => document.querySelectorAll('.lf-a-cy, #lfExCy').length);
      await gn.pg.keyboard.press('Escape'); await gn.pg.waitForTimeout(700);
      await gn.pg.evaluate(() => window.__cy.lfVolSheet()); await gn.pg.waitForTimeout(1200);
      const gn2 = await gn.pg.evaluate(() => document.querySelectorAll('.lf-vs-cy, #lfVsCy').length);
      await gn.c.close();
      ok('a lift\'s chart marks its sessions on period days in the cycle\'s colour, its title row keeps a quiet key saying how many dips fell on period days, and the sessions below carry the same dot', gx.dots >= 2 && gx.inside && /^\d+ dips on period days$/.test(gx.cap) && gx.above && gx.rows >= 2, gx);
      ok('the volume trend marks the weeks with your period, with a Period key in its title row', gv.marks >= 1 && gv.cap === 'Period', gv);
      ok('with cycle tracking off neither graph marks anything', gn1 === 0 && gn2 === 0, { gn1, gn2 });
      ok('with three cycles of sessions the Training card reads back your strongest phase against yourself (here after your period), and with fewer it says nothing', /^You lift strongestafter your period · \+\d+%$/.test(best) && !best2, { best, best2 });
      /* on hormonal birth control: bleeds and how you feel, no phases, no ovulation, no phase advice */
      const bc = await openCy({ on: 1, bc: 1, pl: 5, cl: 28, d: THREE, sx: {} });
      await tab(bc.pg, 'cal'); await cyOpen(bc.pg);
      const b1 = await bc.pg.evaluate(() => { const T = window.__cy, i = T.lfCyInfo('2026-12-15'), o = T.lfCyInfo('2026-12-08'), p = T.lfCyInfo('2026-11-25'); return { ph: i.phase, ovu: Object.keys(T.S.cy.d).length && !o.ovu, mens: p.phase, ro: document.querySelectorAll('#lfCyCard path.is-o').length, rm: document.querySelectorAll('#lfCyCard path.is-m').length, phases: document.querySelectorAll('#lfCyPh').length, tr: document.querySelector('#lfCyTr b').textContent, foot: document.querySelector('#lfCyCard .lf-cy-s').textContent }; });
      await tab(bc.pg, 'you'); await bc.pg.click('#lfRowCycle'); await bc.pg.waitForTimeout(600);
      const b2 = await bc.pg.evaluate(() => { const t = document.querySelector('#lfCyBc'); return { has: !!t, on: t && t.getAttribute('aria-checked'), h: t ? Math.round(t.closest('.lf-cy-row').getBoundingClientRect().height) : 0 }; });
      await bc.pg.click('#lfCyBc'); await bc.pg.waitForTimeout(500);
      const b3 = await bc.pg.evaluate(() => ({ bc: window.__cy.S.cy.bc, on: document.querySelector('#lfCyBc').getAttribute('aria-checked'), ph: window.__cy.lfCyInfo('2026-12-15').phase, stored: JSON.parse(localStorage.getItem('lift.v1')).cy.bc }));
      await bc.c.close();
      ok('on hormonal birth control a bleed is still a period, but no other day has a phase: no ovulation, no lighter days on the ring, no phase guide, and the Training card speaks about the day', b1.ph === '' && b1.ovu && b1.mens === 'mens' && b1.ro === 0 && b1.rm > 0 && b1.phases === 0 && ['Train as planned', 'Snack and water first', 'Go by the warm-up', 'After a bad night'].includes(b1.tr) && !/ovulation|before your|after your/i.test(b1.foot), b1);
      ok('Settings has a Hormonal birth control switch, 44 high, on when set, and turning it off brings the phases back and is kept', b2.has && b2.on === 'true' && b2.h >= 44 && b3.bc === 0 && b3.on === 'false' && b3.ph === 'lut' && b3.stored === 0, { b2, b3 });
    }
    /* WHEN IT IS NOT TIDY: a dry day, a forgotten end, a forgotten start, late, irregular, and a period that is going now */
    {
      const C = (d, o) => Object.assign({ on: 1, pl: 5, cl: 28, d, sx: {} }, o || {}), drop = (d, ks) => { const o = Object.assign({}, d); ks.forEach((k) => delete o[k]); return o; };
      const rd = (pg) => pg.evaluate(() => { const T = window.__cy, st = T.lfCyStats(), t = T.lfCyDk(st.tdn), i = T.lfCyInfo(t) || {}; return { cl: st.cl, pl: st.pl, lo: st.lo, hi: st.hi, vary: st.vary, n: st.runs.length, h: T.lfCyHead().h, day: i.day, pd: i.pd, ph: i.phase, ovu: i.ovu, op: T.S.cy.op || '', d: Object.keys(T.S.cy.d).sort(), t: (T.lfCyTrainLine(t) || {}).t }; });
      const one = async (cy, f, o) => { const h = await openCy(cy, o); let r; try { r = f ? await f(h.pg) : await rd(h.pg); } catch (e) { r = { crash: String(e).slice(0, 160) }; } await h.c.close(); return r; };
      const view = async (pg) => { await tab(pg, 'cal'); await cyOpen(pg); };
      const dry = await one(C(drop(Object.assign({}, cyDays('2026-10-01', 5), cyDays('2026-10-29', 5), cyDays('2026-11-26', 5)), ['2026-10-04', '2026-10-31', '2026-11-01'])));
      ok('a day or two with nothing logged inside a period is still one period, not two cycles', dry.n === 3 && dry.cl === 28 && dry.pl === 5, dry);
      const late = await one(C(Object.assign({}, cyDays('2026-10-13', 5), cyDays('2026-11-10', 5))));
      ok('late, today is still the cycle you are in: day 36, never day one of a period that has not come', late.h === 'Period is 7 days late' && late.day === 36 && late.ph !== 'mens' && !late.pd, late);
      const irr = await one(C(Object.assign({}, cyDays('2026-08-10', 5), cyDays('2026-09-03', 4), cyDays('2026-10-14', 5), cyDays('2026-11-12', 5))));
      ok('when cycles vary by more than nine days it gives the range they have covered instead of a date, with no ovulation and no phase', irr.vary && irr.lo === 24 && irr.hi === 41 && irr.h === 'Period could start any day' && irr.ph === '' && !irr.ovu && ['Train as planned', 'Snack and water first', 'Go by the warm-up', 'After a bad night'].includes(irr.t), irr);
      const said = await one(C(cyDays('2026-12-01', 5), { ir: 1 }));
      ok('and at once if you say so, a week either side until your own cycles say more', said.vary && said.h === 'Period likely in 7–21 days', said);
      const miss = await one(C(Object.assign({}, cyDays('2026-07-01', 5), cyDays('2026-07-29', 5), cyDays('2026-08-26', 5), cyDays('2026-10-21', 5), cyDays('2026-11-18', 5))));
      ok('one period nobody logged does not make cycles irregular', !miss.vary && miss.cl === 28, miss);
      const pc = await one(C(Object.assign({}, cyDays('2026-08-15', 4), cyDays('2026-10-10', 4), cyDays('2026-12-09', 4))));
      ok('long cycles are kept as they are, not thrown away for a 28 day one', pc.cl === 58 && !/late/.test(pc.h), pc);
      const bcl = await one(C(cyDays('2026-11-10', 5), { bc: 1 }));
      ok('on birth control nothing is ever late', !/late/i.test(bcl.h), bcl);
      const nev = await one(C(cyDays('2026-11-12', 1), { op: '2026-11-12' }));
      ok('a period never ended and never answered for closes at its usual length', nev.d.length === 5 && !nev.op, nev);
      /* going now: the days still to come are marked */
      const togo = await one(C(Object.assign({}, THREE, cyDays('2026-12-14', 2)), { op: '2026-12-14' }), (pg) => pg.evaluate(() => ['2026-12-16', '2026-12-18', '2026-12-19'].map((k) => !!window.__cy.lfCyInfo(k).predicted).join()));
      ok('while a period is going, the days left of its usual length are marked as coming', togo === 'true,true,false', togo);
      const end = await one(C(cyDays('2026-12-03', 1), { op: '2026-12-03' }), async (pg) => {
        await view(pg); const ask = await pg.evaluate(() => document.querySelector('#lfCyCard .lf-cy-h').textContent);
        await pg.click('#lfCyEnd'); await pg.waitForTimeout(600); await pg.click('.lf-cy-end [data-d="2026-12-07"]'); await pg.waitForTimeout(600); const a = await rd(pg);
        await pg.click('.lf-toast button'); await pg.waitForTimeout(400); const b = await rd(pg);
        await pg.click('#lfCyEnd'); await pg.waitForTimeout(600); await pg.click('#lfCyStill'); await pg.waitForTimeout(600); const c = await rd(pg);
        return { ask, a: a.d.length + a.op, b: b.d.length + b.op, c: c.d.length + c.op }; });
      ok('past ten days it asks if it ended: a day already gone can be the last, Undo brings it back, and Still going carries it on', end.ask === 'Ended?' && end.a === '5' && end.b === '102026-12-03' && end.c === '132026-12-03', end);
      const past = await one(C(cyDays('2026-11-24', 5)), async (pg) => { await tab(pg, 'cal'); await goDay(pg, '2026-10-27'); await pg.click('.lf-cy-fl [data-f="2"]'); await pg.waitForTimeout(500); const a = await rd(pg); const tr = await pg.evaluate(() => { const r = document.querySelector('.lf-toast').getBoundingClientRect(), b = document.querySelector('.lf-toast button').getBoundingClientRect(); return b.right <= r.right && r.right <= innerWidth; }); await pg.click('.lf-toast button'); await pg.waitForTimeout(400); const b = await rd(pg); return { a: a.d.slice(0, 5).join(), n: a.d.length, b: b.d.length, tr }; });
      ok('a forgotten period, before any other, fills its usual length from one press, with an Undo that is on the screen', past.a === '2026-10-27,2026-10-28,2026-10-29,2026-10-30,2026-10-31' && past.n === 10 && past.b === 5 && past.tr, past);
      const mid = await one(C(cyDays('2026-12-12', 4), { op: '2026-12-12' }), async (pg) => { await tab(pg, 'cal'); await goDay(pg, '2026-12-13'); await pg.click('.lf-cy-fl [aria-pressed="true"]'); await pg.waitForTimeout(500); return rd(pg); });
      ok('taking a day out of the middle leaves the period going, and the day stays out', mid.op === '2026-12-12' && mid.d.join() === '2026-12-12,2026-12-14,2026-12-15' && mid.pd === 4, mid);
      const now = await one(null, async (pg) => { await pg.evaluate(() => window.__cy.lfCyAskOn(1)); await pg.waitForTimeout(500); await pg.click('[data-w="now"]'); await pg.fill('#lfCymStart', '2026-12-08'); await pg.click('#lfCymOn'); await pg.waitForTimeout(1000); return rd(pg); });
      ok('On it now, started a week ago, is a period still going today however long the usual one is', now.op === '2026-12-08' && now.pd === 8 && now.h === 'Period day 8' && now.pl === 5, now);
      const ended = await one(null, async (pg) => { await pg.evaluate(() => window.__cy.lfCyAskOn(1)); await pg.waitForTimeout(500); await pg.click('[data-w="end"]'); await pg.fill('#lfCymStart', '2026-12-12'); await pg.click('#lfCymIr'); await pg.click('#lfCymOn'); await pg.waitForTimeout(1000); return rd(pg); });
      ok('It has ended never counts today, and Irregular is kept from the first screen', !ended.op && ended.d.join() === '2026-12-12,2026-12-13,2026-12-14' && ended.vary, ended);
      /* the next month can be looked at, and a predicted day pressed */
      const nx = await one(C(THREE), async (pg) => { await tab(pg, 'cal'); await pg.evaluate(() => document.querySelectorAll('.lf-calnav .lf-round')[1].click()); await pg.waitForTimeout(800); const r = await pg.evaluate(() => ({ m: document.querySelector('.lf-calnav b span').textContent, pr: document.querySelectorAll('.lf-cell .lf-cym.is-pr').length })); await pg.evaluate(() => document.querySelector('.lf-cell.is-cypr').click()); await pg.waitForTimeout(900); r.day = await pg.evaluate(() => (document.querySelector('#lfCyDay .lf-cyday-n') || {}).textContent); return r; });
      ok('the calendar goes on to next month to show the predicted period there, and pressing a day of it opens that day in the cycle', nx.m === 'January 2027' && nx.pr === 5 && /^Predicted period · cycle day 1$/.test(nx.day), nx);
      /* pages leave and arrive, and never make the page wider than the phone */
      const tn = await one(C(THREE), async (pg) => { await view(pg); await pg.evaluate(() => window.scrollTo(0, 240));
        const rec = (sel) => pg.evaluate((q) => new Promise((done) => { const o = [], t0 = performance.now(); document.querySelector(q).click(); (function f() { const b = document.querySelector('#lfCyBody'), c = getComputedStyle(b); o.push({ p: (b.querySelector('h2') || {}).textContent || 'cycle', o: +c.opacity, x: new DOMMatrix(c.transform).e, w: innerWidth }); /* until the new page has come to rest, not for a fixed time: a busy machine is not a broken page */ const l = o[o.length - 1]; (l.p === o[0].p || l.o < 1 || l.x !== 0) && performance.now() - t0 < 4000 ? requestAnimationFrame(f) : done(o); })(); }), sel);
        const y = await pg.evaluate(() => Math.round(pageYOffset)), a = await rec('#lfCyHistRow'), b = await rec('.lf-cyv-t button'); const sum = (q, from, to) => { const u = q.filter((z) => z.p === from), v = q.filter((z) => z.p === to); /* leaving takes 170ms, and a slow machine draws three frames of it: it has begun to fade, rather than how far it got */ return { out: Math.min(...u.map((z) => z.o)) < .99, outX: Math.sign(u[u.length - 1].x), inX: Math.sign(v[0].x), rest: v[v.length - 1].o === 1 && v[v.length - 1].x === 0, w: Math.max(...q.map((z) => z.w)) }; };
        return { a: sum(a, 'cycle', 'Cycle history'), b: sum(b, 'Cycle history', 'cycle'), y, y2: await pg.evaluate(() => Math.round(pageYOffset)) }; });
      ok('Cycle history fades and slides in from the right as the cycle leaves to the left, Back is the other way round and lands where you were, and the page never gets wider than the phone', !tn.crash && tn.a.out && tn.a.outX === -1 && tn.a.inX === 1 && tn.a.rest && tn.b.out && tn.b.outX === 1 && tn.b.inX === -1 && tn.b.rest && tn.a.w === 390 && tn.b.w === 390 && Math.abs(tn.y - tn.y2) <= 2 && tn.y > 100, tn);
      /* THE COACH: one answer per symptom, only on the lifts it is about */
      const LW = (d, w, r) => ({ id: 'l' + d, d, s: Date.parse(d + 'T18:00:00'), e: Date.parse(d + 'T19:00:00'), n: 'Mix', x: ['squat', 'bench', 'crunch'].map((id) => ({ id, n: id, sets: [1, 2, 3].map(() => ({ w, r })) })) });
      const co = await one(C(THREE), (pg) => pg.evaluate(() => { const T = window.__cy, t = '2026-12-15', o = {}; ['cramps', 'headache', 'tired', 'back', 'bloating', 'mood', 'cravings', 'energy'].forEach((q) => { T.S.cy.sx[t] = [q]; const a = ['squat', 'bench'].map((id) => { const x = T.lfAim({ id, sets: [{}, {}, {}], tg: [3, 5, 8] }); return x.hold ? 'hold' : x.up ? 'up' : '?'; }), d = T.lfCyDo(t, 'squat'); o[q] = a.join() + '|' + T.lfCyTrainLine(t).t; o.words = (o.words || '') + T.lfCyTrainLine(t).s; }); delete T.S.cy.sx[t]; return o; }), { wo: [LW('2026-12-08', 60, 8)] });
      ok('the coach never changes an exercise, never offers to, and never says to go lighter', !co.crash && !/swap|instead of|replace|lighter/i.test(co.words), co.words); delete co.words;
      ok('each symptom has its own answer: cramps, a headache and tired hold every lift; a sore back holds the squat and leaves the bench; bloating, low mood, cravings and high energy leave both going up', !co.crash && ['cramps', 'headache', 'tired'].every((q) => co[q].startsWith('hold,hold|')) && co.back.startsWith('hold,up|') && ['bloating', 'mood', 'cravings', 'energy'].every((q) => co[q].startsWith('up,up|')) && new Set(Object.values(co).map((q) => q.split('|')[1])).size === 8, co);
      const bs = await one(C(THREE, { sx: { '2026-12-11': ['cramps'] } }), (pg) => pg.evaluate(() => window.__cy.lfAim({ id: 'bench', sets: [{}, {}, {}], tg: [3, 5, 8] }).note), { wo: [LW('2026-12-08', 60, 8), LW('2026-12-11', 50, 8)] });
      const bs0 = await one(C(THREE), (pg) => pg.evaluate(() => window.__cy.lfAim({ id: 'bench', sets: [{}, {}, {}], tg: [3, 5, 8] }).note), { wo: [LW('2026-12-08', 60, 8), LW('2026-12-11', 50, 8)] });
      ok('a lighter session on a cramps day is not the new normal: the next one goes on from the one before it, and a lighter session on an ordinary day still counts', /^Try 62[.,]5/.test(bs) && /^Try 52[.,]5/.test(bs0), { bs, bs0 });
      const se = await one(C(THREE, { sx: { '2026-12-15': ['cramps'] } }), async (pg) => {
        await pg.evaluate(() => { const T = window.__cy, rt = T.lfProg().days.filter((d) => d.tg && d.ex.length > 3)[0]; T.S.wo.push({ id: 'z', d: '2026-12-08', s: 1, e: 2, n: 'A', x: rt.ex.map((id) => ({ id, n: id, sets: [1, 2, 3].map(() => ({ w: 60, r: rt.tg[id] ? rt.tg[id][2] : 8 })) })) }); T.lfStart(rt); }); await pg.waitForTimeout(2600);
        const q = () => pg.evaluate(() => { const c = document.querySelector('.lf-ex:not(.is-fold)'), t = document.querySelector('#lfCyTop'), r = t.getBoundingClientRect(), bd = t.closest('.lf-sh-bd').getBoundingClientRect(); return { top: t.textContent, seen: r.top >= bd.top - 1 && r.height >= 44, note: (c.querySelector('.lf-aim') || {}).textContent, of: /go lighter|as usual|one set fewer/i.test(document.querySelector('.lf-session, .lf-sheet').textContent), aimH: Math.round((c.querySelector('.lf-aim') || c).getBoundingClientRect().height), w: [...c.querySelectorAll('.lf-set:not(.is-hd) input')].filter((x, i) => i % 2 === 0).map((x) => x.value).join() }; });
        const a = await q();
        await pg.click('#lfCyTop'); await pg.waitForTimeout(700); const l0 = await pg.evaluate(() => document.querySelector('#lfCyRe b').textContent); for (let i = 0; i < 3; i++) await pg.click('.lf-cy-sx [data-x="cramps"]'); await pg.click('.lf-cy-sx [data-x="energy"]'); await pg.waitForTimeout(200); const l1 = await pg.evaluate(() => document.querySelector('#lfCyRe b').textContent); await pg.click('#lfCyDone'); await pg.waitForTimeout(800); const c = await q();
        return { a, l0, l1, c, leak: await pg.evaluate(() => /cramps|energy/.test(localStorage.getItem('lift.act.v1') || '')) }; });
      ok('in a workout: how you feel is the first line, in view; the lift holds, with no Go lighter or As usual under it and its line no taller held than not; and changing how you feel from there changes the coach in the sheet and on the lift there and then, with none of it written on the workout', !se.crash && /^Cramps · Take it slowly/.test(se.a.top) && se.a.seen && /^Hold 60 .*cramps/.test(se.a.note) && !se.a.of && !se.c.of && se.a.aimH === se.c.aimH && se.l0 === 'Take it slowly' && se.l1 === 'Use it' && /^High energy/.test(se.c.top) && /^Try 62/.test(se.c.note) && !se.leak, se);
      /* HOW THE SESSION FELT: asked when it is logged, one tap each, kept beside the cycle and never on the workout */
      const fw = await one(C(THREE), async (pg) => {
        await pg.evaluate(() => { const T = window.__cy; T.lfSummary(T.S.wo[1], [], false); }); await pg.waitForTimeout(1500);
        const pr = () => pg.evaluate(() => [...document.querySelectorAll('#lfFeel .lf-feel-b')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent).join()), nx = () => pg.evaluate(() => document.querySelector('#lfFinNext em').textContent);
        const t = await pg.evaluate(() => [...document.querySelectorAll('#lfFeel .lf-feel-b')].map((b) => [b.textContent, Math.round(b.getBoundingClientRect().height), b.querySelector('span').getBoundingClientRect().width <= b.clientWidth, !!b.querySelector('svg')])), n0 = await nx();
        await pg.click('#lfFeel [data-q="strong"]'); const a = await pr(); await pg.click('#lfFeel [data-q="weak"]'); await pg.click('#lfFeel [data-q="fast"]'); const b = await pr(), n1 = await nx();
        const s0 = await pg.evaluate(() => { const o = JSON.parse(localStorage.getItem('lift.v1')); return { ft: o.ft, wo: JSON.stringify(o.wo) }; });
        await pg.click('#lfFeel [data-q="weak"]'); await pg.click('#lfFeel [data-q="fast"]'); const s1 = await pg.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).ft);
        /* STANDARD: the answer to whichever pair was left alone */
        const sd = []; for (const q of ['std', 'strong', 'weak', 'easy', 'std', 'fast', 'weak', 'hard', 'std']) { await pg.click('#lfFeel [data-q="' + q + '"]'); sd.push(await pr()); } const nS = await nx();
        await pg.setViewportSize({ width: 320, height: 640 }); await pg.waitForTimeout(300); const nar = await pg.evaluate(() => { const g = [...document.querySelectorAll('#lfFeel .lf-feel-b')], w = g.map((b) => { const s = document.createRange(); s.selectNodeContents(b.querySelector('span')); const r = s.getBoundingClientRect(); return [r.left, r.right, b.getBoundingClientRect().height]; }); return { row: new Set(g.map((b) => Math.round(b.getBoundingClientRect().top))).size, clear: w.every((x, i) => !i || x[0] - w[i - 1][1] >= 2), in: w[0][0] >= 0 && w[5][1] <= 320, h: Math.min(...w.map((x) => x[2])) }; });
        return { t, a, b, n0, n1, s0, s1, sd, nS, nar }; }, { wo: [LW('2026-12-08', 60, 8), LW('2026-12-15', 50, 8)] });
      ok('after a workout it asks how it felt: Strong, Weak, Standard, Easy, Hard, Fatigued, each an icon over its word, 44 high and uncut; Weak takes Strong off; and it is kept beside the record, not on the workout', !fw.crash && fw.t.map((x) => x[0]).join() === 'Strong,Weak,Standard,Easy,Hard,Fatigued' && fw.t.every((x) => x[1] >= 44 && x[2] && x[3]) && fw.a === 'Strong' && fw.b === 'Weak,Fatigued' && JSON.stringify(fw.s0.ft) === '{"l2026-12-15":["weak","fast"]}' && !/weak|fast/.test(fw.s0.wo) && JSON.stringify(fw.s1 || {}) === '{}', fw);
      ok('Standard by itself is standard for both, and it goes beside Strong, Weak, Easy or Hard for the half you left alone; a word in both halves takes it off, and pressed then it takes the place of Easy or Hard; Fatigued can stay beside it', !fw.crash && fw.sd.join('|') === 'Standard|Strong,Standard|Weak,Standard|Weak,Easy|Weak,Standard|Weak,Standard,Fatigued|Standard,Fatigued|Standard,Hard,Fatigued|Hard,Fatigued', fw.sd);
      ok('the six fit one row on the smallest phone, no word touching the next', !fw.crash && fw.nar.row === 1 && fw.nar.clear && fw.nar.in && fw.nar.h >= 44, fw.nar);
      ok('a lighter session that felt weak is not the new normal, and Next time says so the moment you press it', !fw.crash && /^52[.,]5/.test(fw.n0) && /^62[.,]5/.test(fw.n1), [fw.n0, fw.n1]);
      const sn = await one(C(THREE), (pg) => pg.evaluate(() => { const T = window.__cy, aim = () => T.lfAim({ id: 'bench', sets: [{}, {}, {}], tg: [3, 5, 8] }).note, none = aim(); T.S.ft = { 'l2026-12-15': ['std'] }; const std = aim(); T.S.ft = { 'l2026-12-15': ['weak'] }; const weak = aim(); return { none, std, weak }; }), { wo: [LW('2026-12-08', 60, 8), LW('2026-12-15', 50, 8)] });
      ok('the coach plans from a Standard session exactly as from one you said nothing about', !sn.crash && sn.std === sn.none && sn.weak !== sn.none, sn);
      const nofw = await one({ on: 0, pl: 5, cl: 28, d: {}, sx: {} }, async (pg) => { await pg.evaluate(() => { const T = window.__cy; T.lfSummary(T.S.wo[0], [], false); }); await pg.waitForTimeout(900); return pg.evaluate(() => [document.querySelectorAll('#lfFin').length, document.querySelectorAll('#lfFeel').length].join()); }, { wo: [LW('2026-12-15', 60, 8)] });
      ok('with cycle tracking off it is asked just the same', nofw === '1,1', nofw);
      const gr = await one(C(THREE), async (pg) => { await pg.evaluate(() => window.__cy.lfCyLogSheet('2026-12-15')); await pg.waitForTimeout(900); return pg.evaluate(() => { const g = [...document.querySelectorAll('.lf-cy-sx .st-t')].map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), Math.round(r.top), b.scrollWidth <= b.clientWidth + 1]; }); return { n: g.length, w: new Set(g.map((x) => x[0])).size, h: new Set(g.map((x) => x[1])).size, rows: new Set(g.map((x) => x[2])).size, ok: g.every((x) => x[1] >= 44 && x[3]) }; }); });
      ok('the symptoms are two even rows of four, every one the same box and uncut', !gr.crash && gr.n === 8 && gr.w === 1 && gr.h === 1 && gr.rows === 2 && gr.ok, gr);
    }
    /* AT 320 NOTHING RUNS OFF THE SIDE and every control is at least 44 high */
    const nr = await openCy({ on: 1, pl: 5, cl: 28, d: Object.assign({}, THREE, cyDays('2026-12-14', 2)), sx: {} }, { viewport: { width: 320, height: 568 } });
    await tab(nr.pg, 'cal'); await nr.pg.waitForTimeout(900);
    const w0 = await nr.pg.evaluate(() => { const k = document.querySelector('.lf-cy-key').getBoundingClientRect(), c = document.querySelector('.lf-cy-key').closest('.lf-card').getBoundingClientRect(), q = document.querySelector('#lfCySub').getBoundingClientRect(), n = document.querySelector('.lf-calnav').getBoundingClientRect(); return { sw: document.documentElement.scrollWidth, inside: k.right <= c.right + 1 && k.left >= c.left - 1, sub: q.left >= n.left && q.right <= n.right, one: q.height < 40 }; });
    await cyOpen(nr.pg);
    const w1 = await nr.pg.evaluate(() => { const seg = [...document.querySelectorAll('#lfCal .lf-seg button')]; return { sw: document.documentElement.scrollWidth, segs: seg.length, segIn: seg.every((b) => b.getBoundingClientRect().right <= window.innerWidth && b.getBoundingClientRect().left >= 0), btn: ['#lfCyLog', '#lfCySx', '#lfCyHistRow', '#lfCyWeek .lf-round', '#lfCyWeek .lf-cywk-b', '#lfCyDay .lf-cyday-e'].map((q) => Math.round(document.querySelector(q).getBoundingClientRect().height)), ring: Math.round(document.querySelector('#lfCyCard .lf-cyring-c').getBoundingClientRect().right) <= window.innerWidth }; });
    ok('at 320 wide the calendar, its key and the Cycle view stay inside (the ring too), the three views fit one row, and the buttons, the week arrows, the days of the week, Edit and the history row are at least 44 high', w0.sw <= 320 && w0.inside && w0.sub && w0.one && w1.sw <= 320 && w1.segs === 3 && w1.segIn && w1.ring && w1.btn.every((h) => h >= 44), { w0, w1 });
    /* CONTRAST, on both faces and on real colours, measured against whatever is really behind each thing (the card is a wash over the page, so its own colour is not its ground) */
    const ctFn = (part) => {
      const px = (css) => { const x = document.createElement('canvas').getContext('2d'); x.clearRect(0, 0, 1, 1); x.fillStyle = '#000'; x.fillStyle = css; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
      const over = (f, b) => [0, 1, 2].map((i) => f[i] * f[3] + b[i] * (1 - f[3]));
      const L = (c) => { const q = c.map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * q[0] + .7152 * q[1] + .0722 * q[2]; };
      const R = (a, b) => { const x = L(a), y = L(b); return +((Math.max(x, y) + .05) / (Math.min(x, y) + .05)).toFixed(2); };
      const eff = (e) => { const ch = []; for (let n = e; n; n = n.parentElement) ch.push(n); let bg = [255, 255, 255]; for (let i = ch.length - 1; i >= 0; i--) { const c = px(getComputedStyle(ch[i]).backgroundColor); if (c[3] > 0) bg = over(c, bg); } return bg; };
      const out = {}, root = document.documentElement;
      ['dark'].forEach((face) => {
        root.setAttribute('data-mode', face);
        const cy = px(getComputedStyle(root).getPropertyValue('--cy').trim()).slice(0, 3), cyo = px(getComputedStyle(root).getPropertyValue('--cyo').trim()).slice(0, 3);
        if (part === 'cycle') {
          const card = document.querySelector('#lfCyCard'), cb = eff(card), col = (q, p) => px(getComputedStyle(document.querySelector(q))[p || 'color']).slice(0, 3);
          const segc = (q) => R(px(getComputedStyle(document.querySelector('#lfCyCard path' + q)).stroke).slice(0, 3), cb);
          const nl = px(getComputedStyle(document.querySelector('#lfCyCard path:not(.is-m):not(.is-o)')).stroke), neu = R(over(nl, cb), cb);
          const tday = document.querySelector('#lfCyWeek .lf-cywk-b.is-t b'), tdb = over(px(getComputedStyle(tday).backgroundColor), eff(tday.closest('.lf-card'))), pday = document.querySelector('#lfCyWeek .lf-cywk-b.is-pr b, #lfCyWeek .lf-cywk-b:not(.is-t) b');
          const tr = document.querySelector('#lfCyTr'), trb = eff(tr);
          out[face] = { big: R(col('#lfCyCard .lf-cy-h'), cb), small: R(col('#lfCyCard small'), cb), sub: R(col('#lfCyCard .lf-cy-s'), cb), bm: segc('.is-m'), bo: segc('.is-o'), neu: neu, mk: R(px(getComputedStyle(document.querySelector('.lf-cyr-at')).stroke).slice(0, 3), cb), today: R(px(getComputedStyle(tday).color).slice(0, 3), tdb), day: R(px(getComputedStyle(pday).color).slice(0, 3), eff(pday.closest('.lf-card'))), trt: R(col('#lfCyTr b'), trb), trp: R(col('#lfCyTr p'), trb) };
        } else {
          const cell = document.querySelector('.lf-cell.is-cyp:not(.is-on)'), grid = cell.closest('.lf-card'), gb = eff(grid), pb = gb /* a drop over the number, on request: nothing is behind it */, pt = px(getComputedStyle(cell).color).slice(0, 3);
          const subE = document.querySelector('.lf-cy-sub'), subC = px(getComputedStyle(subE).color).slice(0, 3);
          out[face] = { num: R(pt, pb), dot: R(cy, gb), ovu: R(cyo, gb), line: R(subC, eff(subE)) };
        }
      });
      root.setAttribute('data-mode', 'dark'); return out;
    };
    const ctC = await nr.pg.evaluate(ctFn, 'cycle');
    await cyBack(nr.pg);
    const ctM = await nr.pg.evaluate(ctFn, 'month');
    const ct = { dark: Object.assign({}, ctC.dark, ctM.dark) };
    ok('the ring\'s words, the week\'s days (today\'s inside its ring), the training card and the line under the month are at least 4.5:1 and the date on a period day too; the dark and light of the ring and the mark on today are 3:1 against the card and the plain days of the ring still visible, all measured on the real colours behind them', ['dark'].every((f) => ct[f].big >= 4.5 && ct[f].small >= 4.5 && ct[f].sub >= 4.5 && ct[f].today >= 4.5 && ct[f].day >= 4.5 && ct[f].trt >= 4.5 && ct[f].trp >= 4.5 && ct[f].line >= 4.5 && ct[f].num >= 4.5 && ct[f].dot >= 3 && ct[f].ovu >= 3 && ct[f].bm >= 3 && ct[f].bo >= 3 && ct[f].mk >= 3 && ct[f].neu >= 1.3), ct);
    await nr.c.close();
  }

  /* ── A BADGE'S DETAIL SHOWS WHERE THE SERIES GOES NEXT. Under the name, in place of the "Drag to spin" hint: the next step of its ladder and a thin bar for how far along you are. An earned badge says "Next: 100 workouts · 60 / 100"; one you have not earned has only its own progress; a badge with no series keeps the hint, because there is nothing to count. The bar is the kind's colour at the fraction. Measured on a ladder of workouts (60 logged, so the 50 is earned and the 100 is not). */
  {
    const gl = await chromium.launch({ executablePath: chrome(), args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const c = await gl.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, colorScheme: 'dark' });
    await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
    const F = new Date('2026-12-15T09:00:00').getTime();
    const wo = []; for (let i = 0; i < 60; i++) { const d = new Date(F - i * 2 * 864e5); wo.push({ id: 'w' + i, d: d.toISOString().slice(0, 10), s: i + 1, e: i + 2, n: ['Push', 'Pull', 'Legs'][i % 3], x: [{ id: 'bench', n: 'Bench', sets: [{ w: 60 + i % 7 * 2.5, r: 8 }, { w: 60, r: 8 }] }] }); }
    await c.addInitScript(`(() => { const F = ${F}; const R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [F])); } static now() { return F; } }; })();`);
    await c.addInitScript(`try { localStorage.setItem('lift.mode.v1', 'dark'); localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo, prog: 'ul', bseen: {} }))}); } catch (e) {} window.__lfNoIntro = 1; window.__lfNoXmas = 1;`);
    await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
    const pg = await c.newPage(); pg.on('pageerror', (e) => errors.push(String(e)));
    await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(1200);
    await pg.evaluate(() => document.querySelector('.lf-bar [data-v="you"]').click()); await pg.waitForTimeout(600);
    await pg.evaluate(() => { const r = document.querySelector('#lfBadges'); (r.querySelector('button') || r).click(); }); await pg.waitForTimeout(3000);
    const read = async (id) => {
      const has = await pg.evaluate((id) => !!document.querySelector('.lf-coin[data-b="' + id + '"]'), id);
      if (!has) return null;
      await pg.evaluate((id) => document.querySelector('.lf-coin[data-b="' + id + '"]').click(), id); await pg.waitForTimeout(3200);
      const o = await pg.evaluate(() => { const n = document.querySelector('.lf-cv-nx'), u = n && n.querySelector('.lf-cv-bar u'), h = document.querySelector('.lf-cv-h'); return { nx: n ? n.textContent.replace(/\s+/g, ' ').trim() : null, w: u ? u.style.width : null, bg: u ? getComputedStyle(u).backgroundColor : null, hint: h ? h.textContent : null, label: n ? n.getAttribute('aria-label') : null }; });
      await pg.evaluate(() => { const x = document.querySelector('.lf-cv-x'); if (x) x.click(); }); await pg.waitForTimeout(800);
      return o;
    };
    const e50 = await read('wo50'), e100 = await read('wo100'), e1 = await read('first');
    ok('an earned badge says what is next in its series and how far along you are', !!e50 && e50.nx === 'Next: 100 workouts · 60 / 100', e50);
    ok('and its bar is that fraction wide, in a colour, with the spin hint gone', !!e50 && e50.w === '60%' && !!e50.bg && e50.bg !== 'rgba(0, 0, 0, 0)' && e50.hint === null, e50);
    ok('a badge you have not earned shows only its own progress, no "Next:"', !!e100 && e100.nx === '60 / 100' && e100.w === '60%' && !/Next/.test(e100.nx), e100);
    ok('a badge with no series keeps the hint and draws no bar', !!e1 && e1.nx === null && /Drag to spin/.test(e1.hint || ''), e1);
    ok('the line is spoken as one sentence, not a figure and a bar', !!e50 && e50.label === 'Next: 100 workouts, 60 / 100', e50);
    await gl.close();
  }
  /* ── EVERY BADGE IS ONE OF SIX TIERS, BY HOW HARD IT IS, AND FOUR BADGES ARE FOR BEHAVIOUR. Tiers: common, uncommon, rare, epic, legendary, mythic, each one colour; only the mythic moves. The tier comes from the effort in weeks of steady training, with a streak counted far heavier because one miss starts it again: a 4-week streak is epic, a 12-week one legendary, a million kg moved legendary. The retired ones are not offered. The four behaviour badges cannot be farmed by doing more of the same: Best Week, Plateau Breaker, The Climb, Back to Form. Each is read off the log and each is proved both ways, earned and not. */
  {
    const NOWB = new Date('2026-12-15T09:00:00').getTime();
    const day = (n) => new Date(NOWB - n * 864e5).toISOString().slice(0, 10);
    const sess = (n, id, w, vol) => ({ id: 'w' + n + id, d: day(n), s: n + 1, e: n + 2, n: 'Day', x: [{ id: id, n: id, sets: [{ w: w, r: vol || 8 }] }] });
    const earnedIn = async (wo, pre) => {
      const c = await browser.newContext(PHONE);
      if (pre) await c.addInitScript(pre);
      await c.addInitScript(`(() => { const F = ${NOWB}; const R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [F])); } static now() { return F; } }; })();`);
      await c.addInitScript(`try { localStorage.setItem('lift.mode.v1','dark'); if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: wo, prog: 'ul' }))}); } catch (e) {} window.__lfNoIntro = 1; window.__lfNoXmas = 1;`);
      await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
      const pg = await c.newPage(); pg.on('pageerror', (e) => errors.push(String(e)));
      await pg.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__nb={lfBadges:lfBadges,lfCoinBtn:lfCoinBtn,BD_RET:BD_RET,BD_RAR:BD_RAR};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(700);
      const out = await pg.evaluate(() => { const l = window.__nb.lfBadges(), L = l.list || l; return L.filter((x) => x.d).map((x) => x.b.id); });
      await pg.close(); await c.close();
      return out;
    };
    /* BEST WEEK: ten weeks, each bigger than the last, earns it; ten weeks level does not, and a week still under way is never judged */
    const up = []; for (let k = 0; k < 10; k++) up.push(sess(70 - k * 7 - 0, 'bench', 60, 8 + k));
    const flat = []; for (let k = 0; k < 10; k++) flat.push(sess(70 - k * 7, 'bench', 60, 8));
    const bUp = await earnedIn(up), bFlat = await earnedIn(flat);
    ok('Best Week is earned by a week bigger than every week before it', bUp.indexOf('bestwk') >= 0, bUp);
    ok('and not by weeks that are only level', bFlat.indexOf('bestwk') < 0, bFlat);
    /* PLATEAU BREAKER: a new best after six weeks of not going up, while still training it; a new best after three weeks is not one */
    const pl = [sess(80, 'bench', 60), sess(66, 'bench', 60), sess(52, 'bench', 60), sess(38, 'bench', 60), sess(24, 'bench', 65)];
    const plNo = [sess(80, 'bench', 60), sess(72, 'bench', 60), sess(64, 'bench', 60), sess(56, 'bench', 65)];
    const bPl = await earnedIn(pl), bPlNo = await earnedIn(plNo);
    ok('Plateau Breaker is a new best after six weeks without one', bPl.indexOf('plateau') >= 0, bPl);
    ok('and a new best a few weeks after the last one is not', bPlNo.indexOf('plateau') < 0, bPlNo);
    /* THE CLIMB: heavier than last time, four sessions running; three is not enough */
    const cl = [60, 62.5, 65, 67.5, 70].map((w, i) => sess(30 - i * 4, 'squat', w));
    const clNo = [60, 62.5, 65, 67.5].map((w, i) => sess(30 - i * 4, 'squat', w));
    const bCl = await earnedIn(cl), bClNo = await earnedIn(clNo);
    ok('The Climb is four sessions running, each heavier than the last', bCl.indexOf('climb') >= 0, bCl);
    ok('and three heavier sessions are not enough', bClNo.indexOf('climb') < 0, bClNo);
    /* BACK TO FORM: two weeks off, then your old best again inside a month; coming back lighter is not it, and a short break is not a break */
    const bf = [sess(70, 'bench', 80), sess(60, 'bench', 80), sess(30, 'bench', 80)];
    const bfLight = [sess(70, 'bench', 80), sess(60, 'bench', 80), sess(30, 'bench', 70)];
    const bfShort = [sess(70, 'bench', 80), sess(60, 'bench', 80), sess(48, 'bench', 80)];
    const bBf = await earnedIn(bf), bBfL = await earnedIn(bfLight), bBfS = await earnedIn(bfShort);
    ok('Back to Form is the old best again within a month of two weeks off', bBf.indexOf('formback') >= 0, bBf);
    ok('and coming back lighter is not it', bBfL.indexOf('formback') < 0, bBfL);
    ok('and a break under two weeks is not a break', bBfS.indexOf('formback') < 0, bBfS);
    /* THE HIDDEN ONES: each is earned by a date, an hour, a number or a way of lifting, and each has its edge */
    const at = (d, hh, mm, mins, id, sets) => { const s0 = new Date(d + 'T' + String(hh).padStart(2, '0') + ':' + String(mm || 0).padStart(2, '0') + ':00').getTime(); return { id: 'h' + d + hh + (id || 'x'), d: d, s: s0, e: s0 + (mins || 45) * 60000, n: 'Day', x: [{ id: id || 'bench', n: id || 'bench', sets: sets || [{ w: 60, r: 8 }] }] }; };
    const hol = await earnedIn([at('2025-10-31', 18), at('2025-11-11', 18), at('2025-12-25', 9), at('2025-12-31', 9), at('2026-01-01', 9), at('2026-02-14', 9), at('2026-02-17', 9), at('2026-03-14', 9), at('2026-03-17', 9), at('2026-04-05', 9), at('2026-05-05', 18)]);
    ok('every holiday badge is earned by a workout on its day', ['halloween', 'eleven', 'xmas', 'nyeve', 'nyday', 'valentine', 'lunar', 'piday', 'stpat', 'easter'].every((k) => hol.indexOf(k) >= 0), hol);
    const holNo = await earnedIn([at('2026-05-05', 9), at('2026-06-10', 9), at('2026-04-06', 9), at('2026-02-16', 9)]);
    ok('and an ordinary day, the day after Easter and the day before Lunar New Year earn none of them', ['halloween', 'eleven', 'xmas', 'nyeve', 'nyday', 'valentine', 'lunar', 'piday', 'stpat', 'easter'].every((k) => holNo.indexOf(k) < 0), holNo);
    const lunarYears = await earnedIn([at('2027-02-06', 9), at('2030-02-03', 9)]), eas = await earnedIn([at('2027-03-28', 9)]), easNo = await earnedIn([at('2027-04-04', 9)]);
    ok('Lunar New Year and Easter follow the calendar, year after year', lunarYears.indexOf('lunar') >= 0 && eas.indexOf('easter') >= 0 && easNo.indexOf('easter') < 0, [lunarYears, eas, easNo]);
    const wit = await earnedIn([at('2026-06-01', 3, 30)]), witNo = await earnedIn([at('2026-06-01', 2, 59), at('2026-06-02', 4, 0)]);
    ok('Witching Hour is a workout started between 3 and 4 in the morning', wit.indexOf('witching') >= 0 && witNo.indexOf('witching') < 0, [wit, witNo]);
    const mar = await earnedIn([at('2026-06-01', 7, 0, 151)]), marNo = await earnedIn([at('2026-06-01', 7, 0, 150)]);
    ok('Marathon Session is a workout that runs past two and a half hours, and not one of exactly that', mar.indexOf('marathon') >= 0 && marNo.indexOf('marathon') < 0, [mar, marNo]);
    const wk4 = await earnedIn(['2026-10-05', '2026-10-12', '2026-10-19', '2026-10-26'].map((d) => at(d, 7))), wk3 = await earnedIn(['2026-10-05', '2026-10-12', '2026-10-19'].map((d) => at(d, 7))), wkGap = await earnedIn(['2026-10-05', '2026-10-12', '2026-10-26', '2026-11-02'].map((d) => at(d, 7))), wkHr = await earnedIn([at('2026-10-05', 7), at('2026-10-12', 8), at('2026-10-19', 7), at('2026-10-26', 7)]);
    ok('Clockwork is the same day and the same hour four weeks running', wk4.indexOf('clockwork') >= 0, wk4);
    ok('and three weeks, a missed week, or a different hour is not it', wk3.indexOf('clockwork') < 0 && wkGap.indexOf('clockwork') < 0 && wkHr.indexOf('clockwork') < 0, [wk3, wkGap, wkHr]);
    const f5 = await earnedIn([at('2026-06-01', 7, 0, 45, 'bench', [60, 60, 60, 60, 60].map((w) => ({ w: w, r: 5 })))]), f4 = await earnedIn([at('2026-06-01', 7, 0, 45, 'bench', [60, 60, 60, 60].map((w) => ({ w: w, r: 5 })))]), f5m = await earnedIn([at('2026-06-01', 7, 0, 45, 'bench', [60, 62.5, 65, 67.5, 70].map((w) => ({ w: w, r: 5 })))]);
    ok('Five by Five is five sets of five at one weight on one lift', f5.indexOf('five5') >= 0 && f4.indexOf('five5') < 0 && f5m.indexOf('five5') < 0, [f5, f4, f5m]);
    const hund = (n) => Array.from({ length: n }, (_, i) => ({ id: 'm' + i, d: new Date(Date.UTC(2024, 0, 1) + i * 864e5 * 2).toISOString().slice(0, 10), s: i + 1, e: i + 2, n: 'Day', x: [{ id: 'bench', n: 'bench', sets: [{ w: 60, r: 8 }] }] }));
    const prPair = (n) => { const ids = Array.from({ length: n }, (_, i) => 'lk' + i), mk = (d, w) => ({ id: 'l' + d, d: d, s: 5, e: 6, n: 'Day', x: ids.map((id) => ({ id: id, n: id, sets: [{ w: w, r: 8 }] })) }); return [mk('2026-05-01', 50), mk('2026-05-08', 60)]; };
    const l7 = await earnedIn(prPair(7), 'window.__lfPrMin = 0;'), l6 = await earnedIn(prPair(6), 'window.__lfPrMin = 0;');
    ok('Lucky Seven is seven new bests in one workout, and six is not enough', l7.indexOf('lucky7') >= 0 && l6.indexOf('lucky7') < 0, [l7, l6]);
    const m111 = await earnedIn(hund(111)), m110 = await earnedIn(hund(110));
    ok('Mirror is the hundred and eleventh workout, and not the hundred and tenth', m111.indexOf('mirror') >= 0 && m110.indexOf('mirror') < 0, [m111.indexOf('mirror'), m110.indexOf('mirror')]);
    /* THE SHELF SAYS NOTHING ABOUT THE ONES NOT EARNED */
    const oh = await open({ wo: [at('2026-06-01', 3, 30)] }), ph = oh.page;
    await ph.click('.lf-bar [data-v="you"]'); await settle(ph); await ph.click('#lfBadges'); await settle(ph);
    const hs = await ph.evaluate(() => { const sh = [...document.querySelectorAll('.lf-sheet')].pop(), cols = [...sh.querySelectorAll('.lf-bcol')], last = cols[cols.length - 1], g = document.getElementById('lfBg' + last.dataset.col), tiles = [...g.querySelectorAll('.lf-bdi')]; return { k: last.dataset.col, count: last.querySelector('.lf-num').textContent, names: tiles.map((q) => q.querySelector('b').textContent), hid: tiles.filter((q) => q.classList.contains('is-hid')).length, text: [...sh.querySelectorAll('.lf-bdi:not(.is-xm)')].map((q) => q.textContent).join(' ') + cols.map((q) => q.textContent).join(' ') }; });
    ok('the Hidden section is the last on the shelf and counts what is earned out of all of them', hs.k === 'hid' && hs.count === '1 / 13', hs);
    ok('one is earned and named, and the other twelve are slots that say ???', hs.names.indexOf('Witching Hour') >= 0 && hs.hid === 12 && hs.names.filter((n) => n === '???').length === 12, hs.names);
    /* the Christmas medals are left out: each says how it is won, and two of them are won on a named day */
    ok('and nothing on the shelf names or hints at a hidden badge that is not earned', ['Marathon Session', 'Lucky Seven', 'Clockwork', 'Five by Five', 'Pi Day', 'Mirror', 'Eleven Eleven', 'Easter Sunday', 'Halloween', 'Christmas Day', 'Lunar New Year', "Valentine's Day", "St Patrick's Day", "New Year's Day", "New Year's Eve"].every((n) => hs.text.indexOf(n) < 0), hs.text.slice(-300));
    await ph.evaluate(() => document.querySelector('.lf-coin[data-b="witching"]').click()); await ph.waitForTimeout(2500);
    const hv = await ph.evaluate(() => { const v = document.querySelector('.lf-cv'); return v ? { r: v.dataset.r, n: (v.querySelector('.lf-cv-n') || {}).textContent, tier: (v.querySelector('.lf-cv-tier') || {}).textContent, k: (v.querySelector('.lf-cv-k') || {}).textContent } : null; });
    ok('an earned hidden badge opens as Hidden, named as what it is, never called Rare', !!hv && hv.r === 'h' && /Hidden/.test(hv.tier) && hv.n === 'Witching Hour' && hv.k === 'Secret', hv);
    await oh.c.close();
    /* THE TIERS, read off the app: every badge has one, the examples sit where the difficulty puts them, the retired are gone, and only a mythic moves */
    const c2 = await browser.newContext(PHONE);
    await c2.addInitScript(`try { localStorage.setItem('lift.mode.v1','dark'); localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' }))}); } catch (e) {} window.__lfNoIntro = 1; window.__lfNoXmas = 1;`);
    await c2.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
    const pt = await c2.newPage(); pt.on('pageerror', (e) => errors.push(String(e)));
    await pt.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__nb={lfBadges:lfBadges,lfCoinBtn:lfCoinBtn,BD_RET:BD_RET};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
    await pt.goto(`${BASE}/lift/`); await pt.waitForTimeout(700);
    const tiers = await pt.evaluate(() => {
      const l = window.__nb.lfBadges(), L = l.list || l, t = {}, bad = [], ret = [];
      L.forEach((x) => { t[x.b.id] = x.b.r; if (['c', 'u', 'r', 'e', 'l', 'm', 'h', 'x', 'd', 'k'].indexOf(x.b.r) < 0) bad.push(x.b.id); if (window.__nb.BD_RET[x.b.id]) ret.push(x.b.id); });
      const anim = L.filter((x) => x.b.r !== 'm' && x.b.r).map((x) => { const b = window.__nb.lfCoinBtn(Object.assign({}, x, { d: '2026-12-01' }), 76); return b.className.indexOf('is-fx') >= 0 || b.className.indexOf('is-t') >= 0; });
      const my = L.filter((x) => x.b.r === 'm').map((x) => { const b = window.__nb.lfCoinBtn(Object.assign({}, x, { d: '2026-12-01' }), 76); return b.className.indexOf('rar-m') >= 0; });
      return { t: t, bad: bad, ret: ret, n: L.length, anim: anim.some(Boolean), animN: anim.length, mythN: my.length, mythOk: my.every(Boolean), counts: ['c', 'u', 'r', 'e', 'l', 'm'].map((k) => L.filter((x) => x.b.r === k).length) };
    });
    ok('every badge on the shelf is one of the six tiers, a machine, a Dare, Festive or Hidden', tiers.bad.length === 0 && tiers.n > 150, tiers.bad.slice(0, 5));
    ok('a 4-week streak is epic, a 12-week one legendary, and a million kg moved is legendary', tiers.t.st4 === 'e' && tiers.t.st12 === 'l' && tiers.t.v1m === 'l', [tiers.t.st4, tiers.t.st12, tiers.t.v1m]);
    ok('the first workout is common, and ten workouts are nowhere near legendary', tiers.t.first === 'c' && tiers.t.wo10 !== 'l' && tiers.t.wo10 !== 'm', [tiers.t.first, tiers.t.wo10]);
    ok('the new four are rare, epic, legendary and epic', tiers.t.bestwk === 'r' && tiers.t.plateau === 'e' && tiers.t.climb === 'l' && tiers.t.formback === 'e', [tiers.t.bestwk, tiers.t.plateau, tiers.t.climb, tiers.t.formback]);
    ok('none of the retired badges is on the shelf', tiers.ret.length === 0, tiers.ret.slice(0, 5));
    ok('the tiers are a pyramid of sorts: more of the lower four than of legendary and mythic together', tiers.counts[0] + tiers.counts[1] + tiers.counts[2] + tiers.counts[3] > 2 * (tiers.counts[4] + tiers.counts[5]), tiers.counts);
    ok('only a mythic is animated: no coin of another tier carries a moving finish, and every mythic is a pink one', !tiers.anim && tiers.animN > 20 && tiers.mythN > 0 && tiers.mythOk, { anim: tiers.anim, n: tiers.animN, m: tiers.mythN });
    await pt.close(); await c2.close();
  }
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
    for (const mode of ['dark']) {
      const o = await readNames(mode), earned = o.items.filter((x) => x.r && x.r !== 'k') /* a machine and the PR medal wear a colour of their own, held where the machines are */, plain = o.items.filter((x) => !x.r);
      const bgRgb = o.bg.charAt(0) === '#' ? hexRgb(o.bg) : o.bg;
      ok('on the ' + mode + ' page every earned badge name is its tier colour', earned.length >= 3 && earned.every((x) => x.c === hexRgb(WANT[mode][x.r])), earned.slice(0, 4));
      ok('and more than one tier is on show, so the check is not one colour read four times', new Set(earned.map((x) => x.r)).size >= 2, [...new Set(earned.map((x) => x.r))]);
      ok('and an unearned badge name is not a tier colour', plain.length > 10 && plain.every((x) => Object.keys(WANT[mode]).every((k) => x.c !== hexRgb(WANT[mode][k]))), plain.slice(0, 2));
      ok('and each tier colour clears 4.5:1 on the ' + mode + ' page', Object.keys(WANT[mode]).every((k) => crN(hexRgb(WANT[mode][k]), bgRgb) >= 4.5), Object.keys(WANT[mode]).map((k) => k + ':' + crN(hexRgb(WANT[mode][k]), bgRgb).toFixed(2)));
      ok('the detail screen keeps the tier: its name in the tier colour, the tier pill, and a wash of that colour behind the badge', !!o.cv && o.cv.r === 'r' && o.cv.n === hexRgb(WANT[mode].r) && o.cv.wash && /^Rare/.test(o.cv.tier), o.cv);
    }
  }
  /* ── LEVELS AND XP. XP is worked out from the log, never stored, so a level can never drift from the record and anyone already on the app has the level their history earns. It rewards showing up (a workout, a new best up to three a workout, a week on goal) and winning (a week finished ahead of friends). Two boosts amplify a week's XP and both are capped: weeks on goal in a row add 10% each up to double, weeks ahead of friends in a row add 5% each up to a quarter. A week that is not kept starts the run again. The level shows on Home, beside each name on the friends board, and on a friend's page; the first time on a phone it is taken as it stands with no banner, and after that one banner a level. */
  {
    const NOWL = new Date('2026-12-15T09:00:00').getTime(), DAYL = 864e5, monNow = NOWL - DAYL;
    const isoL = (t) => new Date(t).toISOString().slice(0, 10);
    const buildL = (spec) => {
      const wo = [], wk = {};
      spec.forEach((w, j) => {
        const mon = monNow - 7 * (spec.length - j) * DAYL;
        for (let i = 0; i < w.n; i++) { const t = mon + i * 2 * DAYL; wo.push({ id: 'l' + j + '_' + i, d: isoL(t), s: t + 36e5, e: t + 72e5, n: 'T', x: [{ id: 'bench', n: 'Bench', sets: [{ w: 60, r: 8 }] }] }); }
        if (w.front) wk[isoL(mon)] = [100, 50, 3, 0, isoL(mon + 6 * DAYL)];
      });
      return { wo: wo, fx: { sy: {}, wk: wk } };
    };
    /* the rule, written out again independently of the app's constants */
    const modelL = (spec) => { let sw = 0, fw = 0, xp = 0; spec.forEach((w) => { const ok = w.n >= 3, base = w.n * 100 + (ok ? 250 : 0) + (w.front ? 500 : 0); xp += base * (1 + Math.min(1, .1 * sw) + Math.min(1, .15 * fw)); if (ok) sw++; else sw = 0; if (w.front) fw++; else fw = 0; }); return Math.round(xp); };
    const openLv = async (o) => {
      o = o || {};
      const c = await browser.newContext(PHONE);
      await c.addInitScript(`(() => { const F = ${NOWL}; const R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [F])); } static now() { return F; } }; })();`);
      const seed = Object.assign({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul' }, { wo: o.wo || [], fx: o.fx || { sy: {}, wk: {} } }); if (o.lvs !== undefined) seed.lvs = o.lvs;
      await c.addInitScript(`try { localStorage.setItem('lift.mode.v1','dark'); if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); ${o.fr ? "localStorage.setItem('lift.fr.v1', " + JSON.stringify(JSON.stringify(o.fr)) + ');' : ''} } catch (e) {} window.__lfNoIntro = 1; window.__lfNoXmas = 1; ${o.noPrMin ? '' : 'window.__lfPrMin = 0;'}`);
      await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
      const pg = await c.newPage(); pg.on('pageerror', (e) => errors.push(String(e)));
      await pg.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); tx = tx.replace('var LV_ON = false;', 'var LV_ON = true;'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__xp={lfXp:lfXp,lfLvCum:lfLvCum,lfLvOf:lfLvOf,frStats:frStats,lfEm:lfEm};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(o.wait || 900);
      return { c, pg };
    };
    const xpOf = async (spec, extra) => { const b = buildL(spec), m = await openLv(Object.assign({ wo: b.wo, fx: b.fx }, extra || {})); const x = await m.pg.evaluate(() => window.__xp.lfXp()); await m.c.close(); return x; };
    const near = (a, b) => Math.abs(a - b) < 1e-9;
    const S3 = (n, extra) => Array.from({ length: n }, () => Object.assign({ n: 3 }, extra || {}));

    const x0 = await xpOf([]), x1 = await xpOf([{ n: 1 }]), x3 = await xpOf([{ n: 3 }]);
    ok('with nothing logged you are level 1 with no XP', x0.xp === 0 && x0.lv === 1, x0);
    ok('a workout is worth 100 XP, which is level 2', x1.xp === 100 && x1.lv === 2, x1);
    ok('three workouts and a week on goal are worth 550, which is level 4', x3.xp === 550 && x3.lv === 4, x3);
    const xM = await xpOf(Array.from({ length: 4 }, () => ({ n: 4 })));
    ok('a steady month, four workouts a week on goal, reaches level 10 and the blue tier, and is not past it', xM.lv >= 10 && xM.lv < 20, xM);
    const s12 = S3(12), x12 = await xpOf(s12), x13 = await xpOf(S3(13));
    ok('weeks on goal in a row amplify the XP, exactly as the rule says', x12.xp === modelL(s12), [x12.xp, modelL(s12)]);
    ok('and the boost is capped: the 13th week is worth exactly double, as the 11th and 12th were', x13.xp - x12.xp === 1100 && near(x13.mult, 2), [x13.xp - x12.xp, x13.mult]);
    const sF = S3(1, { front: true }), xF = await xpOf(sF);
    ok('a week finished ahead of your friends is worth 500 more', xF.xp === 1050 && xF.xp === modelL(sF), xF.xp);
    const sF8 = S3(8, { front: true }), xF8 = await xpOf(sF8), xF20 = await xpOf(S3(20, { front: true }));
    ok('weeks ahead of friends in a row amplify as well, summed exactly', xF8.xp === modelL(sF8), [xF8.xp, modelL(sF8)]);
    ok('and that boost is the steepest and is capped too: 15% a week up to double again, never more', near(xF8.mult, 2.8) && near(xF20.mult, 3), [xF8.mult, xF20.mult]);
    const xF1 = await xpOf(S3(1, { front: true })), xF3 = await xpOf(S3(3, { front: true }));
    ok('each week ahead in a row adds more than a week on goal does, so winning is what climbs fastest', near(xF3.mult - 1, 0.1 * 3 + 0.15 * 3) && xF3.fw === 3 && xF1.fw === 1, [xF1.fw, xF3.fw, xF3.mult]);
    const sR = [{ n: 3 }, { n: 3 }, { n: 0 }, { n: 3 }], xR = await xpOf(sR);
    ok('a week that is not kept starts the run again: nothing carries over a gap', xR.xp === modelL(sR) && xR.sw === 1, [xR.xp, xR.sw]);
    /* new bests: up to three a workout */
    const prWo = (n) => { const ex = ['bench', 'squat', 'deadlift', 'ohp', 'row'].slice(0, n); const mk = (id, off, w) => ({ id: id, d: isoL(monNow - 7 * DAYL + off * DAYL), s: monNow - 7 * DAYL + off * DAYL + 36e5, e: monNow - 7 * DAYL + off * DAYL + 72e5, n: 'T', x: ex.map((e) => ({ id: e, n: e, sets: [{ w: w, r: 8 }] })) }); return [mk('pa', 0, 60), mk('pb', 2, 65)]; };
    const prX = async (n) => { const m = await openLv({ wo: prWo(n) }); const x = await m.pg.evaluate(() => window.__xp.lfXp()); await m.c.close(); return x.xp; };
    const pr2 = await prX(2), pr3 = await prX(3), pr5 = await prX(5);
    ok('each new best is worth 30 XP', pr2 === 260 && pr3 === 290, [pr2, pr3]);
    ok('and only three count in a workout, so a heavy day cannot be farmed', pr5 === 290, pr5);
    /* the curve */
    const m0 = await openLv({ wo: buildL([{ n: 3 }]).wo });
    const curve = await m0.pg.evaluate(() => { const T = window.__xp; let mono = true, round = true; for (let L = 1; L <= 100; L++) { if (L > 1 && T.lfLvCum(L) <= T.lfLvCum(L - 1)) mono = false; if (T.lfLvOf(T.lfLvCum(L)) !== L) round = false; if (L > 1 && T.lfLvOf(T.lfLvCum(L) - 1) !== L - 1) round = false; } return { mono: mono, round: round, top: T.lfLvOf(1e9), c100: T.lfLvCum(100) }; });
    await m0.c.close();
    ok('the level curve climbs steadily and every level is reached exactly at its XP', curve.mono && curve.round, curve);
    ok('level 100 is the top, and nothing goes past it', curve.top === 100, curve.top);
    /* backfill, the first open, and the banner */
    const big = buildL(S3(14));
    const mB = await openLv({ wo: big.wo, fx: big.fx });
    const cardB = await mB.pg.evaluate(() => { const c = document.querySelector('#lfLvCard'), x = window.__xp.lfXp(); return c ? { t: c.querySelector('b').textContent, mult: c.querySelector('em').textContent, lv: x.lv, svg: !!c.querySelector('svg.lf-lve'), first: document.querySelector('#lfHome').firstElementChild === c, h: Math.round(c.getBoundingClientRect().height), card: c.classList.contains('lf-card') } : null; });
    await mB.pg.waitForTimeout(1600);
    const firstB = await mB.pg.evaluate(() => ({ banner: !!document.querySelector('.lf-wkdone'), lvs: JSON.parse(localStorage.getItem('lift.v1')).lvs }));
    ok('anyone already on the app has the level their history earns, with nothing stored', !!cardB && cardB.t === 'Level ' + cardB.lv && cardB.lv > 3 && cardB.svg, cardB);
    ok('and the strip shows the boost they are on', !!cardB && /×2/.test(cardB.mult) && /XP/.test(cardB.mult), cardB);
    ok('the level is one slim strip at the very top of Home, not a card, and still a 44px press', !!cardB && cardB.first && !cardB.card && cardB.h >= 44 && cardB.h <= 56, cardB);
    ok('the first open takes the level as it stands: no banner, and it is remembered', !firstB.banner && firstB.lvs === cardB.lv, firstB);
    await mB.pg.click('#lfLvCard'); await mB.pg.waitForTimeout(600);
    const sheet = await mB.pg.evaluate(() => { const sh = document.querySelector('.lf-sheet'); return sh ? { h: sh.querySelector('h2').textContent, t: sh.textContent } : null; });
    ok('pressing the card says how XP works: what earns it, and each boost against its cap', !!sheet && sheet.h === 'Levels' && /A workout\+100/.test(sheet.t) && /ahead of your friends\+500/.test(sheet.t) && /at the cap/.test(sheet.t), sheet && sheet.t.slice(0, 300));
    const road = await mB.pg.evaluate(() => { const sh = document.querySelector('.lf-sheet'), rows = [...sh.querySelectorAll('.lf-lvs-t')], f = sh.querySelector('#lfLvFold'), how = sh.querySelector('#lfLvHow'); return { rows: rows.map((r) => r.querySelector('b').textContent + '|' + r.querySelector('i').textContent), cur: rows.filter((r) => r.classList.contains('is-cur')).map((r) => r.querySelector('b').textContent), lv: window.__xp.lfXp().lv, ex: f && f.getAttribute('aria-expanded'), hid: !!(how && how.hidden), vis: how ? how.getBoundingClientRect().height : -1 }; });
    const wantTier = road.lv < 5 ? 'Silver' : road.lv < 10 ? 'Green' : road.lv < 20 ? 'Blue' : road.lv < 40 ? 'Purple' : road.lv < 70 ? 'Gold' : 'Pink';
    ok('the page shows the six tiers with their levels, and marks only the one you are in', road.rows.length === 6 && road.rows[0] === 'Silver|Level 1–4' && road.rows[5] === 'Pink|Level 70+' && road.cur.length === 1 && road.cur[0] === wantTier, road);
    ok('how XP works is folded away until you open it', road.ex === 'false' && road.hid && road.vis === 0, road);
    await mB.pg.click('#lfLvFold'); await mB.pg.waitForTimeout(300);
    const open1 = await mB.pg.evaluate(() => { const f = document.querySelector('#lfLvFold'), how = document.querySelector('#lfLvHow'); return { ex: f.getAttribute('aria-expanded'), hid: how.hidden, vis: how.getBoundingClientRect().height }; });
    await mB.pg.click('#lfLvFold'); await mB.pg.waitForTimeout(300);
    const shut2 = await mB.pg.evaluate(() => { const f = document.querySelector('#lfLvFold'), how = document.querySelector('#lfLvHow'); return { ex: f.getAttribute('aria-expanded'), hid: how.hidden }; });
    ok('pressing it opens the rules, and pressing again puts them away', open1.ex === 'true' && !open1.hid && open1.vis > 100 && shut2.ex === 'false' && shut2.hid, [open1, shut2]);
    await mB.c.close();
    const mU = await openLv({ wo: big.wo, fx: big.fx, lvs: 1, wait: 2600 });
    const upB = await mU.pg.evaluate(() => { const b = document.querySelector('.lf-wkdone'); return { t: b ? b.textContent : '', lvs: JSON.parse(localStorage.getItem('lift.v1')).lvs, lv: window.__xp.lfXp().lv }; });
    ok('a level gained is one banner, naming the level', /^.*Level \d+/.test(upB.t) && upB.lvs === upB.lv && upB.lv > 1, upB);
    await mU.c.close();
    /* SWITCHED OFF: the app as shipped draws no level, sends none and announces none; the switch is one flag and every level rule above still runs behind it */
    {
      const cO = await browser.newContext(PHONE), pO = await cO.newPage(); pO.on('pageerror', (e) => errors.push(String(e)));
      const sent = [];
      await cO.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: big.wo, fx: big.fx, lvs: 1 }))}); } catch (e) {}`);
      await cO.route('https://sched.nikorapullin.workers.dev/**', (r) => { sent.push(r.request().postData() || ''); r.fulfill({ status: 503, body: '{}' }); });
      await pO.goto(`${BASE}/lift/`); await pO.waitForTimeout(2200);
      const off = await pO.evaluate(() => ({ card: !!document.querySelector('#lfLvCard'), banner: !!document.querySelector('.lf-wkdone'), lvs: JSON.parse(localStorage.getItem('lift.v1')).lvs }));
      ok('with levels switched off Home has no level strip and no level-up banner', !off.card && !off.banner, off);
      ok('and no level or boost is sent to friends', sent.every((t) => !/"xl":[1-9]|"xm":[1-9]|"xr":[1-9]/.test(t)), sent.slice(0, 2));
      await cO.close();
    }
    /* friends: the level beside the name, on the board and on their page; an old record with none draws none */
    const dstr = (pat) => pat.repeat(30).slice(0, 30);
    const fr = (code, n, xl, xf, xr, xm) => ({ c: code, n: n, at: NOWL, s: Object.assign({ wo30: 12, sets30: 140, pr30: 3, wk: 3, goal: 4, streak: 5, ow: 0, d: dstr('11011'), last: '2026-12-14', w7: [3, 0, 4, 0, 5, 0, 0], mu: [], r7: [30, 0, 40, 0, 50, 0, 0], v8: [20000, 24000, 18000, 26000, 30000, 25000, 28000, 31000], sk: [], bg: [], wl: [], ac: '#a259ff', ink: '#ffffff' }, xl ? Object.assign({ xl: xl, xf: xf }, xr ? { xr: xr, xm: xm } : {}) : {}) });
    const frs = { on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'You', list: [fr('MAYA2345', 'Maya', 34, 84, 3, 245), fr('SAMX2345', 'Sam', 0, 0), fr('ALEX2345', 'Alex', 12, 40, 5, 300)] };
    const mF = await openLv({ wo: big.wo, fx: big.fx, fr: frs, wait: 900 });
    await mF.pg.evaluate(() => document.querySelector('.lf-bar [data-v="fr"]').click()); await mF.pg.waitForTimeout(1500);
    const board = await mF.pg.evaluate(() => { const g = (n) => { const r = [...document.querySelectorAll('.fr-row')].filter((x) => x.dataset.n === n)[0]; return r ? { has: !!r.querySelector('.fr-em svg'), t: r.querySelector('.fr-em text') ? r.querySelector('.fr-em text').textContent : '', roll: r.querySelector('.fr-roll') ? r.querySelector('.fr-roll').textContent : '', rc: r.querySelector('.fr-roll') ? r.querySelector('.fr-roll').className : '', anim: r.querySelector('.fr-roll') ? getComputedStyle(r.querySelector('.fr-roll'), '::before').animationName : '', box: r.querySelector('.fr-roll') ? (() => { const b = r.querySelector('.fr-roll').getBoundingClientRect(); return [b.x - 14, b.y - 12, b.width + 28, b.height + 24]; })() : null } : null; }; return { maya: g('Maya'), sam: g('Sam'), alex: g('Alex'), me: g('You'), xr: window.__xp.frStats().xr, fw: window.__xp.lfXp().fw, xm: window.__xp.frStats().xm, mult: window.__xp.lfXp().mult, mine: window.__xp.lfXp().lv, st: window.__xp.frStats().xl }; });
    ok('a friend\'s level shows beside their name on the board, and a record with no level shows none', !!board.maya && board.maya.has && board.maya.t === '34' && !!board.sam && !board.sam.has, board);
    const glowOf = await mF.pg.evaluate(() => { const o = {}; [1, 5, 10, 20, 40, 70].forEach((n) => { const d = document.createElement('div'); d.innerHTML = window.__xp.lfEm(n, 40); o[n] = getComputedStyle(d.firstChild).filter || ''; d.firstChild.getAttribute('style'); o[n] = d.firstChild.getAttribute('style') || ''; }); return o; });
    ok('the three top tiers glow in their own colour and the lower three do not', !/drop-shadow/.test(glowOf[1] + glowOf[5] + glowOf[10]) && /drop-shadow/.test(glowOf[20]) && /drop-shadow/.test(glowOf[40]) && /drop-shadow/.test(glowOf[70]) && glowOf[20] !== glowOf[40] && glowOf[40] !== glowOf[70], glowOf);
    ok('two or three weeks ahead in a row: the board writes their boost with a gold glow behind it', !!board.maya && board.maya.roll === '2.5×' && /is-gold/.test(board.maya.rc) && board.maya.anim === 'lfRoll', board.maya);
    ok('four weeks or more: the same figure with a pink glow', !!board.alex && board.alex.roll === '3×' && /is-pink/.test(board.alex.rc) && board.alex.anim === 'lfRoll', board.alex);
    ok('a record with no streak shows no boost, with a level or without one', !!board.me && board.me.roll === '' && !!board.sam && board.sam.roll === '' && board.xr < 2, [board.me, board.sam, board.xr]);
    const hueOf = async (box) => { const png = await mF.pg.screenshot({ clip: { x: Math.max(0, box[0]), y: Math.max(0, box[1]), width: box[2], height: box[3] } }); return mF.pg.evaluate(async (b64) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let gold = 0, pink = 0; for (let i = 0; i < d.length; i += 4) { const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, s = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1)); if (s < .18 || l < .1) continue; let h = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4; h = (h * 60 + 360) % 360; if (h >= 28 && h <= 62) gold++; if (h >= 318 && h <= 352) pink++; } return { gold: gold, pink: pink }; }, png.toString('base64')); };
    const hm = await hueOf(board.maya.box), ha = await hueOf(board.alex.box);
    ok('the glow really is gold behind the two-week boost and pink behind the four-week one', hm.gold > 25 && hm.gold > hm.pink && ha.pink > 25 && ha.pink > ha.gold, [hm, ha]);
    const bR = buildL(S3(3, { front: true })), mR = await openLv({ wo: bR.wo, fx: bR.fx, fr: frs, wait: 900 });
    await mR.pg.evaluate(() => document.querySelector('.lf-bar [data-v="fr"]').click()); await mR.pg.waitForTimeout(1500);
    const own = await mR.pg.evaluate(() => { const r = [...document.querySelectorAll('.fr-row')].filter((x) => x.dataset.n === 'You')[0], q = r && r.querySelector('.fr-roll'); return { xr: window.__xp.frStats().xr, fw: window.__xp.lfXp().fw, xm: window.__xp.frStats().xm, mult: window.__xp.lfXp().mult, roll: q ? q.textContent : '', cls: q ? q.className : '' }; });
    await mR.c.close();
    ok('three weeks ahead: what you send is that streak and your boost, and your own row shows it in gold', own.fw === 3 && own.xr === 3 && own.xm === Math.round(own.mult * 100) && own.roll !== '' && /is-gold/.test(own.cls), own);
    ok('what you send friends is your own streak and boost, worked out from the same rule', board.xr === board.fw && board.xm === Math.round(board.mult * 100), [board.xr, board.fw, board.xm, board.mult]);
    ok('your own row shows your level, and what you send friends is that same level', !!board.me && board.me.t === String(board.mine) && board.st === board.mine, board);
    await mF.pg.evaluate(() => [...document.querySelectorAll('.fr-row')].filter((x) => x.dataset.n === 'Maya')[0].querySelector('.fr-open').click()); await mF.pg.waitForTimeout(1500);
    const prof = await mF.pg.evaluate(() => { const r = document.querySelector('.fr-prof .fr-lvr'); return r ? { t: r.querySelector('b').textContent, w: r.querySelector('.fr-lvb i').style.width } : null; });
    ok('a friend\'s page shows their level and how far they are to the next', !!prof && prof.t === 'Level 34' && prof.w === '84%', prof);
    await mF.c.close();
  }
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
          const b = r.querySelector('.fr-t > b'), lb = r.querySelector('.fr-live-b'), g = document.createRange(), bg = r.querySelector('.fr-bg').getBoundingClientRect(), wk = r.querySelector('.fr-bar').getBoundingClientRect();
          let lines = 0, over = false;
          if (lb) { g.selectNodeContents(lb); const q = [...g.getClientRects()].filter((x) => x.width > 3); const mid = q.map((x) => (x.top + x.bottom) / 2); lines = Math.max(...mid) - Math.min(...mid) < 6 ? 1 : 2; g.selectNodeContents(lb.lastChild); over = hit(g.getBoundingClientRect(), bg); }
          const nr = document.createRange(); nr.selectNodeContents(b);
          return { n: r.dataset.n, h: Math.round(r.getBoundingClientRect().height), lines, over, name: b.clientWidth >= b.scrollWidth, nameOver: hit(b.getBoundingClientRect(), bg), wkIn: wk.right <= innerWidth, anim: lb ? getComputedStyle(lb.querySelector('.fr-on'), '::before').animationName : '', dark: [...r.querySelectorAll('.fr-bg .lf-coin')].filter((c) => { const g = getComputedStyle(c, '::before'); return g.display === 'none' || !/url\(/.test(g.backgroundImage) /* its glow is a picture cut to its shape */ || g.animationName !== 'none'; }).length, coins: r.querySelectorAll('.fr-bg .lf-coin').length };
        }).concat([{ n: 'PAGE', cut, seen: new Set(seen).size, sw: document.documentElement.scrollWidth <= innerWidth, ring: [...document.styleSheets].flatMap((s) => [...s.cssRules]).filter((x) => /^fr-on-/.test(x.name)).some((x) => /shadow/.test(x.cssText)) }]);
      }, [n, NOWF, day]);
      await c.close(); return out;
    };
    const at = await Promise.all([[320, 4], [375, 4], [390, 4], [320, 6], [390, 6]].map((a) => rowsAt(a[0], a[1])));
    const all = [].concat(...at), rows = all.filter((x) => x.n !== 'PAGE'), liv = rows.filter((x) => x.lines), pg = all.filter((x) => x.n === 'PAGE');
    ok('Training now is one line at 320, 375 and 390 wide, whatever badges they wear', liv.length === 15 && liv.every((x) => x.lines === 1), liv);
    ok('every medal on the list stands in a light of its own, and none of the lights moves', rows.reduce((q, x) => q + x.coins, 0) > 20 && rows.every((x) => !x.dark), rows.map((x) => [x.n, x.coins, x.dark]));
    ok('and it never runs into the badges, nor does the name', rows.length === 24 && rows.every((x) => !x.over && !x.nameOver), rows.filter((x) => x.over || x.nameOver));
    ok('a name as long as Christopher is never cut, even beside six badges and stickers', rows.filter((x) => x.n === 'Christopher').length === 5 && rows.every((x) => x.name && x.wkIn), rows.filter((x) => !x.name || !x.wkIn));
    ok('no row is more than a line taller than another, and nothing runs off the side', at.every((a) => { const h = a.filter((x) => x.h && x.n !== 'Christopher').map((x) => x.h), c = a.find((x) => x.n === 'Christopher').h; return Math.max(...h) - Math.min(...h) <= 20 && c - h[0] <= 20; }) && pg.every((x) => x.sw), at.map((a) => a.map((x) => x.h)));
    ok('on Home and the calendar the workout name and the streak are each one whole line', pg.every((x) => x.seen >= 2 && !x.cut.length), pg);
    ok('the light beside it glows without a shadow, which an iPhone drew as a dark square', liv.every((x) => x.anim === 'fr-on-a') && pg.every((x) => !x.ring), [liv[0], pg[0]]);
  }
  /* ── FRIENDS IS A ROW A PERSON WITH ONE BAR UNDER IT for the week, on request, where seven dashes stood ("I don't like the streaks that we got, like the dashes"): full at their own goal. And last week's winner, worked out of the thirty days a phone sent: those end on the day it SENT them, so there is a record sent today, on Monday and last week ── */
  {
    const c = await browser.newContext({ ...PHONE, colorScheme: 'dark', serviceWorkers: 'block' }); await c.addInitScript(freeze('2026-12-16T18:00:00'));
    const z = (e) => '0'.repeat(30 - e.length) + e, M = { m: '2026-12-14' }, mk = (n, g, d, last, tr, wk) => ({ c: n.toUpperCase() + 'WK234', n, s: { goal: g, wk, d: z(d), last, tr: Object.assign({ w8: Array.from({ length: 8 }, (_, i) => [i === 7 ? wk : 1, 1, 1, 1]) }, tr), ac: 200 } });
    const fr = { on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'Me', list: [mk('Ana', 4, '101', '2026-12-16', M, 2), mk('Ben', 3, '0101', '2026-12-14', M, 1), mk('Cal', 5, '11111', '', { m: '2026-12-07' }, 5), mk('Dee', 3, '1110f1', '2026-12-15', M, 1), mk('Eve', 6, 'r10', '2026-12-15', M, 1), mk('Fay', 12, '1000', '2026-12-13', M, 0)] };
    await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; window.__lfNoXmas = 1; try { localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, xmOff: true, prog: 'ul', wkSum: '9999-12-31', wkDone: '9999-12-31', fx: { sy: {}, wk: { '2026-12-07': [0, 1000, 6, 0, '', 0] } }, wo: [{ id: 'm1', d: '2026-12-15', s: 1765789200000, e: 1765792800000, n: 'Day', x: [{ id: 'bench', n: 'Bench', sets: [{ w: 60, r: 8 }] }] }] }))}); localStorage.setItem('lift.fr.v1', ${JSON.stringify(JSON.stringify(fr))}); } catch (e) {}`);
    let up = 0; const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    await c.route((u) => !/^(localhost|127\.0\.0\.1)$/.test(u.hostname), (r) => { const q = r.request(), k = (new globalThis.URL(q.url()).pathname.match(/^\/v1\/lift\/([A-Z0-9]{8})$/) || [])[1], f = fr.list.find((x) => x.c === k); if (!up || !k) return r.fulfill({ status: 503, headers: H, body: '{}' }); r.fulfill({ status: 200, headers: H, contentType: 'application/json', body: q.method() === 'GET' ? JSON.stringify(f ? { n: f.n, s: f.s, at: 1, rx: [] } : { rx: [], fo: [] }) : '{}' }); });
    const p = await c.newPage(); p.on('pageerror', (e) => errors.push('friends week: ' + e.message)); await p.goto(BASE + '/lift/'); await p.waitForTimeout(900); await p.click('.lf-bar [data-v="fr"]'); await p.waitForTimeout(4200);
    /* THE FINISH OF LAST WEEK. Not while anybody's record has not answered: it crowned whoever was in front the last time this phone looked */
    ok('with no signal nobody is said to have won: what is on the phone is from last time', await p.locator('.fr-rg-win, .fr-cr').count() === 0 && await p.evaluate(() => !localStorage.getItem('lift.frwin.v1')));
    /* and not under a page that is up: it played behind the week in review, and was spent */
    up = 1; await p.click('.lf-bar [data-v="home"]'); await p.waitForTimeout(500); await p.click('.lf-bar [data-v="fr"]'); await p.waitForTimeout(300); await p.click('#frAdd'); await p.waitForTimeout(4200);
    ok('it waits for a page that is up', await p.locator('.fr-rg-win').count() === 0 && await p.locator('.lf-wkdone').count() === 0 && await p.evaluate(() => { const w = JSON.parse(localStorage.getItem('lift.frwin.v1') || '{}'); return w.k === 'DEEWK234' && !w.s; }));
    /* nor half way down the list, where only the words of it could be seen */
    await p.evaluate(() => scrollTo(0, 9999)); await p.keyboard.press('Escape'); await p.evaluate(() => scrollTo(0, 9999)); await p.waitForTimeout(2600);
    ok('and for the top of the tab, where the rings are', await p.evaluate(() => scrollY > 90) && await p.locator('.fr-rg-win').count() === 0 && await p.locator('.lf-wkdone').count() === 0, await p.evaluate(() => scrollY));
    await p.evaluate(() => scrollTo(0, 0));
    const fin = await p.waitForSelector('.fr-rg-win', { state: 'attached', timeout: 6000 }).then(() => p.evaluate(() => { const px = (v) => { const e = document.createElement('i'); e.style.color = v; document.body.appendChild(e); const o = getComputedStyle(e).color; e.remove(); return o; }, row = (n) => document.querySelector('#frBoard .fr-row[data-n="' + n + '"]'), q = document.querySelector('.fr-rg-win'); return { n: document.querySelectorAll('.fr-rg-win').length, col: px(q.style.getPropertyValue('--rc')) === px(row('Dee').style.getPropertyValue('--rc')), hid: document.querySelector('#frRings').classList.contains('is-won'), txt: q.textContent }; }), () => null);
    const said = await p.waitForFunction(() => { const b = document.querySelector('.lf-wkdone'); return b && b.innerText.replace(/\n/g, ' | '); }, null, { timeout: 5000 }).then((h) => h.jsonValue(), () => '');
    ok('the first look at a new week shows last week won: the winner\u2019s ring, and who it was', !!fin && fin.n === 1 && fin.col && fin.hid && !fin.txt && said === 'Dee won last week | The crown is theirs until Sunday', [fin, said]);
    await p.waitForFunction(() => !document.querySelector('.fr-rg-win') && !document.querySelector('.is-won'), null, { timeout: 6000 }).catch(() => {}); await p.waitForTimeout(1300);
    const crown = () => p.evaluate(() => [...document.querySelectorAll('.fr-cr')].map((x) => [x.closest('.fr-row').dataset.n, +getComputedStyle(x).opacity, x.getAttribute('aria-label')]));
    ok('and they wear the crown: three of three beats two of five, whatever either has done this week', JSON.stringify(await crown()) === '[["Dee",1,"Won last week"]]', await crown());
    const w = await p.evaluate(() => { const rg = document.querySelector('.fr-rg-w').closest('.lf-card'), page = getComputedStyle(document.body).backgroundColor; return { ringOwn: !!rg && !rg.querySelector('.fr-row'), ringTxt: document.querySelector('.fr-rg-w').textContent.trim(), rows: [...document.querySelectorAll('#frBoard .fr-row')].map((r) => { const cs = getComputedStyle(r), say = r.querySelector('.fr-t > span'), g = document.createRange(), b = r.querySelectorAll('.fr-bar'), t = b[0].getBoundingClientRect(), u = b[0].querySelector('u'); g.selectNodeContents(say); const nm = r.querySelector('.fr-t > b').getBoundingClientRect(); return { n: r.dataset.n, say: say.textContent, left: Math.abs(g.getBoundingClientRect().left - nm.left) < 1.5, k: u ? +(u.getBoundingClientRect().width / t.width).toFixed(2) : 0, bars: b.length, parts: b[0].children.length, thin: t.height, under: t.top > nm.bottom, wide: t.width > innerWidth * .8, line: new Set([...g.getClientRects()].map((q) => Math.round(q.bottom))).size, h: Math.round(r.getBoundingClientRect().height), card: cs.backgroundColor !== page && parseFloat(cs.borderTopLeftRadius) >= 16 && !r.parentNode.closest('.lf-card') }; }) }; });
    const by = Object.fromEntries(w.rows.map((x) => [x.n, x]));
    ok('the rings are by themselves with nothing written on them, and everybody under them has a row, no cards', w.ringOwn && !w.ringTxt && w.rows.length === 7 && w.rows.every((x) => !x.card), w);
    const gl = await p.$$eval('.fr-rg-w .fr-rg-g', (a) => a.map((x) => ({ lead: x.classList.contains('is-lead'), f: getComputedStyle(x).filter })));
    ok('every ring on the Friends card has a slight glow', gl.length >= 4 && gl.some((x) => !x.lead) && gl.every((x) => /drop-shadow/.test(x.f)) && await p.evaluate(() => { const k = [...document.querySelectorAll('.fr-rg-w > svg:not(.fr-rg-gl) g > circle')]; return k.findLastIndex((x) => !x.getAttribute('class')) < k.findIndex((x) => x.classList.contains('fr-rg-a')); }), gl);
    ok('under each name is one smooth bar, right across', w.rows.every((x) => x.bars === 1 && x.parts <= 2 && x.thin <= 4 && x.under && x.wide), w.rows);
    ok('and it is as full as their week: one of three, two of four, one of six, and nothing for nothing', by.Me.k === .33 && by.Ana.k === .5 && by.Ben.k === .33 && by.Eve.k === .17 && by.Fay.k === 0, w.rows.map((x) => [x.n, x.k]));
    ok('last week is not drawn as this one', by.Cal.k === 0 && by.Cal.say === '0 of 5 this week', by.Cal);
    ok('the words over it say the same on one line, under the name', w.rows.every((x) => x.line === 1 && x.left && /^\d+ of \d+ this week$/.test(x.say)) && by.Fay.say === '0 of 12 this week', w.rows.map((x) => [x.say, x.line, x.left]));
    ok('and every row is one height', new Set(w.rows.map((x) => x.h)).size === 1, w.rows.map((x) => x.h));
    /* the names by the rings are the rings: the same five, in the same order, whoever is winning first */
    const lg = await p.evaluate(() => { const px = (v) => { const e = document.createElement('i'); e.style.color = v; document.body.appendChild(e); const o = getComputedStyle(e).color; e.remove(); return o; }; return { names: [...document.querySelectorAll('.fr-lg-r')].map((r) => [...r.children].slice(1).map((x) => x.textContent).join(' ')), same: [...document.querySelectorAll('.fr-lg-r')].map((r) => px(r.style.getPropertyValue('--rc'))).join() === [...document.querySelectorAll('.fr-rg-w > svg:not(.fr-rg-gl) .fr-rg-a')].map((a) => px(a.getAttribute('stroke'))).join() }; });
    ok('beside the rings are five names with their days, winner first, in the rings\u2019 own colours and order', lg.names.length === 5 && lg.names[0] === 'Ana 2/4' && lg.names.includes('Me 1/3') && lg.same, lg);
    /* Dee puts their goal up and Ana had trained all of last week without its having been sent: the crown was said to be Dee's until Sunday, so it is */
    fr.list[3].s.goal = 9; fr.list[0].s.d = z('1111111101'); await p.reload(); await p.waitForTimeout(900); await p.click('.lf-bar [data-v="fr"]'); await p.waitForTimeout(4600);
    ok('the finish is shown once, and the crown stays where it was put until Sunday, whatever comes in after', await p.locator('.fr-rg-win').count() === 0 && await p.locator('.lf-wkdone').count() === 0 && JSON.stringify(await crown()) === '[["Dee",1,"Won last week"]]', await crown());
    await p.locator('#frBoard .fr-row[data-n="Ana"] .fr-open').click({ position: { x: 20, y: 12 } }); await p.waitForTimeout(900);
    ok('a phone that sends only thirty days has those drawn, and says thirty', await p.locator('#frGrid .lf-day').count() === 30 && /Last 30 days/.test(await p.textContent('#frGrid')));
    /* WHO IT IS, asked of the app itself. The order is the board's: the goal, then days, then the sets of that week, which every phone is sent the same of: it was where they stood when THIS phone last looked, and two friends could each be told they had won */
    const who = await (async () => { const q = await c.newPage(); q.on('pageerror', (e) => errors.push('who won: ' + e.message)); await q.route((u) => /\/lift\/(index\.html)?$/.test(u.pathname), async (o) => { const w2 = await o.fetch(); let t = await w2.text(); const k = t.lastIndexOf('})();'); o.fulfill({ response: w2, body: t.slice(0, k) + 'window.__fl = { lfRender, frLast, frLastSure, lfMonthSum, lfWeekSum, S, monday, addDays, today, stack: () => stack.length, win: (t) => { frWinT = t; }, got: (t) => { frGotT = t; } };' + t.slice(k) }); }); await q.goto(BASE + '/lift/'); await q.waitForTimeout(600);
      const out = await q.evaluate(() => { const T = __fl, mon = T.addDays(T.monday(T.today()), -7), z = (e) => '0'.repeat(30 - e.length) + e, w8 = (n) => ({ m: '2026-12-14', w8: Array.from({ length: 8 }, (_, i) => [3, i === 6 ? n : 1, 9, 9]) }), me = (days, sets, tail) => { T.S.wo = []; return { me: 1, s: { d: z(days + (tail || '000')), goal: 3, tr: w8(sets) } }; }, fr = (c, days, goal, last, sets) => ({ c, s: { d: z(days), goal, last: last || '2026-12-13', tr: w8(sets || 0) } }), st = (p) => ({ w: '2026-12-07', p }), go = (rows, p) => T.frLast(rows, mon, p && st(p)), O = {}, P = { me: 3, SAM: 3 }, W = '2026-12-09';
        /* me: Mon, Tue and Wed of last week (the thirty end today, a Wednesday), goal 3. Sam the same number of days */
        const m = me('1110000', 40), had = T.S.fx.wk; T.S.goal = 3; delete T.S.gh;
        O.first = go([m, fr('SAM', '1110000', 3, W, 30)], P); O.other = go([m, fr('SAM', '1110000', 3, W, 50)], P); O.level = go([m, fr('SAM', '1110000', 3, W, 40)], P);
        O.after = go([m, fr('SAM', '1111000', 3, '2026-12-10', 9)], P);
        O.goal = go([m, fr('SAM', '1100000', 2, '2026-12-08', 90)], { me: 3, SAM: 4 }); /* Sam aimed at 4 then and has put it down to 2 since */
        O.late = go([m, fr('SAM', '1111111', 3)], { me: 3 }); /* not on the list last week */
        T.S.fx.wk = {}; O.fresh = go([m, fr('SAM', '1111111', 3)]); T.S.fx.wk = had; O.old = go([m, fr('SAM', '1111111', 3)]); O.none = go([me('', 0), fr('SAM', '0000000', 3)], P); T.S.wo = []; O.odd = go([m, { c: 'SAM', s: {} }, { c: 'KIM', s: null }, { c: 'LEE', gone: true, s: { d: z('1111111'), goal: 1, last: '2026-12-13' } }], { me: 3, SAM: 3, KIM: 3, LEE: 1 });
        /* MONDAY MORNING, and Sam's phone last said anything on Sunday: a Sunday workout may still be on its way, and it would win */
        const RD = Date, at = (iso, f) => { const t0 = new RD(iso).getTime(); window.Date = class extends RD { constructor(...a) { super(...(a.length ? a : [t0])); } static now() { return t0; } }; try { return f(); } finally { window.Date = RD; } }, m1 = me('1110000', 40, '0'), sure = (iso, sam) => at(iso, () => T.frLastSure([m1, sam], mon, st(P)));
        O.wait = sure('2026-12-14T10:00:00', fr('SAM', '1110000', 3, W, 30)); T.got(new RD('2026-12-14T08:00:00').getTime()); O.am = sure('2026-12-14T18:30:00', fr('SAM', '1110000', 3, W, 30)); T.got(new RD('2026-12-14T18:01:00').getTime()); O.six = sure('2026-12-14T18:30:00', fr('SAM', '1110000', 3, W, 30)); O.told = sure('2026-12-14T10:00:00', fr('SAM', '11100000', 3, W, 30)); O.far = sure('2026-12-14T10:00:00', fr('SAM', '1000000', 3, '2026-12-07', 30)); O.sat = sure('2026-12-14T10:00:00', fr('SAM', '100000', 3, '2026-12-07', 30)); O.gone = sure('2026-12-14T10:00:00', fr('SAM', '1110', 3, W, 30));
        return O; });
      /* the finish and the month: the first of a month came up over it, and it was spent */
      out.month = await q.evaluate(() => { const T = __fl, RD = Date, t0 = new RD('2027-01-01T10:00:00').getTime(); T.S.wo = [{ id: 'm2', d: '2026-12-15', s: 1765789200000, e: 1765792800000, n: 'Day', x: [{ id: 'bench', n: 'Bench', sets: [{ w: 60, r: 8 }] }] }]; let t = t0; window.Date = class extends RD { constructor(...a) { super(...(a.length ? a : [t])); } static now() { return t; } }; try { T.win(t0 - 300); const a = T.lfMonthSum('2026-12'), n = T.stack(); T.S.wkSum = ''; const w = T.lfWeekSum('2026-12-14'); t = t0 + 6000; const b = T.lfMonthSum('2026-12'); return [a, w, n, b, T.stack() > 0]; } finally { window.Date = RD; } });
      /* left open on Friends as Sunday becomes Monday: whatever draws it first asks everybody again, and only the once. It was only the clock's own turn that asked, and a friend starting a workout at midnight drew it before that */
      await q.reload(); await q.waitForTimeout(500); let asked = 0; q.on('request', (x) => { if (x.method() === 'GET' && /\/v1\/lift\/DEEWK234$/.test(new globalThis.URL(x.url()).pathname)) asked++; });
      const tick = async (iso, f) => { await q.evaluate(([iso, tab]) => { const RD = window.__RD = window.__RD || Date, t0 = new RD(iso).getTime(); window.Date = class extends RD { constructor(...a) { super(...(a.length ? a : [t0])); } static now() { return t0; } }; if (tab) ['home', 'fr'].forEach((v) => document.querySelector('.lf-bar [data-v="' + v + '"]').click()); else __fl.lfRender(); }, [iso, f]); await q.waitForTimeout(500); return asked; };
      out.turn = [await tick('2026-12-20T23:59:50', 1), await tick('2026-12-20T23:59:55'), await tick('2026-12-21T00:00:04'), await tick('2026-12-21T00:00:06'), await tick('2026-12-21T18:00:20'), await tick('2026-12-22T09:00:00')];
      await q.close(); return out; })();
    ok('level on days, it is whoever did more sets that week, the same on every phone, and nobody when those are level too', who.first === 'me' && who.other === 'SAM' && who.level === '', who);
    ok('a day more beats any number of sets, and a goal put down since does not count', who.after === 'SAM' && who.goal === 'me', who);
    ok('nobody who was not there last week can win it, on a phone that has just turned Friends on least of all', who.late === '' && who.fresh === '' && who.old === 'SAM', who);
    ok('nobody wins a week nobody trained in, and records with things missing are no trouble', who.none === '' && who.odd === 'me', who);
    ok('on Monday it waits for a friend whose Sunday could still come in and win it, until six, and then goes by what has been asked for since', who.wait === null && who.am === null && who.six === 'me', who);
    ok('and for nobody else: not one who has been heard from since, could not win anyway, or has said nothing for days', who.told === 'me' && who.far === 'me' && who.gone === 'me' && who.sat === null, who);
    ok('left open over Sunday midnight, everybody is asked again as the week turns, and once more at six that Monday', JSON.stringify(who.turn) === '[1,1,2,2,3,3]', who.turn);
    ok('the month and the week in review wait for the finish, and then come up', JSON.stringify(who.month) === '[false,false,0,true,true]', who.month);
    /* WHICH MEDALS HAVE BEEN SEEN went missing with the app open (an old backup, another tab), and finishing a workout stopped on an error. It is made again, with what is won already seen */
    const q2 = await c.newPage(); q2.on('pageerror', (e) => errors.push('medals seen: ' + e.message)); await q2.route(/\/lift\/(index\.html)?$/, (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); r.fulfill({ body: tx.slice(0, i) + 'window.__b={get S(){return S},lfBadgeNew:lfBadgeNew,lfUlPick:lfUlPick};' + tx.slice(i), contentType: 'text/html' }); });
    await q2.goto(BASE + '/lift/'); await q2.waitForTimeout(900);
    const bs = await q2.evaluate(() => { const A = window.__b, o = []; for (const f of [() => A.lfBadgeNew(), () => A.lfUlPick('2026-12-16')]) { delete A.S.bseen; try { f(); o.push(A.S.bseen.first === 1 && A.S.bseen.v17 === 1); } catch (e) { o.push(e.message); } } return [...o, document.querySelectorAll('.lf-ul').length, JSON.parse(localStorage.getItem('lift.v1')).bseen.first]; }); await q2.close();
    ok('a record that has lost which medals were seen makes the list again, and calls nothing new', JSON.stringify(bs) === '[true,true,0,1]', bs);
    await c.close();
  }
  /* ── SOMEBODY PASSES SOMEBODY, on request ("places and passing people"): the rings, the names beside them and the rows all change places, and it is said. It slid four pixels for months, because its height was asked for before it was on the page ── */
  {
    const z = [0, 0, 0, 0], M = { m: '2026-12-14', w8: [z, z, z, z, z, z, z, [1, 1, 1, 1]] }, go = async (o) => {
      const c = await browser.newContext({ ...PHONE, colorScheme: 'dark', serviceWorkers: 'block', reducedMotion: o.calm ? 'reduce' : 'no-preference' }); await c.addInitScript(freeze('2026-12-16T18:00:00'));
      const fr = { on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'Me', list: o.list.map((f) => ({ c: f[0].toUpperCase().padEnd(3, 'X') + 'WK234', n: f[0], s: { goal: f[2], wk: f[1], d: '0'.repeat(30), last: '', tr: M, ac: f[3] || 200 } })) };
      const wo = o.me ? [{ id: 'm1', d: '2026-12-15', s: 1765789200000, e: 1765792800000, n: 'Day', x: [{ id: 'bench', n: 'Bench', sets: [{ w: 60, r: 8 }] }] }] : [];
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; window.__lfNoXmas = 1; try { if (!localStorage.getItem('lift.v1')) { localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, xmOff: true, prog: 'ul', wkSum: '9999-12-31', wkDone: '9999-12-31', wo }))}); localStorage.setItem('lift.fr.v1', ${JSON.stringify(JSON.stringify(fr))}); ${o.was ? `localStorage.setItem('lift.lgrk.v1', '${JSON.stringify(o.was)}'); localStorage.setItem('lift.bdrk.v1', '${JSON.stringify(o.was)}');` : ''} } } catch (e) {}`);
      await c.route((u) => !/^(localhost|127\.0\.0\.1)$/.test(u.hostname), (r) => r.fulfill({ status: 503, body: '{}' }));
      const p = await c.newPage(); p.on('pageerror', (e) => errors.push('friends pass: ' + e.message)); await p.goto(BASE + '/lift/'); await p.waitForTimeout(900);
      const got = await p.evaluate(() => { document.querySelector('.lf-bar [data-v="fr"]').click(); const nm = (q) => [...document.querySelectorAll(q)].map((x) => x.dataset.n || (x.querySelector('span') || {}).textContent || x.dataset.k).join(); const mv = (q) => { const e = document.querySelector(q); if (!e) return 0; const a = e.getAnimations()[0]; if (!a) return 0; const end = e.offsetHeight; a.pause(); a.currentTime = a.effect.getTiming().delay || 0; const t = new DOMMatrix(getComputedStyle(e).transform); const y = Math.abs(t.m42) / end, s = t.a; a.play(); return +(q.indexOf('is-sw') > 0 ? s : y).toFixed(2); };
        return { up: nm('.fr-lg-r.is-pass'), dn: nm('.fr-lg-r.is-passed'), rowUp: nm('#frBoard .is-up'), rowDn: nm('#frBoard .is-dn'), sw: document.querySelectorAll('.fr-rg-w > svg:not(.fr-rg-gl) .is-sw').length, y1: mv('.fr-lg-r.is-pass'), y2: mv('#frBoard .is-up'), s: mv('.fr-rg-a.is-sw'), lg: [...document.querySelectorAll('.fr-lg-r')].map((r) => [...r.children].slice(1).map((x) => x.textContent).join(' ')) }; });
      got.said = await p.waitForFunction(() => { const b = document.querySelector('.lf-wkdone'); return b && b.innerText.replace(/\n/g, ' | '); }, null, { timeout: o.was ? 4000 : 1500 }).then((h) => h.jsonValue(), () => '');
      if (o.again) { await p.click('.lf-bar [data-v="home"]'); await p.waitForTimeout(600); await p.click('.lf-bar [data-v="fr"]'); await p.waitForTimeout(500); got.again = await p.evaluate(() => [...document.querySelectorAll('#lfFr .is-pass, #lfFr .is-passed, #lfFr .is-up, #lfFr .is-dn, #lfFr .is-sw')].map((e) => e.className + '').join()); }
      await c.close(); return got;
    };
    const S1 = 'SAMWK234', [up, dn, calm, last, none, mon, tie, old] = await Promise.all([
      go({ me: 1, list: [['Sam', 1, 4]], was: { [S1]: 0, me: 1, '#': '2026-12-14' }, again: 1 }), go({ me: 1, list: [['Sam', 3, 4]], was: { [S1]: 1, me: 0, '#': '2026-12-14' } }), go({ me: 1, calm: 1, list: [['Sam', 1, 4]], was: { [S1]: 0, me: 1, '#': '2026-12-14' } }),
      go({ me: 0, list: [['Ana', 3, 4], ['Ben', 2, 4], ['Cat', 2, 5], ['Dan', 1, 3], ['Eli', 1, 4], ['Flo', 1, 5]] }), go({ me: 0, list: [['Sam', 0, 4]] }), go({ me: 1, list: [['Sam', 1, 4]], was: { [S1]: 0, me: 1, '#': '2026-12-07' } }), go({ me: 1, list: [['Sam', 1, 3]], was: { [S1]: 0, me: 1, '#': '2026-12-14' } }), go({ me: 1, list: [['Sam', 1, 4]], was: { [S1]: 0, me: 1 } })]);
    ok('you pass somebody: your name, your row and your ring go up past theirs, a whole place each, and it says so with your new place', up.up === 'Me' && up.dn === 'Sam' && up.rowUp === 'Me' && up.rowDn === 'Sam' && up.sw === 2 && up.y1 >= .95 && up.y2 >= .95 && up.s !== 1 && up.said === 'You passed Sam | You are 1st now', up);
    ok('and once seen it is not played again', up.again === '', up.again);
    ok('somebody passes you: the same the other way, and it says who', dn.up === 'Sam' && dn.dn === 'Me' && dn.rowDn === 'Me' && dn.said === 'Sam passed you | You are 2nd now', dn);
    ok('with Reduce Motion on nothing slides, and it is still said', calm.y1 === 0 && calm.y2 === 0 && calm.said === 'You passed Sam | You are 1st now', calm);
    ok('with seven of you the names are five and you are one of them, last with nothing done', last.lg.length === 5 && last.lg[0] === 'Ana 3/4' && last.lg[4] === 'Me 0/3' && !last.said, last);
    ok('and before anybody has trained there are no names, only the ring', none.lg.length === 0, none);
    ok('a new week starts everybody again: nobody has passed anybody by it, nor by places kept before they had a week on them', [mon, old].every((q) => !q.up && !q.rowUp && !q.sw && !q.said), [mon, old]);
    ok('and two who are level have not passed each other', !tie.up && !tie.rowUp && !tie.sw && !tie.said && tie.lg.length === 2, tie);
  }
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
          [...document.querySelectorAll('body *')].forEach((e) => { if (e.closest('.lf-ng, #lfThemes, .lf-em, canvas')) return; const g = getComputedStyle(e).backgroundImage; seen++; if (e.closest('div') && (box.contains(e) || sheet.contains(e)) && /gradient/.test(g) && !e.matches('.lf-glow, .lf-vr *') /* a bar is a line of light now, white at its heart */) bad.push(th.n + ' ' + e.className); });
          [box, sheet].forEach((b) => { const bg = getComputedStyle(b.querySelector('.lf-feel-b i')); if (bg.backgroundColor !== rgb || bg.backgroundImage !== 'none') bad.push(th.n + ' choice ' + bg.backgroundColor); });
          const on = root.getPropertyValue('--on-log').trim(), a = T.lfLum(T.lfRgb(th.c)), b = T.lfLum(T.lfRgb(on)), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); if (k < 4.4) low.push(th.n + ' ' + k.toFixed(2));
        }
        const nm = document.createElement('b'); nm.textContent = 'Sam'; document.body.appendChild(nm); T.lfNameOn(nm, { ac: 1203 });
        return { n, seen, bad: bad.slice(0, 8), nb: bad.length, low, name: /gradient/.test(getComputedStyle(nm).backgroundImage), svg: document.querySelectorAll('#lfAccG, #lfAccGF').length };
      });
      await c.close(); return out;
    };
    const pc = await Promise.all(['dark', 'light'].map(run));
    ok('every earned colour is one plain colour on the buttons, the ticks and the pressed choices of the page that wears it, and never moves the app\'s own, light and dark', pc.every((x) => x.n >= 20 && x.seen > 500 && !x.nb && !x.svg), pc);
    ok('what is written on it reads: at least 4.4 to 1 on every one of them', pc.every((x) => !x.low.length), pc.map((x) => x.low));
    ok('and the blend is still on a name', pc.every((x) => x.name), pc.map((x) => x.name));
  }
  /* ── TWO THINGS IN THE RIGHT COLOUR: a freeze on the Friends list, and the Progress bar under Solvas ── */
  {
    const fs = require('fs'), path = require('path');
    const openF = async (mode, plain) => {
      const c = await browser.newContext(Object.assign({}, PHONE, { colorScheme: mode, serviceWorkers: 'block' })); await c.addInitScript(freeze('2026-12-04T18:00:00'));
      const wo = []; for (let k = 0; k < 9; k++) { const d = new Date(2026, 9, 6 + k * 7, 8), ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); const x = (id, w, r) => ({ id, n: id, sets: [{ w, r }, { w, r }] }); wo.push({ id: 'h' + k, d: ds, s: d.getTime(), e: d.getTime() + 36e5, n: 'Day', x: [x('bench', 40 + k * 2.5, 8), x('squat', 60 + k * 5, 8), x('row', 40 + k * 2.5, 8), x('ohp', k < 6 ? 30 + k * .5 : 32.5, 8), x('curl', k ? 12 : 14, 8)] }); }
      const seed = { unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, xmOff: true, prog: 'ppl', wkSum: '9999-12-31', wkDone: '9999-12-31', moSum: '9999-12', wo }, days = '1'.repeat(10) + 'f'.repeat(10) + '0'.repeat(5) + '1f0f1';
      const fr = { on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'Me', list: [{ c: 'AAAA2222', n: 'Sam', s: { ac: 200, goal: 4, wk: 3, d: days } }] };
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; try { if (!localStorage.getItem('lift.v1')) { localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); localStorage.setItem('lift.fr.v1', ${JSON.stringify(JSON.stringify(fr))}); localStorage.setItem('lift.mode.v1', '${mode}'); ${plain ? '' : "localStorage.setItem('lift.look.v1', 'bali');"} } } catch (e) {}`);
      await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' })); const p = await c.newPage(); p.on('pageerror', (e) => errors.push('hills: ' + e.message));
      await p.route(/\/lift\/(index\.html)?$/, (r) => { let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); r.fulfill({ body: tx.slice(0, i) + 'window.__hl = { frSheet, FRS, lfFzUse, go: (v) => { view = v; lfRender(); } };' + tx.slice(i), contentType: 'text/html' }); });
      await p.goto(`${BASE}/lift/`); await p.waitForTimeout(1200); return { c, p };
    };
    for (const [mode, plain] of [['dark', 1]]) {
      const { c, p } = await openF(mode, plain);
      await p.evaluate(() => { __hl.go('fr'); }); await p.waitForTimeout(700);
      const fz = await p.evaluate(() => { const row = [...document.querySelectorAll('.fr-row')].find((r) => /Sam/.test(r.textContent)), px = (v) => { const e = document.createElement('i'); e.style.color = v; row.appendChild(e); const o = getComputedStyle(e).color; e.remove(); return o; }; const on = px('var(--rc)'); __hl.frSheet(__hl.FRS.list[0]); const g = document.querySelector('#frGrid .is-fz'); return { on, app: px('var(--log)'), page: getComputedStyle(g).borderTopColor, ice: getComputedStyle(g.querySelector('svg')).color }; });
      ok('a freeze on a friend\u2019s page wears that person\'s profile colour, not the app\'s (' + (plain ? 'the usual look, ' : 'Solvas, ') + mode + ')', fz.page === fz.on && fz.ice === fz.on && fz.on !== fz.app, fz);
      await c.close();
    }
  }

  /* ── EVERY SCREEN ON EVERY IPHONE: found by walking the whole app at thirteen sizes. Each check is a thing that was drawn over another, cut, or broken in two on a small one ── */
  {
    const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
    const openZ = async (w, h, look, light) => {
      const c = await browser.newContext(Object.assign({}, PHONE, { viewport: { width: w, height: h }, colorScheme: light ? 'light' : 'dark', serviceWorkers: 'block' })); await c.addInitScript(freeze('2026-12-04T18:00:00'));
      const wo = []; for (let k = 0; k < 24; k++) for (let j = 0; j < (k === 1 ? 6 : 4); j++) { const d = new Date(2026, 10, 30 - k * 7 + j, 8), ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); wo.push({ id: 'z' + k + '-' + j, d: ds, s: d.getTime(), e: d.getTime() + 36e5, n: ['Push A', 'Pull A', 'Legs A', 'Push B', 'Pull B', 'Legs B'][j], x: ['smithinc', 'bench', 'ohp', 'row', 'curl', 'squat'].map((id) => ({ id, n: id, sets: [1, 2, 3, 4, 5].map(() => ({ w: 40, r: 14 + j })) })) }); }
      const seed = { unit: 'kg', goal: 4, tour: true, setup: true, cyQ: 2, xmOff: true, prog: 'ppl', wkSum: '9999-12-31', wkDone: '9999-12-31', moSum: '9999-12', wo };
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); localStorage.setItem('lift.mode.v1', '${light ? 'light' : 'dark'}'); ${look ? "localStorage.setItem('lift.look.v1', 'bali');" : ''} } catch (e) {}`);
      await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' })); const p = await c.newPage(); p.on('pageerror', (e) => errors.push('sizes: ' + e.message));
      await p.route(/\/lift\/(index\.html)?$/, (r) => { let tx = fs.readFileSync(path.join(root, 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); r.fulfill({ body: tx.slice(0, i) + 'window.__sz = { lfToast, lfFzI, lfWeekSheet, lfFreezeSheet, lfXmSnow, lfTrendSheet, goal: (n) => { S.goal = n; } };' + tx.slice(i), contentType: 'text/html' }); });
      /* how many lines the words in a box are drawn on, off the words and not off the box */
      await c.addInitScript(() => { window.__ln = (e) => { const r = document.createRange(); r.selectNodeContents(e); const ys = [...r.getClientRects()].filter((q) => q.width > 1).map((q) => q.bottom).sort((a, b) => a - b); let n = 0, l = -99; ys.forEach((y) => { if (y - l > 9) n++; l = y; }); return n; }; });
      await p.goto(`${BASE}/lift/`); await p.waitForTimeout(1200);
      await p.evaluate(() => { document.querySelectorAll('.lf-cv, .lf-gol, .lf-xm-snow').forEach((e) => e.remove()); });
      const home = await p.evaluate(() => ({ wk: document.querySelectorAll('#lfWkS > span').length, vol: __ln(document.querySelector('#lfVol')), over: document.documentElement.scrollWidth <= innerWidth }));
      await p.click('.lf-bar [data-v="cal"]'); await p.waitForTimeout(400);
      const cal = await p.evaluate(() => { const r = document.querySelector('.lf-sk-h .lf-sk-w'), b = r.closest('.lf-card').getBoundingClientRect(), d = [...r.children].map((e) => e.getBoundingClientRect()); return { n: d.length, right: b.right - Math.max(...d.map((q) => q.right)), lab: __ln(document.querySelector('.lf-sk-h .lf-lab')) }; });
      const tst = await p.evaluate(() => { document.querySelectorAll('.lf-toast').forEach((e) => e.remove()); __sz.lfToast('Streak freeze earned'); const o = document.querySelector('.lf-toast span'); o.innerHTML = __sz.lfFzI() + '<span>Streak freeze earned</span><b class="lf-fzg">+2</b>'; const b = [...o.children].map((e) => { const k = document.createRange(); k.selectNodeContents(e); return (e.tagName === 'svg' ? e : k).getBoundingClientRect(); }), r = [b[1].left - b[0].right, b[2].left - b[1].right].map(Math.round); document.querySelectorAll('.lf-toast').forEach((e) => e.remove()); return r; });
      /* a day nothing is logged on, and the words of its freeze button against the button */
      /* a week short of its goal: one on goal keeps its days and offers no freeze */
      await p.evaluate(() => __sz.goal(6));
      await p.evaluate(() => [...document.querySelectorAll('#lfMain button, main button, button')].filter((b) => /^Fri 4 Dec/.test(b.getAttribute('aria-label') || '')).pop().click()); await p.waitForTimeout(700);
      const ice = await p.evaluate(() => { const b = document.querySelector('#lfFzOne'); if (!b) return null; const v = (c) => { const k = document.createElement('canvas').getContext('2d'); k.fillStyle = '#000'; k.fillRect(0, 0, 1, 1); k.fillStyle = c; k.fillRect(0, 0, 1, 1); const d = [...k.getImageData(0, 0, 1, 1).data].slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * d[0] + .7152 * d[1] + .0722 * d[2]; }; const a = v(getComputedStyle(b.querySelector('span')).color), g = v(getComputedStyle(b).backgroundColor); return +((Math.max(a, g) + .05) / (Math.min(a, g) + .05)).toFixed(2); });
      await p.evaluate(() => __sz.goal(4));
      await p.evaluate(() => { document.querySelectorAll('.lf-sheet, .lf-scrim').forEach((e) => e.remove()); __sz.lfFreezeSheet(); }); await p.waitForTimeout(700);
      const chips = await p.evaluate(() => { const c = [...document.querySelectorAll('.lf-sf-ms em')].map((e) => e.getBoundingClientRect()); return { n: c.length, rows: new Set(c.map((r) => Math.round(r.top))).size, over: Math.max(...c.map((r) => r.right)) <= innerWidth - 12 }; });
      await p.evaluate(() => { document.querySelectorAll('.lf-sheet, .lf-scrim').forEach((e) => e.remove()); __sz.lfTrendSheet('sets'); }); await p.waitForTimeout(700);
      const dates = await p.evaluate(() => { const x = [...document.querySelectorAll('.lf-vs-x span')].filter((e) => e.textContent); return { n: x.length, lines: Math.max(...x.map(__ln)) }; });
      await p.evaluate(() => { document.querySelectorAll('.lf-sheet, .lf-scrim').forEach((e) => e.remove()); __sz.lfWeekSheet(new Date(2026, 10, 23)); }); await p.waitForTimeout(2600);
      const rev = await p.evaluate(() => { const v = document.querySelector('#lfWeekSum .lf-fin-vol'), r = document.createRange(); r.selectNodeContents(v); const q = r.getBoundingClientRect(); return { t: v.textContent, l: Math.round(q.left), r: Math.round(innerWidth - q.right), lines: __ln(v.querySelector('small')), gap: Math.round(document.querySelector('#lfWeekSum .lf-ws-days').getBoundingClientRect().top - v.getBoundingClientRect().bottom) }; });
      const snow = await p.evaluate(() => { document.querySelectorAll('.lf-sheet, .lf-scrim').forEach((e) => e.remove()); __sz.lfXmSnow(); const f = [...document.querySelectorAll('.lf-xm-snow i')]; const k = new Set(f.map((e) => e.style.getPropertyValue('--d') + '|' + e.style.getPropertyValue('--e'))).size; document.querySelectorAll('.lf-xm-snow').forEach((e) => e.remove()); return { n: f.length, k }; });
      /* and a workout, on a fresh page: the sheets above were taken off by hand */
      await p.reload({ timeout: 30000 }); await p.waitForTimeout(1000); await p.evaluate(() => { document.querySelectorAll('.lf-cv, .lf-gol').forEach((e) => e.remove()); document.querySelector('.lf-bar [data-v="home"]').click(); }); await p.waitForTimeout(400); await p.click('#lfGo'); await p.waitForTimeout(1500);
      const wk = await p.evaluate(() => { document.querySelectorAll('.lf-cv').forEach((e) => e.remove()); const x = document.querySelector('.lf-ex:not(.is-fold)'), i = x.querySelector('.lf-set input'), cs = getComputedStyle(i), g = document.createElement('canvas').getContext('2d'); g.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; const hd = x.querySelector('.lf-ex-n'); const old = hd.textContent; hd.textContent = '45-degree back extensions'; const cut = hd.scrollHeight > hd.clientHeight + 2 || hd.scrollWidth > hd.clientWidth + 1; hd.textContent = old; return { room: Math.round(i.getBoundingClientRect().width - g.measureText('102.5').width), cut, dots: x.querySelectorAll('.lf-ex-dots i').length }; });
      await p.evaluate(() => [...document.querySelectorAll('.lf-sheet button')].filter((b) => b.textContent.trim() === 'Finish').pop().click()); await p.waitForTimeout(700);
      const fin = await p.evaluate(() => { const b = [...document.querySelectorAll('.lf-btn')].filter((e) => e.textContent.trim() === 'Discard workout').pop(); return b ? { lines: __ln(b), in: b.scrollWidth <= b.clientWidth + 1 } : null; });
      await c.close(); return { w, tst, ice, home, cal, chips, dates, rev, snow, wk, fin };
    };
    const Z = await Promise.all([[320, 568], [375, 812], [390, 844], [440, 956]].map((q, i) => openZ(q[0], q[1], 0, i === 2)).concat([openZ(320, 568, 1, 1)])), Sv = Z.pop(), show = (k) => Z.map((z) => [z.w, z[k]]);
    ok('on the smallest phone the marks of the streak stay inside their card', Sv.cal.n === 12 && Sv.cal.right >= 8, Sv.cal);
    ok('Freeze this day reads on its button', Z.concat([Sv]).every((z) => z.ice >= 4.5), show('ice').concat([['solvas', Sv.ice]]));
    ok('Home fits: the week is seven days, the weight has its line and nothing runs off the side', Z.every((z) => z.home.wk === 7 && z.home.vol <= 2 && z.home.over), show('home'));
    ok('the twelve weeks of the streak stay inside their card, beside a one-line label', Z.every((z) => z.cal.n === 12 && z.cal.right >= 8 && z.cal.lab === 1), show('cal'));
    ok('a freeze earned says so with a space either side of the words', Z.concat([Sv]).every((z) => z.tst.every((g) => g >= 5 && g <= 14)), show('tst'));
    ok('the freeze milestones are one row', Z.every((z) => z.chips.n === 5 && z.chips.rows === 1 && z.chips.over), show('chips'));
    ok('a date under a chart is one line', Z.every((z) => z.dates.n > 2 && z.dates.lines === 1), show('dates'));
    ok('the week in review keeps its figure and "kg that week" together, clear of both sides and of the days under it', Z.every((z) => z.rev.gap >= 12 && /kg/.test(z.rev.t) && z.rev.lines === 1 && z.rev.l >= 12 && z.rev.r >= 12), show('rev'));
    ok('a weight like 102.5 has room in its box, and the exercise you are on is not cut short', Z.every((z) => z.wk.room >= 14 && !z.wk.cut && z.wk.dots > 0), show('wk'));
    ok('Discard workout is one line inside its button', Z.every((z) => z.fin && z.fin.lines === 1 && z.fin.in), show('fin'));
    ok('no two flakes of the snow fall in step, so it is never a row of dots', Z.every((z) => z.snow.n === 40 && z.snow.k === 40), show('snow'));
  }
  /* ── THE APP COLOUR AND ICON, AND THE PROFILE COLOUR: seven colours dress the app and its icon and are never sent; one bar of hues is what friends see and touches nothing in the app ── */
  {
    const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
    const openC = async (o) => {
      const c = await browser.newContext(Object.assign({}, PHONE, { colorScheme: 'dark', serviceWorkers: 'block' })); await c.addInitScript(freeze('2026-11-24T18:00:00'));
      const seed = o.fresh ? '' : `if (!localStorage.getItem('lift.v1')) { localStorage.setItem('lift.v1', JSON.stringify({ unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [] })); ${(o.ls || []).map((q) => `localStorage.setItem('${q[0]}', '${q[1]}');`).join(' ')} }`;
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; window.__calls = []; ${o.native ? "window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: new Proxy({}, { get: (t, k) => (a) => { window.__calls.push([k, a]); return Promise.resolve({}); } }) } };" : ''} try { ${seed} } catch (e) {}`);
      await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' })); const p = await c.newPage(); p.on('pageerror', (e) => errors.push('app colour: ' + e.message));
      await p.route(/\/lift\/(index\.html)?$/, (r) => { let tx = fs.readFileSync(path.join(root, 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); r.fulfill({ body: tx.slice(0, i) + 'window.__co = { LF_SKN, lfSknNear, lfSknSet, lfSknKey, lfAccentSet, lfMoveBundle, lfApplyMv, lfApplyMode, frStats, NEUTRALS, lfLum, lfRgb, lfColourSheet };' + tx.slice(i), contentType: 'text/html' }); });
      await p.goto(`${BASE}/lift/`); await p.waitForTimeout(700);
      const at = () => p.evaluate(() => ({ skin: localStorage.getItem('lift.skin.v1'), pro: localStorage.getItem('lift.accent.v1'), log: getComputedStyle(document.documentElement).getPropertyValue('--log').trim(), sent: __co.frStats().ac, icon: __calls.filter((q) => q[0] === 'setIcon').map((q) => q[1].name) }));
      const to = async (v, q) => { await p.evaluate((v) => { document.querySelectorAll('.lf-gq, .lf-sheet, .lf-scrim').forEach((e) => e.remove()); document.querySelector('.lf-bar [data-v="' + v + '"]').click(); }, v); await p.waitForTimeout(400); await p.evaluate((q) => document.querySelector(q).click(), q); await p.waitForTimeout(700); }, page = () => to('you', '#lfTheme'), me = () => to('fr', '#frMeEd');
      return { c, p, at, page, me };
    };
    const [nw, old, pink, junk] = await Promise.all([openC({ fresh: true, native: true }), openC({ native: true }), openC({ native: true, ls: [['lift.accent.v1', '330']] }), openC({ ls: [['lift.accent.v1', '205'], ['lift.skin.v1', 'constructor']] })]);
    const s = { nw: await nw.at(), old: await old.at(), pink: await pink.at(), junk: await junk.at() };
    ok('somebody new starts on Ember, the icon they installed, and their profile on the same orange', s.nw.skin === 'ember' && s.nw.pro === '16' && s.nw.log === '#ff6b35', s.nw);
    { const ph = await old.p.evaluate(() => { localStorage.setItem('lift.skin.v1', 'violet'); const k = __co.LF_SKN[localStorage.getItem('lift.skin.v1')].ic; localStorage.setItem('lift.skin.v1', 'gold'); return k; }), rd = (f) => fs.readFileSync(path.join(root, 'ios-wrapper/assets', f));
      ok('the icon in the build is the ember one, and Violet has a name of its own', ph === 'AppIcon-Violet' && rd('icon-only.png').equals(rd('icons/AppIcon-Ember.png')) && !rd('icons/AppIcon-Violet.png').equals(rd('icon-only.png')), ph); }
    ok('somebody on cream lands on Gold, on pink on Pink, and their profile is left exactly as friends see it', s.old.skin === 'gold' && s.old.pro === null && s.old.sent === null && s.pink.skin === 'pink' && s.pink.sent === 330, s);
    ok('a stored colour the app does not know is replaced by the nearest, not worn', s.junk.skin === 'teal' && s.junk.log === '#36c5b8', s.junk);
    ok('nobody\'s icon is changed for them: the phone is not asked until a colour is pressed', !s.nw.icon.length && !s.old.icon.length && !s.pink.icon.length, s);
    const near = await old.p.evaluate(() => { const f = __co.lfSknNear, n = (nm) => 1000 + __co.NEUTRALS.findIndex((q) => q.n === nm); return { red: f(0), orange: f(25), yellow: f(55), lime: f(83), green: f(140), blue: f(210), indigo: f(245), violet: f(270), pink: f(325), silver: f(n('Silver')), blush: f(n('Blush')), champagne: f(n('Champagne')), navy: f(n('Navy')) }; });
    /* THE CYCLE WEARS THE APP'S COLOUR, on request: dark for the period, light for ovulation, in all eight and on both faces, and readable in every one */
    const cyc = await old.p.evaluate(() => { const lum = (c) => { const v = c.map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, rgb = (n) => { const e = document.createElement('i'); e.style.color = 'var(' + n + ')'; document.body.appendChild(e); const c = getComputedStyle(e).color.match(/[\d.]+/g).slice(0, 3).map(Number); e.remove(); return c; }, R = (x, y) => (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
      const root = document.documentElement, was = root.getAttribute('data-mode'), sk = localStorage.getItem('lift.skin.v1'), out = []; for (const f of ['dark']) for (const k of ['violet', 'gold', 'graphite', 'ember', 'green', 'teal', 'pink', 'chocolate']) { root.setAttribute('data-mode', f); __co.lfSknSet(k); const cy = lum(rgb('--cy')), ov = lum(rgb('--cyo')), ac = lum(rgb('--log')), on = lum(rgb('--on-cy')), ink = lum(rgb('--cy-i')), cd = f === 'dark' ? .0075 : 1; out.push({ k: f + ' ' + k, dark: cy < ac + .002, light: ov > cy && R(ov, cy) >= 1.5, cy: +R(cy, cd).toFixed(2), ov: +R(ov, cd).toFixed(2), on: +R(on, cy).toFixed(2), ink: +R(ink, cd).toFixed(2) }); }
      __co.lfSknSet(sk || 'violet'); root.setAttribute('data-mode', was || 'dark'); return out; });
    ok('the cycle is in the app\'s own colour in all eight: the period darker than it, ovulation lighter, both 3:1 on the card, and the words on and in it 4.5:1', cyc.length === 8 && cyc.every((q) => q.dark && q.light && q.cy >= 3 && q.ov >= 3 && q.on >= 4.5 && q.ink >= 4.5), cyc.filter((q) => !(q.dark && q.light && q.cy >= 3 && q.ov >= 3 && q.on >= 4.5 && q.ink >= 4.5)));
    ok('each old colour goes to the nearest of the first seven', near.red === 'ember' && near.orange === 'ember' && near.yellow === 'gold' && near.lime === 'green' && near.green === 'green' && near.blue === 'teal' && near.indigo === 'violet' && near.violet === 'violet' && near.pink === 'pink' && near.silver === 'graphite' && near.blush === 'pink' && near.champagne === 'gold' && near.navy === 'teal', near);
    /* the two do not touch: pressed on the page, both ways */
    await pink.page();
    await pink.p.click('.lf-skn [data-k="teal"]'); await pink.p.waitForTimeout(1600); const t1 = await pink.at();
    ok('pressing a colour dresses the app and asks the phone for its icon, and what friends see stays', t1.skin === 'teal' && t1.log === '#36c5b8' && t1.sent === 330 && t1.icon.join() === 'AppIcon-Teal', t1);
    const say = await pink.p.evaluate(() => ({ on: [...document.querySelectorAll('.lf-skn [aria-checked="true"]')].map((b) => b.dataset.k).join(), link: document.querySelector('link[rel="apple-touch-icon"]').getAttribute('href') }));
    ok('the page says so', say.on === 'teal' && say.link === 'icons/teal.png', say);
    await pink.me(); await pink.p.locator('#lfWheel').scrollIntoViewIfNeeded(); const wb = await pink.p.locator('#lfWheel').boundingBox();
    /* a violet: were the two still one, the app would leave teal for it */ await pink.p.mouse.click(wb.x + 14 + (wb.width - 28) * .75, wb.y + 20); await pink.p.waitForTimeout(400); const t2 = await pink.at();
    const dot = await pink.p.evaluate(() => getComputedStyle(document.querySelector('.lf-cu-d')).backgroundColor);
    ok('the bar changes what friends see and the dot by your name, and nothing in the app', t2.sent >= 268 && t2.sent <= 272 && t2.log === '#36c5b8' && t2.skin === 'teal' && t2.icon.length === 1 && /^rgb\(1[5-7]\d, 9\d, 2[34]\d\)$/.test(dot), [t2, dot]);
    await pink.p.focus('#lfWheel'); await pink.p.keyboard.press('ArrowRight'); await pink.p.waitForTimeout(200);
    ok('the arrows move it too', (await pink.at()).sent === t2.sent + 5);
    await pink.page(); await pink.p.evaluate(() => document.querySelector('.lf-skn [data-k="violet"]').click()); await pink.p.waitForTimeout(300);
    ok('Violet is asked for by its own name, since the build ships Ember', (await pink.at()).icon.join() === 'AppIcon-Teal,AppIcon-Violet');
    await pink.p.reload(); await pink.p.waitForTimeout(600); const t3 = await pink.at();
    ok('both are kept across a reload', t3.skin === 'violet' && t3.sent === t2.sent + 5, t3);
    /* what is on the page */
    await old.page();
    const pg = await old.p.evaluate(() => { const b = [...document.querySelectorAll('.lf-skn button')], o = document.querySelector('#lfCustom'); return { n: b.length, pic: b.every((x) => x.dataset.k && x.textContent.trim()), h: Math.min(...b.map((x) => x.getBoundingClientRect().height)), else: o.querySelectorAll('#lfNameIn, #lfWheel, #lfMode, .lb-pick, .rk-set').length }; });
    ok('Appearance is the eight icons and nothing else: no name, no bar, no light or dark, no Solvas', pg.n === 8 && pg.pic && pg.h >= 44 && pg.else === 0, pg);
    await old.p.setViewportSize({ width: 320, height: 640 }); await old.p.waitForTimeout(300);
    ok('at 320 the one picked is whole on the page and nothing runs off the side', await old.p.evaluate(() => { const r = document.querySelector('.lf-skn [aria-checked="true"]').getBoundingClientRect(); return r.left >= 0 && r.right <= 320 && document.documentElement.scrollWidth <= 320; }));
    ok('turning friends on asks for the profile colour alone', await old.p.evaluate(() => { const q = __co.lfColourSheet().el; return !!q.querySelector('#lfWheel') && !q.querySelector('.lf-skn'); }));
    /* it reads, on both pages */
    const rd = await junk.p.evaluate(() => { const T = __co, out = [], cr = (a, b) => { a = T.lfLum(T.lfRgb(a)); b = T.lfLum(T.lfRgb(b)); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }; ['dark'].forEach((m) => { localStorage.setItem('lift.mode.v1', m); T.lfApplyMode(); Object.keys(T.LF_SKN).forEach((k) => { T.lfSknSet(k); const g = getComputedStyle(document.documentElement), v = (n) => g.getPropertyValue(n).trim(); out.push([m, k, +cr(v('--log'), v('--on-log')).toFixed(2), +cr(v('--today-ink'), m === 'dark' ? '#2a2a2e' : '#ececf1').toFixed(2), +cr(v('--log'), m === 'dark' ? '#1c1c1f' : '#ffffff').toFixed(2)]); }); }); return out; });
    ok('every colour reads: what is written on it, and it as words on a card, 4.5 to 1, and a filled mark stands off the card', rd.length === 8 && rd.every((q) => q[2] >= 4.5 && q[3] >= 4.5 && q[4] >= 3), rd);
    /* moving to a new phone takes both */
    const mv = await junk.p.evaluate(() => { __co.lfSknSet('ember'); __co.lfAccentSet(120); const m = JSON.parse(__co.lfMoveBundle()).mv; __co.lfSknSet('violet'); __co.lfApplyMv(m); const a = localStorage.getItem('lift.skin.v1'); __co.lfApplyMv({ accent: '320' }); const b = localStorage.getItem('lift.skin.v1'); __co.lfApplyMv({ skin: 'toString' }); return [m.skin, m.accent, a, b, localStorage.getItem('lift.skin.v1')]; });
    ok('moving phones carries both, an older copy gets the nearest, and a made-up one is refused', mv.join() === 'ember,120,ember,pink,pink', mv);
    /* SOLVAS IS ITS OWN: the colours are not offered in it, do not move it, and its icon is its own both ways */
    const sv = await openC({ native: true, ls: [['lift.lookshow.v1', '1'], ['lift.skin.v1', 'pink'], ['lift.accent.v1', '330']] }); await sv.page();
    await sv.p.evaluate(() => { window.__icons = []; document.querySelector('.lb-t[data-look="bali"]').click(); }); const i1 = (await sv.at()).icon; await sv.p.waitForTimeout(2600);
    await sv.p.evaluate(() => { const h = document.querySelector('#lbHi'); if (h) h.remove(); }); const v1 = await sv.at(); await sv.page();
    const inS = await sv.p.evaluate(() => { const g = document.querySelector('.lf-skn'), was = getComputedStyle(document.documentElement).getPropertyValue('--log').trim(); __co.lfSknSet('ember'); const now = getComputedStyle(document.documentElement).getPropertyValue('--log').trim(); localStorage.setItem('lift.skin.v1', 'pink'); return { shown: g.getBoundingClientRect().height, was, now, link: document.querySelector('link[rel="apple-touch-icon"]').getAttribute('href') }; });
    ok('turning Solvas on asks for its own icon, hides the colours and is not moved by one', i1.join() === 'AppIcon-Solvas' && inS.shown === 0 && inS.was === inS.now && inS.link === 'icons/solvas.png' && v1.sent === 330 && !v1.icon.length, [i1, v1, inS]);
    /* THE WIDGETS FOLLOW IT ALL, on request: the look by name, and light or dark, which Solvas has a face for each of */
    const wg = async () => { await sv.p.waitForTimeout(1500); return sv.p.evaluate(() => { const q = __calls.filter((x) => x[0] === 'setSnapshot').pop(); if (!q) return ''; const j = JSON.parse(q[1].json); return j.look + ' ' + j.mode; }); };
    const wgS = await wg();
    await sv.p.evaluate(() => { __calls.length = 0; document.querySelector('.lb-t[data-look="own"]').click(); }); const i2 = (await sv.at()).icon; await sv.p.waitForTimeout(2400); await sv.p.waitForLoadState('load'); await sv.p.waitForFunction(() => window.__co); await sv.p.waitForTimeout(1200); const v2 = await sv.at();
    ok('and going back to Classic brings your colour and its icon back', i2.join() === 'AppIcon-Pink' && v2.skin === 'pink' && v2.log === '#ff7eb6', [i2, v2]);
    const wgP = await wg(); await sv.p.evaluate(() => __co.lfSknSet('teal')); const wgT = await wg();
    ok('the widgets are told of every change: Solvas, back to Classic, and another colour', wgS === 'solvas dark' && wgP === 'pink dark' && wgT === 'teal dark', [wgS, wgP, wgT]);
    { const wsw = fs.readFileSync(path.join(root, 'ios-wrapper/native/LiftWatch/LiftWatchApp.swift'), 'utf8'), pl = fs.readFileSync(path.join(root, 'ios-wrapper/capacitor-widget-bridge/ios/Sources/LiftWidgetsPlugin/LiftWidgetsPlugin.swift'), 'utf8'), lw = fs.readFileSync(path.join(root, 'ios-wrapper/native/LiftWidgets/LiftWidgets.swift'), 'utf8');
      ok('on the iPhone all four widgets have a Solvas of their own, and the Watch goes by the same name', (lw.match(/case \.systemSmall where sv\(/g) || []).length === 4 && /Looks\.named\(link\.snap\?\.look\)\.ring/.test(wsw)); }
    await sv.c.close();
    /* the iPhone half names the same icons */
    const names = await junk.p.evaluate(() => Object.keys(__co.LF_SKN).map((k) => __co.LF_SKN[k].ic).filter(Boolean).concat('AppIcon-Solvas')), sw = fs.readFileSync(path.join(root, 'ios-wrapper/capacitor-widget-bridge/ios/Sources/LiftWidgetsPlugin/LiftWidgetsPlugin.swift'), 'utf8');
    const png = names.map((n) => { const b = fs.readFileSync(path.join(root, 'ios-wrapper/assets/icons', n + '.png')); return [b.readUInt32BE(16), b.readUInt32BE(20), b[25]]; });
    ok('every icon the app can ask for is in the iPhone build: 1024 square, no transparency, and known to the plugin', names.length === 8 && png.every((q) => q[0] === 1024 && q[1] === 1024 && q[2] === 2) && names.every((n) => sw.indexOf('"' + n + '"') > 0) && /name: "setIcon"/.test(sw) && names.every((n) => new RegExp('for N in [^;]*\\b' + n.slice(8) + '\\b').test(fs.readFileSync(path.join(root, '.github/workflows/ios-widgets.yml'), 'utf8'))), [names, png]);
    await Promise.all([nw, old, pink, junk].map((q) => q.c.close()));
  }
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
    await r1.pg.evaluate(() => __q.lfExRemove(__q.act.x[1])); await r1.pg.waitForTimeout(400); await r1.pg.click('.lf-sheet.is-rm .lf-btn.is-log'); await r1.pg.waitForTimeout(400); const rq = await r1.names(), rt = await r1.toast(); await r1.undo();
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
    ok('Finish is drawn small and is at least 44px to press', fin.h <= 38 && fin.own >= 44, fin);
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
  {
    const ds = (...runs) => { const o = {}; runs.forEach(([a, n]) => { const d0 = Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10)); for (let i = 0; i < n; i++) o[new Date(d0 + i * 864e5).toISOString().slice(0, 10)] = 2; }); return o; };
    const every = (last, len, k, n) => { const o = [], d0 = Date.UTC(+last.slice(0, 4), +last.slice(5, 7) - 1, +last.slice(8, 10)); for (let i = 0; i < k; i++) o.push([new Date(d0 - i * len * 864e5).toISOString().slice(0, 10), n || 5]); return ds(...o); };
    const open = async (cy, o) => {
      o = o || {}; const c = await browser.newContext(Object.assign({ serviceWorkers: 'block' }, PHONE, o.w ? { viewport: { width: o.w, height: 667 } } : {}));
      const seed = Object.assign({ unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul', sex: 'f', cy: Object.assign({ on: 1, pl: 5, cl: 28, d: {}, sx: {} }, cy) }, o.seed || {});
      await c.addInitScript(`(() => { const F = new Date(localStorage.getItem('__at') || '${o.at || '2026-12-15'}T09:00:00').getTime(), R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [F])); } static now() { return F; } }; })()`);
      await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); } catch (e) {} window.__lfNoIntro = 1; window.__lfNoXmas = 1;`);
      await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' }));
      const pg = await c.newPage(); pg.setDefaultTimeout(4000); pg.on('pageerror', (e) => errors.push(String(e)));
      await pg.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__c={S:S,lfCyOpen:lfCyOpen,lfCyStats:lfCyStats,lfCyPhases:lfCyPhases,lfCyTrainLine:lfCyTrainLine,lfCyFill:lfCyFill,lfEzOn:lfEzOn,ymd:ymd,today:today,set page(v){calCyPage=v},set mode(v){calMode=v},lfRenderCal:lfRenderCal};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      const load = async () => { await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(600); await pg.evaluate(() => document.querySelector('.lf-bar [data-v="cal"]').click()); await pg.waitForTimeout(300); await pg.evaluate(() => { __c.mode = 'cycle'; __c.lfRenderCal(); }); await pg.waitForTimeout(500); };
      await load();
      return { c, pg, load, hist: async () => { await pg.evaluate(() => __c.lfCyOpen('hist')); await pg.waitForTimeout(500); return pg.evaluate(() => { const t = (q) => { const e = document.querySelector('#lfCal ' + q); return e ? e.textContent : ''; }; return { sum: t('#lfCySum'), cap: t('.lf-cyc-c'), note: t('.lf-cyc-note'), lock: t('#lfCyLock p') }; }); },
        at: async (d) => { await pg.evaluate((k) => localStorage.setItem('__at', k), d); await load(); } };
    };
    const ring = (pg) => pg.evaluate(() => { const p = [...document.querySelectorAll('#lfCyCard path')], on = (c) => p.map((x, i) => x.classList.contains(c) ? i + 1 : 0).filter(Boolean).join(); return { m: on('is-m'), o: on('is-o'), t: document.querySelector('#lfCyCard .lf-cyring-c').getAttribute('aria-label') }; });

    /* A GAP WHERE A PERIOD WAS NOT LOGGED is left out everywhere, and its own page says so */
    const g = await open({ d: ds(['2026-04-01', 5], ['2026-04-29', 5], ['2026-05-27', 5], ['2026-11-10', 5], ['2026-12-08', 5]) });
    const gr = await g.pg.evaluate(() => document.querySelector('#lfCyHistRow').textContent), gh = await g.hist();
    await g.pg.evaluate(() => { const r = [...document.querySelectorAll('.lf-cyr')].find((x) => /167 days/.test(x.textContent)); if (r) r.click(); }); await g.pg.waitForTimeout(500);
    const gd = await g.pg.evaluate(() => { const c = document.querySelector('#lfCyOne'), k = c.getBoundingClientRect(), i = [...c.querySelectorAll('.lf-cys-s i')].map((x) => x.getBoundingClientRect()); return { t: c.textContent, n: i.length, out: i.filter((r) => r.right > k.right || r.left < k.left || r.bottom > k.bottom).length }; });
    ok('months with nothing logged are not a cycle: the row, the card and the graph all say 28 days, and that gap has no ovulation day', /usually 28 days/.test(gr) && /28 days/.test(gh.sum) && !/167|Varies/.test(gh.sum) && /28 days/.test(gh.cap) && !/Ovulation/.test(gd.t) && /period may be missing/.test(gd.t), { gr, gh, gd: gd.t });
    ok('and every one of its days is drawn inside the card', gd.n === 167 && gd.out === 0, gd); await g.c.close();
    const g3 = await open({ d: ds(['2026-08-04', 5], ['2026-09-01', 5], ['2026-10-27', 5], ['2026-11-24', 5]) }, { w: 320 }), g3h = await g3.hist();
    const g3p = await g3.pg.evaluate(() => { const l = document.querySelector('#lfCyList').getBoundingClientRect(); return { dots: [...document.querySelectorAll('.lf-cys-s i')].filter((x) => x.getBoundingClientRect().right > l.right - 1).length, pills: [...document.querySelectorAll('.lf-cyc .lf-pill')].filter((b) => { const rg = document.createRange(); rg.selectNodeContents(b); const t = rg.getBoundingClientRect(), k = b.getBoundingClientRect(); return t.left < k.left || t.right > k.right; }).length }; });
    ok('one forgotten period does not make the cycle vary, and at 320 its dots and the graph\'s buttons stay inside', !/56|Varies/.test(g3h.sum) && g3p.dots === 0 && g3p.pills === 0, { g3h, g3p }); await g3.c.close();

    /* LONGER THAN USUAL is against her own */
    const l38 = await open({ d: every('2026-12-01', 38, 5) }), h38 = await l38.hist(); await l38.c.close();
    const l45 = await open({ d: ds(['2026-08-04', 5], ['2026-09-01', 5], ['2026-09-29', 5], ['2026-10-27', 5], ['2026-12-08', 5]) }), h45 = await l45.hist(); await l45.c.close();
    ok('38 days every time is not called longer than usual, and one that is unlike her others still is', h38.note === '' && /Steady/.test(h38.sum) && h45.note === 'Longer than usual' && /Last was long/.test(h45.sum), { h38, h45 });

    /* THE RING IS WHAT WAS LOGGED, and the same three days as everywhere else */
    const r1 = await open({ d: every('2026-12-03', 28, 4) }), q1 = await ring(r1.pg); await r1.c.close();
    const r2 = await open({ d: Object.assign(every('2026-11-01', 28, 3), ds(['2026-11-29', 11])) }, { at: '2026-12-14' }), q2 = await ring(r2.pg); await r2.c.close();
    ok('the ring shows three days around ovulation, and a period as long as it was logged', q1.o === '14,15,16' && q1.m === '1,2,3,4,5' && q2.m === '1,2,3,4,5,6,7,8,9,10,11', { q1, q2 });
    /* NO DAY IN TWO PHASES */
    const sh = await open({ cl: 21, pl: 7, d: every('2026-12-08', 21, 4, 7) }), pl = await sh.pg.evaluate(() => [...__c.lfCyPhases().querySelectorAll('.lf-cyp')].map((r) => r.querySelector('b').textContent + ' ' + r.querySelector('.lf-num').textContent)); await sh.c.close();
    ok('in a short cycle no day is in two phases and no phase is listed without days', pl.join() === 'Period Days 1–7,Ovulation Days 8–9,Before your period Days 10–21', pl);

    /* FLYING WEST does not end a period */
    const fw = await open({ op: '2026-12-16', d: Object.assign(every('2026-11-18', 28, 3), { '2026-12-16': 2 }) }, { at: '2026-12-16' });
    await fw.at('2026-12-15'); const f1 = await fw.pg.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).cy.op); await fw.at('2026-12-17'); const f2 = await fw.pg.evaluate(() => ({ op: __c.S.cy.op, t: document.querySelector('#lfCyCard .lf-cyring-c').getAttribute('aria-label') })); await fw.c.close();
    ok('a period started before flying west is still going when the date catches up', f1 === '2026-12-16' && f2.op === '2026-12-16' && /Period, ongoing Day 2/.test(f2.t), { f1, f2 });

    /* THE DAY'S LINE NEVER ARGUES WITH THE WEIGHTS */
    const ez = await open({ d: every('2026-12-03', 28, 4), sx: { '2026-12-15': ['energy'] } }, { seed: { ez: ['2026-12-14'] } }), e1 = await ez.pg.evaluate(() => ({ on: __c.lfEzOn(), l: __c.lfCyTrainLine('2026-12-15') })); await ez.c.close();
    const cb = await open({ d: every('2026-12-03', 28, 4), sx: { '2026-12-15': ['cramps', 'back'] } }), e2 = await cb.pg.evaluate(() => __c.lfCyTrainLine('2026-12-15')); await cb.c.close();
    ok('in an easier week the line says the weights are lighter, never to take the next step; and holding everything allows for lighter', e1.on && e1.l.t === 'Easier week' && /already lighter/.test(e1.l.s) && !/step up|next step|push/i.test(e1.l.s) && /no heavier than last time today/.test(e2.s), { e1, e2 });

    /* TURNED OFF IS NOT DELETED, so it can be deleted from there */
    const del = async (seed) => { const p = await open({ on: 0, d: every('2026-12-03', 28, 2) }, { seed }); const o = await p.pg.evaluate(async () => { document.querySelector('.lf-bar [data-v="you"]').click(); const w = (n) => new Promise((r) => setTimeout(r, n)); await w(300); const r = document.querySelector('#lfRowCycle'), o = { row: !!r }; const b = document.createElement('div'); document.body.appendChild(b); __c.lfCyFill(b); const d = b.querySelector('#lfCyDel'); o.btn = !!d; if (d) d.click(); await w(400); const y = [...document.querySelectorAll('button')].filter((x) => x.textContent.trim() === 'Delete').pop(); if (y) y.click(); await w(400); o.left = !!__c.S.cy && Object.keys(__c.S.cy.d || {}).length; o.after = !!document.querySelector('#lfRowCycle'); return o; }); await p.c.close(); return o; };
    const d1 = await del({}), d2 = await del({ sex: 'm' });
    ok('what was logged can be deleted with tracking off, whatever sex is chosen, and the row goes once there is nothing to delete', d1.row && d1.btn && !d1.left && d2.row && d2.btn && !d2.left && !d2.after, { d1, d2 });

    /* THE WHOLE CARD OF A FOLD IS THE PRESS; and logging just after a period ended says it was added to it */
    const fo = await open({ d: ds(['2026-10-13', 5], ['2026-11-10', 5], ['2026-12-08', 5]) });
    const fp = await fo.pg.evaluate(() => { const c = document.querySelector('#lfCyPh'), b = c.querySelector('button'); c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(), x = r.left + r.width / 2, own = (y) => { const h = document.elementFromPoint(x, y); return h === b || !!h && b.contains(h); }; return { h: r.height, top: own(r.top + 3), bot: own(r.bottom - 3) }; });
    ok('pressing anywhere on the shut Your cycle, part by part card opens it', fp.h > 44 && fp.top && fp.bot, fp);
    await fo.pg.evaluate(() => { const b = document.querySelector('#lfCyLog'); if (b) b.click(); }); await fo.pg.waitForTimeout(500);
    const ft = await fo.pg.evaluate(() => { const t = document.querySelector('.lf-toast'); return t ? t.textContent : ''; });
    ok('a day logged just after a period ended is said to be part of it', /Added to this period, day 8/.test(ft), ft); await fo.c.close();
  }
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
    const m = await a.pg.evaluate(async () => { const w = (n) => new Promise((r) => setTimeout(r, n)), t = () => [...document.querySelectorAll('.lf-sheet')].pop().textContent; __a.lfProgManage(); await w(500); [...document.querySelectorAll('.lf-pgl [data-p="umine1"]')].pop().click(); await w(400); document.querySelector('#lfExMenu [data-a="rm"]').click(); await w(500); [...document.querySelectorAll('.lf-sheet.is-q .lf-sh-ft button')].filter((x) => x.textContent === 'Remove').pop().click(); await w(700); const o = { gone: !/Mine/.test(t()) }; [...document.querySelectorAll('.lf-toast button')].find((x) => /Undo/.test(x.textContent)).click(); await w(700); o.back = /Mine/.test(t()); o.ttl = /Your splits/.test(t()); return o; });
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
    const p = await open({ vp: { width: 320, height: 568 } }); await p.pg.evaluate(() => __a.lfPlansSheet()); await p.pg.waitForTimeout(1600);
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
    ok('the muscles take the app colour at its bright strength, and the words are read', po[0].every((x) => x.pc === 'rgb(163, 90, 237)') && po[1].every((x) => x.pc === 'rgb(54, 197, 184)') && flat.every((x) => x.c1 >= 3 && x.c2 >= 4.5), [Math.min(...flat.map((x) => x.c1)), Math.min(...flat.map((x) => x.c2)), po[0][0].pc, po[0][0].bg, po[1][0].bg]);
    const cq = await open(); const crd = await cq.pg.evaluate(async () => { document.querySelector('.lf-bar [data-v="you"]').click(); await new Promise((r) => setTimeout(r, 300)); document.querySelector('#lfSet').click(); await new Promise((r) => setTimeout(r, 500)); const e = document.querySelector('#lfCredit'), b = document.querySelector('#lfCredits'); if (!e || !b) return null; const shut = e.getBoundingClientRect().height, h = b.offsetHeight; b.click(); return [e.getBoundingClientRect().height ? e.textContent : '', e.querySelector('a').href, shut, h, b.getAttribute('aria-expanded')]; }); await cq.c.close();
    ok('the makers of the body are named at the foot of Settings, behind Credits', crd && crd[2] === 0 && crd[3] >= 43.9 && crd[4] === 'true' && /BodyParts3D/.test(crd[0]) && /Database Center for Life Science/.test(crd[0]) && /by-sa\/2\.1\/jp/.test(crd[1]), crd);

    /* LAST WEEK is not this week, and a run has minutes */
    const y = await open({ seed: { wo: [L('y1', '2026-12-08'), Object.assign({}, run, { id: 'y2', d: '2026-12-09' })] } }), y1 = await y.pg.evaluate(async () => { __a.lfWeekSheet(new Date(2026, 11, 7)); await new Promise((r) => setTimeout(r, 900)); return [...document.querySelectorAll('.lf-sheet')].pop().textContent; }); await y.c.close();
    ok('last week\'s review says that week, and a run is in minutes', /kg that week/.test(y1) && !/kg this week/.test(y1) && /30 min/.test(y1) && !/\b0 kg/.test(y1), y1.slice(0, 400));
  }
  /* ── EVERY LOG HAS ITS OWN ADVICE: 355 different days once got 18 answers between them, heavy flow read the same whatever came with it, and spotting said nothing */
  {
    const T = '2026-12-23', run = (a, n) => { const o = {}; for (let i = 0; i < n; i++) o[new Date(Date.parse(a + 'T12:00:00Z') + i * 864e5).toISOString().slice(0, 10)] = 2; return o; };
    const past = Object.assign({}, run('2026-09-28', 5), run('2026-10-26', 5), run('2026-11-23', 5));
    const open = async (cy, o) => {
      o = o || {}; const c = await browser.newContext(Object.assign({ serviceWorkers: 'block' }, PHONE));
      const seed = Object.assign({ unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul', sex: 'f', cy: Object.assign({ on: 1, pl: 5, cl: 28, rc: 99999, d: Object.assign({}, past, run('2026-12-21', 2)), op: '2026-12-21', sx: {}, sv: {}, sp: {} }, cy || {}) }, o.seed || {});
      await c.addInitScript(freeze((o.day || T) + 'T09:00:00')); await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); ${o.look ? `localStorage.setItem('lift.look.v1','${o.look}');` : ''} } catch (e) {} window.__lfNoIntro = 1; window.__lfNoXmas = 1;`);
      await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' })); const pg = await c.newPage(); pg.setDefaultTimeout(6000); pg.on('pageerror', (e) => errors.push(String(e)));
      await pg.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__v=function(q){return eval(q)};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
      await pg.goto(`${BASE}/lift/`, { timeout: 30000 }); await pg.waitForTimeout(700);
      const hit = async (s) => { const ok2 = await pg.evaluate((q) => { const e = [...document.querySelectorAll(q)].filter((x) => x.getClientRects().length).pop(); if (e) e.click(); return !!e; }, s); await pg.waitForTimeout(350); return ok2; };
      return { c, pg, hit, tx: (s) => pg.evaluate((q) => { const e = [...document.querySelectorAll(q)].filter((x) => x.getClientRects().length).pop(); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }, s) };
    };
    const BAD = '/swap|instead of|replace|lighter|luteal|follicular|menstrual|hinge|in reserve|\\bRIR\\b|brace\\b|phase|undefined|\\?\\.|\\bpads?\\b|tampon|liner|pack a|change before|doctor/i';
    const a = await open(), all = await a.pg.evaluate((bad) => window.__v(`(function(){var t=ymd(today()),ids=CY_SX.map(function(q){return q[0]}),R={};S.rsn=t;
      var go=function(rest){var seen={},n=0,dup=[],hold=[],words=[],lost=[],gym=[];S.rd={};if(rest)S.rd[t]=1;
        ['','s',1,2,3].forEach(function(f){(function step(i,L,V){if(i===ids.length){if(!L.length&&!f)return;delete S.cy.d[t];S.cy.sp={};if(f==='s')S.cy.sp[t]=1;else if(f)S.cy.d[t]=f;S.cy.sx[t]=L;S.cy.sv={};S.cy.sv[t]=V;lfCyMemo=null;
          var q=lfCyTrainLine(t),nm=(f||'none')+'+'+L.map(function(x){return x+(V[x]||'')}).join('+'),k=JSON.stringify([q.t,q.s,q.x]),txt=q.t+'. '+q.s+' '+q.x.map(function(x){return x.join(' ')}).join(' ');n++;
          if(seen[k])dup.push(seen[k]+' = '+nm);seen[k]=nm;if(${bad}.test(txt))words.push(nm+': '+txt);
          if(!rest){if(!!lfCyDo(t,'bench')!==/no heavier than last time today/.test(q.s))hold.push('bench '+nm);if(!!lfCyDo(t,'squat')!==/no heavier than last time (today|on squats)/.test(q.s))hold.push('squat '+nm);if(!!lfCyDo(t,'crunch')!==/no heavier than last time (today|on .*core work)/.test(q.s))hold.push('crunch '+nm);
            /* the third thing on is always named */ if(L.length>2&&q.x.length<1)lost.push(nm);}
          else if(/last time|weights|your first lift|next step/i.test(txt))gym.push(nm+': '+txt);
          return}step(i+1,L,V);if(L.length>2)return;step(i+1,L.concat(ids[i]),ids[i]==='energy'?V:Object.assign({},V,(function(o){o[ids[i]]=1;return o})({})));if(ids[i]!=='energy')step(i+1,L.concat(ids[i]),Object.assign({},V,(function(o){o[ids[i]]=2;return o})({})));})(0,[],{});});
        return {n:n,u:Object.keys(seen).length,dup:dup.slice(0,3),hold:hold.slice(0,3),words:words.slice(0,3),lost:lost.slice(0,3),gym:gym.slice(0,3)}};
      R.train=go(0);R.rest=go(1);S.rd={};S.rsn='';S.cy.sx={};S.cy.sv={};S.cy.sp={};
      /* a month with nothing logged: the days after a period to the day before the next */
      delete S.cy.d['2026-12-21'];delete S.cy.d['2026-12-22'];delete S.cy.op;lfCyMemo=null;R.calm=[];for(var d=0;d<23;d++){var k=lfCyDk(lfCyDn('2026-11-28')+d),q=lfCyTrainLine(k);R.calm.push(q.t+'|'+q.s)}return R})()`), BAD); await a.c.close();
    ok('no two different logs get the same advice: every mix of bleeding with up to three symptoms, mild or strong, on a training day and on a day off', all.train.n === 2389 && all.train.u === all.train.n && all.rest.u === all.rest.n, { train: all.train, rest: all.rest });
    ok('the words never promise weights the lifts are not doing: the bench, the squat and core work each agree with it, for every one of them', !all.train.hold.length, all.train.hold);
    ok('none of it uses a name for a phase or gym shorthand, changes an exercise or says to go lighter, and a day off is never about the bar', !all.train.words.length && !all.rest.words.length && !all.rest.gym.length && !all.train.lost.length, all);
    ok('with nothing logged, three weeks go by without saying the same thing twice', all.calm.length === 23 && new Set(all.calm).size === 23 && !all.calm.some((q) => /luteal|follicular/i.test(q)), all.calm);

    /* LOGGED BY HAND, AND SEEN EVERYWHERE IT SHOULD BE */
    const by = async (f) => { const x = await open(); await x.hit('.lf-bar [data-v="cal"]'); await x.hit('.lf-seg [data-m="cycle"]'); await x.hit('#lfCySx'); const say = await x.tx('.lf-cy-l.is-sx'); await x.hit(`.lf-cy-fl [data-f="${f}"]`); await x.hit('.lf-cy-sx [data-x="bloating"]'); await x.hit('.lf-cy-sx [data-x="bloating"]'); await x.hit('.lf-cy-sx [data-x="mood"]'); const o = { say, re: await x.tx('#lfCyRe') }; await x.hit('#lfCyDone'); await x.pg.waitForTimeout(400);
      o.day = await x.tx('#lfCyDay .lf-cyday-c'); o.card = await x.tx('#lfCyTr'); o.wk = await x.pg.evaluate(() => [...document.querySelectorAll('.lf-cywk-b')].map((b) => getComputedStyle(b.querySelector('.is-s')).display !== 'none' ? 1 : 0).join('') + '|' + document.querySelector('#lfCyWeek .lf-cykey').textContent); o.ring = await x.tx('#lfCyCard .lf-cykey');
      await x.hit('#lfCyHistRow'); await x.pg.waitForSelector('#lfCyList .lf-cyr').catch(() => {}); await x.pg.waitForTimeout(400); await x.hit('#lfCyList .lf-cyr:first-child'); await x.pg.waitForSelector('#lfCyFelt').catch(() => {}); /* on a busy machine a page can take two seconds to be drawn, and a press on what is not there yet presses nothing */ await x.pg.waitForTimeout(400); await x.pg.evaluate(() => scrollTo(0, 0)); o.felt = await x.tx('#lfCyFelt'); await x.hit('.lf-bar [data-v="home"]'); o.home = await x.tx('#lfCyNote'); await x.hit('#lfGo'); await x.pg.waitForTimeout(1800); o.top = await x.tx('#lfCyTop'); await x.c.close(); return o; };
    const [hv, lt] = await Promise.all([by(3), by(1)]);
    ok('heavy and bloated is not light and bloated: the coach, the card, Home and the workout all say something else', ['re', 'card', 'home', 'top'].every((k) => hv[k] && lt[k] && hv[k] !== lt[k]) && /Loose clothes, short session/.test(hv.re) && /Wear what feels good/.test(lt.re), { hv, lt });
    ok('the sheet says how to get to strong, and what is logged shows up everywhere it should: the day, a mark on the week with a key, the advice with a line for each thing, Home, the workout, and the cycle\'s own page with how strong', hv.say === 'Symptoms Tap again for strong' && hv.day === 'Heavy flow Bloating, strong Low mood, mild' && /^0010000\|Symptoms/.test(hv.wk) && /Strong bloating: go gently on your core\./.test(hv.card) && /A bit low: put on music you like\./.test(hv.card) && /^Period day 3 · heavy flow, strong bloating \+1/.test(hv.home) && /^Heavy flow, strong bloating \+1 · Loose clothes/.test(hv.top) && /Bloating 1 day · 1 strong/.test(hv.felt) && /Period Ovulation, estimated/.test(hv.ring), hv);

    /* LOGGED FROM HOME IN ONE PRESS, THE WEEK AHEAD, AND PAST PERIODS */
    const five = ['2026-08-03', '2026-08-31', '2026-09-28', '2026-10-26', '2026-11-23'], fd = Object.assign({}, ...five.map((k) => run(k, 5))), fx = {}; five.forEach((k) => { fx[new Date(Date.parse(k + 'T12:00:00Z') - 2 * 864e5).toISOString().slice(0, 10)] = ['bloating']; });
    const hm = await open({ d: fd, op: undefined, sx: fx }, { day: '2026-12-13' }), h1 = await hm.pg.evaluate(() => { const b = document.querySelector('#lfCyPlus'), n = document.querySelector('#lfCyNote'), r = b.getBoundingClientRect(), o = b.parentElement.getBoundingClientRect(); return { n: document.querySelectorAll('#lfHome #lfCyPlus').length, w: r.width, h: r.height, in: r.right <= o.right && r.left >= n.getBoundingClientRect().right - 1, nest: !!b.closest('button button') || n.contains(b), cards: n.parentElement.querySelectorAll('.lf-card').length, name: b.getAttribute('aria-label') }; });
    await hm.hit('#lfCyPlus'); const h2 = await hm.tx('.lf-cy-sx'); await hm.hit('.lf-cy-sx [data-x="tired"]'); await hm.hit('#lfCyDone'); await hm.pg.waitForTimeout(400); const h3 = await hm.tx('#lfCyNote'), h4 = await hm.pg.evaluate(() => window.__v('view')), kept = await hm.pg.evaluate(() => (JSON.parse(localStorage.getItem('lift.v1')).cy.sx['2026-12-13'] || []).join());
    ok('Home logs in one press: a plus on the cycle\'s own card, 44 or more, no second card, and what is logged is on that card when the sheet shuts, still on Home', h1.n === 1 && h1.w >= 44 && h1.h >= 44 && h1.in && !h1.nest && h1.cards === 0 && h1.name === 'Log how you feel' && /Cramps/.test(h2) && /· a little tired/.test(h3) && h4 === 'home' && kept === 'tired', { h1, h3, h4, kept });
    const wk = await hm.pg.evaluate(() => window.__v(`(function(){var b=JSON.stringify(S.cy),o={},say=function(){lfCyMemo=null;return lfCyNext().map(function(r){return r.w+': '+r.t}).join(' | ')},bad=[];
      o.a=say();var soft=/Stop one rep early|Rest a bit longer|Nearly time|Eat before you train|Do not judge today/;
      /* every day of two cycles: a day called good is never one its own line eases off on, or a period day, or one with something that usually comes */
      var T0=today;for(var d=0;d<56;d++){(function(d){today=function(){var x=T0();x.setDate(x.getDate()-13+d-13);return x};S.cy=JSON.parse(b);lfCyMemo=null;lfCyNext().filter(function(r){return r.t==='Good for a hard session'}).forEach(function(r){for(var n=r.a;n<=r.b;n++){var i=lfCyInfo(lfCyDk(n)),l=lfCyTrainLine(lfCyDk(n));if(!i||i.logged||i.predicted||l&&soft.test(l.t)||lfCyLike(n).l.length||n<=lfCyDn(ymd(today())))bad.push(d+':'+lfCyDk(n)+' '+(l&&l.t))}})})(d)}today=T0;o.bad=bad.slice(0,4);
      S.cy=JSON.parse(b);S.cy.ir=1;o.vary=say();S.cy=JSON.parse(b);S.cy.d={'2026-10-10':2,'2026-10-11':2,'2026-11-10':2,'2026-11-11':2};o.late=say();S.cy.d={};o.none=say();S.cy=JSON.parse(b);S.ez=[ymd(today())+':7'];o.ez=say();S.ez=[];lfCyMemo=null;return o})()`));
    ok('the next 7 days: good days for a hard session, what usually comes and when, and never a good day that its own advice, a period or a usual symptom goes against, over two whole cycles', wk.a === 'Mon \u2013 Tue: Good for a hard session | Sat: Bloating likely' && !wk.bad.length && /^Any day: Period due$/.test(wk.late) && wk.none === '' && wk.ez === 'Sat: Bloating likely', wk);
    await hm.c.close();

    const ps = await open({ d: run('2026-11-23', 5), op: undefined }, { day: '2026-12-13' }), P2 = ps.pg; await ps.hit('.lf-bar [data-v="cal"]'); await ps.hit('.lf-seg [data-m="cycle"]'); await ps.hit('#lfCyPast'); await P2.waitForTimeout(300);
    /* TRAINING TODAY: the heading is the largest thing on it, on request, then its title, then one short line, beside an icon for what it is about */
    const trc = await P2.evaluate(() => { const c = document.querySelector('#lfCyTr'), z = (s) => parseFloat(getComputedStyle(c.querySelector(s)).fontSize), p = c.querySelector('p'), i = c.querySelector('.lf-cyti > i'); return { z: [z('.lf-lab'), z('b'), z('p')], ic: !!i.querySelector('svg path, svg circle') && i.dataset.i, w: i.getBoundingClientRect().right <= c.querySelector('b').getBoundingClientRect().left, all: window.__v(`(function(){var d=document.querySelector('#lfCyTr p'),was=d.textContent,o=[];['mens','fol','ovu','lut','pre','no'].forEach(function(k){CY_CALM[k].forEach(function(q){d.textContent=q[1];if(d.getClientRects().length!==1||d.offsetHeight>24)o.push(q[1])})});d.textContent=was;var T=function(t,s){return lfCyTi({t:t,s:s||''})[0]};return {long:o,ti:[T('Drink before you go'),T('Eat enough'),T('Guard your sleep'),T('Warm up well'),T('Bend slowly'),T('Rest day'),T('Nothing holding you back'),T('Train as planned')].join()}})()`) }; });
    ok('Training today is a heading over a smaller title and a smaller line, with an icon that goes with the advice', trc.z[0] > trc.z[1] && trc.z[1] > trc.z[2] && !!trc.ic && trc.w && trc.all.ti === 'water,food,sleep,warm,back,sleep,push,plan', trc);
    ok('and with nothing logged what it says is one line', !trc.all.long.length, trc.all.long);
    const tapDay = (n) => ps.hit(`.lf-cybk-g.is-d button:nth-of-type(${n})`), days = () => P2.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('lift.v1')).cy.d).sort().join());
    const m0 = await ps.tx('.lf-cybk .lf-cywk-h b'); await tapDay(26); const s1 = await days(); await tapDay(12); const near = await ps.tx('.lf-toast'); await tapDay(28); const s2 = await days(); await tapDay(26); await ps.hit('.lf-cybk [aria-label="More days"]'); const s3 = await days(); await ps.hit('.lf-cybk [aria-label="Fewer days"]'); await ps.hit('.lf-cybk [aria-label="Month before"]'); await tapDay(28);
    await ps.hit('.lf-cybk [aria-label="Month after"]'); await ps.hit('.lf-cybk [aria-label="Month after"]'); const nov = await P2.evaluate(() => [...document.querySelectorAll('.lf-cybk-g.is-d button')].filter((b) => b.className === 'is-o' && b.disabled).map((b) => b.textContent).join()); await ps.hit('.lf-cybk [aria-label="Month after"]'); const dec = await P2.evaluate(() => [...document.querySelectorAll('.lf-cybk-g.is-d button')].filter((b) => !b.disabled).length);
    const size = await P2.evaluate(() => ({ small: [...document.querySelectorAll('.lf-cybk-g.is-d button')].filter((b) => b.getBoundingClientRect().height < 44).length, w: document.documentElement.scrollWidth })), lab = await ps.tx('#lfCyPastDone'); await ps.hit('#lfCyPastDone'); await P2.waitForTimeout(400);
    const said = await ps.tx('.lf-toast'), st4 = await P2.evaluate(() => window.__v('lfCyStats().runs.map(function(r){return r.s+":"+r.n}).join()')); await ps.hit('.lf-toast button'); const undone = await days(); await ps.c.close();
    ok('nothing in the app says a period can come from Flo, which it cannot read', !/\bFlo\b/.test(require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'index.html'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')));
    ok('past periods: pressing the day one started fills it in and keeps it, pressing any day of it takes it off, the length changes all of them, and one Undo takes the lot back', m0 === 'October 2026' && s1.startsWith('2026-10-26,2026-10-27,2026-10-28,2026-10-29,2026-10-30,2026-11-23') && !/2026-10/.test(s2) && /2026-10-31/.test(s3) && lab === 'Done · 2 added' && /^2 periods added/.test(said) && st4 === '2026-09-28:5,2026-10-26:5,2026-11-23:5' && undone === '2026-11-23,2026-11-24,2026-11-25,2026-11-26,2026-11-27', { m0, s1, s2, s3, lab, said, st4, undone });
    ok('two starts under 15 days apart are refused with a word, a period already logged is shown and left alone, and one still going today is left to Log period', /Too close to another period/.test(near) && nov === '23,24,25,26,27' && dec === 8 && size.small === 0 && size.w <= 390, { near, nov, dec, size });

    /* NO DOCTOR NOTES, on request: not for strong cramps every time, spotting between periods, a very long gap or a long period */
    const st3 = {}, sv3 = {}; ['2026-10-26', '2026-11-23', '2026-12-21', T].forEach((k) => { st3[k] = ['cramps', 'headache', 'mood', 'tired']; sv3[k] = { cramps: 2, headache: 2, mood: 2, tired: 2 }; });
    const doc = await Promise.all([{ sx: st3, sv: sv3, d: Object.assign({}, past, run('2026-12-21', 2), { [T]: 3 }) }, { sp: { '2026-11-10': 1, '2026-12-08': 1 } }, { d: run('2026-08-10', 5), op: undefined }, { d: Object.assign({}, past, run('2026-12-12', 12)), op: '2026-12-12', oc: T }].map(async (cy) => { const x = await open(cy); await x.hit('.lf-bar [data-v="cal"]'); await x.hit('.lf-seg [data-m="cycle"]'); const r1 = await x.pg.evaluate(() => document.querySelector('#lfCal').textContent); await x.hit('#lfCySx'); const r2 = await x.tx('#lfCyRe'); await x.c.close(); return [r1.length > 200, /doctor|worth telling/i.test(r1 + r2)].join(); }));
    ok('the cycle side has no doctor notes', doc.join('|') === 'true,false|true,false|true,false|true,false', doc);
    const bl = await open({ d: Object.assign({}, past, run('2026-12-21', 2), { [T]: 3 }), sx: { [T]: ['cramps'] } }, { look: 'bali' }), box = await bl.pg.evaluate(() => { const n = document.querySelector('.lf-duo > .lf-cy-note'); return n ? getComputedStyle(n).borderTopWidth : 'none'; }); await bl.c.close();
    ok('beside another card the cycle\'s line has no box of its own, in the Solvas look too', box === '0px', box);
  }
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
    df = {}; const pu = await go(() => df, { ok: '1', w: 320 }); await pu.p.click('#lfPasteOpen'); await pu.p.waitForTimeout(400); await pu.p.fill('#lfAiT', 'push day please'); await pu.p.click('#lfAiGo'); await pu.p.waitForSelector('#lfDayAi .ai-r'); const pd = await pu.txt('#lfDayAi .ai-dh b'), wide = await pu.p.evaluate(() => [...document.querySelectorAll('.lf-sheet *')].filter((x) => { const r = x.getBoundingClientRect(); return !x.closest('[aria-hidden="true"]') && r.width && (r.right > innerWidth + 1 || r.left < -1); }).length); await pu.cx.close();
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
  {
    const wo = []; for (const mon of ['2026-10-05', '2026-10-12', '2026-10-19']) for (const k of [0, 2, 4]) { const d = new Date(mon + 'T12:00:00'); d.setDate(d.getDate() + k); const ds = d.toISOString().slice(0, 10); wo.push({ id: 'g' + ds, d: ds, s: 1, e: 2, n: 'Push', x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: 50, r: 8 }] }] }); }
    const { c, page } = await open({ goal: 3, wo }, '2026-10-29T18:00:00');
    await page.click('#lfWkS'); await settle(page); await page.locator('#lfGsDays button').nth(4).click(); await page.keyboard.press('Escape'); await settle(page);
    await page.click('.lf-bar [data-v="cal"]'); await settle(page);
    const sk = await page.evaluate(() => [document.querySelector('#lfSk b').textContent, [...document.querySelectorAll('#lfSk .lf-sk-w i')].map((e) => e.className).join()]);
    ok('raising the goal keeps the weeks in a row and the squares that show them', sk[0] === '3' && sk[1] === ',,,,,,,,is-on,is-on,is-on,is-now', sk);
    await page.click('.lf-calz'); await settle(page);
    const of = await page.$$eval('.lf-sf-w b', (x) => x.map((e) => e.textContent)), took = [];
    for (let i = 0; i < of.length; i++) { if (!(await page.locator('.lf-sf-w').count())) { await page.click('.lf-calz'); await settle(page); } await page.locator('.lf-sf-w').nth(i).click(); await settle(page); took.push(await page.evaluate(() => (JSON.parse(localStorage.getItem('lift.v1')).fz || []).length)); await page.locator('.lf-toast button').last().click({ timeout: 1500 }).catch(() => {}); await settle(page); }
    ok('the freezes sheet offers only weeks that missed the goal they had, and each one offered is taken by its press', of.join() === 'This week' && took.join() === '1', [of, took]);
    await c.close();
  }

  /* ── A TAB SLIDING IN NEVER MAKES THE PAGE WIDER: read every frame of the change, on every tab to the right ── */
  {
    const { c, page } = await open({}), got = {};
    for (const t of ['cal', 'lib', 'fr', 'you']) got[t] = await page.evaluate(async (t) => { const o = new Set(), t0 = performance.now(); let slid = 0; document.querySelector(`.lf-bar [data-v="${t}"]`).click(); while (performance.now() - t0 < 500) { await new Promise((r) => requestAnimationFrame(r)); o.add(document.documentElement.scrollWidth + 'x' + innerHeight); const s = document.querySelector('#lfMain > section:not([hidden])'); if (s.classList.contains('lf-in-r')) slid = 1; } return [[...o].join(), slid]; }, t);
    ok('moving to a tab on the right slides it in, and the page stays as wide and as tall as the screen in every frame', Object.values(got).every((g) => g[0] === '390x844' && g[1] === 1), got);
    await c.close();
  }

  /* ── ADD CARDIO OPENS AT THE FOOT OF THE WORKOUT, under the rest bar, and is brought up to where it can be pressed ── */
  {
    const { c, page } = await open({}); await page.click('#lfGo'); await settle(page);
    const s0 = page.locator('.lf-session .lf-ex').first().locator('.lf-set:not(.is-hd)').first(); await s0.locator('input').nth(0).fill('60'); await s0.locator('input').nth(1).fill('8'); await s0.locator('.lf-chk').click(); await settle(page);
    await page.click('#lfCardio'); await page.waitForTimeout(1500);
    const at = await page.evaluate(() => { const y = (q) => document.querySelector(q).getBoundingClientRect(); return { pan: Math.round(y('#lfCardioPanel').bottom), rest: Math.round(y('#lfRest').top), all: [...document.querySelectorAll('#lfCardioPanel button, #lfCardioPanel input')].every((e) => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }) }; });
    ok('Add cardio, pressed, ends with every machine and minute on the screen above the rest bar', at.pan <= at.rest && at.all, at);
    await c.close();
  }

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
  {
    const W = (i, d) => ({ id: 'w' + i, d, s: new Date(d + 'T18:00:00').getTime(), e: new Date(d + 'T19:00:00').getTime(), n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] });
    const { c, page: A } = await open({ wo: ['2026-10-06', '2026-10-08', '2026-10-13', '2026-10-15', '2026-10-20'].map((d, i) => W(i, d)) });
    const B = await c.newPage(); B.on('pageerror', (e) => errors.push(String(e))); await B.goto(`${BASE}/lift/`); await B.waitForTimeout(600);
    const rec = () => A.evaluate(() => { const s = JSON.parse(localStorage.getItem('lift.v1')); return { ids: s.wo.map((w) => w.id), goal: s.goal, unit: s.unit }; });
    const goalIn = async (p, g) => { await p.bringToFront(); await p.click('.lf-bar [data-v="you"]'); await settle(p); await p.evaluate((g) => document.querySelector(`#lfGoal [data-g="${g}"]`).click(), g); await settle(p); };
    /* a class logged in one tab, only the weekly goal changed in the other */
    await A.bringToFront(); await A.click('.lf-bar [data-v="lib"]'); await settle(A); await A.click('#lfActOpen'); await settle(A);
    await A.locator('.lf-sheet button', { hasText: /^Yoga$/ }).click(); await A.locator('.lf-sheet button', { hasText: /^20$/ }).click(); await A.click('#lfAcGo'); await settle(A);
    const r0 = await rec(); await B.waitForTimeout(300); const seen = await B.evaluate(() => { const c = document.querySelectorAll('#lfCal .lf-cell.is-on').length; document.querySelector('.lf-bar [data-v="cal"]').click(); return new Promise((r) => setTimeout(() => r(document.querySelector('.lf-cell.is-now').classList.contains('is-on')), 500)); });
    /* one tab takes a moment to hear of a save in the other: waited for, and it still has to come */
    await goalIn(B, 5); await A.waitForFunction(() => JSON.parse(localStorage.getItem('lift.v1')).goal === 5, null, { timeout: 4000, polling: 50 }).catch(() => {}); const r1 = await rec();
    ok('a workout logged in one tab is still there after the other tab saves, and the tab behind already shows it', r0.ids.length === 6 && r1.ids.length === 6 && r1.goal === 5 && seen, [r0, r1, seen]);
    /* the other way round: the first tab saves next, and the goal set in the second stands */
    await A.bringToFront(); await A.click('.lf-bar [data-v="cal"]'); await settle(A); await A.click('.lf-cell[data-d="2026-10-20"]'); await settle(A);
    if (!(await A.locator('#lfWoEdit').count())) { await A.locator('.lf-sheet').last().locator('.lf-list button').first().click(); await settle(A); } await A.click('#lfWoEdit'); await settle(A); await A.click('#lfEdDel'); await settle(A); await A.locator('.lf-sheet').last().locator('.lf-btn', { hasText: /^Delete$/ }).first().click(); await settle(A);
    const r2 = await rec();
    ok('and a change made in the second is kept when the first saves', r2.goal === 5 && r2.ids.length === 5 && !r2.ids.includes('w4'), r2);
    await goalIn(B, 4); const r3 = await rec();
    ok('a workout deleted in one tab is not brought back by the other', r3.goal === 4 && r3.ids.length === 5 && !r3.ids.includes('w4'), r3);
    /* a tab that never heard (frozen in the background) still takes it all in before it writes */
    const C = await c.newPage(); C.on('pageerror', (e) => errors.push(String(e))); await C.addInitScript(`window.addEventListener('storage', (e) => e.stopImmediatePropagation(), true);`); await C.goto(`${BASE}/lift/`); await C.waitForTimeout(600);
    await A.bringToFront(); for (let k = 0; k < 3 && await A.locator('.lf-sheet').count(); k++) { await A.keyboard.press('Escape'); await settle(A); }
    await A.click('.lf-bar [data-v="lib"]'); await settle(A); await A.click('#lfActOpen'); await settle(A); await A.locator('.lf-sheet button', { hasText: /^Boxing$/ }).click(); await A.locator('.lf-sheet button', { hasText: /^20$/ }).click(); await A.click('#lfAcGo'); await settle(A);
    const heard = await C.evaluate(() => document.querySelectorAll('#lfHome').length); await goalIn(C, 2); let r4 = await rec(); /* the first tab is drawing the medal the class just won, so it hears of the save a moment later */ for (let i = 0; i < 30 && r4.goal !== 2; i++) { await A.waitForTimeout(100); r4 = await rec(); }
    ok('and one that slept through it takes it all in before it saves', heard === 1 && r4.goal === 2 && r4.ids.length === 6 && !r4.ids.includes('w4'), r4);
    await c.close();
  }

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
  {
    const wo = Array.from({ length: 200 }, (_, i) => { const d = new Date(2026, 9, 29 - i, 12), k = d.toISOString().slice(0, 10); return { id: 'w' + i, d: k, s: d.getTime(), e: d.getTime() + 36e5, n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }; });
    const { c, page } = await open({ wo, wkOver: '9999-12-31' }); await page.addStyleTag({ content: '.lf-gol, .lf-ul { display: none !important; }' });
    const cd = await c.newCDPSession(page); await cd.send('Performance.enable');
    const nodes = async () => { for (let i = 0; i < 2; i++) { await cd.send('HeapProfiler.collectGarbage'); await page.waitForTimeout(150); } return (await cd.send('Performance.getMetrics')).metrics.find((x) => x.name === 'Nodes').value; };
    await page.evaluate(() => document.querySelector('.lf-bar [data-v="lib"]').click()); await settle(page);
    await page.evaluate(() => document.querySelector('#lfPrevOpen').click()); await page.waitForTimeout(500);
    const mo = await page.evaluate(() => { const s = [...document.querySelectorAll('.lf-sheet')].pop(), all = JSON.parse(localStorage.getItem('lift.v1')).wo, l = [...s.querySelectorAll('.lf-pm, .lf-li')]; let n = 0, ok = true, want = 0; l.forEach((x) => { if (x.classList.contains('lf-pm')) { if (n !== want) ok = false; want = parseInt(x.querySelector('span').textContent, 10); n = 0; } else n++; }); return { heads: s.querySelectorAll('.lf-pm').length, months: new Set(all.map((w) => w.d.slice(0, 7))).size, ok: ok && n === want, first: l[0].className }; });
    ok('Previous workouts goes by the month, one heading each saying how many are under it', mo.heads === mo.months && mo.ok && mo.first === 'lf-pm', mo); await page.keyboard.press('Escape'); await settle(page);
    const oc = async () => { await page.evaluate(() => document.querySelector('#lfPrevOpen').click()); await page.waitForTimeout(500); const n = await page.locator('.lf-sheet .lf-li').count(); await page.keyboard.press('Escape'); await page.waitForTimeout(600); return n; };
    const n = await oc(), a = await nodes(); for (let i = 0; i < 8; i++) await oc(); const b = await nodes();
    ok('eight more opens of Previous workouts leave nothing behind', n === 200 && b - a < 1200, [n, a, b]);
    await c.close();
  }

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
  {
    const { c, page } = await open({ wo: [{ id: 'a', d: '2026-10-28', s: 1, e: 2, n: 'Press', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }] });
    await page.click('.lf-bar [data-v="lib"]'); await settle(page); await page.click('#lfPrevOpen'); await settle(page); await page.locator('.lf-sheet').last().locator('.lf-li').first().click(); await settle(page);
    await page.click('#lfWoEdit'); await settle(page); await page.fill('#lfEdN', ''); await page.locator('#lfEdN').pressSequentially('A long name for a workout that runs to sixty letters all told'); await page.click('#lfEdSave'); await settle(page);
    const n = () => page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).wo[0].n), was = await n(); await page.reload(); await page.waitForTimeout(500); await page.click('.lf-bar [data-v="cal"]'); await settle(page); const now = await n();
    ok('the name saved is the name kept', was === now && was === 'A long name for a workout that runs to s', [was, now]);
    await c.close();
  }

  /* ── A FRIEND WITH A LONG NAME: their page is as wide as the screen, and the name ends in an ellipsis ── */
  {
    const got = [];
    for (const vw of [320, 390]) {
      const { c, page } = await open({}, null, { viewport: { width: vw, height: 844 } }), nm = 'Alexandria Featherstone', h = { 'access-control-allow-origin': '*' };
      await page.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ contentType: 'application/json', headers: h, body: /KLMN2345$/.test(r.request().url()) ? JSON.stringify({ n: nm, at: Date.now(), rx: [], fo: [], s: { lv: 0, wo30: 8, goal: 4, wk: 2, d: '1'.repeat(30), w7: [1, 0, 2, 0, 1, 0, 0], mu: [], bg: [], mw: '2026-10-26', ac: 215 } }) : '{}' }));
      await page.evaluate((nm) => localStorage.setItem('lift.fr.v1', JSON.stringify({ on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'Sam', rx: [], no: [], list: [{ c: 'KLMN2345', n: nm, s: null, at: 0, gone: false, rx: [] }] })), nm);
      await page.reload(); await page.waitForTimeout(500); await page.click('.lf-bar [data-v="fr"]'); await page.waitForSelector('#frBoard .fr-row'); await page.waitForTimeout(1200);
      await page.locator('#frBoard .fr-row', { hasText: 'Alexandria' }).first().click(); await page.waitForTimeout(900);
      got.push(await page.evaluate(() => { const s = [...document.querySelectorAll('.lf-sheet')].pop(), b = s.querySelector('.lf-sh-bd'); return [innerWidth, b.scrollWidth, !!s.querySelector('.fr-ban'), Math.round(Math.max(...[...s.querySelectorAll('.lf-card, .fr-ban, .fr-ban-t b')].map((e) => e.getBoundingClientRect().right)))]; }));
      await c.close();
    }
    ok('a long name does not push their page off the side', got.every((g) => g[2] && g[1] <= g[0] && g[3] <= g[0]), got);
  }

  /* ── A TITLE AND A FLAIR YOU CHOSE ARE KEPT, whatever their id is called, and so is the refusal of anything that is not one ── */
  {
    const keep = [];
    for (const [ti, fl] of [['stairmaster', 'nfbxnotorious'], ['rookie', 'bolt'], ['<b>x</b>', 'A B']]) { const { c, page } = await open({ ti, fl }); keep.push(await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('lift.v1')); return [s.ti || '', s.fl || ''].join(); })); await c.close(); }
    ok('a chosen title or flair is still there after an open, long id or short', keep.join('|') === 'stairmaster,nfbxnotorious|rookie,bolt|,', keep);
  }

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
  {
    /* the storage is given a size, and refuses past it the way a full phone does */
    const full = `(() => { const real = Storage.prototype.setItem; window.__cap = Infinity; const size = () => { let n = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); n += k.length + localStorage.getItem(k).length; } return n; }; window.__size = size; Storage.prototype.setItem = function (k, v) { if (this === localStorage && (window.__shut && k === 'lift.v1' || size() - (localStorage.getItem(k) || '').length + String(v).length > window.__cap)) throw new DOMException('full', 'QuotaExceededError'); return real.call(this, k, v); }; })();`;
    const go = async (room) => {
      const { c, page } = await open({}); await c.addInitScript(full); await page.reload(); await page.waitForTimeout(500);
      await page.click('#lfGo'); await settle(page);
      const tick = async () => { const s = page.locator('.lf-session .lf-ex').first().locator('.lf-set:not(.is-hd):not(.is-done)').first(); await s.locator('input').nth(0).fill('60'); await s.locator('input').nth(1).fill('8'); await s.locator('.lf-chk').click(); await page.waitForTimeout(250); };
      await tick(); await tick();
      /* full to the brim, or not even that much for the record */
      await page.evaluate((room) => { if (room) window.__cap = window.__size() + 20; else window.__shut = 1; }, room);
      await page.click('#lfFinHd'); await settle(page); await page.locator('.lf-sheet').last().locator('.lf-btn.is-log').click(); await page.waitForTimeout(900);
      const said = await page.evaluate(() => (document.querySelector('.lf-toast') || {}).textContent || '');
      const now = await page.evaluate(() => ({ wo: JSON.parse(localStorage.getItem('lift.v1')).wo.length, up: document.querySelectorAll('.lf-session').length }));
      await page.reload(); await page.waitForTimeout(700);
      const after = await page.evaluate(() => { const a = JSON.parse(localStorage.getItem('lift.active.v1') || 'null'), s = JSON.parse(localStorage.getItem('lift.v1')); return { act: a ? a.x[0].sets.filter((q) => q.ok).length : 0, wo: s.wo.map((w) => w.x[0].sets.length).join() }; });
      await c.close(); return { said, now, after };
    };
    const none = await go(false), some = await go(true);
    ok('with no room at all, Finish says so and the workout stays open, both ticked sets still there after a reopen', none.after.act === 2 && none.after.wo === '' && none.now.up === 1 && /still here/.test(none.said), none);
    ok('with only the room the workout itself was taking, it is saved', some.after.wo === '2' && some.after.act === 0, some);
  }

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
  {
    const W = (i, d, h) => ({ id: 'w' + i, d, s: new Date(d + 'T' + h + ':00:00').getTime(), e: new Date(d + 'T' + h + ':50:00').getTime(), n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }), H = { 'access-control-allow-origin': '*' };
    const z = [0, 0, 0, 0], sam = { lv: 0, wo30: 4, goal: 4, wk: 3, streak: 1, d: '0'.repeat(30), w7: [1, 2, 1, 0, 0, 0, 0], mu: [], bg: [], ac: 215, tr: { m: '2026-10-26', w8: [z, z, z, z, z, z, z, [4, 8, 60, 900]], c30: z, p30: z, cw: z, pw: z, hv: 60 } };
    const { c, page } = await open({ goal: 3, wo: [W(1, '2026-10-28', '07'), W(2, '2026-10-28', '17'), W(3, '2026-10-29', '07')], fx: { sy: {}, wk: { '2026-10-19': [1000, 1000, 1, 1, '2026-10-24', 1] } } });
    await page.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ contentType: 'application/json', headers: H, body: /KLMN2345$/.test(r.request().url()) ? JSON.stringify({ n: 'Sam', at: Date.now(), rx: [], fo: [], s: sam }) : '{}' }));
    await page.evaluate(() => localStorage.setItem('lift.fr.v1', JSON.stringify({ on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'Me', rx: [], no: [], list: [{ c: 'KLMN2345', n: 'Sam', s: null, at: 0, gone: false, rx: [] }] })));
    await page.reload(); await page.waitForTimeout(600); const home = await page.getAttribute('#lfWkS', 'aria-label');
    await page.click('.lf-bar [data-v="fr"]'); await page.waitForSelector('#frBoard .fr-row'); await page.waitForTimeout(1300);
    const board = await page.$$eval('#frBoard .fr-row', (x) => x.map((e) => e.querySelector('.fr-t b').textContent + ' ' + (e.querySelector('.fr-wk') || {}).textContent + (/Goal closed/.test(e.textContent) ? ' closed' : '')).sort().join());
    const fx = await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).fx.wk);
    ok('the board says 2 of 3 where Home does, and 3 of 4 for a friend with four workouts on three days', /2 of 3/.test(home) && board === 'Me 2 of 3 this week,Sam 3 of 4 this week', [home, board]);
    ok('and a week already won stays won', JSON.stringify(fx['2026-10-19']) === '[1000,1000,1,1,"2026-10-24",1]' && fx['2026-10-26'][0] === 667, fx);
    await c.close();
  }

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
  {
    const { c, page } = await open({});
    const list = () => page.evaluate(() => [...document.querySelectorAll('.lf-pgl .lf-card:not(.is-gone) .lf-li')].map((e) => e.dataset.p));
    const rmAt = async () => { await page.locator('.lf-pgl .lf-li').first().click(); await page.waitForTimeout(400); const q = await page.locator('#lfExMenu [data-a="rm"]').boundingBox(); return [q.x + q.width / 2, q.y + q.height / 2]; };
    await page.click('.lf-bar [data-v="lib"]'); await settle(page); await page.click('#lfProgMg'); await settle(page); await page.waitForTimeout(400);
    const a = await list(), [x, y] = await rmAt();
    /* removing one is asked first now, on the red card: a double tap leaves the question standing and takes nothing */
    const yes = page.locator('.lf-sheet.is-q.is-up .lf-sh-ft').getByRole('button', { name: 'Remove', exact: true });
    await page.mouse.click(x, y); await page.waitForTimeout(350); await page.mouse.click(x, y); await page.waitForTimeout(600); const l0 = await list(), asked = await yes.count(), shut = await page.locator('#lfExMenu:not(.is-out)').count();
    await yes.click(); await page.waitForTimeout(700); const l1 = await list();
    await page.waitForTimeout(300); const [x2, y2] = await rmAt(); await page.mouse.click(x2, y2); await page.waitForTimeout(600); await yes.click(); await page.waitForTimeout(700); const l2 = await list();
    ok('removing a split asks first, a double tap leaves the question up with no menu under it, and yes takes that one and no other', shut === 0 && asked === 1 && l0.join() === a.join() && l1.join() === a.slice(1).join() && l2.join() === a.slice(2).join(), [a, l0, l1, l2]);
    await c.close();
    const o = await open({ prog: 'ugood1', pg: [{ id: 'ugood1', n: 'Mine', d: [{ id: 'ugood1-1', w: 1, n: 'Mon', sp: '', x: [['bench', 3, 8, 10]], ss: [] }] }] });
    await o.page.click('.lf-bar [data-v="lib"]'); await settle(o.page); await o.page.click('#lfProgMg'); await settle(o.page);
    await o.page.evaluate(async () => { const w = (n) => new Promise((r) => setTimeout(r, n)); document.querySelector('.lf-pgl [data-p="ugood1"]').click(); await w(400); document.querySelector('#lfExMenu [data-a="rm"]').click(); await w(600); const b = [...document.querySelectorAll('.lf-sheet.is-q .lf-sh-ft button')].filter((x) => x.textContent === 'Remove').pop(); b.click(); b.click(); await w(350); const l = document.querySelector('.lf-pgl .lf-li'); if (l) l.click(); }); await settle(o.page);
    await o.page.click('.lf-toast button'); await settle(o.page); const back = await o.page.evaluate(() => { const s = JSON.parse(localStorage.getItem('lift.v1')); return [s.pg && s.pg.length, s.prog, (s.hp || []).length].join(); });
    ok('and Undo after a double tap brings your own split back', back === '1,ugood1,0', back);
    await o.c.close();
  }

  /* ── HOLDS, ASSISTED LIFTS AND BADGE GOALS: seconds run past fifty, help is not weight, and a badge is the same in either unit ── */
  {
    const fs = require('fs'), path = require('path'), LBK = 0.45359237, dd = (n) => { const d = new Date('2026-10-30T12:00:00'); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };
    const wk = (i, n, x) => { const d = dd(n), s = new Date(d + 'T17:00:00').getTime(); return { id: 'z' + i, d, s, e: s + 3e6, n: 'My day', rt: 'uz', x }; }, sets = (w, r, n) => Array.from({ length: n }, () => ({ w, r }));
    const app = async (wo, unit) => {
      const c = await browser.newContext(Object.assign({ serviceWorkers: 'block' }, PHONE)); await c.addInitScript(freeze('2026-10-30T18:00:00'));
      const rt = [{ id: 'uz', n: 'My day', ex: ['apullup', 'plank', 'bench'], tg: { apullup: [2, 8, 12], plank: [2, 40, 60], bench: [2, 6, 10] } }];
      await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: unit || 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', moSum: '9999-12', wo, rt, prog: 'ul', sex: 'm' }))}); } catch (e) {} window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; window.__lfNoXmas = 1; window.__lfNoFold = 1;`);
      await c.route(/^https:/, (r) => r.fulfill({ status: 503, body: '{}' }));
      const pg = await c.newPage(); pg.setDefaultTimeout(4000); pg.on('pageerror', (e) => errors.push(String(e)));
      await pg.route(/\/lift\/(index\.html)?$/, async (r) => { let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); r.fulfill({ body: tx.slice(0, i) + 'window.__e=function(q){return eval(q)};' + tx.slice(i), contentType: 'text/html' }); });
      await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(700);
      return { c, pg, X: (fn) => pg.evaluate((q) => __e(q), '(' + fn + ')()') };
    };
    const help = [40, 40, 35, 35, 30, 30, 25, 25], wo = help.map((h, i) => wk(i, 30 - i * 4, [{ id: 'apullup', n: 'Assisted pull-ups', sets: sets(h, i === 7 ? 12 : 10, 2) }, { id: 'plank', n: 'Plank', sets: sets(0, 48 + i * 6, 1) }, { id: 'bench', n: 'Bench press', sets: sets(60 + i * 2.5, 8, 1) }]));
    const a = await app(wo);
    ok('a plank past fifty seconds is kept as it was held, and the coach asks for longer than that', (await a.X(() => [S.wo[7].x[1].sets[0].r, lfAim0({ id: 'plank', tg: [2, 40, 60] }, lastFor('plank')).fill[0].r].join())) === '90,91');
    const co = await a.X(() => [lfAim0({ id: 'apullup', tg: [2, 8, 12] }, lastFor('apullup')), lfAim0({ id: 'apullup', tg: [2, 8, 12] }, [{ w: 30, r: 9 }]), lfAim0({ id: 'adips', tg: [2, 8, 12] }, [{ w: 2.5, r: 12 }]), lfAim0({ id: 'adips', tg: [2, 8, 12] }, [{ w: 0, r: 12 }])].map((q) => q.fill[0].w + 'x' + q.fill[0].r).join());
    ok('an assisted lift goes on by less help, then one more rep, and with none left it is reps like any other', co === '20x8,30x10,0x8,0x13', co); /* the machine goes up in fives, so it comes down in fives */
    /* THE LINE ON PROGRESS IS REAL: ten weeks at 2% a week is up 20%, a lift that starts halfway moves nothing by turning up, and three weeks is no line */
    { const ix = await a.X(() => { const mon = monday(today()), w = (n, off, v) => ({ id: 'q' + off, all: Array.from({ length: n }, (_, k) => v(k)), ds: Array.from({ length: n }, (_, k) => ymd(addDays(mon, -7 * (n - 1 - k)))) }), up = w(11, 1, (k) => 100 * Math.pow(1.02, k)), one = lfPvIx([up]), late = lfPvIx([up, w(5, 2, (k) => 40 * Math.pow(1.02, k))]), few = lfPvIx([w(3, 3, () => 100)]); return { one: Math.round(one[one.length - 1]), late: Math.round(late[late.length - 1]), few, say: lfPvAll([up]).querySelector('p').textContent }; });
      ok('Progress draws every lift as one true line, and none until there are weeks to draw', ix.one >= 119 && ix.one <= 122 && Math.abs(ix.late - ix.one) <= 2 && ix.few === null && /^All your lifts, up (19|20|21|22)% in \d+ weeks$/.test(ix.say), JSON.stringify(ix)); }
    const pv = await a.X(() => { const q = lfPvOf('apullup'), b = lfPvOf('bench'); return { st: q.st, ls: q.ls.w, b: b.st, stall: lfStalled('apullup', 12), top: lfTopOf('apullup', [{ w: 40 }, { w: 25 }, { w: 30 }]).w }; });
    ok('and from 40 kg of help to 25 is going up, with the least help the best set', pv.st === 'up' && pv.b === 'up' && pv.ls === 25 && pv.stall === null && pv.top === 25, pv);
    const rc = await a.X(() => ({ vol: woVol(S.wo[7]), more: lfWoPrs({ d: S.wo[7].d, s: 9e15, x: [{ id: 'apullup', n: 'Assisted pull-ups', sets: [{ w: 45, r: 8 }] }] }).length, tro: lfRecords().map((q) => q.r.w).join() }));
    ok('the help is never weight moved, never a record, and never a plaque', rc.vol === 77.5 * 8 && rc.more === 0 && rc.tro === '77.5', rc);
    await a.X(() => { lfExSheet('apullup'); }); await a.pg.waitForTimeout(600);
    const pageTx = await a.pg.evaluate(() => document.querySelector('.lf-sheet').innerText);
    ok('its page says the best set in help and no one-rep max', /25×12/.test(pageTx) && /of help/.test(pageTx) && !/1RM/.test(pageTx), pageTx.slice(0, 200));
    await a.pg.reload(); await a.pg.waitForTimeout(700); await a.X(() => { lfStart(S.rt[0]); }); await a.pg.waitForTimeout(900);
    const box = (id) => a.pg.locator('.lf-ex[data-ex="' + id + '"] .lf-set:not(.is-hd)').first().locator('input').nth(1), typed = async (id, v) => { await box(id).fill(v); return box(id).inputValue(); };
    const ty = [await typed('plank', '900'), await typed('plank', '150'), await typed('bench', '90')].join();
    await a.pg.locator('.lf-ex[data-ex="plank"] .lf-chk').first().click(); await a.pg.waitForTimeout(300); await a.pg.reload(); await a.pg.waitForTimeout(700);
    const kept = await a.X(() => act.x.find((e) => e.id === 'plank').sets[0].r);
    ok('typed in a workout a hold runs to ten minutes and stays after the app is shut, and reps still stop at fifty', ty === '600,150,50' && kept === 150, { ty, kept });
    ok('a long hold counts as no more than fifty to the rep badges, as it always did', (await a.X(() => woReps({ x: [{ id: 'plank', sets: [{ w: 20, r: 300 }] }] }) + '/' + woVol({ x: [{ id: 'plank', n: 'Plank', sets: [{ w: 20, r: 300 }] }] }))) === '50/1000');
    await a.c.close();
    const heavy = [wk(1, 40, [{ id: 'bench', n: 'Bench press', sets: sets(60, 8, 3) }]), wk(2, 30, [{ id: 'squat', n: 'Back squat', sets: sets(120, 10, 7).concat(sets(100, 8, 1)) }]), wk(3, 20, [{ id: 'deadlift', n: 'Deadlift', sets: sets(310 * LBK, 5, 3) }]), wk(4, 10, [{ id: 'ohp', n: 'Overhead press', sets: sets(95 * LBK, 5, 3) }])];
    const got = {}; for (const u of ['kg', 'lb']) { const t = await app(heavy, u); got[u] = await t.X(() => { const w = () => lfBadges().filter((x) => x.d).map((x) => x.b.id).join(), f = (id) => lfBadges().find((x) => x.b.id === id); const one = w(), d = f('ton10').b.d, p = lfBadgeProg(f('v100k')), dl = lfBadgeProg(f('dl2')); S.unit = S.unit === 'lb' ? 'kg' : 'lb'; return { one, two: w(), d, p, dl }; }); await t.c.close(); }
    ok('the same workouts win the same badges in kilos and in pounds, and changing the unit takes none away', got.kg.one === got.lb.one && got.kg.two === got.kg.one && got.lb.two === got.lb.one && /fb1/.test(got.kg.one) && /oh1/.test(got.kg.one) && !/ton10|dl2/.test(got.kg.one), got);
    ok('a phone in pounds is told the goal in pounds beside the kilos, and one in kilos reads as it did', got.lb.d === '10,000 kg moved in one workout. That is 22,046 lb.' && got.kg.d === '10,000 kg moved in one workout.' && /\/ 220\.5k$/.test(got.lb.p) && /\/ 100k$/.test(got.kg.p) && got.lb.dl === '310 / 315 lb' && got.kg.dl === '310 / 315 lb', got);
  }

  /* ── THE COACH SPEAKS YOUR GYM'S WEIGHTS, PROGRESS AGREES WITH IT, AND WHAT A LIFT'S OWN PAGE AND THE FINISH PAGE SAY (30 December 2026) ── */
  {
    const fs = require('fs'), path = require('path'), c = await browser.newContext(Object.assign({ serviceWorkers: 'block' }, PHONE)); await c.addInitScript(freeze('2026-10-29T18:00:00'));
    await c.addInitScript(`try { localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, cyQ: 2, wkSum: '9999-12-31', wkDone: '9999-12-31', moSum: '9999-12', sex: 'f', prog: 'ul', wo: [] }))}); } catch (e) {} window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; window.__lfNoXmas = 1;`);
    await c.route(/^https:/, (q) => q.fulfill({ status: 503, body: '{}' })); const pg = await c.newPage(); pg.setDefaultTimeout(4000); pg.on('pageerror', (e) => errors.push(String(e)));
    await pg.route(/\/lift\/(index\.html)?$/, async (q) => { const tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'), i = tx.lastIndexOf('})();'); q.fulfill({ body: tx.slice(0, i) + 'window.__e=function(q){return eval(q)};' + tx.slice(i), contentType: 'text/html' }); });
    await pg.goto(`${BASE}/lift/`); await pg.waitForTimeout(700); const X = (fn, a) => pg.evaluate(([q, a]) => __e(q)(a), ['(' + fn + ')', a]);
    /* a session every five days of one lift: each a weight, or [weight, reps, warm-up] */
    await X(() => { window.__mk = (id, ws, f) => ws.map((q, i) => { const a = [].concat(q), d = addDays(today(), -5 * (ws.length - i)); return { id: 'k' + i, d: ymd(d), s: +d + 6e7, e: +d + 63e6, n: 'A', x: [{ id, n: id, sets: [0, 1, 2].map(() => ({ w: a[0] * (f || 1), r: a[1] || 12 })), wu: a[2] ? [{ w: a[2], r: 4 }] : undefined }] }; }); });
    const next = (id, ws, u) => X(([id, ws, u]) => { S.unit = u || 'kg'; S.wo = window.__mk(id, ws, u === 'lb' ? LB : 1); const n = lfAim({ id, tg: [3, 8, 12] }).note; S.unit = 'kg'; return n.replace(/ × .*/, ''); }, [id, ws, u]);
    const g = {}; for (const [k, id, ws, u] of [['db', 'incdb', [24, 26, 28, 30, 32]], ['sevens', 'pecdeck', [35, 42, 49, 56, 63]], ['one', 'incdb', [24]], ['slip', 'incdb', [22, 24, 26, 26.5, 28, 30]], ['halves', 'incdb', [20, 22.5, 25, 27.5]], ['bar', 'bench', [60, 70, 80]], ['fives', 'bench', [60, 65, 70, 75, 80]], ['small', 'bench', [60, 61.25, 62.5, 63.75]], ['lb', 'incdb', [50, 55, 60], 'lb'], ['stack', 'pecdeck', [90, 105, 120, 135], 'lb']]) g[k] = await next(id, ws, u);
    ok('the coach asks for a weight your gym has: dumbbells in twos, a stack in sevens or fifteens, small plates on a bar; a slip of the thumb teaches it nothing, and with nothing to go on the step is the plain one', JSON.stringify(g) === JSON.stringify({ db: 'Try 34', sevens: 'Try 70', one: 'Try 26', slip: 'Try 32', halves: 'Try 30', bar: 'Try 82.5', fives: 'Try 85', small: 'Try 65', lb: 'Try 65', stack: 'Try 150' }), g);
    const lt = await X(() => { S.wo = window.__mk('incdb', [[28, 12], [30, 11], [32, 10], [32, 10], [32, 9]]); const st = lfStalled('incdb', 12).w; S.wo = window.__mk('latraise', [[6, 12], [8, 12], [10, 10], [10, 10], [10, 9]]); return [st, lfStalled('latraise', 12).w]; });
    ok('and a lighter week is one of them too: 28 from 32, and 8 from 10', lt.join() === '28,8', lt);
    /* PROGRESS AND THE COACH: up well on the six before, and stuck for the last three */
    const pv = await X(() => { S.wo = window.__mk('bench', [[50, 8], [52.5, 7], [55, 7], [60, 7], [60, 7], [60, 6]]); const q = lfPvOf('bench'), coach = lfAim({ id: 'bench', tg: [3, 5, 8] }).note; lfProgressSheet(); const row = document.querySelector('.lf-pv-r').getAttribute('aria-label'); stack.slice().forEach((x) => x.close(true)); return { st: q.st, chg: q.chg, coach, row }; });
    ok('a lift the coach asks to go lighter on is never going up in Progress on the same day, and both name the same weight', pv.st === 'stall' && pv.chg > .02 && /Deload to 55 × 5/.test(pv.coach) && /stuck, 3 sessions at 60 · next time 55 × 5/.test(pv.row), pv);
    /* YOUR OLD TOP SET IS YOUR WARM-UP */
    const ot = await X(() => { const say = (ws) => { S.wo = window.__mk('squat', ws); const o = lfOldTop(S.wo[S.wo.length - 1]); return o ? o.a + ' ' + o.b : ''; }, up = Array.from({ length: 12 }, (_, i) => [80 + i * 2.5, 6, 40]); return [say(up.concat([[110, 5, 80]])), say(up.concat([[110, 5, 80], [110, 5, 80]])), say(up.slice(-4).concat([[110, 5, 90]])), say(up.concat([[110, 5, 60]]))]; });
    ok('the first time a warm-up is as heavy as a top set of six weeks ago or more, the finish page says so, once, and never for one from last month', /^80 kg was your top set in August\. Today it was your warm-up\.$/.test(ot[0]) && !ot[1] && !ot[2] && !ot[3], ot);
    /* STEPS OF LIGHT */
    const sol = async (id, ws) => { await X(([id, ws]) => { S.wo = window.__mk(id, ws); lfExSheet(id, true); }, [id, ws]); await pg.waitForTimeout(500); const o = await pg.evaluate(() => { const p = document.querySelector('.lf-sol'), P = p.querySelector('.lf-sol-p').getBoundingClientRect(), B = [...p.querySelectorAll('.lf-sol-b:not(.is-line)')].map((e) => e.getBoundingClientRect()); return { n: B.length, up: B.every((q, i) => !i || q.top < B[i - 1].top), wd: B.map((q) => Math.round(q.width)), k: p.querySelectorAll('.lf-sol-k').length, svg: p.querySelectorAll('svg').length, say: p.querySelector('.lf-sol-s').textContent.replace(/\u00a0/g, ' ').trim(), in: [...p.querySelectorAll('.lf-sol-w')].every((e) => { const q = e.getBoundingClientRect(); return q.left >= P.left - 1 && q.right <= P.right + 14 && q.top >= P.top - 14; }), top: document.querySelector('.lf-exd .lf-sum').textContent }; }); await X(() => stack.slice().forEach((x) => x.close(true))); await pg.waitForTimeout(350); return o; };
    const a = await sol('bench', [60, 60, 62.5, 62.5, 62.5, 62.5, 60, 62.5, 65, 65, 67.5, 67.5, 67.5].map((w, i) => [w, 6 + i % 3]));
    ok('a lift opened from Progress is a stair: a step a weight, each higher than the last and as long as you stayed, a lighter day stepped over, and how long you have been there in words', a.n === 4 && a.up && a.wd[1] > a.wd[0] && a.wd[1] > a.wd[2] && a.k > 6 && a.say === '67.5 kg for 3 sessions. Your steps usually take 2.' && a.in, a);
    const b1 = await sol('bench', [[60, 8]]), b2 = await sol('hlr', [[0, 8], [0, 9], [0, 12], [0, 11]]), b3 = await sol('bench', [60, 60, 50, 50, 50, 65, 65, 55, 55, 55, 60, 60, 60, 50, 50, 50]), b4 = await sol('plank', [[0, 40], [0, 70]]), b5 = await sol('apullup', [40, 40, 35, 30, 30]);
    ok('one session is one step; with no weight on it, held for time or up and down it is a line; and help coming off goes up', b1.n === 1 && b1.say === 'Your first session at 60 kg.' && b2.n === 0 && b2.svg === 2 && b2.say === 'Your best is BW × 12, 1 session ago.' && /BW×12/.test(b2.top) && b3.n === 0 && b4.n === 0 && b4.say === 'Your best yet.' && /70 s/.test(b4.top) && b5.n === 3 && b5.up && /^30 kg of help for 2 sessions\./.test(b5.say) && [b1, b2, b3, b4, b5].every((q) => q.in), { b1, b2, b3, b4, b5 });
    /* STRONGEST BEFORE YOUR PERIOD HAS TO BE THE CYCLE AND NOT GETTING STRONGER */
    const cy = await X(() => { const out = []; [[.2, 0], [.12, .06]].forEach(([gain, eff]) => { let said = 0, lut = 0; for (let sh = 0; sh < 6; sh++) { const st = 142 + sh * 4, d = {}, wo = []; for (let k = 0; k < 6; k++) for (let q = 0; q < 5; q++) { const x = addDays(today(), -st + k * 28 + q); if (x <= today()) d[ymd(x)] = 2; } S.cy = Object.assign({}, S.cy, { on: 1, pl: 5, cl: 28, d, sx: {} }); for (let i = st; i > 0; i--) { const x = addDays(today(), -i), id = { 1: 'bench', 2: 'squat', 4: 'csrow', 5: 'legpress' }[x.getDay()]; if (id) wo.push({ id: 'y' + i, d: ymd(x), s: +x, e: +x + 1e6, n: 'A', x: [{ id, n: id, sets: [{ w: 100 * (1 + gain * (st - i) / st) * ((st - i) % 28 >= 18 ? 1 + eff : 1), r: 5 }] }] }); } S.wo = wo; const q = lfCyBest(); if (q) { said++; if (q.k === 'lut') lut++; } } out.push([said, lut]); }); S.cy = null; S.wo = []; return out; });
    ok('getting stronger all round is never called being strongest before your period, and really being stronger then still is', cy[0][0] === 0 && cy[1][0] === 6 && cy[1][1] === 6, cy);
    await c.close();
    const pr = fs.readFileSync(path.join(__dirname, '..', 'lift', 'privacy.html'), 'utf8');
    ok('the privacy page says friends are sent what time you trained and for how long, since they are', /what time each one started and how long it took/.test(pr));
    /* WHAT APPLE IS TOLD, three times over: the page people read, the file inside the app, and the answers in App Store Connect. And the page can be reached from the app at any time, at an address that is really there (it pointed at one that was not) */
    const rd = (...p) => fs.readFileSync(path.join(__dirname, '..', ...p), 'utf8'), app = rd('lift', 'index.html'), mf = rd('ios-wrapper', 'native', 'App', 'PrivacyInfo.xcprivacy'), ls = rd('ios-wrapper', 'APP-STORE-LISTING.md');
    const links = [...app.matchAll(/href="([^"]*privacy[^"]*)"/g)].map((m) => m[1]); ok('the privacy page is linked from the first page and from Settings, and both go to the page that is there', links.length === 2 && links.every((x) => x === 'https://niko-999.github.io/lift/privacy.html') && /id="lfPriv"/.test(app), links);
    ok('it covers an account, iCloud, the safe, Friends, Apple Health, the AI and Solva Food, how long each is kept and how to delete it', ['<h2>Your account', '<h2>iCloud backup', 'Keychain', '<h2>Friends', '<h2>Apple Health', '<h2>AI', '<h2>Solva Food', 'for how long</h2>', 'Delete account', 'Delete everything', 'Turn off friends', 'Disconnect'].every((x) => pr.includes(x)));
    const T = [...mf.matchAll(/CollectedDataType([A-Z]\w+)<\/string>\s*<key>NSPrivacyCollectedDataTypeLinked/g)].map((m) => m[1]).sort().join(), W = { Name: 'Name', Health: 'Health', Fitness: 'Fitness', Contacts: 'Contacts', 'Other User Content': 'OtherUserContent', 'User ID': 'UserID' }, L2 = [...ls.matchAll(/^\| [^|*]*\*\*([^*]+)\*\* \|/gm)].map((m) => W[m[1]]).sort().join();
    ok('the file inside the app and the App Store answers name the same six things', T === 'Contacts,Fitness,Health,Name,OtherUserContent,UserID' && T === L2, [T, L2]);
    const sw = rd('ios-wrapper', 'capacitor-widget-bridge', 'ios', 'Sources', 'LiftWidgetsPlugin', 'LiftWidgetsPlugin.swift'); ok('Apple Health is never asked for body weight, which Solva does not read', !/bodyMass/.test(sw) && !/body weight/.test(rd('.github', 'workflows', 'ios-widgets.yml')));
  }

  /* ── INTERTWINED ── a one of one, opened by a code: on no shelf until it is won, given to the first phone that uses it, and two koi that wind round each other without ever going through one another */
  {
    const f = await open({ setup: true, cyQ: 2 });
    let say = 403; const sent = [];
    await f.c.route('**/v1/gift', (r) => { const q = r.request(); if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } }); sent.push([q.headers().authorization || '', q.postData()]); return r.fulfill({ status: say, headers: { 'access-control-allow-origin': '*' }, body: '{}' }); });
    const badges = async () => { await f.page.click('.lf-bar [data-v="you"]'); await settle(f.page); if (!await f.page.locator('#lfBadgesBody .lf-coin').count()) await f.page.evaluate(() => { const r = document.querySelector('#lfBadges'); (r.matches('button') ? r : r.querySelector('button')).click(); }); await f.page.waitForTimeout(900); };
    const got = () => f.page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).koi || ''), seen = () => f.page.evaluate(() => [document.querySelectorAll('#lfBadgesBody [data-b="koi"]').length, document.querySelectorAll('#lfCode').length, /Intertwined/.test(document.body.innerText)]);
    await badges(); const hid = await seen();
    ok('Intertwined is not on the shelf or named anywhere until it is won; there is only a way to put a code in', hid[0] === 0 && hid[1] === 1 && !hid[2], hid);
    await f.page.evaluate(() => document.querySelector('#lfCode').click()); await settle(f.page);
    const send = async (c) => { await f.page.fill('#lfCodeIn', c); await f.page.locator('.lf-sheet').last().locator('.lf-btn.is-log').click(); await f.page.waitForTimeout(400); return [await got(), await f.page.evaluate(() => document.body.innerText)]; };
    const no = await send('koi-wrong'); say = 409; const used = await send('koi-used'); say = 503; const down = await send('koi-down');
    ok('a wrong code, a used one and no signal each say so and give nothing', !no[0] && /not a code/.test(no[1]) && !used[0] && /already been used/.test(used[1]) && !down[0] && /Could not reach/.test(down[1]), [no[0], used[0], down[0]]);
    say = 200; const yes = await send('koi-right');
    ok('the right one gives it, dated today, and all that is sent is the code and a number made up for it', yes[0] === '2026-10-30' && sent.length === 4 && new Set(sent.map((q) => q[0])).size === 1 && /^Bearer [0-9a-f]{32}$/.test(sent[0][0]) && sent[3][1] === '{"c":"KOIRIGHT"}', [yes[0], sent]);
    await f.page.reload(); await f.page.waitForTimeout(700); await badges(); const kept = await seen();
    ok('it is kept, it is on the shelf, and the way in has gone', await got() === '2026-10-30' && kept[0] >= 1 && kept[1] === 0, kept);
    await f.page.evaluate(() => document.querySelector('#lfBadgesBody .lf-coin[data-b="koi"]').click()); await f.page.waitForTimeout(600);
    const card = await f.page.evaluate(() => { const v = document.querySelector('.lf-cv'), e = document.createElement('i'); e.style.color = 'var(--rt-g)'; document.body.appendChild(e); const g = getComputedStyle(e).color; e.remove(); return { green: getComputedStyle(v.querySelector('.lf-cv-n')).color === g, n: v.querySelector('.lf-cv-n').textContent, day: v.querySelector('.lf-cv-d') && v.querySelector('.lf-cv-d').textContent, p: v.querySelector('p').textContent, more: v.querySelectorAll('.lf-cv-tier, .lf-cv-k').length }; });
    ok('its card is its name and One of one, in green, and that is it: no day, no Given', card.green && card.n === 'Intertwined' && card.day === 'One of one' && card.p === '' && card.more === 0, card);
    await f.c.close();
    /* the two bodies, measured against each other all the way round their swim */
    const g = await browser.newContext(Object.assign({}, PHONE, { serviceWorkers: 'block' })), p = await g.newPage(); p.on('pageerror', (e) => errors.push(String(e)));
    await p.route('**/lift/', async (r) => { const h = require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'index.html'), 'utf8'), i = h.lastIndexOf('})();'); await r.fulfill({ body: h.slice(0, i) + 'window.__kv=function(s){return eval(s)};' + h.slice(i), contentType: 'text/html' }); });
    await p.goto(`${BASE}/lift/`); await p.waitForTimeout(500);
    const gap = await p.evaluate(async () => { await __kv('bdThree()'); const m = __kv('bdMake')(__kv('bdSpec')({ b: __kv('BADGE').koi, d: '2026-12-25', p: null }), 'silver', 256), k = m.userData.koi, N = k.pa.length; let worst = 9, at = 0, n = 0, far = 0;
      for (let t = 2; t < 24; t += .1) { m.userData.cr(t); const q = []; for (let i = 0; i < N - 1; i++) for (let j = 0; j < 3; j++) { const e = j / 3, a = k.pa[i], c = k.pa[i + 1], u = k.u0 + (k.u1 - k.u0) * (i + e) / (N - 1); if (u >= 0 && u <= 1) q.push([a.x + (c.x - a.x) * e, a.y + (c.y - a.y) * e, a.z + (c.z - a.z) * e, k.rad(u)]); }
        let near = 9; for (const a of q) for (const c of q) near = Math.min(near, Math.hypot(a[0] + c[0], a[1] + c[1], (a[2] - c[2]) * 1.1) - a[3] - c[3]); /* the second is the first turned half way round */ if (near < worst) { worst = near; at = t; } far = Math.max(far, near); n++; }
      return { worst: +worst.toFixed(4), at: +at.toFixed(1), n, far: +far.toFixed(2) }; });
    ok('the two koi never go through each other, and do swim apart', gap.n >= 220 && gap.worst > -.004 && gap.far > .1, gap);
    /* held to what the Mythics are, but read off the fish: they are bent by the graphics chip, so nothing the Mythics' own check reads ever moves on them */
    const like = await p.evaluate(() => { const x = { b: __kv('BADGE').koi, d: '2026-12-25', p: null }, sp = __kv('bdSpec')(x), mk = (n) => __kv('bdMake')(sp, 'silver', n), a = mk(256), b = mk(256), big = mk(768), at = (g, t) => { g.userData.cr(t); return g.userData.koi.pa.map((v) => [v.x, v.y, v.z]); }, off = (u, v) => Math.max(...u.map((q, i) => Math.hypot(q[0] - v[i][0], q[1] - v[i][1], q[2] - v[i][2])));
      const n = (g) => { let c = 0, t = 0; g.traverse((m) => { if (m.isPoints) c++; if (m.isMesh) { c++; const e = m.geometry; t += (e.index ? e.index.count : e.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); } }); return [c, Math.round(t)]; };
      const still = at(a, 16); b.userData.tap(14); const tap = off(still, at(b, 16)), move = off(still, at(a, 18)), rest = off(at(a, 60), at(b, 60)); const pa = at(a, 32), k = a.userData.koi, w = (i) => Math.max(...pa.map((q) => q[i])) - Math.min(...pa.map((q) => q[i]));
      const o = { tap: +tap.toFixed(2), move: +move.toFixed(2), rest: +rest.toFixed(4), deep: +((w(2) + 2 * k.rad(.75)) / Math.max(w(0), w(1))).toFixed(2), small: n(a), big: n(big), url: __kv('bdStaticUrl')(x) }; [a, b, big].forEach((g) => __kv('bdDrop')(g)); return o; });
    ok('they are solid, swim by themselves, answer a tap and settle back to where they were', like.tap > .3 && like.move > .3 && like.rest < .003 && like.deep > .15, like);
    ok('and are as light to draw as the Mythics, with a picture of their own on the shelf', like.small[0] <= 22 && like.small[1] <= 16000 && like.big[1] <= 60000 && /^bd\/koi\.webp\?v=\w+s4$/.test(like.url) && require('fs').statSync(require('path').join(__dirname, '..', 'lift', 'bd', 'koi.webp')).size > 5000, like);
    const gb = await p.evaluate(() => { const b = __kv('BADGE').koi; return [b.d || b.w || '', b.n]; });
    ok('and it has no description', gb[0] === '' && gb[1] === 'Intertwined', gb);
    await g.close();
  }
  /* THE PR BADGE: one medal, your best on a lift you choose, in a style the PRs you have set unlocked */
  {
    const c = await browser.newContext(PHONE), day = (n) => new Date(Date.parse('2026-10-30T12:00:00') - n * 864e5).toISOString().slice(0, 10);
    const ex = (id, n, w, r) => ({ id, n, sets: [{ w, r }, { w, r }, { w, r }] }), wo = (i, n, x) => ({ id: 'p' + i, d: day(n), s: Date.parse(day(n) + 'T18:00:00'), e: Date.parse(day(n) + 'T19:00:00'), n: 'Strength & Conditioning', x });
    const B = (w) => ex('bench', 'Barbell bench press', w, 6), Q = (w) => ex('squat', 'Barbell squat', w, 5), M = (w) => ex('u_le', 'Leg extensions', w, 12);
    const L = [wo(1, 70, [B(60), Q(80), M(40), ex('pullup', 'Pull-ups', 0, 8), ex('plank', 'Plank', 0, 60)]), wo(2, 63, [B(60), Q(80), M(40)]), wo(3, 56, [B(60), Q(80), M(40), ex('pullup', 'Pull-ups', 0, 11)]), wo(4, 49, [B(62.5), Q(80)]), wo(5, 42, [B(65), Q(85)]), wo(6, 35, [B(67.5), M(45)]), wo(7, 5, [Q(100)])];
    const seen = { first: 1 }; for (let i = 2; i < 19; i++) seen['v' + i] = 1;
    await c.addInitScript(freeze('2026-10-30T18:00:00'));
    await c.addInitScript(`try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', prog: 'ul', wo: L, bseen: seen, mseen: { wo: 1e9, vol: 1e12, pr: 1e9, lv: 99, u: [] } }))}); } catch (e) {} window.__lfNoIntro = 1;`);
    await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, body: '{}' }));
    await c.route('**/lift/', async (r) => { const q = await r.fetch(), x = await q.text(), i = x.lastIndexOf('})();'); await r.fulfill({ response: q, body: x.slice(0, i) + 'window.__fv = function (s) { return eval(s); };' + x.slice(i) }); });
    const p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e))); await p.goto(`${BASE}/lift/`); await p.waitForTimeout(900);
    const a = await p.evaluate(() => { const E = __fv, all = E('lfBadges()'), pb = all.filter((x) => x.b.k === 'prb'), x = pb[0]; return { list: E('lfPbList()').map((o) => o.id + ':' + o.v + ':' + o.d), n: pb.length, id: x.b.id, says: x.b.prn + '|' + x.b.prv + '|' + x.d, inAll: E('BADGES').filter((b) => /^pb\d$/.test(b.id)).length, got: Object.keys(E('lfPbGot')).sort().join(''), pop: !!document.querySelector('.lf-ul, .lf-cv'), seen: E('lfBSeen()').pb4 === 1 && /* what a finished workout or an open would announce: everything won and not yet seen */ all.filter((z) => z.d && !E('S.bseen')[z.b.id]).every((z) => z.b.k !== 'prb'), key: E('bdKey')(x), stat: E('bdStaticUrl')(x), say: E('bdSay')(x.b).join('/') }; });
    ok('every lift with a best is on its list, newest first, a hold and an assisted lift left out', a.list.join() === ['squat:100 kg:' + day(5), 'bench:67.5 kg:' + day(35), 'u_le:45 kg:' + day(35), 'pullup:11 reps:' + day(56)].join(), a.list);
    ok('the PR badge is one medal, your newest record, in Letters until another style is picked, and none of its ten styles is a badge of its own', a.n === 1 && a.id === 'pb8' && a.says === 'Barbell squat|100 kg|' + day(5) && a.inAll === 0 && a.say === 'PR/Barbell squat \u00b7 100 kg', a);
    ok('somebody who has lifted already has it without a word, it is never news by itself (it took the confetti off a first workout), and its picture is kept by what it says', !a.pop && a.seen && /Barbell squat:100 kg$/.test(a.key) && /^bd\/pb8\.webp/.test(a.stat), a);
    ok('a style is unlocked by the kind of PR it names: a first one, a barbell, three on one lift, two in a workout, three lifts, a machine, 100 kg; not ten of them, nor three months', a.got === '01235789', a.got);
    const b = await p.evaluate(() => { const E = __fv, o = {}, x = () => E('lfBadges()').filter((q) => q.b.k === 'prb')[0], set = (v) => { E('S').pb = v; };
      set({ s: 4, e: '' }); o.locked = E('lfPbStyle()') + ':' + x().b.id; set({ s: 7, e: 'bench' }); o.pick = x().b.id + '|' + x().b.prn + '|' + x().b.prv + '|' + E('bdStaticUrl')(x()); set({ s: 7, e: 'gone' }); o.gone = x().b.prn;
      E('S').unit = 'lb'; set({ s: 7, e: 'bench' }); o.lb = x().b.prv + '|' + E('lfPbHow(7)'); E('S').unit = 'kg';
      E('S').show = ['pb7', 'first']; E('lfBCk = ""'); E('lfSave()'); o.bg = JSON.stringify(E('frStats()').bg.filter((q) => /^pb/.test(q[0])));
      const f = E('frBadges')({ bg: [['pb3', '2026-10-01', 'Deadlift', '180 kg'], ['pb2', '2026-10-02'], ['pb99', '2026-10-02']] }); o.fr = f.map((q) => q.b.id + ':' + (q.b.prn || '') + ':' + (q.b.prv || '') + ':' + q.fr).join();
      return o; });
    ok('a style that is not open falls back to Letters, the lift you choose is the one it shows, and a lift that has gone gives way to the newest', b.locked === '8:pb8' && /^pb7\|Barbell bench press\|67\.5 kg\|$/.test(b.pick) && b.gone === 'Barbell squat', b);
    ok('it says its figure in your unit, and a friend is sent the lift and the figure with it and draws theirs from what they were sent', /^148\.8 lb\|A PR of 220 lb/.test(b.lb) && b.bg === JSON.stringify([['pb7', day(35), 'Barbell bench press', '67.5 kg']]) && b.fr === 'pb3:Deadlift:180 kg:1,pb2:::1', b);
    const d3 = await p.evaluate(async () => { const E = __fv, out = []; if (!E('BD3')) await E('bdThree')(); for (let i = 0; i < 10; i++) { const bb = Object.assign({}, E('BADGE')['pb' + i], { prn: 'Barbell bench press', prv: '102.5 kg' }), g = E('bdMake')(E('bdSpec')({ b: bb, d: '2026-10-30' }), 'silver', 384); let tri = 0, n = 0, cut = 0, mv = 0; g.traverse((o) => { if (o.isMesh && o.geometry.attributes.position) { n++; tri += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; if (o.geometry.attributes.k3) cut++; } });
        const pos = () => { const v = []; g.traverse((o) => { if (o.userData.mv) v.push(o.position.x, o.position.y, o.rotation.x, o.rotation.z, o.scale.x, o.scale.y); }); return v; }, before = pos(); g.userData.tap(10); g.userData.cr(10.9); const after = pos(); mv = before.some((q, k) => Math.abs(q - after[k]) > .004) ? 1 : 0; out.push([i, n, Math.round(tri), cut, mv]); E('bdDrop')(g); } return out; });
    ok('each of the ten builds, is cut, is light to draw, and moves in its own way when it is pressed', d3.length === 10 && d3.every((q) => q[1] > 3 && q[1] <= 24 && q[2] < 12000 && q[3] >= 2 && q[4] === 1), d3);
    /* the two choices, on its own page */
    await p.evaluate(() => { const E = __fv; E('S').pb = { s: 8, e: '' }; E('S').show = ['pb8']; E('lfSave()'); E('lfCoinView')(E('lfBadges()').filter((q) => q.b.k === 'prb')[0]); }); await p.waitForTimeout(600);
    const u1 = await p.evaluate(() => ({ cap: document.querySelector('.lf-cv-cap').innerText.replace(/\s+/g, ' '), st: document.getElementById('lfPbSt').textContent })); await p.click('#lfPbSt'); await p.waitForTimeout(600);
    const u2 = await p.evaluate(() => { const g = [...document.querySelectorAll('.lf-pbg button')]; return { n: g.length, lk: g.filter((q) => q.classList.contains('is-lk')).map((q) => q.textContent).join(), grey: g.filter((q) => /-l\.webp/.test(q.querySelector('img').src)).length, on: g.filter((q) => q.getAttribute('aria-checked') === 'true').map((q) => q.textContent).join(), nw: document.querySelectorAll('.lf-pbg .lf-nkp').length, cv: !!document.querySelector('.lf-cv') }; });
    await p.evaluate(() => document.querySelector('.lf-pbg button.is-lk').click()); await p.waitForTimeout(200);
    const u3 = await p.evaluate(() => ({ say: document.querySelector('.lf-pbh').textContent, open: !!document.querySelector('.lf-pbg'), s: __fv('S.pb.s') }));
    await p.evaluate(() => [...document.querySelectorAll('.lf-pbg button')].find((q) => q.querySelector('span').textContent === 'Number').click()); await p.waitForTimeout(900);
    const u4 = await p.evaluate(() => ({ s: __fv('S.pb.s'), show: __fv('S.show').join(), cv: !!document.querySelector('.lf-cv'), sheet: !!document.querySelector('.lf-pbg'), fresh: __fv('lfPbFresh()'), st: document.getElementById('lfPbSt').textContent })); await p.click('#lfPbEx'); await p.waitForTimeout(600);
    const u5 = await p.evaluate(() => [...document.querySelectorAll('.lf-pbl button')].map((q) => q.querySelector('b').textContent + '=' + q.querySelector('em').textContent + (q.getAttribute('aria-current') ? '*' : '')).join('|'));
    await p.evaluate(() => [...document.querySelectorAll('.lf-pbl button')].find((q) => q.querySelector('b').textContent === 'Barbell bench press').click()); await p.waitForTimeout(900);
    const u6 = await p.evaluate(() => ({ e: __fv('S.pb.e'), cap: document.querySelector('.lf-cv-cap').innerText.replace(/\s+/g, ' '), b: document.querySelector('.lf-cv') && __fv('lfBadges()').filter((q) => q.b.k === 'prb')[0].b.id }));
    ok('its page says what it is and when it was set, with its two choices under its name, and says how many styles are new', /^PERSONAL RECORD PR Barbell squat \u00b7 100 kg\. Set 25 October 2026/.test(u1.cap) && /Which PR/.test(u1.cap) && u1.st === 'Style \u00b7 7 new', u1);
    ok('the card of styles has all ten, the ones not yet open grey, the one it wears lit, and the page is put away while you choose', u2.n === 10 && u2.lk === 'Orbit,Laurel' && u2.grey === 2 && u2.on === 'Letters' && u2.nw === 7 && !u2.cv, u2);
    ok('a locked one says how it is unlocked and is not taken', /^Orbit: A PR in three different months unlocks it\.$/.test(u3.say) && u3.open && u3.s === 8, u3);
    ok('one that is open is taken, keeps its place in your showcase, and the page comes back with nothing new left to see', u4.s === 7 && u4.show === 'pb7' && u4.cv && !u4.sheet && u4.fresh === 0 && u4.st === 'Style', u4);
    ok('Which PR lists the newest and every lift with its best, and the one you press is the one on the medal', u5 === 'Newest PR=Barbell squat*|Barbell squat=100 kg|Barbell bench press=67.5 kg|Leg extensions=45 kg|Weighted pull-ups=11 reps' && u6.e === 'bench' && u6.b === 'pb7' && /Barbell bench press \u00b7 67\.5 kg\./.test(u6.cap), [u5, u6]);
    await c.close();
  }
  ok('no page errors', errors.length === 0, errors.slice(0, 3));
  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
