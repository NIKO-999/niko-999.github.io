/* the end's words, each on nothing, drawn by the browser in the site's own letters.   node layers.js */
const { chromium } = require('playwright'), fs = require('fs'), R = require('path').join(__dirname, '../../../'), f64 = f => fs.readFileSync(f).toString('base64');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1400, height: 500 }, deviceScaleFactor: 2 }); fs.mkdirSync('lay', { recursive: true });
  const css = '@font-face{font-family:Inter;src:url(data:font/woff2;base64,' + f64(R + 'arc/fonts/Inter.woff2') + ');font-weight:100 900}html,body{margin:0;background:transparent}#x{display:inline-block;padding:60px;font-family:Inter;color:#fff;white-space:nowrap;line-height:1.2;-webkit-font-smoothing:antialiased}';
  const go = async (n, st, t) => { await p.setContent('<style>' + css + '</style><span id="x" style="' + st + '">' + t + '</span>'); await p.evaluate(() => document.fonts.load('650 100px Inter').then(() => document.fonts.ready)); await p.waitForTimeout(120); await p.locator('#x').screenshot({ path: 'lay/' + n + '.png', omitBackground: true }); };
  await go('name', 'font-size:200px;font-weight:650;letter-spacing:-.05em', 'Solva');
  const C = [['Day 24.', 'Don\u2019t miss today.'], ['3 of 4 done.', 'One to go.'], ['Ella\u2019s training now.', 'Join in.'], ['One tap.', 'You\u2019ve started.'], ['Phone locked.', 'Rest still counting.'], ['Leave early,', 'and it shows.'], ['Finish,', 'and so does that.']];
  for (let i = 0; i < 7; i++) for (const k of [0, 1]) await go('c' + i + 'ab'[k], 'font-size:84px;font-weight:680;letter-spacing:-.045em' + (k ? ';color:#ff7a45' : ''), C[i][k]);
  await go('w1', 'font-size:66px;font-weight:680;letter-spacing:-.045em', 'New widgets.');
  await go('w2', 'font-size:66px;font-weight:680;letter-spacing:-.045em;color:' + (process.argv[2] || '#ff7a45'), process.argv[3] || 'Coming soon.'); await b.close(); })();
