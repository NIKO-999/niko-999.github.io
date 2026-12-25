/* THE CYCLE FILM, on request: how logging a period works in Solva, on its own.   DIR=work node tools/stories/cycle.js [parts] [part]     frames to work/film/cycle, 30 a second
   cycle-app.js and cycle-pages.js first, for the app being used. F=30,90 draws only those frames. */
const { open, LIST } = require('./open.js'), fs = require('fs'), path = require('path');
(async () => {
  const [, , of = 1, me = 0] = process.argv, only = (process.env.F || '').split(',').filter(Boolean).map(Number), o = await open(1.5), out = o.DIR + '/film/cycle', RAW = o.DIR + '/raw/cyc'; fs.mkdirSync(out, { recursive: true });
  await o.p.addScriptTag({ path: path.join(__dirname, 'cycle-scene.js') }); const J = Object.assign(JSON.parse(fs.readFileSync(RAW + '/cyc.json', 'utf8')), { pages: JSON.parse(fs.readFileSync(RAW + '/pages.json', 'utf8')) }), FR = fs.readdirSync(RAW).filter((f) => f.endsWith('.jpg')).length;
  await o.p.evaluate(([A, J, FR]) => cycSetup(A, J, FR), [LIST.solva, J, FR]); const N = await o.p.evaluate(() => Math.round(CYC.LEN * 30));
  for (const f of only.length ? only : Array.from({ length: N }, (_, i) => i).filter((i) => i % of === +me)) { const n = out + '/' + String(f).padStart(4, '0') + '.png'; if (fs.existsSync(n)) continue; await o.p.evaluate((t) => cyc(t), f / 30); await o.p.screenshot({ path: n }); }
  console.log('frames', N); await o.end();
})();
