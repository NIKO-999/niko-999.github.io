/* THE APP, FILMED FOR THE ADVERT: the real screens one frame at a time.   node screens.js OUT home,set,ring,sand [frames] */
const fs = require('fs'), R = require('path').resolve(__dirname, '../../..') + '/', { openApp, seed } = require(R + 'tools/ads/app.js');
const T = fs.readFileSync(R + 'tools/appstore/screens.js', 'utf8'), cut = (a, b) => T.slice(T.indexOf(a), T.indexOf(b)), D = [2026, 9, 30, 18, 40], NOW = new Date(...D).getTime();
const [strong, FR] = new Function('seed', 'CODE', 'DATE', 'NOW', cut('const BIG', '/* five invented') + cut('const pal =', 'const CY') + ';return [strong,FR];')(seed, 'ABCDEFGHJKLMNPQRSTUVWXYZ'.replace(/[IO]/g, ''), D, NOW);
/* You, in Solva's orange, have just gone past Ruby. Never Maya, on request */
const day = (wk, last, live, n, ac, goal, st, d, bg) => ({ c: 'FRNDAA' + 'ABCDEFGH'['RCJR'.indexOf(n[0]) + (n === 'Riley' ? 3 : 0)] + 'A', n, at: NOW, s: { wk, goal, streak: st, d, ac, last, lv: live ? NOW - 26 * 60000 : 0, lx: live ? NOW + 36e5 : 0, w7: [6, 0, 5, 0, 0, 0, 0], mu: [], bg: bg.map((x, i) => [x, '2026-09-0' + (i + 1)]), wo30: d.replace(/[^1]/g, '').length, sets30: 210, pr30: 6, r7: [], v8: [] } });
FR.list = [day(3, '2026-10-30', 1, 'Ruby', 205, 4, 24, '110110111011011010110110101101', ['st52', 'sq6']), day(3, '2026-10-30', 0, 'Chris', 318, 5, 22, '011101110111011101110111011011', ['fb7', 'atlas']),
  day(2, '2026-10-30', 0, 'Jordan', 132, 4, 18, '101101011011010110110101100101', ['drakefire']), day(1, '2026-10-29', 0, 'Riley', 268, 3, 5, '100100100010010010001001000010', ['dawn'])];
const MON = '2026-10-26', ids = ['FRNDAARUA', '#me', 'FRNDAACHA', 'FRNDAAJOA', 'FRNDAARIA'];
const [O, W, NF = 90] = process.argv.slice(2), DPR = +process.env.DPR || 4, TRY = process.env.TRY;
(async () => { await Promise.all(W.split(',').map(async w => {
  const out = O + '/' + w; fs.mkdirSync(out, { recursive: true }); const rec = JSON.parse(JSON.stringify(strong(NOW)).replace(/Legs A|Quad strength/g, 'Strength & Conditioning')), p = await openApp({ mode: 'dark', skin: 'ember', dpr: DPR, rec, date: D, clock: true }); p.setDefaultTimeout(9000);
  try {
    await p.evaluate(f => { localStorage.setItem('lift.fr.v1', JSON.stringify(f)); localStorage.setItem('lift.stk.v1', '9999'); localStorage.setItem('lift.accent.v1', '16'); }, FR); await p.reload(); await p.waitForTimeout(900);
    const run = (n, ms = 1000 / 30) => p.evaluate(([n, ms]) => { for (let i = 0; i < n; i++) { window.__run(ms); document.getAnimations().forEach(a => { const t = a.__t || 0; a.pause(); a.__t = t + ms; a.currentTime = a.__t; try { if (a.__t >= a.effect.getComputedTiming().endTime) a.finish(); } catch (e) {} }); } }, [n, ms]);
    const name = () => p.evaluate(n => { const k = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (k.nextNode()) if (/^(Legs A|Quad strength)$/.test(k.currentNode.data.trim())) k.currentNode.data = n; document.querySelectorAll('input').forEach(e => { if (/Legs A|Quad strength/.test(e.value)) e.value = n; }); const s = document.querySelector('#lfRunTop .lf-num'); if (s) s.textContent = '54'; }, 'Strength & Conditioning');
    let n = 0; const film = async (k, at = {}) => { for (let i = 0; i < k; i++, n++) { if (at[i]) await at[i](); await run(1); if (TRY && n % +TRY) continue; await p.screenshot({ path: out + '/' + String(n).padStart(4, '0') + '.jpg', type: 'jpeg', quality: 94 }); } };
    await run(140); await name();
    if (w === 'home') await film(+NF);
    if (w === 'set') { await p.evaluate(() => document.querySelector('#lfGo').click()); await run(200); await p.waitForTimeout(300); await run(20); await name(); await film(+NF, { 24: () => p.evaluate(() => document.querySelector('[aria-label="Log set 1"]').click()) }); }
    if (w === 'ring') { if (process.env.LOOK) { await p.evaluate(() => document.querySelector('.lf-bar [data-v=fr]').click()); await run(90); console.log(await p.evaluate(() => JSON.stringify({ a: localStorage.getItem('lift.lgrk.v1'), b: localStorage.getItem('lift.bdrk.v1'), r: localStorage.getItem('lift.rg.v1'), rings: [...document.querySelectorAll('.fr-rg-w svg circle')].map(c => [c.getAttribute('class'), c.getAttribute('data-k'), c.getAttribute('data-to'), c.getAttribute('r'), c.getAttribute('stroke')]), box: (b => [b.x, b.y, b.width, b.height])(document.querySelector('.fr-rg-w svg').getBoundingClientRect()), leg: [...document.querySelectorAll('.fr-lg-r')].map(e => e.textContent), W: [innerWidth, innerHeight] }))); await p.screenshot({ path: out + '/look.png' }); throw Error('looked'); }
      const tap = v => p.evaluate(v => document.querySelector('.lf-bar [data-v=' + v + ']').click(), v);
      /* once to fetch the medals, then as it was before today's workout: Ruby in front, You second on 3 of 5 */
      await tap('fr'); await run(90); await p.waitForTimeout(2500); await tap('home'); await run(60);
      await p.evaluate(() => { const r = JSON.stringify({ FRNDAAAA: 0, me: 1, FRNDAABA: 2, FRNDAACA: 3, FRNDAADA: 4, '#': '2026-10-26' }); localStorage.setItem('lift.lgrk.v1', r); localStorage.setItem('lift.bdrk.v1', r); localStorage.setItem('lift.rg.v1', JSON.stringify({ me: .6, FRNDAAAA: .75, FRNDAABA: .6, FRNDAACA: .5, FRNDAADA: 1 / 3 })); });
      await p.reload(); await p.waitForTimeout(900); await run(140); await name();
      await tap('fr'); await film(+NF); }
    if (w === 'sand') { await p.evaluate(() => document.querySelector('.lf-bar [data-v=you]').click()); await run(30); await p.evaluate(() => scrollTo(0, 1e5)); await p.waitForTimeout(300); await film(+NF); }
    console.log('ok', w, n);
  } catch (e) { console.log('MISS', w, e.message.split('\n')[0]); await p.screenshot({ path: out + '/miss.png' }).catch(() => 0); }
  await p.end(); })); process.exit(); })();
