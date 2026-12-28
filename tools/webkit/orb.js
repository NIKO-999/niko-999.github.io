/* the sand bubble as the iPhone's own engine draws it: the button, the words coming and going, an answer */
const K = require('./kit.js');
(async () => {
  const vp = process.env.VP || 'p', p = await K.open({ mode: 'dark', vp, native: true, reduce: !!process.env.REDUCE, look: { 'fuel2.cel.v1': '100000' } }), out = [], info = {};
  const snap = async () => out.push((await p.screenshot({ type: 'jpeg', quality: 82, scale: 'css' })).toString('base64'));
  await p.evaluate(() => { const F = Capacitor.Plugins.FuelWidgets; window.__f = {}; F.addListener = async (e, f) => { window.__f[e] = f; return { remove() {} }; }; F.hear = () => new Promise((r) => { window.__end = r; }); F.hearStop = async () => { window.__end && window.__end({ text: window.__w || '' }); }; fuCloseAll(); fuGo('today'); S.orb = true; fuBarDraw(); });
  await p.waitForTimeout(1500); await snap();
  info.button = await p.evaluate(() => { const c = document.querySelector('#fuBarAdd .fu-orb'), d = c && c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; if (d) for (let i = 3; i < d.length; i += 4) if (d[i] > 60) n++; return { w: c && c.width, lit: n }; });
  await p.evaluate(() => fuOrbOpen('d', tk())); await p.waitForTimeout(1300);
  info.gl = await p.evaluate(() => document.querySelector('.fu-orbw').className);
  const words = 'Two eggs on toast and a flat white then a chicken burrito'.split(' ');
  for (let i = 1; i <= words.length; i++) { await p.evaluate((x) => { window.__w = x; if (window.__f.level) window.__f.level({ v: .7 }); window.__f.heard({ text: x }); }, words.slice(0, i).join(' ')); await p.waitForTimeout(i === words.length ? 210 : 330); if (i === 5) await snap(); }
  await snap(); info.lines = await p.evaluate(() => { const T = document.getElementById('fuOrbT'), on = [...T.querySelectorAll('i:not(.is-old)')]; return { rows: new Set(on.map((n) => n.offsetTop)).size, seen: on.map((n) => n.textContent).join(' '), grains: !!document.querySelector('.fu-orbg'), all: T.textContent }; });
  await p.waitForTimeout(1500); await snap();
  await p.evaluate(() => document.getElementById('fuOrbM').click()); await p.waitForTimeout(1500); await snap();
  info.said = await p.evaluate(() => { const b = document.getElementById('fuSaid'); return b && { t: b.textContent, h: b.offsetHeight, cut: b.scrollHeight - b.clientHeight }; });
  await p.evaluate(() => { fuCloseAll(); fuOrbOpen('d', tk()); }); await p.waitForTimeout(700);
  await p.evaluate(() => { window.__w = 'show me my stats from the past 3 months'; window.__f.heard({ text: window.__w }); document.getElementById('fuOrbM').click(); }); await p.waitForTimeout(1700); await snap();
  const W = 210, H = Math.round(W * K.VP[vp].height / K.VP[vp].width), t = await p.__ctx.browser().newPage({ viewport: { width: W * 3, height: H }, deviceScaleFactor: 1 }), half = process.env.HALF === '2' ? out.slice(3) : out.slice(0, 3);
  await t.setContent('<body style="margin:0;display:flex;background:#555">' + half.map((b) => '<img width="' + (W - 2) + '" height="' + H + '" style="margin-right:2px" src="data:image/jpeg;base64,' + b + '">').join('')); await t.waitForTimeout(400);
  const s = (await t.screenshot({ type: 'jpeg', quality: 72 })).toString('base64');
  if (process.env.SAVE) require('fs').writeFileSync(process.env.SAVE, Buffer.from(s, 'base64'));
  console.log('::notice title=engine::' + JSON.stringify({ v: p.__ctx.browser().version(), info, errs: p.__errs, size: s.length }));
  for (let i = 0, n = 0; i < s.length && n < 9; i += 4000, n++) console.log('::notice title=pic a ' + n + '::' + s.slice(i, i + 4000));
  await K.close();
})().catch((e) => { console.log('::notice title=engine::' + JSON.stringify(String(e.message).slice(0, 900))); process.exit(0); });
