/* the mark of the app, its icon, and Google Play's triangle, each big, in white on black (the icon in its colours) */
const fs = require('fs'), { chromium } = require('playwright');
let src = fs.readFileSync(process.argv[2] + '/tools/make-icons.js', 'utf8');
src = src.slice(0, src.indexOf('/* SOLVAS HAS AN ICON OF ITS OWN')).replace(/__dirname/g, '"/x"').replace(/^const fs.*$/m, "const path = require('path');");
const { svg, COLOURS } = new Function('require', src + ';return { svg, COLOURS };')(require);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 2560, height: 2560 } }), s = svg('lift', 0, 1, COLOURS.ember), i = s.indexOf('<g transform="translate(0 4)');
  const play = 'M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z';
  const shots = { icon: s, mark: s.slice(0, s.indexOf('</defs>') + 7) + s.slice(i), play: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 26 26"><path fill="#fff" d="${play}"/></svg>` };
  for (const n in shots) { await p.setContent('<style>body{margin:0;background:#000}svg{display:block;width:2560px;height:2560px}</style>' + shots[n]); await p.screenshot({ path: n + '.png' }); }
  await b.close();
})();
