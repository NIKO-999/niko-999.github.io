/* THE TEN APP STORE PHOTOS, in one look (SKIN=ember, the default, or gold). One long strip, cut into ten, so the glowing line and the pills run off one photo onto the next.
     node store.js phones   the gold standard iPhone (tools/iphone) with each screen on it, at its angle
     node store.js          the photos, at every size in SIZES
   It wants raw/ from screens.js and faces.js, bar-dark.png from ../ads/bar.js, and watch-front.png and watch-back.png from ../watch/watch.py: see make.sh */
const fs = require('fs'), path = require('path'), { execFile } = require('child_process'), { chromium } = require('playwright');
const DIR = process.env.DIR || '.', RAW = DIR + '/raw', PH = DIR + '/phones', OUT = DIR + '/out', ROOT = path.join(__dirname, '../..');
const W = 393, H = 854, SIZES = { '6.9': [1320, 2868], '6.3': [1179, 2556] };
/* THE LOOK: light, the colour, deep, what is written on it, a flat pill's ground and edge, and the page from top to foot. The colours are LF_SKN's own */
const LOOKS = {
  ember: { hi: '#ffc09f', ac: '#ff6b35', lo: '#e04a1c', p1: '#ff9466', p3: '#ee5522', on: '#1c0704', pg: '#180d09', pe: '#96401f', bg: '#08080a,#0b0807 50%,#190c07' },
  gold: { hi: '#f3d6a2', ac: '#d3a566', lo: '#b98645', p1: '#efcd94', p3: '#c79550', on: '#1a1207', pg: '#17130e', pe: '#8a6636', bg: '#08080a,#0a0908 50%,#15100a' }
};
const C = LOOKS[process.env.SKIN || 'ember'], A = (o) => 'rgba(' + [1, 3, 5].map((i) => parseInt(C.ac.slice(i, i + 2), 16)) + ',' + o + ')';
/* white, the colour, the screen, and how the phone stands: tilt, turn, lean */
const SHOTS = [
  { n: '01-today', a: 'Know exactly<br>what to train.', b: 'Every day.', s: 'home', at: '4,-18,6' },
  { n: '02-coach', a: 'A coach during', b: 'your workout', s: 'coach', at: '3,16,-2' },
  { n: '03-describe', a: 'Describe your split.', b: 'Solva builds it.', s: 'split', at: '3,-16,2', fs: 39 },
  { n: '04-plans', a: 'Or pick a plan,', b: 'ready to go', s: 'plans', at: '3,17,-2' },
  { n: '05-progress', a: 'Progressive<br>overload,', b: 'tracked', s: 'trend', at: '3,-16,2' },
  { n: '06-watch', a: 'Log every set', b: 'from your wrist', watch: true },
  { n: '07-streak', a: 'Build a streak', b: 'you won’t break', s: 'cal', at: '3,16,-2' },
  { n: '08-cycle', a: 'Train with', b: 'your cycle', s: 'cycle', at: '3,-16,2' },
  { n: '09-friends', a: 'Compete with', b: 'friends', s: 'friends', at: '3,16,-2' },
  { n: '10-stickers', a: 'Workout stickers', b: 'for your socials', fs: 43, stk: [['lock-screen', 99, 262, 180, -6], ['receipt', 286, 330, 172, 5], ['low-battery', 106, 500, 186, 4], ['tear-off-day', 290, 568, 156, -5], ['fire', 196, 752, 290, -3]] }
];
/* THE PILLS: something off the screen, magnified, on the line between two photos, flat as they were on the violet set.
   [after photo i, what it says, 1 when it is filled, y, lean, how far off the line so it covers no words] */
