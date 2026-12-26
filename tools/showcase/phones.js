/* THE PHONES ON THE PAGE, all the gold standard one (docs/IPHONE-GOLD-STANDARD.md), each with a real screen on it and nothing behind.
     DIR=work node phones.js           into work/ph
   Two poses a pair, turned towards each other. "blank" is a phone with nothing on: the page lays a moving screen over it, so its four corners are written to corners.json. */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const DIR = process.env.DIR || '.', RAW = DIR + '/raw', OUT = DIR + '/ph', ROOT = path.join(__dirname, '../..'), W = 900, H = 1560, PH = .9;
const L = [3, 17, -2], R = [4, -21, 3], uri = (f) => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
const JOBS = [['home', L], ['coach', R], ['trend', L], ['plans', L], ['plan', R], ['cal', L], ['freeze', R], ['month-track', L], ['month-pr', R], ['badges-l', L], ['medal', R], ['friends', L], ['friend', R], ['cycle', L], ['cyclelog', R], ['blank', [6, -19, 3]], ['blank', [5, 20, -3], 'blank-l']];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const only = process.argv[2] ? process.argv[2].split(',') : null, b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const q = await b.newPage({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2.6 }), p = await b.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', (e) => { console.error(e.message); process.exitCode = 1; });
  await p.setContent('<style>html,body{margin:0;background:transparent}canvas{display:block}</style><canvas id="c"></canvas>'); await p.addScriptTag({ path: ROOT + '/lift/three.min.js' }); await p.addScriptTag({ path: ROOT + '/tools/iphone/phone3d.js' });
  await p.evaluate(([W, H, PH]) => {
    const Rn = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), alpha: true, antialias: true, preserveDrawingBuffer: true }); Rn.setPixelRatio(1); Rn.setSize(W, H); Rn.setClearColor(0, 0); Rn.outputEncoding = THREE.sRGBEncoding; Rn.toneMapping = THREE.ACESFilmicToneMapping; Rn.toneMappingExposure = 1.12;
    const ph = PHONE3D(Rn), s = new THREE.Scene(), w = H * PH / 2.25, z = w * 7.9, k = Math.PI / 180; ph.setAccent('#ff6b35'); ph.group.scale.setScalar(w); s.add(ph.group); const cam = new THREE.PerspectiveCamera(2 * Math.atan(H / 2 / z) / k, W / H, z / 20, z * 4); cam.position.z = z;
    window.pose = async (src, [x, y, r]) => {
      if (src) { const im = new Image(); im.src = src; await im.decode(); const t = new THREE.Texture(im); t.encoding = THREE.sRGBEncoding; t.anisotropy = Rn.capabilities.getMaxAnisotropy(); t.needsUpdate = true; ph.screen.material.map = t; ph.screen.material.color && ph.screen.material.color.set(0xffffff); } else { const c = document.createElement('canvas'); c.width = c.height = 4; c.getContext('2d').fillRect(0, 0, 4, 4); ph.screen.material.map = new THREE.CanvasTexture(c); }
      ph.screen.material.needsUpdate = true; ph.glass.visible = !!src; ph.group.rotation.set(-x * k, y * k, -r * k); Rn.render(s, cam); ph.group.updateMatrixWorld(true); cam.updateMatrixWorld(true);
      return [[-.5, 1.0815], [.5, 1.0815], [.5, -1.0815], [-.5, -1.0815]].map(([a, d]) => { const v = new THREE.Vector3(a, d, 0).applyMatrix4(ph.group.matrixWorld).project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; });
    };
  }, [W, H, PH]);
  const C = {};
  for (const [n, at, as] of JOBS) { if (only && !only.includes(as || n)) continue; let src = null;
    if (n !== 'blank') { await q.setContent(`<style>body{margin:0;background:#000;overflow:hidden}img{position:absolute;left:0;top:0;width:402px}</style><img src="${uri(RAW + '/' + n + '.png')}"><img src="${uri(RAW + '/bar-dark.png')}">`); await q.waitForTimeout(80); src = 'data:image/png;base64,' + (await q.screenshot({ clip: { x: 0, y: 0, width: 402, height: 869.5 } })).toString('base64'); }
    C[as || n] = await p.evaluate(([s, a]) => pose(s, a), [src, at]); await p.screenshot({ path: OUT + '/' + (as || n) + '.png', omitBackground: true }); }
  const f = OUT + '/corners.json', old = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : {}; fs.writeFileSync(f, JSON.stringify(Object.assign(old, C))); console.log(Object.keys(C).length, 'phones'); await b.close();
})();
