/* NOTHING SWITCHES IN ONE FRAME, on request ("I want everything to have smooth transitions from page to page or opening or closing something"). Each thing is asked at the very first frame of its going or coming, with its movements held still, so a slow machine cannot make it pass or fail. The other suites have the movement off (`__lfCalm`); here it is on. */
const { chromium, chrome, BASE } = require('./lib.js');
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log(`  \x1b[32m✓\x1b[0m ${n}`); } else { fail++; console.log(`  \x1b[31m✗ FAIL\x1b[0m ${n}`, x === undefined ? '' : '→ ' + JSON.stringify(x)); } };
(async () => {
  const b = await chromium.launch({ executablePath: chrome(), args: ['--no-sandbox'] }), errors = [];
  const S0 = [['hack', 'Hack squat'], ['bench', 'Barbell bench press'], ['curl', 'Dumbbell curls']], wo = Array.from({ length: 14 }, (_, i) => ({ id: 'w' + i, d: new Date(Date.UTC(2026, 9, 27 - i * 3)).toISOString().slice(0, 10), s: 1, e: 3600001, n: 'Push', rt: null, x: S0.map(([id, n]) => ({ id, n, sets: [{ w: 60, r: 8 }, { w: 60, r: 8 }] })) }));
  const rec = { unit: 'kg', goal: 4, sex: 'f', cy: { on: 1, pl: 5, cl: 28, d: { '2026-10-05': 2, '2026-10-06': 3, '2026-10-07': 2 }, sx: {} }, tour: true, setup: true, prog: 'ppl', wkSum: '9999-12-31', wkDone: '9999-12-31', wo };
  const open = async (o = {}) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'en-GB', colorScheme: 'dark', reducedMotion: o.still ? 'reduce' : 'no-preference' });
    await c.addInitScript((r) => {
      window.__lfCalm = 1; window.__lfMove = 1; window.__lfNoIntro = 1; window.__lfNoCyAsk = 1; window.__lfNoXmas = 1;
      const R = Date, off = new R(2026, 9, 28, 18, 40).getTime() - R.now(); window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [R.now() + off])); } static now() { return R.now() + off; } };
      new MutationObserver(() => { const v = document.querySelector('.lf-cv'); if (v) v.querySelector('.lf-cv-x').click(); }).observe(document, { childList: true, subtree: true });
      if (!localStorage.getItem('lift.v1')) { localStorage.setItem('lift.mode.v1', 'dark'); localStorage.setItem('lift.v1', r); }
      /* the press, then the next frame with every movement stood at its very start */
      window.first = async (f, wait) => { f(); await new Promise((r) => requestAnimationFrame(() => r())); if (wait) await new Promise((r) => requestAnimationFrame(() => r())); document.getAnimations().forEach((a) => { if (a.playState === 'running' && a.currentTime < 200) { a.pause(); a.currentTime = 0; } }); };
      window.go = () => document.getAnimations().forEach((a) => { if (a.playState === 'paused') a.play(); });
      window.say = (q, t) => [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length && (!t || new RegExp(t).test(e.textContent)))[0];
      window.top_ = (e) => Math.round(e.getBoundingClientRect().top * 10) / 10;
      /* how plainly it can be seen: every opacity from here up */
      window.lit = (e) => { let o = 1; for (; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); o *= s.visibility === 'hidden' && e === arguments[0] ? 0 : +s.opacity; } return o; };
    }, JSON.stringify(Object.assign({}, rec, o.rec)));
    await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => errors.push(String(e))); await p.goto(`${BASE}/lift/`); await p.waitForSelector('#lfLegO'); await p.waitForTimeout(700); return p;
  };
  const left = (p) => p.evaluate(() => document.querySelectorAll('.lf-held, .lf-out, .is-old').length);

  await Promise.all([(async () => {
    const p = await open();
    /* 1. weekly set targets: what is under the list is where it was on the first frame, and does not move on the last */
    const legs = await p.evaluate(async () => {
      const d = document.querySelector('#lfLegD'), nx = document.querySelector('#lfLegs').nextElementSibling, at = () => top_(nx), o = {}, hold = async (f) => { await new Promise((r) => setTimeout(r, 450)); const a0 = at(); f(); const a = d._dr.a; a.pause(); await new Promise((r) => requestAnimationFrame(() => r())); a.currentTime = 0; const s = at(); a.currentTime = a.effect.getTiming().duration - .01; const e = at(); a.finish(); await new Promise((r) => setTimeout(r, 40)); return [a0, s, e, at()]; };
      const b = document.querySelector('#lfLegO'); o.open = await hold(() => b.click()); o.rows = [...d.querySelectorAll('.lf-vr')].slice(0, 6).map((r) => r.getAnimations().length); o.shut = await hold(() => b.click()); o.hid = d.hidden; return o;
    });
    const near = (a, b) => Math.abs(a - b) <= .6;
    ok('Weekly set targets opens from where it stood and stops where it ends: nothing under it jumps on the first frame or the last', near(legs.open[0], legs.open[1]) && near(legs.open[2], legs.open[3]) && legs.open[3] - legs.open[0] > 150, legs);
    ok('and closes the same way, all the way back', near(legs.shut[0], legs.shut[1]) && near(legs.shut[2], legs.shut[3]) && near(legs.shut[3], legs.open[0]) && legs.hid, legs);
    /* open, away and back: shutting it does not start the bars again */
    const bars = await p.evaluate(async () => { const b = () => document.querySelector('#lfLegO'), w = () => [...document.querySelectorAll('#lfLegD .lf-vr i b')].slice(0, 6).map((e) => Math.round(e.getBoundingClientRect().width)), t = (ms) => new Promise((r) => setTimeout(r, ms)); b().click(); await t(1300); document.querySelector('.lf-bar [data-v="lib"]').click(); await t(600); document.querySelector('.lf-bar [data-v="home"]').click(); await t(900); const a = w(); b().click(); await new Promise((r) => requestAnimationFrame(() => r())); const z = w(); await t(700); return [a, z]; });
    ok('and shut after a tab away and back, its bars stay as they are while it goes', bars[0].some(Boolean) && bars[0].join() === bars[1].join(), bars);
    ok('its rows come up with the list, never one at a time over an empty space', legs.rows.every((n) => !n), legs.rows);

    /* 2. a tab being left is never hidden first, so nothing on it starts again */
    const tab = await p.evaluate(async () => {
      const h = document.querySelector('#lfHome'); let hid = 0; const m = new MutationObserver(() => { if (h.hidden) hid++; }); m.observe(h, { attributes: true, attributeFilter: ['hidden'] }); const y = top_(document.querySelector('#lfGo'));
      await first(() => document.querySelector('.lf-bar [data-v="lib"]').click()); m.takeRecords(); const o = { out: h.classList.contains('lf-out'), y, y1: top_(document.querySelector('#lfGo')), lit: +getComputedStyle(h).opacity, hid }; go(); await new Promise((r) => setTimeout(r, 420)); o.end = [h.hidden, h.classList.contains('lf-out'), h.getAttribute('style') || '']; return o;
    });
    ok('a tab being left goes from where it was, and is put away after', tab.out && near(tab.y, tab.y1) && tab.lit === 1 && !tab.hid && tab.end[0] === true && !tab.end[1] && !/top|left|width/.test(tab.end[2]), tab);

    /* 3. a month to the next: the one leaving keeps its own look */
    await p.click('.lf-bar [data-v="cal"]'); await p.waitForTimeout(900);
    const mon = await p.evaluate(async () => {
      const f = (r) => { const q = r.querySelector('.lf-calnav b'); return q ? [q.textContent.trim(), getComputedStyle(q).fontSize, top_(q)] : 0; }, was = f(document.querySelector('#lfCal')); await first(() => document.querySelector('#lfCal .lf-calnav button').click()); const g = document.querySelector('.lf-held'), o = { was, g: g && f(g), now: f(document.querySelector('#lfCal')), op: g && +getComputedStyle(g).opacity }; go(); await new Promise((r) => setTimeout(r, 420)); return o;
    });
    ok('a month being left is still itself, in the same letters and place, while the next one comes in', mon.g && mon.g.join() === mon.was.join() && mon.op === 1 && mon.now[0] !== mon.was[0], mon);
    const cyc = await p.evaluate(async () => { const seg = (t) => say('#lfCal .lf-seg button', t); await first(() => seg('Cycle').click()); const a = document.querySelector('.lf-held'), o = { a: a && +getComputedStyle(a).opacity, h: !!document.querySelector('#lfCyBody') }; go(); await new Promise((r) => setTimeout(r, 600)); await first(() => seg('Month').click()); const c = document.querySelector('.lf-held'); o.b = c && +getComputedStyle(c).opacity; go(); await new Promise((r) => setTimeout(r, 500)); return o; });
    ok('Month and Cycle change hands: neither is gone in a frame', cyc.a === 1 && cyc.b === 1 && cyc.h, cyc);
    ok('and nothing of any of it is left on the page', await left(p) === 0, await left(p));
  })(), (async () => {
    /* 4. in a workout */
    const p = await open(); await p.click('#lfGo'); await p.waitForSelector('.lf-session .lf-ex'); await p.waitForTimeout(1500);
    const fold = await p.evaluate(async () => {
      const l = () => [...document.querySelectorAll('#lfExList')][0], C = () => [...l().querySelectorAll('.lf-ex')], y = C().map((c) => [c.dataset.ex, top_(c)]);
      await first(() => C()[0].querySelector('.lf-ex-n').click()); const a = C().map((c) => [c.dataset.ex, top_(c)]), g = document.querySelector('.lf-held'), o = { y, a, g: !!g, seen: g && [...g.querySelectorAll('.lf-set')].some((s) => getComputedStyle(s).visibility === 'visible') }; go(); await new Promise((r) => setTimeout(r, 600)); o.h = C()[0].offsetHeight; return o;
    });
    ok('an exercise folds: every other one sets off from where it was and what was in it is still there to fade', fold.g && fold.seen && fold.y.every((q, i) => q[0] === fold.a[i][0] && Math.abs(q[1] - fold.a[i][1]) <= 1), fold);
    const unf = await p.evaluate(async () => { const C = () => [...document.querySelector('#lfExList').querySelectorAll('.lf-ex')], y = C().map(top_); const bd = document.querySelector('.lf-session .lf-sh-bd'); bd.scrollTo = () => 0; await first(() => C()[1].querySelector('.lf-ex-n').click()); const c = C()[1], s = getComputedStyle(c), o = { y, a: C().map(top_), op: +s.opacity, clip: s.clipPath, n: c.getAnimations().length }; go(); await new Promise((r) => setTimeout(r, 1300)); o.end = [getComputedStyle(c).clipPath, +getComputedStyle(c).opacity]; return o; });
    ok('and opens: it is not simply there, and nothing under it has moved yet', unf.n > 0 && unf.op < .05 && /inset/.test(unf.clip) && unf.y.every((v, i) => Math.abs(v - unf.a[i]) <= 1) && unf.end.join() === 'none,1', unf);
    const add = await p.evaluate(async () => { const L = () => document.querySelector('#lfExList'), rows = () => [...L().querySelectorAll('.lf-ex:not(.is-fold) .lf-set')], n = rows().length, foot = () => say('#lfExList .lf-ex', '')&&[...L().querySelectorAll('.lf-ex')].pop(), y = top_(foot()); await first(() => say('#lfExList button', '^\\+? ?Set$').click()); const o = { n, n1: rows().length, y, y1: top_(foot()), same: rows()[0].getAnimations().length }; go(); await new Promise((r) => setTimeout(r, 600)); return o; });
    ok('a set added opens a place for itself, and the sets already there do not blink', add.n1 === add.n + 1 && Math.abs(add.y - add.y1) <= 1 && add.same === 0, add);
    /* a tick only ticks */
    const tick = await p.evaluate(async () => { const c = say('#lfExList .lf-ex:not(.is-fold) .lf-set:not(.is-done) .lf-chk'); c.closest('.lf-set').querySelectorAll('input').forEach((i, k) => { i.value = k ? 8 : 60; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }); c.click(); await new Promise((r) => requestAnimationFrame(() => r())); return [document.querySelectorAll('.lf-held').length, document.querySelectorAll('#lfExList .lf-set.is-done').length]; });
    ok('a tick answers at once, with nothing laid over the list', tick[0] === 0 && tick[1] >= 1, tick);
    /* the pill: put in the middle by a transform of its own */
    await p.waitForTimeout(500); await p.click('#lfSsDn'); await p.waitForTimeout(900);
    const pill = await p.evaluate(async () => { const v = document.querySelector('#lfLive'), x = () => { const r = v.getBoundingClientRect(); return Math.round(r.left + r.width / 2); }, was = x(); await first(() => v.click()); const o = [was, x()]; go(); return o; });
    ok('the workout\'s pill goes from the middle, where it is, and not from half its width to the right', Math.abs(pill[0] - 195) <= 1 && Math.abs(pill[1] - 195) <= 1, pill);
    /* finishing one brings the next up with its name and its first set in sight: measured while it was still on its way, it went past the top and the wrong set was under the thumb */
    await p.waitForTimeout(900);
    const next = await p.evaluate(async () => { const L = () => document.querySelector('#lfExList'), op = () => [...L().querySelectorAll('.lf-ex:not(.is-fold)')].filter((c) => c.querySelector('.lf-set:not(.is-done)'))[0], id = op().dataset.ex; for (let k = 0; k < 8 && op() && op().dataset.ex === id; k++) { const r = op().querySelector('.lf-set:not(.is-done)'); r.querySelectorAll('input').forEach((i, j) => { i.value = j ? 8 : 60; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }); r.querySelector('.lf-chk').click(); await new Promise((q) => setTimeout(q, 700)); } await new Promise((q) => setTimeout(q, 1200)); const bd = L().closest('.lf-sh-bd').getBoundingClientRect().top, c = op(); return c && { id, now: c.dataset.ex, nm: Math.round(top_(c) - bd), row: Math.round(top_(c.querySelector('.lf-set:not(.is-done)')) - bd) }; });
    ok('finishing an exercise brings the next one up with its name and its first set on the screen', next && next.now !== next.id && next.nm >= -2 && next.nm < 120 && next.row > 40, next);
    ok('and nothing is left over a workout', await left(p) === 0, await left(p));
  })(), (async () => {
    /* 5. cards and what a press changes on them */
    const p = await open(); await p.click('.lf-bar [data-v="lib"]'); await p.waitForTimeout(700);
    await p.evaluate(() => say('#lfLib button', '^Day workout').click()); await p.waitForSelector('#lfAiPick'); await p.waitForTimeout(700);
    const card = await p.evaluate(async () => { const s = [...document.querySelectorAll('.lf-sheet')].pop(), t = top_(s), hd = top_(s.querySelector('h2')), sg = s.querySelector('.ai-seg'), y = top_(sg); await first(() => document.querySelector('#lfAiPick').click(), 1); const o = { t, t1: top_(s), y, y1: top_(sg), hd, hd1: top_(s.querySelector('h2')) }; go(); await new Promise((r) => setTimeout(r, 620)); o.t2 = top_(s); o.st = s.querySelector('.lf-sh-bd').firstElementChild.getAttribute('style') || ''; return o; });
    ok('a card that gets taller grows from the size it was, and its name and tabs stay with it', Math.abs(card.t - card.t1) <= 1.5 && Math.abs(card.y - card.y1) <= 1.5 && Math.abs(card.hd - card.hd1) <= 1.5 && card.t2 < card.t - 60 && !/height|clip/.test(card.st), card);
    ok('with nothing left on it', await left(p) === 0, await left(p));
    /* typed words stay typed, and the box you are typing in stays the one you are in */
    await p.locator('.lf-sheet .lf-x').last().click(); await p.waitForTimeout(600);
    await p.evaluate(() => say('#lfLib button', '^Day workout').click()); await p.waitForTimeout(700); await p.evaluate(() => say('.ai-seg button', 'Paste').click()); await p.waitForTimeout(500); await p.fill('#lfPaT', 'Bench press 4x8'); await p.evaluate(() => say('.ai-seg button', 'Describe').click()); await p.waitForTimeout(40); await p.evaluate(() => say('.ai-seg button', 'Paste').click()); await p.waitForTimeout(400);
    ok('going back and forth quickly keeps what was typed', await p.inputValue('#lfPaT') === 'Bench press 4x8' && await left(p) === 0);
  })(), (async () => {
    /* 6. what came in by fading goes by fading */
    const p = await open({ rec: { sex: 'm', cy: undefined, wo: wo.map((w, i) => Object.assign({}, w, i < 3 ? { ft: ['weak'] } : {})) } }), has = await p.evaluate(() => !!document.querySelector('#lfEzCard'));
    if (has) { const q = await p.evaluate(async () => { document.querySelector('#lfEzCard').click(); await new Promise((r) => setTimeout(r, 700)); const m = document.querySelector('.lf-gq'); await first(() => m.querySelector('.lf-su-no').click()); const o = [m.isConnected, +getComputedStyle(m).opacity]; go(); await new Promise((r) => setTimeout(r, 400)); o.push(m.isConnected); return o; }); ok('a question put away fades, where it went in a single frame', q[0] && q[1] > .95 && !q[2], q); }
    const css = await p.evaluate(() => { const o = []; for (const s of document.styleSheets) { let R; try { R = s.cssRules; } catch (e) { continue; } for (const r of R) if (r.selectorText && /\.is-out\b/.test(r.selectorText) && /^(\.lf-gq|\.lf-xscr|\.lf-gol)\.is-out$/.test(r.selectorText)) o.push([r.selectorText, r.style.animationName || '', r.style.transitionProperty || '']); } return o; });
    ok('the question, the menu\'s shade and the goal all go by an animation, since a transition cannot move what one is holding', css.length === 3 && css.every((q) => q[1] === 'lf-cdout' && !q[2]), css);
    /* 7. Reduce Motion: it simply changes */
    const s = await open({ still: true }), r = await s.evaluate(async () => { document.querySelector('#lfLegO').click(); const a = [document.querySelector('#lfLegD').hidden, document.querySelector('#lfLegD').getAnimations().length]; document.querySelector('.lf-bar [data-v="cal"]').click(); a.push(document.querySelectorAll('.lf-out').length); document.querySelector('#lfCal .lf-calnav button').click(); await new Promise((q) => requestAnimationFrame(() => q())); a.push(document.querySelectorAll('.lf-held').length); return a; });
    ok('under Reduce Motion it all simply changes, with nothing laid over anything', r.join() === 'false,0,0,0', r);
  })()]);
  ok('no page errors', !errors.length, errors.slice(0, 3)); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
