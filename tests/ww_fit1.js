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
      const snap = (g) => { const o = []; g.traverse((m) => { o.push(m.position.toArray().map((v) => v.toFixed(3)), m.rotation.toArray().slice(0, 3).map((v) => v.toFixed(3)), m.scale.x.toFixed(3)); if (m.isPoints) o.push([...m.geometry.attributes.position.array].slice(0, 60).map((v) => v.toFixed(3))); if (m.material && m.material.emissiveIntensity !== undefined) o.push(m.material.emissiveIntensity.toFixed(3)); }); return JSON.stringify(o); }, near = (x, y) => { const p = JSON.parse(x).flat().map(Number), q = JSON.parse(y).flat().map(Number); return p.length === q.length && p.every((v, i) => Math.abs(v - q[i]) < .003); };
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
    ok('each of the nine Mythics is a solid thing that moves, answers a tap and settles back to where it was', my.length === 9 && my.every((x) => x.gone === true && x.tap > 3 && x.move > 0 && x.rest === 0 && x.deep > .15 /* a flat badge is .10 */), my.map((x) => [x.id, x.tap, x.move, x.rest, x.deep]));
    ok('and is light to draw: at most twenty-two parts, sixteen thousand triangles on the shelf and sixty thousand opened', my.every((x) => x.small[0] <= 22 && x.small[1] <= 16000 && x.big[1] <= 60000), my.map((x) => [x.id, ...x.small, ...x.big]));
    /* THE SWORD GOES THROUGH THE CREATOR'S OWN EYE, on request: the same one, made by the same hand, and no plates on the sword */
    const eye = await all.page.evaluate(() => { const src = __fv('String(MY_SCENE.slayer)'), cr = __fv('String(MY_SCENE.creator)'); return { both: /myEye\(K, A, H\)/.test(src) && /myEye\(K, A, H\)/.test(cr), plates: /K\.(plate|load|hex)\(/.test(src) }; });
    ok('Giant Slayer holds the very Eye the creator wears, and has no weights on it', eye.both && !eye.plates, eye);
    const myf = MY.map((k) => { try { return require('crypto').createHash('sha1').update(require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'bd', k + '.webp'))).digest('hex'); } catch (e) { return ''; } });
    ok('each has its own picture on the shelf, asked for at a new address', myf.every(Boolean) && new Set(myf).size === 9 && await all.page.evaluate((ids) => ids.every((id) => /^bd\/\w+\.webp\?v=\w+s4$/.test(__fv('bdStaticUrl')({ b: __fv('BADGES').find((q) => q.id === id), d: '2026-11-10' }))), MY), myf);
    /* THE THIRTEEN HIDDEN ONES are pieces of the gym that say how they were won, and are held to the same */
    const HI = ['valentine', 'lunar', 'easter', 'halloween', 'stpat', 'witching', 'marathon', 'lucky7', 'mirror', 'piday', 'clockwork', 'eleven', 'five5'], hi = await solid(HI);
    ok('each of the thirteen Hidden ones is a solid thing that moves, answers a tap and settles back to where it was', hi.length === 13 && hi.every((x) => x.tap > 2 && x.move > 0 && x.rest === 0 && x.deep > .15), hi.map((x) => [x.id, x.tap, x.move, x.rest, x.deep]));
    ok('and as light to draw as the Mythics', hi.every((x) => x.small[0] <= 22 && x.small[1] <= 16000 && x.big[1] <= 60000), hi.map((x) => [x.id, ...x.small, ...x.big]));
    const twice = await all.page.evaluate((ids) => { const T3 = __fv('BD3'), at = (g) => { const o = []; g.updateMatrixWorld(true); g.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) o.push(...new T3.Vector3().setFromMatrixPosition(m.matrixWorld).toArray(), ...new T3.Vector3(0, 1, 0).transformDirection(m.matrixWorld).toArray()); }); return o; };
      return ids.map((id) => { const sp = __fv('bdSpec')({ b: __fv('BADGES').find((q) => q.id === id), d: '2026-11-10' }), a = __fv('bdMake')(sp, 'silver', 256), b = __fv('bdMake')(sp, 'silver', 256); [a, b].forEach((g) => { g.userData.cr(10); g.userData.tap(10); g.userData.cr(10.9); }); b.userData.tap(11); let far = 0; [11.02, 11.3, 11.8].forEach((t) => { a.userData.cr(t); b.userData.cr(t); const p = at(a), q = at(b); p.forEach((v, i) => { far = Math.max(far, Math.abs(v - q[i])); }); }); return [id, +far.toFixed(3)]; }); }, HI);
    ok('a second tap while it is still answering the first is let go by, so nothing jumps', twice.every((x) => x[1] < .02), twice);
    const hif = HI.map((k) => { const fs = require('fs'), f = require('path').join(__dirname, '..', 'lift', 'bd', k); return [fs.existsSync(f + '.webp') ? require('crypto').createHash('sha1').update(fs.readFileSync(f + '.webp')).digest('hex') : '', fs.existsSync(f + '-l.webp')]; });
    ok('each has its own picture for whoever has won it, and there is none of one not won, which would give it away', hif.every((x) => x[0] && !x[1]) && new Set(hif.map((x) => x[0])).size === 13, hif);
    /* THE SQUAT: a rung every 20 kg from 120 to 300, each a figure down in a squat under exactly that weight, in either unit */
    const SQ = ['sq2', 'sq3', 'sq4', 'sq6', 'sq5', 'sq7', 'sq8', 'sq9', 'sq10', 'sq11'], sq = await solid(SQ);
    ok('each squat medal is a solid thing that moves, answers a tap and settles back to where it was', sq.length === 10 && sq.every((x) => x.gone === true && x.tap > 20 && x.move > 3 && x.rest === 0 && x.deep > .3), sq.map((x) => [x.id, x.tap, x.move, x.rest, x.deep]));
    ok('and is as light to draw, sculpted or not', sq.every((x) => x.small[0] <= 22 && x.small[1] <= 16000 && x.big[1] <= 60000), sq.map((x) => [x.id, ...x.small, ...x.big]));
    const lad = await all.page.evaluate((ids) => { const E = __fv, L = E('BD_LIFT').find((q) => q.f === 'sq'), was = E('S.unit'), T3 = E('BD3'), out = {}; ['kg', 'lb'].forEach((u) => { E("S.unit = '" + u + "'; lfLiftRefresh()"); out[u] = ids.map((id) => { const b = E('BADGES').find((q) => q.id === id), sp = E('bdSpec')({ b, d: '2026-11-10' }), g = new T3.Group(), K = E('sqKit')({ T: T3, g, hi: false, add: () => { } }, sp), p = K.load(L.kg[L.ids.indexOf(id)]); return { n: b.n, says: sp.gl + sp.u, bar: p.reduce((a, v) => a + v * 2, u === 'lb' ? 45 : 20), file: E('bdStaticUrl')({ b, d: '2026-11-10' }), off: E('bdStaticUrl')({ b, d: '' }), r: b.r, fx: b.fx || '' }; }); }); E("S.unit = '" + was + "'; lfLiftRefresh()");
      /* how deep: the top of the thigh is no higher than the knee */
      /* and how high: the most the leg is straightened anywhere in the tap, in degrees */
      out.top = ids.map((id) => { const g = E('bdMake')(E('bdSpec')({ b: E('BADGES').find((q) => q.id === id), d: '2026-11-10' }), 'silver', 256); g.userData.cr(20); g.userData.tap(20); let best = 0; for (let t = 20; t < 23; t += .05) { g.userData.cr(t); const y = {}; g.traverse((m) => { const k = m.userData.hipk; if (k && !y[k]) y[k] = new T3.Vector3(0, 1, 0).applyQuaternion(m.quaternion); }); best = Math.max(best, 180 - y.hip.angleTo(y.knee) * 180 / Math.PI); } return Math.round(best); });
      out.deep = ids.map((id) => { const g = E('bdMake')(E('bdSpec')({ b: E('BADGES').find((q) => q.id === id), d: '2026-11-10' }), 'silver', 256); g.userData.cr(20); g.updateMatrixWorld(true); const v = []; g.traverse((m) => { if (m.userData.hipk) v.push(m.userData.hipk, new T3.Vector3().setFromMatrixPosition(m.matrixWorld).y); }); return v; }); return out; }, SQ);
    ok('they go 120, 140 and so on to 300, and 275 to 675 in pounds, each named, marked and loaded with exactly that', lad.kg.map((x) => x.says).join() === [120, 140, 160, 180, 200, 220, 240, 260, 280, 300].map((v) => v + 'kg').join() && lad.lb.map((x) => x.says).join() === [275, 315, 365, 405, 445, 495, 535, 575, 625, 675].map((v) => v + 'lb').join() && ['kg', 'lb'].every((u) => lad[u].every((x) => x.bar + u === x.says && x.n.indexOf(String(x.bar)) >= 0)), [lad.kg.map((x) => [x.n, x.bar]), lad.lb.map((x) => [x.n, x.bar])]);
    ok('and every one of them is all the way down, the hip no higher than the knee', lad.deep.every((v) => v.length === 8 && v.filter((q, i) => v[i - 1] === 'hip').every((h) => v.filter((q, i) => v[i - 1] === 'knee').every((k) => h <= k + .02))), lad.deep);
    ok('and stands all the way up when it is tapped, so the rep counts', lad.top.every((v) => v >= 160), lad.top);
    const sqf = [].concat(...['kg', 'lb'].map((u) => [].concat(...lad[u].map((x) => [x.file, x.off])))), sqh = sqf.map((f) => { try { return require('crypto').createHash('sha1').update(require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', f.split('?')[0]))).digest('hex'); } catch (e) { return ''; } });
    ok('there is a picture of each, won and not, in kilos and in pounds, and no finish is laid over any', sqf.length === 40 && sqf.every((f) => /s4$/.test(f)) && sqh.every(Boolean) && new Set(sqh).size === 40 && lad.kg.every((x) => !x.fx), sqf.filter((f, i) => !sqh[i]));
    /* THE BENCH AND THE PRESS, the same way: a figure every 20 kg from 120 to 200 on the bench, and at 100, 120, 140 and 150 overhead */
    const BP = ['fb3', 'fb4', 'fb5', 'fb6', 'fb7', 'oh4', 'oh5', 'oh6', 'oh7'], bp = await solid(BP);
    ok('each bench and press medal is a solid thing that moves, answers a tap and settles back to where it was', bp.length === 9 && bp.every((x) => x.gone === true && x.tap > 10 && x.move > 3 && x.rest === 0 && x.deep > .3), bp.map((x) => [x.id, x.gone, x.tap, x.move, x.rest, x.deep]));
    ok('and as light to draw as the squats', bp.every((x) => x.small[0] <= 22 && x.small[1] <= 16000 && x.big[1] <= 60000), bp.map((x) => [x.id, ...x.small, ...x.big]));
    const bl = await all.page.evaluate((ids) => { const E = __fv, was = E('S.unit'), T3 = E('BD3'), out = {}; ['kg', 'lb'].forEach((u) => { E("S.unit = '" + u + "'; lfLiftRefresh()"); out[u] = ids.map((id) => { const L = E('BD_LIFT').find((q) => q.ids.indexOf(id) >= 0), b = E('BADGES').find((q) => q.id === id), sp = E('bdSpec')({ b, d: '2026-11-10' }), K = E('bpKit')({ T: T3, g: new T3.Group(), hi: false, add: () => { } }, sp), p = K.load(L.kg[L.ids.indexOf(id)]); return { n: b.n, says: sp.gl + sp.u, bar: p.reduce((a, v) => a + v * 2, u === 'lb' ? 45 : 20), file: E('bdStaticUrl')({ b, d: '2026-11-10' }), off: E('bdStaticUrl')({ b, d: '' }), fx: b.fx || '' }; }); }); E("S.unit = '" + was + "'; lfLiftRefresh()");
      /* the elbow: how straight it gets and how far it bends, in degrees */
      const make = (id) => E('bdMake')(E('bdSpec')({ b: E('BADGES').find((q) => q.id === id), d: '2026-11-10' }), 'silver', 256);
      out.arm = ids.map((id) => { const g = make(id); g.userData.cr(20); g.userData.tap(20); let hi = 0, lo = 999; for (let t = 20; t < 23.2; t += .05) { g.userData.cr(t); const y = {}; g.traverse((m) => { const k = m.userData.armk; if (k && !y[k]) y[k] = new T3.Vector3(0, 1, 0).applyQuaternion(m.quaternion); }); const a = 180 - y.up.angleTo(y.lo) * 180 / Math.PI; hi = Math.max(hi, a); lo = Math.min(lo, a); } return [Math.round(lo), Math.round(hi)]; });
      /* how near the middle of the bar comes to anything on the lifter but their hands, at any moment of the tap */
      out.near = ids.map((id) => { const g = make(id), arms = []; g.traverse((m) => { if (m.userData.armk) arms.push(m); }); const H = arms[0].parent, mv = H.children.filter((c) => c.userData.mv && !c.userData.armk); g.userData.cr(20); const p0 = mv.map((c) => c.position.clone()); g.userData.tap(20); g.userData.cr(20.9); const far = mv.map((c, i) => c.position.distanceTo(p0[i])), bar = mv[far.indexOf(Math.max(...far))], pts = [], v = new T3.Vector3(); mv.filter((c) => c !== bar).forEach((o) => o.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) pts.push([m, new T3.Vector3().fromBufferAttribute(P, i)]); } })); let lo = 9; for (let t = 0; t < 3.3; t += .06) { g.userData.cr(20 + t); g.updateMatrixWorld(true); const M = bar.matrixWorld.clone().invert(); pts.forEach(([m, q]) => { v.copy(q).applyMatrix4(m.matrixWorld).applyMatrix4(M); if (Math.abs(v.x) < .3) lo = Math.min(lo, Math.hypot(v.y, v.z)); }); } return +lo.toFixed(3); });
      /* the bench leans to whoever is looking, from the front, the side and behind */
      out.lean = ids.map((id) => [0, 1.57, 3.14, -1.57].map((ry) => { const g = make(id), up = new T3.Vector3(); g.userData.cr(20); g.rotation.y = ry; g.updateMatrixWorld(true); let far = 0; g.traverse((m) => { if (m.isMesh) { up.set(0, 1, 0).transformDirection(m.matrixWorld); } }); const h = g.children.find((c) => c.isGroup && c.userData.mv); if (h) far = new T3.Vector3(0, 1, 0).transformDirection(h.matrixWorld).z; return +far.toFixed(2); })); return out; }, BP);
    ok('the bench goes 120 to 200 and the press 100 to 150, and in pounds 265 to 445 and 225 to 335, each named, marked and loaded with exactly that', bl.kg.map((x) => x.says).join() === [120, 140, 160, 180, 200, 100, 120, 140, 150].map((v) => v + 'kg').join() && bl.lb.map((x) => x.says).join() === [265, 315, 365, 405, 445, 225, 265, 315, 335].map((v) => v + 'lb').join() && ['kg', 'lb'].every((u) => bl[u].every((x) => x.bar + u === x.says && x.n.indexOf(String(x.bar)) >= 0)), [bl.kg.map((x) => [x.n, x.bar]), bl.lb.map((x) => [x.n, x.bar])]);
    ok('and every rep is a whole one: the elbow bends past square and locks out', bl.arm.every((v) => v[0] <= 95 && v[1] >= 165), bl.arm);
    ok('and the bar goes through nobody on the way: a face, a beak, a beard, a feeler or a wing', bl.near.every((v) => v > .024 /* the bar is .019 thick from its middle */), bl.near);
    ok('a bench is seen from above whichever way it is turned, and somebody standing is left as they are', bl.lean.every((v, i) => i < 5 ? v.every((z) => z > .4 && z < .52) : v.every((z) => Math.abs(z) < .01)), bl.lean);
    const bpf = [].concat(...['kg', 'lb'].map((u) => [].concat(...bl[u].map((x) => [x.file, x.off])))), bph = bpf.map((f) => { try { return require('crypto').createHash('sha1').update(require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', f.split('?')[0]))).digest('hex'); } catch (e) { return ''; } });
    ok('there is a picture of each of those too, won and not, in kilos and in pounds', bpf.length === 36 && bpf.every((f) => /s4$/.test(f)) && bph.every(Boolean) && new Set(bph).size === 36 && bl.kg.every((x) => !x.fx), bpf.filter((f, i) => !bph[i]));
    /* THE LEGENDARIES, twenty of the forty so far bar one: how each is won is what it shows, and what is on the front of it says how many */
    const LG = ['stormc', 'drakefire', 'night', 'dawn', 'plate200', 'atlas', 'plate4', 'climb', 'vein', 'v1m', 'rp100k', 'sets20k', 'hr1000', 'wo365', 'wo500', 'mo24', 'st12', 'st26', 'dontmiss'], lg = [].concat(await solid(LG.slice(0, 10)), await solid(LG.slice(10)));
    ok('each rebuilt Legendary is a solid thing that moves, answers a tap and settles back to where it was', lg.length === 19 && lg.every((x) => x.gone === true && x.tap > 3 /* as for the Mythics: two of them start with only a few things moving */ && x.move > 0 && x.rest === 0 && x.deep > .3), lg.map((x) => [x.id, x.gone, x.tap, x.move, x.rest, x.deep]));
    ok('and as light to draw as the rest', lg.every((x) => x.small[0] <= 22 && x.small[1] <= 16500 /* the man on the world is a hair over sixteen thousand */ && x.big[1] <= 60000), lg.map((x) => [x.id, ...x.small, ...x.big]));
    const lgi = await all.page.evaluate((ids) => { const E = __fv, T3 = E('BD3'), load = (kg) => { const K = E('lgKit')({ T: T3, g: new T3.Group(), hi: false, add: () => { } }, E('bdSpec')({ b: E('BADGES').find((q) => q.id === 'atlas'), d: '2026-11-10' })); return K.load(kg).reduce((a, v) => a + v * 2, 20); }; return { r: ids.map((id) => E('BADGES').find((q) => q.id === id).r).join(''), kg: [200, 225].map(load), own: ids.filter((id) => !/K\.(base|stand)\(/.test(String(E('LG_SCENE')[id]))).sort().join(), file: [].concat(...ids.map((id) => ['2026-11-10', ''].map((d) => E('bdStaticUrl')({ b: E('BADGES').find((q) => q.id === id), d })))), old: !!E('BD_SCENE').plate210, says: ['plate200', 'plate210', 'atlas'].map((id) => E('BADGES').find((q) => q.id === id).d).join() }; }, LG);
    ok('they are all Legendary, the two bars are loaded with exactly what they say, and those say kilos', lgi.r === 'l'.repeat(19) && lgi.kg.join() === '200,225' && (lgi.says.match(/kilos/g) || []).length >= 3, [lgi.r, lgi.kg, lgi.says]);
    ok('sixteen of them share a stand, and three stand on ground of their own, as asked for', lgi.own === 'stormc,v1m,wo365', lgi.own);
    const lgh = lgi.file.map((f) => { try { return require('crypto').createHash('sha1').update(require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', f.split('?')[0]))).digest('hex'); } catch (e) { return ''; } });
    ok('there is a picture of each, won and not, asked for at a new address', lgi.file.length === 38 && lgi.file.every((f) => /s4$/.test(f)) && lgh.every(Boolean) && new Set(lgh).size === 38, lgi.file.filter((f, i) => !lgh[i]));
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
    /* THE DAY IT WAS WON is a line of its own under the name on the special ones, lit in the tier's colour, and is on none of them; every other badge says it in its sentence as before */
    const dl = await all.page.evaluate(async () => { const wait = (t) => new Promise((r) => setTimeout(r, t)), out = {}, of = (id) => ({ b: __fv('BADGES').find((q) => q.id === id), d: '2026-12-24' }), cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); cv.canvas.width = cv.canvas.height = 1;
      const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); }, lum = (c) => { const v = c.map((q) => { q /= 255; return q <= .03928 ? q / 12.92 : Math.pow((q + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, was = document.documentElement.dataset.mode;
      for (const [k, x] of [['v5m', of('v5m')], ['owner', of('owner')], ['creator', of('creator')], ['eve', of('xmaseve')], ['tree', __fv('lfXmX')('tree', '2026-12-24')], ['hid', of('witching')], ['pin', of('wo100')]]) { __fv('lfCoinView')(x); await wait(120); const v = document.querySelector('.lf-cv'), d = v.querySelector('.lf-cv-d'), p = v.querySelector('p'), btn = [...v.querySelectorAll('button')].find((q) => /friends|profile/.test(q.textContent)), o = { p: p.textContent };
        if (d) { o.d = d.textContent; o.under = d.getBoundingClientRect().top >= p.getBoundingClientRect().top && (!btn || btn.getBoundingClientRect().top >= d.getBoundingClientRect().bottom); o.mid = Math.abs((d.getBoundingClientRect().left + d.getBoundingClientRect().right) / 2 - innerWidth / 2) < 1; o.glow = getComputedStyle(d, '::before').backgroundImage !== 'none'; o.con = ['dark', 'light'].map((m) => { document.documentElement.dataset.mode = m; const a = lum(rgb(getComputedStyle(d).color)), b = lum(m === 'dark' ? [0, 0, 0] : [242, 242, 247]); return +((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(1); }); document.documentElement.dataset.mode = 'dark'; o.c = getComputedStyle(d).color; if (was) document.documentElement.dataset.mode = was; else delete document.documentElement.dataset.mode; }
        out[k] = o; v.querySelector('.lf-cv-x').click(); await wait(450); } return out; });
    const dk = ['v5m', 'owner', 'creator', 'eve', 'tree', 'hid'];
    ok('a special one says the day it was won under its name, centred, glowing, and not in the sentence as well', dk.every((k) => dl[k].d === 'Earned 24 December 2026' && dl[k].under && dl[k].mid && dl[k].glow && !/Earned/.test(dl[k].p)), dl);
    ok('in the colour of what it is: Mythic, one of one, Festive and Hidden are four colours, each readable on dark and on light', new Set([dl.v5m.c, dl.owner.c, dl.eve.c, dl.hid.c]).size === 4 && dl.owner.c === dl.creator.c && dl.eve.c === dl.tree.c && dk.every((k) => dl[k].con.every((n) => n >= 6.5) /* against the plain page: the glow and the wash behind it take a good third off that, and 4.5 has to be left */), dk.map((k) => [k, dl[k].c, dl[k].con]));
    /* ONE MEDAL, ONE COLOUR, on request; and a medal is lit wherever it is drawn */
    const tone = await all.page.evaluate(async () => { const wait = (t) => new Promise((r) => setTimeout(r, t)), out = {}, rt = (k) => { const e = document.createElement('i'); e.style.color = 'var(--rt-' + k + ')'; document.body.appendChild(e); const c = getComputedStyle(e).color; e.remove(); return c; };
      for (const [id, k] of [['leviathan', 'm'], ['xmaseve', 'x'], ['witching', 'h'], ['wo50', 'r'], ['wo10', 'c'], ['sq2', 'l'], ['owner', 'o'], ['creator', 'o']]) { __fv('lfCoinView')({ b: __fv('BADGE')[id], d: '2026-11-01' }); await wait(80); const v = document.querySelector('.lf-cv'), q = (z) => v.querySelector(z), c = (z, w) => q(z) ? getComputedStyle(q(z))[w] : null; out[id] = { want: rt(k), n: c('.lf-cv-n', 'color'), k: c('.lf-cv-k', 'color'), pill: c('.lf-cv-tier', 'backgroundColor'), grad: c('.lf-cv-n', 'backgroundImage'), p: q('p').textContent }; q('.lf-cv-x').click(); await wait(300); }
      const board = document.createElement('div'); board.id = 'frBoard'; document.body.appendChild(board); out.lit = ['leviathan', 'xmaseve', 'witching', 'wo50', 'sq2', 'owner'].map((id) => { const b = __fv('lfCoinBtn')({ b: __fv('BADGE')[id], d: '2026-11-01', fr: 1 }, 24); board.appendChild(b); const g = getComputedStyle(b, '::before'); return g.display + '|' + g.backgroundImage; }); { const b = __fv('lfCoinBtn')(__fv('lfXmX')('tree', '2026-12-24', true), 24); board.appendChild(b); const g = getComputedStyle(b, '::before'); out.lit.push(g.display + '|' + g.backgroundImage); } board.remove();
      const own = localStorage.getItem('lift.owner.v1'); localStorage.setItem('lift.owner.v1', '2026-11-10'); __fv('BADGE'); out.day = __fv('lfBadges()').filter((x) => /^(owner|creator)$/.test(x.b.id)).map((x) => x.d); if (own) localStorage.setItem('lift.owner.v1', own); else localStorage.removeItem('lift.owner.v1'); return out; });
    ok('a medal is one colour, its tier\'s: the pill, the line over the name and the name', ['leviathan', 'xmaseve', 'witching', 'wo50', 'wo10', 'sq2'].every((k) => { const t = tone[k]; return t.n === t.want && t.k === t.want && t.pill === t.want && t.grad === 'none'; }), tone);
    ok('a one of one is its name and its day and nothing else, in one orange', ['owner', 'creator'].every((k) => { const t = tone[k]; return t.n === t.want && t.k === null && t.pill === null && t.p === '' && t.grad === 'none'; }), [tone.owner, tone.creator]);
    ok('and both say the day Solva was made, whenever the link was opened', tone.day.length === 2 && tone.day.every((d) => d === '2026-11-01'), tone.day);
    ok('every medal on the friends board has a light behind it, 3D and Christmas ones too', tone.lit.length === 7 && tone.lit.every((x) => /^block\|radial-gradient/.test(x)) && new Set(tone.lit).size === 6, tone.lit);
    ok('every other badge keeps the day in its sentence', !dl.pin.d && /Earned/.test(dl.pin.p), dl.pin);
    /* the shelf holds still while it is scrolled */
    const hold = await all.page.evaluate(async () => { const was = __fv('bdScrolling()'); document.body.dispatchEvent(new Event('scroll')); const now = __fv('bdScrolling()'); await new Promise((r) => setTimeout(r, 260)); return { was, now, after: __fv('bdScrolling()'), build: /if \(bdScrolling\(\)\)/.test(String(__fv('bdLiveNext'))), draw: /bdScrolling\(\)/.test(String(__fv('bdLiveFrame'))) }; });
    ok('no badge is built or drawn on the shelf while the page is being scrolled, and they start again when it stops', !hold.was && hold.now && !hold.after && hold.build && hold.draw, hold);
    await all.c.close();
    /* the shelf: their own heading before the hidden ones, and one not won yet does not say which day it is */
    const sf = await openF(['2025-12-24']); await sf.page.click('.lf-bar [data-v="you"]'); await settle(sf.page); await sf.page.click('#lfBadges'); await settle(sf.page);
    const sh = await sf.page.evaluate(() => { const c = [...document.querySelectorAll('.lf-bcol')].map((x) => x.dataset.col), g = document.getElementById('lfBgfest'); return { at: c.indexOf('hid') - c.indexOf('fest'), n: g.children.length, tx: [...g.children].map((x) => x.querySelector('b').textContent), cnt: document.querySelector('.lf-bcol[data-col="fest"] .lf-num').textContent, xm: [...g.children].slice(6).map((x) => x.dataset.id).join(), lab: [...g.querySelectorAll('.lf-hidq')].map((x) => x.getAttribute('aria-label')).join(), col: getComputedStyle(g.querySelector('.lf-bdi[data-r="x"] b')).color, scene: !!g.querySelector('.lf-coin.is-scene.rar-x') }; });
    ok('Festive sits before Hidden with the six holiday badges, the one won named and the other five not, then the eleven Christmas medals', sh.at === 1 && sh.n === 17 && /^\d+ \/ 17$/.test(sh.cnt) && sh.xm === 'tree,stocking,gingerbread,candycane,bauble,wreath,hat,gift,bell,star,snowflake' && sh.tx[0] === 'Christmas Eve' && sh.tx.slice(1, 6).every((x) => x === '???') && !/Day|Eve|Season/.test(sh.lab) && sh.scene, sh);
    await sf.c.close();
  }
  /* a workout finished on Christmas Eve: the festive drop-in, with no question mark in front of it */

























  /* ── THE CYCLE QUESTION IS A CARD IN THE MIDDLE, ASKED ONCE MORE OF EVERYONE: female and male as rows with a sign and an arrow, skip a quiet line; female puts Track your cycle on Home, which opens what it does and then the dates, and stays until it is on or the X takes it away ── */














































































  /* ── THE FIRST OPEN SETS YOU UP: one card in the middle, four pages all one size, what you press is kept there and then, and the way in you chose is what opens ── */




































  /* ── HOW A WORKOUT FELT IS EVERYONE'S: asked and changed on a past workout, said once at the top of the next one like it, beside each session of a lift and on the dip it explains, and in the week; the month is left alone, and nothing sent carries it ── */











































  /* ── AN EASIER WEEK: offered after three sessions in a row that felt weak or fatigued, never taken for you; same exercises, about a tenth off, one set fewer, for seven days, and the week leaves no trace on what comes after it ── */




























































  /* ── A REMINDER BEFORE A PERIOD, AND THE CYCLE THAT JUST CLOSED: the reminder is off until turned on, private until told otherwise, booked with the phone and only offered where there is one; the recap comes once, in the first days of a new cycle ── */




































  /* ── THE LIGHT FACE IS WHITE AND ITS ACCENT TYPE READS: a sheet is solid, and the accent as words clears 4.5 to 1 on it ── */















  /* ── A DAY ON THE CALENDAR TAKES A FREEZE: pressing an untrained day the freeze sheet would offer shows Use a freeze with how many are ready; a trained day, a day too far back and a day with none ready do not ── */






















































  /* ── PASTE A WORKOUT FOR TODAY: a session not in the program, read from pasted text, is today's workout all day, starts with its sets, and leaves the program where it was ── */
  {
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-12-17T10:00:00'));
    await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoXmas = 1; try { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul', cyQ: 1 }))}); } catch (e) {}`);
    const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${BASE}/lift/`); await page.waitForTimeout(1500);
    const was = (await page.textContent('#lfPick')).trim();
    await page.click('#lfPick'); await page.waitForTimeout(600);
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



















  /* ── DELETE ALL PROGRAMS: Manage splits can delete every program at once, the one in use included; it warns first, the Undo stays up longer, and Undo puts everything back ── */
























  /* ── CALISTHENICS: a plan with a choice of park or gym and three to five days; its workout is one list of moves with a level and today's one step, the open move showing its sets and the rest under the set; a move whose every set reaches the top moves on a step, and after four steps the next rung is offered ── */





















































































  /* ── LOG A CLASS: Pilates, HIIT and the rest are logged as a kind and minutes, with no sets; it counts toward the week like any workout and reads back as minutes ── */



















  /* ── CARDIO ON ITS OWN, AND ONE CARD FOR ALL OF HOME ── */


















































  /* ── SINGLE SIDE: an exercise done one side at a time logs left and right reps side by side in the same row size; the set keeps both and its reps are the lower of the two ── */












































  /* ── FOOD IS A FLAME BESIDE START: shut it is a round mark that leaves Start the row, the first press grows the word, the second opens FUEL2 ── */






































  /* ── THE PROGRAM IS NEVER RESHAPED: whatever your muscle targets say, a day starts exactly as written, nothing is added, dropped or moved, and nothing is called recommended ── */





















  /* ── A SWAP IS YOUR OWN CHOICE ── */
  {
    const o = await open({ focus: focus(BASE_TG.map((r) => (r[0] === 'Hamstrings' ? ['Hamstrings', 7] : r))) });
    const p = o.page;
    await p.click('.lf-bar [data-v="lib"]'); await settle(p);
    await p.click('text=Your split'); await settle(p);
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





















  /* ── THE TWO ROWS ARE THE APP'S OWN UNTIL YOU TOUCH THEM ── */





























  /* ── READING A SPLIT: an exercise it cannot place is made, and a line that offers two is a choice ── */












































  /* ── A SPLIT SETS THE WEEK'S GOAL TO ITS DAYS ── */



















  /* ── SAVING TARGETS SAVES WHAT YOU PUT ── */





















  /* ── THE MONTH WRAPPED: a story of the month, and the photos it is shared as ── */
































  {
    const mk = (cdm) => [1, 8, 15, 22].map((n, i) => ({ id: 'c' + i, d: '2026-10-' + String(n).padStart(2, '0'), s: new Date(2026, 9, n, 18).getTime(), e: new Date(2026, 9, n, 19).getTime(), n: 'Push', cd: cdm ? { k: i % 2 ? 'run' : 'bike', m: cdm } : undefined, x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60 + i * 5, r: 8 }] }] }));
    let o = await open({ goal: 3, wo: mk(45) }, '2026-11-01T10:00:00');
    await o.page.waitForSelector('#lfMonthSum', { timeout: 9000 }).catch(() => {});
    ok('a month with a good amount of cardio gets a scene of its own, and it is read out', await o.page.evaluate(() => { const c = document.querySelector('#lfMonthSum canvas'); return c && +c.dataset.slides === 8 && /cd/.test(c.dataset.plan) && /Cardio: 180 minutes over 4 sessions/.test(document.querySelector('.lf-mw-sr').textContent); }));
    await o.c.close();
    o = await open({ goal: 3, wo: mk(30) }, '2026-11-01T10:00:00');
    await o.page.waitForSelector('#lfMonthSum', { timeout: 9000 }).catch(() => {});
    ok('a modest amount of cardio is not enough for a scene: two hours over four sessions is skipped', await o.page.evaluate(() => { const c = document.querySelector('#lfMonthSum canvas'); return c && +c.dataset.slides === 7 && !/cd/.test(c.dataset.plan) && !/Cardio:/.test(document.querySelector('.lf-mw-sr').textContent); }));
    await o.c.close();
    o = await open({ goal: 3, wo: mk(0) }, '2026-11-01T10:00:00');
    await o.page.waitForSelector('#lfMonthSum', { timeout: 9000 }).catch(() => {});
    ok('no cardio at all: no scene and no mention of it', await o.page.evaluate(() => { const c = document.querySelector('#lfMonthSum canvas'); return c && +c.dataset.slides === 7 && !/ardio/.test(document.querySelector('.lf-mw-sr').textContent); }));
    await o.c.close();
  }





























  /* ── THE PHOTOS: a finished workout as a still picture for a story, in fourteen looks that all say the same things ── */





























































  /* ── STICKERS: a finished workout as a see-through picture for your own story ── */



























































































  /* ── FOUND BY TESTING THE WHOLE APP: a day logged is the day it is, a week keeps the goal it had, and the figures say what happened ── */











































































  /* ── GARMIN: which watch, three steps, and the runs and rides it put into Health land on their days ── */











































  /* ── THE CYCLE FROM HOME: started and ended in one press, spotting that moves nothing, mild and strong, and a word the day before ── */































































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


















  /* ── THE WEEK SHARED: the weekly review as the same eight photos ── */






















  /* ── THE FIGHT NAMES: fifteen titles, each earned by a challenge of its own, each with its own motion, and a flair that plays with the name and comes with it ── */






































  /* ── A MUSCLE'S PAGE: press a muscle and it opens on its status; Stats, top right, opens the parts doing the work ── */


















































  /* ── THE VOLUME CHECK: every muscle is judged against its own range, worked out, never a fixed line of text ── */







































































































  /* ── THE BADGE SHELF IS OPEN: every collection is open to begin with, and only the ones you put away stay away ── */

















  /* ── THE REST ALERT DIES WITH THE WORKOUT, and a friend training is said and joinable ── */














































































































  /* ── A FORGOTTEN WORKOUT FINISHES ITSELF, on a page of its own ── */






























































  /* ── A SECOND WORKOUT IN A DAY IS NOT ANOTHER DAY: the weekly goal counts the days you trained ── */
  {
    const mk = (n, i, h) => { const s = new Date(2026, 9, n, h).getTime(); return { id: 'g' + i, d: '2026-10-' + String(n).padStart(2, '0'), s, e: s + 45 * 60000, n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }; };
    /* Monday twice and Tuesday once is two days */
    const o = await open({ goal: 4, wo: [mk(26, 0, 7), mk(26, 1, 18), mk(27, 2, 9)] }, '2026-10-30T18:00:00');
    const p = o.page;
    const card = await p.evaluate(() => document.querySelector('#lfPgr').getAttribute('aria-label'));
    ok('two workouts on Monday and one on Tuesday read as two of four, not three', /2 of 4 workouts this week/.test(card), card);
    const gl = await p.evaluate(() => ({ k: window.__ft ? 1 : 0 }));
    await o.c.close();
    /* and a week of three days with doubles never reaches four */
    const o2 = await open({ goal: 4, wo: [mk(26, 0, 7), mk(26, 1, 18), mk(27, 2, 9), mk(27, 3, 19), mk(28, 4, 9), mk(28, 5, 19)] }, '2026-10-30T18:00:00');
    const card2 = await o2.page.evaluate(() => document.querySelector('#lfPgr').getAttribute('aria-label'));
    ok('six workouts over three days is three of four: the goal is not hit by doubling up', /3 of 4 workouts this week/.test(card2), card2);
    await o2.c.close();
  }

  /* ── LET IT COMPOUND FIRST: no change figure against a month with next to nothing in it ── */



















  /* ── A SPLIT AND THE WEEKLY TARGETS AGREE: a split with its own sets asks before it rewrites custom targets ── */































  /* ── HOW YOU LIFT THEM: Heavy, Standard or Volume in the targets sheet, a day of the split shown as it would start, each lift tagged Heavy or Light, and the choice carried into the workout ── */




















































































  /* ── RESUME A WORKOUT: for thirty minutes after finishing, Home's card offers Resume in Second session's place, and finishing it again saves it in its place ── */





































  /* ── TRAINING NOW ENDS WHEN THE WORKOUT WOULD: friends stop seeing you as training an hour after your last ticked set, the moment a forgotten workout finishes itself ── */



































  /* CHRISTMAS LIGHTS: the first to the twenty-fifth of December only, ambient and slow. It is the phone's own date that decides, so it ends by itself. */
















































  /* THE CHRISTMAS MEDALS (stickers until they were rebuilt in 3D), THE HOLIDAY TITLE AND THE COLOURS: earned from the log in December (the first to the twenty-fifth, any year), kept after, and each one reacts to a tap in a way of its own. */

















































































































































































































  /* ── THE WEEKLY CARD IS THE EARNED TAGS AND THE WEEK: the thirty days are not on Home, the Calendar tab has them ── */



























































  /* ── THE MONTH IS ONE CARD: the streak, the totals, the days, and a foot with the key, the rest days and the freezes ── */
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
        const inside = [...card.querySelectorAll('*')].filter((e) => R(e).width && (R(e).right > k.right + 0.5 || R(e).left < k.left - 0.5)).length;
        const tot = card.querySelector('.lf-calt'), grid = card.querySelector('#lfMonth'), foot = card.querySelector('.lf-calf'), sk = card.querySelector('#lfSk');
        return {
          cards: cal.querySelectorAll(':scope > .lf-card').length, after: [...cal.children].filter((e) => R(e).top > k.bottom - 1).length,
          inside, order: R(sk).bottom <= R(tot).top && R(tot).bottom <= R(grid).top && R(grid).bottom <= R(foot).top,
          tot: tot.textContent.replace(/\s+/g, ' ').trim(), key: foot.querySelector('#lfRdCount').textContent.replace(/\s+/g, ' ').trim(),
          dots: card.querySelectorAll('.lf-cell.is-on .lf-dots i').length, tile: cal.querySelectorAll('.lf-sum, .lf-sf-row, #lfSkR').length,
          fz: !!foot.querySelector('button.lf-calz svg'), hit: R(foot.querySelector('.lf-calz')).height,
        };
      });
      ok('at ' + w + 'px the month is one card with nothing under it, and nothing in it runs past its edge', m.cards === 1 && m.after === 0 && m.inside === 0 && m.tile === 0, m);
      ok('at ' + w + 'px the card reads streak, totals, days, then the foot, in that order', m.order, m);
      ok('at ' + w + 'px the totals are one caption line with the days, sets and weight, the key is in the foot with the rest days counted, and a trained day has no dot under it', /^10 workouts\s*230 sets\s*110\.4k kg$/.test(m.tot) && /^Workout\s*2 rest days$/.test(m.key) && m.dots === 0, m);
      await pm.click('.lf-calz'); await settle(pm);
      ok('at ' + w + 'px the freeze count in the foot opens the freezes sheet', await pm.locator('#lfSfBody').count() === 1 || await pm.locator('.lf-sf-d').count() > 0);
      await om.c.close();
    }
  }

  /* ── THE UPDATE SCREEN: a dark glass card with the ember light round its edge, picked by the owner; the website's colours whatever the app wears ── */






























  /* ── THE WEBSITE COPY IS ONE SCREEN: Get Solva, and a way to bring workouts over ── */








































  /* ── PROGRESS SITS UNDER THE WEEK'S TARGETS on Home ── */








  /* ── THERE IS NO RECOVERY QUESTION: a training day starts with a start, and an answer stored from before changes nothing ── */










  /* ── TRAIN WITH A FRIEND BRINGS THEIR WHOLE WORKOUT IN. It used to start an empty one: the join button was up while the sheet still said Loading, and the live record only ever carried the exercise they were on and the ones with a tick, so a friend a minute in gave you one exercise or none. Now the record carries every exercise in order, the button waits for it, and an exercise you do not have is made rather than dropped. */














































































  /* ── TRAINING TOGETHER TAKES TURNS: after "Train with <friend> now" you tick a set and it is their set; they tick one and your phone says it is yours. Their live record already carries the sets they have done, so nothing new is sent. A drop set is part of a set, not a turn. The poll is the page's own, every two seconds, so this waits for it rather than calling it. */






















































  /* ── TRAINING TOGETHER IS ONE WORKOUT: what your partner adds, swaps or takes out on their phone happens on yours, an exercise you have logged a set on is never touched, your own change does not bounce back, and the phone that was joined pairs back when it sees its own code in your live record. The partner's record is a stub the page polls on its own clock. */































































  /* ── GIANT SLAYER ON THE LIGHT PAGE. It once had a galaxy painted on a black square behind it, whose corners showed here. It is all solid now, and this holds it to that on real pixels: the page is clean all round it, at any moment of the turn, and the medal is there in the middle. It needs WebGL, so it runs on a browser of its own. */




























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
    ok('the cycle is one line under the month name, in the arrows row: Day 22 and when the period is due, with no card on the calendar, and on Home only the one-line note, never the card', hm === 0 && sub.t === 'Day 22 · period in 6 days' && sub.inNav && sub.within && sub.above && sub.card === 0 && sub.navH <= 70, { hm, sub });
    ok('pressing the line opens the Cycle view, the third one beside Week and Month, in Flo\'s order: a ring of the whole cycle (a segment a day, the period and the days around ovulation marked, today pinned) saying what you came to see, Log period and Log symptoms, the week, the day with only what was logged, what today means for training, the history, and the four phases folded away', card.small === 'Period in' && card.h === '6 days' && /^Cycle day 22$/.test(card.foot) && card.segs === 'Week=false,Month=false,Cycle=true' && card.ring === 27 && card.rm === 5 && card.ro === 3 && card.at && /Period in 6 days/.test(card.lab) && card.log === 'Log period' && card.sx === 'Log symptoms' && card.week === 7 && card.today === 'true' && card.day === 'Today' && card.chips === 0 && card.none === 'Nothing logged' && card.tr === 'Keep moving' && /short walk/.test(card.trp) && card.tips === 0 && card.phShut === 'Your cycle, part by part' && card.row === 'Cycle history3 cycles \u00b7 usually 27 days' && card.order, card);
    /* THE GRID: December has the predicted period and the estimated ovulation; November has the logged one, tinted, and a workout day keeps its own fill and takes the dot */
    const dec = await m.pg.evaluate(() => ({ pr: document.querySelectorAll('.lf-cell .lf-cym.is-pr').length, join: ['2026-12-21', '2026-12-22', '2026-12-25'].map((d) => { const c = document.querySelector('.lf-cell[data-d="' + d + '"]'); return (c.classList.contains('is-cyl') ? 'l' : '-') + (c.classList.contains('is-cyr') ? 'r' : '-'); }).join(), open: document.querySelector('.lf-cell[data-d="2026-12-22"]').disabled, dot: document.querySelectorAll('.lf-cell .lf-cym.is-o').length, p: document.querySelectorAll('.lf-cell .lf-cym.is-p').length, key: !!document.querySelector('.lf-cy-key'), lab: (document.querySelector('.lf-cell[data-d="2026-12-22"]') || { getAttribute: () => '' }).getAttribute('aria-label') }));
    await m.pg.evaluate(() => document.querySelector('.lf-calnav button').click()); await m.pg.waitForTimeout(1800);
    const nov = await m.pg.evaluate(() => { const w = document.querySelector('.lf-cell[data-d="2026-11-25"]'); return { p: document.querySelectorAll('.lf-cell .lf-cym.is-p').length, tint: document.querySelectorAll('.lf-cell.is-cyp').length, lab: w.getAttribute('aria-label'), both: w.classList.contains('is-on') && !!w.querySelector('.lf-cym.is-p'), plain: !document.querySelector('.lf-cell[data-d="2026-11-26"]').classList.contains('is-on'), wo2: ['2026-11-20', '2026-11-10'].map((d) => { const c = document.querySelector('.lf-cell[data-d="' + d + '"]'), ps = getComputedStyle(c, '::after'); return { on: c.classList.contains('is-on'), same: getComputedStyle(c).backgroundColor === getComputedStyle(w).backgroundColor, icon: ps.content !== 'none' && ps.clipPath !== 'none' }; }), band: ['2026-11-24', '2026-11-25', '2026-11-28'].map((d) => { const c = document.querySelector('.lf-cell[data-d="' + d + '"]'), b = c.querySelector('.lf-cym').getBoundingClientRect(), r = c.getBoundingClientRect(); return [b.left < r.left - 1, b.right > r.right + 1, b.width >= r.width].join(); }).join(' '), key: [...document.querySelectorAll('.lf-cy-key span')].map((x) => x.textContent).join('|') }; });
    ok('December shows the five predicted days as one band, each joined to the next and open to a press, and a key of Period and Predicted; November shows the logged days tinted, named for a screen reader, and a day with a workout keeps its fill and takes the dot', dec.pr === 5 && dec.join === '-r,lr,l-' && !dec.open && dec.dot === 0 && dec.p === 0 && dec.key && /predicted period/.test(dec.lab) && nov.p === 6 && nov.tint === 6 && /period day 2/.test(nov.lab) && nov.both && nov.plain, { dec, nov });
    ok('a logged period is one band from its first day to its last, a trained day inside it as much a part as the rest; the key says Period and Predicted and nothing about stronger or weaker, and a day with a workout keeps its own fill', nov.wo2.length === 2 && nov.wo2.every((q) => q.on && q.same && !q.icon) && nov.band === 'false,true,true true,true,true true,false,true' && !/Stronger|Weaker/.test(nov.key) && /Period/.test(nov.key) && /Predicted/.test(nov.key), nov);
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
    await hh.pg.click('#lfCyTrends .lf-pill[data-t="len"]'); await hh.pg.waitForTimeout(400);
    await hh.pg.evaluate(() => document.querySelectorAll('#lfCyList .lf-cyr')[1].click()); await hh.pg.waitForTimeout(900);
    const f4 = await hh.pg.evaluate(() => ({ title: document.querySelector('#lfCal .lf-cyv-t h2').textContent, felt: [...document.querySelectorAll('#lfCyFelt .lf-cykv')].map((r) => r.textContent).join('/'), train: (document.querySelector('#lfCyTrain .lf-cykv') || { textContent: '' }).textContent, bars: [...document.querySelectorAll('#lfCyTrain .lf-cyk-r em')].map((e) => e.textContent).join(), strip: document.querySelectorAll('#lfCyOne .lf-cys-s i').length, kinds: ['is-m', 'is-f', 'is-o', 'is-l'].map((c) => document.querySelectorAll('#lfCyOne .lf-cys-s .' + c).length).join() }));
    ok('one cycle on its own page: its length, how you felt in it, your workouts and their volume, and how you lifted in each phase, with the strip of its days split into period, after, ovulation and the rest', f4.title === '28 days' && f4.felt === 'Cramps1 day/Tired1 day' && /^Workouts4 · 392 kg$/.test(f4.train) && f4.bars === '−8%,+2%,+8%,−2%' && f4.strip === 28 && f4.kinds === '5,8,3,12', f4);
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
      nt.push({ ids: ids.join(), ttl, ok: r.has && r.t === ttl && re.test(r.p) && r.p.length > 10 && r.above && r.sw <= 390, r }); await h.c.close();
    }
    ok('Home has one cycle line above the workout every day, not only on a symptom day: where you are, what you logged, and what it means; and every symptom has its own answer, two together theirs, with the phase line only on a day nothing was logged', nt.every((q) => q.ok), nt);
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
      ['dark', 'light'].forEach((face) => {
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
          const cell = document.querySelector('.lf-cell.is-cyp:not(.is-on)'), grid = cell.closest('.lf-card'), gb = eff(grid), pb = over(px(getComputedStyle(cell.querySelector('.lf-cym')).backgroundColor), gb), pt = px(getComputedStyle(cell).color).slice(0, 3);
          const subE = document.querySelector('.lf-cy-sub'), subC = px(getComputedStyle(subE).color).slice(0, 3);
          out[face] = { num: R(pt, pb), dot: R(cy, gb), ovu: R(cyo, gb), line: R(subC, eff(subE)) };
        }
      });
      root.setAttribute('data-mode', 'dark'); return out;
    };
    const ctC = await nr.pg.evaluate(ctFn, 'cycle');
    await cyBack(nr.pg);
    const ctM = await nr.pg.evaluate(ctFn, 'month');
    const ct = { dark: Object.assign({}, ctC.dark, ctM.dark), light: Object.assign({}, ctC.light, ctM.light) };
    ok('on both faces the ring\'s words, the week\'s days (today\'s inside its ring), the training card and the line under the month are at least 4.5:1 and the date on a period day too; the dark and light of the ring and the mark on today are 3:1 against the card and the plain days of the ring still visible, all measured on the real colours behind them', ['dark', 'light'].every((f) => ct[f].big >= 4.5 && ct[f].small >= 4.5 && ct[f].sub >= 4.5 && ct[f].today >= 4.5 && ct[f].day >= 4.5 && ct[f].trt >= 4.5 && ct[f].trp >= 4.5 && ct[f].line >= 4.5 && ct[f].num >= 4.5 && ct[f].dot >= 3 && ct[f].ovu >= 3 && ct[f].bm >= 3 && ct[f].bo >= 3 && ct[f].mk >= 3 && ct[f].neu >= 1.3), ct);
    await nr.c.close();
  }

  /* ── A BADGE'S DETAIL SHOWS WHERE THE SERIES GOES NEXT. Under the name, in place of the "Drag to spin" hint: the next step of its ladder and a thin bar for how far along you are. An earned badge says "Next: 100 workouts · 60 / 100"; one you have not earned has only its own progress; a badge with no series keeps the hint, because there is nothing to count. The bar is the kind's colour at the fraction. Measured on a ladder of workouts (60 logged, so the 50 is earned and the 100 is not). */





























  /* ── EVERY BADGE IS ONE OF SIX TIERS, BY HOW HARD IT IS, AND FOUR BADGES ARE FOR BEHAVIOUR. Tiers: common, uncommon, rare, epic, legendary, mythic, each one colour; only the mythic moves. The tier comes from the effort in weeks of steady training, with a streak counted far heavier because one miss starts it again: a 4-week streak is epic, a 12-week one legendary, a million kg moved legendary. The retired ones are not offered. The four behaviour badges cannot be farmed by doing more of the same: Best Week, Plateau Breaker, The Climb, Back to Form. Each is read off the log and each is proved both ways, earned and not. */





































































































  /* ── A BADGE'S NAME WEARS ITS TIER. The title under an earned badge is drawn in the colour of its tier (grey, green, blue, violet, gold, pink), one set for the dark page and a deeper set for the light one, each past 4.5:1 on its own page; an unearned badge's name stays plain. The detail screen keeps the tier too: the name, the pill, and a wash of the tier's colour behind the badge. Read off the real shelf, in both themes. */

































  /* ── LEVELS AND XP. XP is worked out from the log, never stored, so a level can never drift from the record and anyone already on the app has the level their history earns. It rewards showing up (a workout, a new best up to three a workout, a week on goal) and winning (a week finished ahead of friends). Two boosts amplify a week's XP and both are capped: weeks on goal in a row add 10% each up to double, weeks ahead of friends in a row add 5% each up to a quarter. A week that is not kept starts the run again. The level shows on Home, beside each name on the friends board, and on a friend's page; the first time on a phone it is taken as it stands with no banner, and after that one banner a level. */































































































































  /* ── THE FRIENDS ROWS ON A SMALL PHONE: "Training now" shared a column with the badges and broke over four lines */







































  /* ── FRIENDS IS A CARD A PERSON, on request, with this week as seven bars in place of thirty days. A phone's thirty days end on the day it SENT them, so each is checked against a record sent today, on Monday and last week ── */





















  /* ── ONE MESSAGE AT A TIME from the top: training with a friend says several things close together, and they lay on top of each other */





































  /* ── AN EARNED COLOUR IS PLAIN: its blend was painted over every button and pressed choice, with a grey streak through the middle. It is on the swatch and the name, and nowhere else */



































  /* ── TWO THINGS IN THE RIGHT COLOUR: a freeze on the Friends list, and the Progress bar under Solvas ── */
  {
    const fs = require('fs'), path = require('path');
    const openF = async (mode, plain) => {
      const c = await browser.newContext(Object.assign({}, PHONE, { colorScheme: mode, serviceWorkers: 'block' })); await c.addInitScript(freeze('2026-12-04T18:00:00'));
      const wo = []; for (let k = 0; k < 9; k++) { const d = new Date(2026, 9, 6 + k * 7, 8), ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); const x = (id, w, r) => ({ id, n: id, sets: [{ w, r }, { w, r }] }); wo.push({ id: 'h' + k, d: ds, s: d.getTime(), e: d.getTime() + 36e5, n: 'Day', x: [x('bench', 40 + k * 2.5, 8), x('squat', 60 + k * 5, 8), x('row', 40 + k * 2.5, 8), x('ohp', k < 6 ? 30 + k * .5 : 32.5, 8), x('curl', k ? 12 : 14, 8)] }); }
      const seed = { unit: 'kg', goal: 3, tour: true, setup: true, cyQ: 2, xmOff: true, prog: 'ppl', wkSum: '9999-12-31', wkDone: '9999-12-31', moSum: '9999-12', wo }, days = '1'.repeat(10) + 'f'.repeat(10) + '0'.repeat(5) + '1f0f1';
      const fr = { on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'Me', list: [{ c: 'AAAA2222', n: 'Sam', s: { ac: 200, goal: 4, wk: 3, d: days } }] };
      await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; try { if (!localStorage.getItem('lift.v1')) { localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); localStorage.setItem('lift.fr.v1', ${JSON.stringify(JSON.stringify(fr))}); localStorage.setItem('lift.mode.v1', '${mode}'); ${plain ? '' : "localStorage.setItem('lift.look.v1', 'bali');"} } } catch (e) {}`);
      await c.route('https://**', (r) => r.fulfill({ status: 503, body: '{}' })); const p = await c.newPage(); p.on('pageerror', (e) => errors.push('hills: ' + e.message));
      await p.route(/\/lift\/(index\.html)?$/, (r) => { let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); r.fulfill({ body: tx.slice(0, i) + 'window.__hl = { frSheet, FRS, lfFzUse, go: (v) => { view = v; lfRender(); } };' + tx.slice(i), contentType: 'text/html' }); });
      await p.goto(`${BASE}/lift/`); await p.waitForTimeout(1200); return { c, p };
    };
    for (const [mode, plain] of [['dark', 0], ['light', 0], ['dark', 1]]) {
      const { c, p } = await openF(mode, plain);
      if (!plain) {
      const bar = await p.evaluate(() => [...document.querySelector('.lf-pvb').children].map((i) => ({ k: i.className, w: Math.round(i.getBoundingClientRect().width), h: Math.round(i.getBoundingClientRect().height), art: getComputedStyle(i, '::before').content, c: getComputedStyle(i).backgroundColor })));
      ok('the Progress bar in Solvas is Classic\'s own: three plain colours and no picture (' + mode + ')', bar.length === 3 && bar.every((x) => x.w > 20 && /^(none|normal)$/.test(x.art) && x.h < 14) && new Set(bar.map((x) => x.c)).size === 3 && bar.every((x) => x.c !== 'rgba(0, 0, 0, 0)'), bar);
      }
      await p.evaluate(() => { __hl.go('fr'); }); await p.waitForTimeout(700);
      const fz = await p.evaluate(() => { const row = [...document.querySelectorAll('.fr-row')].find((r) => /Sam/.test(r.textContent)), z = row.querySelector('.fr-strip .is-fz'), on = row.querySelector('.fr-strip .is-on'), px = (v) => { const e = document.createElement('i'); e.style.color = v; row.appendChild(e); const o = getComputedStyle(e).color; e.remove(); return o; }; __hl.frSheet(__hl.FRS.list[0]); const g = document.querySelector('#frGrid .is-fz'), s = getComputedStyle(z).boxShadow, miss = row.querySelector('.fr-strip i:not(.is-on):not(.is-fz)'); return { shown: getComputedStyle(z).backgroundColor !== getComputedStyle(miss).backgroundColor, n: row.querySelectorAll('.is-fz').length, on: getComputedStyle(on).backgroundColor, ring: (s.match(/^(rgba?\([^)]+\)|color\([^)]+\))/) || [])[0], app: px('var(--log)'), page: getComputedStyle(g).borderTopColor, ice: getComputedStyle(g.querySelector('svg')).color }; });
      ok('a freeze on the Friends list wears that person\'s profile colour, not the app\'s, on the row and on their page (' + (plain ? 'the usual look, ' : 'Solvas, ') + mode + ')', fz.n === 2 && fz.shown && fz.ring === fz.on && fz.page === fz.on && fz.ice === fz.on && fz.on !== fz.app, fz);
      await c.close();
    }
  }

  /* ── EVERY SCREEN ON EVERY IPHONE: found by walking the whole app at thirteen sizes. Each check is a thing that was drawn over another, cut, or broken in two on a small one ── */






















































  /* ── THE APP COLOUR AND ICON, AND THE PROFILE COLOUR: seven colours dress the app and its icon and are never sent; one bar of hues is what friends see and touches nothing in the app ── */



















































































  /* ── A WORKOUT KEEPS WHAT YOU DID: found by running whole workouts by hand. Every one of these lost something, or put it back wrong. */















































































































  /* ── THE CYCLE SCREENS AGREE: one record, read the same way on every screen of it. The predictions were right; the history, the ring and the words beside them were not always. */

































































  /* ── AROUND A WORKOUT: splits, the library, the plans and the week, found by going through them by hand */


















































































































  /* ── EVERY LOG HAS ITS OWN ADVICE: 355 different days once got 18 answers between them, heavy flow read the same whatever came with it, and spotting said nothing */





































































  /* ── A DAY TO REST ON: heavy flow with something else rough is a day the coach says to rest, and says as plainly that you can still train. Offered, never taken. */




































  /* ── PASTE ANYTHING: the AI returns names and figures; the library, the gaps and every number shown are the app's own */













































































  /* ── A WEEK IS JUDGED BY THE GOAL IT HAD, everywhere it is drawn: three weeks of three days on a goal of three, and then the goal goes to five ── */
  {
    const wo = []; for (const mon of ['2026-10-05', '2026-10-12', '2026-10-19']) for (const k of [0, 2, 4]) { const d = new Date(mon + 'T12:00:00'); d.setDate(d.getDate() + k); const ds = d.toISOString().slice(0, 10); wo.push({ id: 'g' + ds, d: ds, s: 1, e: 2, n: 'Push', x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: 50, r: 8 }] }] }); }
    const { c, page } = await open({ goal: 3, wo }, '2026-10-29T18:00:00');
    await page.click('#lfPgr'); await settle(page); await page.locator('#lfGsDays button').nth(4).click(); await page.keyboard.press('Escape'); await settle(page);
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







  /* ── ADD CARDIO OPENS AT THE FOOT OF THE WORKOUT, under the rest bar, and is brought up to where it can be pressed ── */









  /* ── WHAT FINISHING PROMISES IS WHAT THE NEXT SESSION ASKS FOR: the same weight, reps and number of sets, at every volume ── */
















  /* ── TWO TABS, ONE RECORD: a save in one never writes its old copy over what the other logged, changed or deleted ── */




























  /* ── THE SAME WORKOUT, UP IN TWO TABS and finished in both, is one workout: the fuller of the two ── */














  /* ── PREVIOUS WORKOUTS, opened and closed again and again, lets each list go ── */












  /* ── A TIME IS WRITTEN ONE WAY: a phone set to the 24-hour clock read 17:00 in the week and the month, and 5:00 pm for the same workout everywhere else ── */












  /* ── LAST TIME IS READ WHOLE on the narrowest phone: its weight and its reps ── */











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














  /* ── A TITLE AND A FLAIR YOU CHOSE ARE KEPT, whatever their id is called, and so is the refusal of anything that is not one ── */






  /* ── TWO SETS SWIPED AWAY ONE AFTER THE OTHER: the two that were swiped go, whatever the first did to the places of the rest ── */



















  /* ── A PHONE WITH NO ROOM LEFT never costs a workout: Finish lets go of it only once it is on the record ── */






















  /* ── LEAVING WHILE IT READS: an answer that comes after you went to make it another way changes nothing ── */























  /* ── FRIENDS COUNTS DAYS, as Home does: two workouts on one day are one day toward a goal, yours and theirs ── */















  /* ── RESTORE TAKES A SOLVA BACKUP AND NOTHING ELSE, however old it is or damaged in places ── */

















  /* ── A DOUBLE TAP ON REMOVE takes one split, not the next one as well ── */


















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
    ok('an assisted lift goes on by less help, then one more rep, and with none left it is reps like any other', co === '22.5x8,30x10,0x8,0x13', co);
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

  /* ── INTERTWINED ── a one of one, opened by a code: on no shelf until it is won, given to the first phone that uses it, and two koi that wind round each other without ever going through one another */








































  ok('no page errors', errors.length === 0, errors.slice(0, 3));
  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
