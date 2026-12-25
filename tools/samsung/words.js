/* The words and the name of each ad, on nothing, at twice the size, off the stories' own page; and list.json for render.py.   DIR=work PHONE=samsung node words.js */
const { open, LIST } = require('../stories/open.js'), fs = require('fs');
(async () => {
  const A = LIST.samsung, o = await open(1), DIR = o.DIR; fs.mkdirSync(DIR + '/words', { recursive: true }); fs.writeFileSync(DIR + '/list.json', JSON.stringify(A));
  const b = o.p.context().browser(), p = await (await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 2 })).newPage(); await p.goto(o.p.url()); await p.evaluate(() => document.fonts.load('700 100px Inter'));
  await p.addStyleTag({ url: '/tools/samsung/say.css' }); await p.addStyleTag({ content: 'html,body{background:none!important}#wall,#floor,#pool,#gr,canvas{display:none!important}' });
  for (const q of A.list) { await p.evaluate(async ([A, q]) => { say(q.h); $('end').style.visibility = 'visible'; $('ic').src = '/' + A.icon; await $('ic').decode(); lock(A); }, [A, q]); await p.screenshot({ path: DIR + '/words/' + q.n + '.png', omitBackground: true }); }
  await o.end();
})();
