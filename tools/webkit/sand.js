/* the sand coming up, as the iPhone's own engine draws it: the streak's card and the totals at the foot of You */
const K = require('./kit.js');
(async () => {
  const vp = process.env.VP || 'p', p = await K.open({ mode: 'dark', vp, native: true, look: { 'fuel2.cel.v1': '100000' } }), out = [], info = {};
  const snap = async () => out.push((await p.screenshot({ type: 'jpeg', quality: 86, scale: 'css' })).toString('base64'));
  await p.evaluate(() => { fuCloseAll(); fuGo('today'); for (let i = 0; i < 24; i++) { const k = ymd(addDays(today(), -i)); if (!fuHasLog(k)) fuDayW(k).e = [{ id: 'x' + i, m: 'b', fd: fuBaseFood(BASE[0]), sn: '100 g', sm: 1, q: 1, t: 1 }]; } fuSave(); fuRender(); }); await p.waitForTimeout(900);
  const slow = (v) => p.evaluate((v) => { if (!window.__dr) { window.__dr = fuSand.draw; fuSand.draw = function (cv, W, H, D, T, o) { if (window.__p) o.p = window.__p; return window.__dr.call(this, cv, W, H, D, T, o); }; } window.__p = v; }, v);
  await slow(.2); await p.evaluate(() => { fuStreakOpen(); }); await p.waitForTimeout(1300); await snap(); await slow(.42); await p.waitForTimeout(350); await snap(); await slow(0); await p.waitForTimeout(1500); await snap();
  info.streak = await p.evaluate(() => { const c = fuSand.c, r = c && c.getBoundingClientRect(), s = document.getElementById('fuStkS').getBoundingClientRect(); return { gl: !!fuSand.gl, no: fuSand.no, bad: fuSand.bad, sure: fuSand.sure, r: r && [r.top, r.bottom, r.left, r.right].map(Math.round), s: [s.top, s.bottom].map(Math.round), z: c && getComputedStyle(c).zIndex }; });
  await p.evaluate(() => { fuCloseAll(); fuGo('you'); }); await p.waitForTimeout(700); await slow(.2); await p.evaluate(() => scrollTo(0, 99999)); await p.waitForTimeout(900); await snap(); await slow(.42); await p.waitForTimeout(350); await snap(); await slow(0); await p.waitForTimeout(2600); await snap();
  info.sums = await p.evaluate(() => { const c = fuSand.c, r = c && c.getBoundingClientRect(); return { gl: !!fuSand.gl, no: fuSand.no, r: r && [r.top, r.bottom, r.left, r.right].map(Math.round), sw: document.documentElement.scrollWidth, w: innerWidth, t: document.querySelector('#fuSums b').textContent }; });
  const W = 210, H = Math.round(W * K.VP[vp].height / K.VP[vp].width), t = await p.__ctx.browser().newPage({ viewport: { width: W * 3, height: H }, deviceScaleFactor: 1 }), half = process.env.HALF === '2' ? out.slice(3) : out.slice(0, 3);
  await t.setContent('<body style="margin:0;display:flex;background:#555">' + half.map((b) => '<img width="' + (W - 2) + '" height="' + H + '" style="margin-right:2px" src="data:image/jpeg;base64,' + b + '">').join('')); await t.waitForTimeout(400);
  const s = (await t.screenshot({ type: 'jpeg', quality: 70 })).toString('base64');
  if (process.env.SAVE) require('fs').writeFileSync(process.env.SAVE, Buffer.from(s, 'base64'));
  console.log('::notice title=engine::' + JSON.stringify({ v: p.__ctx.browser().version(), info, errs: p.__errs, size: s.length }));
  for (let i = 0, n = 0; i < s.length && n < 9; i += 4000, n++) console.log('::notice title=pic a ' + n + '::' + s.slice(i, i + 4000));
  await K.close();
})().catch((e) => { console.log('::notice title=engine::' + JSON.stringify(String(e.message).slice(0, 900))); process.exit(0); });
