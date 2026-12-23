/* App Store screenshots for FUEL2, rendered off the real app over an
   invented week: this repository is public, so nothing real can be a
   screenshot. Run from the repo root with the suite's own server up:

     npx http-server -p 8920 . &   (or any static server on 8920)
     node fuel2-ios/screenshots.js

   Writes fuel2-ios/screenshots/6.9/*.png at 1320x2868, 6.3/*.png at 1206x2622 and 6.5/*.png at
   1284x2778, the two sizes App Store Connect asks for. */
const path = require('path');
const { chromium } = require('playwright-core');
const { chrome } = require('../tests/lib.js');
const BASE = process.env.SHOT_BASE || 'http://127.0.0.1:8920';
/* SITE=1 shoots the dark face at phone size for fuel2/about instead */
const SITE = !!process.env.SITE;
const SIZES = SITE ? [['site', 390, 844]] : [['6.9', 440, 956], ['6.3', 402, 874], ['6.5', 428, 926]];

/* built inside the page from the app's own food table, so a food is the
   exact shape the app makes and the figures are its own arithmetic */
function seed() {
  const day = (n) => { const d = today(); d.setDate(d.getDate() - n); return ymd(d); };
  const f = (id) => fuBaseFood(BASE.find((b) => b[0] === id));
  let n = 0;
  const ent = (m, id, g, t) => { const fd = f(id); return { id: 'e' + (n++), m, fd, sn: '1 g', sm: 0.01, q: g, t: t || Date.now() }; };
  const plan = [
    ['b', 'oats', 60], ['b', 'banana', 120], ['b', 'milk', 250],
    ['b', 'whey', 30], ['l', 'chkc', 220], ['l', 'rice', 200], ['l', 'avo', 60], ['l', 'yog', 170],
    ['d', 'steak', 250], ['d', 'potato', 250], ['d', 'broc', 150]
  ].filter((x) => BASE.find((b) => b[0] === x[1]));
  S.log = {};
  for (let i = 27; i >= 0; i--) {
    const k = day(i), keep = i === 0 ? plan.filter((x) => x[0] !== 'd') : plan;
    const wob = 1 + ((i * 37) % 11 - 5) / 40;
    /* a training day eats a little more: a second shake and a banana as a snack */
    const extra = [0, 1, 3, 5].includes(i % 7) && i ? [['s', 'whey', 30], ['s', 'banana', 120]].filter((x) => BASE.find((b) => b[0] === x[1])) : [];
    S.log[k] = { e: keep.concat(extra).map((x) => ent(x[0], x[1], Math.round(x[2] * (i ? wob : 1)))), w: i ? [600, 1500, 600 * (i % 2)] .filter(Boolean) : [600, 600, 1500] };
  }
  S.wlog = {};
  for (let i = 42; i >= 0; i -= 3) S.wlog[day(i)] = Math.round((84.6 - (42 - i) * 0.06 + ((i * 7) % 5) / 10) * 10) / 10;
  S.tg = { goal: 'lose', cm: 180, age: 31, sex: 'm', act: 1, own: null };
  const ld = {};
  for (let i = 27; i >= 0; i--) if ([0, 1, 3, 5].includes(i % 7)) ld[day(i)] = { n: 1, m: 55 + (i % 4) * 8, s: 18 + (i % 3) * 2 };
  S.lift = { code: 'K7PQ2M4X', days: ld, bw: null, at: Date.now() };
  S.meals = [{ id: 'm1', n: 'Oats and banana', items: plan.filter((x) => x[0] === 'b').map((x) => ({ fd: f(x[1]), sn: '1 g', sm: 0.01, q: x[2] })) }];
  S.recent = plan.map((x) => f(x[1])).slice(0, 6);
  S.off = true;
  fuSave();
}

(async () => {
  const b = await chromium.launch({ executablePath: chrome(), args: ['--no-sandbox'] });
  for (const [dir, w, h] of SIZES) {
    const out = SITE ? path.join(__dirname, '..', 'fuel2', 'about', 'shots') : path.join(__dirname, 'screenshots', dir);
    require('fs').mkdirSync(out, { recursive: true });
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: SITE ? 2 : 3, isMobile: true, hasTouch: true, locale: 'en-AU', colorScheme: SITE ? 'dark' : 'light' });
    await c.addInitScript(() => { localStorage.setItem('fuel2.asked.v1', '1'); localStorage.setItem('fuel2.cel.v1', '100000'); });
    if (SITE) await c.addInitScript(() => localStorage.setItem('fuel2.mode.v1', 'dark'));
    /* the site is violet, so its phones are too: 270 is the app's own Violet, the site's --log */
    if (SITE) await c.addInitScript(() => localStorage.setItem('fuel2.accent.v1', 'grey'));
    /* the site draws its own status bar and island over the shot, so the app
       is shot with the room an iPhone leaves at the top and the foot */
    if (SITE) await c.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = ':root { --safe-t: 47px !important; --safe-b: 34px !important; }'; document.head.appendChild(st); }));
    await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.abort());
    await c.route('https://world.openfoodfacts.org/**', (r) => r.abort());
    await c.addInitScript(() => { const d = new Date(); d.setHours(18, 40, 0, 0); const T = d.getTime(), R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } }; });
    const p = await c.newPage();
    await p.goto(BASE + '/fuel2/');
    await p.evaluate(`(${seed})()`);
    await p.reload(); await p.waitForTimeout(400);
    const shot = async (name) => { await p.waitForTimeout(450); await p.screenshot(SITE ? { path: path.join(out, name + '.jpg'), type: 'jpeg', quality: 84 } : { path: path.join(out, name + '.png') }); };
    await shot('1-today');
    await p.click('[data-meal="d"] .fu-add'); await shot('2-add');
    await p.click('#fuRecent button:has-text("Chicken")'); await p.waitForTimeout(300);
    /* the grams feature is the point of this shot: 1 g, then the weight typed */
    await p.selectOption('#fuSvs', { label: '1 g' }); await p.fill('#fuQty', '220'); await p.dispatchEvent('#fuQty', 'input'); await shot('3-food');
    for (let i = 0; i < 3 && await p.$('.fu-sheet'); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(350); }
    await p.click('.fu-bar [data-v="prog"]'); await shot('4-progress');
    await p.click('.fu-bar [data-v="you"]'); await shot('5-target');
    if (SITE) {
      await p.click('#fuTargetCard'); await shot('6-goals');
      await p.keyboard.press('Escape'); await p.waitForTimeout(350);
      await p.click('.fu-bar [data-v="cal"]'); await shot('8-calendar');
      /* how it connects to Lift: the Training card on Progress, trained days in purple */
      await p.click('.fu-bar [data-v="prog"]'); await p.waitForTimeout(400);
      await p.evaluate(() => { const e = document.querySelector('#fuPT'); if (e) window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 330); });
      await shot('9-training');
    }
    await c.close();
  }
  await b.close();
})();
