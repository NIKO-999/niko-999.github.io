/* "JUST SOLVA" IN THE WEBSITE'S LOOK. The first ad word for word and place for place (words.js, crossed), with the same tilt on every line drawn through a word:
   only the page is black, the type is the site's and the lines are its light, in any of the app's colours. The light behind and the phone are laid in by site.py.
   Everything is a function of time, SEEK(seconds). site.json is the whole film's timing, and the app's seven colours as the site has them.
   SAYS=solves is a second ad told the same way, on request: no WORKOUT LOG, only the emblem, and the name comes out to its right as it does at the foot of the website. The three words
   crossed out stay the big thing. Under them is the website's "Solva solves that.", then what Solva offers in the website's own lines, small and grey. Ticked in beside boxes, with the three
   words shrunk to one line to make room, it was turned down. Its files are named solves-<colour> in place of site-<colour>.
   SAYS=plans is the favourite again with a second half, on request: no WORKOUT LOG, the name comes out of the emblem and "Just Solva." goes under the three words. Then the words go back, the name goes back into
   the emblem, "Still don't know?" comes out in its place and "Solvas got you." (no apostrophe, on request) lands big under it, where "Just Solva." was, while the plans leave the phone and go round it (plans.py). Both lines and the small one under them are the website mock-up's. */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), b64 = (f, t) => 'data:' + t + ';base64,' + fs.readFileSync(path.join(ROOT, f)).toString('base64');
const SHAPES = { story: [1080, 1920], post: [1080, 1350] }, TIME = JSON.parse(fs.readFileSync(path.join(__dirname, 'site.json'), 'utf8'));
const SOLVES = process.env.SAYS === 'solves', PLANS = process.env.SAYS === 'plans', NAME = SOLVES ? 'solves-' : PLANS ? 'plans-' : 'site-'; if (SOLVES || PLANS) Object.assign(TIME, TIME[process.env.SAYS]);
const COLOUR = process.argv[2] || 'violet', ACCENT = TIME.colours[COLOUR]; if (!ACCENT) throw new Error('no colour ' + COLOUR);
const ICON = COLOUR === 'violet' ? 'icon-only.png' : 'icons/AppIcon-' + COLOUR[0].toUpperCase() + COLOUR.slice(1) + '.png';
/* each word, how far its line tilts (degrees, up to the right) and how much it bows, as in the first ad */
const WORDS = [['Notes app.', 1.31, -.031], ['Paper logs.', -1, .037], ['Guesswork.', 1.06, -.025]];
const OFFERS = ['Log the set. Beat last time.', 'Last time, beside every set.', 'Tick a set. Rest begins.', 'See which lifts are growing.'], IMG = b64('ios-wrapper/assets/' + ICON, 'image/png');
const HTML = (SOLVES || PLANS ? '<div class="nm"><span>Solva</span></div><img class="em" src="' + IMG + '">' : '<div class="logo"><img src="' + IMG + '"><b>Solva</b></div><p class="kind" data-line>WORKOUT LOG</p>') + '<div class="words">'
  + WORDS.map(([w, tilt, bow]) => '<p class="x" data-tilt="' + tilt + '" data-bow="' + bow + '"><span data-line><b>' + w + '</b><b class="out">' + w + '</b><svg><path pathLength="1"/></svg></span></p>').join('')
  + '<p class="ans"><em data-line>' + (SOLVES ? '<i>Solva</i> solves that.' : 'Just Solva.') + '</em></p></div><p class="sub">' + (SOLVES ? OFFERS.map((o) => '<span>' + o + '</span>').join('') : 'One tap logs the set, with last time’s <br>weight right beside it.') + '</p>' + (PLANS ? '' : '<div class="btn">Get Solva</div>')
  + (PLANS ? '<div class="nm ask"><span>Still don’t know?</span></div><p class="got"><em data-line>Solvas got you.</em></p><p class="sub more">10+ plans on Solva.</p><div class="nm dsk"><span>Describe your split</span></div><p class="got to"><em data-line>to Solva.</em></p><p class="sub ds">Type your split. Solva builds it.</p><div class="end"><img src="' + IMG + '"><p>Completely <i>free.</i></p><div class="btn">Download today</div><small>Only for iPhone</small></div>' : '');
