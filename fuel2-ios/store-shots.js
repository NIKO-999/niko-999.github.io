/* App Store images for FUEL2, made the way Lift's are: a headline with its
   last line in graphite, the real app in a phone below it (the first one
   tilted), and tags that run off one image onto the next. Shot off the real
   app over the same invented week as screenshots.js, dark, accent Grey.

     npx http-server -p 8920 . &   (or any static server on 8920)
     node fuel2-ios/store-shots.js

   Writes fuel2-ios/screenshots/store/*.png at 1179x2556. The set is drawn as
   one long strip and cut, which is what lets a tag cross from one image to
   the next. */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright-core');
const { chrome } = require('../tests/lib.js');
const BASE = process.env.SHOT_BASE || 'http://127.0.0.1:8920';
const OUT = path.join(__dirname, 'screenshots', 'store');
const RAW = path.join(require('os').tmpdir(), 'fuel2-store-raw');
const W = 393, H = 852;

const seed = fs.readFileSync(path.join(__dirname, 'screenshots.js'), 'utf8').match(/function seed\(\) \{[\s\S]*?\n\}\n/)[0];

/* headline (white), headline (graphite), the raw screen, tags crossing its two edges */
const SHOTS = [
  { n: '01-today', a: 'Hit your macros', b: 'every day', tilt: true },
  { n: '02-add', a: 'Log your food', b: 'using a barcode scan', fs: 39 },
  { n: '03-food', a: 'Weigh it.', b: 'Log it to the gram.' },
  { n: '04-progress', a: 'See where', b: 'your week went' },
  { n: '05-calendar', a: 'Build a streak', b: "you won't break" },
  { n: '06-target', a: 'A target', b: 'made for you' },
  { n: '07-lift', a: 'Connects with', b: 'the Lift app', link: true }
];
/* a tag sits on the line between two images: [after image i, text, filled, y in pt] */
const TAGS = [
  [0, '132 / 164 g protein', false, 178],
  [1, 'Chicken breast · 220 g', true, 400],
  [2, '68 g protein', false, 250],
  [3, '2,108 kcal a day', true, 640],
  [4, '28-day streak', false, 226],
  [5, 'Lift workouts · +188 kcal', true, 700]
];

async function raw(b) {
  fs.mkdirSync(RAW, { recursive: true });
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'en-AU', colorScheme: 'dark' });
  await c.addInitScript(() => {
    localStorage.setItem('fuel2.asked.v1', '1'); localStorage.setItem('fuel2.cel.v1', '100000');
    localStorage.setItem('fuel2.mode.v1', 'dark'); localStorage.setItem('fuel2.accent.v1', 'grey');
    document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = ':root { --safe-t: 54px !important; --safe-b: 30px !important; }'; document.head.appendChild(st); });
  });
  await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.abort());
  await c.route('https://world.openfoodfacts.org/**', (r) => r.abort());
  await c.addInitScript(() => { const d = new Date(); d.setHours(18, 40, 0, 0); const T = d.getTime(), R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } }; });
  const p = await c.newPage();
  await p.goto(BASE + '/fuel2/');
  await p.evaluate(`(${seed})()`);
  await p.reload(); await p.waitForTimeout(500);
  const shot = async (name) => { await p.waitForTimeout(500); await p.screenshot({ path: path.join(RAW, name + '.png') }); };
  await shot('01-today');
  await p.click('[data-meal="d"] .fu-add'); await shot('02-add');
  await p.click('#fuRecent button:has-text("Chicken")'); await p.waitForTimeout(300);
  await p.selectOption('#fuSvs', { label: '1 g' }); await p.fill('#fuQty', '220'); await p.dispatchEvent('#fuQty', 'input'); await shot('03-food');
  for (let i = 0; i < 3 && await p.$('.fu-sheet'); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(350); }
  await p.click('.fu-bar [data-v="prog"]'); await shot('04-progress');
  await p.evaluate(() => { const e = document.querySelector('#fuPT'); if (e) window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 70); });
  await shot('07-lift');
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.click('.fu-bar [data-v="cal"]'); await shot('05-calendar');
  await p.click('.fu-bar [data-v="you"]'); await shot('06-target');
  await c.close();
}

