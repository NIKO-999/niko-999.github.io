/* The phones, the words and where everything landed.   DIR=work [Q=2] node stage.js     out: work/ph-<i>.png, work/words-<i>.png, work/at.json */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), L = require('./' + (process.env.LIST || 'list') + '.js'), DIR = process.env.DIR || '.', Q = +process.env.Q || 2, root = path.join(__dirname, '../..');
const uri = (f, t) => 'data:' + t + ';base64,' + fs.readFileSync(f).toString('base64');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: L.W, height: L.H }, deviceScaleFactor: Q }); p.on('pageerror', (e) => { console.error(e.message); process.exitCode = 1; });
  await p.setContent('<style>html,body{margin:0;background:transparent}canvas{display:block;width:' + L.W + 'px;height:' + L.H + 'px}</style><canvas id="c"></canvas>');
  await p.addScriptTag({ path: root + '/lift/three.min.js' }); await p.addScriptTag({ path: root + '/tools/iphone/phone3d.js' });
  const at = await p.evaluate(async ([L, Q, S]) => {
    const R = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(Q); R.setSize(L.W, L.H, false); R.setClearColor(0, 0); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
    const Z = 5200, W3 = L.W * 3, cam = new THREE.PerspectiveCamera(2 * Math.atan(L.H / 2 / Z) * 180 / Math.PI, W3 / L.H, 500, 12000), sc = new THREE.Scene(), K = Math.PI / 180, at = []; cam.position.z = Z;
    const PH = L.phones || L.list.map((a, i) => ({ dim: .34, z: i === 1 ? 160 : 0, ...a.phone, x: (i + .5) * L.W + (a.phone.x || 0) })); for (const [i, q] of PH.entries()) { const ph = PHONE3D(R), im = new Image(); im.src = S[i]; await im.decode(); const t = new THREE.Texture(im); t.encoding = THREE.sRGBEncoding; t.anisotropy = R.capabilities.getMaxAnisotropy(); t.needsUpdate = true;
      ph.screen.material.map = t; ph.screen.material.color.setScalar(q.dim); ph.screen.material.needsUpdate = true; ph.island.visible = false; ph.setAccent('#ff6b35'); ph.group.rotation.order = 'ZXY'; ph.group.scale.setScalar(q.k); ph.group.rotation.set(-(q.t || 0) * K, q.r * K, -q.l * K);
      ph.group.position.set(q.x - W3 / 2, L.H / 2 - q.top - 1.0815 * q.k * Math.cos((q.t || 0) * K), q.z || 0); sc.add(ph.group); ph.group.updateMatrixWorld(true);
      cam.updateMatrixWorld(); at.push([[-.5, 1.0815], [.5, 1.0815], [.5, -1.0815], [-.5, -1.0815]].map(([x, y]) => { const v = new THREE.Vector3(x, y, 0).applyMatrix4(ph.group.matrixWorld).project(cam); return [(v.x + 1) / 2 * W3, (1 - v.y) / 2 * L.H]; })); }
    window.shot = (i) => { cam.setViewOffset(W3, L.H, i * L.W, 0, L.W, L.H); R.render(sc, cam); }; return at;
  }, [L, Q, (L.phones || L.list.map((a) => a.phone)).map((q) => uri(DIR + '/screens/' + q.s + '.png', 'image/png'))]);
  fs.writeFileSync(DIR + '/at.json', JSON.stringify({ at, L }));
  for (const i of [0, 1, 2]) { await p.evaluate((i) => shot(i), i); await p.screenshot({ path: DIR + '/ph-' + i + '.png', omitBackground: true }); }
  await p.setContent(`<style>@font-face{font-family:Inter;src:url(${uri(root + '/solva/inter-dark.woff2', 'font/woff2')});font-weight:100 900}html,body{margin:0;width:${L.W}px;height:${L.H}px;overflow:hidden;background:transparent;font-family:Inter;-webkit-font-smoothing:antialiased}
    h1{position:absolute;left:0;right:0;top:${L.top || 104}px;margin:0;text-align:center;font-weight:700;font-size:${L.h1 || 176}px;letter-spacing:-.05em;line-height:1;color:#fff}h1 b{display:block;font-weight:inherit;font-size:88px;letter-spacing:-.045em;margin-top:18px;color:#ff6b35}h1 i{font-style:normal;color:#ff6b35}h1 b.sub{font-size:${L.sub}px;font-weight:420;letter-spacing:-.02em;line-height:1.36;margin-top:30px;color:#a1a1a8}
    #k{position:absolute;left:0;right:0;top:1330px;height:62px;display:flex;justify-content:center;align-items:center;gap:15px;font-weight:750;font-size:47px;letter-spacing:-.045em;color:#f5f5f7;text-shadow:0 0 14px #ff6b35,0 0 44px #ff6b35}#k img{width:62px;height:62px;border-radius:14.5px}</style><h1></h1><div id="k" ${L.lock === 0 ? 'hidden style="display:none"' : ''}><img src="${uri(root + '/lift/icon-512.png', 'image/png')}">Solva</div>`);
  await p.evaluate(() => document.fonts.load('700 100px Inter'));
  for (const [i, a] of L.list.entries()) { await p.evaluate(([h, u]) => { document.querySelector('h1').innerHTML = h[0] + '<b' + (u ? ' class="sub"' : '') + '>' + h[1] + '</b>'; }, [a.h, !!L.sub]); await p.screenshot({ path: DIR + '/words-' + i + '.png', omitBackground: true }); }
  await b.close();
})();