const PILLS = [
  [0, '7 exercises · ~55 min', 0, 366, 3, -28], [1, 'COACH · try 150 × 9', 1, 478, -3, -20], [2, '6x day split · PPL', 0, 640, -4, 0],
  [3, 'Chest &amp; Delts · 5 days', 1, 572, 3, -24], [4, 'Hack squat +8.1%', 1, 456, -3, 12], [5, 'Rest 1:24', 0, 690, -3, 0],
  [6, '79 weeks in a row', 1, 712, 3, -20], [7, 'Maya is training now', 0, 472, -3, -24], [8, '52 min · 18 sets', 1, 380, 3, 0]
];
const uri = (f) => 'data:image/' + (f.endsWith('jpg') ? 'jpeg' : 'png') + ';base64,' + fs.readFileSync(f).toString('base64');
async function phones() {
  fs.mkdirSync(PH, { recursive: true }); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 402, height: 870 }, deviceScaleFactor: 3 });
  const L = SHOTS.filter((s) => s.s);
  for (const s of L) { await p.setContent(`<style>body{margin:0;background:#000;width:402px;height:870px;overflow:hidden;position:relative}img{position:absolute;left:0;top:0;width:402px}</style><img src="${uri(RAW + '/' + s.s + '.png')}"><img src="${uri(RAW + '/bar-dark.png')}">`); await p.waitForTimeout(60); await p.screenshot({ path: PH + '/' + s.s + '-screen.png' }); }
  await b.close();
  const one = (s) => new Promise((ok, no) => execFile('node', [ROOT + '/tools/iphone/shot.js', PH + '/' + s.s + '-screen.png', PH + '/' + s.s, s.at], { env: { ...process.env, SIZE: '1500x2400', PH: '.9', ACCENT: C.ac } }, (e, o, r) => (e ? no(new Error(r)) : ok())));
  for (let i = 0; i < L.length; i += 3) await Promise.all(L.slice(i, i + 3).map(one)); console.log('phones', L.length);
}
function strip() {
  const N = SHOTS.length; let d = '';
  for (let i = 0; i <= N; i++) { const x = i * W, y = 600 + (i % 2 ? -62 : 46); d += i ? ` S ${x - W / 2} ${y + (i % 2 ? 58 : -58)} ${x} ${y}` : `M 0 ${y}`; }
  const slides = SHOTS.map((s, i) => { const three = s.a.includes('<br>');
    return `<section style="left:${i * W}px"><h1${s.fs ? ` style="font-size:${s.fs}px;letter-spacing:-1.7px;top:66px"` : ''}>${s.a}<br><em>${s.b}</em></h1>`
      + (s.stk ? s.stk.map(([f, x, y, w, r]) => `<img class="st" style="left:${x}px;top:${y}px;width:${w}px;transform:translate(-50%,-50%) rotate(${r}deg)" src="${uri(RAW + '/stk/' + f + '.png')}">`).join('') : s.watch ? `<img class="w1" src="${uri(DIR + '/watch-back.png')}"><img class="w2" src="${uri(DIR + '/watch-front.png')}">` : `<img class="ph" style="top:${three ? 176 : 150}px;height:${three ? 690 : 712}px" src="${uri(PH + '/' + s.s + '/iphone-0.png')}">`) + '</section>'; }).join('');
  const pills = PILLS.map(([i, t, on, y, a, dx]) => `<div class="pill${on ? ' on' : ''}" style="left:${(i + 1) * W + dx}px;top:${y}px;transform:translate(-50%,-50%) rotate(${a}deg)"><i></i>${t}</div>`).join('');
  const font = 'data:font/woff2;base64,' + fs.readFileSync(path.join(ROOT, 'arc/fonts/Inter.woff2')).toString('base64');
  return `<!doctype html><html><head><style>
  @font-face{font-family:Inter;src:url(${font});font-weight:100 900}
  *{margin:0;box-sizing:border-box}
  html{overflow:hidden;background:#08080a}body{width:${N * W}px;height:${H}px;overflow:hidden;background:#08080a;font-family:Inter,sans-serif;-webkit-font-smoothing:antialiased}
  .bg{position:absolute;inset:0;background:linear-gradient(${C.bg})}
  section{position:absolute;top:0;width:${W}px;height:${H}px}
  section::before{content:'';position:absolute;inset:0;background:radial-gradient(75% 46% at 50% 62%,${A(.17)},transparent 72%)}
  h1{position:absolute;z-index:3;top:62px;left:0;right:0;text-align:center;color:#fff;font-size:46px;line-height:.98;font-weight:800;letter-spacing:-2px;white-space:nowrap}
  h1 em{font-style:normal;display:inline-block;padding:0 .06em .14em;margin-bottom:-.14em;background:linear-gradient(${C.hi},${C.ac} 48%,${C.lo});-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 16px ${A(.42)})}
  .ph{position:absolute;left:50%;height:712px;transform:translateX(-50%);filter:drop-shadow(0 26px 40px rgba(0,0,0,.6))}
  .w1,.w2{position:absolute;filter:drop-shadow(0 24px 34px rgba(0,0,0,.65))}
  .w1{width:430px;left:28px;top:120px}.w2{width:540px;left:-98px;top:330px}.st{position:absolute;z-index:2}
  svg.line{position:absolute;left:0;top:0}
  .pill{position:absolute;z-index:6;display:flex;align-items:center;gap:8px;white-space:nowrap;height:34px;padding:0 17px 0 14px;border-radius:17px;color:#fff;font-size:15px;font-weight:800;letter-spacing:-.3px;background:${C.pg};border:1px solid ${C.pe};box-shadow:0 8px 22px rgba(0,0,0,.5),0 0 22px ${A(.12)}}
  .pill i{width:7px;height:7px;border-radius:50%;background:${C.ac};box-shadow:0 0 7px ${C.ac}}
  .pill.on{color:${C.on};border:0;background:linear-gradient(100deg,${C.p1},${C.ac} 60%,${C.p3});box-shadow:0 8px 22px rgba(0,0,0,.45),0 0 26px ${A(.42)}}
  .pill.on i{width:12px;height:12px;background:${C.on};box-shadow:none}
  </style></head><body><div class="bg"></div>
  <svg class="line" width="${N * W}" height="${H}"><defs><filter id="b" x="-5%" y="-200%" width="110%" height="500%"><feGaussianBlur stdDeviation="9"/></filter></defs><path d="${d}" fill="none" stroke="${C.ac}" stroke-width="12" opacity=".6" filter="url(#b)"/><path d="${d}" fill="none" stroke="${C.hi}" stroke-width="2.600"/></svg>
  ${slides}${pills}</body></html>`;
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
