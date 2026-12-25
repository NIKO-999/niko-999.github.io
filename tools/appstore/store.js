/* THE TEN APP STORE PHOTOS, in gold. One long strip, cut into ten, so the glowing line and the gold glass run off one photo onto the next.
     node store.js phones   the gold standard iPhone (tools/iphone) with each screen on it, at its angle
     node store.js          the photos, at every size in SIZES
   It wants raw/ from screens.js and faces.js, bar-dark.png from ../ads/bar.js, and watch-front.png and watch-back.png from ../watch/watch.py: see make.sh */
const fs = require('fs'), path = require('path'), { execFile } = require('child_process'), { chromium } = require('playwright');
const DIR = process.env.DIR || '.', RAW = DIR + '/raw', PH = DIR + '/phones', OUT = DIR + '/out', ROOT = path.join(__dirname, '../..');
const W = 393, H = 854, SIZES = { '6.9': [1320, 2868], '6.3': [1179, 2556] };
/* white, gold, the screen, and how the phone stands: tilt, turn, lean */
const SHOTS = [
  { n: '01-describe', a: 'Describe your split.', b: 'Solva builds it.', s: 'split', at: '4,-20,7', fs: 39 },
  { n: '02-plans', a: 'Or pick a plan,', b: 'ready to go', s: 'plans', at: '3,17,-2' },
  { n: '03-today', a: 'Know exactly<br>what to train.', b: 'Every day.', s: 'home', at: '3,-16,2' },
  { n: '04-coach', a: 'A coach during', b: 'your workout', s: 'coach', at: '3,16,-2' },
  { n: '05-watch', a: 'Log every set', b: 'from your wrist', watch: true },
  { n: '06-overload', a: 'Progressive<br>overload,', b: 'tracked', s: 'trend', at: '3,-16,2' },
  { n: '07-stickers', a: 'Every workout', b: 'is a sticker', stk: [['lock-screen', 100, 262, 178, -6], ['receipt', 286, 330, 172, 5], ['low-battery', 106, 500, 186, 4], ['tear-off-day', 290, 568, 156, -5], ['fire', 164, 756, 266, -3]] },
  { n: '08-streak', a: 'Build a streak', b: 'you won’t break', s: 'cal', at: '3,-16,2' },
  { n: '09-cycle', a: 'Train with', b: 'your cycle', s: 'cycle', at: '3,16,-2' },
  { n: '10-friends', a: 'Compete with', b: 'friends', s: 'friends', at: '3,-16,2' }
];
const I = { spark: '<path d="M10 4.5 11.6 9 16 10.500 11.600 12 10 16.500 8.400 12 4 10.500 8.400 9zM17.500 14.500l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z"/>', flame: '<path fill="currentColor" stroke="none" d="M12.6 2c.6 3.6-1.3 5-2.7 6.900C8.600 10.600 7 12.200 7 15a5.500 5.500 0 0 0 11 0c0-2.300-1-4-1.900-5.300-.4 1.200-1 1.900-1.900 2.300.6-3.600-.3-7.200-1.600-10z"/>', up: '<path d="M3 17l5-5 4 3 8-9M15 6h5v5"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' };
const ic = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`, dot = (c) => `<i style="background:${c};box-shadow:0 0 9px ${c}"></i>`;
/* THE GOLD GLASS: something off the screen, magnified, on the line between two photos. [after photo i, what it says, y, lean, how far off the line so it covers no words] */
const GLASS = [
  [0, `${ic('spark')}<b>6x day split</b>`, 548, -4, -4], [1, `<b>Chest</b><b class="g">&amp; Delts</b>`, 640, 3, -36], [2, `${ic('clock')}<b>~45 min</b>`, 318, -3, -16],
  [3, `<small>${ic('spark')}COACH</small><b>Try 142.5 × 9</b>`, 412, 3, 14], [4, `<b>Rest 1:24</b>`, 690, -4, 0], [5, `${ic('up')}<b>+7.4%</b>`, 372, 3, 0],
  [6, `${ic('flame')}<b>79 weeks</b>`, 712, -3, -20], [7, `<b>Cycle day 14</b>`, 736, 3, -26], [8, `${dot('#f0338f')}<b>Training now</b>`, 484, -3, -33]
];
const uri = (f) => 'data:image/' + (f.endsWith('jpg') ? 'jpeg' : 'png') + ';base64,' + fs.readFileSync(f).toString('base64');
async function phones() {
  fs.mkdirSync(PH, { recursive: true }); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 402, height: 870 }, deviceScaleFactor: 3 });
  const L = SHOTS.filter((s) => s.s);
  for (const s of L) { await p.setContent(`<style>body{margin:0;background:#000;width:402px;height:870px;overflow:hidden;position:relative}img{position:absolute;left:0;top:0;width:402px}</style><img src="${uri(RAW + '/' + s.s + '.png')}"><img src="${uri(RAW + '/bar-dark.png')}">`); await p.waitForTimeout(60); await p.screenshot({ path: PH + '/' + s.s + '-screen.png' }); }
  await b.close();
  const one = (s) => new Promise((ok, no) => execFile('node', [ROOT + '/tools/iphone/shot.js', PH + '/' + s.s + '-screen.png', PH + '/' + s.s, s.at], { env: { ...process.env, SIZE: '1500x2400', PH: '.9', ACCENT: '#d3a566' } }, (e, o, r) => (e ? no(new Error(r)) : ok())));
  for (let i = 0; i < L.length; i += 3) await Promise.all(L.slice(i, i + 3).map(one)); console.log('phones', L.length);
}
function strip() {
  const N = SHOTS.length; let d = '';
  for (let i = 0; i <= N; i++) { const x = i * W, y = 600 + (i % 2 ? -62 : 46); d += i ? ` S ${x - W / 2} ${y + (i % 2 ? 58 : -58)} ${x} ${y}` : `M 0 ${y}`; }
  const slides = SHOTS.map((s, i) => { const three = s.a.includes('<br>');
    return `<section style="left:${i * W}px"><h1${s.fs ? ` style="font-size:${s.fs}px;letter-spacing:-1.7px;top:66px"` : ''}>${s.a}<br><em>${s.b}</em></h1>`
      + (s.stk ? s.stk.map(([f, x, y, w, r]) => `<img class="st" style="left:${x}px;top:${y}px;width:${w}px;transform:translate(-50%,-50%) rotate(${r}deg)" src="${uri(RAW + '/stk/' + f + '.png')}">`).join('') : s.watch ? `<img class="w1" src="${uri(DIR + '/watch-back.png')}"><img class="w2" src="${uri(DIR + '/watch-front.png')}">` : `<img class="ph" style="top:${three ? 176 : 150}px;height:${three ? 690 : 712}px" src="${uri(PH + '/' + s.s + '/iphone-0.png')}">`) + '</section>'; }).join('');
  const glass = GLASS.map(([i, t, y, r, dx]) => `<div class="gl" style="left:${(i + 1) * W + dx}px;top:${y}px;transform:translate(-50%,-50%) rotate(${r}deg)">${t}</div>`).join('');
  const font = 'data:font/woff2;base64,' + fs.readFileSync(path.join(ROOT, 'arc/fonts/Inter.woff2')).toString('base64');
  return `<!doctype html><html><head><style>
  @font-face{font-family:Inter;src:url(${font});font-weight:100 900}
  *{margin:0;box-sizing:border-box}
  html{overflow:hidden;background:#08080a}body{width:${N * W}px;height:${H}px;overflow:hidden;background:#08080a;font-family:Inter,sans-serif;-webkit-font-smoothing:antialiased}
  .bg{position:absolute;inset:0;background:linear-gradient(#08080a,#0a0908 50%,#15100a)}
  section{position:absolute;top:0;width:${W}px;height:${H}px}
  section::before{content:'';position:absolute;inset:0;background:radial-gradient(75% 46% at 50% 62%,rgba(211,165,102,.17),transparent 72%)}
  h1{position:absolute;z-index:3;top:62px;left:0;right:0;text-align:center;color:#fff;font-size:46px;line-height:.98;font-weight:800;letter-spacing:-2px;white-space:nowrap}
  h1 em{font-style:normal;display:inline-block;padding:0 .06em .14em;margin-bottom:-.14em;background:linear-gradient(#f3d6a2,#d3a566 48%,#b98645);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 16px rgba(211,165,102,.42))}
  .ph{position:absolute;left:50%;height:712px;transform:translateX(-50%);filter:drop-shadow(0 26px 40px rgba(0,0,0,.6))}
  .w1,.w2{position:absolute;filter:drop-shadow(0 24px 34px rgba(0,0,0,.65))}
  .w1{width:430px;left:28px;top:120px}.w2{width:540px;left:-98px;top:330px}.st{position:absolute;z-index:2}
  svg.line{position:absolute;left:0;top:0}
  /* a thick piece of gold glass: what is behind it shows through, warmer and softened; light catches its top edge and gathers at its foot */
  .gl{position:absolute;z-index:6;display:flex;align-items:center;gap:9px;white-space:nowrap;height:62px;padding:0 25px;border-radius:31px;color:#fff;font-size:25px;font-weight:800;letter-spacing:-.7px;
    background:linear-gradient(180deg,rgba(255,226,168,.50),rgba(222,168,84,.40) 34%,rgba(176,120,46,.44) 70%,rgba(255,208,128,.58));
    backdrop-filter:blur(5px) saturate(1.5) brightness(.82);
    box-shadow:0 18px 38px rgba(0,0,0,.55),0 0 34px rgba(211,165,102,.24),inset 0 0 0 1.2px rgba(255,226,176,.62),inset 0 2.5px 2px rgba(255,248,232,.72),inset 0 -3px 5px rgba(255,205,130,.5),inset 11px 0 14px -9px rgba(255,236,205,.55),inset -11px 0 14px -9px rgba(255,236,205,.45);
    text-shadow:0 1px 5px rgba(50,28,4,.75)}
  .gl::after{content:'';position:absolute;left:18px;right:18px;top:4px;height:18px;border-radius:14px;background:linear-gradient(rgba(255,252,244,.42),rgba(255,252,244,0));pointer-events:none}
  .gl>*{position:relative;z-index:1}.gl b{font-weight:800}.gl b.g{color:#ffe0ae}.gl svg{width:24px;height:24px;color:#ffe3b5}.gl i{width:13px;height:13px;border-radius:50%}
  .gl small{display:flex;align-items:center;gap:4px;font-size:14px;font-weight:800;letter-spacing:.3px;color:#ffe0ae}.gl small svg{width:17px;height:17px}
  </style></head><body><div class="bg"></div>
  <svg class="line" width="${N * W}" height="${H}"><defs><filter id="b" x="-5%" y="-200%" width="110%" height="500%"><feGaussianBlur stdDeviation="9"/></filter></defs><path d="${d}" fill="none" stroke="#d3a566" stroke-width="12" opacity=".6" filter="url(#b)"/><path d="${d}" fill="none" stroke="#f3d6a2" stroke-width="2.600"/></svg>
  ${slides}${glass}</body></html>`;
}
(async () => {
  if (process.argv[2] === 'phones') return phones();
  const b = await chromium.launch(), only = process.env.SIZE ? [process.env.SIZE] : Object.keys(SIZES), html = strip();
  for (const k of only) {
    /* three pixels a point at every size and the strip zoomed to it, so each photo comes out at exactly the size Apple asks for */
    const [w, h] = SIZES[k], cw = w / 3, ch = h / 3, p = await b.newPage({ viewport: { width: SHOTS.length * cw, height: ch }, deviceScaleFactor: 3 }); fs.mkdirSync(OUT + '/' + k, { recursive: true });
    await p.setContent(html.replace('<body>', `<body style="zoom:${cw / W}">`), { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    for (let i = 0; i < SHOTS.length; i++) await p.screenshot({ path: OUT + '/' + k + '/' + SHOTS[i].n + '.png', clip: { x: i * cw, y: 0, width: cw, height: ch } });
    await p.close(); console.log(k, SHOTS.length);
  }
  await b.close();
})();
