/* The glow behind every medal that has a picture: lift/bd/g/<the same name>.webp.

   It is what two drop-shadows cut to the medal's own shape look like (a tight bright edge and a softer light round that,
   1.5 and 7 points on a medal of 36), in the tier's colour as the app itself says it, twice the picture's size. Made here
   because a real drop-shadow is worked out again for every medal that comes into view, and a shelf has ninety.

     node tools/badge-glow.js            every one
     ONLY='^run' node tools/badge-glow.js   some

   Run it after make-badge-stills.py, and put BD_GLV up in lift/index.html or phones keep the old ones. It needs Python's
   Pillow and numpy. A medal drawn on the phone (a month's, a flat lift badge in pounds) has its glow made there: bdAura. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { chromium } = require('playwright');
const OUT = path.join(__dirname, '../lift/bd/g'), only = process.env.ONLY && new RegExp(process.env.ONLY);
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ serviceWorkers: 'block', colorScheme: 'dark' })).newPage(), R = path.join(__dirname, '..');
  await p.addInitScript(() => { window.__lfNoIntro = 1; localStorage.setItem('lift.v1', JSON.stringify({ unit: 'kg', goal: 4, tour: true, wo: [], wkSum: '9999-12-31', wkDone: '9999-12-31' })); });
  await p.route('**/*', (r) => { const u = new URL(r.request().url()), f = path.join(R, u.pathname); if (u.hostname !== 'glow.test' || !fs.existsSync(f)) return r.abort();
    if (!/index\.html$/.test(f)) return r.fulfill({ path: f }); const h = fs.readFileSync(f, 'utf8'), i = h.lastIndexOf('})();'); r.fulfill({ contentType: 'text/html', body: h.slice(0, i) + 'window.__fv=function(s){return eval(s)};' + h.slice(i) }); });
  await p.goto('http://glow.test/lift/index.html'); await p.waitForTimeout(1500);
  const list = await p.evaluate(() => { const o = [], f = window.__fv, add = (x) => { const u = f('bdStaticUrl')(x); if (!u) return; const b = f('lfCoinBtn')(x, 60); document.body.appendChild(b); o.push([u.replace(/^bd\/|\.webp.*$/g, ''), getComputedStyle(b).getPropertyValue('--gc').trim()]); b.remove(); };
    for (const unit of ['kg', 'lb']) { f('S').unit = unit; f('BADGES').forEach((b) => add({ b, d: '2026-11-01' })); f('PB_ST').forEach((r) => add({ b: f('BADGE')[r[0]], d: '2026-11-01' })); f('lfXmAll')().forEach((x) => add(Object.assign({}, x, { d: '2026-12-24' }))); } return [...new Map(o).entries()]; });
  await b.close(); const todo = list.filter((x) => !only || only.test(x[0])); fs.mkdirSync(OUT, { recursive: true });
  execFileSync('python3', ['-c', `
import sys, json, os, numpy as np
from PIL import Image, ImageFilter
src, out = sys.argv[1:3]; N = 128
e = np.clip(np.minimum(np.arange(N), np.arange(N)[::-1]) / 10., 0, 1); e = np.minimum.outer(e, e)
for k, c in json.load(sys.stdin):
    a = Image.new('L', (N, N)); a.paste(Image.open(os.path.join(src, k + '.webp')).convert('RGBA').split()[3].resize((N // 2, N // 2), Image.LANCZOS), (N // 4, N // 4))
    f = lambda im, s: np.asarray(im.filter(ImageFilter.GaussianBlur(s)), float) / 255
    A = np.asarray(a, float) / 255; s1 = f(a, N / 2 * 1.5 / 36); c1 = 1 - (1 - A) * (1 - s1); s2 = f(Image.fromarray((c1 * 255).astype('uint8')), N / 2 * 7 / 36)
    al = (1 - (1 - s1) * (1 - s2)) * e; im = np.zeros((N, N, 4), 'uint8'); im[..., :3] = [int(c[i:i + 2], 16) for i in (1, 3, 5)]; im[..., 3] = (al * 255).round()
    Image.fromarray(im).save(os.path.join(out, k + '.webp'), 'WEBP', quality=60, alpha_quality=80, method=6, exact=True)
`, path.join(OUT, '..'), OUT], { input: JSON.stringify(todo), stdio: ['pipe', 'inherit', 'inherit'] });
  console.log(todo.length, 'glows,', new Set(todo.map((x) => x[1])).size, 'colours'); process.exit(0);
})();
