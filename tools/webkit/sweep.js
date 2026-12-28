/* OPENS AND CLOSES EVERY SHEET, CARD AND MENU IN SOLVA FOOD AND PRINTS WHAT IS WRONG AS JSON.
     node sweep.js
   env  BROWSER=chromium|webkit   APP=<folder to serve>   TOOLS=<folder with node_modules/playwright-core>
        MODE=dark,light  VP=p,s,l (390x844, 320x568, 430x932)  ONLY=<part of a name>  SEED=kj  ICON=solvas  SHOTS=<folder>  PART=1/3
        QUICK=1 leaves out the closing tests
   Every request off this machine is refused. Exit 1 when there is a fault. */
const K = require('./kit.js'), { LIST } = require('./list.js'), fs = require('fs'), path = require('path');
const MODES = (process.env.MODE || 'dark').split(','), VPS = (process.env.VP || 'p,s').split(','), ONLY = process.env.ONLY || '', SHOTS = process.env.SHOTS || '', QUICK = !!process.env.QUICK;
const [PA, PB] = (process.env.PART || '1/1').split('/').map(Number);
/* SEED=kj: kilojoules, ounces, pounds, the longest figures there are. ICON=solvas: the Solvas look */
const SEED = process.env.SEED === 'kj' ? { un: { e: 'kJ', g: 'oz', w: 'floz', b: 'st', h: 'ft' } } : {}, LOOK = Object.assign({ 'fuel2.cel.v1': '100000' }, process.env.ICON ? { 'fuel2.icon.v1': process.env.ICON } : {});
const faults = [], opened = {}, info = [];
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

