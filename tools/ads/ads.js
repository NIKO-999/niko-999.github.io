/* The Instagram ads themselves: one function a design, drawn from a look's own
   colours and its own screens. build.js opens one page a picture and shoots it.
   Text stays out of the top 270 and the bottom 380 of a story, where
   Instagram puts its own controls. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
/* the icons, from the one file that draws them */
const mk = fs.readFileSync(path.join(ROOT, 'tools', 'make-icons.js'), 'utf8');
const icons = new Function('require', '__dirname', mk.slice(0, mk.indexOf('(async () =>')) + ';return { svg, solvas, COLOURS, MARK };')((m) => m === 'playwright' ? {} : require(m), path.join(ROOT, 'tools'));
const lf = fs.readFileSync(path.join(ROOT, 'lift', 'index.html'), 'utf8');
const SKN = new Function('return ' + lf.match(/var LF_SKN = (\{[\s\S]*?\n\});/)[1])();
const bali = new Function('var sd = 7, R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;' + lf.slice(lf.indexOf('function terraces('), lf.indexOf('/* a frangipani')) + ';return { terraces, frond };')();
const NIGHT = new Function('return ' + lf.match(/var NIGHT = (\{.*?\});/)[1])();
const night = (s) => s.replace(/#([0-9a-f]{6})\b/gi, (m, x) => NIGHT[x.toLowerCase()] ? '#' + NIGHT[x.toLowerCase()] : m);

/* THE NAMES: change them here and every picture says the new one */
const NAME = { lift: ['Solva', 'Workout log'], food: ['Solva', 'Food tracking'] };

const hsl = (h, s, l) => { s /= 100; l /= 100; const f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const on = (h) => (lum(h) + .05) / .053 > 1.05 / (lum(h) + .05) ? '#0c0b0d' : '#ffffff';

/* a look's palette: bg the page, ink the words, a the fill, t the accent as type, glow the icon's six */
function pal(app, L) {
  const D = L.mode === 'dark'; let p;
  if (app === 'lift' && L.key === 'solvas') p = D ? { bg: '#050605', ink: '#f5f5f2', dim: '#b2b2b6', a: '#7ba649', t: '#a9cc78', glow: icons.COLOURS.green } : { bg: '#f8f3e7', ink: '#2b3a22', dim: '#5f654c', a: '#4c7430', t: '#3f6a2c', glow: icons.COLOURS.green };
  else if (app === 'lift') { const k = SKN[L.key]; p = D ? { bg: '#060607', ink: '#ffffff', dim: '#a9a9b2', a: k.d, t: k.di } : { bg: '#f4f3f6', ink: '#111114', dim: '#5b5b63', a: k.l, t: k.li }; p.glow = icons.COLOURS[L.key]; }
  else {
    const n = { white: ['#f5f5f7', '#111114'], grey: ['#8e8e93', '#6e6e73'], black: ['#3a3a40', '#1c1c1e'] }[L.key], h = L.acc;
    p = D ? { bg: '#060607', ink: '#ffffff', dim: '#a9a9b2' } : { bg: '#f6f3ee', ink: '#1c1a17', dim: '#625c53' };
    p.a = n ? n[D ? 0 : 1] : h === null ? (D ? '#e1d4c2' : '#c2a67e') : D ? hsl(h, 62, 72) : hsl(h, 55, 68);
    p.t = n ? (D ? '#d6d6dc' : '#1c1c1e') : h === null ? (D ? '#e1d4c2' : '#6b5436') : D ? hsl(h, 62, 74) : hsl(h, 55, 27);
    p.glow = n ? icons.COLOURS.graphite : h === null ? icons.COLOURS.gold : [hsl(h, 55, 13), hsl(h, 60, 30), '#040405', hsl(h, 65, 62), hsl(h, 55, 42), hsl(h, 50, 7)];
  }
  return Object.assign(p, { D, onA: on(p.a), leaf: L.key === 'solvas' });
}

let uid = 0;
const svgIds = (s) => { const u = 'u' + (uid++); return s.replace(/id="(\w+)"/g, `id="$1${u}"`).replace(/url\(#(\w+)\)/g, `url(#$1${u})`); };
const icon = (app, L, p) => svgIds(p.leaf ? icons.solvas() : icons.svg(app === 'lift' ? 'lift' : 'fuel2', 0, 1, p.glow));
const markOf = (app, c) => { const s = icons.svg(app === 'lift' ? 'lift' : 'fuel2', 0, 1), i = s.indexOf('<g transform="translate(0 4)'); return svgIds(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-130 -120 260 250">${s.match(/<defs>[\s\S]*?<\/defs>/)[0]}${s.slice(i, s.lastIndexOf('</svg>')).split('#fbf6ff').join(c)}</svg>`); };
const grain = svgIds('<svg class="grain" xmlns="http://www.w3.org/2000/svg"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  .6 0 0 0 -.18"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>');

/* the ground every picture stands on: the icon's own glow, or Solvas's hills */
function ground(p, W, H, o) {
  o = o || {};
  if (p.leaf) {
    const st = H > 1400, top = o.hill || H * .56, sun = o.sun === undefined ? [W * .8, top - 130] : o.sun;
    let t = bali.terraces(W, H, { id: 'g' + (uid++), top, sx: sun ? sun[0] : -400, sy: sun ? sun[1] : 1, sr: 88, seed: 9 }); if (p.D) t = night(t);
    /* the palm only where there is sky over the words: a story, or beside the icon */
    const k = o.frond || (st ? .72 : 0); let fr = `<svg class="fr" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><g transform="translate(${W + 30} -30) scale(${k}) rotate(158)">${bali.frond(520, 44, 44, '#4c7431', '#4c7431', 2)}</g><g transform="translate(${W + 50} ${130 * k}) scale(${k}) rotate(178)">${bali.frond(400, 40, 40, '#7fa04c', '#7fa04c', 2)}</g></svg>`; if (p.D) fr = night(fr);
    return `<div class="g">${t}${k ? fr : ''}</div>`;
  }
  const g = p.glow, m = (c, k) => p.D ? c : `color-mix(in oklab, ${c} ${k}%, ${p.bg})`, y = o.y || .62;
  return `<div class="g" style="background:${p.bg}"><i style="left:-30%;top:${(y - .08) * 100}%;width:110%;height:50%;background:${m(g[3], 46)};opacity:${p.D ? .62 : .9}"></i><i style="left:40%;top:${(y + .1) * 100}%;width:90%;height:46%;background:${m(g[4], 40)};opacity:${p.D ? .7 : .8}"></i><i style="left:45%;top:${(y - .3) * 100}%;width:80%;height:34%;background:${m(g[1], 14)};opacity:${p.D ? .7 : .7}"></i>${grain}</div>`;
}
const field = (p) => `<div class="g" style="background:${p.a}">${grain}</div>`;

const bars = '<svg viewBox="0 0 78 14" width="78" height="14" fill="currentColor"><rect x="0" y="8" width="3.4" height="5" rx="1"/><rect x="5" y="5.500" width="3.400" height="7.500" rx="1"/><rect x="10" y="3" width="3.400" height="10" rx="1"/><rect x="15" y="0.500" width="3.400" height="12.500" rx="1"/><path d="M34 3.200c2.600 0 5 1 6.800 2.700l1.300-1.400A11.700 11.700 0 0 0 34 1.200c-3.100 0-6 1.200-8.100 3.300l1.300 1.400A9.700 9.700 0 0 1 34 3.200Zm0 4c1.500 0 2.900.600 4 1.600l1.300-1.400A7.800 7.800 0 0 0 34 5.300c-2 0-3.900.800-5.300 2.100L30 8.800c1.100-1 2.500-1.600 4-1.600Zm0 3.700-2.300 2.300L34 13.500l2.500-2.500A3.500 3.500 0 0 0 34 9.900c-1 0-1.800.400-2.500 1.100Z"/><rect x="50.500" y="1" width="22" height="11.500" rx="3.500" fill="none" stroke="currentColor" opacity=".45"/><rect x="52" y="2.500" width="19" height="8.500" rx="2.200"/><rect x="74" y="5" width="1.500" height="4" rx=".7" opacity=".5"/></svg>';
const url = (app, L, n) => `/raw/${app}/${L.id}/${n}.png`;
function phone(app, L, n, w, css, cls) {
  const k = w / 390, white = L.mode === 'dark';
  return `<div class="ph ${cls || ''}" style="width:${w + 24 * k}px;${css || ''}"><div class="phi" style="border-radius:${54 * k}px;padding:${12 * k}px;border-width:${2.5 * k}px"><div class="sc" style="border-radius:${43 * k}px"><img src="${url(app, L, n)}" style="width:${w}px;height:${844 * k}px"><div class="st" style="transform:scale(${k});color:${white ? '#fff' : '#111'}"><b>9:41</b><u></u>${bars}</div></div></div></div>`;
}
/* a piece of a screen lifted off it: x, y, w, h in the screen's own points */
const crop = (app, L, n, [x, y, w, h], to, r, css) => { const k = to / w; return `<div class="cr" style="width:${to}px;height:${h * k}px;border-radius:${r * k}px;${css || ''}"><img src="${url(app, L, n)}" style="width:${390 * k}px;left:${-x * k}px;top:${-y * k}px"></div>`; };
const lock = (app, L, p, c, cls) => `<div class="lk ${cls || ''}" style="color:${c || p.ink}"><span class="ic">${icon(app, L, p)}</span><span><b>${NAME[app][0]}</b><em>${NAME[app][1]}</em></span></div>`;
const h = (t, sz, css) => `<h1 style="font-size:${sz}px;${css || ''}">${t}</h1>`;
const acc = (p, t) => `<span style="color:${p.t}">${t}</span>`;

const BADGES = ['week', 'onfire', 'stormc', 'pr25', 'wo100', 'drakefire', 'five5', 'valentine', 'v5m', 'lucky7', 'dl3', 'phoenix', 'marathon', 'goal', 'forge', 'clockwork', 'leviathan', 'vein', 'plateau', 'st26'];
function ean() { /* an invented number: the bars are drawn, not a product */
  let x = 0, s = ''; const w = [1, 1, 1, 3, 2, 1, 1, 2, 2, 2, 1, 1, 4, 1, 1, 2, 3, 1, 1, 1, 1, 3, 2, 1, 1, 1, 1, 1, 2, 2, 1, 2, 1, 4, 1, 1, 3, 1, 1, 2, 1, 2, 3, 1, 2, 1, 1, 3, 1, 1, 1];
  w.forEach((n, i) => { if (!(i % 2)) s += `<rect x="${x}" y="0" width="${n}" height="${i < 3 || i > 47 || (i > 22 && i < 28) ? 46 : 42}"/>`; x += n; });
  return `<svg class="ean" viewBox="0 0 ${x} 46" preserveAspectRatio="none">${s}</svg>`;
}

/* W, H, T (top of the words), B (how much of the foot stays clear) for each shape */
const SHAPE = { post: { W: 1080, H: 1350, T: 84, F: 78 }, story: { W: 1080, H: 1920, T: 290, F: 400 }, reel: { W: 1080, H: 1920, T: 290, F: 440 } };
const other = (app, L, LOOKS) => { /* the sister app in the nearest colour, same face */
  const m = { violet: 'violet', gold: 'yellow', graphite: 'grey', ember: 'orange', green: 'green', teal: 'teal', pink: 'pink', solvas: 'cream' };
  const r = { cream: 'gold', red: 'ember', orange: 'ember', yellow: 'gold', lime: 'green', green: 'green', teal: 'teal', cyan: 'teal', blue: 'teal', indigo: 'violet', violet: 'violet', pink: 'pink', rose: 'pink', white: 'graphite', grey: 'graphite', black: 'graphite' };
  const oa = app === 'lift' ? 'food' : 'lift', k = (app === 'lift' ? m : r)[L.key]; return [oa, LOOKS[oa].find((x) => x.key === k && x.mode === L.mode)];
};
const hero = (scr, words, sz, s) => (app, L, p, S) => { const st = S.H > 1400, w = st ? 700 : 640;
  return ground(p, S.W, S.H) + `<div class="tx c" style="top:${S.T}px">${h(words(p), (st ? sz + 14 : sz), '')}</div>` + phone(app, L, scr, w, `left:${(1080 - w * 1.06) / 2 + (st ? 0 : 6)}px;top:${st ? S.T + 2 * sz + 110 : S.T + 2 * sz + 56}px;transform:rotate(${s || 0}deg)`) ; };
const wide = (app, list, scr, LOOKS, L, S, y) => { const w = 330; return list.map((k, i) => { const Lk = LOOKS[app].find((x) => x.key === k && x.mode === (i % 2 ? (L.mode === 'dark' ? 'light' : 'dark') : L.mode)), d = i - 2; return phone(app, Lk, scr, i === 2 ? 400 : w, `left:${540 + d * 235 - (i === 2 ? 212 : 175)}px;top:${y + Math.abs(d) * 66}px;z-index:${5 - Math.abs(d)};transform:rotate(${d * 5}deg)`); }).join(''); };

const D = { lift: {}, food: {} };
/* ── the workout log ── */
D.lift['1-beat-last-time'] = hero('session', (p) => `Beat<br>${acc(p, 'last time.')}`, 178, -5);
D.lift['2-beside-every-set'] = (app, L, p, S) => field(p) + `<div class="tx" style="top:${S.T}px;color:${p.onA}">${h('Last time,<br>beside<br>every set.', 150)}</div>` + crop(app, L, 'session', [19, 152, 352, 259], 964, 26, `left:58px;bottom:${S.F}px`);
D.lift['3-what-to-try-next'] = (app, L, p, S) => ground(p, S.W, S.H, { y: .7, hill: S.H * .945, sun: [880, S.H - S.F - 560] }) + `<div class="tx" style="top:${S.T}px">${h('It tells you what<br>to try next.', 104)}</div><div class="vs" style="bottom:${S.F}px"><p style="color:${p.dim}">Last time</p><b style="color:${p.dim}">127.5 <s>×</s> 8</b><p style="color:${p.t}">Today, try</p><b class="big" style="color:${p.ink}">130 <s>×</s> 6</b></div>`;
D.lift['4-every-day-lit'] = hero('calendar', () => 'Every day<br>you trained, lit.', 122);
D.lift['5-badges'] = (app, L, p, S) => { const st = S.H > 1400, z = st ? 230 : 208; return ground(p, S.W, S.H, { y: .5, sun: null, hill: st ? 860 : 480 }) + `<div class="tx c" style="top:${S.T}px">${h('Badges worth<br>lifting for.', 132)}</div><div class="bd" style="top:${S.T + (st ? 320 : 306)}px;grid-template-columns:repeat(4,${z}px);gap:${st ? 14 : 6}px 26px">${BADGES.slice(0, st ? 16 : 16).map((b) => `<img src="/repo/lift/bd/${b}.webp" style="width:${z}px;height:${z}px">`).join('')}</div>`; };
D.lift['6-start'] = hero('home', () => 'Open it.<br>Start lifting.', 134, 4);
D.lift['7-your-colour'] = (app, L, p, S, X) => ground(p, S.W, S.H, { y: .55 }) + `<div class="tx c" style="top:${S.T}px">${h('Seven colours.<br>And Solvas.', 124)}</div>` + wide(app, ['ember', 'teal', 'solvas', 'violet', 'pink'].map((k, i) => i === 2 ? k : k === L.key ? 'gold' : k), 'home', X, L, S, S.T + 330);
D.lift['8-with-food'] = (app, L, p, S, X) => { const [oa, oL] = other(app, L, X), y = S.T + 340; return ground(p, S.W, S.H) + `<div class="tx c" style="top:${S.T}px">${h('One for the bar.<br>One for the plate.', 116)}</div>` + phone(app, L, 'home', 520, `left:20px;top:${y}px;transform:rotate(-6deg)`) + phone(oa, oL, 'today', 520, `left:510px;top:${y + 70}px;transform:rotate(6deg)`); };
const end = (line, small) => (app, L, p, S) => { const st = S.H > 1400; return ground(p, S.W, S.H, { y: .66, frond: st ? .8 : .62, sun: [165, S.H * .56 - 60] }) + `<div class="end" style="top:${st ? 420 : 150}px"><span class="ic">${icon(app, L, p)}</span><h1 style="font-size:170px">${NAME[app][0]}</h1><h2>${NAME[app][1]}</h2><p class="${p.leaf ? 'pl' : ''}" style="color:${p.ink}">${line}</p><p class="sm ${p.leaf ? 'pl' : ''}" style="color:${p.ink}">${small}</p></div>`; };
D.lift['9-solva'] = end('Log the set. Beat last time.', 'For iPhone. No account, no ads.');
/* ── the food tracker ── */
D.food['1-hit-your-macros'] = hero('today', (p) => `Hit your<br>${acc(p, 'macros.')}`, 178, -5);
D.food['2-scan-it'] = (app, L, p, S) => field(p) + `<div class="tx" style="top:${S.T}px;color:${p.onA}">${h('Scan it.<br>Logged.', 196)}</div><div class="eb" style="bottom:${S.F}px;color:#0c0b0d">${ean()}</div>`;
D.food['3-to-the-gram'] = hero('food', () => 'Weigh it. Log it<br>to the gram.', 128);
D.food['4-what-is-left'] = (app, L, p, S) => ground(p, S.W, S.H, { y: .66 }) + `<div class="tx" style="top:${S.T}px">${h('Know what<br>you have left.', 142)}</div>` + crop(app, L, 'today', [16, 260, 358, 240], 964, 26, `left:58px;bottom:${S.F}px`);
D.food['5-your-month'] = hero('progress', () => 'See where<br>your month went.', 118, 4);
D.food['6-streak'] = hero('calendar', () => "Build a streak<br>you won't break.", 112);
D.food['7-your-colour'] = (app, L, p, S, X) => ground(p, S.W, S.H, { y: .55 }) + `<div class="tx c" style="top:${S.T}px">${h('Any colour<br>you like.', 140)}</div>` + wide(app, ['red', 'teal', L.key, 'violet', 'yellow'].map((k, i) => i !== 2 && k === L.key ? 'blue' : k), 'today', X, L, S, S.T + 350);
D.food['8-training-days'] = (app, L, p, S, X) => { const [oa, oL] = other(app, L, X), y = S.T + 350; return ground(p, S.W, S.H) + `<div class="tx c" style="top:${S.T}px">${h('Trained today?<br>Eat a bit more.', 124)}</div>` + phone(oa, oL, 'home', 520, `left:20px;top:${y + 70}px;transform:rotate(-6deg)`) + phone(app, L, 'today', 520, `left:510px;top:${y}px;transform:rotate(6deg)`); };
D.food['9-solva-food'] = end('Protein, carbs and fat, counted.', 'For iPhone. Your diary stays on your phone.');
/* which of them make stories, in order */
const STORIES = { lift: ['1-beat-last-time', '2-beside-every-set', '4-every-day-lit', '5-badges', '9-solva'], food: ['1-hit-your-macros', '2-scan-it', '3-to-the-gram', '6-streak', '9-solva-food'] };

const css = (p) => `@font-face{font-family:Inter;src:url(/repo/arc/fonts/Inter.woff2);font-weight:100 900}@font-face{font-family:Lexend;src:url(/repo/lift/lexend.woff2);font-weight:100 900}
*{margin:0;box-sizing:border-box}body{overflow:hidden;font-family:${p.leaf ? 'Lexend' : 'Inter'};color:${p.ink};background:${p.bg};-webkit-font-smoothing:antialiased}
.a{position:relative;overflow:hidden}.g{position:absolute;inset:0;overflow:hidden}.g>i{position:absolute;border-radius:50%;filter:blur(110px)}.g>svg{position:absolute;left:0;top:0}.grain{width:100%;height:100%;opacity:${p.D ? .22 : .3};mix-blend-mode:${p.D ? 'overlay' : 'soft-light'}}
.tx{position:absolute;left:66px;right:50px;z-index:8}.tx.c{left:0;right:0;text-align:center}
h1{font-weight:${p.leaf ? 400 : 800};letter-spacing:${p.leaf ? '-.045em' : '-.055em'};line-height:.98;text-wrap:nowrap;white-space:nowrap}
.ph{position:absolute}.phi{background:#000;border:solid ${p.D ? '#34333b' : '#1b1a1e'};box-shadow:0 60px 120px rgba(0,0,0,${p.D ? .6 : .28}),0 12px 30px rgba(0,0,0,${p.D ? .5 : .16})}.sc{position:relative;overflow:hidden;display:block}.sc img{display:block}
.st{position:absolute;left:0;top:0;width:390px;height:54px;transform-origin:0 0;display:flex;justify-content:space-between;align-items:center;padding:6px 28px 0 44px;font-family:Inter}.st b{font-size:17px;font-weight:600}.st u{position:absolute;left:50%;top:11px;width:122px;height:35px;margin-left:-61px;border-radius:20px;background:#000}
.cr{position:absolute;overflow:hidden;box-shadow:0 50px 110px rgba(0,0,0,.35),0 0 0 2px ${p.D ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.04)'}}.cr img{position:absolute}
.ic{display:block}.ic svg{display:block;width:100%;height:100%}
.vs{position:absolute;left:66px;right:0;z-index:6;font-variant-numeric:tabular-nums}.vs p{font-size:46px;font-weight:600;letter-spacing:-.02em}.vs b{display:block;font-size:170px;font-weight:${p.leaf ? 300 : 700};letter-spacing:-.055em;line-height:1.08;margin-bottom:44px}.vs b.big{font-size:272px;font-weight:${p.leaf ? 400 : 800};line-height:.95;margin:0 0 -20px -12px;white-space:nowrap}.vs s{text-decoration:none;font-weight:400;font-size:.62em;vertical-align:.12em}
.bd{position:absolute;left:0;right:0;display:grid;justify-content:center;z-index:5}.bd img{filter:drop-shadow(0 22px 26px rgba(0,0,0,${p.D ? .6 : .28}))}
.eb{position:absolute;left:58px;right:58px;background:#fff;border-radius:44px;padding:70px 76px 62px}.ean{display:block;width:100%;height:470px;fill:currentColor}
.end{position:absolute;left:0;right:0;text-align:center;z-index:5}.end .ic{width:330px;height:330px;margin:0 auto 60px;border-radius:76px;overflow:hidden;box-shadow:0 50px 110px rgba(0,0,0,${p.D ? .6 : .3})}.end h2{font-size:64px;font-weight:${p.leaf ? 300 : 500};letter-spacing:-.03em;margin-top:14px;color:${p.t}}.end p{font-size:48px;font-weight:600;letter-spacing:-.025em;margin-top:110px}.end p.sm{font-size:36px;font-weight:500;margin-top:18px}.pl{display:table;margin-left:auto;margin-right:auto;padding:14px 34px;border-radius:40px;background:${p.D ? 'rgba(5,6,5,.72)' : 'rgba(255,252,244,.86)'}}`;
function page(app, L, id, shape, LOOKS) { const p = pal(app, L), S = SHAPE[shape]; return `<!doctype html><meta charset="utf-8"><style>${css(p)}</style><div class="a" style="width:${S.W}px;height:${S.H}px">${D[app][id](app, L, p, S, LOOKS)}</div>`; }
/* THE REEL is the same designs one after another: each wipes up over the last, its words then its picture rise in, and seek(ms) sets any instant, so a frame is the same every time it is drawn */
const REEL = { lift: [['3-what-to-try-next', 2900], ['2-beside-every-set', 2400], ['4-every-day-lit', 2400], ['5-badges', 2200], ['9-solva', 2600]], food: [['2-scan-it', 2800], ['3-to-the-gram', 2400], ['4-what-is-left', 2400], ['6-streak', 2300], ['9-solva-food', 2600]] };
function reel(app, L, LOOKS) {
  const p = pal(app, L), S = SHAPE.reel; let t = 0;
  const sc = REEL[app].map(([id, ms]) => { const s = `<div class="a rs" data-t="${t}" style="position:absolute;inset:0">${D[app][id](app, L, p, S, LOOKS)}</div>`; t += ms; return s; }).join('');
  const run = function () {
    const out = (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x), ss = [...document.querySelectorAll('.rs')];
    ss.forEach((s) => { s.kids = [...s.children].filter((e) => !e.classList.contains('g')); s.base = s.kids.map((e) => e.style.transform); });
    const scan = document.querySelector('.eb'); if (scan) { scan.insertAdjacentHTML('beforeend', '<i class="ls"></i>'); }
    window.seek = (ms) => ss.forEach((s, n) => {
      const t = ms - s.dataset.t, nx = ss[n + 1], gone = nx && ms > +nx.dataset.t + 700; s.style.display = t < 0 || gone ? 'none' : 'block'; if (t < 0 || gone) return;
      s.style.clipPath = n ? `inset(${(1 - out(t / 620)) * 100}% 0 0 0)` : 'none';
      s.kids.forEach((e, i) => { const tx = e.classList.contains('tx'), k = out((t - (n ? 90 : 0) - (tx ? 0 : 160 + i * 40)) / (tx ? 800 : 1050)); e.style.transform = `translateY(${(1 - k) * (tx ? 120 : 620)}px) ${s.base[i]} scale(${tx ? 1 : 1 + Math.max(0, t) / 2600 * .025})`; if (tx) e.style.opacity = Math.min(1, k * 1.4); });
      s.querySelectorAll('.bd img').forEach((e, i) => { const k = out((t - 250 - i * 45) / 700); e.style.transform = `scale(${k}) rotate(${(1 - k) * -40}deg)`; });
      s.querySelectorAll('.vs > *').forEach((e, i) => { const k = out((t - (i < 2 ? 350 : 1250)) / 700); e.style.opacity = k; e.style.transform = `translateY(${(1 - k) * 90}px)`; });
      const l = s.querySelector('.ls'); if (l) { const k = (t - 700) / 1000; l.style.opacity = k > 0 && k < 1 ? 1 : 0; l.style.top = (12 + 76 * (.5 - .5 * Math.cos(Math.PI * 2 * Math.min(1, Math.max(0, k))))) + '%'; const h = s.querySelector('.tx h1'); if (!h.b) { h.b = h.innerHTML.split('<br>'); h.innerHTML = h.b[0] + '<br><span>' + h.b[1] + '</span>'; h.w = h.querySelector('span'); h.w.style.display = 'inline-block'; } const q = out((t - 1700) / 600); h.w.style.opacity = q; h.w.style.transform = `translateY(${(1 - q) * 90}px)`; }
    });
  };
  return { ms: t, html: `<!doctype html><meta charset="utf-8"><style>${css(p)}.rs{isolation:isolate}.ls{position:absolute;left:34px;right:34px;height:8px;border-radius:4px;background:#ff2b3d;box-shadow:0 0 34px 6px rgba(255,43,61,.6)}</style><div class="a" style="width:1080px;height:1920px">${sc}</div><script>(${run})()</script>` };
}
module.exports = { reel,  D, STORIES, SHAPE, page, pal, css, ground, field, phone, crop, icon, ean, h, acc, NAME, icons };
