/* THE FILM OF THE WHOLE APP, every feature, calm.   DIR=work node tools/stories/all.js [parts] [part]     frames to work/film/all, 30 a second
   all-app.js first for the screens (and ../appstore/screens.js split,plans into work/screens, cycle-app.js for the cycle's). F=30,90 draws only those frames. */
const { open, LIST } = require('./open.js'), fs = require('fs'), path = require('path');
(async () => {
  const [, , of = 1, me = 0] = process.argv, only = (process.env.F || '').split(',').filter(Boolean).map(Number), o = await open(1.5), out = o.DIR + '/film/all', RAW = o.DIR + '/raw', J = (f) => JSON.parse(fs.readFileSync(RAW + f, 'utf8')); fs.mkdirSync(out, { recursive: true });
  await o.p.addScriptTag({ path: path.join(__dirname, 'all-scene.js') });
  await o.p.evaluate(([A, D, C, B]) => allSetup(A, D, C, B), [LIST.solva, J('/all/all.json'), J('/cyc/cyc.json'), 'data:image/png;base64,' + fs.readFileSync(RAW + '/bar-light.png').toString('base64')]); const N = await o.p.evaluate(() => Math.round((LEN + AFTER) * 30));
  for (const f of only.length ? only : Array.from({ length: N }, (_, i) => i).filter((i) => i % of === +me)) { const n = out + '/' + String(f).padStart(4, '0') + '.png'; if (fs.existsSync(n)) continue; await o.p.evaluate((t) => all(t), f / 30); await o.p.screenshot({ path: n }); }
  console.log('frames', N); await o.end();
})();
