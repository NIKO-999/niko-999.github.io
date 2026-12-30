/* Opens the real Solva Food at iPhone size over an invented day, with a clock that runs only when asked. ROOT: where the app is */
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = process.env.ROOT || path.resolve(__dirname, '../../..');
const MIME = { html: 'text/html', js: 'text/javascript', png: 'image/png', svg: 'image/svg+xml', json: 'application/json', woff2: 'font/woff2', css: 'text/css', txt: 'text/plain' };
const seed = fs.readFileSync(path.join(ROOT, 'fuel2-ios/screenshots.js'), 'utf8').match(/function seed\(\) \{[\s\S]*?\n\}\n/)[0];
async function openFood({ dpr = 4, date = [2026, 9, 28, 12, 40], after = '' } = {}) {
  const s = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(k => s.listen(0, k)); const B = 'http://127.0.0.1:' + s.address().port, b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const c = await b.newContext({ viewport: { width: 402, height: 870 }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true, locale: 'en-AU', colorScheme: 'dark', serviceWorkers: 'block' });
  await c.route(u => !u.href.startsWith(B) && !/^(data|blob):/.test(u.href), r => r.abort());
  await c.addInitScript((d) => {
    const R = Date, st = window.setInterval.bind(window), rt = performance.now.bind(performance), base = new R(...d).getTime(); let V = 0, id = 1, last = rt(), hold = false; const T = [], F = [];
    const run = (ms) => { const end = V + ms; for (;;) { let k = -1; T.forEach((x, i) => { if (x.due <= end && (k < 0 || x.due < T[k].due)) k = i; }); if (k < 0) break; const x = T[k]; V = Math.max(V, x.due); if (x.every) x.due += x.every; else T.splice(k, 1); try { x.f(...x.a); } catch (e) { console.error(e); } } V = end; F.splice(0).forEach((x) => { try { x.f(V); } catch (e) { console.error(e); } }); };
    st(() => { const n = rt(); if (!hold) run(n - last); last = n; }, 8);
    window.__run = (ms) => { hold = true; run(ms); };
    window.setTimeout = (f, ms = 0, ...a) => { if (typeof f !== 'function') return 0; T.push({ id: ++id, due: V + Math.max(0, +ms || 0), f, a }); return id; };
    window.setInterval = (f, ms = 0, ...a) => { const e = Math.max(4, +ms || 0); T.push({ id: ++id, due: V + e, every: e, f, a }); return id; };
    window.clearTimeout = window.clearInterval = (i) => { const k = T.findIndex((x) => x.id === i); if (k >= 0) T.splice(k, 1); };
    window.requestAnimationFrame = (f) => { F.push({ id: ++id, f }); return id; }; window.cancelAnimationFrame = (i) => { const k = F.findIndex((x) => x.id === i); if (k >= 0) F.splice(k, 1); };
    performance.now = () => V; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [base + V])); } static now() { return base + V; } };
    const g0 = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, o) { return g0.call(this, k, /webgl/.test(k) ? Object.assign({}, o, { preserveDrawingBuffer: true }) : o); };
    const L = localStorage; L.setItem('fuel2.asked.v1', '1'); L.setItem('fuel2.cel.v1', '100000'); L.setItem('fuel2.mode.v1', 'dark');
    /* the phone's own speech reader, stood in for */
    const on = {}; window.__say = (t) => (on.heard || []).forEach((f) => f({ text: t })); window.__lv = (v) => (on.level || []).forEach((f) => f({ level: v, value: v, v })); window.__on = on;
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: { FuelWidgets: { setSnapshot: async () => ({}), caps: async () => ({ group: true, hear: true, read: true }), setIcon: async () => ({}), tap: async () => ({}), addListener: (n, f) => { (on[n] = on[n] || []).push(f); return { remove() {} }; }, hear: () => new Promise((r) => { window.__done = r; }), hearStop: async () => ({}) } } };
    document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = ':root{--safe-t:54px!important;--safe-b:30px!important}::-webkit-scrollbar{display:none}'; document.head.appendChild(st); });
  }, date);
  const p = await c.newPage(); p.on('pageerror', e => console.log('PAGE', e.message)); await p.goto(B + '/fuel2/'); await p.evaluate(`(${seed})();${after}`); await p.reload(); await p.waitForTimeout(700);
  p.run = (n, ms = 1000 / 30) => p.evaluate(([n, ms]) => { for (let i = 0; i < n; i++) { window.__run(ms); document.getAnimations().forEach(a => { const t = a.__t || 0; a.pause(); a.__t = t + ms; a.currentTime = a.__t; try { if (a.__t >= a.effect.getComputedTiming().endTime) a.finish(); } catch (e) {} }); } }, [n, ms]);
  p.end = async () => { await b.close(); s.close(); }; return p;
}
module.exports = { openFood };
