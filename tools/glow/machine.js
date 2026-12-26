/* THE SAME LIFT ON ANOTHER MACHINE, off the real app: it is made by pressing it, given a past of its own, and photographed a set at a time.   OUT=raw node machine.js */
const fs = require('fs'), path = require('path'), { openApp, seed } = require('../ads/app.js'), OUT = process.env.OUT || 'raw', D = [2026, 9, 28, 18, 40], NOW = new Date(...D).getTime();
const S = fs.readFileSync(path.join(__dirname, '../appstore/screens.js'), 'utf8'), { strong } = new Function('seed', 'NOW', 'CODE', S.slice(S.indexOf('const BIG'), S.indexOf('(async () => {\n  fs.mkdirSync')) + ';return {strong}')(seed, NOW, 'ABCDEFGHJKLMNPQRSTUVWXYZ');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const p = await openApp({ mode: 'dark', skin: 'ember', dpr: 3, rec: strong(NOW), date: D }), wait = (m) => p.waitForTimeout(m);
  const other = async () => { await p.evaluate(() => document.querySelector('.lf-ex.is-live .lf-more').click()); await wait(700); await p.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent).find((b) => /Different machine|^\s*Machine\s*$/.test(b.getAttribute('aria-label') || b.textContent)).click()); await wait(700); await p.screenshot({ path: OUT + '/machine-sheet.png' }); await p.evaluate(() => [...document.querySelectorAll('.lf-mc .lf-li')][1].click()); await wait(900); };
  await p.click('#lfGo'); await wait(1500);
  console.log(await p.evaluate(() => [...document.querySelectorAll('.lf-ex.is-live button')].map((b) => b.className + '|' + b.getAttribute('aria-label')).slice(0, 8).join('\n')));
  await other();
  const made = await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('lift.v1')), e = d.ex[d.ex.length - 1]; const past = d.wo.filter((w) => w.x.some((x) => x.n === 'Romanian deadlift')).slice(-3); past.forEach((w, i) => w.x.unshift({ id: e.id, n: e.n, sets: [{ w: 115 + i * 2.5, r: 10 }, { w: 115 + i * 2.5, r: 9 }, { w: 115 + i * 2.5, r: 9 }] })); localStorage.setItem('lift.v1', JSON.stringify(d)); localStorage.removeItem('lift.active.v1'); return [e, past.map((w) => w.d)]; });
  console.log(JSON.stringify(made));
  await p.reload(); await wait(1800); await p.click('#lfGo'); await wait(1500); await other();
  const card = async (n) => { await p.evaluate(() => document.querySelector('.lf-ex.is-live').scrollIntoView({ block: 'center' })); await wait(350); const r = await p.evaluate(() => { const r = document.querySelector('.lf-ex.is-live').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, t: document.querySelector('.lf-ex.is-live').innerText.replace(/\n+/g, ' | ').slice(0, 150) }; }); await p.screenshot({ path: OUT + '/' + n + '.png', clip: r }); console.log(n, Math.round(r.width), Math.round(r.height), r.t); };
  await card('m0'); for (let i = 1; i < 3; i++) { await p.evaluate((i) => document.querySelector('.lf-ex.is-live [aria-label="Log set ' + i + '"]').click(), i); await wait(2300); await card('m' + i); }
  await p.end();
})();
