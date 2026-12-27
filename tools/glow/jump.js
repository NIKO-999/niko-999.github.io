/* DOES ANYTHING JUMP WHEN SOMETHING IS PRESSED? Every button in every part is pressed, and where things are ON THE SCREEN is read on each frame after: the rows of the part, its foot and what is under it. A page may be laid out once and slid there, so the height of a part says nothing: what counts is what is seen. A jump is more than 14 px, and more than a fifth of the whole way, gone in the time of one frame.
   And in the split and the workout the thing that was pressed has to stay under the finger, to the pixel, while the page is scrolled once at most and laid out once at most: scrolled and laid out on every frame, it trembles.   node jump.js [w]x[h] [part]/[parts] [site folder] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.resolve(process.argv[4] || path.join(__dirname, 'site')), [w, h] = (process.argv[2] || '390x664').split('x').map(Number);
const MT = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2' };
(async () => {
  const s = http.createServer((q, r) => { const f = path.join(root, q.url.replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': MT[path.extname(f)] || 'x' }); r.end(b); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 900, isMobile: w < 900 }); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('http://127.0.0.1:' + s.address().port + '/'); await p.waitForTimeout(900); let bad = 0, n = 0;
  const ids = await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; return [...document.querySelectorAll('main>section')].map((e) => e.id); }).then((l) => { const [k, m] = (process.argv[3] || '1/1').split('/').map(Number); return l.filter((x, i) => i % m === k - 1); });
  for (const id of ids) {
    await p.evaluate((id) => scrollTo(0, document.getElementById(id).offsetTop), id); await p.waitForTimeout(id === 'split' ? 3600 : 1100);
    const r = await p.evaluate(async (id) => {
      const e = document.getElementById(id), out = [], B = [...e.querySelectorAll('button')], raf = () => new Promise(requestAnimationFrame), hold = id === 'split' || id === 'workout'; let k = 0;
      const seen = () => [...e.querySelectorAll('.tx,h2,#say,.d,.set,.chips,.ld'), ...document.querySelectorAll('main>section,footer')].filter((x) => x !== e && x.offsetWidth); /* not the part's own box: nothing is drawn on it, and it is what is in it that slides */
      for (const b of B) {
        if (!b.isConnected || b.disabled || !b.offsetWidth) continue; k++; if (id === 'workout') await new Promise((r) => setTimeout(r, 1500)); /* a finished lift is written down a second after its last tick, and is that tick's doing, not the next press's */ const at = b.getBoundingClientRect();
        if (at.top < 70 || at.bottom > innerHeight - 10) { scrollBy(0, at.top - innerHeight * .4); await raf(); await raf(); }
        const S = seen(), T = () => S.map((x) => x.getBoundingClientRect().top), y0 = b.getBoundingClientRect().top, ys = new Set([scrollY]), hs = new Set([e.offsetHeight]), way = S.map(() => 0), top = S.map(() => 0); let l = T(), t = await raf(), off = 0; const a0 = t; b.click();
        while (t - a0 < 760) { const m = await raf(), v = T(); v.forEach((q, i) => { const d = Math.abs(q - l[i]); way[i] += d; if (Math.max(q, l[i]) > 0 && Math.min(q, l[i]) < innerHeight) top[i] = Math.max(top[i], d / Math.max(1, (m - t) / 16.7)); }); ys.add(scrollY); hs.add(e.offsetHeight); if (b.isConnected) off = Math.max(off, Math.abs(b.getBoundingClientRect().top - y0)); l = v; t = m; }
        const who = (b.getAttribute('aria-label') || b.textContent).trim().slice(0, 26); let w = -1; top.forEach((d, i) => { if (d > 14 && d > way[i] / 5 && (w < 0 || d > top[w])) w = i; });
        if (w >= 0) out.push(`${who}: ${S[w].id || S[w].className || S[w].tagName} went ${Math.round(top[w])} of ${Math.round(way[w])} px in a frame`);
        if (hold && (off > 1 || ys.size > 2 || hs.size > 2)) out.push(`${who}: slid ${off.toFixed(1)} px from the finger, page scrolled ${ys.size - 1} times, laid out ${hs.size - 1} times`);
      } return { k, out };
    }, id); n += r.k; bad += r.out.length; console.log((r.out.length ? 'JUMP ' : 'ok   ') + id, r.k, 'pressed', r.out.slice(0, 5).join(' | '));
  }
  console.log(bad ? bad + ' jumps' : 'no jumps', 'of', n); await b.close(); s.close();
})();
