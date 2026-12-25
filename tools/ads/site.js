/* "JUST SOLVA" IN THE WEBSITE'S LOOK. The first ad word for word and place for place (words.js, crossed), with the same tilt on every line drawn through a word:
   only the page is black, the type is the site's and the lines are its light, in any of the app's colours. The light behind and the phone are laid in by site.py.
   Everything is a function of time, SEEK(seconds). site.json is the whole film's timing, and the app's seven colours as the site has them. */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), b64 = (f, t) => 'data:' + t + ';base64,' + fs.readFileSync(path.join(ROOT, f)).toString('base64');
const SHAPES = { story: [1080, 1920], post: [1080, 1350] }, TIME = JSON.parse(fs.readFileSync(path.join(__dirname, 'site.json'), 'utf8'));
const COLOUR = process.argv[2] || 'violet', ACCENT = TIME.colours[COLOUR]; if (!ACCENT) throw new Error('no colour ' + COLOUR);
const ICON = COLOUR === 'violet' ? 'icon-only.png' : 'icons/AppIcon-' + COLOUR[0].toUpperCase() + COLOUR.slice(1) + '.png';
/* each word, how far its line tilts (degrees, up to the right) and how much it bows, as in the first ad */
const WORDS = [['Notes app.', 1.31, -.031], ['Paper logs.', -1, .037], ['Guesswork.', 1.06, -.025]];
const HTML = '<div class="logo"><img src="' + b64('ios-wrapper/assets/' + ICON, 'image/png') + '"><b>Solva</b></div><p class="kind" data-line>WORKOUT LOG</p><div class="words">'
  + WORDS.map(([w, tilt, bow]) => '<p class="x" data-tilt="' + tilt + '" data-bow="' + bow + '"><span data-line><b>' + w + '</b><b class="out">' + w + '</b><svg><path pathLength="1"/></svg></span></p>').join('')
  + '<p class="ans"><em data-line>Just Solva.</em></p></div><p class="sub">One tap logs the set, with last time’s <br>weight right beside it.</p><div class="btn">Get Solva</div>';
