/* The two app icons, drawn once and written to every size.
     node tools/make-icons.js            (NODE_PATH=$(npm root -g) if playwright is global)
   Lift is a heavy bar; Fuel is a flame with that same bar cut out of it, on
   the same violet glow, so the two read as a pair. Every PNG is square: the
   phone rounds the corners itself, and Apple refuses transparency. */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const INK = '#fbf6ff', GLOW = ['#2a1245', '#4a2080', '#050208', '#a35aed', '#6a32b0', '#12071f'];
const pill = (x, y, w, h, a) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${w / 2}" transform="translate(${x} ${y}) rotate(${a})"/>`;
const pair = (x, y, w, h, a) => pill(-x, y, w, h, -a) + pill(x, y, w, h, a);
const bar = (ink, w, out) => `<path d="M-92 6 C-56 -26 56 -26 92 6" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round"/>` + pair(59, -6, 42, 150, 20) + pair(out[0], out[1], 36, 100, 31);
const FLAME = '<path d="M14 -112 C24 -66 82 -36 82 30 C82 78 46 106 0 106 C-46 106 -82 78 -82 30 C-82 -4 -66 -28 -46 -50 C-38 -28 -28 -18 -14 -16 C-20 -54 -8 -88 14 -112Z"/>';
const MARK = {
  lift: { body: bar(INK, 19, [99, 18]) + pair(80, 8, 24, 60, 25), hole: '', mask: .8 },
  fuel2: { body: FLAME, hole: `<g transform="translate(0 46) scale(.5)">${bar('#000', 24, [103, 20])}</g>`, mask: .84 }
};
const oval = (x, y, a, b, f, r) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" transform="rotate(${r || 0})"/>`;
/* sRGB on every filter: the default blurs in linear light and leaves a hard edge in the dark corner */
const S = 'color-interpolation-filters="sRGB"';
function svg(app, rx, k) {
  const m = MARK[app], c = GLOW;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-160 -160 320 320"><defs><clipPath id="c"><rect x="-160" y="-160" width="320" height="320" rx="${rx}"/></clipPath><filter id="b" x="-60%" y="-60%" width="220%" height="220%" ${S}><feGaussianBlur stdDeviation="38"/></filter><filter id="n" ${S}><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .92  0 0 0 0 1  .55 0 0 0 -.2"/></filter><filter id="g" x="-20%" y="-20%" width="140%" height="140%" ${S}><feGaussianBlur stdDeviation="4"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -10"/></filter><mask id="m" maskUnits="userSpaceOnUse" x="-160" y="-160" width="320" height="320"><rect x="-160" y="-160" width="320" height="320" fill="#fff"/><g fill="#000">${m.hole}</g></mask></defs>` +
    `<g clip-path="url(#c)"><rect x="-160" y="-160" width="320" height="320" fill="${c[0]}"/><g filter="url(#b)">${oval(80, -60, 150, 80, c[1], -14)}${oval(30, -180, 130, 44, c[5])}${oval(-165, -115, 105, 150, c[2])}${oval(-90, 125, 180, 66, c[3], -8)}${oval(135, 150, 150, 62, c[4])}</g><rect x="-160" y="-160" width="320" height="320" filter="url(#n)" opacity=".2"/></g>` +
    `<g transform="translate(0 4) scale(${k})" fill="${INK}"><g filter="url(#g)"><g mask="url(#m)">${m.body}</g></g></g></svg>\n`;
}
(async () => {
  const b = await chromium.launch();
  for (const app of ['lift', 'fuel2']) {
    fs.writeFileSync(path.join(ROOT, app, 'icon.svg'), svg(app, 72, 1));
    const ios = path.join(ROOT, app === 'lift' ? 'ios-wrapper' : 'fuel2-ios', 'assets', 'icon-only.png');
    for (const [f, sz, k] of [['icon-180.png', 180, 1], ['icon-192.png', 192, 1], ['icon-512.png', 512, 1], ['icon-maskable-512.png', 512, MARK[app].mask], [ios, 1024, 1]]) {
      /* drawn at 1024 and scaled down, so the grain and the blur are the same at every size */
      const p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
      await p.setContent(`<style>body{margin:0}svg{display:block;width:1024px}</style>${svg(app, 0, k)}`);
      const big = (await p.screenshot()).toString('base64');
      const out = await p.evaluate(async ([src, n]) => {
        const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode();
        const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { alpha: false });
        g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, n, n); return c.toDataURL('image/png').split(',')[1];
      }, [big, sz]);
      fs.writeFileSync(path.isAbsolute(f) ? f : path.join(ROOT, app, f), Buffer.from(out, 'base64'));
      await p.close();
    }
  }
  await b.close();
})();
