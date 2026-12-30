/* THE APP STORE EVENT PICTURES for January 2027: a big 27, a ring and two gold standard iPhones, the layout asked for off another app's event, in Solva's own colour and screens.
     DIR=<folder with raw/ from event-screens.js and bar-*.png from ../ads/bar.js> node event.js phones | node event.js
   card 3840 x 2160, details 2160 x 3840. Apple puts the badge, the name and the line over the foot of both, so the foot is left quiet, and nothing is written in the picture but the year. */
const fs = require('fs'), path = require('path'), { execFile } = require('child_process'), { chromium } = require('playwright');
const DIR = process.env.DIR || '.', ROOT = path.join(__dirname, '../..'), u = (f) => 'data:' + (/woff2$/.test(f) ? 'font/woff2' : 'image/png') + ';base64,' + fs.readFileSync(f).toString('base64');
const LOOK = { light: { bg: '#f4eee5', n: '#e4d9c9', ln: '#cdbfab', ac: '#e8501c', sh: 'rgba(70,45,25,.20)' }, dark: { bg: '#0b0908', n: '#1d1613', ln: '#3a2a22', ac: '#ff6b35', sh: 'rgba(0,0,0,.6)' },
  /* asked for after the dark one: darker, with the orange glowing. Black, and all the light comes from behind: the ring is lit, it spills on the phones' edges and round the year. Black with orange at the back, never an orange page */
  glow: { bg: '#000', n: '#070403', ln: '#5a2a17', ac: '#ff6b35', sh: 'rgba(0,0,0,.85)', of: 'dark' } };
