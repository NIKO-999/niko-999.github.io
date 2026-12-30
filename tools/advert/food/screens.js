/* SOLVA FOOD, FILMED FOR THE ADVERT: the real app used once through, a frame at a time. A dinner is said, checked and logged, and the ring runs round.
   Shared out: each of N browsers does the whole of it and keeps every Nth picture.   ROOT=<where the live app is> node screens.js OUT [N] */
const { openFood } = require('./app.js'), fs = require('fs'), [OUT, N = 4] = process.argv.slice(2), DPR = +process.env.DPR || 4, ONLY = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null; fs.mkdirSync(OUT, { recursive: true });
/* the film's own seconds, the same as in food.py: the ring as far as it has got today, the ball, the dinner, and the ring again with the dinner in it */
const T0 = 2.3, T1 = 35.8, FPS = 30, RUN1 = [2.75, 6.1], ASK = 7.35, W = [['chicken', 9.90], ['and', 10.16], ['rice', 10.32], ['with', 10.60], ['broccoli', 10.78]], DONE = 11.75, PRESS = 14.5, LOG = 15.35, ADD = [[17.75, 18.55, 336], [18.65, 19.25, 251], [19.35, 19.65, 60]], PROG = 20.95, ASK2 = 25.15, W2 = ['how', 'much', 'protein', 'did', 'I', 'average', 'this', 'month'].map((w, i) => [w, 26.35 + i * .235]), DONE2 = 28.8, STK = 31.95, SAID = 'chicken and rice with broccoli', GOAL = 1970, L0 = 988, L1 = 341;
const S3 = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); }, go = (R, t) => .35 * Math.min(1, Math.max(0, (t - R[0]) / (R[1] - R[0]))) + .65 * S3(R[0], R[1], t);
const SWEEP2 = 12; const left = t => L0 - ADD.reduce((n, [a, b, k]) => n + k * go([a, b], t), 0), full = t => t < SWEEP2 ? (GOAL - L0) / GOAL * go(RUN1, t) : (GOAL - left(t)) / GOAL;
(async () => { await Promise.all([...Array(+N).keys()].map(async me => {
  const p = await openFood({ dpr: DPR, date: [2026, 9, 28, 19, 10], after: 'S.orb = 1; Object.keys(S.log).forEach(function (k) { if (k !== tk()) { S.log[k].e = S.log[k].e.filter(function (x) { return !/^Whey/.test(x.fd.n); }); S.log[k].e.forEach(function (x) { if (/teak/.test(x.fd.n)) x.q = Math.round(x.q * .8); }); } }); S.log[tk()].e = S.log[tk()].e.filter(function (x) { return !(x.m === "l" && /^Chicken/.test(x.fd.n)) && !/^Milk/.test(x.fd.n); }); fuSave();' }); p.setDefaultTimeout(20000);
  try {
    await p.evaluate(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }); await p.run(60);
    /* its list of foods is read before the film starts, or the dinner waits for it */
    await p.evaluate(() => { window.__fd = 0; fuBkLoad('eat').then(() => fuBkLoad('shop')).then(() => { window.__fd = 1; }); }); for (let i = 0; i < 200 && !(await p.evaluate(() => window.__fd)); i++) { await p.run(20); await p.waitForTimeout(20); }
    let said = '', f = 0, end = Math.round((T1 - T0) * FPS), fin = 0;
    for (; f < end; f++) { const t = T0 + f / FPS, at = x => f === Math.round((x - T0) * FPS);
      if (at(ASK)) await p.evaluate(() => { fuOrbOpen('d', tk()); });
      /* the question fades as the first word comes: in the app it is simply gone, which on film is a blink */
      if (t > W[0][1] - .4 && t < W[0][1] + .1) await p.evaluate(o => { document.querySelector('#fuOrbT').style.opacity = o; }, t < W[0][1] - .5 / FPS ? 1 - S3(W[0][1] - .36, W[0][1] - .03, t) : '');
      for (const [w, a] of W) if (at(a)) { said = said ? said + ' ' + w : w; await p.evaluate(x => __say(x), said); }
      const v = (t > 9.8 && t < 11.25) || (t > 26.25 && t < 28.35) ? .45 + .4 * Math.abs(Math.sin(t * 7.1)) + .12 * Math.sin(t * 17) : 0; if ((t > ASK && t < DONE) || (t > ASK2 && t < DONE2)) await p.evaluate(v => __lv(v), v);
      if (at(DONE)) await p.evaluate(s => { __done({ text: s }); }, SAID);
      /* the month, the calendar, a question, and the streak: each opened the way a finger opens it, while the glass is dark */
      if (at(PROG)) await p.evaluate(() => document.querySelector('[data-v="prog"]').click());
      if (at(ASK2)) { said = ''; await p.evaluate(() => { fuOrbOpen('d', tk()); document.querySelector('#fuOrbT').style.opacity = 0; }); }
      for (const [w, a] of W2) if (at(a)) { said = said ? said + ' ' + w : w; await p.evaluate(x => { document.querySelector('#fuOrbT').style.opacity = ''; __say(x); }, said); }
      if (at(DONE2)) await p.evaluate(s => { __done({ text: s }); }, said);
      if (at(STK)) await p.evaluate(() => { orbApi && orbApi.close(true); document.querySelector('[data-v="today"]').click(); [...document.querySelectorAll('button')].find(b => /streak/i.test(b.getAttribute('aria-label') || '') && b.offsetWidth).click(); });
      if (at(LOG)) await p.evaluate(() => document.querySelector('#fuSayGo').click());
      /* the button goes in under the finger, and each food leaves its own line as the sand takes it */
      if (t > PRESS - .15 && t < LOG) await p.evaluate(([k, o]) => { const b = document.querySelector('#fuSayGo'); b.style.transform = `scale(${1 - .055 * k})`; b.style.filter = `brightness(${1 - .28 * k})`; document.querySelectorAll('#fuSayList .fu-frw').forEach((x, i) => { x.style.opacity = o[i]; }); }, [S3(PRESS - .11, PRESS, t) * (1 - S3(PRESS + .05, PRESS + .26, t)), [0, 1, 2].map(i => 1 - S3(PRESS + .16 + .20 * i, PRESS + .42 + .20 * i, t))]);
      await p.run(1, t > DONE2 - .5 / FPS && t < DONE2 + 1.05 ? 1000 / 30 * (.22 + .5 * S3(DONE2, DONE2 + 1.05, t)) : 1000 / 30);
      /* the ring and the figure in it move as one, as they do in the app, only as slowly as the sand */
      if (t < ASK || (t > LOG - .5 / FPS && t < PROG - .5 / FPS)) await p.evaluate(k => { const c = document.querySelector('#fuSum canvas'), b = document.querySelector('#fuSum .fu-mid b'); fuRingDraw(c, k[0]); b.textContent = fuE(k[2]); }, [full(t), 0, Math.round(left(t))]);
      /* the bars drawn on the glass go low once the sand stands up out of it */
      if (t > 21.6 && t < ASK2) await p.evaluate(o => { document.querySelectorAll('canvas').forEach(c => { if (Math.abs(c.getBoundingClientRect().height - 178) < 4) c.style.opacity = o; }); }, 1 - .84 * S3(21.7, 22.7, t));
      /* the streak's own 28 is left to the sand on the glass */
      if (t > STK) await p.evaluate(() => { document.querySelectorAll('.fu-sheet canvas').forEach(x => { if (!/fu-br/.test(x.className)) x.style.opacity = 0; }); });
      if (f % N !== me || (ONLY && !ONLY.includes(f))) continue; await p.screenshot({ path: `${OUT}/${String(f).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 93 }); }
    if (!me) console.log('ok', f, await p.evaluate(() => fuCalFigs(tk()).map(x => x.n + ' ' + x.v).join(', ')));
  } catch (e) { console.log('MISS', me, e.message.split('\n')[0]); } await p.end(); })); process.exit(); })();
