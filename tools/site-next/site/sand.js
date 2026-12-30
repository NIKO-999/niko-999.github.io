/* THE APP'S OWN SAND, copied by tools/site-next/sand.py out of lift/index.html: do not edit it here */
window.SAND = (function () {
function lfReduced() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
var lfAsh = { rand: function (s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }, col: function () { return [255, 107, 53]; } };
var lfSand = {
  c: null, gl: null, no: 0, sure: 0, bad: 0, L: [], bx: '', had: null,
  fig: function (t, px) {
    t = String(t); px = Math.round(px); var key = t + '/' + px, L = this.L, i; for (i = 0; i < L.length; i++) if (L[i].key === key) return L[i];
    var Q = px > 200 ? 1 : 2, r = lfAsh.rand(7), x = document.createElement('canvas').getContext('2d'), fn = '800 ' + px * Q + 'px Inter, system-ui, sans-serif'; x.font = fn; var ls = 'letterSpacing' in x ? -.035 * px * Q : 0; if (ls) x.letterSpacing = ls + 'px';
    var W = Math.ceil(x.measureText(t).width) + 12 * Q, H = Math.ceil(px * 1.12 * Q); x.canvas.width = W; x.canvas.height = H; x = x.canvas.getContext('2d', { willReadFrequently: true }); x.font = fn; if (ls) x.letterSpacing = ls + 'px'; x.textAlign = 'center'; x.fillText(t, W / 2 - ls / 2, H / 2 + px * Q * .364);
    var d = x.getImageData(0, 0, W, H).data, on = function (a, b) { return a >= 0 && b >= 0 && a < W && b < H && d[(b * W + a) * 4 + 3] > 128; }, F = [], E = [], u, v, y;
    for (y = 0; y < H; y++) for (i = 0; i < W; i++) if (on(i, y)) { F.push(i, y); if (!on(i - 1, y) || !on(i + 1, y) || !on(i, y - 1) || !on(i, y + 1)) { var nx = 0, ny = 0; for (v = -3; v < 4; v++) for (u = -3; u < 4; u++) if (!on(i + u, y + v)) { nx += u; ny += v; } var l = Math.sqrt(nx * nx + ny * ny) || 1; E.push(i, y, nx / l, ny / l); } }
    var n = Math.max(3000, Math.min(26000, Math.round(F.length / 2 / (Q * Q) * 3.5))), nl = Math.min(90, n / 60 | 0), nf = n * (t.length > 2 ? .5 : .41) | 0, ne = n * (t.length > 2 ? .13 : .06) | 0, D = Math.max(6, px * .17), P = { key: key, t: t, px: px, n: n, W: W / Q, H: H / Q, a: new Float32Array(n * 4), b: new Float32Array(n * 4), c: new Float32Array(n * 4) };
    for (i = 0; i < n; i++) {
      var k = i < nf ? 0 : i < nf + ne ? 2 : i < n - nl ? 1 : 3, s = k ? E : F, w = k ? 4 : 2, j = (r() * (s.length / w) | 0) * w, z = k === 1 ? (r() * 2 - 1) * D : i % 2 ? D : -D; if (!s.length) break;
      P.a.set([(s[j] + r()) / Q - W / Q / 2, (s[j + 1] + r()) / Q - H / Q / 2, z, k], i * 4); P.b.set([k ? s[j + 2] : 0, k ? s[j + 3] : 0, k < 3 && r() < .006 ? 1 : 0, 0], i * 4); P.c.set([r(), r(), r(), r()], i * 4);
    }
    L.push(P); if (L.length > 14) { var o = L.shift(); if (o.gb && this.gl) o.gb.forEach(function (q) { lfSand.gl.deleteBuffer(q); }); } return P;
  },
  pts: function (n, say) {
    var P = { key: 'p' + n + Math.random(), t: 'p', px: 134, n: n, W: 88, H: 88, own: 1, a: new Float32Array(n * 4), b: new Float32Array(n * 4), c: new Float32Array(n * 4), d: new Float32Array(n * 4) }, r = lfAsh.rand(19);
    for (var i = 0; i < n; i++) { var q = say(i, r); P.a.set(q[0], i * 4); P.d.set(q[1], i * 4); P.b.set([0, 0, q[3] ? 1 : 0, 0], i * 4); P.c.set([r(), q[2], r(), r()], i * 4); } return P;
  },
  free: function (P) { var gl = this.gl; if (gl && P.on === gl) (P.gb || []).concat(P.gd || []).forEach(function (b) { gl.deleteBuffer(b); }); P.gb = P.gd = null; if (this.o && this.o.P === P) { this.o = null; if (this.c && this.c.parentNode) this.c.parentNode.removeChild(this.c); this.bx = ''; } },
  ang: function (P, T) { return lfReduced() ? P.W > 150 ? 0 : -.5 : Math.max(.16, Math.min(.86, 74 / P.W)) * Math.sin(T * .52 - 1.1); },
  up: function () {
    if (window.__lfCalm) this.no = 1; if (this.no) return null; if (this.gl && !this.gl.isContextLost()) return this.gl; this.bx = ''; this.sure = 0; this.had = null; this.L.forEach(function (p) { p.gb = p.gd = null; }); if (this.c && this.c.parentNode) this.c.parentNode.removeChild(this.c); this.c = document.createElement('canvas'); this.c.className = 'agl'; this.c.setAttribute('aria-hidden', 'true'); var gl = null;
    try { gl = this.c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); } catch (e) {}
    var p = gl && gl.createProgram(), sh = function (t, x) { var q = gl.createShader(t); gl.shaderSource(q, x); gl.compileShader(q); gl.attachShader(p, q); }; if (!p) { this.no = 1; return null; }
    sh(gl.VERTEX_SHADER, 'precision highp float;attribute vec4 a,b,c,d;uniform vec2 R,O,Y,X;uniform float t,k,Z,g,p,q,S,D,h,l,G,z,j,E;uniform vec3 f,C;varying vec4 v;float M(float u){u=clamp(u,0.,1.);return u*u*u*(u*(6.*u-15.)+10.);}'
      + 'void main(){float H=min(1.,length(a.xy/Y)*.72),e=M(p*1.42-.42*mix(c.z,c.z*.4+H*.6,E)),n0=h*E,L0=0.,R0=e,th=c.x*6.2832;'
      + 'if(n0>.5){L0=M((p-(1.-min(1.,length(d.xy/X)*.72))*.16-c.z*.1)/.36);R0=M((p-.36-H*.2-c.z*.1)/.34);e=max(1.-L0,R0);}'
      + 'vec2 Q=clamp(a.xy/Y,-1.,1.);Q*=sqrt(1.-Q.yx*Q.yx*.5)*Y*vec2(1.06,1.02);float U=fract(c.y*7.31+c.x*3.7);'
      + 'vec3 w=vec3(cos(th),sin(th),c.w*2.-1.),s=vec3(Q*(.24+U)+w.xy*vec2(1.,.5)*(6.+44.*c.y*c.y)*z,w.z*60.*z),J=s;s.xy+=vec2(sin(t*.7+c.x*50.),cos(t*.6+c.y*50.))*7.*z;'
      + 'float y=(1.-e)*mix(.1,.35,j);s.xy=mat2(cos(y),sin(y),-sin(y),cos(y))*s.xy;s=mix(s,d.xyz,h);float m=mix(sin(3.14159*e)*h,L0*(1.-R0),n0);'
      + 'vec3 P=mix(mix(s,J,L0),a.xyz,R0)+w*vec3(1.,mix(1.,.5,E),.6)*S*m*(.35+c.y)*mix(1.,.26,E)+vec3(0.,D*m*(.4+c.w),0.);P+=w*vec3(1.1,.95,.6)*G*G*(110.+260.*c.y);'
      + 'if(a.w>2.5)P=vec3(Q*1.5+w.xy*(30.+90.*c.y)*z+vec2(sin(t*.12+c.x*40.),cos(t*.1+c.y*40.))*12.,0.);'
      + 'float A=a.w>2.5?0.:g,x=cos(A),r=sin(A),V=(P.z*x-P.x*r*j)*Z;P=vec3(P.x*x+P.z*r,P.y,-P.x*r+P.z*x)*Z;vec3 N=vec3(b.x*x,b.y,-b.x*r);float o=560./(560.-P.z);vec2 T=P.xy*o+O;'
      + 'vec2 F=T-f.xy;float L=length(F);if(L<46.)T+=F/(L+1.)*(46.-L)*.75*f.z;'
      + 'float i=a.w>1.5?.62:a.w>.5?.22+.78*max(0.,dot(N,normalize(vec3(-.75,-.35,.55)))):.40,n=mix(.16,1.,smoothstep(-20.*Z*z,16.*Z*z,V));'
      + 'float B=mix(mix((.10+.18*c.w)*smoothstep(0.,.22,p),.34,h),i*n*(.55+.45*c.y),mix(e,abs(e*2.-1.),h*(1.-E)));if(a.w>2.5)B=.15*(.4+c.y)*smoothstep(.3,1.,max(p,h));'
      + 'vec2 I=min(T,R-T);B*=mix(1.,smoothstep(1.,20.,I.y)*smoothstep(0.,9.,I.x),E);'
      + 'float W=.72+.28*sin(t*(1.+c.x*1.7)+c.y*60.),X=b.z;vec3 K=mix(vec3(.80,.78,.77),vec3(1.),step(1.5,a.w)*e);K=mix(K,C,X);B*=mix(1.,W*1.6,X)*(1.-G);'
      + 'v=vec4(K,B*l);gl_PointSize=(.95+c.y*c.y*.8+X*1.7)*q*k*mix(1.,o,.7);gl_Position=vec4(T.x*2./R.x-1.,1.-T.y*2./R.y,0.,1.);}');
    sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec4 v;void main(){float d=length(gl_PointCoord-.5)*2.,a=smoothstep(1.,.35,d)*.95*v.a;gl_FragColor=vec4(v.rgb*a,a*.6);}');
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { this.no = 1; return null; } gl.useProgram(p); this.u = {}; for (var i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { var nm = gl.getActiveUniform(p, i).name; this.u[nm] = gl.getUniformLocation(p, nm); }
    this.at = ['a', 'b', 'c', 'd'].map(function (q) { return gl.getAttribLocation(p, q); }); this.at.forEach(function (q) { gl.enableVertexAttribArray(q); }); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return this.gl = gl;
  },
  buf: function (d) { var gl = this.gl, b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; },
  from: function (P, A) { var d = new Float32Array(P.n * 4); for (var i = 0; i < P.n; i++) { var j = (i * 7919 % A.n) * 4; d[i * 4] = A.a[j]; d[i * 4 + 1] = A.a[j + 1]; d[i * 4 + 2] = A.a[j + 2]; d[i * 4 + 3] = A.a[j + 3]; } return d; },
  draw: function (cv, W, H, DP, T, o) {
    var P = o.P, g2, ang = o.ang == null ? this.ang(P, T) : o.ang, Z = o.Z || 1, gs = P.px > 200 ? 1.55 : P.t.length > 3 ? .92 : 1, z = Math.max(.42, Math.min(1.7, P.px / 134)); if (!P.n) return; this.o = null;
    var gl = this.up(), w = Math.round(W * DP), h = Math.round(H * DP);
    if (!gl) { g2 = cv.getContext('2d'); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } g2.setTransform(DP, 0, 0, DP, 0, 0); g2.clearRect(0, 0, W, H); this.cpu(g2, T, o, ang, Z, gs, z); return; }
    var c = this.c, st = c.style; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } if (c.previousSibling !== cv) { cv.parentNode.insertBefore(c, cv.nextSibling); st.zIndex = getComputedStyle(cv).zIndex; }
    var bx = [cv.offsetLeft, cv.offsetTop, cv.offsetWidth, cv.offsetHeight], bk = bx.join(); if (bk !== this.bx) { this.bx = bk; ['left', 'top', 'width', 'height'].forEach(function (q, i) { st[q] = bx[i] + 'px'; }); }
    if (P.on !== gl) { P.on = gl; P.gb = P.gd = P.gk = null; } if (!P.gb) P.gb = [this.buf(P.a), this.buf(P.b), this.buf(P.c)]; if (P.own && !P.gd) P.gd = this.buf(P.d); if (o.A && !P.own && P.gk !== o.A.key) { if (P.gd) gl.deleteBuffer(P.gd); P.gd = this.buf(this.from(P, o.A)); P.gk = o.A.key; }
    var C = lfAsh.col(); this.o = { P: P, w: w, h: h, v: { R: [W, H], O: [o.x, o.y], f: o.f ? [o.f.x, o.f.y, o.f.k] : [0, 0, 0], C: [C[0] / 255, C[1] / 255, C[2] / 255], t: T % 4000, k: DP, Z: Z, g: ang, p: o.p, q: gs, S: o.S || 0, D: o.D || 0, h: o.A || P.own ? 1 : 0, E: P.own ? 0 : 1, Y: this.ell(P), X: this.ell(o.A || P), l: (o.l == null ? 1 : o.l) * (P.t.length > 3 ? 1.35 : 1.12), G: o.G || 0, z: z, j: Math.min(1, Math.pow(88 * z / P.W, 2)) } }; this.ink();
  },
  ink: function () {
    var gl = this.gl, o = this.o, me = this; if (!gl || !o || !this.c.isConnected) return; gl.viewport(0, 0, o.w, o.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    [o.P.gb[0], o.P.gb[1], o.P.gb[2], o.P.gd || o.P.gb[0]].forEach(function (b, i) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(me.at[i], 4, gl.FLOAT, false, 0, 0); });
    for (var k in o.v) { var x = o.v[k]; if (x.length === 3) gl.uniform3fv(this.u[k], x); else if (x.length === 2) gl.uniform2fv(this.u[k], x); else gl.uniform1f(this.u[k], x); } gl.drawArrays(gl.POINTS, 0, o.P.n);
    if (!this.sure && o.v.p > .97 && o.v.l > 1 && !o.v.G) { var q = new Uint8Array(o.w * 4), hit = 0; for (var j = 1; j < 24 && !hit; j++) { gl.readPixels(0, o.h * j / 24 | 0, o.w, 1, gl.RGBA, gl.UNSIGNED_BYTE, q); for (var i = 3; i < q.length; i += 4) if (q[i] > 6) { hit = 1; break; } } if (hit) { this.sure = 1; this.bad = 0; } else { this.drop(); if (++this.bad > 1) this.no = 1; } }
  },
  ell: function (P) { return [Math.max(8, P.W / 2 - 6), P.px * .37]; },
  cpu: function (g, T, o, ang, Z, gs, z) {
    var P = o.P, st = Math.max(1, Math.ceil(P.n / 5200)), C = lfAsh.col(), ca = Math.cos(ang), sa = Math.sin(ang), A = o.A, l = o.l == null ? 1 : o.l, G = o.G || 0, el2 = this.ell(P), el3 = this.ell(A || P), sm = function (u) { u = Math.max(0, Math.min(1, u)); return u * u * u * (u * (6 * u - 15) + 10); }, CH = g.canvas.clientHeight || 1e4, sz = 1.35 * gs * (st > 3 ? 1.35 : 1);
    for (var i = 0; i < P.n; i += st) {
      var j = i * 4, a = P.a, k = a[j + 3], c0 = P.c[j], c1 = P.c[j + 1], c3 = P.c[j + 3], c2 = P.c[j + 2], eh = P.own ? 0 : Math.min(1, Math.sqrt(a[j] * a[j] / (el2[0] * el2[0]) + a[j + 1] * a[j + 1] / (el2[1] * el2[1])) * .72), e = sm(o.p * 1.42 - .42 * (P.own ? c2 : c2 * .4 + eh * .6)), L0 = 0, R0 = e, th = c0 * 6.2832, wx = Math.cos(th), wy = Math.sin(th), fx, fy, fz, m = 0; if (k > 2.5) continue; var qx = Math.max(-1, Math.min(1, a[j] / el2[0])), qy = Math.max(-1, Math.min(1, a[j + 1] / el2[1])), uu = (c1 * 7.31 + c0 * 3.7) % 1, rr = 6 + 44 * c1 * c1, jx = qx * Math.sqrt(1 - qy * qy * .5) * el2[0] * 1.06 * (.24 + uu) + wx * rr * z, jy = qy * Math.sqrt(1 - qx * qx * .5) * el2[1] * 1.02 * (.24 + uu) + wy * .5 * rr * z, jz = (c3 * 2 - 1) * 60 * z;
      if (P.own) { fx = P.d[j]; fy = P.d[j + 1]; fz = P.d[j + 2]; m = Math.sin(Math.PI * e); } else if (A) { var q = (i * 7919 % A.n) * 4; fx = A.a[q]; fy = A.a[q + 1]; fz = A.a[q + 2]; L0 = sm((o.p - (1 - Math.min(1, Math.sqrt(fx * fx / (el3[0] * el3[0]) + fy * fy / (el3[1] * el3[1])) * .72)) * .16 - c2 * .1) / .36); R0 = sm((o.p - .36 - eh * .2 - c2 * .1) / .34); e = Math.max(1 - L0, R0); m = L0 * (1 - R0); } else { fx = jx; fy = jy; fz = jz; }
      var sp = (o.S || 0) * m * (.35 + c1) * (P.own ? 1 : .26), X = fx + (jx - fx) * L0, Y = fy + (jy - fy) * L0, V = fz + (jz - fz) * L0; X += (a[j] - X) * R0 + wx * (sp + G * G * (110 + 260 * c1)); Y += (a[j + 1] - Y) * R0 + wy * (sp * (P.own ? 1 : .5) + G * G * (110 + 260 * c1)) + (o.D || 0) * m * (.4 + c3); V += (a[j + 2] - V) * R0;
      var X2 = (X * ca + V * sa) * Z, Z2 = (-X * sa + V * ca) * Z, ps = 560 / (560 - Z2), lit = k > 1.5 ? .62 : k > .5 ? .22 + .78 * Math.max(0, (-.75 * P.b[j] * ca - .35 * P.b[j + 1] - .55 * P.b[j] * sa) / .994) : .4, dp = .3 + .7 * Math.max(0, Math.min(1, ((V * ca - X * sa * Math.min(1, Math.pow(88 * z / P.W, 2))) * Z + 20 * z) / (36 * z))), star = P.b[j + 2];
      var al = (A || P.own ? .34 : (.10 + .18 * c3) * Math.min(1, o.p / .22)) * (1 - e) + lit * dp * (.55 + .45 * c1) * e; al = Math.min(1, al * (star ? 1.5 : 1.25) * l * (1 - G)); if (!P.own) { var ey = o.y + Y * Z * ps; al *= Math.max(0, Math.min(1, (Math.min(ey, CH - ey) - 1) / 19)); } if (al < .02) continue;
      g.globalAlpha = al; g.fillStyle = star ? 'rgb(' + C.join() + ')' : '#e9e6e4'; var s = sz * (star ? 2 : 1); g.fillRect(o.x + X2 * ps - s / 2, o.y + Y * Z * ps - s / 2, s, s);
    }
    g.globalAlpha = 1;
  },
  drop: function () { var gl = this.gl, x; this.gl = this.o = null; this.bx = ''; this.sure = 0; this.L.forEach(function (p) { p.gb = p.gd = p.gk = null; }); if (this.c && this.c.parentNode) this.c.parentNode.removeChild(this.c); if (gl && (x = gl.getExtension('WEBGL_lose_context'))) x.loseContext(); },
  warm: function () { var gl = this.up(); if (!gl || this.c.isConnected) return; var P = this.fig('3', 134); this.c.width = this.c.height = 32; P.on = gl; if (!P.gb) P.gb = [this.buf(P.a), this.buf(P.b), this.buf(P.c)]; this.at.forEach(function (q, i) { gl.bindBuffer(gl.ARRAY_BUFFER, P.gb[i] || P.gb[0]); gl.vertexAttribPointer(q, 4, gl.FLOAT, false, 0, 0); }); gl.viewport(0, 0, 32, 32); gl.drawArrays(gl.POINTS, 0, 64); gl.flush(); }
};
function lfSandFinger(cv) { var f = { x: 0, y: 0, k: 0, on: 0, step: function (dt) { this.k += ((this.on ? 1 : 0) - this.k) * Math.min(1, dt * 11); return this.k > .01 ? this : null; } }; cv.addEventListener('pointermove', function (e) { var b = cv.getBoundingClientRect(); f.x = e.clientX - b.left; f.y = e.clientY - b.top; f.on = 1; }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (k) { cv.addEventListener(k, function () { f.on = 0; }); }); return f; }
document.addEventListener('visibilitychange', function () { if (!document.hidden && lfSand.gl) lfSand.drop(); });
lfSand.finger = lfSandFinger; return lfSand;
})();
