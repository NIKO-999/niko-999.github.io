/* THE APP'S OWN SCREENS FOR THE APP STORE PHOTOS, in one look (SKIN=ember, or gold), over an invented record.
     OUT=raw node screens.js home,coach,trend ...     DPR=3 by default */
const fs = require('fs'), { openApp, seed } = require('../ads/app.js');
const NAME = 'Strength & Conditioning';
const WHAT = process.argv[2].split(','), OUT = process.env.OUT || 'raw', DPR = +process.env.DPR || 3, SKIN = process.env.SKIN || 'ember';
/* ONE DAY FOR EVERY PHOTO, on request ("make it so it matches up"): a Wednesday, Legs A, so today, the workout, the Watch, progress and the stickers all tell of the same session */
const DATE = [2026, 9, 28, 18, 40], NOW = new Date(...DATE).getTime(), CODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ'.replace(/[IO]/g, '');
/* a strong, invented year and a half: the website's own week with the three big lifts put in, every lift still climbing */
const BIG = { 1: [['squat', 'Barbell squat', 222]], 2: [['bench', 'Barbell bench press', 142]], 5: [['squat', 'Barbell squat', 212]], 6: [['bench', 'Barbell bench press', 132]] };
function strong(NOW, weeks = 80) {
  const by = {}, wo = [], N = weeks * 7, iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  seed().wo.forEach((w) => { const d = new Date(w.s).getDay(); if (!by[d]) by[d] = w; });
  for (let i = N; i >= 1; i--) {
    const d = new Date(NOW); d.setDate(d.getDate() - i); const t = by[d.getDay()]; if (!t || (i % 17 === 4 && i > 30)) continue;
    const st = new Date(d); st.setHours(6, 5 + (i % 5) * 6, 0, 0); const g = (N - i) / N, k0 = .62 + .36 * g + (i < 30 ? (30 - i) * .0022 : 0);
    /* a few lifts hold where they were, as they do */
    const kOf = (id) => (['cablat', 'seatrow', 'hipthrust', 'preacher'].includes(id) ? .62 + .36 * Math.min(g, (N - 70) / N) : id === 'hack' && i < 30 ? k0 + (30 - i) * .0016 : k0), k = k0;
    const X = (BIG[d.getDay()] || []).map(([id, n, w]) => ({ id, n, sets: [w, w, w * .94].map((v, j) => ({ w: Math.round(v * k / 2.5) * 2.5, r: 5 + ((i + j) % 2) })) }))
      .concat(t.x.map((x) => ({ id: x.id, n: x.n, sets: x.sets.map((q, j) => ({ w: Math.round((q.w * 1.25 * kOf(x.id)) / (q.w > 40 ? 2.5 : 1)) * (q.w > 40 ? 2.5 : 1), r: 8 + ((i * 3 + j) % 3) })) })));
    wo.push({ id: 'y' + i, d: iso(d), s: st.getTime(), e: st.getTime() + (50 + (i % 6) * 6) * 60000, n: t.n, rt: t.rt, x: X });
  }
  return { wo };
}
/* five invented friends, two training now, in tan and browns (Tan, Latte, Mocha, Clay, Espresso) on request, for this photo only: in the app everybody keeps the colour they chose */
const pal = (i, n, ac, wk, goal, st, d, live) => ({ c: 'FRNDAA' + CODE[i] + 'A', n, at: NOW, s: { wk, goal, streak: st, d, ac, last: '2026-10-' + (wk ? 28 : 25), lv: live ? NOW - 26 * 60000 : 0, lx: live ? NOW + 36e5 : 0, w7: [6, 0, 5, 0, 0, 0, 0], mu: [], bg: [], wo30: d.replace(/[^1]/g, '').length, sets30: 210, pr30: 6, r7: [], v8: [] } });
const FR = { on: true, code: 'MEMEMEME', key: '0'.repeat(32), name: 'You', live: false, list: [
  pal(0, 'Maya', 1010, 3, 4, 24, '110110111011011010110110110111', 1), pal(1, 'Jordan', 1015, 2, 4, 18, '101101011011010110110101101101'), pal(2, 'Chris', 1014, 3, 5, 22, '111011101110111011101110111110', 1),
  pal(3, 'Alex', 1011, 1, 4, 9, '100110010110010110100110010100'), pal(4, 'Riley', 1013, 1, 3, 5, '100100100010010010001001001010')] };
