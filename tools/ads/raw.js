/* Screens for the Instagram packages, shot off the two real apps in every
   colour and both faces, over the invented weeks the App Store shots use:
   this repository is public, so nothing real can be a picture.
     npx http-server -p 8920 . &
     node tools/ads/raw.js <outdir> [lift|food] [look-substring] */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), BASE = process.env.SHOT_BASE || 'http://127.0.0.1:8920';
const { LOOKS } = require('./looks.js');
const [OUT, only, like] = process.argv.slice(2);
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const liftSeed = eval('(' + read('ios-wrapper/site-shots.js').match(/function seed\(\) \{[\s\S]*?\n\}\n/)[0] + ')');
const foodSeed = read('fuel2-ios/screenshots.js').match(/function seed\(\) \{[\s\S]*?\n\}\n/)[0];
const m = read('tests/lift.js').match(/const RK_SEEN = ([\s\S]*?\n\);?)/) || read('tests/lift.js').match(/const RK_SEEN = (\{[\s\S]*?\) \});/);
const RK = m ? eval('(' + m[1].replace(/;$/, '') + ')') : {};
/* a month that went well: each day's portions land it on its target, but for three */
function ontrack() {
  for (let i = 27; i > 0; i--) { const d = today(); d.setDate(d.getDate() - i); const k = ymd(d), e = fuDayOf(k).e; if (i % 9 === 4) continue; const m = (fuTarget(k).k + 25 + (i * 37) % 80) / fuSum(e).k; e.forEach((x) => { x.q = Math.round(x.q * m); }); }
  fuSave();
}
/* one ordinary October evening for both: in December the apps put lights up */
const clock = () => { const T = new Date(2026, 9, 28, 18, 40).getTime(), R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } }; };
const room = () => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = ':root { --safe-t: 54px !important; --safe-b: 28px !important; }'; document.head.appendChild(s); });

async function ctx(b, mode, keys) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'en-AU', colorScheme: mode });
  await c.addInitScript(clock); await c.addInitScript(room);
  await c.addInitScript((k) => { for (const x in k) if (x === 'fuel2.cel.v1' || localStorage.getItem(x) === null) localStorage.setItem(x, k[x]); }, keys);
  await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  return c;
}
async function lift(b, L) {
  const keys = { 'lift.mode.v1': L.mode, 'lift.v1': JSON.stringify(Object.assign({ wkSum: '9999-12-31', wkDone: '9999-12-31', mseen: RK, tour: true, sex: 'm', cyQ: 2, cyAsk: 1 }, liftSeed())) };
  if (L.key === 'solvas') keys['lift.look.v1'] = 'bali'; else keys['lift.skin.v1'] = L.key;
  const c = await ctx(b, L.mode, keys);
  await c.addInitScript('window.__lfNoIntro = 1; new MutationObserver(() => { const v = document.querySelector(".lf-cv"); if (v) v.querySelector(".lf-cv-x").click(); }).observe(document, { childList: true, subtree: true });');
  const p = await c.newPage(); p.setDefaultTimeout(20000); p.on('pageerror', (e) => console.log(L.id, 'pageerror', e.message));
  await p.goto(BASE + '/lift/'); await p.waitForTimeout(1200);
  const dir = path.join(OUT, 'lift', L.id); fs.mkdirSync(dir, { recursive: true });
  const shot = async (n) => { await p.waitForTimeout(700); await p.screenshot({ path: path.join(dir, n + '.png') }); };
  const go = (v) => p.click('.lf-bar [data-v="' + v + '"], [data-v="' + v + '"]');
  await shot('home');
  await go('cal'); await p.waitForTimeout(2500); await shot('calendar');
  await go('home'); await p.waitForTimeout(500);
  await p.click('#lfGo'); await p.waitForTimeout(1200); await shot('session');
  await c.close();
}
async function food(b, L) {
  const keys = { 'fuel2.asked.v1': '1', 'fuel2.cel.v1': '100000', 'fuel2.mode.v1': L.mode };
  if (L.acc !== null) keys['fuel2.accent.v1'] = String(L.acc);
  const c = await ctx(b, L.mode, keys);
  const p = await c.newPage(); p.setDefaultTimeout(20000); p.on('pageerror', (e) => console.log(L.id, 'pageerror', e.message));
  await p.goto(BASE + '/fuel2/'); await p.evaluate(`(${foodSeed})(); (${ontrack})();`); await p.reload(); await p.waitForTimeout(700);
  const dir = path.join(OUT, 'food', L.id); fs.mkdirSync(dir, { recursive: true });
  const shot = async (n) => { await p.waitForTimeout(550); await p.screenshot({ path: path.join(dir, n + '.png') }); };
  await shot('today');
  await p.click('[data-meal="d"] .fu-add'); await shot('add');
  await p.click('#fuRecent button:has-text("Chicken")'); await p.waitForTimeout(300);
  await p.selectOption('#fuSvs', { label: '1 g' }); await p.fill('#fuQty', '220'); await p.dispatchEvent('#fuQty', 'input'); await shot('food');
  for (let i = 0; i < 3 && await p.$('.fu-sheet'); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(350); }
  await p.click('.fu-bar [data-v="prog"]'); await shot('progress');
  await p.click('.fu-bar [data-v="cal"]'); await shot('calendar');
  await c.close();
}
(async () => {
  const b = await chromium.launch();
  const jobs = [];
  for (const [k, f] of [['lift', lift], ['food', food]]) if (!only || only === k) for (const L of LOOKS[k]) if (!like || L.id.includes(like)) jobs.push([f, L]);
  await Promise.all([0, 1, 2, 3].map(async () => { let j; while ((j = jobs.shift())) { try { await j[0](b, j[1]); console.log('ok', j[1].id); } catch (e) { console.log('FAILED', j[1].id, e.message.split('\n').slice(0, 3).join(' ')); } } }));
  await b.close();
})();
