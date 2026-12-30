/* THE APP IN JANUARY 2027, for the App Store event picture (event.js): Today and the calendar, over an invented record that has met its goal every week so far.
     OUT=raw node event-screens.js light */
const fs = require('fs'), path = require('path'), { openApp, seed } = require('../ads/app.js');
const S = fs.readFileSync(path.join(__dirname, 'screens.js'), 'utf8'), cut = (a, b) => S.slice(S.indexOf(a), S.indexOf(b, S.indexOf(a)));
const strong = eval('(()=>{' + cut('const BIG', '\n') + ';' + cut('function strong', '\n}\n') + '\n}; return strong })()');
const [, , MODE = 'light'] = process.argv, OUT = process.env.OUT || 'raw', DATE = [2027, 0, 27, 18, 40], NOW = new Date(...DATE).getTime();
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await Promise.all(['home', 'cal'].map(async (v) => {
    const p = await openApp({ mode: MODE, skin: process.env.SKIN || 'ember', dpr: 3, rec: strong(NOW), date: DATE });
    await p.go(v); await p.waitForTimeout(2600); /* the session has the App Store photos' name, on request */ await p.evaluate(() => { const k = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (k.nextNode()) if (k.currentNode.data.trim() === 'Legs A') k.currentNode.data = 'Strength & Conditioning'; }); await p.waitForTimeout(150); await p.screenshot({ path: OUT + '/27-' + MODE + '-' + v + '.png' }); await p.end();
  }));
})();
