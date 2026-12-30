/* the name and the line under it, as the website sets them, on nothing, twice the size */
const fs = require('fs'), { chromium } = require('playwright'), F = fs.readFileSync(require('path').join(__dirname, '../../glow/site/Inter.woff2')).toString('base64'), FS = 138;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 400 }, deviceScaleFactor: 2 }), O = {};
  const go = async (n, h) => { await p.setContent(`<style>@font-face{font-family:I;src:url(data:font/woff2;base64,${F});font-weight:100 900}body{margin:0;background:transparent;font-family:I;color:#fff;-webkit-font-smoothing:antialiased}span{position:absolute;left:120px;top:100px;white-space:nowrap;line-height:1.3}</style>${h}`); await p.evaluate(() => document.fonts.ready); O[n] = await p.evaluate(() => { const r = document.querySelector('span').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }); await p.screenshot({ path: n + '.png', omitBackground: true }); };
  await go('nm', `<span style="font-size:${FS}px;font-weight:650;letter-spacing:-.052em;text-shadow:0 0 .55em color-mix(in srgb,#ff6b35 62%,transparent)">Solva Food</span>`);
  await go('cs', '<span style="font-size:44px;font-weight:500;letter-spacing:-.015em;color:#b9b2ae">Coming soon</span>');
  fs.writeFileSync('name.json', JSON.stringify(O)); console.log(JSON.stringify(O)); await b.close();
})();
