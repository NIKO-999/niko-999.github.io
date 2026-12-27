/* the icon in its parts, each 2560 square: the mark in white on black, the ground without the mark, the whole */
const fs = require('fs'), { chromium } = require('playwright');
let src = fs.readFileSync(require('path').join(__dirname, '../../make-icons.js'), 'utf8');
src = src.slice(0, src.indexOf('/* SOLVAS HAS AN ICON OF ITS OWN')).replace(/__dirname/g, '"/x"').replace(/^const fs.*$/m, "const path = require('path');");
const { svg, COLOURS } = new Function('require', src + ';return { svg, COLOURS };')(require);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 2560, height: 2560 } }), all = svg('fuel2', 0, null, COLOURS.ember), k = .84;
  const s = (await 0, svg('fuel2', 0, 1, COLOURS.ember)), i = s.indexOf('<g transform="translate(0 4)');
  const K = JSON.parse(process.argv[2] || '1');
  const mk = (q) => s.replace('scale(1)" fill', `scale(${K})" fill`).replace(...q);
  const shots = { ground: s.slice(0, i) + '</svg>', whole: s.replace('translate(0 4) scale(1)', `translate(0 4) scale(${K})`), mark: s.slice(0, s.indexOf('</defs>') + 7) + s.slice(i).replace('translate(0 4) scale(1)', `translate(0 4) scale(${K})`) };
  for (const n in shots) { await p.setContent('<style>body{margin:0;background:#000}svg{display:block;width:2560px;height:2560px}</style>' + shots[n]); await p.screenshot({ path: n + '.png' }); }
  await b.close();
})();
