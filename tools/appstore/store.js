/* THE TEN APP STORE PHOTOS. Redone on 30 December 2026 off a film of somebody else's being fixed: few words and large, ONE REAL THING
   coming out of each photo, two grounds turn about, and the last one answering the first. README.md has what each is and why.
     node store.js phones   the gold standard iPhone (tools/iphone) with the screens on it that need one
     node store.js          the photos, at every size in SIZES. SIZE=6.9 for one, ONLY=0,1 for some, FAST=1 for a small quick look
   It wants raw/ from screens.js, faces.js and stickers.js, bar-dark.png from ../ads/bar.js, plate.png from plate.py and watch-front.png from ../watch/watch.py: see make.sh.
   Everything off the app is a piece of the app's own screen (cut), never drawn again. It is black, so it is laid on by its light (screen). */
const fs = require('fs'), path = require('path'), { execFile } = require('child_process'), { chromium } = require('playwright');
const DIR = process.env.DIR || '.', RAW = DIR + '/raw', PH = DIR + '/phones', OUT = DIR + '/out', ROOT = path.join(__dirname, '../..');
const W = 393, H = 854, SIZES = { '6.9': [1320, 2868], '6.3': [1179, 2556] }, AC = '#ff6b35';
const uri = (f) => (process.argv[2] === 'phones' && !fs.existsSync(f)) ? '' : 'data:image/' + (f.endsWith('jpg') ? 'jpeg' : 'png') + ';base64,' + fs.readFileSync(f).toString('base64');
const USED = {}, im = (n, f) => { USED[n] = f; return `class="i-${n}"`; };
/* a piece of a screen: which, where it is on it (points, 402 wide), where it goes and how much larger. solid: on a black card of its own; else only its light is laid on */
const cut = (n, [x, y, w, h], [L, T, k], o = {}) => `<div class="cut ${o.solid ? 'solid' : 'lit'} ${o.c || ''}" style="left:${L}px;top:${T}px;width:${w * k}px;height:${h * k}px;${o.r ? `border-radius:${o.r}px;` : ''}${o.s || ''}"><b ${im(n, RAW + '/' + n + '.png')} style="width:${402 * k}px;height:${874 * k}px;left:${-x * k}px;top:${-y * k}px"></b></div>`;
const pic = (n, f, s) => `<b ${im(n, f)} style="${s}"></b>`;
const phone = (n, s) => `<img class="ph" style="${s}" src="${uri(PH + '/' + n + '/iphone-0.png')}">`;
/* what has come out of a phone is no longer on it: from and to down the screen, and the ground there */
const OUTOF = { coach: [222, 334, '#000'], split: [184, 416, 'rgb(5,5,6)'] };
const PHONES = { coach: '4,-20,5', split: '3,17,-3', friends: '3,-17,3' };
const STARS = `<svg viewBox="0 0 170 30" width="200">${[0, 1, 2, 3, 4].map((i) => `<path transform="translate(${i * 34 + 2} 1)" d="M15 1.500l4.200 8.700 9.500 1.300-6.900 6.700 1.700 9.500L15 23.100l-8.500 4.600 1.700-9.500L1.300 11.500l9.500-1.300z" fill="${AC}"/>`).join('')}</svg>`;
/* the plate again, as one line of light: the same rings and the same tilt as the one in the first photo */
const LINE = (() => { const e = (r, w) => `<ellipse rx="${r * 172}" ry="${r * 200}" stroke-width="${w}"/>`, arc = (s, y, f, sw) => `<path id="q${s[0]}" d="${f ? 'M-112 0A112 130 0 0 0 112 0' : 'M-78 0A78 90 0 0 1 78 0'}" stroke="none"/><text class="tx" font-size="${f ? 42 : 56}" stroke-width="${sw}"><textPath href="#q${s[0]}" startOffset="50%" text-anchor="middle">${s}</textPath></text>`;
  /* the far edge, only where it shows past the front one */
  const d = `<path d="M34 -198A172 200 0 0 1 34 198" stroke-width="3"/>` + e(1, 3.200) + e(.85, 2.600) + e(.74, 2) + e(.235, 2.600) + e(.115, 2.600) + arc('Solva', 0, 0, 2) + arc('20\u2002KG', 0, 1, 1.800);
  return `<svg class="line" viewBox="-230 -230 460 460"><g transform="rotate(8)"><g class="g">${d}</g><g>${d}</g></g></svg>`; })();
