/* words over the room's pictures, in the site's own type: D=<folder> node still.js */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), D = process.env.D, uri = (f, m) => 'data:' + m + ';base64,' + fs.readFileSync(f).toString('base64'), font = uri(path.join(__dirname, '../../../solva/Inter.woff2'), 'font/woff2');
const S = [['1-dark', 's2/first', 'You put in the work.', 'Where’s the proof?'], ['2-hall', 's2/hall', 'Your milestones', 'become medals.'], ['3-gorilla', 's2/near0', 'Squat 200 kg.', 'He’s yours.'], ['4-spartan', 's2/near4', 'Squat 300 kg.', 'Earn the Spartan.'], ['5-planet', 's2/near6', 'Move 10 million kilos.', 'Get a planet.'], ['6-ouroboros', 's2/near8', 'Two years straight.', 'Hardly anyone will.'], ['7-showcase', '', 'Earned it?', 'Show it off.', ['app']], ['8-friends', '', 'Your friends', 'see it too.', ['board', 'page']]];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); fs.mkdirSync(D + '/out', { recursive: true });
  for (const [n, f, a, c, ph = []] of S) {
    if (f && !fs.existsSync(D + '/' + f + '.png')) { console.log('not yet', n); continue; }
    await p.setContent('<style>@font-face{font-family:Inter;src:url(' + font + ');font-weight:100 900}*{margin:0}body{background:#000;width:1080px;height:1920px;overflow:hidden;position:relative;font-family:Inter;color:#fff}img{position:absolute;left:0;top:0;width:1080px;height:1920px}h1{position:absolute;left:0;right:0;top:250px;text-align:center;font-size:92px;line-height:1.03;font-weight:680;letter-spacing:-.045em}em{display:block;font-style:normal;color:#ff6b35}.g{position:absolute;inset:0;background:radial-gradient(620px 800px at 50% 62%,rgba(150,48,12,.42),transparent)}</style>' + (f ? '<img src="' + uri(D + '/' + f + '.png', 'image/png') + '">' : '<div class="g"></div>' + ph.map((x, i) => '<img style="top:' + (ph.length > 1 ? 210 + i * 60 : 225) + 'px;left:' + (ph.length > 1 ? (i ? 232 : -232) : 0) + 'px" src="' + uri(D + '/ph-' + x + '/iphone-0.png', 'image/png') + '">').join('')) + '<h1>' + a + '<em>' + c + '</em></h1>');
    await p.evaluate(() => Promise.all([document.fonts.load('680 92px Inter'), ...[...document.images].map((i) => i.decode())])); await p.screenshot({ path: D + '/out/' + n + '.jpg', type: 'jpeg', quality: 95 }); console.log(n);
  }
  await b.close();
})();
