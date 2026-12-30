/* what the sand is shaped by, and the end's words: the app's own symptom drawings and the weights, each on nothing.   node layers.js */
const { chromium } = require('playwright'), fs = require('fs'), R = require('path').resolve(__dirname, '../../..') + '/', f64 = f => fs.readFileSync(f).toString('base64'), A = fs.readFileSync(R + 'lift/index.html', 'utf8');
const SY = [['cramps', 'cramps', 'Cramps'], ['headache', 'head', 'Headache'], ['bloating', 'bloat', 'Bloating'], ['tired', 'tired', 'Tired'], ['mood', 'low', 'Low mood'], ['cravings', 'crave', 'Cravings'], ['back', 'back', 'Back pain'], ['energy', 'zap', 'High energy']];
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 700 }, deviceScaleFactor: 2 }); fs.mkdirSync(__dirname + '/lay', { recursive: true });
  const css = '@font-face{font-family:Inter;src:url(data:font/woff2;base64,' + f64(R + 'arc/fonts/Inter.woff2') + ');font-weight:100 900}html,body{margin:0;background:transparent}#x{display:inline-block;padding:60px;font-family:Inter;color:#fff;white-space:nowrap;line-height:1.2;-webkit-font-smoothing:antialiased}';
  const go = async (n, st, t) => { await p.setContent('<style>' + css + '</style><span id="x" style="' + st + '">' + t + '</span>'); await p.evaluate(() => document.fonts.load('650 100px Inter').then(() => document.fonts.ready)); await p.waitForTimeout(120); await p.locator('#x').screenshot({ path: __dirname + '/lay/' + n + '.png', omitBackground: true }); };
  await go('name', 'font-size:200px;font-weight:650;letter-spacing:-.05em', 'Solva');
  await go('w1', 'font-size:66px;font-weight:680;letter-spacing:-.045em', 'Train with your cycle.');
  await go('w2', 'font-size:66px;font-weight:680;letter-spacing:-.045em;color:#ff7a45', 'Your coach adapts.');
  for (const [n, w] of [['n62', '62.5'], ['n60', '60'], ['n65', '65']]) await go(n, 'font-size:300px;font-weight:720;letter-spacing:-.045em', w + '<span style="font-size:.42em;letter-spacing:-.02em;margin-left:.16em">kg</span>');
  for (const [id, ic, nm] of SY) { const m = new RegExp("\\n  " + ic + ": '([^']+)'").exec(A)[1];
    await p.setContent('<style>' + css + '#x{padding:0;width:300px;height:300px}</style><span id="x"><svg viewBox="0 0 24 24" width="300" height="300" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + m + '</svg></span>'); await p.locator('#x').screenshot({ path: __dirname + '/lay/s-' + id + '.png', omitBackground: true });
    await go('t-' + id, 'padding:10px;font-size:60px;font-weight:600;letter-spacing:-.02em', nm); }
  await b.close(); })();
