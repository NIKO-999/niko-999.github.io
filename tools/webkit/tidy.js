/* two questions of the iPhone's own engine: is the clear button level with the words, and does a page know it has scrolled */
const K = require('./kit.js');
(async () => {
  const p = await K.open({ mode: 'dark', vp: 'p', native: true, look: { 'fuel2.cel.v1': '100000' } }), out = [], info = {}, z = (n) => p.waitForTimeout(n);
  const snap = async (clip) => out.push((await p.screenshot({ type: 'jpeg', quality: 80, scale: 'css', clip })).toString('base64'));
  await p.evaluate(() => { fuCloseAll(); fuGo('today'); }); await z(600);
  await p.evaluate(() => fuAddSheet('b', tk())); await z(600); await p.fill('#fuQ', 'chicken'); await z(600); await snap({ x: 0, y: 60, width: 390, height: 140 });
  await p.evaluate(() => { fuCloseAll(); fuGo('you'); }); await z(600); await p.click('#fuTargetCard'); await z(800);
  const read = () => p.evaluate(() => { const s = document.querySelector('#fuYouTarget'), b = s.querySelector('.fu-sh-bd'); return { top: Math.round(b.scrollTop), cls: s.className, op: getComputedStyle(s.querySelector('.fu-sh-hd'), '::after').opacity, ev: window.__ev || 0, raf: window.__raf || 0 }; });
  await p.evaluate(() => { document.querySelector('#fuYouTarget .fu-sh-bd').addEventListener('scroll', () => { window.__ev = (window.__ev || 0) + 1; }); (function f() { window.__raf = (window.__raf || 0) + 1; requestAnimationFrame(f); })(); });
  info.a = await read(); await p.evaluate(() => { document.querySelector('#fuYouTarget .fu-sh-bd').scrollTop = 330; }); await z(700); info.b = await read();
  await snap({ x: 0, y: 0, width: 390, height: 190 });
  await p.evaluate(() => { document.querySelector('#fuYouTarget .fu-sh-bd').scrollTop = 200; }); await z(700); info.c = await read();
  try { await p.mouse.move(200, 500); await p.mouse.wheel(0, 90); await z(800); info.d = await read(); } catch (e) { info.d = String(e.message).slice(0, 80); }
  await snap({ x: 0, y: 0, width: 390, height: 190 });
  const t = await p.__ctx.browser().newPage({ viewport: { width: 390, height: 530 }, deviceScaleFactor: 1 });
  await t.setContent('<body style="margin:0;background:#555">' + out.map((b) => '<img width="390" style="display:block;margin-bottom:4px" src="data:image/jpeg;base64,' + b + '">').join('')); await t.waitForTimeout(400);
  const s = (await t.screenshot({ type: 'jpeg', quality: 62 })).toString('base64');
  if (process.env.SAVE) require('fs').writeFileSync(process.env.SAVE, Buffer.from(s, 'base64'));
  console.log('::notice title=engine::' + JSON.stringify({ v: p.__ctx.browser().version(), info, errs: p.__errs, size: s.length }));
  for (let i = 0, n = 0; i < s.length && n < 9; i += 4000, n++) console.log('::notice title=pic a ' + n + '::' + s.slice(i, i + 4000));
  await K.close();
})().catch((e) => { console.log('::notice title=engine::' + JSON.stringify(String(e.message).slice(0, 900))); process.exit(0); });
