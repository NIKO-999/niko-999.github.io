/* THE APP STORE PHOTOS FOR SOLVA FOOD, in Ember, laid out as Solva's own ten are (tools/appstore): a headline whose last line is
   in the app's colour, the real app on the standard iPhone (docs/IPHONE-GOLD-STANDARD.md) under it, one glowing line behind them
   all, and flat pills that run off one photo onto the next. One long strip, cut up. The type is the website's: Inter, flat colour.

     DIR=work node fuel2-ios/store-shots.js            all of it, into fuel2-ios/screenshots/6.9, 6.5 and 6.3
     DIR=work node fuel2-ios/store-shots.js screens    only the app's screens, into work/raw
     DIR=work node fuel2-ios/store-shots.js phones     only the phones, from work/raw into work/phones
     DIR=work node fuel2-ios/store-shots.js photos     only the photos, from work/phones

   Everything in them is invented: this repository is public. The diary is screenshots.js's. */
const fs = require('fs'), path = require('path'), http = require('http'), { execFile } = require('child_process'), { chromium } = require('playwright');
const root = path.join(__dirname, '..'), DIR = path.resolve(process.env.DIR || path.join(require('os').tmpdir(), 'solva-food-store')), RAW = DIR + '/raw', PH = DIR + '/phones', OUT = path.join(__dirname, 'screenshots');
const W = 393, H = 854, SIZES = { '6.9': [1320, 2868], '6.5': [1284, 2778], '6.3': [1179, 2556] };
const C = { hi: '#ffc09f', ac: '#ff6b35', p1: '#ff9466', p3: '#ee5522', on: '#1c0704', pg: '#180d09', pe: '#96401f' };
/* white, the colour, the screen, and how the phone stands: tilt, turn, lean */
const SHOTS = [
  { n: '1-today', a: 'Hit your macros', b: 'every day', s: 'today', at: '4,-18,6' },
  { n: '2-talk', a: 'Just say', b: 'what you ate', s: 'talk', at: '3,16,-2' },
  { n: '3-check', a: 'Check it.', b: 'Log it in one tap.', s: 'say', at: '3,-16,2' },
  { n: '4-add', a: 'Scan a barcode', b: 'or search', s: 'add', at: '3,16,-2' },
  { n: '5-gram', a: 'Weigh it.', b: 'Log it to the gram.', s: 'gram', at: '3,-16,2' },
  { n: '6-progress', a: 'See where', b: 'your month went', s: 'prog', at: '3,16,-2' },
  { n: '7-streak', a: 'Build a streak', b: 'you won\u2019t break', s: 'cal', at: '3,-16,2' },
  { n: '8-solva', a: 'Your training,', b: 'beside your food', s: 'train', at: '3,16,-2' }
];
/* [after photo i, what it says, 1 when it is filled, y, lean, how far off the line so it covers no words] */
const PILLS = JSON.parse(process.env.PILLS || 'null') || [
  [0, '132 of 165 g protein', 0, 372, 3, 4], [1, 'and an avocado', 1, 612, -3, 6], [2, '3 foods, one tap', 0, 566, -4, -22],
  [3, 'Chicken breast \u00b7 220 g', 1, 690, 3, 34], [4, '68 g protein', 0, 440, -3, 6], [5, '25 of 28 days on protein', 1, 730, -3, 0], [6, '28-day streak', 0, 566, 3, 0]
];

