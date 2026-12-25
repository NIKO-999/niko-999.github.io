/* The Samsung's own shapes, written out for Blender.   node dump.js phone.json */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  await p.addScriptTag({ path: path.join(__dirname, '../../lift/three.min.js') }); await p.addScriptTag({ path: path.join(__dirname, 'samsung3d.js') });
  const o = await p.evaluate(() => { const ph = SAMSUNG3D(new THREE.WebGLRenderer()), out = []; ph.pen.visible = true; ph.group.updateMatrixWorld(true);
    ph.group.traverse((m) => { if (!m.isMesh || m === ph.screen || m === ph.glass || m === ph.island || m.parent === ph.island) return;
      const g = m.geometry.clone().applyMatrix4(m.matrixWorld), n = g.attributes.position.count, r = (a) => Array.from(a, (v) => +v.toFixed(6));
      out.push({ n: m.parent === ph.pen ? 'pen' : m.name, p: r(g.attributes.position.array), v: r(g.attributes.normal.array), i: g.index ? Array.from(g.index.array) : [...Array(n).keys()] }); });
    return out; });
  fs.writeFileSync(process.argv[2], JSON.stringify(o)); await b.close();
})();
