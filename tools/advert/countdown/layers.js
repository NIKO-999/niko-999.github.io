/* the end's words and the three digits, each on nothing, drawn by the browser in the site's own letters.   node layers.js */
const { chromium } = require('playwright'), fs = require('fs'), R = require('path').resolve(__dirname, '../../..') + '/', f64 = f => fs.readFileSync(f).toString('base64'); process.chdir(__dirname);
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1400, height: 1300 }, deviceScaleFactor: 2 }); fs.mkdirSync('lay', { recursive: true });
  const css = '@font-face{font-family:Inter;src:url(data:font/woff2;base64,' + f64(R + 'arc/fonts/Inter.woff2') + ');font-weight:100 900}html,body{margin:0;background:transparent}#x{display:inline-block;padding:60px;font-family:Inter;color:#fff;white-space:nowrap;line-height:1.2;-webkit-font-smoothing:antialiased}';
  const go = async (n, st, t) => { await p.setContent('<style>' + css + '</style><span id="x" style="' + st + '">' + t + '</span>'); await p.evaluate(() => document.fonts.load('650 100px Inter').then(() => document.fonts.ready)); await p.waitForTimeout(120); await p.locator('#x').screenshot({ path: 'lay/' + n + '.png', omitBackground: true }); };
  await go('name', 'font-size:200px;font-weight:650;letter-spacing:-.05em', 'Solva');
  await go('w1', 'font-size:66px;font-weight:680;letter-spacing:-.045em', 'The new look.');
  await go('w2', 'font-size:66px;font-weight:680;letter-spacing:-.045em;color:' + (process.argv[2] || '#ff7a45'), 'Out now.');
  for (const n of '321') await go('d' + n, 'font-size:460px;font-weight:800;line-height:1;padding:10px', n); await b.close(); })();