function strip() {
  const N = SHOTS.length;
  const img = (n) => 'data:image/png;base64,' + fs.readFileSync(path.join(RAW, n + '.png')).toString('base64');
  /* the glowing line behind the phones: one curve across the whole strip */
  let d = '';
  for (let i = 0; i <= N; i++) { const x = i * W, y = 560 + (i % 2 ? -70 : 50); d += (i ? ` S ${x - W / 2} ${y + (i % 2 ? 60 : -60)} ${x} ${y}` : `M 0 ${y}`); }
  /* the two icons joined: what the Lift screen is about, said before a word is read */
  const ic = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, '..', f)).toString('base64');
  const link = `<div class="link"><img src="${ic('lift/icon-192.png')}"><span><i></i><i></i><i></i></span><img src="${ic('fuel2/icon-192.png')}"></div>`;
  const slides = SHOTS.map((s, i) => `
    <section style="left:${i * W}px">
      <h1${s.fs ? ` style="font-size:${s.fs}px; top:${62 + (46 - s.fs)}px"` : ''}>${s.a}<br><em>${s.b}</em></h1>
      <div class="phone${s.tilt ? ' tilt' : ''}"><img src="${img(s.n)}"></div>${s.link ? link : ''}
    </section>`).join('');
  const tags = TAGS.map(([i, t, f, y]) => `<div class="tag${f ? ' on' : ''}" style="left:${(i + 1) * W}px; top:${y}px"><i></i>${t}</div>`).join('');
  return `<!doctype html><html><head><style>
  @font-face { font-family: Inter; src: url('${BASE}/arc/fonts/Inter.woff2'); font-weight: 100 900; }
  * { margin: 0; box-sizing: border-box; }
  html, body { width: ${N * W}px; height: ${H}px; overflow: hidden; background: #0b0a0e; font-family: 'Inter Display', Inter, sans-serif; -webkit-font-smoothing: antialiased; }
  .bg { position: absolute; inset: 0; background: radial-gradient(60% 40% at 50% 62%, rgba(113, 116, 126, .16), transparent 70%), linear-gradient(#0a0a0c, #121018 60%, #0d0c11); }
  section { position: absolute; top: 0; width: ${W}px; height: ${H}px; }
  section .bg2 { position: absolute; inset: 0; }
  h1 { position: absolute; top: 62px; left: 0; right: 0; text-align: center; color: #fff; font-size: 46px; line-height: .98; font-weight: 800; letter-spacing: -2px; }
  h1 em { font-style: normal; color: #b3b7c1; text-shadow: 0 0 22px rgba(179, 183, 193, .45); }
  .phone { position: absolute; left: 43px; top: 178px; width: 307px; height: 650px; border-radius: 46px; background: #000; border: 1.5px solid #2c2a33; padding: 9px; box-shadow: 0 0 0 1px #000, 0 30px 80px rgba(0, 0, 0, .7), 0 0 60px rgba(113, 116, 126, .12); overflow: hidden; }
  .phone img { display: block; width: 100%; border-radius: 37px; }
  .phone.tilt { transform: rotate(7deg); top: 186px; }
  .link { position: absolute; left: 50%; top: 160px; transform: translateX(-50%); display: flex; align-items: center; gap: 7px; padding: 6px 8px; border-radius: 16px; background: #1c1d21; border: 1.5px solid #71747e; box-shadow: 0 12px 40px rgba(0, 0, 0, .6), 0 0 40px rgba(179, 183, 193, .25); z-index: 4; }
  .link img { width: 28px; height: 28px; border-radius: 7px; }
  .link span { display: flex; gap: 3px; }
  .link span i { width: 4px; height: 4px; border-radius: 50%; background: #b3b7c1; }
  .link span i:nth-child(2) { opacity: .7; } .link span i:nth-child(3) { opacity: .4; }
  svg.glow { position: absolute; left: 0; top: 0; }
  .tag { position: absolute; transform: translate(-50%, -50%) rotate(-3deg); display: flex; align-items: center; gap: 10px; white-space: nowrap; padding: 13px 22px 13px 18px; border-radius: 999px; font-size: 19px; font-weight: 800; letter-spacing: -.4px; color: #fff; background: #1c1d21; border: 1.5px solid #71747e; box-shadow: 0 10px 30px rgba(0, 0, 0, .5); z-index: 5; }
  .tag i { width: 11px; height: 11px; border-radius: 50%; background: #b3b7c1; }
  .tag.on { color: #111114; background: #b3b7c1; border-color: #b3b7c1; box-shadow: 0 10px 40px rgba(179, 183, 193, .45); }
  .tag.on i { background: #111114; width: 17px; height: 17px; }
  </style></head><body>
  <div class="bg"></div>
  <svg class="glow" width="${N * W}" height="${H}"><defs><filter id="b"><feGaussianBlur stdDeviation="7"/></filter></defs>
    <path d="${d}" fill="none" stroke="#b3b7c1" stroke-width="10" opacity=".55" filter="url(#b)"/>
    <path d="${d}" fill="none" stroke="#e6e8ed" stroke-width="2.5"/></svg>
  ${slides}${tags}</body></html>`;
}

(async () => {
  const b = await chromium.launch({ executablePath: chrome(), args: ['--no-sandbox'] });
  if (!process.env.NORAW) await raw(b);
  const c = await b.newContext({ viewport: { width: SHOTS.length * W, height: H }, deviceScaleFactor: 3 });
  const p = await c.newPage();
  await p.setContent(strip(), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  for (let i = 0; i < SHOTS.length; i++) await p.screenshot({ path: path.join(OUT, SHOTS[i].n + '.png'), clip: { x: i * W, y: 0, width: W, height: H } });
  await b.close();
})();
