/* LOGGING A PERIOD, FILMED IN THE APP, for the cycle film (cycle.js): the real Cycle page over an invented year, its clock moved one frame at a time.
     DIR=work node tools/stories/cycle-app.js      work/raw/cyc/000.jpg ... 30 a second from 3.0 s of the film, and cyc.json: where each thing is and how the ring is drawn */
const fs = require('fs'), path = require('path'), { openApp } = require('../ads/app.js');
const OUT = path.resolve(process.env.DIR || '.') + '/raw/cyc', FPS = 30, T0 = 3, T1 = 20.4;
/* a period every 28 days with cramps at the start of most, so there is something to see coming */
const CY = (() => { const d = {}, sx = {}, D = (n) => new Date(Date.UTC(2026, 9, 28 - n)).toISOString().slice(0, 10); for (let c = 1; c <= 5; c++) { for (let i = 0; i < 5; i++) d[D(28 * c - i)] = i < 2 ? 2 : 1; sx[D(28 * c - 1)] = ['cramps']; sx[D(28 * c - 2)] = c < 4 ? ['cramps', 'tired'] : ['tired']; } return { on: 1, cl: 28, pl: 5, d, sx }; })();
const PRESS = { 4.7: '#lfCyLog', 7.5: '#lfCySx', 8.75: 'Heavy', 9.75: 'Cramps', 10.75: 'Tired', 15.1: '#lfCyDone' };
(async () => {
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const p = await openApp({ mode: 'dark', skin: 'ember', dpr: 3, clock: true, rec: { sex: 'f', cy: CY } });
  await p.evaluate(() => { window.__lfNoCyAsk = 1; }); await p.go('cal'); await p.waitForTimeout(500);
  await p.evaluate(() => [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Cycle').click()); await p.waitForTimeout(2500);
  await p.addStyleTag({ content: '.lf-toast{display:none!important}html{scroll-behavior:auto!important}' });
  await p.evaluate(() => { document.getAnimations().forEach((a) => { try { a.finish(); } catch (e) {} }); const seen = new Map(); let t = 0; window.STEP = (ms) => { window.__run(ms); t += ms; document.getAnimations().forEach((a) => { if (!seen.has(a)) { seen.set(a, t - ms * .5); a.pause(); } const e = a.effect && a.effect.getComputedTiming(), at = t - seen.get(a); if (e && e.endTime !== Infinity && at >= e.endTime) a.finish(); else a.currentTime = at; }); }; });
  const box = (s) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }, s);
  const J = { taps: [], T0 };
  J.ring = await p.evaluate(() => { const c = document.querySelector('.lf-cyring-c'), g = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return { t: e.textContent, x: r.x + r.width / 2, y: r.y + r.height / 2, h: r.height, f: s.fontWeight + ' ' + s.fontSize + ' Inter', px: parseFloat(s.fontSize), ls: s.letterSpacing, c: s.color }; }, r = document.querySelector('.lf-cyring-c svg').getBoundingClientRect();
    return { at: [r.x, r.y, r.width, r.height], card: getComputedStyle(document.querySelector('#lfCyCard')).backgroundColor, seg: [...c.querySelectorAll('path')].map((q) => { const s = getComputedStyle(q); return { d: q.getAttribute('d'), c: s.stroke, w: parseFloat(s.strokeWidth), k: q.className.baseVal }; }), dot: (() => { const q = c.querySelector('circle'), s = getComputedStyle(q); return { r: +q.getAttribute('r'), f: s.fill, c: s.stroke, w: parseFloat(s.strokeWidth) }; })(), words: [...c.querySelectorAll('.lf-cyring-in > *')].map(g) }; });
  const N = Math.round((T1 - T0) * FPS), todo = Object.keys(PRESS).map(Number).sort((a, b) => a - b); let y1 = 0;
  for (let i = 0; i < N; i++) {
    const t = T0 + i / FPS;
    if (todo.length && t >= todo[0] - 1e-6) { const at = todo.shift(), what = PRESS[at]; const r = await p.evaluate((w) => { const b = w[0] === '#' ? document.querySelector(w) : [...document.querySelectorAll('.lf-sheet.is-up button.st-t')].find((x) => (x.getAttribute('aria-label') || x.textContent.trim()).startsWith(w)); const r = b.getBoundingClientRect(); const q = (b.querySelector('i') || b).getBoundingClientRect(); b.click(); return [r.x, r.y, r.width, r.height, q.x, q.y, q.width, q.height]; }, what); J.taps.push({ t: at, w: what, r }); }
    /* every icon on the sheet, before one is picked */
    if (t > 8.55 && !J.tiles) J.tiles = await p.evaluate(() => [...document.querySelectorAll('.lf-sheet.is-up button.st-t')].map((b) => { const q = b.querySelector('i') || b, r = q.getBoundingClientRect(); return [r.x, r.y, r.width, r.height, (b.getAttribute('aria-label') || b.textContent).trim()]; }));
    /* the sheet grows as things are picked, so where an icon is is read again once it has settled */
    for (const q of J.taps) if (!q.up && q.w[0] !== '#' && t > q.t + .75) q.up = await p.evaluate((w) => { const b = [...document.querySelectorAll('.lf-sheet.is-up button.st-t')].find((x) => (x.getAttribute('aria-label') || x.textContent.trim()).startsWith(w)), r = b.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }, q.w);
    if (t > 11.6 && !J.coach) { J.coach = await box('#lfCyRe'); J.coachT = await p.evaluate(() => { const r = document.querySelector('#lfCyRe'); return [r.querySelector('b').textContent, ...[...r.querySelectorAll('p')].map((x) => x.textContent)]; }); }
    if (t > 15.9) { if (!y1) y1 = await p.evaluate(() => { const r = document.querySelector('#lfCyWk7').getBoundingClientRect(); return r.y + scrollY - 250; }); const v = Math.min(1, (t - 15.9) / .9), e = v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; await p.evaluate((y) => scrollTo(0, y), y1 * e); }
    await p.evaluate((ms) => window.STEP(ms), 1000 / FPS);
    if (t > 5.6 && !J.after) J.after = await p.evaluate(() => [...document.querySelectorAll('.lf-cyring-in > *')].map((e) => e.textContent));
    if (t > 17 && !J.next) { J.next = await box('#lfCyWk7'); J.rows = await p.evaluate(() => [...document.querySelectorAll('#lfCyWk7 .lf-cyq')].map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height, e.textContent]; })); }
    await p.screenshot({ path: OUT + '/' + String(i).padStart(3, '0') + '.jpg', type: 'jpeg', quality: 96 });
  }
  /* when this person lifts most, as the app works it out: Cycle history, Training */
  const step = async (n) => { for (let i = 0; i < n; i++) await p.evaluate(() => window.STEP(33)); };
  await p.evaluate(() => { scrollTo(0, 0); document.querySelector('#lfCyHistRow').click(); }); await step(30); await p.evaluate(() => document.querySelector('.lf-pill[data-t="tr"]').click()); await step(30);
  J.bars = await p.evaluate(() => [...document.querySelectorAll('.lf-cyk-r')].map((e) => [e.querySelector('span').textContent, e.querySelector('em').textContent]));
  fs.writeFileSync(OUT + '/cyc.json', JSON.stringify(J)); console.log(N, JSON.stringify(J.tiles), JSON.stringify(J.bars), JSON.stringify(J.taps), JSON.stringify(J.coach), JSON.stringify(J.coachT), JSON.stringify(J.rows), JSON.stringify(J.ring.words), JSON.stringify(J.ring.at), J.ring.card); await p.end();
})();