const AT = { cal: '3,15,-8', home: '2,-11,1' };
/* The App Store shows the card about 1.6 wide to 1 tall, so 96 a side can be cut off: nothing that matters is out there. x, y: the middle of the phone. h: its picture's height. fade: where it starts to go and has gone */
const SIZE = {
  card: { w: 1920, h: 1080, n: [34, 60, 900], ring: [1064, 520, 432], cal: [1020, 690, 1110], home: [1522, 668, 1200], fade: [610, 815] },
  details: { w: 1080, h: 1920, n: [-46, 96, 1120], ring: [560, 800, 490], cal: [398, 1010, 1130], home: [800, 860, 1200], fade: [1060, 1400] }
};
const page = (mode, s) => { const L = LOOK[mode], S = SIZE[s], [cx, cy, r] = S.ring, pt = (a, R = r) => [cx + R * Math.cos(a * Math.PI / 180), cy + R * Math.sin(a * Math.PI / 180)], a = pt(152), b = pt(216), d = pt(184, r + 46);
  const ph = (n) => `<img src="${u(DIR + '/phones/' + (L.of || mode) + '-' + n + '.png')}" style="left:${S[n][0]}px;top:${S[n][1]}px;height:${S[n][2]}px;filter:${mode === 'glow' ? 'drop-shadow(-5px -3px 9px rgba(255,107,53,.55)) drop-shadow(-14px -8px 46px rgba(255,90,30,.42)) ' : ''}drop-shadow(0 26px 34px ${L.sh})">`;
  const arc = `<path d="M${a} A${r} ${r} 0 0 1 ${b}" stroke="${L.ac}" stroke-width="7" stroke-linecap="round"/><circle cx="${d[0]}" cy="${d[1]}" r="9" fill="${L.ac}"/>`, G = mode === 'glow';
  /* one lit tube: wide and faint, then close and strong, then the tube itself with a hot middle. The noise is so the soft light does not band in a JPEG */
  const lit = `<g style="filter:blur(70px)" opacity=".95"><path d="M${a} A${r} ${r} 0 0 1 ${b}" stroke="#ff5a1e" stroke-width="90"/></g><g style="filter:blur(22px)" opacity=".9"><path d="M${a} A${r} ${r} 0 0 1 ${b}" stroke="#ff5a1e" stroke-width="26"/><circle cx="${d[0]}" cy="${d[1]}" r="20" fill="#ff5a1e"/></g><g style="filter:blur(6px)">${arc}</g>${arc}<path d="M${a} A${r} ${r} 0 0 1 ${b}" stroke="#ffd9c4" stroke-width="2.6" stroke-linecap="round"/><circle cx="${d[0]}" cy="${d[1]}" r="4" fill="#ffd9c4"/>`;
  const back = G ? `<div class="bk" style="background:radial-gradient(circle at ${cx}px ${cy}px,rgba(255,92,32,.46),rgba(255,80,24,.22) ${r * .62}px,rgba(220,60,14,.09) ${r * 1.15}px,transparent ${r * 1.75}px)"></div>` : '';
  return `<style>@font-face{font-family:I;src:url(${u(ROOT + '/arc/fonts/Inter.woff2')});font-weight:100 900}*{margin:0}body{width:${S.w}px;height:${S.h}px;overflow:hidden;background:${L.bg};position:relative}
b{position:absolute;left:${S.n[0]}px;top:${S.n[1]}px;font:800 ${S.n[2]}px/.74 I;letter-spacing:-.05em;color:${L.n}}svg{position:absolute;inset:0;-webkit-mask:linear-gradient(#000 ${S.fade[0] - 160}px,transparent ${S.fade[1] - 60}px)}
.p{position:absolute;inset:0;-webkit-mask:linear-gradient(#000 ${S.fade[0]}px,transparent ${S.fade[1]}px)}.p img{position:absolute;transform:translate(-50%,-50%)}${G ? `/* one fade for all of it: faded by itself, a phone lets the year behind it show through */.all{position:absolute;inset:0;-webkit-mask:linear-gradient(#000 ${S.fade[0]}px,transparent ${S.fade[1]}px)}.all svg,.p{-webkit-mask:none}.bk{position:absolute;inset:0}b{-webkit-text-stroke:1.6px rgba(255,107,53,.24);text-shadow:0 0 16px rgba(255,107,53,.24),0 0 80px rgba(255,90,30,.26)}.gr{position:absolute;inset:0;mix-blend-mode:overlay;opacity:.16}` : ''}</style>
${G ? '<div class="all">' : ''}${back}<b>27</b><svg width="${S.w}" height="${S.h}" fill="none">${[1, 1.2, 1.42].map((k, i) => `<circle cx="${cx}" cy="${cy}" r="${r * k}" stroke="${L.ln}" stroke-width="1.6" opacity="${[.9, .6, .35][i]}"/>`).join('')}
${G ? lit : arc}</svg><div class="p">${ph('cal')}${ph('home')}</div>${G ? '</div><svg class="gr" width="100%" height="100%"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>' : ''}`; };
(async () => {
  const b = await chromium.launch(), modes = (process.env.MODES || 'light,dark').split(',');
  if (process.argv[2] === 'phones') {
    fs.mkdirSync(DIR + '/phones', { recursive: true }); const p = await b.newPage({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3 });
    for (const m of modes) for (const n of ['cal', 'home']) { await p.setContent(`<style>*{margin:0}img{position:absolute;inset:0;width:402px;height:874px}</style><img src="${u(DIR + '/raw/27-' + m + '-' + n + '.png')}"><img src="${u(DIR + '/bar-' + m + '.png')}">`); await p.waitForTimeout(120); await p.screenshot({ path: DIR + '/phones/s-' + m + '-' + n + '.png' }); }
    await b.close();
    await Promise.all(modes.flatMap((m) => ['cal', 'home'].map((n) => new Promise((ok, no) => execFile('node', [ROOT + '/tools/iphone/shot.js', DIR + '/phones/s-' + m + '-' + n + '.png', DIR + '/phones/' + m + n, AT[n]], { env: { ...process.env, SIZE: '1640x2700', PH: '.86', ACCENT: '#ff6b35', ISLAND: '0' } }, (e) => { if (e) return no(e); fs.renameSync(DIR + '/phones/' + m + n + '/iphone-0.png', DIR + '/phones/' + m + '-' + n + '.png'); ok(); })))));
    return;
  }
  fs.mkdirSync(DIR + '/out', { recursive: true });
  await Promise.all(modes.flatMap((m) => Object.keys(SIZE).map(async (s) => { const p = await b.newPage({ viewport: { width: SIZE[s].w, height: SIZE[s].h }, deviceScaleFactor: 2 }); await p.setContent(page(m, s)); await p.evaluate(() => Promise.all([document.fonts.load('800 90px I'), ...[...document.images].map((i) => i.decode())])); await p.waitForTimeout(200); await p.screenshot({ path: DIR + '/out/solva-2027-' + s + '-' + m + '.jpg', type: 'jpeg', quality: 94 }); })));
  await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
