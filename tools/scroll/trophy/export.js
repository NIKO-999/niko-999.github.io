/* THE APP'S OWN 3D MEDALS, TAKEN OUT WHOLE for the trophy room: node export.js <out> sq5,v1m,...
   Each is built by the app itself (bdMake) and written as plain meshes: <id>.json says what they are made of, <id>.bin holds the points. room.py puts them under real lights. Sparks and light shells are left behind: the room has its own light. */
const fs = require('fs'), path = require('path'), { openApp } = require('../../ads/app.js'), ROOT = path.join(__dirname, '../../..'), [, , OUT, IDS] = process.argv;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const p = await openApp({ mode: 'dark', skin: 'ember', dpr: 1 });
  await p.route(/\/lift\/(index\.html)?(\?.*)?$/, (r) => { let t = fs.readFileSync(ROOT + '/lift/index.html', 'utf8'); const i = t.lastIndexOf('})();'); r.fulfill({ contentType: 'text/html', body: t.slice(0, i) + 'window.__b={bdThree,bdMake,bdSpec,bdSetFace,lfBadges,get T(){return BD3}};' + t.slice(i) }); });
  await p.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); }); await p.goto(p.url().split('?')[0] + '?m'); await p.waitForTimeout(1200);
  for (const id of IDS.split(',')) {
    const o = await p.evaluate(async (id) => {
      const B = window.__b; await B.bdThree(); const T = B.T, x = B.lfBadges().find((q) => q.b.id === id); if (!x) return null; x.d = '2026-10-24';
      const g = B.bdMake(B.bdSpec(x), 'silver', 1024); if (g.userData.cr) g.userData.cr(2); g.updateMatrixWorld(true);
      const parts = [], mats = [], seen = new Map(), chunks = []; let off = 0, left = [];
      const add = (a) => { const f = new Uint8Array(a.buffer, a.byteOffset, a.byteLength), at = off; chunks.push(f); off += f.length; return [at, a.length]; };
      const pic = (t) => { if (!t || !t.image || !(t.image.width > 0)) return null; const c = document.createElement('canvas'); c.width = t.image.width; c.height = t.image.height; const cx = c.getContext('2d'); if (t.image.data) { const im = cx.createImageData(c.width, c.height), d = t.image.data, z = d.length / c.width / c.height; for (let i = 0; i < c.width * c.height; i++) { for (let j = 0; j < 4; j++) im.data[i * 4 + j] = j < z ? d[i * z + j] * (d instanceof Float32Array ? 255 : 1) : j < 3 ? d[i * z] : 255; } cx.putImageData(im, 0, 0); } else cx.drawImage(t.image, 0, 0); return { png: c.toDataURL('image/png'), flip: t.flipY, rep: [t.repeat.x, t.repeat.y], off: [t.offset.x, t.offset.y], wrap: t.wrapS }; };
      const col = (c) => (c ? [c.r, c.g, c.b] : null);
      const mat = (m) => { if (seen.has(m)) return seen.get(m); const k = mats.length; mats.push({ type: m.type, c: col(m.color), metal: m.metalness, rough: m.roughness, coat: m.clearcoat, coatR: m.clearcoatRoughness, em: col(m.emissive), emI: m.emissiveIntensity, op: m.opacity, tr: !!m.transparent, vc: !!m.vertexColors, flat: !!m.flatShading, side: m.side, trans: m.transmission, map: pic(m.map), emMap: pic(m.emissiveMap), nMap: pic(m.normalMap), nS: m.normalScale && m.normalScale.x, rMap: pic(m.roughnessMap), mMap: pic(m.metalnessMap), env: m.envMapIntensity, u: m.uniforms && m.uniforms.c ? col(m.uniforms.c.value) : null, uo: m.uniforms && m.uniforms.o ? m.uniforms.o.value : null }); seen.set(m, k); return k; };
      const V = new T.Vector3(), N = new T.Vector3(), M = new T.Matrix4(), NM = new T.Matrix3(), I = new T.Matrix4();
      const vis = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
      g.traverse((o) => {
        if (!o.isMesh || !vis(o)) { if (o.isPoints) left.push('points'); return; }
        const ge = o.geometry, P = ge.attributes.position, Nn = ge.attributes.normal, UV = ge.attributes.uv, C = ge.attributes.color, ix = ge.index, n = P.count, cnt = o.isInstancedMesh ? o.count : 1;
        const ms = [].concat(o.material), gr = Array.isArray(o.material) ? ge.groups : [{ start: 0, count: ix ? ix.count : n, materialIndex: 0 }];
        for (const q of gr) {
          const m = ms[q.materialIndex]; if (!m || (m.transparent && m.opacity < .02)) continue;
          const len = Math.min(q.count, (ix ? ix.count : n) - q.start), pos = new Float32Array(n * cnt * 3), nor = new Float32Array(n * cnt * 3), uv = UV ? new Float32Array(n * cnt * 2) : null, vc = C || o.instanceColor ? new Float32Array(n * cnt * 3) : null, id2 = new Uint32Array(len * cnt);
          for (let k = 0; k < cnt; k++) {
            M.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(k, I); M.multiply(I); } NM.getNormalMatrix(M); const b = k * n;
            for (let i = 0; i < n; i++) { V.fromBufferAttribute(P, i).applyMatrix4(M); pos.set([V.x, V.y, V.z], (b + i) * 3); if (Nn) { N.fromBufferAttribute(Nn, i).applyMatrix3(NM).normalize(); nor.set([N.x, N.y, N.z], (b + i) * 3); } if (uv) uv.set([UV.getX(i), UV.getY(i)], (b + i) * 2); if (vc) { let r = 1, gg = 1, bb = 1; if (C) { r = C.getX(i); gg = C.getY(i); bb = C.getZ(i); } if (o.instanceColor) { r *= o.instanceColor.getX(k); gg *= o.instanceColor.getY(k); bb *= o.instanceColor.getZ(k); } vc.set([r, gg, bb], (b + i) * 3); } }
            for (let i = 0; i < len; i++) id2[k * len + i] = b + (ix ? ix.getX(q.start + i) : q.start + i);
          }
          parts.push({ m: mat(m), pos: add(pos), nor: Nn ? add(nor) : null, uv: uv ? add(uv) : null, vc: vc ? add(vc) : null, idx: add(id2) });
        }
      });
      const all = new Uint8Array(off); let w = 0; chunks.forEach((c) => { all.set(c, w); w += c.length; }); let s = ''; for (let i = 0; i < all.length; i += 32768) s += String.fromCharCode.apply(null, all.subarray(i, i + 32768));
      const bx = new T.Box3().setFromObject(g); return { n: x.b.n, d: x.b.d, parts, mats, left: left.length, box: [bx.min.toArray(), bx.max.toArray()], bin: btoa(s) };
    }, id);
    if (!o) { console.log('no', id); continue; }
    fs.writeFileSync(OUT + '/' + id + '.bin', Buffer.from(o.bin, 'base64')); delete o.bin; fs.writeFileSync(OUT + '/' + id + '.json', JSON.stringify(o)); console.log(id, '|', o.n, '|', o.d, '|', o.parts.length, 'parts', o.mats.length, 'mats', [...new Set(o.mats.map((m) => m.type))].join(','), JSON.stringify(o.box.map((v) => v.map((z) => +z.toFixed(2)))));
  }
  await p.end();
})();
