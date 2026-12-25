/* A PROBE, WRITTEN TO BE THROWN AWAY: does a middle card open to its full height in WebKit, the
   iPhone's engine, which is not on the machine this is built on. The shipped page (old.html) is
   measured beside the changed one, so a pass means something. */
const http = require('http'), fs = require('fs'), path = require('path');
const { webkit, devices } = require('playwright');
const R = path.join(__dirname, '..', '..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { let f = path.join(R, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
const say = (t, o) => console.log('::notice title=' + t + '::' + JSON.stringify(o));
(async () => {
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const B = 'http://127.0.0.1:' + srv.address().port, b = await webkit.launch();
  say('engine', { v: b.version() });
  const read = `(() => { const s = [...document.querySelectorAll('.is-mid')].pop(); if (!s) return null; const h = s.querySelector('.fu-sh-hd, .lf-sh-hd'), d = s.querySelector('.fu-sh-bd, .lf-sh-bd'), r = (e) => Math.round(e.getBoundingClientRect().height * 10) / 10; return { card: r(s), top: Math.round(s.getBoundingClientRect().top), hd: r(h), body: r(d), content: d.scrollHeight, basis: getComputedStyle(d).flexBasis }; })()`;
  const page = async (u, seed, js) => {
    const c = await b.newContext({ ...devices['iPhone 14 Pro Max'] });
    await c.addInitScript((s) => { for (const k in s) if (localStorage.getItem(k) === null) localStorage.setItem(k, s[k]); }, seed);
    if (js) await c.addInitScript(js);
    const p = await c.newPage(); p.on('pageerror', (e) => say('pageerror', { u, m: String(e.message).slice(0, 200) }));
    await p.goto(B + u); await p.waitForTimeout(900); return p;
  };
  const S = { v: 1, seen: true, off: true, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1, own: { p: 150, c: 200, f: 60 } } };
  const F = async (f, css) => {
    const p = await page('/fuel2/' + f, { 'fuel2.v1': JSON.stringify(S), 'fuel2.asked.v1': '1', 'fuel2.cel.v1': '100000', 'fuel2.mode.v1': 'dark' }), out = {};
    if (css) await p.addStyleTag({ content: css });
    const one = async (n, go) => { try { await go(); await p.waitForTimeout(600); const r = await p.evaluate(read); out[n] = r && [r.card, r.hd, r.body, r.content, r.top].join('/'); await p.evaluate('fuCloseAll(), 0'); await p.waitForTimeout(450); } catch (e) { out[n] = String(e.message).slice(0, 90); } };
    await one('ring', () => p.tap('#fuCalOpen'));
    await one('ringAgain', () => p.tap('#fuCalOpen'));
    await one('settings', () => p.evaluate("fuYouSheet('Settings', 'fuYouSet', fuYouSet, null, true), 0"));
    await one('filledFirst', () => p.evaluate("(() => { const d = document.createElement('div'); d.style.height = '105px'; fuSheet({ mid: true, title: 'x', body: d }); })()"));
    await p.context().close(); return out;
  };
  const L = async (css) => {
    const p = await page('/lift/', { 'lift.v1': JSON.stringify({ unit: 'kg', goal: 3, tour: true, setup: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [], prog: 'ul' }) }, 'window.__lfNoIntro = 1; window.__lfNoXmas = 1; window.__lfNoCyAsk = 1;');
    if (css) await p.addStyleTag({ content: css });
    try { await p.evaluate("document.querySelector('.lf-bar [data-v=\"you\"], [data-v=\"you\"]').click()"); await p.waitForTimeout(500); await p.evaluate("document.querySelector('#lfSet').click()"); await p.waitForTimeout(700); const r = await p.evaluate(read); return r && [r.card, r.hd, r.body, r.content, r.top].join('/'); } catch (e) { return String(e.message).slice(0, 160); }
  };
  const [a, n, l2, l] = await Promise.all([F('old.html'), F(''), L('.lf-sheet.is-mid .lf-sh-bd { flex: 0 1 auto; }'), L()]);
  say('card/title/body/content/top on ' + b.version(), { shipped: a, fixed: n, solvaFixed: l2, solva: l });
  await b.close(); srv.close();
})().catch((e) => { say('crashed', { e: String(e.stack || e).slice(0, 400) }); process.exit(1); });
