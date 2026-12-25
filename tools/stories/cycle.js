/* THE CYCLE FILM, on request: every cycle feature in Solva, on its own.   DIR=work node tools/stories/cycle.js [parts] [part]     frames to work/film/cycle1 or cycle2, 30 a second: PART=1 is the first story, PART=2 the second
   cycle-takes.js first, for the app being used. F=30,90 draws only those frames. */
const { open, LIST } = require('./open.js'), fs = require('fs'), path = require('path');
(async () => {
  const [, , of = 1, me = 0] = process.argv, only = (process.env.F || '').split(',').filter(Boolean).map(Number), o = await open(1.25), PART = +process.env.PART || 1, out = o.DIR + '/film/cycle' + PART, RAW = o.DIR + '/raw/cy'; fs.mkdirSync(out, { recursive: true });
  await o.p.addScriptTag({ path: path.join(__dirname, 'cycle-scene.js') }); const J = {}; for (const f of fs.readdirSync(RAW).filter((f) => f.endsWith('.json'))) J[f.slice(0, -5)] = JSON.parse(fs.readFileSync(RAW + '/' + f, 'utf8'));
  await o.p.evaluate(([A, J, D, P]) => cycSetup(A, J, D, P), [LIST.solva, J, require('./cycle-takes.js').DAYS(), PART]); const N = await o.p.evaluate(() => Math.round(CLEN * 30));
  for (const f of (only.length ? only : Array.from({ length: N }, (_, i) => i)).filter((_, i) => i % of === +me)) { const n = out + '/' + String(f).padStart(4, '0') + '.jpg'; if (fs.existsSync(n)) continue; await o.p.evaluate((t) => cyc(t), f / 30); await o.p.screenshot({ path: n, type: 'jpeg', quality: 97 }); }
  console.log('frames', N); await o.end();
})();
