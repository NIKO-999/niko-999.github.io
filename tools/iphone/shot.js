/* Pictures and video frames of the gold standard iPhone, with any screen on it. Read docs/IPHONE-GOLD-STANDARD.md first.
     node tools/iphone/shot.js screen.png out-dir "6,-28,2" "42,0,-28"      one still an angle (tilt, turn, lean, in degrees)
     TURN=90 node tools/iphone/shot.js screen.png out-dir "7,28,-2"         90 frames of one full turn, for a video
   SIZE=1080x1920  the picture; PH=.62  how much of its height the phone takes; ACCENT=#a35aed  its one tinted reflection;
   BG=#000  the ground, or leave it out for a clear one; ISLAND=0  if the screen already has its own; PHONE=samsung  the Samsung in its place, PEN=1 with its pen.
   The screen is 1 wide to 2.163 tall (1206 x 2609 is sharp) and must not be see-through. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [, , screen, out, ...angles] = process.argv, E = process.env;
if (!screen || !out || !angles.length) { console.error('node shot.js screen.png out-dir "tilt,turn,lean" ...'); process.exit(1); }
const [W, H] = (E.SIZE || '1080x1920').split('x').map(Number), N = +E.TURN || 0, root = path.join(__dirname, '../..');
const ext = path.extname(screen).slice(1).replace('jpg', 'jpeg');
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  await p.setContent('<style>html,body{margin:0;background:' + (E.BG || 'transparent') + '}canvas{display:block}</style><canvas id="c"></canvas>');
  await p.addScriptTag({ path: path.join(root, 'lift/three.min.js') });
  await p.addScriptTag({ path: path.join(__dirname, E.PHONE === 'samsung' ? '../samsung/samsung3d.js' : 'phone3d.js') });
  await p.evaluate(async o => {
    const R = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), alpha: true, antialias: true, preserveDrawingBuffer: true });
    R.setPixelRatio(1); R.setSize(o.W, o.H); R.setClearColor(0, 0);
    R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
    const im = new Image(); im.src = o.src; await im.decode();
    const t = new THREE.Texture(im); t.encoding = THREE.sRGBEncoding; t.anisotropy = R.capabilities.getMaxAnisotropy(); t.needsUpdate = true;
    const ph = (window.SAMSUNG3D || window.PHONE3D)(R), s = new THREE.Scene(), w = o.H * o.PH / 2.25, z = w * 7.9;
    ph.screen.material.map = t; ph.screen.material.needsUpdate = true; ph.island.visible = o.island; if (ph.pen) ph.pen.visible = o.pen; ph.setAccent(o.accent); ph.group.scale.setScalar(w); s.add(ph.group);
    const cam = new THREE.PerspectiveCamera(2 * Math.atan(o.H / 2 / z) * 180 / Math.PI, o.W / o.H, z / 20, z * 4); cam.position.z = z;
    window.pose = (x, y, r) => { const k = Math.PI / 180; ph.group.rotation.set(-x * k, y * k, -r * k); R.render(s, cam); };
  }, { W, H, PH: +(E.PH || .62), island: E.ISLAND !== '0', pen: E.PEN === '1', accent: E.ACCENT || '#a35aed', src: 'data:image/' + ext + ';base64,' + fs.readFileSync(screen).toString('base64') });
  const save = (a, n) => p.evaluate(a => pose(...a), a).then(() => p.screenshot({ path: path.join(out, n + '.png'), omitBackground: true }));
  for (const [i, a] of angles.entries()) {
    const [x, y, r] = a.split(',').map(Number);
    if (N) for (let f = 0; f < N; f++) await save([x, y + 360 * f / N, r], 'turn' + (i || '') + '-' + String(f).padStart(4, '0'));
    else await save([x, y, r], 'iphone-' + i);
  }
  await b.close();
})();
