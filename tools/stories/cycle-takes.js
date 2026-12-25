/* EVERY CYCLE FEATURE, FILMED IN THE APP, a short take each, for the cycle film (cycle-scene.js): the real app over an invented year, being used, its clock moved one frame at a time.
     DIR=work node tools/stories/cycle-takes.js [names]     work/raw/cy/<name>/000.jpg ... 30 a second, and <name>.json: the card on it and where each press is
   THE APP DOES THE MOVING, on request ("every feature for the cycle with animations", "but keep the animation clean"): a press, a page turning, a bar growing. What the app shows at once here arrives a line at a time, in its own order, and nothing else is added. LOOK=1 keeps only one frame in ten. */
const fs = require('fs'), path = require('path'), { openApp } = require('../ads/app.js');
const OUT = path.resolve(process.env.DIR || '.') + '/raw/cy', FPS = 30;
/* off: how many days ago the last period was due. today: what is already logged today */
const CY = (off = 0, today) => { const d = {}, sx = {}, sv = {}, D = (n) => new Date(Date.UTC(2026, 9, 28 - n)).toISOString().slice(0, 10); let at = 28 + off; [28, 27, 29, 28, 30, 27].forEach((len, c) => { for (let i = 0; i < [5, 4, 5, 6, 5, 5][c]; i++) if (at - i >= 0) d[D(at - i)] = [2, 3, 2, 1, 1, 1][i]; const put = (i, a) => { if (at - i > 0) { const k = D(at - i); sx[k] = (sx[k] || []).concat(a); sv[k] = sv[k] || {}; a.forEach((x) => { if (x !== 'energy') sv[k][x] = 1; }); } }; put(0, ['cramps']); put(1, c % 2 ? ['cramps', 'tired'] : ['cramps', 'tired', 'bloating']); put(2, ['tired']); if (c === 1 || c === 4) put(3, ['cramps']); if (c === 1) put(24, ['mood']); put(13, ['energy']); put(14, ['energy']); put(25, ['cravings']); at += [27, 29, 28, 30, 27, 28][c]; });
  const c = { on: 1, cl: 28, pl: 5, d, sx, sv, rc: 1e9 }; if (today) { const k = D(0); d[k] = today.f; c.op = k; if (today.sx) { sx[k] = Object.keys(today.sx); sv[k] = today.sx; } } return c; };
