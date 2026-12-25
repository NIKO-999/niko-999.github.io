/* THE WATCH'S OWN SCREENS, off watch-faces.html (the design chosen for the Watch on 25 December 2026). OUT=raw node faces.js : watch-set.png, watch-rest.png ... 208 x 248 points, 8 times up */
const { chromium } = require('playwright'), path = require('path'), OUT = process.env.OUT || 'raw';
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 320 }, deviceScaleFactor: 6 }); await p.goto('file://' + path.join(__dirname, 'watch-faces.html') + '?size=46&look=' + (process.env.SKIN || 'ember')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  await p.addStyleTag({ content: '.scr{border-radius:0!important}' });
  for (const k of ['today', 'week', 'set', 'rest', 'ready', 'done']) await (await p.$('#' + k)).screenshot({ path: OUT + '/watch-' + k + '.png' }); await b.close(); })();
