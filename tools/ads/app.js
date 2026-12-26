/* Opens the real Solva at iPhone size over an invented record, with its clock held still until it is moved. */
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), W = 402, H = 874;
/* the website's own invented record, and every one-off moment marked seen, read from where they live so there is one copy */
const T=fs.readFileSync(path.join(ROOT,'ios-wrapper','site-shots.js'),'utf8');
const seed=eval('('+T.slice(T.indexOf('function seed()'),T.indexOf('\n}\n',T.indexOf('function seed()'))+2)+')');
const RK=(()=>{const t=fs.readFileSync(path.join(ROOT,'tests','lift.js'),'utf8');const m=t.match(/const RK_SEEN = ([\s\S]*?\n\);?)/)||t.match(/const RK_SEEN = (\{[\s\S]*?\) \});/);return m?eval('('+m[1].replace(/;$/,'')+')'):{}})();
const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'};
const serve=()=>new Promise(ok=>{const s=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});r.end(b)})});s.listen(0,()=>ok(s))});

/* THE WORKOUT SHOWN IS CALLED STRENGTH & CONDITIONING, in every picture and film of Solva, on request ("make sure strength and conditioning shows up everywhere so we don't have to ask that ever again"). It was put right in one tool at a time and Legs A came back in the next one, so it is done here, where they all come through: whatever the app writes with Legs A or Legs B in it is changed as it is written, the split's own days included. The bar over a workout cuts a name this long, so it is set a little smaller there; it is whole from 384 wide (a home page from 330). */
const NAME = 'Strength & Conditioning', naming = (n) => { const L = /\bLegs [AB]\b/g, field = (e) => { if (e.value === n || /^Legs [AB]$/.test(e.value)) { if (e.value !== n) { e.value = n; e.dispatchEvent(new Event('input', { bubbles: true })); } e.style.setProperty('font-size', '14px', 'important'); e.style.setProperty('letter-spacing', '-.35px', 'important'); } },
  go = (r) => { if (r.nodeType === 3) { if (L.test(r.data)) { L.lastIndex = 0; r.data = r.data.replace(L, n); } L.lastIndex = 0; return; } if (r.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(r.tagName)) return; const k = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); while (k.nextNode()) if (!/^(SCRIPT|STYLE)$/.test(k.currentNode.parentNode.tagName)) go(k.currentNode); if (r.tagName === 'INPUT') field(r); r.querySelectorAll('input').forEach(field); };
  new MutationObserver((M) => M.forEach((m) => { if (m.type === 'characterData') go(m.target); else m.addedNodes.forEach(go); })).observe(document, { childList: true, subtree: true, characterData: true }); };

async function openApp(o = {}) {
  const { mode = 'light', skin = 'violet', rec = {}, dpr = 2, date = [2026, 9, 28, 18, 40], clock = false } = o;
  const srv = await serve(), B = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true, locale: 'en-AU', colorScheme: mode });
  await c.addInitScript((d) => {
    let T = new Date(...d).getTime(); const R = Date;
    window.__go = (m) => { T += m; };
    window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } };
  }, date);
  /* a clock of its own: it runs by itself until STEP first asks for a moment, and from then on only when asked */
  if (clock) await c.addInitScript((d) => {
    const R = Date, st = window.setInterval.bind(window), rt = performance.now.bind(performance), base = new R(...d).getTime(); let V = 0, id = 1, last = rt(), hold = false; const T = [], F = [];
    const run = (ms) => { const end = V + ms; for (;;) { let k = -1; T.forEach((x, i) => { if (x.due <= end && (k < 0 || x.due < T[k].due)) k = i; }); if (k < 0) break; const x = T[k]; V = Math.max(V, x.due); if (x.every) x.due += x.every; else T.splice(k, 1); try { x.f(...x.a); } catch (e) { console.error(e); } } V = end; F.splice(0).forEach((x) => { try { x.f(V); } catch (e) { console.error(e); } }); };
    st(() => { const n = rt(); if (!hold) run(n - last); last = n; }, 8);
    window.__run = (ms) => { hold = true; run(ms); };
    window.setTimeout = (f, ms = 0, ...a) => { if (typeof f !== 'function') return 0; T.push({ id: ++id, due: V + Math.max(0, +ms || 0), f, a }); return id; };
    window.setInterval = (f, ms = 0, ...a) => { const e = Math.max(4, +ms || 0); T.push({ id: ++id, due: V + e, every: e, f, a }); return id; };
    window.clearTimeout = window.clearInterval = (i) => { const k = T.findIndex((x) => x.id === i); if (k >= 0) T.splice(k, 1); };
    window.requestAnimationFrame = (f) => { F.push({ id: ++id, f }); return id; }; window.cancelAnimationFrame = (i) => { const k = F.findIndex((x) => x.id === i); if (k >= 0) F.splice(k, 1); };
    performance.now = () => V;
    window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [base + V])); } static now() { return base + V; } };
  }, date);
  const sd = Object.assign({ wkSum: '9999-12-31', wkDone: '9999-12-31', mseen: RK, tour: true, sex: 'm', cyQ: 2, cyAsk: 1, bseen: { v2: 1, v3: 1, v4: 1, v5: 1, v6: 1, v7: 1, v8: 1, v9: 1, v10: 1 } }, seed(), rec);
  await c.addInitScript((a) => {
    window.__lfNoIntro = 1;
    try {
      localStorage.setItem('lift.mode.v1', a.mode); localStorage.setItem('lift.skin.v1', a.skin === 'solvas' ? 'violet' : a.skin);
      if (a.skin === 'solvas') localStorage.setItem('lift.look.v1', 'bali');
      if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', a.sd);
    } catch (e) {}
    document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = ':root{--safe-t:59px!important;--safe-b:34px!important}'; document.head.appendChild(st); });
    new MutationObserver(() => { const v = document.querySelector('.lf-cv'); if (v) v.querySelector('.lf-cv-x').click(); }).observe(document, { childList: true, subtree: true });
  }, { mode, skin, sd: JSON.stringify(sd) });
  await c.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
  if (o.name !== false) await c.addInitScript(naming, o.name || NAME);
  const p = await c.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto(B + '/lift/'); await p.waitForTimeout(1000);
  p.go = (v) => p.click('.lf-bar [data-v="' + v + '"]');
  p.end = async () => { await b.close(); srv.close(); };
  return p;
}
module.exports = { openApp, seed, NAME };