const CY = (() => { const d = {}, sx = {}; const run = (m, a, n) => { for (let i = 0; i < n; i++) d['2026-' + m + '-' + String(a + i).padStart(2, '0')] = i < 2 ? 2 : 1; };
  run('06', 27, 4); run('07', 25, 5); run('08', 22, 5); run('09', 19, 5); run('10', 17, 5);
  sx['2026-10-28'] = ['energy']; sx['2026-10-17'] = ['cramps']; sx['2026-09-19'] = ['cramps']; return { on: 1, cl: 28, pl: 5, d, sx }; })();
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await Promise.all(WHAT.map(async (w) => {
    const rec = Object.assign({}, ['home', 'targets', 'coach', 'trend', 'cal', 'friends', 'swap', 'max', 'easy', 'pair', 'day', 'freeze', 'cardio', 'class', 'goals', 'share', 'paste', 'rest'].includes(w) ? strong(NOW) : {}, w === 'plans' ? { focus: [] } : {},  w === 'cycle' ? { sex: 'f', cy: CY } : {});
    if (w === 'easy') rec.ft = Object.fromEntries(rec.wo.slice(-3).map((x) => [x.id, ['fast']]));
    const p = await openApp({ mode: 'dark', skin: SKIN, dpr: DPR, rec, date: DATE });
    /* the session is called what the owner asked for, wherever today's is named; the split a sentence builds keeps its own Legs A */
    const call = () => p.evaluate((n) => { const k = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (k.nextNode()) if (k.currentNode.data.trim() === 'Legs A') k.currentNode.data = n; document.querySelectorAll('input').forEach((e) => { if (e.value === 'Legs A') { e.value = n; /* the app cuts a name this long here: set a little smaller so it reads whole */ e.style.setProperty('font-size', '14px', 'important'); e.style.setProperty('letter-spacing', '-.35px', 'important'); e.dispatchEvent(new Event('input', { bubbles: true })); } }); }, NAME);
    const shot = async (n = w) => { if (w === 'home' || w === 'coach') await call(); await p.screenshot({ path: OUT + '/' + n + '.png' }); console.log('shot', n); }, wait = (ms) => p.waitForTimeout(ms);
    try {
      if (w === 'home') { await wait(1500); await shot(); }
      /* the five the Samsung ads are about, none of them in the App Store's own ten */
      const more = async (n, what) => { await p.evaluate((n) => { const c = [...document.querySelectorAll('.lf-ex')].find((x) => x.textContent.includes(n)); (c.querySelector('[aria-haspopup]') || [...c.querySelectorAll('button')].find((b) => /option|menu|more/i.test(b.getAttribute('aria-label') || ''))).click(); }, n); await wait(500); await p.click('[role="menuitem"][aria-label="' + what + '"]'); await wait(1500); };
      const tick = (n, k) => p.evaluate((n) => { const c = [...document.querySelectorAll('.lf-ex')].find((x) => x.textContent.includes(n)); if (!c.querySelector('[aria-label^="Log set"]')) (c.querySelector('.lf-ex-h button,.lf-ex-hd,h3') || c).click(); }, n).then(() => wait(700)).then(() => p.evaluate(([n, k]) => { const c = [...document.querySelectorAll('.lf-ex')].find((x) => x.textContent.includes(n)); c.querySelector('[aria-label="Log set ' + k + '"]').click(); }, [n, k])).then(() => wait(900));
      if (w === 'easy') { await wait(900); await shot('easy-home'); await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /easier week/i.test(x.textContent) && x.offsetParent); b.click(); }); await wait(1000); await shot(); }
      if (w === 'max' || w === 'swap') { await p.click('#lfGo'); await wait(1200); await more(w === 'max' ? 'Hack squat' : 'Leg press', w === 'max' ? 'Exercise info' : 'Swap exercise'); if (w === 'swap') { await p.evaluate(() => [...document.querySelectorAll('.lf-sheet button')].filter((b) => b.textContent.trim() === 'Legs' && b.offsetParent).pop().click()); await wait(900); } await shot(); }
      if (w === 'pair') { await p.click('#lfGo'); await wait(1200); await tick('Hack squat', 1); await tick('Leg extensions', 1); await tick('Hack squat', 2); await wait(2500); await shot(); }
      if (w === 'day') { await p.context().route('**/v1/ai/split', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ f: { minutes: 20, kit: 'dumbbells', muscles: ['chest', 'shoulders'] } }) }));
        await p.evaluate(() => localStorage.setItem('lift.ai.v2', '1')); await p.go('lib'); await wait(500); await p.click('#lfPasteOpen'); await wait(900); await p.fill('#lfAiT', '20 min, dumbbells, chest and shoulders'); await wait(200); await shot('day-type'); await p.click('#lfAiGo'); await wait(2500); await shot(); }
      /* and the five that took their places: "Show different features than what we're showing here" */
      const seen = (sel, t) => p.evaluate(([q, t]) => { const b = [...document.querySelectorAll(q)].filter((x) => x.offsetParent && new RegExp(t, 'i').test((x.getAttribute('aria-label') || '') + ' ' + x.textContent.trim())).pop(); if (!b) throw new Error('no ' + t); b.click(); }, [sel, t]).then(() => wait(1000));
      const quiet = () => p.addStyleTag({ content: '.lf-toast{display:none!important}' });
      if (w === 'freeze') { await quiet(); await p.go('cal'); await wait(600); await seen('button', 'freezes? ready'); await seen('button', 'This week'); await wait(1500); await shot(); }
      if (w === 'rest') { await p.click('#lfGo'); await wait(1200); await tick('Hack squat', 1); await p.evaluate(() => window.__go(277000)); await wait(1800); await call(); await shot(); console.log(await p.evaluate(() => { const r = document.querySelector('.lf-rs-l').closest('div[class*="lf-rest"],#lfRest,.lf-rs') || document.querySelector('.lf-rs-l').parentElement.parentElement; const b = r.getBoundingClientRect(); return r.className + r.id + [b.x, b.y, b.width, b.height].map(Math.round); })); }
      if (w === 'cardio') { await seen('button', '^ ?Log cardio$'); await shot(); }
      if (w === 'class') { await p.go('lib'); await wait(500); await p.click('#lfActOpen'); await wait(1300); await shot(); }
      if (w === 'goals') { await p.go('lib'); await wait(500); await p.click('#lfTgCard'); await wait(1200); for (const n of ['Low', 'Standard']) { await p.evaluate((n) => [...document.querySelectorAll('.lf-sheet button')].filter((b) => b.offsetParent && b.textContent.trim() === n)[0].click(), n); await wait(600); }
        await p.evaluate(() => { [...document.querySelectorAll('.lf-sheet *')].filter((x) => x.scrollHeight > x.clientHeight + 60 && /auto|scroll/.test(getComputedStyle(x).overflowY)).pop().scrollTop = 330; }); await wait(500); await shot(); }
      if (w === 'paste') { await quiet(); await p.go('lib'); await wait(500); await p.click('#lfPasteOpen'); await wait(800); await seen('button', '^ ?Paste$'); await p.fill('#lfPaT', 'Upper today\nBench press 4x8\nBarbell row 4x8\nIncline dumbbell press 3x10\nLat pulldown 3x12'); await wait(300); await p.evaluate(() => { document.activeElement.blur(); const t = document.querySelector('#lfPaT'); t.style.height = t.scrollHeight + 4 + 'px'; t.scrollTop = 0; }); await wait(300); console.log(await p.evaluate(() => { const r = document.querySelector('#lfPaT').getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join(); })); await wait(300); await shot('paste-in');
        await p.click('#lfPaGo'); await wait(1500); await p.go('home'); await wait(900); await shot('paste-home'); await p.click('#lfGo'); await wait(1500); await shot(); }
      if (w === 'share') { await p.click('#lfGo'); await wait(1200); for (const n of ['Hack squat', 'Leg extensions', 'Romanian deadlift']) for (const k of [1, 2]) await tick(n, k); await p.evaluate(() => window.__go(48 * 60000)); await seen('button', '^ ?Finish'); await seen('button', '^ ?Finish$'); await wait(1500); for (let i = 0; i < 4; i++) { await seen('button', '^ ?(Nice|Next)$').catch(() => {}); await wait(900); } await shot('share-sum'); await seen('button', '^ ?Share'); await wait(1500); await seen('button', 'Photos'); await wait(2500); await shot(); }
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
