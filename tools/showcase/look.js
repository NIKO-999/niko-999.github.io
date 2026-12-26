/* PHOTOGRAPH THE PAGE: DIR=work node look.js 390x844 "hero:0 hero:1.5 say:0,3 y:1800 #share ..."  into work/look. Every moment can be asked for, so what moves by itself is looked at too. */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const D = path.resolve(process.env.DIR || '.'), SITE = D + '/site', OUT = D + '/look', [W, H] = (process.argv[2] || '390x844').split('x').map(Number), ASK = (process.argv[3] || 'hero:0').split(' '), MIME = { html: 'text/html', css: 'text/css', js: 'text/javascript', webp: 'image/webp', mp4: 'video/mp4', woff2: 'font/woff2' };
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const s = http.createServer((q, r) => { let f = path.join(SITE, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); }); }); await new Promise((k) => s.listen(0, k));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: +process.env.DPR || 2, reducedMotion: process.env.CALM ? 'reduce' : 'no-preference', isMobile: W < 700, hasTouch: W < 700 }), p = await c.newPage();
  p.on('pageerror', (e) => console.log('PAGEERROR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('console', m.text())); p.on('response', (r) => r.status() > 399 && console.log(r.status(), r.url()));
  await p.goto('http://127.0.0.1:' + s.address().port + '/'); await p.addStyleTag({ content: 'html{scroll-behavior:auto!important}' }); await p.waitForFunction(() => window.__hero && document.fonts.status === 'loaded'); await p.waitForTimeout(900);
  console.log(JSON.stringify(await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, tall: document.documentElement.scrollHeight, out: [...document.querySelectorAll('main *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && /^(H\d|P|LI|B|A|SPAN|BUTTON)$/.test(e.tagName) && !e.closest('.fan,.scene,.sc'); }).slice(0, 5).map((e) => e.tagName + ':' + e.textContent.slice(0, 30)) }))));
  let n = 0; for (const a of ASK) { const [k, v = ''] = a.split(':'), name = (process.env.TAG || W) + '-' + String(n++).padStart(2, '0'); 
    if (k === 'hero') { await p.evaluate((x) => { scrollTo(0, 0); __hero(x, 1); }, +v); await p.waitForTimeout(500); await p.evaluate((x) => __hero(x, 1), +v); }
    else if (k === 'say') { const [i, t] = v.split(',').map(Number); await p.evaluate(([i, t]) => { document.querySelector('#scene').scrollIntoView({ block: 'center' }); __say(i, t); }, [i, t]); await p.waitForTimeout(1500); }
    else if (k === 'fan') { await p.evaluate((i) => { document.querySelector('#share').scrollIntoView({ block: 'start' }); __fan(i); }, +v); await p.waitForTimeout(1500); }
    else if (k === 'run') { const [n, q] = v.split(','); await p.evaluate(([n, q]) => { const e = document.querySelector({ watch: '.p-w', dial: '.p-dial', tale: '.p-tale' }[n]); e.scrollIntoView({ block: 'center' }); }, [n, q]); await p.waitForTimeout(900); await p.evaluate(([n, q]) => __run[n](+q), [n, q]); await p.waitForTimeout(700); }
    else if (k === 'film') { await p.evaluate((n) => document.querySelector(`[data-film=${n}]`).scrollIntoView({ block: 'center' }), v); await p.waitForTimeout(2600); }
    else if (k === 'medal') { await p.evaluate((i) => { document.querySelector('#medals').scrollIntoView({ block: 'start' }); __medal(i); }, +v); await p.waitForTimeout(2600); }
    else if (k === 'y') { await p.evaluate((y) => scrollTo(0, y), +v); await p.waitForTimeout(2300); }
    else { await p.evaluate(([q, d]) => { const e = document.querySelectorAll(q)[d || 0]; e.scrollIntoView({ block: 'start' }); scrollBy(0, -64); }, [k, +v]); await p.waitForTimeout(2300); }
    await p.screenshot({ path: OUT + '/' + name + '.png' }); }
  await b.close(); s.close();
})();
