/* CUT OUT OF THE APP by tools/food-site/parts.py. Do not edit: change fuel2/index.html and run that again. */
/* the ball stands still while it is off the screen: its clock is the page's, which can be stopped */
window.FOOD = (function () {
  var rafs = [], on = true, real = window.requestAnimationFrame.bind(window);
  function requestAnimationFrame(f) { if (on) return real(f); rafs.push(f); return 0; }
  function run(v) { if (v === on) return; on = v; if (v) { var q = rafs; rafs = []; q.forEach(function (f) { real(f); }); } }
  function fuReduced() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
var fuRgbs = {}, fuAccN = null;
function fuRgb(c) { return (fuRgbs[c] || (fuRgbs[c] = fuRgbOf(c))).slice(); }
function fuRgbOf(c) { var x = document.createElement('canvas'); x.width = x.height = 1; x = x.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [].slice.call(x.getImageData(0, 0, 1, 1).data, 0, 3).map(function (v) { return v / 255; }); }
function fuAcc() { return fuAccN || (fuAccN = fuRgb(getComputedStyle(document.documentElement).getPropertyValue('--log').trim()).map(function (v) { return v * 255; })); }
var ORB_V = ['precision highp float;attribute vec4 a;uniform float t,l,g,k;uniform vec3 m,h;varying vec4 w;',
  'void main(){vec3 n=a.xyz;float e=max(l,0.),y=t*.16+g*.7,c=cos(y),s=sin(y);n=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);n=vec3(n.x,n.y*.949-n.z*.315,n.y*.315+n.z*.949);',
  /* W, three slow swells through the ball, as tall as the voice; and each grain loose by a little of its own */
  'float W=sin(n.x*3.1+t*1.5)*.5+sin(n.y*4.2-t*1.9+1.)*.35+sin(n.z*3.7+t*1.2+2.)*.4,R=.93+e*.034+W*(.020+e*.068)+(a.w-.5)*.03*(1.+e*3.);vec3 P=n*R;vec2 T=P.xy*3.4/(3.4-P.z);',
  /* thick at the edge, lit from underneath, the far side fainter, and every grain with a glint of its own */
  'float f=.5+.5*n.z,ed=smoothstep(.30,.98,length(P.xy)),low=smoothstep(.55,-1.,n.y+.18*sin(t*.5)*n.x),B=(.07+.95*ed)*mix(.34,1.,f)*(.26+1.05*low)*(.55+.45*sin(t*(1.+a.w*2.)+a.w*70.));',
  'w=vec4(mix(vec3(.86,.82,.80),mix(m,h,.10*a.w+.62*step(.86,a.w)),smoothstep(0.,.55,low+.25*step(.9,a.w))),B*(1.25+e*.7));gl_PointSize=k*(.80+a.w*a.w*1.25+low*.35)*mix(.75,1.15,f);gl_Position=vec4(T/1.6,0.,1.);}'].join('\n'),
  ORB_F = 'precision mediump float;varying vec4 w;void main(){float d=length(gl_PointCoord-.5)*2.,a=smoothstep(1.,.25,d)*w.a;gl_FragColor=vec4(w.rgb*a,a*.7);}';
function fuGrains(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
function fuBallPts(n) { var P = new Float32Array(n * 4), r = fuGrains(7), i, z, a, q; for (i = 0; i < n; i++) { z = r() * 2 - 1; a = r() * 6.28318; q = Math.sqrt(1 - z * z); P.set([q * Math.cos(a), q * Math.sin(a), z, r()], i * 4); } return P; }
function fuOrbGl(box, words) {
  var cv = document.createElement('canvas'), G = null, D = 0, U = {}, N = 17000, raf = 0, t0 = 0, was = 0, T = 3, A = 0, turn = 0, busy = false, lv = -.7, to = 0, pk = .3, push = 0, slow = 0, W0 = 0, ac = 0, ph = 0, hv = 0, hold = false, x = 0, y = 0, vx = 0, dpr = Math.min(2.5, window.devicePixelRatio || 1);
  try { G = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false }); } catch (e) { G = null; }
  if (!G) return null;
  var sh = function (k, x) { var o = G.createShader(k); G.shaderSource(o, x); G.compileShader(o); return o; }, pr = G.createProgram();
  G.attachShader(pr, sh(G.VERTEX_SHADER, ORB_V)); G.attachShader(pr, sh(G.FRAGMENT_SHADER, ORB_F)); G.linkProgram(pr);
  if (!G.getProgramParameter(pr, G.LINK_STATUS)) return null;
  G.useProgram(pr); G.bindBuffer(G.ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ARRAY_BUFFER, fuBallPts(N), G.STATIC_DRAW); G.enable(G.BLEND); G.blendFunc(G.ONE, G.ONE_MINUS_SRC_ALPHA); G.clearColor(0, 0, 0, 0); cv.className = 'fu-orbc';
  var at = G.getAttribLocation(pr, 'a'); G.enableVertexAttribArray(at); G.vertexAttribPointer(at, 4, G.FLOAT, false, 0, 0);
  ['t', 'l', 'g', 'k', 'm', 'h'].forEach(function (n) { U[n] = G.getUniformLocation(pr, n); });
  box.insertBefore(cv, box.querySelector('.fu-orb').nextSibling);
  function size() { W0 = box.offsetWidth; D = Math.round(W0 * 1.6 * dpr); cv.width = cv.height = D; G.viewport(0, 0, D, D); G.uniform1f(U.k, D / 361); }
  /* the app's colour, held off a pastel */
  function paint() {
    var cs = getComputedStyle(document.documentElement), m = fuRgb(cs.getPropertyValue('--log').trim()), hi = Math.max.apply(null, m), lo = Math.min.apply(null, m), mid = (hi + lo) / 2, sat = hi - lo;
    if (sat > .12) { var L = Math.min(mid, .64), k = Math.min(1.75, (1 - Math.abs(2 * L - 1)) * .86 / sat); m = m.map(function (v) { return Math.max(0, Math.min(1, L + (v - mid) * Math.max(1, k))); }); }
    var h = m.map(function (v) { return v + (1 - v) * .56; });
    G.uniform3fv(U.m, m); G.uniform3fv(U.h, h);
  }
  function draw() { G.uniform1f(U.t, T); G.uniform1f(U.l, lv); G.uniform1f(U.g, A); G.clear(G.COLOR_BUFFER_BIT); G.drawArrays(G.POINTS, 0, N); }
  function tick(now) {
    raf = requestAnimationFrame(tick); var dt = Math.min(.05, (now - (was || now)) / 1000); was = now; if (!t0) t0 = now;
    /* a phone that cannot keep up draws fewer dots, never fewer frames */
    if (now - t0 > 700 && dt > .024) { if (++slow > 24 && dpr > 1.25) { dpr = Math.max(1.25, dpr * .7); slow = 0; size(); } } else if (slow) slow--;
    T += dt * (1 + Math.max(0, lv) * 1.5 + (busy ? .8 : 0)); push = Math.max(0, push - dt * 1.9); pk = Math.max(.25, pk - dt * .05);
    var idle = .09 + .06 * Math.sin(now / 760), go = Math.max(idle, to, push); lv += (go - lv) * (1 - Math.exp(-dt * (go > lv ? 13 : 4.6)));
    /* round while it thinks, and home the short way after */
    if (busy) turn += dt * 2.7; else if (turn) { turn = turn % 6.2832; var hm = turn > 3.1416 ? 6.2832 : 0; turn += (hm - turn) * (1 - Math.exp(-dt * 3)); if (Math.abs(hm - turn) < .004) turn = 0; }
    /* where it is: ac, how much voice there has been lately, up in a moment and down over a second or two, so
       the gap between two words is not a stop. One curve all the way, only bigger and faster while you talk */
    var hr = Math.max(to, push), on = !hold && hr > .1 ? .62 + .38 * Math.min(1, hr) : 0; ac += (on - ac) * (1 - Math.exp(-dt * (on > ac ? 5.5 : 1.15))); hv += ((hold ? 0 : 1) - hv) * (1 - Math.exp(-dt * (hold ? 7 : 1.8))); ph += dt * (1 + 1.6 * ac);
    var gx = W0 * hv * (.012 + .066 * ac) * (Math.sin(ph) * .72 + Math.sin(ph * 1.63 + 1.1) * .28), gy = W0 * hv * (.036 + .028 * ac) * (Math.sin(ph * 1.47 + .5) * .78 + Math.sin(ph * 2.21 + 2) * .22 * ac), ez = 1 - Math.exp(-dt * 7), bx = x;
    x += (gx - x) * ez; y += (gy - y) * ez; if (dt > 0) vx += ((x - bx) / dt - vx) * ez; cv.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
    A = .42 * Math.sin(T * .31) + .16 * Math.sin(T * .83 + 1) + turn + Math.max(-.4, Math.min(.4, vx * .008)); draw();
    /* the words go where the ball goes */
    var e = Math.max(0, lv); if (words) { var tr = 'translate3d(' + x.toFixed(2) + 'px,' + (y - e * 2).toFixed(2) + 'px,0)'; words.style.transform = tr; if (words._g) words._g.style.transform = tr; }
  }
  size(); paint(); if (fuReduced()) { T = 5; lv = .15; A = .2; }
  draw(); box.classList.add('is-gl'); if (!fuReduced()) raf = requestAnimationFrame(tick);
  cv.addEventListener('webglcontextlost', function () { cancelAnimationFrame(raf); box.classList.remove('is-gl'); });
  return {
    /* how loud, against the loudest lately: a phone at arm's length and one at the mouth both fill it */
    level: function (v) { v = Math.max(0, Math.min(1, +v || 0)); pk = Math.max(pk, v); to = v < .06 ? 0 : v / pk; }, word: function () { push = Math.max(push, .72); },
    quiet: function () { to = 0; }, busy: function (on) { busy = on; }, still: function (on) { hold = on; }, end: function () { cancelAnimationFrame(raf); var x = G.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
  };
}
function fuRingDraw(cv, f, ch) {
  var D = Math.min(3, window.devicePixelRatio || 1), W = cv.offsetWidth || 312, g = cv.getContext('2d'), c = W / 2, q = W / 312, R = 120 * q, col = ch ? fuRgb(getComputedStyle(document.documentElement).getPropertyValue('--ch').trim()).map(function (v) { return v * 255; }) : fuAcc(), A0 = -Math.PI / 2, WH = [255, 255, 255];
  var mix = function (a, b, k) { return a.map(function (v, i) { return v + (b[i] - v) * k; }); }, css = function (v, o) { return 'rgba(' + v.map(Math.round).join() + ',' + o + ')'; }, i, k, x, y, p;
  cv._f = f; if (cv.width !== Math.round(W * D)) cv.width = cv.height = Math.round(W * D); g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, W);
  var e = Math.min(1, f) * Math.PI * 2, k1 = Math.max(.001, Math.min(1, f)), ring = function (w, s, z) { g.lineWidth = w; g.strokeStyle = s; g.beginPath(); g.arc(c, c, R, A0, A0 + z); g.stroke(); };
  if (e > .02) {
    p = g.createRadialGradient(c, c, R - 28 * q, c, c, R + 28 * q); for (i = 0; i <= 20; i++) { x = Math.abs(i / 20 - .5) * 2; p.addColorStop(i / 20, css(col, (.62 * Math.exp(-x * x * 9) * (1 - x * x * x)).toFixed(3))); } ring(56 * q, p, 7);
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = 'rgba(0,0,0,.25)';
    if (g.createConicGradient) { p = g.createConicGradient(A0, c, c); [[0, 0], [.35 * k1, .12], [k1, .85], [Math.min(.995, k1 + .035), .3], [Math.min(1, k1 + .07), 0], [1, 0]].forEach(function (s) { p.addColorStop(s[0], 'rgba(0,0,0,' + s[1] + ')'); }); g.fillStyle = p; }
    g.fillRect(0, 0, W, W); g.globalCompositeOperation = 'source-over';
  }
  ring(1, 'rgba(245,245,247,.16)', 7);
  if (e > .02) {
    p = css(col, 1); if (g.createConicGradient) { p = g.createConicGradient(A0 - .03, c, c); [[0, col, .1], [.6, col, 1], [1, mix(col, WH, .82), 1]].forEach(function (s) { p.addColorStop(Math.min(1, s[0] * k1 + .005), css(s[1], s[2])); }); }
    ring(2.6 * q, p, e);
  }
  if (f > .004) {
    x = c + R * Math.cos(A0 + e); y = c + R * Math.sin(A0 + e); k = 27 * q; p = g.createRadialGradient(x, y, 0, x, y, k); [[0, mix(col, WH, .5), .95], [.18, col, .62], [.5, col, .2], [1, col, 0]].forEach(function (s) { p.addColorStop(s[0], css(s[1], s[2])); });
    g.fillStyle = p; g.beginPath(); g.arc(x, y, k, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 3.1 * q, 0, 7); g.fill();
  }
}
function fuChartDraw(cv, x, p) {
  var W = cv.offsetWidth, H = cv.offsetHeight; if (!W || !H) return; var D = Math.min(3, window.devicePixelRatio || 1), g = cv.getContext('2d'), PD = parseFloat(getComputedStyle(cv.parentNode).getPropertyValue('--pad')) || 26;
  if (cv.width !== Math.round(W * D)) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); } g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
  var col = fuAcc(), WH = [255, 255, 255], B = H - 6, css = function (c, o) { return 'rgba(' + c.map(Math.round).join() + ',' + o + ')'; }, mix = function (a, b, k) { return a.map(function (v, i) { return v + (b[i] - v) * k; }); };
  function bloom(cx, cy, q, c, o) { var s = g.createRadialGradient(cx, cy, 0, cx, cy, q); s.addColorStop(0, css(c, o)); s.addColorStop(.45, css(c, o * .32)); s.addColorStop(1, css(c, 0)); g.fillStyle = s; g.fillRect(cx - q, cy - q, q * 2, q * 2); }
  /* a line through the days there are, eased over the week so it reads as where you are going and not as every meal */
  function line(v, c, o, fill, top, tag) {
    var P = [], n = v.length, wide = W - (tag ? 34 : 22);
    v.forEach(function (y, i) { if (y === null) return; var a = 0, m = 0; for (var j = Math.max(0, i - 3); j <= Math.min(n - 1, i + 3); j++) if (v[j] !== null) { a += v[j]; m++; } P.push([n > 1 ? i / (n - 1) * wide : wide, tag ? a / m : y]); });
    if (!P.length) return; var ys = P.map(function (q) { return q[1]; }), lo = top ? 0 : Math.min.apply(null, ys), hi = top || Math.max.apply(null, ys);
    P = P.map(function (q) { return [q[0], top ? B - q[1] / top * (H - 34) : hi - lo < .05 ? H * .5 : B - 34 - (q[1] - lo) / (hi - lo) * (H - 74)]; }); var end = P[P.length - 1];
    var path = function () { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (var i = 1; i < P.length; i++) { var a = P[i - 1], b = P[i], mx = (a[0] + b[0]) / 2; g.bezierCurveTo(mx, a[1], mx, b[1], b[0], b[1]); } };
    if (P.length > 1) {
      var s; g.save(); g.beginPath(); g.rect(0, 0, W * p, H); g.clip();
      if (fill) { path(); g.lineTo(end[0], B); g.lineTo(P[0][0], B); g.closePath(); s = g.createLinearGradient(0, Math.min.apply(null, P.map(function (q) { return q[1]; })), 0, B); s.addColorStop(0, css(c, .5)); s.addColorStop(1, css(c, 0)); g.fillStyle = s; g.fill(); g.globalCompositeOperation = 'destination-in'; s = g.createLinearGradient(P[0][0], 0, end[0], 0); s.addColorStop(0, 'rgba(0,0,0,.1)'); s.addColorStop(1, '#000'); g.fillStyle = s; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
      s = g.createLinearGradient(P[0][0], 0, end[0], 0); s.addColorStop(0, css(c, .12 * o)); s.addColorStop(.55, css(c, o)); s.addColorStop(1, css(mix(c, WH, .75), o)); g.strokeStyle = s; g.lineWidth = fill ? 2 : 1.5; g.lineJoin = 'round'; path(); g.stroke(); g.restore();
    }
    if (p < .97) return; bloom(end[0], end[1], fill ? 22 : 13, c, .8 * o); g.fillStyle = css(WH, o); g.beginPath(); g.arc(end[0], end[1], fill ? 2.8 : 2, 0, 7); g.fill();
    if (tag) { g.font = '600 12px Inter, sans-serif'; g.fillStyle = css(WH, .5 + o / 2); g.fillText(tag, end[0] + 9, end[1] + 4); }
  }
  if (x.line) { line(x.line, col, 1, true, 0, ''); return; }
  if (x.mac) {
    var top = 1, of = function (k) { return x.mac.map(function (t) { return t ? t[k] : null; }); };
    ['p', 'c', 'f'].forEach(function (k) { var v = of(k); v.forEach(function (y, i) { if (y === null) return; var a = 0, m = 0; for (var j = Math.max(0, i - 3); j <= Math.min(v.length - 1, i + 3); j++) if (v[j] !== null) { a += v[j]; m++; } top = Math.max(top, a / m); }); });
    line(of('f'), WH, .45, false, top, 'F'); line(of('c'), WH, .62, false, top, 'C'); line(of('p'), col, 1, true, top, 'P'); return;
  }
  var n = x.bars.length, wd = W - PD * 2, pitch = wd / n, w = n > 60 ? 1.2 : n > 10 ? 2 : 3, tp = Math.max.apply(null, x.bars.map(function (v) { return v || 0; }).concat([1, x.goal || 0])) * 1.03, pink = x.ch ? fuRgb(getComputedStyle(document.documentElement).getPropertyValue('--ch').trim()).map(function (v) { return v * 255; }) : col;
  if (x.goal) { g.fillStyle = 'rgba(245,245,247,.18)'; g.fillRect(PD, Math.round(B - x.goal / tp * (B - 14)), wd, 1); }
  x.bars.forEach(function (v, i) {
    var cx = PD + pitch * (i + .5), h = v === null ? 0 : Math.max(3, v / tp * (B - 14) * Math.max(0, Math.min(1, p * 1.6 - i / n * .6))), y = B - h;
    if (v === null) { g.fillStyle = 'rgba(245,245,247,.3)'; g.fillRect(cx - Math.min(1, pitch * .3), B - 2, Math.min(2, pitch * .6), 2); return; }
    var now = i === n - 1, lit = x.lit(i), c = now ? WH : x.ch && x.ch[i] ? pink : lit ? col : WH, o = now || lit ? 1 : .3, s = g.createLinearGradient(0, B, 0, y);
    s.addColorStop(0, css(c, 0)); s.addColorStop(.4, css(c, .5 * o)); s.addColorStop(.86, css(c, o)); s.addColorStop(1, css(mix(c, WH, .8), o)); if (lit || now) bloom(cx, y + 3, Math.min(20, Math.max(7, pitch * 1.25)), c, .5);
    g.fillStyle = s; g.beginPath(); if (g.roundRect) g.roundRect(cx - w / 2, y, w, h, w / 2); else g.rect(cx - w / 2, y, w, h); g.fill();
  });
}
  var IC = {
  flame: '<svg class="fu-ic" viewBox="0 0 24 24"><path d="M12 3c1 3 4.5 5 4.5 9.5a4.5 4.5 0 0 1-9 0c0-2.2 1.2-3.4 2.3-4.6.2 1.6 1 2.4 2 2.4C11.6 8 10.8 5.8 12 3z"/></svg>',
  target: '<svg class="fu-ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/></svg>',
  bolt: '<svg class="fu-ic" viewBox="0 0 24 24"><path d="M13 2 5 14h6l-1 8 8-12h-6z" stroke-linejoin="round"/></svg>',
  dumb: '<svg class="fu-ic" viewBox="0 0 24 24"><path d="M3 9.5v5M6 7v10M18 7v10M21 9.5v5M6 12h12"/></svg>',
  scale: '<svg class="fu-ic" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 11.5a4 4 0 0 1 8 0z"/><path d="M12 11.5l1.6-2.3"/></svg>',
  drop: '<svg class="fu-ic" viewBox="0 0 24 24"><path d="M12 3.5c3 3.8 6 7.2 6 10.5a6 6 0 0 1-12 0c0-3.3 3-6.7 6-10.5z"/></svg>',
  bowl: '<svg class="fu-ic" viewBox="0 0 24 24"><path d="M3.5 11h17a8.5 8.5 0 0 1-17 0zM8 20.5h8M9 7c0-1.5 1.5-1.5 1.5-3M13.5 7c0-1.5 1.5-1.5 1.5-3"/></svg>',
  camera: '<svg class="fu-ic" viewBox="0 0 24 24"><path d="M3.5 8.5a2 2 0 0 1 2-2h2.3l1.6-2.2h5.2l1.6 2.2h2.3a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.6"/></svg>',
  check: '<svg class="fu-ic" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  bell: '<svg class="fu-ic" viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>',
  copy: '<svg class="fu-ic" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  mic: '<svg class="fu-ic" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
  scan: '<svg class="fu-ic" viewBox="0 0 24 24"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M8 9v6M11 9v6M14 9v6M17 9v6"/></svg>',
  label: '<svg class="fu-ic" viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7.5h8M8 11h8M8 14h5M8 17h6"/></svg>',
  x: '<svg class="fu-ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  return { ball: fuOrbGl, ring: fuRingDraw, chart: fuChartDraw, run: run, ic: IC };
})();
