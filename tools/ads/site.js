/* THE WORDS, in the website's own type, colours and lines, on nothing: the light and the phone are laid in by site.py.
   Sizes are the site's, in the site's own pixels: a story is 405 wide drawn 2.667 times up, a post 432 wide drawn 2.5 times up.
   Everything is a function of time, SEEK(seconds), and site.json is the whole film's timing. */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f)), b64 = (f, t) => 'data:' + t + ';base64,' + read(f).toString('base64');
const ICON = b64('ios-wrapper/assets/icon-only.png', 'image/png');
const SHAPES = { story: { w: 405, h: 720, dpr: 8 / 3 }, post: { w: 432, h: 540, dpr: 2.5 } };
/* seconds: each line in, each line crossed out, the answer, the small things, the scene going up and away, the ending in, and the name coming out */
const TIME = JSON.parse(fs.readFileSync(path.join(__dirname, 'site.json'), 'utf8'));
const LINES = ['Guess the weight.', 'Guess the reps.', 'Miss out on gains.'];

const MAIN = '<div class="nav"><img src="' + ICON + '">Solva</div><div class="ln">'
  + LINES.map((l) => '<p><span><b>' + l + '</b><b class="out">' + l + '</b><i><u></u></i></span></p>').join('')
  + '</div><h2 class="ans"><span>Solva</span><em>solves that.</em></h2><p class="sub">We take the guesswork out.</p><div class="get">Get Solva</div><p class="free">Free. No ads.</p>';

/* the website's last scene: its own words and rules, and its own way of bringing the name out from behind the icon */
const SCENES = read('solva/scenes.js').toString(), RULES = read('solva/scenes.css').toString();
const SIGN = SCENES.slice(SCENES.indexOf('function signoff('), SCENES.indexOf('return[x,k]}}') + 13);
const rule = (n) => { const i = RULES.indexOf('\n' + n); if (i < 0) throw new Error('no rule ' + n); return RULES.slice(i, RULES.indexOf('}', i) + 1); };
const END = '<div class="fin"><div class="tx"><h2>Your next set <em>starts here.</em></h2><p>Free for iPhone. No ads.</p></div><img id="ic" src="' + ICON + '"><a class="go" id="go">Get now</a></div>';

const CSS = `@font-face{font-family:Inter;src:url(${b64('solva/inter-dark.woff2', 'font/woff2')});font-weight:100 900}
:root{--a:#a35aed;--xa:#a35aed;--ink:#f5f5f7;--dim:#a1a1a8;--gone:#666671}*{box-sizing:border-box}html,body{margin:0;overflow:hidden;background:transparent}
body{position:relative;color:var(--ink);font:400 17px/1.5 Inter;-webkit-font-smoothing:antialiased}p,h2{margin:0}.main{position:absolute;inset:0}
.nav{position:absolute;display:flex;align-items:center;gap:10px;font-weight:650;font-size:18px;line-height:1.3}.nav img{width:32px;border-radius:23%}
.ln{position:absolute}.ln p{font-weight:700;letter-spacing:-.04em;line-height:1.04;white-space:nowrap}.ln span{position:relative;display:inline-block}.ln b{font-weight:700;display:block}.ln .out{position:absolute;inset:0;color:var(--gone)}
.ln i{position:absolute;left:-5px;top:61.5%;height:4px;margin-top:-2px;border-radius:9px;background:var(--a);box-shadow:0 0 14px var(--a),0 0 3px var(--a)}
.ln u{position:absolute;right:-5px;top:50%;width:11px;height:11px;margin-top:-5.5px;border-radius:50%;background:#fff;box-shadow:0 0 0 3.5px var(--a),0 0 0 9px color-mix(in srgb,var(--a) 30%,transparent),0 0 34px 8px var(--a)}
.ans{position:absolute;font-weight:700;letter-spacing:-.04em;line-height:1;white-space:nowrap}.ans span,.ans em{display:block;font-style:normal;transform-origin:6% 60%}.ans em{color:var(--a)}
.sub{position:absolute;color:var(--dim);white-space:nowrap}.free{position:absolute;color:var(--dim);font-size:15px;white-space:nowrap}
.get{position:absolute;padding:0 16px;border-radius:99px;font-size:16px;font-weight:650;line-height:40px;letter-spacing:-.01em;background:#fff;color:#000;box-shadow:0 0 34px rgba(255,255,255,.22)}
.fin{position:absolute;inset:0;visibility:hidden}.fin h2{font-weight:700;letter-spacing:-.04em;line-height:1.04;font-size:39.7px}.fin em{font-style:normal;display:block;color:var(--a)}
.fin .tx{position:absolute;left:20px;right:20px;top:118px;text-align:center}.fin .tx p{margin-top:12px;color:#d5d5da;font-size:18px}
.fin img{position:absolute;left:50%;top:276px;width:194px;margin-left:-97px;border-radius:23%;box-shadow:0 0 0 1px rgba(255,255,255,.12),0 30px 80px -10px #000}
${rule('.go{')}${rule('.wd{')}${rule('.wd span{')}`;
const AT = {
  story: '.nav{left:34.5px;top:85px}.ln{left:34.5px;top:128.5px;font-size:40.5px}.ans{left:33px;top:264px;font-size:63px}.sub{left:34.5px;top:393px}.get{left:34.5px;top:432px}.free{left:35px;top:480px}',
  post: '.nav{left:36px;top:25px}.ln{left:36px;top:66px;font-size:39.5px}.ans{left:34px;top:196px;font-size:61px}.sub{left:36px;top:321px}.get{left:36px;top:361px}.free{left:36.5px;top:409px}'
};

