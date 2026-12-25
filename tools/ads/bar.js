/* The iPhone's own top line (time, signal, battery, camera pill), which a browser does not draw. One for a light screen, one for a dark one */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const INTER = 'data:font/woff2;base64,' + fs.readFileSync(path.join(__dirname, '..', '..', 'arc', 'fonts', 'Inter.woff2')).toString('base64');
const html = (c) => `<style>@font-face{font-family:Inter;src:url(${INTER});font-weight:100 900}html,body{margin:0;background:transparent}svg{display:block}text{font:600 17px Inter;letter-spacing:-.2px}</style>
<svg width="402" height="874" viewBox="0 0 402 874" fill="${c}">
<rect x="138" y="14" width="126" height="37" rx="18.5" fill="#000"/><circle cx="245.5" cy="32.5" r="5.6" fill="#0b0d16"/><circle cx="245.5" cy="32.5" r="2.6" fill="#141a33"/>
<text x="69" y="38.6" text-anchor="middle">9:41</text>
<g transform="translate(301.4 26.6)"><rect x="0" y="7.6" width="3.2" height="4.4" rx="1"/><rect x="5" y="5.2" width="3.2" height="6.8" rx="1"/><rect x="10" y="2.7" width="3.2" height="9.3" rx="1"/><rect x="15" y="0" width="3.2" height="12" rx="1"/></g>
<g transform="translate(325.6 26.4)" fill="none" stroke="${c}" stroke-linecap="butt"><path d="M1.2 4.7a10.4 10.4 0 0 1 14.6 0" stroke-width="2.5"/><path d="M3.9 7.6a6.6 6.6 0 0 1 9.2 0" stroke-width="2.5"/><path d="M8.5 12.2 5.9 9.5a3.7 3.7 0 0 1 5.2 0Z" fill="${c}" stroke="none"/></g>
<g transform="translate(348.6 26)"><rect x=".5" y=".5" width="24" height="12" rx="3.8" fill="none" stroke="${c}" stroke-opacity=".38"/><path d="M26 4.4v4.2c.86-.36 1.4-1.2 1.4-2.1S26.86 4.76 26 4.4Z" fill-opacity=".42"/><rect x="2" y="2" width="21" height="9" rx="2.5"/></g></svg>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3 });
  for (const [n, c] of [['light', '#000'], ['dark', '#fff']]) { await p.setContent(html(c)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(80); await p.screenshot({ path: 'bar-' + n + '.png', omitBackground: true }); }
  await b.close();
})();
