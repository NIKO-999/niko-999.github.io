/* The film's footage: the real workout app being used, shot off the app itself.
   Stills are single screens; a run is a screen moving, shot with its CSS slowed
   right down and played back at its own speed.
     node tools/ads/film-raw.js <dir> [look-substring]   (serves the repo itself) */
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const { LOOKS } = require('./looks.js'), ROOT = path.join(__dirname, '..', '..'), [OUT, like] = process.argv.slice(2);
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const seed = eval('(' + read('ios-wrapper/site-shots.js').match(/function seed\(\) \{[\s\S]*?\n\}\n/)[0] + ')');
const T0 = new Date(2026, 9, 28, 18, 40).getTime();
/* a clock that stands still until it is told to move */
const clock = (T) => { window.__T = T; const R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [window.__T])); } static now() { return window.__T; } }; };
const bits = (n, f) => Array.from({ length: n }, (_, i) => f(i) ? 1 : 0).join('');
/* invented friends, each in a colour of their own */
const FR = [['MAYA2345', 'Maya', 330, 5, 4, .74, 9], ['JRDN2345', 'Jordan', 25, 4, 4, .7, 6], ['ALEX2345', 'Alex', 200, 4, 3, .5, 4], ['RLEY2345', 'Riley', 140, 3, 1, .4, 2]].map(([c, n, ac, goal, wk, k, streak]) => {
  const d = bits(30, (i) => (i * 7 + n.length * 3) % 10 < k * 10), wo30 = [...d].filter((x) => x === '1').length;
  return { c, n, s: { ac, goal, wk, streak, d, lv: n === 'Maya' ? T0 - 6e5 : 0, lx: n === 'Maya' ? T0 + 6e6 : 0, wo30, sets30: wo30 * 11, vol30: Math.round(wo30 * 5900 * (n === 'Jordan' ? 1.18 : .9)), pr30: 6, v8: [9, 11, 10, 13, 12, 15, 14, 16].map((x) => x * 2100 * k), r7: [88, 104, 96, 0, 0, 0, 0], w7: [1, 1, 1, 0, 0, 0, 0], mu: [['Quads', 12, 16], ['Glutes', 9, 12]], bg: [], wl: [] } };
});
(async () => {
  const sv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; fs.readFile(path.join(ROOT, u), (e, d) => { if (e) r.statusCode = 404; const t = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml' }[u.split('.').pop()]; if (t) r.setHeader('content-type', t); if (u === '/lift/index.html') d = d.toString().replace('function lfUnlock(pk, done) {', 'window.__x = function (s) { return eval(s); };\nfunction lfUnlock(pk, done) {'); r.end(d); }); /* the app keeps its functions to itself: this opens a door, in this copy only */ }).listen(0);
  const BASE = 'http://127.0.0.1:' + sv.address().port, b = await chromium.launch(), jobs = LOOKS.lift.filter((L) => !like || L.id.includes(like));
  const one = async (L) => {
    const cy = { on: 1, pl: 5, cl: 28, d: {}, sx: { '2026-10-27': ['nrg'], '2026-10-28': ['nrg'] } };
    for (const s of ['2026-08-22', '2026-09-19', '2026-10-17']) for (let i = 0; i < 5; i++) { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + i); cy.d[d.toISOString().slice(0, 10)] = [2, 3, 2, 2, 1][i]; }
    const S = Object.assign({ wkSum: '9999-12-31', wkDone: '9999-12-31', tour: true, setup: true, sex: 'f', cyQ: 2, cyAsk: 1, cy, bseen: { v2: 1, v3: 1 } }, seed());
    const me = { on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'You', rx: [], no: [], list: FR.map((f) => ({ c: f.c, n: f.n, s: f.s, at: T0, gone: false, rx: [] })) };
    const keys = { 'lift.mode.v1': L.mode, 'lift.v1': JSON.stringify(S), 'lift.fr.v1': JSON.stringify(me), 'lift.accent.v1': '270' }; if (L.key === 'solvas') keys['lift.look.v1'] = 'bali'; else keys['lift.skin.v1'] = L.key;
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'en-AU', colorScheme: L.mode });
    await c.addInitScript(clock, T0); await c.addInitScript((k) => { window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1; for (const x in k) if (localStorage.getItem(x) === null) localStorage.setItem(x, k[x]); }, keys);
    await c.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = ':root { --safe-t: 54px !important; --safe-b: 28px !important; }'; document.head.appendChild(s); }));
    await c.addInitScript('new MutationObserver(() => { const v = document.querySelector(".lf-cv"); if (v) v.querySelector(".lf-cv-x").click(); }).observe(document, { childList: true, subtree: true });');
    await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => { const m = r.request().url().match(/\/v1\/lift\/([A-Z0-9]{8})/), f = m && FR.find((x) => x.c === m[1]), J = (o) => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify(o) }); return f ? J({ n: f.n, at: T0, rx: [], fo: [], s: f.s }) : /\/v1\/(lift|live)/.test(r.request().url()) ? J({}) : r.abort(); });
    const p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', (e) => console.log(L.id, 'pageerror', e.message));
    const dir = path.join(OUT, 'film', L.id); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const cdp = await c.newCDPSession(p); await cdp.send('Animation.enable'); const meta = {};
    const shot = async (n, w) => { await p.waitForTimeout(w === undefined ? 500 : w); await p.screenshot({ path: path.join(dir, n + '.jpg'), type: 'jpeg', quality: 92 }); };
    /* ms of the app's own time, slowed k times while it is shot */
    const run = async (n, ms, k, go) => { await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / k }); if (go) await go(); const t0 = Date.now(), at = []; let i = 0; while (Date.now() - t0 < ms * k) { at.push(Math.round((Date.now() - t0) / k)); await p.screenshot({ path: path.join(dir, n + '-' + String(i++).padStart(3, '0') + '.jpg'), type: 'jpeg', quality: 90 }); } meta[n] = at; await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 }); };
    const boxes = {}, box = async (n, sel, i) => { boxes[n] = await p.locator(sel).nth(i || 0).evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); }).catch(() => null); };
    const go = async (v) => { await p.click('.lf-bar [data-v="' + v + '"]'); }, shut = async () => { for (let i = 0; i < 3; i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(250); } };
    await p.goto(BASE + '/lift/'); await p.waitForTimeout(1000); await shot('home');
    await require(process.env.STEPS || './film-steps.js')({ p, shot, run, box, boxes, go, shut, L });
    fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({ runs: meta, boxes })); await c.close(); console.log('ok', L.id);
  };
  await Promise.all([0, 1, 2].map(async () => { let L; while ((L = jobs.shift())) try { await one(L); } catch (e) { console.log('FAILED', L.id, e.message.split('\n').slice(0, 3).join(' ')); } }));
  await b.close(); sv.close();
})();
