/* Films the real app being used, 30 frames a second, with its clock taken in hand: every timer, frame and animation moves only when asked.
   node reel.js <what> <out folder>   what: session | trend */
const fs = require('fs'), { openApp } = require('./app.js');
const [, , WHAT = 'session', OUT = 'film/' + WHAT] = process.argv, FPS = 30, DPR = +process.env.DPR || 3;
/* seconds into the clip: what is pressed */
const PLAY = {
  session: { len: 6.4, at: [[0.9, 'Log set 1'], [3.0, 'Log set 2']], go: [3.6, 5.2, 67] },
  trend: { len: 3.2, at: [[0.5, 'Going up']], go: [] }
}[WHAT];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const p = await openApp({ mode: 'dark', skin: process.env.SKIN || 'violet', dpr: DPR, clock: true });
  if (WHAT === 'session') { await p.go('home'); await p.click('#lfGo'); }
  if (WHAT === 'trend') { await p.go('lib'); await p.evaluate(() => document.querySelectorAll('#lfLib h1,#lfLib h2').forEach((e) => { e.style.visibility = 'hidden'; })); await p.click('#lfTrendOpen'); }
  await p.waitForTimeout(1500);
  /* from here the page has no time of its own */
  await p.evaluate(() => {
    const seen = new Map(); let t = 0; window.__t = () => t;
    window.STEP = (ms, more) => {
      window.__run(ms + (more || 0)); t += ms;
      document.getAnimations().forEach((a) => {
        if (!seen.has(a)) { seen.set(a, t - ms * .5); a.pause(); }
        const e = a.effect && a.effect.getComputedTiming(), at = t - seen.get(a);
        if (e && e.endTime !== Infinity && at >= e.endTime) { a.finish(); } else a.currentTime = at;
      });
    };
  });
  const press = (n) => p.evaluate((n) => {
    const b = document.querySelector('[aria-label="' + n + '"]') || [...document.querySelectorAll('.lf-sheet button')].find((x) => x.textContent.trim().startsWith(n));
    const r = b.getBoundingClientRect(); b.click(); return [r.left + r.width / 2, r.top + r.height / 2];
  }, n);
  const taps = [], N = Math.round(PLAY.len * FPS), todo = PLAY.at.slice();
  for (let i = 0; i < N; i++) {
    const t = i / FPS;
    while (todo.length && t >= todo[0][0] - 1e-6) { const [, n] = todo.shift(); const xy = await press(n); taps.push({ f: i, x: xy[0], y: xy[1] }); }
    const g = PLAY.go, more = g.length && t >= g[0] && t < g[1] ? g[2] * 1000 / ((g[1] - g[0]) * FPS) : 0; await p.evaluate(([ms, m]) => window.STEP(ms, m), [1000 / FPS, more]);
    await p.screenshot({ path: OUT + '/' + String(i).padStart(3, '0') + '.png' });
  }
  fs.writeFileSync(OUT + '/taps.json', JSON.stringify(taps)); console.log(WHAT, N, JSON.stringify(taps)); await p.end();
})();
