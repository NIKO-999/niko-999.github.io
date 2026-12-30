/* SOLVA FOOD, FILMED FOR THE ADVERT: the real app used once through, a frame at a time. A dinner is said, checked and logged, and the ring runs round.
   Shared out: each of N browsers does the whole of it and keeps every Nth picture.   ROOT=<where the live app is> node screens.js OUT [N] */
const { openFood } = require('./app.js'), fs = require('fs'), [OUT, N = 4] = process.argv.slice(2), DPR = +process.env.DPR || 4, ONLY = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null; fs.mkdirSync(OUT, { recursive: true });
/* the film's own seconds, the same as in food.py: the ring as far as it has got today, the ball, the dinner, and the ring again with the dinner in it */
const T0 = 2.3, T1 = 21.3, FPS = 30, RUN1 = [2.75, 6.1], ASK = 7.35, W = [['chicken', 9.90], ['and', 10.16], ['rice', 10.32], ['with', 10.60], ['broccoli', 10.78]], DONE = 11.75, LOG = 14.5, RUN2 = [15.9, 18.4], LIFT = 19.3, SAID = 'chicken and rice with broccoli', GOAL = 1970, L0 = 988, L1 = 341;
const S3 = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); }, go = (R, t) => .35 * Math.min(1, Math.max(0, (t - R[0]) / (R[1] - R[0]))) + .65 * S3(R[0], R[1], t);
const left = t => t < LOG ? L0 : L0 + (L1 - L0) * go(RUN2, t), full = t => t < LOG ? (GOAL - L0) / GOAL * go(RUN1, t) : (GOAL - left(t)) / GOAL;
(async () => { await Promise.all([...Array(+N).keys()].map(async me => {
  const p = await openFood({ dpr: DPR, date: [2026, 9, 28, 19, 10], after: 'S.orb = 1; S.log[tk()].e = S.log[tk()].e.filter(function (x) { return !(x.m === "l" && /^Chicken/.test(x.fd.n)) && !/^Milk/.test(x.fd.n); }); fuSave();' }); p.setDefaultTimeout(20000);
  try {
    await p.evaluate(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }); await p.run(60);
    /* its list of foods is read before the film starts, or the dinner waits for it */
    await p.evaluate(() => { window.__fd = 0; fuBkLoad('eat').then(() => fuBkLoad('shop')).then(() => { window.__fd = 1; }); }); for (let i = 0; i < 200 && !(await p.evaluate(() => window.__fd)); i++) { await p.run(20); await p.waitForTimeout(20); }
    let said = '', f = 0, end = Math.round((T1 - T0) * FPS), fin = 0;
    for (; f < end; f++) { const t = T0 + f / FPS, at = x => f === Math.round((x - T0) * FPS);
      if (at(ASK)) await p.evaluate(() => { fuOrbOpen('d', tk()); });
      /* the question fades as the first word comes: in the app it is simply gone, which on film is a blink */
      if (t > W[0][1] - .4 && t < W[0][1] + .1) await p.evaluate(o => { document.querySelector('#fuOrbT').style.opacity = o; }, t < W[0][1] - .5 / FPS ? 1 - S3(W[0][1] - .36, W[0][1] - .03, t) : 1);
      for (const [w, a] of W) if (at(a)) { said = said ? said + ' ' + w : w; await p.evaluate(x => __say(x), said); }
      const v = t > 9.8 && t < 11.25 ? .45 + .4 * Math.abs(Math.sin(t * 7.1)) + .12 * Math.sin(t * 17) : 0; if (t > ASK && t < DONE) await p.evaluate(v => __lv(v), v);
      if (at(DONE)) await p.evaluate(s => { __done({ text: s }); }, SAID);
      if (at(LOG)) await p.evaluate(() => document.querySelector('#fuSayGo').click());
      /* the list goes down slowly and starts softly: at the app's own speed it is gone from the film in two frames */
      const u = t - LOG, x = Math.min(1, Math.max(0, u / .6)); await p.run(1, u < -.5 / FPS ? 1000 / 30 : u < .8 ? 1 + 9 * x * x * (3 - 2 * x) : Math.min(1000 / 30, 10 + (u - .8) * 45));
      /* the ring and the figure in it move as one, as they do in the app, only as slowly as the sand */
      if (t < ASK || t > LOG - .5 / FPS) await p.evaluate(k => { const c = document.querySelector('#fuSum canvas'), b = document.querySelector('#fuSum .fu-mid b'); fuRingDraw(c, k[0]); c.style.opacity = k[1]; b.textContent = fuE(k[2]); }, [full(t), 1 - S3(LIFT + .1, LIFT + 1.05, t), Math.round(left(t))]);
      if (f % N !== me || (ONLY && !ONLY.includes(f))) continue; await p.screenshot({ path: `${OUT}/${String(f).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 93 }); }
    if (!me) console.log('ok', f, await p.evaluate(() => document.querySelector('#fuSum').innerText.replace(/\n/g, ' ') + ' | ' + fuCalFigs(tk()).map(x => x.n + ' ' + x.v).join(', ')));
  } catch (e) { console.log('MISS', me, e.message.split('\n')[0]); } await p.end(); })); process.exit(); })();
