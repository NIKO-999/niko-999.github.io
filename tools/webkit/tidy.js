/* the tidied pages, as the iPhone's own engine draws them, with a few figures read off them */
const K = require('./kit.js');
(async () => {
  const vp = process.env.VP || 'p', p = await K.open({ mode: 'dark', vp, native: true, look: { 'fuel2.cel.v1': '100000' } }), out = [], info = {}, half = process.env.HALF === '2' ? 2 : 1, z = (n) => p.waitForTimeout(n);
  const snap = async () => out.push((await p.screenshot({ type: 'jpeg', quality: 86, scale: 'css' })).toString('base64'));
  const shut = async (v) => { await p.evaluate((v) => { fuCloseAll(); fuDay = tk(); fuGo(v || 'today'); }, v); await z(600); };
  await shut();
  if (half === 1) {
    await p.evaluate(() => fuAddSheet('b', tk())); await z(600); await p.fill('#fuQ', 'chicken'); await z(700); await snap();
    info.search = await p.evaluate(() => { const i = document.querySelector('#fuQ'), r = i.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; });
    await shut(); await p.click('#fuViewDiary'); await z(700); await p.click('#fuMlEdit'); await z(400); await p.evaluate(() => { const L = document.querySelectorAll('#fuMealList .fu-pick'); L[0].click(); }); await z(700); await snap();
    await shut('you'); await p.click('#fuTargetCard'); await z(700); await p.evaluate(() => { document.querySelector('#fuYouTarget .fu-sh-bd').scrollTop = 330; }); await z(600); await snap();
    info.under = await p.evaluate(() => getComputedStyle(document.querySelector('#fuYouTarget .fu-sh-hd'), '::after').opacity);
  } else {
    await p.evaluate(() => fuSaveMealSheet('b', tk())); await z(700); await snap();
    await shut(); await p.evaluate(() => fuAddSheet('b', tk())); await z(700);
    info.swap = await p.evaluate(() => { document.querySelector('#fuAdd .fu-list .fu-row').click(); const g = document.querySelector('.fu-sheet.is-gone'), a = g && g.getAnimations()[0]; if (a) { a.pause(); a.currentTime = 90; } window.setTimeout = ((t) => (f, m) => t(f, m))(window.setTimeout); return { ghost: !!g, inert: !!(g && g.inert), id: stack[stack.length - 1].id, old: g && +getComputedStyle(g).opacity, now: +getComputedStyle(document.querySelector('#fuFood .fu-sh-bd')).opacity }; });
    await snap(); await z(700); info.after = await p.evaluate(() => document.querySelectorAll('.is-gone').length);
    await shut('prog'); await z(1200); await snap();
    info.sliver = await p.evaluate(() => { const o = {}; for (const v of ['cal', 'prog']) { fuGo(v); o[v] = document.documentElement.scrollHeight - innerHeight; } return o; });
  }
  const W = 230, H = Math.round(W * K.VP[vp].height / K.VP[vp].width), t = await p.__ctx.browser().newPage({ viewport: { width: W * 3, height: H }, deviceScaleFactor: 1 });
  await t.setContent('<body style="margin:0;display:flex;background:#555">' + out.map((b) => '<img width="' + (W - 2) + '" height="' + H + '" style="margin-right:2px" src="data:image/jpeg;base64,' + b + '">').join('')); await t.waitForTimeout(400);
  const s = (await t.screenshot({ type: 'jpeg', quality: 72 })).toString('base64');
  if (process.env.SAVE) require('fs').writeFileSync(process.env.SAVE, Buffer.from(s, 'base64'));
  console.log('::notice title=engine::' + JSON.stringify({ v: p.__ctx.browser().version(), info, errs: p.__errs, size: s.length }));
  for (let i = 0, n = 0; i < s.length && n < 9; i += 4000, n++) console.log('::notice title=pic a ' + n + '::' + s.slice(i, i + 4000));
  await K.close();
})().catch((e) => { console.log('::notice title=engine::' + JSON.stringify(String(e.message).slice(0, 900))); process.exit(0); });
