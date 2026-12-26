/* NOTES OR SOLVA, MOVING: a squat looked up in Notes, then in Solva's own history. 30 frames a second, 1080 x 1920.
     how to run it is in README.md: both screens first, a frame at a time, then the film. 20 seconds.
   Asked for after the picture: "make a video out of this and show the history, like previous workout". Calm, on request: one phone at a time comes a little nearer, and what moves is the app itself. */
const fs = require('fs'), path = require('path'), FPS = 30, DIR = path.resolve(process.env.DIR || '.'), RAW = DIR + '/raw/vs';
const V = require('./versus.js'), io = (x) => { x = Math.max(0, Math.min(1, x)); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const WD = 326 /* the iPhone's larger display size, so the sets can be read in a Reel */, APP = 8.6, NOTE = 5.6;
async function app(of, me) {
  /* SOLVA: the real app over the App Store photos' invented record. Previous workouts, one opened, the squat in it opened, and every time it was done */
  const { openApp } = require('../ads/app.js'), { IN } = require('./cycle-takes.js'), src = fs.readFileSync(path.join(__dirname, '../appstore/screens.js'), 'utf8');
  const { seed } = require('../ads/app.js'), DATE = [2026, 9, 28, 18, 40], NOW = new Date(...DATE).getTime(), strong = new Function('seed', src.slice(src.indexOf('const BIG = '), src.indexOf('/* five invented')) + 'return strong;')(seed);
  fs.mkdirSync(RAW + '/app', { recursive: true });
  const p = await openApp({ mode: 'dark', skin: 'ember', dpr: 1206 / WD, w: WD, h: Math.round(WD * 874 / 402), clock: true, rec: strong(NOW), date: DATE });
  await p.addStyleTag({ content: '.lf-toast{display:none!important}html{scroll-behavior:auto!important}*{scrollbar-width:none!important}#tap{position:fixed;z-index:99999;width:58px;height:58px;margin:-29px;border-radius:50%;background:rgba(255,255,255,.26);opacity:0;pointer-events:none}' });
  await p.evaluate(IN); await p.go('lib'); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('#lfPrevOpen').click()); await p.waitForTimeout(900);
  await p.evaluate(() => { document.body.insertAdjacentHTML('beforeend', '<div id="tap"></div>'); window.TOPS = () => [...document.querySelectorAll('.lf-sheet.is-up')].pop(); HOLD(); for (let i = 0; i < 40; i++) STEP(33); HOLD(); });
  const act = [[1.3, 'Quad strength'], [3.5, 'Hack squat']];
  for (let i = 0; i < APP * FPS; i++) { const t = i / FPS;
    await p.evaluate(([t, act]) => { const q = act.find((a) => t > a[0] - .22 && t < a[0] + .34), e = document.querySelector('#tap');
      if (q && !q.r) { window.AT = window.AT || {}; if (!AT[q[1]]) { const r = [...TOPS().querySelectorAll('.lf-sh-bd button')].find((b) => b.textContent.includes(q[1])).getBoundingClientRect(); AT[q[1]] = [r.x + r.width * .42, r.y + r.height / 2]; } const u = t - q[0]; e.style.left = AT[q[1]][0] + 'px'; e.style.top = AT[q[1]][1] + 'px'; e.style.opacity = u < 0 ? 1 + u / .22 : Math.max(0, 1 - u / .34); e.style.transform = 'scale(' + (u < 0 ? 1.25 - .35 * (1 + u / .22) : .9 + u * .5) + ')'; } else e.style.opacity = 0; }, [t, act]);
    const a = act.find((x) => Math.abs(x[0] - t) < .5 / FPS); if (a) await p.evaluate((n) => { [...TOPS().querySelectorAll('.lf-sh-bd button')].find((b) => b.textContent.includes(n)).click(); }, a[1]);
    if (t >= 5.3) await p.evaluate((y) => { TOPS().querySelector('.lf-sh-bd').scrollTop = y; }, 308 * io((t - 5.3) / 2.2));
    await p.evaluate((ms) => STEP(ms), 1000 / FPS); if (i % of === me) await p.screenshot({ path: RAW + '/app/' + String(i).padStart(3, '0') + '.jpg', type: 'jpeg', quality: 94 }); }
  await p.end();
}
async function notes() { fs.mkdirSync(RAW + '/notes', { recursive: true });
  /* NOTES: every note there is, then the word typed, then what it finds */
  const { open } = require('./open.js'), o = await open(1), base = new URL(o.p.url()).origin, q = await o.p.context().browser().newPage({ viewport: { width: 402, height: 870 }, deviceScaleFactor: 3 });
  await q.goto(base + '/tools/stories/stage.html'); await q.setContent(V.PAGE(base)); await q.evaluate(() => Promise.all([document.fonts.load('600 18px Inter'), ...[...document.images].map((i) => i.decode())]));
  await q.evaluate(() => { const ALL = [['Groceries', 'Today', 'eggs, oats, chicken, rice'], ['Legs', '26 Oct', 'press 4x12, hack squat 150 x 10'], ['Wifi', '25 Oct', 'network and password'], ['Push', '24 Oct', 'bench 100, 8, 7, 6'], ['Ideas', '22 Oct', 'birthday, call Sam'], ['Leg day', '19 Oct', 'hack squat 145 for 10?? or 9'], ['Pull??', '17 Oct', 'rows 80, pulldowns same'], ['Trip', '15 Oct', 'flights, bags, charger'], ['Workout', '12 Oct', 'knee bit sore, hack squat 140'], ['Films', '9 Oct', 'the one with the boat']];
    const L = document.querySelector('.l'), F = document.querySelector('.f'), C = document.querySelector('.h i'), bar = document.querySelector('img'), A = L.cloneNode(false); A.className = 'l'; A.innerHTML = ALL.map((r) => `<div class="r"><u>${r[0]}</u><p><s>${r[1]}</s>${r[2]}</p></div>`).join(''); L.after(A);
    /* the list goes under the search box, not over it */
    const box = document.createElement('div'); box.style.cssText = 'position:absolute;left:0;right:0;top:176px;height:694px;overflow:hidden;-webkit-mask:linear-gradient(#0000,#000 18px)'; L.before(box); box.append(L, A); L.style.top = A.style.top = '0'; bar.style.zIndex = 5;
    const T = document.createElement('span'); F.lastChild.remove(); F.append(T); const W = 'Hack squat', rows = [...L.querySelectorAll('.r')], cl = (x) => Math.max(0, Math.min(1, x)), io = (x) => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }, out = (x) => 1 - Math.pow(1 - cl(x), 3);
    window.at = (t) => { const n = Math.max(0, Math.min(W.length, Math.floor((t - 1.0) / .115))), done = t - 2.3; T.innerHTML = (n ? W.slice(0, n) : '<span style="color:#98989f">Search</span>').replace(' ', '&nbsp;') + (t > .7 && (t < 2.3 || t % 1 < .5) && t < 3.4 ? '<i style="display:inline-block;width:2px;height:21px;margin-left:' + (n ? 2 : -58) + 'px;background:#f2c14b;vertical-align:-4px"></i>' : '');
      A.style.opacity = 1 - cl((done + .05) / .22); L.style.opacity = done > 0 ? 1 : 0; rows.forEach((r, i) => { const u = out((done - .1 - Math.min(i, 9) * .045) / .42); r.style.opacity = u; r.style.transform = 'translateY(' + (1 - u) * 12 + 'px)'; }); C.textContent = done < .1 ? '214 notes' : Math.max(1, Math.round(18 * out((done - .1) / .7))) + ' found'; L.style.transform = 'translateY(' + -470 * io((t - 3.5) / 2.0) + 'px)'; }; });
  for (let i = 0; i < NOTE * FPS; i++) { await q.evaluate((t) => at(t), i / FPS); await q.screenshot({ path: RAW + '/notes/' + String(i).padStart(3, '0') + '.jpg', type: 'jpeg', quality: 94, clip: { x: 0, y: 0, width: 402, height: 869.667 } }); }
  await o.end();
}
/* when: Notes until SH, Solva from A0, both together from EQ, the name from END */
const SH = 5.5, A0 = 6.4, EQ = 14.5, END = 16.4, LEN = 20.2;
async function film(of, me) {
  const o = await require('./open.js').open(1.5), p = o.p, out = DIR + '/film/vs'; fs.mkdirSync(out, { recursive: true });
  await p.evaluate(async ([PAD, K]) => {
    FL = 1612; const { SH, A0, EQ, END, NN, NA } = K, cl = (x) => Math.max(0, Math.min(1, x)), io = (x) => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }, out = (x) => 1 - Math.pow(1 - cl(x), 4), mix = (a, b, u) => a + (b - a) * u;
    const cv = (n) => { const c = document.createElement('canvas'); c.width = 1206; c.height = 2609; const t = new THREE.Texture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = R.capabilities.getMaxAnisotropy(); t.minFilter = THREE.LinearMipmapLinearFilter; TX[n] = t; return c.getContext('2d'); }, gN = cv('N'), gA = cv('A'), bar = new Image(); bar.src = '/__r/bar-dark.png'; await bar.decode();
    const put = async (g, src, over, dim, n) => { const im = new Image(); im.src = src; await im.decode(); g.globalAlpha = 1; g.drawImage(im, 0, 0); if (over) g.drawImage(bar, 0, 0, 1206, 1206 * bar.height / bar.width); if (dim) { g.globalAlpha = dim; g.fillStyle = '#000'; g.fillRect(0, 0, 1206, 2609); } TX[n].needsUpdate = true; };
    $('ct').innerHTML = '<div style="position:absolute">' + PAD + '</div><img src="/lift/icon-512.png" style="position:absolute;width:118px;border-radius:27px">'; const IC = [...$('ct').children]; IC.forEach((e) => { e.style.filter = 'drop-shadow(0 12px 22px rgba(0,0,0,.55))'; });
    const HD = [['Your workouts', 'are in Notes.', 'So is your squat going up?'], ['Solva keeps', 'every set.', 'Every workout, in order.']].map((h) => { say(h); return $('tx').firstChild.cloneNode(true); }); $('tx').innerHTML = ''; HD.forEach((e) => $('tx').append(e));
    $('ic').src = '/lift/icon-512.png'; $('es').innerHTML = '<p style="position:absolute;top:1196px;width:1080px;text-align:center;font-size:62px;font-weight:700;letter-spacing:-.04em;color:#f5f5f7">Completely free.</p><p style="position:absolute;top:1292px;width:1080px;text-align:center;font-size:43px;letter-spacing:-.015em;color:#a1a1a8">Download today</p><p style="position:absolute;top:1372px;width:1080px;text-align:center;font-size:29px;font-weight:300;color:#77777e">Only for iPhone</p>';
    await Promise.all([...document.images].filter((i) => i.src).map((i) => i.decode())); const ES = [...$('es').children], A = { name: 'Solva' };
    const F = (i) => String(i).padStart(3, '0');
    window.frame = async (t) => {
      /* f: -1 Notes is nearer, 1 Solva is, 0 both the same */
      const f = -io((t - .5) / 1.3) + 2 * io((t - SH) / 1.15) - io((t - EQ) / 1.2), nl = Math.max(0, -f), nr = Math.max(0, f), inn = out((t + .35) / 1.5), bye = io((t - END) / .75);
      const S = (s) => { const near = s < 0 ? nl : nr, far = s < 0 ? nr : nl; return { s: s < 0 ? 'N' : 'A', x: s * (250 - 42 * near + 84 * far), z: -(1 - inn) * 260 - 340 * far, r: -s * (24 - 11 * near + 7 * far + (1 - inn) * 16 + .8 * Math.sin(t * .6 + s)), k: 396 + 60 * near }; };
      await put(gN, '/__r/vs/notes/' + F(Math.min(NN, Math.max(0, Math.round(t * 30)))) + '.jpg', 0, .5 * nr, 'N'); await put(gA, '/__r/vs/app/' + F(Math.min(NA, Math.max(0, Math.round((t - A0) * 30)))) + '.jpg', 1, .5 * nl, 'A');
      const L = [S(-1), S(1)], o = cl(.45 + t / .5) * (1 - bye); pose(L, 1); ['ph', 'rf', 'pool', 'floor'].forEach((q) => { $(q).style.opacity = o; }); $('wall').style.opacity = 1 - .7 * io((t - END) / 1.2);
      /* each icon sits on its phone's outer top corner, and goes where the phone goes */
      IC.forEach((e, i) => { const q = L[i], m = Z / (Z - q.z), s = i ? 1 : -1, a = Math.abs(q.r) * R3, x = 540 + (q.x + s * q.k * (.52 * Math.cos(a) + .1 * Math.sin(a))) * m, y = 960 + (FL - 960 - 2.256 * q.k) * m, z = .84 + .16 * Math.max(0, 1 - (i ? nl : nr)); e.style.left = x - 59 - s * 6 + 'px'; e.style.top = y - 88 + 'px'; e.style.transform = 'scale(' + z + ')'; e.style.opacity = o; e.style.filter = 'brightness(' + mix(1, .42, i ? nl : nr) + ') drop-shadow(0 12px 22px rgba(0,0,0,.55))'; });
      HD.forEach((e, j) => { const a = j ? SH + .5 : -.4, b = j ? END - .1 : SH, v = out((t - a) / .8), g = io((t - b) / .5), w = Math.min(v, 1 - g); e.style.opacity = w; e.style.visibility = w > .002 ? '' : 'hidden'; e.style.transform = 'translateY(' + ((1 - v) * 34 - g * 26) + 'px)'; });
      const E = END + .5, u = out((t - E) / .8); $('end').style.visibility = u > 0 ? 'visible' : 'hidden'; lock(A, io((t - E - .45) / .9), (1 - u) * 50 - 80, cl(u * 1.4)); ES.forEach((e, j) => { const v = out((t - E - 1.1 - j * .18) / .7); e.style.opacity = v; e.style.transform = 'translateY(' + ((1 - v) * 30 - 20) + 'px)'; });
    };
  }, [V.PAD, { SH, A0, EQ, END, NN: Math.ceil(NOTE * FPS) - 1, NA: Math.ceil(APP * FPS) - 1 }]);
  const only = (process.env.F || '').split(',').filter(Boolean).map(Number), list = only.length ? only : Array.from({ length: Math.round(LEN * FPS) }, (_, i) => i).filter((i) => i % of === me);
  for (const f of list) { const to = out + '/' + String(f).padStart(4, '0') + '.png'; if (fs.existsSync(to)) continue; await p.evaluate((t) => frame(t), f / FPS); await p.screenshot({ path: to }); }
  await o.end(); console.log('part', me, 'done');
}
if (process.argv[2] === 'app') app(+process.argv[3] || 1, +process.argv[4] || 0); else if (process.argv[2] === 'notes') notes(); else film(+process.argv[2] || 1, +process.argv[3] || 0);
