/* ANY BADGES SIDE BY SIDE, drawn as the page you open draws them. How a new medal is judged: put it beside the ones in docs/MEDALS-GOLD-STANDARD.md and look.

   python3 -m http.server 8977            (in the repo root, in another terminal)
   node tools/badge-compare.js out.png --ids xmaseve,xmtree,mynew [--px 480] [--cols 4] [--turn -0.4] [--tap 0.5] [--bg '#0b0b0d'] [--src lift/index.html] [--locked]

   --turn  how far round it is, in radians: 0 front, 1.57 side, 3.4 back
   --tap   seconds since it was pressed; left out, it has not been
   --bloom   as its picture on the shelf is made, for a crystal
   --locked  as they stand before they are won: grey
   Ids are the badge's own; a Christmas medal's is xm and its name, as xmtree. A month's is m202612, with :3 (over the goal every week) or :4 (a record month) after it. */
const { chromium } = require('playwright-core'), fs = require('fs'), path = require('path');
const OUT = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
if (!OUT || OUT.startsWith('--') || !arg('ids')) { console.log('node tools/badge-compare.js out.png --ids xmaseve,xmtree [--px 480] [--cols 4] [--turn -0.4] [--tap 0.5] [--bg #0b0b0d] [--src lift/index.html]'); process.exit(1); }
const SRC = arg('src', path.join(__dirname, '..', 'lift', 'index.html'));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 800, height: 800 }, serviceWorkers: 'block' }); let bad = 0;
  p.on('console', (m) => { if (/shader|GLSL|ERROR: /i.test(m.text())) { bad++; console.log(m.text().slice(0, 500)); } }); p.on('pageerror', (e) => { bad++; console.log('ERR', e.message); });
  await p.route(/workers\.dev/, (r) => r.abort());
  await p.route('**/lift/index.html', (r) => { const h = fs.readFileSync(SRC, 'utf8'), i = h.lastIndexOf('})();'); r.fulfill({ body: h.slice(0, i) + 'window.__e=function(s){return eval(s)};' + h.slice(i), contentType: 'text/html' }); });
  await p.goto('http://127.0.0.1:8977/lift/index.html'); await p.waitForTimeout(1000);
  const o = await p.evaluate(async ([sz, cols, ry, tap, bg, ids, lock, bloom]) => {
    await __e('bdThree()');
    const T = __e('BD3'), r = __e('bdRenderer')(sz, sz, true), sc = new T.Scene(), cam = new T.PerspectiveCamera(22, 1, .1, 50), miss = [];
    sc.environment = __e('bdEnv')(r); __e('bdLights')(sc); cam.position.set(0, 0, 6.1);
    const c = document.createElement('canvas'); c.width = sz * cols; c.height = sz * Math.ceil(ids.length / cols); const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
    const all = __e('lfBadges()').concat(__e('lfXmAll()')); ['owner', 'creator', 'slayer', 'koi'].forEach((id) => { if (!all.some((q) => q.b.id === id)) all.push({ b: __e('BADGES').find((q) => q.id === id), d: '', p: null }); });
    ids.forEach((id, i) => { try {
      const mo = /^m(\d{4})(\d\d)(?::(\d))?$/.exec(id); if (mo) __e('BD_SCENE')[id.slice(0, 7)] = __e('crMonth'); const x = mo ? { b: { id: id.slice(0, 7), n: id, k: 'month', c: '#3b82f6', bk: ['', ''], gl: mo[2], t: +mo[3] || undefined, wk: lock ? [2, 4] : [4, 4] } } : all.find((q) => q.b.id === id); if (!x) throw new Error('no badge with that id'); x.d = lock ? '' : '2026-12-24';
      const m = __e('bdMake')(__e('bdSpec')(x), 'silver', 768); if (tap !== null && m.userData.tap) m.userData.tap(5 - tap); if (m.userData.cr) m.userData.cr(5);
      m.rotation.set(.14, ry, 0); sc.add(m); r.render(sc, cam); g.drawImage(bloom && __e('CR_ID')[id] ? __e('crBloom')(r.domElement, lock) : r.domElement, (i % cols) * sz, Math.floor(i / cols) * sz); sc.remove(m);
    } catch (e) { miss.push(id + ': ' + e.message); } });
    return { png: c.toDataURL('image/png'), miss };
  }, [+arg('px', 480), +arg('cols', 4), +arg('turn', -.4), arg('tap') === undefined ? null : +arg('tap'), arg('bg', '#0b0b0d'), arg('ids').split(','), process.argv.includes('--locked'), process.argv.includes('--bloom')]);
  fs.writeFileSync(OUT, Buffer.from(o.png.split(',')[1], 'base64')); o.miss.forEach((m) => console.log('MISSED', m)); await b.close();
  process.exit(o.miss.length || bad ? 1 : 0);
})();
