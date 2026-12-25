/* THE WORDS of each ad, on nothing: the backdrop and the phones are laid in by film.py and stills.py.
   Everything is a function of time, SEEK(seconds), so a picture is just the last moment of the film.
   Text keeps 92px clear at the sides: a Reel on a tall iPhone is cropped by about 55. */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), F = path.join(process.cwd(), 'fonts');
const b64 = (f, t) => 'data:' + t + ';base64,' + fs.readFileSync(f).toString('base64');
const NR = path.join(F, 'newsreader-latin-opsz-');
const FONTS = `@font-face{font-family:Inter;src:url(${b64(ROOT + '/arc/fonts/Inter.woff2', 'font/woff2')});font-weight:100 900}
@font-face{font-family:News;src:url(${b64(NR + 'normal.woff2', 'font/woff2')});font-weight:200 800}
@font-face{font-family:News;font-style:italic;src:url(${b64(NR + 'italic.woff2', 'font/woff2')});font-weight:200 800}`;
const ICON = b64(ROOT + '/ios-wrapper/assets/icon-only.png', 'image/png');
/* the bar off the app's icon (tools/make-icons.js), in one colour */
const pill = (x, y, w, h, a) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${w / 2}" transform="translate(${x} ${y}) rotate(${a})"/>`;
const pair = (x, y, w, h, a) => pill(-x, y, w, h, -a) + pill(x, y, w, h, a);
const MARK = `<svg class="mark" viewBox="-126 -86 252 172" fill="currentColor"><path d="M-92 6 C-56 -26 56 -26 92 6" fill="none" stroke="currentColor" stroke-width="19" stroke-linecap="round"/>${pair(59, -6, 42, 150, 20)}${pair(99, 18, 36, 100, 31)}</svg>`;
const SHAPES = { story: [1080, 1920], feed: [1080, 1350] };

/* a pen stroke through a word: a hair off straight, round at both ends, a little past the word on each side */
const strike = (a, b, bow) => `<svg class="st" viewBox="0 0 1000 100" preserveAspectRatio="none"><path pathLength="1" d="M4 ${a} C 300 ${a + bow} 700 ${b - bow} 996 ${b}" vector-effect="non-scaling-stroke"/></svg>`;

const ADS = {
  crossed: {
    len: 8,
    html: `<div class="logo"><img src="${ICON}"><b>Solva</b></div><p class="kind">WORKOUT LOG</p>
      <div class="words"><p><span>Notes app.${strike(62, 44, -5)}</span></p><p><span>Paper logs.${strike(46, 60, 6)}</span></p><p><span>Guesswork.${strike(63, 47, -4)}</span></p><p class="ans"><em>Just Solva.</em></p></div>
      <p class="sub">One tap logs the set, with last time’s <br>weight right beside it.</p><div class="btn">Get Solva</div>`,
    css: `body{color:#17141d}.logo{position:absolute;left:92px;display:flex;align-items:center;gap:16px}.logo img{border-radius:23.5%;display:block}.logo b{font-weight:680;letter-spacing:-.035em}
      .kind{position:absolute;left:94px;font-weight:600;letter-spacing:.14em;color:#7a3cc4}
      .words{position:absolute;left:88px;font-family:News;font-weight:430;letter-spacing:-.022em}.words p{color:#c3bcd3;white-space:nowrap}.words span{position:relative;display:inline-block}
      .words em{color:#7a3cc4;font-weight:440;padding:0 .2em 0 .06em;margin-left:-.06em}
      .st{position:absolute;left:-3.2%;width:106.4%;top:.115em;height:.62em;overflow:visible}.st path{fill:none;stroke:#7a3cc4;stroke-width:12px;stroke-linecap:round;stroke-dasharray:1 1.2}
      .sub{position:absolute;left:92px;font-weight:450;line-height:1.36;letter-spacing:-.012em;color:#575265}
      .btn{position:absolute;left:92px;background:#7a3cc4;color:#fff;font-weight:600;letter-spacing:-.015em;border-radius:99px;box-shadow:0 0 0 9px rgba(122,60,196,.10),0 26px 50px -14px rgba(122,60,196,.45)}`,
    story: `.logo{top:232px;font-size:46px}.logo img{width:66px}.kind{top:332px;font-size:23px}.words{top:394px;font-size:158px;line-height:146px}.sub{top:996px;font-size:35px}.btn{top:1118px;font-size:35px;padding:23px 46px}`,
    feed: `.logo{top:66px;font-size:40px}.logo img{width:58px}.kind{top:148px;font-size:21px}.words{top:200px;font-size:134px;line-height:122px}.sub{top:712px;font-size:32px;width:380px}.sub br{display:none}.btn{top:886px;font-size:32px;padding:21px 42px}`
  },
  colours: {
    len: 9,
    html: `<div class="logo">${MARK}<b>Solva</b></div><h1>Log the set.<br>Beat last time.</h1>`,
    css: `body{color:#fff;text-align:center}.logo{position:absolute;left:0;right:0;display:flex;align-items:center;justify-content:center}.logo b{font-weight:660;letter-spacing:-.04em}.mark{display:block}
      h1{position:absolute;left:0;right:0;margin:0;font-weight:600;letter-spacing:-.05em}`,
    story: `.logo{top:300px;font-size:62px;gap:18px}.mark{height:52px}h1{top:408px;font-size:126px;line-height:128px}`,
    feed: `.logo{top:72px;font-size:54px;gap:16px}.mark{height:45px}h1{top:158px;font-size:112px;line-height:114px}`
  },
  pair: {
    len: 8,
    html: `<h1>Walk into the gym<br>knowing exactly<br>what to lift.</h1><p class="caps">LAST TIME’S WEIGHT BESIDE EVERY SET.<br>AND WHAT TO TRY NEXT. <b>FREE. NO ADS.</b></p><div class="btn">GET SOLVA<svg viewBox="0 0 34 26"><path d="M2 13h29M20 2.5 31 13 20 23.5"/></svg></div>`,
    css: `body{color:#17151d;text-align:center}h1{position:absolute;left:0;right:0;margin:0;font-weight:800;letter-spacing:-.042em}
      .caps{position:absolute;left:0;right:0;font-weight:350;letter-spacing:.004em;line-height:1.32;color:#26232e}.caps b{font-weight:800}
      .btn{position:absolute;left:50%;transform:translateX(-50%);display:flex;align-items:center;justify-content:center;gap:18px;background:#7a3cc4;color:#fff;font-weight:750;letter-spacing:.045em;border-radius:22px;white-space:nowrap}
      .btn svg{height:.62em;overflow:visible}.btn path{fill:none;stroke:#fff;stroke-width:4.4;stroke-linecap:round;stroke-linejoin:round}`,
    story: `h1{top:262px;font-size:100px;line-height:100px}.caps{top:582px;font-size:37px}.btn{top:1522px;font-size:41px;width:520px;height:98px}`,
    feed: `h1{top:62px;font-size:88px;line-height:88px}.caps{top:344px;font-size:33px}.btn{top:1204px;font-size:37px;width:470px;height:88px}`
  }
};

