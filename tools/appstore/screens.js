/* THE APP'S OWN SCREENS FOR THE APP STORE PHOTOS, in the gold look, over an invented record.
     OUT=raw node screens.js home,coach,trend ...     DPR=3 by default */
const fs = require('fs'), { openApp, seed } = require('../ads/app.js');
const WHAT = process.argv[2].split(','), OUT = process.env.OUT || 'raw', DPR = +process.env.DPR || 3, SKIN = process.env.SKIN || 'gold';
const DATE = [2026, 9, 30, 18, 40], WED = [2026, 9, 28, 18, 40], SAT = [2026, 9, 31, 18, 40], DAY = (w) => (w === 'coach' ? WED : w === 'targets' ? SAT : DATE), NOW = new Date(...DATE).getTime(), CODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ'.replace(/[IO]/g, '');
/* a strong, invented year and a half: the website's own week with the three big lifts put in, every lift still climbing */
const BIG = { 1: [['squat', 'Barbell squat', 222]], 2: [['bench', 'Barbell bench press', 142]], 5: [['squat', 'Barbell squat', 212]], 6: [['bench', 'Barbell bench press', 132]] };
const EXTRA = { 1: [['cablecrunch', 'Cable crunches', 45], ['legpress', 'Leg press', 260]], 2: [['cablat', 'Cable lateral raises', 12.5]], 4: [['revpec', 'Reverse pec deck', 35], ['latpd', 'Lat pulldowns', 90]], 5: [['hackcalf', 'Hack calf raises', 110], ['cablecrunch', 'Cable crunches', 45]] };
function strong(NOW, full = false, weeks = 80) {
  const by = {}, wo = [], N = weeks * 7, iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  seed().wo.forEach((w) => { const d = new Date(w.s).getDay(); if (!by[d]) by[d] = w; });
  for (let i = N; i >= 1; i--) {
    const d = new Date(NOW); d.setDate(d.getDate() - i); const t = by[d.getDay()]; if (!t || (i % 17 === 4 && i > 30)) continue;
    const st = new Date(d); st.setHours(6, 5 + (i % 5) * 6, 0, 0); const g = (N - i) / N, k0 = .62 + .36 * g + (i < 30 ? (30 - i) * .0022 : 0);
    /* a few lifts hold where they were, as they do */
    const kOf = (id) => (['cablat', 'seatrow', 'hipthrust', 'preacher'].includes(id) ? .62 + .36 * Math.min(g, (N - 70) / N) : k0), k = k0;
    const X = (BIG[d.getDay()] || []).map(([id, n, w]) => ({ id, n, sets: [w, w, w * .94].map((v, j) => ({ w: Math.round(v * k / 2.5) * 2.5, r: 5 + ((i + j) % 2) })) }))
      .concat(t.x.map((x) => ({ id: x.id, n: x.n, sets: x.sets.map((q, j) => ({ w: Math.round((q.w * 1.25 * kOf(x.id)) / (q.w > 40 ? 2.5 : 1)) * (q.w > 40 ? 2.5 : 1), r: 8 + ((i * 3 + j) % 3) })) })));
    /* the week whose targets are photographed is a whole one, abs, calves and rear delts in it */
    if (full && i < 7) { X.forEach((e) => { while (e.sets.length < 4) e.sets.push(e.sets[0]); }); (EXTRA[d.getDay()] || []).forEach(([id, n, w]) => X.push({ id, n, sets: [1, 2, 3, 4].map(() => ({ w, r: 14 })) })); }
    wo.push({ id: 'y' + i, d: iso(d), s: st.getTime(), e: st.getTime() + (50 + (i % 6) * 6) * 60000, n: t.n, rt: t.rt, x: X });
  }
  return { wo };
}
/* five invented friends, one of them training now */
const pal = (i, n, ac, wk, goal, st, d, live) => ({ c: 'FRNDAA' + CODE[i] + 'A', n, at: NOW, s: { wk, goal, streak: st, d, ac, last: '2026-10-' + (wk ? 30 : 26), lv: live ? NOW - 26 * 60000 : 0, lx: live ? NOW + 36e5 : 0, w7: [6, 0, 5, 0, 0, 0, 0], mu: [], bg: [], wo30: d.replace(/[^1]/g, '').length, sets30: 210, pr30: 6, r7: [], v8: [] } });
const FR = { on: true, code: 'MEMEMEME', key: '0'.repeat(32), name: 'You', live: false, list: [
  pal(0, 'Maya', 330, 3, 4, 24, '110110111011011010110111011011', 1), pal(1, 'Jordan', 262, 2, 4, 18, '101101011011010110110101101101'), pal(2, 'Chris', 205, 3, 5, 22, '111011101110111011101110111011', 1),
  pal(3, 'Alex', 28, 2, 4, 9, '100110010110010110100110010110'), pal(4, 'Riley', 145, 1, 3, 5, '100100100010010010001001001001')] };