/* runs in the page */
function movement(T) {
  const lim = (x) => Math.max(0, Math.min(1, x)), part = (t, a, b) => lim((t - a) / (b - a)), out = (x) => 1 - Math.pow(1 - x, 3.2), io = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const soft = (t, a, b) => { const x = part(t, a, b); return x * x * (3 - 2 * x); };
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], main = $('.main'), fin = $('.fin'), sign = window.signoff($('#ic'));
  window.SEEK = (t) => {
    /* a line of light runs through the words and they go dark behind it */
    $$('.ln p').forEach((p, i) => {
      const a = out(part(t, T.in[i], T.in[i] + .36)), c = io(part(t, T.cut[i], T.cut[i] + T.cl)), [lit, gone, bar] = p.firstElementChild.children, dot = bar.firstElementChild, off = out(part(t, T.cut[i] + T.cl - .03, T.cut[i] + T.cl + .34)), x = c * 112 - 6;
      p.style.opacity = a; p.style.transform = 'translateY(' + (1 - a) * 22 + 'px)'; lit.style.clipPath = 'inset(-20% -10% -20% ' + x + '%)'; gone.style.clipPath = 'inset(-20% ' + (100 - x) + '% -20% -10%)';
      bar.style.display = c > 0 ? 'block' : 'none'; bar.style.width = 'calc(' + c + ' * (100% + 10px))'; dot.style.opacity = Math.min(1, c * 6) * (1 - off); dot.style.transform = 'scale(' + (1 + .7 * off) + ')';
    });
    /* the answer comes down like the site's "Guesswork, gone." */
    [...$('.ans').children].forEach((e, i) => { const s = part(t, T.ans + i * T.gap, T.ans + i * T.gap + .3), k = 1 - Math.pow(1 - s, 3); e.style.opacity = lim(s * 3); e.style.transform = 'scale(' + (1.34 - .34 * k) + ') rotate(' + (k - 1) * 4 + 'deg)'; });
    [['.sub', T.sub], ['.get', T.get], ['.free', T.free]].forEach(([n, at]) => { const u = out(part(t, at, at + .5)); $(n).style.opacity = u; $(n).style.transform = 'translateY(' + (1 - u) * 16 + 'px)'; });
    /* one scene melts into the next, as the site's do */
    const b = soft(t, T.go, T.go + .5); main.style.opacity = 1 - b; main.style.transform = 'translateY(' + -150 * b + 'px)'; main.style.visibility = b < 1 ? 'visible' : 'hidden';
    const e = soft(t, T.end, T.end + .95), f = soft(t, T.end, T.end + .5), n = sign(soft(t, T.sign, T.sign + .72)), ic = $('#ic'); fin.style.visibility = t > T.end ? 'visible' : 'hidden';
    if (t <= T.end) $$('.wd,.go').forEach((x) => { x.style.visibility = 'hidden'; });
    ic.style.opacity = soft(t, T.end + .1, T.end + .55); $('.tx').style.opacity = f; $('.tx').style.transform = 'translateY(' + (1 - f) * 34 + 'px)';
    ic.style.transform = 'perspective(900px) rotateX(' + (1 - e) * 58 + 'deg) translate3d(' + n[0] + 'px,' + (1 - e) * 720 * .2 + 'px,0) scale(' + (.7 + .3 * e) * n[1] + ')';
  };
}
async function open(shape) {
  const s = SHAPES[shape], b = await chromium.launch({ args: ['--force-device-scale-factor=' + s.dpr, '--window-size=' + s.w + ',' + s.h, '--hide-scrollbars', /* each layer in one piece: cut into squares, a wide soft shadow shows the joins */ '--default-tile-width=4096', '--default-tile-height=4096', '--max-untiled-layer-width=4096', '--max-untiled-layer-height=4096', '--force-gpu-mem-available-mb=4096', '--run-all-compositor-stages-before-draw', '--disable-checker-imaging'] });
  const c = await b.newContext({ viewport: null }), p = await c.newPage();
  p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await p.setContent('<!doctype html><style>' + CSS + 'html,body{width:' + s.w + 'px;height:' + s.h + 'px}' + AT[shape] + '</style><div class="main">' + MAIN + '</div>' + END
    + '<script>const calm=false,seg=(p,a,b)=>{const t=Math.min(1,Math.max(0,(p-a)/(b-a)));return t*t*(3-2*t)};' + SIGN + ';window.signoff=signoff</script>');
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(100); await p.evaluate(movement, TIME);
  return { p, seek: (t) => p.evaluate((t) => window.SEEK(t), t), shot: (f) => p.screenshot({ path: f, omitBackground: true, clip: { x: 0, y: 0, width: s.w, height: s.h } }), close: () => b.close() };
}
/* nothing in the words moves in these stretches, so one picture does for all of them */
const still = (t) => (t > TIME.free + .55 && t < TIME.go) || t > TIME.sign + .85;
module.exports = { open, SHAPES, TIME, still };
if (require.main === module) (async () => {
  const [, , what, every = 1, first = 0, ...only] = process.argv;
  if (what === 'film') { /* node site.js film <every> <offset> [frame ...] : w/site/000.png ... */
    fs.mkdirSync('w/site', { recursive: true }); const o = await open('story'), N = Math.round(TIME.len * 30), pick = only.map(Number);
    for (let i = +first; i < N; i += +every) { if (pick.length ? !pick.includes(i) : still(i / 30) && still((i - +every) / 30)) continue; await o.seek(i / 30); await o.shot('w/site/' + String(i).padStart(3, '0') + '.png'); }
    return o.close();
  }
  /* node site.js : w/site-story.png and w/site-post.png, and where everything stands */
  fs.mkdirSync('w', { recursive: true });
  for (const s of Object.keys(SHAPES)) {
    const q = await open(s); await q.seek(TIME.go - .01); await q.shot('w/site-' + s + '.png');
    console.log(s, await q.p.evaluate(() => [...document.querySelectorAll('.nav,.ln .out,.ans span,.ans em,.sub,.get,.free')].map((e) => { const r = document.createRange(); r.selectNodeContents(e); const b = e.matches('.get,.nav') ? e.getBoundingClientRect() : r.getBoundingClientRect(), k = devicePixelRatio; return e.textContent.slice(0, 12) + ' ' + [b.left, b.top, b.right, b.bottom].map((v) => Math.round(v * k)).join(' '); }).join(' | ')));
    await q.close();
  }
})();
