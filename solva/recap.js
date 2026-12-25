/* THE MONTH, WRAPPED. Everything between the two lines is Solva's own code (lift/index.html: lfShPen, lfWrapDraw and what they lean on), copied by a script and never edited here, so this is the recap the app plays today. Around it: an invented September, four of its pages as cards (the calendar and the strength graph are left out on request), and the scroll in place of the clock.
   storyDeck(box, look) gives back a function of the scroll, 0 to 1. */
function storyDeck(box,look){
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'],S={unit:'kg',goal:5},LF_LIT={},LF_IN=0,LF_DELTA_MIN=4,lfBali={on:false},LF_APPI={x:{}},art=new Image();
const today=()=>new Date(2026,9,1),lfMonths3=()=>true,toDisp=k=>k,lfSknKey=()=>'x',lfAppIcon=()=>art.complete&&art.naturalWidth?art:null,lfIconTint=()=>null;let PAL;const lfShPal=()=>PAL;
/* ───────── the app's ───────── */
var LF_TKJ = /[\u0590-\u08ff\u0900-\u0dff\ufb1d-\ufdff\ufe70-\ufefc]/, lfTkSeg = null;
var LF_NM = { px: 58 / 112, gap: 16 / 112, trk: -.05 }, LF_NMG = {};
function lfRgb(hex) { return [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16); }); }
function lfHex(c) { return '#' + c.map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
function lfLum(c) { var v = c.map(function (x) { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }
function lfShMix(a, b, t) { var p = lfRgb(a), q = lfRgb(b); return lfHex(p.map(function (v, i) { return Math.round(v * t + q[i] * (1 - t)); })); }
function lfShHot(P, dark) { var h = P.tone, n = 0, l = function (x) { return lfLum(lfRgb(x)) + .05; }; while (Math.max(l(h), l(P.page)) / Math.min(l(h), l(P.page)) < 5 && n++ < 40) h = lfShMix(h, dark ? '#ffffff' : '#000000', .94); return h; }
function lfTkCh(t) {
  if (lfTkSeg === null) { try { lfTkSeg = new Intl.Segmenter(undefined, { granularity: 'grapheme' }); } catch (e) { lfTkSeg = false; } }
  if (lfTkSeg) return Array.from(lfTkSeg.segment(t), function (q) { return q.segment; });
  var out = [], flag = 0; Array.from(t).forEach(function (c) { var p = c.codePointAt(0), l = out.length - 1, ri = p >= 0x1f1e6 && p <= 0x1f1ff; if (l >= 0 && (p === 0x200d || p === 0xfe0f || p >= 0x1f3fb && p <= 0x1f3ff || p >= 0x300 && p <= 0x36f || /\u200d$/.test(out[l]) || ri && flag % 2)) out[l] += c; else out.push(c); flag = ri ? flag + 1 : 0; }); return out;
}
function lfSetsN(n) { n = Math.round(n * 2) / 2; return n % 1 ? (Math.floor(n) ? Math.floor(n) : '') + '½' : String(n); }
function fmtBig(n) {
  n = Math.round(n);
  if (n < 1000) return String(n);
  if (n < 1e6) return (Math.round(n / 100) / 10).toFixed(1).replace(/\.0$/, '') + 'k';
  return (Math.round(n / 1e5) / 10).toFixed(1) + 'M';
}
function lfNameSet(c, px) { c.font = '650 ' + px + 'px Inter, -apple-system, system-ui, sans-serif'; if ('letterSpacing' in c) c.letterSpacing = LF_NM.trk * px + 'px'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; }
function lfNameW(c, px) { c.save(); lfNameSet(c, px); var w = c.measureText('Solva').width; c.restore(); return w; }
function lfName(c, x, y, px, ink, col, al) {
  if (al === undefined) al = 1; c.save(); lfNameSet(c, px); var w = c.measureText('Solva').width; if (al < .004) { c.restore(); return w; }
  if (col) {
    var B = 64, m = 96, ok = !document.fonts || !document.fonts.check || document.fonts.check('650 20px Inter'), k = col + (ok ? '' : '?'), g = LF_NMG[k];
    if (!g) { g = LF_NMG[k] = document.createElement('canvas'); var q = g.getContext('2d'), H = B + m * 2; g.width = Math.ceil(B * w / px) + m * 2; g.height = H; lfNameSet(q, B); q.fillStyle = q.shadowColor = col; q.shadowBlur = B * 34 / 58; q.shadowOffsetY = H * 2; q.fillText('Solva', m, m + B - H * 2); }
    c.globalAlpha = al * (lfLum(lfRgb(ink)) > .4 ? .55 : .22); c.drawImage(g, x - m * px / B, y - (m + B) * px / B, g.width * px / B, g.height * px / B);
  }
  c.globalAlpha = al; c.fillStyle = ink; c.fillText('Solva', x, y); c.restore(); return w;
}
function lfShPen(cv, P) {
  var W = 1080, H = 1920; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  var c = cv.getContext('2d'), o = { c: c, P: P, al: 1 };
  var trk = 'letterSpacing' in c, FF = 'px ' + (P.leaf ? 'Lexend, ' : '') + 'Inter, -apple-system, system-ui, sans-serif';
  var F = function (px, wt) { c.font = wt + ' ' + px + FF; if (trk) c.letterSpacing = (px > 70 ? -px * .035 : -px * .01) + 'px'; };
  o.clear = function (tall, t) { c.globalAlpha = 1; c.shadowBlur = 0; c.textBaseline = 'alphabetic'; if (P.leaf) { lfBali.page(c, P, tall, t); return; } c.fillStyle = P.page; c.fillRect(0, 0, W, H); };
  o.wide = function (s, px, wt) { F(px, wt); return c.measureText(s).width; };
  o.T = function (s, x, y, px, wt, col, q) {
    q = q || {}; s = String(s); var al = o.al * (q.al === undefined ? 1 : q.al); if (al < .004) return px;
    if (q.max) { var w, tr = 0; while ((w = o.wide(s, px, wt)) > q.max && tr++ < 4) px = px * q.max / w * .995; }
    F(px, wt); c.textAlign = q.a || 'left'; c.fillStyle = col; c.globalAlpha = al; c.fillText(s, x, y); return px;
  };
  o.hl = function (x, y, w, p) { if (o.al < .004 || p === 0) return; c.globalAlpha = o.al; c.fillStyle = P.line; c.fillRect(x, y, w * (p === undefined ? 1 : p), 2); };
  o.rr = function (x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  o.fill = function (x, y, w, h, r, col) { if (o.al < .004) return; o.rr(x, y, w, h, r); c.globalAlpha = o.al; c.fillStyle = col; c.fill(); };
  o.G = function (p, fn) { if (p <= .004) return; var s = o.al; o.al = s * p; c.save(); c.translate(0, 30 * (1 - p)); fn(p); c.restore(); o.al = s; };
  o.ring = function (cx, cy, r, p, lw) {
    if (o.al < .004) return; if (P.leaf) { lfBali.wreath(c, P, cx, cy, r, p, o.al); return; } c.globalAlpha = o.al; c.lineWidth = lw; c.lineCap = 'round'; c.strokeStyle = P.soft; c.beginPath(); c.arc(cx, cy, r, 0, 6.2832); c.stroke();
    if (p > .002) {
      c.strokeStyle = P.tone; c.beginPath(); c.arc(cx, cy, r, -1.5708, -1.5708 + 6.2832 * Math.min(1, p)); c.stroke();
    }
  };
  o.frac = function (cx, cy, r, a, b, p, px, lab, lpx, id) {
    o.ring(cx, cy, r, p, r * .09); var mx = r * 1.42, ink = id ? P.hot : P.ink;
    if (id) { var one = b === '' || b === undefined || b === null; o.glow(id, a, cx, one ? cy + px * .46 : cy - r * .12, o.fit(a, one ? px * 1.3 : px, one ? 400 : 500, mx), one ? 400 : 500, P.hot, 'center', 1); }
    if (b === '' || b === undefined || b === null) o.T(a, cx, cy + px * .46, px * 1.3, 400, ink, { a: 'center', max: mx });
    else { o.T(a, cx, cy - r * .12, px, 500, ink, { a: 'center', max: mx }); o.hl(cx - r * .42, cy, r * .84); o.T(b, cx, cy + r * .12 + px * .74, px, 400, P.dim, { a: 'center', max: mx }); }
    if (lab) o.T(lab, cx, cy + r + lpx * 1.75, lpx, 400, P.ink, { a: 'center' });
  };
  var rgba = function (h, a) { var q = lfRgb(h); return 'rgba(' + q[0] + ',' + q[1] + ',' + q[2] + ',' + a + ')'; };
  o.glow = function (id, s, x, y, px, wt, col, a, k) {
    var al = o.al * k * (P.dark ? .16 : .1); if (al < .004) return; F(px, wt); s = String(s);
    var w = c.measureText(s).width, rd = Math.max(14, Math.min(58, px * .24)), z = rd < 24 ? .25 : .125, m = rd * 2.6, W1 = Math.ceil((w + m * 2) * z), H1 = Math.ceil((px * 1.3 + m * 2) * z), key = [s, px, wt, col, P.leaf || ''].join('|'), L = LF_LIT[id];
    if (!L) L = LF_LIT[id] = { cv: document.createElement('canvas'), key: '' };
    if (L.key !== key) { var q = L.cv.getContext('2d'); L.cv.width = W1; L.cv.height = H1 * 2; q.scale(z, z); q.font = c.font; if (trk) q.letterSpacing = c.letterSpacing; q.fillStyle = q.shadowColor = col; q.shadowBlur = rd * 2 * z; q.shadowOffsetY = -H1; q.fillText(s, m, m + px + H1 / z); q.fillText(s, m, m + px + H1 / z); L.key = key; }
    c.globalAlpha = Math.min(1, al); c.drawImage(L.cv, 0, 0, W1, H1, x - (a === 'center' ? w / 2 : a === 'right' ? w : 0) - m, y - px - m, W1 / z, H1 / z);
  };
  o.fit = function (s, px, wt, mx) { var w, n = 0; while (mx && (w = o.wide(s, px, wt)) > mx && n++ < 4) px = px * mx / w * .995; return px; };
  var T0 = function (s, x, y, px, wt, col, a) { o.T(s, x, y, px, wt, col, { a: a }); };
  o.word = function (s, x, y, px, wt, col, t, a) {
    s = String(s); var ch = LF_TKJ.test(s) ? [s] : lfTkCh(s), n = ch.length; if (t(n - 1) >= 1) { T0(s, x, y, px, wt, col, a); return; }
    var x0 = x - (a === 'center' ? o.wide(s, px, wt) / 2 : a === 'right' ? o.wide(s, px, wt) : 0), pre = '', at = 0;
    c.save(); c.beginPath(); c.rect(x0 - px, y - px * 1.05, o.wide(s, px, wt) + px * 2, px * 1.36); c.clip();
    ch.forEach(function (l, i) { var p = t(i); if (p > 0) o.T(l, x0 + at, y + (1 - p) * px * .85, px, wt, col, { al: Math.min(1, p * 1.6) }); pre += l; at = o.wide(pre, px, wt); }); c.restore();
  };
  o.roll = function (s, x, y, px, wt, col, t, a) {
    s = String(s); var n = s.length; if (t(n - 1) >= 1) { T0(s, x, y, px, wt, col, a); return; }
    var w = o.wide(s, px, wt), x0 = x - (a === 'center' ? w / 2 : a === 'right' ? w : 0), h = px * .56;
    var cut = function (fn) { c.save(); c.beginPath(); c.rect(x0 - px * .2, y - px * .84, w + px * .4, px * 1.02); c.clip(); fn(); c.restore(); };
    s.split('').forEach(function (l, i) {
      var l0 = i ? o.wide(s.slice(0, i), px, wt) : 0, mid = x0 + (l0 + o.wide(s.slice(0, i + 1), px, wt)) / 2, p = t(i); if (p <= 0) return;
      if (!/\d/.test(l)) { o.T(l, mid, y, px, wt, col, { a: 'center', al: Math.min(1, p * 2) }); return; }
      var v = (+l + 10 * Math.min(2, i + 1)) * p, f = Math.floor(v), u = v - f, one = function (d, off) { var e = 1 - Math.abs(off) / .72; if (e > 0) o.T(d % 10, mid, y + off * h, px, wt, col, { a: 'center', al: Math.min(1, e * 1.25) * Math.min(1, p * 5) }); };
      cut(function () { one(f, -u); if (u > .001) one(f + 1, 1 - u); });
    });
  };
  o.head = function (right, t) {
    var u = function (t0, d) { return t === undefined ? 1 : Math.max(0, Math.min(1, (t - t0) / d)); }, io = function (t0, d) { var v = u(t0, d); return v < .5 ? 4 * v * v * v : 1 - Math.pow(2 - 2 * v, 3) / 2; };
    var S0 = 300, S1 = 78, v = io(500, 1250), m = io(2050, 700), s = S0 + (S1 - S0) * m, px = s * LF_NM.px, nw = lfNameW(c, 100) * px / 100, out = nw + s * LF_NM.gap;
    var X = (540 - (s + out * v) / 2) * (1 - m) + 84 * m, Y = 780 + (261 - 780) * m, al = o.al * u(0, 400);
    if (v > .001) { c.save(); c.beginPath(); c.rect(X + s / 2, Y - s, 1080, s * 3); c.clip(); lfName(c, X + s + s * LF_NM.gap - (1 - v) * out, Y + s / 2 + px * .365, px, P.ink, P.tone, al * Math.min(1, v * 3)); c.restore(); }
    var ic = lfAppIcon();
    if (ic && al > .004) { c.save(); c.globalAlpha = al; o.rr(X, Y, s, s, s * .225); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(ic, X, Y, s, s); c.restore(); if (P.dark) { c.globalAlpha = al * .14; c.strokeStyle = '#ffffff'; c.lineWidth = 2; o.rr(X + 1, Y + 1, s - 2, s - 2, s * .225); c.stroke(); } }
    else if (!ic && LF_APPI[lfBali.on ? 'solvas' : lfSknKey()].bad) { ic = lfIconTint(P.ink, 148); c.globalAlpha = al; if (ic) c.drawImage(ic, X, Y, s, s); }
    o.T(right, 996, 311, 30, 400, P.dim, { a: 'right', max: 600, al: u(LF_IN, 600) });
  };
  o.wrap = function (s, px, wt, mx) { F(px, wt); var out = [], ln = ''; String(s).split(' ').forEach(function (w) { var t = ln ? ln + ' ' + w : w; if (c.measureText(t).width > mx && ln) { out.push(ln); ln = w; } else ln = t; }); if (ln) out.push(ln); return out; };
  return o;
}
function lfWrapDraw(w, ms, cv, calm, mode) {
  var P = lfShPal(mode), o = lfShPen(cv, P), T = o.T, G = o.G, c = o.c, plan = w.plan, d = w.d, st = d.st, L = 84, R = 996;
  ms = Math.max(0, Math.min(w.total, ms));
  var i = 0; while (i < plan.length - 1 && ms >= plan[i].s + plan[i].dur) i++;
  var sl = plan[i], raw = calm ? sl.dur : ms - sl.s, lt = raw - (i || calm ? 0 : LF_IN), last = i === plan.length - 1, k = sl.k;
  var cl = function (v) { return Math.max(0, Math.min(1, v)); }, ez = function (v) { return 1 - Math.pow(1 - cl(v), 4); }, at = function (t0, du) { return calm ? 1 : ez((lt - t0) / (du || 800)); };
  var vale = !!P.leaf && (k === 'open' || last);
  var hot = P.hot;
  var RL = function (t0, du, st) { return function (n) { return calm ? 1 : ez((lt - t0 - n * (st || 80)) / (du || 1300)); }; };
  o.clear(vale, calm || i ? undefined : raw); o.head(w.name + (w.year !== today().getFullYear() ? ' ' + w.year : ''), undefined);
  var seg = (912 - (plan.length - 1) * 10) / plan.length;
  plan.forEach(function (q, j) { var x = L + j * (seg + 10), fr = j < i ? 1 : j === i ? (calm ? 1 : raw / sl.dur) : 0; o.fill(x, 1650, seg, 6, 3, vale ? 'rgba(255,255,255,.35)' : P.line); if (fr > 0) o.fill(x, 1650, Math.max(6, seg * fr), 6, 3, vale ? '#ffffff' : P.tone); });
  var TT = function (a, b) { o.word(a, 80, 480, 108, 300, P.ink, RL(0, 700, 22)); o.word(b, 80, 594, 108, 300, P.ink, RL(160, 700, 22)); };
  if (k === 'open') {
    G(at(150), function () { T('Your month', L, 800, 44, 400, P.dim); });
    var npx = o.fit(w.name, 240, 200, 900); o.word(w.name, 76, 1000, npx, 200, P.ink, RL(350, 1000, 60));
    o.hl(L, 1070, 912, at(900, 1400));
    G(at(1100), function () { T(st.wo + (st.wo === 1 ? ' session' : ' sessions') + ' in ' + w.nDays + ' days', L, 1140, 40, 400, P.dim); });
  } else if (k === 'cal') {
    TT('The days', 'you trained');
    G(at(700), function () { o.frac(896, 510, 100, String(w.trained), String(w.nDays), at(900, 1500) * w.trained / w.nDays, 42); });
    var cw = 952 / 7, rh = 129;
    'MTWTFSS'.split('').forEach(function (q, j) { T(q, 64 + cw * (j + .5), 780, 26, 500, P.dim, { a: 'center', al: at(100) }); });
    for (var n = 1; n <= w.nDays; n++) {
      var p = w.off + n - 1, cx = 64 + cw * (p % 7 + .5), cy = 884 + rh * Math.floor(p / 7), on = !!w.days[n], kk = on ? at(500 + n * 45, 500) : 0;
      if (P.leaf) { c.globalAlpha = at(100); lfBali.leaf(c, cx, cy, 128, -.7854, P.off); if (kk > .004) { c.globalAlpha = kk; lfBali.leaf(c, cx, cy, 128 * (.6 + .4 * kk), -.7854, '#557f35'); } T(n, cx, cy + 12, 34, on ? 600 : 400, kk > .5 ? '#ffffff' : P.offInk, { a: 'center', al: at(100) }); continue; }
      if (kk > .004) { c.globalAlpha = kk; c.strokeStyle = P.tone; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy, 54, -1.5708, -1.5708 + 6.2832 * kk); c.stroke(); }
      T(n, cx, cy + 12, 34, on ? 600 : 400, on ? P.ink : P.dim, { a: 'center', al: at(100) });
    }
  } else if (k === 'track') {
    TT('You', 'showed up');
    var cmp = d.pv.wo >= LF_DELTA_MIN && lfMonths3(), f = function (v) { return cmp ? v : ''; }, rt = function (a, b) { return cmp && b > 0 ? Math.min(1, a / b) : 1; };
    var hrs = function (m0) { return m0 < 60 ? Math.round(m0) + 'm' : Math.round(m0 / 60) + 'h'; };
    var rows = [[st.wo, d.pv.wo, 'Sessions', String], [st.sets, d.pv.sets, 'Sets', String]];
    if (st.vol > 0) rows.push([st.vol, d.pv.vol, S.unit + ' moved', function (v) { return fmtBig(toDisp(v)); }]);
    if (d.mins > 0) rows.push([d.mins, w.pvMin, 'Training', hrs]);
    rows.forEach(function (q, j) { G(at(300 + j * 220), function () { o.frac(rows.length === 3 && j === 2 ? 540 : 300 + (j % 2) * 480, 830 + Math.floor(j / 2) * 390, 138, q[3](q[0]), cmp && q[1] > 0 ? q[3](q[1]) : '', at(400 + j * 220, 1500) * rt(q[0], q[1]), 54, q[2], 36, / moved$/.test(q[2]) ? 'm-kg' : ''); }); });
    var pm = MON[(d.f.getMonth() + 11) % 12], ft = [];
    if (cmp) ft.push(w.name + ' over ' + pm); if (d.top && d.mu[d.top] > 0) ft.push('Most trained: ' + d.top + ', ' + lfSetsN(d.mu[d.top]) + ' sets');
    G(at(1700), function () { ft.forEach(function (s, j) { T(s, 540, 1548 + j * 46, 32, 400, P.dim, { a: 'center', max: 912 }); }); });
  } else if (k === 'prog') {
    var pg = w.pg, pts = pg.pts; TT(pg.lift ? 'You got' : 'You kept', pg.lift ? 'stronger' : 'building');
    if (lt > 300) { var gs = pg.fmt(1), gp = o.fit(gs, 200, 200, 912); o.glow('m-up', gs, 76, 860, gp, 200, hot, 'left', at(1400, 900)); o.roll(gs, 76, 860, gp, 200, hot, RL(300, 1500)); }
    G(at(800), function () { T(pg.cap, L, 950, 42, 400, P.dim, { max: 912 }); T(pg.sub, L, 1006, 36, 400, P.dim, { max: 912 }); });
    var lo = Math.min.apply(null, pts), hi = Math.max.apply(null, pts), pd = (hi - lo) * .2 || Math.max(1, hi * .1); lo -= pd; hi += pd;
    var XY = pts.map(function (v, j) { return [L + 912 * j / (pts.length - 1), 1090 + 430 * (1 - (v - lo) / (hi - lo))]; }), j0;
    for (j0 = 0; j0 < 4; j0++) o.hl(L, 1090 + j0 * 430 / 3, 912);
    var line = function () { c.beginPath(); c.moveTo(XY[0][0], XY[0][1]); for (var q = 0; q < XY.length - 1; q++) { var mx = (XY[q][0] + XY[q + 1][0]) / 2; c.bezierCurveTo(mx, XY[q][1], mx, XY[q + 1][1], XY[q + 1][0], XY[q + 1][1]); } };
    var rv = at(500, 2000), tr = lfRgb(P.tone).join(',');
    if (rv > .002) {
      c.save(); c.beginPath(); c.rect(60, 1040, 990 * rv, 540); c.clip(); c.globalAlpha = 1;
      line(); c.lineTo(R, 1520); c.lineTo(L, 1520); c.closePath(); var g = c.createLinearGradient(0, 1090, 0, 1520); g.addColorStop(0, 'rgba(' + tr + ',.45)'); g.addColorStop(1, 'rgba(' + tr + ',0)'); c.fillStyle = g; c.fill();
      line(); c.strokeStyle = P.tone; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 7; c.stroke(); c.restore();
    }
    var dp = at(2100, 500); if (dp > .004) { var e = XY[XY.length - 1]; c.globalAlpha = dp; if (P.leaf) lfBali.bloom(c, e[0] - 8, e[1], 84 * dp, 5, 5, P.leaf); else { c.fillStyle = P.page; c.strokeStyle = P.tone; c.lineWidth = 6; c.beginPath(); c.arc(e[0], e[1], 13, 0, 6.2832); c.fill(); c.stroke(); } }
  } else if (k === 'wk') {
    var wks = d.weeks.slice(0, 6), hit = wks.filter(function (q) { return S.goal > 0 ? q.met : q.wo > 0; }).length, nw = wks.length, sw = (912 - 16 * (nw - 1)) / nw;
    TT('Week by', 'week');
    G(at(400), function () { o.frac(896, 510, 100, String(hit), String(nw), at(500, 1500) * hit / nw, 42); });
    G(at(200), function () { T(S.goal > 0 ? 'Weeks on goal' : 'Weeks trained', L, 740, 44, 400, P.dim); });
    wks.forEach(function (q, j) { G(at(600 + j * 200), function () { var x = L + j * (sw + 16), pr = S.goal > 0 ? Math.min(1, q.n / q.g) : q.wo > 0 ? 1 : 0; o.fill(x, 850, sw, 12, 6, P.soft); if (pr > 0) o.fill(x, 850, Math.max(12, sw * pr * at(800 + j * 200)), 12, 6, P.tone); T(j + 1, x + sw / 2, 910, 30, 500, P.dim, { a: 'center' }); }); });
    wks.filter(function (q) { return q.wo > 0; }).forEach(function (q, j) { G(at(1200 + j * 180), function () { var Y = 954 + j * 126, lo2 = q.m < d.f ? d.f : q.m; o.hl(L, Y, 912); T('Week of ' + lo2.getDate() + ' ' + MON[lo2.getMonth()].slice(0, 3), L, Y + 76, 38, 400, P.ink); T(q.wo + (q.wo === 1 ? ' session' : ' sessions'), R, Y + 76, 38, 500, P.ink, { a: 'right' }); }); });
  } else if (k === 'tm') {
    TT('When you', 'train');
    var tm = w.tm, bare = tm.at.replace(/\s*[AaPp]\.?\s?[Mm]\.?$/, ''), mer = tm.at.slice(bare.length).trim().toLowerCase();
    G(at(150), function () { o.ring(540, 1060, 330, at(250, 1700) * ((tm.mn % 720) / 720 || 1), 14); });
    var hp = o.fit(bare, 210, 200, 540); o.roll(bare, 540, 1108, hp, 200, P.ink, RL(400, 1300), 'center'); if (mer) G(at(700), function () { T(mer, 540, 1190, 48, 400, P.dim, { a: 'center' }); });
    G(at(1000), function () { T(tm.name, 540, 1504, 60, 300, P.ink, { a: 'center' }); T(tm.note, 540, 1568, 36, 400, P.dim, { a: 'center', max: 912 }); });
  } else if (k === 'cd') {
    var cd = w.cardio; TT('You also', 'did cardio');
    G(at(200), function () { var cs = cd.m + ' min', cp = o.fit(cs, 210, 200, 912); o.roll(cs, 76, 880, cp, 200, P.ink, RL(200, 1400)); });
    G(at(800), function () { T(cd.n + (cd.n === 1 ? ' session' : ' sessions') + ', about ' + Math.round(cd.m / cd.n) + ' min each', L, 970, 42, 400, P.dim); });
    cd.k.slice(0, 4).forEach(function (q, j) { G(at(1000 + j * 220), function () { var Y = 1050 + j * 140; o.hl(L, Y, 912); T(q[0], L, Y + 84, 42, 400, P.ink); T(q[1] + ' min', R, Y + 84, 42, 500, P.ink, { a: 'right' }); }); });
  } else if (k === 'pr') {
    var prs = w.prv, show = prs.length > 6 ? 5 : prs.length, h = Math.min(190, (1600 - 740) / (show + (prs.length > show ? .6 : 0))), r = Math.min(66, h * .39);
    TT('New', prs.length === 1 ? 'record' : 'records');
    if (prs.length > 1) G(at(300), function () { o.roll(prs.length, R, 594, 150, 200, P.ink, RL(300, 900), 'right'); });
    prs.slice(0, show).forEach(function (q, j) { G(at(400 + j * 160), function () {
      var Y = 740 + j * h, m = Y + h / 2; o.hl(L, Y, 912);
      if (q.a) o.frac(L + 6 + r, m, r, q.a, q.b, at(500 + j * 160, 1000), r * .42);
      T(q.n, q.a ? L + 2 * r + 46 : L, m + 14, 42, 400, P.ink, { max: q.up ? 560 : 860 }); if (q.up) { T(q.up, R, m + 15, 44, 500, hot, { a: 'right' }); }
    }); });
    if (prs.length > show) G(at(1300), function () { T('and ' + (prs.length - show) + ' more', L, 740 + show * h + h * .4, 36, 400, P.dim); });
  } else {
    G(at(150), function () { T('That was ' + w.name, L, 800, 44, 400, P.dim); });
    var nx = MON[(d.f.getMonth() + 1) % 12], xp = o.fit(nx, 150, 200, 912); o.word('See you in', 76, 960, 150, 200, P.ink, RL(300, 900, 35));
    o.word(nx, 76, 1110, xp, 200, P.ink, RL(650, 900, 45));
    o.hl(L, 1180, 912, at(900, 1200));
  }
  if (!calm) { var rem = w.total - ms, dip = Math.max(i ? cl(1 - lt / 240) : 0, last ? cl(1 - rem / 900) : cl(1 - (sl.dur - raw) / 240)); if (dip > 0) { var whole = P.leaf || (last && rem < 900); c.save(); c.beginPath(); c.rect(0, whole ? 0 : 340, 1080, whole ? 1920 : 1295); c.clip(); c.globalAlpha = dip; c.fillStyle = P.page; c.fillRect(0, 0, 1080, 1920); c.restore(); } }
  c.globalAlpha = 1;
}
/* ───────── the site's ───────── */
const plan=[['open',2990],['track',3380],['tm',2730],['pr',2600]].map(([k,dur])=>({k,dur}));let s0=0;plan.forEach(q=>{q.s=s0;s0+=q.dur});
const M={name:'September',year:2026,nDays:30,plan,total:s0+4000,pvMin:780,tm:{mn:375,name:'Early bird',note:'You loved your sunrises.',at:'6:15 am'},d:{st:{wo:18,sets:286,vol:96400},pv:{wo:14,sets:221,vol:74200},mins:1020,f:new Date(2026,8,1),top:'Chest',mu:{Chest:42},weeks:[]},
prv:[['Barbell bench press','65','62.5','+2.5 kg'],['Romanian deadlift','110','102.5','+7.5 kg'],['Hack squat','120','115','+5 kg'],['Lat pulldowns','70','65','+5 kg'],['Dumbbell curls','16','14','+2 kg']].map(([n,a,b,up])=>({n,a,b,up}))};
const TOP=205,TALL=1500,K=.85,full=document.createElement('canvas');
const el=plan.map(q=>{const d=document.createElement('div'),c=document.createElement('canvas');d.className='wr-c';c.width=Math.round(1080*K);c.height=Math.round(TALL*K);d.appendChild(c);box.appendChild(d);return{q,d,c,x:c.getContext('2d'),t:-1}});
/* each card holds as many dots as the screen will show of it: more than that and its small words go jagged as they are shrunk */
const fit=()=>{const w=Math.min(1080,Math.round((box.offsetWidth||190)*Math.min(3,devicePixelRatio||1)*1.1));if(Math.abs(el[0].c.width-w)>w*.04)el.forEach(e=>{e.c.width=w;e.c.height=Math.round(w*TALL/1080);e.t=-1})};
const draw=(e,t)=>{const i=plan.indexOf(e.q);/* none runs into the dip the app puts between pages */
lfWrapDraw(M,e.q.s+260+t*(e.q.dur-540),full,false,'dark');e.x.imageSmoothingQuality='high';e.x.drawImage(full,0,TOP,1080,TALL,0,0,e.c.width,e.c.height)};
let last=0;const N=plan.length;
const go=p=>{last=p;fit();const x=clamp(p/.94)*N,b=Math.min(N-1,Math.floor(x)),pos=Math.min(N-1,b+seg(x-b,.7,1));el.forEach((e,i)=>{const k=i-pos,t=calm?1:clamp(i?(x-i+.28)/.86:.12+x*1.2),far=Math.abs(k)>1.6;
e.d.style.visibility=far?'hidden':'visible';e.d.style.zIndex=9-Math.round(Math.abs(k)*3);const m=Math.min(1,Math.abs(k));e.c.style.opacity=1-.55*m;e.d.style.transform='translate3d('+k*(calm?106:94)+'%,0,0)'+(calm?'':' rotateY('+-Math.max(-1,Math.min(1,k))*34+'deg) rotateZ('+Math.max(-1,Math.min(1,k))*2+'deg)')+' scale('+(1-.12*m)+')';
if(far||Math.abs(t-e.t)<.0005&&e.t>=0)return;e.t=t;draw(e,t)})};
const fresh=()=>{const q=look();PAL={dark:true,page:q.page,ink:q.ink,dim:q.dim,line:q.line,tone:q.tone,soft:q.soft};PAL.hot=lfShHot(PAL,true);Object.keys(LF_LIT).forEach(k=>delete LF_LIT[k]);el.forEach(e=>e.t=-1);go(last)};
const wearIc=()=>{art.src='img/icon-'+LOOK()+'.webp'};art.onload=fresh;wearIc();fresh();if(document.fonts)Promise.all([200,300,400,500,600,700].map(w=>document.fonts.load(w+' 40px Inter'))).then(fresh,()=>{});addEventListener('hashchange',()=>{wearIc();fresh()});return go}