const CSS = '@font-face{font-family:Inter;src:url(' + b64('solva/inter-dark.woff2', 'font/woff2') + `);font-weight:100 900}
:root{--a:${ACCENT}}*{box-sizing:border-box}html,body{margin:0;overflow:hidden;background:transparent}p{margin:0}body{position:relative;color:#f5f5f7;font-family:Inter;-webkit-font-smoothing:antialiased}
.logo{position:absolute;left:92px;display:flex;align-items:center;gap:16px}.logo img{border-radius:23.5%;display:block}.logo b{font-weight:650;letter-spacing:-.02em}
.kind{position:absolute;left:92px;font-weight:600;letter-spacing:.14em;color:var(--a);white-space:nowrap}
.words{position:absolute;left:92px;font-weight:700;letter-spacing:-.045em}.words p{white-space:nowrap}.words span,.words em{position:relative;display:inline-block;font-style:normal}.words b{display:block;font-weight:700}.words .out{position:absolute;inset:0;color:#666671}
.words svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 11px color-mix(in srgb,var(--a) 85%,transparent))}.words path{fill:none;stroke:var(--a);stroke-width:13px;stroke-linecap:round;stroke-dasharray:1 1.2}
.words em{color:var(--a);padding-right:.1em}
.sub{position:absolute;left:90px;font-weight:400;line-height:1.36;color:#a1a1a8}
.btn{position:absolute;left:92px;background:#fff;color:#000;font-weight:650;letter-spacing:-.015em;border-radius:99px;box-shadow:0 0 84px rgba(255,255,255,.2)}`;
const AT = {
  story: '.logo{top:232px;font-size:46px}.logo img{width:66px}.kind{top:332px;font-size:23px}.words{top:392px;font-size:152px;line-height:148px}.sub{top:994px;font-size:35px}.btn{top:1125px;font-size:35px;line-height:42px;padding:25px 46px}',
  post: '.logo{top:66px;font-size:40px}.logo img{width:58px}.kind{top:148px;font-size:21px}.words{top:198px;font-size:130px;line-height:125px}.sub{top:718px;font-size:32px;width:390px}.sub br{display:none}.btn{top:886px;font-size:32px;line-height:39px;padding:23px 42px}'
};
/* runs in the page */
function movement(T) {
  const lim = (x) => Math.max(0, Math.min(1, x)), part = (t, a, b) => lim((t - a) / (b - a)), out = (x) => 1 - Math.pow(1 - x, 3.2), slow = (x) => .5 - Math.cos(Math.PI * x) / 2, io = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], pen = document.createElement('canvas').getContext('2d');
  /* everything stands on one line down the left: the ink of each first letter, not the empty space beside it */
  $$('[data-line]').forEach((e) => { const c = getComputedStyle(e); pen.font = c.fontWeight + ' ' + c.fontSize + ' Inter'; e.style.marginLeft = pen.measureText((e.textContent || '')[0]).actualBoundingBoxLeft + 'px'; });
  $$('.x').forEach((p) => {
    const s = p.firstElementChild, em = parseFloat(getComputedStyle(s).fontSize), w = s.offsetWidth, h = s.offsetHeight, a = parseFloat(s.style.marginLeft) * -1 - .024 * w, b = 1.022 * w, mid = h / 2 + .364 * em - .546 * em / 2 + .035 * em, up = Math.tan(p.dataset.tilt * Math.PI / 180) * (b - a) / 2, bow = p.dataset.bow * em;
    s.querySelector('path').setAttribute('d', 'M' + a + ' ' + (mid + up) + ' C' + (a + (b - a) * .3) + ' ' + (mid + up + bow) + ' ' + (a + (b - a) * .7) + ' ' + (mid - up - bow) + ' ' + b + ' ' + (mid - up)); p.from = a; p.to = b; p.w = w;
  });
  const rise = (e, v, d) => { e.style.opacity = out(v); e.style.transform = 'translateY(' + (1 - out(v)) * d + 'px)'; };
  window.SEEK = (t) => {
    $$('.x').forEach((p, i) => {
      const [lit, gone, svg] = p.firstElementChild.children, c = slow(part(t, T.cut[i], T.cut[i] + T.cl)), x = p.from + (p.to - p.from) * c; rise(p, part(t, T.in[i], T.in[i] + .38), 40);
      svg.firstElementChild.style.strokeDashoffset = 1 - c; svg.style.visibility = c > .002 ? 'visible' : 'hidden'; lit.style.clipPath = c > 0 ? 'inset(-20% -10% -20% ' + x + 'px)' : 'none'; gone.style.clipPath = 'inset(-20% ' + (p.w - x) + 'px -20% -20px)'; gone.style.visibility = c > 0 ? 'visible' : 'hidden';
    });
    const w = io(part(t, T.ans, T.ans + T.wr)), e = $('.ans em'); e.style.clipPath = 'inset(-.3em ' + (100 - w * 112) + '% -.3em -.2em)'; e.style.opacity = t > T.ans ? 1 : 0;
    rise($('.sub'), part(t, T.sub, T.sub + .55), 34); rise($('.btn'), part(t, T.get, T.get + .55), 30);
  };
}
async function open(shape) {
  const [w, h] = SHAPES[shape], b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await p.setContent('<!doctype html><style>' + CSS + 'html,body{width:' + w + 'px;height:' + h + 'px}' + AT[shape] + '</style>' + HTML); await p.evaluate(() => document.fonts.ready); await p.evaluate(() => document.fonts.load('700 100px Inter')); await p.waitForTimeout(100); await p.evaluate(movement, TIME);
  return { p, seek: (t) => p.evaluate((t) => window.SEEK(t), t), shot: (f) => p.screenshot({ path: f, omitBackground: true }), close: () => b.close() };
}
if (require.main === module) (async () => {
  const [, , , what, every = 1, first = 0, ...only] = process.argv, W = 'w/site-' + COLOUR, last = Math.ceil((TIME.get + .6) * 30);
  if (what === 'film') { /* node site.js <colour> film <every> <offset> [frame ...] : w/site-<colour>/000.png ..., until nothing moves */
    fs.mkdirSync(W, { recursive: true }); const o = await open('story'), pick = only.map(Number);
    for (let i = +first; i <= last; i += +every) { if (pick.length && !pick.includes(i)) continue; await o.seek(i / 30); await o.shot(W + '/' + String(i).padStart(3, '0') + '.png'); }
    return o.close();
  }
  /* node site.js <colour> : w/site-<colour>-story.png and -post.png */
  fs.mkdirSync('w', { recursive: true });
  for (const s of Object.keys(SHAPES)) { const q = await open(s); await q.seek(99); await q.shot(W + '-' + s + '.png'); await q.close(); }
})();