/* ---- in the page ---- */
function tools() {
  window.__snapS = JSON.stringify(S);
  const vis = (e) => { for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const c = getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .05) return false; } return true; };
  const inter = (a, b) => { const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return w > 0 && h > 0 ? [w, h] : null; };
  const name = (e) => (e.id ? '#' + e.id : e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : e.tagName.toLowerCase()) + ' "' + (e.getAttribute('aria-label') || e.textContent || e.value || '').trim().replace(/\s+/g, ' ').slice(0, 40) + '"';
  /* what a box is cut to by the scrollers and rounded corners over it, up to the surface itself */
  const clip = (e, r, root) => { let q = { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; for (let x = e.parentElement; x; x = x.parentElement) { const c = getComputedStyle(x); if (/(auto|scroll|hidden|clip)/.test(c.overflowX + c.overflowY)) { const b = x.getBoundingClientRect(); q = { left: Math.max(q.left, b.left), right: Math.min(q.right, b.right), top: Math.max(q.top, b.top), bottom: Math.min(q.bottom, b.bottom) }; } if (x === root) break; } return q.right - q.left > 1 && q.bottom - q.top > 1 ? { ...q, width: q.right - q.left, height: q.bottom - q.top } : null; };
  window.__look = (root) => {
    const out = [], W = innerWidth, H = innerHeight, T = [], B = [];
    root.querySelectorAll('*').forEach((e) => {
      if (/^(svg|path|circle|rect|line|g|option|script|style)$/i.test(e.tagName)) return;
      const own = [...e.childNodes].filter((n) => n.nodeType === 3 && n.nodeValue.trim());
      const press = /^(BUTTON|A|INPUT|SELECT|TEXTAREA|LABEL)$/.test(e.tagName);
      if (!own.length && !press) return;
      if (!vis(e)) return;
      if (own.length) {
        const g = document.createRange(); let u = null;
        own.forEach((n) => { g.selectNodeContents(n); [...g.getClientRects()].forEach((r) => { if (r.width < 1) return; u = u ? { left: Math.min(u.left, r.left), right: Math.max(u.right, r.right), top: Math.min(u.top, r.top), bottom: Math.max(u.bottom, r.bottom) } : { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; }); });
        if (u) {
          const c = clip(e, u, root), cs = getComputedStyle(e); let own2 = u;
          if (/(hidden|clip)/.test(cs.overflowX)) { const b = e.getBoundingClientRect(); own2 = { ...u, left: Math.max(u.left, b.left), right: Math.min(u.right, b.right) }; }
          if (c) { const q = { left: Math.max(c.left, own2.left), right: Math.min(c.right, own2.right), top: c.top, bottom: c.bottom }; if (q.right - q.left > 1) T.push({ e, r: q }); }
          /* words cut by their own box with no dots to say so */
          if (/(hidden|clip)/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 1 && cs.textOverflow !== 'ellipsis') out.push('words cut: ' + name(e) + ' ' + e.scrollWidth + ' in ' + e.clientWidth);
          if (/(hidden|clip)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 3 && cs.webkitLineClamp === 'none') out.push('words cut below: ' + name(e) + ' ' + e.scrollHeight + ' in ' + e.clientHeight);
          if (c && own2.right > own2.left && (Math.max(c.left, own2.left) < -1 || Math.min(c.right, own2.right) > W + 1)) out.push('words off the side: ' + name(e) + ' ' + Math.round(own2.left) + '..' + Math.round(own2.right) + ' of ' + W);
          /* words sticking out of the button they are in */
          const bt = e.closest('button, a, select'); if (bt && root.contains(bt)) { const b = bt.getBoundingClientRect(); if (own2.left < b.left - 2 || own2.right > b.right + 2 || u.top < b.top - 3 || u.bottom > b.bottom + 3) out.push('words outside their button: ' + name(bt) + ' ' + [u.left - b.left, b.right - u.right, u.top - b.top, b.bottom - u.bottom].map(Math.round)); }
        }
      }
      if (press && getComputedStyle(e).pointerEvents !== 'none') { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; const c = clip(e, r, root); if (c) B.push({ e, r: c, f: r }); if (r.left < -1 || r.right > W + 1) { if (c && (c.left < -1 || c.right > W + 1)) out.push('control off the side: ' + name(e) + ' ' + Math.round(r.left) + '..' + Math.round(r.right)); } }
    });
    const rel = (a, b) => a.contains(b) || b.contains(a), floats = (e) => { for (let x = e; x && x !== root; x = x.parentElement) { const q = getComputedStyle(x).position; if (q === 'sticky') return true; } return false; };
    /* a button that sits in the room a field keeps for it is where it belongs */
    const inBox = (a, b) => { if (!/^(INPUT|SELECT)$/.test(a.e.tagName)) return false; const cs = getComputedStyle(a.e), r = a.f, l = r.left + parseFloat(cs.paddingLeft), q = r.right - parseFloat(cs.paddingRight); return b.f.left >= q - 4 || b.f.right <= l + 4; };
    for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { if (rel(T[i].e, T[j].e)) continue; const x = inter(T[i].r, T[j].r); if (x && x[0] > 2 && x[1] > 4 && !floats(T[i].e) && !floats(T[j].e)) out.push('words on words: ' + name(T[i].e) + ' and ' + name(T[j].e) + ' ' + x.map(Math.round)); }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { if (rel(B[i].e, B[j].e)) continue; const x = inter(B[i].r, B[j].r); if (x && !inBox(B[i], B[j]) && !inBox(B[j], B[i]) && x[0] > 3 && x[1] > 3 && !floats(B[i].e) && !floats(B[j].e) && B[i].e.htmlFor !== B[j].e.id) out.push('control on control: ' + name(B[i].e) + ' and ' + name(B[j].e) + ' ' + x.map(Math.round)); }
    T.forEach((t) => B.forEach((b) => { if (rel(t.e, b.e) || (t.e.closest('label') && t.e.closest('label').contains(b.e))) return; const x = inter(t.r, b.r); if (x && x[0] > 3 && x[1] > 5 && !floats(t.e) && !floats(b.e)) { if (b.e.parentElement && b.e.parentElement.contains(t.e) && /tap|sel|fvw/i.test(b.e.className + b.e.parentElement.className)) return; out.push('words under a control: ' + name(t.e) + ' and ' + name(b.e) + ' ' + x.map(Math.round)); } }));
    /* what is drawn is what is pressed: the middle of each control has to be that control */
    B.forEach((b) => { if (b.e.tagName === 'LABEL' || b.r.height < b.f.height * .6) return; const h = document.elementFromPoint((b.r.left + b.r.right) / 2, (b.r.top + b.r.bottom) / 2); const hb = h && h.closest('button'); if (h && !rel(b.e, h) && !floats(h) && !(hb && inBox(b, { f: hb.getBoundingClientRect() })) && !(h.closest('label') && h.closest('label').contains(b.e)) && !(b.e.parentElement && b.e.parentElement.contains(h) && /tap/.test(h.className))) out.push('control covered: ' + name(b.e) + ' by ' + name(h)); });
    return [...new Set(out)];
  };
  window.__size = (s) => {
    const r = s.getBoundingClientRect(), hd = s.querySelector('.fu-sh-hd'), bd = s.querySelector('.fu-sh-bd'), ft = s.querySelector('.fu-sh-ft'), gr = s.querySelector('.fu-grab'), page = s.classList.contains('is-page'), mid = s.classList.contains('is-mid');
    const o = { top: Math.round(r.top), h: Math.round(r.height), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), H: innerHeight, W: innerWidth, page, mid };
    if (bd) {
      /* as tall as what is in it, worked out from the parts and not from the card */
      const kids = [...bd.children].filter((x) => x.getBoundingClientRect().height > 0), cs = getComputedStyle(bd); let need = 0;
      if (kids.length) { const a = kids[0].getBoundingClientRect(), z = kids[kids.length - 1].getBoundingClientRect(); const lm = (function q(x) { const m = parseFloat(getComputedStyle(x).marginBottom) || 0; return x.lastElementChild && !x.lastChild.nodeValue ? Math.min(m, q(x.lastElementChild)) : Math.min(0, m); })(kids[kids.length - 1]); need = z.bottom - a.top + lm + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom); }
      if (bd.scrollHeight <= bd.clientHeight + 1) need = Math.min(need, bd.clientHeight);
      o.body = Math.round(bd.clientHeight); o.content = Math.round(Math.max(need, bd.scrollHeight > bd.clientHeight + 1 ? bd.scrollHeight : 0));
      o.want = Math.round((hd ? hd.offsetHeight : 0) + (gr && gr.offsetHeight ? gr.offsetHeight + 8 : 0) + Math.max(need, bd.scrollHeight > bd.clientHeight + 1 ? bd.scrollHeight : need) + (ft && !ft.hidden ? ft.offsetHeight : 0));
      o.scrolls = bd.scrollHeight > bd.clientHeight + 1; o.max = page ? innerHeight : innerHeight - (mid ? 48 : 24) - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-t')) || 0);
      o.sideways = bd.scrollWidth - bd.clientWidth;
    } else { o.content = Math.round(s.scrollHeight); o.want = o.content; o.max = innerHeight; o.scrolls = false; o.sideways = s.scrollWidth - s.clientWidth; }
    return o;
  };
  /* every frame from the press on: where the surface is, how solid, how tall, and what is behind it */
  window.__rec = (sel) => {
    const F = window.__F = []; let on = true; const t0 = performance.now();
    window.__recStop = () => { on = false; return F; };
    (function step() {
      if (!on) return;
      const all = [...document.querySelectorAll(sel)], s = all[all.length - 1];
      const f = { t: Math.round(performance.now() - t0), n: document.querySelectorAll('.fu-sheet').length, sc: document.querySelectorAll('.fu-scrim, .fu-popx').length, y: Math.round(scrollY) };
      if (s) { const r = s.getBoundingClientRect(), c = getComputedStyle(s); f.top = +r.top.toFixed(1); f.h = +r.height.toFixed(1); f.o = +(+c.opacity).toFixed(2); const b = s.querySelector('.fu-sh-bd'); if (b) { const k = b.querySelector('*'); f.bo = +(+getComputedStyle(b).opacity).toFixed(2); if (k) f.in = +(k.getBoundingClientRect().top - r.top).toFixed(1); f.lay = [...b.querySelectorAll('button, input, h2, b')].slice(0, 12).map((x) => Math.round(x.getBoundingClientRect().top - r.top)).join(); } }
      F.push(f); requestAnimationFrame(step);
    })();
  };
  window.__home = (v) => {
    fuMenuClose(); stack.slice().forEach((s) => { s.busy = false; s.close(true); });
    document.querySelectorAll('.fu-sheet, .fu-scrim, .fu-pop, .fu-popx, .fu-dbd, .fu-dbds, .fu-cel').forEach((x) => x.remove());
    S = JSON.parse(window.__snapS); fuDay = tk(); fuWkO = false; fuWkM = null; youOpen = null; const t = document.querySelector('#fuToast'); t.classList.remove('is-up');
    fuGo(v); window.scrollTo(0, 0);
  };
  window.__left = () => ({ sheets: [...document.querySelectorAll('.fu-sheet')].map((x) => x.id || '(ask)'), scrims: document.querySelectorAll('.fu-scrim').length, pops: document.querySelectorAll('.fu-pop').length, popx: document.querySelectorAll('.fu-popx').length, y: Math.round(scrollY), st: stack.length, foc: document.activeElement ? document.activeElement.tagName + '#' + document.activeElement.id : 'none' });
}

