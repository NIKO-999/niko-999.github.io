/* The two app icons, drawn once and written to every size.
     node tools/make-icons.js            (NODE_PATH=$(npm root -g) if playwright is global)
   Lift is a heavy bar; Fuel is a flame with that same bar cut out of it, on
   the same graphite and the same near-black, so the two read as a pair. The
   colour runs through the mark, light to deep, and the ground stays dark. Every PNG is square: the
   phone rounds the corners itself, and Apple refuses transparency. */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const INK = '#fff';   /* the mark's shape only: METAL is what it is painted with */
const METAL = ['#e6e8ed', '#b3b7c1', '#71747e'], GROUND = '#08080c';
const pill = (x, y, w, h, a) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${w / 2}" transform="translate(${x} ${y}) rotate(${a})"/>`;
const pair = (x, y, w, h, a) => pill(-x, y, w, h, -a) + pill(x, y, w, h, a);
const bar = (ink, w, out) => `<path d="M-92 6 C-56 -26 56 -26 92 6" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round"/>` + pair(59, -6, 42, 150, 20) + pair(out[0], out[1], 36, 100, 31);
const FLAME = '<path d="M14 -112 C24 -66 82 -36 82 30 C82 78 46 106 0 106 C-46 106 -82 78 -82 30 C-82 -4 -66 -28 -46 -50 C-38 -28 -28 -18 -14 -16 C-20 -54 -8 -88 14 -112Z"/>';
const MARK = {
  lift: { body: bar(INK, 19, [99, 18]) + pair(80, 8, 24, 60, 25), hole: '', mask: .8, half: 134, tall: 80 },
  fuel2: { body: FLAME, hole: `<g transform="translate(0 46) scale(.5)">${bar('#000', 24, [103, 20])}</g>`, mask: .84, half: 84, tall: 112 }
};
const ALL = 'x="-160" y="-160" width="320" height="320"';
const stops = (l) => l.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
const glow = (id, x, y, a) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="230">${stops([[0, METAL[2], a], [1, METAL[2], 0]])}</radialGradient>`;
function svg(app, rx, k) {
  const m = MARK[app], w = m.half * k;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-160 -160 320 320"><defs><clipPath id="c"><rect ${ALL} rx="${rx}"/></clipPath>` +
    `<linearGradient id="f" gradientUnits="userSpaceOnUse" x1="${-w}" y1="${-.2 * w}" x2="${w}" y2="${.2 * w}">${stops(METAL.map((c, i) => [i / 2, c, 1]))}</linearGradient>` +
    `<linearGradient id="s" gradientUnits="userSpaceOnUse" x1="0" y1="${-m.tall * k}" x2="0" y2="${m.tall * k}">${stops([[0, '#fff', .16], [.5, '#fff', 0], [.5, '#000', 0], [1, '#000', .16]])}</linearGradient>` +
    glow('p', -130, -140, .34) + glow('q', 140, 150, .3) +
    /* sRGB: the default blurs in linear light */
    `<filter id="g" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="4"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -10"/></filter>` +
    `<mask id="m" maskUnits="userSpaceOnUse" ${ALL}><rect ${ALL} fill="#fff"/><g fill="#000">${m.hole}</g></mask>` +
    `<mask id="k" maskUnits="userSpaceOnUse" ${ALL}><g transform="translate(0 4) scale(${k})" fill="${INK}"><g filter="url(#g)"><g mask="url(#m)">${m.body}</g></g></g></mask></defs>` +
    `<g clip-path="url(#c)"><rect ${ALL} fill="${GROUND}"/><rect ${ALL} fill="url(#p)"/><rect ${ALL} fill="url(#q)"/><g mask="url(#k)"><rect ${ALL} fill="url(#f)"/><rect ${ALL} fill="url(#s)"/></g></g></svg>\n`;
}
(async () => {
  const b = await chromium.launch();
  for (const app of ['lift', 'fuel2']) {
    fs.writeFileSync(path.join(ROOT, app, 'icon.svg'), svg(app, 72, .92));
    const ios = path.join(ROOT, app === 'lift' ? 'ios-wrapper' : 'fuel2-ios', 'assets', 'icon-only.png');
    for (const [f, sz, k] of [['icon-180.png', 180, .92], ['icon-192.png', 192, .92], ['icon-512.png', 512, .92], ['icon-maskable-512.png', 512, MARK[app].mask], [ios, 1024, .92]]) {
      /* drawn at 1024 and scaled down, so the shading is the same at every size */
      const p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
      await p.setContent(`<style>body{margin:0}svg{display:block;width:1024px}</style>${svg(app, 0, k)}`);
      const big = (await p.screenshot()).toString('base64');
      /* a screenshot has no alpha channel and a canvas's PNG can: Apple turns an icon away for having one */
      await p.setViewportSize({ width: sz, height: sz });
      await p.setContent(`<style>body{margin:0}img{display:block;width:${sz}px}</style><img src="data:image/png;base64,${big}">`);
      await p.evaluate(() => document.querySelector('img').decode());
      fs.writeFileSync(path.isAbsolute(f) ? f : path.join(ROOT, app, f), await p.screenshot());
      await p.close();
    }
  }
  await b.close();
})();