const plate = (x) => pic('plate', DIR + '/plate.png', `left:${x}px;top:206px;width:610px;height:610px`), PX = -52;
/* one of the app's own symptom tiles */
const tile = (x, y, L, T, k = 1.300) => cut('symptoms', [x + 1.500, y + 1.500, 53.500, 53.500], [L, T, k], { solid: 1, r: 16.500 * k, c: 'tile' });
/* the first line, the word that matters and its size, the ground, and what comes out of it */
const SHOTS = [
  { n: '01-next', g: 'a', h: 'Know what to', b: 'lift next.', fs: 86, d: plate(PX)
      + `<div class="card" style="left:30px;top:704px"><u>Hack squat</u><s>Last time 150 × 8</s><p><i>Coach</i>Try 150 × 9</p></div>` },
  { n: '02-log', g: 'b', h: 'Log a set', b: 'in one tap.', fs: 72, d: plate(PX - W) + phone('coach', 'left:53%;top:216px;height:800px') + cut('coach', [146, 281, 240, 54], [12, 446, 1.540], { solid: 1, r: 30, c: 'up' }) },
  { n: '03-split', g: 'a', h: 'Describe your split.', hs: 40, b: 'Solva builds it.', fs: 53, d: `<div class="say">push pull legs, 6 days<br>a week, full growth<i></i></div>` + phone('split', 'left:47%;top:304px;height:800px')
      + cut('split', [26, 226, 351, 56.500], [42, 508, .970], { solid: 1, r: 17, c: 'up' }) + cut('split', [26, 292, 351, 56.500], [10, 572, .970], { solid: 1, r: 17, c: 'up' }) + cut('split', [26, 358, 351, 56.500], [42, 636, .970], { solid: 1, r: 17, c: 'up' }) },
  { n: '04-cycle', g: 'b', h: 'Train with', b: 'your cycle.', fs: 76, d: cut('cycle', [71, 137, 260, 260], [-13, 223, 1.610], { c: 'soft' }) + tile(39.500, 455.500, 14, 276) + tile(306, 455.500, 308, 258) + tile(306, 570.500, 304, 528)
      + cut('symptoms', [8, 696, 386, 108], [5, 668, .992], { solid: 1, r: 26, c: 'up' }) },
  { n: '05-progress', g: 'a', h: 'Watch your lifts', b: 'climb.', fs: 118, d: cut('trend', [8, 262, 394, 156], [-262, 254, 1.660]) + cut('trend', [13, 503, 376, 194], [6, 602, 1.010], { solid: 1, r: 26, c: 'up' }) },
  { n: '06-friends', g: 'b', h: 'Race your', b: 'friends.', fs: 102, d: cut('friends', [10, 146, 206, 206], [3, 210, 1.880], { c: 'soft' }) + cut('friends', [13, 372, 376, 178], [6, 624, 1.010], { solid: 1, r: 26, c: 'up' }) },
  { n: '07-watch', g: 'a', h: 'Log it from', b: 'your wrist.', fs: 78, d: `<img class="w" src="${uri(DIR + '/watch-front.png')}">` },
  { n: '08-streak', g: 'b', h: 'Keep your', b: 'streak.', fs: 112, d: cut('streak', [96, 150, 210, 300], [-26, 186, 2.130], { c: 'fade' }) },
  { n: '09-share', g: 'a', h: 'Show off your', b: 'workout.', fs: 96, d: [['receipt', 284, 372, 214, 9], ['tear-off-day', 112, 420, 206, -7]].map(([f, x, y, w, r]) => `<img class="st" style="left:${x}px;top:${y}px;width:${w}px;transform:translate(-50%,-50%) rotate(${r}deg)" src="${uri(RAW + '/stk/' + f + '.png')}">`).join('')
      + `<img class="st" style="left:196px;top:672px;width:326px;transform:translate(-50%,-50%) rotate(-2deg);z-index:4" src="${uri(RAW + '/card.png')}">` },
  /* THE REVIEW IS A REAL ONE, off the Australian App Store, word for word. Never write one */
  { n: '10-review', g: 'b', h: '“Best gym', hs: 62, b: 'tracking app!”', fs: 62, d: `<div class="stars">${STARS}<span>A review on the App Store</span></div>` + LINE }
];
async function phones() {
  fs.mkdirSync(PH, { recursive: true }); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 402, height: 870 }, deviceScaleFactor: 4 });
  for (const s in PHONES) { await p.setContent(`<style>body{margin:0;background:#000;width:402px;height:870px;overflow:hidden;position:relative}img{position:absolute;left:0;top:0;width:402px}</style><img src="${uri(RAW + '/' + s + '.png')}">${OUTOF[s] ? `<div style="position:absolute;left:0;right:0;top:${OUTOF[s][0]}px;height:${OUTOF[s][1] - OUTOF[s][0]}px;background:${OUTOF[s][2]}"></div>` : ''}<img src="${uri(RAW + '/bar-dark.png')}">`); await p.waitForTimeout(100); await p.screenshot({ path: PH + '/' + s + '-screen.png' }); }
  await b.close();
  const one = (s) => new Promise((ok, no) => execFile('node', [ROOT + '/tools/iphone/shot.js', PH + '/' + s + '-screen.png', PH + '/' + s, PHONES[s]], { env: { ...process.env, SIZE: '1700x2800', PH: '.9', ACCENT: AC } }, (e, o, r) => (e ? no(new Error(r)) : ok())));
  await Promise.all(Object.keys(PHONES).map(one)); console.log('phones', Object.keys(PHONES).length);
}
function strip(L) {
  const slides = L.map((s, i) => `<section class="${s.g}" style="left:${i * W}px"><h1><span style="font-size:${s.hs || 46}px">${s.h}</span><em style="font-size:${s.fs}px">${s.b}</em></h1>${s.d}</section>`).join('');
  const font = 'data:font/woff2;base64,' + fs.readFileSync(path.join(ROOT, 'arc/fonts/Inter.woff2')).toString('base64');
  return `<!doctype html><html><head><style>
  @font-face{font-family:Inter;src:url(${font});font-weight:100 900}
  *{margin:0;box-sizing:border-box}
  html{overflow:hidden;background:#000}body{width:${L.length * W}px;height:${H}px;overflow:hidden;font-family:Inter,sans-serif;-webkit-font-smoothing:antialiased;color:#fff}
  section{position:absolute;top:0;width:${W}px;height:${H}px;overflow:hidden;isolation:isolate}
  .a{background:radial-gradient(120% 44% at 50% 104%,#ff6b35,rgba(232,62,18,.72) 26%,rgba(150,34,8,.42) 52%,transparent 78%),#050404}
  .b{background:radial-gradient(86% 42% at 50% 58%,rgba(255,92,34,.40),rgba(190,48,12,.20) 46%,transparent 76%),#050404}
  h1{position:absolute;z-index:5;top:58px;left:0;right:0;text-align:center;font-weight:700;letter-spacing:-.05em;white-space:nowrap}
  h1 span,h1 em{display:block;font-style:normal;line-height:1.02}h1 em{line-height:.98;color:${AC};text-shadow:0 0 34px rgba(255,107,53,.42)}
  b,img,.cut,.card,.say,.stars,svg.line{position:absolute;display:block}b{background-size:100% 100%}
  .cut{overflow:hidden}.lit{mix-blend-mode:screen}.solid{background:#000;z-index:4}
  .up{border:1px solid rgba(255,140,90,.38);box-shadow:0 26px 60px rgba(0,0,0,.75),0 0 60px rgba(255,107,53,.34)}
  .soft{-webkit-mask:radial-gradient(closest-side,#000 90%,transparent)}.fade{-webkit-mask:linear-gradient(transparent,#000 24%)}
  .say i{display:inline-block;width:2px;height:26px;margin:0 0 -5px 4px;border-radius:1px;background:${AC};box-shadow:0 0 12px ${AC}}
  .tile{box-shadow:0 14px 34px rgba(0,0,0,.6),0 0 30px rgba(255,107,53,.22)}
  .ph{transform:translateX(-50%);filter:drop-shadow(0 30px 44px rgba(0,0,0,.7))}
  .card{z-index:4;width:333px;padding:16px 20px 19px;border-radius:26px;background:rgba(6,5,5,.94);border:1px solid rgba(255,140,90,.36);box-shadow:0 26px 60px rgba(0,0,0,.75),0 0 56px rgba(255,107,53,.30)}
  .card u,.card s{display:block;text-decoration:none}.card u{font-size:25px;font-weight:650;letter-spacing:-.03em}.card s{margin-top:3px;font-size:14px;color:#9c9793;font-weight:500}
  .card p{margin-top:13px;font-size:27px;font-weight:680;letter-spacing:-.03em;color:${AC};text-shadow:0 0 22px rgba(255,107,53,.55)}.card i{font-style:normal;font-size:14px;letter-spacing:0;font-weight:500;color:#b9b2ad;margin-right:9px;text-shadow:none}
  .say{z-index:4;left:0;right:0;top:206px;text-align:center;font-size:25px;line-height:1.2;font-weight:500;letter-spacing:-.025em;color:#f3ece8}
  .w{width:640px;left:-150px;top:196px;filter:drop-shadow(0 26px 40px rgba(0,0,0,.65))}
  .st{filter:drop-shadow(0 20px 26px rgba(0,0,0,.55))}
  .stars{z-index:4;left:0;right:0;top:204px;text-align:center}.stars span{display:block;margin-top:8px;font-size:15px;font-weight:500;color:#a8a09b}
  svg.line{left:-32px;top:322px;width:460px;overflow:visible}.line g{fill:none;stroke:#ffe3d5}.line .g{stroke:#ff5a1e;filter:blur(7px) brightness(1.500)}.line .g>*{stroke-width:9px}.line .tx{font-family:Inter;font-weight:700;letter-spacing:.01em}
  ${Object.entries(USED).map(([n, f]) => `.i-${n}{background-image:url(${uri(f)})}`).join('')}
  </style></head><body>${slides}</body></html>`;
}
(async () => {
  if (process.argv[2] === 'phones') return phones();
  const L = process.env.ONLY ? process.env.ONLY.split(',').map((i) => SHOTS[i]) : SHOTS, b = await chromium.launch(), only = process.env.SIZE ? [process.env.SIZE] : Object.keys(SIZES), html = strip(L);
  for (const k of only) {
    /* three pixels a point at every size and the strip zoomed to it, so each photo comes out at exactly the size Apple asks for */
    const [w, h] = SIZES[k], d = +process.env.FAST || 3, cw = w / 3, ch = h / 3, p = await b.newPage({ viewport: { width: Math.ceil(L.length * cw), height: Math.ceil(ch) }, deviceScaleFactor: d }); fs.mkdirSync(OUT + '/' + k, { recursive: true });
    await p.setContent(html.replace('<body>', `<body style="zoom:${cw / W}">`), { waitUntil: 'load' }); await p.evaluate(async (z) => { await document.fonts.ready; document.querySelectorAll('h1 span, h1 em').forEach((e) => { e.style.display = 'inline-block'; const w = e.getBoundingClientRect().width / z, s = parseFloat(e.style.fontSize); e.style.display = ''; if (w > 345) e.style.fontSize = s * 345 / w + 'px'; }); }, cw / W); await p.waitForTimeout(400);
    for (let i = 0; i < L.length; i++) await p.screenshot({ path: OUT + '/' + k + '/' + L[i].n + '.png', clip: { x: i * cw, y: 0, width: cw, height: ch }, timeout: 60000 });
    await p.close(); console.log(k, L.length);
  }
  await b.close();
})();