const CY = (() => { const d = {}, sx = {}; const run = (m, a, n) => { for (let i = 0; i < n; i++) d['2026-' + m + '-' + String(a + i).padStart(2, '0')] = i < 2 ? 2 : 1; };
  run('06', 27, 4); run('07', 25, 5); run('08', 22, 5); run('09', 19, 5); run('10', 17, 5);
  sx['2026-10-30'] = ['energy']; sx['2026-10-17'] = ['cramps']; sx['2026-09-19'] = ['cramps']; return { on: 1, cl: 28, pl: 5, d, sx }; })();
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await Promise.all(WHAT.map(async (w) => {
    const rec = Object.assign({}, ['home', 'targets', 'coach', 'trend', 'cal', 'friends'].includes(w) ? strong(new Date(...DAY(w)).getTime(), w === 'targets') : {}, w === 'plans' ? { focus: [] } : {}, w === 'cycle' ? { sex: 'f', cy: CY } : {});
    const p = await openApp({ mode: 'dark', skin: SKIN, dpr: DPR, rec, date: DAY(w) });
    const shot = async (n = w) => { await p.screenshot({ path: OUT + '/' + n + '.png' }); console.log('shot', n); }, wait = (ms) => p.waitForTimeout(ms);
    try {
      if (w === 'home') { await wait(1500); await shot(); }
      if (w === 'cal') { await p.go('cal'); await wait(2600); await shot(); }
      if (w === 'coach') { await p.click('#lfGo'); await wait(1200); await p.click('[aria-label="Log set 1"]'); await wait(2600); await p.evaluate(() => window.__go(21000)); await wait(1500); await shot(); }
      if (w === 'trend') { await p.go('lib'); await p.click('#lfTrendOpen'); await wait(700); await p.evaluate(() => { const b = [...document.querySelectorAll('.lf-sheet button')].find((x) => x.textContent.trim().startsWith('Going up')); if (b) b.click(); }); await wait(1300); await shot(); }
      if (w === 'plans') { await p.go('lib'); await wait(500); await p.evaluate(() => document.querySelector('#lfPlansOpen').click()); await wait(1500);
        /* the deck opens on Chest and Delts, with nobody's fit on it */
        await p.addStyleTag({ content: '.pl-mt b,.pl-lean{display:none!important}' }); await p.evaluate(() => { const d = document.querySelector('#plDeck'); d.prepend([...d.children].find((c) => c.querySelector('h3').textContent === 'Chest and Delts')); d.scrollLeft = 0; const c = document.querySelector('.pl-ct'), cut = () => { if (c.textContent.includes(' ·')) c.textContent = c.textContent.split(' ·')[0]; }; new MutationObserver(cut).observe(c, { childList: true, characterData: true, subtree: true }); cut(); }); await wait(900); await shot(); }
      if (w === 'cycle') { await p.go('cal'); await wait(800); await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Cycle'); b.click(); }); await wait(2200); await shot(); }
      if (w === 'friends') { await p.evaluate((f) => localStorage.setItem('lift.fr.v1', JSON.stringify(f)), FR); await p.reload(); await wait(1200); await p.go('fr'); await wait(2600); await shot(); }
      if (w === 'split') {
        await p.context().route('**/v1/ai/split', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ f: { days: 6, style: 'push pull legs', goal: 'growth' } }) }));
        await p.evaluate(() => localStorage.setItem('lift.ai.v2', '1')); await p.go('lib'); await wait(500); await p.evaluate(() => document.querySelector('#lfNewSplit').click()); await wait(900);
        await p.fill('#lfAiT', '6x day split - PPL for growth'); await wait(200); await shot('split-type'); await p.click('#lfAiGo'); await p.waitForSelector('.ai-wk'); await wait(1500); await shot('split'); }
    } catch (e) { console.log('MISS', w, e.message.split('\n')[0]); await shot(w + '-miss'); }
    await p.end();
  }));
})();
