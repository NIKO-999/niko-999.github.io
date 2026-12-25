/* THE STORY PICTURES, 1080 x 1920.   DIR=work node tools/stories/stills.js [solva|food] [name ...]
   work/raw holds the screens (food.js here, ../appstore/screens.js for Solva), bar-dark.png and the two watches; out goes to work/out */
const { open, LIST } = require('./open.js');
(async () => {
  const [, , app, ...only] = process.argv, o = await open(2);
  for (const k of app ? [app] : ['solva', 'food']) for (const q of LIST[k].list) if (!only.length || only.includes(q.n)) { await o.still(k, q); console.log(k, q.n); }
  await o.end();
})();
