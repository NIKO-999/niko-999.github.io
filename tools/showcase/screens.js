/* THE SCREENS THE APP STORE SET DOES NOT HAVE, off the real app over the same invented record (../appstore/screens.js has the rest).
     OUT=raw node screens.js friend,cards,mythics,photos,describe */
const fs = require('fs'), path = require('path'), { openApp, seed } = require('../ads/app.js');
const WHAT = process.argv[2].split(','), OUT = process.env.OUT || 'raw', DPR = +process.env.DPR || 3, DATE = [2026, 9, 28, 18, 40], NOW = new Date(...DATE).getTime();
/* the record, the friends and the cycle are the App Store set's own, read out of it so there is one copy */
const SRC = fs.readFileSync(path.join(__dirname, '../appstore/screens.js'), 'utf8'), CODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const { strong, FR } = new Function('seed', 'NOW', 'CODE', SRC.slice(SRC.indexOf('const BIG'), SRC.indexOf('(async () => {\n  fs.mkdirSync')) + ';return {strong,FR}')(seed, NOW, CODE);
/* shades of orange on this page, on request ("different type of shades of orange"), all off the app's own bar of hues; the App Store set keeps its tans */
FR.list.forEach((f, i) => { f.s.vol30 = [186400, 141200, 203800, 96500, 71300][i]; f.s.ac = [17, 37, 10, 30, 23][i]; });
/* the one sentence, on request ("just do push-pull legs 6 days a week, full growth"), and what the reader takes from it. The week that comes back is built by the app itself, never here */
const SAY = 'Push pull legs, 6 days a week, full growth.', FACTS = { days: 6, style: 'push pull legs', goal: 'growth', kit: 'gym' };
/* the app keeps itself to itself: what draws the photos is let out by adding a line to its own page on the way in */
async function inside(p, names, edit = (t) => t) {
  let t = fs.readFileSync(path.join(__dirname, '../../lift/index.html'), 'utf8'); t = edit(t); const i = t.lastIndexOf('})();'); t = t.slice(0, i) + 'window.__tk = { ' + names + ' };' + t.slice(i);
  await p.route(/\/lift\/(index\.html)?(\?.*)?$/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: t }));
  await p.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); });
  await p.goto(p.url().split('?')[0] + '?tk'); await p.waitForTimeout(1500);
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await Promise.all(WHAT.map(async (w) => {
    const rec = Object.assign({}, w === 'describe' ? {} : strong(NOW));
    const p = await openApp({ mode: 'dark', skin: 'ember', dpr: DPR, rec, date: DATE }), wait = (ms) => p.waitForTimeout(ms), shot = async (n = w) => { await p.screenshot({ path: OUT + '/' + n + '.png' }); console.log('shot', n); };
    /* one card off a screen: the nearest thing round the words that has corners of its own, photographed where it stands */
    const cut = async (name, root, words, least = 250) => { const r = await p.evaluate(([root, words, least]) => { const h = [...(document.querySelector(root) || document).querySelectorAll('*')].filter((e) => e.offsetParent && !e.children.length && e.textContent.trim().startsWith(words)).pop(); let e = h; while (e && !(parseFloat(getComputedStyle(e).borderTopLeftRadius) > 11 && e.offsetWidth > least)) e = e.parentElement; if (!e) return null; const q = e.getBoundingClientRect(); return [q.x, q.y, q.width, q.height, parseFloat(getComputedStyle(e).borderTopLeftRadius)]; }, [root, words, least]);
      if (!r) return console.log('no card', name); await p.screenshot({ path: OUT + '/card-' + name + '.png', clip: { x: r[0], y: r[1], width: r[2], height: r[3] } }); console.log('card', name, r.map(Math.round).join(' ')); };
    const tap = (t, sel = 'button') => p.evaluate(([t, sel]) => { const b = [...document.querySelectorAll(sel)].filter((x) => x.offsetParent && x.textContent.trim().startsWith(t)).pop(); if (!b) return 'no ' + t; b.click(); }, [t, sel]).then((r) => r && console.log(w, r));
    try {
      if (w === 'friend') { await p.evaluate((f) => { localStorage.setItem('lift.fr.v1', JSON.stringify(f)); localStorage.setItem('lift.accent.v1', '29'); }, FR); await p.reload(); await wait(1200); await p.go('fr'); await wait(2600); await shot('friends'); await cut('ring', 'body', 'weekly goal', 300); await p.evaluate(() => document.querySelector('#frBoard .fr-row .fr-open').click()); await wait(2200); await shot(); }
      if (w === 'cards') { await wait(500); await cut('streak', 'body', '79-week', 300); await p.click('#lfGo'); await wait(1200); await p.click('[aria-label="Log set 1"]'); await wait(2600); await cut('set', 'body', 'Hack squat', 300); }
      /* the Mythic shelf with a good few of them won, so it is lit and not a page of grey: the dates are made up like the rest of the record, the shelf is the app's */
      if (w === 'mythics') { const { sq11, ...got } = require('./won.js'); await inside(p, 'lfBadges', (t) => { if (t.split('function lfBadges() {').length !== 2) throw new Error('lfBadges has moved'); return t.replace('function lfBadges() {', 'function lfBadges() { var L = lfBadges0(), G = ' + JSON.stringify(got) + '; L.forEach(function (x) { if (G[x.b.id]) x.d = G[x.b.id]; }); return L; }\nfunction lfBadges0() {'); });
        await p.go('you'); await wait(900); await tap('Badges', 'button,[role=button]'); await wait(2500); await tap('Clear new', 'button,[role=button]'); await wait(600); await p.evaluate(() => { const h = [...document.querySelectorAll('.lf-sheet *')].filter((e) => !e.children.length && e.textContent.trim().toLowerCase() === 'mythic').pop(); h.scrollIntoView({ block: 'start' }); }); await wait(700); /* down to the lifters: the dragon and the galaxy over them were taken off the page on request */ await p.evaluate(() => { const L = [...document.querySelectorAll('.lf-sheet *')].filter((e) => !e.children.length), top = L.filter((e) => e.textContent.trim().toLowerCase() === 'mythic').pop().getBoundingClientRect().bottom, t = L.filter((e) => /^Flat Bench 120/.test(e.textContent.trim())).pop(); let c = t; while (c.parentElement.children.length < 6) c = c.parentElement; let s = c; while (s && !(s.scrollHeight > s.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement; s.scrollTop += c.getBoundingClientRect().top - top + 12; }); await wait(4500); await shot(); }
      if (w === 'describe') {
        await p.context().route('**/v1/ai/split', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ f: FACTS }) }));
        await p.evaluate(() => localStorage.setItem('lift.ai.v2', '1')); await p.go('lib'); await wait(500); await p.evaluate(() => document.querySelector('#lfNewSplit').click()); await wait(900); await shot('describe-0');
        await p.fill('#lfAiT', SAY); await wait(200); await shot('describe-1'); await p.click('#lfAiGo'); await p.waitForSelector('.ai-wk'); await wait(1500); await shot('describe-2');
        const said = await p.evaluate(() => ({ pills: [...document.querySelectorAll('.ai-p > *')].map((e) => e.textContent), days: [...document.querySelectorAll('.ai-wk .ai-d')].map((e) => ({ n: e.querySelector('b').textContent, m: e.querySelector('em').textContent, d: e.querySelector('u').textContent, off: e.classList.contains('ai-off') })), notes: [...document.querySelectorAll('.ai-n, .ai-note, .lf-sheet p')].map((e) => e.textContent) })); fs.writeFileSync(OUT + '/describe.json', JSON.stringify({ say: SAY, ...said }, null, 1)); console.log(JSON.stringify(said));
        
        /* what is in each day, opened one at a time as a thumb would: the scene on the page opens a day too */
        const in_ = []; for (let k = 0; k < said.days.length; k++) { if (said.days[k].off) continue; const press = () => p.evaluate((k) => document.querySelectorAll('.ai-wk .ai-d')[k].querySelector('.ai-dh').click(), k); await press(); await p.evaluate(() => document.querySelectorAll('.lf-sheet *').forEach((e) => { if (e.scrollTop) e.scrollTop = 0; })); await wait(800); if (k < 3) await shot('describe-day-' + k); in_.push(await p.evaluate((k) => { const d = document.querySelectorAll('.ai-wk .ai-d')[k]; return { n: d.querySelector('b').textContent, t: d.innerText.split('\n').map((x) => x.trim()).filter(Boolean) }; }, k)); await press(); await wait(450); } fs.writeFileSync(OUT + '/describe-days.json', JSON.stringify(in_, null, 1)); console.log(JSON.stringify(in_)); }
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
