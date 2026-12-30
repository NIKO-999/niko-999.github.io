/* THE APP IN THE RACE FILM, filmed being used at 390 x 844: node app.js friends|you|chris <out folder>
   friends: the Friends tab, whole, and its ring alone (what the track turns into).
   you, chris: two phones training together. A set ticked on one is the other one's turn, by the app's own pairing; only the server between them is answered here. */
const fs = require('fs'), path = require('path'), { openApp, seed } = require('../../ads/app.js');
const [, , WHAT, OUT] = process.argv, FPS = 30, DATE = [2026, 9, 30, 18, 40], NOW = new Date(...DATE).getTime(), ROOT = path.join(__dirname, '../../..');
/* everybody's goal is five, so who is ahead is plain. The same fifths as scene.py's lanes, and each week's bars add up to its number */
/* the owner's rule for anything shown: the workout is always called this, whole and not cut off */
const NAME = 'Strength & Conditioning';
const COL = { Maya: 331, Chris: 152, Jordan: 206, Riley: 50 };
const friend = (i, n, week, live) => { const wk = week.replace(/0/g, '').length; return { c: 'FRNDAA' + 'ABCD'[i] + 'A', n, at: NOW, s: { wk, goal: 5, streak: 12 - i * 2, d: '1101101101101101011010110'.slice(0, 25) + week, ac: COL[n] || 17, last: '2026-10-' + (26 + week.lastIndexOf('1')), lv: live ? NOW - 9 * 60000 : 0, lx: live ? NOW + 36e5 : 0, w7: [0, 0, 0, 0, 0, 0, 0], mu: [], bg: [], wo30: 18, sets30: 210, pr30: 6, r7: [], v8: [] } }; };
const LIST = [friend(0, 'Maya', '11111'), friend(1, 'Chris', '11110', 1), friend(2, 'Jordan', '10110'), friend(3, 'Riley', '01000')];
const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const mine = seed().wo.filter((w) => w.d < '2026-10-26'), wk = ['2026-10-26', '2026-10-28'].map((d, i) => { const s = new Date(d + 'T06:10:00').getTime(); return Object.assign({}, mine[mine.length - 1 - i], { id: 'wk' + i, d, s, e: s + 33e5 }); });
/* what they are both doing: the same two exercises, three sets each */
const EX = [['bench', 'Barbell bench press', 3], ['ohp', 'Barbell overhead press', 3]];
const fr = (code, name, list) => ({ on: true, code, key: '0'.repeat(32), name, live: false, list });
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const two = WHAT !== 'friends', him = WHAT === 'chris';
  const last = { id: 'last', d: '2026-10-23', s: NOW - 7 * 864e5, e: NOW - 7 * 864e5 + 33e5, n: NAME, x: EX.map(([id, n, k]) => ({ id, n, sets: Array.from({ length: k }, () => ({ w: id === 'ohp' ? 50 : him ? 90 : 80, r: 8 })) })) };
  const p = await openApp({ mode: 'dark', skin: him ? 'green' : 'ember', dpr: +process.env.DPR || 3, date: DATE, clock: two, rec: { goal: 5, wo: two ? [last] : mine.concat(wk) } });
  await p.setViewportSize({ width: 390, height: 844 });
  /* the other one's phone, as the server tells it */
  const rec = { lv: NOW - 9 * 60000, lx: NOW + 36e5, cur: { n: NAME, x: EX.map(([id, n, k], i) => ({ n, d: [], l: k, c: i ? 0 : 1 })) } };
  await p.context().route('https://sched.nikorapullin.workers.dev/v1/live/*', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(rec) }));
  await p.route(/\/lift\/(index\.html)?$/, (r) => { let t = fs.readFileSync(ROOT + '/lift/index.html', 'utf8'); const i = t.lastIndexOf('})();'); r.fulfill({ contentType: 'text/html', body: t.slice(0, i) + 'window.__h={frJoin,lfTwPoll,lfBnNext,FRS,EXERCISES,get act(){return act}};' + t.slice(i) }); });
  const other = him ? friend(3, 'Sam', '10100', 1) : LIST[1];
  await p.evaluate(([f, ac]) => { localStorage.setItem('lift.fr.v1', JSON.stringify(f)); localStorage.setItem('lift.accent.v1', String(ac)); }, [two ? fr('MEMEMEME', him ? 'Chris' : 'You', [other]) : fr('MEMEMEME', 'You', LIST), him ? 152 : 17]);
  /* the app's own service worker would answer before we could */
  await p.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); });
  await p.reload(); await p.waitForTimeout(1200);
  if (!two) {
    await p.go('fr'); await p.waitForTimeout(3000); await p.screenshot({ path: OUT + '/friends.png' });
    const at = await p.evaluate(() => { const r = document.querySelector('#frRings .fr-rg-w > svg').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, k: r.width / 150, rows: [...document.querySelectorAll('.fr-row')].map((e) => e.innerText.replace(/\n+/g, ' ') + ' bars ' + e.querySelectorAll('.fr-strip i.is-on').length), legend: [...document.querySelectorAll('.fr-lg-r')].map((e) => e.innerText.replace(/\n+/g, ' ')) }; });
    await p.addStyleTag({ content: 'body *{visibility:hidden!important}#frRings .fr-rg-a,#frRings .fr-rg-p,#frRings .fr-rg-h{visibility:visible!important}html,body{background:#000!important}' }); await p.waitForTimeout(200); await p.screenshot({ path: OUT + '/ring.png' });
    fs.writeFileSync(OUT + '/ring.json', JSON.stringify(at)); console.log(JSON.stringify(at)); return p.end();
  }
  console.log(await p.evaluate(() => window.__h.EXERCISES.filter((e) => /bench press|overhead press/i.test(e.n)).map((e) => e.id + ':' + e.n).join(', ')));
  await p.evaluate(([f, r]) => window.__h.frJoin(f, r, null), [other, rec]); await p.waitForTimeout(2500); await p.evaluate(() => window.__h.lfTwPoll()); await p.waitForTimeout(4500);
  await p.evaluate(() => { const seen = new Map(); let t = 0; window.STEP = (ms) => { window.__run(ms); t += ms; document.getAnimations().forEach((a) => { if (!seen.has(a)) { seen.set(a, t - ms * .5); a.pause(); } const e = a.effect && a.effect.getComputedTiming(), at = t - seen.get(a); if (e && e.endTime !== Infinity && at >= e.endTime) a.finish(); else a.currentTime = at; }); }; });
  await p.addStyleTag({ content: '.lf-ss-name{font-size:14px!important;letter-spacing:-.35px!important}' }); const nm = await p.evaluate(() => { const e = document.querySelector('.lf-ss-name'); return [e.value, e.scrollWidth, e.clientWidth]; }); if (nm[0] !== NAME || nm[1] > nm[2]) throw new Error('the name does not fit: ' + nm);
  /* whose set, second by second: you, him, you, him */
  const T = { me: [.7, 3.7], him: [2.2, 5.2] }, press = him ? T.him : T.me, told = him ? T.me : T.him; let a = 0, b = 0, c = 0; const taps = [], N = Math.round((+process.env.LEN || 7.2) * FPS);
  for (let i = 0; i < N; i++) {
    const t = i / FPS;
    if (a < press.length && t >= press[a]) { const xy = await p.evaluate((n) => { const e = document.querySelector('[aria-label="Log set ' + n + '"]'); if (!e) return null; const r = e.getBoundingClientRect(); e.click(); return [r.x + r.width / 2, r.y + r.height / 2]; }, a + 1); taps.push({ f: i, at: xy }); a++; }
    if (b < told.length && t >= told[b] + .12) { rec.cur.x[0].d.push([him ? 80 : 90, 8, 0]); rec.cur.x[0].l--; b++; await p.evaluate(() => window.__h.lfTwPoll()); await p.waitForTimeout(250); }
    /* a real set takes a minute; here the banner steps aside before the next one, by the app's own way out */
    if (c < told.length && t >= told[c] + 1.25) { c++; await p.evaluate(() => window.__h.lfBnNext()); }
    await p.evaluate((ms) => window.STEP(ms), 1000 / FPS); if (!process.env.ST || process.env.ST.split(',').includes(String(i))) await p.screenshot({ path: OUT + '/' + String(i).padStart(3, '0') + '.jpg', type: 'jpeg', quality: 93 });
  }
  fs.writeFileSync(OUT + '/taps.json', JSON.stringify(taps)); console.log(WHAT, N, JSON.stringify(taps)); await p.end();
})();