/* how each ad comes in. t is seconds */
const MOVE = `
const lim=x=>Math.max(0,Math.min(1,x)),seg=(t,a,b)=>lim((t-a)/(b-a)),out=x=>1-Math.pow(1-x,3.2),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const rise=(e,v,d=34)=>{e.style.opacity=out(v);e.style.translate='0 '+((1-out(v))*d)+'px'};
window.SEEK=(ad,t)=>{
 if(ad==='crossed'){
  $$('.words p:not(.ans)').forEach((p,i)=>{const a=[-9,.72,1.42][i],b=[.4,1.08,1.78][i],l=p.querySelector('path');rise(p,seg(t,a,a+.38),26);l.style.strokeDashoffset=1-io(seg(t,b,b+.4));l.style.opacity=t>b+.012?1:0});
  const w=io(seg(t,2.32,3.12)),e=$('.ans em');e.style.display='inline-block';e.style.clipPath='inset(-.3em '+(100-w*112)+'% -.3em -.2em)';e.style.opacity=t>2.31?1:0;
  rise($('.sub'),seg(t,2.95,3.5));rise($('.btn'),seg(t,3.15,3.7),30);
 }
};`;

async function open(ad, shape, dpr = 1) {
  const A = ADS[ad], [w, h] = SHAPES[shape], b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
  await p.setContent(`<!doctype html><style>${FONTS}*{box-sizing:border-box}html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;background:transparent}body{position:relative;font-family:Inter,sans-serif;-webkit-font-smoothing:antialiased;font-kerning:normal}p{margin:0}${A.css}${A[shape]}</style>${A.html}<script>${MOVE}</script>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(120);
  return { p, w, h, len: A.len, seek: (t) => p.evaluate(([a, t]) => window.SEEK(a, t), [ad, t]), shot: (f) => p.screenshot({ path: f, omitBackground: true }), close: () => b.close() };
}
module.exports = { ADS, SHAPES, open };
if (require.main === module) (async () => {
  if (process.argv[2] === 'film') { /* node words.js film <every> <offset> : the words being crossed out, 30 pictures a second, until nothing moves */
    fs.mkdirSync('w/film', { recursive: true }); const n = +process.argv[3] || 1, k = +process.argv[4] || 0, o = await open('crossed', 'story');
    for (let i = k; i <= 112; i += n) { await o.seek(i / 30); await o.shot('w/film/' + String(i).padStart(3, '0') + '.png'); }
    return o.close();
  }
  /* node words.js <folder> : every ad in both shapes, as it ends */
  const out = process.argv[2] || 'w'; fs.mkdirSync(out, { recursive: true });
  await Promise.all(Object.keys(ADS).flatMap((ad) => Object.keys(SHAPES).map(async (s) => { const o = await open(ad, s); await o.seek(99); await o.shot(out + '/' + ad + '-' + s + '.png'); await o.close(); })));
})();
