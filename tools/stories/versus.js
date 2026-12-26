/* NOTES OR SOLVA: the same squat looked up in both, 1080 x 1920.   DIR=work node tools/stories/versus.js
   Asked for off another app's ad (its notes on one phone, its chart on the other). The layout is that ad's; the words, type, phone and Ember
   are ours. The notes page is drawn here and its workouts are invented, but its last two squats are the ones on Solva's own page beside it. */
const { open } = require('./open.js'), fs = require('fs');
module.exports = { get N() { return N; }, get PAGE() { return PAGE; }, get PAD() { return PAD; } };
const H = '<b>hack squat</b> ', N = [['Legs', '26 Oct', 'press 4x12, ' + H + '150 x 10'], ['Leg day', '19 Oct', H + '145 for 10?? or 9'], ['Workout', '12 Oct', 'knee bit sore, ' + H + '140'], ['Legs 2', '5 Oct', 'curls, ' + H + '3 sets same'], ['Gym', '28 Sep', H + '132.5, 9, 8, 8'], ['Legs', '21 Sep', 'abs, ' + H + '130 x lots'], ['Untitled', '14 Sep', H + 'go up next week'], ['Monday', '7 Sep', 'calves 60, ' + H + '130 x 10'], ['Leg day', '31 Aug', H + '130?'], ['Legs', '24 Aug', 'press, ' + H + '130'], ['Workout', '10 Aug', H + '127.5 felt heavy'], ['Legs', '3 Aug', H + 'see last week'],
  ['Gym', '27 Jul', 'press, ' + H + '3x8'], ['Untitled', '20 Jul', H + '125'], ['Leg day', '13 Jul', 'abs, ' + H + '125'], ['Legs', '6 Jul', H + 'forgot to write'], ['Workout', '29 Jun', H + '125 maybe'], ['Legs', '22 Jun', 'curls, ' + H + '120']];
const LOOK = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#98989f" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>';
const PAGE = (base) => `<base href="${base}/"><style>@font-face{font-family:Inter;src:url(/solva/inter-dark.woff2);font-weight:100 900}*{box-sizing:border-box;margin:0}body{width:402px;height:870px;background:#000;color:#fff;font:400 15px Inter;overflow:hidden;position:relative;letter-spacing:-.01em}
.f{position:absolute;left:18px;right:18px;top:66px;height:46px;border-radius:23px;background:#1f1f22;display:flex;align-items:center;gap:10px;padding:0 16px;font-size:18px}
.h{position:absolute;left:22px;right:22px;top:136px;display:flex;justify-content:space-between;align-items:baseline;font-size:22px;font-weight:650}.h i{font:400 16px Inter;color:#98989f}
.l{position:absolute;left:18px;right:18px;top:176px;background:#1a1a1c;border-radius:24px 24px 0 0;min-height:720px;padding:0 0 0 20px}.r{padding:13px 16px 13px 0;border-bottom:1px solid #303034}.r u{display:block;text-decoration:none;font-weight:620;font-size:18px;margin-bottom:5px}.r p{color:#98989f;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.r b{color:#f2c14b;font-weight:500}.r s{text-decoration:none;color:#d2d2d7;margin-right:8px}
img{position:absolute;left:0;top:0;width:402px}</style><div class="f">${LOOK}Hack squat</div><div class="h">Notes<i>18 found</i></div><div class="l">${N.map((r) => `<div class="r"><u>${r[0]}</u><p><s>${r[1]}</s>${r[2]}</p></div>`).join('')}</div><img src="/__r/bar-dark.png">`;
const PAD = '<svg viewBox="0 0 120 120" width="118" height="118"><defs><clipPath id="k"><rect width="120" height="120" rx="27"/></clipPath></defs><g clip-path="url(#k)"><rect width="120" height="120" fill="#f4f3ef"/><rect width="120" height="31" fill="#f2c14b"/><g stroke="#b9b8b3" stroke-width="3" stroke-linecap="round"><path d="M22 54h76M22 74h76M22 94h46"/></g></g></svg>';
if (require.main === module) (async () => {
  const o = await open(2), p = o.p, base = new URL(p.url()).origin, q = await p.context().browser().newPage({ viewport: { width: 402, height: 870 }, deviceScaleFactor: 3 });
  await q.goto(base + '/tools/stories/stage.html'); await q.setContent(PAGE(base)); await q.evaluate(() => Promise.all([document.fonts.load('600 18px Inter'), ...[...document.images].map((i) => i.decode())]));
  await q.screenshot({ path: o.DIR + '/screens/notes.png', clip: { x: 0, y: 0, width: 402, height: 869.667 } }); await q.close();
  fs.mkdirSync(o.DIR + '/out/versus', { recursive: true });
  await p.evaluate(async (PAD) => {
    await tex('notes'); await tex('trend'); FL = 1446; $('end').style.visibility = 'hidden';
    pose([{ s: 'notes', x: -250, r: 24, k: 380 }, { s: 'trend', x: 250, r: -24, k: 380 }], 1);
    say(['Your workouts', 'are in Notes.', 'So is your squat going up?']);
    $('ct').innerHTML = '<div style="position:absolute;left:32px;top:496px;filter:drop-shadow(0 14px 26px rgba(0,0,0,.6))">' + PAD + '</div><img src="/lift/icon-512.png" style="position:absolute;right:32px;top:496px;width:118px;border-radius:27px;box-shadow:0 14px 26px rgba(0,0,0,.6)">'
      + '<p style="position:absolute;top:1512px;width:1080px;text-align:center;font-size:41px;line-height:1.36;letter-spacing:-.015em;color:#a1a1a8"><span style="color:#f5f5f7;font-weight:650">Solva</span> shows what’s going up and what’s stuck.</p>';
    await Promise.all([...document.images].filter((i) => i.src).map((i) => i.decode()));
  }, PAD);
  await p.screenshot({ path: o.DIR + '/out/versus/notes-or-solva.png' }); await o.end();
})();
