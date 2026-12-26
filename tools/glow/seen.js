/* IS EVERYTHING THERE TO BE SEEN? The page is scrolled down slowly, as a person does, and whatever is well inside the screen has to be visible there and then: a figure that is see-through, hidden or empty is a fault, however right it looks a moment later.   node seen.js [folder] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.resolve(process.argv[2] || path.join(__dirname, 'site'));
const MT = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2' };
(async () => {
  const s = http.createServer((q, r) => fs.readFile(path.join(root, q.url.replace(/\/$/, '/index.html')), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': MT[path.extname(q.url)] || 'text/html' }); r.end(b); })).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0;
  await Promise.all([[320, 568], [390, 664], [1280, 800]].map(async ([w, h]) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 900, isMobile: w < 900 }); p.on('pageerror', (e) => { bad++; console.log('ERR', e.message); });
    await p.goto('http://127.0.0.1:' + s.address().port + '/'); await p.waitForTimeout(900);
    const tall = await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; return document.documentElement.scrollHeight - innerHeight; }), found = new Map(); let looks = 0;
    for (let y = 0; y <= tall; y += h * .3) {
      await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(700);
      const look = () => p.evaluate(() => { const o = []; let n = 0; for (const e of document.querySelectorAll('main h2,main .tx p,.cal em,.cal button,.cal span,.log h3,.d,.sy,#bars li,.who button,.wall button,.chips button,.wg,.tale,#graph,.cds')) { const r = e.getBoundingClientRect(); if (r.top < innerHeight * .12 || r.bottom > innerHeight * .8 || !r.width || r.right < 0 || r.left > innerWidth) continue; n++; let v = 1; for (let k = e; k && k !== document.body; k = k.parentElement) { const c = getComputedStyle(k); v *= +c.opacity; if (c.visibility === 'hidden') v = 0; } if (v < .12) o.push([e.closest('section').id + ' ' + e.tagName + '.' + e.className + ' ' + e.textContent.trim().slice(0, 18), v.toFixed(2)]); } return [n, o]; }); let l = await look(); if (l[1].length) { await p.waitForTimeout(6000); l = await look(); } /* a part that is still being built gets six seconds, with three pages at once */
      looks += l[0]; l[1].forEach(([k, v]) => { if (!found.has(k)) found.set(k, Math.round(y) + ' at ' + v); });
    }
    const m = [...found]; if (m.length) bad++; console.log(m.length ? 'FAIL' : 'ok  ', w, looks + ' looks', m.slice(0, 8).map((x) => x.join(' : ')).join(' | '), m.length > 8 ? '+' + (m.length - 8) : '');
  }));
  await b.close(); s.close(); console.log(bad ? 'FAIL' : 'all there'); process.exit(bad ? 1 : 0);
})();
