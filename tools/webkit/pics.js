/* six screens on one small sheet, sent back as notes on the run since its files cannot be read from here */
const K = require('./kit.js');
const SETS = { a: [['today', ''], ['cal', "fuGo('cal')"], ['prog', "fuGo('prog')"], ['you', "fuGo('you');scrollTo(0,99999)"], ['streak', "fuGo('today');$('#fuStk').click()"], ['ask', "fuCloseAll();fuAsk('Delete lunch?','3 foods, 612 kcal.','Delete',()=>{})"]],
  b: [['add', "fuAddSheet('l',tk(),{})"], ['food', "fuCloseAll();fuFoodSheet(fuBaseFood(BASE[0]),{meal:'l',day:tk()})"], ['recipe', "fuCloseAll();fuRecipeSheet(S.recipes[0],{})"], ['settings', "fuCloseAll();fuGo('you');$('#fuRowSet').click()"], ['calories', "fuCloseAll();fuGo('today');fuCalSheet(tk())"], ['look', "fuCloseAll();fuGo('you');$('#fuRowLook').click()"]] };
(async () => {
  const p = await K.open({ mode: 'dark', vp: process.env.VP || 'p', native: true, look: { 'fuel2.cel.v1': '100000' } }), out = [], info = [];
  for (const [n, x] of SETS[process.env.SET || 'a']) { const e = await p.evaluate((x) => { try { (0, eval)(x); return ''; } catch (e) { return e.message; } }, x); if (e) info.push(n + ': ' + e); await p.waitForTimeout(2300); out.push((await p.screenshot({ type: 'jpeg', quality: 80, scale: 'css' })).toString('base64')); }
  const q = await p.evaluate(() => { const c = document.createElement('canvas'), g = c.getContext('webgl'), o = { chip: !!g, sum: !!document.querySelector('#fuGlow.is-gl'), conic: 'createConicGradient' in CanvasRenderingContext2D.prototype, round: 'roundRect' in CanvasRenderingContext2D.prototype, mix: CSS.supports('color', 'color-mix(in srgb, red 50%, blue)'), clip: CSS.supports('overflow', 'clip'), ua: navigator.userAgent.replace(/.*Version/, 'Version') }; return o; });
  /* the sheet is a page of its own, photographed: this engine cannot write a jpeg from a canvas */
  const W = 210, H = Math.round(W * K.VP[process.env.VP || 'p'].height / K.VP[process.env.VP || 'p'].width), t = await p.__ctx.browser().newPage({ viewport: { width: W * 3, height: H }, deviceScaleFactor: 1 }), pg = out.slice(0, 3), pg2 = out.slice(3), shot = async (L) => { await t.setContent('<body style="margin:0;display:flex;background:#555">' + L.map((b) => '<img width="' + (W - 2) + '" height="' + H + '" style="margin-right:2px" src="data:image/jpeg;base64,' + b + '">').join('')); await t.waitForTimeout(400); return (await t.screenshot({ type: 'jpeg', quality: 52 })).toString('base64'); };
  const url = ',' + await shot(process.env.HALF === '2' ? pg2 : pg);
  console.log('::notice title=engine::' + JSON.stringify({ q, info, errs: p.__errs, size: url.length }));
  const s = url.split(',')[1]; for (let i = 0, n = 0; i < s.length && n < 9; i += 4000, n++) console.log('::notice title=pic ' + (process.env.SET || 'a') + ' ' + n + '::' + s.slice(i, i + 4000));
  await K.close();
})().catch((e) => { console.log('::notice title=engine::' + JSON.stringify(e.message.slice(0, 900))); process.exit(0); });
