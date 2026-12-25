/* The Samsung's own top line (time on the left, wifi, signal and battery on the right) and the handle at the foot. The camera hole is on the 3D phone.   node bar.js out-dir */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const F = 'data:font/woff2;base64,' + fs.readFileSync(path.join(__dirname, '../../solva/inter-dark.woff2')).toString('base64');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3 });
  await p.setContent(`<style>@font-face{font-family:Inter;src:url(${F});font-weight:100 900}html,body{margin:0;background:transparent}svg{display:block}text{font:600 14.5px Inter}</style>
<svg width="402" height="874" viewBox="0 0 402 874" fill="#fff"><text x="26" y="30">12:45</text>
<g transform="translate(309 18.4)" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round"><path d="M1.4 4.6a9.6 9.6 0 0 1 13.2 0"/><path d="M4.1 7.5a5.7 5.7 0 0 1 7.8 0"/><circle cx="8" cy="10.8" r="1.3" fill="#fff" stroke="none"/></g>
<g transform="translate(330 18.6)"><rect y="8" width="2.6" height="4" rx=".9"/><rect x="4" y="5.4" width="2.6" height="6.6" rx=".9"/><rect x="8" y="2.7" width="2.6" height="9.3" rx=".9"/><rect x="12" width="2.6" height="12" rx=".9"/></g>
<rect x="350.5" y="18" width="26" height="13.4" rx="6.7"/><text x="363.5" y="28.3" text-anchor="middle" fill="#000" style="font-size:10px;font-weight:700">86</text>
<rect x="145" y="861" width="112" height="3.4" rx="1.7" fill-opacity=".72"/></svg>`);
  await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(process.argv[2] || '.', 'bar-dark.png'), omitBackground: true }); await b.close();
})();
