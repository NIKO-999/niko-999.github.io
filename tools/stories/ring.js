/* THE ENDING IS THE WEBSITE'S OWN, in Ember: its last screen with the words, the icon and the links taken off, so only the ring of light and the stars are left.
     DIR=work node tools/stories/ring.js      writes work/raw/ring.png, 1080 x 1920, and says where the ring's middle is */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const root = path.join(__dirname, '../..'), OUT = path.resolve(process.env.DIR || '.') + '/raw', T = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', jpg: 'image/jpeg', json: 'application/json', svg: 'image/svg+xml' };
(async () => {
  const s = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5 });
  await p.goto('http://127.0.0.1:' + s.address().port + '/solva/world.html#ember'); await p.waitForTimeout(3500);
  await p.evaluate(() => scrollTo(0, 1e6)); await p.waitForTimeout(4500);
  const at = await p.evaluate(() => { const e = document.querySelector('#end').getBoundingClientRect(), i = document.querySelector('#end img').getBoundingClientRect(); return { y: (i.top + i.height / 2) * 2.5, icon: i.width * 2.5, name: getComputedStyle(document.querySelector('#end b')).fontSize, look: document.documentElement.dataset.look || location.hash, a: getComputedStyle(document.documentElement).getPropertyValue('--a') }; });
  await p.screenshot({ path: OUT + '/end-full.png' });
  await p.addStyleTag({ content: '#hd,#end,.foot,#rig .sl,#rig .bdy{visibility:hidden!important}#hd *,#end *,.foot *{visibility:hidden!important}' }); await p.waitForTimeout(400); await p.screenshot({ path: OUT + '/ring.png' }); console.log(JSON.stringify(at));
  await b.close(); s.close();
})();
