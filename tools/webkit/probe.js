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
  const page = async (u, seed) => {
    const c = await b.newContext({ ...devices['iPhone 14 Pro Max'] });
    await c.addInitScript((s) => { for (const k in s) if (localStorage.getItem(k) === null) localStorage.setItem(k, s[k]); }, seed);
    const p = await c.newPage(); p.on('pageerror', (e) => say('pageerror', { u, m: String(e.message).slice(0, 200) }));
    await p.goto(B + u); await p.waitForTimeout(900); return p;
  };
  const S = { v: 1, seen: true, off: true, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1, own: { p: 150, c: 200, f: 60 } } };
  for (const f of ['old.html', '']) {
    const p = await page('/fuel2/' + f, { 'fuel2.v1': JSON.stringify(S), 'fuel2.asked.v1': '1', 'fuel2.cel.v1': '100000', 'fuel2.mode.v1': 'dark' });
    const out = {};
    for (const [n, js] of [['calories', 'fuCalSheet(tk())'], ['settings', "fuYouSheet('Settings', 'fuYouSet', fuYouSet, null, true)"]]) {
      try { await p.evaluate(js + ', 0'); await p.waitForTimeout(700); out[n] = await p.evaluate(read); await p.screenshot({ path: path.join(R, 'wk-' + (f ? 'old' : 'new') + '-' + n + '.png') }); await p.evaluate('fuCloseAll(), 0'); await p.waitForTimeout(500); } catch (e) { out[n] = String(e.message).slice(0, 160); }
    }
    say(f ? 'food as shipped' : 'food fixed', out);
  }
  const l = await page('/lift/', {});
  try { await l.evaluate("(() => { const w = document.createElement('div'); w.className = 'lf-rowbody'; lfSetFill(w); lfSheet({ title: 'Settings', body: w, cls: 'is-mid' }); })()"); await l.waitForTimeout(700); say('solva settings', await l.evaluate(read)); } catch (e) { say('solva settings', { e: String(e.message).slice(0, 200) }); }
  await b.close(); srv.close();
})().catch((e) => { say('crashed', { e: String(e.stack || e).slice(0, 400) }); process.exit(1); });