const seed = fs.readFileSync(path.join(__dirname, 'screenshots.js'), 'utf8').match(/function seed\(\) \{[\s\S]*?\n\}\n/)[0];
const MIME = { html: 'text/html', js: 'text/javascript', png: 'image/png', svg: 'image/svg+xml', json: 'application/json', woff2: 'font/woff2', css: 'text/css', txt: 'text/plain' };
async function screens() {
  fs.mkdirSync(RAW, { recursive: true });
  const s = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise((ok) => s.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + s.address().port, b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  /* a page of its own for each, side by side, over the same diary */
  const page = async (orb, fn) => {
    const c = await b.newContext({ viewport: { width: 402, height: 870 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'en-AU', colorScheme: 'dark', serviceWorkers: 'block' });
    await c.route((u) => !u.href.startsWith(base) && !/^(data|blob):/.test(u.href), (r) => r.abort());
    await c.addInitScript(() => {
      const L = localStorage; L.setItem('fuel2.asked.v1', '1'); L.setItem('fuel2.cel.v1', '100000'); L.setItem('fuel2.icon.v1', 'ember');
      /* the evening of an ordinary Tuesday, and the clock stands still */
      const T = new Date(2026, 11, 22, 18, 40).getTime(), R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } };
      /* the phone's own speech reader, stood in for: it hears what it is told to */
      const on = {}; window.__say = (t) => (on.heard || []).forEach((f) => f({ text: t })); window.__lv = (v) => (on.level || []).forEach((f) => f({ v }));
      window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: { FuelWidgets: { setSnapshot: async () => ({}), caps: async () => ({ group: true, hear: true, read: true }), setIcon: async () => ({}), tap: async () => ({}), addListener: async (n, f) => { (on[n] = on[n] || []).push(f); return { remove() {} }; }, hear: () => new Promise(() => {}), hearStop: async () => ({}) } } };
      document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = ':root{--safe-t:54px!important;--safe-b:30px!important}::-webkit-scrollbar{display:none}'; document.head.appendChild(st); });
    });
    const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => { console.error('page:', e.message); process.exitCode = 1; });
    await p.goto(base + '/fuel2/'); await p.evaluate(`(${seed})()`); await p.evaluate((o) => { S.orb = o; S.tg.own = { p: 165, c: 225, f: 62 };
      /* the days behind, nearer to that goal than screenshots.js's (219 g of protein a day beside a goal of 165 read as a mistake) */
      const MORE = { chkc: .68, steak: .72, rice: 1.3, potato: 1.3, oats: 1.25 }, NM = {}; BASE.forEach((x) => { if (MORE[x[0]]) NM[fuBaseFood(x).n] = MORE[x[0]]; });
      Object.keys(S.log).forEach((k) => { if (k !== tk()) S.log[k].e.forEach((e) => { if (NM[e.fd.n]) e.q = Math.round(e.q * NM[e.fd.n]); }); });
      /* how each session felt: stronger after the days with more on them, as the app goes on to say */
      const T = Object.keys(S.lift.days).sort(), ate = (k) => fuDayTot(ymd(addDays(parseYmd(k), -1))).c, m = T.map(ate).sort((a, b) => a - b)[Math.floor(T.length / 2)]; T.forEach((k, i) => { S.lift.days[k].f = ate(k) > m || i === 3 ? 1 : 2; });
      fuSaveNow(); }, orb); await p.reload(); await p.waitForTimeout(900);
    const shot = async (n, t) => { await p.waitForTimeout(t || 900); await p.screenshot({ path: RAW + '/' + n + '.png', clip: { x: 0, y: 0, width: 402, height: 869.667 } }); };
    try { await fn(p, shot); } finally { await c.close(); }
  };
  const blur = (p) => p.evaluate(() => document.activeElement && document.activeElement.blur());
  await Promise.all([
    page(false, async (p, shot) => { await shot('today', 1800); console.log(await p.evaluate(() => JSON.stringify({ streak: fuStreak(), day: fuDayTot(tk()), goal: fuTarget(tk()), lift: S.lift.days[tk()], burn: fuBurn(tk()), avg: ['k', 'p', 'c', 'f'].map((x) => { const D = Object.keys(S.log).filter((k) => k !== tk()).map((k) => fuDayTot(k)[x]); return Math.round(D.reduce((a, b) => a + b, 0) / D.length); }), low: Math.min(...Object.keys(S.log).filter((k) => k !== tk()).map((k) => fuDayTot(k).p)) }))); }),
    page(true, async (p, shot) => { await p.click('#fuBarAdd'); await p.waitForTimeout(1500); const vo = setInterval(() => p.evaluate(() => __lv(.55 + .4 * Math.random())).catch(() => {}), 90);
      const w = '220 grams of chicken, rice and an avocado'.split(' '); for (let i = 1; i <= w.length; i++) { await p.evaluate((x) => __say(x), w.slice(0, i).join(' ')); await p.waitForTimeout(140); }
      /* the ball goes about while it listens, so the one that is kept is the one where its words stand in the middle */
      await p.waitForTimeout(1100); const mid = () => p.evaluate(() => { const r = document.querySelector('.fu-orbt').getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - 201); });
      for (let i = 0, best = 99; i < 60 && best > 4; i++) { if (i % 6 === 5) await p.evaluate((x) => __say(x), w.join(' ')); /* still talking, or it moves on */ const m = await mid(); if (m > 7) { await p.waitForTimeout(60); continue; } const f = await p.screenshot({ clip: { x: 0, y: 0, width: 402, height: 869.667 } }), w2 = Math.max(m, await mid()); if (w2 < best) { best = w2; fs.writeFileSync(RAW + '/talk.png', f); console.log('ball off the middle by', w2.toFixed(1)); } }
      clearInterval(vo); }),
    page(false, async (p, shot) => { await p.evaluate(() => fuSaySheet('d', tk(), '220 grams of chicken, rice and an avocado')); await shot('say', 1500); }),
    page(false, async (p, shot) => { await p.click('[data-meal="d"] .fu-add'); await shot('add', 1500); await p.click('#fuRecent button:has-text("Chicken")'); await p.waitForTimeout(500); await p.selectOption('#fuSvs', { label: '1 g' }); await p.fill('#fuQty', '220'); await p.dispatchEvent('#fuQty', 'input'); await blur(p); await shot('gram', 1300); }),
    page(false, async (p, shot) => { await p.click('.fu-bar [data-v="prog"]'); await shot('prog', 1500); await p.click('#fuPgK [data-v="t"]'); await p.waitForTimeout(700); await p.evaluate(() => { const t = document.querySelector('#fuProg .fu-pgh'); scrollTo(0, t.getBoundingClientRect().top + scrollY - 66); }); /* from the figure down: the line over it would stand behind the clock */ await p.evaluate(() => document.querySelectorAll('#fuProg *').forEach((e) => { const r = e.getBoundingClientRect(); if (r.height && r.bottom < 66) e.style.visibility = 'hidden'; })); await shot('train', 1200); await p.evaluate(() => scrollTo(0, 0)); await p.click('.fu-bar [data-v="cal"]'); await shot('cal', 1500); })
  ]);
  await b.close(); s.close(); console.log('screens');
}
const uri = (f) => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
async function phones() {
  fs.mkdirSync(PH, { recursive: true });
  if (!fs.existsSync(RAW + '/bar-dark.png')) await new Promise((ok, no) => execFile('node', [root + '/tools/ads/bar.js'], { cwd: RAW }, (e, o, r) => (e ? no(new Error(r)) : ok())));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 402, height: 870 }, deviceScaleFactor: 3 });
  for (const s of SHOTS) { await p.setContent(`<style>body{margin:0;background:#000;width:402px;height:870px;overflow:hidden;position:relative}img{position:absolute;left:0;top:0;width:402px}</style><img src="${uri(RAW + '/' + s.s + '.png')}"><img src="${uri(RAW + '/bar-dark.png')}">`); await p.waitForTimeout(80); await p.screenshot({ path: PH + '/' + s.s + '-screen.png' }); }
  await b.close();
  const one = (s) => new Promise((ok, no) => execFile('node', [root + '/tools/iphone/shot.js', PH + '/' + s.s + '-screen.png', PH + '/' + s.s, s.at], { env: { ...process.env, SIZE: '1500x2400', PH: '.9', ACCENT: C.ac } }, (e, o, r) => (e ? no(new Error(r)) : ok())));
  for (let i = 0; i < SHOTS.length; i += 4) await Promise.all(SHOTS.slice(i, i + 4).map(one));
  console.log('phones');
}
function strip() {
  const N = SHOTS.length, A = (o) => 'rgba(255,107,53,' + o + ')'; let d = '';
  for (let i = 0; i <= N; i++) { const x = i * W, y = 600 + (i % 2 ? -62 : 46); d += i ? ` S ${x - W / 2} ${y + (i % 2 ? 58 : -58)} ${x} ${y}` : `M 0 ${y}`; }
  const slides = SHOTS.map((s, i) => `<section style="left:${i * W}px"><h1>${s.a}<br><em>${s.b}</em></h1><img class="ph" src="${uri(PH + '/' + s.s + '/iphone-0.png')}"></section>`).join('');
  const pills = PILLS.map(([i, t, on, y, a, dx]) => `<div class="pill${on ? ' on' : ''}" style="left:${(i + 1) * W + dx}px;top:${y}px;transform:translate(-50%,-50%) rotate(${a}deg)"><i></i>${t}</div>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face{font-family:Inter;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(root, 'arc/fonts/Inter.woff2')).toString('base64')});font-weight:100 900}
  *{margin:0;box-sizing:border-box}
  html{overflow:hidden;background:#050506}body{width:${N * W}px;height:${H}px;overflow:hidden;background:#050506;font-family:Inter,sans-serif;-webkit-font-smoothing:antialiased}
  .bg{position:absolute;inset:0;background:linear-gradient(#050506,#080605 50%,#140906)}
  section{position:absolute;top:0;width:${W}px;height:${H}px}
  section::before{content:'';position:absolute;inset:0;background:radial-gradient(75% 46% at 50% 62%,${A(.17)},transparent 72%)}
  h1{position:absolute;z-index:3;top:62px;left:0;right:0;text-align:center;color:#fff;font-size:42px;line-height:1.06;font-weight:700;letter-spacing:-.045em;white-space:nowrap}
  h1 em{font-style:normal;color:${C.ac}}
  .ph{position:absolute;left:50%;height:712px;top:154px;transform:translateX(-50%);filter:drop-shadow(0 26px 40px rgba(0,0,0,.6))}
  svg.line{position:absolute;left:0;top:0}
  .pill{position:absolute;z-index:6;display:flex;align-items:center;gap:8px;white-space:nowrap;height:34px;padding:0 17px 0 14px;border-radius:17px;color:#fff;font-size:15px;font-weight:700;letter-spacing:-.3px;background:${C.pg};border:1px solid ${C.pe};box-shadow:0 8px 22px rgba(0,0,0,.5),0 0 22px ${A(.12)}}
  .pill i{width:7px;height:7px;border-radius:50%;background:${C.ac};box-shadow:0 0 7px ${C.ac}}
  .pill.on{color:${C.on};border:0;background:linear-gradient(100deg,${C.p1},${C.ac} 60%,${C.p3});box-shadow:0 8px 22px rgba(0,0,0,.45),0 0 26px ${A(.42)}}
  .pill.on i{width:12px;height:12px;background:${C.on};box-shadow:none}
  </style></head><body><div class="bg"></div>
  <svg class="line" width="${N * W}" height="${H}"><defs><filter id="b" x="-5%" y="-200%" width="110%" height="500%"><feGaussianBlur stdDeviation="9"/></filter></defs><path d="${d}" fill="none" stroke="${C.ac}" stroke-width="12" opacity=".6" filter="url(#b)"/><path d="${d}" fill="none" stroke="${C.hi}" stroke-width="2.6"/></svg>
  ${slides}${pills}</body></html>`;
}
async function photos() {
  const b = await chromium.launch(), html = strip();
  await Promise.all(Object.keys(SIZES).map(async (k) => {
    /* three pixels a point at every size and the strip zoomed to it, so each photo is exactly the size Apple asks for */
    const [w, h] = SIZES[k], cw = w / 3, ch = h / 3, p = await b.newPage({ viewport: { width: Math.ceil(SHOTS.length * cw), height: Math.ceil(ch) }, deviceScaleFactor: 3 }); fs.mkdirSync(OUT + '/' + k, { recursive: true });
    await p.setContent(html.replace('<body>', `<body style="zoom:${cw / W}">`), { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
    /* the store leaves a gap between two photos, so a pill is moved along until it is cut at a space and never through a letter */
    await p.evaluate((cw) => document.querySelectorAll('.pill').forEach((e, i) => {
      const t = e.lastChild, x = (i + 1) * cw, at = [...t.data].map((c, j) => { if (c !== ' ' && c !== '-') return null; const g = document.createRange(); g.setStart(t, j); g.setEnd(t, j + 1); const q = g.getBoundingClientRect(); return c === '-' ? q.right : (q.left + q.right) / 2; }).filter((v) => v !== null);
      const by = at.map((v) => x - v).sort((a, b) => Math.abs(a) - Math.abs(b))[0]; e.style.left = parseFloat(e.style.left) + by / (cw / 393) + 'px';
    }), cw); await p.waitForTimeout(400);
    for (let i = 0; i < SHOTS.length; i++) await p.screenshot({ path: OUT + '/' + k + '/' + SHOTS[i].n + '.png', clip: { x: i * cw, y: 0, width: cw, height: ch } });
    await p.close(); console.log(k, SHOTS.length);
  }));
  await b.close();
}
(async () => { const w = process.argv[2]; if (!w || w === 'screens') await screens(); if (!w || w === 'phones') await phones(); if (!w || w === 'photos') await photos(); })().catch((e) => { console.error(e.message.slice(0, 900)); process.exit(1); });
