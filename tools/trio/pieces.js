/* Targets, streaks and sharing with NO PHONES: "too much of the same iteration and layout ... a completely different layout, but that still can kind of match this". The app itself is the picture, big and straight on, with one piece lifted out in front; the words go under it. The black at the top is on purpose: the row above runs its phones off the bottom.
   DIR=work DPR=6 node screens4.js   then   DIR=work OUT=folder [Q=2] node pieces.js */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '../..'), D = process.env.DIR || '.', OUT = process.env.OUT || D + '/out', Q = +process.env.Q || 2;
const uri = (f, t) => 'data:' + t + ';base64,' + fs.readFileSync(f).toString('base64'), SET = process.env.SET || 'pieces', im = {}; for (const n of SET === 'pieces' ? ['wk', 'sk-on', 'sk-cal', 'sh', 'sh-2', 'sh-7'] : ['pl-1', 'pl-2', 'pl-3', 'cycle', 'cycle-home', 'friends']) im[n] = uri(D + '/raw/' + n + '.png', 'image/png');
/* a piece of a screen: s which, r its box on the 402-wide screen, x,y its middle, w how wide, a its turn */
const C = (s, r, x, y, w, o = {}) => { const k = w / r[2]; return `<div class="c ${o.c || ''}" style="left:${x - w / 2}px;top:${y - r[3] * k / 2}px;width:${w}px;height:${r[3] * k}px;border-radius:${(o.q || 20) * k}px;transform:rotate(${o.a || 0}deg)"><i style="background-image:url(${im[s]});background-size:${402 * k}px auto;background-position:${-r[0] * k}px ${-r[1] * k}px"></i></div>`; };
const P = [121.2, 195.6, 159.6, 286.4], PL = [31, 204, 342, 550], L = { pieces: [
  { n: '1-targets', h: 'Muscle <b>targets</b>', p: 'Know how many sets<br>each muscle needs this week.', c: C('wk', [16, 81, 370, 341], 540, 560, 850) + C('wk', [16, 246, 370, 39], 540, 607, 980, { c: 'up', q: 13 }) },
  { n: '2-streaks', h: 'Weekly <b>streaks</b>', p: 'Hit your goal every week.<br>Busy week? Freeze it.', c: C('sk-on', [17.5, 260, 370, 341], 540, 560, 850) + C('sk-cal', [17.5, 266, 370, 46], 540, 226, 980, { c: 'up', q: 15 }) },
  { n: '3-share', h: 'Share <b>your lifts</b>', p: 'Every workout becomes a photo.<br>Pick a look and post it.', c: C('sh', P, 262, 575, 372, { a: -9, q: 14, c: 'ph dim' }) + C('sh-7', P, 818, 575, 372, { a: 9, q: 14, c: 'ph dim' }) + C('sh-2', P, 540, 560, 448, { q: 14, c: 'ph up' }) }],
  /* "I like that much more. Let's do the same with the workout plan, cycle tracker, and train together" */
  tools: [
  { n: '1-plans', h: 'Workout <b>plans</b>', p: '16 to choose from.<br>Pick one and start today.', c: C('pl-2', PL, 150, 570, 440, { q: 22, c: 'ph dim' }) + C('pl-3', PL, 930, 570, 440, { q: 22, c: 'ph dim' }) + C('pl-1', PL, 540, 560, 520, { q: 22, c: 'ph' }) + C('pl-1', [35, 657, 212, 93], 540, 868, 520, { q: 14, c: 'up wk' }) },
  { n: '2-cycle', h: 'Cycle <b>tracking</b>', p: 'Log your period and symptoms.<br>Know how hard to train today.', c: C('cycle', [17, 180, 370, 341], 540, 560, 850) + C('cycle-home', [16, 73, 370, 88], 540, 872, 980, { q: 20, c: 'up' }) },
  { n: '3-together', h: 'Train <b>together</b>', p: 'See when your friends work out.<br>Keep each other going.', c: C('friends', [17, 138, 370, 193], 540, 388, 850) + C('friends', [17, 419, 370, 64], 540, 882, 850) + C('friends', [17, 343, 370, 64], 540, 707, 980, { q: 18, c: 'up' }) }] }[SET];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 3240, height: 1440 }, deviceScaleFactor: Q });
  await p.setContent(`<style>@font-face{font-family:Inter;src:url(${uri(root + '/solva/inter-dark.woff2', 'font/woff2')});font-weight:100 900}
    *{box-sizing:border-box}html,body{margin:0;width:3240px;height:1440px;overflow:hidden;background:#030303;font-family:Inter;-webkit-font-smoothing:antialiased}
    #g{position:absolute;inset:0;background:${[540, 1620, 2700].map((x) => `radial-gradient(760px 600px at ${x}px 590px,rgba(255,107,53,.62),rgba(255,107,53,.42) 45%,rgba(255,107,53,.16) 72%,transparent)`).join(',')}}
    section{position:absolute;top:0;width:1080px;height:1440px;overflow:hidden}.c{position:absolute;overflow:hidden;isolation:isolate;background:#17171a;box-shadow:0 0 0 1.5px rgba(255,255,255,.09),0 24px 46px rgba(0,0,0,.55)}.c i{position:absolute;inset:0;background-repeat:no-repeat;mix-blend-mode:lighten}
    .c.up{background:#232327;box-shadow:0 0 0 2.5px #ff6b35,0 0 60px rgba(255,107,53,.42),0 20px 40px rgba(0,0,0,.6)}.ph i{mix-blend-mode:normal}.wk i{filter:contrast(1.36);clip-path:inset(7.6% 0 0 0)}.dim{box-shadow:0 0 0 2px rgba(255,255,255,.2),0 24px 46px rgba(0,0,0,.6);filter:brightness(.86)}
    h1{position:absolute;left:0;right:0;top:1046px;margin:0;text-align:center;font-weight:700;font-size:132px;letter-spacing:-.05em;line-height:1;color:#fff}h1 b{font-weight:inherit;color:#ff6b35}p{position:absolute;left:0;right:0;top:1208px;margin:0;text-align:center;font-size:41px;font-weight:420;letter-spacing:-.02em;line-height:1.36;color:#a1a1a8}</style>
    <div id="g"></div>${L.map((l, i) => `<section style="left:${i * 1080}px">${l.c}<h1>${l.h}</h1><p>${l.p}</p></section>`).join('')}`);
  await p.evaluate(() => document.fonts.load('700 100px Inter')); await p.waitForTimeout(1200); fs.mkdirSync(OUT, { recursive: true });
  for (const [i, l] of L.entries()) await p.screenshot({ path: OUT + '/' + SET + '-' + l.n + '.png', clip: { x: i * 1080, y: 0, width: 1080, height: 1440 } });
  await p.screenshot({ path: OUT + '/' + SET + '-all.png' }); await b.close();
})();