/* ---- driving it ---- */
const W = (p, ms) => p.waitForTimeout(ms);
async function press(p, sel) {
  const h = p.locator(sel).locator('visible=true').first();
  await h.scrollIntoViewIfNeeded(); await h.tap();
}
async function step(p, s) {
  if (typeof s === 'string') return press(p, s);
  if (s[0] === 'eval') return p.evaluate(s[1], s[2]);
  if (s[0] === 'fill') { await press(p, s[1]); await p.fill(s[1], s[2]); return W(p, 120); }
  if (s[0] === 'wait') return W(p, s[1]);
  if (s[0] === 'tapif') { const n = await p.locator(s[1]).locator('visible=true').count(); if (n) return press(p, s[1]); }
}
async function goto(p, L) {
  await p.evaluate((v) => __home(v), L.view); await W(p, 260);
  for (const s of L.steps.slice(0, -1)) { await step(p, s); await W(p, typeof s === 'string' ? 620 : 60); }
}
const last = (L) => L.steps[L.steps.length - 1];
async function openIt(p, L) { await step(p, last(L)); }
const key = (L, vp, mode) => mode + ' ' + vp + ' ' + L.n;

async function one(p, L, vp, mode) {
  const bad = (what, more) => faults.push({ where: L.n, viewport: vp, mode, what, ...(more || {}) });
  /* 1. open it, watching every frame */
  await goto(p, L);
  await p.evaluate((s) => __rec(s), L.el);
  try { await openIt(p, L); } catch (e) { bad('could not be opened', { err: e.message.split('\n')[0] }); return; }
  await W(p, 900);
  const F = await p.evaluate(() => __recStop()), sel = L.el;
  const there = await p.evaluate((s) => { const a = [...document.querySelectorAll(s)], x = a[a.length - 1]; if (!x) return null; x.id2 = 1; window.__sheet = x; return { id: x.id, size: __size(x), look: __look(x), title: (x.querySelector('h2') || {}).textContent || x.getAttribute('aria-label') }; }, sel);
  if (!there) { bad('did not open'); return; }
  opened[L.n] = 1;
  if (SHOTS) await p.screenshot({ path: path.join(SHOTS, (mode[0] + vp + '-' + L.n).replace(/[^a-z0-9-]+/gi, '_') + '.png') });
  const z = there.size; info.push({ n: key(L, vp, mode), h: z.h, want: z.want, body: z.body, content: z.content, H: z.H });
  /* 2. its height against what is in it */
  if (z.page) { if (Math.abs(z.h - z.H) > 2) bad('a page that does not fill the screen', { h: z.h, screen: z.H }); }
  else if (z.h < Math.min(z.want, z.max) - 3) bad('SHORTER THAN WHAT IS IN IT', { height: z.h, wants: z.want, most: Math.round(z.max), body: z.body, content: z.content });
  if (z.mid || L.pop) { const off = (z.top + z.bottom) / 2 - z.H / 2; if (Math.abs(off) > 14) bad('not in the middle', { off: Math.round(off) }); }
  if (z.top < -1 || z.bottom > z.H + 1 || z.left < -1 || z.right > z.W + 1) bad('past the edge of the screen', { box: [z.left, z.top, z.right, z.bottom] });
  if (z.sideways > 1) bad('its body is wider than it is', { by: z.sideways });
  there.look.forEach((x) => bad(x, { at: 'top' }));
  if (z.scrolls) {
    const more = await p.evaluate(async () => { const s = __sheet, b = s.querySelector('.fu-sh-bd'), out = []; for (const q of [.5, 1]) { b.scrollTop = (b.scrollHeight - b.clientHeight) * q; await new Promise((r) => setTimeout(r, 90)); __look(s).forEach((x) => out.push([q === 1 ? 'foot' : 'middle', x])); } const k = [...b.querySelectorAll('button, input, p, a')].filter((x) => x.offsetHeight && getComputedStyle(x).visibility !== 'hidden').pop(), r = k && k.getBoundingClientRect(), B = b.getBoundingClientRect(); const end = r ? Math.round(B.bottom - r.bottom) : 0; b.scrollTop = 0; return { out, end }; });
    more.out.forEach((x) => bad(x[1], { at: x[0] })); if (more.end < -1) bad('its last thing cannot be scrolled into view', { by: more.end });
  }
  const thr = await p.evaluate(() => { const s = __sheet, b = s.getBoundingClientRect(), o = {}; let t = 0, n = 0; for (let y = 8; y < innerHeight; y += 12) for (let x = 8; x < innerWidth; x += 12) { if (y >= b.top - 1 && y <= b.bottom + 1 && x >= b.left - 1 && x <= b.right + 1) continue; t++; const q = document.elementFromPoint(x, y), k = q && q.closest('.fu-sheet'); if (!k || k === s) continue; n++; const c = q.closest('button, a, input'); if (c) o[c.id || (c.getAttribute('aria-label') || c.textContent).trim().slice(0, 24)] = 1; } return { of: t, n, o: Object.keys(o).slice(0, 12), under: [...document.querySelectorAll('.fu-sheet')].filter((x) => x !== s).map((x) => (x.id || 'ask') + ' seen at ' + getComputedStyle(x).opacity) }; });
  if (thr.n) bad('WHAT IS UNDER IT CAN STILL BE PRESSED: no shade over the sheet it opened from', { points: thr.n + ' of ' + thr.of + ' outside it', answers: thr.o, under: thr.under });
  /* 3. the way in: no blank frame, no jump, nothing moving once it has landed */
  const n0 = F.length ? F[0].n : 0, up = L.ask ? F.findIndex((f) => f.n > n0) : 0, A = F.slice(Math.max(0, up)).filter((f) => f.top != null);
  if (A.length > 3 && !L.noclose) {
    const end = A[A.length - 1], land = A.findIndex((f, i) => i > 0 && Math.abs(f.top - end.top) < .6 && f.o > .98), tl = land >= 0 ? A[land].t - A[0].t : -1;
    if (land < 0) bad('never came to rest', { frames: A.slice(-4) });
    else {
      if (tl > 700) bad('slow to land', { ms: tl });
      const after = A.slice(land + 1); const mv = after.find((f) => Math.abs(f.top - end.top) > 1.5 || Math.abs(f.h - end.h) > 1.5); if (mv) bad('moves again after it has landed', { at: mv.t, top: mv.top, h: mv.h, end: [end.top, end.h] });
      const later = after.filter((f) => f.t > A[land].t + 60), far = (a, b) => { const q = a.split(','), w = b.split(','); return q.length !== w.length || q.some((v, i) => Math.abs(v - w[i]) > 3); }, sh = later.find((f) => f.lay !== undefined && far(f.lay, end.lay)); if (sh) bad('what is in it shifts after it has landed', { at: sh.t, was: sh.lay, now: end.lay });
    }
    /* a sheet that takes another's place starts at that one's height and settles to its own, one way: only a change of direction is a fault */
    for (let i = 1; i < A.length; i++) { const d = A[i].top - A[i - 1].top, dt = A[i].t - A[i - 1].t; if (!z.mid && !L.pop && d > 3 && A.slice(0, i).some((f, j) => j && f.top - A[j - 1].top < -3)) { bad('goes back down on its way up', { at: A[i].t, by: +d.toFixed(1) }); break; } if (A[i].o < A[i - 1].o - .08) { bad('dims on its way in', { at: A[i].t, from: A[i - 1].o, to: A[i].o }); break; } }
    const none = F.findIndex((f, i) => i > 0 && f.top == null && F[i - 1].top != null); if (none > 0) bad('gone for a frame on its way in', { at: F[none].t });
  }
  if (QUICK || L.noclose) return;
  /* 4. every way out */
  const want = L.back || null, stay = L.stay || 0;
  const ways = L.pop ? ['escape'] : ['x', 'escape', 'shade'];
  for (const way of ways) {
    await goto(p, L); const y0 = await p.evaluate(() => { const b = [...document.querySelectorAll('.fu-sheet .fu-sh-bd')].pop(); return { y: Math.round(scrollY), b: b ? Math.round(b.scrollTop) : null }; });
    let y1 = null; try { await openIt(p, L); } catch (e) { bad('could not be opened a second time', { way, err: e.message.split('\n')[0] }); continue; }
    y1 = y0; await W(p, 620);
    const has = await p.evaluate((s) => { const a = [...document.querySelectorAll(s)], x = a[a.length - 1]; window.__sheet = x; return !!x; }, sel); if (!has) { bad('did not open the second time', { way }); continue; }
    const beforeY = await p.evaluate(() => Math.round(scrollY));
    await p.evaluate((s) => __rec(s), sel);
    if (way === 'escape') await p.keyboard.press('Escape');
    else if (way === 'x') { const ok = await p.evaluate(() => { const x = __sheet.querySelector('.fu-sh-hd .fu-x, .fu-sh-hd .fu-hbk'); if (!x) return null; const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); if (!ok) { bad('has no X and no arrow'); continue; } await p.touchscreen.tap(ok[0], ok[1]); }
    else { const at = await p.evaluate(() => { const r = __sheet.getBoundingClientRect(); const y = r.top > 60 ? r.top / 2 : r.bottom < innerHeight - 40 ? (r.bottom + innerHeight) / 2 : null; return y; }); if (at == null) { await p.evaluate(() => __recStop()); continue; } await p.touchscreen.tap(Math.round((await p.evaluate(() => innerWidth)) / 2), Math.round(at)); }
    await W(p, 760);
    const G = await p.evaluate(() => __recStop()), l = await p.evaluate(() => __left()), still = await p.evaluate(() => __sheet.isConnected);
    if (still) { bad('does not close by ' + way, { left: l }); continue; }
    const top = l.sheets[l.sheets.length - 1] || null;
    if (want) { if (top !== want.slice(1)) bad('closed by ' + way + ' it does not go back to ' + want, { left: l.sheets }); }
    else if (l.sheets.length !== stay) bad('closed by ' + way + ' it leaves the wrong sheets', { left: l.sheets, wanted: stay });
    if (l.scrims !== l.sheets.length) bad('a shade is left behind', { way, scrims: l.scrims, sheets: l.sheets.length });
    if (l.pops || l.popx) bad('a menu is left behind', { way, left: l });
    if (!l.sheets.length && Math.abs(l.y - beforeY) > 2) bad('the page has moved', { way, from: beforeY, to: l.y });
    if (!l.sheets.length && Math.abs(l.y - y1.y) > 2 && typeof last(L) !== 'string') bad('the page is not where it was', { way, from: y1.y, to: l.y });
    /* the page behind answers again */
    const hit = await p.evaluate(() => { const W2 = innerWidth, H2 = innerHeight, h = document.elementFromPoint(W2 / 2, H2 / 3), t = [...document.querySelectorAll('.fu-sheet')].pop(); return { covered: !h || /fu-scrim|fu-popx/.test(h.className), inTop: t ? t.contains(h) || t.getBoundingClientRect().top > H2 / 3 || t.classList.contains('is-mid') : true, inert: !!document.querySelector('main[inert], [aria-hidden="true"] #fuToday') }; });
    if ((hit.covered && !l.sheets.length) || !hit.inTop) bad('what is behind cannot be pressed', { way, hit });
    /* the way out: it goes one way, and is gone inside half a second */
    const g1 = G.length ? G[0].n : 0, gx = L.ask ? G.findIndex((f) => f.n < g1) : -1, C = (gx > 0 ? G.slice(0, gx) : G).filter((f) => f.top != null); for (let i = 1; i < C.length; i++) { if (!want && (C[i].o > C[i - 1].o + .08 || (!z.mid && !L.pop && C[i].top < C[i - 1].top - 3))) { bad('comes back on its way out', { way, at: C[i].t }); break; } }
    if (!want && C.length && C[C.length - 1].t > 620) bad('slow to go', { way, ms: C[C.length - 1].t });
    if (G.some((f) => Math.abs(f.y - beforeY) > 2) && !want && l.sheets.length === 0) bad('the page jumps while it closes', { way, ys: [...new Set(G.map((f) => f.y))].slice(0, 5) });
  }
  /* a press beside a menu puts the menu away and does nothing else: aimed at something on the page that would answer */
  if (L.pop) {
    await goto(p, L); await openIt(p, L); await W(p, 500);
    const a = await p.evaluate((s) => { const m = document.querySelector(s), b = m.getBoundingClientRect(), x = document.querySelector('.fu-popx'); m.style.pointerEvents = x.style.pointerEvents = 'none'; let hit = null; for (let y = 60; y < innerHeight - 20 && !hit; y += 14) for (let q = 30; q < innerWidth - 20; q += 30) { if (y > b.top - 6 && y < b.bottom + 6) continue; const c = document.elementFromPoint(q, y), k = c && c.closest('button'); if (k && !k.disabled && !/fu-x|fu-hbk/.test(k.className)) { hit = [q, y, k.id || k.getAttribute('aria-label') || k.textContent.trim().slice(0, 30)]; break; } } m.style.pointerEvents = x.style.pointerEvents = ''; return hit && { x: hit[0], y: hit[1], over: hit[2], was: JSON.stringify([S.log, S.un, S.tg, S.cheat, view, stack.map((s2) => s2.id), document.querySelectorAll('.fu-dbd').length, fuWkO]) }; }, sel);
    if (a) { await p.touchscreen.tap(a.x, a.y); await W(p, 700); const b = await p.evaluate(() => ({ now: JSON.stringify([S.log, S.un, S.tg, S.cheat, view, stack.map((s2) => s2.id), document.querySelectorAll('.fu-dbd').length, fuWkO]), up: stack.map((s2) => s2.id), n: document.querySelectorAll('.fu-pop').length })); if (b.n) bad('a press beside it does not close it'); if (b.now !== a.was) bad('A PRESS BESIDE THE MENU GOES THROUGH TO THE PAGE', { pressed: a.over, sheets: b.up }); }
  }
  /* 5. closed while it is still opening, then opened again straight after */
  await goto(p, L); await openIt(p, L).catch(() => {}); await W(p, 70); await p.keyboard.press('Escape'); await W(p, 760);
  let l = await p.evaluate(() => __left()); const st = want ? null : stay;
  if (st !== null && l.sheets.length !== st) bad('closed while opening, it leaves the wrong sheets', { left: l.sheets, wanted: st }); if (l.scrims !== l.sheets.length || l.pops || l.popx) bad('closed while opening, something is left behind', { left: l });
  /* only where the thing that opens it is still there to be pressed */
  const stays = L.steps.filter((x) => typeof x === 'string').length === 1 || (stay && !L.ask);
  if (!want && stays && typeof last(L) === 'string') {
    await goto(p, L); await openIt(p, L); await W(p, 420); await p.keyboard.press('Escape'); await W(p, 60);
    let again = true; try { await p.locator(last(L)).locator('visible=true').first().tap({ timeout: 1500 }); } catch (e) { again = false; }
    await W(p, 900); const r = await p.evaluate((s) => { const a = [...document.querySelectorAll(s)], x = a[a.length - 1]; if (!x) return null; const q = x.getBoundingClientRect(); return { n: a.length, o: +getComputedStyle(x).opacity, top: Math.round(q.top), h: Math.round(q.height), left: __left() }; }, sel);
    if (!again) bad('cannot be pressed again straight after closing'); else if (!r) bad('opened again straight after closing, it is not there'); else { if (r.n !== 1 || r.left.scrims !== r.left.sheets.length) bad('opened again straight after closing, there are two', r); if (r.o < .98 || Math.abs(r.h - z.h) > 2 || Math.abs(r.top - z.top) > 2) bad('opened again straight after closing, it is not whole', { ...r, was: [z.top, z.h] }); }
    /* 6. a fast double tap on the thing that opens it */
    for (const gap of [90, 260]) {
      await goto(p, L); const S0 = await p.evaluate(() => JSON.stringify([S.log, S.mine.length, S.meals.length, S.recipes.length, S.cheat, S.wlog, S.un, S.tg])); const h = p.locator(last(L)).locator('visible=true').first(); await h.evaluate((e) => e.scrollIntoView({ block: 'center' })); await W(p, 120); const b = await h.boundingBox(); if (!b) continue; const x = b.x + b.width / 2, y = b.y + b.height / 2;
      await p.touchscreen.tap(x, y); await W(p, gap); await p.touchscreen.tap(x, y); await W(p, 900);
      const d = await p.evaluate((s) => ({ n: document.querySelectorAll(s).length, left: __left(), S: JSON.stringify([S.log, S.mine.length, S.meals.length, S.recipes.length, S.cheat, S.wlog, S.un, S.tg]) }), sel);
      if (d.n !== 1) bad('a double tap (' + gap + ' ms) ends with ' + d.n + ' of it', { left: d.left.sheets, pops: d.left.pops });
      if (d.S !== S0) bad('a double tap (' + gap + ' ms) changed the record');
      if (d.left.scrims !== d.left.sheets.length) bad('a double tap (' + gap + ' ms) leaves a shade', { left: d.left });
    }
  }
}

(async () => {
  const todo = LIST.filter((l) => !ONLY || l.n.indexOf(ONLY) >= 0).filter((_, i) => i % PB === PA - 1);
  for (const mode of MODES) for (const vp of VPS) for (const native of [true, false]) {
    const L = todo.filter((l) => (native ? !l.web : l.web)); if (!L.length) continue;
    let p = await K.open({ mode, vp, native, look: LOOK, seed: SEED }); await p.evaluate(tools);
    for (const l of L) {
      try { await one(p, l, vp, mode); } catch (e) { faults.push({ where: l.n, viewport: vp, mode, what: 'the check itself stopped', err: e.message.split('\n').slice(0, 2).join(' ') }); await p.__ctx.close(); p.__errs.forEach((x) => faults.push({ where: 'the page', viewport: vp, mode, what: x })); p = await K.open({ mode, vp, native, look: LOOK, seed: SEED }); await p.evaluate(tools); }
      if (p.__errs.length) { p.__errs.splice(0).forEach((x) => faults.push({ where: l.n, viewport: vp, mode, what: x })); }
      process.stderr.write('.');
    }
    await p.__ctx.close();
  }
  await K.close();
  const never = todo.filter((l) => !opened[l.n]).map((l) => l.n);
  console.log(JSON.stringify({ browser: K.BR, modes: MODES, viewports: VPS, listed: todo.length, opened: Object.keys(opened).length, never, faults, heights: process.env.HEIGHTS ? info : undefined }, null, 1));
  process.exit(faults.length ? 1 : 0);
})().catch((e) => { console.log(JSON.stringify({ stopped: e.message, faults }, null, 1)); process.exit(2); });
