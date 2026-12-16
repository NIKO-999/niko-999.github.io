/* Screens for lift/about, shot off the real app over an invented eight weeks
   of training: this repository is public, so nothing real can be a picture.
   Run from the repo root with a static server up:

     SHOT_BASE=http://127.0.0.1:8920 node ios-wrapper/site-shots.js

   Shot at 390x844 in the dark face with the room an iPhone leaves at the
   top and foot, because the site draws its own status bar over them. */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright-core');
const { chrome } = require('../tests/lib.js');
const BASE = process.env.SHOT_BASE || 'http://127.0.0.1:8920';
const OUT = path.join(__dirname, '..', 'lift', 'about', 'shots');
/* every one-off moment marked seen, the way the suite does, so nothing
   comes up over a screen being photographed */
const RK = (() => { const t = fs.readFileSync(path.join(__dirname, '..', 'tests', 'lift.js'), 'utf8'); const m = t.match(/const RK_SEEN = ([\s\S]*?\n\);?)/) || t.match(/const RK_SEEN = (\{[\s\S]*?\) \});/); return m ? eval('(' + m[1].replace(/;$/, '') + ')') : {}; })();

function seed() {
  const PLAN = {
    1: ['p-mon', 'Quad strength', [['hack', 'Hack squat', 110], ['legext', 'Leg extensions', 60], ['bss', 'Bulgarian split squats', 24], ['hackcalf', 'Hack calf raises', 80]]],
    2: ['p-tue', 'Chest & shoulders', [['incdb', 'Incline dumbbell press', 34], ['cfly', 'Cable flyes', 18], ['cablat', 'Cable lateral raises', 9], ['tripush', 'Triceps pushdowns', 32]]],
    3: ['p-wed', 'Hamstrings & glutes', [['rdl', 'Romanian deadlift', 120], ['seatcurl', 'Seated leg curls', 55], ['hipthrust', 'Hip thrust', 140]]],
    4: ['p-thu', 'Back & V-taper', [['pullup', 'Weighted pull-ups', 15], ['latpd', 'Lat pulldowns', 70], ['csrow', 'Chest-supported rows', 60], ['ezcurl', 'EZ-bar curls', 35]]],
    5: ['p-fri', 'Quad volume', [['pendulum', 'Pendulum squat', 90], ['legext', 'Leg extensions', 55], ['seatcurl', 'Seated leg curls', 50]]],
    6: ['p-sat', 'Chest & back', [['dbbench', 'Dumbbell bench press', 38], ['seatrow', 'Seated cable rows', 70], ['preacher', 'Preacher curls', 25]]]
  };
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const wo = []; const now = new Date(2026, 9, 28, 18, 40);
  for (let i = 56; i >= 1; i--) {
    const d = new Date(now); d.setDate(d.getDate() - i);
    const p = PLAN[d.getDay()]; if (!p || (i % 11 === 4)) continue;
    const wk = Math.floor((56 - i) / 7);
    const st = new Date(d); st.setHours(6, 10 + (i % 4) * 5, 0, 0);
    wo.push({ id: 'w' + i, d: iso(d), s: st.getTime(), e: st.getTime() + (52 + (i % 5) * 6) * 60000, n: p[1], rt: p[0],
      x: p[2].map(([id, n, w]) => ({ id, n, sets: [0, 1, 2].map((k) => ({ w: Math.round((w + wk * (w > 50 ? 2.5 : 1)) * 2) / 2, r: 8 + ((i + k) % 3) - (k === 2 ? 1 : 0) })) })) });
  }
  const bw = []; for (let i = 56; i >= 0; i -= 4) { const d = new Date(now); d.setDate(d.getDate() - i); bw.push({ d: iso(d), w: Math.round((82.4 - (56 - i) * 0.03) * 10) / 10 }); }
  return { unit: 'kg', goal: 5, ex: [], rt: [], bw, wo, prog: 'ppl' };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ executablePath: chrome(), args: ['--no-sandbox'] });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'en-AU', colorScheme: 'dark' });
  /* an ordinary October evening: in December the app puts lights and snow up */
  await c.addInitScript(() => { const d = new Date(2026, 9, 28); d.setHours(18, 40, 0, 0); const T = d.getTime(), R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } }; });
  const sd = Object.assign({ wkSum: '9999-12-31', wkDone: '9999-12-31', mseen: RK, tour: true }, seed());
  await c.addInitScript(`window.__lfNoIntro = 1; try { localStorage.setItem('lift.mode.v1', 'dark'); if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(sd))}); } catch (e) {}`);
  await c.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = ':root { --safe-t: 47px !important; --safe-b: 34px !important; }'; document.head.appendChild(st); }));
  await c.addInitScript(`new MutationObserver(() => { const v = document.querySelector('.lf-cv'); if (v) v.querySelector('.lf-cv-x').click(); }).observe(document, { childList: true, subtree: true });`);
  await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const p = await c.newPage();
  p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto(BASE + '/lift/'); await p.waitForTimeout(1200);
  const shot = async (name) => { await p.waitForTimeout(700); await p.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 84 }); console.log('shot', name); };
  const go = async (v) => { await p.click('.lf-bar [data-v="' + v + '"], [data-v="' + v + '"]'); };
  await shot('1-home');
  await go('cal'); await p.waitForTimeout(2500); await shot('2-calendar');
  await go('lib'); await shot('3-actions');
  await go('you'); await shot('4-you');
  const shut = async () => { for (let i = 0; i < 3; i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); } };
  await go('lib'); await p.click('#lfTrendOpen'); await shot('5-progress'); await shut();
  await go('you'); await p.click('#lfBadges'); await shot('6-badges'); await shut();
  await go('home'); await p.waitForTimeout(500);
  await p.click('#lfGo'); await p.waitForTimeout(900); await shot('7-session');
  await b.close();
})();
