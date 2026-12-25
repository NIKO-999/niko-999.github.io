/* The Samsung: a Galaxy-style phone (crisp flat sides, tight corners, a punch-hole camera, three black lenses on one raised pill and two beside it, a pen), matched to a picture the owner sent,, made from tools/iphone/phone3d.js
   and used the same way. README.md beside this has how to show it.
   SAMSUNG3D(renderer, brand) -> pen, word and { group, screen, island, glass, setAccent, dispose }
   Units: the lit screen is exactly 1 x 2.163 at z = 0, centred. y up, z to the viewer; the body goes back from z = 0. */
window.SAMSUNG3D = function (renderer, brand) {
  'use strict';
  const T = THREE, PI = Math.PI;
  const SW = 1, SH = 2.163, SR = .046;         // lit screen
  const BZ = .012, OUT = .021, D = .125;        // bezel, outer edge (both past the screen), thickness
  const FR = .010, BR = .013, F0 = -.003;      // front and back edge rounding, where the metal starts
  const ZA = F0 - FR, ZB = -D + BR, ZC = (ZA + ZB) / 2, WH = (ZA - ZB) / 2;   // the flat of the side
  const BOW = .05, CROWN = .10;                // shading only: a hair of curve, so a flat side carries a gradient


  /* ---------- light: painted by direction, on black ---------- */
  const envScene = new T.Scene();
  const envMat = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 d;
      float bx(float v,float a,float b,float s){ return smoothstep(a-s,a+s,v)*(1.-smoothstep(b-s,b+s,v)); }
      float gs(float v,float m,float s){ v = (v-m)/s; return exp(-.5*v*v); }
      void main(){ vec3 n = normalize(d); float az = degrees(atan(n.x,n.z)), el = degrees(asin(n.y)); vec3 c = vec3(.010,.011,.013);
        float up = smoothstep(-40.,44.,el), len = bx(el,-58.,64.,14.), aa = abs(az);
        vec3 side = n.x > 0. ? vec3(1.,.985,.965) : vec3(.93,.965,1.);
        // tubes, soft at both edges: across a slightly crowned side each one is a long streak that slides as the phone turns
        c += side * len * (.25+.75*up) * (2.6 * gs(aa,66.,4.) + 6.5 * gs(aa,92.,3.) + 4.4 * gs(aa,121.,3.4) + 1.7 * gs(aa,152.,5.));
        // just enough between them that the metal is graphite and not a hole
        c += side * .22 * smoothstep(74.,92.,aa) * (.3+.7*up);
        // overhead bar, low bar
        c += vec3(1.) * 5. * gs(el,66.,5.) * (.3+.7*smoothstep(-.6,.5,n.z));
        c += vec3(.95,.97,1.) * 2.4 * gs(el,-62.,6.);
        // in front: one big soft lamp up to the left, falling away to nearly nothing, so a flat back is lit unevenly
        c += vec3(.95,.97,1.) * smoothstep(.1,.7,n.z) * (.10 + 2.6*gs(az,-24.,17.)*gs(el,27.,17.));
        // and one small lamp, which only the lens glass is sharp enough to show
        c += vec3(1.) * 16. * bx(length(vec2(az+15.,el-19.)),-9.,2.6,.8);
        gl_FragColor = vec4(c,1.);
        #include <encodings_fragment>
      }` });
  const envBall = new T.Mesh(new T.SphereGeometry(10, 32, 24), envMat); envScene.add(envBall);
  const pm = new T.PMREMGenerator(renderer), envRT = pm.fromScene(envScene, 0, .1, 50), env = envRT.texture;
  pm.dispose(); envBall.geometry.dispose(); envMat.dispose();

  /* ---------- materials ---------- */
  const uAcc = { value: new T.Color('#8f7bff').convertSRGBToLinear() };
  const lin = h => new T.Color(h).convertSRGBToLinear();
  const std = o => { o.envMap = env; o.dithering = true; if (o.color) o.color = lin(o.color); return new T.MeshStandardMaterial(o); };
  const accent = m => {                        // one soft strip of the accent, low on the left, seen only in the metal
    m.onBeforeCompile = s => { s.uniforms.uAcc = uAcc;
      s.fragmentShader = 'uniform vec3 uAcc;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 rr = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
          float a = max(0., dot(rr, normalize(vec3(-.80,-.52,-.12)))); totalEmissiveRadiance += uAcc * .34 * pow(a, 20.); }`); };
    return m; };
  const M = {
    metal: accent(std({ color: '#54555a', metalness: 1, roughness: .34 })),
    edge: std({ color: '#b4b5bb', metalness: 1, roughness: .3, emissive: 0x26272b }),
    shine: std({ color: '#6a6b71', metalness: 1, roughness: .18 }),
    ant: std({ color: '#2c2d30', metalness: 0, roughness: .6, envMapIntensity: .6 }),
    front: std({ color: '#020203', metalness: 0, roughness: .09, envMapIntensity: .3 }),
    back: std({ color: '#484746', metalness: .55, roughness: .5, envMapIntensity: 1 }),
    dark: std({ color: '#030304', metalness: 0, roughness: .7, envMapIntensity: .12 }),
    barrel: std({ color: '#101013', metalness: .2, roughness: .42, envMapIntensity: .55 }),
    coat: std({ color: '#14265c', metalness: 1, roughness: .16, envMapIntensity: .5 }),
    lens: std({ color: '#050507', metalness: 0, roughness: .16, envMapIntensity: 1.1 }),
    deep: std({ color: '#060608', metalness: .1, roughness: .45, envMapIntensity: .3 }),
    edge2: std({ color: '#5c5d63', metalness: 1, roughness: .28 }),
    lamp: std({ color: '#e8dcc4', metalness: .1, roughness: .3, envMapIntensity: .8 }),
    phos: std({ color: '#f0dba6', metalness: 0, roughness: .6, envMapIntensity: .8 }),
    cover: std({ color: '#000', metalness: 0, roughness: .03, envMapIntensity: .34, transparent: true, blending: T.AdditiveBlending, depthWrite: false }),
    sheen: std({ color: '#000', metalness: 0, roughness: .12, envMapIntensity: .12, transparent: true, blending: T.AdditiveBlending, depthWrite: false })
  };

  /* ---------- geometry builder: everything of one material ends up in one mesh ---------- */
  const B = {}, v = new T.Vector3();
  const buf = k => B[k] || (B[k] = { p: [], n: [], i: [] });
  const vert = (b, m, x, y, z, nx, ny, nz) => { v.set(x, y, z); if (m) v.applyMatrix4(m); b.p.push(v.x, v.y, v.z);
    v.set(nx, ny, nz); if (m) v.transformDirection(m); else v.normalize(); b.n.push(v.x, v.y, v.z); return b.p.length / 3 - 1; };

  // rounded rectangle, counter-clockwise from the foot of the right side; cuts = extra points per side as [position, tag]
  function rrect(hw, hh, r, seg, cuts, bow) {
    const P = [], ax = hw - r, ay = hh - r, bw = bow || 0; cuts = cuts || {};
    const side = (name, len, f) => { const c = [[-len, '']].concat(cuts[name] || []); c.forEach(q => P.push(f(q[0], q[1]))); };
    const corner = (cx, cy, a0, t0, t1) => { for (let i = 0; i <= seg; i++) { const a = a0 + PI / 2 * i / seg, s = a0 + t0 + (PI / 2 - t0 - t1) * i / seg;
      P.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a), sx: Math.cos(s), sy: Math.sin(s), t: '' }); } };
    const tx = Math.atan(bw * ay / hh), ty = Math.atan(bw * ax / hh);
    side('r', ay, (q, t) => ({ x: hw, y: q, nx: 1, ny: 0, sx: 1, sy: bw * q / hh, t })); corner(ax, ay, 0, tx, ty);
    side('t', ax, (q, t) => ({ x: -q, y: hh, nx: 0, ny: 1, sx: -bw * q / hh, sy: 1, t })); corner(-ax, ay, PI / 2, ty, tx);
    side('l', ay, (q, t) => ({ x: -hw, y: -q, nx: -1, ny: 0, sx: -1, sy: -bw * q / hh, t })); corner(-ax, -ay, PI, tx, ty);
    side('b', ax, (q, t) => ({ x: q, y: -hh, nx: 0, ny: -1, sx: bw * q / hh, sy: -1, t })); corner(ax, -ay, 1.5 * PI, ty, tx);
    return P;
  }
  const circle = n => { const P = []; for (let i = 0; i < n; i++) { const a = 2 * PI * i / n, x = Math.cos(a), y = Math.sin(a); P.push({ x: 0, y: 0, nx: x, ny: y, sx: x, sy: y, t: '' }); } return P; };

  // profile = [offset, z, normal out, normal z], top to bottom; pick(tag, k) may send a strip elsewhere or drop it
  function sweep(key, C, prof, m, inside, pick) {
    const N = C.length, seen = {}, s = inside ? -1 : 1;
    const at = (kk, j, k) => { const id = kk + '|' + j + '|' + k; if (id in seen) return seen[id]; const c = C[j], q = prof[k], l = Math.hypot(c.sx, c.sy);
      return seen[id] = vert(buf(kk), m, c.x + c.nx * q[0], c.y + c.ny * q[0], q[1], s * c.sx * q[2], s * c.sy * q[2], q[3] * l); };
    for (let j = 0; j < N; j++) { const j2 = (j + 1) % N; for (let k = 0; k < prof.length - 1; k++) {
      if (prof[k][4]) continue;                // a hard edge: this point only closes the strip above it
      const kk = pick ? pick(C[j].t, k) : key; if (!kk) continue;
      const a = at(kk, j, k), b = at(kk, j, k + 1), c = at(kk, j2, k), d = at(kk, j2, k + 1), I = buf(kk).i;
      if (inside) I.push(a, c, b, c, d, b); else I.push(a, b, c, c, b, d); } }
  }
  // flat lid facing +z, with holes; bx, by: shading bow
  function lid(key, pts, holes, z, m, bx, by, bz) {
    const b = buf(key), base = b.p.length / 3, all = pts.concat(...holes), tri = T.ShapeUtils.triangulateShape(pts, holes);
    all.forEach(q => vert(b, m, q.x, q.y, z, (bx || 0) * q.x, (by || 0) * q.y, 1));
    tri.forEach(t => { const A = all[t[0]], P = all[t[1]], Q = all[t[2]], up = (P.x - A.x) * (Q.y - A.y) - (P.y - A.y) * (Q.x - A.x) > 0;
      b.i.push(base + t[0], base + t[up ? 1 : 2], base + t[up ? 2 : 1]); });
  }
  const ring = (C, o) => { const R = []; C.forEach(c => { const x = c.x + c.nx * o, y = c.y + c.ny * o, l = R[R.length - 1]; if (!l || Math.hypot(l.x - x, l.y - y) > 1e-5) R.push(new T.Vector2(x, y)); });
    if (R.length > 1 && R[0].distanceTo(R[R.length - 1]) < 1e-5) R.pop(); return R; };
  const move = (R, x, y) => R.map(q => new T.Vector2(q.x + x, q.y + y));
  // a quarter round, normal from straight up (z) to straight out; e > 2 is a squarer shoulder
  const round = (o0, z0, o1, z1, n, up0, out1) => { const L = []; for (let i = 0; i <= n; i++) { const a = PI / 2 * i / n, s = Math.sin(a), c = Math.cos(a);
    const p = Math.atan(up0 || 0) + (PI / 2 - Math.atan(up0 || 0) - Math.atan(out1 || 0)) * i / n; L.push([o0 + (o1 - o0) * s, z1 + (z0 - z1) * c, Math.sin(p), Math.cos(p)]); } return L; };
  const mat = (x, y, z, X, Y, Z) => new T.Matrix4().makeBasis(X, Y, Z).setPosition(x, y, z), V = (x, y, z) => new T.Vector3(x, y, z);

  /* ---------- body ---------- */
  const HW = SW / 2, HH = SH / 2, XO = HW + OUT, YO = HH + OUT, SEG = 22, AW = .0165;
  const by = HH - SR, bxs = HW - SR;           // ends of the straights
  // antenna breaks: near both ends of the long sides, one on the top, one on the bottom
  const A1 = by - .075, wall = [-A1 + AW, A1 - AW];
  const long = [[-A1, 'a'], [wall[0], 'w'], [wall[1], 'a'], [A1, '']];
  const topw = [-.27, bxs - .03], botw = [-.245, bxs - .01];
  const body = rrect(HW, HH, SR, SEG, { r: long, l: long, t: [[topw[0] - AW, 'a'], [topw[0], '']], b: [[botw[0] - AW, 'a'], [botw[0], 'w'], [botw[1], '']] }, BOW);

  // front glass: one black sheet edge to edge, rolling off at the rim, then a hairline gap
  const plain = rrect(HW, HH, SR, SEG);
  lid('dark', ring(plain, BZ - .005), [], -.001, null, .01, .01);
  sweep('front', plain, round(BZ - .005, -.001, BZ, -.007, 5), null);
  sweep('dark', plain, [[BZ, -.007, 1, 0], [BZ + .0005, -.012, 0, 1], [BZ + .0014, F0 - .001, -1, 0]], null);

  // metal: front shoulder, flat, back shoulder, in one sweep
  // first a polished chamfer, the thin bright line round the glass, then the satin shoulder
  const CH = .0026; sweep('edge', body, [[BZ + .0012, F0, .25, .97], [BZ + .0012 + CH, F0 - .0011, .6, .8]], null);
  const cr = CROWN, fs = round(BZ + .0012 + CH, F0 - .0011, OUT, ZA, 9, .5, cr), bsN = [];
  for (let i = 0; i <= 11; i++) { const a = PI / 2 * i / 11, p = Math.atan(cr) + (PI / 2 - Math.atan(cr)) * i / 11; bsN.push([OUT - .013 * (1 - Math.cos(a)), ZB - BR * Math.sin(a), Math.cos(p), -Math.sin(p)]); }
  const prof = fs.concat(bsN), WK = fs.length - 1;
  sweep('metal', body, prof, null, false, (t, k) => t === 'a' ? 'ant' : t === 'w' && k === WK ? null : 'metal');

  // frames whose +z looks out of the phone
  const fR = (y, d) => mat(XO + (d || 0), y, ZC, V(0, 0, -1), V(0, 1, 0), V(1, 0, 0)), fL = (y, d) => mat(-XO - (d || 0), y, ZC, V(0, 0, 1), V(0, 1, 0), V(-1, 0, 0));
  const fB = (x, d) => mat(x, -YO - (d || 0), ZC, V(1, 0, 0), V(0, 0, 1), V(0, -1, 0)), fK = (x, y, z) => mat(x, y, z, V(-1, 0, 0), V(0, 1, 0), V(0, 0, -1));
  const box = (x0, x1, y0, y1) => [new T.Vector2(x0, y0), new T.Vector2(x1, y0), new T.Vector2(x1, y1), new T.Vector2(x0, y1)];
  const pocket = (C, m, o, deep, floor, lip) => {   // a real hole: small lip, wall, floor
    sweep('metal', C, [[o + lip, 0, -.2, 1], [o + lip * .4, -lip * .5, -.7, .7], [o, -lip * 1.4, -1, .15]].map(q => [q[0], q[1], -q[2], q[3]]), m, true);
    sweep('dark', C, [[o, -lip * 1.4, 1, 0], [o, -deep, 1, 0]], m, true); lid('dark', ring(C, o), [], -deep, m); };

  // side buttons, each standing in its own slot
  const GAP = .0032, BW = .0225;
  function button(f, y, len, up, key, r) {
    const C = rrect(BW, len / 2, BW - .0005, 8), m = f(y);
    pocket(C, m, GAP, .014, 0, .0016);
    sweep(key, C, round(-.0065, up, 0, up - .0065, 5, .12).concat([[0, -.013, 1, 0]]), m);
    lid(key, ring(C, -.0065), [], up, m, 7, .1);
    return move(ring(C, GAP + .0016), 0, y);
  }
  const R = [button(fR, .50, .36, .0085, 'metal'), button(fR, .13, .21, .0085, 'metal')], L = [];   // volume and power, both on the right
  lid('metal', box(-WH, WH, wall[0], wall[1]), R, 0, fR(0), cr / WH, BOW / HH);
  lid('metal', box(-WH, WH, wall[0], wall[1]), L, 0, fL(0), cr / WH, BOW / HH);

  // the foot: USB-C, screws, speaker and microphone holes
  const foot = [], usb = rrect(.064, .0215, .0212, 8), dot = circle(18), scr = circle(20);
  pocket(usb, fB(0), 0, .05, 0, .0022); foot.push(ring(usb, .0022));
  { const tg = rrect(.044, .0055, .002, 3), m = fB(0); sweep('barrel', tg, [[0, -.014, 1, 0], [0, -.05, 1, 0]], m); lid('dark', ring(tg, 0), [], -.014, m); }
  const hole = x => { pocket(dot, fB(x), .0118, .02, 0, .0014); foot.push(move(ring(dot, .0132), x, 0)); }; hole(-.15);
  { const sp = rrect(.085, .0115, .0113, 6); pocket(sp, fB(.24), 0, .03, 0, .0014); foot.push(move(ring(sp, .0014), .24, 0)); }   // the speaker is one slot
  lid('metal', box(botw[0], botw[1], -WH, WH), foot, 0, fB(0), BOW / HH, cr / WH);

  /* ---------- back: one sheet of matt glass, and each camera in a ring of its own ---------- */
  const zb = -D, bk = fK(0, 0, zb), shell = rrect(HW, HH, SR, SEG), pcy = 0;
  const panel = rrect(XO - .0145, YO - .0145, SR + OUT - .0145, 14);
  const LR = .1, X1 = -.318, X2 = -.052, PY = .640, PW = .152, GAPY = .262, PT = .014;     // the pill: middle, half width, lens spacing, height
  // [x, y, how big its inside is, outer radius, what it stands on]
  const lens = [[X1, PY + GAPY, .74, .121, PT], [X1, PY, .74, .121, PT], [X1, PY - GAPY, .74, .121, PT], [X2, .918, .40, .074, 0], [X2, .640, .40, .074, 0]], holes = [], c48 = circle(72), c24 = circle(24);
  { const pill = rrect(PW, GAPY + PW, PW - .0005, 30), m = fK(-X1, PY, zb), fil = []; for (let i = 0; i <= 5; i++) { const a = PI / 2 * i / 5; fil.push([.004 * (1 - Math.cos(a)), .004 * (1 - Math.sin(a)) + .001, Math.cos(a), Math.sin(a)]); }
    sweep('edge2', pill, round(-.005, PT, 0, PT - .005, 6).concat(fil), m);
    lid('back', ring(pill, -.005), [GAPY, 0, -GAPY].map(y => move(ring(c48, LR * .74), 0, y)), PT, m, .3, .15); }
  lens.forEach(q => { holes.push(move(ring(c48, LR * q[2]), q[0], q[1])); const k = q[2], m = fK(-q[0], q[1], zb - q[4]).scale(V(k, k, k)), r = q[3] / k, h = (q[4] ? .017 : .015) / k, e = .007 / k;
    // a thin dark collar, then one black glass, rounded over at its edge
    sweep('edge2', c48, [[r + .004 / k, .0015 / k, .3, 1], [r + .0062 / k, 0, .8, .6]], m); sweep('edge2', c48, [[r, .0015 / k, 0, 1], [r + .004 / k, .0015 / k, 0, 1]].reverse(), m, true);
    sweep('lens', c48, round(r - e, h, r, h - e, 7).concat([[r, -.004 / k, 1, 0]]), m);
    sweep('lens', c48, [[.080, h, 0, 1], [r - e, h, 0, 1]].reverse(), m, true);
    // the barrel steps down inside
    const st = (r0, z0, r1, z1) => { const w = r0 - r1, g = z0 - z1, l = Math.hypot(w, g); sweep('deep', c48, [[r0, z0, g / l, w / l], [r1, z1, g / l, w / l]], m, true); };
    st(.080, h, .078, .006); st(.078, .006, .066, .003); st(.066, .003, .060, -.010); st(.060, -.010, .052, -.011); st(.052, -.011, .047, -.022);
    const dome = []; for (let i = 0; i <= 7; i++) { const a = .75 * (1 - i / 7); dome.push([.047 * Math.sin(a) / Math.sin(.75), -.022 + .047 / Math.sin(.75) * (Math.cos(a) - Math.cos(.75)), Math.sin(a), Math.cos(a)]); }
    dome.reverse(); sweep('coat', c48, dome, m);
    sweep('cover', c48, [[0, h + .001, 0, 1], [.05, h + .0008, .12, 1], [.081, h + .0002, .3, 1]], m); });
  // flash, LiDAR, microphone
  const fx = X2;
  [[fx, .779, .044, 'lamp']].forEach(q => { holes.push(move(ring(c24, q[2] * .72), q[0], q[1])); const m = fK(-q[0], q[1], zb - .002).scale(V(.72, .72, .72));
    sweep('shine', c24, [[q[2], 0, .6, .8], [q[2] - .003, -.002, .8, .6]], m, true); sweep('dark', c24, [[q[2] - .003, -.002, 1, 0], [q[2] - .003, -.006, 1, 0]], m, true);
    if (q[3] === 'lamp') { sweep('lamp', c24, [[.017, -.0048, -.5, .86], [.021, -.0040, 0, 1], [.027, -.0046, .45, .9], [.029, -.0046, -.3, .95], [.036, -.0040, .1, 1], [.0408, -.0056, .7, .7]], m);
      const sq = rrect(.0135, .0135, .004, 4); sweep('barrel', c24, [[0, -.0056, 0, 1], [.0175, -.0052, 0, 1]], m); lid('phos', ring(sq, 0), [], -.0045, m);
      sweep('cover', c24, [[0, -.0015, 0, 1], [.018, -.0018, .3, 1], [.0408, -.0030, .8, 1]], m); }
    else lid('front', ring(c24, q[2] - .003), [], -.004, m, .8, .8); });
  lid('metal', ring(shell, OUT - .013), holes, 0, bk, .26, .13);
  sweep('dark', panel, [[.0016, .0003, 0, 1], [-.001, .0003, 0, 1]], bk);
  sweep('back', panel, round(-.004, .0014, 0, .0003, 3), bk); lid('back', ring(panel, -.004), holes, .0014, bk, .34, .17);

  /* ---------- meshes ---------- */
  const group = new T.Group(), geos = []; let tris = 0;
  Object.keys(B).forEach(k => { const b = B[k], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); g.setIndex(b.i);
    const me = new T.Mesh(g, M[k]); me.name = k; if (k === 'cover') me.renderOrder = 3; geos.push(g); tris += b.i.length / 3; group.add(me); });
  const flat = (hw, hh, r, seg) => { const s = ring(rrect(hw, hh, r, seg), 0), g = new T.ShapeGeometry(new T.Shape(s)), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / (2 * hw) + .5, p.getY(i) / (2 * hh) + .5); geos.push(g); tris += g.index.count / 3; return g; };
  // transparent: the app pictures have see-through areas with junk colour under them; they fall on the black glass
  const sg = flat(HW, HH, SR, SEG), screen = new T.Mesh(sg, new T.MeshBasicMaterial({ toneMapped: false, transparent: true })); screen.name = 'screen'; group.add(screen);
  const island = new T.Mesh(flat(.0225, .0225, .0224, 14), new T.MeshBasicMaterial({ color: 0, toneMapped: false })); island.position.set(0, HH - .062, .0008); island.name = 'island';
  const eyeM = std({ color: '#101026', metalness: .6, roughness: .3, envMapIntensity: .25 }), eye = new T.Mesh(new T.CircleGeometry(.011, 24), eyeM); eye.position.set(0, 0, .0004); island.add(eye); tris += 24; geos.push(eye.geometry);
  // a faint rim and a glint, or the hole is lost on a black screen
  const rimM = new T.MeshBasicMaterial({ color: 0x34363f, toneMapped: false }), rim = new T.Mesh(new T.RingGeometry(.0205, .0245, 40), rimM), dotM = new T.MeshBasicMaterial({ color: 0x5a6390, toneMapped: false }), glint = new T.Mesh(new T.CircleGeometry(.0042, 16), dotM);
  rim.position.z = .0005; glint.position.set(-.004, .005, .0008); island.add(rim, glint); geos.push(rim.geometry, glint.geometry);
  group.add(island);
  const glass = new T.Mesh(flat(HW + BZ - .005, HH + BZ - .005, SR + BZ - .005, SEG), M.sheen); glass.position.z = .002; glass.renderOrder = 2; glass.name = 'glass'; group.add(glass);

  // the word on the back, a shade off the glass, as theirs is: brand = false leaves it off
  const wc = document.createElement('canvas'), wx = wc.getContext('2d'); wc.width = 1024; wc.height = 160; wx.font = '700 128px Inter, Arial, sans-serif'; wx.textAlign = 'center'; wx.textBaseline = 'middle'; wx.fillStyle = '#fff'; if ('letterSpacing' in wx) wx.letterSpacing = '10px'; wx.fillText('SAMSUNG', 512, 84);
  const wt = new T.CanvasTexture(wc); wt.anisotropy = 8; const wm = std({ color: '#0c0c0e', metalness: .6, roughness: .25 }); wm.alphaMap = wt; wm.transparent = true; wm.depthWrite = false;
  const word = new T.Mesh(new T.PlaneGeometry(.42, .0656), wm); word.rotation.y = PI; word.position.set(0, -.735, zb - .0022); word.visible = brand !== false; group.add(word); geos.push(word.geometry);
  // the pen, standing beside the back and leaning on it; hidden until asked for
  const pen = new T.Group(), penM = std({ color: '#77787e', metalness: .85, roughness: .4 }), pl = (pts, sq) => { const g = new T.LatheGeometry(pts.map(q => new T.Vector2(q[0], q[1])), 40), o = new T.Mesh(g, penM); o.scale.z = sq; geos.push(g); pen.add(o); };
  pl([[0, 0], [.004, .002], [.006, .035], [.0125, .04], [.030, .15], [.034, .19], [.034, 1.27], [.031, 1.275], [.0, 1.276]], .78); pl([[.0, 1.27], [.022, 1.27], [.022, 1.335], [.034, 1.337], [.035, 1.352], [.030, 1.357], [0, 1.357]], .78);
  { const c = rrect(.0125, .05, .0124, 8), g = new T.ExtrudeGeometry(new T.Shape(ring(c, 0)), { depth: .003, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 3 }), o = new T.Mesh(g, penM); o.position.set(0, .42, -.0265); o.rotation.y = PI; geos.push(g); pen.add(o); }
  pen.position.set(.80, -YO, -D / 2); pen.rotation.z = Math.atan2(.225, 1.33); pen.visible = false; group.add(pen);

  return { group, screen, island, glass, pen, word, triangles: tris,
    setAccent(hex) { uAcc.value.set(hex).convertSRGBToLinear(); },
    dispose() { geos.forEach(g => g.dispose()); Object.keys(M).forEach(k => M[k].dispose()); screen.material.dispose(); island.material.dispose(); eyeM.dispose(); rimM.dispose(); wt.dispose(); wm.dispose(); penM.dispose(); dotM.dispose(); envRT.dispose(); } };
};
