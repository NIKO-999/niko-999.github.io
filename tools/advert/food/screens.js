/* SOLVA FOOD, FILMED FOR THE ADVERT: the real app used once through, a frame at a time. A dinner is said, checked and logged, and the ring runs round.
   Shared out: each of N browsers does the whole of it and keeps every Nth picture.   ROOT=<where the live app is> node screens.js OUT [N] */
const { openFood } = require('./app.js'), fs = require('fs'), [OUT, N = 4] = process.argv.slice(2), DPR = +process.env.DPR || 4, ONLY = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null; fs.mkdirSync(OUT, { recursive: true });
/* the film's own seconds, the same as in food.py */
const T0 = 3.4, T1 = 17.6, FPS = 30, W = [['chicken', 4.60], ['and', 4.86], ['rice', 5.02], ['with', 5.30], ['broccoli', 5.48]], DONE = 6.45, LOG = 9.35, RUN = [10.25, 14.45], SAID = 'chicken and rice with broccoli';
const ring = t => { const u = Math.min(1, Math.max(0, (t - RUN[0]) / (RUN[1] - RUN[0]))); return .35 * u + .65 * u * u * (3 - 2 * u); };
(async () => { await Promise.all([...Array(+N).keys()].map(async me => {
  const p = await openFood({ dpr: DPR, date: [2026, 9, 28, 19, 10], after: 'S.orb = 1; S.log[tk()].e = S.log[tk()].e.filter(function (x) { return !(x.m === "l" && /^Chicken/.test(x.fd.n)) && !/^Milk/.test(x.fd.n); }); fuSave();' }); p.setDefaultTimeout(20000);
  try {
    await p.evaluate(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }); await p.run(60);
    await p.evaluate(() => { fuOrbOpen('d', tk()); }); await p.run(45); let said = '', f = 0, end = Math.round((T1 - T0) * FPS), fin = 0;
    for (; f < end; f++) { const t = T0 + f / FPS, at = x => Math.abs(t - x) < .5 / FPS;
      for (const [w, a] of W) if (at(a)) { said = said ? said + ' ' + w : w; await p.evaluate(x => __say(x), said); }
      const v = t > 4.5 && t < 5.95 ? .45 + .4 * Math.abs(Math.sin(t * 7.1)) + .12 * Math.sin(t * 17) : 0; if (t < DONE) await p.evaluate(v => __lv(v), v);
      if (at(DONE)) await p.evaluate(s => { __done({ text: s }); }, SAID);
      if (at(LOG)) await p.evaluate(() => document.querySelector('#fuSayGo').click());
      /* the list goes down slowly and starts softly: at the app's own speed it is gone from the film in two frames */
      const u = t - LOG, x = Math.min(1, Math.max(0, u / .6)); await p.run(1, u < -.5 / FPS ? 1000 / 30 : u < .8 ? 1 + 9 * x * x * (3 - 2 * x) : Math.min(1000 / 30, 10 + (u - .8) * 45));
      if (t > LOG - .5 / FPS) await p.evaluate(k => { const c = document.querySelector('#fuSum canvas'); fuRingDraw(c, k[0] * .8269); c.style.opacity = k[1]; }, [ring(t), 1 - (x => x * x * (3 - 2 * x))(Math.min(1, Math.max(0, (t - 15.5) / .95)))]);
      if (f % N !== me || (ONLY && !ONLY.includes(f))) continue; await p.screenshot({ path: `${OUT}/${String(f).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 93 }); }
    if (!me) console.log('ok', f, await p.evaluate(() => document.querySelector('#fuSum').innerText.replace(/\n/g, ' ') + ' | ' + fuCalFigs(tk()).map(x => x.n + ' ' + x.v).join(', ')));
  } catch (e) { console.log('MISS', me, e.message.split('\n')[0]); } await p.end(); })); process.exit(); })();
