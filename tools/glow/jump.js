/* DOES THE PAGE JUMP WHEN SOMETHING IS PRESSED? Every button in every part is pressed, and the height of its part is read on each frame after: a change is fine when it slides, and a jump when more than 14 px go by in one frame.   node jump.js [w]x[h] [part]/[parts] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, 'site'), [w, h] = (process.argv[2] || '390x664').split('x').map(Number);
const MT = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2' };
(async () => {
  const s = http.createServer((q, r) => { const f = path.join(root, q.url.replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': MT[path.extname(f)] || 'x' }); r.end(b); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 900, isMobile: w < 900 }); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('http://127.0.0.1:' + s.address().port + '/'); await p.waitForTimeout(900); let bad = 0, n = 0;
  const ids = await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; return [...document.querySelectorAll('main>section')].map((e) => e.id); }).then((l) => { const [k, m] = (process.argv[3] || '1/1').split('/').map(Number); return l.filter((x, i) => i % m === k - 1); });
  for (const id of ids) {
    await p.evaluate((id) => scrollTo(0, document.getElementById(id).offsetTop), id); await p.waitForTimeout(id === 'split' ? 3600 : 1100);
    const r = await p.evaluate(async (id) => {
      const e = document.getElementById(id), out = [], B = [...e.querySelectorAll('button')]; let k = 0;
      for (const b of B) {
        if (!b.isConnected || b.disabled || !b.offsetWidth) continue; k++; let l = e.offsetHeight, top = 0, a = l, dt = 0, t = performance.now(); b.click();
        await new Promise((r) => { const go = () => { const v = e.offsetHeight, m = performance.now(), d = Math.abs(v - l) / Math.max(1, (m - t) / 16.7); if (d > top) { top = d; dt = m - t; } l = v; t = m; if (m - a0 < 620) requestAnimationFrame(go); else r(); }; const a0 = t; requestAnimationFrame(go); });
        if (top > 14) out.push(`${(b.getAttribute('aria-label') || b.textContent).trim().slice(0, 26)}: ${a} to ${l}, ${Math.round(top)} px in a frame`);
      } return { k, out };
    }, id); n += r.k; bad += r.out.length; console.log((r.out.length ? 'JUMP ' : 'ok   ') + id, r.k, 'pressed', r.out.slice(0, 5).join(' | '));
  }
  console.log(bad ? bad + ' jumps' : 'no jumps', 'of', n); await b.close(); s.close();
})();