const CSS = '@font-face{font-family:Inter;src:url(' + b64('solva/inter-dark.woff2', 'font/woff2') + `);font-weight:100 900}
:root{--a:${ACCENT}}*{box-sizing:border-box}html,body{margin:0;overflow:hidden;background:transparent}p{margin:0}body{position:relative;color:#f5f5f7;font-family:Inter;-webkit-font-smoothing:antialiased}
.logo{position:absolute;left:92px;display:flex;align-items:center;gap:16px}.logo img{border-radius:23.5%;display:block}.logo b{font-weight:650;letter-spacing:-.02em}
.kind{position:absolute;left:92px;font-weight:600;letter-spacing:.14em;color:var(--a);white-space:nowrap}
.words{position:absolute;left:92px;font-weight:700;letter-spacing:-.045em}.words p{white-space:nowrap}.words span,.words em{position:relative;display:inline-block;font-style:normal}.words b{display:block;font-weight:700}.words .out{position:absolute;inset:0;color:#666671}
.words svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 11px color-mix(in srgb,var(--a) 85%,transparent))}.words path{fill:none;stroke:var(--a);stroke-width:13px;stroke-linecap:round;stroke-dasharray:1 1.2}
.words em{color:var(--a);padding-right:.1em}.words i{font-style:normal;color:#f5f5f7}.sub span{display:block}
.em{position:absolute;left:92px;border-radius:23.5%}.nm{position:absolute;padding:1em;margin:-1em;font-weight:700;letter-spacing:-.045em;line-height:1;white-space:nowrap}.nm span{display:block}
.em{z-index:2}.got{position:absolute;left:92px;font-weight:700;letter-spacing:-.045em;line-height:1;white-space:nowrap;color:var(--a)}.got em{display:inline-block;font-style:normal;padding-right:.1em}
.sub{position:absolute;left:90px;font-weight:400;line-height:1.36;color:#a1a1a8}
.btn{position:absolute;left:92px;background:#fff;color:#000;font-weight:650;letter-spacing:-.015em;border-radius:99px;box-shadow:0 0 84px rgba(255,255,255,.2)}`;
const AT = {
  story: '.logo{top:232px;font-size:46px}.logo img{width:66px}.kind{top:332px;font-size:23px}.words{top:392px;font-size:152px;line-height:148px}.sub{top:994px;font-size:35px}.btn{top:1125px;font-size:35px;line-height:42px;padding:25px 46px}',
  post: '.logo{top:66px;font-size:40px}.logo img{width:58px}.kind{top:148px;font-size:21px}.words{top:198px;font-size:130px;line-height:125px}.sub{top:718px;font-size:32px;width:390px}.sub br{display:none}.btn{top:886px;font-size:32px;line-height:39px;padding:23px 42px}'
};
const LIKE = { ...AT }; if (SOLVES) Object.assign(AT, {
  story: '.em{top:230px;width:80px}.nm{left:192px;top:239px;font-size:62px}.words{top:334px;font-size:152px;line-height:148px}.ans{font-size:112px;line-height:124px}.sub{top:918px;left:91px;font-size:33px;line-height:45px}.btn{top:1131px;font-size:35px;line-height:42px;padding:25px 46px}',
  post: '.em{top:54px;width:68px}.nm{left:178px;top:62px;font-size:52px}.words{top:147px;font-size:130px;line-height:125px}.ans{font-size:104px;line-height:114px}.sub{top:654px;left:91px;font-size:31px;line-height:42px}.btn{top:852px;font-size:32px;line-height:39px;padding:23px 42px}'
});
/* room round each line, so the soft edge it leaves and arrives with never trims a letter or its light */
const ROOM = PLANS ? '.words{display:grid;justify-items:start}.words p,.got{padding:.3em;margin:-.3em}.end{position:absolute;left:0;right:0;top:640px;text-align:center;font-size:120px;font-weight:700;letter-spacing:-.045em;line-height:1.05}.end img{display:block;width:210px;margin:0 auto 58px;border-radius:23.5%}.end i{font-style:normal;color:var(--a)}.end small{display:block;margin-top:30px;font-size:30px;line-height:38px;font-weight:300;letter-spacing:0;color:#a1a1a8}.end .btn{position:static;display:inline-block;margin-top:62px;font-size:42px;line-height:50px;padding:30px 58px}' : '';
if (PLANS) Object.assign(AT, {
  story: LIKE.story + '.em{top:248px;width:88px}.nm{left:200px;top:258px;font-size:68px}.nm.ask{top:248px;font-size:88px}.nm.dsk{top:251px;font-size:82px}.got{top:362px;font-size:127px}.more,.ds{top:508px;left:91px}',
  post: LIKE.post + '.em{top:58px;width:84px}.nm{left:194px;top:68px;font-size:64px}.nm.ask{top:58px;font-size:84px}.got{top:160px;font-size:118px}.more{top:290px;left:91px;width:auto}'
});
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
  const E = $('.em'), nm = $('.nm'), got = $('.got');
  /* the website's last scene (signoff in solva/scenes.js): the name comes out from behind the emblem, to the right, and lights up. It is hidden from the emblem's edge back, softly, so its light is never seen cut */
  const comeOut = (nm, x, since) => {
    const P = parseFloat(getComputedStyle(nm).fontSize), NX = nm.offsetLeft + P - E.offsetLeft, N = nm.firstElementChild.offsetWidth, q = x * x * (3 - 2 * x), e = E.offsetWidth, X = NX - (1 - q) * (N + NX - e), k = part(q, .45, 1), g = k * k * (3 - 2 * k) * (1 - .6 * part(since, .9, 2.2));
    nm.style.visibility = q > 0 ? 'visible' : 'hidden'; nm.style.opacity = Math.min(1, q * 3); nm.style.transform = 'translateX(' + (X - NX) + 'px)'; nm.style.webkitMaskImage = 'linear-gradient(90deg,transparent ' + (e * .2 - X + P) + 'px,#000 ' + (e - X + P - 4) + 'px)';
    nm.style.textShadow = '0 0 .22em color-mix(in srgb,var(--a) ' + 60 * g + '%,transparent),0 0 .7em color-mix(in srgb,var(--a) ' + 65 * g + '%,transparent)';
  };
  /* v of a line shown, from the left, its edge soft */
  const wipe = (e, v) => { const x = -4 + v * 122; e.style.webkitMaskImage = v > 1.5 ? 'none' : 'linear-gradient(90deg,#000 ' + (x - 16) + '%,transparent ' + x + '%)'; if (v <= 1) e.style.opacity = v > 0 ? 1 : 0; };
  window.SEEK = (t) => {
    if (nm) comeOut(nm, part(t, T.name, T.name + .7) - (got ? part(t, T.back, T.back + .5) : 0), t - T.name);
    $$('.x').forEach((p, i) => {
      const [lit, gone, svg] = p.firstElementChild.children, c = slow(part(t, T.cut[i], T.cut[i] + T.cl)), x = p.from + (p.to - p.from) * c; rise(p, part(t, T.in[i], T.in[i] + .38), 40);
      svg.firstElementChild.style.strokeDashoffset = 1 - c; svg.style.visibility = c > .002 ? 'visible' : 'hidden'; lit.style.clipPath = c > 0 ? 'inset(-20% -10% -20% ' + x + 'px)' : 'none'; gone.style.clipPath = 'inset(-20% ' + (p.w - x) + 'px -20% -20px)'; gone.style.visibility = c > 0 ? 'visible' : 'hidden';
    });
    const w = io(part(t, T.ans, T.ans + T.wr)), e = $('.ans em'); e.style.clipPath = 'inset(-.3em ' + (100 - w * 112) + '% -.3em -.2em)'; e.style.opacity = t > T.ans ? 1 : 0;
    const s = $$('.sub span'); if (s.length) s.forEach((l, i) => rise(l, part(t, T.sub + .16 * i, T.sub + .16 * i + .55), 24)); else rise($('.sub'), part(t, T.sub, T.sub + .55), 34); if (!got) rise($('.btn'), part(t, T.get, T.get + .55), 30);
    if (!got) return;
    /* everything goes back the way it came, the last line first. The emblem never moves: the question comes out of it where the name was, and the answer is written under it as Just Solva was. Nothing stands above the emblem, on request */
    $$('.words p').forEach((p, i, a) => { const at = T.back + .07 * (a.length - 1 - i), u = io(part(t, at, at + .5)); wipe(p, u > 0 ? 1 - u : 2); });
    { const u = part(t, T.back, T.back + .3); if (u > 0) $('.sub').style.opacity = 1 - u; }
    /* then the split is described to it, on request, in the app itself (describe.js), and those words go back the same way before the question */
    const b2 = part(t, T.back2, T.back2 + .5), bw = io(b2), dw = io(part(t, T.to, T.to + T.wr)); comeOut($('.dsk'), part(t, T.desc, T.desc + .7) - b2, t - T.desc); wipe($('.to'), bw > 0 ? (bw < 1 ? 1 - bw : 0) : dw); rise($('.ds'), part(t, T.dsub, T.dsub + .55), 24); if (b2 > 0) $('.ds').style.opacity = 1 - part(t, T.back2, T.back2 + .3);
    comeOut($('.ask'), part(t, T.ask, T.ask + .7), t - T.ask); wipe($('.got'), io(part(t, T.got, T.got + T.wr)));
    rise($('.more'), part(t, T.more, T.more + .55), 24);
    /* the end, on request: all of it fades out, the emblem comes back up on its own in the middle, and under it what it costs, the only button in the film and, small, thin and grey, what it is for */
    const off = 1 - slow(part(t, T.end, T.end + .55)), [im, free, dl, only] = $('.end').children; E.style.opacity = off; if (off < 1) ['.ask', '.got', '.more'].forEach((q) => { $(q).style.opacity = off; });
    rise(im, part(t, T.icon, T.icon + .8), 110); rise(free, part(t, T.free, T.free + .6), 44); rise(dl, part(t, T.dl, T.dl + .6), 34); rise(only, part(t, T.only, T.only + .6), 20);
  };
}
async function open(shape) {
  const [w, h] = SHAPES[shape], b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await p.setContent('<!doctype html><style>' + CSS + 'html,body{width:' + w + 'px;height:' + h + 'px}' + AT[shape] + ROOM + '</style>' + HTML); await p.evaluate(() => document.fonts.ready); await p.evaluate(() => document.fonts.load('700 100px Inter')); await p.waitForTimeout(100); await p.evaluate(movement, TIME);
  return { p, seek: (t) => p.evaluate((t) => window.SEEK(t), t), shot: (f) => p.screenshot({ path: f, omitBackground: true }), close: () => b.close() };
}
if (require.main === module) (async () => {
  const [, , , what, every = 1, first = 0, ...only] = process.argv, W = 'w/' + NAME + COLOUR, last = Math.ceil(((PLANS ? TIME.only + .6 : TIME.get) + .6) * 30);
  if (what === 'film') { /* node site.js <colour> film <every> <offset> [frame ...] : w/site-<colour>/000.png ..., until nothing moves */
    fs.mkdirSync(W, { recursive: true }); const o = await open('story'), pick = only.map(Number);
    for (let i = +first; i <= last; i += +every) { if (pick.length && !pick.includes(i)) continue; await o.seek(i / 30); await o.shot(W + '/' + String(i).padStart(3, '0') + '.png'); }
    return o.close();
  }
  /* node site.js <colour> : w/site-<colour>-story.png and -post.png */
  fs.mkdirSync('w', { recursive: true });
  for (const s of Object.keys(SHAPES)) { const q = await open(s); await q.seek(PLANS ? TIME.end - .2 : 99); await q.shot(W + '-' + s + '.png'); await q.close(); }
})();
