/* opens the studio (stage.html) with every screen on hand */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const root = path.join(__dirname, '../..'), DIR = path.resolve(process.env.DIR || '.'), RAW = DIR + '/raw', SCR = DIR + '/screens', SAM = process.env.PHONE === 'samsung', LIST = require(SAM ? '../samsung/list.js' : './list.js');
const T = { html: 'text/html', css: 'text/css', js: 'text/javascript', png: 'image/png', woff2: 'font/woff2' };
async function open(Q) {
  fs.mkdirSync(SCR, { recursive: true });
  const s = http.createServer((q, r) => { const u = q.url.split('?')[0], f = u.startsWith('/__s/') ? SCR + u.slice(4) : u.startsWith('/__r/') ? RAW + u.slice(4) : root + u; if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const base = 'http://127.0.0.1:' + s.address().port, b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  /* the clock and the battery go on each screen, on black, so nothing see-through is left in it */
  const need = [...new Set(Object.values(LIST).flatMap((a) => a.list.flatMap((q) => (q.p || []).map((x) => x.s)).concat((a.film || []).flat())))].filter((n) => !fs.existsSync(SCR + '/' + n + '.png') && fs.existsSync(RAW + '/' + n + '.png'));
  if (need.length) { const p = await b.newPage({ viewport: { width: 402, height: 870 }, deviceScaleFactor: 3 }); await p.goto(base + '/tools/stories/stage.html').catch(() => {});
    for (const n of need) { await p.setContent('<base href="' + base + '/"><style>body{margin:0;background:#000;width:402px;height:870px;overflow:hidden;position:relative}img{position:absolute;left:0;top:0;width:402px}</style><img src="/__r/' + n + '.png"><img src="/__r/bar-dark.png">'); await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode()))); await p.screenshot({ path: SCR + '/' + n + '.png', clip: { x: 0, y: 0, width: 402, height: 869.667 } }); } await p.close(); }
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => { console.error('page:', e.message); process.exitCode = 1; });
  await p.addInitScript((q) => { window.Q = q; }, Q); await p.goto(base + '/tools/stories/stage.html'); if (SAM) { await p.addScriptTag({ url: '/tools/samsung/samsung3d.js' }); await p.addStyleTag({ url: '/tools/samsung/say.css' }); } await p.evaluate(() => document.fonts.load('700 100px Inter'));
  const still = async (k, q) => { const A = LIST[k]; fs.mkdirSync(DIR + '/out/' + k, { recursive: true });
    await p.evaluate(async ([A, q]) => {
      for (const x of q.p || []) await tex(x.s);
      $('im').innerHTML = $('ct').innerHTML = $('tx').innerHTML = $('es').innerHTML = ''; $('end').style.visibility = q.end ? 'visible' : 'hidden';
      FL = A.floor || 1478; $('wall').style.opacity = q.end ? .3 : 1; pose(q.p || [], q.end ? 0 : 1);
      if (q.watch) { $('im').innerHTML = '<img src="/__r/watch-back.png" class="w" style="position:absolute;left:92px;top:560px;width:600px"><img src="/__r/watch-front.png" class="w" style="position:absolute;left:352px;top:806px;width:712px">'; }
      if (q.end) { $('ic').src = '/' + A.icon; ending(A); lock(A); } else say(q.h);
      if (q.name) { $('end').style.visibility = 'visible'; $('ic').src = '/' + A.icon; lock(A); }
      await Promise.all([...document.images].filter((i) => i.src).map((i) => i.decode()));
    }, [A, q]);
    await p.screenshot({ path: DIR + '/out/' + k + '/' + q.n + '.png' }); };
  return { p, still, LIST, DIR, end: async () => { await b.close(); s.close(); } };
}
module.exports = { open, LIST };
