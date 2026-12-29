/* THE APP, FILMED FOR THE ADVERT: the real screens one frame at a time.   node screens.js OUT home,set,ring,sand [frames] */
const fs = require('fs'), R = require('path').join(__dirname, '../../'), { openApp, seed } = require(R + 'tools/ads/app.js');
const T = fs.readFileSync(R + 'tools/appstore/screens.js', 'utf8'), cut = (a, b) => T.slice(T.indexOf(a), T.indexOf(b)), D = [2026, 9, 28, 18, 40], NOW = new Date(...D).getTime();
const [strong, FR] = new Function('seed', 'CODE', 'DATE', 'NOW', cut('const BIG', '/* five invented') + cut('const pal =', 'const CY') + ';return [strong,FR];')(seed, 'ABCDEFGHJKLMNPQRSTUVWXYZ'.replace(/[IO]/g, ''), D, NOW);
const BG = [['st52', 'sq6'], ['drakefire'], ['fb7', 'atlas', 'v1m'], ['leviathan'], ['dawn', 'fb4']], HU = [205, 132, 318, 46, 268]; /* never Maya, on request */ FR.list[0].n = 'Ruby'; FR.list.forEach((f, i) => { f.s.ac = HU[i % 5]; f.s.bg = BG[i].map(b => [b, '2026-09-0' + (i + 1)]); });
const [O, W, NF = 90] = process.argv.slice(2), DPR = +process.env.DPR || 4, TRY = process.env.TRY;
(async () => { await Promise.all(W.split(',').map(async w => {
  const out = O + '/' + w; fs.mkdirSync(out, { recursive: true }); const rec = JSON.parse(JSON.stringify(strong(NOW)).replace(/Legs A|Quad strength/g, 'Strength & Conditioning')), p = await openApp({ mode: 'dark', skin: 'ember', dpr: DPR, rec, date: D, clock: true }); p.setDefaultTimeout(9000);
  try {
    await p.evaluate(f => { localStorage.setItem('lift.fr.v1', JSON.stringify(f)); localStorage.setItem('lift.stk.v1', '9999'); }, FR); await p.reload(); await p.waitForTimeout(900);
    const run = (n, ms = 1000 / 30) => p.evaluate(([n, ms]) => { for (let i = 0; i < n; i++) { window.__run(ms); document.getAnimations().forEach(a => { const t = a.__t || 0; a.pause(); a.__t = t + ms; a.currentTime = a.__t; try { if (a.__t >= a.effect.getComputedTiming().endTime) a.finish(); } catch (e) {} }); } }, [n, ms]);
    const name = () => p.evaluate(n => { const k = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (k.nextNode()) if (/^(Legs A|Quad strength)$/.test(k.currentNode.data.trim())) k.currentNode.data = n; document.querySelectorAll('input').forEach(e => { if (/Legs A|Quad strength/.test(e.value)) e.value = n; }); const s = document.querySelector('#lfRunTop .lf-num'); if (s) s.textContent = '54'; }, 'Strength & Conditioning');
    let n = 0; const film = async (k, at = {}) => { for (let i = 0; i < k; i++, n++) { if (at[i]) await at[i](); await run(1); if (TRY && n % +TRY) continue; await p.screenshot({ path: out + '/' + String(n).padStart(4, '0') + '.jpg', type: 'jpeg', quality: 94 }); } };
    await run(140); await name();
    if (w === 'home') await film(+NF);
    if (w === 'set') { await p.evaluate(() => document.querySelector('#lfGo').click()); await run(200); await p.waitForTimeout(300); await run(20); await name(); await film(+NF, { 24: () => p.evaluate(() => document.querySelector('[aria-label="Log set 1"]').click()) }); }
    if (w === 'ring') { await p.evaluate(() => document.querySelector('.lf-bar [data-v=fr]').click()); await film(+NF); }
    if (w === 'sand') { await p.evaluate(() => document.querySelector('.lf-bar [data-v=you]').click()); await run(30); await p.evaluate(() => scrollTo(0, 1e5)); await p.waitForTimeout(300); await film(+NF); }
    console.log('ok', w, n);
  } catch (e) { console.log('MISS', w, e.message.split('\n')[0]); await p.screenshot({ path: out + '/miss.png' }).catch(() => 0); }
  await p.end(); })); process.exit(); })();
