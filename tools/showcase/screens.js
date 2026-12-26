/* THE SCREENS THE APP STORE SET DOES NOT HAVE, off the real app over the same invented record (../appstore/screens.js has the rest).
     OUT=raw node screens.js friend,graph,badges,cyclelog,plan,month,photos,describe */
const fs = require('fs'), path = require('path'), { openApp, seed } = require('../ads/app.js');
const WHAT = process.argv[2].split(','), OUT = process.env.OUT || 'raw', DPR = +process.env.DPR || 3, DATE = [2026, 9, 28, 18, 40], NOW = new Date(...DATE).getTime();
/* the record, the friends and the cycle are the App Store set's own, read out of it so there is one copy */
const SRC = fs.readFileSync(path.join(__dirname, '../appstore/screens.js'), 'utf8'), CODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const { strong, FR, CY } = new Function('seed', 'NOW', 'CODE', SRC.slice(SRC.indexOf('const BIG'), SRC.indexOf('(async () => {\n  fs.mkdirSync')) + ';return {strong,FR,CY}')(seed, NOW, CODE);
FR.list.forEach((f, i) => { f.s.vol30 = [186400, 141200, 203800, 96500, 71300][i]; });
/* the one sentence, on request ("just do push-pull legs 6 days a week, full growth"), and what the reader takes from it. The week that comes back is built by the app itself, never here */
const SAY = 'Push pull legs, 6 days a week, full growth.', FACTS = { days: 6, style: 'push pull legs', goal: 'growth', kit: 'gym' };
/* the app keeps itself to itself: what draws the photos is let out by adding a line to its own page on the way in */
async function inside(p, names) {
  let t = fs.readFileSync(path.join(__dirname, '../../lift/index.html'), 'utf8'); const i = t.lastIndexOf('})();'); t = t.slice(0, i) + 'window.__tk = { ' + names + ' };' + t.slice(i);
  await p.route(/\/lift\/(index\.html)?(\?.*)?$/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: t }));
  await p.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); });
  await p.goto(p.url().split('?')[0] + '?tk'); await p.waitForTimeout(1500);
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await Promise.all(WHAT.map(async (w) => {
    const rec = Object.assign({}, w === 'plan' || w === 'describe' ? {} : strong(NOW), w === 'plan' ? { focus: [] } : {}, w === 'cyclelog' ? { sex: 'f', cy: CY } : {});
    const p = await openApp({ mode: 'dark', skin: 'ember', dpr: DPR, rec, date: DATE }), wait = (ms) => p.waitForTimeout(ms), shot = async (n = w) => { await p.screenshot({ path: OUT + '/' + n + '.png' }); console.log('shot', n); };
    const tap = (t, sel = 'button') => p.evaluate(([t, sel]) => { const b = [...document.querySelectorAll(sel)].filter((x) => x.offsetParent && x.textContent.trim().startsWith(t)).pop(); if (!b) return 'no ' + t; b.click(); }, [t, sel]).then((r) => r && console.log(w, r));
    try {
      if (w === 'friend') { await p.evaluate((f) => localStorage.setItem('lift.fr.v1', JSON.stringify(f)), FR); await p.reload(); await wait(1200); await p.go('fr'); await wait(1500); await p.evaluate(() => document.querySelector('#frBoard .fr-row .fr-open').click()); await wait(2200); await shot(); }
      if (w === 'graph') { await p.go('lib'); await p.click('#lfTrendOpen'); await wait(700); await tap('Going up'); await wait(900); await tap('Hack squat', '.lf-sheet button,.lf-sheet [role=button]'); await wait(1600); await shot(); }
      /* what a freeze is */
      if (w === 'freeze') { await p.go('cal'); await wait(1200); await p.evaluate(() => [...document.querySelectorAll('button')].find((b) => /freezes ready/.test(b.getAttribute('aria-label') || '')).click()); await wait(1600); await shot(); }
      if (w === 'badges') { await p.go('you'); await wait(900); await shot('you'); await tap('Badges', 'button,[role=button]'); await wait(2500); await shot();
        for (const [n, t] of [['badges-l', 'Legendary'], ['badges-m', 'Mythic']]) { await p.evaluate((t) => { const h = [...document.querySelectorAll('.lf-sheet *')].filter((e) => !e.children.length && e.textContent.trim().toLowerCase() === t.toLowerCase()).pop(); if (h) h.scrollIntoView({ block: 'start' }); }, t); await wait(3500); await shot(n); } }
      if (w === 'cyclelog') { await p.go('cal'); await wait(800); await tap('Cycle'); await wait(1200); await tap('Log symptoms'); await wait(1500); await shot(); }
      if (w === 'plan') { await p.go('lib'); await wait(500); await p.evaluate(() => document.querySelector('#lfPlansOpen').click()); await wait(1500); await p.evaluate(() => { const c = [...document.querySelectorAll('#plDeck > *')].find((c) => c.querySelector('h3').textContent === 'Chest and Delts'); [...c.querySelectorAll('button')].find((b) => /details/i.test(b.textContent)).click(); }); await wait(1600); await shot(); }
      if (w === 'describe') {
        await p.context().route('**/v1/ai/split', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ f: FACTS }) }));
        await p.evaluate(() => localStorage.setItem('lift.ai.v2', '1')); await p.go('lib'); await wait(500); await p.evaluate(() => document.querySelector('#lfNewSplit').click()); await wait(900); await shot('describe-0');
        await p.fill('#lfAiT', SAY); await wait(200); await shot('describe-1'); await p.click('#lfAiGo'); await p.waitForSelector('.ai-wk'); await wait(1500); await shot('describe-2');
        const said = await p.evaluate(() => ({ pills: [...document.querySelectorAll('.ai-p > *')].map((e) => e.textContent), days: [...document.querySelectorAll('.ai-wk .ai-d')].map((e) => ({ n: e.querySelector('b').textContent, m: e.querySelector('em').textContent, d: e.querySelector('u').textContent, off: e.classList.contains('ai-off') })), notes: [...document.querySelectorAll('.ai-n, .ai-note, .lf-sheet p')].map((e) => e.textContent) })); fs.writeFileSync(OUT + '/describe.json', JSON.stringify({ say: SAY, ...said }, null, 1)); console.log(JSON.stringify(said));
        await p.click('.ai-wk .ai-dh'); await wait(900); await shot('describe-3'); }
      if (w === 'month') { await inside(p, 'lfMonthSheet'); await p.evaluate(() => window.__tk.lfMonthSheet(new Date(2026, 8, 1))); const K = await p.evaluate(() => document.querySelector('.lf-mw canvas').dataset.plan.split(',')); for (const n of ['track', 'pr']) { await p.waitForFunction((i) => document.querySelector('.lf-mw canvas').dataset.slide === String(i), K.indexOf(n), { timeout: 40000 }); await wait(2200); await shot('month-' + n); } }
      /* a medal, turned in the light by the app itself. app.js shuts any medal that comes up, so its press on the cross is swallowed here */
      if (w === 'medal') { await p.go('you'); await wait(700); await tap('Badges', 'button,[role=button]'); await wait(1500); await p.evaluate(() => document.addEventListener('click', (e) => { if (e.target.closest('.lf-cv-x')) e.stopImmediatePropagation(); }, true));
        console.log(await p.evaluate((n) => { const h = [...document.querySelectorAll('.lf-sheet *')].filter((e) => !e.children.length && e.textContent.trim() === n).pop(); if (!h) return 'no medal'; let b = h; while (b && !(b.querySelector && b.querySelector('button'))) b = b.parentElement; (h.closest('button') || b.querySelector('button')).click(); return !!document.querySelector('.lf-cv'); }, process.env.MEDAL || 'Stormcaller')); await wait(4500); await shot('medal'); }
      if (w === 'photos') { await inside(p, 'S, lfCardWorkout, lfPhDraw, lfPhTex, lfPhWorkout, LF_PH, EXERCISES, lfWrapData, lfWrapDraw');
        const L = await p.evaluate(async () => { const k = window.__tk, sets = (w, r) => r.map((x) => ({ w, r: x })), s = new Date(2026, 9, 28, 17, 42).getTime(); await document.fonts.ready; await k.lfPhTex();
          const w = { id: 'stk', d: '2026-10-28', s, e: s + 52 * 60000, n: 'Strength & Conditioning', rt: 'p-mon', x: [{ id: 'hack', n: 'Hack squat', sets: sets(150, [9, 10, 10]) }, { id: 'legpress', n: 'Leg press', sets: sets(260, [10, 10, 9]) }, { id: 'legext', n: 'Leg extensions', sets: sets(77.5, [12, 12, 11]) }, { id: 'rdl', n: 'Romanian deadlift', sets: sets(155, [9, 10, 8]) }, { id: 'seatcurl', n: 'Seated leg curls', sets: sets(70, [11, 10, 10]) }, { id: 'hackcalf', n: 'Linear hack calf raises', sets: sets(105, [12, 11, 10]) }] };
          k.S.wo.push(w); let c; try { c = k.lfCardWorkout(w, [{ id: 'hack', n: 'Hack squat', w: 150, r: 10 }]); } catch (e) { c = k.lfCardWorkout(w, []); } const D = k.lfPhWorkout(w, c), o = {};
          for (const n of k.LF_PH) { const cv = document.createElement('canvas'); k.lfPhDraw(n, D, cv); await new Promise((z) => setTimeout(z, 120)); k.lfPhDraw(n, D, cv); o[n] = cv.toDataURL(); }
          o._ = JSON.stringify([k.EXERCISES.length, D]); return o; });
        console.log(L._.slice(0, 500)); delete L._; fs.mkdirSync(OUT + '/photo', { recursive: true }); for (const n in L) fs.writeFileSync(OUT + '/photo/' + n.toLowerCase() + '.png', Buffer.from(L[n].split(',')[1], 'base64')); console.log('photos', Object.keys(L).length); }
    } catch (e) { console.log('MISS', w, e.message.split('\n')[0]); await shot(w + '-miss').catch(() => {}); }
    await p.end();
  }));
})();