const BAD = { f: 3, sx: { cramps: 2, tired: 2 } }, w = (p, m) => p.waitForTimeout(m);
const cyc = async (p) => { await p.go('cal'); await w(p, 400); await p.evaluate(() => [...document.querySelectorAll('.lf-seg button')].find((x) => x.dataset.m === 'cycle').click()); await w(p, 1500); };
const press = (p, s) => p.evaluate((s) => { const b = window.FIND(s); b.click(); }, s);
const to = (p, s, y) => p.evaluate(([s, y]) => { const e = document.querySelector(s); scrollTo(0, e.getBoundingClientRect().y + scrollY - y); }, [s, y]);
const sheet = async (p) => { await cyc(p); await press(p, '#lfCySx'); await w(p, 900); };
const hist = async (p) => { await cyc(p); await press(p, '#lfCyHistRow'); await w(p, 700); };
/* s: seconds. go: how to get there. card: what comes forward; several things are one card. act: [when, what is pressed]. back: when the card goes home, if before the end. now: what arrives in its own order, [what, from when, how far apart, how] */
const seg = (p, m) => p.evaluate((m) => [...document.querySelectorAll('.lf-seg button')].find((x) => x.dataset.m === m).click(), m), home = async (p) => { await p.go('home'); await w(p, 700); };
const LINE = [['.lf-cyc-band', 0, 0, 'fade'], ['.lf-cyc-line', .05, 0, 'draw'], ['.lf-cyc-dot', .12, .11, 'fade'], ['.lf-cyc-x', .05, .08, 'fade']];
const T = {
  ring: { s: 3.2, go: cyc, card: '.lf-cyring', now: [['.lf-cyring-c path', .1, .045, 'seg'], ['.lf-cyring-c circle', 1.45, 0, 'fade'], ['.lf-cyring-in > *', 1.2, .12, 'rise']] },
  start: { s: 2.6, cy: () => Object.assign(CY(), { sx: {}, sv: {} }), go: home, card: '^#lfCyNote', act: [[1.2, '#lfCyDid']] },
  log: { s: 2.8, go: cyc, card: '.lf-cyring', act: [[1.1, '#lfCyLog']] },
  feel: { s: 3.6, cy: () => CY(0, { f: 1 }), go: sheet, card: ['.lf-sheet.is-up .lf-cy-l', '.lf-cy-sx'], act: [[.95, 'Heavy'], [1.45, 'Cramps'], [1.85, 'Cramps'], [2.3, 'Tired'], [2.65, 'Tired']] },
  coach: { s: 3.2, cy: () => CY(0, { f: 3 }), go: async (p) => { await sheet(p); await p.evaluate(() => { document.querySelector('.lf-sheet.is-up .lf-sh-bd').scrollTop = 9999; }); await w(p, 400); }, card: ['.lf-cy-l.is-sx', '#lfCyRe'], act: [[1.0, 'Headache'], [2.0, 'Tired']] },
  rest: { s: 3.0, cy: () => CY(0, BAD), go: async (p) => { await home(p); await press(p, '#lfRdCard'); await w(p, 900); }, card: '#lfRdAsk .lf-gq-c', now: [['#lfRdAsk .lf-su-r', .5, .16, 'rise']], act: [[2.2, 'Rest today']], back: 2.15 },
  hold: { s: 2.6, cy: () => CY(0, BAD), go: async (p) => { await home(p); await p.click('#lfGo'); await w(p, 1300); }, card: ['#lfCyTop', '.lf-ex'] },
  soon: { s: 2.4, cy: () => CY(-1), go: home, card: '^#lfCyNote' },
  next: { s: 2.8, cy: () => CY(-3), go: async (p) => { await cyc(p); await to(p, '#lfCyWk7', 300); await w(p, 300); }, card: '#lfCyWk7', now: [['#lfCyWk7 .lf-cyq', .5, .18, 'rise']] },
  pattern: { s: 2.6, go: async (p) => { await cyc(p); await to(p, '#lfCyPat', 300); await w(p, 300); }, card: '#lfCyPat', now: [['#lfCyPat .lf-cyq', .5, .16, 'rise']] },
  month: { s: 2.7, go: async (p) => { await p.go('cal'); await w(p, 400); await seg(p, 'month'); await w(p, 1500); }, card: 'MONTH', now: [['.lf-cell > .lf-cym', .7, .12, 'wipe']] },
  week: { s: 2.9, go: async (p) => { await cyc(p); await to(p, '#lfCyWeek', 270); await w(p, 300); }, card: ['#lfCyWeek', '#lfCyDay'], act: [[.95, 'Week before'], [1.75, '#lfCyWeek .is-x']] },
  strong: { s: 3.0, go: async (p) => { await hist(p); await press(p, '.lf-pill[data-t="tr"]'); await w(p, 400); await to(p, '.lf-cyc-h', 330); await w(p, 300); }, card: ['.lf-cyc-h', '.lf-cyc-h ~ .lf-cyc-c'], now: [['.lf-cyk-b s', .7, .16, 'grow'], ['.lf-cyk-r em', .85, .16, 'fade']] },
  graph: { s: 3.3, go: hist, card: '#lfCyTrends', now: LINE.map((q) => [q[0], q[1] + .5, q[2], q[3]]), after: LINE, act: [[1.4, '.lf-pill[data-t="sx"]'], [2.15, '.lf-pill[data-t="per"]']] },
  list: { s: 2.9, go: async (p) => { await hist(p); await to(p, '#lfCyList', 140); await w(p, 300); }, card: '#lfCyList', now: [['.lf-cys-s', .45, .1, 'wipe']], back: 1.75, act: [[2.05, '#lfCyList .lf-cyr:nth-child(2)']] },
  recap: { s: 2.8, cy: () => { const c = CY(0, { f: 2 }); delete c.rc; return c; }, go: async (p) => { await p.evaluate(() => { window.__lfRecap = 1; }); if (!await p.$('#lfCyRecap')) { await p.go('home'); await w(p, 5000); } }, card: '#lfCyRecap .lf-gq-c', now: [['#lfCyRecap .lf-su-r', .5, .15, 'rise']] },
  past: { s: 3.2, go: async (p) => { await hist(p); await press(p, '#lfCyPast'); await w(p, 900); }, card: '.lf-cybk', act: [[.95, '13 Apr'], [1.65, 'Month before'], [2.35, '16 Mar']] },
  end: { s: 2.6, cy: () => { const c = CY(-24); c.op = new Date(Date.UTC(2026, 9, 24)).toISOString().slice(0, 10); return c; }, go: async (p) => { await cyc(p); await press(p, '#lfCyEnd'); await w(p, 900); }, card: '.lf-cy-end', back: 1.45, act: [[1.6, '.lf-cy-end button:nth-child(2)']] },
  yours: { s: 3.1, native: 1, go: async (p) => { await p.go('you'); await w(p, 500); await press(p, '[aria-label^="Cycle"]'); await w(p, 900); }, card: ['.lf-sheet.is-up .lf-cy-lab', '#lfCyBcRow', '#lfCyIrRow', '#lfCyRm', '#lfCyRn'], foot: 10, act: [[1.0, '#lfCyIr'], [1.6, '#lfCyBc'], [2.2, '#lfCyRm']] }
};
module.exports = { T, CY };
/* in the page: finds a thing by its mark or its words, and moves every animation and the clock on by one frame */
const IN = () => {
  window.__lfNoCyAsk = 1;
  window.FIND = (s) => /^[.#\[]/.test(s) ? document.querySelector(s) : [...document.querySelectorAll('.lf-sheet.is-up button, button')].filter((x) => x.getBoundingClientRect().width > 0).find((x) => { const t = (x.getAttribute('aria-label') || '').trim(), u = x.textContent.trim(); return t.startsWith(s) || t.endsWith(s) || u.startsWith(s); });
  window.MARK = () => { const n = [...document.querySelectorAll('h2,b')].find((e) => /^October 2026$/.test(e.textContent.trim())), c = [...document.querySelectorAll('.lf-cell')].pop(); let e = c; while (e && !e.classList.contains('lf-card')) e = e.parentElement; return e; };
  /* ^ is the card it is in, found by its own corners */ window.GET = (s) => { if (s[0] !== '^') return document.querySelector(s); let e = document.querySelector(s.slice(1)); while (e && e !== document.body && (parseFloat(getComputedStyle(e).borderTopLeftRadius) < 12 || e.getBoundingClientRect().width < 340)) e = e.parentElement; return e; };
  window.RECT = (c) => { const l = c === 'MONTH' ? [MARK()] : (Array.isArray(c) ? c : [c]).map(GET); const r = l.filter(Boolean).map((e) => e.getBoundingClientRect()); if (!r.length) return null; const x = Math.min(...r.map((q) => q.x)), y = Math.min(...r.map((q) => q.y)), X = Math.max(...r.map((q) => q.right)), Y = Math.max(...r.map((q) => q.bottom)), one = l.length === 1 && getComputedStyle(l[0]).borderTopLeftRadius !== '0px', m = one ? 0 : 12; return [Math.max(8, x - m), y - m, Math.min(394, X + m) - Math.max(8, x - m), Y - y + 2 * m]; };
  const EASE = 'cubic-bezier(.22,.8,.3,1)', done = new WeakSet();
  window.NEW = (list, t) => list.forEach(([s, a, gap, how]) => { const l = [...document.querySelectorAll(s)].filter((e) => !done.has(e)); l.forEach((e, i) => { done.add(e); const o = { delay: Math.max(0, a + i * gap - t) * 1000, fill: 'both', easing: EASE, duration: 480 };
    if (how === 'rise') e.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], o);
    if (how === 'fade') e.animate([{ opacity: 0 }, { opacity: getComputedStyle(e).opacity }], o);
    if (how === 'seg') e.animate([{ opacity: .16 }, { opacity: 1 }], Object.assign(o, { duration: 260 }));
    if (how === 'wipe') e.animate([{ clipPath: 'inset(-4px 100% -4px -4px)' }, { clipPath: 'inset(-4px -4px -4px -4px)' }], Object.assign(o, { duration: 420 }));
    if (how === 'grow') e.animate([{ width: '0%' }, { width: e.style.width }], Object.assign(o, { duration: 620 }));
    if (how === 'draw') e.animate([{ clipPath: 'inset(-9px 100% -9px -9px)' }, { clipPath: 'inset(-9px -9px -9px -9px)' }], Object.assign(o, { duration: 600 })); }); });
  document.getAnimations().forEach((a) => { try { a.finish(); } catch (e) {} });
  const seen = new Map(); let t = 0; window.HOLD = () => document.getAnimations().forEach((a) => { try { a.finish(); } catch (e) {} seen.set(a, -1e9); }); window.STEP = (ms) => { window.__run(ms); t += ms; document.getAnimations().forEach((a) => { if (!seen.has(a)) { seen.set(a, t - ms * .5); a.pause(); } const e = a.effect && a.effect.getComputedTiming(), at = t - seen.get(a); if (e && e.endTime !== Infinity && at >= e.endTime) a.finish(); else a.currentTime = at; }); };
};
if (require.main === module) (async () => {
  const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(T), every = +process.env.LOOK || 1; fs.mkdirSync(OUT, { recursive: true });
  for (const n of names) { const q = T[n], J = { s: q.s, back: q.back, foot: q.foot || 0, rect: [], taps: [] }; let p, at = 'open'; try {
    p = await openApp({ mode: 'dark', skin: 'ember', dpr: 3, clock: true, init: q.native && (() => { const f = () => Promise.resolve({ ok: true }); window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', platform: 'ios', Plugins: { LiftWidgets: new Proxy({}, { get: (_, k) => k === 'then' ? undefined : f }) } }; }), rec: { sex: 'f', cy: (q.cy || CY)() } });
    await p.addStyleTag({ content: '.lf-toast{display:none!important}html{scroll-behavior:auto!important}*{scrollbar-width:none!important}' });
    await p.evaluate(IN); await q.go(p); await w(p, 300); await p.evaluate(() => { HOLD(); for (let i = 0; i < 40; i++) { STEP(33); } HOLD(); });
    const dir = OUT + '/' + n; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir); const act = (q.act || []).slice(); let after = false; if (q.now) await p.evaluate((l) => NEW(l, 0), q.now);
    for (let i = 0; i < Math.round((q.s + .5) * FPS); i++) { const t = i / FPS; at = t.toFixed(2);
      if (act.length && t >= act[0][0] - 1e-6) { const [when, what] = act.shift(); J.taps.push({ t: when, w: what, r: await p.evaluate((s) => { const b = window.FIND(s), z = b.querySelector('i') && b.classList.contains('st-t') ? b.querySelector('i') : b, r = z.getBoundingClientRect(); b.click(); return [r.x, r.y, r.width, r.height]; }, what) }); if (q.after) await p.evaluate(([l, t]) => NEW(l, 0), [q.after, t]); }
      await p.evaluate((ms) => STEP(ms), 1000 / FPS);
      /* a page that grows as it is pressed takes the button with it, and the light on the button too */
      const k = J.taps[J.taps.length - 1]; if (k && !k.moved && t >= k.t) { k.moved = 1; k.r0 = k.r; const z = await p.evaluate((s) => { const b = window.FIND(s); if (!b) return null; const r = (b.querySelector('i') && b.classList.contains('st-t') ? b.querySelector('i') : b).getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }, k.w); if (z && Math.hypot(z[0] - k.r[0], z[1] - k.r[1]) < 60) k.r = z; } J.rect.push(await p.evaluate((c) => RECT(c), q.card));
      if (i % every === 0) await p.screenshot({ path: dir + '/' + String(i).padStart(3, '0') + '.jpg', type: 'jpeg', quality: 95 }); }
    fs.writeFileSync(OUT + '/' + n + '.json', JSON.stringify(J)); console.log('ok', n, J.rect.length, JSON.stringify(J.rect[0]), JSON.stringify(J.rect[J.rect.length - 15]), J.taps.length);
  } catch (e) { console.log('MISS', n, at, e.message.split('\n')[0]); if (p) await p.screenshot({ path: OUT + '/miss-' + n + '.png' }).catch(() => {}); } if (p) await p.end(); }
})();
