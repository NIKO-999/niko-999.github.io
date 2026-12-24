/* ONE UNBROKEN TAKE of the workout app. Time only moves when it is told to:
   every timer, frame and animation in the page is stepped a sixtieth of a
   second, then shot, so what is filmed is exactly as smooth as the app is and
   there is nothing to join up afterwards.
     node tools/ads/take.js <dir> <look>            the take, into <dir>/take/<look>
     STILLS=1 node tools/ads/take.js <dir> <look>   only the frame each step ends on */
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const { LOOKS } = require('./looks.js'), ROOT = path.join(__dirname, '..', '..'), [OUT, look] = process.argv.slice(2), STILLS = !!process.env.STILLS, FPS = 60, LEAD = 340;
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const seed = eval('(' + read('ios-wrapper/site-shots.js').match(/function seed\(\) \{[\s\S]*?\n\}\n/)[0] + ')');
const RKm = read('tests/lift.js').match(/const RK_SEEN = ([\s\S]*?\n\);?)/) || read('tests/lift.js').match(/const RK_SEEN = (\{[\s\S]*?\) \});/), RK = RKm ? eval('(' + RKm[1].replace(/;$/, '') + ')') : {};
const T0 = new Date(2026, 9, 28, 18, 40).getTime(), L = LOOKS.lift.find((l) => l.id === look);
const FR = [['MAYA2345', 'Maya', 330, 5, 4, .74, 9], ['JRDN2345', 'Jordan', 25, 4, 4, .7, 6], ['ALEX2345', 'Alex', 200, 4, 3, .5, 4], ['RLEY2345', 'Riley', 270, 3, 1, .4, 2]].map(([c, n, ac, goal, wk, k, streak]) => {
  const d = Array.from({ length: 30 }, (_, i) => (i * 7 + n.length * 3) % 10 < k * 10 ? 1 : 0).join(''), wo30 = [...d].filter((x) => x === '1').length;
  return { c, n, s: { ac, goal, wk, streak, d, lv: 0, lx: 0, wo30, sets30: wo30 * 11, vol30: Math.round(wo30 * 5900 * (n === 'Jordan' ? 1.18 : .9)), pr30: 6, last: '2026-10-27', v8: [9, 11, 10, 13, 12, 15, 14, 16].map((x) => x * 2100 * k), r7: [88, 104, 96, 0, 0, 0, 0], w7: [1, 1, 1, 0, 0, 0, 0], mu: [['Quads', 12, 16], ['Glutes', 9, 12]], bg: [], wl: [] } };
});
(async () => {
  const sv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; fs.readFile(path.join(ROOT, u), (e, d) => { if (e) r.statusCode = 404; const t = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml' }[u.split('.').pop()]; if (t) r.setHeader('content-type', t); if (u === '/lift/index.html') d = d.toString().replace('function lfUnlock(pk, done) {', 'window.__x = function (s) { return eval(s); };\nfunction lfUnlock(pk, done) {'); r.end(d); }); }).listen(0);
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'en-AU', colorScheme: L.mode });
  const cy = { on: 1, pl: 5, cl: 28, d: {}, sx: { '2026-10-27': ['energy'] } };
  for (const s of ['2026-08-22', '2026-09-19', '2026-10-17']) for (let i = 0; i < 5; i++) { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + i); cy.d[d.toISOString().slice(0, 10)] = [2, 3, 2, 2, 1][i]; }
  const S = Object.assign({ wkSum: '9999-12-31', wkDone: '9999-12-31', tour: true, setup: true, sex: 'f', cyQ: 2, cyAsk: 1, cy, bseen: { v2: 1, v3: 1 }, mseen: RK }, seed());
  /* a few weeks fewer, so no all-time total turns over mid-film; and the leg days carry the plan's own name, so today has a last time */
  S.wo = S.wo.slice(5); S.wo.forEach((w) => { if (w.n === 'Quad strength') w.n = 'Legs A'; });
  const keys = { 'lift.mode.v1': L.mode, 'lift.v1': JSON.stringify(S), 'lift.accent.v1': '135', 'lift.fr.v1': JSON.stringify({ on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'You', rx: [], no: [], list: FR.map((f) => ({ c: f.c, n: f.n, s: f.s, at: T0, gone: false, rx: [] })) }) };
  if (L.key === 'solvas') keys['lift.look.v1'] = 'bali'; else keys['lift.skin.v1'] = L.key;
  await c.addInitScript((k) => { window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; for (const x in k) if (localStorage.getItem(x) === null) localStorage.setItem(x, k[x]); }, keys);
  /* the one row that leaves by itself when a set is ticked is left out, so nothing under it moves */
  await c.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = ':root{--safe-t:54px!important;--safe-b:28px!important}.lf-cy-top{display:none!important}html{scroll-behavior:auto!important}'; document.head.appendChild(s); }));
  await c.addInitScript('new MutationObserver(() => { const v = document.querySelector(".lf-cv"); if (v) v.querySelector(".lf-cv-x").click(); }).observe(document, { childList: true, subtree: true });');
  await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => { const m = r.request().url().match(/\/v1\/lift\/([A-Z0-9]{8})/), f = m && FR.find((x) => x.c === m[1]), J = (o) => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify(o) }); return f ? J({ n: f.n, at: T0, rx: [], fo: [], s: f.s }) : /\/v1\/(lift|live)/.test(r.request().url()) ? J({}) : r.abort(); });
  const p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.clock.install({ time: T0 - 5000 }); await p.goto('http://127.0.0.1:' + sv.address().port + '/lift/'); await p.waitForTimeout(3500); await p.clock.pauseAt(T0);
  const dir = path.join(OUT, 'take', look); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  /* an animation met for the first time starts at nought and is held; after that it moves only by the step */
  await p.evaluate(() => { const seen = new WeakMap(); window.__step = (dt) => { for (const a of document.getAnimations()) { if (!seen.has(a)) { seen.set(a, 1); a.pause(); a.currentTime = window.__warm ? (a.currentTime || 0) : 0; continue; } if (a.playState === 'finished') continue; const t = (a.currentTime || 0) + dt, end = a.effect.getComputedTiming().endTime; if (t >= end) a.finish(); else a.currentTime = t; } }; window.__warm = 1; window.__step(0); window.__warm = 0; });
  let n = 0, ms = 0, still = 0; const ev = [];
  const frame = async (shoot) => { const t = Math.round((n + 1) * 1000 / FPS), dt = t - ms; ms = t; await p.clock.runFor(dt); await p.evaluate((d) => window.__step(d), dt); if (shoot) await p.screenshot({ path: path.join(dir, String(n).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 91 }); n++; };
  const wait = async (d) => { const k = Math.round(d * FPS / 1000); for (let i = 0; i < k; i++) await frame(!STILLS); };
  const at = (sel, i) => p.evaluate(([s, i]) => { const e = (s.startsWith('text=') ? [...document.querySelectorAll('button,[role=button],.lf-li,.fr-row,.lf-pv-i > *')].filter((x) => x.offsetParent && x.textContent.includes(s.slice(5))) : [...document.querySelectorAll(s)].filter((x) => x.getClientRects().length)).filter((x) => { const r = x.getBoundingClientRect(), h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return h && (x.contains(h) || h.contains(x)); }).at(i || 0); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }, [sel, i || 0]);
  const T = {
    p, wait, at, log: (k, v) => ev.push(Object.assign({ t: ms, k }, v)),
    say: (a, b) => ev.push({ t: ms, k: 'say', a, b }),
    cam: (x, y, z, d) => ev.push({ t: ms, k: 'cam', x, y, z, d: d || 1100 }),
    /* the finger lands, then the press happens under it */
    tap: async (sel, i, o) => { o = o || {}; const r = await at(sel, i); if (!r) throw new Error('nothing to tap: ' + sel); const x = r[0] + r[2] * (o.fx || .5), y = r[1] + r[3] * (o.fy || .5); ev.push({ t: ms + LEAD, k: "tap", x, y }); await wait(LEAD); const hit = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y), q = { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, isPrimary: true, button: 0, pointerType: 'touch' }; e.dispatchEvent(new PointerEvent('pointerdown', q)); e.dispatchEvent(new PointerEvent('pointerup', q)); e.dispatchEvent(new MouseEvent('click', q)); return e.className && e.className.toString().slice(0, 30); }, [x, y]); if (STILLS) console.log(ms, 'tap', sel, hit); },
    scroll: async (sel, by, d) => { const k = Math.round(d * FPS / 1000), s0 = await p.evaluate((s) => { const e = s ? [...document.querySelectorAll(s)].pop() : document.scrollingElement; window.__sc = e; return e.scrollTop; }, sel); for (let i = 1; i <= k; i++) { const u = i / k, z = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; await p.evaluate((v) => { window.__sc.scrollTop = v; }, s0 + by * z); await frame(!STILLS); } },
    mark: async (name) => { if (STILLS) { await p.screenshot({ path: path.join(dir, 's' + String(still++).padStart(2, '0') + '-' + name + '.jpg'), type: 'jpeg', quality: 85 }); } ev.push({ t: ms, k: 'mark', name }); },
    x: (s) => p.evaluate((q) => window.__x(q), s), friends: FR
  };
  try { await require(process.env.ROUTE || './take-route.js')(T); } catch (e) { console.log('STOPPED', e.message.split('\n')[0]); await p.screenshot({ path: path.join(dir, 's99-stopped.jpg'), type: 'jpeg' }); }
  fs.writeFileSync(path.join(dir, 'events.json'), JSON.stringify({ fps: FPS, n, ev })); console.log('take', look, n, 'frames', (ms / 1000).toFixed(1) + 's'); await b.close(); sv.close();
})();
