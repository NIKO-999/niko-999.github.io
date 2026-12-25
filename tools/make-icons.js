/* The two app icons, drawn once and written to every size.
     node tools/make-icons.js            (add: colours, for Solva's seven and Solvas; colours fuel2, for the same eight with Fuel's flame) (NODE_PATH=$(npm root -g) if playwright is global)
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
function svg(app, rx, k, glow) {
  const m = MARK[app], c = glow || GLOW;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-160 -160 320 320"><defs><clipPath id="c"><rect x="-160" y="-160" width="320" height="320" rx="${rx}"/></clipPath><filter id="b" x="-60%" y="-60%" width="220%" height="220%" ${S}><feGaussianBlur stdDeviation="38"/></filter><filter id="n" ${S}><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .92  0 0 0 0 1  .55 0 0 0 -.2"/></filter><filter id="g" x="-20%" y="-20%" width="140%" height="140%" ${S}><feGaussianBlur stdDeviation="4"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -10"/></filter><mask id="m" maskUnits="userSpaceOnUse" x="-160" y="-160" width="320" height="320"><rect x="-160" y="-160" width="320" height="320" fill="#fff"/><g fill="#000">${m.hole}</g></mask></defs>` +
    `<g clip-path="url(#c)"><rect x="-160" y="-160" width="320" height="320" fill="${c[0]}"/><g filter="url(#b)">${oval(80, -60, 150, 80, c[1], -14)}${oval(30, -180, 130, 44, c[5])}${oval(-165, -115, 105, 150, c[2])}${oval(-90, 125, 180, 66, c[3], -8)}${oval(135, 150, 150, 62, c[4])}</g><rect x="-160" y="-160" width="320" height="320" filter="url(#n)" opacity=".2"/></g>` +
    `<g transform="translate(0 4) scale(${k})" fill="${INK}"><g filter="url(#g)"><g mask="url(#m)">${m.body}</g></g></g></svg>\n`;
}
/* SOLVA'S SEVEN COLOURS, the same mark on the same glow in each: node tools/make-icons.js colours. The names match LF_SKN in lift/index.html; the big ones are the iPhone's other icons (violet is the one the app ships with). */
const COLOURS = {
  violet: GLOW,
  gold: ['#2a1c0d', '#66472a', '#080502', '#d3a566', '#93683c', '#191007'],
  graphite: ['#1c1d21', '#43454d', '#040405', '#b3b7c1', '#71747e', '#0d0e10'],
  ember: ['#390e08', '#86220f', '#0a0302', '#ff6b35', '#c43a1a', '#1c0704'],
  green: ['#0b2612', '#1a5a2b', '#020602', '#4fd06b', '#1f8a3f', '#06170a'],
  teal: ['#06262a', '#0c5056', '#010607', '#36c5b8', '#178781', '#031315'],
  pink: ['#3a0d24', '#8a1f52', '#0a0207', '#ff7eb6', '#c93a7c', '#1c0611']
};
/* SOLVAS HAS AN ICON OF ITS OWN: the mark over its rice terraces, drawn by the app's own terraces() so the two are one picture. The sky is deeper than the app's, because a white bar has to stand on it. */
function solvas(app) {
  const src = fs.readFileSync(path.join(ROOT, 'lift', 'index.html'), 'utf8'), a = src.indexOf('function terraces('), z = src.indexOf('/* a palm frond');
  const terraces = new Function('var sd = 7, R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;' + src.slice(a, z) + ';return terraces;')();
  /* Fuel's flame stands where Lift's sun is, and a pale tip on a pale sun is one shape, so its sun is off to the side */
  let t = terraces(320, 320, { id: 'ic', n: 7, top: 150, sx: app === 'fuel2' ? 248 : 160, sy: app === 'fuel2' ? 66 : 78, sr: app === 'fuel2' ? 28 : 34, seed: 9, sky: '#e8935a', sun: '#fff0c9' });
  for (const [from, to] of [['#f6edd6', '#f3c98f'], ['#d6ddb9', '#a9bd80'], ['#c9d6a0', '#9cb56c']]) t = t.split(from).join(to);
  const s = svg(app || 'lift', 0, 1), i = s.indexOf('<g transform="translate(0 4)'), mark = s.slice(i, s.lastIndexOf('</svg>')), defs = s.match(/<defs>[\s\S]*?<\/defs>/)[0];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-160 -160 320 320">${defs}<g transform="translate(-160 -160)">${t.replace('<svg ', '<svg x="0" y="0" ')}</g><g opacity=".38" style="filter:blur(7px)" transform="translate(0 7)">${mark.split(INK).join('#0c2108')}</g>${mark}</svg>`;
}
(async () => {
  const b = await chromium.launch();
  const draw = async (html, n) => {
    /* drawn at 1024 and scaled down, so the grain and the blur are the same at every size */
    const p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
    await p.setContent(`<style>body{margin:0}svg{display:block;width:1024px}</style>${html}`);
    const shot = await p.screenshot(); if (n === 1024) { await p.close(); return shot; }   /* as it is: the canvas below writes a see-through layer, which Apple refuses */
    const big = shot.toString('base64');
    const out = await p.evaluate(async ([src, n]) => {
      const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode();
      const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { alpha: false });
      g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, n, n); return c.toDataURL('image/png').split(',')[1];
    }, [big, n]);
    await p.close(); return Buffer.from(out, 'base64');
  };
  if (process.argv[2] === 'colours') {
    /* FUEL HAS THE SAME EIGHT, its flame in place of the bar: colours fuel2. Asked for apart, so drawing one app's never rewrites the other's files. */
    const app = process.argv[3] === 'fuel2' ? 'fuel2' : 'lift';
    const small = path.join(ROOT, app, 'icons'), big = path.join(ROOT, app === 'lift' ? 'ios-wrapper' : 'fuel2-ios', 'assets', 'icons');
    fs.mkdirSync(small, { recursive: true }); fs.mkdirSync(big, { recursive: true });
    for (const k in COLOURS) {
      fs.writeFileSync(path.join(small, k + '.png'), await draw(svg(app, 0, 1, COLOURS[k]), 180));
      /* each app's own shipped icon is already in the build: violet for Solva. Solva Food ships gold, on request, so its violet is one of the others; its gold is kept there too, for anybody who had picked it. */
      if (app === 'fuel2' || k !== 'violet') fs.writeFileSync(path.join(big, 'AppIcon-' + k[0].toUpperCase() + k.slice(1) + '.png'), await draw(svg(app, 0, 1, COLOURS[k]), 1024));
    }
    fs.writeFileSync(path.join(small, 'solvas.png'), await draw(solvas(app), 180)); fs.writeFileSync(path.join(big, 'AppIcon-Solvas.png'), await draw(solvas(app), 1024));
    await b.close(); return;
  }
  for (const app of ['lift', 'fuel2']) {
    const glow = app === 'fuel2' ? COLOURS.gold : GLOW;   /* Solva is violet, Solva Food is gold, on request */
    fs.writeFileSync(path.join(ROOT, app, 'icon.svg'), svg(app, 72, 1, glow));
    const ios = path.join(ROOT, app === 'lift' ? 'ios-wrapper' : 'fuel2-ios', 'assets', 'icon-only.png');
    for (const [f, sz, k] of [['icon-180.png', 180, 1], ['icon-192.png', 192, 1], ['icon-512.png', 512, 1], ['icon-maskable-512.png', 512, MARK[app].mask], [ios, 1024, 1]]) {
      fs.writeFileSync(path.isAbsolute(f) ? f : path.join(ROOT, app, f), await draw(svg(app, 0, k, glow), sz));
    }
  }
  await b.close();
})();
