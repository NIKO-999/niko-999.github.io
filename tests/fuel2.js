/* ════════════════════════════════════════════════════════════════
   FUEL2 (fuel2/) — Solva's twin for food. Every check drives the real
   app: types macros and reads the calories back, switches a unit and
   reads the record unchanged, searches and scans against a stand-in
   Open Food Facts, decodes barcodes drawn in the page, and pairs with
   the real Solva through the real worker run in this process.

   The things that fail SILENTLY are the point: a search that leaves the
   phone on a keystroke, a product from another country let in, a
   calorie figure that disagrees with its own macros, a Solva summary
   carrying an exercise name.
   ════════════════════════════════════════════════════════════════ */
const path = require('path');
const fs = require('fs');
const { chromium, chrome, BASE } = require('./lib.js');

let pass = 0, fail = 0;
/* a meal card is its foods in one line; the rows are in the list it opens */
const openEnt = async (page, m) => { await page.click('[data-meal="' + m + '"] .fu-mfd'); await page.waitForTimeout(450); await page.click('#fuMealList .is-focus .fu-ent'); await page.waitForTimeout(450); };
const nOf = async (page, m) => +(await page.getAttribute('[data-meal="' + m + '"]', 'data-n'));
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log(`  \x1b[32m✓\x1b[0m ${name}`); }
  else { fail++; console.log(`  \x1b[31m✗ FAIL\x1b[0m ${name}`
    + (extra === undefined ? '' : ` → ${JSON.stringify(extra)}`)); }
};

const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1,
  isMobile: true, hasTouch: true, locale: 'en-AU', colorScheme: 'light' };
const URL = `${BASE}/fuel2/`;
const KEY = 'fuel2.v1';
const WORKER = 'https://sched.nikorapullin.workers.dev';
const OFF = 'https://world.openfoodfacts.org';

/* the stand-in database: one Australian product, one New Zealand one, one
   from neither that a country filter upstream might still let through,
   and one with no country tag at all but an Australian barcode */
const prod = (code, name, tags, p, c, f, sq) => ({ code, product_name: name, brands: 'Brand', countries_tags: tags,
  nutriments: { proteins_100g: p, carbohydrates_100g: c, fat_100g: f }, serving_size: sq ? sq + ' g' : '', serving_quantity: sq || 0 });
const P_AU = prod('9300633812348', 'Natural yoghurt', ['en:australia'], 10, 5, 4, 170);
const P_NZ = prod('9415007012344', 'Kiwi muesli bar', ['en:new-zealand'], 6, 60, 12, 35);
const P_US = prod('0012345678905', 'Faraway crackers', ['en:united-states'], 8, 70, 10);
  /* listed by name and nothing else, three noughts on a protein bar, and
     creatine, whose noughts are real */
const P_BLANK = [
    { code: '9311111111117', product_name: 'Whey Isolate Vanilla', brands: 'Tubco,Other', serving_quantity: 30, nutriments: {}, countries_tags: ['en:australia'] },
    { code: '9311111111124', product_name: 'Cookies Protein Bar', brands: 'Barco', serving_quantity: 50, nutriments: { proteins_100g: 0, carbohydrates_100g: 0, fat_100g: 0, 'energy-kcal_100g': 0 }, countries_tags: ['en:australia'] },
    { code: '9311111111131', product_name: 'Creatine Monohydrate', brands: 'Tubco', serving_quantity: 5, nutriments: { proteins_100g: 0, carbohydrates_100g: 0, fat_100g: 0, 'energy-kcal_100g': 0 }, countries_tags: ['en:australia'] }];
const P_93 = prod('9312345678907', 'Tagless biscuits', [], 7, 65, 15);

(async () => {
  const worker = (await import('file://' + path.resolve(__dirname, '..', 'worker', 'index.js'))).default;
  const kv = new Map();
  const env = { SCHED: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); }, async list({ prefix, limit }) { return { keys: [...kv.keys()].filter((k) => k.startsWith(prefix)).slice(0, limit || 1000).map((name) => ({ name })), list_complete: true }; } } };
  /* the real worker answers the browser's requests, so the round trip is the shipped client against the shipped server */
  const viaWorker = async (route) => {
    const rq = route.request();
    const res = await worker.fetch(new Request(rq.url(), { method: rq.method(), headers: rq.headers(), body: ['GET', 'HEAD', 'OPTIONS'].includes(rq.method()) ? undefined : rq.postData() }), env);
    const h = {}; res.headers.forEach((v, k) => { h[k] = v; });
    await route.fulfill({ status: res.status, headers: h, body: Buffer.from(await res.arrayBuffer()) });
  };

  const browser = await chromium.launch({ executablePath: chrome(), args: ['--no-sandbox'] });
  /* THE LIGHT AND THE SAND ARE A GRAPHICS CHIP'S WORK and this machine has none: every page would draw them by hand,
     thirty times a second, while eight of these run side by side. So they stand still here, as in Solva's suite, but
     in the section that is about them (live: true) */
  { const nc = browser.newContext.bind(browser); browser.newContext = async (o) => { const { live, ...rest } = o || {}, c = await nc(rest); await c.addInitScript((live) => { if (!live) window.__fuCalm = 1;
      const tok = (e, k) => getComputedStyle(e).getPropertyValue(k).trim();
      /* an icon lit from inside in this colour, given as the name of a token */
      window.__litIn = (b, t) => { const i = b.querySelector('i'); return /^radial-gradient/.test(getComputedStyle(i).backgroundImage) && (tok(i, '--c') || tok(i, '--log')) === tok(document.documentElement, t); };
      /* the ring as it is drawn: how much of it, and the colour of the line half way along */
      window.__ringAt = () => { const cv = document.querySelector('#fuSum canvas'), f = Math.min(1, cv._f), a = -Math.PI / 2 + f * Math.PI, W = cv.width, R = 120 / 312 * W, p = cv.getContext('2d').getImageData(Math.round(W / 2 + R * Math.cos(a)), Math.round(W / 2 + R * Math.sin(a)), 1, 1).data; return { f: cv._f, c: [p[0], p[1], p[2]], a: p[3] }; };
      window.__nearTo = (c, t) => { const m = tok(document.documentElement, t).match(/^#(..)(..)(..)$/).slice(1).map((x) => parseInt(x, 16)); return c.every((v, i) => Math.abs(v - m[i]) < 26); };
    }, !!live); return c; }; }
  const errors = [], offReq = [], workerReq = [];
  async function ctx(seed, opts = {}) {
    const c = await browser.newContext(Object.assign({}, PHONE, opts.ctx || {}));
    if (seed) await c.addInitScript(`(() => { if (!localStorage.getItem('${KEY}')) localStorage.setItem('${KEY}', ${JSON.stringify(JSON.stringify(seed))}); })()`);
    if (!opts.ask) await c.addInitScript(() => { try { if (!localStorage.getItem('fuel2.asked.v1')) localStorage.setItem('fuel2.asked.v1', '1'); } catch (e) {} });
    /* Friends is put away in the app; the suite still reaches it through the one-phone switch */
    if (!opts.frHide) await c.addInitScript(() => { try { localStorage.setItem('fuel2.frshow.v1', '1'); } catch (e) {} });
    await c.addInitScript(() => {
      window.__copied = null;
      try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: (x) => { window.__copied = x; return Promise.resolve(); } }, configurable: true }); } catch (e) {}
    });
    await c.route(OFF + '/**', async (r) => {
      const u = new globalThis.URL(r.request().url());
      if (u.pathname === '/cgi/search.pl') {
        const t = u.searchParams.get('tag_0');
        const list = t === 'australia' ? [P_AU, P_US, P_93] : t === 'new-zealand' ? [P_NZ, P_AU] : [];
        return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ products: list }) });
      }
      const m = u.pathname.match(/\/api\/v2\/product\/(\d+)\.json$/);
      const p = m && [P_AU, P_NZ, P_US, P_93].concat(P_BLANK).find((x) => x.code === m[1]);
      /* a real lookup takes a moment, and the Scanning hold is only visible
         inside that moment: answered in no time it was a race the test lost
         now and then */
      await new Promise((res) => setTimeout(res, 250));
      return r.fulfill({ status: p ? 200 : 404, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(p ? { status: 1, product: p } : { status: 0 }) });
    });
    await c.route(WORKER + '/**', viaWorker);
    /* the lists of foods that come with the app are held back here, so every check below reads the app without
       them, as it is where they could not be read; their own section reads the real ones */
    if (!opts.foods) await c.route('**/foods-*.txt*', (r) => r.fulfill({ status: 200, contentType: 'text/plain', body: '' }));
    const page = await c.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });
    page.on('request', (r) => { const u = r.url(); if (u.startsWith(OFF)) offReq.push(u); else if (u.startsWith(WORKER)) workerReq.push(u); });
    await page.goto(opts.url || URL); await page.waitForTimeout(400);
    return { c, page };
  }
  /* a save is written just after the frame that answers a press, so the
     record is read after any pending write has landed */
  const store = (page) => page.evaluate((k) => { if (window.fuSaveNow && window.fuSaveT) fuSaveNow(); return JSON.parse(localStorage.getItem(k) || 'null'); }, KEY);
  const settle = (page) => page.waitForTimeout(420);
  /* EVERY FRAME OF A HAND-OFF, from the press: each sheet's offset from its
     rest and its height, and how many of three points down the screen land
     on no sheet, which is Today showing through (the message over a sheet
     is not a gap) */
  const frames = (page) => page.evaluate(() => { window.__fr = []; (function f() { if (!window.__fr) return;
    const sh = [...document.querySelectorAll('.fu-sheet')].map((s) => ({ id: s.id, y: Math.round(new DOMMatrixReadOnly(getComputedStyle(s).transform).m42), h: Math.round(s.getBoundingClientRect().height) }));
    const bare = [40, 200, 420].filter((y) => { const e = document.elementFromPoint(195, y); return !e || !e.closest('.fu-sheet, #fuToast'); }).length;
    window.__fr.push({ sh, bare }); requestAnimationFrame(f); })(); });
  const framesEnd = (page) => page.evaluate(() => { const r = window.__fr; window.__fr = null; return r; });
  /* a page handed to a page: no frame has a sheet off its rest, or a gap */
  const handFaults = (L) => L.filter((x) => x.bare || x.sh.some((s) => Math.abs(s.y) > 1));
  const sheetIds = (L) => [...new Set([].concat(...L.map((x) => x.sh.map((s) => s.id))))];
  const txt = async (page, sel) => ((await page.textContent(sel)) || '').trim();
  /* THE RING, EVERY FRAME: the figure in it and the arc's drawn length, read from whichever #fuSum is current. A ring that moves is
     a figure that is not yet the day's for half a second, so anything that
     reads it waits for the movement to end rather than for a number of
     milliseconds */
  const ringFr = (page) => page.evaluate(() => { window.__rf = []; (function f() { if (!window.__rf) return; const b = document.querySelector('#fuSum .fu-mid b'), a = document.querySelector('#fuSum canvas');
    if (b) window.__rf.push({ n: +b.textContent.replace(/[^\d.]/g, ''), off: a ? Math.round(a._f * 1000) / 1000 : null, sh: document.querySelectorAll('.fu-sheet').length });
    requestAnimationFrame(f); })(); });
  const ringRest = (page) => page.waitForFunction(() => !window.fuRingF, null, { timeout: 5000 }).catch(() => {});
  const ringFrEnd = async (page) => { await page.waitForTimeout(80); await ringRest(page); await page.waitForTimeout(60); return page.evaluate(() => { const r = window.__rf; window.__rf = null; return r || []; }); };
  /* how many different values a series took strictly between where it began and where it ended, and whether it only ever went one way */
  const between = (L, k) => { if (!L.length) return 0; const a = L[0][k], b = L[L.length - 1][k], lo = Math.min(a, b), hi = Math.max(a, b); return new Set(L.map((x) => x[k]).filter((v) => v > lo && v < hi)).size; };
  const oneWay = (L, k) => { if (!L.length) return false; const up = L[L.length - 1][k] >= L[0][k]; return L.every((x, i) => !i || (up ? x[k] >= L[i - 1][k] : x[k] <= L[i - 1][k])); };
  /* THE DAY BEFORE, the way a person goes there: its letter in the week, or on a Monday the
     dates, the week before and then the day */
  const dayBefore = async (page) => {
    if (await page.evaluate(() => { const b = document.querySelector('.fu-std [data-k="' + ymd(addDays(parseYmd(fuDay), -1)) + '"]'); if (b) b.click(); return !b; })) {
      const open = await page.evaluate(() => fuWkO); if (!open) await page.click('#fuDates'); await page.click('[aria-label="Week before"]'); await page.click('.fu-std button:nth-child(7)'); if (!open) await page.click('#fuDates');
    }
    await page.waitForTimeout(400);
  };
  /* WHAT IS IN THE RING, as the card it opens prints it: { fuEaten, fuGoal, fuLiftLine } */
  const calF = (page) => page.evaluate(() => Object.fromEntries(fuCalFigs(fuDay).map((x) => [x.id, x.v])));
  const calOpen = async (page) => { await page.click('#fuCalOpen'); await page.waitForTimeout(450); };
  /* SHUTTERS, EVERY FRAME: one property of one element, read every frame
     from just before the press for ms, as a number, 'H' while it is
     hidden and 'X' once it is gone. A thing that moves reads as many
     values between where it began and where it ended; a thing that snaps
     reads as two */
  const moveFr = async (page, sel, prop, ms, press) => {
    /* each run has its own token: a loop from the run before can still be
       waiting on its next frame, and would otherwise write into this one */
    await page.evaluate(([sel, prop]) => { const id = window.__mvId = {}; window.__mv = []; (function f() { if (window.__mvId !== id || !window.__mv) return; const e = document.querySelector(sel); window.__mv.push(!e ? 'X' : e.hidden ? 'H' : Math.round(parseFloat(getComputedStyle(e)[prop]) * 100) / 100); requestAnimationFrame(f); })(); }, [sel, prop]);
    await press(); await page.waitForTimeout(ms);
    return page.evaluate(() => { const r = window.__mv; window.__mv = null; return r; });
  };
  /* how many different values strictly between lo and hi a series took */
  const midN = (L, lo, hi) => new Set(L.filter((v) => typeof v === 'number' && v > lo && v < hi)).size;
  const lastNum = (L) => L.filter((v) => typeof v === 'number').pop();
  const today = (page) => page.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });

  /* ── a first open ── */
  {
    const { c, page } = await ctx();
    ok('a first open draws Today, the four meals, the water and exercise', await page.locator('#fuToday').isVisible() && await page.locator('[data-meal]').count() === 4 && await page.locator('#fuWater').count() === 1 && await page.locator('#fuExercise').count() === 1);
    ok('the meals are breakfast, lunch, dinner and snacks, in that order, under Meals', JSON.stringify(await page.$$eval('[data-meal] h2', (h) => h.map((x) => x.textContent))) === JSON.stringify(['Breakfast', 'Lunch', 'Dinner', 'Snacks']) && JSON.stringify(await page.$$eval('#fuToday .fu-sec', (h) => h.map((x) => x.textContent))) === JSON.stringify(['Meals']));
    {
      /* VIEW DIARY SITS OPPOSITE THE MEALS HEADING, where MyFitnessPal has
         it: one row with the heading, its right edge the meals', quiet; pressed, it is the day's whole diary, on the first
         meal with something in it */
      await page.evaluate(() => { var fd = fuBaseFood(BASE[0]); fuDayW(tk()).e.push({ id: 'vd1', m: 'l', fd: fd, sn: fd.sv[0].n, sm: fd.sv[0].m, q: 1, t: Date.now() }); fuSave(); fuRender(); });
      const vd = await page.evaluate(() => {
        const h = [...document.querySelectorAll('#fuToday .fu-sec')].find((x) => x.textContent === 'Meals'), v = document.getElementById('fuViewDiary'), card = document.querySelector('[data-meal="b"]');
        if (!h || !v || !card) return { h: !!h, v: !!v };
        const r = (n) => n.getBoundingClientRect(), hr = r(h), vr = r(v), cr = r(card), mid = (x) => (x.top + x.bottom) / 2;
        return { t: v.textContent, row: Math.abs(mid(hr) - mid(vr)) <= 4, right: Math.abs(vr.right - cr.right) <= 6, apart: vr.left > hr.right + 40, above: vr.bottom < cr.top,
          ink: getComputedStyle(v).color === 'rgb(161, 161, 168)', reach: vr.height >= 44 };
      });
      ok('View diary sits on the Meals heading\'s row, at the right edge of the meals, above them, in quiet words', vd.t === 'View diary' && vd.row && vd.right && vd.apart && vd.above && vd.ink && vd.reach, vd);
      await page.click('#fuViewDiary'); await page.waitForTimeout(500);
      const vo = await page.evaluate(() => ({ top: stack.length ? stack[stack.length - 1].el.id : '', focus: (document.querySelector('#fuMealList .fu-dm.is-focus') || {}).dataset, name: (document.getElementById('fuDayName') || {}).textContent, rows: document.querySelectorAll('#fuMealList .fu-dm').length }));
      ok('and opens the day\'s whole diary on its first meal with food', vo.top === 'fuMealList' && vo.focus && vo.focus.ml === 'l' && vo.name === 'Today' && vo.rows === 4, vo);
      await page.evaluate(() => { fuCloseAll(); var d = fuDayW(tk()); d.e = d.e.filter((x) => x.id !== 'vd1'); fuTidy(tk()); fuSave(); fuRender(); }); await page.waitForTimeout(450);
      await page.click('#fuViewDiary'); await page.waitForTimeout(500);
      ok('on a day with nothing it opens on breakfast', await page.evaluate(() => (document.querySelector('#fuMealList .fu-dm.is-focus') || {}).dataset.ml) === 'b');
      await page.evaluate(() => fuCloseAll()); await page.waitForTimeout(450);
    }
    {
      /* WATER IS THE FIFTH ROW: under Snacks, the same height as a meal,
         its bottle where Log is, and no fold left over */
      const wr = await page.evaluate(() => {
        const rows = [...document.querySelectorAll('#fuToday [data-meal], #fuToday #fuWater')];
        const hs = rows.map((x) => Math.round(x.getBoundingClientRect().height));
        const full = document.querySelector('#fuFullDiary'), ex = document.querySelector('#fuExercise');
        return { order: rows.map((x) => x.dataset.meal || x.id).join(','), hs, btn: document.querySelector('#fuWater .fu-mr .fu-add').textContent,
          fold: document.querySelectorAll('#fuToday .fu-fold, #fuWT').length,
          below: full.getBoundingClientRect().top > rows[4].getBoundingClientRect().bottom && ex.getBoundingClientRect().top >= full.getBoundingClientRect().bottom - 1,
          exCard: ex.classList.contains('fu-card') };
      });
      ok('water is a fifth row under the meals, a meal row tall, with its bottle where Log is, and exercise a line under Complete day', wr.order === 'b,l,d,s,fuWater' && new Set(wr.hs).size === 1 && wr.btn === '+600 ml' && wr.fold === 0 && wr.below && !wr.exCard, wr);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      /* A TAB COMES UP OVER THE ONE BEFORE IT, and with Reduce Motion it is simply there */
      const tb = await moveFr(page, '#fuCal', 'opacity', 250, () => page.click('.fu-bar [data-v="cal"]'));
      await page.click('.fu-bar [data-v="today"]'); await page.waitForTimeout(100);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const ta = await moveFr(page, '#fuCal', 'opacity', 400, () => page.click('.fu-bar [data-v="cal"]'));
      const ty = await moveFr(page, '#fuToday', 'opacity', 300, () => page.click('.fu-bar [data-v="today"]'));
      ok('a tab rises over the one before it through every frame, and with Reduce Motion it is there at once', midN(ta, 0.02, 0.98) >= 3 && ta[ta.length - 1] === 1 && midN(ty, 0.02, 0.98) >= 3 && midN(tb, 0.02, 0.98) === 0 && tb[tb.length - 1] === 1, { ta, ty, tb });
      /* NO TAB PRESS SHOWS A BLANK FRAME. Every pane, every frame, round all
         five tabs and back, with and without Reduce Motion: some pane is on
         the page with a real height at .8 or more, and the first frame the
         new one is up it is already that. A pane that rose from nothing put
         the bare ground in the frame after the press and the words under
         half strength for the next 60-80ms, which is a dip, not an answer */
      const tabRun = async (rm) => {
        await page.emulateMedia({ reducedMotion: rm });
        const out = [];
        for (const v of ['cal', 'prog', 'fr', 'you', 'today']) {
          await page.evaluate(() => { const id = window.__pnId = {}; window.__pn = []; (function f() { if (window.__pnId !== id) return; window.__pn.push(['#fuToday', '#fuCal', '#fuProg', '#fuFr', '#fuYou'].map((s) => { const e = document.querySelector(s); return !e || e.hidden || !e.getBoundingClientRect().height ? null : Math.round(parseFloat(getComputedStyle(e).opacity) * 100) / 100; })); requestAnimationFrame(f); })(); });
          await page.click(`.fu-bar [data-v="${v}"]`); await page.waitForTimeout(320);
          const L = await page.evaluate(() => { window.__pnId = null; return window.__pn; });
          const want = { today: 0, cal: 1, prog: 2, fr: 3, you: 4 }[v], firstNew = L.find((f) => f[want] !== null);
          out.push({ v, frames: L.length, blank: L.filter((f) => !f.some((o) => o !== null && o >= 0.8)).length, first: firstNew ? firstNew[want] : null });
        }
        return out;
      };
      const pnM = await tabRun('no-preference'), pnR = await tabRun('reduce');
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      ok('no tab press shows a blank frame: the new pane is readable in its first frame on every tab, with and without Reduce Motion', pnM.concat(pnR).every((x) => x.frames > 5 && x.blank === 0 && x.first >= 0.8) && pnR.every((x) => x.first === 1), { pnM, pnR });
    }
    ok('with no target yet the card draws no goal of nought', Object.keys(await calF(page)).join() === 'fuEaten' && /eaten/.test(await txt(page, '#fuSum small')));
    ok('the bar is five places, icons alone with their names for a screen reader, and one Add in among them', JSON.stringify(await page.$$eval('.fu-bar button', (b) => b.map((x) => x.getAttribute('aria-label') + (x.textContent.trim() ? '!' : '')))) === JSON.stringify(['Today', 'Calendar', 'Add food', 'Progress', 'Friends', 'You']));
    {
      /* WITH FRIENDS PUT AWAY, WHICH IS WHAT EVERYBODY HAS, the Add is the middle of five, each 44 or more, and none of them over another */
      const h = await ctx(null, { frHide: true }), out = [];
      for (const w of [430, 390, 320]) { await h.page.setViewportSize({ width: w, height: 700 }); await settle(h.page); out.push(await h.page.evaluate(() => { const b = [...document.querySelectorAll('.fu-bar button')].filter((x) => x.offsetWidth).map((x) => x.getBoundingClientRect()), a = document.getElementById('fuBarAdd').getBoundingClientRect(); return { n: b.length, mid: Math.abs((a.left + a.right) / 2 - innerWidth / 2) < 1, big: b.every((x) => x.width >= 44 && x.height >= 44), clear: b.every((x, i) => !i || x.left >= b[i - 1].right - .5), sw: document.documentElement.scrollWidth <= innerWidth }; })); }
      ok('for everybody else it is the middle of five, at every width, each a thumb can hit and none over another', out.every((x) => x.n === 5 && x.mid && x.big && x.clear && x.sw), out);
      await h.c.close();
    }
    ok('the default unit is kcal', /kcal/.test(await txt(page, '.fu-ring small')));
    ok('nothing leaves the phone on a first open', offReq.length === 0 && workerReq.length === 0, [offReq, workerReq]);

    /* ── your own macros: protein, carbs, fat; calories follow ── */
    await page.evaluate(() => fuOwnSheet('l', tk())); await settle(page);
    ok('the macro fields come in the order protein, carbs, fat', JSON.stringify(await page.$$eval('#fuOwnBody input[inputmode]', (x) => x.map((i) => i.id).filter((id) => /^fuOwn[pcf]$/.test(id)))) === JSON.stringify(['fuOwnp', 'fuOwnc', 'fuOwnf']));
    await page.fill('#fuOwnN', 'Post-gym burrito');
    await page.fill('#fuOwnp', '42'); await page.fill('#fuOwnc', '68'); await page.fill('#fuOwnf', '21');
    ok('calories are worked out: 42 × 4 + 68 × 4 + 21 × 9 = 629', await txt(page, '#fuOwnK') === '629', await txt(page, '#fuOwnK'));
    ok('and the other unit is shown beside it', /2,632 kJ/.test(await txt(page, '#fuOwnK2')));
    ok('every field is at the 16px floor, so iOS does not zoom', (await page.$$eval('#fuOwnBody input', (x) => x.map((i) => parseFloat(getComputedStyle(i).fontSize)))).every((n) => n >= 16));
    await ringFr(page); await page.click('#fuOwnGo'); const own = await ringFrEnd(page);
    /* THE FIGURE COUNTS UP TO WHAT WAS LOGGED as the sheet goes, frame by
       frame, rather than being 629 in the frame after the press */
    ok('the ring\'s figure counts from 0 to 629 as the sheet goes, one way, through many figures', own.length > 10 && own[0].n === 0 && own[own.length - 1].n === 629 && between(own, 'n') >= 5 && oneWay(own, 'n'), { len: own.length, first: own[0], last: own[own.length - 1], mid: between(own, 'n') });
    let s = await store(page), td = await today(page);
    const e0 = s.log[td] && s.log[td].e[0];
    ok('it lands on today\'s lunch with the grams typed', e0 && e0.m === 'l' && e0.fd.per.p === 42 && e0.fd.per.c === 68 && e0.fd.per.f === 21 && e0.fd.n === 'Post-gym burrito', e0);
    ok('the calories are not stored, so they can never disagree with the macros', e0 && !('k' in e0) && !('k' in e0.fd.per));
    ok('the lunch card and the summary both say 629', /629 kcal/.test(await txt(page, '[data-meal="l"] .fu-mk')) && await txt(page, '.fu-ring b') === '629');
    ok('the macros read the grams', /42/.test(await txt(page, '#fuMac [data-m="p"] .fu-mv')) && /68/.test(await txt(page, '#fuMac [data-m="c"] .fu-mv')) && /21/.test(await txt(page, '#fuMac [data-m="f"] .fu-mv')));

    /* ── kJ: what is seen changes, what is stored does not ── */
    await page.click('.fu-bar [data-v="you"]'); await settle(page); await page.click('#fuRowSet'); await settle(page); await page.click('#fuRowUnits'); await settle(page);
    const before = JSON.stringify((await store(page)).log);
    await page.click('#fuUnits [data-u="e"] button[data-v="kJ"]'); await settle(page);
    await page.keyboard.press('Escape'); await settle(page); await page.keyboard.press('Escape'); await settle(page);
    await page.click('.fu-bar [data-v="today"]'); await settle(page);
    ok('switched to kJ the day reads 2,632 kJ', await txt(page, '.fu-ring b') === '2,632' && /kJ/.test(await txt(page, '.fu-ring small')));
    ok('and the record is byte for byte what it was', JSON.stringify((await store(page)).log) === before);
    await page.click('.fu-bar [data-v="you"]'); await settle(page); await page.click('#fuRowSet'); await settle(page); await page.click('#fuRowUnits'); await settle(page); await page.click('#fuUnits [data-u="e"] button[data-v="kcal"]'); await page.keyboard.press('Escape'); await settle(page); await page.keyboard.press('Escape'); await settle(page); await page.click('.fu-bar [data-v="today"]'); await settle(page);

    /* ── delete with a way back ── */
    await openEnt(page, 'l'); await settle(page);
    await page.click('#fuFoodDel'); await settle(page);
    ok('a deleted entry is gone from the day', (await nOf(page, 'l')) === 0);
    /* opened from the day page, Delete goes back to it rather than to Today */
    ok('and the day page it was opened from is back up, without it', await page.locator('#fuMealList').count() === 1 && await page.locator('#fuFood').count() === 0 && await page.locator('#fuMealList [data-ml="l"] .fu-ent').count() === 0);
    await page.click('#fuToast button'); await settle(page);
    ok('and Undo puts it back', (await nOf(page, 'l')) === 1 && await page.locator('#fuMealList [data-ml="l"] .fu-ent').count() === 1);
    await page.keyboard.press('Escape'); await settle(page);

    /* ── water: a bottle, then undo ── */
    const w0 = ((await store(page)).log[td].w || []).length;
    await page.click('#fuWater .fu-chip >> nth=0');
    s = await store(page);
    ok('a bottle press adds 600 ml', s.log[td].w.length === w0 + 1 && s.log[td].w[w0] === 600, s.log[td].w);
    ok('the water figure moves with it', /0\.6 L/.test(await txt(page, '#fuWater .fu-big')));
    ok('the bottle reads the way the bottle says', await txt(page, '#fuWater .fu-chip >> nth=0') === '+600 ml');
    await page.click('#fuToast button'); await settle(page);
    ok('and Undo takes it back off', ((await store(page)).log[td].w || []).length === w0);
    await c.close();
  }

  /* ── by the gram, on everything ── */
  {
    /* MYFITNESSPAL: its export zip, read on the phone. A meal a day comes in
       as one entry of its totals, the weigh-ins as weigh-ins, the streak
       carries over, and a second import replaces the first rather than
       doubling it. The fixture is invented: this repository is public */
    const zlib = require('zlib'), fs = require('fs'), os = require('os');
    const zip = (files) => {
      const parts = [], cen = []; let off = 0;
      files.forEach(([name, text]) => {
        const nb = Buffer.from(name), raw = Buffer.from(text), dz = zlib.deflateRawSync(raw);
        const lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(8, 8); lh.writeUInt32LE(dz.length, 18); lh.writeUInt32LE(raw.length, 22); lh.writeUInt16LE(nb.length, 26);
        const ch = Buffer.alloc(46); ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(8, 10); ch.writeUInt32LE(dz.length, 20); ch.writeUInt32LE(raw.length, 24); ch.writeUInt16LE(nb.length, 28); ch.writeUInt32LE(off, 42);
        parts.push(lh, nb, dz); cen.push(ch, nb); off += 30 + nb.length + dz.length;
      });
      const cd = Buffer.concat(cen), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(off, 16);
      return Buffer.concat(parts.concat([cd, e]));
    };
    const { c, page } = await ctx({ v: 1, tg: { goal: 'keep', own: { p: 150, c: 200, f: 60 } } });
    const td = await today(page), day = (n) => page.evaluate((n) => ymd(addDays(today(), n)), n);
    const rows = ['Date,Meal,Calories,Fat (g),Carbohydrates (g),Protein (g),Note'];
    for (let i = 1; i <= 12; i++) { const d = await day(-i); rows.push(d + ',Breakfast,400,10,40,30,'); rows.push(d + ',"Dinner",700,20,60,50,"a, note"'); }
    const f = path.join(os.tmpdir(), 'fuel2-mfp-test.zip');
    fs.writeFileSync(f, zip([['Nutrition-Summary.csv', '\uFEFF' + rows.join('\r\n') + '\r\n'], ['Measurement-Summary.csv', 'Date,Weight\n' + (await day(-3)) + ',82.5\n'], ['Exercise-Summary.csv', 'Date,Exercise\n']]));
    await page.evaluate((k) => { fuDayW(k).e.push({ id: 'mine1', m: 'l', fd: fuBaseFood(BASE[0]), sn: '100 g', sm: 1, q: 1, t: 1 }); fuSave(); }, await day(-2));
    await page.evaluate(() => fuYouSheet('Settings', 'fuYouSet', fuYouSet, null, true)); await settle(page);
    await page.setInputFiles('#fuMfpF', f); await page.waitForSelector('#fuMfpGo'); await settle(page);
    ok('a MyFitnessPal export says what it holds before anything moves', /^12 days of food, .+, and 1 weigh-in\.$/.test(await txt(page, '#fuMfpN')), await txt(page, '#fuMfpN'));
    await page.click('#fuMfpGo'); await settle(page);
    const im = async () => page.evaluate((k2) => { const ks = Object.keys(S.log).sort(), mfp = ks.reduce((a, k) => a + S.log[k].e.filter((x) => /^mfp:/.test(x.id)).length, 0), e = S.log[ks[0]].e.find((x) => x.m === 'd');
      return { days: ks.length, mfp, streak: fuStreak(), w: S.wlog[Object.keys(S.wlog)[0]], mine: S.log[k2].e.some((x) => x.id === 'mine1'), dinner: e ? [e.fd.per.p * e.q, e.fd.per.c * e.q, e.fd.per.f * e.q].join() : '' }; }, await day(-2));
    const i1 = await im();
    ok('each meal comes in as one entry of its totals, and the weigh-in as a weigh-in', i1.days === 12 && i1.mfp === 24 && i1.dinner === '50,60,20' && i1.w === 82.5, i1);
    ok('the twelve days carry the streak over, and what you logged here stays', i1.streak === 12 && i1.mine, i1);
    await page.evaluate(() => fuCloseAll()); await settle(page);
    await page.evaluate(() => fuYouSheet('Settings', 'fuYouSet', fuYouSet, null, true)); await settle(page);
    await page.setInputFiles('#fuMfpF', f); await page.waitForSelector('#fuMfpGo'); await settle(page);
    await page.click('#fuMfpGo'); await settle(page);
    const i2 = await im();
    ok('importing the same export again replaces it rather than doubling it', i2.mfp === 24 && i2.mine, i2);
    /* THE OTHER APP'S NAME IS THE FILE'S, NEVER A FOOD'S: an imported meal is
       Imported · Dinner in your diary, and the one place the mark appears
       says Fuel is not affiliated with it */
    const inames = await page.evaluate(() => { const n = []; Object.keys(S.log).forEach((k) => S.log[k].e.forEach((x) => { if (/^mfp:/.test(x.id)) n.push(x.fd.n); })); return n; });
    await page.evaluate(() => fuCloseAll()); await settle(page);
    await page.evaluate(() => fuYouSheet('Settings', 'fuYouSet', fuYouSet, null, true)); await settle(page);
    await page.setInputFiles('#fuMfpF', f); await page.waitForSelector('#fuMfpTm'); await settle(page);
    const tm = await txt(page, '#fuMfpTm');
    ok('an imported meal is named Imported, never with the other app\'s mark, and the import says Fuel is not affiliated with it', inames.length === 24 && inames.every((n) => /^Imported · (Breakfast|Lunch|Dinner|Snacks)$/.test(n)) && /^MyFitnessPal is a trademark of MyFitnessPal, Inc\. Solva Food is not affiliated with it\.$/.test(tm), { n: inames.slice(0, 4), tm });
    await c.close();
  }
  {
    /* AN ENTRY IMPORTED BEFORE THE RENAME is repaired on the way in and
       written back; a food of your own that merely says the name is yours */
    const { c, page } = await ctx({ v: 1, log: { '2026-01-05': { e: [{ id: 'mfp:2026-01-05:l', m: 'l', fd: { id: 'mfp-2026-01-05-l', n: 'MyFitnessPal · Lunch', per: { g: 0, p: 30, c: 40, f: 10 } }, sn: '1 serving', sm: 1, q: 1 }, { id: 'own1', m: 'd', fd: { id: 'abc', n: 'MyFitnessPal · my note', per: { g: 0, p: 1, c: 1, f: 1 } }, sn: '1 serving', sm: 1, q: 1 }] } } });
    const rp = await page.evaluate((k) => { const raw = JSON.parse(localStorage.getItem(k)); return { mem: S.log['2026-01-05'].e.map((x) => x.fd.n), disk: raw.log['2026-01-05'].e.map((x) => x.fd.n) }; }, KEY);
    ok('a diary imported under the other app\'s name reads Imported on open, written back, and only the import is renamed', rp.mem.join('|') === 'Imported · Lunch|MyFitnessPal · my note' && rp.disk.join('|') === rp.mem.join('|'), rp);
    await c.close();
  }
  {
    const { c, page } = await ctx();
    {
      /* A SHEET MOVES IN THE FIRST FRAME AFTER THE PRESS: it is styled at
         the foot and told to rise in one go, rather than sitting in the
         page off screen for two frames first. Counted in frames, so a slow
         machine cannot pass or fail it */
      await page.evaluate(() => { window.__op = []; document.addEventListener('click', () => { (function f() { const s = document.querySelector('.fu-sheet'); if (s) window.__op.push(Math.round(new DOMMatrixReadOnly(getComputedStyle(s).transform).m42) - Math.round(s.getBoundingClientRect().height)); if (window.__op.length < 6) requestAnimationFrame(f); })(); }, { capture: true, once: true }); });
      await page.click('[data-meal="d"] .fu-add'); await page.waitForTimeout(200);
      const op = await page.evaluate(() => window.__op), held = op.findIndex((d) => d < -1);
      ok('a sheet starts to rise in the first frame after the press, not the third', held >= 0 && held <= 1, op);
    }
    await settle(page);
    {
      /* PAGES FOR WHAT IS A SCREEN: logging food, a meal's list, macros,
         saving a meal, the You screens. A yes-or-no stays a sheet */
      const full = (id) => page.evaluate((id) => { const s = document.getElementById(id); if (!s) return false; const r = s.getBoundingClientRect(); return s.classList.contains('is-page') && r.top < 1 && Math.abs(r.height - innerHeight) < 2; }, id);
      const add = await full('fuAdd');
      const tiles = await page.$$eval('#fuAdd .fu-tiles button span', (s) => s.map((x) => x.textContent).join('|'));
      /* the water sheet is Today's card's now: the add page has it as a tab */
      const photo = await page.locator('#fuAddPhoto').count();
      await page.evaluate(() => fuCloseAll()); await settle(page);
      await page.click('#fuWater .fu-wbody'); await settle(page); const water = await page.locator('#fuWaterSheet').count();
      {
        /* ADD KEEPS THE BOX: the amount box is the same element after Add,
           still holding the caret and empty for the next one, and the sheet
           grows to the new row a few pixels a frame rather than all at once */
        const w0 = await page.evaluate(() => fuDayOf(fuDay).w.length);
        await page.click('#fuWaterSheet .is-cu'); await page.waitForTimeout(400); await page.keyboard.type('0.25');
        await page.evaluate(() => { window.__wa = { box: document.querySelector('#fuWaterSheet input'), h: [], ae: [] }; (function f() { const s = document.querySelector('#fuWaterSheet'); if (!s || window.__wa.h.length > 40) return; window.__wa.h.push(s.getBoundingClientRect().height); window.__wa.ae.push(document.activeElement === window.__wa.box); requestAnimationFrame(f); })(); });
        await page.click('#fuWaterSheet .fu-btn'); await page.waitForTimeout(700);
        const wa = await page.evaluate((w0) => { const b = window.__wa, h = b.h, steps = h.slice(1).map((x, i) => Math.abs(x - h[i])); return { same: document.querySelector('#fuWaterSheet input') === b.box, focus: document.activeElement === b.box, lost: b.ae.filter((x) => !x).length, val: b.box.value, added: fuDayOf(fuDay).w.length - w0, grew: h[h.length - 1] - h[0], step: Math.max(...steps), moving: steps.filter((x) => x > 0.5).length }; }, w0);
        ok('Add keeps the amount box: the same box, the caret still in it, emptied for the next', wa.added === 1 && wa.same && wa.focus && !wa.lost && wa.val === '', wa);
        ok('and the sheet grows to the new row over several frames, never a jump in one', wa.grew > 2 && wa.moving >= 3 && wa.step < wa.grew * 0.6, wa);
        {
          /* A MESSAGE OVER THE WATER SHEET RIDES ITS GLIDE. The X's message
             was placed for the sheet's end height while the sheet was still
             shrinking to it, so it came in over the sheet's top edge; and a
             message left up while Add grew the sheet stayed put, so the sheet
             slid under it and the day's total went behind it. Every frame,
             from the X and then through two Adds: the message, while it can
             be seen at all, ends above the sheet's top and never on the
             figure line */
          const wlog = () => page.evaluate(() => { window.__wt = []; (function f() { if (!window.__wt) return; const s = document.getElementById('fuWaterSheet'), T = document.getElementById('fuToast'), g = s && s.querySelector('.fu-fig'); if (s) { const sr = s.getBoundingClientRect(), tr = T.getBoundingClientRect(), gr = g.getBoundingClientRect(); window.__wt.push({ s: sr.top, tt: tr.top, tb: tr.bottom, op: +getComputedStyle(T).opacity, gt: gr.top, gb: gr.bottom }); } requestAnimationFrame(f); })(); });
          const wend = () => page.evaluate(() => { const r = window.__wt; window.__wt = null; return r; });
          const wbad = (L) => L.filter((x) => x.op > 0.02 && (x.tb > x.s + 1 || (x.tb > x.gt && x.tt < x.gb)));
          /* a second row first, so the X takes the sheet down a whole row
             rather than swapping the last one for the empty line */
          await page.fill('#fuWaterSheet input', '0.3'); await page.click('#fuWaterSheet .fu-btn'); await page.waitForTimeout(450);
          await wlog(); await page.click('#fuWaterSheet .fu-plus'); await page.waitForTimeout(600); const Lx = await wend();
          const fell = Lx.length ? Lx[Lx.length - 1].s - Lx[0].s : 0;
          await wlog();
          for (let i = 0; i < 2; i++) { await page.fill('#fuWaterSheet input', '0.3'); await page.click('#fuWaterSheet .fu-btn'); await page.waitForTimeout(450); }
          const La = await wend();
          const seen = La.filter((x) => x.op > 0.5), rise = seen.length ? seen[0].s - seen[seen.length - 1].s : 0;
          ok('a message over the water sheet rides its glide: from the X, and through two Adds that grow the sheet, it never comes over the sheet\'s top or the figure line', Lx.length > 10 && fell > 30 && !wbad(Lx).length && seen.length > 10 && rise > 40 && !wbad(La).length, { x: wbad(Lx).slice(0, 2), add: wbad(La).slice(0, 2), fell, rise, n: [Lx.length, seen.length] });
          await page.evaluate(() => { const d = fuDayW(fuDay); d.w.splice(-3, 3); fuSave(); fuRender(); document.getElementById('fuToast').classList.remove('is-up'); });
        }
      }
      await page.evaluate(() => fuCloseAll()); await settle(page); await page.click('[data-meal="d"] .fu-add'); await settle(page);
      await page.click('#fuAddCopy'); await settle(page); const copy = await page.locator('#fuCopy').count();
      ok('logging food opens on four tiles where MyFitnessPal has them: barcode first, copy meal, photo, quick add last, each going where it says', tiles === 'Barcode|Copy meal|Photo|Quick add' && photo === 1 && water === 1 && copy === 1, { tiles, photo, water, copy });
      await page.evaluate(() => { fuCloseAll(); fuOwnSheet('s'); }); await settle(page); const own = await full('fuOwn');
      await page.evaluate(() => { fuCloseAll(); fuYouSheet('Appearance', 'fuYouLook', fuYouLook); }); await settle(page); const you = await full('fuYouLook');
      await page.evaluate(() => { fuCloseAll(); fuAsk('Sure?', 'x', 'Yes', () => {}); }); await settle(page);
      const ask = await page.evaluate(() => !document.querySelector('.fu-sheet.is-up.is-page'));
      ok('logging food, macros and Appearance open as whole pages, and a question stays a sheet', add && own && you && ask, { add, own, you, ask });
      await page.evaluate(() => fuCloseAll()); await settle(page);
      await page.click('[data-meal="d"] .fu-add'); await settle(page);
    }
    await page.fill('#fuQ', 'chicken breast, raw'); await page.waitForTimeout(200);
    await page.click('#fuLocal .fu-row >> nth=0'); await settle(page);
    await page.selectOption('#fuSvs', { label: '1 g' });
    ok('choosing 1 g keeps the amount: 100 g becomes 100', await page.inputValue('#fuQty') === '100' && await txt(page, '#fuQtyU') === 'g');
    {
      /* THE FIGURES ARE WHAT THE BOX SAYS, OR NOTHING: an empty box or one
         past the cap draws a dash, marks itself and holds Log; a comma is a
         decimal point. They used to keep the last good amount and log it */
      const st = () => page.evaluate(() => !document.querySelector('#fuFood') ? { gone: true, n: Object.values(S.log).reduce((a, d) => a + d.e.length, 0) } : ({ k: document.querySelector('#fuBig4 [data-k="k"]').textContent, p: document.querySelector('#fuBig4 [data-k="p"]').textContent, inv: document.querySelector('#fuQty').getAttribute('aria-invalid'), off: document.querySelector('#fuFoodGo').disabled, aoff: document.querySelector('#fuFoodGo').getAttribute('aria-disabled'), n: Object.values(S.log).reduce((a, d) => a + d.e.length, 0) }));
      await page.fill('#fuQty', '6000'); const over = await st();
      await page.fill('#fuQty', '200,0'); const comma = await st();
      await page.fill('#fuQty', ''); const empty = await st();
      await page.$eval('#fuFoodGo', (b) => b.click()); await page.waitForTimeout(450); const after = await st();
      /* a build that logs the empty box closes the page: it is opened again
         so that is a failure here, not a crash further down */
      if (!await page.locator('#fuFood').count()) { await page.click('[data-meal="d"] .fu-add'); await settle(page); await page.fill('#fuQ', 'chicken breast, raw'); await page.waitForTimeout(200); await page.click('#fuLocal .fu-row >> nth=0'); await settle(page); await page.selectOption('#fuSvs', { label: '1 g' }); }
      /* emptied with the caret still in it, the box is only unfinished: a
         dash and a quiet Log, no red. Pressing Log is what marks it */
      ok('an empty box shows no figures and Log logs nothing; marked only once Log is pressed, not while the caret is in it', empty.k === '\u2014' && empty.p === '\u2014' && empty.inv === null && !empty.off && empty.aoff === 'true' && after.inv === 'true' && after.off && after.n === empty.n && await page.locator('#fuFood').count() === 1, { empty, after });
      {
        /* RETYPING NEVER PASSES THROUGH AN ERROR: the box cleared with
           Backspace, a figure typed and cleared again, every frame with the
           caret in it unmarked and Log at full strength; leaving it empty is
           what marks it */
        await page.fill('#fuQty', '100'); await page.click('#fuQty'); await page.keyboard.press('End');
        await page.evaluate(() => { window.__qy = []; (function f() { if (!window.__qy) return; const q = document.querySelector('#fuQty'), g = document.querySelector('#fuFoodGo'); if (q) window.__qy.push({ v: q.value, foc: document.activeElement === q, inv: q.getAttribute('aria-invalid'), red: /\b(215|255), (0|69), (21|58)\b/.test(getComputedStyle(q).boxShadow), off: g.disabled, op: +getComputedStyle(g).opacity, k: document.querySelector('#fuBig4 [data-k="k"]').textContent }); requestAnimationFrame(f); })(); });
        for (let i = 0; i < 3; i++) { await page.keyboard.press('Backspace'); await page.waitForTimeout(50); }
        await page.keyboard.type('2'); await page.waitForTimeout(60); await page.keyboard.press('Backspace'); await page.waitForTimeout(120);
        await page.click('#fuFoodName'); await page.waitForTimeout(150);
        const Q = await page.evaluate(() => { const r = window.__qy; window.__qy = null; return r; });
        const typing = Q.filter((x) => x.foc && x.v === ''), shout = Q.filter((x) => x.foc && (x.inv || x.red || x.off || x.op < 1)), left = Q[Q.length - 1];
        ok('clearing the amount to retype is never red while the caret is in it: a dash, Log quiet but at full strength; leaving it empty marks it', typing.length >= 2 && typing.every((x) => x.k === '\u2014') && !shout.length && left && !left.foc && left.inv === 'true' && left.off, { typing: typing.length, shout: shout.slice(0, 3), left });
        await page.fill('#fuQty', '100');
      }
      ok('a box past the cap is refused the same way, not read as the last good amount', over.k === '\u2014' && over.inv === 'true' && over.off, over);
      ok('200,0 g is 200 g: 45 g of protein, and Log is back', comma.p === '45' && comma.inv === null && !comma.off, comma);
    }
    await page.fill('#fuQty', '250');
    ok('250 g of chicken at 22.5 g protein a hundred is 56 g', await txt(page, '#fuBig4 [data-k="p"]') === '56', await txt(page, '#fuBig4 [data-k="p"]'));
    {
      /* A FOOD IS A PAGE: the whole screen tall, a ring cut by where the
         energy comes from, and the log rows before the day it lands in */
      const fp = await page.evaluate(() => { const s = document.querySelector('#fuFood'), r = s.getBoundingClientRect(), arcs = [...s.querySelectorAll('.fu-fr .a')].map((a) => +a.style.opacity), rows = s.querySelector('.fu-frows'), day = s.querySelector('#fuFoodDay');
        return { full: Math.abs(r.height - innerHeight) < 2 && r.top < 1, arcs, order: !day || (rows.compareDocumentPosition(day) & 4) > 0, day: day ? day.children.length : 0, pct: s.querySelector('[data-s="p"]').textContent }; });
      ok('a food opens as a full page, its ring lit for protein and fat and not carbs', fp.full && fp.arcs.join() === '1,0,1' && /^\d+% of the energy$/.test(fp.pct), fp);
    }
    await page.click('#fuFoodGo'); await settle(page);
    const td = await today(page);
    let e = (await store(page)).log[td].e[0];
    ok('it is filed as 250 of 1 g', e.sn === '1 g' && e.q === 250 && e.sm === 0.01, e);
    await page.click('[data-meal="d"] .fu-mfd'); await settle(page);
    ok('and the row says 250 g', /250 g/.test(await txt(page, '#fuMealList .is-focus .fu-ent')));
    await page.click('#fuMealList .is-focus .fu-ent'); await settle(page);
    ok('opened again it is on 1 g with 250', await page.$eval('#fuSvs', (x) => x.options[x.selectedIndex].text) === '1 g' && await page.inputValue('#fuQty') === '250');
    await page.keyboard.press('Escape'); await settle(page);
    ok('Escape on a food opened from the day page goes back to the day page', await page.locator('#fuMealList').count() === 1 && await page.locator('#fuFood').count() === 0);
    await page.keyboard.press('Escape'); await settle(page);
    await page.click('.fu-bar [data-v="you"]'); await settle(page); await page.click('#fuRowSet'); await settle(page); await page.click('#fuRowUnits'); await settle(page);
    await page.click('#fuUnits [data-u="g"] button[data-v="oz"]'); await settle(page);
    await page.keyboard.press('Escape'); await settle(page); await page.keyboard.press('Escape'); await settle(page);
    await page.click('.fu-bar [data-v="today"]'); await settle(page);
    await openEnt(page, 'd'); await settle(page);
    ok('in ounces the same food offers 1 oz, and 250 g opens as 8.8', await page.$eval('#fuSvs', (x) => x.options[x.selectedIndex].text) === '1 oz' && await page.inputValue('#fuQty') === '8.8');
    await page.evaluate(() => fuCloseAll()); await settle(page);
    await page.click('.fu-bar [data-v="you"]'); await settle(page); await page.click('#fuRowSet'); await settle(page); await page.click('#fuRowUnits'); await settle(page); await page.click('#fuUnits [data-u="g"] button[data-v="g"]'); await page.keyboard.press('Escape'); await settle(page); await page.keyboard.press('Escape'); await settle(page); await page.click('.fu-bar [data-v="today"]'); await settle(page);

    /* your own food, with a serving weight, is weighable next time */
    await page.evaluate(() => fuOwnSheet('b', tk())); await settle(page);
    await page.fill('#fuOwnN', 'Overnight oats'); await page.fill('#fuOwnW', '250');
    await page.fill('#fuOwnp', '20'); await page.fill('#fuOwnc', '1500');
    {
      const o = await page.evaluate(() => ({ k: document.querySelector('#fuOwnK').textContent, inv: document.querySelector('#fuOwnc').getAttribute('aria-invalid'), p: document.querySelector('#fuOwnp').getAttribute('aria-invalid'), off: document.querySelector('#fuOwnGo').disabled }));
      ok('Enter macros: 1,500 g of carbs is marked and holds Add, never counted as nought beside the protein', o.k === '\u2014' && o.inv === 'true' && o.p === null && o.off, o);
    }
    await page.fill('#fuOwnc', '50'); await page.fill('#fuOwnf', '10');
    await page.click('#fuOwnGo'); await settle(page);
    const mine = (await store(page)).mine[0];
    ok('a serving weight makes your own food a weighed one, per 100 g', mine && mine.per.g === 100 && mine.per.p === 8 && mine.per.c === 20 && mine.per.f === 4, mine);
    await page.click('[data-meal="b"] .fu-mfd'); await settle(page);
    ok('and it was logged as one serving of 250 g', /^Overnight oats/.test(await txt(page, '#fuMealList .is-focus .fu-ent b')) && /250 g/.test(await txt(page, '#fuMealList .is-focus .fu-ent small')));
    await page.keyboard.press('Escape'); await settle(page);
    await page.click('[data-meal="b"] .fu-add'); await settle(page);
    await page.fill('#fuQ', 'Overnight oats'); await page.waitForTimeout(400);
    await page.click('#fuLocal .fu-row >> nth=0'); await settle(page);
    ok('so next time it offers 1 g too', (await page.$$eval('#fuSvs option', (o) => o.map((x) => x.text))).indexOf('1 g') >= 0);
    await page.keyboard.press('Escape'); await settle(page); await page.keyboard.press('Escape'); await settle(page);

    /* ── saved meals: made from a meal you logged, one press after ── */
    await page.click('[data-meal="b"] .fu-add'); await settle(page);
    await page.fill('#fuQ', 'banana'); await page.waitForTimeout(200);
    await page.click('#fuLocal .fu-row >> nth=0'); await settle(page);
    await page.click('#fuFoodGo'); await settle(page);
    /* THE MEAL'S ••• : copy from, copy to, save meal; the last two only
       once there is something in it */
    const lm = await page.locator('[data-meal="l"] .fu-mdot').count();
    await page.click('[data-meal="b"] .fu-mdot'); await settle(page);
    /* it goes the way it came, a fade over several frames, and is gone after */
    const mo = await moveFr(page, '.fu-pop', 'opacity', 400, () => page.mouse.click(10, 10));
    const shut = await page.locator('#fuMealMenu').count();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.click('[data-meal="b"] .fu-mdot'); await settle(page);
    const mr = await moveFr(page, '.fu-pop', 'opacity', 150, () => page.mouse.click(10, 10));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    ok('a meal\'s ••• fades away when a press outside shuts it, and with Reduce Motion it is gone at once', midN(mo, 0.02, 0.98) >= 2 && mo[mo.length - 1] === 'X' && midN(mr, 0.02, 0.98) === 0 && mr[mr.length - 1] === 'X', { mo, mr });
    await page.click('[data-meal="b"] .fu-mdot'); await settle(page);
    const bm = await page.$$eval('#fuMealMenu button', (b) => b.map((x) => x.textContent + (x.disabled ? '-' : '+')).join('|'));
    ok('a meal\'s ••• is there only once it has food, offers copy from, copy to, save meal and delete, and a press outside shuts it', lm === 0 && bm === 'Copy from+|Copy to+|Save meal+|Delete+' && shut === 0, { lm, bm, shut });
    /* Copy to: two wheels, set to the same meal tomorrow, and one press copies it */
    await page.click('#fuMmto'); await page.waitForTimeout(500);
    const cw = await page.evaluate(() => [...document.querySelectorAll('#fuCopyPick .fu-whr.is-on')].map((x) => x.textContent).join('|'));
    await page.click('#fuCpGo'); await settle(page);
    const tmrB = await page.evaluate(() => fuDayOf(ymd(addDays(today(), 1))).e.filter((x) => x.m === 'b').length);
    await page.click('#fuToast button'); await settle(page);
    ok('Copy to opens on the same meal tomorrow and copies it in one press, with undo', cw === 'Breakfast|Tomorrow' && tmrB === 2 && await page.evaluate(() => !S.log[ymd(addDays(today(), 1))]), { cw, tmrB });
    await page.click('[data-meal="b"] .fu-mdot'); await settle(page);
    await page.click('#fuMmsave'); await settle(page);
    ok('saving lists every food in it, all picked', await page.locator('#fuMealPick .fu-ckrow[aria-checked="true"]').count() === 2);
    ok('the name writes itself from what is ticked', await page.inputValue('#fuMealN') === 'Overnight oats and Banana', await page.inputValue('#fuMealN'));
    await page.click('#fuMealPick .fu-ckrow:has-text("Banana")');
    ok('a food can be left out', await page.locator('#fuMealPick .fu-ckrow[aria-checked="true"]').count() === 1 && /1 food/.test(await txt(page, '#fuMealTot')));
    ok('and the name follows the ticks', await page.inputValue('#fuMealN') === 'Overnight oats', await page.inputValue('#fuMealN'));
    await page.fill('#fuMealN', 'Usual breakfast');
    await page.click('#fuMealGo'); await settle(page);
    let s = await store(page);
    ok('the meal is saved with the foods picked and their amounts', s.meals.length === 1 && s.meals[0].n === 'Usual breakfast' && s.meals[0].items.length === 1 && s.meals[0].items[0].fd.n === 'Overnight oats' && s.meals[0].items[0].sm === 2.5, s.meals);
    await page.click('[data-meal="l"] .fu-add'); await settle(page);
    await page.click('#fuTabM'); await settle(page);
    ok('it is under My Meals in the add sheet', await txt(page, '#fuMeals .fu-row b') === 'Usual breakfast');
    await page.click('#fuMeals .fu-qadd'); await settle(page);
    s = await store(page);
    const lunch = s.log[td].e.filter((x) => x.m === 'l');
    ok('one press on its + puts the whole meal on lunch', lunch.length === 1 && lunch[0].fd.n === 'Overnight oats' && lunch[0].sm === 2.5 && await page.locator('#fuAdd').count() === 0);
    await page.click('#fuToast button'); await settle(page);
    ok('and Undo takes the whole meal back off', (await store(page)).log[td].e.filter((x) => x.m === 'l').length === 0);
    /* an empty breakfast offers the meal saved from breakfast as one press; lunch does not */
    /* A MEAL'S HEAD: the plus that adds to it leads, a circle and no word,
       the ••• at the far right, and its foods under the name */
    const tl = await page.evaluate(() => {
      const r = (n) => n && n.getBoundingClientRect(), card = document.querySelector('[data-meal="b"]'), nm = r(card.querySelector('.fu-mn')), add = r(card.querySelector('.fu-add')), dot = card.querySelector('.fu-mdot'), f = card.querySelector('.fu-mrows');
      return { logTop: Math.abs(add.top + add.height / 2 - (nm.top + nm.height / 2)) < 16 && add.right <= nm.left && Math.round(add.width) === 34 && Math.round(add.height) === 34 && !card.querySelector('.fu-add').textContent.trim() && !!card.querySelector('.fu-add svg'), dot: !dot || r(dot).left > innerWidth / 2, foods: !f || r(f).top > nm.bottom - 2 };
    });
    ok('a meal: its plus leads the head, ••• at its right, its foods under the name', tl.logTop && tl.dot && tl.foods, tl);
    await page.click('#fuBarAdd'); await settle(page);
    ok('the + goes straight to the add page, as MyFitnessPal\'s does', await page.evaluate(() => stack.length === 1 && stack[0].el.id === 'fuAdd'));
    await page.keyboard.press('Escape'); await settle(page);
    await dayBefore(page);
    ok('an empty breakfast offers the saved meal, lunch does not', /Usual breakfast/.test(await txt(page, '[data-meal="b"] .fu-qm')) && await page.locator('[data-meal="l"] .fu-qmc').count() === 0);
    await page.click('[data-meal="b"] .fu-qmc'); await settle(page);
    ok('one press logs it there', await nOf(page, 'b') === 1);
    await page.click('#fuToast button'); await settle(page);
    await page.click('#fuToday .fu-back'); await settle(page);
    await page.click('.fu-bar [data-v="you"]'); await settle(page); await page.click('#fuRowMeals'); await settle(page);
    await page.click('#fuYouMeals .fu-plus'); await settle(page);
    ok('a saved meal can be removed under You', (await store(page)).meals.length === 0);
    await page.click('#fuToast button'); await settle(page);
    ok('with a way back', (await store(page)).meals.length === 1);
    await c.close();
  }

  /* ── the target from your body ── */
  {
    const { c, page } = await ctx({ v: 1, wlog: { '2026-01-01': 80 }, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1 } });
    /* Mifflin-St Jeor: 10 × 80 + 6.25 × 180 − 5 × 30 + 5 = 1,780; × 1.375 = 2,447.5 */
    ok('maintenance is Mifflin-St Jeor times how much you move', (await calF(page)).fuGoal === '2,448', (await calF(page)).fuGoal);
    ok('protein is 2 g a kilo', /\/ 160 g/.test(await txt(page, '#fuMac [data-m="p"] .fu-mv')));
    await page.click('.fu-bar [data-v="you"]'); await settle(page); await page.click('#fuTargetCard'); await settle(page);
    {
      /* NEVER REBUILT UNDER A FINGER: Height committed by tapping Age leaves
         Age the focused box, the same element, on every frame after the
         tap; what is typed next lands in it, the sheet stays where it was
         scrolled, and the energy above has already moved with the height.
         Every frame, because the old rebuild took the box away a frame
         after it was given */
      const bd = '#fuYouTarget .fu-sh-bd';
      await page.$eval(bd, (x) => { x.scrollTop = 123; });
      await page.click('#fuCm'); await page.keyboard.press('Control+A'); await page.keyboard.type('181');
      await page.evaluate(() => { window.__ty = { box: document.querySelector('#fuAge'), fr: [] }; (function f() { if (window.__ty.fr.length > 30) return; window.__ty.fr.push(document.activeElement === window.__ty.box && window.__ty.box.isConnected); requestAnimationFrame(f); })(); });
      await page.click('#fuAge'); await page.keyboard.press('Control+A'); await page.keyboard.type('35'); await page.waitForTimeout(400);
      const ty = await page.evaluate((bd) => ({ same: document.querySelector('#fuAge') === window.__ty.box, lost: (window.__ty.fr.indexOf(true) < 0 ? 99 : window.__ty.fr.slice(window.__ty.fr.indexOf(true)).filter((x) => !x).length), frames: window.__ty.fr.length, val: window.__ty.box.value, st: document.querySelector(bd).scrollTop, k: document.querySelector('#fuYouTarget .fu-gk b').textContent }), bd);
      ok('moving from Height to Age keeps Age the box with the caret on every frame, and the 35 lands in it', ty.same && ty.frames > 20 && ty.lost === 0 && ty.val === '35', ty);
      /* 10 × 80 + 6.25 × 181 − 5 × 30 + 5 = 1,786.25; × 1.375 = 2,456 */
      ok('the sheet stays where it was scrolled, and the energy has moved with the new height', ty.st === 123 && ty.k === '2,456', ty);
      await page.keyboard.press('Control+A'); await page.keyboard.type('30');
      await page.click('#fuCm'); await page.keyboard.press('Control+A'); await page.keyboard.type('180');
      await page.click('#fuYouTarget .fu-gsum'); await page.waitForTimeout(300);
      ok('and put back, it reads 2,448 again', await txt(page, '#fuYouTarget .fu-gk b') === '2,448' && (await store(page)).tg.cm === 180 && (await store(page)).tg.age === 30);
    }
    await page.click('#fuYouTarget .fu-gpk button[data-v="lose"]'); await settle(page);
    await page.keyboard.press('Escape'); await settle(page);
    await page.click('.fu-bar [data-v="today"]'); await settle(page);
    ok('losing takes 500 off', (await calF(page)).fuGoal === '1,948');
    await page.click('.fu-bar [data-v="you"]'); await settle(page); await page.click('#fuTargetCard'); await settle(page);
    await page.$eval('#fuYouTarget .fu-sh-bd', (x) => { x.scrollTop = 123; });
    await page.fill('#fuTgp', '200');
    {
      /* typing your own protein turns Recommended off and keeps Carbs the
         box with the caret: the switch and the energy change in place, and
         the body figures FOLD AWAY THERE AND THEN, a drawer, with the caret
         left in Carbs. They used to stay under a switch reading Off until
         the caret left the boxes, and then went in one frame, the sheet
         jumping 123 px. Every frame, the body's height and the energy row */
      await page.evaluate(() => { window.__ty = { box: document.querySelector('#fuTgc'), fr: [], bh: [] }; (function f() { if (window.__ty.fr.length > 50) return; const bx = document.querySelector('#fuBodyBox'); window.__ty.fr.push(document.activeElement === window.__ty.box && window.__ty.box.isConnected); window.__ty.bh.push(!bx ? 'X' : bx.hidden ? 'H' : Math.round(bx.getBoundingClientRect().height)); requestAnimationFrame(f); })(); });
      await page.press('#fuTgp', 'Tab'); await page.waitForTimeout(900);
      const ty = await page.evaluate(() => ({ same: document.querySelector('#fuTgc') === window.__ty.box, lost: (window.__ty.fr.indexOf(true) < 0 ? 99 : window.__ty.fr.slice(window.__ty.fr.indexOf(true)).filter((x) => !x).length), rec: document.querySelector('#fuRecTg').getAttribute('aria-checked'), k: document.querySelector('#fuYouTarget .fu-gk b').textContent, c: +document.querySelector('#fuTgc').value, f: +document.querySelector('#fuTgf').value, bh: window.__ty.bh, foc: document.activeElement.id }));
      const want = (200 * 4 + ty.c * 4 + ty.f * 9).toLocaleString('en-AU'), h0 = ty.bh[0];
      ok('Protein to Carbs keeps Carbs the box with the caret, while Recommended turns off and the energy follows the grams in place', ty.same && ty.lost === 0 && ty.rec === 'false' && ty.k === want, Object.assign({ want }, ty));
      ok('and the body figures fold away while the caret is still in Carbs, through many heights, not in one frame', typeof h0 === 'number' && h0 > 100 && midN(ty.bh, 0, h0) >= 8 && ty.bh[ty.bh.length - 1] === 'H' && ty.foc === 'fuTgc', { bh: ty.bh.slice(0, 40), foc: ty.foc });
      /* leaving the boxes then moves nothing: the rebuild it waited for has no shape left to change */
      const lv = await page.evaluate(() => { const k = document.querySelector('#fuTgk'), b = document.querySelector('#fuYouTarget .fu-sh-bd'); window.__lv = []; (function f() { if (!window.__lv) return; const kk = document.querySelector('#fuTgk'); window.__lv.push([Math.round(kk.getBoundingClientRect().top), b.isConnected ? b.scrollTop : -1]); requestAnimationFrame(f); })(); return 1; });
      await page.click('#fuYouTarget h2'); await page.waitForTimeout(500);
      const LV = await page.evaluate(() => { const r = window.__lv; window.__lv = null; return { L: r, rebuilt: document.querySelector('#fuTgc') !== window.__ty.box }; });
      ok('and leaving the boxes after it redraws the sheet without moving it by a pixel', lv && LV.rebuilt && LV.L.length > 10 && new Set(LV.L.map((x) => x.join())).size === 1, { rebuilt: LV.rebuilt, L: [...new Set(LV.L.map((x) => x.join()))] });
    }
    await settle(page);
    await page.fill('#fuTgc', '200'); await page.press('#fuTgc', 'Tab'); await settle(page);
    await page.fill('#fuTgf', '50'); await page.press('#fuTgf', 'Tab'); await settle(page);
    ok('leaving the boxes redraws the sheet to its new shape: your own grams, no body figures', !(await page.locator('#fuYouTarget #fuBody').isVisible()) && await page.getAttribute('#fuRecTg', 'aria-checked') === 'false');
    await page.keyboard.press('Escape'); await settle(page);
    await page.click('.fu-bar [data-v="today"]'); await settle(page);
    ok('your own grams set the target, and calories follow them: 200 × 4 + 200 × 4 + 50 × 9 = 2,050', (await calF(page)).fuGoal === '2,050', (await calF(page)).fuGoal);
    /* a new energy keeps the split and moves the grams with it */
    await page.click('.fu-bar [data-v="you"]'); await settle(page); await page.click('#fuTargetCard'); await settle(page);
    await page.fill('#fuTgk', '2460'); await page.press('#fuTgk', 'Tab'); await settle(page);
    const own2 = (await store(page)).tg.own;
    ok('typing 2,460 kcal keeps the 39/39/22 split: 240 g protein, 240 carbs, 60 fat', own2 && own2.p === 240 && own2.c === 240 && own2.f === 60, own2);
    /* recommended back on, the balance bar moves the split of your body's energy */
    {
      /* and switched back on, the body figures open as a drawer, carried
         across the rebuild the switch sets off rather than appearing whole */
      const op = await moveFr(page, '#fuBodyBox', 'height', 700, () => page.click('#fuRecTg'));
      const hEnd = lastNum(op);
      ok('switching Recommended back on opens the body figures through many heights', op[0] === 'H' && hEnd > 100 && midN(op, 0, hEnd) >= 8, op.slice(0, 40));
    }
    const bal = await page.$eval('#fuBal', (x) => { const r = x.getBoundingClientRect(); return [r.left, r.top + r.height / 2, r.width]; });
    const a0 = +(await page.getAttribute('.fu-balk[data-k="0"]', 'aria-valuenow'));
    await page.mouse.move(bal[0] + bal[2] * a0 / 100, bal[1]); await page.mouse.down();
    await page.mouse.move(bal[0] + bal[2] * 0.5, bal[1], { steps: 6 }); await page.mouse.up(); await settle(page);
    const tg2 = (await store(page)).tg;
    ok('recommended on, dragging the first handle to half makes protein 50% of the body\'s energy', !tg2.own && tg2.pct && tg2.pct.p === 50 && tg2.pct.p + tg2.pct.c + tg2.pct.f === 100, tg2);
    await page.keyboard.press('Escape'); await settle(page);
    await page.click('.fu-bar [data-v="today"]'); await settle(page);
    /* 1,948 kcal × 50% ÷ 4 = 244 g */
    ok('and Today carries it: 244 g of protein on 1,948 kcal', /\/ 244 g/.test(await txt(page, '#fuMac [data-m="p"] .fu-mv')), await txt(page, '#fuMac [data-m="p"] .fu-mv'));
    await c.close();
  }

  /* ── search: AU and NZ, and only on a press ── */
  {
    offReq.length = 0;
    const { c, page } = await ctx();
    await page.click('[data-meal="b"] .fu-add'); await settle(page);
    await page.fill('#fuQ', 'yogh'); await page.waitForTimeout(500);
    ok('typing matches what is on the phone and asks nobody', offReq.length === 0 && await page.locator('#fuLocal .fu-row').count() >= 1);
    await page.click('#fuOffGo'); await settle(page);
    ok('the first search asks first, and says what is sent', await page.locator('#fuOffAsk').count() === 1 && /type in the search box, or the barcode number/.test(await txt(page, '#fuOffAsk')) && offReq.length === 0);
    await page.click('#fuOffYes'); await page.waitForTimeout(700);
    ok('allowed, it asks for Australia and New Zealand and nowhere else', offReq.length === 2 && offReq.some((u) => /tag_0=australia/.test(u)) && offReq.some((u) => /tag_0=new-zealand/.test(u)), offReq);
    const names = await page.$$eval('#fuOffList .fu-row b', (b) => b.map((x) => x.textContent));
    ok('Australian, New Zealand and 93-barcode products are listed', names.includes('Natural yoghurt') && names.includes('Kiwi muesli bar') && names.includes('Tagless biscuits'), names);
    ok('a product from anywhere else is not, even when the database sends it', !names.includes('Faraway crackers'), names);
    ok('a product sent twice is listed once', names.filter((n) => n === 'Natural yoghurt').length === 1);
    /* THE CREDIT IS IN ACKNOWLEDGEMENTS, not under every list and product */
    ok('search results carry no credit line under them', (await page.$('#fuOffCredit')) === null && (await page.$('#fuOffList ~ .fu-offc')) === null);
    await page.click('#fuOffList .fu-row >> nth=0'); await settle(page);
    ok('and neither does the product\'s own page', (await page.$('#fuFoodSrc')) === null && (await page.$('.fu-offc')) === null);
    ok('a product offers 100 g, 1 g and the packet\'s own serving', JSON.stringify(await page.$$eval('#fuSvs option', (b) => b.map((x) => x.textContent))) === JSON.stringify(['100 g', '1 g', '170 g']));
    ok('a product opens on its packet\'s serving, not on 100 g', await page.$eval('#fuSvs', (x) => x.options[x.selectedIndex].textContent) === '170 g' && await page.inputValue('#fuQty') === '1');
    await page.selectOption('#fuSvs', { label: '170 g' }); await page.fill('#fuQty', '2');
    ok('two 170 g tubs: 34 g protein, 17 carbs, 13.6 fat', await txt(page, '#fuBig4 [data-k="p"]') === '34' && await txt(page, '#fuBig4 [data-k="c"]') === '17' && await txt(page, '#fuBig4 [data-k="f"]') === '14');
    await page.click('#fuFoodGo'); await settle(page);
    const td = await today(page), s = await store(page);
    ok('it is filed against breakfast', s.log[td].e.length === 1 && s.log[td].e[0].m === 'b' && s.log[td].e[0].q === 2);
    ok('and remembered, with its barcode, for next time', s.recent[0] && s.recent[0].bc === '9300633812348');
    await c.close();
  }

  /* ── THE SEARCH HOLDS STILL: a list is its full height from its first
     frame, a letter typed never throws a search away, and a search that
     never answers gives up and says so ── */
  {
    const qf = (i, n) => ({ id: 'q' + i, n, per: { g: 0, p: 13, c: 20, f: 5 }, sv: [{ n: '1 serving', m: 1 }], src: 'mine' });
    const seed = { v: 1, off: true, mine: [...Array(30)].map((_, i) => qf(i, 'Bread mine ' + i)), recent: [...Array(30)].map((_, i) => qf(100 + i, 'Brand food ' + i)), meals: [], log: {} };
    const { c, page } = await ctx(seed);
    const slowSearch = async (ms) => { await page.unroute(OFF + '/cgi/search.pl**'); await page.route(OFF + '/cgi/search.pl**', async (r) => { if (ms === null) return; await new Promise((res) => setTimeout(res, ms)); try { await r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ products: [P_AU] }) }); } catch (e) {} }); };
    await slowSearch(1500);
    await page.click('#fuBarAdd'); await settle(page);
    await page.fill('#fuQ', 'br'); await page.evaluate(() => document.activeElement.blur()); await page.waitForTimeout(300);
    {
      /* A LETTER TYPED AT THE FOOT SCROLLS NOTHING: the caret in the box,
         the sheet scrolled to the bottom, one letter typed. Every frame and
         every scroll event from just before the key: where the sheet is
         scrolled and whether the box is on screen. The browser used to
         scroll the box back into view, 694 to 76 in one frame. Before a
         search, so nothing but the letter changes what is drawn */
      await page.focus('#fuQ');
      const st1 = await page.evaluate(() => { const b = document.querySelector('#fuAdd .fu-sh-bd'); b.scrollTop = b.scrollHeight; return b.scrollTop; });
      await page.waitForTimeout(150);
      await page.evaluate(() => { const b = document.querySelector('#fuAdd .fu-sh-bd'), q = document.querySelector('#fuQ'), bt = b.getBoundingClientRect().top; window.__ty = [];
        const rec = () => { const r = q.getBoundingClientRect(); window.__ty.push({ st: b.scrollTop, q: r.top >= bt - 1 && r.bottom <= innerHeight }); };
        b.addEventListener('scroll', function sc() { if (!window.__ty) { b.removeEventListener('scroll', sc); return; } rec(); });
        (function f() { if (!window.__ty) return; rec(); requestAnimationFrame(f); })(); });
      await page.keyboard.type('a'); await page.waitForTimeout(400);
      const T = await page.evaluate(() => { const r = window.__ty; window.__ty = null; return r; });
      ok('a letter typed with the sheet scrolled to the foot scrolls nothing: the sheet keeps its place every frame and the box stays on screen', st1 > 300 && T.length > 8 && T.every((x) => x.st === st1 && x.q) && await page.inputValue('#fuQ') === 'bra', { st1, frames: T.length, scrolls: [...new Set(T.map((x) => x.st))], off: T.filter((x) => !x.q).length });
      /* back to “br” for the search below */
      await page.fill('#fuQ', 'br'); await page.evaluate(() => document.activeElement.blur()); await page.waitForTimeout(300);
    }
    {
      /* EVERY FRAME, from the press of Search scrolled to the foot of more
         matches than the first screenful: where the sheet is scrolled, and
         where Searching and then the results sit. Read in a frame callback
         registered before the press, so it sees the list before the rows
         after the first fourteen are in, which is what anything reading
         the layout in between would see */
      const st0 = await page.evaluate(() => { const b = document.querySelector('#fuAdd .fu-sh-bd'); b.scrollTop = b.scrollHeight; return b.scrollTop; });
      await page.waitForTimeout(150);
      await page.evaluate(() => { window.__sr = []; (function f() { if (!window.__sr) return; const b = document.querySelector('#fuAdd .fu-sh-bd'), n = document.querySelector('#fuRes .fu-note'), l = document.querySelector('#fuOffList');
        window.__sr.push({ st: b.scrollTop, note: n ? Math.round(n.getBoundingClientRect().top) : null, list: l ? Math.round(l.getBoundingClientRect().top) : null, rows: document.querySelectorAll('#fuLocal .fu-frw').length }); requestAnimationFrame(f); })(); });
      await page.click('#fuOffGo'); await page.waitForTimeout(2100);
      const L = await page.evaluate(() => { const r = window.__sr; window.__sr = null; return r; });
      const notes = [...new Set(L.map((x) => x.note).filter((x) => x !== null))], lists = [...new Set(L.map((x) => x.list).filter((x) => x !== null))];
      ok('pressing Search at the foot of a long list moves nothing: the sheet keeps its place every frame, and Searching then the results land once, where they stay', st0 > 300 && L.length > 20 && L.every((x) => x.st === st0) && notes.length === 1 && lists.length === 1 && L.some((x) => x.rows < 20), { st0, frames: L.length, scrolls: [...new Set(L.map((x) => x.st))], notes, lists, short: L.filter((x) => x.rows < 20).length });
    }
    {
      /* a letter typed while it searches: the search goes on, and its
         answer lands under its own words below the new Search button */
      await page.fill('#fuQ', 'yo'); await page.click('#fuOffGo'); await page.waitForTimeout(300);
      await page.press('#fuQ', 'End'); await page.keyboard.type('g'); await page.waitForTimeout(80);
      const mid = await page.evaluate(() => ({ go: (document.querySelector('#fuOffGo') || {}).textContent, was: (document.querySelector('#fuOffWas') || {}).textContent, note: (document.querySelector('#fuRes .fu-note') || {}).textContent }));
      await page.waitForTimeout(1700);
      const end = await page.evaluate(() => ({ was: (document.querySelector('#fuOffWas') || {}).textContent, rows: [...document.querySelectorAll('#fuOffList .fu-row b')].map((b) => b.textContent) }));
      ok('typing while it searches keeps the search: it stays under “Results for” its own words and its answer lands there', mid.go === 'Search for “yog”' && mid.was === 'Results for “yo”' && mid.note === 'Searching…' && end.was === 'Results for “yo”' && end.rows.includes('Natural yoghurt'), { mid, end });
    }
    {
      /* a search nobody answers says it is still going, then gives up in
         words where Searching was, rather than spinning for minutes */
      await slowSearch(null);
      await page.fill('#fuQ', 'oats'); await page.click('#fuOffGo');
      await page.waitForTimeout(1000); const n1 = await txt(page, '#fuRes .fu-note');
      await page.waitForTimeout(3600); const n2 = await txt(page, '#fuRes .fu-note');
      await page.waitForTimeout(8000); const n3 = await txt(page, '#fuRes .fu-note');
      ok('a search with no answer says Still searching after four seconds and gives up in words after twelve', n1 === 'Searching…' && n2 === 'Still searching…' && /^Could not reach Open Food Facts/.test(n3), { n1, n2, n3 });
      /* and it can be asked again from there: the button that started it
         used to go with it, so Enter in the box was the only way back */
      const tg = await page.evaluate(() => { const g = document.querySelector('#fuRes #fuOffAgain'), n = document.querySelector('#fuRes .fu-note'); return { go: g ? g.textContent : null, after: !!g && !!n && !!(n.compareDocumentPosition(g) & 4) }; });
      await slowSearch(0);
      if (tg.go) { await page.click('#fuOffAgain'); await page.waitForTimeout(600); }
      const tr = await page.$$eval('#fuOffList .fu-row b', (b) => b.map((x) => x.textContent));
      ok('a failed search offers Try again under the failure, and pressing it searches again', tg.go === 'Try again' && tg.after && tr.includes('Natural yoghurt'), { tg, tr });
    }
    await c.close();
  }

  /* ── the barcode: typed, and decoded from bars drawn in the page ── */
  {
    offReq.length = 0;
    const { c, page } = await ctx({ v: 1, off: true });
    /* a code drawn as bars, at a module width that is not a whole pixel, blurred */
    const decode = (code, opts) => page.evaluate(([code, o]) => {
      const L = [[3, 2, 1, 1], [2, 2, 2, 1], [2, 1, 2, 2], [1, 4, 1, 1], [1, 1, 3, 2], [1, 2, 3, 1], [1, 1, 1, 4], [1, 3, 1, 2], [1, 2, 1, 3], [3, 1, 1, 2]];
      const PAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
      const bits = (w, start) => { let s = '', c = start; w.forEach((n) => { s += String(c).repeat(n); c = 1 - c; }); return s; };
      let m = '101';
      if (code.length === 13) {
        const par = PAR[+code[0]];
        for (let i = 1; i <= 6; i++) { const w = L[+code[i]]; m += bits(par[i - 1] === 'L' ? w : w.slice().reverse(), 0); }
        m += '01010';
        for (let i = 7; i <= 12; i++) m += bits(L[+code[i]], 1);
      } else {
        for (let i = 0; i < 4; i++) m += bits(L[+code[i]], 0);
        m += '01010';
        for (let i = 4; i < 8; i++) m += bits(L[+code[i]], 1);
      }
      m += '101';
      const mod = o.mod || 2.7, W = 640, H = 360, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const ctx = cv.getContext('2d'); ctx.fillStyle = '#f4efe6'; ctx.fillRect(0, 0, W, H);
      const raw = document.createElement('canvas'); raw.width = W; raw.height = H; const r = raw.getContext('2d');
      r.fillStyle = '#f4efe6'; r.fillRect(0, 0, W, H); r.fillStyle = '#151515';
      const x0 = (W - m.length * mod) / 2;
      for (let i = 0; i < m.length; i++) if (m[i] === '1') r.fillRect(x0 + i * mod, 180 - (o.bh || 180) / 2, mod, o.bh || 180);
      ctx.filter = 'blur(' + (o.blur || 0.7) + 'px)';
      if (o.flip) { ctx.translate(W, H); ctx.rotate(Math.PI); }
      if (o.ang) { ctx.translate(W / 2, H / 2); ctx.rotate(o.ang * Math.PI / 180); ctx.translate(-W / 2, -H / 2); }
      ctx.drawImage(raw, 0, 0);
      const got = window.fuDecodeCanvas(cv);
      return got && got.code;
    }, [code, opts || {}]);
    ok('an EAN-13 drawn as bars is read', await decode('9300633812348') === '9300633812348');
    ok('and read upside down', await decode('9300633812348', { flip: true }) === '9300633812348');
    /* the floor, measured: under a little blur a code reads down to about 2.7 px a bar; sharp, down to 1.5.
       A packet filling the frame of a 1280 px camera is 6 to 10 */
    ok('and read sharp at a narrow module', await decode('9415007012344', { mod: 1.6, blur: 0.3 }) === '9415007012344');
    ok('and read blurred at the widths a phone sees', await decode('9415007012344', { mod: 3.2, blur: 1.3 }) === '9415007012344');
    ok('a UPC-A is read as its EAN-13', await decode('0012345678905') === '0012345678905');
    ok('an EAN-8 is read', await decode('96385074') === '96385074');
    ok('bars with the wrong check digit are not read as anything', await decode('9300633812341') === null);
    /* HELD ANY WAY ROUND: it read only side to side once, so a packet had
       to be turned until its bars stood upright. Every angle, both ways
       round the circle, and a code that is not square to anything */
    const angs = [15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 200, 250, 290, 333];
    const read = [];
    for (const a of angs) read.push(await decode('9300633812348', { ang: a }) === '9300633812348');
    ok('a code held at any angle is read', read.every(Boolean), angs.filter((a, i) => !read[i]));
    ok('and a short, truncated code at an angle', await decode('9415007012344', { ang: 62, mod: 3.2, blur: 1.1, bh: 70 }) === '9415007012344');
    ok('and an EAN-8 standing upright', await decode('96385074', { ang: 90 }) === '96385074');
    ok('and wrong bars at an angle are still read as nothing', await decode('9300633812341', { ang: 47 }) === null);

    await page.click('#fuBarAdd'); await settle(page); await page.click('#fuAddScan'); await settle(page);
    ok('Scan opens the scanner, with a field for the number under the bars', await page.locator('#fuScan').count() === 1 && await page.locator('#fuScanIn').count() === 1);
    await page.fill('#fuScanIn', '9300633812341'); await page.press('#fuScanIn', 'Enter');
    ok('a number with the wrong check digit is refused before anything is asked', /not a full barcode/.test(await txt(page, '.fu-scan-msg')) && offReq.length === 0);
    await page.press('#fuScanIn', 'Backspace');
    ok('and the refusal goes the moment you type again', await txt(page, '.fu-scan-msg') === '');
    /* every frame of the hand-off is logged: the moment the scanner goes,
       the food has to be already up under it, or Today flashes through */
    await page.evaluate(() => {
      window.__hand = [];
      const f = () => {
        const sc = !!document.querySelector('#fuScan'), fd = document.querySelector('#fuFood'), sr = document.querySelector('.fu-scrim');
        const y = fd ? new DOMMatrixReadOnly(getComputedStyle(fd).transform).m42 : null;
        window.__hand.push({ sc, y, scrim: sr ? +getComputedStyle(sr).opacity : null });
        if (window.__hand.length < 120) requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    });
    await page.fill('#fuScanIn', '9300633812348'); await page.press('#fuScanIn', 'Enter');
    /* it holds still and says Scanning while it looks, rather than vanishing first */
    const busy = await page.evaluate(() => { const o = document.querySelector('#fuScan'), b = o && o.querySelector('.fu-scan-busy'); return { up: !!o, busy: !!o && o.classList.contains('is-busy'), shown: !!b && getComputedStyle(b).display !== 'none', words: b ? b.textContent : '' }; });
    ok('a code read holds the scanner on Scanning until the food is found', busy.up && busy.busy && busy.shown && /Scanning/.test(busy.words), busy);
    await page.waitForTimeout(700);
    ok('the scanner is removed, not hidden', await page.locator('#fuScan').count() === 0);
    {
      const h = await page.evaluate(() => window.__hand), gone = h.findIndex((x) => !x.sc);
      const bare = h.slice(gone).filter((x) => x.y === null || Math.abs(x.y) > 1 || x.scrim < 0.99);
      ok('the food is already up under the scanner the frame it goes: nothing slides, Today never shows', gone > 0 && !bare.length, { gone, bare: bare.slice(0, 4) });
    }
    ok('an Australian barcode opens its product', /Natural yoghurt/.test(await txt(page, '#fuFoodName')) && offReq.some((u) => /product\/9300633812348/.test(u)));
    await page.keyboard.press('Escape'); await settle(page);

    await page.click('#fuBarAdd'); await settle(page); await page.click('#fuAddScan'); await settle(page);
    {
      /* nothing said above the field contradicts Scanning while it looks:
         the camera's own message, there before a number was typed, goes */
      const m0 = await txt(page, '.fu-scan-msg');
      await page.fill('#fuScanIn', '9309990000016'); await page.press('#fuScanIn', 'Enter');
      const m1 = await page.evaluate(() => { const o = document.querySelector('#fuScan'); return { busy: !!o && o.classList.contains('is-busy'), msg: o ? o.querySelector('.fu-scan-msg').textContent : null }; });
      ok('while it looks the scanner says Scanning and nothing else', m0 !== '' && m1.busy && m1.msg === '', { m0, m1 });
    }
    await page.waitForTimeout(700);
    ok('a barcode the database does not have goes straight to Enter macros, saying Fuel does not have it', await page.locator('.fu-sheet').count() === 1 && await page.locator('#fuOwn').count() === 1 && /We don.t have this one yet/.test(await txt(page, '#fuOwnMiss')));
    await page.fill('#fuOwnN', 'Crackers from the label'); await page.fill('#fuOwnp', '8'); await page.fill('#fuOwnc', '70'); await page.fill('#fuOwnf', '10');
    ok('nobody is asked whether to keep it', await page.locator('#fuOwnSave').count() === 0);
    await page.click('#fuOwnGo'); await settle(page);
    const s = await store(page);
    ok('and lands in your foods under that barcode', s.mine[0] && s.mine[0].bc === '9309990000016' && s.mine[0].n === 'Crackers from the label');
    const n0 = offReq.length;
    await page.click('#fuBarAdd'); await settle(page); await page.click('#fuAddScan'); await settle(page);
    await page.fill('#fuScanIn', '9309990000016'); await page.press('#fuScanIn', 'Enter'); await page.waitForTimeout(500);
    ok('so the next scan finds it on the phone, asking nobody', /Crackers from the label/.test(await txt(page, '#fuFoodName')) && offReq.length === n0);
    await page.keyboard.press('Escape'); await settle(page);
    /* a scan takes a product listed anywhere; search (above) still does not */
    await page.click('#fuBarAdd'); await settle(page); await page.click('#fuAddScan'); await settle(page);
    await page.fill('#fuScanIn', '0012345678905'); await page.press('#fuScanIn', 'Enter'); await page.waitForTimeout(700);
    ok('a scanned product sold only outside Australia and NZ still opens, figures and all', /Faraway crackers/.test(await txt(page, '#fuFoodName')) && await page.locator('#fuOwn').count() === 0);
    await page.evaluate(() => fuCloseAll()); await settle(page);
    await page.click('#fuBarAdd'); await settle(page); await page.click('#fuAddScan'); await settle(page);
    ok('Scan takes over from the Add sheet as one surface: the scanner, and no sheet left under it', await page.locator('#fuScan').count() === 1 && await page.locator('.fu-sheet, .fu-scrim').count() === 0);
    await page.fill('#fuScanIn', '9300000000002'); await page.press('#fuScanIn', 'Enter'); await page.waitForTimeout(700);
    ok('a barcode nobody has says so over the boxes, and no toast narrates the lookup', await page.locator('#fuOwn').count() === 1 && /We don.t have this one yet/.test(await txt(page, '#fuOwnMiss')) && !/Looking up/.test(await txt(page, '#fuToast')));
    await page.evaluate(() => fuCloseAll()); await settle(page);
    {
      /* A SCAN BEFORE THE DATABASE HAS BEEN ALLOWED ASKS OVER THE SCANNER,
         and every answer ends the scan. The question used to open UNDER
         it, where nothing on it could be pressed, and Scanning stayed up
         for ever: no request had been made, so no timeout could end it.
         Every frame from Enter: the scanner's state, the sheets up, and
         how many of four points down the screen land on Today */
      const consentScan = async (answer) => {
        await page.evaluate(() => { S.off = false; fuSave(); fuScan('l'); }); await settle(page);
        const n0 = offReq.length;
        await page.fill('#fuScanIn', '9300633812348');
        await page.evaluate(() => { window.__cs = []; (function f() { if (!window.__cs) return; const sc = document.querySelector('#fuScan');
          const bare = [40, 200, 420, 780].filter((y) => { const e = document.elementFromPoint(195, y); return !e || !e.closest('#fuScan, .fu-sheet, .fu-scrim, #fuToast'); }).length;
          window.__cs.push({ sc: sc ? (sc.classList.contains('is-busy') ? 'busy' : 'live') : '', sh: [...document.querySelectorAll('.fu-sheet')].map((s) => s.id).join(), bare }); requestAnimationFrame(f); })(); });
        await page.press('#fuScanIn', 'Enter'); await page.waitForTimeout(600);
        /* both answers are the thing under a finger pressed on them */
        const hit = await page.evaluate(() => ['#fuOffNo', '#fuOffYes'].every((sel) => { const b = document.querySelector(sel), r = b && b.getBoundingClientRect(); return !!b && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === b; }));
        if (answer === 'esc') await page.keyboard.press('Escape'); else if (hit) await page.click(answer);
        await page.waitForTimeout(1200);
        const L = await page.evaluate(() => { const r = window.__cs; window.__cs = null; return r; });
        const end = await page.evaluate(() => ({ scan: !!document.querySelector('#fuScan'), sheets: [...document.querySelectorAll('.fu-sheet')].map((s) => s.id).join(), h3: (document.querySelector('#fuOwnMiss') || {}).textContent || '', food: (document.querySelector('#fuFoodName') || {}).textContent || '', own: !!document.querySelector('#fuOwn'), off: S.off }));
        await page.evaluate(() => fuCloseAll()); await settle(page);
        const asked = L.filter((x) => /fuOffAsk/.test(x.sh));
        return { hit, asked: asked.length, askedBusy: asked.every((x) => x.sc !== 'live'), bare: L.filter((x) => x.bare).length, end, sent: offReq.length - n0 };
      };
      const cNo = await consentScan('#fuOffNo');
      ok('a scan before the database is allowed asks over the scanner, and Not now ends the scan on Not looked up with Enter macros, asking nobody', cNo.hit && cNo.asked > 10 && cNo.askedBusy && !cNo.bare && !cNo.end.scan && cNo.end.sheets === 'fuOwn' && /^Not looked up/.test(cNo.end.h3) && cNo.sent === 0 && cNo.end.off === false && cNo.end.own, cNo);
      const cEsc = await consentScan('esc');
      ok('Escape takes the question first, and is the same answer as Not now', cEsc.hit && !cEsc.end.scan && cEsc.end.sheets === 'fuOwn' && /^Not looked up/.test(cEsc.end.h3) && cEsc.sent === 0 && !cEsc.bare, cEsc);
      const cYes = await consentScan('#fuOffYes');
      ok('Allow over the scanner goes on with the lookup and opens the food, Today never showing', cYes.hit && cYes.askedBusy && !cYes.bare && !cYes.end.scan && cYes.end.sheets === 'fuFood' && /Natural yoghurt/.test(cYes.end.food) && cYes.sent === 1 && cYes.end.off === true, cYes);
    }
    {
      /* BACK WHILE IT LOOKS CANCELS THE LOOK: nothing opens a moment later
         over wherever you went, and no toast reports a search you left.
         Logged every 50 ms for two and a half seconds after Back */
      const P = OFF + '/api/v2/product/**';
      await page.route(P, async (r) => { await new Promise((res) => setTimeout(res, 1500)); try { await r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ status: 1, product: P_AU }) }); } catch (e) {} });
      await page.evaluate(() => fuScan('l')); await settle(page);
      await page.fill('#fuScanIn', '9300633812348'); await page.press('#fuScanIn', 'Enter'); await page.waitForTimeout(300);
      const busy = await page.evaluate(() => !!document.querySelector('#fuScan.is-busy'));
      await page.click('#fuScan .fu-x');
      const seen = [];
      for (let i = 0; i < 50; i++) { seen.push(await page.evaluate(() => [...document.querySelectorAll('.fu-sheet, #fuScan')].map((x) => x.id).join(',') + (document.querySelector('#fuToast.is-up') ? '+toast:' + document.querySelector('#fuToast span').textContent : ''))); await page.waitForTimeout(50); }
      ok('Back while a barcode is looked up cancels it: no food page turns up later over Today, and no toast', busy && seen.every((x) => x === ''), { busy, seen: [...new Set(seen)] });
      /* A LOOKUP NOBODY ANSWERS GIVES UP, and the scanner stays up saying
         so, with the number still in the box for another go */
      /* held, never answered; let go before the route is taken off, or a
         build that never gave up would send it on to the real network */
      const stuck = [];
      await page.unroute(P); await page.route(P, (r) => { stuck.push(r); });
      await page.evaluate(() => fuScan('l')); await settle(page);
      await page.fill('#fuScanIn', '9300633812348'); await page.press('#fuScanIn', 'Enter');
      await page.waitForTimeout(10600);
      const st = await page.evaluate(() => { const o = document.querySelector('#fuScan'); return o && { busy: o.classList.contains('is-busy'), msg: o.querySelector('.fu-scan-msg').textContent, val: o.querySelector('#fuScanIn').value, sheets: document.querySelectorAll('.fu-sheet').length }; });
      for (const r of stuck) await r.abort().catch(() => {});
      await page.unroute(P);
      /* only while it is still up: a scanner that went is the failure this names */
      if (st) { await page.press('#fuScanIn', 'Enter'); await page.waitForTimeout(800); }
      const again = !!st && /Natural yoghurt/.test(await txt(page, '#fuFoodName'));
      ok('a lookup with no answer gives up after ten seconds in the scanner itself, the number kept, and Look up tries again', !!st && !st.busy && /^Could not reach Open Food Facts/.test(st.msg) && st.val === '9300633812348' && st.sheets === 0 && again, { st, again });
    }
    await c.close();
  }

  /* ── THE SHEET RIDES THE KEYBOARD: in the App Store app the keyboard
     says its height before it moves, and the sheet rises in the same beat
     rather than being covered and then jumping. A stand-in plugin plays
     the keyboard, since this browser has none. ── */
  {
    const kc = await browser.newContext(PHONE);
    await kc.addInitScript(() => localStorage.setItem('fuel2.frshow.v1', '1'));
    await kc.addInitScript(() => {
      const L = {}; window.__kbL = L; window.__kbScroll = [];
      const K = { addListener: (n, f) => { L[n] = f; return { remove() {} }; }, setScroll: (o) => window.__kbScroll.push(o.isDisabled), setStyle() {} };
      window.Capacitor = { isNativePlatform: () => true, Plugins: {}, registerPlugin: (n) => (n === 'Keyboard' ? K : { addListener() { return { remove() {} }; } }) };
    });
    await kc.addInitScript((k) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ v: 1, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1 } })); localStorage.setItem('fuel2.asked.v1', '1'); }, KEY);
    const kp = await kc.newPage();
    kp.on('pageerror', (e) => errors.push('kb: ' + String(e)));
    await kp.goto(URL); await kp.waitForTimeout(800);
    await kp.evaluate(() => { try { fuCloseAll(); } catch (e) {} });
    await kp.waitForTimeout(300);
    await kp.evaluate(() => fuFoodSheet(fuBaseFood(BASE[0]), { meal: 'b', day: tk() }));
    await kp.waitForTimeout(500);
    const wired = await kp.evaluate(() => typeof window.__kbL.keyboardWillShow === 'function' && typeof window.__kbL.keyboardWillHide === 'function');
    const before = await kp.$eval('.fu-sheet', (x) => x.getBoundingClientRect().bottom);
    await kp.focus('#fuFood input[inputmode]');
    await kp.evaluate(() => window.__kbL.keyboardWillShow({ keyboardHeight: 336 }));
    await kp.waitForTimeout(60);
    const mid = await kp.$eval('.fu-sheet', (x) => x.getBoundingClientRect().bottom);
    await kp.waitForTimeout(400);
    const up = await kp.evaluate(() => { const s = document.querySelector('.fu-sheet').getBoundingClientRect(), i = document.activeElement.getBoundingClientRect(), f = document.querySelector('.fu-sheet .fu-sh-ft'); return { bottom: s.bottom, top: s.top, inBot: i.bottom, ft: f ? f.getBoundingClientRect().bottom : null }; });
    await kp.evaluate(() => window.__kbL.keyboardWillHide());
    await kp.waitForTimeout(400);
    const locked = await kp.evaluate(() => window.__kbScroll.slice());
    const after = await kp.$eval('.fu-sheet', (x) => x.getBoundingClientRect().bottom);
    ok('the sheet rises with the keyboard, in one movement, and its box and foot sit above the keys', wired && before === 844 && mid < 844 && mid > 508 && Math.abs(up.bottom - 508) < 1 && up.top >= 0 && up.inBot <= 508 && (up.ft === null || up.ft <= 508.5), { wired, before, mid, up });
    ok('and settles back down when the keyboard goes', after === 844, after);
    ok('the page behind a sheet is held still while its box has the keys', locked[0] === true && locked[locked.length - 1] === false, locked);
    await kc.close();
  }

  /* ── Solva, through the worker ── */
  {
    workerReq.length = 0;
    const lc = await browser.newContext(PHONE);
    await lc.addInitScript(() => localStorage.setItem('fuel2.frshow.v1', '1'));
    const now = Date.now(), d = new Date(), td = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    /* run on a Sunday evening, Solva's week in review came up over the button this presses */
    const seed = { unit: 'kg', tour: true, setup: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [{ id: 'w1', d: td, s: now - 3600e3, e: now, n: 'Push', x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: 100, r: 5 }, { w: 100, r: 5 }, { w: 100, r: 5 }] }] }], bw: [{ d: td, kg: 80 }] };
    await lc.addInitScript(`window.__lfNoIntro = 1; (() => { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); })();`);
    const lputs = [];
    await lc.route(WORKER + '/**', (r) => { if (r.request().method() === 'PUT') lputs.push(r.request().postData()); return viaWorker(r); });
    const lp = await lc.newPage();
    lp.on('pageerror', (e) => errors.push('lift: ' + String(e)));
    await lp.goto(`${BASE}/lift/`); await lp.waitForTimeout(1200);
    ok('Solva sends nothing to FUEL2 until you connect', workerReq.filter((u) => /\/v1\/fuel\//.test(u)).length === 0);
    await lp.click('.lf-bar [data-v="you"]'); await lp.waitForTimeout(500);
    await lp.click('#lfFuelRow'); await lp.waitForTimeout(500);
    ok('Solva asks first, and says exactly what goes', /workouts, minutes, sets/.test(await txt(lp, '.lf-sheet')) && /whether they felt strong or weak/.test(await txt(lp, '.lf-sheet')) && /No exercise names, weights or notes/.test(await txt(lp, '.lf-sheet')));
    await lp.click('#lfFuelGo'); await lp.waitForTimeout(1200);
    const shown = await txt(lp, '#lfFuelCode');
    ok('Solva shows the pairing code', /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/.test(shown), shown);
    ok('what Solva posts is counts and a bodyweight, never an exercise or a weight lifted', lputs.length >= 1 && !/bench|Barbell|Push|"w"/i.test(lputs.join('')) && /"m":60/.test(lputs[0]) && /"kg":80/.test(lputs[0]), lputs);
    ok('the worker holds the summary under the code', kv.has('fuel:' + shown.replace('-', '')));

    workerReq.length = 0;
    const { c, page } = await ctx({ v: 1, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1 } });
    ok('FUEL2 asks the worker nothing until it is connected', workerReq.length === 0);
    await page.click('.fu-bar [data-v="you"]'); await settle(page); await page.click('#fuRowLift'); await settle(page);
    await page.click('#fuLiftGo'); await settle(page);
    await page.fill('#fuLiftIn', 'ZZZZ-2222'); await page.click('#fuLiftLink'); await page.waitForTimeout(500);
    ok('a code nobody has is refused in words', /Nothing found for that code/.test(await txt(page, '#fuLiftMsg')));
    {
      /* a worker that never answers: Checking gives way to words after ten
         seconds, and Connect can be pressed again */
      const stuck = [];
      await page.route(WORKER + '/v1/fuel/**', (r) => { stuck.push(r); });
      await page.fill('#fuLiftIn', 'ZZZZ-3333'); await page.click('#fuLiftLink'); await page.waitForTimeout(200);
      const m1 = { msg: await txt(page, '#fuLiftMsg'), dis: await page.$eval('#fuLiftLink', (b) => b.disabled) };
      await page.waitForTimeout(10400);
      const m2 = { msg: await txt(page, '#fuLiftMsg'), dis: await page.$eval('#fuLiftLink', (b) => b.disabled) };
      for (const r of stuck) await r.abort().catch(() => {});
      await page.unroute(WORKER + '/v1/fuel/**');
      ok('a Solva code the worker never answers stops Checking after ten seconds and says why, with Connect back', m1.msg === 'Checking…' && m1.dis && /^Could not reach the server/.test(m2.msg) && !m2.dis, { m1, m2 });
    }
    await page.fill('#fuLiftIn', shown.toLowerCase()); await page.click('#fuLiftLink'); await page.waitForTimeout(700);
    ok('the code from Solva connects, typed in any case', await txt(page, '#fuLiftT') === 'Connected to Solva');
    while (await page.locator('.fu-sheet').count()) { await page.keyboard.press('Escape'); await settle(page); }
    await page.click('.fu-bar [data-v="today"]'); await settle(page);
    /* THE LOW END: light lifting less what you would burn anyway, 2.5 MET × 80 kg × 1 h = 200, and 80 kg is Solva's bodyweight */
    ok('today has the hour Solva trained at the low end: 2.5 × 80 kg × 1 h = 200', (await calF(page)).fuLiftLine === '200', await calF(page));
    /* THE RING IS A PRESS, on request, where an arrow under it dropped four lines down the page: a card in the middle with what made the figure, an icon each, and the three come to the ring */
    const cd0 = await page.evaluate(() => { const b = document.querySelector('#fuCalOpen'), r = b.getBoundingClientRect(); return { tag: b.tagName, w: Math.round(r.width), said: b.getAttribute('aria-label'), left: +b.querySelector('b').textContent.replace(/[^\d]/g, ''), loose: document.querySelectorAll('#fuEaten, #fuCheat, #fuFold').length }; });
    await calOpen(page);
    const cd1 = await page.evaluate(() => { const c = document.querySelector('#fuDayCal'), R = c.getBoundingClientRect(); return { mid: Math.abs((R.top + R.bottom) / 2 - innerHeight / 2) < 2 && Math.abs((R.left + R.right) / 2 - innerWidth / 2) < 1, t: [...c.querySelectorAll('.fu-csr, .fu-csl')].map((x) => x.querySelector('span').textContent + ' ' + x.querySelector('b').textContent), v: [...c.querySelectorAll('.fu-csr:not(.is-by) b')].map((x) => +x.textContent.replace('\u2212', '-').replace(/[^\d-]/g, '')), left: +c.querySelector('#fuCalLeft b').textContent.replace(/[^\d]/g, ''), ends: new Set([...c.querySelectorAll('.fu-csr b')].map((x) => Math.round(x.getBoundingClientRect().right))).size, down: [...c.querySelectorAll('.fu-csr, .fu-csl')].every((x, i, a) => !i || x.getBoundingClientRect().top >= a[i - 1].getBoundingClientRect().bottom), svg: c.querySelectorAll('.fu-csr i svg').length, tall: Math.min(...[...c.querySelectorAll('.fu-csr')].map((x) => x.offsetHeight)), said: [...c.querySelectorAll('.fu-csr')].map((x) => x.getAttribute('aria-label')), sw: c.querySelector('#fuCheat').getAttribute('role') }; });
    ok('the ring is a button that says what is left, and nothing of what made it is loose on Today', cd0.tag === 'BUTTON' && cd0.w >= 150 && /^2,\d\d\d kcal left\. Details$/.test(cd0.said) && cd0.loose === 0, cd0);
    ok('pressed, a card in the middle is the sum written down: the goal, eaten, and under a line the figure in the ring, with training shown below it and in none of it', cd1.mid && cd1.down && cd1.ends === 1 && cd1.svg === 4 && cd1.tall >= 44 && cd1.t.join() === 'Goal 2,448,Eaten 0,Left 2,448,Training 200 burned,Cheat day Off' && cd1.v.reduce((a, b) => a + b, 0) === cd1.left && cd1.left === cd0.left && cd1.said[2] === 'Training, 200 kcal burned' && cd1.sw === 'switch', { cd0, cd1 });
    /* WHAT WAS EATEN COMES OFF, on report ("my goal and eaten don't make sense"), past the goal it is what you are over by, and with no goal it is only what was eaten */
    await page.keyboard.press('Escape'); await settle(page);
    const cs = await page.evaluate(async () => { const w = (t) => new Promise((q) => setTimeout(q, t)), was = JSON.stringify([S.log, S.tg, S.un.e]), out = [], num = (x) => +x.replace('\u2212', '-').replace(/[^\d-]/g, '');
      const one = async () => { fuCloseAll(); fuRender(); await w(700); fuCalSheet(tk()); await w(30); const c = document.querySelector('#fuDayCal'), l = c.querySelector('#fuCalLeft'), b = [...c.querySelectorAll('.fu-csr:not(.is-by) b')].map((x) => x.textContent); return { b, sum: b.reduce((a, x) => a + num(x), 0), l: l && l.querySelector('span').textContent, n: l && num(l.querySelector('b').textContent), u: l && l.querySelector('small').textContent, ring: fuE(fuRing.to.n) }; };
      for (const [k, e] of [[830, 'kcal'], [830.4, 'kJ'], [4000, 'kcal']]) { S.un.e = e; S.log[tk()] = { e: [{ id: 'cs', m: 'b', fd: { id: 'csf', n: 'Lunch', br: '', u: 'g', per: { p: 0, c: 0, f: 0, k: k }, sv: [['1 serving', 1]] }, sn: '1 serving', sm: 1, q: 1, t: 1 }], w: [] }; out.push(await one()); }
      const o = JSON.parse(was); S.log = o[0]; S.tg = o[1]; S.un.e = o[2]; fuCloseAll(); fuSave(); fuRender(); return out; });
    ok('what was eaten is taken off the goal, in kJ as well, and past the goal the card says by how much', cs[0].b[1][0] === '\u2212' && cs[0].l === 'Left' && cs[0].sum === cs[0].n && +cs[0].ring.replace(/[^\d]/g, '') === cs[0].n && cs[1].u === 'kJ' && cs[1].l === 'Left' && cs[1].sum === cs[1].n && cs[2].l === 'Over' && -cs[2].sum === cs[2].n, cs);
    await calOpen(page);
    /* each figure goes to where it is made, and coming back the card has the new one */
    await page.click('#fuGoal'); await settle(page);
    const gp = await page.evaluate(() => stack.map((x) => x.id).join()); await page.click('#fuYouTarget [data-v="gain"]'); await settle(page); await page.keyboard.press('Escape'); await settle(page);
    const g1 = await page.evaluate(() => ({ top: stack.map((x) => x.id).join(), g: document.querySelector('#fuGoal b').textContent, f: fuCalFigs(tk())[1].v }));
    await page.evaluate(() => { S.tg.goal = 'keep'; fuSave(); fuRender(); }); await settle(page);
    const g2 = await page.evaluate(() => document.querySelector('#fuGoal b').textContent);
    ok('the goal opens the goals, and back from them the card has the goal just picked', gp === 'fuDayCal,fuYouTarget' && g1.top === 'fuDayCal' && g1.g === g1.f && g1.g !== '2,448' && g2 === '2,448', { gp, g1, g2 });
    await page.keyboard.press('Escape'); await settle(page);
    /* and it is on the calendar and on Progress */
    await page.click('.fu-bar [data-v="cal"]'); await settle(page);
    const calT = { dot: await page.locator('#fuGrid button.is-tr').count(), sum: await txt(page, '#fuCalK [data-v="t"]') };
    ok('the calendar marks the day trained and counts it', calT.dot === 1 && calT.sum === 'Training1', calT);
    await page.click('.fu-bar [data-v="prog"]'); await settle(page);
    await page.click('#fuPgK [data-v="t"]'); await settle(page);
    const prT = await page.evaluate(() => ({ fig: document.querySelector('.fu-pgh').textContent, sub: document.querySelector('.fu-pgs').textContent, bars: document.querySelector('#fuPg canvas')._x.bars.filter((v) => v !== null).length, last: document.querySelector('#fuPg canvas')._x.bars.slice(-1)[0], st: document.querySelector('#fuPgK [data-v="t"] em').textContent }));
    ok('Progress has the session on its Training chart, on the day it was, with its minutes', prT.fig === '1session' && /^60 minutes/.test(prT.sub) && prT.bars === 1 && prT.last === 60 && prT.st === '1', prT);
    /* a day with nothing is a grey point on the floor of the chart, and what stands over it is nothing at all */
    const miss = await page.evaluate(() => { fuGo('prog'); progV = 'k'; fuRenderNow(); const cv = document.querySelector('#fuPg canvas'); fuChartDraw(cv, cv._x, 1); const D = cv.width / cv.offsetWidth, g = cv.getContext('2d'), n = cv._x.bars.length, i = cv._x.bars.indexOf(null), cx = 26 + (cv.offsetWidth - 52) / n * (i + .5), at = (y) => [...g.getImageData(Math.round(cx * D), Math.round(y * D), 1, 1).data], B = cv.offsetHeight - 6; return { i, foot: at(B - 1), up: at(B - 40) }; });
    ok('a day with nothing logged is a grey point on the floor of the chart, never a bar of nought', miss.i >= 0 && miss.foot[3] > 30 && Math.max(...miss.foot.slice(0, 3)) - Math.min(...miss.foot.slice(0, 3)) < 24 && miss.up[3] < miss.foot[3] / 2, miss);
    await page.click('#fuPgK [data-v="k"]');
    await page.click('.fu-bar [data-v="today"]'); await settle(page);
    ok('the base is worked out from Solva\'s bodyweight: 10 × 80 + 6.25 × 180 − 150 + 5 = 1,780 × 1.375 = 2,448, and the session\'s 200 is a figure of its own, not in it', (await calF(page)).fuGoal === '2,448' && (await calF(page)).fuLiftLine === '200', await calF(page));
    /* TRAINING IS SHOWN AND NEVER COUNTED, on request: a day you trained has the goal, the carbs and the widget of any other day */
    const nb = await page.evaluate(() => { const a = fuTarget(tk()), b = fuTarget('0000-00-00'), w = fuWidgetDay(tk(), fuDayTot(tk())); return { burn: fuBurn(tk()), same: JSON.stringify(a) === JSON.stringify(b), keys: Object.keys(a).join(), left: document.querySelector('#fuSum .fu-mid b').textContent, wid: w.big, want: fuE(b.k - fuDayTot(tk()).k) }; });
    ok('training is in none of the figures: the goal, the carbs, what is left and the widget are those of a day without it', nb.burn === 200 && nb.same && nb.keys === 'k,p,c,f' && nb.left === nb.want && nb.wid === nb.want && /\/ 299 g/.test(await txt(page, '#fuMac [data-m="c"] .fu-mv')), { nb, c: await txt(page, '#fuMac [data-m="c"] .fu-mv') });
    {
      /* A STALE RECORD IS CHECKED OUT LOUD, AND WHAT COMES BACK MOVES. On
         every return to the app the record could be hours old, and for the
         second the pull took Today said "Nothing from Solva today" as if it
         were final, then the ring, the training line and the carbs changed
         in one frame. Every frame is read across a slow answer */
      const slow = async (r) => { await new Promise((z) => setTimeout(z, 1200)); return viaWorker(r); };
      await page.route(WORKER + '/v1/fuel/**', slow);
      /* something eaten, or a longer goal moves no arc and no bar */
      await page.evaluate(() => { S.lift.at = Date.now() - 3 * 3600e3; delete S.lift.days[tk()]; fuDayW(tk()).e.push({ id: 'lf1', m: 'l', fd: { n: 'Rice', per: { g: 0, p: 20, c: 150, f: 10 }, sv: [{ n: '1 serving', m: 1 }] }, sn: '1 serving', sm: 1, q: 1 }); fuSave(); fuRender(); });
      await ringRest(page);
      /* the press first, then the reading: what was drawn before it is not what it answers */
      await page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); window.__lf = []; (function f() { if (!window.__lf) return; const s = document.querySelector('#fuExercise small'), b = document.querySelector('#fuSum .fu-mid b'), a = document.querySelector('#fuSum canvas');
        window.__lf.push({ busy: fuLiftBusy, ex: s ? s.textContent : '', spin: !!(s && s.querySelector('.fu-spin')), ab: !!document.querySelector('#fuToday [aria-busy="true"]'), n: b ? +b.textContent.replace(/[^\d]/g, '') : null, off: a ? Math.round(a._f * 1000) / 1000 : null }); requestAnimationFrame(f); })(); });
      await page.waitForFunction(() => !fuLiftBusy, null, { timeout: 15000 }).catch(() => {}); await page.waitForTimeout(100); await ringRest(page); await page.waitForTimeout(60);
      const lf = await page.evaluate(() => { const r = window.__lf; window.__lf = null; return r; });
      const wait = lf.filter((x) => x.busy), after = lf.slice(lf.findIndex((x) => !x.busy && x.ex && /workout/.test(x.ex)));
      ok('while a stale Solva record is checked, Exercise says Checking with a spinner, never "Nothing from Solva"', wait.length > 20 && wait.every((x) => /^Checking Solva/.test(x.ex) && x.spin && x.ab) && !lf.some((x) => /Nothing from Solva/.test(x.ex)), { wait: wait.length, first: wait[0], bad: lf.filter((x) => /Nothing/.test(x.ex) || (x.busy && !x.spin)).slice(0, 2) });
      const end = after[after.length - 1] || {};
      ok('when the answer lands the checking goes and the session is there, and the ring does not move for it', after.length > 10 && /1 workout · 60 min/.test(end.ex) && !end.spin && !end.ab && new Set(lf.map((x) => x.n + '/' + x.off)).size === 1, { len: after.length, first: after[0], end, seen: [...new Set(lf.map((x) => x.n + '/' + x.off))].slice(0, 5) });
      /* a record just pulled is not checked again out loud, and Today is drawn once for an answer that changed nothing */
      const fresh = await page.evaluate(() => new Promise((res) => { let n = 0, seen = false; const o = window.fuRenderNow; window.fuRenderNow = function () { n++; if (fuLiftBusy) seen = true; return o.apply(this, arguments); };
        document.dispatchEvent(new Event('visibilitychange')); setTimeout(() => { window.fuRenderNow = o; res({ n, seen, ex: document.querySelector('#fuExercise small').textContent }); }, 2000); }));
      ok('a record pulled minutes ago is not checked out loud, and coming back draws Today once', fresh.n === 1 && !fresh.seen && /workout/.test(fresh.ex), fresh);
      /* and from a cold open, the first frame Today is drawn in already says Checking */
      await page.evaluate(() => { S.lift.at = Date.now() - 3 * 3600e3; delete S.lift.days[tk()]; fuSave(); if (window.fuSaveT) fuSaveNow(); });
      const p2 = await c.newPage();
      p2.on('pageerror', (e) => errors.push(String(e)));
      await p2.route(WORKER + '/v1/fuel/**', slow);
      await p2.addInitScript(() => { window.__bf = []; (function f() { const s = document.querySelector('#fuExercise small'); if (s) window.__bf.push(s.textContent); if (window.__bf.length < 200) requestAnimationFrame(f); })(); });
      await p2.goto(URL); await p2.waitForTimeout(2200);
      const bf = await p2.evaluate(() => window.__bf);
      ok('on a cold open with a stale record the first frame of Today says Checking Solva, then the session, and never Nothing', bf.length > 5 && /^Checking Solva/.test(bf[0]) && /workout/.test(bf[bf.length - 1]) && !bf.some((x) => /Nothing/.test(x)), { first: bf[0], last: bf[bf.length - 1], nothing: bf.filter((x) => /Nothing/.test(x)).length });
      await p2.close();
      await page.unroute(WORKER + '/v1/fuel/**', slow);
    }
    await lc.close(); await c.close();
  }

  /* ── a damaged record is repaired, never thrown away ── */
  {
    const bad = { v: 1, log: {
      '2026-12-01': { e: [{ id: 'g', m: 'l', fd: { n: 'Good', per: { g: 100, p: 10, c: 10, f: 10 }, sv: [{ n: '100 g', m: 1 }] }, sn: '100 g', sm: 1, q: 1 },
        { id: 'x', m: 'brunch', fd: { n: 'Bad meal' } }, null, { id: 'y', m: 'd', fd: { n: 'No macros', per: {} }, sm: 1, q: 1 }], w: [600, 'lots', -4] },
      'not a date': { e: [] } }, tg: { goal: 'shred', cm: 9999 }, un: { e: 'calories' } };
    const { c, page } = await ctx(bad);
    const s = await store(page);
    ok('a bad entry costs the entry and the good one survives', s.log['2026-12-01'].e.length === 1 && s.log['2026-12-01'].e[0].id === 'g');
    ok('bad water costs the bad water', JSON.stringify(s.log['2026-12-01'].w) === '[600]');
    ok('a key that is not a date is dropped', !('not a date' in s.log));
    ok('an unknown goal, height or unit falls to the default', s.tg.goal === 'keep' && s.tg.cm === null && s.un.e === 'kcal');
    ok('and the repair is written back', JSON.parse(await page.evaluate((k) => localStorage.getItem(k), KEY)).log['2026-12-01'].e.length === 1);
    await c.close();
  }

  /* ── the screens: nothing runs off the side, and the type is readable ── */
  {
    const { c, page } = await ctx({ v: 1, wlog: { '2026-01-01': 80 }, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1 } });
    const wide = [];
    for (const v of ['today', 'cal', 'prog', 'you']) {
      await page.click(`.fu-bar [data-v="${v}"]`); await settle(page);
      wide.push([v, await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)]);
    }
    ok('no screen scrolls sideways at 390', wide.every((w) => w[1] <= 0), wide);
    /* the App Store asks for the policy inside the app as well as on the
       listing. It is absolute and opens a new tab, because a Home Screen app
       has no back button to leave a page opened inside it. */
    await page.click('.fu-bar [data-v="you"]'); await settle(page);
    await page.click('#fuRowSet'); await settle(page);
    const priv = await page.evaluate(() => { const a = document.querySelector('#fuPriv'); if (!a) return null; const r = a.getBoundingClientRect(); return { href: a.getAttribute('href'), t: a.target, h: r.height }; });
    ok('Settings on You links the privacy policy, absolute and in a new tab, at a 44px target', !!priv && priv.href === 'https://niko-999.github.io/fuel2/privacy.html' && priv.t === '_blank' && priv.h >= 44, priv);
    {
      /* A WAY TO REACH US in the app itself, the one address the policy and the terms name */
      const mail = await page.evaluate(() => { const a = document.querySelector('#fuMail'); if (!a) return null; const r = a.getBoundingClientRect(); return { href: a.getAttribute('href'), h: r.height, t: a.textContent.trim() }; });
      ok('and carries Contact us, an email to the one support address, at a 44px target', !!mail && /^mailto:fuel2support@gmail\.com\b/.test(mail.href) && /Contact us/.test(mail.t) && mail.h >= 44, mail);
    }
    {
      /* ACKNOWLEDGEMENTS: each licence that asks for a credit gets one, linked out */
      await page.click('#fuRowAck'); await settle(page);
      const ack = await page.evaluate(() => [...document.querySelectorAll('#fuAck .fu-ackr')].map((a) => ({ b: a.querySelector('b').textContent, s: a.querySelector('span').textContent, href: a.getAttribute('href'), t: a.target, h: Math.round(a.getBoundingClientRect().height) })));
      const by = (n) => ack.find((a) => a.b === n) || {};
      ok('You > Acknowledgements credits Open Food Facts (ODbL), fatsecret, Food Standards Australia New Zealand (CC BY 4.0), the places and packets, and Inter (SIL OFL 1.1), each linked out at a 44px target', ack.length === 5 && by('Restaurants, cafes and packets').href === 'https://niko-999.github.io/fuel2/foods-credits.txt' && by('Powered by fatsecret').href === 'https://www.fatsecret.com' && /Open Database Licence \(ODbL\)/.test(by('Open Food Facts').s) && by('Open Food Facts').href === 'https://world.openfoodfacts.org' && /CC BY 4\.0/.test(by('Food Standards Australia New Zealand').s) && /^https:\/\/www\.foodstandards\.gov\.au/.test(by('Food Standards Australia New Zealand').href) && /SIL Open Font License 1\.1/.test(by('Inter').s) && by('Inter').href === 'https://niko-999.github.io/arc/fonts/OFL.txt' && ack.every((a) => a.t === '_blank' && a.h >= 44), ack);
      const ofl = await page.evaluate(() => fetch('/arc/fonts/OFL.txt').then((r) => r.ok ? r.text() : ''));
      ok('and the licence it links is the one that ships beside the font', /The Inter Project Authors/.test(ofl) && /SIL OPEN FONT LICENSE Version 1\.1/.test(ofl));
      await page.keyboard.press('Escape'); await settle(page); await page.keyboard.press('Escape'); await settle(page);
    }
    const pp = await c.newPage();
    await pp.goto(`${BASE}/fuel2/privacy.html`);
    const ptxt = await pp.evaluate(() => document.body.innerText);
    ok('the policy names every door out: Open Food Facts, the pairing code, and the 60 days', /Open Food Facts/.test(ptxt) && /pairing code/.test(ptxt) && /60 days/.test(ptxt) && /turn Food search off/.test(ptxt) && /open a meal you typed/.test(ptxt), ptxt.length);
    await pp.close();
    await page.click('.fu-bar [data-v="today"]'); await settle(page);
    /* the macros are read as TYPE on the page, as the figures on a food
       row, and water as its own colour: each held to 4.5:1 there. A
       color-mix comes back as color(srgb 0..1), so both forms are read */
    const ratios = await page.evaluate(() => {
      const rgb = (c) => { const f = c.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/); return f ? [f[1], f[2], f[3]].map((v) => +v * 255) : c.match(/[\d.]+/g).map(Number).slice(0, 3); };
      const lum = (c) => { const m = rgb(c).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
      const card = getComputedStyle(document.querySelector('.fu-card')).backgroundColor;
      const host = document.createElement('div'); host.className = 'fu-pfc'; host.innerHTML = '<span class="p">P</span><span class="c">C</span><span class="f">F</span><i style="color:var(--mw)">W</i>'; document.querySelector('.fu-card').appendChild(host);
      const out = Array.from(host.children).map((d) => { const a = lum(getComputedStyle(d).color), b = lum(card); return Math.round((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) * 100) / 100; });
      host.remove(); return out;
    });
    ok('a row\'s macros and the water\'s colour clear 4.5:1 on the page', ratios.every((r) => r >= 4.5), ratios);
    ok('nothing threw', errors.length === 0, errors);
    await c.close();
  }

  /* ── THE WIDGETS. Only the App Store app has a plugin to hand them
     anything, so this context pretends to be it: a stand-in Capacitor whose
     FuelWidgets records every snapshot. What is checked is what a widget on
     the Lock Screen would be shown, and that it never carries a food's name. */
  {
    console.log('\n  widgets');
    const { c, page } = await ctx(null);
    await c.addInitScript(() => {
      window.__snaps = [];
      window.Capacitor = { isNativePlatform: () => true, Plugins: { FuelWidgets: { setSnapshot: (o) => { window.__snaps.push(o.json); return Promise.resolve(); } } } };
      const d = new Date(), k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      localStorage.setItem('fuel2.v1', JSON.stringify({ tg: { own: { p: 150, c: 200, f: 60 } },
        log: { [k]: { e: [{ m: 'l', fd: { n: 'Secret sandwich', per: { g: 0, p: 30, c: 40, f: 10 } }, sm: 1, q: 1 }], w: [600] } } }));
    });
    await page.reload(); await page.waitForTimeout(600);
    const snaps = await page.evaluate(() => window.__snaps.slice());
    const sn = snaps.length ? JSON.parse(snaps[snaps.length - 1]) : null;
    const td = await page.evaluate(() => tk()), tm = await page.evaluate(() => ymd(addDays(today(), 1)));
    ok('opening the app hands the widgets one snapshot', snaps.length === 1, snaps.length);
    ok('it is today\'s, and says what the ring says: 1,940 less 370 is 1,570 kcal left', !!sn && sn.d === td && sn.today.big === '1,570' && sn.today.lab === 'kcal left' && sn.today.big === await txt(page, '.fu-ring b'), sn && sn.today);
    ok('the ring\'s share is eaten over target', !!sn && Math.abs(sn.today.frac - 370 / 1940) < 1e-6, sn && sn.today.frac);
    ok('protein, carbs and fat in that order, grams against their aims', !!sn && JSON.stringify(sn.today.mac.map((m) => [m.n, m.v, m.t])) === JSON.stringify([['Protein', 30, 150], ['Carbs', 40, 200], ['Fat', 10, 60]]), sn && sn.today.mac);
    ok('water is worded in your units', !!sn && sn.today.wa.v === '0.6 L' && sn.today.wa.g === '3 L' && Math.abs(sn.today.wa.frac - 0.2) < 1e-6, sn && sn.today.wa);
    ok('tomorrow comes with it, empty, so the widget turns over at midnight by itself', !!sn && sn.next.d === tm && sn.next.day.big === '1,940' && sn.next.day.frac === 0, sn && sn.next);
    ok('no food name ever goes to a widget', snaps.every((j) => !/Secret|sandwich/.test(j)));
    await page.click('#fuWater .fu-chip >> nth=0'); await page.waitForTimeout(1000);
    const after = await page.evaluate(() => window.__snaps.slice());
    const sn2 = JSON.parse(after[after.length - 1]);
    ok('a bottle of water reaches the widget', after.length === 2 && sn2.today.wa.v === '1.2 L', [after.length, sn2.today.wa]);
    await page.click('.fu-bar [data-v="you"]'); await settle(page);
    await page.click('.fu-bar [data-v="today"]'); await settle(page);
    ok('moving between screens sends nothing new', (await page.evaluate(() => window.__snaps.length)) === 2);
    ok('nothing threw', errors.length === 0, errors);
    await c.close();
  }

  /* ── THE REVIEW: a week or a month, averaged over the days with food on
     them, against the goal, with what is left; stepping back past now never. */
  {
    console.log('\n  review');
    const d = new Date(), k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const { c, page } = await ctx({ v: 1, tg: { own: { p: 100, c: 200, f: 50 } }, log: { [k]: { e: [{ m: 's', fd: { n: 'Toast', per: { g: 0, p: 30, c: 40, f: 10 } }, sm: 1, q: 1 }], w: [1500] } } });
    ok('a snack is kept and drawn under Snacks', /Toast/.test(await txt(page, '[data-meal="s"]')));
    {
      /* a logged meal lists its foods under its energy and macros, each its
         own row and none of them the meal page's; an empty meal is its name */
      await page.evaluate(() => { var d = S.log[tk()]; d.e.push({ id: 'z2', m: 's', fd: { n: 'Apple', per: { g: 0, p: 0, c: 20, f: 0 }, sv: [{ n: '1 serving', m: 1 }] }, sm: 1, q: 1, sn: '1 serving' }, { id: 'z3', m: 's', fd: { n: 'Pear', per: { g: 0, p: 0, c: 20, f: 0 }, sv: [{ n: '1 serving', m: 1 }] }, sm: 1, q: 1, sn: '1 serving' }); fuSave(); fuRender(); });
      await page.waitForTimeout(300);
      const card = await page.$eval('[data-meal="s"]', (c) => ({ foods: [...c.querySelectorAll('.fu-mrows .fu-trow b')].map((x) => x.textContent).join(), k: c.querySelector('.fu-mk').textContent, mac: c.querySelector('.fu-mfd').textContent, rows: c.querySelectorAll('.fu-ent').length }));
      const empty = await page.locator('[data-meal="b"] .fu-mfd, [data-meal="b"] .fu-mrows').count();
      await page.click('[data-meal="s"] .fu-mfd'); await page.waitForTimeout(450);
      const listed = await page.$$eval('#fuMealList .is-focus .fu-ent b', (b) => b.map((x) => x.textContent));
      {
        /* PRESSING A MEAL OPENS THE DAY: a ring for the day, every meal as a
           card, and the one you pressed in view */
        const dp = await page.evaluate(() => { const s = document.querySelector('#fuMealList'), bd = s.querySelector('.fu-sh-bd'), f = s.querySelector('.fu-dm.is-focus'), r = f.getBoundingClientRect(), br = bd.getBoundingClientRect();
          return { title: s.querySelector('#fuDayName').textContent, ring: !!s.querySelector('.fu-dsum .fu-fr svg'), meals: [...s.querySelectorAll('.fu-dm')].map((x) => x.dataset.ml).join(''), focus: f.dataset.ml, inView: r.top >= br.top - 1 && r.top < br.bottom - 40, foot: s.querySelector('.fu-sh-ft').hidden }; });
        ok('pressing a meal opens the whole day on its own page, scrolled to that meal', dp.title === 'Today' && dp.ring && dp.meals === 'blds' && dp.focus === 's' && dp.inView && dp.foot, dp);
      }
      {
        /* A FOOD ON THE DAY PAGE IS A HAND-OFF, AND IT COMES BACK. The day
           page used to slide down while the food rose through it, Today
           showing between, and Save, Delete or the way out landed on Today.
           Every frame of each press is read: no sheet off its rest, no gap */
        /* a day long enough to scroll, so where it was left means something */
        await page.evaluate(() => { fuCloseAll(); for (let i = 0; i < 8; i++) S.log[tk()].e.push({ id: 'zb' + i, m: 'b', fd: { n: 'Egg ' + i, per: { g: 0, p: 6, c: 0, f: 5 }, sv: [{ n: '1 serving', m: 1 }] }, sm: 1, q: 1, sn: '1 serving' }); fuSave(); fuRender(); }); await settle(page);
        await page.click('[data-meal="s"] .fu-mfd'); await page.waitForTimeout(450);
        const bd = '#fuMealList .fu-sh-bd', top0 = await page.$eval(bd, (x) => x.scrollTop);
        /* a build that lands on Today has to fail by name, not time out on the next press */
        const reList = async () => { if (!await page.$('#fuMealList')) { await page.evaluate(() => fuCloseAll()); await settle(page); await page.click('[data-meal="s"] .fu-mfd'); await page.waitForTimeout(450); } };
        await frames(page); await page.click('#fuMealList .is-focus .fu-ent >> nth=1'); await settle(page);
        const open = await framesEnd(page), bk = await page.getAttribute('#fuFood .fu-hbk', 'aria-label');
        ok('a food pressed on the day page opens in its place: nothing slides and Today never shows', sheetIds(open).join() === 'fuMealList,fuFood' && !handFaults(open).length && bk === 'Back', { ids: sheetIds(open), bad: handFaults(open).slice(0, 3), bk });
        await page.fill('#fuQty', '2');
        await frames(page); await page.click('#fuFoodGo'); await settle(page);
        const save = await framesEnd(page), top1 = await page.$eval(bd, (x) => x.scrollTop).catch(() => null), q = await page.evaluate(() => fuDayOf(tk()).e.find((x) => x.id === 'z2').q);
        ok('Save goes back to the day page as a hand-off, where it was left, with the change in it', sheetIds(save).join() === 'fuFood,fuMealList' && !handFaults(save).length && top0 > 0 && top1 === top0 && q === 2, { ids: sheetIds(save), bad: handFaults(save).slice(0, 3), top0, top1, q });
        await reList(); await page.click('#fuMealList .is-focus .fu-ent >> nth=2'); await settle(page);
        await frames(page); await page.click('#fuFoodDel'); await settle(page);
        const del = await framesEnd(page), left = await page.$$eval('#fuMealList .is-focus .fu-ent b', (b) => b.map((x) => x.textContent).join());
        await page.click('#fuToast button'); await settle(page); await reList();
        const undone = await page.$$eval('#fuMealList .is-focus .fu-ent b', (b) => b.map((x) => x.textContent).join());
        ok('Delete goes back to the day page the same way, without the food, and Undo draws it back in', sheetIds(del).join() === 'fuFood,fuMealList' && !handFaults(del).length && left === 'Toast,Apple' && undone === 'Toast,Apple,Pear', { ids: sheetIds(del), bad: handFaults(del).slice(0, 3), left, undone });
        await reList(); await page.click('#fuMealList .is-focus .fu-ent >> nth=0'); await settle(page);
        await frames(page); await page.click('#fuFood .fu-hbk'); await settle(page);
        const back = await framesEnd(page); await reList();
        await frames(page); await page.click('#fuMlMore'); await settle(page);
        const more = await framesEnd(page);
        {
          /* AND LOG MORE COMES BACK: Escape, the arrow and a food logged from
             the add page each hand back to the day page it was opened from,
             where it was left. It used to slide all the way down to Today */
          /* a build that drops to Today has no list to press next: it is
             opened again, so that is a failure here and not a hang */
          const more2 = async () => { await reList(); await page.click('#fuMlMore'); await settle(page); };
          await frames(page); await page.keyboard.press('Escape'); await settle(page);
          const esc = await framesEnd(page), up1 = await page.locator('#fuMealList').count();
          await more2();
          const arrow = await page.getAttribute('#fuAdd .fu-hbk', 'aria-label').catch(() => null);
          await frames(page); await page.click('#fuAdd .fu-sh-hd button >> nth=0'); await settle(page);
          const bk2 = await framesEnd(page), up2 = await page.locator('#fuMealList').count();
          await more2();
          await page.fill('#fuQ', 'chicken breast, raw'); await page.waitForTimeout(200);
          await page.click('#fuLocal .fu-row >> nth=0'); await settle(page);
          await frames(page); await page.click('#fuFoodGo'); await settle(page);
          const lg = await framesEnd(page), got = await page.$$eval('#fuMealList .is-focus .fu-ent b', (b) => b.map((x) => x.textContent).join());
          await reList();
          await page.evaluate(() => { const d = S.log[tk()]; d.e = d.e.filter((x) => !/chicken/i.test(x.fd.n)); fuSave(); fuRender(); document.getElementById('fuToast').classList.remove('is-up'); }); await settle(page);
          ok('Log more comes back to the day page: Escape, the arrow and a logged food each hand back to it, nothing slides', sheetIds(esc).join() === 'fuAdd,fuMealList' && !handFaults(esc).length && up1 === 1 && arrow === 'Back' && sheetIds(bk2).join() === 'fuAdd,fuMealList' && !handFaults(bk2).length && up2 === 1 && sheetIds(lg).join() === 'fuFood,fuMealList' && !handFaults(lg).length && /chicken/i.test(got), { esc: [sheetIds(esc), handFaults(esc).slice(0, 3)], bk2: [sheetIds(bk2), handFaults(bk2).slice(0, 3)], lg: [sheetIds(lg), handFaults(lg).slice(0, 3)], arrow, got });
        }
        ok('the way back from a food, and Log more, are hand-offs too', sheetIds(back).join() === 'fuFood,fuMealList' && !handFaults(back).length && sheetIds(more).join() === 'fuMealList,fuAdd' && !handFaults(more).length, { back: [sheetIds(back), handFaults(back).slice(0, 3)], more: [sheetIds(more), handFaults(more).slice(0, 3)] });
        await page.evaluate(() => { fuCloseAll(); const d = S.log[tk()]; d.e = d.e.filter((x) => !/^zb/.test(x.id)); d.e.find((x) => x.id === 'z2').q = 1; fuSave(); fuRender(); document.getElementById('fuToast').classList.remove('is-up'); }); await settle(page);
        await page.click('[data-meal="s"] .fu-mfd'); await page.waitForTimeout(450);
      }
      await page.keyboard.press('Escape'); await page.waitForTimeout(400);
      await page.evaluate(() => { var d = S.log[tk()]; d.e = d.e.filter((x) => x.id !== 'z2' && x.id !== 'z3'); fuSave(); fuRender(); });
      ok('a meal card says its energy and three macros, then lists its foods; an empty one is only its name, and the line under the name opens the meal', card.foods === 'Toast,Apple,Pear' && /kcal$/.test(card.k) && /kcal \u00b7 \d+ g P \u00b7 \d+ g C \u00b7 \d+ g F$/.test(card.mac) && card.rows === 0 && empty === 0 && listed.join() === 'Toast,Apple,Pear', { card, empty, listed });
      /* the meal's list: Log more beside two quiet icons, copy in from another
         day and pick foods to remove, each with a way back */
      await page.evaluate(() => { S.log[ymd(addDays(today(), -1))] = { e: [{ id: 'y9', m: 's', fd: { n: 'Rice cakes', per: { g: 0, p: 2, c: 20, f: 1 } }, sm: 1, q: 1 }], w: [] }; fuSave(); fuRender(); });
      const n0 = await nOf(page, 's');
      await page.click('[data-meal="s"] .fu-mfd'); await page.waitForTimeout(450);
      const foot = await page.evaluate(() => ['fuMlFrom', 'fuMlTo', 'fuMlEdit'].filter((i) => document.querySelector('#fuMealList .fu-tiles #' + i)).concat(document.querySelector('#fuMealList .is-focus #fuMlMore') ? ['fuMlMore'] : []));
      /* the foot that holds Remove slides up under the list rather than appearing */
      const ft = await moveFr(page, '#fuMealList .fu-sh-ft', 'height', 650, () => page.click('#fuMlEdit'));
      const ftH = lastNum(ft);
      ok('picking foods to remove slides the foot up through every frame', ft[0] === 'H' && ftH > 30 && midN(ft, 1, ftH - 1) >= 5, ft);
      const off = await page.$eval('#fuMlDel', (x) => x.disabled);
      await page.click('#fuMealList .is-focus .fu-pick'); await page.waitForTimeout(200);
      const delTxt = await txt(page, '#fuMlDel');
      await page.click('#fuMlDel'); await page.waitForTimeout(400);
      const n1 = await nOf(page, 's'), left = await page.$$eval('#fuMealList .is-focus .fu-ent', (r) => r.length);
      await page.click('#fuToast button'); await page.waitForTimeout(400);
      const n2 = await nOf(page, 's');
      ok('the day page has copy from, copy to and edit as tiles and Log more on the meal you pressed; remove takes what you pick, with undo', foot.join() === 'fuMlFrom,fuMlTo,fuMlEdit,fuMlMore' && off && delTxt === 'Remove 1 food' && n1 === n0 - 1 && left === n0 - 1 && n2 === n0, { foot, off, delTxt, n0, n1, left, n2 });
      /* THE DAY WALKS: › is tomorrow, and an empty day can still copy in */
      await page.click('#fuDayNext'); await page.waitForTimeout(250);
      const nm = await txt(page, '#fuDayName'), toOff = await page.$eval('#fuMlTo', (x) => x.disabled), fromOn = await page.$eval('#fuMlFrom', (x) => !x.disabled);
      /* Copy from on tomorrow opens on today, and copies the whole day, meal for meal */
      await page.click('#fuMlFrom'); await page.waitForTimeout(500);
      const pickDay = await page.evaluate(() => (document.querySelector('#fuCdDay .fu-whr.is-on') || {}).textContent);
      const nToday = await page.evaluate(() => fuDayOf(tk()).e.length);
      await page.click('#fuCdGo'); await page.waitForTimeout(450);
      const tm = await page.evaluate(() => { const e = fuDayOf(ymd(addDays(today(), 1))).e, t = fuDayOf(tk()).e; return { n: e.length, same: t.every((x) => e.some((y) => y.fd.n === x.fd.n && y.m === x.m)) }; });
      const drawn = await page.$$eval('#fuMealList .fu-ent', (r) => r.length);
      await page.click('#fuToast button'); await page.waitForTimeout(400);
      const tm2 = await page.evaluate(() => fuDayOf(ymd(addDays(today(), 1))).e.length);
      ok('› walks the day page to tomorrow, where Copy from opens on today and copies it meal for meal, with undo', nm === 'Tomorrow' && toOff && fromOn && pickDay === 'Today' && tm.n === nToday && tm.same && drawn === nToday && tm2 === 0, { nm, toOff, fromOn, pickDay, nToday, tm, drawn, tm2 });
      await page.evaluate(() => { delete S.log[ymd(addDays(today(), -1))]; fuCloseAll(); fuSave(); fuRender(); }); await page.waitForTimeout(450);
      /* the + on a food in the add sheet logs it at once, at the amount
         last logged, and leaves the sheet up for the next one */
      /* THE WEEK IS SEVEN LETTERS WITH A MARK EACH, and the day's name turns them into their
         dates, a ring each; both ways it is the same seven days and the same presses */
      {
        const wkNow = () => page.evaluate(() => { const c = document.getElementById('fuStreak'); const bs = [...c.querySelectorAll('.fu-std button')], mon = fuMonday(parseYmd(fuDay)); const bars = bs.map((b, j) => { const q = b.querySelector('.fu-wkr'), i = b.querySelector('i'), r = q && q.getBoundingClientRect(); return [q ? Math.round(r.width) : 0, q ? Math.round(r.height) : 0, b.dataset.k === ymd(addDays(mon, j)) && (!q || +q.querySelector('b').textContent === addDays(mon, j).getDate()), b.querySelectorAll('svg circle').length, Math.round(b.getBoundingClientRect().height), i ? getComputedStyle(i).backgroundImage : 0]; });
          return { bars, sat: bs.findIndex((b) => b.classList.contains('is-sel')), t: bs.map((b) => b.firstChild.textContent).join(), sel: bs.filter((b) => b.classList.contains('is-sel')).map((b) => b.dataset.k).join(), day: fuDay, now: bs.filter((b) => b.classList.contains('is-now')).length, ahead: bs.filter((b) => b.disabled).every((b) => b.dataset.k > tk()) && bs.filter((b) => !b.disabled).every((b) => b.dataset.k <= tk()), named: bs.every((b) => /^\w+day \d+ \w+, /.test(b.getAttribute('aria-label'))), label: c.getAttribute('aria-label'), exp: document.querySelector('#fuDates').getAttribute('aria-expanded'), nav: c.querySelectorAll('.fu-wkh .fu-rb').length, card: c.classList.contains('fu-card') }; });
        const same = (s) => s.sel === s.day && s.now <= 1 && s.ahead && s.named && / of 7 /.test(s.label) && s.bars.length === 7 && s.bars.every((b) => b[2] && b[4] >= 44) && !s.card;
        const s0 = await wkNow(); await page.click('#fuDates'); await settle(page); const s1 = await wkNow();
        ok('the week is seven letters with a point of light under each, the day shown its own, a real press target each, and the days ahead not pressable', same(s0) && s0.t === 'M,T,W,T,F,S,S' && s0.exp === 'false' && s0.nav === 0 && s0.bars.every((b) => b[0] === 0 && /^radial-gradient/.test(b[5])) && s0.bars.filter((b) => b[5] === s0.bars[s0.sat][5]).length === 1, s0);
        ok('the day\'s name turns them into their dates, a ring each, with the weeks either side behind an arrow', same(s1) && s1.exp === 'true' && s1.t === 'Mon,Tue,Wed,Thu,Fri,Sat,Sun' && s1.nav === 2 && s1.bars.every((b) => b[0] === 32 && b[1] === 32 && b[3] >= 1), s1);
        const wv = await page.evaluate(() => { const q = () => [...document.querySelectorAll('#fuStreak > .fu-std button')].map((b) => b.dataset.k), nx = () => document.querySelector('[aria-label="Week after"]'), a = q(), d0 = fuDay, dis = nx().disabled; document.querySelector('[aria-label="Week before"]').click(); const b = q(), foc = document.activeElement.getAttribute('aria-label'), d1 = fuDay, dis2 = nx().disabled; nx().click(); return { back: b[0] === ymd(addDays(parseYmd(a[0]), -7)) && b[6] === ymd(addDays(parseYmd(a[0]), -1)), held: d0 === d1, dis, dis2, foc, home: q().join() === a.join() }; });
        /* THE DATES FADE, IN AND OUT, on request: read every frame, their height and how solid they
           are take many values between shut and open, both ways, and nothing of
           what faded out is left behind. With less motion asked for, both are there at once */
        const fade = (btn, box, inner) => page.evaluate(([btn, box, inner]) => new Promise((res) => { const L = [], t0 = performance.now(); document.querySelector(btn).click(); (function f() { const e = document.querySelector(box); L.push([e.getBoundingClientRect().height, +getComputedStyle(e.querySelector(inner)).opacity]); if (performance.now() - t0 < 700) requestAnimationFrame(f); else { const mid = (i) => { const v = L.map((x) => x[i]), a = Math.min(...v), b = Math.max(...v); return new Set(v.filter((x) => x > a + .02 && x < b - .02)).size; }; res({ h: mid(0), o: mid(1), end: L[L.length - 1], left: document.querySelectorAll('.fu-wkold').length, days: document.querySelectorAll('.fu-std button').length }); } })(); }), [btn, box, inner]);
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        const fo = [await fade('#fuDates', '#fuStreak', '.fu-std'), await fade('#fuDates', '#fuStreak', '.fu-std')];
        ok('the dates fade and slide, open and shut, and leave nothing behind', fo.every((x) => x.h >= 4 && x.o >= 4 && x.left === 0 && x.days === 7) && fo[0].end[1] === 1 && fo[1].end[1] === 1 && fo[0].end[0] !== fo[1].end[0], fo);
        /* and the card the ring opens fades in and out the same way */
        const pin = await moveFr(page, '#fuDayCal', 'opacity', 500, () => page.click('#fuCalOpen')), pout = await moveFr(page, '#fuDayCal', 'opacity', 600, () => page.keyboard.press('Escape'));
        ok('the card the ring opens fades in and fades out, and is gone after', midN(pin, .02, .98) >= 3 && lastNum(pin) === 1 && midN(pout, .02, .98) >= 3 && pout[pout.length - 1] === 'X', { pin: pin.length, pout: pout.slice(-3) });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        const fs = [await fade('#fuDates', '#fuStreak', '.fu-std'), await fade('#fuDates', '#fuStreak', '.fu-std')];
        ok('and with less motion asked for it is there at once', fs.every((x) => x.h === 0 && x.o === 0 && x.left === 0), fs);
        await page.emulateMedia({ reducedMotion: null });
        const bare = await page.evaluate(() => ['#fuDates', '[aria-label="Week before"]', '[aria-label="Week after"]'].map((q) => { const e = document.querySelector(q), c = getComputedStyle(e), r = e.getBoundingClientRect(); return [c.backgroundColor, c.boxShadow, c.borderTopWidth, !!e.querySelector('svg'), q === '#fuDates' || Math.min(r.width, r.height) >= 44].join(); }));
        ok('every arrow on Today is only the arrow: no box, circle or shadow round it, and still a real press', new Set(bare).size === 1 && bare[0] === 'rgba(0, 0, 0, 0),none,0px,true,true', bare);
        ok('an arrow turns the week and leaves the day alone, and there is no week after this one', wv.back && wv.held && wv.dis && !wv.dis2 && wv.foc === 'Week before' && wv.home, wv);
        await page.click('#fuDates'); await settle(page);
      }
      /* a Recent long enough to reach the foot of the sheet, or the message
         check below is true of any layout at all */
      await page.evaluate(() => { S.recent = BASE.slice(0, 10).map(fuBaseFood); fuSave(); });
      const q0 = await nOf(page, 'd');
      await page.click('[data-meal="d"] .fu-add'); await page.waitForTimeout(450);
      const rowBtns = await page.$$eval('#fuRecent .fu-frw', (w) => w.map((x) => [x.querySelectorAll('button').length, !!x.querySelector('button button')]));
      await page.click('#fuRecent .fu-qadd'); await page.waitForTimeout(400);
      const q1 = await nOf(page, 'd'), still = await page.locator('#fuRecent').isVisible(), done = await page.$eval('#fuRecent .fu-qadd', (b) => b.classList.contains('is-done'));
      await page.waitForTimeout(300);
      const tOver = await page.evaluate(() => { const tr = document.getElementById('fuToast').getBoundingClientRect(); return [...document.querySelectorAll('#fuAddBody .fu-frw, #fuAddBody .fu-row')].filter((r) => { const b = r.getBoundingClientRect(); return b.height && b.top < tr.bottom && b.bottom > tr.top; }).length; });
      ok('over a sheet the message sits above the list and covers no row', tOver === 0, tOver);
      await page.click('#fuToast button'); await page.waitForTimeout(400);
      const q2 = await nOf(page, 'd');
      await page.evaluate(() => fuCloseAll()); await page.waitForTimeout(450);
      ok('the + beside a food logs it there and then, with undo, and the sheet stays up', rowBtns.length > 0 && rowBtns.every((r) => r[0] === 2 && !r[1]) && q1 === q0 + 1 && still && done && q2 === q0, { rowBtns, q0, q1, still, done, q2 });
      {
        /* THE + FROM THE LIST MOVES NOTHING, every frame from the press: the
           sheet keeps its place, the rows keep their order and their nodes,
           and the tick is on the + that was pressed. It used to jump to the
           top with the food moved first, so the spot under your finger held
           a different food */
        await page.evaluate(() => { S.recent = BASE.slice(0, 16).map(fuBaseFood); fuSave(); });
        await page.click('[data-meal="d"] .fu-add'); await page.waitForTimeout(450);
        const pre = await page.evaluate(() => { const b = document.querySelector('#fuAdd .fu-sh-bd'); b.scrollTop = 260; const rows = [...document.querySelectorAll('#fuRecent .fu-frw')]; rows.forEach((r, i) => { r.__n = i; }); return { st: b.scrollTop, names: rows.map((r) => r.querySelector('b').textContent) }; });
        const qb = await page.$$('#fuRecent .fu-qadd'), box = await qb[7].boundingBox();
        await page.evaluate(() => { window.__qf = []; (function f() { if (!window.__qf) return; const b = document.querySelector('#fuAdd .fu-sh-bd'); const rows = [...document.querySelectorAll('#fuRecent .fu-frw')]; window.__qf.push({ st: b.scrollTop, names: rows.map((r) => r.querySelector('b').textContent).join('|'), same: rows.every((r, i) => r.__n === i) }); requestAnimationFrame(f); })(); });
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await page.waitForTimeout(500);
        const L = await page.evaluate(() => { const r = window.__qf; window.__qf = null; return r; });
        const post = await page.evaluate((y) => { const r = document.elementsFromPoint(120, y).map((e) => e.closest('.fu-frw')).find(Boolean); const d = [...document.querySelectorAll('#fuRecent .fu-qadd')].map((b, i) => b.classList.contains('is-done') ? i : -1).filter((i) => i >= 0); return { under: r ? r.querySelector('b').textContent : null, done: d, logged: fuDayOf(tk()).e.slice(-1)[0].fd.n }; }, box.y + box.height / 2);
        ok('the + in the list logs the food with nothing moving: same place and same rows every frame, the tick on the + pressed, the same food under the finger', L.length > 10 && L.every((x) => x.st === pre.st && x.names === pre.names.join('|') && x.same) && post.under === pre.names[7] && post.logged === pre.names[7] && post.done.join() === '7', { st: pre.st, scrolls: [...new Set(L.map((x) => x.st))], reorder: L.some((x) => x.names !== pre.names.join('|')), rebuilt: L.some((x) => !x.same), post });
        await page.evaluate(() => { const d = fuDayW(tk()); d.e.pop(); fuSave(); fuCloseAll(); fuRender(); }); await page.waitForTimeout(450);
      }
      /* found with a search, the + logs it and the search empties back to Recent */
      await page.click('[data-meal="d"] .fu-add'); await page.waitForTimeout(450);
      await page.fill('#fuQ', 'banana'); await page.waitForTimeout(200);
      await page.click('#fuLocal .fu-qadd'); await page.waitForTimeout(350);
      const qv = await page.inputValue('#fuQ'), caps = await page.$$eval('#fuAddBody .fu-cap', (x) => x.map((y) => y.textContent));
      await page.evaluate(() => fuCloseAll()); await page.waitForTimeout(450);
      ok('a + on a search result empties the search and goes back to Recent', qv === '' && caps.includes('Recently logged') && !caps.includes('On this phone'), { qv, caps });
      /* a logged food swipes away, either way, with undo, and the list stays up */
      /* the last toast sits right over the bottom row, so it goes first */
      await page.evaluate(() => document.getElementById('fuToast').classList.remove('is-up')); await page.waitForTimeout(300);
      const s0 = await nOf(page, 'd');
      await page.click('[data-meal="d"] .fu-mfd'); await page.waitForTimeout(450);
      const box = await page.$eval('#fuMealList .is-focus .fu-ent', (x) => { const b = x.getBoundingClientRect(); return [b.left + b.width - 40, b.top + b.height / 2]; });
      await page.mouse.move(box[0], box[1]); await page.mouse.down();
      for (let i = 1; i <= 10; i++) { await page.mouse.move(box[0] - i * 22, box[1]); await page.waitForTimeout(16); }
      await page.mouse.up(); await page.waitForTimeout(1000);
      const s1 = await nOf(page, 'd'), up = await page.locator('#fuMealList').count(), food = await page.locator('#fuFood').count();
      await page.click('#fuToast button'); await page.waitForTimeout(400);
      const s2 = await nOf(page, 'd');
      /* a swipe the other way does nothing at all */
      await page.evaluate(() => document.getElementById('fuToast').classList.remove('is-up')); await page.waitForTimeout(300);
      const box2 = await page.$eval('#fuMealList .is-focus .fu-ent', (x) => { const b = x.getBoundingClientRect(); return [b.left + 40, b.top + b.height / 2]; });
      await page.mouse.move(box2[0], box2[1]); await page.mouse.down();
      for (let i = 1; i <= 10; i++) { await page.mouse.move(box2[0] + i * 22, box2[1]); await page.waitForTimeout(16); }
      await page.mouse.up(); await page.waitForTimeout(800);
      const s3 = await nOf(page, 'd');
      /* left only: a swipe to the right does nothing, then left takes it for good */
      const rfood = await page.locator('#fuFood').count();
      const box3 = await page.$eval('#fuMealList .is-focus .fu-ent', (x) => { const b = x.getBoundingClientRect(); return [b.left + b.width - 40, b.top + b.height / 2]; });
      await page.mouse.move(box3[0], box3[1]); await page.mouse.down();
      for (let i = 1; i <= 10; i++) { await page.mouse.move(box3[0] - i * 22, box3[1]); await page.waitForTimeout(16); }
      await page.mouse.up(); await page.waitForTimeout(800);
      const s4 = await nOf(page, 'd');
      await page.evaluate(() => fuCloseAll()); await page.waitForTimeout(450);
      ok('a swipe to the right does nothing, opens nothing; only left removes', s3 === s0 && rfood === 0 && s4 === s0 - 1, { s0, s3, rfood, s4 });
      ok('a swipe removes a logged food, opens nothing, keeps the list up, and Undo brings it back', s1 === s0 - 1 && up === 1 && food === 0 && s2 === s0, { s0, s1, up, food, s2 });
      {
        /* TWO SWIPES IN A ROW BOTH LAND: the second row is dragged 80 ms
           after the first is let go, so the first is taken while the second
           is still under the finger. A swipe used to rebuild the whole list
           twice, and the rebuild took the dragged row away mid-drag */
        await page.evaluate(() => { const d = fuDayW(tk()), now = Date.now(); BASE.slice(0, 3).map(fuBaseFood).forEach((fd, i) => d.e.push({ id: 'sw' + i, m: 's', fd, sn: fd.sv[0].n, sm: fd.sv[0].m, q: 1, t: now + i })); fuSave(); fuRender(); });
        await page.evaluate(() => document.getElementById('fuToast').classList.remove('is-up'));
        await page.click('[data-meal="s"] .fu-mfd'); await page.waitForTimeout(450);
        await page.evaluate(() => { window.__reb = 0; new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.classList && n.classList.contains('fu-dnav')) window.__reb++; }))).observe(document.getElementById('fuDayBody'), { childList: true }); });
        const n0 = await page.evaluate(() => fuDayOf(tk()).e.filter((x) => x.m === 's').length);
        const rows = await page.$$('#fuMealList [data-ml="s"] .fu-ent'), A = await rows[0].boundingBox(), B = await rows[1].boundingBox();
        let x = A.x + A.width - 30, y = A.y + A.height / 2;
        await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(x - i * 28, y); await page.waitForTimeout(16); } await page.mouse.up();
        await page.waitForTimeout(80);
        x = B.x + B.width - 30; y = B.y + B.height / 2;
        await page.evaluate(([x, y]) => { window.__B = document.elementFromPoint(x, y).closest('.fu-ent'); }, [x, y]);
        await page.mouse.move(x, y); await page.mouse.down();
        const tr = [];
        for (let i = 1; i <= 16; i++) { await page.mouse.move(x - Math.min(i, 8) * 22, y); await page.waitForTimeout(30); tr.push(await page.evaluate(() => !!(window.__B && window.__B.isConnected))); }
        await page.mouse.up(); await page.waitForTimeout(900);
        const sw = await page.evaluate(() => ({ n: fuDayOf(tk()).e.filter((x) => x.m === 's').length, drawn: document.querySelectorAll('#fuMealList [data-ml="s"] .fu-ent').length, reb: window.__reb }));
        ok('two swipes one straight after the other both land: the second row is never replaced under the finger, and nothing is rebuilt', tr.every(Boolean) && sw.n === n0 - 2 && sw.drawn === n0 - 2 && sw.reb === 0, { tr, n0, sw });
        /* and what the list shows was written in place: the meal's figure,
           the day's ring */
        const fig = await page.evaluate(() => { const l = fuDayOf(tk()).e, ms = fuSum(l.filter((x) => x.m === 's')), dt = fuSum(l); return { head: document.querySelector('#fuMealList [data-ml="s"] .fu-dmh > span').textContent, want: fuEFull(ms.k), ring: document.querySelector('#fuMealList .fu-dsum .fu-fr b').textContent, wantR: fuE(kc(dt.p, dt.c, dt.f)) }; });
        ok('the meal\'s figure and the day\'s ring are the new totals, written without a rebuild', fig.head === fig.want && fig.ring === fig.wantR, fig);
        /* a change the list does not draw itself, Undo, draws it once, not twice */
        await page.evaluate(() => { window.__reb = 0; }); await page.click('#fuToast button'); await page.waitForTimeout(500);
        const reb = await page.evaluate(() => window.__reb);
        ok('Undo draws the day page once, not again a frame later', reb === 1, reb);
        await page.evaluate(() => { const d = fuDayW(tk()); d.e = d.e.filter((x) => !/^sw/.test(x.id)); fuSave(); fuCloseAll(); fuRender(); }); await page.waitForTimeout(450);
        /* the add sheet's own swipe takes only its row: the rows left are the same nodes */
        await page.click('[data-meal="d"] .fu-add'); await page.waitForTimeout(450);
        const ad0 = await page.evaluate(() => { const r = [...document.querySelectorAll('#fuRecent .fu-frw')]; r.forEach((x) => { x.__k = 1; }); return { n: r.length, recent: S.recent.length }; });
        const R = await (await page.$$('#fuRecent .fu-frw'))[2].boundingBox();
        x = R.x + R.width - 70; y = R.y + R.height / 2;
        await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(x - i * 28, y); await page.waitForTimeout(16); } await page.mouse.up();
        await page.waitForTimeout(600);
        const ad = await page.evaluate(() => { const r = [...document.querySelectorAll('#fuRecent .fu-frw')]; return { n: r.length, kept: r.every((x) => x.__k === 1), recent: S.recent.length }; });
        ok('a food swiped off Recent takes its own row and nothing else is rebuilt', ad.kept && ad.n === ad0.n - 1 && ad.recent === ad0.recent - 1 && ad.n > 3, { ad0, ad });
        await page.evaluate(() => fuCloseAll()); await page.waitForTimeout(450);
      }
    }
    {
      /* A MESSAGE OVER A PAGE COVERS NONE OF ITS CONTROLS. On a page sheet
         it went to the top of the screen, which is the page's own header: a
         long name put Undo over the X, and pressing X to close took back the
         food just logged. Each control in the header has to be the thing
         under its own centre, no row is covered, and a press on the X closes
         the page with the food kept. Pressed by position, so a message in
         the way takes the press as a finger's would */
      await page.evaluate(() => { fuCloseAll(); document.getElementById('fuToast').classList.remove('is-up'); const fd = fuBaseFood(BASE[0]); fd.n = 'Woolworths chicken breast fillets, skin off'; S.recent = [fd].concat(BASE.slice(1, 4).map(fuBaseFood)); fuSave(); }); await page.waitForTimeout(450);
      const n0 = await nOf(page, 'b');
      await page.click('[data-meal="b"] .fu-add'); await page.waitForTimeout(450);
      await page.click('#fuRecent .fu-qadd >> nth=0'); await page.waitForTimeout(350);
      const hd = await page.evaluate(() => { const T = document.getElementById('fuToast'), t = T.getBoundingClientRect();
        return { up: T.classList.contains('is-up'), t: [t.left, t.top, t.right, t.bottom].map(Math.round), ctl: [...document.querySelectorAll('#fuAdd .fu-sh-hd button:not(.fu-mealtap)')].map((b) => { const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!(e && b.contains(e)); }),
          rows: [...document.querySelectorAll('#fuAddBody .fu-frw, #fuAddBody .fu-row, #fuAddBody input')].filter((r) => { const b = r.getBoundingClientRect(); return b.height && b.top < t.bottom && b.bottom > t.top; }).length,
          sp: (() => { const p = T.querySelector('span'), h = (document.querySelector('#fuAddMeal') || document.querySelector('#fuAdd h2')).getBoundingClientRect(); return { msg: p.textContent, cut: p.scrollWidth > p.clientWidth + 1, over: Math.round(t.bottom - h.top), top: Math.round(t.top) }; })() }; });
      /* AND IT SAYS WHAT IT IS ABOUT. "Added Woolworths chicken br..." hid
         the title and was cut before the meal it went to: in a header the
         message is whole, names the meal, and stands in the arrow's row with
         the title clear under it */
      ok('a message in a page\'s header is never cut short, names the meal, and leaves the title clear under it', !hd.sp.cut && /breakfast/.test(hd.sp.msg) && hd.sp.over <= 6 && hd.sp.top >= 0, hd.sp);
      const xb = await page.$eval('#fuAdd .fu-hbk', (x) => { const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      await page.mouse.click(xb[0], xb[1]); await page.waitForTimeout(450);
      const n1 = await nOf(page, 'b'), still = await page.locator('#fuAdd').count();
      ok('a message over a page covers none of its header controls and none of its rows, and the back arrow closes the page with the food kept', hd.up && hd.ctl.length >= 1 && hd.ctl.every(Boolean) && hd.rows === 0 && n1 === n0 + 1 && still === 0, { hd, n0, n1, still });
      /* a build where the press missed the X has to fail by name, not time out on the next press */
      if (still) { await page.evaluate(() => fuCloseAll()); await page.waitForTimeout(450); }
      /* AND IT GOES WHERE THE SCREEN NOW IS. A message from inside the page
         stayed at the top of Today once the page had gone, 600 px from the
         next press; and one from Today stayed on the rows of a page opened
         over it */
      const onClose = await page.evaluate(() => { const T = document.getElementById('fuToast'), d = document.querySelector('.fu-dock').getBoundingClientRect(), t = T.getBoundingClientRect(); return { up: T.classList.contains('is-up'), top: T.classList.contains('is-top'), clear: t.bottom <= d.top + 1, low: t.top > innerHeight / 2 }; });
      await page.click('#fuWater .fu-chip >> nth=0'); await page.waitForTimeout(350);
      const onToday = await page.evaluate(() => { const T = document.getElementById('fuToast'), t = T.getBoundingClientRect(); return { msg: T.textContent, top: T.classList.contains('is-top'), low: t.top > innerHeight / 2 }; });
      await page.click('[data-meal="d"] .fu-add'); await page.waitForTimeout(450);
      const onOpen = await page.evaluate(() => { const T = document.getElementById('fuToast'), t = T.getBoundingClientRect(); return { up: T.classList.contains('is-up'), hd: T.classList.contains('is-hd'), rows: [...document.querySelectorAll('#fuAddBody .fu-frw, #fuAddBody .fu-row, #fuAddBody input')].filter((r) => { const b = r.getBoundingClientRect(); return b.height && b.top < t.bottom && b.bottom > t.top; }).length }; });
      ok('a message goes where the screen is: down to the foot of Today when the page closes and for a press there, into the header of a page that opens over it', onClose.up && !onClose.top && onClose.clear && onClose.low && /water/.test(onToday.msg) && !onToday.top && onToday.low && onOpen.up && onOpen.hd && onOpen.rows === 0, { onClose, onToday, onOpen });
      /* THE RING WAITS UNDER A SHEET AND MOVES AS IT GOES. Today is drawn
         again under the sheet on every press, and the ring was born at its
         new length there, so the change happened where nobody could see it */
      await page.evaluate(() => document.getElementById('fuToast').classList.remove('is-up'));
      const r0 = await page.$eval('#fuSum .fu-mid b', (b) => b.textContent);
      await page.click('#fuRecent .fu-qadd >> nth=1'); await page.waitForTimeout(700);
      const held = await page.$eval('#fuSum .fu-mid b', (b) => b.textContent);
      await ringFr(page); await page.keyboard.press('Escape'); const rf = await ringFrEnd(page);
      const want = await page.evaluate(() => { const t = fuDayTot(tk()), g = fuTarget(tk()); return { n: Math.round(g.k - t.k) }; });
      ok('under a sheet the ring holds what it showed, and as the sheet goes the figure and the arc each move there one way through many values', held === r0 && rf.length > 10 && rf[rf.length - 1].n === want.n && between(rf, 'n') >= 5 && oneWay(rf, 'n') && between(rf, 'off') >= 5 && oneWay(rf, 'off'), { r0, held, len: rf.length, first: rf[0], last: rf[rf.length - 1], want, mid: [between(rf, 'n'), between(rf, 'off')] });
      await page.evaluate(() => { const d = fuDayW(tk()); d.e.pop(); fuSave(); fuRender(); document.getElementById('fuToast').classList.remove('is-up'); }); await ringRest(page);
    }
    /* the Calendar is the days alone: no Review stop beside them */
    await page.click('.fu-bar [data-v="cal"]'); await settle(page);
    ok('the Calendar is just the month: no Days / Review switch and no review table', await page.locator('#fuCalMode').count() === 0 && await page.locator('#fuRevTable').count() === 0 && await page.locator('#fuGrid').count() === 1);
    ok('nothing threw', errors.length === 0, errors);
    await c.close();
  }

  /* ── FRIENDS: two phones on the real worker. Nothing leaves until you
     turn it on; what leaves is a name, a colour, three states a day, a
     streak and the meals you share, and never a calorie figure, a target,
     a weight or a food from the diary. Adding is mutual; removing stays
     removed; turning off takes you off the server. ── */
  {
    console.log('\n  friends');
    const seed = { v: 1, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1 } };
    /* EVERY FRAME FOR ms, from now: what fn reads off the page. Started
       before the press, read after it, so nothing between frames is lost */
    const frLog = (page, ms, fn) => page.evaluate(([ms, src]) => new Promise((res) => { const f = (0, eval)(src)(), out = [], t0 = performance.now(); (function L() { out.push(Object.assign({ t: Math.round(performance.now() - t0), pr: !!window.__frPr }, f())); if (performance.now() - t0 < ms) requestAnimationFrame(L); else res(out); })(); }), [ms, fn.toString()]);
    /* the real worker, a while later, for requests matching re (or refused, ms -1) */
    /* which frames come after the press: a mark set in the press itself,
       never a count of frames, which a loaded machine stretches */
    const pressMark = (page, sel) => page.evaluate((sel) => { window.__frPr = 0; if (!window.__frPrOn) { window.__frPrOn = 1; document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest(window.__frPrSel)) window.__frPr = 1; }, true); } window.__frPrSel = sel; }, sel);
    /* a refused request is logged as a console error; the ones planted here are taken back out */
    const unplant = (n) => { for (let i = errors.length - 1; i >= n; i--) if (/ERR_FAILED/.test(errors[i])) errors.splice(i, 1); };
    const slow = (page, re, ms) => page.route(WORKER + '/**', async (r) => { if (!re.test(r.request().method() + ' ' + r.request().url())) return viaWorker(r); if (ms < 0) return r.abort(); await new Promise((z) => setTimeout(z, ms)); try { await viaWorker(r); } catch (e) {} });
    const A = await ctx(seed), B = await ctx(seed);
    /* A has a day of food and a saved meal, so there is something to share and something not to */
    await A.page.evaluate(() => { const fd = fuBaseFood(BASE.find((b) => b[0] === 'oats') || BASE[0]); fuDayW(tk()).e.push({ id: 'z1', m: 'b', fd, sn: '100 g', sm: 1, q: 1.5, t: 1 }); S.meals = [fuCleanMeal({ id: 'mealA', n: 'Big oats', items: [{ fd, sn: '100 g', sm: 1, q: 2 }] })]; fuSave(); fuRender(); });
    workerReq.length = 0;
    await A.page.click('.fu-bar [data-v="fr"]'); await settle(A.page);
    ok('Friends is a fifth tab, off until you turn it on, and asks nothing of the server', await A.page.locator('.fu-bar button[data-v]').count() === 5 && await A.page.locator('#frOff').count() === 1 && workerReq.length === 0, workerReq);
    {
      /* THE MOMENT OF CONSENT says what leaves, who sees it, the age, and
         links the terms and the policy, each absolute and in a new tab */
      const cs = await A.page.evaluate(() => { const p = document.getElementById('frCons'); return p ? { t: p.textContent, a: [...p.querySelectorAll('a')].map((a) => a.getAttribute('href') + '|' + a.target) } : null; });
      ok('turning Friends on says exactly what is sent, who can see it, that you must be 13, and links the terms and the privacy policy', !!cs && /name/.test(cs.t) && /colour/.test(cs.t) && /35 days/.test(cs.t) && /under, on or over target/.test(cs.t) && /streaks/.test(cs.t) && /calories, protein, carbs and fat you ate today and yesterday with your goal/.test(cs.t) && /when you logged each meal and its calories/.test(cs.t) && /a cheat day/.test(cs.t) && /meals you choose to share/.test(cs.t) && /Anyone you give your friend code to/.test(cs.t) && /block/.test(cs.t) && /13 or older/.test(cs.t) && cs.a.join() === 'https://niko-999.github.io/fuel2/terms.html|_blank,https://niko-999.github.io/fuel2/privacy.html|_blank', cs);
    }
    await A.page.click('#frOn'); await settle(A.page);
    ok('a name comes first', /name/.test(await txt(A.page, '#frMsg')) && ![...kv.keys()].some((k) => k.startsWith('fuelfr:')));
    {
      /* THE WORD FILTER: the app's list is the worker's, word for word, and a
         name it refuses is refused on the screen before anything is sent */
      const wl = (fs.readFileSync(path.resolve(__dirname, '..', 'worker', 'index.js'), 'utf8').match(/const FR_BAD = (\[[^\]]*\])/) || [])[1];
      const same = await A.page.evaluate((w) => JSON.stringify(FR_BAD) === JSON.stringify(eval(w)), wl || 'null');
      const cases = await A.page.evaluate(() => ['Sh1t head', 'f u c k', 'B1TCH', 'Motherfuckers', 'Scunthorpe', 'Rapeseed oil', 'Niger stew', 'Spicy chicken', 'Ana', 'Prickly pear'].map((x) => x + ':' + frBad(x)).join());
      ok('the app refuses the same words the worker does, as whole words through spaces and digits, and lets the ordinary words that contain them through', same && cases === 'Sh1t head:true,f u c k:true,B1TCH:true,Motherfuckers:true,Scunthorpe:false,Rapeseed oil:false,Niger stew:false,Spicy chicken:false,Ana:false,Prickly pear:false', { same, cases });
      workerReq.length = 0;
      await A.page.fill('#frName', 'Sh1t head'); await A.page.click('#frOn'); await settle(A.page);
      ok('a name with one of them is refused on the screen and nothing is sent', /cannot be shown/.test(await txt(A.page, '#frMsg')) && workerReq.length === 0 && ![...kv.keys()].some((k) => k.startsWith('fuelfr:')), workerReq);
    }
    await A.page.fill('#frName', 'Ana'); await A.page.click('#frOn'); await A.page.waitForTimeout(900);
    const fa = await A.page.evaluate(() => JSON.parse(localStorage.getItem('fuel2.fr.v1')));
    const recA = JSON.parse(kv.get('fuelfr:' + fa.code) || 'null');
    ok('turning on claims an eight-character code and writes a record', /^[A-HJ-NP-Z2-9]{8}$/.test(fa.code) && recA && recA.n === 'Ana', fa.code);
    ok('the record is a name, a colour, the days as states, the streaks, shared meals, and the figures behind a card and a page (today and yesterday, and thirty days), and nothing else: not the card placed or the year, which were stored and never read', recA && JSON.stringify(Object.keys(recA).sort()) === JSON.stringify(['ac', 'at', 'bs', 'd', 'fd', 'h', 'kh', 'ml', 'n', 'st']) && Object.values(recA.d).every((v) => v === 1 || v === 2 || v === 3), recA);
    ok('no food or meal leaves until you share one: the day goes as figures', recA && !/Rolled|oats|Big|kcal/i.test(kv.get('fuelfr:' + fa.code)) && recA.ml.length === 0 && recA.fd.length === 1 && recA.fd[0].e > 0, kv.get('fuelfr:' + fa.code));
    ok('and the key never leaves the phone, only its hash', !kv.get('fuelfr:' + fa.code).includes(fa.key));
    ok('the board shows you: one card, with your day\'s ring', await A.page.locator('#frBoard .fr-row').count() === 1 && await A.page.locator('#frBoard .fr-row.is-me .fr-rg circle').count() === 2);
    {
      /* YOUR OWN CARD says your day like anybody's, and a press opens your page */
      const was = await A.page.evaluate(() => FRS.name), line = await A.page.locator('#frBoard .fr-row.is-me small').count();
      /* your row opens YOUR page as a friend sees it: no you-vs, no Remove, and Edit profile */
      await A.page.click('#frBoard .fr-row.is-me'); await settle(A.page);
      const asFr = { vs: await A.page.locator('#frPage .fr-vs').count(), rm: await A.page.locator('#frPage #frMore').count(), ed: await A.page.locator('#frPage #frEditMe').count() };
      const myMeals = { bar: await A.page.locator('#frPage #frMeals').count(), sub: await txt(A.page, '#frPage #frMeals small') };
      ok('your own page carries your meals bar, as friends see it', myMeals.bar === 1 && /meal|None shared/.test(myMeals.sub), myMeals);
      await A.page.click('#frEditMe'); await settle(A.page);
      await A.page.fill('#frNameIn', 'Renamed'); await frames(A.page); await A.page.click('#frNameGo'); await A.page.waitForTimeout(700);
      const back = await txt(A.page, '#frPage .fr-bt b');
      {
        /* Save hands back to your page in place: it used to slide all the
           way down to the board, wait, and slide your page back up */
        const L = await framesEnd(A.page);
        ok('Save on your profile is one hand-off back to your page: nothing slides, the board never shows', sheetIds(L).join() === 'frNameSh,frPage' && !handFaults(L).length, { ids: sheetIds(L), bad: handFaults(L).slice(0, 3) });
      }
      {
        /* AND EVERY OTHER WAY OUT OF IT GOES BACK THE SAME WAY: Escape and
           the arrow hand back to your page too. They used to slide down to
           the board while Save came back */
        /* a build that drops to the board has no page to press next: your
           page is opened again, so that is a failure here and not a hang */
        const edit = async () => { if (!await A.page.locator('#frPage').count()) { await A.page.evaluate(() => { fuCloseAll(); frPage(frPeople().filter((x) => x.me)[0]); }); await settle(A.page); } await A.page.click('#frEditMe'); await settle(A.page); };
        await edit();
        await frames(A.page); await A.page.keyboard.press('Escape'); await settle(A.page);
        const esc = await framesEnd(A.page);
        await edit();
        const arrow = await A.page.getAttribute('#frNameSh .fu-hbk', 'aria-label').catch(() => null);
        await frames(A.page); await A.page.click('#frNameSh .fu-sh-hd button >> nth=0'); await settle(A.page);
        const bk = await framesEnd(A.page), upB = await A.page.locator('#frPage').count();
        if (!await A.page.locator('#frPage').count()) { await A.page.evaluate(() => { fuCloseAll(); frPage(frPeople().filter((x) => x.me)[0]); }); await settle(A.page); }
        ok('Escape and the arrow on your profile hand back to your page too, as Save does', sheetIds(esc).join() === 'frNameSh,frPage' && !handFaults(esc).length && arrow === 'Back' && sheetIds(bk).join() === 'frNameSh,frPage' && !handFaults(bk).length && upB === 1, { esc: [sheetIds(esc), handFaults(esc).slice(0, 3)], bk: [sheetIds(bk), handFaults(bk).slice(0, 3)], arrow });
      }
      await A.page.click('#frPage .fu-x'); await settle(A.page);
      const nm = await txt(A.page, '#frBoard .fr-row.is-me b'), st = await A.page.evaluate(() => JSON.parse(localStorage.getItem('fuel2.fr.v1')).name);
      await A.page.evaluate((w) => { FRS.name = w; frSave(); fuRender(); }, was); await settle(A.page);
      ok('your own row opens your page as friends see it, and Edit profile changes your name and brings you back to it', line >= 1 && asFr.vs === 0 && asFr.rm === 0 && asFr.ed === 1 && back === 'Renamed' && nm === 'Renamed' && st === 'Renamed', { line, asFr, back, nm, st });
    }
    /* SHARING A MEAL: a switch on Your meals, and only its name and three figures go */
    await A.page.click('.fu-bar [data-v="you"]'); await settle(A.page);
    await A.page.click('#fuRowMeals'); await settle(A.page);
    await A.page.click('#fuYouMeals .fr-shsw'); await A.page.waitForTimeout(2600);
    const recA2 = JSON.parse(kv.get('fuelfr:' + fa.code));
    ok('a meal you share goes as its name and three figures, never the foods in it', recA2.ml.length === 1 && recA2.ml[0].n === 'Big oats' && recA2.ml[0].p > 0 && !/Rolled|oats"/.test(JSON.stringify(recA2.ml).replace('Big oats', '')), recA2.ml);
    await A.page.evaluate(() => fuCloseAll()); await settle(A.page);
    /* B adds A */
    await B.page.click('.fu-bar [data-v="fr"]'); await settle(B.page);
    await B.page.fill('#frName', 'Ben');
    {
      /* TURNING ON SAYS SO: the claim takes a round trip, and a dimmed
         'Turn on Friends' with nothing beside it read as a press not taken */
      await slow(B.page, /^PUT .*\/v1\/fuelfr\//, 1200); await pressMark(B.page, '#frOn');
      const L = frLog(B.page, 1600, () => () => { const b = document.getElementById('frOn'); return { b: b ? b.textContent : null, dis: !!(b && b.disabled), spin: !!(b && b.querySelector('.fu-spin')), busy: !!document.querySelector('#frOff[aria-busy="true"]'), board: !!document.getElementById('frBoard') }; });
      await B.page.click('#frOn'); const fl = await L; await B.page.unroute(WORKER + '/**');
      const wait = fl.filter((x) => x.pr && !x.board);
      ok('turning Friends on is a busy button, Turning on… with a ring, every frame until the board arrives', wait.length > 30 && wait.every((x) => x.b === 'Turning on…' && x.dis && x.spin && x.busy) && fl[fl.length - 1].board, { n: wait.length, bad: wait.filter((x) => !(x.b === 'Turning on…' && x.dis && x.spin && x.busy)).slice(0, 3), last: fl[fl.length - 1] });
    }
    const fb = await B.page.evaluate(() => JSON.parse(localStorage.getItem('fuel2.fr.v1')));
    await B.page.click('#frAdd'); await settle(B.page);
    ok('the add sheet starts with your own code to share', (await txt(B.page, '#frCode')).trim() === fb.code && await B.page.locator('#frShare').count() === 1);
    await B.page.fill('#frIn', 'ZZZZZZZZ'); await B.page.click('#frAddGo'); await B.page.waitForTimeout(500);
    ok('a code nobody has says so', /Nobody has that code/.test(await txt(B.page, '#frAddMsg')));
    await B.page.fill('#frIn', fb.code.toLowerCase()); await B.page.click('#frAddGo'); await B.page.waitForTimeout(300);
    ok('your own code is refused', /your own code/.test(await txt(B.page, '#frAddMsg')));
    await B.page.fill('#frIn', fa.code.slice(0, 4) + '-' + fa.code.slice(4).toLowerCase()); await B.page.click('#frAddGo'); await B.page.waitForTimeout(900);
    const bNames = await B.page.$$eval('#frBoard .fr-row .fr-t b', (x) => x.map((y) => y.textContent));
    ok('a friend joins the board, typed any old way', bNames.indexOf('Ana') >= 0 && bNames.length === 2, bNames);
    ok('two people are two cards, a ring each', await B.page.locator('#frBoard .fr-row').count() === 2 && await B.page.locator('#frBoard .fr-row .fr-rg').count() === 2);
    ok('adding is mutual: the server holds Ben for Ana', JSON.parse(kv.get('fuelff:' + fa.code) || '[]').some((x) => x.f === fb.code));
    await A.page.click('.fu-bar [data-v="today"]'); await settle(A.page); await A.page.click('.fu-bar [data-v="fr"]'); await A.page.waitForTimeout(900);
    {
      /* SOMEBODY WHO ADDED YOU ASKS FIRST: having your code does not put a
         stranger's name on your board */
      const rq = { names: await A.page.$$eval('#frBoard .fr-row .fr-t b', (x) => x.map((y) => y.textContent)), req: await A.page.$$eval('.fr-req', (x) => x.map((y) => y.querySelector('b').textContent + '|' + [...y.querySelectorAll('button')].map((b) => b.textContent).join('/'))) };
      ok('Ben, who added Ana, waits above her board for a yes, with Add back, Not now and Block, and is not on it', rq.names.indexOf('Ben') < 0 && rq.req.join() === 'Ben|Add back/Not now/Block', rq);
      await A.page.click('.fr-req .fr-act.is-go'); await A.page.waitForTimeout(900);
      ok('and Add back puts him on her board and the question goes', (await A.page.$$eval('#frBoard .fr-row .fr-t b', (x) => x.map((y) => y.textContent))).indexOf('Ben') >= 0 && await A.page.locator('.fr-req').count() === 0);
    }
    {
      /* NOBODY BUT THE OWNER READS WHO ADDED THEM: Ben reading Ana gets her
         board and not the codes and names of the people who added her */
      const r = await B.page.evaluate(async (c) => { const x = await frApi('GET', '/v1/fuelfr/' + c); return { s: x.status, j: await x.json() }; }, fa.code);
      /* the refusal is a console error by design: taken back out of the count */
      const e0 = errors.length, anon = await B.page.evaluate(async (c) => (await fetch(FR_URL + '/v1/fuelfr/' + c)).status, fa.code);
      await B.page.waitForTimeout(100); for (let i = errors.length - 1; i >= e0; i--) if (/401/.test(errors[i])) errors.splice(i, 1);
      ok('a friend\'s read carries no list of who added them, and a read with nobody asking is refused', r.s === 200 && !('fo' in r.j) && anon === 401, { s: r.s, keys: Object.keys(r.j), anon });
    }
    /* A FRIEND'S PAGE, and saving their meal */
    await B.page.click('#frBoard .fr-row:not(.is-me)'); await settle(B.page);
    ok('a friend\'s page has their streaks and no four weeks: the year is the record', await B.page.locator('#frPage .fr-stats div').count() === 3 && await B.page.locator('#frPage .fr-grid').count() === 0 && await B.page.locator('#frPage .fr-mls').count() === 0);
    /* THEIR MEALS ARE ONE BAR with their name and a count, and a page of their own */
    ok('their meals are one bar with their name and how many', /meals/.test(await txt(B.page, '#frMeals b')) && /1 meal/.test(await txt(B.page, '#frMeals small')) && await B.page.locator('#frMeals .fr-mlic svg').count() === 1);
    await B.page.click('#frMeals'); await settle(B.page);
    ok('the bar opens their meals on a page of their own', /Big oats/.test(await txt(B.page, '#frMealsPage .fr-mls')));
    await B.page.click('#frMealsPage .fr-lg'); await settle(B.page);
    /* LOG IT STRAIGHT IN: pick the meal, and it is today's, with undo */
    await B.page.click('#frLogSh [data-m="d"]'); await settle(B.page);
    const lgd = await B.page.evaluate(() => fuDayOf(tk()).e.filter((x) => x.m === 'd').map((x) => x.fd.n).join());
    const stillPage = await B.page.locator('#frMealsPage').count();
    await B.page.click('#fuToast button'); await settle(B.page);
    const undone = await B.page.evaluate(() => fuDayOf(tk()).e.filter((x) => x.m === 'd').length);
    ok('Log on a friend\'s shared meal puts it in the meal you pick today, leaves their page up, and undoes', lgd === 'Big oats' && stillPage === 1 && undone === 0, { lgd, stillPage, undone });
    await B.page.click('#frMealsPage .fr-sv:not(.fr-lg)'); await settle(B.page);
    const bMeals = await B.page.evaluate(() => S.meals.map((m) => m.n + '|' + m.items.length + '|' + Math.round(fuSum(m.items).p)));
    ok('Save puts their meal in your meals, as one food with their figures', bMeals.length === 1 && /^Big oats\|1\|\d+$/.test(bMeals[0]) && await B.page.locator('#frMealsPage .fr-sv:not(.fr-lg):disabled').count() === 1, bMeals);
    {
      /* REPORTING A MEAL: a flag on the meal, four reasons and a way to
         email, and once sent the meal is gone from Ben's screen, and the
         server keeps what it said for the developer */
      await B.page.click('#frMealsPage .fr-flag'); await B.page.waitForTimeout(250);
      ok('a shared meal\'s ••• opens a menu holding Report', (await B.page.$$eval('#frMealMenu button', (x) => x.map((y) => y.textContent))).join() === 'Report');
      await B.page.click('#frMealReport'); await settle(B.page);
      const sh = await B.page.evaluate(() => { const s = document.getElementById('frRepSh'); return s ? { t: s.querySelector('h2').textContent, why: [...s.querySelectorAll('#frRsn button')].map((b) => b.textContent), mail: s.querySelector('#frRepMail').getAttribute('href') } : null; });
      ok('a shared meal has a Report flag, four reasons and Email us with the code in it', !!sh && sh.t === 'Report Big oats' && sh.why.length === 4 && /^mailto:fuel2support@gmail\.com\?/.test(sh.mail) && sh.mail.includes(fa.code), sh);
      await B.page.click('#frRsn [data-r="offensive"]'); await B.page.waitForTimeout(700);
      const rk = [...kv.keys()].filter((k) => k.startsWith('fuelrep:')), rp = rk.length ? JSON.parse(kv.get(rk[0])) : null;
      ok('the report reaches the server with who, the meal as it read, the reason and the reporter', rk.length === 1 && rp.c === fa.code && rp.w === 'm' && rp.m === 'Big oats' && rp.ml && rp.r === 'offensive' && rp.by === fb.code, rp);
      const after = await B.page.evaluate(async (c) => { const p = frPeople().filter((x) => x.code === c)[0]; const x = await frApi('GET', '/v1/fuelfr/' + c); return { here: p ? p.ml.map((m) => m.n) : null, there: (await x.json()).ml.map((m) => m.n), toast: document.querySelector('#fuToast').textContent }; }, fa.code);
      ok('and the meal is gone from Ben\'s screen at once, and from what the server gives him', after.here && after.here.length === 0 && after.there.length === 0 && /Reported/.test(after.toast), after);
      await B.page.evaluate(() => fuCloseAll()); await settle(B.page);
      await B.page.click('#frBoard .fr-row:not(.is-me)'); await settle(B.page);
    }
    {
      /* LAST WEEK'S WINNER, MILESTONES, BOTH OF YOU: worked out from the days
         each record carries. Planted records, so the weeks are known */
      const r = await B.page.evaluate(() => {
        const mon = fuMonday(today()), dd = (w, j) => ymd(addDays(mon, -7 * w + j)), mk = (w, n) => { const o = {}; for (let j = 0; j < n; j++) o[dd(w, j)] = 2; return o; };
        const a = { me: 1, d: Object.assign(mk(1, 5), mk(2, 3)), st: 0 }, b = { code: 'BBBBBBBB', n: 'B', d: Object.assign(mk(1, 5), mk(2, 6), mk(3, 2)), st: 0 };
        const w = frWins([a, b]);
        const t0 = today(), run = (n, skip) => { const o = {}; for (let i = 0; i < n; i++) if (i !== skip) o[ymd(addDays(t0, -i))] = 1; return o; };
        return { last: w.last.map((p) => p.me ? 'me' : p.code).join(), top: w.top, wins: w.wins, duo: frDuo({ d: run(9) }, { d: run(12, 5) }), duo35: frDuo({ d: run(35), st: 80 }, { d: run(35), st: 50 }) };
      });
      ok('last week\'s winner is whoever had most days on target, ties share it, and weeks won count across four weeks', r.last === 'me,BBBBBBBB' && r.top === 5 && r.wins.me === 1 && r.wins.BBBBBBBB === 3, r);
      ok('both of you counts days you each tracked in a row, and past the record it is the shorter streak', r.duo === 5 && r.duo35 === 50, r);
    }
    ok('a friend\'s page draws no Remove, Report or Block of its own: one ••• in the banner', await B.page.locator('#frPage .fr-acts').count() === 0 && await B.page.locator('#frPage .fr-ban #frMore').count() === 1);
    await B.page.click('#frMore'); await B.page.waitForTimeout(250);
    ok('and the ••• holds Remove friend, Report and Block, the last two in the warning ink', (await B.page.$$eval('#frMenu button', (x) => x.map((y) => y.id + (y.classList.contains('is-bad') ? '!' : '')))).join() === 'frRemove,frReport!,frBlock!');
    await B.page.click('#frRemove'); await settle(B.page);
    await B.page.locator('.fu-sheet').last().locator('button', { hasText: /^Remove$/ }).click(); await settle(B.page);
    await B.page.evaluate(() => frPull()); await B.page.waitForTimeout(900);
    ok('removing a friend takes them off the board, and they do not come back on the next pull', (await B.page.$$eval('#frBoard .fr-row', (x) => x.length)) === 1);
    {
      /* BLOCK: Ana blocks Ben from his page. He comes off her board, and the
         server refuses him her record and refuses his add */
      await A.page.evaluate(() => frPull()); await A.page.waitForTimeout(700);
      await A.page.click('#frBoard .fr-row:not(.is-me)'); await settle(A.page);
      await A.page.click('#frMore'); await A.page.waitForTimeout(250); await A.page.click('#frBlock'); await settle(A.page);
      const ask = await A.page.evaluate(() => { const s = [...document.querySelectorAll('.fu-sheet.is-up')].pop(); return s ? s.querySelector('h2').textContent + '|' + s.querySelector('.fu-p').textContent : ''; });
      await A.page.locator('.fu-sheet').last().locator('button', { hasText: /^Block$/ }).click(); await A.page.waitForTimeout(900);
      const names = await A.page.$$eval('#frBoard .fr-row .fr-t b', (x) => x.map((y) => y.textContent));
      const bl = JSON.parse(kv.get('fuelfrbl:' + fa.code) || '[]');
      const rd = await B.page.evaluate(async (c) => (await frApi('GET', '/v1/fuelfr/' + c)).status, fa.code);
      const add = await B.page.evaluate((c) => frAddCode(c), fa.code);
      ok('Block asks first, then takes him off Ana\'s board, and the server refuses him her record and his add', /^Block Ben\?\|They can no longer see/.test(ask) && names.indexOf('Ben') < 0 && bl.indexOf(fb.code) >= 0 && rd === 404 && add === 'none' && !JSON.parse(kv.get('fuelff:' + fa.code) || '[]').some((x) => x.f === fb.code), { ask, names, bl, rd, add });
      await A.page.evaluate(() => frPull()); await A.page.waitForTimeout(700);
      ok('and a blocked person never comes back on the board or as a request', (await A.page.$$eval('#frBoard .fr-row .fr-t b', (x) => x.map((y) => y.textContent))).indexOf('Ben') < 0 && await A.page.locator('.fr-req').count() === 0);
    }
    {
      /* TURNING OFF IS ON THE BOARD, not only in the add sheet, and says what goes */
      const row = await A.page.evaluate(() => { const b = document.getElementById('frOffRow'); return b ? b.textContent : null; });
      await A.page.click('#frOffRow'); await settle(A.page);
      const t = await A.page.evaluate(() => { const s = [...document.querySelectorAll('.fu-sheet.is-up')].pop(); return s ? s.querySelector('h2').textContent + '|' + s.querySelector('.fu-p').textContent : ''; });
      await A.page.locator('.fu-sheet').last().locator('button', { hasText: /^Keep it$/ }).click(); await settle(A.page);
      ok('Turn off Friends and delete my data is a row on the board, and its ask says everything goes and cannot be undone', row === 'Turn off Friends and delete my data' && /^Turn off Friends\?\|Your name, code, days, streaks and shared meals are deleted/.test(t) && /every friend/.test(t) && /cannot be undone/.test(t), { row, t });
    }
    /* TURNING OFF */
    await A.page.click('#frAdd'); await settle(A.page); await A.page.click('#frOffB'); await settle(A.page);
    {
      /* NO SIGNAL: the ask stays up with the reason in it and a button
         that tries again, over a board that is still yours */
      const e0 = errors.length;
      await slow(A.page, /^DELETE /, -1);
      /* and the reason glides in: the ask's top used to rise the line's
         height, 25 px, in one frame when it appeared */
      const gL = frLog(A.page, 900, () => () => { const s = [...document.querySelectorAll('.fu-sheet.is-up')].filter((x) => /Turn off Friends/.test(x.textContent)).pop(); return { top: s ? s.getBoundingClientRect().top : null, m: s && s.querySelector('.fu-askm') ? s.querySelector('.fu-askm').textContent : '' }; });
      await A.page.locator('.fu-sheet').last().locator('button', { hasText: /^Turn off$/ }).click(); const gl = await gL; await settle(A.page); unplant(e0);
      {
        const tops = gl.filter((x) => x.top !== null).map((x) => x.top), steps = tops.slice(1).map((x, i) => Math.abs(x - tops[i]));
        ok('a failed turn-off grows its ask to the reason over several frames, not in one', gl.some((x) => x.m) && tops[0] - tops[tops.length - 1] > 15 && Math.max(...steps) < 12 && steps.filter((x) => x > 0.5).length >= 3, { grew: tops[0] - tops[tops.length - 1], step: Math.max(...steps), moving: steps.filter((x) => x > 0.5).length });
      }
      const f = await A.page.evaluate(() => { const s = [...document.querySelectorAll('.fu-sheet.is-up')].pop(); return { up: !!s && /Turn off Friends/.test(s.textContent), msg: s && s.querySelector('.fu-askm') ? s.querySelector('.fu-askm').textContent : '', btns: s ? [...s.querySelectorAll('.fu-sh-ft .fu-btn')].map((b) => b.textContent + (b.disabled ? '!' : '')) : [], on: FRS.on }; });
      await A.page.unroute(WORKER + '/**');
      ok('turning off with no signal keeps the ask up, says why in it, and can be pressed again', f.up && /Could not reach/.test(f.msg) && f.btns.join() === 'Keep it,Turn off' && f.on, f);
      /* WAITING: the sheet stays, its button busy, every frame until it is
         done, and the scrim and Escape do not put it away meanwhile */
      /* a build that closes on the press has no ask left to press again: put it back up */
      if (!(await A.page.evaluate(() => [...document.querySelectorAll('.fu-sheet.is-up')].some((x) => /Turn off Friends/.test(x.textContent))))) { await A.page.evaluate(() => fuCloseAll()); await settle(A.page); await A.page.click('#frAdd'); await settle(A.page); await A.page.click('#frOffB'); await settle(A.page); }
      await slow(A.page, /^DELETE /, 1200); await pressMark(A.page, '.fu-sheet .fu-btn.is-log');
      const L = frLog(A.page, 1700, () => () => { const s = [...document.querySelectorAll('.fu-sheet.is-up')].filter((x) => /Turn off Friends/.test(x.textContent)).pop(), g = s && s.querySelector('.fu-btn.is-log'); return { up: !!s, g: g ? g.textContent : null, dis: !!(g && g.disabled), spin: !!(g && g.querySelector('.fu-spin')), off: !!document.getElementById('frOff') }; });
      await A.page.locator('.fu-sheet').last().locator('button', { hasText: /^Turn off$/ }).click();
      await A.page.mouse.click(195, 120); await A.page.keyboard.press('Escape');
      const fl = await L; await A.page.unroute(WORKER + '/**');
      const wait = fl.filter((x) => x.pr && !x.off);
      ok('Turn off keeps its ask up, Turning off… with a ring, every frame of the wait, and the scrim and Escape do not close it', wait.length > 30 && wait.every((x) => x.up && x.g === 'Turning off…' && x.dis && x.spin), { n: wait.length, bad: wait.filter((x) => !(x.up && x.g === 'Turning off…' && x.dis && x.spin)).slice(0, 3) });
      ok('and it closes only when the off screen is drawn under it', fl[fl.length - 1].off && !fl[fl.length - 1].up && !fl.some((x) => !x.up && !x.off), fl.filter((x) => !x.up && !x.off).slice(0, 2));
      await settle(A.page);
    }
    ok('turning Friends off takes your record off the server and the list off the phone', !kv.has('fuelfr:' + fa.code) && await A.page.locator('#frOff').count() === 1 && (await A.page.evaluate(() => JSON.parse(localStorage.getItem('fuel2.fr.v1')).list.length)) === 0);
    {
      const left = [...kv.keys()].filter((k) => k.endsWith(':' + fa.code)), on = [...kv.entries()].filter(([k, v]) => /^fuelff:/.test(k) && v.includes(fa.code)).map(([k]) => k);
      ok('and every key of hers, and her name on anybody\'s list of who added them', !left.length && !on.length, { left, on });
    }
    await A.c.close(); await B.c.close();
    {
      /* THE BOARD WHILE IT LOADS: two friends this phone has no copy of yet,
         planted on the server level with you this week, so the guess that
         puts them below you is right, and with days on target LAST week, so
         a winner lands and the crown line held for it stays */
      const FK = '0123456789abcdef0123456789abcdef';
      const frc = async (fr, s) => { const x = await ctx(s || seed); await x.c.addInitScript(`(() => { if (!localStorage.getItem('fuel2.fr.v1')) localStorage.setItem('fuel2.fr.v1', ${JSON.stringify(JSON.stringify(fr))}); })()`); await x.page.reload(); await x.page.waitForTimeout(400); return x; };
      const C = await frc({ on: true, code: 'DQDQDQDQ', key: FK, name: 'Me', list: ['BQBQBQBQ', 'CQCQCQCQ'], cache: {} });
      const wk = await C.page.evaluate(() => { const m = addDays(fuMonday(today()), -7), o = (n) => { const d = {}; for (let j = 0; j < n; j++) d[ymd(addDays(m, j))] = 2; return d; }; return { b: o(4), c: o(3), f: (() => { const d = {}, m0 = fuMonday(today()); for (let j = 0; j < 5; j++) d[ymd(addDays(m0, j))] = 2; return d; })() }; });
      kv.set('fuelfr:BQBQBQBQ', JSON.stringify({ kh: 'x', n: 'Bo', ac: 200, d: wk.b, st: 0, bs: 4, ml: [], at: Date.now() }));
      kv.set('fuelfr:CQCQCQCQ', JSON.stringify({ kh: 'x', n: 'Cy', ac: 40, d: wk.c, st: 0, bs: 3, ml: [], at: Date.now() }));
      await slow(C.page, /^GET .*\/v1\/fuelfr\/[BC]Q/, 1200);
      const L = frLog(C.page, 1700, () => () => { const rs = [...document.querySelectorAll('#frBoard .fr-row')], me = document.querySelector('#frBoard .fr-row.is-me'), pt = document.getElementById('fuFr').getBoundingClientRect().top, bd = document.getElementById('frBoard'), w = document.querySelector('#frBoard .fr-win'); return { rows: rs.map((r) => r.classList.contains('is-skel') ? '~' : r.dataset.k).join(), me: me ? Math.round(me.getBoundingClientRect().top - pt) : null, h: rs.map((r) => Math.round(r.getBoundingClientRect().height)).join(), busy: !!document.querySelector('#frBoard[aria-busy="true"]'), bh: bd ? Math.round(bd.getBoundingClientRect().height) : null, win: w ? (w.classList.contains('is-skel') ? '~' : 'w') + Math.round(w.getBoundingClientRect().height) : '-' }; });
      await C.page.click('.fu-bar [data-v="fr"]'); const fl = (await L).filter((x) => x.rows); await C.page.unroute(WORKER + '/**');
      const pre = fl.filter((x) => x.rows === 'me,~,~'), post = fl.filter((x) => x.rows === 'me,BQBQBQBQ,CQCQCQCQ');
      ok('a friend not fetched yet is a loading row of their own height, guessed level with you and so below you, with the board marked busy', pre.length > 30 && pre.every((x) => x.busy) && pre[0].h.split(',')[1] === post[0].h.split(',')[1], { pre: pre.length, h0: pre[0] && pre[0].h, h1: post[0] && post[0].h });
      ok('and they land in place: three rows every frame, yours never moves, nothing busy after', fl.every((x) => x.rows === 'me,~,~' || x.rows === 'me,BQBQBQBQ,CQCQCQCQ') && new Set(fl.map((x) => x.me)).size === 1 && post.length > 5 && post.every((x) => !x.busy), { me: [...new Set(fl.map((x) => x.me))], rows: [...new Set(fl.map((x) => x.rows))] });
      /* nothing above the cards waits on the friends still loading: there was
         a winner's line, held at its height; now there is no line to hold */
      ok('no line sits over the cards to land late, and the board is one height from the first frame to the last', fl.every((x) => x.win === '-') && post.length > 0 && new Set(fl.map((x) => x.bh)).size === 1, { win: [...new Set(fl.map((x) => x.win))], bh: [...new Set(fl.map((x) => x.bh))] });
      /* A WRONG GUESS IS A SLIDE: a friend who lands above you moves your row
         and the board's foot over several frames, never a row in one */
      kv.set('fuelfr:FQFQFQFQ', JSON.stringify({ kh: 'x', n: 'Fe', ac: 120, d: wk.f, st: 5, bs: 5, ml: [], at: Date.now() }));
      await slow(C.page, /^GET .*\/v1\/fuelfr\/FQ/, 600);
      const Lw = frLog(C.page, 1300, () => () => { const me = document.querySelector('#frBoard .fr-row.is-me'), bd = document.getElementById('frBoard'); return { me: me ? me.getBoundingClientRect().top : null, bh: bd ? bd.getBoundingClientRect().height : null }; });
      await C.page.evaluate(() => { FRS.list.push('FQFQFQFQ'); frPull(); fuRender(); }); const wl = (await Lw).filter((x) => x.me !== null); await C.page.unroute(WORKER + '/**'); await settle(C.page);
      {
        const st = (k) => Math.max(...wl.slice(1).map((x, i) => Math.abs(x[k] - wl[i][k])));
        ok('a friend who lands above where they were guessed slides your row and the board\'s foot down, no more than a fifth of a row a frame', wl[wl.length - 1].me - wl[0].me > 60 && st('me') < 20 && st('bh') < 20, { me: [wl[0].me, wl[wl.length - 1].me], bh: [wl[0].bh, wl[wl.length - 1].bh], step: st('me'), bstep: st('bh') });
      }
      await C.page.evaluate(() => { FRS.list = FRS.list.filter((c) => c !== 'FQFQFQFQ'); delete FRS.cache.FQFQFQFQ; frSave(); fuRender(); }); kv.delete('fuelfr:FQFQFQFQ'); await settle(C.page);
      /* A PULL THAT CHANGES NOTHING DRAWS NOTHING: a row a keyboard or
         VoiceOver has reached keeps its place through the minute's refresh,
         and when the refresh does change the board, focus goes to the same
         friend's new row */
      {
        const fo = await C.page.evaluate(async () => { const r = document.querySelector('#frBoard .fr-row[data-k="BQBQBQBQ"]'); r.focus(); frPull(); await new Promise((z) => setTimeout(z, 900)); const a = document.activeElement; return { k: a && a.dataset ? a.dataset.k : null, same: a === r, live: r.isConnected }; });
        ok('a refresh that changes nothing leaves the board, and the focused friend row, exactly where they were', fo.k === 'BQBQBQBQ' && fo.same && fo.live, fo);
        const rb = JSON.parse(kv.get('fuelfr:BQBQBQBQ')); kv.set('fuelfr:BQBQBQBQ', JSON.stringify(Object.assign({}, rb, { n: 'Bob' })));
        const fc = await C.page.evaluate(async () => { const r = document.querySelector('#frBoard .fr-row[data-k="BQBQBQBQ"]'); r.focus(); frPull(); await new Promise((z) => setTimeout(z, 900)); const a = document.activeElement; return { k: a && a.dataset ? a.dataset.k : null, rebuilt: !r.isConnected }; });
        kv.set('fuelfr:BQBQBQBQ', JSON.stringify(rb)); await C.page.evaluate(() => frPull()); await settle(C.page);
        ok('and a refresh that does change it keeps focus on the same friend\'s new row', fc.rebuilt && fc.k === 'BQBQBQBQ', fc);
      }
      /* a row that changes place slides there rather than jumping a row */
      const L2 = frLog(C.page, 600, () => () => { const r = document.querySelector('#frBoard .fr-row[data-k="CQCQCQCQ"]'); return { y: r ? r.getBoundingClientRect().top : null }; });
      await C.page.evaluate(() => { FRS.cache.CQCQCQCQ.d = Object.assign({}, FRS.cache.BQBQBQBQ.d); FRS.cache.CQCQCQCQ.st = 9; fuRender(); });
      const yl = (await L2).map((x) => x.y); const step = Math.max(...yl.slice(1).map((y, i) => Math.abs(y - yl[i])));
      /* two rows up here, over you as well, so the bound is a share of the way rather than of a row */
      ok('a friend who overtakes another slides up into place, no more than a quarter of the way a frame', yl[yl.length - 1] < yl[0] - 40 && step < (yl[0] - yl[yl.length - 1]) / 4, { from: yl[0], to: yl[yl.length - 1], step });
      /* NO SIGNAL for somebody never fetched: the board says so, and draws no row for ever loading */
      const e1 = errors.length;
      await slow(C.page, /^GET .*\/v1\/fuelfr\/EQ/, -1);
      await C.page.evaluate(() => { FRS.list.push('EQEQEQEQ'); frPull(); }); await settle(C.page); await C.page.unroute(WORKER + '/**'); unplant(e1);
      const nf = await C.page.evaluate(() => ({ top: document.querySelector('#frBoard .fr-top').textContent, skel: document.querySelectorAll('#frBoard .is-skel').length, busy: document.getElementById('frBoard').getAttribute('aria-busy') }));
      ok('a friend who could not be reached leaves no loading row behind, and the board says it could not reach the server', nf.skel === 0 && !nf.busy && /Could not reach/.test(nf.top), nf);
      {
        /* REPORTING A PERSON: from their page, a reason, and they are off the
           reporter's board at once, and read as nobody to them from then on */
        await C.page.evaluate(() => { FRS.list = FRS.list.filter((c) => c !== 'EQEQEQEQ'); frSave(); fuRender(); }); await settle(C.page);
        await C.page.click('#frBoard .fr-row[data-k="BQBQBQBQ"]'); await settle(C.page);
        await C.page.click('#frMore'); await C.page.waitForTimeout(250); await C.page.click('#frReport'); await settle(C.page);
        const back = await C.page.getAttribute('#frRepSh .fu-hbk', 'aria-label').catch(() => null);
        const n0 = [...kv.keys()].filter((k) => k.startsWith('fuelrep:')).length;
        await C.page.click('#frRsn [data-r="spam"]'); await C.page.waitForTimeout(700);
        const rk = [...kv.keys()].filter((k) => k.startsWith('fuelrep:')).map((k) => JSON.parse(kv.get(k))).filter((r) => r.c === 'BQBQBQBQ');
        const st = await C.page.evaluate(async () => ({ rows: [...document.querySelectorAll('#frBoard .fr-row')].map((r) => r.dataset.k).join(), up: document.querySelectorAll('.fu-sheet.is-up').length, rd: (await frApi('GET', '/v1/fuelfr/BQBQBQBQ')).status, rdC: (await frApi('GET', '/v1/fuelfr/CQCQCQCQ')).status }));
        ok('Report on a friend\'s page, with a way back to it, sends who and why, and they are off the board at once and read as nobody from then on', back === 'Back' && rk.length === 1 && rk[0].w === 'n' && rk[0].r === 'spam' && rk[0].by === 'DQDQDQDQ' && rk[0].n === 'Bo' && n0 + 1 === [...kv.keys()].filter((k) => k.startsWith('fuelrep:')).length && st.rows === 'me,CQCQCQCQ' && st.up === 0 && st.rd === 404 && st.rdC === 200, { back, rk, st });
      }
      await C.c.close();

      /* YOUR LIFT FRIENDS: the card is known a round trip after the board
         is up, so it lands below it; and pressed, it adds once */
      kv.set('fuellc:XQXQXQXQ', 'BQBQBQBQ'); kv.set('fuellc:YQYQYQYQ', 'CQCQCQCQ');
      const D = await frc({ on: true, code: 'GQGQGQGQ', key: FK, name: 'Me', list: [], cache: {} }, Object.assign({}, seed, { lift: { code: 'LQLQLQLQ', days: {}, fr: ['XQXQXQXQ', 'YQYQYQYQ'], at: Date.now() } }));
      await D.page.evaluate(() => frPush(true));
      await slow(D.page, /fuellc|GET .*fuelfr\/[BC]Q/, 1000);
      /* measured against the pane, which rises 3px as the tab comes up: the
         claim is that nothing on it moves for the card, not that the screen
         stands still while it arrives */
      const L3 = frLog(D.page, 1500, () => () => { const b = document.getElementById('frBoard'), l = document.getElementById('frLift'), pt = document.getElementById('fuFr').getBoundingClientRect().top; return { b: b ? Math.round(b.getBoundingClientRect().top - pt) : null, bb: b ? Math.round(b.getBoundingClientRect().bottom - pt) : null, l: l ? Math.round(l.getBoundingClientRect().top - pt) : null }; });
      await D.page.click('.fu-bar [data-v="fr"]'); const lf = (await L3).filter((x) => x.b !== null);
      const came = lf.filter((x) => x.l !== null);
      ok('the Solva friends card arrives below the board and the board never moves for it', came.length > 5 && lf.some((x) => x.l === null) && new Set(lf.map((x) => x.b)).size === 1 && came.every((x) => x.l >= x.bb), { board: [...new Set(lf.map((x) => x.b))], first: came[0] });
      /* past ten minutes it asks again and goes on drawing the card meanwhile */
      const L4 = frLog(D.page, 1300, () => () => ({ l: !!document.getElementById('frLift') }));
      await D.page.evaluate(() => { frLiftAt = 0; fuRender(); });
      const gone = (await L4).filter((x) => !x.l).length;
      ok('checking the Solva friends again keeps the card up the whole time', gone === 0, gone);
      workerReq.length = 0; await pressMark(D.page, '#frLift');
      const rest = await D.page.evaluate(() => { const l = document.getElementById('frLift'), r = (e) => Math.round(e.getBoundingClientRect().height) + 'x' + Math.round(e.getBoundingClientRect().width); return r(l) + '|' + r(l.querySelector('small')) + '|' + r(l.querySelector('.fr-lift-n')); });
      const L5 = frLog(D.page, 2600, () => () => { const l = document.getElementById('frLift'), bd = document.getElementById('frBoard'), r = (e) => Math.round(e.getBoundingClientRect().height) + 'x' + Math.round(e.getBoundingClientRect().width), w = l && l.querySelector('.fr-lift-w');
        return { l: l ? (l.disabled ? 'dis' : 'en') + (l.querySelector('.fu-spin') ? '+spin' : '') + (w && getComputedStyle(w).visibility === 'hidden' ? '' : ' ' + l.querySelector('.fr-lift-n').textContent) : '-', name: l ? l.getAttribute('aria-label') : null, box: l ? r(l) + '|' + r(l.querySelector('small')) + '|' + r(l.querySelector('.fr-lift-n')) : null,
          bh: bd.getBoundingClientRect().height, lt: l ? l.getBoundingClientRect().top : null, nw: [...bd.querySelectorAll('.fr-row:not(.is-me)')].map((x) => x.dataset.k + ':' + Math.round(+getComputedStyle(x).opacity * 100)).join() }; });
      if (await D.page.$('#frLift')) await D.page.click('#frLift'); await D.page.waitForTimeout(1200); await D.page.evaluate(() => { const l = document.getElementById('frLift'); if (l) l.click(); });
      const run = (await L5).filter((x) => x.pr), during = run.filter((x) => x.l !== '-');
      await D.page.waitForTimeout(600); await D.page.unroute(WORKER + '/**');
      const gets = workerReq.filter((u) => /fuelfr\/[BC]Q[BC]Q[BC]Q[BC]Q(\?|$)/.test(u)).length, toast = await txt(D.page, '#fuToast');
      ok('Add your Solva friends is busy, a ring in the pill and named Adding, every frame of the run, even as each one lands', during.length > 30 && during.every((x) => x.l === 'dis+spin' && /^Adding/.test(x.name)) && run[run.length - 1].l === '-', { bad: during.filter((x) => !(x.l === 'dis+spin' && /^Adding/.test(x.name))).slice(0, 3), last: run[run.length - 1] });
      /* the busy pill is the word's box: 'Adding…' in it wrapped the caption
         and the card under the finger grew 17 px on the press */
      ok('and busy, the card, its caption and the pill are the size they were before the press, every frame', during.length > 30 && during.every((x) => x.box === rest), { rest, bad: [...new Set(during.map((x) => x.box))] });
      {
        /* the board's foot and the card under it move with the rows, and a
           friend who lands fades up rather than drawing over the row sliding off */
        const bs = run.slice(1).map((x, i) => Math.abs(x.bh - run[i].bh)), ls = run.filter((x) => x.lt !== null), lstep = ls.slice(1).map((x, i) => Math.abs(x.lt - ls[i].lt));
        const first = {}; run.forEach((x) => x.nw.split(',').filter(Boolean).forEach((q) => { const [k, o] = q.split(':'); if (!(k in first)) first[k] = +o; }));
        ok('a friend added from Solva grows the board over several frames and the Solva card under it goes with it, never a row in one frame', run[run.length - 1].bh - run[0].bh > 120 && Math.max(...bs) < 45 && bs.filter((d) => d > 0.5).length >= 6 && Math.max(0, ...lstep) < 45, { grew: run[run.length - 1].bh - run[0].bh, step: Math.max(...bs), lstep: Math.max(0, ...lstep) });
        ok('and each friend\'s row arrives faded out, not at full strength over the row sliding away', Object.keys(first).length === 2 && Object.values(first).every((o) => o < 20), first);
      }
      ok('a second press mid-run adds nobody twice, and the toast counts the whole run', gets === 2 && /Added 2 friends from Solva/.test(toast) && (await D.page.evaluate(() => FRS.list.length)) === 2, { gets, toast });
      await D.c.close();
    }
  }

  /* ── THE MONTH LIGHTS UP: a day you tracked glows behind its date, and arriving at the
     month lights them one after another. Which days are on target is stubbed
     for the rule under it: the arithmetic of that is tested above. ── */
  {
    console.log('\n  lit days');
    const { c, page } = await ctx({ v: 1, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1 } });
    await page.evaluate(() => { const t = today(); window.__on = [0, 1, 2, 3, 5].map((n) => ymd(addDays(t, -n))); window.__real = { g: fuGlow, o: fuOnTarget }; window.__on.forEach((k, j) => { S.log[k] = { e: [{ id: 'lt' + j, m: 'b', fd: fuBaseFood(BASE[0]), sn: '100 g', sm: 1, q: 1 + j * 9, t: 1 }], w: [] }; }); fuSave(); });
    await page.click('.fu-bar [data-v="cal"]'); await page.waitForTimeout(150);
    const lit = await page.evaluate(() => ({ play: document.getElementById('fuGrid').classList.contains('is-play'), days: [...document.querySelectorAll('#fuGrid button.is-lit')].map((b) => { const f = getComputedStyle(b, '::before'); return [b.dataset.day, !b.querySelector('i, svg') && getComputedStyle(b, '::after').content === 'none' && f.boxShadow === 'none' && f.borderRadius === '50%' && /^radial-gradient/.test(f.backgroundImage), f.animationName, f.animationDelay]; }) }));
    const want = await page.evaluate(() => window.__on.filter((k) => k.slice(0, 7) === tk().slice(0, 7)).length);
    ok('a day you tracked glows behind its date and has nothing else on it: no bar, no dot, no ring', lit.days.length === want && want > 0 && lit.days.every((d) => d[1]), lit);
    const delays = lit.days.map((d) => parseFloat(d[3]));
    ok('arriving at the month lights the days one after another', lit.play && lit.days.every((d) => d[2] === 'fu-dayin') && delays.every((v, i) => i === 0 || v > delays[i - 1]), { delays });
    await page.evaluate(() => fuRender()); await page.waitForTimeout(100);
    const replay = await page.evaluate(() => document.getElementById('fuGrid').classList.contains('is-play'));
    ok('a repaint for anything else draws them already lit, with no second run', !replay);
    /* THE RULE: short of the target is unlit, reaching it up to 150 over is
       fully lit, and past that it fades, gone by 500 over. Planted on a
       target of 2,000 with what was eaten set directly. */
    const g = await page.evaluate(() => {
      window.fuGlow = window.__real.g; window.fuOnTarget = window.__real.o;
      const R = {}; const k = '2099-01-01';
      window.fuTarget = () => ({ k: 2000 }); const sum0 = window.fuSum;
      for (const e of [1800, 1960, 2000, 2150, 2325, 2500, 2700]) { S.log[k] = { e: [{ kk: e }], w: [] }; window.fuSum = (l) => (l[0] && l[0].kk ? { k: l[0].kk, p: 0, c: 0, f: 0 } : sum0(l)); R[e] = [+fuGlow(k).toFixed(2), fuOnTarget(k)]; }
      delete S.log[k]; window.fuSum = sum0; return R;
    });
    ok('short of target is unlit; reaching it to 150 over is fully lit and on target; past that it fades out by 500 over and is not on target', g[1800][0] === 0 && g[1960][0] === 1 && g[2000][0] === 1 && g[2150][0] === 1 && g[2150][1] && g[2325][0] === 0.5 && !g[2325][1] && g[2500][0] === 0 && g[2700][0] === 0, g);
    await c.close();
  }

  /* ── FRIENDS IS PUT AWAY: no tab, and nothing asked of the server, even
     for a phone that had it on */
  {
    console.log('\n  friends hidden');
    const { c, page } = await ctx({ v: 1, seen: true }, { frHide: true });
    const asked = [];
    page.on('request', (r) => { if (/\/v1\/fuelfr|\/v1\/fuelrep/.test(r.url())) asked.push(r.url()); });
    await page.evaluate(() => localStorage.setItem('fuel2.fr.v1', JSON.stringify({ on: true, code: 'ABCDEFGH', key: 'a'.repeat(32), name: 'Me', list: ['ZZZZZZZZ'] })));
    await page.reload(); await page.waitForTimeout(3000);
    const tabs = await page.$$eval('.fu-bar button[data-v]', (b) => b.map((x) => x.dataset.v).join());
    const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('fuel2.fr.v1')).on);
    ok('Friends is not in the tab bar, and a phone that had it on asks the server nothing', tabs === 'today,cal,prog,you' && asked.length === 0 && kept === true, { tabs, asked, kept });
    await c.close();
  }
  /* ── IN THE APP THE PHONE SCANS: Scan hands the camera to iOS's own
     barcode scanner, and what it answers is the page's to act on */
  {
    console.log('\n  native scanner');
    const { c, page } = await ctx({ v: 1, seen: true });
    await c.addInitScript(() => {
      window.__scanMode = 'code'; window.__scanCalls = 0; window.__looked = [];
      window.Capacitor = { isNativePlatform: () => true, Plugins: { FuelWidgets: {
        scanBarcode: async () => { window.__scanCalls++; await new Promise((r) => setTimeout(r, 150)); const m = window.__scanMode;
          if (m === 'none') throw new Error('unavailable'); return m === 'code' ? { code: '9300633812348' } : m === 'typed' ? { typed: true } : { cancelled: true }; },
        setSnapshot: async () => {}, caps: async () => ({ group: false }) } } };
    });
    await page.reload(); await page.waitForTimeout(500);
    await page.evaluate(() => { const o = window.fuLookup; window.fuLookup = function (code) { window.__looked.push(code); return new Promise(() => {}); }; window.__oLookup = o; });
    const open = async (mode) => { await page.evaluate((m) => { window.__scanMode = m; if (scanApi) scanApi.close(); fuScan('b'); }, mode); };
    await open('code'); await page.waitForTimeout(60);
    const up = await page.evaluate(() => { const o = document.querySelector('#fuScan'); return { native: !!o && o.classList.contains('is-native'), video: !!o && getComputedStyle(o.querySelector('video')).visibility }; });
    await page.waitForTimeout(300);
    const got = await page.evaluate(() => ({ calls: window.__scanCalls, looked: window.__looked.slice(), busy: !!document.querySelector('#fuScan.is-busy'), native: !!document.querySelector('#fuScan.is-native') }));
    ok('Scan opens the phone\'s own scanner, the page\'s camera hidden under it', up.native && up.video === 'hidden', up);
    ok('a code it reads is looked up, with the scanner saying Scanning', got.calls === 1 && got.looked.join() === '9300633812348' && got.busy && !got.native, got);
    await open('typed'); await page.waitForTimeout(400);
    const ty = await page.evaluate(() => ({ up: !!document.querySelector('#fuScan'), native: !!document.querySelector('#fuScan.is-native'), focus: document.activeElement && document.activeElement.id, field: getComputedStyle(document.querySelector('#fuScan .fu-scan-ft')).visibility }));
    ok('Type number lands on the number field, shown and focused', ty.up && !ty.native && ty.focus === 'fuScanIn' && ty.field === 'visible', ty);
    await open('cancel'); await page.waitForTimeout(400);
    ok('Cancel closes the scanner', await page.locator('#fuScan').count() === 0);
    await open('none'); await page.waitForTimeout(500);
    const fb = await page.evaluate(() => ({ up: !!document.querySelector('#fuScan'), native: !!document.querySelector('#fuScan.is-native'), msg: document.querySelector('.fu-scan-msg').textContent }));
    ok('a phone without that scanner falls back to the page\'s own camera', fb.up && !fb.native && /camera|Scanning|^$/.test(fb.msg), fb);
    await c.close();
  }
  /* ── A SCANNED PRODUCT ASKS WHETHER IT IS ACCURATE. Yes keeps it in
     your foods, shares an Open Food Facts one, and is never asked again; No says what is wrong, and each answer opens Enter
     macros on its figures with that box ready. The fix is what the next
     scan of that barcode finds, before the database, and logs nothing */
  {
    console.log('\n  is this food accurate');
    const { c, page } = await ctx({ v: 1, seen: true });
    const bar = () => page.evaluate(() => fuFoodSheet(fuCleanFood({ id: 'off1', n: 'white rocky road', br: 'fibre boost', bc: '9348876000123', per: { g: 100, p: 33.5, c: 41.7, f: 9.2 }, sv: [{ n: '1 bar · 60 g', m: 0.6 }], src: 'off' }), { meal: 'b', day: fuDay }));
    await bar(); await page.waitForTimeout(400);
    ok('a scanned product asks Is this food accurate, with No and Yes', await page.evaluate(() => /Is this food accurate\?/.test(fuTrue.textContent) && !!document.querySelector('#fuTrueNo') && fuTrueYes.getAttribute('aria-pressed') === 'false'));
    const row = await page.evaluate(() => { const r = fuTrue.getBoundingClientRect(), b = fuTrueYes.getBoundingClientRect(), cs = getComputedStyle(fuTrue); return { h: r.height, bg: cs.backgroundColor, bh: b.height, hit: document.elementFromPoint(b.left + b.width / 2, b.top - 6) === fuTrueYes }; });
    ok('it is one small line under the brand, not a card, and Yes is still a 44px press', row.h <= 32 && /rgba\(0, 0, 0, 0\)|transparent/.test(row.bg) && row.bh <= 30 && row.hit, row);
    await page.click('#fuTrueYes'); await page.waitForTimeout(600);
    const y = await page.evaluate(async () => { const m = S.mine.filter((x) => x.bc === '9348876000123')[0]; return { row: !!document.getElementById('fuTrue'), ok: S.okbc.slice(), src: m && m.src, n: m && m.n, c: m && m.per.c, first: !!m && S.mine.concat(S.recent).filter((x) => x.bc === '9348876000123')[0] === m, shared: await fetch(FR_URL + '/v1/food/9348876000123').then((r) => r.ok ? r.json() : null) }; });
    ok('Yes settles it: the question goes, and the barcode is remembered', !y.row && y.ok.join() === '9348876000123', y);
    ok('Yes keeps the product in your foods, found first on the next scan', y.src === 'mine' && y.first && y.n === 'white rocky road' && y.c === 41.7, y);
    ok('Yes on an Open Food Facts product adds it to Fuel\'s database', !!y.shared && y.shared.n === 'white rocky road' && y.shared.per && y.shared.per.c === 41.7, y.shared);
    await page.evaluate(() => fuCloseAll()); await page.waitForTimeout(400);
    await bar(); await page.waitForTimeout(400);
    ok('that product is never asked again', await page.locator('#fuTrue').count() === 0);
    const fsy = await page.evaluate(async () => { fuCloseAll(); fuFoodSheet(fuCleanFood({ id: 'fs77', n: 'fs bar', bc: '9348876000147', per: { g: 100, p: 10, c: 50, f: 10 }, sv: [{ n: '1 g', m: 0.01 }], src: 'off' }), { meal: 'b', day: fuDay }); await new Promise((r) => setTimeout(r, 350)); fuTrueYes.click(); await new Promise((r) => setTimeout(r, 500)); return { mine: S.mine.some((x) => x.bc === '9348876000147'), q: localStorage.getItem('fuel2.fq.v1') || '', shared: await fetch(FR_URL + '/v1/food/9348876000147').then((r) => r.status) }; });
    ok('Yes on a FatSecret product keeps it in your foods but never shares it', fsy.mine && fsy.shared === 404 && fsy.q.indexOf('9348876000147') < 0, fsy);
    const mi = await page.evaluate(() => { fuCloseAll(); fuFoodSheet(fuCleanFood({ id: 'm9', n: 'my label', bc: '9348876000154', per: { g: 100, p: 10, c: 50, f: 10 }, sv: [{ n: '1 g', m: 0.01 }], src: 'mine' }), { meal: 'b', day: fuDay }); return new Promise((r) => setTimeout(() => r(document.querySelectorAll('#fuTrue').length), 300)); });
    ok('a food that is already yours is not asked', mi === 0, mi);
    await page.evaluate(() => { fuCloseAll(); S.okbc = []; S.mine = S.mine.filter((x) => x.bc !== '9348876000123'); fuSave(); }); await page.waitForTimeout(400);
    await bar(); await page.waitForTimeout(400);
    await page.click('#fuTrueNo'); await page.waitForTimeout(250);
    const mn = await page.evaluate(() => [...document.querySelectorAll('#fuTrueMenu .fu-popi')].map((x) => x.textContent));
    ok('No asks what is wrong: macros, name or serving size', mn.join('|') === 'Macros|Name|Serving size', mn);
    await page.click('#fuTrueMac'); await page.waitForTimeout(450);
    const pre = await page.evaluate(() => ({ t: document.querySelector('#fuOwn h2').textContent, p: fuOwnp.value, c: fuOwnc.value, f: fuOwnf.value, w: fuOwnW.value, n: fuOwnN.value, at: document.activeElement && document.activeElement.id, go: fuOwnGo.textContent, ok: S.okbc.length, share: (document.getElementById('fuOwnShare') ? 'true' : 'none') }));
    ok('a fix of a product that was found does not offer to add it to the database', await page.locator('#fuOwnShare').count() === 0);
    ok('Wrong macros opens Fix this food on that serving, the caret in Protein, Yes taken back', pre.t === 'Fix this food' && pre.p === '20.1' && pre.c === '25' && pre.f === '5.5' && pre.w === '60' && pre.n === 'white rocky road' && pre.at === 'fuOwnp' && pre.go === 'Save fix' && pre.ok === 0 && pre.share === 'none', pre);
    await page.fill('#fuOwnc', '1.4'); await page.dispatchEvent('#fuOwnc', 'input');
    await page.click('#fuOwnGo'); await page.waitForTimeout(500);
    const back = await page.evaluate(() => ({ page: !!document.querySelector('#fuFoodBody'), name: fuFoodName.textContent, logged: fuDayW(fuDay).e.length }));
    ok('Save fix goes back to the food\'s page with nothing logged', back.page && back.name === 'white rocky road' && back.logged === 0, back);
    const after = await page.evaluate(async () => { const r = await fuLookup('9348876000123'); return { src: r.fd && r.fd.src, c: r.fd && Math.round(r.fd.per.c * 0.6 * 10) / 10 }; });
    ok('the next scan of that barcode finds the fixed figures', after.src === 'mine' && after.c === 1.4, after);
    await page.evaluate(() => fuCloseAll()); await page.waitForTimeout(400);
    await bar(); await page.waitForTimeout(400);
    await page.click('#fuTrueNo'); await page.waitForTimeout(250); await page.click('#fuTrueSv'); await page.waitForTimeout(450);
    ok('Wrong serving size puts the caret in Serving weight', await page.evaluate(() => document.activeElement && document.activeElement.id === 'fuOwnW'));
    await page.evaluate(() => fuCloseAll()); await page.waitForTimeout(400);
    const none = await page.evaluate(() => { fuFoodSheet(fuCleanFood({ id: 'x1', n: 'Banana', per: { g: 100, p: 1, c: 23, f: 0.3 }, sv: [{ n: '1 g', m: 0.01 }] }), { meal: 'b', day: fuDay }); return new Promise((r) => setTimeout(() => r(document.querySelectorAll('#fuTrue').length), 300)); });
    ok('a food with no barcode does not ask', none === 0, none);
    await c.close();
  }
  /* ── WRONG? THE CAMERA ON THE PRODUCT'S OWN PAGE: one press reads the
     label, a reading that checks out is saved as that barcode's food, and
     the next scan finds it before any database. One that does not add up
     stays open to be looked at. The website has no reader, so no icon */
  {
    console.log('\n  wrong? scan the label');
    const L = (rows) => rows.map((t, i) => ({ t, x: 0.1, y: 0.05 + i * 0.05, w: 0.85, h: 0.03 }));
    const GOOD = L(['NUTRITION INFORMATION', 'Serving size: 60g', 'Per Serve Per 100g', 'Energy 672kJ 1120kJ', 'Protein 20.1g 33.5g', 'Fat, total 5.5g 9.2g', 'Carbohydrate 8.0g 13.3g']);
    const BAD = L(['NUTRITION INFORMATION', 'Serving size: 60g', 'Per Serve Per 100g', 'Energy 672kJ 1120kJ', 'Protein 20.1g 33.5g', 'Fat, total 25.0g 41.7g', 'Carbohydrate 8.0g 13.3g']);
    const FD = { id: 'off2', n: 'white rocky road', br: 'fibre boost', bc: '9348876000130', per: { g: 100, p: 33.5, c: 41.7, f: 9.2 }, sv: [{ n: '1 bar · 60 g', m: 0.6 }], src: 'off' };
    const web = await ctx({ v: 1, seen: true });
    await web.page.evaluate((FD) => fuFoodSheet(fuCleanFood(FD), { meal: 'b', day: fuDay }), FD); await web.page.waitForTimeout(400);
    ok('the website has no label reader, so the product page has no camera', (await web.page.$('#fuTrueCam')) === null);
    await web.c.close();
    const { c, page } = await ctx({ v: 1, seen: true });
    await c.addInitScript(() => { window.__scans = 0; window.Capacitor = { isNativePlatform: () => true, Plugins: { FuelWidgets: { readText: async () => ({ lines: [] }), scanLabel: async () => { window.__scans++; return { lines: window.__LINES }; }, setSnapshot: async () => {}, caps: async () => ({ group: false }) } } }; });
    await page.reload(); await page.waitForTimeout(400);
    const open = () => page.evaluate((FD) => { fuCloseAll(); fuFoodSheet(fuCleanFood(FD), { meal: 'b', day: fuDay }); }, FD);
    await page.evaluate((GOOD) => { window.__LINES = GOOD; }, GOOD);
    await open(); await page.waitForTimeout(450);
    const ic = await page.evaluate(() => { const b = document.getElementById('fuTrueCam'), r = fuTrue.getBoundingClientRect(); return b && { svg: !!b.querySelector('svg'), txt: b.textContent.trim(), lab: b.getAttribute('aria-label'), h: r.height, order: [...fuTrue.querySelectorAll('button')].map((x) => x.id).join() }; });
    ok('a scanned product carries a camera icon, no words, named for what it does, before No and Yes', ic && ic.svg && ic.txt === '' && /scan the label/i.test(ic.lab) && ic.order === 'fuTrueCam,fuTrueNo,fuTrueYes' && ic.h <= 32, ic);
    await page.click('#fuTrueCam', { timeout: 4000 }).catch(() => {}); await page.waitForTimeout(1200);
    const g = await page.evaluate(() => { const r = { fd: S.mine.filter((x) => x.bc === '9348876000130')[0] }; return { scans: window.__scans, page: !!document.querySelector('#fuFoodBody'), name: document.getElementById('fuFoodName') && fuFoodName.textContent, logged: fuDayW(fuDay).e.length, src: r.fd && r.fd.src, c: r.fd && Math.round(r.fd.per.c * 10) / 10, n: r.fd && r.fd.n, br: r.fd && r.fd.br, k: r.fd && r.fd.per.k && Math.round(r.fd.per.k), first: !!r.fd && S.mine.concat(S.recent).filter((x) => x.bc === '9348876000130')[0] === r.fd }; });
    ok('one press opens the label camera, and a reading that checks out saves itself and goes back to the product', g.scans === 1 && g.page && g.name === 'white rocky road' && g.logged === 0, g);
    ok('what the label said is now that barcode\'s food, found first on the next scan, name and brand kept', g.src === 'mine' && g.first && g.c === 13.3 && g.n === 'white rocky road' && g.br === 'fibre boost' && g.k === Math.round(1120 / 4.184), g);
    await page.evaluate((BAD) => { window.__LINES = BAD; window.__scans = 0; }, BAD);
    await page.evaluate((FD) => { fuCloseAll(); S.mine = S.mine.filter((x) => x.bc !== FD.bc); fuSave(); fuFoodSheet(fuCleanFood(FD), { meal: 'b', day: fuDay }); }, FD); await page.waitForTimeout(450);
    await page.click('#fuTrueCam', { timeout: 4000 }).catch(() => {}); await page.waitForTimeout(1200);
    const b2 = await page.evaluate(() => ({ scans: window.__scans, open: !!document.getElementById('fuOwnGo'), chk: (() => { const e = document.getElementById('fuOwnChk'); return !!e && !e.hidden && e.textContent; })(), f: document.getElementById('fuOwnf') && fuOwnf.value, saved: S.mine.some((x) => x.bc === '9348876000130') }));
    ok('a reading that does not add up is not saved: Fix this food stays open with the line saying why', b2.scans === 1 && b2.open && !!b2.chk && b2.f === '25' && !b2.saved, b2);
    await page.evaluate(() => { window.Capacitor.Plugins.FuelWidgets.scanLabel = async () => ({ cancelled: true }); }); await open(); await page.waitForTimeout(450);
    await page.click('#fuTrueCam', { timeout: 4000 }).catch(() => {}); await page.waitForTimeout(700);
    const cx = await page.evaluate(() => ({ open: !!document.getElementById('fuOwnGo'), c: document.getElementById('fuOwnc') && fuOwnc.value, saved: S.mine.some((x) => x.bc === '9348876000130') }));
    ok('cancelling the camera leaves the old figures to fix by hand and saves nothing', cx.open && cx.c === '25' && !cx.saved, cx);
    await c.close();
  }
  /* ── A PANEL'S SERVE IS FILLED FROM ITS OWN COLUMN, and a kJ gap its
     fibre explains says so rather than reading as a misread */
  {
    console.log('\n  label: serve column and fibre');
    const { c, page } = await ctx({ v: 1, seen: true });
    const r = await page.evaluate(() => { const t = ['NUTRITION INFORMATION', 'Serving size 60 g', 'Servings per package 1', 'Average quantity per serving Average quantity per 100 g', 'Energy 672 kJ (161 Cal) 1120 kJ (268 Cal)', 'Protein 20.1 g 33.6 g', 'Fat, total 5.5 g 9.1 g', '- saturated 1.6 g 2.7 g', 'Carbohydrate 1.4 g 2.3 g', '- sugars 1.2 g 1.9 g', 'Dietary fibre, total 24.1 g 40.2 g', 'Sodium 47 mg 78 mg'].join('\n');
      const o = fuPhotoParse(fuPhotoText(t)); return { p: o.p, c: o.c, f: o.f, w: o.w, fb: o.fb, said: fuPhotoSaid(o) }; });
    ok('a bar\'s serve is the panel\'s own serve column, not 100 g scaled down', r.p === 20.1 && r.c === 1.4 && r.f === 5.5 && r.w === 60, r);
    ok('and the kJ its fibre accounts for is put down to the fibre', r.fb === 24.1 && /the rest is 24\.1 g of fibre/.test(r.said) && !/its macros make/.test(r.said), r);
    await c.close();
  }
  /* ── A PRODUCT ONE PERSON ADDS, EVERY OTHER SCAN FINDS */
  {
    console.log('\n  shared products');
    const code = '9300000777776';
    const A = await ctx({ v: 1, seen: true, off: true });
    const miss = await A.page.evaluate((code) => fuLookup(code), code);
    ok('a barcode nobody has is still a miss', miss && miss.none === true, miss);
    await A.page.evaluate((code) => fuOwnSheet('b', fuDay, code, {}), code); await A.page.waitForTimeout(300);
    const said = await A.page.evaluate(() => ({ on: fuOwnShare.getAttribute('aria-checked'), t: fuOwnShareSaid.textContent }));
    ok('a product entered under a barcode is shared by default, and says what goes', said.on === 'true' && /Solva Food's server/.test(said.t) && /Nothing about you/.test(said.t), said);
    await A.page.fill('#fuOwnN', 'Pre workout'); await A.page.fill('#fuOwnp', '3'); await A.page.fill('#fuOwnc', '1.7'); await A.page.fill('#fuOwnf', '0'); await A.page.fill('#fuOwnW', '10');
    await A.page.dispatchEvent('#fuOwnp', 'input');
    await A.page.click('#fuOwnGo'); await A.page.waitForTimeout(500);
    await A.c.close();
    const B = await ctx({ v: 1, seen: true, off: true });
    const hit = await B.page.evaluate((code) => fuLookup(code), code);
    ok('somebody else\'s scan of that barcode finds it, figures and serving', hit && hit.fd && hit.fd.n === 'Pre workout' && hit.fd.per.g === 100 && Math.abs(hit.fd.per.p - 30) < 0.01 && /10 g/.test(hit.fd.sv[0].n), hit);
    const bad = await B.page.evaluate(async () => {
      const post = (code, b) => fetch(FR_URL + '/v1/food/' + code, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.status);
      const sv = [{ n: '1 serving', m: 1 }];
      return [await post('9300000777783', { n: 'shit bar', per: { g: 0, p: 1, c: 1, f: 1 }, sv }),
        await post('9300000777783', { n: 'Bar', per: { g: 100, p: 90, c: 90, f: 1 }, sv }),
        await post('12ab', { n: 'Bar', per: { g: 0, p: 1, c: 1, f: 1 }, sv })];
    });
    ok('the server refuses a bad name, impossible figures and a non-barcode', bad[0] === 400 && bad[1] === 400 && bad[2] === 404, bad);
    /* those refusals are the point, so their console lines are not faults */
    await B.page.waitForTimeout(100); for (let i = errors.length - 1; i >= 0; i--) if (/status of 400/.test(errors[i])) errors.splice(i, 1);
    await B.page.evaluate(() => fuOwnSheet('b', fuDay, '9300000777790', {})); await B.page.waitForTimeout(300);
    await B.page.click('#fuOwnShare'); await B.page.fill('#fuOwnN', 'Private'); await B.page.fill('#fuOwnp', '5'); await B.page.dispatchEvent('#fuOwnp', 'input');
    await B.page.click('#fuOwnGo'); await B.page.waitForTimeout(500);
    const priv = await B.page.evaluate(() => fetch(FR_URL + '/v1/food/9300000777790').then((r) => r.status));
    ok('turned off, nothing is shared', priv === 404, priv);
    await B.c.close();
  }
  /* ── FATSECRET, LAST: the worker's own conversion, then the app's fallback */
  {
    console.log('\n  fatsecret fallback');
    const fenv = { FS_ID: 'id', FS_SECRET: 'sec', SCHED: env.SCHED };
    const real = globalThis.fetch, asked = [];
    globalThis.fetch = async (u, o) => {
      u = String(u); asked.push(u);
      if (u.startsWith('https://oauth.fatsecret.com/')) return new Response(JSON.stringify({ access_token: 'tok', expires_in: 86400 }), { status: 200 });
      if (/barcode=9300000888883/.test(u)) return new Response(JSON.stringify({ food: { food_name: 'Pre workout', brand_name: 'Dialed', servings: { serving: [{ serving_description: '1 scoop', metric_serving_amount: '10.000', metric_serving_unit: 'g', protein: '3', carbohydrate: '1.7', fat: '0' }] } } }), { status: 200 });
      return new Response(JSON.stringify({ error: { code: 211, message: 'No food item detected' } }), { status: 200 });
    };
    let wr;
    try {
      const get = async (code) => { const r = await worker.fetch(new Request(WORKER + '/v1/fsbar/' + code, { headers: { Origin: 'capacitor://localhost' } }), fenv); return [r.status, r.status === 200 ? await r.json() : null]; };
      const a = await get('9300000888883'), b = await get('9300000888883'), none = await get('9300000888890');
      const off = await worker.fetch(new Request(WORKER + '/v1/fsbar/9300000888883'), { SCHED: env.SCHED });
      wr = { a, b, none: none[0], off: off.status, calls: asked.filter((u) => /server\.api/.test(u) && /888883/.test(u)).length, gtin: asked.some((u) => /barcode=9300000888883/.test(u)) };
    } finally { globalThis.fetch = real; }
    ok('a FatSecret serving in grams becomes per 100 g, with the scoop as its serving', wr.a[0] === 200 && wr.a[1].per.g === 100 && wr.a[1].per.p === 30 && wr.a[1].sv[0].n === '1 scoop · 10 g' && wr.a[1].br === 'Dialed', wr);
    ok('the answer is kept for a day, so a second scan does not ask again', wr.b[0] === 200 && wr.calls === 1, wr);
    ok('a FatSecret error is a miss, and with no keys the worker asks nobody', wr.none === 404 && wr.off === 404, wr);
    const { c, page } = await ctx({ v: 1, seen: true, off: true });
    await page.route(WORKER + '/v1/fsbar/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ n: 'Pre workout', br: 'Dialed', per: { g: 100, p: 30, c: 17, f: 0 }, sv: [{ n: '1 scoop · 10 g', m: 0.1 }] }) }));
    const hit = await page.evaluate(() => fuLookup('9300000999992'));
    ok('a barcode nobody else has is found on FatSecret', hit && hit.fd && hit.fd.n === 'Pre workout' && hit.fd.id === 'fs9300000999992', hit);
    await page.evaluate((fd) => fuFoodSheet(fd, { meal: 'b', day: fuDay }), hit.fd); await page.waitForTimeout(300);
    ok('and its page says Powered by fatsecret', /Powered by fatsecret/.test(await page.locator('#fuFoodFs').textContent().catch(() => '')));
    await c.close();
  }
  /* ── ADD PRODUCTS: stocking the database, and a miss straight to the label */
  {
    console.log('\n  add products');
    const { c, page } = await ctx({ v: 1, seen: true, off: true });
    await page.click('.fu-bar [data-v="you"]'); await page.waitForTimeout(400);
    await page.click('#fuRowSeed'); await page.waitForTimeout(500);
    const pn0 = await page.evaluate(() => ({ list: !!document.getElementById('fuPanList'), said: (document.getElementById('fuPanEmpty') || {}).textContent, go: (document.getElementById('fuPanGo') || {}).textContent }));
    ok('Products on You is a page of its own, and with none added it says what to do', !pn0.list && /kitchen/.test(pn0.said) && pn0.go === 'Scan my pantry', pn0);
    await page.click('#fuPanGo'); await page.waitForTimeout(700);
    ok('its button is the scanner, named for the job', await page.evaluate(() => (document.querySelector('#fuScan h2') || {}).textContent === 'Scan my pantry' && !document.querySelector('.fu-scan-ok') && !document.querySelector('.fu-sheet')));
    await page.fill('#fuScanIn', '9300000555557'); await page.press('#fuScanIn', 'Enter'); await page.waitForTimeout(1200);
    const sd = await page.evaluate(() => ({ up: !!document.getElementById('fuPanCard'), scan: !!document.getElementById('fuScan'), go: (document.getElementById('fuPanSave') || {}).textContent, tell: (document.getElementById('fuPanTell') || {}).textContent || '', lab: !!document.getElementById('fuPanLabel'), un: document.getElementById('fuPanEU').textContent }));
    ok('a product nobody has is a small card, saying the first time what goes, and no camera the website has not got', sd.up && !sd.scan && sd.go === 'Save and scan next' && /barcode, name and numbers/.test(sd.tell) && /Nothing about you/.test(sd.tell) && !sd.lab && sd.un === 'kcal', sd);
    const pset = async (o) => { for (const k in o) { await page.fill('#fuPan' + k, o[k]); await page.dispatchEvent('#fuPan' + k, 'change'); } };
    await pset({ p: '20', c: '30', f: '10' }); await page.click('#fuPanSave'); await page.waitForTimeout(300);
    ok('it will not add a product with no name', await page.evaluate(() => !!document.getElementById('fuPanCard') && S.pan.length === 0 && document.activeElement.id === 'fuPanN'));
    await page.fill('#fuPanN', 'Seeded bar'); await pset({ E: '700' });
    const chk = await page.evaluate(() => ({ said: document.getElementById('fuPanSaid').textContent, on: [...document.querySelectorAll('.fu-png [data-chk] input')].map((x) => x.id), dis: document.getElementById('fuPanSave').disabled }));
    ok('an energy the macros do not make is pointed at and never refused', /292 kcal/.test(chk.said) && chk.on.join() === 'fuPanE' && !chk.dis, chk);
    await pset({ p: '140' });
    ok('more than 100 g in 100 g is refused where it stands', await page.evaluate(() => document.getElementById('fuPanSave').disabled && document.getElementById('fuPanp').getAttribute('aria-invalid') === 'true'));
    await pset({ p: '20', E: '290' }); await page.click('#fuPanEU'); const kj = await page.inputValue('#fuPanE'); await page.click('#fuPanEU');
    ok('the unit is a press, and it keeps the digits typed', kj === '290' && await page.inputValue('#fuPanE') === '290' && await page.textContent('#fuPanEU') === 'kcal', kj);
    await page.evaluate(() => { const g = document.getElementById('fuPanSave'); g.click(); g.click(); }); await page.waitForTimeout(1000);
    const after = await page.evaluate(async () => ({ day: (fuDayW(fuDay).e || []).length, mine: S.mine.length, pan: S.pan, sheets: document.querySelectorAll('.fu-sheet').length, shared: await fetch(FR_URL + '/v1/food/9300000555557').then((r) => r.ok ? r.json() : null), said: (document.querySelector('.fu-scan-ok') || {}).textContent, title: (document.querySelector('#fuScan h2') || {}).textContent }));
    ok('it goes to the database, not your day or your foods, and the scanner is back saying so', after.shared && after.shared.n === 'Seeded bar' && after.shared.per.k === 290 && after.day === 0 && after.mine === 0 && after.pan.length === 1 && after.sheets === 0 && /Seeded bar saved/.test(after.said) && /1$/.test(after.title), after);
    await page.fill('#fuScanIn', '9300000555557'); await page.press('#fuScanIn', 'Enter'); await page.waitForTimeout(1200);
    const again = await page.evaluate(() => ({ card: !!document.getElementById('fuPanCard'), said: (document.querySelector('#fuScan .fu-scan-ok') || {}).textContent }));
    ok('one you have added says so and the scanner stays', !again.card && /added Seeded bar/.test(again.said), again);
    await page.evaluate(() => fetch(FR_URL + '/v1/food/9300000555588', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ n: 'Somebody else\u2019s bar', per: { g: 100, p: 9, c: 9, f: 9 }, sv: [{ n: '100 g', m: 1 }] }) }));
    await page.fill('#fuScanIn', '9300000555588'); await page.press('#fuScanIn', 'Enter'); await page.waitForTimeout(1200);
    const had = await page.evaluate(() => ({ card: !!document.getElementById('fuPanCard'), n: S.pan.length, said: (document.querySelector('#fuScan .fu-scan-ok') || {}).textContent }));
    ok('one already there says so, is not counted as yours, and the scanner stays', !had.card && had.n === 1 && /already have Somebody/.test(had.said), had);
    await page.click('#fuScan .fu-x'); await page.waitForTimeout(600);
    const pn1 = await page.evaluate(() => ({ n: document.querySelector('.fu-pnb').textContent, row: document.querySelector('#fuPanList').textContent, go: document.getElementById('fuPanGo').textContent, tile: document.getElementById('fuRowSeed').textContent }));
    ok('back is the count and the list, the new one marked', pn1.n === '1product added by you' && /Seeded bar290 kcal per 100 gNew/.test(pn1.row) && pn1.go === 'Scan more' && /1 added/.test(pn1.tile), pn1);
    await page.click('#fuPanList button'); await page.waitForTimeout(600);
    const fx = await page.evaluate(() => ['N', 'E', 'p', 'c', 'f'].map((k) => document.getElementById('fuPan' + k).value).join('|') + '|' + document.getElementById('fuPanSave').textContent + '|' + !!document.getElementById('fuPanTell'));
    ok('a press opens it as it was sent, with nothing to agree to twice', fx === 'Seeded bar|290|20|30|10|Save|false', fx);
    await page.click('.fu-sheet .fu-hbk'); await page.waitForTimeout(600);
    ok('and its arrow goes back to the list', await page.evaluate(() => !!document.getElementById('fuPanList') && !document.getElementById('fuPanCard')));
    await page.click('#fuPanList button'); await page.waitForTimeout(600); await page.fill('#fuPanN', 'Seeded bar, choc'); await page.click('#fuPanSave'); await page.waitForTimeout(900);
    const fxd = await page.evaluate(async () => ({ n: S.pan.map((x) => x.n), srv: (await fetch(FR_URL + '/v1/food/9300000555557').then((r) => r.json())).n, list: document.querySelector('#fuPanList').textContent }));
    ok('fixed, it is one product still, here and for everybody', fxd.n.join() === 'Seeded bar, choc' && fxd.srv === 'Seeded bar, choc' && /choc/.test(fxd.list), fxd);
    const cl = await page.evaluate(() => { const a = fuClean({ v: 1, pan: [S.pan[0], { bc: 'x', n: 'Bad', p: 1, c: 1, f: 1 }, { bc: '9300000555557', n: '', p: 1, c: 1, f: 1 }, { bc: '9300000555557', n: 'Over', p: 400, c: 1, f: 1 }, null] }).pan; return { n: a.length, same: JSON.stringify(a[0]) === JSON.stringify(S.pan[0]) }; });
    ok('the list comes through a reload or a backup, a damaged one costing itself', cl.n === 1 && cl.same, cl);
    /* NO SIGNAL IS NOT A NEW PRODUCT, an answer refused is not either, and the scanner never goes in between */
    const scanIn = async (code) => { await page.fill('#fuScanIn', code); await page.press('#fuScanIn', 'Enter'); await page.waitForTimeout(700); };
    await page.evaluate(() => { fuCloseAll(); window.__f0 = window.fetch; window.__mode = 'off'; window.fetch = (u, o) => window.__mode === 'off' ? Promise.reject(new Error('offline')) : window.__mode === '503' && /openfoodfacts/.test(u) ? Promise.resolve(new Response('{}', { status: 503 })) : window.__f0(u, o); fuPanScan(); window.__sc = document.getElementById('fuScan'); }); await page.waitForTimeout(400);
    await scanIn('9300000555601');
    const ns = await page.evaluate(() => ({ card: !!document.getElementById('fuPanCard'), same: document.getElementById('fuScan') === window.__sc, said: document.querySelector('.fu-scan-msg').textContent, pill: !!document.querySelector('.fu-scan-ok'), go: (document.getElementById('fuScanAgain') || {}).textContent, num: document.getElementById('fuScanIn').value }));
    ok('with no signal it says so, keeps the scanner and the number, and opens no new product', !ns.card && ns.same && ns.said === 'No signal' && ns.go === 'Try again' && !ns.pill && ns.num === '9300000555601', ns);
    await page.evaluate(() => { window.__mode = '503'; }); await scanIn('9300000555601');
    ok('a database that is down is no answer either', await page.evaluate(() => !document.getElementById('fuPanCard') && /No signal/.test(document.querySelector('.fu-scan-msg').textContent)));
    await page.evaluate(() => { window.__mode = ''; document.getElementById('fuScanAgain').click(); }); await page.waitForTimeout(700);
    ok('Try again is one press, and the product opens once there is a signal', await page.evaluate(() => !!document.getElementById('fuPanCard') && !document.getElementById('fuScan')));
    await page.click('#fuPanC .fu-hbk'); await page.waitForTimeout(500); await page.evaluate(() => { fuCloseAll(); fuPanScan(); window.__sc = document.getElementById('fuScan'); }); await page.waitForTimeout(400); await scanIn('9300000555557');
    ok('one we have changes the line and the scanner is the same one, never gone in between', await page.evaluate(() => document.getElementById('fuScan') === window.__sc && /added Seeded bar/.test(document.querySelector('.fu-scan-ok').textContent) && document.getElementById('fuScanIn').value === ''));
    await page.evaluate(() => { const c = SUPS.find((x) => /^\d{13}$/.test(JSON.stringify(x).match(/\d{13}/) || '')); window.__sup = (JSON.stringify(c).match(/\d{13}/) || [])[0]; });
    const supc = await page.evaluate(() => window.__sup); await scanIn(supc);
    ok('a built-in supplement is one we have', await page.evaluate(() => !document.getElementById('fuPanCard') && /We already have/.test(document.querySelector('.fu-scan-ok').textContent)), supc);
    await scanIn('9300000555601');
    /* WHAT WAS TYPED IS ASKED ABOUT */
    await page.fill('#fuPanN', 'Milk'); await page.mouse.click(195, 20); await page.waitForTimeout(500);
    const lv = await page.evaluate(() => ({ ask: /Leave without saving/.test([...document.querySelectorAll('.fu-sheet')].pop().textContent), card: !!document.getElementById('fuPanCard') }));
    ok('a tap above a card with something typed asks before it goes', lv.ask && lv.card, lv);
    await page.evaluate(() => [...document.querySelectorAll('.fu-sheet button')].find((x) => x.textContent === 'Keep it').click()); await page.waitForTimeout(500);
    ok('kept, what was typed is still there', await page.inputValue('#fuPanN') === 'Milk');
    /* KJ TYPED IN A KCAL BOX is read as kJ, and never sent four times over */
    await pset({ E: '265', p: '3.4', c: '4.8', f: '3.4' });
    const kj2 = await page.evaluate(() => ({ v: document.getElementById('fuPanE').value, u: document.getElementById('fuPanEU').textContent, said: document.getElementById('fuPanSaid').textContent, chk: document.querySelectorAll('.fu-png [data-chk]').length }));
    ok('265 with milk\u2019s macros is kilojoules, and it says so', kj2.v === '265' && kj2.u === 'kJ' && /read as kJ/.test(kj2.said) && kj2.chk === 0, kj2);
    await page.click('#fuPanEU'); await page.click('#fuPanEU');
    /* TYPED IN ORDER, a right figure is never turned into the other unit on the way */
    const packs = [['baked beans', 89, 4.9, 11.6, 0.5], ['kidney beans', 98, 7.1, 11.9, 0.6], ['milk', 63, 3.4, 4.8, 3.4], ['cheddar', 403, 24.5, 0.5, 33.6], ['chia', 440, 20.4, 3.6, 31.4], ['olive oil', 822, 0, 0, 91.3], ['tuna', 109, 25, 0, 1], ['oats', 380, 11.9, 58.6, 8.5], ['yoghurt', 95, 4.6, 6.2, 5.8], ['whey', 390, 78, 6, 5.5], ['pickles', 12, 0.5, 1.5, 0.2], ['white bread', 240, 8.5, 45, 1.8], ['chips', 520, 6.5, 50, 32]];
    const wipe = () => page.evaluate(() => { fuCloseAll(); document.querySelectorAll('.fu-sheet, .fu-scrim').forEach((x) => x.remove()); }); await wipe();
    const pr = await page.evaluate((packs) => { const clr = () => { fuCloseAll(); document.querySelectorAll('.fu-sheet, .fu-scrim').forEach((x) => x.remove()); }; const S0 = (id, x) => { const n = document.getElementById(id); n.value = String(x); n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, bad = [];
      packs.forEach((k) => [['kcal', 1], ['kcal', 4.184], ['kJ', 1], ['kJ', 4.184]].forEach((m) => { clr(); S.un.e = m[0]; fuPanCard('9300000555601'); const raw = Math.round(k[1] * m[1]), want = m[1] === 1 ? 'kcal' : 'kJ', seen = []; S0('fuPanE', raw); [['p', 2], ['c', 3], ['f', 4]].forEach((x) => { S0('fuPan' + x[0], k[x[1]]); seen.push(document.getElementById('fuPanEU').textContent); });
        if (seen[2] !== want || (want === m[0] && seen.some((q) => q !== want))) bad.push(k[0] + ' ' + raw + ' in ' + m[0] + ': ' + seen); })); S.un.e = 'kcal'; clr(); return bad; }, packs);
    ok('thirteen packs in both units, typed in order in either box, all end in the unit they were', pr.length === 0, pr);
    await page.evaluate(() => { fuPanCard('9300000555601'); }); await page.waitForTimeout(400); await page.fill('#fuPanN', 'Milk'); await pset({ E: '265', p: '3.4', c: '4.8' }); await page.click('#fuPanSave'); await page.waitForTimeout(300);
    ok('a box left empty is asked for, never sent as nought', /Type its fat too/.test(await page.textContent('#fuToast')) && await page.locator('#fuPanCard').count() === 1);
    await pset({ f: '3.4' });
    await page.waitForTimeout(600); await page.click('#fuPanEU'); const e1 = await page.textContent('#fuPanEU'), e2 = await page.inputValue('#fuPanE'); await page.click('#fuPanEU');
    ok('pressing the unit keeps the digits typed', e1 === 'kcal' && e2 === '265' && await page.inputValue('#fuPanE') === '265' && await page.textContent('#fuPanEU') === 'kJ', { e1, e2 });
    /* and straight out of a box, a tap still counts */
    await page.click('#fuPanf'); await page.keyboard.type('3.4');
    /* A DRINK is per 100 ml */
    await page.click('#fuPanPer'); await page.click('#fuPanSave'); await page.waitForTimeout(900);
    const mlk = await page.evaluate(async () => ({ srv: await fetch(FR_URL + '/v1/food/9300000555601').then((r) => r.ok ? r.json() : null), l: S.pan[0], liq: fuIsL(fuCleanFood({ id: 'x', n: 'M', per: { g: 100, p: 3, c: 4, f: 3 }, sv: [{ n: '100 ml', m: 1 }] })) }));
    ok('a drink goes by 100 ml, at 63 kcal', mlk.srv && Math.round(mlk.srv.per.k) === 63 && mlk.srv.sv[0].n === '100 ml' && mlk.l.ml === 1 && mlk.liq, mlk);
    await scanIn('9300000555618'); await page.fill('#fuPanN', 'Cola, no sugar'); await pset({ E: '0', p: '0', c: '0', f: '0' }); await page.click('#fuPanSave'); await page.waitForTimeout(300);
    ok('one with nothing in it is told so, not asked for its protein', /No calories in it/.test(await page.textContent('#fuToast')));
    ok('a panel headed per 100 mL is read as a drink\u2019s', await page.evaluate(() => { const L = (r) => r.map((t, i) => ({ t, x: 0.1, y: 0.05 + i * 0.05, w: 0.85, h: 0.03 })); return fuLabelParse(L(['Serving size: 250 mL', 'Per Serve Per 100mL', 'Energy 663kJ 265kJ', 'Protein 8.5g 3.4g', 'Fat, total 8.5g 3.4g', 'Carbohydrate 12.0g 4.8g'])).ml === true && !fuLabelParse(L(['Serving size: 60g', 'Per Serve Per 100g', 'Energy 672kJ 1120kJ', 'Protein 20.1g 33.5g', 'Fat, total 5.5g 9.2g', 'Carbohydrate 8.0g 13.3g'])).ml; }));
    await page.evaluate(() => { window.fetch = window.__f0; });
    /* on the iPhone the label's camera opens by itself, fills the four, and the front follows for the name */
    await page.evaluate(() => { window.__lc = 0; window.__fr = 0; const mk = (t, y, x) => ({ t, x: x || 0.05, y, w: 0.2, h: 0.03 });
      window.__PL = [mk('NUTRITION INFORMATION', 0.05), mk('Per serve', 0.12, 0.45), mk('Per 100g', 0.12, 0.72), mk('Serving size: 25 g', 0.08), mk('Energy', 0.2), mk('650 kJ', 0.2, 0.45), mk('2600 kJ', 0.2, 0.72), mk('Protein', 0.26), mk('6.3 g', 0.26, 0.45), mk('25.0 g', 0.26, 0.72), mk('Fat, total', 0.32), mk('12.8 g', 0.32, 0.45), mk('51.0 g', 0.32, 0.72), mk('Carbohydrate', 0.38), mk('3.0 g', 0.38, 0.45), mk('12.0 g', 0.38, 0.72)];
      window.Capacitor = { isNativePlatform: () => true, Plugins: { FuelWidgets: { readText: async () => ({ lines: [] }), scanLabel: async () => { window.__lc++; return { lines: window.__PL }; }, setSnapshot: async () => {}, caps: async () => ({ group: false }) } } };
      const c0 = HTMLInputElement.prototype.click; HTMLInputElement.prototype.click = function () { if (this.id === 'fuPanFrontIn') { window.__fr++; return; } c0.call(this); };
      if (scanApi) scanApi.close(); fuCloseAll(); fuPanCard('9300000555595'); }); await page.waitForTimeout(1500);
    const lb = await page.evaluate(() => ({ cam: window.__lc, front: window.__fr, v: ['E', 'p', 'c', 'f'].map((k) => document.getElementById('fuPan' + k).value).join('|'), said: document.getElementById('fuPanSaid').textContent, chk: document.querySelectorAll('.fu-png [data-chk]').length }));
    ok('in the App Store app the label opens by itself, fills the four per 100 g, and the front is next for the name', lb.cam === 1 && lb.front === 1 && lb.v === '621|25|12|51' && /off the label/.test(lb.said) && lb.chk === 0, lb);
    await page.fill('#fuPanN', 'Label butter'); await page.click('#fuPanSave'); await page.waitForTimeout(900);
    const lbs = await page.evaluate(() => fetch(FR_URL + '/v1/food/9300000555595').then((r) => r.ok ? r.json() : null));
    ok('its serving goes with it, so it can be logged by the serve', lbs && lbs.sv.length === 2 && lbs.sv[0].m === 0.25 && /25 g/.test(lbs.sv[0].n), lbs);
    await page.evaluate(() => { delete window.Capacitor; });
    await page.evaluate(() => { if (scanApi) scanApi.close(); fuCloseAll(); }); await page.waitForTimeout(300);
    /* OPENS AND CLOSES CLEANLY, found by a check of its own: one question at a time with the card behind it out of
       reach, the page back under the scanner before it goes, a weight that cannot be never called saved, one camera at once */
    await page.evaluate(() => { S.pan = []; panNew = {}; fuPantry(); }); await page.waitForTimeout(900); await page.click('#fuPanGo'); await page.waitForTimeout(700);
    const watch = () => page.evaluate(() => { window.__w = []; const t0 = performance.now(); (function g() { const sc = document.querySelector('.fu-scan'), pg = document.querySelector('.fu-sheet'), bd = pg && pg.querySelector('.fu-sh-bd'); __w.push({ s: sc ? +getComputedStyle(sc).opacity : 0, p: pg ? pg.getBoundingClientRect().bottom <= innerHeight + 1 && +getComputedStyle(bd).opacity === 1 : false }); if (performance.now() - t0 < 600) requestAnimationFrame(g); })(); });
    const seen = () => page.evaluate(() => ({ n: __w.length, bare: __w.filter((x) => x.s < 1 && !x.p).length, going: __w.filter((x) => x.s > 0 && x.s < 1).length, left: document.querySelectorAll('.fu-scan').length }));
    await watch(); await page.click('#fuScan .fu-x'); await page.waitForTimeout(700); const bk = await seen();
    ok('back from the scanner the page is whole under it before it fades, never the screen behind', bk.n > 8 && bk.bare === 0 && bk.going > 0 && bk.left === 0 && await page.locator('#fuPan').count() === 1, bk);
    await page.evaluate(() => { document.getElementById('fuPanGo').click(); setTimeout(() => document.querySelector('#fuScan .fu-x').click(), 80); }); await page.waitForTimeout(800);
    ok('left before it had even covered the page, that page is still there, once', await page.evaluate(() => document.querySelectorAll('.fu-sheet').length === 1 && !!document.getElementById('fuPan') && !document.querySelector('.fu-scan')));
    await page.click('#fuPanGo'); await page.waitForTimeout(500); await watch(); await scanIn('9300000555625'); const cd = await seen();
    ok('and a new product is whole under it too, with no empty card first', cd.bare === 0 && cd.going > 0 && await page.locator('#fuPanC').count() === 1, cd);
    await page.fill('#fuPanN', 'Heavy spread'); await page.evaluate(() => { const x = document.querySelector('#fuPanC .fu-hbk'); x.click(); setTimeout(() => x.click(), 90); setTimeout(() => x.click(), 200); }); await page.waitForTimeout(600);
    const qs = await page.evaluate(() => { const n = document.getElementById('fuPanN').getBoundingClientRect(), t = document.elementFromPoint(n.x + 30, n.y + 8); return { up: [...document.querySelectorAll('.fu-sheet')].map((x) => x.id).join(), over: !!t && !t.closest('#fuPanC'), all: [40, innerHeight / 2, innerHeight - 30].every((y) => { const e = document.elementFromPoint(8, y); return !!e && e.classList.contains('fu-scrim'); }) }; });
    ok('asked about leaving twice over it is one question, and the page behind it is dimmed and cannot be pressed', qs.up === 'fuPanC,fuAskS' && qs.over && qs.all, qs);
    await page.click('#fuAskS .fu-btn:not(.is-log)'); await page.waitForTimeout(450);
    await pset({ E: '600', p: '24.7', c: '12.3', f: '99' }); await page.click('#fuPanSave'); await page.waitForTimeout(400);
    ok('136 g in 100 g is refused on the card, never saved and then taken back', await page.evaluate(() => !!document.getElementById('fuPanC') && !document.getElementById('fuScan') && S.pan.length === 0 && /more than 100 g/.test(document.getElementById('fuToast').textContent)));
    /* one the server will not have, for whatever reason: said in the scanner, not counted, and scanned again it opens to be fixed */
    await page.evaluate(() => { window.__sh = fuShareSend; fuShareSend = () => Promise.resolve('no'); }); await pset({ f: '51.1' }); await page.click('#fuPanSave'); await page.waitForTimeout(700);
    const rf = await page.evaluate(() => ({ said: (document.querySelector('.fu-scan-ok') || {}).textContent, h: document.querySelector('#fuScan h2').textContent, no: S.pan[0].no }));
    ok('one the server refuses is said in the scanner and not counted', /Heavy spread was not added/.test(rf.said) && rf.h === 'Scan my pantry' && rf.no === 1, rf);
    await scanIn('9300000555625');
    ok('and scanned again it opens to be put right', await page.evaluate(() => (document.querySelector('#fuPanC h2') || {}).textContent === 'Fix this product' && document.getElementById('fuPanN').value === 'Heavy spread'));
    await page.evaluate(() => { fuShareSend = window.__sh; fuCloseAll(); window.__lc = 0; window.Capacitor = { isNativePlatform: () => true, Plugins: { FuelWidgets: { readText: async () => ({ lines: [] }), scanLabel: () => { window.__lc++; return new Promise((r) => { window.__lr = r; }); }, setSnapshot: async () => {}, caps: async () => ({ group: false }) } } }; fuPanCard('9300000555625'); }); await page.waitForTimeout(150);
    await page.click('#fuPanLabel'); await page.waitForTimeout(500); const l1 = await page.evaluate(() => window.__lc); await page.waitForTimeout(700);
    const l2 = await page.textContent('#fuPanLabel'); await page.evaluate(() => window.__lr({ cancelled: true })); await page.waitForTimeout(80);
    ok('Scan label tapped as the card opens it by itself asks for one camera, and says Reading while the phone reads', l1 === 1 && /Reading/.test(l2) && await page.textContent('#fuPanLabel') === 'Scan label', { l1, l2 });
    await page.evaluate(() => { fuCloseAll(); fuOwnSheet('b'); }); await page.waitForTimeout(400); await page.click('#fuLabelGo'); await page.evaluate(() => { window.__fc = 0; document.getElementById('fuFrontIn').click = () => { window.__fc++; }; fuCloseAll(); window.__lr({ lines: window.__PL }); }); await page.waitForTimeout(900);
    ok('Enter macros left while its label is being read opens no camera and says nothing', await page.evaluate(() => window.__fc === 0 && !document.getElementById('fuToast').classList.contains('is-up') && !document.querySelector('.fu-sheet')));
    await page.evaluate(() => { delete window.Capacitor; if (scanApi) scanApi.close(); fuCloseAll(); }); await page.waitForTimeout(300);
    /* THE BRAND IS ITS OWN BOX, and a food entered with no barcode can scan
       one in, which is what puts it in the database at all */
    await page.evaluate(() => { window.__fuScan = fuScan; window.fuScan = (m, k, so) => { so.code('9300000555568'); }; fuOwnSheet('b'); }); await page.waitForTimeout(400);
    ok('Enter macros has a Brand box, and with no barcode, no database switch but a row to scan one', await page.locator('#fuOwnBr').count() === 1 && await page.locator('#fuOwnShare').count() === 0 && await page.locator('#fuOwnBc').count() === 1);
    await page.click('#fuOwnBc'); await page.waitForTimeout(300);
    ok('scanning one in brings the switch, on', await page.locator('#fuOwnShare').getAttribute('aria-checked').catch(() => '') === 'true');
    await page.fill('#fuOwnN', 'Pre workout'); await page.fill('#fuOwnBr', 'Brandco'); await page.fill('#fuOwnc', '2'); await page.dispatchEvent('#fuOwnc', 'input');
    await page.click('#fuOwnGo'); await page.waitForTimeout(900);
    const br = await page.evaluate(async () => ({ e: (fuDayW(fuDay).e || []).slice(-1)[0], shared: await fetch(FR_URL + '/v1/food/9300000555568').then((r) => r.ok ? r.json() : null), q: localStorage.getItem('fuel2.fq.v1') }));
    ok('it is logged with its brand, and reaches the database with it', br.e && br.e.fd.br === 'Brandco' && br.e.fd.bc === '9300000555568' && br.shared && br.shared.n === 'Pre workout' && br.shared.br === 'Brandco' && !br.q, br);
    /* A SHARE THAT FAILS WAITS AND GOES AGAIN */
    await page.evaluate(() => { window.__ff = window.fetch; window.fetch = (u, o) => (/\/v1\/food\//.test(u) && o && o.method === 'POST') ? Promise.reject(new Error('offline')) : window.__ff(u, o); fuCloseAll(); fuOwnSheet('b', fuDay, '9300000555575'); }); await page.waitForTimeout(400);
    await page.fill('#fuOwnN', 'Offline bar'); await page.fill('#fuOwnp', '9'); await page.dispatchEvent('#fuOwnp', 'input');
    await page.click('#fuOwnGo'); await page.waitForTimeout(700);
    const q1 = await page.evaluate(() => JSON.parse(localStorage.getItem('fuel2.fq.v1') || '[]').map((x) => x.c));
    ok('a product that could not reach the server is kept to send again', q1.length === 1 && q1[0] === '9300000555575', q1);
    await page.evaluate(() => { window.fetch = window.__ff; fuShareFlush(); }); await page.waitForTimeout(900);
    const q2 = await page.evaluate(async () => ({ q: localStorage.getItem('fuel2.fq.v1'), shared: await fetch(FR_URL + '/v1/food/9300000555575').then((r) => r.ok ? r.json() : null) }));
    ok('and goes once it can', !q2.q && q2.shared && q2.shared.n === 'Offline bar', q2);
    await page.evaluate(() => { window.fuScan = window.__fuScan; fuCloseAll(); }); await page.waitForTimeout(300);
    /* a miss with the document camera there says so and waits: typing leads, the photo is the other way in */
    await page.evaluate(() => { window.__lc = 0; window.Capacitor = { isNativePlatform: () => true, Plugins: { FuelWidgets: { readText: async () => ({ lines: [] }), scanLabel: async () => { window.__lc++; return { cancelled: true }; }, setSnapshot: async () => {}, caps: async () => ({ group: false }) } } }; fuGotCode('9300000444441', 'b', fuDay); });
    await page.waitForTimeout(900);
    const ms = await page.evaluate(() => ({ own: !!document.getElementById('fuOwn'), cam: window.__lc, h: (document.querySelector('#fuOwnMiss') || {}).textContent, label: !!document.querySelector('#fuLabelGo') }));
    ok('in the app a scan that finds nothing says Fuel does not have it over Enter macros, and no camera opens by itself', ms.own && ms.cam === 0 && /We don.t have this one yet/.test(ms.h || '') && ms.label, ms);
    await page.evaluate(() => { const b = document.getElementById('fuLabelGo'); if (b) b.click(); }); await page.waitForTimeout(700);
    const ml = await page.evaluate(() => ({ own: !!document.getElementById('fuOwn'), cam: window.__lc }));
    ok('and the photo is one press from there', ml.own && ml.cam === 1, ml);
    await c.close();
  }
  /* ── A SERVING IN PIECES: one piece, and the pack, as servings of their own */
  {
    console.log('\n  servings in pieces');
    const { c, page } = await ctx({ v: 1, seen: true });
    const r = await page.evaluate(() => {
      const mk = (ss, sq, pq) => fuOffFood({ code: '9300000000001', product_name: 'Wafer rolls', nutriments: { proteins_100g: 0, carbohydrates_100g: 60, fat_100g: 12 }, serving_size: ss, serving_quantity: sq, product_quantity: pq });
      const a = mk('3 pieces (18 g)', 18, 216), b = mk('60 g', 60, 60), d = mk('2 biscuits (25g)', 25, 250);
      const sh = fuFoodSheet(a, { meal: 'b' });
      const opts = [...document.querySelectorAll('#fuFoodBody select option')].map((o) => o.textContent);
      const pick = document.querySelector('#fuFoodBody select').value; sh.close();
      return { a: a.sv, b: b.sv, d: d.sv, opts, pick };
    });
    const pc = r.a.find((s) => /^1 piece /.test(s.n)), pk = r.a.find((s) => /^1 pack \(36 pieces\)$/.test(s.n));
    ok('three pieces in 18 g makes one piece 6 g', pc && Math.abs(pc.m - 0.06) < 1e-9, r.a);
    ok('and the 216 g pack is 36 pieces', pk && Math.abs(pk.m - 2.16) < 1e-9, r.a);
    ok('a serving in grams gets no piece, and a pack the size of one serve no pack', r.b.length === 2, r.b);
    ok('two biscuits make one biscuit', r.d.some((s) => s.n === '1 biscuit (12.5 g)'), r.d);
    ok('the options read as pieces, and the label serving is still the one picked', r.opts.includes('1 piece') && r.opts.includes('1 pack (36 pieces)') && r.opts[+r.pick] === '3 pieces', r);
    await c.close();
  }
  /* ── THE STREAK, CELEBRATED: a card once at each mark, in the rarity the
     run has reached, and the marks a friend's best run reached on their page */
  {
    console.log('\n  streak marks');
    const { c, page } = await ctx({ v: 1, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1 } });
    const plant = (n) => page.evaluate((n) => { S.log = {}; for (let i = 0; i < n; i++) S.log[ymd(addDays(today(), -i))] = { e: [{ id: 'k' + i, m: 'b', fd: fuBaseFood(BASE[0]), sn: '100 g', sm: 1, q: 1, t: 1 }], w: [] }; fuSave(); fuRender(); }, n);
    /* DAY BY DAY, a message and not a card: out of the streak beside Today, seven days ticked, the count up by one as today lands, and gone by itself */
    await page.evaluate(() => { window.__bz = []; window.Capacitor = { isNativePlatform: () => true, Plugins: { FuelWidgets: { tap: async (a) => { window.__bz.push(a.k); } } } }; });
    const pop = () => page.evaluate(() => { const o = document.querySelector('.fu-dbd'); if (!o) return null; const R = (e) => e.getBoundingClientRect(), r = R(o), t = R(o.querySelector('.fu-dbdt')), s = R(document.querySelector('#fuStk svg')); return { n: o.querySelector('.fu-dbdh b').textContent, say: o.querySelector('[role="status"]').textContent, w: o.querySelector('.fu-dbdw').textContent.trim(), on: [...o.querySelectorAll('.fu-dbdw u')].filter((u) => R(u).width > 30).length, l: Math.round(r.left), rt: Math.round(innerWidth - r.right), tail: Math.round(Math.abs((t.left + t.right) / 2 - (s.left + s.right) / 2)), under: r.top > s.bottom, dim: document.querySelectorAll('.fu-cel, .fu-scrim').length }; });
    await plant(31); const p0 = await pop(); await page.waitForTimeout(3000); const c1 = await pop(), bz = await page.evaluate(() => window.__bz.join());
    const week = await page.evaluate(() => [6, 5, 4, 3, 2, 1, 0].map((i) => DAYN[addDays(today(), -i).getDay()][0]).join(''));
    /* IT IS IN THE APP'S OWN LOOK, on request ("Make this match our theme the streak part"): the page's near black, a light in the app's colour, a white tick with a light behind it for each day, and nothing solid */
    const lk = await page.evaluate(() => { const o = document.querySelector('.fu-dbd'), cs = (q) => getComputedStyle(o.querySelector(q)), px = (c) => { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3); }, v = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), u = cs('.fu-dbdw u'), bg = px(getComputedStyle(o).backgroundColor); return { bg, sheet: px(v('--sheet')), lamp: o.querySelectorAll('.fu-lt').length, disc: /^rgba\(0, 0, 0, 0\)$/.test(u.backgroundColor) && /radial-gradient/.test(u.backgroundImage), tick: cs('.fu-dbdw svg').stroke, dots: [...o.querySelectorAll('.fu-dbdw s')].every((e) => +getComputedStyle(e).opacity < .01), flame: /radial-gradient/.test(cs('.fu-dbdo').backgroundImage), clear: o.querySelector('.fu-dbdh').getBoundingClientRect().bottom < o.querySelector('.fu-dbdw').getBoundingClientRect().top }; });
    ok('the streak message wears the app\'s look: near black, lit in its colour, lit ticks and no solid discs', lk.bg.join() === lk.sheet.join() && Math.max(...lk.bg) < 14 && lk.lamp === 1 && lk.disc && lk.tick === 'rgb(255, 255, 255)' && lk.dots && lk.flame && lk.clear, lk);
    await page.click('.fu-dbd'); await page.waitForTimeout(700);
    const shut = await page.locator('.fu-dbd, .fu-dbds').count();
    await page.evaluate(() => fuRender()); await page.waitForTimeout(500);
    const again = await page.locator('.fu-dbd').count();
    const tag = await page.evaluate(() => document.getElementById('fuStreak').dataset.rar);
    ok('a 31-day streak is a message out of the streak beside Today: 30 turns to 31 and all seven days tick, dimming nothing', !!p0 && p0.n === '30 days in a row' && p0.on === 0 && !!c1 && c1.n === '31 days in a row' && c1.on === 7 && c1.w === week && /^31 days in a row\. A full month/.test(c1.say) && c1.under && c1.tail <= 2 && c1.l >= 16 && c1.rt >= 16 && c1.dim === 0, { p0, c1, week });
    ok('each day that ticks is a light tap you feel, and today is the last and the strong one', bz === 'tick,tick,tick,tick,tick,tick,done', bz);
    ok('a tap sends it away with nothing left behind, and it does not come back for the same mark', shut === 0 && again === 0 && tag === undefined, { shut, again, tag });
    await plant(120); await page.waitForTimeout(1200); const c2 = await pop();
    await page.evaluate(() => fuGo('cal')); const off = await page.locator('.fu-dbd, .fu-dbds').count(); await page.evaluate(() => fuGo('today')); await page.waitForTimeout(300);
    ok('leaving Today takes it with you gone, never over the Calendar', !!c2 && off === 0, { c2, off });
    await page.evaluate(() => { document.body.style.minHeight = '3000px'; window.scrollTo(0, 700); localStorage.setItem('fuel2.cel.v1', '0'); fuCelebrateCheck(); }); await page.waitForTimeout(1200);
    const down = await page.evaluate(() => { const r = document.querySelector('.fu-dbd').getBoundingClientRect(), t = document.querySelector('.fu-dbdt'); const q = { y: scrollY, top: Math.round(r.top), foot: r.bottom < innerHeight, tail: getComputedStyle(t).display }; fuDbdGone(); document.body.style.minHeight = ''; window.scrollTo(0, 0); return q; });
    ok('scrolled down, it comes in at the top of what is on screen, not up where nobody is looking', down.y > 300 && down.top >= 8 && down.top < 80 && down.foot && down.tail === 'none', down);
    /* PRESSED, ITS CARD COMES UP, on request: the run in sand, the week, and three figures off the record. It writes no mark */
    const card = async (n) => { await page.evaluate(() => { fuDbdGone(); localStorage.setItem('fuel2.cel.v1', '9999'); }); await plant(n); const cel = await page.evaluate(() => localStorage.getItem('fuel2.cel.v1')); await page.click('#fuStk'); await page.waitForTimeout(700);
      const v = await page.evaluate(() => { const s = document.getElementById('fuStkS'), cv = s.querySelector('.fu-skn canvas'), g = cv.getContext('2d'), d = g.getImageData(0, 0, cv.width, cv.height).data; let ink = 0, x0 = 1e9, x1 = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) { ink++; const x = (i >> 2) % cv.width; if (x < x0) x0 = x; if (x > x1) x1 = x; }
        const t = today(), all = Object.keys(S.log).filter(fuLogged), m = tk().slice(0, 7);
        return { ups: stack.length, title: s.querySelector('h2').textContent, n: s.querySelector('.fu-skn').getAttribute('aria-label'), ink, off: Math.abs((x0 + x1) / 2 - cv.width / 2) / cv.width, say: s.querySelector('.fu-skt').textContent, wk: s.querySelectorAll('.fu-std > div').length, wkOn: [...s.querySelectorAll('.fu-std > div')].map((q) => q.classList.contains('is-on') ? 1 : 0).join(''), want: [0, 1, 2, 3, 4, 5, 6].map((i) => fuLogged(ymd(addDays(fuMonday(t), i))) ? 1 : 0).join(''),
          figs: [...s.querySelectorAll('.fu-mac > div')].map((q) => q.textContent).join('|'), wantF: [Math.max(fuStreak(), fuStreakBest()) + ' Best', all.filter((k) => k.slice(0, 7) === m).length + ' of ' + t.getDate() + 'This month', all.length + ' All time'].join('|'), lamp: s.querySelectorAll('.fu-lt').length, msg: document.querySelectorAll('.fu-dbd').length, cel: localStorage.getItem('fuel2.cel.v1') }; });
      await page.click('#fuStkS .fu-x'); await page.waitForTimeout(500); v.shut = await page.locator('#fuStkS').count(); v.same = v.cel === cel; return v; };
    const pr = {}; for (const n of [1, 16, 120]) pr[n] = await card(n);
    ok('the streak beside Today is pressed for its card: the run as a figure in sand, in the middle, said to a screen reader, and what it counts', [1, 16, 120].every((n) => pr[n].title === 'Your streak' && pr[n].n === String(n) && pr[n].ink > 300 && pr[n].off < .08 && pr[n].ups === 1) && pr[1].say === 'day tracked in a row' && pr[16].say === 'days tracked in a row', pr);
    ok('under it the week, and the best run, this month and all time, each worked out off the record', [1, 16, 120].every((n) => pr[n].wk === 7 && pr[n].wkOn === pr[n].want && pr[n].figs === pr[n].wantF), pr);
    ok('it is lit, it closes by its X, the message is not played with it, and pressing it writes no mark', [1, 16, 120].every((n) => pr[n].lamp === 1 && pr[n].shut === 0 && pr[n].msg === 0 && pr[n].same), pr);
    const area = await page.evaluate(() => { const e = document.getElementById('fuStk'), r = e.getBoundingClientRect(), x = r.left + r.width / 2, mine = (y) => { const h = document.elementFromPoint(x, y); return !!h && (h === e || e.contains(h)); }; let a = r.top + r.height / 2, z = a; while (a > 1 && mine(a - 1)) a--; while (mine(z + 1)) z++; const rob = [...document.querySelectorAll('.fu-dayhd button, #fuStreak button')].filter((q) => q !== e).filter((q) => { const R = q.getBoundingClientRect(); return [[.5, .5], [.1, .5], [.9, .5], [.5, .1]].some((v) => { const h = document.elementFromPoint(R.left + R.width * v[0], R.top + R.height * v[1]); return h === e || e.contains(h); }); }).length; return { tag: e.tagName, h: Math.round(z - a + 1), rob, label: e.getAttribute('aria-label') }; });
    await page.evaluate(() => { S.log = {}; const k = (n) => ymd(addDays(today(), -n)); [9, 8, 7].forEach((n) => { S.log[k(n)] = { e: [{ id: 'z' + n, m: 'b', fd: fuBaseFood(BASE[0]), sn: '100 g', sm: 1, q: 1, t: 1 }], w: [] }; }); fuSave(); fuRender(); });
    const none = await page.evaluate(() => { const e = document.getElementById('fuStk'); return e && { tag: e.tagName, t: e.textContent }; });
    ok('it is a real button 44 high that takes no press from the dates or the arrows, and with no streak it is not one', area.tag === 'BUTTON' && area.h >= 44 && area.rob === 0 && area.label === '120-day streak' && !!none && none.tag === 'SPAN' && /^Best 3/.test(none.t), { area, none });
    await plant(120); await page.evaluate(() => fuDbdGone());
    /* the light behind a tick is the app's colour, and a white tick reads on all seven of them */
    const cols = await page.evaluate(() => { const px = (c) => { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3); }, L = (c) => { const v = c.map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
      const o = ['gold', 'violet', 'graphite', 'green', 'teal', 'pink', 'ember'].map((k) => { fuIcoSet(k); const c = px(getComputedStyle(document.documentElement).getPropertyValue('--log').trim()); return [k, +(1.05 / (L(c.map((v) => 9 + (v - 9) * .78)) + .05)).toFixed(2), c.join()]; }); fuGo('today'); return o; });
    ok('the streak message is in the app\'s colour, and a white tick reads over its light in all seven', cols.every((x) => x[1] >= 3) && new Set(cols.map((x) => x[2])).size === 7, cols);
    /* THE CARD A FRIEND'S PAGE HOLDS UP is one plain colour with no foil: nothing turning or sliding, and each hundred readable on white */
    const plain = await page.evaluate(() => { fuCelebrate(100, { n: 120 }); const o = document.querySelector('.fu-cel'), all = [...o.querySelectorAll('*')], bg = all.flatMap((e) => ['', '::before', '::after'].map((q) => getComputedStyle(e, q || null).backgroundImage)); const lum= (c) => { const v = c.map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }; const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), px = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const tint = (m) => { const h = document.createElement('div'); h.className = 'fu-cel'; h.innerHTML = '<div class="fu-celc"><b>9</b></div>'; fuRarTag(h, m); document.body.appendChild(h); const c = px(getComputedStyle(h.querySelector('b')).color), k = px(getComputedStyle(h.querySelector('.fu-celc')).backgroundColor); h.remove(); const a = lum(c), b = lum(k); return { c: c.join(), r: (Math.max(a, b) + .05) / (Math.min(a, b) + .05) }; };
      return { conic: bg.filter((x) => /conic|linear/.test(x)).length, slide: o.getAnimations({ subtree: true }).map((a) => a.animationName).filter((n) => /myth$|mythx|sheen|twinkle|nebula|aurora/.test(n)), old: o.querySelectorAll('.fu-sheen, .fu-shine, .fu-glass').length, num: getComputedStyle(o.querySelector('b')).webkitTextFillColor, tints: [30, 45, 60, 75, 100, 200, 300, 400].map(tint) }; });
    ok('a hundred days is one plain colour with no foil: no rainbow, nothing turning or sliding, a colour for each hundred, and every number readable', !!plain && plain.conic === 0 && plain.slide.length === 0 && plain.old === 0 && !/, 0\)/.test(plain.num) && new Set(plain.tints.slice(4).map((x) => x.c)).size === 4 && plain.tints.every((x) => x.r >= 3), plain);
    await page.click('.fu-celx'); await page.waitForTimeout(400);
    const tier = await page.evaluate(() => document.getElementById('fuStreak').dataset.tier);
    ok('at 120 it is the hundred\'s message, with 120 on it, and Today\'s week stays the plain accent', c2 && /1(19|20) days/.test(c2.n) && /^120 days in a row\. Triple digits/.test(c2.say) && tier === undefined, { c2, tier });
    {
      /* TODAY'S STREAK CARD HAS NO LIGHT OF ITS OWN, at any run: the rim,
         glow and shimmer live on the celebration and a friend's card. The
         card is the accent and nothing else, so nothing on it animates */
      const st = await page.evaluate(() => { const c = document.getElementById('fuStreak'); return { anim: c.getAnimations({ subtree: true }).map((a) => a.animationName), shadow: getComputedStyle(c).boxShadow }; });
      ok('at a mythic run Today\'s week still has no animation and no glow', st.anim.length === 0 && st.shadow === 'none', st);
      /* THE STREAK STANDS AT THE END OF TODAY'S LINE: a flame and its number in white, said in
         full to a screen reader. On another day it is not drawn: the way back stands there */
      const stk = async () => page.evaluate(() => { const s = document.getElementById('fuStk'); if (!s) return null; const r = s.getBoundingClientRect(), h = document.querySelector('.fu-dayhd .fu-h1').getBoundingClientRect(), k = document.getElementById('fuSum').getBoundingClientRect();
        const pr = document.createElement('i'); pr.style.color = 'var(--ink)'; document.body.appendChild(pr); const li = getComputedStyle(pr).color; pr.remove(); const f = s.querySelector('svg');
        return { t: s.textContent, said: s.getAttribute('aria-label'), flame: s.querySelectorAll('svg').length, clear: r.left >= h.right + 8, end: Math.abs(r.right - k.right) < 1, level: Math.abs((r.top + r.bottom) / 2 - (h.top + h.bottom) / 2) < 6, col: !!f && getComputedStyle(f).color === li, anim: s.getAnimations({ subtree: true }).length, n: fuStreak(), sw: document.documentElement.scrollWidth }; });
      for (const w of [390, 320]) {
        await page.setViewportSize({ width: w, height: w === 320 ? 568 : 844 }); await settle(page);
        const q = await stk();
        ok('at ' + w + ' the streak is a flame and its number at the end of Today\'s line, level with the name, said in full, with nothing on it moving', !!q && q.t === String(q.n) && q.said === q.n + '-day streak' && q.flame === 1 && q.clear && q.end && q.level && q.col && q.anim === 0 && q.n >= 100 && q.sw <= w, q);
      }
      await dayBefore(page);
      const sY = await page.evaluate(() => ({ stk: !!document.getElementById('fuStk'), back: !!document.querySelector('.fu-dayhd .fu-back'), h1: document.querySelector('.fu-dayhd .fu-h1').textContent }));
      ok('another day has no streak beside its name: it is a fact about now, and that heading has a way back beside it', sY.stk === false && sY.back && /^Yesterday/.test(sY.h1), sY);
      await page.evaluate(() => { fuDay = tk(); fuRender(); }); await settle(page);
    }
    const marks = await page.evaluate(() => [14, 15, 44, 60, 99, 100, 349, 365, 401].map((n) => fuStreakMark(n) + ':' + ((fuRarity(fuStreakMark(n)) || {}).n || '')).join());
    /* ONE CARD ON YOUR PAGE: the profile sheet lists what you earned and the
       one pressed is what friends see; a mark not earned falls to the highest */
    await page.evaluate(() => { FRS.on = true; FRS.code = 'ABCDEFGH'; FRS.key = 'a'.repeat(32); FRS.name = 'Me'; frSave(); frNameSheet(); });
    await page.waitForTimeout(500);
    const picker = await page.locator('#frPlace').count();
    /* WHAT YOUR PAGE SHOWS is yours to pick: the year by default, or 30 days */
    const calY = await page.evaluate(() => ({ seg: document.querySelectorAll('#frNameSh .fr-yv button').length, mo: document.querySelectorAll('#frNameSh .fr-yrm i').length }));
    await page.click('#frNameSh .fr-yv [data-v="m"]'); await page.waitForTimeout(150);
    const calM = await page.evaluate(() => ({ sq: document.querySelectorAll('#frNameSh .fr-30 i:not(.x)').length, yr: document.querySelectorAll('#frNameSh .fr-yrm').length }));
    await page.click('#frNameGo'); await page.waitForTimeout(300);
    const yvSent = await page.evaluate(() => { const b = frBody(); const p = frMe(); p.me = 0; p.code = 'SAMSAMSA'; p.n = 'Sam'; p.yv = 'm'; p.w = frWeek(p.d); p.score = 0; p.logged = 0; frPage(p); const own = document.querySelectorAll('#frPage .fr-yv').length, sq = document.querySelectorAll('#frPage .fr-30 i:not(.x)').length; return { yv: b.yv, own, sq }; });
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    ok('your page shows the year or the last 30 days, your pick, kept as yv, and a friend sees it with no switch', calY.seg === 2 && calY.mo === 12 * 31 && calM.sq === 30 && calM.yr === 0 && yvSent.yv === 'm' && yvSent.own === 0 && yvSent.sq === 30, { calY, calM, yvSent });
    /* THE CARD IS THE STREAK YOU ARE ON: 349 reads 349, a Solar mythic, until 400 */
    const live = await page.evaluate(() => { const p = frMe(); p.me = 0; p.code = 'SAMSAMSA'; p.n = 'Sam'; p.st = 349; p.bs = 349; p.w = frWeek(p.d); p.score = 0; frPage(p); const cs = document.querySelectorAll('#frCard'), c = cs[cs.length - 1]; const r = { n: c && c.querySelector('b').textContent, r: c && c.querySelector('small').textContent }; return r; });
    /* PRESSED, IT COMES UP CLOSE, and a finger tilts it there. The phone's own
       tilt moves nothing anywhere: it cost a motion permission prompt for a
       shine, so nothing asks for one. iOS's requestPermission is planted to
       count the asking, since Chromium has none */
    await page.evaluate(() => { window.__motionAsk = 0; window.DeviceOrientationEvent = window.DeviceOrientationEvent || function () {}; DeviceOrientationEvent.requestPermission = () => { window.__motionAsk++; return Promise.resolve('granted'); }; });
    const still = await page.evaluate(() => { const cs = document.querySelectorAll('#frCard'), c = cs[cs.length - 1]; window.dispatchEvent(Object.assign(new Event('deviceorientation'), { beta: 40, gamma: 0 })); window.dispatchEvent(Object.assign(new Event('deviceorientation'), { beta: 40, gamma: 20 })); return c.style.getPropertyValue('--ry'); });
    await page.evaluate(() => { const cs = document.querySelectorAll('#frCard'); cs[cs.length - 1].click(); });
    await page.waitForTimeout(500);
    const zoom = await page.evaluate(() => new Promise((res) => {
      const o = document.querySelector('.fu-cel.is-view'); if (!o) return res(null);
      window.dispatchEvent(Object.assign(new Event('deviceorientation'), { beta: 40, gamma: 0 }));
      window.dispatchEvent(Object.assign(new Event('deviceorientation'), { beta: 40, gamma: 20 }));
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const cc = o.querySelector('.fu-celc'), phone = cc.style.getPropertyValue('--ry'), b = cc.getBoundingClientRect();
        cc.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: b.right - 4, clientY: b.top + b.height / 2 }));
        res({ n: o.querySelector('#fuCelN').textContent, go: !!o.querySelector('.fu-celgo'), x: !!o.querySelector('.fu-celx'), line: o.querySelector('.fu-celt').textContent, phone, ry: cc.style.getPropertyValue('--ry'), asked: window.__motionAsk });
      }));
    }));
    if (zoom) await page.click('.fu-celx');
    await page.waitForTimeout(400);
    ok('pressing the card brings it up close with the streak on it, and a finger tilts it there', zoom && zoom.n === '349' && zoom.go === false && zoom.x && zoom.line.length > 10 && parseFloat(zoom.ry) > 5, { zoom });
    ok('the phone\'s own tilt moves the card nowhere, and nothing asks for motion permission', !!zoom && zoom.asked === 0 && (zoom.phone === '' || parseFloat(zoom.phone) === 0) && (still === '' || parseFloat(still) === 0), { zoom, still });
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    await page.evaluate(() => { FRS.on = false; frSave(); });
    ok('no card to pick: the card is the streak you are on, in the colours of its hundred', picker === 0 && live.n === '349' && live.r === 'Mythic · Solar', { picker, live });
    /* THE YEAR AS PROOF: a bit a day, read back to the same days, and drawn */
    const yr = await page.evaluate(() => { const bits = frYearBits(), back = frYearDays(bits, Date.now()), want = Object.keys(S.log).filter((k) => fuLogged(k) && k >= ymd(addDays(today(), -370))).sort(); return { len: bits.length, same: JSON.stringify(Object.keys(back).sort()) === JSON.stringify(want), n: want.length, el: (function () { const me = frMe(); me.yv = 'y'; return frYearEl(me); })().querySelectorAll('.fr-yrm i.on').length }; });
    ok('a year of tracked days goes as 64 characters, comes back as the same days, and the grid lights each one', yr.len <= 72 && yr.same && yr.n === 120 && yr.el === 120, yr);
    ok('the marks run every 15 days to 75, then 100, every 50, a year, and the rarities climb with them, a mythic colourway each hundred days', marks === '0:,15:Common,30:Uncommon,60:Epic,75:Legendary,100:Mythic,300:Mythic · Solar,365:Mythic · Solar,400:Mythic · Cosmic', marks);
    await c.close();
  }

  /* ── THE STREAK CARD IS DECIDED WITH THE PAINT. It came up on a blind
     500 ms timer: Today was drawn, readable and pressable, and then the
     card came over it, or over the Calendar if that tab had been pressed
     in the half second. Every frame from the first is read: the first one
     with Today in it already holds the card. And asked with another tab
     up it does nothing, so it can never land on one */
  {
    console.log('\n  streak card, from the first frame');
    const c = await browser.newContext(PHONE), log = {}, d0 = new Date();
    await c.addInitScript(() => localStorage.setItem('fuel2.frshow.v1', '1'));
    for (let i = 0; i < 31; i++) { const d = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() - i), k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); log[k] = { e: [{ id: 'k' + i, m: 'b', fd: { n: 'Oats', per: { g: 100, p: 13, c: 60, f: 7 }, sv: [{ n: '100 g', m: 1 }] }, sn: '100 g', sm: 1, q: 1, t: 1 }], w: [] }; }
    await c.addInitScript(`(() => { localStorage.setItem('fuel2.asked.v1', '1'); if (!localStorage.getItem('fuel2.cel.v1')) localStorage.setItem('fuel2.cel.v1', '0'); if (!localStorage.getItem('${KEY}')) localStorage.setItem('${KEY}', ${JSON.stringify(JSON.stringify({ v: 1, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1 }, log }))}); })()`);
    await c.addInitScript(() => { window.__cf = []; (function f() { const t = document.querySelector('#fuToday'); window.__cf.push({ kids: t ? t.children.length : 0, cel: !!document.querySelector('.fu-dbd') }); if (window.__cf.length < 400) requestAnimationFrame(f); })(); });
    await c.route(WORKER + '/**', viaWorker);
    await c.route('**/foods-*.txt*', (r) => r.fulfill({ status: 200, contentType: 'text/plain', body: '' }));
    const page = await c.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(URL); await page.waitForTimeout(900);
    const cf = await page.evaluate(() => window.__cf), first = cf.findIndex((x) => x.kids > 0);
    ok('the streak card is there in the first frame Today is drawn in, not half a second after it', first >= 0 && cf[first].cel && cf.slice(first).every((x) => x.cel), { first, at: cf[first], late: cf.slice(first).filter((x) => !x.cel).length });
    await page.click('.fu-dbd'); await page.waitForTimeout(700);
    const away = await page.evaluate(() => { localStorage.setItem('fuel2.cel.v1', '0'); fuGo('cal'); fuCelebrateCheck(); const n = document.querySelectorAll('.fu-dbd').length; fuGo('today'); return { cal: n, today: document.querySelectorAll('.fu-dbd').length }; });
    ok('asked with the Calendar up it does nothing, and comes up on the next Today instead', away.cal === 0 && away.today === 1, away);
    await c.close();
  }

  /* ── THE COLOUR IS THE ICON'S, on request: no bar, no plain colours, and one left on the phone from the
     bar moves nothing. Kept across a reload, and type readable on it for every icon. DARK ONLY, whatever was picked before. */
  {
    console.log('\n  accent');
    const { c, page } = await ctx({ v: 1 });
    const logOf = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--log').trim());
    const start = await logOf();
    ok('it starts on Ember, as Solva does: nothing stored, and the ring is Solva\'s own Ember', /^#ff6b35$/.test(start) && await page.evaluate(() => localStorage.getItem('fuel2.icon.v1')) === null, start);
    await page.click('.fu-bar [data-v="you"]'); await settle(page);
    const said = await txt(page, '#fuRowLook');
    await page.click('#fuRowLook'); await settle(page);
    const only = await page.evaluate(() => { const b = document.querySelector('.fu-sheet .fu-sh-bd'); return { bar: b.querySelectorAll('input').length, plain: document.querySelectorAll('#fuNeu, #fuHue, .fu-accc').length, face: document.querySelectorAll('#fuModeC, .fu-gpk').length, all: b.querySelectorAll('button').length, radios: b.querySelectorAll('#fuIco button').length }; });
    ok('Appearance is the icons and nothing else: no light or dark, no bar and no plain colours', /Ember/.test(said) && only.bar === 0 && only.plain === 0 && only.face === 0 && only.radios === 7 && only.all === 7, [said, only]);
    /* somebody who had a blue off the bar, or a black, is in their icon's colour now, and what they had is not thrown away */
    const left = await page.evaluate(() => { const o = {}; ['215', 'black', ''].forEach((v) => { localStorage.setItem('fuel2.accent.v1', v); window.fuAccPaint(); o[v || 'cream'] = getComputedStyle(document.documentElement).getPropertyValue('--log').trim(); }); return o; });
    ok('a colour kept from the bar moves nothing: the app is its icon\'s colour', Object.values(left).every((v) => v === start), left);
    await page.click('#fuIco [data-k="teal"]'); await settle(page);
    ok('an icon is the colour as well, and the page behind says which', (await logOf()) === '#36c5b8' && (await txt(page, '#fuRowLook')) === 'AppearanceTeal' && await page.evaluate(() => localStorage.getItem('fuel2.accent.v1')) === '', await logOf());
    await page.reload(); await page.waitForTimeout(500);
    ok('and it is there before anything paints after a reload', (await logOf()) === '#36c5b8', await logOf());
    await page.evaluate(() => { localStorage.removeItem('fuel2.accent.v1'); });
    /* type on the colour, and the colour as words on the page, for every icon */
    const worst = await page.evaluate((ks) => {
      const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
      const rgb = (v) => { const d = document.createElement('i'); d.style.color = 'var(' + v + ')'; document.body.appendChild(d); const c = getComputedStyle(d).color; d.remove(); return c; };
      const cr = (x, y) => { const a = lum(rgb(x)), b = lum(rgb(y)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
      let on = 99, ink = 99; const seen = {};
      ks.forEach((k) => { localStorage.setItem('fuel2.icon.v1', k); window.fuAccPaint(); on = Math.min(on, cr('--log', '--on-log')); ink = Math.min(ink, cr('--log-ink', '--bg'), cr('--log-ink', '--sheet')); seen[rgb('--log')] = 1; });
      localStorage.setItem('fuel2.icon.v1', 'teal'); window.fuAccPaint();
      return { on: Math.round(on * 100) / 100, ink: Math.round(ink * 100) / 100, n: Object.keys(seen).length };
    }, ['gold', 'violet', 'graphite', 'ember', 'green', 'teal', 'pink']);
    ok('type reads at 4.5:1 on every icon\'s colour and in it, and the seven are seven colours', worst.on >= 4.5 && worst.ink >= 4.5 && worst.n === 7, worst);
    await page.click('.fu-bar [data-v="you"]'); await settle(page); await page.click('#fuRowLook'); await settle(page);
    {
      /* DARK ONLY, as Solva is: a face picked before the new look is still on the phone and moves nothing, on a phone that is
         itself light too, and the chrome round the page is black from the first frame */
      const chrome = () => page.evaluate(() => ({ mode: document.documentElement.getAttribute('data-mode'), bg: getComputedStyle(document.body).backgroundColor, sch: getComputedStyle(document.documentElement).colorScheme, tc: document.querySelector('meta[name="theme-color"]').getAttribute('content'), sb: [...document.querySelectorAll('meta[name="apple-mobile-web-app-status-bar-style"]')].map((m) => m.getAttribute('content')).join(), kept: localStorage.getItem('fuel2.mode.v1') })), got = [];
      for (const [m, phone] of [['light', 'light'], ['auto', 'light'], ['auto', 'dark'], ['dark', 'light']]) { await page.emulateMedia({ colorScheme: phone }); await page.evaluate((m) => localStorage.setItem('fuel2.mode.v1', m), m); await page.reload(); await page.waitForTimeout(400); got.push(Object.assign(await chrome(), { m })); }
      ok('the app is dark whatever was picked before and whatever the phone is, and what was picked is not thrown away', got.every((x) => x.mode === 'dark' && x.bg === 'rgb(0, 0, 0)' && x.sch === 'dark' && x.tc === '#000000' && x.sb === 'black-translucent' && x.kept === x.m), got);
      await page.evaluate(() => localStorage.removeItem('fuel2.mode.v1'));
      await page.keyboard.press('Escape'); await settle(page);
    }
    ok('nothing threw', errors.length === 0, errors);
    await c.close();
  }

  /* ── REMINDERS: the App Store app schedules them on the phone, one a day
     at your time, and none for a day already logged. A stand-in plugin
     records what would be scheduled. */
  {
    const { c, page } = await ctx({ v: 1, log: {} }); const e0 = errors.length;
    await c.addInitScript(() => {
      window.__ln = { asked: 0, sched: [], cancelled: 0 };
      window.Capacitor = { isNativePlatform: () => true, Plugins: { LocalNotifications: {
        requestPermissions: () => { window.__ln.asked++; return Promise.resolve({ display: 'granted' }); },
        cancel: () => { window.__ln.cancelled++; window.__ln.sched = []; return Promise.resolve(); },
        schedule: (o) => { window.__ln.sched = o.notifications; return Promise.resolve(); } } } };
    });
    await page.reload(); await settle(page);
    await page.click('.fu-bar [data-v="you"]'); await settle(page);
    await page.click('#fuRowSet'); await settle(page);
    const row0 = await txt(page, '#fuRowRemind');
    await page.click('#fuRowRemind'); await settle(page);
    await page.click('#fuRmTg'); await page.waitForTimeout(400);
    await page.fill('#fuRmTime', '23:59');
    {
      const tm = await page.$('#fuRmTime');
      await page.dispatchEvent('#fuRmTime', 'change'); await page.waitForTimeout(400);
      ok('the reminder time is the same box, still focused, after its change', await page.evaluate((n) => document.querySelector('#fuRmTime') === n && document.activeElement === n, tm));
    }
    const a = await page.evaluate(() => ({ asked: window.__ln.asked, n: window.__ln.sched.length, body: (window.__ln.sched[0] || {}).body, first: window.__ln.sched[0] && new Date(window.__ln.sched[0].schedule.at).getHours(), on: S.rm.on, t: S.rm.t }));
    ok('Reminders asks once, then schedules one a day at your time with the sparkle', /Off/.test(row0) && a.asked === 1 && a.on && a.t === '23:59' && a.n >= 13 && a.first === 23 && a.body === 'Have you logged your food today? \u2728', a);
    const b = await page.evaluate(() => { const k = tk(); S.log[k] = { e: [{ id: 'x1', m: 'b', q: 1, sn: '1 serving', sm: 1, fd: fuCleanFood({ id: 'f1', n: 'Oats', per: { g: 0, p: 10, c: 20, f: 5 }, sv: [{ n: '1 serving', m: 1 }], src: 'mine' }) }] }; return fuRemind().then(() => ({ n: window.__ln.sched.length, today: window.__ln.sched.some((x) => x.id === 7700) })); });
    ok('a day already logged gets no reminder', b.today === false && b.n === a.n - 1, { b, a: a.n });
    const atH = await page.$eval('#fuRmAt', (x) => Math.round(parseFloat(getComputedStyle(x).height) * 100) / 100);
    const rmL = await moveFr(page, '#fuRmAt', 'height', 700, () => page.click('#fuRmTg'));
    ok('turning it off takes them all away', await page.evaluate(() => window.__ln.sched.length === 0 && !S.rm.on));
    ok('and the time row goes with it, sliding shut through every frame', await page.$eval('#fuRmAt', (x) => x.hidden) && midN(rmL, 1, atH - 1) >= 5 && lastNum(rmL) < 3 && rmL[rmL.length - 1] === 'H', { atH, rmL });
    {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const on = await moveFr(page, '#fuRmAt', 'height', 300, () => page.click('#fuRmTg'));
      const of = await moveFr(page, '#fuRmAt', 'height', 300, () => page.click('#fuRmTg'));
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      ok('with Reduce Motion the time row comes and goes at once', midN(on, 1, atH - 1) === 0 && on[on.length - 1] === atH && midN(of, 1, atH - 1) === 0 && of[of.length - 1] === 'H', { on, of });
    }
    await page.keyboard.press('Escape'); await settle(page);
    {
      /* YOU > WATER: Daily goal committed by tapping First quick add leaves
         that box focused, the same element, every frame, and the 0.45 typed
         next lands in it */
      await page.keyboard.press('Escape'); await settle(page);
      await page.click('#fuRowWater'); await settle(page);
      const ins = await page.$$('#fuWaterSet input');
      const was = await page.evaluate(() => [S.wa.goal, S.wa.adds[0]]);
      await ins[0].click(); await page.keyboard.press('Control+A'); await page.keyboard.type('2.7');
      await page.evaluate(() => { const box = document.querySelectorAll('#fuWaterSet input')[1]; window.__ty = { box, fr: [] }; (function f() { if (window.__ty.fr.length > 30) return; window.__ty.fr.push(document.activeElement === box && box.isConnected); requestAnimationFrame(f); })(); });
      await ins[1].click(); await page.keyboard.press('Control+A'); await page.keyboard.type('0.45'); await page.waitForTimeout(400);
      const ty = await page.evaluate(() => ({ same: document.querySelectorAll('#fuWaterSet input')[1] === window.__ty.box, lost: (window.__ty.fr.indexOf(true) < 0 ? 99 : window.__ty.fr.slice(window.__ty.fr.indexOf(true)).filter((x) => !x).length), val: window.__ty.box.value, goal: S.wa.goal }));
      ok('You > Water: Daily goal to First quick add keeps that box focused on every frame, and the 0.45 lands', ty.same && ty.lost === 0 && ty.val === '0.45' && ty.goal === 2700, ty);
      await page.keyboard.press('Tab'); await page.waitForTimeout(300);
      ok('and leaving it stores it', await page.evaluate(() => S.wa.adds[0]) === 450);
      await page.evaluate((w) => { S.wa.goal = w[0]; S.wa.adds[0] = w[1]; fuSave(); }, was);
      await page.keyboard.press('Escape'); await settle(page);
    }
    ok('nothing threw', errors.length === e0, errors.slice(e0));
    await c.close();
  }
  {
    /* and in a browser there is no plugin, so no row */
    const { c, page } = await ctx({ v: 1, log: {} });
    await page.click('.fu-bar [data-v="you"]'); await settle(page);
    await page.click('#fuRowSet'); await settle(page);
    ok('the website has no Reminders and no Voice AI in Settings, since only the app can do either', await page.locator('#fuRowUnits').count() === 1 && await page.locator('#fuRowRemind, #fuSetAi').count() === 0);
    await c.close();
  }

  /* ── THE FIRST OPEN asks for a target once, so the ring can say what is
     left from day one; closed or answered, it never asks again. */
  {
    console.log('\n  first open');
    const { c, page } = await ctx(null, { ask: true });
    await page.waitForTimeout(600);
    ok('a first open asks for the target', await page.locator('#fuAsk').count() === 1);
    await page.fill('#fuAskW', '80'); await page.fill('#fuAskH', '180'); await page.fill('#fuAskA', '30');
    await page.selectOption('#fuAskD', { index: 1 });
    await page.click('#fuAskGo'); await settle(page);
    /* 10 × 80 + 6.25 × 180 − 5 × 30 + 5 = 1,780 × 1.375 = 2,448 */
    ok('answered, the ring says what is left of 2,448', await page.locator('#fuAsk').count() === 0 && /left/.test(await txt(page, '.fu-ring small')) && (await calF(page)).fuGoal === '2,448', await txt(page, '#fuSum'));
    await page.reload(); await page.waitForTimeout(600);
    ok('and it is not asked again', await page.locator('#fuAsk').count() === 0);
    await c.close();
    const b2 = await ctx(null, { ask: true }); await b2.page.waitForTimeout(600);
    await b2.page.keyboard.press('Escape'); await settle(b2.page);
    await b2.page.reload(); await b2.page.waitForTimeout(600);
    ok('closed without answering, it is not asked again either', await b2.page.locator('#fuAsk').count() === 0);
    ok('nothing threw', errors.length === 0, errors);
    await b2.c.close();
  }

  /* ── A TARGET IS AN ESTIMATE WITH FLOORS UNDER IT. The recommended
     figure says it is an estimate and not medical advice; it never goes
     under 1,200 a day for a woman or 1,500 for a man; under 18 there is
     no Lose; a figure of your own under the floor is drawn as a warning,
     under 1,000 is asked twice and under 800 is never set ── */
  {
    console.log('\n  target floors');
    const ESTIMATE = 'An estimate from your height, weight, age and activity, not medical advice.';
    const { c, page } = await ctx({ v: 1, wlog: { '2026-01-01': 80 }, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1 } });
    /* the same body, losing: the formula's figure is under both floors, so each sex lands on its own */
    const fl = await page.evaluate(() => {
      const keep = JSON.stringify(S); S.wlog = { '2026-01-01': 60 }; fuWMemo = undefined;
      Object.assign(S.tg, { goal: 'lose', cm: 165, age: 45, act: 0 });
      S.tg.sex = 'f'; const f = fuBase(); S.tg.sex = 'm'; const m = fuBase();
      /* and a body whose upkeep is already under the floor is not told to eat more to lose */
      Object.assign(S.tg, { cm: 160, age: 70 }); S.wlog = { '2026-01-01': 50 }; fuWMemo = undefined; const small = fuBase(); S.tg.goal = 'keep'; const smallKeep = fuBase();
      S = fuClean(JSON.parse(keep)); fuWMemo = undefined; return { f, m, small, smallKeep };
    });
    ok('losing, the recommended target stops at 1,200 a day for a woman and 1,500 for a man, and never above what the body uses', fl.f === 1200 && fl.m === 1500 && fl.small === fl.smallKeep && fl.small < 1500, fl);
    await page.click('.fu-bar [data-v="you"]'); await settle(page); await page.click('#fuTargetCard'); await settle(page);
    const n0 = await page.evaluate(() => { const n = document.querySelector('#fuTgNote'); return { t: n.textContent, warn: n.classList.contains('is-warn'), shown: n.getBoundingClientRect().height > 0 }; });
    ok('the recommended figure says under it that it is an estimate, not medical advice', n0.t === ESTIMATE && !n0.warn && n0.shown, n0);
    /* a figure of your own under the man's floor is drawn as a warning, every time the sheet is */
    await page.fill('#fuTgk', '1100'); await page.press('#fuTgk', 'Tab'); await settle(page);
    const own1 = await page.evaluate(() => S.tg.own && 4 * S.tg.own.p + 4 * S.tg.own.c + 9 * S.tg.own.f);
    const n1 = await page.evaluate(() => { const n = document.querySelector('#fuTgNote'); return { t: n.textContent, warn: n.classList.contains('is-warn'), col: getComputedStyle(n).color, bad: getComputedStyle(document.documentElement).getPropertyValue('--bad').trim() }; });
    ok('a target of your own under 1,500 kcal for a man is set, and says under it in the warning colour that it is below what is advised', Math.abs(own1 - 1100) <= 12 && n1.warn && /^Under 1,500 kcal a day is below what is generally advised\. Talk to a doctor or dietitian/.test(n1.t) && n1.col !== (await page.evaluate(() => getComputedStyle(document.querySelector('#fuYouTarget .fu-g3 span')).color)), n1);
    /* under 1,000 is asked; Keep my target puts the figure back */
    await page.fill('#fuTgk', '900'); await page.press('#fuTgk', 'Tab'); await settle(page);
    const ask1 = await page.evaluate(() => ({ up: !!document.querySelector('#fuKLow'), p: (document.querySelector('#fuKLowP') || {}).textContent || '', set: 4 * S.tg.own.p + 4 * S.tg.own.c + 9 * S.tg.own.f }));
    if (ask1.up) await page.click('#fuKLowNo'); await settle(page);
    const back1 = await page.evaluate(() => ({ own: 4 * S.tg.own.p + 4 * S.tg.own.c + 9 * S.tg.own.f, box: +document.querySelector('#fuTgk').value, up: !!document.querySelector('#fuKLow') }));
    ok('a target under 1,000 kcal is asked before it is set, and Keep my target puts the old one back in the box', ask1.up && /^900 kcal a day is under 1,000 kcal\. Eating this little should be supervised by a doctor or dietitian\.$/.test(ask1.p) && Math.abs(ask1.set - 1100) <= 12 && Math.abs(back1.own - 1100) <= 12 && Math.abs(back1.box - 1100) <= 12 && !back1.up, { ask1, back1 });
    await page.fill('#fuTgk', '900'); await page.press('#fuTgk', 'Tab'); await settle(page);
    if (await page.$('#fuKLowYes')) await page.click('#fuKLowYes'); await settle(page);
    const yes = await page.evaluate(() => 4 * S.tg.own.p + 4 * S.tg.own.c + 9 * S.tg.own.f);
    ok('and Set it anyway sets it', Math.abs(yes - 900) <= 12, yes);
    /* under 800 is never set, by calories or by grams that come to it */
    await page.fill('#fuTgk', '500'); await page.press('#fuTgk', 'Tab'); await settle(page);
    const t500 = await txt(page, '#fuToast');
    await page.fill('#fuTgp', '10'); await page.press('#fuTgp', 'Tab'); await settle(page);
    await page.fill('#fuTgc', '10'); await page.press('#fuTgc', 'Tab'); await settle(page);
    const never = await page.evaluate(() => ({ k: 4 * S.tg.own.p + 4 * S.tg.own.c + 9 * S.tg.own.f, ask: !!document.querySelector('#fuKLow') }));
    ok('under 800 kcal is never set, typed as calories or reached by grams, and says so', /^Solva Food does not set a target under 800 kcal/.test(t500) && Math.abs(never.k - 900) <= 12 && !never.ask, { t500, never });
    await page.keyboard.press('Escape'); await settle(page);
    await c.close();
  }
  {
    /* a backup or an old record cannot carry what the sheet refuses: a
       target under 800 reads as no target of your own, and an under-18's
       Lose as Maintain */
    const { c, page } = await ctx({ v: 1, wlog: { '2026-01-01': 60 }, tg: { goal: 'lose', cm: 165, age: 16, sex: 'f', act: 1, own: { p: 10, c: 10, f: 5 } } });
    const rp = await page.evaluate((k) => { const raw = JSON.parse(localStorage.getItem(k)); return { goal: S.tg.goal, own: S.tg.own, disk: raw.tg.goal + '|' + JSON.stringify(raw.tg.own) }; }, KEY);
    ok('a stored target under 800 is dropped and an under-18\'s Lose reads as Maintain, written back', rp.goal === 'keep' && rp.own === null && rp.disk === 'keep|null', rp);
    await page.click('.fu-bar [data-v="you"]'); await settle(page); await page.click('#fuTargetCard'); await settle(page);
    const u = await page.evaluate(() => ({ seg: [...document.querySelectorAll('#fuBodyBox .fu-gpk.is-3 button, #fuBodyBox > * > .fu-gpk.is-2 button')].map((b) => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join('|'), u18: (document.querySelector('#fuU18') || {}).textContent || '' }));
    ok('under 18 the goals are Maintain and Gain, with the one line that says why', u.seg === 'Maintain*|Gain' && /^Under 18, Solva Food sets a target to maintain or gain, never to lose\. Talk to a doctor or dietitian before cutting calories\.$/.test(u.u18), u);
    /* typing an adult age brings Lose back, and a minor's age takes it away and the goal with it */
    await page.fill('#fuAge', '30'); await page.press('#fuAge', 'Tab'); await page.click('#fuYouTarget h2'); await settle(page);
    const adult = await page.evaluate(() => ({ seg: [...document.querySelectorAll('#fuBodyBox .fu-gpk.is-3 button, #fuBodyBox > * > .fu-gpk.is-2 button')].map((b) => b.textContent).join('|'), u18: !!document.querySelector('#fuU18') }));
    await page.click('#fuBodyBox [data-v="lose"]'); await settle(page);
    await page.fill('#fuAge', '15'); await page.press('#fuAge', 'Tab'); await page.click('#fuYouTarget h2'); await settle(page);
    const minor = await page.evaluate(() => ({ goal: S.tg.goal, seg: [...document.querySelectorAll('#fuBodyBox .fu-gpk.is-3 button, #fuBodyBox > * > .fu-gpk.is-2 button')].map((b) => b.textContent).join('|') }));
    ok('an adult age offers Lose again, and typing an age under 18 takes Lose and the goal with it', adult.seg === 'Lose|Maintain|Gain' && !adult.u18 && minor.goal === 'keep' && minor.seg === 'Maintain|Gain', { adult, minor });
    await page.keyboard.press('Escape'); await settle(page);
    await c.close();
  }
  {
    /* the first open's sheet: the same line, and the goal follows the age as it is typed */
    const { c, page } = await ctx(null, { ask: true });
    await page.waitForTimeout(600);
    const segs = () => page.evaluate(() => [...document.querySelectorAll('#fuAskBody .fu-gpk button')].map((b) => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join('|'));
    const note = await txt(page, '#fuAskNote');
    await page.click('#fuAskBody [data-v="lose"]');
    const s0 = await segs();
    await page.fill('#fuAskW', '60'); await page.fill('#fuAskH', '165'); await page.fill('#fuAskA', '16');
    const s1 = await segs(), u1 = await page.locator('#fuAskBody #fuU18').count();
    await page.click('#fuAskGo'); await settle(page);
    const st = await store(page);
    ok('the first open says the target is an estimate, and typing an age under 18 takes Lose away, the goal falling to Maintain', note === 'An estimate from your height, weight, age and activity, not medical advice.' && s0 === 'Lose*|Maintain|Gain' && s1 === 'Maintain*|Gain' && u1 === 1 && st.tg.goal === 'keep' && st.tg.age === 16, { note, s0, s1, u1, goal: st.tg.goal });
    await c.close();
  }

  /* ── THE KEYBOARD NEVER COVERS WHAT YOU TYPE: the App Store app shrinks
     the page for the keyboard, so every box in every sheet is opened, the
     page is cut to what a keyboard leaves, and the box has to be on show
     and clear of its sheet's foot ── */
  {
    console.log('\n  keyboard');
    const { c, page } = await ctx({ v: 1, tg: { own: { p: 150, c: 250, f: 70 } } });
    const sheets = [
      ['food', () => fuFoodSheet(fuBaseFood(BASE[0]), { meal: 'l', day: tk() })],
      ['enter macros', () => fuOwnSheet('l', tk())],
      ['weight', () => fuWeightSheet()],
      ['daily target', () => fuTargetSheet()],
      ['add food', () => fuAddSheet('l', tk())]
    ];
    const bad = []; let seen = 0;
    for (const [name, open] of sheets) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.evaluate(`(${open})()`); await page.waitForTimeout(500);
      const ids = await page.$$eval('.fu-sheet.is-up input, .fu-sheet.is-up select', (x) => x.filter((i) => i.offsetParent && i.type !== 'hidden').map((i, n) => { i.dataset.kb = n; return n; }));
      for (const n of ids) {
        await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(150);
        await page.focus('[data-kb="' + n + '"]');
        await page.setViewportSize({ width: 390, height: 844 - 336 }); await page.waitForTimeout(250);
        const r = await page.evaluate((n) => { const i = document.querySelector('[data-kb="' + n + '"]'), s = i.closest('.fu-sheet'), f = s.querySelector('.fu-sh-ft'), a = i.getBoundingClientRect(); return { top: a.top, bottom: a.bottom, foot: f ? f.getBoundingClientRect().top : innerHeight, h: innerHeight, sheetTop: s.getBoundingClientRect().top }; }, n);
        seen++;
        if (r.top < Math.max(0, r.sheetTop) || r.bottom > Math.min(r.foot, r.h)) bad.push([name, n, r]);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await page.evaluate(() => fuCloseAll()); await page.waitForTimeout(450);
    }
    ok('with the keyboard up, every box in every sheet is on show, clear of the foot', seen >= 12 && bad.length === 0, { seen, bad });
    await c.close();
  }

  /* ── THE LIGHT: in the dark the torch comes on by itself, the button
     takes it back, and a camera with no torch draws no button ── */
  console.log('\n  the light');
  for (const hasTorch of [true, false]) {
    const { c, page } = await ctx({ v: 1 });
    await c.addInitScript((hasTorch) => {
      window.__torch = [];
      navigator.mediaDevices.getUserMedia = async () => {
        const cv = document.createElement('canvas'); cv.width = 320; cv.height = 180;
        const g = cv.getContext('2d'); setInterval(() => { g.fillStyle = '#0a0a0a'; g.fillRect(0, 0, 320, 180); }, 50);
        const s = cv.captureStream(15), tr = s.getVideoTracks()[0];
        tr.getCapabilities = () => (hasTorch ? { torch: true } : {});
        tr.applyConstraints = async (o) => { window.__torch.push(o.advanced[0].torch); };
        return s;
      };
    }, hasTorch);
    await page.reload(); await page.waitForTimeout(400);
    const tl = await moveFr(page, '#fuTorch', 'opacity', 2200, () => page.evaluate(() => fuScan('b')));
    if (hasTorch) ok('the torch button fades in once the camera says it has one', midN(tl, 0.02, 0.98) >= 3 && tl[tl.length - 1] === 1, tl);
    const r = await page.evaluate(() => ({ shown: !document.getElementById('fuTorch').hidden, pressed: document.getElementById('fuTorch').getAttribute('aria-pressed'), calls: window.__torch.slice(), msg: document.querySelector('.fu-scan-msg').textContent }));
    if (hasTorch) {
      ok('in the dark the torch comes on by itself', r.shown && r.pressed === 'true' && r.calls[0] === true, r);
      await page.click('#fuTorch'); await page.waitForTimeout(1500);
      const r2 = await page.evaluate(() => ({ pressed: document.getElementById('fuTorch').getAttribute('aria-pressed'), calls: window.__torch.slice() }));
      ok('the button turns it off, and the dark check does not turn it back on', r2.pressed === 'false' && r2.calls[r2.calls.length - 1] === false && r2.calls.length === 2, r2);
    } else {
      ok('a camera with no torch draws no button, and says it is too dark', !r.shown && r.calls.length === 0 && /dark/.test(r.msg), r);
    }
    await page.evaluate(() => scanApi && scanApi.close());
    if (hasTorch) {
      await page.waitForTimeout(400); await page.emulateMedia({ reducedMotion: 'reduce' });
      const tr = await moveFr(page, '#fuTorch', 'opacity', 2200, () => page.evaluate(() => fuScan('b')));
      ok('with Reduce Motion the torch button is simply there', midN(tr, 0.02, 0.98) === 0 && tr[tr.length - 1] === 1, tr);
      await page.evaluate(() => scanApi && scanApi.close());
    }
    await c.close();
  }

  /* ── THE NUTRITION LABEL: the photo goes to the phone's own reader, the
     figures come back per 100 g and are filled in by the serving, and the
     caret waits in the Name, the one thing a panel never says. The website
     has no reader, so no button. ── */
  console.log('\n  the nutrition label');
  {
    const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAIAAAACUFjqAAAAEklEQVR4nGP4z8CAB+GTG8HSALfKY52fTcuYAAAAAElFTkSuQmCC', 'base64');
    const LINES = [
      { t: 'NUTRITION INFORMATION', x: 0.1, y: 0.05, w: 0.6, h: 0.04 },
      { t: 'Serving size: 40g', x: 0.1, y: 0.14, w: 0.4, h: 0.03 },
      { t: 'Per Serve', x: 0.5, y: 0.2, w: 0.15, h: 0.03 }, { t: 'Per 100g', x: 0.75, y: 0.2, w: 0.15, h: 0.03 },
      { t: 'Energy 608kJ 1520kJ', x: 0.1, y: 0.27, w: 0.85, h: 0.03 },
      { t: 'Protein 3.3g 8.2g', x: 0.1, y: 0.31, w: 0.85, h: 0.03 },
      { t: 'Fat, total 1.4g 3.4g', x: 0.1, y: 0.35, w: 0.85, h: 0.03 },
      { t: '- saturated 0.3g 0.8g', x: 0.1, y: 0.39, w: 0.85, h: 0.03 },
      { t: 'Carbohydrate 24.0g 60.1g', x: 0.1, y: 0.43, w: 0.85, h: 0.03 },
      { t: 'Ingredients: oats, whey protein, vegetable fat', x: 0.1, y: 0.6, w: 0.8, h: 0.03 }];
    /* a hundred and forty-five panels as Vision hands them back: Australian
       two-column panels, %DI columns, per-serve-only imports, linear strips,
       ingredients and claims above the panel, tilted, bowed and glared
       photos, misread digits. Written to break it; every one has to read. */
    const FX = JSON.parse(require('fs').readFileSync(path.join(__dirname, 'fixtures', 'fuel2-labels.json'), 'utf8'));
    const web = await ctx({ v: 1 });
    const lbad = await web.page.evaluate((FX) => FX.map((f) => {
      const r = fuLabelParse(f.lines), errs = [];
      ['p', 'c', 'f'].forEach((k) => { const w = f.want[k]; if (w === undefined) return; if (w === null ? r[k] !== null : (r[k] === null || Math.abs(r[k] - w) > Math.max(0.15, w * 0.03))) errs.push(k + ' ' + r[k] + ' not ' + w); });
      if (f.want.e != null && (r.e === null || Math.abs(r.e - f.want.e) > f.want.e * 0.03)) errs.push('e ' + r.e + ' not ' + f.want.e);
      if (f.want.sq != null && Math.abs(r.sq - f.want.sq) > 0.5) errs.push('sq ' + r.sq + ' not ' + f.want.sq);
      return errs.length ? f.name + ': ' + errs.join(', ') : null;
    }).filter(Boolean), FX);
    ok('every one of ' + FX.length + ' photographed panels reads to its figures per 100 g', FX.length >= 100 && lbad.length === 0, lbad.slice(0, 5));
    ok('a damaged reply from the reader reads as nothing, never as a figure', await web.page.evaluate(() => { const a = fuLabelParse(null), b = fuLabelParse([{ t: 5 }, null, { t: 'Protein 9g', x: 'a', y: 0 }]); return a.n === 0 && b.n === 0 && a.p === null; }));
    await web.page.evaluate(() => fuOwnSheet('b')); await web.page.waitForTimeout(450);
    ok('the website has no label reader, so no button', (await web.page.$('#fuLabelGo')) === null);
    await web.c.close();

    const { c, page } = await ctx({ v: 1 });
    await c.addInitScript((LINES) => {
      window.__sent = null;
      window.Capacitor = { isNativePlatform: () => true, Plugins: { FuelWidgets: {
        readText: async (o) => { window.__sent = o; await new Promise((r) => setTimeout(r, 300)); return { lines: LINES }; },
        setSnapshot: async () => {}, caps: async () => ({ group: false }) } } };
    }, LINES);
    await page.reload(); await page.waitForTimeout(400);
    await page.evaluate(() => fuOwnSheet('b')); await page.waitForTimeout(450);
    ok('in the App Store app, Enter macros offers to scan the label', (await page.$('#fuLabelGo')) !== null);
    await page.evaluate(() => { const id = window.__mvId = {}; window.__mv = []; (function f() { if (window.__mvId !== id || !window.__mv) return; const e = document.getElementById('fuLabelSaid'); window.__mv.push(!e ? 'X' : e.hidden ? 'H' : Math.round(parseFloat(getComputedStyle(e).height) * 100) / 100); requestAnimationFrame(f); })(); });
    await page.setInputFiles('#fuLabelIn', { name: 'label.png', mimeType: 'image/png', buffer: PNG });
    await page.waitForTimeout(120);
    const busy = await page.evaluate(() => ({ cls: document.getElementById('fuLabelGo').className, txt: document.getElementById('fuLabelGo').textContent }));
    ok('it says it is reading while the phone reads', /is-busy/.test(busy.cls) && /Reading/.test(busy.txt), busy);
    await page.waitForTimeout(700);
    const r = await page.evaluate(() => ({ sent: !!(window.__sent && /^[A-Za-z0-9+/=]+$/.test(window.__sent.image) && window.__sent.image.length > 50),
      p: document.getElementById('fuOwnp').value, c: document.getElementById('fuOwnc').value, f: document.getElementById('fuOwnf').value, w: document.getElementById('fuOwnW').value,
      focus: document.activeElement && document.activeElement.id,
      said: document.getElementById('fuLabelSaid').textContent, busy: document.getElementById('fuLabelGo').classList.contains('is-busy') }));
    ok('the photo goes to the phone as a JPEG in base64', r.sent, r);
    ok('the figures are filled by the 40 g serving from the per-100 g column, not the per-serve one or the ingredients', r.p === '3.3' && r.c === '24' && r.f === '1.4' && r.w === '40', r);
    ok('the caret waits in the Name', r.focus === 'fuOwnN' && !r.busy, r);
    ok('what the label said the energy was is shown to check against', /608 kJ a serve/.test(r.said), r.said);
    {
      await page.waitForTimeout(200);
      const sl = await page.evaluate(() => { const r = window.__mv; window.__mv = null; return r; }), sH = lastNum(sl);
      ok('and the line it is shown on opens down through every frame rather than appearing', sl[0] === 'H' && sH > 10 && midN(sl, 1, sH - 1) >= 5, sl);
    }
    await page.fill('#fuOwnN', 'Oat bar');
    await page.click('#fuOwnGo'); await page.waitForTimeout(500);
    const st = await store(page);
    const mine = (st.mine || [])[0];
    ok('it saves as a weighed food, per 100 g, under the name you typed', mine && mine.n === 'Oat bar' && mine.per.g === 100 && Math.abs(mine.per.p - 8.25) < 0.1 && Math.abs(mine.per.c - 60) < 0.2, mine);
    /* THE DOCUMENT CAMERA, where the phone has one: its lines fill the
       figures with no photo picked; Cancel changes nothing; a phone that
       refuses it falls back to the plain photo */
    {
      await page.evaluate((LINES) => { window.__scans = 0; window.Capacitor.Plugins.FuelWidgets.scanLabel = async () => { window.__scans++; return { lines: LINES }; }; fuCloseAll(); fuOwnSheet('b'); }, LINES);
      await page.waitForTimeout(450);
      await page.evaluate(() => { const a = document.querySelectorAll('#fuLabelGo'); a[a.length - 1].click(); }); await page.waitForTimeout(500);
      const d = await page.evaluate(() => ({ n: window.__scans, p: fuOwnp.value, c: fuOwnc.value, w: fuOwnW.value }));
      ok('Scan the nutrition label opens the document camera and fills the figures from it', d.n === 1 && d.p === '3.3' && d.c === '24' && d.w === '40', d);
      const en = await page.evaluate(() => ({ e: fuOwnE.value, u: fuOwnEU.textContent }));
      ok('the label\'s own energy goes in first, in the unit it prints: 1,520 kJ a 100 g is 608 kJ in 40 g', en.e === '608' && en.u === 'kJ', en);
      await page.fill('#fuOwnN', 'Label bar'); await page.click('#fuOwnGo'); await page.waitForTimeout(500);
      const lk = await page.evaluate(() => { const e = fuDayW(fuDay).e.slice(-1)[0]; return { k: Math.round(fuEntMac(e).k), mk: Math.round(kc(fuEntMac(e).p, fuEntMac(e).c, fuEntMac(e).f)) }; });
      ok('and that is what is counted, not 4/4/9 of the three', lk.k === Math.round(608 / 4.184) && lk.k !== lk.mk, lk);
      await page.evaluate(() => { const d = fuDayW(fuDay); d.e.pop(); fuSave(); });
      /* A PHOTO WITH NO ENERGY LINE IS STILL A PHOTO. The camera that
         waited threw a snap away when energy was missed; this one fills what
         it read, leaves the energy box empty, and the food saves on 4/4/9. */
      {
        const NOE = LINES.filter((l) => !/^Energy/.test(l.t));
        await page.evaluate((NOE) => { window.__scans = 0; window.Capacitor.Plugins.FuelWidgets.scanLabel = async () => { window.__scans++; return { lines: NOE }; }; fuCloseAll(); fuOwnSheet('b'); }, NOE);
        await page.waitForTimeout(450);
        await page.evaluate(() => { const a = document.querySelectorAll('#fuLabelGo'); a[a.length - 1].click(); }); await page.waitForTimeout(500);
        const ne = await page.evaluate(() => ({ n: window.__scans, p: fuOwnp.value, c: fuOwnc.value, f: fuOwnf.value, e: fuOwnE.value, still: !!document.getElementById('fuOwnGo') }));
        ok('a label whose energy line was not read still fills protein, carbs and fat, and leaves the energy box empty', ne.n === 1 && ne.p === '3.3' && ne.c === '24' && ne.f === '1.4' && ne.e === '' && ne.still, ne);
        const n0 = await page.evaluate(() => fuDayW(fuDay).e.length);
        await page.fill('#fuOwnN', 'No energy bar'); await page.click('#fuOwnGo', { timeout: 4000 }).catch(() => {}); await page.waitForTimeout(500);
        const nk = await page.evaluate((n0) => { const d = fuDayW(fuDay); if (d.e.length !== n0 + 1) return { added: d.e.length - n0 }; const e = d.e.slice(-1)[0]; return { added: 1, k: Math.round(fuEntMac(e).k), mk: Math.round(kc(fuEntMac(e).p, fuEntMac(e).c, fuEntMac(e).f)) }; }, n0);
        ok('and it saves, counted from the three', nk.added === 1 && nk.k === nk.mk && nk.k > 0, nk);
        if (nk.added === 1) await page.evaluate(() => { const d = fuDayW(fuDay); d.e.pop(); fuSave(); });
      }
      ok('there is no camera that waits: snapLabel is gone from the page', await page.evaluate(() => !/snapLabel|labelRetry|fuLabelSure/.test(document.documentElement.innerHTML)));
      await page.evaluate(() => { window.Capacitor.Plugins.FuelWidgets.scanLabel = async () => ({ cancelled: true }); fuCloseAll(); fuOwnSheet('b'); }); await page.waitForTimeout(450);
      await page.evaluate(() => { const a = document.querySelectorAll('#fuLabelGo'); a[a.length - 1].click(); }); await page.waitForTimeout(300);
      const cx = await page.evaluate(() => ({ p: fuOwnp.value, busy: fuLabelGo.classList.contains('is-busy') }));
      ok('cancelling the camera changes nothing', cx.p === '' && !cx.busy, cx);
      await page.evaluate(() => { window.__picked = 0; window.Capacitor.Plugins.FuelWidgets.scanLabel = async () => { throw new Error('unavailable'); }; fuCloseAll(); fuOwnSheet('b'); fuLabelIn.click = () => { window.__picked++; }; }); await page.waitForTimeout(450);
      await page.evaluate(() => { fuLabelIn.click = () => { window.__picked++; }; });
      await page.evaluate(() => { const a = document.querySelectorAll('#fuLabelGo'); a[a.length - 1].click(); }); await page.waitForTimeout(300);
      ok('a phone without it falls back to taking a photo', await page.evaluate(() => window.__picked) === 1);
      await page.evaluate(() => { delete window.Capacitor.Plugins.FuelWidgets.scanLabel; fuCloseAll(); }); await page.waitForTimeout(400);
    }
    /* HELD, the label button takes a picture from the library and reads it
       as a photo: another app's food screen fills name, brand, amount and
       figures, and the camera is not opened */
    {
      const SHOT = JSON.parse(require('fs').readFileSync(path.join(__dirname, 'fixtures', 'fuel2-photos.json'), 'utf8')).find((f) => /^another app/.test(f.name)).lines;
      await page.evaluate((SHOT) => { window.__scans = 0; window.Capacitor.Plugins.FuelWidgets.scanLabel = async () => { window.__scans++; return { cancelled: true }; }; window.__rt = window.Capacitor.Plugins.FuelWidgets.readText; window.Capacitor.Plugins.FuelWidgets.readText = async () => ({ lines: SHOT }); fuCloseAll(); fuOwnSheet('b', fuDay, '9300000000013'); }, SHOT);
      await page.waitForTimeout(450);
      const bx = await page.evaluate(() => { const a = document.querySelectorAll('#fuLabelGo'); const r = a[a.length - 1].getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      const fc = page.waitForEvent('filechooser', { timeout: 2000 }).catch(() => null);
      await page.mouse.move(bx.x, bx.y); await page.mouse.down(); await page.waitForTimeout(700);
      const chooser = await fc; await page.mouse.up(); await page.waitForTimeout(150);
      ok('holding Scan the nutrition label opens the photo library, not the camera', !!chooser && (await page.evaluate(() => window.__scans)) === 0);
      if (chooser) await chooser.setFiles({ name: 'shot.png', mimeType: 'image/png', buffer: PNG });
      await page.waitForTimeout(700);
      const h = await page.evaluate(() => ({ p: fuOwnp.value, c: fuOwnc.value, f: fuOwnf.value, w: fuOwnW.value, n: fuOwnN.value, share: fuOwnShare.getAttribute('aria-checked') }));
      ok('a screenshot of a food screen fills its name, its amount and its three figures, with Add to Fuel\'s database on', h.p === '8.5' && h.c === '2.9' && h.f === '0.2' && h.w === '80' && h.n === 'Strawberry Protein Greek Yoghurt' && h.share === 'true', h);
      await page.evaluate(() => { const a = document.querySelectorAll('#fuOwnGo'); a[a.length - 1].click(); }); await page.waitForTimeout(450);
      const sv = await page.evaluate(() => S.mine.find((x) => x.bc === '9300000000013'));
      ok('and it is kept under the barcode with the brand the screen gave', sv && sv.br === 'Chobani' && sv.n === 'Strawberry Protein Greek Yoghurt', sv);
      await page.evaluate(() => { window.Capacitor.Plugins.FuelWidgets.readText = window.__rt; delete window.Capacitor.Plugins.FuelWidgets.scanLabel; fuCloseAll(); }); await page.waitForTimeout(400);
    }
    /* THE FRONT OF THE PACK follows the label by itself and fills the name
       and the brand: the biggest type, the maker over the product */
    {
      const FRONT = [{ t: 'CHOBANI\u00ae', x: 0.2, y: 0.1, w: 0.6, h: 0.08 }, { t: 'Greek Yogurt', x: 0.2, y: 0.25, w: 0.6, h: 0.06 }, { t: 'Strawberry', x: 0.2, y: 0.32, w: 0.6, h: 0.06 }, { t: 'High Protein', x: 0.2, y: 0.45, w: 0.4, h: 0.03 }, { t: '170g', x: 0.7, y: 0.9, w: 0.2, h: 0.03 }];
      await page.evaluate(({ LINES, FRONT }) => { const P = window.Capacitor.Plugins.FuelWidgets; P.scanLabel = async () => ({ lines: LINES }); window.__rt = P.readText; P.readText = async () => ({ lines: FRONT }); fuCloseAll(); fuOwnSheet('b'); }, { LINES, FRONT });
      await page.waitForTimeout(450);
      const fc = page.waitForEvent('filechooser', { timeout: 2500 }).catch(() => null);
      await page.evaluate(() => { const a = document.querySelectorAll('#fuLabelGo'); a[a.length - 1].click(); });
      const chooser = await fc;
      ok('once the label is read, the camera opens again for the front of the pack', !!chooser && (await page.evaluate(() => fuOwnp.value)) === '3.3');
      if (chooser) await chooser.setFiles({ name: 'front.png', mimeType: 'image/png', buffer: PNG });
      await page.waitForTimeout(700);
      const fv = await page.evaluate(() => ({ n: fuOwnN.value, br: fuOwnBr.value, p: fuOwnp.value }));
      ok('the front fills the name and the brand, and leaves the label\'s figures', fv.n === 'Greek Yogurt Strawberry' && fv.br === 'Chobani' && fv.p === '3.3', fv);
      ok('a weight, a claim and a figure are never the name', await page.evaluate(() => { const r = fuFrontParse([{ t: 'NET WT 300g', y: 0.1, h: 0.2 }, { t: 'Rolled Oats', y: 0.4, h: 0.1 }]); return r.n === 'Rolled Oats' && r.br === ''; }));
      await page.evaluate(() => { const P = window.Capacitor.Plugins.FuelWidgets; P.readText = window.__rt; delete P.scanLabel; fuCloseAll(); }); await page.waitForTimeout(400);
    }
    /* THE FIGURES ARE CHECKED AGAINST THEMSELVES, and only a food that fails
       asks you to look: a slipped decimal is named, a box to check is dashed
       rather than red, and fixing it clears the line */
    {
      const u = await page.evaluate(() => {
        const f = (x) => Math.round(x) + ' kcal';
        return {
          good: fuMacroCheck({ p: 10, c: 50, f: 5, e: 292, wg: 100 }, f),
          fat: fuMacroCheck({ p: 10, c: 50, f: 50, e: 292, wg: 0 }, f),
          heavy: fuMacroCheck({ p: 30, c: 30, f: 30, wg: 40 }, f),
          cols: fuMacroCheck({ p: 10, c: 50, f: 5, dis: ['c'] }, f),
          none: fuMacroCheck({ p: 0, c: 0, f: 0 }, f),
          dis: fuLabelParse([{ t: 'Serving size: 40g', x: 0.1, y: 0.1, w: 0.4, h: 0.03 }, { t: 'Per Serve', x: 0.5, y: 0.2, w: 0.15, h: 0.03 }, { t: 'Per 100g', x: 0.75, y: 0.2, w: 0.15, h: 0.03 }, { t: 'Energy 486kJ 1215kJ', x: 0.1, y: 0.27, w: 0.85, h: 0.03 }, { t: 'Protein 4.0g 10.0g', x: 0.1, y: 0.31, w: 0.85, h: 0.03 }, { t: 'Fat, total 2.0g 5.0g', x: 0.1, y: 0.35, w: 0.85, h: 0.03 }, { t: 'Carbohydrate 2.0g 50.0g', x: 0.1, y: 0.43, w: 0.85, h: 0.03 }]).dis
        };
      });
      ok('figures that hold together pass the check', u.good && u.good.ok && u.none === null, u);
      ok('a fat ten times what the energy allows is named as the one to check', u.fat && !u.fat.ok && u.fat.x.join() === 'f' && /fat/.test(u.fat.why), u.fat);
      ok('protein, carbs and fat heavier than the serving are caught', u.heavy && !u.heavy.ok && /40 g serving/.test(u.heavy.why), u.heavy);
      ok('a serve column a tenth of what the 100 g column makes is a disagreement the label reports', JSON.stringify(u.dis) === '["c"]' && u.cols && !u.cols.ok && u.cols.x.join() === 'c', u);
      await page.evaluate(() => { fuCloseAll(); fuOwnSheet('b'); }); await page.waitForTimeout(450);
      const typeIn = async (id, v) => { await page.evaluate(({ id, v }) => { const n = document.getElementById(id); n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, { id, v }); };
      await typeIn('fuOwnp', '10'); await typeIn('fuOwnc', '50'); await typeIn('fuOwnf', '50');
      await page.evaluate(() => { fuOwnEU.textContent === 'kcal' || fuOwnEU.click(); }); await typeIn('fuOwnE', '292');
      await page.waitForTimeout(500);
      const w1 = await page.evaluate(() => ({ shown: !fuOwnChk.hidden, t: fuOwnChk.textContent, fat: fuOwnf.hasAttribute('data-chk'), pro: fuOwnp.hasAttribute('data-chk'), out: getComputedStyle(fuOwnf).textDecorationLine + ' ' + getComputedStyle(fuOwnf).textDecorationStyle, red: fuOwnf.getAttribute('aria-invalid'), go: fuOwnGo.disabled }));
      ok('typed figures that do not add up say so, and mark the fat dashed, not red', w1.shown && /Check the fat/.test(w1.t) && w1.fat && !w1.pro && w1.out === 'underline dashed' && w1.red === null, w1);
      ok('a figure to check never stops the food being added', w1.go === false, w1);
      await typeIn('fuOwnf', '5'); await page.waitForTimeout(900);
      const w2 = await page.evaluate(() => ({ hidden: fuOwnChk.hidden, fat: fuOwnf.hasAttribute('data-chk') }));
      ok('fixing it clears the line and the mark', w2.hidden && !w2.fat, w2);
      await page.evaluate(() => fuCloseAll()); await page.waitForTimeout(400);
    }
    /* A NEW FLAVOUR OF A PRODUCT YOU HAVE: the barcode's maker prefix finds
       it, and its name and brand are one press. Another maker's barcode
       offers nothing, and nor does a fix */
    {
      await page.evaluate(() => {
        S.mine = [{ id: 'sib1', n: 'Greek Yogurt Strawberry', br: 'Chobani', bc: '9312345000017', per: { g: 100, p: 9, c: 6, f: 0.2, k: null }, sv: [{ n: '1 serving \u00b7 170 g', m: 1.7 }], src: 'mine' }].concat(S.mine || []);
        fuCloseAll(); fuOwnSheet('b', fuDay, '9312345000024');
      });
      await page.waitForTimeout(450);
      const s1 = await page.evaluate(() => { const r = document.getElementById('fuSibGo'); return r && r.textContent; });
      ok('a barcode from the same maker offers the product you already have', !!s1 && /Greek Yogurt Strawberry/.test(s1) && /Chobani/.test(s1), s1);
      await page.evaluate(() => { const r = document.getElementById('fuSibGo'); if (r) r.click(); }); await page.waitForTimeout(300);
      const s2 = await page.evaluate(() => ({ n: fuOwnN.value, br: fuOwnBr.value, w: fuOwnW.value, gone: !document.getElementById('fuSibGo') }));
      ok('pressed, it fills the name, the brand and the serving, and goes', s2.n === 'Greek Yogurt Strawberry' && s2.br === 'Chobani' && s2.w === '170' && s2.gone, s2);
      const s3 = await page.evaluate(() => { fuCloseAll(); fuOwnSheet('b', fuDay, '9415007000011'); return new Promise((r) => setTimeout(() => r(!!document.getElementById('fuSibGo')), 400)); });
      ok('another maker\'s barcode offers nothing', s3 === false);
      const s4 = await page.evaluate(() => fuSibling('9312345000017') === null && fuSibling('9312345000024').n === 'Greek Yogurt Strawberry' && fuSibling('93123') === null);
      ok('a product is never its own sibling, and a short code has none', s4);
      await page.evaluate(() => { S.mine = S.mine.filter((x) => x.id !== 'sib1'); fuSave(); fuCloseAll(); }); await page.waitForTimeout(400);
    }
    /* a label it cannot read says so and fills nothing */
    await page.evaluate(() => { window.Capacitor.Plugins.FuelWidgets.readText = async () => ({ lines: [{ t: 'Best before 12 Jan', x: 0.1, y: 0.1, w: 0.5, h: 0.03 }] }); fuOwnSheet('l'); });
    await page.waitForTimeout(450);
    await page.setInputFiles('#fuOwnBody #fuLabelIn', { name: 'label.png', mimeType: 'image/png', buffer: PNG });
    await page.waitForTimeout(500);
    const nr = await page.evaluate(() => ({ p: document.getElementById('fuOwnp').value, small: document.querySelector('#fuLabelGo small').textContent, busy: document.getElementById('fuLabelGo').classList.contains('is-busy') }));
    ok('a photo with no panel in it says it could not read it and fills nothing', nr.p === '' && /Could not/.test(nr.small) && !nr.busy, nr);
    await page.evaluate(() => fuCloseAll()); await page.waitForTimeout(400);
    /* a barcode nobody has offers the label straight away */
    await page.evaluate(() => fuGotCode('9399999999992', 'b', null)); await page.waitForTimeout(450);
    if (await page.$('#fuOffYes')) { await page.click('#fuOffYes'); await page.waitForTimeout(700); }
    ok('a barcode with no match offers to scan the nutrition label', (await page.$('#fuOwn #fuLabelGo')) !== null, await page.evaluate(() => [...document.querySelectorAll('.fu-sheet')].map((s) => s.id + ':' + s.className + ':' + s.textContent.slice(0, 80))));
    await c.close();
  }

  /* ── A PHOTO OF WHAT YOU ATE, AND WATER AS A TAB. The add page's
     History tiles are Barcode scan, Copy meal, Photo and Quick add; Photo
     reads a panel, a meal-prep sticker or a menu screenshot ON THE PHONE
     into Enter macros, and the website takes the same text pasted. Water
     is the fourth tab, the same body as the water sheet. ── */
  {
    console.log('\n  a photo of what you ate, and the water tab');
    const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAIAAAACUFjqAAAAEklEQVR4nGP4z8CAB+GTG8HSALfKY52fTcuYAAAAAElFTkSuQmCC', 'base64');
    /* fifty-odd shapes people photograph, each with what it must read, and
       junk that must read as nothing: a receipt, a gate, an oven, a goal */
    const PX = JSON.parse(require('fs').readFileSync(path.join(__dirname, 'fixtures', 'fuel2-photos.json'), 'utf8'));
    const LX = JSON.parse(require('fs').readFileSync(path.join(__dirname, 'fixtures', 'fuel2-labels.json'), 'utf8'));
    const web = await ctx({ v: 1 });
    const pr = await web.page.evaluate(([PX, LX]) => {
      const bad = PX.map((f) => {
        const r = fuPhotoParse(f.lines || fuPhotoText(f.text.join('\n'))), w = f.want, e = [];
        ['p', 'c', 'f'].forEach((k) => { if (!(k in w)) return; const v = w[k]; if (v === null ? r[k] !== null : (r[k] === null || Math.abs(r[k] - v) > 0.15)) e.push(k + ' ' + r[k] + ' not ' + v); });
        if ('e' in w && (w.e === null ? r.e !== null : (r.e === null || Math.abs(r.e - w.e) > w.e * 0.02))) e.push('e ' + r.e + ' not ' + w.e);
        if ('eu' in w && r.eu !== w.eu) e.push('eu ' + r.eu);
        if ('w' in w && Math.abs(r.w - w.w) > 0.5) e.push('w ' + r.w + ' not ' + w.w);
        if ('n' in w && r.n !== w.n) e.push('n "' + r.n + '" not "' + w.n + '"');
        return e.length ? f.name + ': ' + e.join(', ') : null;
      }).filter(Boolean);
      /* every panel the label reader reads, read again as a photo: by the
         serving it prints, or per 100 g where it prints none */
      let panel = 0;
      const lbad = LX.map((f) => {
        const r = fuPhotoParse(f.lines), w = f.want; if (r.src !== 'panel') return null; panel++;
        const m = r.w / 100, e = [];
        ['p', 'c', 'f'].forEach((k) => { const v = w[k]; if (v === undefined) return; const x = v === null ? null : v * m; if (x === null ? r[k] !== null : (r[k] === null || Math.abs(r[k] - x) > Math.max(0.2, x * 0.04))) e.push(k + ' ' + r[k] + ' not ' + x); });
        if (w.sq != null && Math.abs(r.w - w.sq) > 0.5) e.push('w ' + r.w + ' not ' + w.sq);
        return e.length ? f.name + ': ' + e.join(', ') : null;
      }).filter(Boolean);
      const dmg = [fuPhotoParse(null), fuPhotoParse([{ t: 5 }, null, { t: '' }]), fuPhotoParse('Protein 40g')].every((r) => !fuPhotoHas(r) && r.n === '' && r.w === 0);
      return { bad, lbad, panel, dmg };
    }, [PX, LX]);
    ok('every one of ' + PX.length + ' photo shapes reads to its serving: menus, stickers, screenshots, lines split across rows, columns, and junk that reads as nothing', PX.length >= 45 && pr.bad.length === 0, pr.bad.slice(0, 6));
    ok('a panel goes to the label reader and comes back by its serving, for every one of ' + LX.length + ' panels it routes there', pr.panel >= 100 && pr.lbad.length === 0, { panel: pr.panel, bad: pr.lbad.slice(0, 4) });
    ok('a damaged reply from the reader reads as nothing, never a figure, a weight or a name', pr.dmg);

    /* THE WATER TAB is the water sheet's body on the add page: the day's
       figure, its fill, the bottles, an amount typed and the list */
    await web.page.evaluate(() => { const d = fuDayW(tk()); d.w = [600, 250]; S.wa.goal = 3000; S.wa.adds = [600, 1500]; fuSave(); fuRender(); fuAddSheet('l', tk()); });
    await web.page.waitForTimeout(450);
    const tr = await web.page.evaluate(() => [...document.querySelectorAll('.fu-atab')].map((x) => x.textContent).join('|'));
    ok('the add page\'s tabs are History, My Meals, My Recipes and Water', tr === 'History|My Meals|My Recipes|Water', tr);
    /* FOUR TABS GO ACROSS THE SMALLEST PHONE: at 320 the row scrolled,
       and Water, the tab this added, was the one cut at the edge */
    {
      const sm = await ctx({ v: 1 }, { ctx: { viewport: { width: 320, height: 640 } } });
      await sm.page.evaluate(() => fuAddSheet('l', tk())); await sm.page.waitForTimeout(450);
      const fx = await sm.page.evaluate(() => { const r = document.querySelector('.fu-atabs'), rr = r.getBoundingClientRect(), t = [...r.children].map((x) => x.getBoundingClientRect()); return { sw: r.scrollWidth, cw: r.clientWidth, n: t.length, last: Math.round(t[t.length - 1].right), right: Math.round(rr.right), h: Math.min.apply(null, t.map((x) => Math.round(x.height))) }; });
      ok('at 320 wide the four tabs go across with none cut off, each 44px to press', fx.n === 4 && fx.sw <= fx.cw && fx.last <= fx.right && fx.h >= 44, fx);
      await sm.c.close();
    }
    await web.page.click('#fuTabW'); await web.page.waitForTimeout(300);
    const wv = () => web.page.evaluate(() => {
      const t = document.getElementById('fuWaterTab'), fl = t && t.querySelector('.fu-wfill'), fi = fl && fl.querySelector('i');
      return { on: (document.querySelector('.fu-atab.is-on') || {}).id, fig: t && t.querySelector('.fu-fig').textContent, fill: fi ? Math.round(fi.getBoundingClientRect().width / fl.getBoundingClientRect().width * 100) : -1,
        bumps: t ? [...t.querySelectorAll('.fu-wtiles button')].map((x) => x.textContent).join('|') : '', pc: t && t.querySelector('.fu-wpc').textContent, rows: t ? t.querySelectorAll('.fu-row').length : -1, w: fuDayOf(tk()).w.join(),
        tiles: getComputedStyle(document.querySelector('#fuAddBody .fu-tiles')).display, today: document.querySelector('#fuWater .fu-big').textContent };
    });
    const w1 = await wv();
    ok('Water is the day\'s figure against the goal, a fill in proportion, the bottles you carry and the day\'s list, with no tiles over it',
      w1.on === 'fuTabW' && w1.fig === '0.9 L of 3 L' && Math.abs(w1.fill - 28) <= 1 && w1.bumps === '+600 ml|+1.5 L|Custom' && w1.pc === '28%' && w1.rows === 2 && w1.tiles === 'none', w1);
    /* pressed only if it is there: a missing bottle fails the check below rather than hanging the file */
    { const ch = await web.page.$$('#fuWaterTab .fu-wbump'); if (ch[1]) await ch[1].click(); await web.page.waitForTimeout(300); }
    const w2 = await wv();
    ok('a bottle logs it there and then, and the tab, Today\'s card and the record all say so', w2.w === '600,250,1500' && w2.fig === '2.4 L of 3 L' && Math.abs(w2.fill - 78) <= 1 && w2.rows === 3 && /^2\.4 L/.test(w2.today), w2);
    if (await web.page.isVisible('#fuToast button')) await web.page.click('#fuToast button'); await web.page.waitForTimeout(300);
    const w3 = await wv();
    ok('and Undo takes it back off, from the tab as well', w3.w === '600,250' && w3.fig === '0.9 L of 3 L' && w3.rows === 2, w3);
    ok('the amount box waits behind Custom', !(await web.page.isVisible('#fuWaterTab input')));
    await web.page.click('#fuWaterTab .is-cu'); await web.page.waitForTimeout(200);
    await web.page.fill('#fuWaterTab input', '0.4'); await web.page.click('#fuWaterTab .fu-btn'); await web.page.waitForTimeout(300);
    await web.page.click('#fuWaterTab .fu-row .fu-plus >> nth=0'); await web.page.waitForTimeout(300);
    const w4 = await wv();
    ok('an amount typed is added, and a take-off takes that one off with Undo offered', w4.w === '250,400' && w4.rows === 2 && /Took off 0\.6 L/.test(await txt(web.page, '#fuToast')), w4);
    /* THE ONE BODY: the water sheet Today's card opens says what the tab says */
    await web.page.evaluate(() => { fuCloseAll(); }); await web.page.waitForTimeout(400);
    await web.page.click('#fuWater .fu-wbody'); await web.page.waitForTimeout(450);
    const ws = await web.page.evaluate(() => ({ fig: document.querySelector('#fuWaterSheet .fu-fig').textContent, fill: !!document.querySelector('#fuWaterSheet .fu-wfill'), rows: document.querySelectorAll('#fuWaterSheet .fu-row').length, bumps: [...document.querySelectorAll('#fuWaterSheet .fu-wtiles button')].map((x) => (x.querySelector('svg') ? '' : 'no icon ') + x.textContent).join() }));
    ok('the water sheet is the same body: the same figure, fill and list, and your two bottles and Custom as icons', ws.fig === '0.7 L of 3 L' && ws.fill && ws.rows === 2 && ws.bumps === '+600 ml,+1.5 L,Custom', ws);
    /* A SEARCH TYPED ON WATER IS HISTORY'S, and the box never moves */
    await web.page.evaluate(() => { fuCloseAll(); fuAddSheet('l', tk(), { tab: 'w' }); }); await web.page.waitForTimeout(450);
    const tabTop = await web.page.evaluate(() => Math.round(document.querySelector('.fu-atabs').getBoundingClientRect().top));
    await web.page.fill('#fuQ', 'chick'); await web.page.waitForTimeout(250);
    const sw = await web.page.evaluate(() => ({ local: !!document.getElementById('fuLocal'), water: !!document.getElementById('fuWaterTab'), lit: document.querySelectorAll('.fu-atab.is-on').length, ph: document.getElementById('fuQ').placeholder, top: Math.round(document.querySelector('.fu-atabs').getBoundingClientRect().top) }));
    ok('typing on Water is a search of everything, as on History, and the tabs stay where they were', sw.local && !sw.water && sw.lit === 0 && sw.ph === 'Search or type a meal' && sw.top === tabTop, sw);

    /* THE PHOTO TILE, third, beside Quick add */
    await web.page.evaluate(() => { fuCloseAll(); fuAddSheet('l', tk()); }); await web.page.waitForTimeout(450);
    const pt = await web.page.evaluate(() => { const b = [...document.querySelectorAll('#fuAddBody .fu-tiles button')], r = (n) => n.getBoundingClientRect(); const ph = document.getElementById('fuAddPhoto'), q = document.getElementById('fuAddOwn');
      const d = document.createElement('div'); d.innerHTML = IC.camera;
      return { ids: b.map((x) => x.id).join('|'), next: ph && Math.abs(r(q).left - r(ph).right - 8) < 2 && Math.abs(r(q).top - r(ph).top) < 1, cam: ph && ph.querySelector('svg').outerHTML === d.firstChild.outerHTML, inp: (() => { const i = document.getElementById('fuPhotoIn'); return i ? i.type + '|' + i.accept + '|' + i.hasAttribute('capture') : ''; })() };
    });
    ok('Photo is the third of the four ways to add, under a camera', pt.ids === 'fuAddScan|fuAddCopy|fuAddPhoto|fuAddOwn' && pt.cam, pt);
    /* THE WEBSITE HAS NO READER: a photo goes to the AI if you say it may, and otherwise the same tile takes the text, pasted */
    const reqs = []; web.page.on('request', (rq) => { if (!/^http:\/\/(127\.0\.0\.1|localhost)/.test(rq.url()) && !/^(data|blob):/.test(rq.url())) reqs.push(rq.url()); });
    const [fc] = await Promise.all([web.page.waitForEvent('filechooser'), web.page.click('#fuAddPhoto')]); await fc.setFiles({ name: 'photo.png', mimeType: 'image/png', buffer: PNG }); await web.page.waitForTimeout(450);
    ok('on the website Photo opens the camera and the library, and asks before the photo goes anywhere', await web.page.locator('#fuPhAsk').count() === 1 && reqs.length === 0, reqs);
    await web.page.click('#fuPhNo'); await web.page.waitForTimeout(450);
    const pa = await web.page.evaluate(() => ({ top: stack.map((s) => s.el.id).join(), title: (document.querySelector('#fuPaste h2') || {}).textContent, go: (document.getElementById('fuPasteGo') || {}).disabled, back: !!document.querySelector('#fuPaste .fu-hbk') }));
    ok('and told not to, it is Paste from a photo, its button waiting for figures', pa.top === 'fuPaste' && /Paste/.test(pa.title) && pa.go && pa.back, pa);
    if (pa.top === 'fuPaste') {
    await web.page.fill('#fuPasteT', 'Chicken burrito bowl\n620 Cal \u00b7 P 45g C 60g F 18g'); await web.page.waitForTimeout(300);
    const pr2 = await web.page.evaluate(() => ({ rd: document.getElementById('fuPasteRead').textContent, go: document.getElementById('fuPasteGo').disabled }));
    ok('the text is read as it goes in, and says what it found', pr2.rd === '620 kcal \u00b7 protein 45 g \u00b7 carbs 60 g \u00b7 fat 18 g' && !pr2.go, pr2);
    await web.page.click('#fuPasteGo'); await web.page.waitForTimeout(450);
    const po = await web.page.evaluate(() => ({ top: stack.map((s) => s.el.id).join(), p: fuOwnp.value, c: fuOwnc.value, f: fuOwnf.value, n: fuOwnN.value, said: fuLabelSaid.textContent, shown: !fuLabelSaid.hidden, focus: document.activeElement.id, go: fuOwnGo.textContent }));
    ok('which fills Enter macros by the serving, names it, says what the photo said, and leaves the caret in Name', po.top === 'fuOwn' && po.p === '45' && po.c === '60' && po.f === '18' && po.n === 'Chicken burrito bowl' && po.said === 'The photo says 620 kcal' && po.shown && po.focus === 'fuOwnN' && po.go === 'Add to lunch', po);
    await web.page.click('#fuOwn .fu-hbk'); await web.page.waitForTimeout(450);
    const pb = await web.page.evaluate(() => ({ top: stack.map((s) => s.el.id).join(), t: (document.getElementById('fuPasteT') || {}).value }));
    await web.page.click('#fuPaste .fu-hbk'); await web.page.waitForTimeout(450);
    const pb2 = await web.page.evaluate(() => stack.map((s) => s.el.id).join() + '|' + (document.querySelector('.fu-atab.is-on') || {}).id);
    ok('the way back is the pasted text, kept, and then the add page on History', pb.top === 'fuPaste' && /burrito/.test(pb.t) && pb2 === 'fuAdd|fuTabH', { pb, pb2 });
    }
    ok('none of it left the phone', reqs.length === 0, reqs);
    await web.c.close();

    /* THE APP: the iPhone reads the photo, and Enter macros comes up filled */
    let LINES = [];
    const { c, page } = await ctx({ v: 1 });
    await c.exposeBinding('__lines', () => LINES);
    await c.addInitScript(() => {
      window.__sent = 0;
      window.Capacitor = { isNativePlatform: () => true, Plugins: { FuelWidgets: {
        readText: async (o) => { window.__sent++; const l = await window.__lines(); await new Promise((r) => setTimeout(r, 300)); return { lines: l }; },
        setSnapshot: async () => {}, caps: async () => ({ group: false }) } } };
    });
    await page.reload(); await page.waitForTimeout(400);
    const L = (rows) => rows.map((t, i) => ({ t, x: 0.08, y: 0.1 + i * 0.05, w: 0.8, h: 0.035 }));
    const nreq = []; page.on('request', (rq) => { if (!/^http:\/\/(127\.0\.0\.1|localhost)/.test(rq.url()) && !/^(data|blob):/.test(rq.url())) nreq.push(rq.url()); });
    const shoot = async (rows) => { LINES = L(rows); await page.setInputFiles('#fuPhotoIn', { name: 'photo.png', mimeType: 'image/png', buffer: PNG }); };
    await page.evaluate(() => fuAddSheet('d', tk())); await page.waitForTimeout(450);
    const inp = await page.evaluate(() => { const i = document.getElementById('fuPhotoIn'); return i.accept + '|' + i.hasAttribute('capture'); });
    ok('the photo comes from the camera or the library: an image, with no capture to force the camera', inp === 'image/*|false', inp);
    await shoot(['Grilled chicken wrap', '650 Cal', 'Protein 42g \u00b7 Carbs 55g \u00b7 Fat 26g']);
    await page.waitForTimeout(120);
    const bz = await page.evaluate(() => { const t = document.getElementById('fuAddPhoto'); return { busy: t.classList.contains('is-busy'), word: t.querySelector('span:not(.fu-spin)').textContent, label: t.getAttribute('aria-label'), spin: getComputedStyle(t.querySelector('.fu-spin')).display, ic: getComputedStyle(t.querySelector('.fu-ic')).display }; });
    ok('the tile says it is reading while the phone reads: a ring where the camera was', bz.busy && /Reading/.test(bz.word) && bz.label === 'Reading the photo\u2026' && bz.spin !== 'none' && bz.ic === 'none', bz);
    /* a second press while it reads opens no second picker */
    const again2 = await page.evaluate(() => { let n = 0; const i = document.getElementById('fuPhotoIn'), was = i.click; i.click = function () { n++; }; document.getElementById('fuAddPhoto').click(); i.click = was; return n; });
    ok('a press on the tile while it reads is not a second photo', again2 === 0, again2);
    await page.waitForTimeout(700);
    const nf = await page.evaluate(() => ({ top: stack.map((s) => s.el.id).join(), p: fuOwnp.value, c: fuOwnc.value, f: fuOwnf.value, n: fuOwnN.value, said: fuLabelSaid.textContent, focus: document.activeElement.id, sent: window.__sent }));
    ok('read on the phone, the photo fills Enter macros, its name, and what it said', nf.top === 'fuOwn' && nf.sent === 1 && nf.p === '42' && nf.c === '55' && nf.f === '26' && nf.n === 'Grilled chicken wrap' && nf.said === 'The photo says 650 kcal' && nf.focus === 'fuOwnN', nf);
    await page.click('#fuOwnGo'); await page.waitForTimeout(450);
    const lg = await page.evaluate(() => { const e = fuDayOf(tk()).e.slice(-1)[0]; return e ? { m: e.m, n: e.fd.n, p: e.fd.per.p, c: e.fd.per.c, f: e.fd.per.f, mine: S.mine.some((x) => x.n === e.fd.n), open: stack.length } : null; });
    ok('Add logs it to the meal the add page was on, as Quick add does, and keeps it, since it has a name', lg && lg.m === 'd' && lg.n === 'Grilled chicken wrap' && lg.p === 42 && lg.c === 55 && lg.f === 26 && lg.mine && lg.open === 0, lg);
    /* calories with no macros: Fuel logs macros, so the boxes wait for them */
    await page.evaluate(() => fuAddSheet('d', tk())); await page.waitForTimeout(450);
    const n0 = await page.evaluate(() => fuDayOf(tk()).e.length);
    /* with no macros in it, it is something for the AI to look at, and that is asked: told no, it is as it always was */
    const no = async () => { const at = await page.locator('#fuPhAsk').count(); await page.click('#fuPhNo', { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(450); return at === 1; };
    await shoot(['Large flat white', '180 Cal']); await page.waitForTimeout(900); const ask1 = await no();
    const co = await page.evaluate(() => ({ top: stack.map((s) => s.el.id).join(), p: fuOwnp.value, c: fuOwnc.value, f: fuOwnf.value, n: fuOwnN.value, said: fuLabelSaid.textContent, k: fuOwnK.textContent, e: fuOwnE.value }));
    ok('a photo with calories and no macros says so, fills the energy, and leaves the three boxes empty to type', ask1 && co.top === 'fuOwn' && co.p === '' && co.c === '' && co.f === '' && co.n === 'Large flat white' && co.said === 'The photo says 180 kcal, but not its protein, carbs or fat' && co.k === '180' && co.e === '180', co);
    await page.click('#fuOwnGo'); await page.waitForTimeout(300);
    ok('and a bare calorie figure is never logged on its own', await page.evaluate(() => fuDayOf(tk()).e.length) === n0 && /protein, carbs or fat/.test(await txt(page, '#fuToast')));
    /* the read energy and the macros' energy more than 15% apart: both are shown */
    await page.click('#fuOwn .fu-hbk'); await page.waitForTimeout(450);
    await shoot(['Pad thai 620 Cal', 'P 20g C 30g F 10g']); await page.waitForTimeout(900);
    const dz = await page.evaluate(() => ({ said: fuLabelSaid.textContent, n: fuOwnN.value }));
    ok('where the photo\'s energy and its macros disagree by more than 15%, the line shows both to check', dz.said === 'The photo says 620 kcal \u00b7 its macros make 290 kcal' && dz.n === 'Pad thai', dz);
    await page.click('#fuOwn .fu-hbk'); await page.waitForTimeout(450);
    await shoot(['Bun cha 560 Cal', 'P 30g C 65g F 20g']); await page.waitForTimeout(900);
    ok('and within 15% it shows the photo\'s figure alone', await txt(page, '#fuLabelSaid') === 'The photo says 560 kcal');
    /* the way back is the add page, on the tab it was on */
    await page.click('#fuOwn .fu-hbk'); await page.waitForTimeout(450);
    const bk = await page.evaluate(() => stack.map((s) => s.el.id).join() + '|' + (document.querySelector('.fu-atab.is-on') || {}).id + '|' + document.getElementById('fuAddPhoto').classList.contains('is-busy'));
    ok('the way back from Enter macros is the add page on History, the tile at rest', bk === 'fuAdd|fuTabH|false', bk);
    /* a photo with nothing in it says so and opens nothing */
    await shoot(['Woolworths', 'Total $14.90', 'Order #12345', '9:41 AM']); await page.waitForTimeout(900); const ask2 = await no();
    const jk = await page.evaluate(() => ({ top: stack.map((s) => s.el.id).join(), busy: document.getElementById('fuAddPhoto').classList.contains('is-busy'), t: document.getElementById('fuToast').textContent }));
    ok('a photo with no calories or macros in it says so and stays on the add page', ask2 && jk.top === 'fuAdd' && !jk.busy && /No calories or macros/.test(jk.t), jk);
    /* AN INGREDIENT, photographed: the figures go to the recipe */
    await page.evaluate(() => { fuCloseAll(); window.__got = null; fuAddSheet('d', tk(), { pick: function (x) { window.__got = x; return function () {}; } }); }); await page.waitForTimeout(450);
    const pti = await page.$$eval('#fuAddBody .fu-tiles button', (b) => b.map((x) => x.id).join('|') + '|' + getComputedStyle(b[0].parentNode).gridTemplateColumns.split(' ').length);
    await shoot(['Tomato passata', 'Serving size 100g', 'Protein 1.6g', 'Carbs 7g', 'Fat 0.2g']); await page.waitForTimeout(900);
    const pg = await page.evaluate(() => ({ go: fuOwnGo.textContent, p: fuOwnp.value, w: fuOwnW.value }));
    await page.click('#fuOwnGo'); await page.waitForTimeout(450);
    const gi = await page.evaluate(() => window.__got && { n: window.__got.fd.n, p: window.__got.fd.per.p, logged: fuDayOf(tk()).e.some((x) => x.fd.n === 'Tomato passata') });
    ok('finding an ingredient offers Photo between Barcode scan and Enter macros, three to a row', pti === 'fuAddScan|fuAddPhoto|fuAddOwn|3', pti);
    ok('and a photographed ingredient goes to the recipe, logged nowhere', pg.go === 'Add to recipe' && pg.p === '1.6' && pg.w === '100' && gi && gi.n === 'Tomato passata' && Math.abs(gi.p - 1.6) < 0.01 && !gi.logged, { pg, gi });
    ok('the photo is read on the phone: nothing in any of it left the phone', nreq.length === 0, nreq);
    await c.close();
  }

  /* ── RECIPES: made once, eaten a serving at a time ── */
  {
    console.log('\n  recipes');
    const { c, page } = await ctx({ v: 1, off: true, tg: { goal: 'keep', own: { p: 150, c: 200, f: 60 } } });
    const top = () => page.evaluate(() => stack.length ? stack[stack.length - 1].el.id : '');
    const dayN = () => page.evaluate(() => (S.log[tk()] ? S.log[tk()].e.length : 0));
    await page.evaluate(() => fuAddSheet('d', tk())); await page.waitForTimeout(450);
    /* WHERE THE BUTTONS ARE IS WHERE MYFITNESSPAL HAS THEM: back top left,
       the meal in the middle as its own picker, search, the four tabs, the
       tiles with Barcode scan first and Quick add last */
    const lay = await page.evaluate(() => {
      const hd = document.querySelector('#fuAdd .fu-sh-hd'), r = (n) => n && n.getBoundingClientRect();
      const bk = hd.querySelector('.fu-hbk'), mb = document.getElementById('fuAddMeal'), q = document.getElementById('fuQ'), tb = document.querySelector('.fu-atabs'), tl = document.querySelector('#fuAddBody .fu-tiles');
      return { back: bk && r(bk).left < 80, x: !!hd.querySelector('.fu-x'), meal: mb && r(mb).left <= 27 && r(mb).top >= r(bk).bottom && parseFloat(getComputedStyle(mb.querySelector('span')).fontSize) >= 26, seg: !!document.querySelector('#fuAddBody .fu-seg'),
        tabs: [...document.querySelectorAll('.fu-atab')].map((x) => x.textContent), on: (document.querySelector('.fu-atab.is-on') || {}).textContent,
        order: r(q).top < r(tb).top && r(tb).top < r(tl).top, tiles: [...tl.querySelectorAll('button span')].map((x) => x.textContent) };
    });
    ok('the add page: back top left, the meal under it as the page\'s title, no meal bar, search then tabs then tiles', lay.back && !lay.x && lay.meal && !lay.seg && lay.order, lay);
    ok('the tabs are History, My Meals, My Recipes and Water, opening on History: there is no My Foods', lay.tabs.join() === 'History,My Meals,My Recipes,Water' && lay.on === 'History', lay);
    ok('Barcode scan is first and Quick add last', lay.tiles[0] === 'Barcode' && lay.tiles[3] === 'Quick add', lay.tiles);
    /* WHICH MEAL IS FOUR ICONS, the one it is on lit, on request: it was the phone's wheel of four words */
    await page.click('#fuAddMeal'); await page.waitForTimeout(450);
    const wm = await page.evaluate(() => ({ t: [...document.querySelectorAll('#fuWhich .fu-popi')].map((b) => b.textContent + (b.getAttribute('aria-checked') === 'true' ? '*' : '')).join(), own: new Set([...document.querySelectorAll('#fuWhich svg')].map((x) => x.innerHTML)).size, said: document.querySelector('#fuAddMeal .fu-mealtap').getAttribute('aria-label') }));
    await page.evaluate(() => { const b = document.querySelectorAll('#fuWhich .fu-popi')[1]; if (b) b.click(); }); await page.waitForTimeout(400);
    ok('the meal at the top opens a card of the four, an icon each, with the one it is on lit', /^Breakfast\*?,Lunch\*?,Dinner\*?,Snacks\*?$/.test(wm.t) && (wm.t.match(/\*/g) || []).length === 1 && wm.own === 4 && wm.t.indexOf(wm.said.replace('Meal, ', '') + '*') >= 0 && await page.locator('#fuWhich').count() === 0, wm);
    ok('the meal in the middle changes the meal', await txt(page, '#fuAddMeal span') === 'Lunch' && /lunch/.test(await page.getAttribute('#fuAdd', 'aria-label')));
    await page.selectOption('#fuAddMeal select', 'd'); await page.waitForTimeout(200);
    await page.click('#fuTabR'); await page.waitForTimeout(300);
    ok('the add page offers to create a recipe under My Recipes', (await page.$('#fuRecipeNew')) !== null && (await page.$('#fuRecent')) === null);
    /* NO RECIPES IS FUEL'S POT, A HEADLINE AND ONE LINE, under the tile and
       centred, where MyFitnessPal draws its loaf; a search that finds none
       is a plain line, not the picture */
    const rce = await page.evaluate(() => {
      const e = document.getElementById('fuRcEmpty'), t = document.getElementById('fuRecipeNew'); if (!e || !t) return { e: !!e };
      const r = (n) => n.getBoundingClientRect(), er = r(e), ic = e.querySelector('svg'), ir = ic && r(ic);
      return { pot: !!ic && (() => { const t = document.createElement('div'); t.innerHTML = IC.pot; return t.querySelector('path').getAttribute('d') === ic.querySelector('path').getAttribute('d'); })(), b: (e.querySelector('b') || {}).textContent, p: (e.querySelector('p') || {}).textContent, under: ir && ir.top > r(t).bottom + 40, mid: ir && Math.abs((ir.left + ir.right) / 2 - innerWidth / 2) <= 4, big: ir && ir.width >= 40, center: getComputedStyle(e).textAlign === 'center' };
    });
    ok('no recipes yet is Fuel\'s pot, a headline and one line, centred under Create recipe', rce.pot && !!rce.b && !!rce.p && rce.under && rce.mid && rce.big && rce.center, rce);
    await page.fill('#fuQ', 'zzz'); await page.waitForTimeout(150);
    ok('a recipe search that finds nothing is the plain line, not the picture', (await page.$('#fuRcEmpty')) === null && /None of your recipes/.test(await txt(page, '#fuRes .fu-anone')));
    await page.fill('#fuQ', ''); await page.waitForTimeout(150);
    await page.click('#fuRecipeNew'); await page.waitForTimeout(450);
    ok('which opens a new recipe in its place, with no ingredients yet', await top() === 'fuRecipe' && (await page.$('#fuRcNone')) !== null && await page.evaluate(() => stack.length) === 1);
    await page.fill('#fuRcN', 'Test stew'); await page.fill('#fuRcSv', '4');
    /* an ingredient found by search, with an amount chosen on its page */
    await page.click('#fuRcAdd'); await page.waitForTimeout(450);
    const pk = await page.evaluate(() => ({ top: stack[stack.length - 1].el.id, title: document.querySelector('#fuAdd h2').textContent, seg: !!document.querySelector('#fuAddBody .fu-seg'), copy: !!document.getElementById('fuAddCopy'), water: !!document.getElementById('fuTabW'), scan: !!document.getElementById('fuAddScan'), photo: !!document.getElementById('fuAddPhoto'), own: !!document.getElementById('fuAddOwn'), rc: !!document.getElementById('fuRecipes') }));
    ok('Add ingredient is the search with no meal to pick, no Copy meal or Water, and no recipes in it', pk.top === 'fuAdd' && pk.title === 'Add ingredient' && !pk.seg && !pk.copy && !pk.water && pk.scan && pk.photo && pk.own && !pk.rc, pk);
    /* FINDING AN INGREDIENT IS ONE LIST: the first hit is the Best match
       and the rest More results, as MyFitnessPal's ingredient search is,
       and Open Food Facts lands in that same list once it is asked */
    await page.fill('#fuQ', 'chicken'); await page.waitForTimeout(250);
    const bm = await page.evaluate(() => {
      const caps = [...document.querySelectorAll('#fuRes .fu-cap')], r = (n) => n.getBoundingClientRect(), b = document.getElementById('fuBest'), m = document.getElementById('fuMore');
      return { caps: caps.map((x) => x.textContent).join('|'), best: b ? b.children.length : 0, more: m ? m.children.length : 0, local: !!document.getElementById('fuLocal'),
        order: b && m && r(caps[0]).bottom <= r(b).top + 1 && r(b).bottom <= r(caps[1]).top && r(caps[1]).bottom <= r(m).top + 1,
        first: b && b.querySelector('b').textContent, want: fuLocalMatch('chicken')[0].n };
    });
    ok('an ingredient search is Best match over the first hit, More results over the rest', bm.caps === 'Best match|More results' && bm.best === 1 && bm.more >= 1 && !bm.local && bm.order && bm.first === bm.want, bm);
    await page.click('#fuOffGo'); await page.waitForTimeout(600);
    const bo = await page.evaluate(() => ({ caps: [...document.querySelectorAll('#fuRes .fu-cap')].map((x) => x.textContent).join('|'), off: !!document.getElementById('fuOffList'), more: [...document.querySelectorAll('#fuMore b')].map((x) => x.textContent), n: fuLocalMatch('chicken').length }));
    ok('and the database\'s answers join More results, under the same two headings', bo.caps === 'Best match|More results' && !bo.off && bo.more.length > bo.n - 1, bo);
    await page.fill('#fuQ', 'rump'); await page.waitForTimeout(250);
    await page.click('#fuBest .fu-row'); await page.waitForTimeout(450);
    const fp = await page.evaluate(() => ({ title: document.querySelector('#fuFood h2').textContent, go: document.getElementById('fuFoodGo').textContent, meal: !!document.getElementById('fuMealSel'), days: !!document.getElementById('fuMDays') }));
    ok('the food opens as an ingredient: Add, no meal and no days', fp.title === 'Add ingredient' && fp.go === 'Add' && !fp.meal && !fp.days, fp);
    await page.selectOption('#fuSvs', { label: '1 steak' }).catch(() => {});
    await page.fill('#fuQty', '2'); await page.click('#fuFoodGo'); await page.waitForTimeout(450);
    ok('Add goes back to the recipe with the steak in it, the name and servings kept', await top() === 'fuRecipe' && await page.inputValue('#fuRcN') === 'Test stew' && await page.inputValue('#fuRcSv') === '4' && await page.locator('#fuRcItems .fu-ent').count() === 1);
    /* the + puts one in at the amount shown and stays for the next */
    await page.click('#fuRcAdd'); await page.waitForTimeout(450);
    await page.fill('#fuQ', 'white rice'); await page.waitForTimeout(250);
    await page.click('#fuBest .fu-qadd'); await page.waitForTimeout(300);
    ok('the + adds it and stays on the search', await top() === 'fuAdd');
    /* typed in: Enter macros hands one serving to the recipe */
    await page.click('#fuAddOwn'); await page.waitForTimeout(450);
    ok('Enter macros says it adds to the recipe', await txt(page, '#fuOwnGo') === 'Add to recipe');
    await page.fill('#fuOwnN', 'Sauce'); await page.fill('#fuOwnp', '2'); await page.fill('#fuOwnc', '20'); await page.fill('#fuOwnf', '4');
    await page.click('#fuOwnGo'); await page.waitForTimeout(450);
    ok('and goes back to the recipe with three ingredients', await top() === 'fuRecipe' && await page.locator('#fuRcItems .fu-ent').count() === 3);
    /* scanned: the product is an ingredient, and Back out of a scan is the recipe */
    await page.click('#fuRcScan'); await page.waitForTimeout(500);
    await page.click('#fuScan .fu-x'); await page.waitForTimeout(450);
    ok('Back out of a scan is back to the recipe, with nothing lost', await top() === 'fuRecipe' && (await page.$('#fuScan')) === null && await page.inputValue('#fuRcN') === 'Test stew' && await page.locator('#fuRcItems .fu-ent').count() === 3);
    await page.click('#fuRcScan'); await page.waitForTimeout(500);
    await page.fill('#fuScanIn', '9300633812348'); await page.press('#fuScanIn', 'Enter'); await page.waitForTimeout(900);
    ok('a scanned product opens as an ingredient', await top() === 'fuFood' && await txt(page, '#fuFoodGo') === 'Add' && (await page.$('#fuScan')) === null);
    await page.click('#fuFoodGo'); await page.waitForTimeout(450);
    ok('and goes into the recipe', await top() === 'fuRecipe' && await page.locator('#fuRcItems .fu-ent').count() === 4);
    ok('nothing was logged while the recipe was made', await dayN() === 0);
    /* an ingredient opens to change its amount, and to come out */
    await page.click('#fuRcItems .fu-ent >> nth=0'); await page.waitForTimeout(450);
    ok('an ingredient opens on its amount, with Save and Remove', await txt(page, '#fuFoodGo') === 'Save' && await page.inputValue('#fuQty') === '2' && (await page.$('#fuFoodRm')) !== null);
    await page.fill('#fuQty', '1'); await page.click('#fuFoodGo'); await page.waitForTimeout(450);
    await page.click('#fuRcItems .fu-ent >> nth=2'); await page.waitForTimeout(450);
    await page.click('#fuFoodRm'); await page.waitForTimeout(450);
    ok('Remove takes it out and Save changed the amount', await top() === 'fuRecipe' && await page.locator('#fuRcItems .fu-ent').count() === 3 && await page.evaluate(() => !$$('#fuRcItems .fu-ent b').some(b => b.textContent === 'Sauce')));
    /* A SERVING IS THE POT OVER THE SERVINGS: the big figure is the sum of
       every ingredient's energy divided by four */
    const per = await page.evaluate(() => { var it = $$('#fuRcItems .fu-ent .fu-k').map(x => +x.textContent.replace(/,/g, '')); return { sum: it.reduce((a, b) => a + b, 0), k: +$('#fuRcK').textContent.replace(/,/g, '') }; });
    ok('the big figure is the whole recipe divided by the servings', Math.abs(per.k - per.sum / 4) <= 2, per);
    /* the stepper is a serving at a time, the ring follows, and it stops at one */
    await page.click('#fuRcMore'); await page.waitForTimeout(150);
    const up5 = { sv: await page.inputValue('#fuRcSv'), k: +(await txt(page, '#fuRcK')).replace(/,/g, '') };
    ok('+ makes it five servings and the ring a fifth of the pot', up5.sv === '5' && Math.abs(up5.k - per.sum / 5) <= 2, up5);
    await page.fill('#fuRcSv', '2'); await page.click('#fuRcLess'); await page.waitForTimeout(150);
    ok('the minus goes down to one and stops there', await page.inputValue('#fuRcSv') === '1' && await page.isDisabled('#fuRcLess'));
    const ring = await page.evaluate(() => ({ arcs: $$('#fuRcBig .a').filter((a) => a.style.opacity === '1').length, p: +$('#fuRcBig [data-k="p"]').textContent, cap: $('#fuRcCap').textContent }));
    ok('the ring is cut by where the energy comes from, with the grams beside it, and the whole pot under Ingredients', ring.arcs >= 2 && ring.p > 0 && /Ingredients · 3 · .* in all/.test(ring.cap), ring);
    /* THE FOOT IS ONE QUIET LINE, a serving's energy and how many, then Save on the white
       button and Save & log it as words under it, as every page's foot is */
    const ft = await page.evaluate(() => {
      const f = document.querySelector('#fuRecipe .fu-sh-ft'), l = document.getElementById('fuRcPer'), g = document.getElementById('fuRcGo'), s = document.getElementById('fuRcLog');
      if (!f || !l || !g || !s) return { f: !!f, l: !!l, g: !!g, s: !!s };
      const r = (n) => n.getBoundingClientRect(), lr = r(l), gr = r(g), sr = r(s);
      return { line: l.textContent, want: $('#fuRcK').textContent + ' ' + fuEU() + ' a serving \u00b7 ' + $('#fuRcSv').value + ($('#fuRcSv').value === '1' ? ' serving' : ' servings'), inFoot: f.contains(l) && f.contains(g) && f.contains(s),
        over: lr.bottom <= gr.top + 1, under: sr.top >= gr.bottom - 1 && sr.height >= 44 && gr.height >= 44,
        go: g.textContent, log: s.textContent, filled: g.classList.contains('is-log') && !s.classList.contains('is-log') };
    });
    ok('the foot is the serving and the servings in one line, over Save and, under it, Save & log it', ft.line === ft.want && ft.inFoot && ft.over && ft.under && ft.go === 'Save' && ft.log === 'Save & log it' && ft.filled, ft);
    await page.fill('#fuRcSv', '0');
    ok('servings of 0 is marked and the figure goes', await page.getAttribute('#fuRcSv', 'aria-invalid') === 'true' && await txt(page, '#fuRcK') === '\u2014' && /^\u2014 .* a serving \u00b7 \u2014 servings$/.test(await txt(page, '#fuRcPer')));
    await page.fill('#fuRcSv', '4');
    await page.click('#fuRcGo'); await page.waitForTimeout(500);
    const st = await store(page), r = st.recipes && st.recipes[0];
    ok('Save keeps it: its name, four servings, three ingredients', r && r.n === 'Test stew' && r.sv === 4 && r.items.length === 3, r);
    ok('and goes back to the add page, on My Recipes, where it is listed', await top() === 'fuAdd' && await txt(page, '.fu-atab.is-on') === 'My Recipes' && await page.locator('#fuRecipes .fu-rcrow').count() === 1);
    /* logged: two servings is half the pot, on the meal, as one food */
    const pot = await page.evaluate(() => { var t = fuItemsTot(S.recipes[0].items); return t; });
    await page.click('#fuRecipes .fu-rcrow .fu-row'); await page.waitForTimeout(450);
    ok('a recipe opens as a food, a serving at a time, with Edit recipe', await txt(page, '#fuFoodName') === 'Test stew' && await txt(page, '#fuFoodBy') === 'Recipe' && (await page.$('#fuFoodRecipe')) !== null && (await page.$('#fuMealSel')) !== null);
    ok('a food that is not Open Food Facts\' carries no credit to it', (await page.$('#fuFoodSrc')) === null);
    await page.fill('#fuQty', '2'); await page.click('#fuFoodGo'); await page.waitForTimeout(500);
    const lg = await page.evaluate(() => { var e = S.log[tk()].e; return { n: e.length, m: e[0].m, q: e[0].q, nm: e[0].fd.n, tot: fuDayTot(tk()) }; });
    ok('two servings land on dinner as one food, half the pot', lg.n === 1 && lg.m === 'd' && lg.q === 2 && lg.nm === 'Test stew' && Math.abs(lg.tot.p - pot.p / 2) < 0.2 && Math.abs(lg.tot.k - pot.k / 2) < 2, { lg, pot });
    /* edited: the recipe changes, what was eaten does not */
    const before = await page.evaluate(() => fuDayTot(tk()).k);
    await page.evaluate(() => fuAddSheet('d', tk(), { tab: 'r' })); await page.waitForTimeout(450);
    await page.click('#fuRecipes .fu-rcrow .fu-row'); await page.waitForTimeout(450);
    await page.click('#fuFoodRecipe'); await page.waitForTimeout(450);
    ok('Edit recipe opens it with what is in it', await top() === 'fuRecipe' && await page.inputValue('#fuRcSv') === '4' && await page.locator('#fuRcItems .fu-ent').count() === 3);
    await page.fill('#fuRcSv', '2'); await page.click('#fuRcGo'); await page.waitForTimeout(500);
    const ed = await page.evaluate(() => ({ sv: S.recipes[0].sv, top: stack.length ? stack[stack.length - 1].el.id : '', name: (document.getElementById('fuFoodName') || {}).textContent, k: fuDayTot(tk()).k, rec: S.recent.filter(x => x.id === 'r_' + S.recipes[0].id).map(x => x.per.p)[0], per: fuRecipeFood(S.recipes[0]).per.p }));
    ok('saved, it goes back to the recipe\'s page, now twice the serving', ed.sv === 2 && ed.top === 'fuFood' && ed.name === 'Test stew' && ed.rec === ed.per, ed);
    ok('and what was already eaten is what it was', Math.abs(ed.k - before) < 0.01, { before, ed });
    await page.evaluate(() => fuCloseAll()); await page.waitForTimeout(400);
    /* what is not saved is asked about */
    await page.evaluate(() => fuRecipeSheet(fuRecipeDraft(S.recipes[0]))); await page.waitForTimeout(450);
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    ok('an untouched recipe just closes', await page.evaluate(() => stack.length) === 0);
    await page.evaluate(() => fuRecipeSheet(fuRecipeDraft(S.recipes[0]))); await page.waitForTimeout(450);
    await page.fill('#fuRcN', 'Changed'); await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    ok('a changed one asks before it goes', await page.evaluate(() => stack.length) === 2 && /Leave without saving/.test(await page.evaluate(() => stack[1].el.getAttribute('aria-label'))));
    await page.click('text=Keep it'); await page.waitForTimeout(400);
    ok('Keep it stays on the recipe with the change', await top() === 'fuRecipe' && await page.inputValue('#fuRcN') === 'Changed');
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    await page.evaluate(() => stack[stack.length - 1].el.querySelector('.fu-sh-ft .fu-btn.is-log').click()); await page.waitForTimeout(450);
    ok('Leave throws the change away', await page.evaluate(() => stack.length) === 0 && (await store(page)).recipes[0].n === 'Test stew');
    /* on You, with a way to make one */
    await page.click('[data-v="you"]').catch(async () => { await page.evaluate(() => fuGo('you')); }); await page.waitForTimeout(400);
    await page.click('#fuRowRecipes'); await page.waitForTimeout(450);
    ok('You lists the recipes, each opening it, with Create a recipe', await page.locator('#fuYouRecipes .fu-row').count() === 1 && (await page.$('#fuYouRecipeNew')) !== null);
    await page.click('#fuYouRecipes .fu-row'); await page.waitForTimeout(450);
    ok('a recipe there opens over the list', await top() === 'fuRecipe' && await page.evaluate(() => stack.length) === 2);
    await page.click('#fuRcDel'); await settle(page); const rd = await page.evaluate(() => ({ red: document.querySelector('#fuAskS').classList.contains('is-rm'), t: document.querySelector('#fuAskS h2').textContent, n: S.recipes.length }));
    ok('Delete recipe asks first, on the red card', rd.red && rd.t === 'Delete Test stew?' && rd.n === 1, rd);
    await page.click('#fuAskS .is-log'); await page.waitForTimeout(500);
    ok('Delete recipe takes it away, with Undo', (await store(page)).recipes.length === 0 && /Deleted Test stew/.test(await txt(page, '#fuToast')));
    await page.click('#fuToast button'); await page.waitForTimeout(400);
    ok('and Undo puts it back', (await store(page)).recipes.length === 1);
    /* SAVE & LOG IT saves the same way and hands the page to the recipe's
       serving page, on the meal the add page was on; logged, it is back
       on My Recipes with the recipe in it */
    await page.evaluate(() => fuCloseAll()); await page.waitForTimeout(400);
    await page.evaluate(() => { fuGo('today'); fuAddSheet('l', tk(), { tab: 'r' }); }); await page.waitForTimeout(450);
    await page.click('#fuRecipeNew'); await page.waitForTimeout(450);
    await page.fill('#fuRcN', 'Porridge'); await page.fill('#fuRcSv', '2');
    await page.click('#fuRcAdd'); await page.waitForTimeout(450);
    await page.fill('#fuQ', 'white rice'); await page.waitForTimeout(250);
    await page.click('#fuBest .fu-qadd'); await page.waitForTimeout(300);
    await page.click('#fuAdd .fu-hbk'); await page.waitForTimeout(450);
    const n0 = await page.evaluate(() => S.log[tk()].e.filter((x) => x.fd.n === 'Porridge').length);
    await page.click('#fuRcLog'); await page.waitForTimeout(500);
    const sl = await page.evaluate(() => ({ top: stack.map((x) => x.el.id).join(), saved: S.recipes.filter((r) => r.n === 'Porridge').length, name: (document.getElementById('fuFoodName') || {}).textContent, by: (document.getElementById('fuFoodBy') || {}).textContent, meal: (document.getElementById('fuMealSel') || {}).value, go: (document.getElementById('fuFoodGo') || {}).textContent, logged: S.log[tk()].e.filter((x) => x.fd.n === 'Porridge').length }));
    ok('Save & log it saves the recipe and opens its serving page in its place, on lunch, nothing logged yet', sl.top === 'fuFood' && sl.saved === 1 && sl.name === 'Porridge' && sl.by === 'Recipe' && sl.meal === 'l' && sl.logged === n0 && /Saved Porridge/.test(await txt(page, '#fuToast')), sl);
    await page.click('#fuFoodGo'); await page.waitForTimeout(500);
    const sl2 = await page.evaluate(() => ({ top: stack.map((x) => x.el.id).join(), on: (document.querySelector('.fu-atab.is-on') || {}).textContent, rows: [...document.querySelectorAll('#fuRecipes .fu-rcrow b')].map((b) => b.textContent), e: S.log[tk()].e.filter((x) => x.fd.n === 'Porridge').map((x) => x.m + x.q) }));
    ok('logged, a serving is on lunch and the page is back on My Recipes with it listed', sl2.top === 'fuAdd' && sl2.on === 'My Recipes' && sl2.rows.indexOf('Porridge') >= 0 && sl2.e.join() === 'l1', sl2);
    await c.close();
  }
  /* ── the add page's tabs and its foot, where MyFitnessPal has them ── */
  {
    console.log('\n  the add page\'s tabs');
    const { c, page } = await ctx({ v: 1, off: true });
    await page.evaluate(() => {
      const mk = (n, br) => fuCleanFood({ id: fuId(), n, br, per: { g: 100, p: 10, c: 20, f: 5 }, sv: [{ n: '1 serving · 100 g', m: 1 }], src: 'mine' });
      S.recent = ['Chia seeds', 'Greek yoghurt', 'Honey', 'Rump', 'Rice cup', 'Granola', 'Dark chocolate', 'Cheese', 'Mayo', 'Banana', 'Apple', 'Pear'].map((n) => mk(n, 'Brand'));
      S.mine = [mk('Diced kangaroo', 'K-Roo'), mk('Pork mince', 'Butcher')];
      S.meals = [fuCleanMeal({ id: fuId(), n: 'Granola breakfast', m: 'b', items: [{ fd: S.recent[5], sn: '1 serving · 100 g', sm: 1, q: 1 }] }), fuCleanMeal({ id: fuId(), n: 'Steak dinner', m: 'd', items: [{ fd: S.recent[3], sn: '1 serving · 100 g', sm: 2, q: 1 }] })];
      S.recipes = [fuCleanRecipe({ id: 'tb', n: 'Beef stew', sv: 4, items: [{ fd: S.recent[3], sn: '1 serving · 100 g', sm: 4, q: 1 }] })];
      fuSave(); fuAddSheet('d', tk());
    });
    await settle(page);
    const tabOf = (t) => page.evaluate((t) => {
      const r = (n) => n.getBoundingClientRect(), tl = [...document.querySelectorAll('#fuAddBody .fu-tiles:not(.fu-wtiles) button')], cap = document.querySelector('#fuRes .fu-cap'), row = document.querySelector('#fuRes .fu-list > *'), q = document.getElementById('fuQ');
      const ids = [...document.querySelectorAll('[id]')].map((x) => x.id);
      return { t, words: tl.map((b) => b.textContent).join('|'), ids: tl.map((b) => b.id).join('|'), dup: ids.filter((x, i) => ids.indexOf(x) !== i), box: tl.map((b) => [r(b).left, r(b).top, r(b).width].map(Math.round).join()).join('|'),
        cap: cap && cap.textContent, capSz: cap && parseFloat(getComputedStyle(cap).fontSize), capAbove: !!(cap && row && r(cap).bottom <= r(row).top + 1), ph: q.placeholder, on: (document.querySelector('.fu-atab.is-on') || {}).textContent,
        mkrow: !!document.querySelector('#fuRes #fuRecipeNew, #fuRes .fu-mkrow') };
    }, t);
    const T = {};
    for (const t of ['M', 'R', 'W', 'H']) { await page.click('#fuTab' + t); await page.waitForTimeout(250); T[t] = await tabOf(t); }
    ok('each tab has its own tiles: History scan, copy meal, photo, quick add; My Meals create and copy previous; My Recipes create; Water none of these, its own bottle tiles are the logging',
      T.H.words === 'Barcode|Copy meal|Photo|Quick add' && T.M.words === 'Create meal|Copy previous meal' && T.R.words === 'Create recipe' && T.W.words === '', [T.H.words, T.M.words, T.R.words, T.W.words]);
    ok('a tile keeps its id where its action appears, the new ones have their own, and no id is on the page twice',
      T.H.ids === 'fuAddScan|fuAddCopy|fuAddPhoto|fuAddOwn' && T.M.ids === 'fuAddMealNew|fuAddCopy' && T.R.ids === 'fuRecipeNew' && ['H', 'M', 'R', 'W'].every((t) => !T[t].dup.length), [T.H.ids, T.M.ids, T.R.ids, T.H.dup, T.W.dup]);
    ok('the first tile on My Meals and My Recipes is one box in one place, and History\'s four share a row', T.M.box.split('|')[0] === T.R.box && new Set(T.H.box.split('|').map((x) => x.split(',')[1])).size === 1, [T.M.box, T.R.box, T.H.box]);
    ok('each tab\'s list is headed by its name, over its first row',
      T.H.cap === 'Recently logged' && T.M.cap === 'My Meals' && T.R.cap === 'My Recipes' && ['H', 'M', 'R'].every((t) => T[t].capSz >= 16 && T[t].capAbove), ['H', 'M', 'R'].map((t) => [T[t].cap, T[t].capSz, T[t].capAbove]));
    ok('the Create a recipe row has gone from the list, the tile replaces it', !T.R.mkrow);
    ok('the search says what it takes: a food or a meal on History, then my meals, my recipes', T.H.ph === 'Search or type a meal' && T.M.ph === 'Search my meals' && T.R.ph === 'Search my recipes', [T.H.ph, T.M.ph, T.R.ph]);
    /* on a tab, typing is that list cut down and nothing else */
    offReq.length = 0;
    const filt = async (t, q) => { await page.click('#fuTab' + t); await page.waitForTimeout(200); await page.fill('#fuQ', q); await page.waitForTimeout(250); await page.press('#fuQ', 'Enter'); await page.waitForTimeout(300);
      return page.evaluate(() => ({ rows: [...document.querySelectorAll('#fuRes .fu-list > * b')].map((b) => b.textContent).join('|'), caps: [...document.querySelectorAll('#fuRes .fu-cap')].map((x) => x.textContent).join('|'), go: !!document.getElementById('fuOffGo'), local: !!document.getElementById('fuLocal'), on: (document.querySelector('.fu-atab.is-on') || {}).textContent })); };
    const fm = await filt('M', 'steak'), fr = await filt('R', 'stew'), fz = await filt('R', 'zzz');
    ok('on My Meals and My Recipes typing cuts that list down, keeps the tab lit, and never offers or makes the online search',
      fm.rows === 'Steak dinner' && fm.caps === 'My Meals' && fr.rows === 'Beef stew' && [fm, fr, fz].every((x) => !x.go && !x.local) && fm.on === 'My Meals' && fz.on === 'My Recipes' && offReq.length === 0, { fm, fr, fz, off: offReq.length });
    await page.click('#fuTabH'); await page.fill('#fuQ', 'ban'); await page.waitForTimeout(250);
    const fh = await page.evaluate(() => ({ go: !!document.getElementById('fuOffGo'), local: !!document.getElementById('fuLocal'), on: document.querySelectorAll('.fu-atab.is-on').length }));
    ok('on History typing searches everything as before, with the button that asks the food database', fh.go && fh.local && fh.on === 0, fh);
    await page.fill('#fuQ', ''); await page.waitForTimeout(250);
    /* NO BAR AT THE FOOT: the page is the search, its tabs and its list. Water is
       a tile on History, weight is on You, and Solva's exercise is on Today */
    ok('the add page has no Water / Weight / Exercise bar at its foot', await page.evaluate(() => !document.querySelector('#fuAdd .fu-abar') && !document.getElementById('fuAbWater')));
    /* NO MY FOODS, AND NO CREATE A FOOD: a food you type in is kept from Enter macros,
       and found again by searching on History */
    await page.evaluate(() => { fuCloseAll(); fuAddSheet('d', tk(), { tab: 'f' }); }); await settle(page);
    const nf = await page.evaluate(() => ({ tab: !!document.getElementById('fuTabF'), food: !!document.getElementById('fuAddFood'), on: (document.querySelector('.fu-atab.is-on') || {}).textContent }));
    ok('there is no My Foods tab and no Create a food, and asking for that tab opens History', !nf.tab && !nf.food && nf.on === 'History', nf);
    await page.fill('#fuQ', 'kang'); await page.waitForTimeout(300);
    ok('a food you kept is found by searching on History', await page.evaluate(() => [...document.querySelectorAll('#fuLocal .fu-row b')].some((b) => b.textContent === 'Diced kangaroo')));
    await page.fill('#fuQ', ''); await page.waitForTimeout(250);
    await page.evaluate(() => { fuCloseAll(); fuOwnSheet('d', tk()); }); await settle(page);
    ok('Enter macros logs, with no switch asking whether to keep it', await page.evaluate(() => document.querySelector('#fuOwn h2').textContent === 'Enter macros' && !document.getElementById('fuOwnSave') && /^Add to /.test(document.getElementById('fuOwnGo').textContent)));
    /* AN INGREDIENT: the search alone, two tiles, no row of one tab */
    await page.evaluate(() => { fuCloseAll(); fuAddSheet('d', tk(), { pick: function () { return function () {}; } }); }); await settle(page);
    const pm = await page.evaluate(() => ({ tabs: document.querySelectorAll('.fu-atab').length, row: !!document.querySelector('#fuAdd .fu-atabs'), tiles: [...document.querySelectorAll('#fuAddBody .fu-tiles button')].map((b) => b.textContent).join('|') }));
    ok('adding an ingredient keeps it simple: no tabs, Barcode scan, Photo and Enter macros, since an ingredient has a name', pm.tabs === 0 && !pm.row && pm.tiles === 'Barcode scan|Photo|Enter macros', pm);
    await c.close();
  }
  /* ── MEALS, where MyFitnessPal has them: a row is the meal's page and a +,
     the page logs it at a number of servings, Create meal makes one ── */
  {
    console.log('\n  a meal\'s page, and making one');
    const { c, page } = await ctx({ v: 1, off: true });
    await page.evaluate(() => {
      const mk = (n, br, p, c, f) => fuCleanFood({ id: fuId(), n, br, per: { g: 100, p, c, f }, sv: [{ n: '1 serving · 100 g', m: 1 }], src: 'mine' });
      S.recent = [mk('Greek yoghurt', 'Chobani', 9, 6, 1), mk('Granola', 'Carman\'s', 20, 45, 18), mk('Honey', 'Capilano', 0.3, 82, 0)];
      S.meals = [fuCleanMeal({ id: 'gb', n: 'Granola breakfast', m: 'b', items: [{ fd: S.recent[0], sn: '1 serving · 100 g', sm: 1.9, q: 1 }, { fd: S.recent[1], sn: '1 serving · 100 g', sm: 0.96, q: 1 }, { fd: S.recent[2], sn: '1 serving · 100 g', sm: 0.15, q: 1 }] })];
      fuSave(); fuAddSheet('d', tk(), { tab: 'm' });
    });
    await settle(page);
    const top = () => page.evaluate(() => stack.length ? stack[stack.length - 1].el.id : '');
    const nLog = () => page.evaluate(() => Object.values(S.log).reduce((a, d) => a + d.e.length, 0));
    /* the row: the name over its energy and how many foods, the + on the right and nothing else there */
    const rw = await page.evaluate(() => {
      const w = document.querySelector('#fuMeals > .fu-frw'), r = (n) => n.getBoundingClientRect(), b = w.querySelector('b'), sm = w.querySelector('small'), q = w.querySelector('.fu-qadd');
      const t = fuItemsTot(S.meals[0].items);
      return { line: sm.textContent, want: fuEFull(t.k) + ', 3 foods', under: r(sm).top >= r(b).bottom - 1 && Math.abs(r(sm).left - r(b).left) < 1, plusRight: r(q).left > r(w).left + r(w).width * 0.75, fig: !!w.querySelector('.fu-k'), pfc: !!w.querySelector('.fu-pfc') };
    });
    ok('a meal\'s row is its name over "626 kcal, 3 foods", with the + on the right and no figure beside it', rw.line === rw.want && rw.under && rw.plusRight && !rw.fig && !rw.pfc, rw);
    const n0 = await nLog();
    await page.click('#fuMeals .fu-row'); await settle(page);
    const pg = await page.evaluate(() => {
      const sh = document.getElementById('fuMealPg');
      if (!sh) return { none: true, logged: Object.values(S.log).reduce((a, d) => a + d.e.length, 0) };
      const r = (n) => n.getBoundingClientRect(), bk = sh.querySelector('.fu-sh-hd .fu-hbk'), go = document.getElementById('fuMgLog'), h2 = sh.querySelector('.fu-sh-hd h2');
      const t = fuItemsTot(S.meals[0].items), nm = r(document.getElementById('fuMgName')), sv = r(document.getElementById('fuMgSv')), ml = r(document.getElementById('fuMgMeal')), fig = r(document.getElementById('fuMgFig')), cap = [...sh.querySelectorAll('.fu-cap')].find((x) => x.textContent === 'Meal items'), it = document.getElementById('fuMgItems');
      return { title: h2.textContent, back: r(bk).left < 60, log: go.textContent === 'Log' && r(go).right > innerWidth - 40 && Math.abs((r(go).top + r(go).height / 2) - (r(bk).top + r(bk).height / 2)) < 6,
        name: document.getElementById('fuMgName').textContent, sv: document.getElementById('fuMgSv').value, meal: document.getElementById('fuMgMeal').value,
        order: nm.bottom <= sv.top && sv.bottom <= ml.top + 1 && ml.bottom <= fig.top && !!cap && fig.bottom <= r(cap).top && r(cap).bottom <= r(it).top + 1, capSz: cap && parseFloat(getComputedStyle(cap).fontSize),
        k: document.querySelector('#fuMgFig [data-k="k"]').textContent, wantK: fuE(t.k), items: [...it.querySelectorAll('.fu-row')].map((x) => x.querySelector('b').textContent + '=' + x.querySelector('.fu-k').textContent).join('|'),
        wantItems: S.meals[0].items.map((x) => { const m = fuEntMac(x); return x.fd.n + '=' + fuE(kc(m.p, m.c, m.f)); }).join('|'), pct: document.querySelector('#fuMgFig [data-s="p"]').textContent, logged: Object.values(S.log).reduce((a, d) => a + d.e.length, 0) };
    });
    ok('pressing the row opens the meal\'s page, logging nothing', await top() === 'fuMealPg' && !pg.none && pg.logged === n0, pg);
    /* without the page there is nothing on it to press: the checks that read it are skipped, not crashed into */
    if (!pg.none) {
      ok('the meal\'s page: the way back top left, Log top right, titled Add meal', pg.title === 'Add meal' && pg.back && pg.log, pg);
      ok('then its name, Number of servings at 1, Meal on the add page\'s meal, the ring, and Meal items as a title over its foods', pg.name === 'Granola breakfast' && pg.sv === '1' && pg.meal === 'd' && pg.order && pg.capSz >= 16, pg);
      ok('the ring is the whole meal and each food says its own energy', pg.k === pg.wantK && pg.items === pg.wantItems && /% of the energy/.test(pg.pct), pg);
      /* two servings is every food twice over, on the meal chosen */
      await page.fill('#fuMgSv', '2'); await page.waitForTimeout(200);
      const two = await page.evaluate(() => ({ k: document.querySelector('#fuMgFig [data-k="k"]').textContent, want: fuE(2 * fuItemsTot(S.meals[0].items).k), first: document.querySelector('#fuMgItems .fu-row .fu-k').textContent, wantFirst: (() => { const x = S.meals[0].items[0], m = fuEntMac(x); return fuE(2 * kc(m.p, m.c, m.f)); })() }));
      ok('Number of servings multiplies the ring and every food in it', two.k === two.want && two.first === two.wantFirst, two);
      await page.fill('#fuMgSv', '0'); await page.waitForTimeout(150);
      const zero = await page.evaluate(() => ({ dis: document.getElementById('fuMgLog').disabled, k: document.querySelector('#fuMgFig [data-k="k"]').textContent }));
      await page.fill('#fuMgSv', '2');
      await page.selectOption('#fuMgMeal', 'l');
      await page.click('#fuMgLog'); await settle(page);
      let st = await store(page);
      const lu = st.log[await page.evaluate(() => tk())].e.filter((x) => x.m === 'l');
      ok('no servings logs nothing: the figures are dashes and Log waits', zero.dis && zero.k === '\u2014', zero);
      ok('Log puts every food on the meal chosen, at twice its amount, and the page goes', lu.length === 3 && lu.every((x, i) => x.q === 2 * st.meals[0].items[i].q && x.sm === st.meals[0].items[i].sm) && await page.evaluate(() => stack.length) === 0 && /Added Granola breakfast to lunch/.test(await txt(page, '#fuToast')), { lu, toast: await txt(page, '#fuToast') });
      await page.click('#fuToast button'); await settle(page);
      ok('and Undo takes all of it back off', await nLog() === n0);
      /* EDIT MEAL: the maker on this meal; a change saved comes back to the meal's page as it is now */
      await page.evaluate(() => fuAddSheet('d', tk(), { tab: 'm' })); await settle(page);
      await page.click('#fuMeals .fu-row'); await settle(page);
      await page.click('#fuMgEdit'); await settle(page);
      const ed = await page.evaluate(() => { const r = (n) => n.getBoundingClientRect(), sh = document.getElementById('fuMealEd'), bk = sh.querySelector('.fu-sh-hd .fu-hbk'), sv = document.getElementById('fuMeSave');
        return { title: sh.querySelector('h2').textContent, n: document.getElementById('fuMeN').value, rows: document.querySelectorAll('#fuMeItems .fu-ent').length, back: r(bk).left < 60, save: sv.textContent === 'Save' && r(sv).right > innerWidth - 40 && Math.abs(r(sv).top - r(bk).top) < 10, del: !!document.getElementById('fuMeDel') }; });
      ok('Edit meal opens the maker titled Edit meal, back top left, Save top right, with its name, its foods and Delete meal', ed.title === 'Edit meal' && ed.n === 'Granola breakfast' && ed.rows === 3 && ed.back && ed.save && ed.del, ed);
      await page.fill('#fuMeN', 'Granola bowl'); await page.click('#fuMeSave'); await settle(page);
      st = await store(page);
      ok('saved, the meal is changed in place and its page is back with the new name', st.meals.length === 1 && st.meals[0].id === 'gb' && st.meals[0].n === 'Granola bowl' && await top() === 'fuMealPg' && await txt(page, '#fuMgName') === 'Granola bowl', st.meals.map((m) => m.n));
      await page.click('#fuMgEdit'); await settle(page);
      await page.click('#fuMeDel'); await settle(page); ok('Delete meal asks first, on the red card', await page.evaluate(() => document.querySelector('#fuAskS.is-rm h2').textContent === 'Delete Granola bowl?' && S.meals.length === 1)); await page.click('#fuAskS .is-log'); await settle(page);
      ok('Delete meal takes it away and goes back to My Meals, with Undo', (await store(page)).meals.length === 0 && await top() === 'fuAdd' && await page.evaluate(() => document.querySelector('.fu-atab.is-on').textContent) === 'My Meals' && /Deleted Granola bowl/.test(await txt(page, '#fuToast')));
      await page.click('#fuToast button'); await settle(page);
      ok('and Undo puts it back', (await store(page)).meals.length === 1);
    }
    /* CREATE MEAL: empty, filled from the add page choosing rather than logging, saved to My Meals */
    await page.evaluate(() => { fuCloseAll(); fuAddSheet('d', tk(), { tab: 'm' }); }); await settle(page);
    await page.click('#fuAddMealNew'); await settle(page);
    const cm = await page.evaluate(() => ({ top: stack.map((s) => s.el.id).join(), title: document.querySelector('#fuMealEd h2').textContent, ph: document.getElementById('fuMeN').placeholder, rows: document.querySelectorAll('#fuMeItems .fu-ent').length, add: (document.getElementById('fuMeAdd') || {}).textContent, del: !!document.getElementById('fuMeDel'), k: document.querySelector('#fuMeFig [data-k="k"]').textContent }));
    ok('Create meal is an empty maker: titled Create meal, Name your meal, no foods, Add items to this meal, no Delete', cm.top === 'fuMealEd' && cm.title === 'Create meal' && cm.ph === 'Name your meal' && cm.rows === 0 && cm.add === 'Add items to this meal' && !cm.del && cm.k === '\u2014', cm);
    await page.fill('#fuMeN', 'Lunch box'); await page.click('#fuMeSave'); await settle(page);
    ok('a meal with no foods is not saved', await top() === 'fuMealEd' && (await store(page)).meals.length === 1 && /Add at least one food/.test(await txt(page, '#fuToast')));
    await page.click('#fuMeAdd'); await settle(page);
    const pk = await page.evaluate(() => ({ top: stack.map((s) => s.el.id).join(), title: document.querySelector('#fuAdd h2').textContent, tabs: [...document.querySelectorAll('.fu-atab')].map((x) => x.textContent).join() }));
    ok('Add items to this meal is the add page choosing, titled Add item, the search alone with no tabs', pk.top === 'fuAdd' && pk.title === 'Add item' && pk.tabs === '', pk);
    await page.click('#fuRecent .fu-frw:nth-child(2) .fu-qadd'); await page.waitForTimeout(250);
    const said = await txt(page, '#fuToast');
    await page.click('#fuRecent .fu-frw:nth-child(1) .fu-row'); await settle(page);
    const fdp = await page.evaluate(() => ({ title: document.querySelector('#fuFood h2').textContent, go: document.getElementById('fuFoodGo').textContent, al: document.getElementById('fuFoodGo').getAttribute('aria-label'), meal: !!document.getElementById('fuMealSel') }));
    await page.click('#fuFoodGo'); await settle(page);
    ok('a + puts it in the meal and says so, a food opened says Add to the meal, and nothing is logged', /to the meal/.test(said) && fdp.title === 'Add item' && fdp.go === 'Add' && fdp.al === 'Add to the meal' && !fdp.meal && await nLog() === n0, { said, fdp });
    ok('a food added goes straight back to the maker, which has both foods and the name typed', await top() === 'fuMealEd' && await page.inputValue('#fuMeN') === 'Lunch box' && await page.locator('#fuMeItems .fu-ent').count() === 2);
    /* a food in it opens to change its amount */
    await page.click('#fuMeItems .fu-ent >> nth=0'); await settle(page);
    const it = await page.evaluate(() => ({ title: document.querySelector('#fuFood h2').textContent, rm: !!document.getElementById('fuFoodRm') }));
    await page.fill('#fuQty', '3'); await page.click('#fuFoodGo'); await settle(page);
    ok('a food in the meal opens as Edit item, with Remove, and its new amount comes back to the maker', it.title === 'Edit item' && it.rm && await top() === 'fuMealEd' && await page.locator('#fuMeItems .fu-ent').count() === 2 && await page.evaluate(() => /3 ×|300 g/.test(document.querySelector('#fuMeItems .fu-ent small').textContent)), it);
    await page.click('#fuMeSave'); await settle(page);
    st = await store(page);
    const cs = await page.evaluate(() => ({ top: stack.map((s) => s.el.id).join(), on: (document.querySelector('.fu-atab.is-on') || {}).textContent, first: (document.querySelector('#fuMeals .fu-row b') || {}).textContent }));
    ok('saved, the meal is first in My Meals with its foods and amounts, nothing logged, and the add page is back on My Meals with it at the top',
      st.meals.length === 2 && st.meals[0].n === 'Lunch box' && st.meals[0].m === 'd' && st.meals[0].items.length === 2 && st.meals[0].items.some((x) => x.q === 3) && await nLog() === n0 && cs.top === 'fuAdd' && cs.on === 'My Meals' && cs.first === 'Lunch box', { m: st.meals[0], cs });
    /* what is not saved is asked about */
    await page.evaluate(() => { fuCloseAll(); fuAddSheet('d', tk(), { tab: 'm' }); }); await settle(page);
    await page.click('#fuAddMealNew'); await settle(page);
    await page.keyboard.press('Escape'); await settle(page);
    const plain = await top();
    await page.evaluate(() => { fuCloseAll(); fuAddSheet('d', tk(), { tab: 'm' }); }); await settle(page);
    await page.click('#fuAddMealNew'); await settle(page);
    await page.fill('#fuMeN', 'Half done'); await page.keyboard.press('Escape'); await settle(page);
    ok('an untouched meal just goes back; a changed one asks before it goes', plain === 'fuAdd' && await page.evaluate(() => stack.length === 2 && /Leave without saving/.test(stack[1].el.getAttribute('aria-label'))));
    await c.close();
  }
  /* ── THE REVIEW AGAINST MYFITNESSPAL, screen by screen: what still sat
     somewhere else, and the ways out that went somewhere you were not ── */
  {
    console.log('\n  side by side with MyFitnessPal');
    const { c, page } = await ctx({ v: 1, off: true });
    await page.evaluate(() => {
      const mk = (n, br) => fuCleanFood({ id: fuId(), n, br, per: { g: 100, p: 10, c: 20, f: 5 }, sv: [{ n: '100 g', m: 1 }], src: 'mine' });
      S.recent = ['Rump', 'Rice'].map((n) => mk(n, 'Brand')); S.tg.own = { p: 150, c: 200, f: 60 };
      const e = fuDayW(tk()).e; e.push({ id: 'r1', m: 'l', fd: S.recent[0], sn: '100 g', sm: 1, q: 1, t: Date.now() });
      fuSave(); fuRender();
    });
    await settle(page);
    /* the week first, under the day's name, as MyFitnessPal's row of seven is */
    const wk = await page.evaluate(() => { const r = (id) => document.getElementById(id).getBoundingClientRect(); const h = document.querySelector('#fuToday .fu-dayhd').getBoundingClientRect(); return { hd: h.bottom, st: r('fuStreak').top, stB: r('fuStreak').bottom, sum: r('fuSum').top }; });
    ok('the week sits under the day\'s name and above what is left today', wk.hd <= wk.st && wk.stB <= wk.sum, wk);
    /* Complete day closes the meals and opens the day whole */
    const cd = await page.evaluate(() => { const b = document.getElementById('fuFullDiary'), cards = [...document.querySelectorAll('#fuToday .fu-meal')], last = cards[cards.length - 1].getBoundingClientRect(), r = b.getBoundingClientRect(), t = document.getElementById('fuToday').getBoundingClientRect();
      return { text: b.textContent, below: r.top >= last.bottom, mid: Math.abs((r.left + r.right) / 2 - (t.left + t.right) / 2) < 2, h: r.height, next: (b.nextElementSibling || {}).className || '', ink: getComputedStyle(b).color === getComputedStyle(document.getElementById('fuViewDiary')).color }; });
    ok('Complete day is under the last meal card, centred, in View diary\'s ink, before the exercise line', cd.text === 'Complete day' && cd.below && cd.mid && cd.h >= 44 && /fu-exc/.test(cd.next) && cd.ink, cd);
    await page.click('#fuFullDiary'); await settle(page);
    const dl = await page.evaluate(() => ({ top: stack.map((s) => s.el.id).join(), focus: ((document.querySelector('#fuMealList .is-focus') || {}).textContent || '') }));
    ok('and it opens the day\'s diary on the first meal with food, as View diary does', dl.top === 'fuMealList' && /Lunch/.test(dl.focus) && /Rump/.test(dl.focus), dl);
    /* the add page asked for on its Water tab opens on it: the way back from anything it opens */
    await page.evaluate(() => { fuCloseAll(); fuAddSheet('d', tk(), { tab: 'w' }); }); await settle(page);
    const wb = await page.evaluate(() => stack.map((s) => s.el.id).join() + '|' + (document.querySelector('.fu-atab.is-on') || {}).id + '|' + !!document.getElementById('fuWaterTab'));
    ok('the add page asked for on Water opens on Water', wb === 'fuAdd|fuTabW|true', wb);
    /* the scale is a dial with a needle, not a hook that reads as a question mark */
    ok('the Weight glyph is a dial window with a needle', await page.evaluate(() => { const d = document.createElement('div'); d.innerHTML = IC.scale; const ps = [...d.querySelectorAll('path')].map((x) => x.getAttribute('d')); return ps.length === 2 && /z$/i.test(ps[0].trim()) && ps.every((x) => !/a4 4 0 0 1 6 0l/.test(x)); }));
    /* a recipe's Ingredients is a title, as a meal's Meal items is, and an
       empty one's foot says nothing yet the way its ring does */
    await page.evaluate(() => { fuCloseAll(); fuAddSheet('d', tk(), { tab: 'r' }); }); await settle(page);
    await page.click('#fuRecipeNew'); await settle(page);
    const rc = await page.evaluate(() => { const cap = document.getElementById('fuRcCap'), probe = document.createElement('div'); probe.className = 'fu-cap fu-capt'; document.body.appendChild(probe); const want = getComputedStyle(probe).fontSize; probe.remove();
      return { size: getComputedStyle(cap).fontSize, want, tt: getComputedStyle(cap).textTransform, text: cap.textContent, foot: document.getElementById('fuRcPer').textContent, k: document.getElementById('fuRcK').textContent }; });
    ok('a recipe\'s Ingredients heading is at title size, as Meal items is', rc.size === rc.want && rc.tt === 'none' && rc.text === 'Ingredients', rc);
    ok('with nothing in it, the foot leads with the ring\'s own dash, not a 0', rc.foot.indexOf(rc.k + ' ') === 0 && rc.k === '\u2014', rc);
    await c.close();
  }
  /* a damaged recipe costs the bad ingredient, and one with none left is dropped */
  {
    const fd = { n: 'Oats', per: { g: 100, p: 12, c: 58, f: 8 }, sv: [{ n: '100 g', m: 1 }] };
    const { c, page } = await ctx({ v: 1, recipes: [{ id: 'a', n: 'Good', sv: 500, items: [{ fd, sn: '100 g', sm: 1, q: 1 }, { fd: { n: '' }, q: 1, sm: 1 }] }, { id: 'b', n: 'Empty', sv: 2, items: [{ fd: null }] }, { n: '', items: [] }] });
    const st = await store(page);
    ok('a stored recipe is repaired, not discarded: the bad ingredient goes, servings past 100 read as 1, an empty one is dropped', st.recipes.length === 1 && st.recipes[0].n === 'Good' && st.recipes[0].items.length === 1 && st.recipes[0].sv === 1, st.recipes);
    await c.close();
  }

  /* ── FROM THE AUDIT: each figure a person reads agrees with the one
     beside it, and nothing drifts on a save that changed nothing ── */
  {
    console.log('\n  audit: tracking');
    const { c, page } = await ctx({ v: 1, seen: true });
    const num = (t) => +String(t).replace(/[^\d.]/g, '');
    /* Left is Goal + Training - Eaten in the figures printed, in kJ too */
    const lf = await page.evaluate(() => { S.un.e = 'kJ'; S.tg.own = { p: 150, c: 200, f: 61 };
      var out = [];
      Array.from({ length: 40 }, (_, i) => 100 + i * 13.37).forEach(function (kk) {
        fuDayW(tk()).e = [{ id: 'a' + kk, m: 'b', fd: fuCleanFood({ id: 'x' + kk, n: 'thing', per: { g: 100, p: 0, c: 0, f: 0, k: kk }, sv: [{ n: '100 g', m: 1 }] }), sn: '100 g', sm: 1, q: 1, t: 1 }];
        fuRender(); var F = fuCalFigs(tk()), b = [F[1].v, F[0].v, fuE(fuRing.to.n)]; out.push(b);
      });
      S.un.e = 'kcal'; fuDayW(tk()).e = []; S.tg.own = null; fuSave(); fuRender(); return out; });
    ok('in kJ, Left is exactly Goal less Eaten as they are printed, on every day tried', lf.length === 40 && lf.every((b) => num(b[0]) - num(b[1]) === num(b[2])), lf);
    /* a weight typed in pounds reads back as typed, every whole pound 100 to 300 */
    const lb = await page.evaluate(() => { var bad = []; for (var x = 100; x <= 300; x++) if (r1(fuKg(x * LB) / LB) !== x) bad.push(x); return bad; });
    ok('a weight kept to the gram reads back in pounds as it was typed', lb.length === 0, lb);
    /* the day turns over at midnight with the app left open on Today */
    const dt = await page.evaluate(() => { var y = new Date(Date.now() - 864e5), yk = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
      fuDay = yk; fuToday = yk; var turned = fuDayTurn(); return { turned, day: fuDay, today: tk() }; });
    ok('a phone left open on Today past midnight is on the new day', dt.turned && dt.day === dt.today, dt);
    const ds = await page.evaluate(() => { var y = '2020-01-01'; fuDay = y; fuToday = tk(); fuDayTurn(); var r = fuDay; fuDay = tk(); return r; });
    ok('and a day you went back to look at is left where you put it', ds === '2020-01-01', ds);
    /* the day page's ring says the label's energy, as Today does */
    const ring = await page.evaluate(() => { var e = fuMacRing(10, 10, 10, 'fu-fr fu-dr', 300); var d = document.createElement('div'); d.appendChild(typeof e === 'string' ? document.createRange().createContextualFragment(e) : e); return d.textContent; });
    ok('the day page\'s ring prints the label\'s energy, not 4/4/9', /300/.test(ring) && !/170/.test(ring), ring);
    /* a saved meal at a fraction keeps its fraction */
    const ms = await page.evaluate(() => fuMealScale({ fd: null, sn: 'x', sm: 1, q: 0.25 }, 0.5).q);
    ok('half a saved meal of a quarter serving is an eighth, not 0.13', ms === 0.125, ms);
    const tiny = await page.evaluate(() => { var oil = fuCleanFood({ id: 'oil', n: 'oil', per: { g: 100, p: 0, c: 0, f: 100, k: 884 }, sv: [{ n: '100 g', m: 1 }] });
      var a = fuMealScale({ fd: oil, sn: '100 g', sm: 1, q: 0.05 }, 0.1), b = fuMealScale({ fd: fuCleanFood({ id: 'n', n: 'n', per: { g: 0, p: 1, c: 1, f: 1 }, sv: [{ n: '1 serving', m: 1 }] }), sn: '1 serving', sm: 1, q: 0.15 }, 0.05);
      return { a, ag: Math.round(a.sm * a.q * 1e6) / 1e4, b: { q: b.q, sm: b.sm, sn: b.sn } }; });
    ok('a sliver of a saved meal is a hundredth on its own serving, the least an entry holds, never an entry the store drops', tiny.a.sn === '100 g' && tiny.a.q === 0.01 && tiny.b.q === 0.01 && tiny.b.sm === 1 && tiny.b.sn === '1 serving', tiny);
    const sign = await page.evaluate(() => { S.un.e = 'kJ'; S.tg.own = { p: 150, c: 165, f: 60 }; var out = null;
      for (var i = 0; i < 400 && !out; i++) { var kk = 1799.3 + i * 0.0137; fuDayW(tk()).e = [{ id: 'z', m: 'b', fd: fuCleanFood({ id: 'zz', n: 'thing', per: { g: 0, p: 0, c: 0, f: 0, k: kk }, sv: [{ n: '1 serving', m: 1 }] }), sn: '1 serving', sm: 1, q: 1, t: 1 }];
        fuRender(); var rows = [1, 0].map((q) => +fuCalFigs(tk())[q].v.replace(/[^\d]/g, ''));
        var sum = rows[0] - rows[1], wd = fuWidgetDay(tk(), fuDayTot(tk())), ring = document.querySelector('#fuSum .fu-mid small').textContent;
        if (/left/.test(wd.lab) !== (sum >= 0) || ring !== wd.lab || fuE(fuRing.to.n) !== wd.big || +wd.big.replace(/[^\d]/g, '') !== (sum >= 0 ? sum : rows[1])) out = { kk, rows, sum, wd: wd.lab, ring, n: fuRing.to.n }; }
      S.un.e = 'kcal'; fuDayW(tk()).e = []; S.tg.own = null; fuSave(); fuRender(); return out; });
    ok('left or eaten, in the ring and on the widget alike, is the sign of the printed goal less the printed eaten: their difference up to the goal, what was eaten past it', sign === null, sign);
    /* an entry reopened in ounces and saved untouched keeps its grams */
    const oz = await page.evaluate(async () => { var fd = fuCleanFood({ id: 'g1', n: 'rice', per: { g: 100, p: 3, c: 28, f: 0.3 }, sv: [{ n: '100 g', m: 1 }] });
      var x = { id: 'e1', m: 'b', fd: fd, sn: '1 g', sm: 0.01, q: 50, t: 1 }; fuDayW(fuDay).e = [x]; S.un.g = 'oz'; fuSave();
      fuFoodSheet(fd, { meal: 'b', day: fuDay, entry: x }); await new Promise((r) => setTimeout(r, 450)); fuFoodGo.click(); await new Promise((r) => setTimeout(r, 450));
      var e = fuDayW(fuDay).e[0]; S.un.g = 'g'; fuDayW(fuDay).e = []; fuSave(); fuCloseAll(); return Math.round(e.sm * e.q * 1e4) / 100; });
    ok('an entry reopened in ounces and saved untouched still weighs what it did', oz === 50, oz);
    /* figures that weigh more than their serving say so rather than doing nothing */
    const imp = await page.evaluate(async () => { fuCloseAll(); fuOwnSheet('b', fuDay, null, {}); await new Promise((r) => setTimeout(r, 450));
      fuOwnN.value = 'Brick'; fuOwnW.value = '2'; fuOwnp.value = '50'; fuOwnc.value = '0'; fuOwnf.value = '0'; ['fuOwnN', 'fuOwnW', 'fuOwnp', 'fuOwnc', 'fuOwnf'].forEach((i) => document.getElementById(i).dispatchEvent(new Event('input', { bubbles: true })));
      fuOwnGo.click(); await new Promise((r) => setTimeout(r, 300)); return { t: document.getElementById('fuToast').textContent, logged: fuDayW(fuDay).e.length }; });
    ok('figures heavier than their serving weight are named rather than ignored', /weigh more than/.test(imp.t) && imp.logged === 0, imp);
    ok('nothing threw along the way', errors.length === 0, errors.slice());
    await c.close();
  }
  {
    console.log('\n  audit: scanning');
    const { c, page } = await ctx({ v: 1, seen: true });
    const off = (p) => page.evaluate((p) => { var f = fuOffFood(p); return f && { k: f.per.k, sv: f.sv.map((s) => s.n), list: fuSvList(f).map((s) => s.n), liq: fuIsL(f) }; }, p);
    const rb = await off({ code: '90162602', product_name: 'Red Bull', nutriments: { 'energy-kcal_100g': 463, 'energy-kj_100g': 194, proteins_100g: 0, carbohydrates_100g: 11, fat_100g: 0 }, serving_size: '250 ml', serving_quantity: 250 });
    ok('of a record\'s kcal and kJ, the one the macros agree with is kept: Red Bull is 46 kcal a 100 ml, not 463', Math.abs(rb.k - 194 / 4.184) < 0.1, rb);
    const pb = await off({ code: '9352042002810', product_name: 'Peanut butter', nutriments: { 'energy-kcal_100g': 141, 'energy-kj_100g': 2625, proteins_100g: 25, carbohydrates_100g: 12, fat_100g: 52 }, serving_size: '22 g', serving_quantity: 22 });
    ok('and a per-serve kcal put in the 100 g box gives way to the kJ that matches', Math.abs(pb.k - 2625 / 4.184) < 0.1, pb);
    const both = await off({ code: '9300000000001', product_name: 'Odd', nutriments: { 'energy-kcal_100g': 2000, 'energy-kj_100g': 50, proteins_100g: 10, carbohydrates_100g: 50, fat_100g: 10 } });
    ok('where neither agrees with the macros, neither is kept and 4/4/9 stands in', both.k === undefined, both);
    const ok1 = await off({ code: '9300000000002', product_name: 'Oats', nutriments: { 'energy-kcal_100g': 372, 'energy-kj_100g': 1556, proteins_100g: 11, carbohydrates_100g: 58, fat_100g: 8 } });
    ok('an honest kcal is kept as it is', ok1.k === 372, ok1);
    const wine = await off({ code: '9300000000003', product_name: 'Shiraz', nutriments: { 'energy-kcal_100g': 85, 'energy-kj_100g': 356, proteins_100g: 0.1, carbohydrates_100g: 2.6, fat_100g: 0 }, serving_size: '150 ml', serving_quantity: 150 });
    const gum = await off({ code: '9300000000004', product_name: 'Sugar free gum', nutriments: { 'energy-kcal_100g': 155, 'energy-kj_100g': 650, proteins_100g: 0, carbohydrates_100g: 65, fat_100g: 0 } });
    const one = await off({ code: '9300000000005', product_name: 'Liqueur', nutriments: { 'energy-kcal_100g': 327, proteins_100g: 3, carbohydrates_100g: 25, fat_100g: 13 } });
    ok('a label whose kcal and kJ agree is kept whatever 4/4/9 says: wine, polyols, a lone figure', wine.k === 85 && gum.k === 155 && one.k === 327, { wine, gum, one });
    const kjk = await off({ code: '9300000000010', product_name: 'Soft drink', nutriments: { 'energy-kcal_100g': 194, proteins_100g: 0, carbohydrates_100g: 11, fat_100g: 0 }, serving_size: '250 ml', serving_quantity: 250 });
    const kjk2 = await off({ code: '9300000000011', product_name: 'Soft drink 2', nutriments: { 'energy-kcal_100g': 194, energy_100g: 194 * 4.184, proteins_100g: 0, carbohydrates_100g: 11, fat_100g: 0 }, serving_size: '250 ml', serving_quantity: 250 });
    const port = await off({ code: '9300000000012', product_name: 'Tawny port', nutriments: { 'energy-kcal_100g': 160, 'energy-kj_100g': 670, proteins_100g: 0, carbohydrates_100g: 10, fat_100g: 0 }, serving_size: '60 ml', serving_quantity: 60 });
    ok('a lone figure, or two that agree, is the label as printed: a port at four times its 4/4/9 is still 160', kjk.k === 194 && kjk2.k === 194 && port.k === 160, { kjk, kjk2, port });
    const cola = await page.evaluate(() => { var fd = fuOffFood({ code: '9300000000006', product_name: 'Cola', serving_size: '375 ml', serving_quantity: 375, product_quantity: 375, product_quantity_unit: 'ml', nutriments: { proteins_100g: 0, carbohydrates_100g: 10.6, fat_100g: 0, 'energy-kcal_100g': 42 } }); var l = fuSvList(fd); return { pick: (l[fuPackSv(l, fd)] || {}).n, last: fuLastAmt(fd).sn }; });
    ok('a drink opens on its can, not on 100 ml', cola.pick === '375 ml' && cola.last === '375 ml', cola);
    const pc = await off({ code: '9300000000007', product_name: 'Juice', nutriments: { proteins_100g: 0.5, carbohydrates_100g: 10, fat_100g: 0 }, serving_size: '2 bottles (500 ml)', serving_quantity: 500, product_quantity: 1500, product_quantity_unit: 'ml' });
    ok('one bottle of a drink is in ml too', pc.sv.some((n) => /1 bottle \(250 ml\)/.test(n)) && !pc.sv.some((n) => /\d g\b/.test(n)), pc);
    const milk = await off({ code: '9300601186945', product_name: 'Full Cream Milk', nutriments: { 'energy-kj_100g': 276, proteins_100g: 3.3, carbohydrates_100g: 4.8, fat_100g: 3.4 }, serving_size: '1 portion (250 ml)', serving_quantity: 250 });
    ok('a drink is measured in millilitres: no "g" on any of its servings', milk.liq && milk.sv.every((n) => !/\d\s*g\b/.test(n)) && milk.list.indexOf('1 ml') >= 0 && milk.list.indexOf('1 g') < 0, milk);
    const can = await off({ code: '9002490243319', product_name: 'Red Bull 473', nutriments: { 'energy-kj_100g': 194, proteins_100g: 0, carbohydrates_100g: 11, fat_100g: 0 }, serving_size: '473', serving_quantity: 473, product_quantity: 473, product_quantity_unit: 'ml' });
    ok('a can with only its pack in millilitres is labelled 473 ml, not 473 g', can.sv.some((n) => /473 ml/.test(n)) && !can.sv.some((n) => /473 g/.test(n)), can);
    const amt = await page.evaluate(() => { var fd = fuOffFood({ code: '9300601186945', product_name: 'Milk', nutriments: { 'energy-kj_100g': 276, proteins_100g: 3.3, carbohydrates_100g: 4.8, fat_100g: 3.4 }, serving_size: '250 ml', serving_quantity: 250 }); return fuAmt({ fd: fd, sn: fd.sv[1].n, sm: fd.sv[1].m, q: 1 }); });
    ok('and the diary says how much you drank in ml', amt === '250 ml', amt);
    const food = await page.evaluate(() => fuOffFood({ code: '9310072000282', product_name: 'Tim Tam', nutriments: { proteins_100g: 0.8, carbohydrates_100g: 65.1, fat_100g: 26.8 }, serving_size: '1 biscuit (18.3 g)', serving_quantity: 18.3 }));
    ok('a food is still in grams', !food.sv.some((s) => /ml/.test(s.n)), food.sv);
    /* No -> Wrong name renames the food and changes nothing else */
    await page.evaluate((fd) => { fuCloseAll(); S.recent = [fuCleanFood(fd)]; fuSave(); fuFoodSheet(fuCleanFood(fd), { meal: 'b', day: fuDay }); }, Object.assign({}, food, { sv: food.sv.concat([{ n: '2 biscuits', m: 0.366 }]) }));
    await page.waitForTimeout(450);
    await page.click('#fuTrueNo'); await page.waitForTimeout(250); await page.click('#fuTrueName'); await page.waitForTimeout(450);
    await page.fill('#fuOwnN', 'Tim Tam Original'); await page.dispatchEvent('#fuOwnN', 'input');
    await page.click('#fuOwnGo'); await page.waitForTimeout(500);
    const rn = await page.evaluate(() => { var m = S.mine.filter((x) => x.bc === '9310072000282')[0], r = S.recent.filter((x) => x.bc === '9310072000282')[0]; return m && { n: m.n, per: m.per, sv: m.sv.map((s) => s.n), rn: r && r.n }; });
    ok('a fix of the name alone keeps the food\'s own figures to the hundredth', rn && rn.n === 'Tim Tam Original' && rn.per.p === 0.8 && rn.per.c === 65.1 && rn.per.f === 26.8, rn);
    ok('and every serving it had', rn && rn.sv.length >= 3 && rn.sv.indexOf('2 biscuits') >= 0, rn);
    ok('History logs the fixed food, not the one it replaced', rn && rn.rn === 'Tim Tam Original', rn);
    /* a serving that is not a whole gram survives a name-only fix */
    await page.evaluate(() => { fuCloseAll(); var fd = fuOffFood({ code: '9300000000008', product_name: 'Choc biscuit', serving_size: '2 biscuits (36.7 g)', serving_quantity: 36.7, nutriments: { proteins_100g: 5.1, carbohydrates_100g: 64.2, fat_100g: 26.8, 'energy-kcal_100g': 519 } }); fuFoodSheet(fd, { meal: 'b', day: fuDay }); });
    await page.waitForTimeout(450); await page.click('#fuTrueNo'); await page.waitForTimeout(250); await page.click('#fuTrueName'); await page.waitForTimeout(450);
    await page.fill('#fuOwnN', 'Choc biscuit 2'); await page.dispatchEvent('#fuOwnN', 'input'); await page.click('#fuOwnGo'); await page.waitForTimeout(500);
    const cb = await page.evaluate(() => S.mine.filter((x) => x.bc === '9300000000008')[0].sv.map((x) => x.n + '=' + Math.round(x.m * 1e4) / 1e4));
    ok('a name-only fix keeps a 36.7 g serving as it was, not a rounded 37', cb.indexOf('2 biscuits (36.7 g)=0.367') >= 0 && !cb.some((x) => /1 serving/.test(x)), cb);
    /* a drink whose macros are fixed is still a drink */
    await page.evaluate(() => { fuCloseAll(); var fd = fuOffFood({ code: '9300000000009', product_name: 'Fizz', serving_size: '375 ml', serving_quantity: 375, nutriments: { proteins_100g: 0, carbohydrates_100g: 10.6, fat_100g: 0, 'energy-kcal_100g': 42 } }); fuFoodSheet(fd, { meal: 'b', day: fuDay }); });
    await page.waitForTimeout(450); await page.click('#fuTrueNo'); await page.waitForTimeout(250); await page.click('#fuTrueMac'); await page.waitForTimeout(450);
    const unit = await page.evaluate(() => document.querySelector('#fuOwnW + .fu-sub').textContent);
    await page.fill('#fuOwnc', '30'); await page.dispatchEvent('#fuOwnc', 'input'); await page.fill('#fuOwnE', ''); await page.dispatchEvent('#fuOwnE', 'input'); await page.click('#fuOwnGo'); await page.waitForTimeout(500);
    const fz = await page.evaluate(() => { var f = S.mine.filter((x) => x.bc === '9300000000009')[0]; return f && { l: fuIsL(f), sv: f.sv.map((x) => x.n) }; });
    ok('a drink whose figures are fixed is still measured in ml, on the sheet and after', unit === 'ml' && fz && fz.l && fz.sv.some((n) => /375 ml/.test(n)), { unit, fz });
    await page.evaluate(() => { fuCloseAll(); S.un.g = 'oz'; S.mine = S.mine.filter((x) => x.bc !== '9300000000009'); fuSave(); var fd = fuOffFood({ code: '9300000000009', product_name: 'Fizz', serving_size: '375 ml', serving_quantity: 375, nutriments: { proteins_100g: 0, carbohydrates_100g: 10.6, fat_100g: 0, 'energy-kcal_100g': 42 } }); fuFoodSheet(fd, { meal: 'b', day: fuDay }); });
    await page.waitForTimeout(450); await page.click('#fuTrueNo'); await page.waitForTimeout(250); await page.click('#fuTrueMac'); await page.waitForTimeout(450);
    const uo = await page.evaluate(() => ({ u: document.querySelector('#fuOwnW + .fu-sub').textContent, v: fuOwnW.value }));
    await page.fill('#fuOwnc', '30'); await page.dispatchEvent('#fuOwnc', 'input'); await page.fill('#fuOwnE', ''); await page.dispatchEvent('#fuOwnE', 'input'); await page.click('#fuOwnGo'); await page.waitForTimeout(500);
    const fo = await page.evaluate(() => { var f = S.mine.filter((x) => x.bc === '9300000000009')[0]; S.un.g = 'g'; fuSave(); return f && { l: fuIsL(f), sv: f.sv.map((x) => x.n + '=' + Math.round(x.m * 100)) }; });
    ok('in ounces a drink being fixed is in fluid ounces, and is still a 375 ml drink after', uo.u === 'fl oz' && uo.v === '12.68' && fo && fo.l && fo.sv.indexOf('1 serving · 375 ml=375') >= 0, { uo, fo });
    /* the sibling's own serving, never its 100 g base */
    const sib = await page.evaluate(async (food) => { fuCloseAll(); S.mine = [Object.assign(fuCleanFood(food), { src: 'mine' })]; fuSave(); fuOwnSheet('b', fuDay, '9310072099990', {}); await new Promise((r) => setTimeout(r, 450));
      var b = document.getElementById('fuSibGo'); if (!b) return { none: true }; b.click(); await new Promise((r) => setTimeout(r, 200)); return { w: fuOwnW.value }; }, food);
    ok('a sibling fills its own serving weight, 18.3, not the 100 g base', sib.w === '18.3', sib);
    ok('nothing threw along the way', errors.length === 0, errors.slice());
    await c.close();
  }
  {
    console.log('\n  audit: screens');
    const { c, page } = await ctx({ v: 1, seen: true });
    await c.addInitScript(() => { window.Capacitor = { isNativePlatform: () => true, Plugins: { FuelWidgets: { readText: async () => ({ lines: [] }), scanLabel: async () => ({ cancelled: true }), setSnapshot: async () => {}, caps: async () => ({ group: false }) } } }; });
    await page.reload(); await page.waitForTimeout(400);
    /* what a press owns, walked out from the control's own centre */
    const own = (sel) => page.evaluate((sel) => { var e = document.querySelector(sel); if (!e) return null; var r = e.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var hit = (x, y) => { var t = document.elementFromPoint(x, y); return !!t && (t === e || e.contains(t)); };
      var w = 0, h = 0; for (var d = 0; d < 40 && hit(cx - d, cy) && hit(cx + d, cy); d++) w = 2 * d + 1; for (d = 0; d < 40 && hit(cx, cy - d) && hit(cx, cy + d); d++) h = 2 * d + 1; return { w, h }; }, sel);
    await page.evaluate(() => fuFoodSheet(fuCleanFood({ id: 'o9', n: 'thing', bc: '9300633812348', per: { g: 100, p: 10, c: 10, f: 10 }, sv: [{ n: '100 g', m: 1 }], src: 'off' }), { meal: 'b', day: fuDay })); await page.waitForTimeout(450);
    const cam = await own('#fuTrueCam'), no = await own('#fuTrueNo'), yes = await own('#fuTrueYes');
    ok('the camera, No and Yes each own 44 by 44 of their own', [cam, no, yes].every((x) => x && x.w >= 43 && x.h >= 43), { cam, no, yes });
    await page.evaluate(async () => { fuCloseAll(); await new Promise((r) => setTimeout(r, 300)); fuOwnSheet('b', fuDay, '9300633812355', {}); }); await page.waitForTimeout(450);
    const sw = await own('#fuOwnShare');
    ok('a switch owns 44 of height', sw && sw.h >= 43, sw);
    const words = await page.evaluate(async () => { var r = fuOwnShare.closest('.fu-frow'), s = r.querySelector('span'), a = fuOwnShare.getAttribute('aria-checked'); s.click(); await new Promise((x) => setTimeout(x, 50)); var b = fuOwnShare.getAttribute('aria-checked'); s.click(); return { a, b }; });
    ok('a press on a switch row\'s words flips the switch', words.a !== words.b, words);
    const edge = await page.evaluate(async () => { var r = fuOwnp.closest('.fu-frow').getBoundingClientRect(), i = fuOwnp.getBoundingClientRect(); document.activeElement.blur(); var t = document.elementFromPoint(i.left + i.width / 2, r.top + 3); t.click(); return document.activeElement && document.activeElement.id; });
    ok('a press on a field\'s row outside its box puts the caret in that field', edge === 'fuOwnp', edge);
    await page.evaluate(() => { fuCloseAll(); fuWaterSheet(tk()); }); await page.waitForTimeout(400);
    await page.evaluate(() => { var u = S.un.w; fuDayW(tk()).w.push(250); fuSave(); fuCloseAll(); fuWaterSheet(tk()); }); await page.waitForTimeout(450);
    const tk0 = await own('#fuWaterSheet .fu-row > button.fu-plus');
    /* the label camera on a drink, in ounces: what the box is filled with is what is saved */
    const LX0 = JSON.parse(require('fs').readFileSync(path.join(__dirname, 'fixtures', 'fuel2-labels.json'), 'utf8'))[0];
    const lz = await page.evaluate(async (lines) => { fuCloseAll(); S.un.g = 'oz'; window.Capacitor.Plugins.FuelWidgets.scanLabel = async () => ({ lines: lines });
      var dr = fuOffFood({ code: '9300000000002', product_name: 'Juice', serving_size: '250 ml', serving_quantity: 250, nutriments: { proteins_100g: 1, carbohydrates_100g: 10, fat_100g: 0 } });
      var want = fuLabelParse(lines);
      fuOwnSheet('b', tk(), '9300000000002', { read: { p: 2.5, c: 25, f: 0, w: 250, k: 115 }, orig: dr, osv: dr.sv[1], fix: 'p', label: true, auto: false, back: function () {} });
      await new Promise((r) => setTimeout(r, 1500)); var box = fuOwnW.value, u = document.querySelector('#fuOwnW + .fu-sub').textContent;
      fuOwnN.value = 'Juice 2'; fuOwnN.dispatchEvent(new Event('input', { bubbles: true })); fuOwnGo.click(); await new Promise((r) => setTimeout(r, 500));
      var f = S.mine.filter((x) => x.bc === '9300000000002')[0]; S.un.g = 'g'; fuSave(); fuCloseAll();
      return { box, u, sq: want.sq, got: f && Math.round(f.sv[f.sv.length - 1].m * 1000) / 10, sv: f && f.sv.map((x) => x.n) }; }, LX0.lines);
    ok('a drink read off its label in ounces saves the serving the label printed, in fl oz on the box', lz.u === 'fl oz' && lz.sq > 0 && Math.abs(lz.got - lz.sq) <= 0.2, lz);
    await page.evaluate(() => { fuCloseAll(); var fd = fuCleanFood({ id: 'tt', n: 'toast', per: { g: 100, p: 9, c: 49, f: 3 }, sv: [{ n: '100 g', m: 1 }] }); fuDayW(tk()).e.push({ id: 'e9', m: 'b', fd: fd, sn: '100 g', sm: 1, q: 1, t: 1 }); fuSave(); fuRender(); });
    await page.waitForTimeout(400);
    const hd = await page.evaluate(() => { var c = [...document.querySelectorAll('#fuToday .fu-meal')].filter((m) => m.querySelector('.fu-mfd'))[0]; if (!c) return null; c.scrollIntoView({ block: 'center' });
      var lg = c.querySelector('.fu-add, .fu-mdot'), r = lg.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.bottom + 4); return { ok: !!t && (t === lg || lg.contains(t)), cls: t && t.className }; });
    ok('the meal\'s Log and its dots keep their reach over the food line under them', hd && hd.ok, hd);
    /* its reach is downward only, so it is measured up and down separately */
    const mf = await page.evaluate(() => { var e = document.querySelector('#fuToday .fu-mfd'); if (!e) return null; var r = e.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, up = 0, dn = 0;
      var hit = (y) => { var t = document.elementFromPoint(cx, y); return !!t && (t === e || e.contains(t)); };
      while (up < 40 && hit(cy - up - 1)) up++; while (dn < 40 && hit(cy + dn + 1)) dn++; return { h: up + dn + 1 }; });
    ok('and the food line itself owns 44 of height', mf && mf.h >= 43, mf);
    ok('the water list\'s take-off owns 44 by 44', tk0 && tk0.w >= 43 && tk0.h >= 43, tk0);
    /* EVERYTHING READS ON BLACK: every grey on every ground it is set on, the three macros apart from
       each other, and the page's colour the same in the places that cannot read a token */
    const lf = await page.evaluate(() => {
      const R = document.documentElement, a0 = localStorage.getItem('fuel2.icon.v1');
      localStorage.removeItem('fuel2.icon.v1'); window.fuAccPaint();
      const d = document.createElement('i'); document.body.appendChild(d);
      const col = (v) => { d.style.color = 'var(--' + v + ')'; return getComputedStyle(d).color.match(/\d+/g).map(Number).slice(0, 3); };
      const lum = (x) => { const f = x.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
      const rat = (x, y) => { const a = lum(col(x)), b = lum(col(y)); return Math.round((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) * 100) / 100; };
      /* how far apart two colours are to the eye, and whether a line of one shows on a card */
      const lab = (x) => { const l = x.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }), f = (t) => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, X = f((0.4124 * l[0] + 0.3576 * l[1] + 0.1805 * l[2]) / 0.95047), Y = f(0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]), Z = f((0.0193 * l[0] + 0.1192 * l[1] + 0.9505 * l[2]) / 1.08883); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
      const dE = (x, y) => { const a = lab(col(x)), b = lab(col(y)); return Math.round(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); };
      const o = { read: {}, ink: rat('ink', 'bg'), pc: dE('mp', 'mc'), cf: dE('mc', 'mf'), pf: dE('mp', 'mf'), mline: Math.min(rat('mp', 'card'), rat('mc', 'card'), rat('mf', 'card')), bg: col('bg'), fr: frCol(-1), log: (() => { localStorage.setItem('fuel2.icon.v1', 'gold'); window.fuAccPaint(); const v = getComputedStyle(R).getPropertyValue('--log').trim(); localStorage.removeItem('fuel2.icon.v1'); window.fuAccPaint(); return v; })(), start: getComputedStyle(R).getPropertyValue('--log').trim(), page: getComputedStyle(R).getPropertyValue('--bg').trim() };
      ['dim', 'quiet', 'log-ink', 'lift-ink'].forEach((t) => ['bg', 'card', 'card2'].forEach((g) => { o.read[t + '/' + g] = rat(t, g); }));
      /* the diary's shares, on the page, for every icon */
      const pr = document.createElement('div'); pr.className = 'fu-dsm'; pr.innerHTML = '<em class="p"></em><em class="c"></em><em class="f"></em>'; document.body.appendChild(pr);
      const any = (c) => { const n = c.match(/[\d.]+/g).map(Number).slice(0, 3); return /^color\(/.test(c) ? n.map((v) => v * 255) : n; };
      o.share = 99; ['gold', 'violet', 'graphite', 'ember', 'green', 'teal', 'pink'].forEach((h) => { localStorage.setItem('fuel2.icon.v1', h); window.fuAccPaint(); [...pr.children].forEach((e) => { o.share = Math.min(o.share, Math.round((lum(any(getComputedStyle(e).color)) + 0.05) / 0.05 * 100) / 100); }); });
      localStorage.removeItem('fuel2.icon.v1'); pr.remove();
      d.remove(); if (a0 !== null) localStorage.setItem('fuel2.icon.v1', a0); window.fuAccPaint();
      return o;
    });
    ok('every grey reads at 4.5:1 on the page, a card and a field', Object.values(lf.read).every((v) => v >= 4.5), lf.read);
    ok('its headings are near white and its page is black', lf.ink >= 15 && lf.bg.join() === '0,0,0', { ink: lf.ink, bg: lf.bg });
    ok('the diary\'s shares read at 4.5:1 on the page, in every colour', lf.share >= 4.5, lf.share);
    ok('protein, carbs and fat are three shades a glance tells apart, and each shows as a line on a card', lf.pc >= 20 && lf.cf >= 20 && lf.pf >= 25 && lf.mline >= 3, { pc: lf.pc, cf: lf.cf, pf: lf.pf, mline: lf.mline });
    {
      const rd = (f) => require('fs').readFileSync(require('path').join(__dirname, '..', f), 'utf8');
      const mf = JSON.parse(rd('fuel2/manifest.json')), cap = JSON.parse(rd('fuel2-ios/capacitor.config.json')), h = rd('fuel2/index.html');
      const all = { meta: (h.match(/name="theme-color" content="([^"]+)"/) || [])[1], mb: mf.background_color, mt: mf.theme_color, cap: (JSON.stringify(cap).match(/"backgroundColor":"([^"]+)"/) || [])[1] };
      ok('and the page is one colour everywhere it is written, a friend\'s gold too', Object.values(all).every((v) => v === lf.page) && lf.fr === lf.log, { all, page: lf.page, fr: lf.fr, log: lf.log });
    }
    ok('nothing threw along the way', errors.length === 0, errors.slice());
    await c.close();
  }

  /* ── FROM A SUPPLEMENT SHOP: a listing without its figures, noughts that
     are real, the short American code, and a code that will not scan ── */
  {
    console.log('\n  a supplement nobody has');
    const { c, page } = await ctx({ v: 1, seen: true, off: true });
    const n0 = workerReq.length;
    await page.evaluate(() => fuGotCode('9311111111117', 'b', fuDay)); await page.waitForTimeout(1500);
    const a = await page.evaluate(() => ({ none: !!document.getElementById('fuOwn'), p: (document.querySelector('#fuOwnMiss') || {}).textContent }));
    ok('a product listed without its figures says its figures are what is missing', a.none && /name but not its figures/.test(a.p || ''), a);
    ok('and FatSecret is asked before it counts as a miss', workerReq.slice(n0).some((u) => /fsbar\/9311111111117/.test(u)), workerReq.slice(n0));
    const b = await page.evaluate(() => window.fuOwnN ? { n: fuOwnN.value, br: fuOwnBr.value, w: fuOwnW.value, p: fuOwnp.value } : null);
    ok('Enter macros opens with the name, brand and serving it did have, only the figures left', b && b.n === 'Whey Isolate Vanilla' && b.br === 'Tubco' && b.w === '30' && b.p === '', b);
    await page.evaluate(() => fuCloseAll()); await page.waitForTimeout(400);
    const z = await page.evaluate(async () => { const x = await fuLookup('9311111111124'), y = await fuLookup('9311111111131'); return { bar: !!x.none && x.part && x.part.n, cre: y.fd && y.fd.n }; });
    ok('three noughts on a protein bar is a blank form, and on creatine it is the label', z.bar === 'Cookies Protein Bar' && z.cre === 'Creatine Monohydrate', z);
    /* noughts typed in are an answer; boxes left empty are not */
    await page.evaluate(() => fuOwnSheet('b', fuDay, '9311111111148')); await page.waitForTimeout(500);
    await page.fill('#fuOwnN', 'My creatine'); await page.click('#fuOwnGo'); await page.waitForTimeout(300);
    const e1 = await page.evaluate(() => ({ up: !!document.getElementById('fuOwn'), t: (document.getElementById('fuToast') || {}).textContent }));
    ok('nothing typed is still refused', e1.up && /at least one/.test(e1.t || ''), e1);
    await page.fill('#fuOwnp', '0'); await page.waitForTimeout(100);
    const e2 = await page.evaluate(() => { const s = fuOwnShareSaid, r = { sw: fuOwnShare.getAttribute('aria-checked'), dis: fuOwnShare.disabled, said: s.getBoundingClientRect().height }; return r; });
    await page.click('#fuOwnGo'); await page.waitForTimeout(600);
    const e3 = await page.evaluate(() => ({ up: !!document.getElementById('fuOwn'), mine: S.mine.some((x) => x.bc === '9311111111148' && x.n === 'My creatine'), q: localStorage.getItem('fuel2.fq.v1') || '' }));
    ok('a typed 0 adds the food, on this phone and nowhere else, and the switch is off to say so', !e3.up && e3.mine && !e3.q && e2.sw === 'false' && e2.dis && e2.said === 0, { e2, e3 });
    /* UPC-E against codes worked out by hand from the GS1 rules */
    const ue = await page.evaluate(() => ['04252614', '01234505', '01234531', '01234543', '01234558', '04252615', '96385074', '1234'].map(fuUpcE));
    ok('the short American code opens out to the long one, and a wrong check digit does not', ue.slice(0, 5).join() === '0042100005264,0012000003455,0012300000451,0012340000053,0012345000058' && ue.slice(5).every((x) => x === null), ue);
    await page.evaluate(() => { window.__lk = []; window.__o = fuLookup; window.fuLookup = (x) => { window.__lk.push(x); return new Promise(() => {}); }; fuScan('b'); }); await page.waitForTimeout(500);
    await page.fill('#fuScanIn', '04252614'); await page.press('#fuScanIn', 'Enter'); await page.waitForTimeout(200);
    ok('typed at the foot of the scanner, it is looked up as the long one', await page.evaluate(() => window.__lk.join()) === '0042100005264');
    await page.evaluate(() => { if (scanApi) scanApi.close(); window.fuLookup = window.__o; });
    /* no camera here, so the offer is up at once */
    await page.waitForFunction(() => !document.querySelector('.fu-toast.is-up'), null, { timeout: 9000 }).catch(() => {});
    await page.evaluate(() => fuScan('b')); await page.waitForTimeout(700);
    const h = await page.evaluate(() => { const x = document.getElementById('fuScanHand'); if (!x) return null; const q = x.getBoundingClientRect(), m = document.querySelector('.fu-scan-msg').getBoundingClientRect(), f = document.querySelector('.fu-scan-ft').getBoundingClientRect(); return { t: x.textContent, h: q.height, clear: m.bottom <= q.top && q.bottom <= f.top, hit: document.elementFromPoint(q.left + q.width / 2, q.top + 4) === x }; });
    ok('a code that will not scan offers to add it by hand, clear of the message and the number field', h && /by hand/.test(h.t) && h.h >= 44 && h.clear && h.hit, h);
    await page.evaluate(() => { const x = document.getElementById('fuScanHand'); if (x) x.click(); }); await page.waitForTimeout(600);
    const h2 = await page.evaluate(() => ({ scan: !!document.getElementById('fuScan'), own: !!document.getElementById('fuOwn') }));
    ok('pressed, it is Enter macros, with the scanner gone', !h2.scan && h2.own, h2);
    await page.evaluate(() => fuCloseAll()); await page.waitForTimeout(400);
    /* no signal in the back of a shop: the number it has is not lost */
    await page.evaluate(() => { window.fuLookup = () => Promise.reject(new Error('offline')); fuScan('b'); }); await page.waitForTimeout(500);
    await page.fill('#fuScanIn', '9300633812348'); await page.press('#fuScanIn', 'Enter'); await page.waitForTimeout(400);
    await page.evaluate(() => { const x = document.getElementById('fuScanHand'); if (x) x.click(); }); await page.waitForTimeout(600);
    const h3 = await page.evaluate(() => (document.getElementById('fuOwnShareSaid') || {}).textContent);
    ok('with no signal, adding it by hand keeps the barcode it read', /9300633812348/.test(h3 || ''), h3);
    await page.evaluate(() => { fuCloseAll(); window.fuLookup = window.__o; }); await page.waitForTimeout(400);
    /* a scan that only wants a number does not offer a food */
    await page.evaluate(() => fuScan(null, null, { code: () => {} })); await page.waitForTimeout(700);
    ok('scanning a number into a food already open does not offer it', await page.locator('#fuScan').count() === 1 && await page.locator('#fuScanHand').count() === 0);
    await page.evaluate(() => { if (scanApi) scanApi.close(); });
    /* the phone's own scanner: asked to offer it, and its answer is the same page */
    await page.evaluate(() => { window.__so = null; window.Capacitor = { isNativePlatform: () => true, Plugins: { FuelWidgets: { scanBarcode: async (o) => { window.__so = o; return { hand: true }; }, setSnapshot: async () => {}, caps: async () => ({ group: false }) } } }; fuScan('b'); }); await page.waitForTimeout(700);
    const nh = await page.evaluate(() => ({ so: window.__so, own: !!document.getElementById('fuOwn'), scan: !!document.getElementById('fuScan') }));
    ok('the phone\'s scanner is told it may offer it, and lands in the same place', nh.so && nh.so.hand === true && nh.own && !nh.scan, nh);
    ok('nothing threw in the shop', errors.length === 0, errors.slice());
    await c.close();
  }

  /* ── A FOOD YOU TYPED IN IS THERE NEXT TIME ── */
  {
    console.log('\n  a food typed in is found again');
    kv.clear();
    const A = await ctx({ v: 1, seen: true, off: true });
    const add = async (page, bc, o) => {
      await page.evaluate((bc) => { fuOwnSheet('b', fuDay, bc); }, bc); await page.waitForTimeout(450);
      for (const [i, v] of Object.entries(Object.assign({ fuOwnp: '24', fuOwnc: '3', fuOwnf: '1', fuOwnW: '30' }, o))) await page.fill('#' + i, v);
      await page.click('#fuOwnGo'); await page.waitForTimeout(700);
    };
    await add(A.page, '9311111111193', { fuOwnN: 'Zed Whey Vanilla', fuOwnBr: 'Tubco' });
    await add(A.page, null, { fuOwnN: 'Nan soup' });
    await add(A.page, null, { fuOwnN: 'Nan soup', fuOwnp: '30' });
    await add(A.page, null, {});
    await A.page.reload(); await A.page.waitForTimeout(500);
    const a1 = await A.page.evaluate(async () => ({ rec: S.recent.map((x) => x.n), mine: S.mine.map((x) => x.n), p: S.mine[0] && S.mine[0].per.p, scan: (await fuLookup('9311111111193')).fd.n }));
    ok('with a barcode or without, it is in Recently logged and kept, once each, and a figure with no name is neither', a1.rec.join() === 'Nan soup,Zed Whey Vanilla' && a1.mine.join() === a1.rec.join() && a1.p === 100 && a1.scan === 'Zed Whey Vanilla', a1);
    await A.page.evaluate(() => fuAddSheet('b', fuDay)); await A.page.waitForTimeout(500);
    const a2 = await A.page.evaluate(() => (document.getElementById('fuRecent') || {}).textContent || '');
    await A.page.fill('#fuQ', 'tubco whey'); await A.page.waitForTimeout(300);
    const a3 = await A.page.evaluate(() => ((document.getElementById('fuLocal') || {}).textContent || ''));
    ok('the add page lists it before anything is typed, and finds it by its brand', /Zed Whey/.test(a2) && /Nan soup/.test(a2) && /Zed Whey/.test(a3), { a2, a3 });
    /* another phone, which has never seen it */
    const B = await ctx({ v: 1, seen: true, off: true });
    const n0 = workerReq.length;
    await B.page.evaluate(() => fuAddSheet('b', fuDay)); await B.page.waitForTimeout(400);
    await B.page.fill('#fuQ', 'tubco whey'); await B.page.waitForTimeout(400);
    const quiet = workerReq.length === n0;
    if (await B.page.$('#fuOffGo')) await B.page.click('#fuOffGo');
    await B.page.waitForTimeout(1200);
    const b1 = await B.page.evaluate(() => { const l = document.getElementById('fuOffList'); return l ? [...l.querySelectorAll('.fu-row b')].map((x) => x.textContent) : []; });
    const sent = workerReq.slice(n0);
    ok('somebody else finds it by name in Fuel\'s database, first in the results, once', b1[0] === 'Zed Whey Vanilla' && b1.filter((x) => /Zed/.test(x)).length === 1, b1);
    ok('nothing is asked until search is pressed, and the words typed are not sent to Fuel\'s server', quiet && sent.length > 0 && !sent.some((u) => /tubco|whey|[?]/i.test(u)), { quiet, sent });
    /* Open Food Facts down, Fuel's own list still answers */
    await B.page.route(OFF + '/**', (r) => r.abort());
    const b2 = await B.page.evaluate(async () => { const x = await fuOffSearch('zed').then((l) => l.map((y) => y.n), () => 'threw'), y = await fuOffSearch('nothing at all').then(() => 'answered', () => 'threw'); return { x, y }; });
    ok('with Open Food Facts down it is still found, and a search nothing answered still says so', String(b2.x) === 'Zed Whey Vanilla' && b2.y === 'threw', b2);
    const thrown = errors.filter((e) => !/ERR_FAILED/.test(e));
    ok('nothing threw finding it', thrown.length === 0, thrown);
    await A.c.close(); await B.c.close();
  }

  /* ── NOT FOUND IS ONE PAGE: the line, the two photos, and a name that searches ── */
  {
    console.log('\n  a miss is one page');
    kv.clear();
    const { c, page } = await ctx({ v: 1, seen: true, off: true });
    await page.evaluate(() => { window.Capacitor = { isNativePlatform: () => true, Plugins: { FuelWidgets: { readText: async () => ({ lines: [] }), scanLabel: async () => ({ cancelled: true }), setSnapshot: async () => {}, caps: async () => ({ group: false }) } } }; });
    const put = (code, n, br, p, c0, f, sv) => page.evaluate(async (a) => { await fetch(FR_URL + '/v1/food/' + a[0], { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ n: a[1], br: a[2], per: { g: 100, p: a[3], c: a[4], f: a[5] }, sv: a[6] }) }); }, [code, n, br, p, c0, f, sv]);
    const S30 = [{ n: '100 g', m: 1 }, { n: '1 serving \u00b7 30 g', m: 0.3 }, { n: 'Whole pack \u00b7 900 g', m: 9 }];
    await put('9311111111209', 'Qux Whey Vanilla', 'Tubco', 80, 10, 5, S30); await put('9311111111216', 'Qux Whey Mint', 'Tubco', 80, 10, 5, S30);
    await put('9311111111223', 'Qux Whey Lime', 'Tubco', 80, 10, 5, S30); await put('9311111111230', 'Qux Whey Cola', 'Tubco', 80, 10, 5, S30);
    await put('9311111111247', 'Vim Shake', 'Tubco', 8, 4, 1, [{ n: '100 ml', m: 1 }, { n: '1 serving \u00b7 330 ml', m: 3.3 }]);
    await page.evaluate(() => fuGotCode('9311111111254', 'b', fuDay)); await page.waitForTimeout(1200);
    const box = () => page.evaluate(() => {
      const R = (id) => { const e = document.getElementById(id); if (!e) return null; const r = e.getBoundingClientRect(); return [r.top, r.height, r.width].map((x) => Math.round(x * 2) / 2).join(); };
      const g = document.getElementById('fuOwnNG'), q = g && g.getBoundingClientRect(); let own = 0;
      if (g) { const cx = q.left + q.width / 2, cy = q.top + q.height / 2, hit = (x, y) => { const t = document.elementFromPoint(x, y); return t === g || g.contains(t); }; let u = 0, d = 0; while (u < 40 && hit(cx, cy - u - 1)) u++; while (d < 40 && hit(cx, cy + d + 1)) d++; own = u + d + 1; }
      const bd = document.querySelector('#fuOwn .fu-sh-bd') || document.getElementById('fuOwnBody');
      const cut = [...document.querySelectorAll('.fu-lbl2 b, .fu-lbl2 small')].some((e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth);
      return { a: R('fuLabelGo'), b: R('fuFrontGo'), own, side: bd.scrollWidth - bd.clientWidth, cut, miss: (document.getElementById('fuOwnMiss') || {}).textContent };
    });
    const w1 = await box();
    ok('the two photos are one row of two equal boxes, and the glass in the name box owns 44', w1.a && w1.a === w1.b && w1.own >= 43 && w1.side <= 0 && !w1.cut && /this one yet/.test(w1.miss), w1);
    await page.setViewportSize({ width: 320, height: 568 }); await page.waitForTimeout(200);
    const w2 = await box(); ok('and at 320 wide nothing runs off the side or is cut', w2.a === w2.b && w2.side <= 0 && !w2.cut, w2);
    await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(200);
    /* what is sent is said the first time and never again */
    const note = () => page.evaluate(() => { const e = document.getElementById('fuOwnShareSaid'); return { h: e ? e.getBoundingClientRect().height : 0, sw: fuOwnShare.getAttribute('aria-checked') }; });
    const t1 = await note(); await page.evaluate(() => fuOwnShare.click()); const t2 = await note(); await page.evaluate(() => fuOwnShare.click());
    ok('the first product says what goes to the database, and not while it is switched off', t1.h > 10 && t1.sw === 'true' && t2.h === 0 && t2.sw === 'false', { t1, t2 });
    /* typing asks nobody; the glass does */
    const n0 = workerReq.length, o0 = offReq.length;
    await page.fill('#fuOwnN', 'qux whey'); await page.waitForTimeout(500);
    const still = workerReq.length === n0 && offReq.length === o0;
    await page.click('#fuOwnNG'); await page.waitForTimeout(1200);
    const list = () => page.evaluate(() => { const l = document.getElementById('fuOwnNM'); return l ? { n: [...l.querySelectorAll('button b')].map((x) => x.textContent), t: l.textContent, busy: fuOwnNG.classList.contains('is-busy') } : null; });
    const l1 = await list();
    ok('the glass finds it by name, three at most, and typing alone asked nobody', still && l1 && l1.n.length === 3 && l1.n.every((x) => /^Qux Whey/.test(x)) && /24 P/.test(l1.t) && !l1.busy, { still, l1 });
    await page.evaluate(() => { const b = document.querySelector('#fuOwnNM button'); if (b) b.click(); }); await page.waitForTimeout(200);
    const f1 = await page.evaluate(() => ({ n: fuOwnN.value, br: fuOwnBr.value, p: fuOwnp.value, c: fuOwnc.value, f: fuOwnf.value, w: fuOwnW.value, e: +fuOwnE.value, left: !!document.getElementById('fuOwnNM') }));
    ok('one press fills the lot by the label\'s own serving, and the list goes', /^Qux Whey/.test(f1.n) && f1.br === 'Tubco' && f1.p === '24' && f1.c === '3' && f1.f === '1.5' && f1.w === '30' && f1.e > 100 && !f1.left, f1);
    await page.click('#fuOwnGo'); await page.waitForTimeout(700);
    const m1 = await page.evaluate(() => ({ bc: (S.mine[0] || {}).bc, p: S.mine[0] && Math.round(S.mine[0].per.p), rec: (S.recent[0] || {}).bc }));
    ok('and it is kept under the barcode you scanned, not the one it was found under', m1.bc === '9311111111254' && m1.p === 80 && m1.rec === m1.bc, m1);
    await page.reload(); await page.waitForTimeout(500);
    await page.evaluate(() => fuGotCode('9311111111261', 'b', fuDay)); await page.waitForTimeout(1200);
    const t3 = await note(); ok('the next product has the switch and no words under it', t3.h === 0 && t3.sw === 'true', t3);
    /* a drink fills as a drink */
    await page.fill('#fuOwnN', 'vim shake'); await page.click('#fuOwnNG'); await page.waitForTimeout(1200);
    await page.evaluate(() => { const b = document.querySelector('#fuOwnNM button'); if (b) b.click(); });
    const dr = await page.evaluate(() => ({ w: fuOwnW.value, u: document.querySelector('#fuOwnW + .fu-sub').textContent, p: fuOwnp.value }));
    ok('a drink found by name is measured in ml', dr.w === '330' && dr.u === 'ml' && dr.p === '26.4', dr);
    await page.fill('#fuOwnN', 'qux whey vanilla'); await page.click('#fuOwnNG'); await page.waitForTimeout(1200);
    const du = await list(); ok('one product under two barcodes is listed once', du && du.n.filter((x) => x === 'Qux Whey Vanilla').length === 1, du);
    /* an answer to a name since changed is not shown */
    await page.fill('#fuOwnN', 'qux whey'); await page.evaluate(() => { fuOwnNG.click(); fuOwnN.value = 'qux'; fuOwnN.dispatchEvent(new Event('input', { bubbles: true })); }); await page.waitForTimeout(1200);
    /* the stand-in answers every search with its three foods, so here it has none */
    await page.route(OFF + '/cgi/search.pl**', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"products":[]}' }));
    const st = await list(); await page.fill('#fuOwnN', 'zzz nothing zzz'); await page.click('#fuOwnNG'); await page.waitForTimeout(1200);
    const no = await list();
    ok('a name changed while it looked shows nothing, and nothing found says so', st === null && no && no.n.length === 0 && /Nothing found/.test(no.t), { st, no });
    await page.evaluate(() => { window.fuOffSearch = () => Promise.reject(new Error('offline')); }); await page.click('#fuOwnNG'); await page.waitForTimeout(300);
    const off = await list(); ok('and no signal says that instead', off && /Could not search/.test(off.t) && !off.busy, off);
    await page.evaluate(() => fuCloseAll()); await page.waitForTimeout(400);
    await page.evaluate(() => fuOwnSheet('b', fuDay, '9311111111254', { fix: 'n', orig: S.mine[0], read: { p: 1, c: 1, f: 1 } })); await page.waitForTimeout(400);
    ok('a fix is of the food it is, so its name box does not search', await page.locator('#fuOwnN').count() === 1 && await page.locator('#fuOwnNG').count() === 0);
    ok('nothing threw on the way', errors.filter((e) => !/ERR_FAILED/.test(e)).length === 0, errors.slice());
    await c.close();
  }

  /* ── QUICK ADD IS A CALORIE FIGURE ──
     A rough figure logs with nothing under it; the three are there if you
     want them; and none of the product form is on the page */
  {
    console.log('\n  quick add'); kv.clear();
    const { c, page } = await ctx({ v: 1, seen: true, off: true }), e0 = errors.length;
    const t = await today(page);
    const open = async (m) => { await page.evaluate(() => fuCloseAll()); await settle(page); await page.click('[data-meal="' + m + '"] .fu-add'); await settle(page); await page.click('#fuAddOwn'); await settle(page); };
    await open('b');
    const a = await page.evaluate(() => ({ h: document.querySelector('#fuQk h2').textContent, ids: [...document.querySelectorAll('#fuQk input')].map((i) => i.id).join(), btn: [...document.querySelectorAll('#fuQk button')].map((b) => b.textContent).filter(Boolean).join('|'),
      on: document.activeElement.id, fs: Math.min(...[...document.querySelectorAll('#fuQk input')].map((i) => parseFloat(getComputedStyle(i).fontSize))), h44: document.getElementById('fuQkEU').getBoundingClientRect().height, own: !!document.getElementById('fuOwn') }));
    ok('Quick add is one figure and three you can leave: no name, brand, serving, barcode or camera', a.h === 'Quick add' && a.ids === 'fuQkE,fuQkp,fuQkc,fuQkf' && a.btn === 'kcal|Add to breakfast' && !a.own, a);
    ok('the caret is in the calories already, and nothing zooms', a.on === 'fuQkE' && a.fs >= 16 && a.h44 >= 44, a);
    await page.click('#fuQkGo'); await page.waitForTimeout(150);
    ok('with nothing typed it says so and logs nothing', /Type the calories/.test(await txt(page, '#fuToast')) && await page.locator('#fuQk').count() === 1 && !((await store(page)).log[t]));
    await page.fill('#fuQkE', '5000'); await page.click('#fuQkGo'); await settle(page);
    const s1 = await store(page), x1 = s1.log[t] && s1.log[t].e[0];
    ok('5,000 and no macros is logged as 5,000', x1 && x1.m === 'b' && x1.fd.per.k === 5000 && x1.fd.per.p + x1.fd.per.c + x1.fd.per.f === 0 && /5,000 kcal/.test(await txt(page, '[data-meal="b"] .fu-mk')) && /5,000/.test(await txt(page, '#fuToast')), x1);
    ok('and is not kept as a food, since it has no name to find it by', s1.mine.length === 0 && s1.recent.length === 0, [s1.mine, s1.recent]);
    await page.reload(); await page.waitForTimeout(500);
    ok('it is still 5,000 after a reload, on the day and in the totals', await page.evaluate(() => fuDayTot(tk()).k) === 5000);
    await page.click('[data-meal="b"] .fu-mfd'); await settle(page); await page.click('#fuMealList .is-focus .fu-ent'); await settle(page);
    ok('opened, it reads 5,000 and no share of nothing', await txt(page, '#fuBig4 [data-k="k"]') === '5,000' && await txt(page, '#fuBig4 [data-s="p"]') === '');
    /* the macros, with and without a figure over them */
    await open('l');
    /* the bar is the calories counted: P, C, F, then what nothing accounts for */
    const bar = async (v) => { for (const x of ['E', 'p', 'c', 'f']) await page.fill('#fuQk' + x, v[x] || ''); return page.evaluate(() => { const w = document.getElementById('fuQkBar').getBoundingClientRect().width; return [...document.querySelectorAll('#fuQkBar i')].map((i) => Math.round(i.getBoundingClientRect().width / w * 100)); }); };
    const b0 = await bar({}), b1 = await bar({ E: '5000' }), b2 = await bar({ E: '800', p: '50', c: '50' }), b3 = await bar({ p: '25', c: '25' }), near = (x, y) => x.every((n, i) => Math.abs(n - y[i]) <= 2);
    ok('the bar is empty for nothing, full for calories alone, and cut by the macros with the rest left over', near(b0, [0, 0, 0, 0]) && near(b1, [0, 0, 0, 100]) && near(b2, [25, 25, 0, 50]) && near(b3, [50, 50, 0, 0]), { b0, b1, b2, b3 });
    await bar({});
    await page.fill('#fuQkp', '30'); await page.fill('#fuQkc', '40'); await page.fill('#fuQkf', '10');
    ok('macros alone show the calories they come to where you would type them', await page.getAttribute('#fuQkE', 'placeholder') === '370' && await page.inputValue('#fuQkE') === '');
    await page.click('#fuQkGo'); await settle(page);
    await open('d');
    await page.fill('#fuQkE', '900'); await page.fill('#fuQkc', '50'); await page.click('#fuQkGo'); await settle(page);
    const s2 = await store(page), l2 = s2.log[t].e.filter((x) => x.m === 'l')[0], d2 = s2.log[t].e.filter((x) => x.m === 'd')[0];
    ok('they log as 370 worked out, never stored', l2 && !('k' in l2.fd.per) && /370 kcal/.test(await txt(page, '[data-meal="l"] .fu-mk')), l2);
    ok('a figure typed over some of them is the one counted', d2 && d2.fd.per.k === 900 && d2.fd.per.c === 50 && /900 kcal/.test(await txt(page, '[data-meal="d"] .fu-mk')), d2);
    await page.click('#fuToast button'); await settle(page);
    ok('Undo takes it back off', (await store(page)).log[t].e.length === 2);
    /* what is typed, read the way it is meant */
    await open('s');
    const rd = [];
    for (const q of ['5,000', '5000', '2 500', '9001', 'abc', '-5']) { await page.fill('#fuQkE', q); rd.push(await page.evaluate(() => (document.getElementById('fuQkGo').disabled ? 'no' : 'yes') + (document.getElementById('fuQkE').getAttribute('aria-invalid') || ''))); }
    ok('past 9,000, a word and a minus are marked and hold Add; the rest do not', rd.join() === 'yes,yes,yes,notrue,notrue,notrue', rd);
    await page.fill('#fuQkE', '5,000'); await page.click('#fuQkEU');
    const kj = await page.evaluate(() => [fuQkE.value, fuQkEU.textContent]);
    await page.click('#fuQkGo'); await settle(page);
    const s3 = (await store(page)).log[t].e.filter((x) => x.m === 's')[0];
    ok('5,000 with its comma is five thousand, and a press on the unit turns it to kilojoules', kj.join() === '20920,kJ' && s3 && Math.abs(s3.fd.per.k - 5000) < 0.5, { kj, s3 });
    for (const w of [390, 320]) {
      await page.setViewportSize({ width: w, height: 568 }); await open('b'); await page.fill('#fuQkE', '20920');
      const f = await page.evaluate(() => { const i = fuQkE, g = fuQkGo.getBoundingClientRect(), bd = document.querySelector('#fuQk .fu-sh-bd'); return { over: document.documentElement.scrollWidth - innerWidth, cut: i.scrollWidth - i.clientWidth, foot: g.bottom <= innerHeight, scroll: bd.scrollHeight - bd.clientHeight }; });
      ok('it fits a short phone with nothing cut, ' + w + ' wide', f.over <= 0 && f.cut <= 0 && f.foot && f.scroll <= 0, f);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    /* A NAMED FOOD IS STILL TYPED IN WHOLE, from a search that found nothing */
    await page.evaluate(() => { fuCloseAll(); window.fuOffSearch = () => Promise.resolve([]); fuAddSheet('b', tk()); }); await settle(page);
    await page.fill('#fuQ', 'zzqx loaf'); await page.waitForTimeout(250); await page.click('#fuOffGo'); await page.waitForSelector('#fuOffOwn', { timeout: 5000 }).catch(() => {});
    if (await page.locator('#fuOffOwn').count()) await page.click('#fuOffOwn'); await settle(page);
    ok('a search with no answer goes to Enter macros with the words as its name', await page.locator('#fuOwn').count() === 1 && await page.inputValue('#fuOwnN') === 'zzqx loaf' && await page.locator('#fuOwnMiss').count() === 0);
    ok('nothing threw on the way', errors.slice(e0).filter((e) => !/ERR_FAILED/.test(e)).length === 0, errors.slice(e0));
    await c.close();
  }

  /* ── A CHEAT DAY IS A MARK ON A DATE ──
     One press on Today puts it on and the next takes it off; it shows in
     one colour in four places; and it changes no figure anywhere, which
     is the half that would fail without a word */
  {
    console.log('\n  a cheat day'); kv.clear();
    const { c, page } = await ctx({ v: 1, seen: true, off: true }), e0 = errors.length;
    const t = await today(page);
    const seed = () => page.evaluate(() => {
      const fd = fuBaseFood(BASE[0]), day = (n) => ymd(addDays(window.today(), -n));
      S.log = {}; [0, 1, 2].forEach((n) => { S.log[day(n)] = { e: [{ id: 'z' + n, m: 'l', fd, sn: '100 g', sm: 1, q: 2, t: 1 }], w: [] }; });
      S.tg = { goal: 'keep', cm: 180, age: 31, sex: 'm', act: 1, own: { p: 160, c: 220, f: 60 } }; fuSaveNow(); fuRender();
    });
    await seed(); await ringRest(page);
    /* it is in the card the ring opens: nothing about a cheat day is on Today until then */
    ok('there is no cheat day on Today to press until the ring is', await page.locator('#fuCheat').count() === 0 && !/cheat/i.test(await page.evaluate(() => document.querySelector('.fu-dayhd').outerHTML)));
    await page.evaluate(() => { fuWkO = true; fuRender(); });
    /* the press as a person makes it: the ring, the slice, and away. What the slice looked like is kept */
    const slice = async () => { await calOpen(page); await page.click('#fuCheat'); await page.waitForTimeout(400); const v = await page.evaluate(() => { const b = document.querySelector('#fuCheat'), pr = document.createElement('i'); pr.style.color = 'var(--ch)'; document.body.appendChild(pr); const ch = getComputedStyle(pr).color; pr.remove(); return { ck: b.getAttribute('aria-checked'), t: b.textContent, lit: b.getAttribute('aria-checked') === 'true' && window.__litIn(b, '--ch'), svg: !!b.querySelector('svg'), foc: document.activeElement === b }; }); await page.keyboard.press('Escape'); await settle(page); await ringRest(page); return v; };
    const see = () => page.evaluate(() => { const q = (x) => document.querySelector(x), css = (x, p) => q(x) && getComputedStyle(q(x))[p];
      const pr = document.createElement('i'); pr.style.color = 'var(--ch)'; document.body.appendChild(pr); const ch = getComputedStyle(pr).color; pr.remove();
      return { ch, on: String(S.cheat.indexOf(fuDay) >= 0), said: q('#fuCalOpen').getAttribute('aria-label'), ring: q('#fuSum').classList.contains('is-ch') && window.__nearTo(window.__ringAt().c, '--ch'), bar: css('.fu-std .is-now .a', 'stroke') === ch,
        figs: [q('.fu-stc').getAttribute('aria-label'), q('#fuSum').textContent].join('|'), rec: S.cheat.slice() }; });
    const a = await see();
    const sl = await slice(), b = await see();
    ok('before the press nothing on Today is the cheat colour', a.on === 'false' && !a.ring && !a.bar && !a.rec.length, a);
    ok('one press on the slice marks today: the slice lights and says On, the ring and the day in the week turn, and the ring says so aloud', sl.ck === 'true' && sl.lit && sl.svg && sl.foc && /On$/.test(sl.t) && b.on === 'true' && b.ring && b.bar && /cheat day/.test(b.said) && !/cheat/.test(a.said) && b.rec.join() === t, { sl, b });
    ok('and not one figure moves: the streak, the goal, what is left and the macros', a.figs === b.figs && /\d/.test(a.figs), { a: a.figs, b: b.figs });
    ok('and the press says what it did', /cheat day/i.test(await txt(page, '#fuToast')), await txt(page, '#fuToast'));
    await dayBefore(page);
    const y0 = await see(); await slice(); const y1 = await see();
    ok('a day you forgot is marked by going back to it, and is its own', y0.on === 'false' && y1.on === 'true' && y1.rec.length === 2, { y0: y0.rec, y1: y1.rec });
    /* the letters carry it too */
    const lt = await page.evaluate(() => { fuWkO = false; fuRender(); const R = getComputedStyle(document.documentElement).getPropertyValue('--ch').trim(); return [...document.querySelectorAll('.fu-std .is-ch')].map((b) => { const g = getComputedStyle(b.querySelector('i')); return getComputedStyle(b).getPropertyValue('--pt').trim() === R && /^radial-gradient/.test(g.backgroundImage) && g.backgroundImage.indexOf('rgb(255, 95, 158)') > 0; }); });
    ok('its mark in the week is the cheat colour, on the day shown as well', lt.length >= 1 && lt.every(Boolean), lt);
    /* the longest name a day can have shares its line with the way back */
    for (const w of [390, 320]) {
      await page.setViewportSize({ width: w, height: 844 });
      const h = await page.evaluate(() => { fuDay = ymd(new Date(2026, 8, 23)); fuRender(); const n = document.querySelector('#fuDates').getBoundingClientRect(), b = document.querySelector('.fu-back').getBoundingClientRect(), t = document.querySelector('#fuDates').textContent; const o = { t, gap: Math.round(b.left - n.right), over: document.documentElement.scrollWidth - innerWidth, one: (() => { const g = document.createRange(); g.selectNodeContents(document.querySelector('#fuDates')); return g.getBoundingClientRect().height < 30; })(), right: b.right <= innerWidth - 12, h: Math.round(b.height) }; fuDay = tk(); return o; });
      ok('a day further back says its own date, on one line beside the way back, at ' + w, h.t === 'Wed 23 Sep' && h.gap >= 8 && h.over <= 0 && h.one && h.right && h.h >= 40, h);
    }
    await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => fuRender());
    await page.reload(); await page.waitForTimeout(500);
    /* the calendar, in the month of today: yesterday may be the month before */
    const cal = async (v) => { await page.click('.fu-bar [data-v="cal"]'); await page.click('#fuCalK [data-v="' + (v || 'k') + '"]'); await settle(page); return page.evaluate(() => { const g = [...document.querySelectorAll('#fuGrid .is-ch')];
      const ch = getComputedStyle(document.documentElement).getPropertyValue('--ch').trim();
      const full = (b) => +getComputedStyle(b, '::before').opacity > 0 && b.classList.contains('is-lit'), pink = (b) => full(b) && getComputedStyle(b).getPropertyValue('--bc').trim() === ch;
      const all = [...document.querySelectorAll('#fuGrid button')], tl = document.querySelector('#fuCalK [data-v="c"]');
      return { days: g.map((b) => b.dataset.day), bars: all.filter(pink).map((b) => b.dataset.day), any: all.filter(full).length, lit: all.filter((b) => b.classList.contains('is-lit')).length, said: g.every((b) => /, cheat day$/.test(b.getAttribute('aria-label'))), n: tl.querySelector('em').textContent, tile: window.__litIn(tl, '--ch'), k: document.querySelector('#fuCalK [data-v="k"] em').textContent }; }); };
    const c1 = await cal(), want = b.rec.concat(y1.rec).filter((k, i, l) => l.indexOf(k) === i && k.slice(0, 7) === t.slice(0, 7)).sort();
    ok('it is kept across a reload, and each marked day, and only those, glows in the cheat colour', c1.days.join() === want.join() && c1.bars.join() === want.join() && want.length > 0 && c1.said && !c1.tile, { c1, want });
    const cc = await cal('c');
    ok('the Cheat days icon counts them, and pressed it lights in their colour and only they glow', cc.n === String(want.length) && cc.tile && cc.bars.join() === want.join() && cc.any === want.length && await page.locator('#fuCheats').count() === 0, { cc, want });
    await page.evaluate(() => { fuWkO = true; }); await page.click('#fuGrid button[data-day="' + t + '"]'); await settle(page);
    ok('a press on one opens that day', (await see()).on === 'true' && !(await page.isHidden('#fuToday')));
    const so = await slice(), off = await see();
    ok('a second press takes the mark off', so.ck === 'false' && !so.lit && /Off$/.test(so.t) && off.on === 'false' && !off.ring && !off.rec.includes(t), off);
    await page.evaluate(() => { S.cheat = []; fuSaveNow(); }); const c2 = await cal();
    ok('a month without one says none, and nothing else on it moves', c2.n === '0' && !c2.days.length && !c2.bars.length && c2.lit === c1.lit && c2.any === c1.any && c2.k === c1.k, { c1, c2 });
    /* marked with nothing eaten: the mark still shows */
    const bare = await page.evaluate(() => { const k = tk(), was = S.log[k]; delete S.log[k]; S.cheat = [k]; fuRender(); const b = document.querySelector('#fuGrid .is-ch'), o = { lit: b.classList.contains('is-lit'), pink: getComputedStyle(b).getPropertyValue('--bc').trim() === getComputedStyle(document.documentElement).getPropertyValue('--ch').trim(), o: +b.style.getPropertyValue('--o'), said: b.getAttribute('aria-label') }; S.log[k] = was; S.cheat = []; fuRender(); return o; });
    ok('a marked day with nothing logged still shows its mark, and says so', bare.lit && bare.pink && bare.o >= .5 && /nothing logged, cheat day$/.test(bare.said), bare);
    /* the friends' board is sent nothing about it */
    const sent = await page.evaluate(() => { const was = FRS; const k = tk(), f = () => { try { return JSON.stringify(frBody()); } catch (e) { return 'threw ' + e.message; } }; S.cheat = []; const x = f(); S.cheat = [k]; const y = f(); S.cheat = []; return { same: x === y, x: x.slice(0, 80) }; });
    ok('what Friends sends is the same with a cheat day and without', sent.same && sent.x[0] === '{', sent);
    /* the record is repaired like the rest of it, and a restored backup carries it */
    const rep = await page.evaluate(() => fuClean({ cheat: ['2026-12-05', 'x', 5, null, '2026-12-05', '2026-11-30'] }).cheat);
    ok('a damaged list costs the damaged entries only', rep.join() === '2026-11-30,2026-12-05', rep);
    /* YOUR COLOUR MAY BE THE PINK: the mark moves, and is never near it.
       Every icon, measured in Lab against the ring's colour */
    const near = await page.evaluate(() => { const cv = document.createElement('canvas'); cv.width = cv.height = 1; const x = cv.getContext('2d', { willReadFrequently: true });
      const pr = document.createElement('i'); document.body.appendChild(pr);
      const px = (v) => { pr.style.color = 'var(' + v + ')'; x.fillStyle = getComputedStyle(pr).color; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const lin = (p) => p.map((v) => (v /= 255) <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)), lum = (p) => { const l = lin(p); return .2126 * l[0] + .7152 * l[1] + .0722 * l[2]; };
      const cr = (a, b) => { a = lum(a); b = lum(b); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
      const lab = (p) => { const l = lin(p), f = (t) => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, X = f((.4124 * l[0] + .3576 * l[1] + .1805 * l[2]) / .95047), Y = f(lum(p)), Z = f((.0193 * l[0] + .1192 * l[1] + .9505 * l[2]) / 1.08883); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
      const dE = (a, b) => { a = lab(a); b = lab(b); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
      const out = { log: 999, lift: 999, card: 99, on: 99, seen: {} };
      ['gold', 'violet', 'graphite', 'ember', 'green', 'teal', 'pink'].forEach((h) => { localStorage.setItem('fuel2.icon.v1', h); fuAccPaint(); const c = px('--ch'); out.seen[c.join()] = 1;
        out.log = Math.min(out.log, dE(c, px('--log'))); out.lift = Math.min(out.lift, dE(c, px('--lift'))); out.card = Math.min(out.card, cr(c, px('--card'))); out.on = Math.min(out.on, cr(c, px('--on-ch'))); });
      localStorage.removeItem('fuel2.icon.v1'); fuAccPaint(); pr.remove(); out.seen = Object.keys(out.seen).length; return out; });
    ok('the cheat colour is never near your own colour or training\'s, whatever you pick', near.log >= 30 && near.lift >= 30 && near.seen === 2, near);
    ok('and reads on a card, and under the slice on the button', near.card >= 4.5 && near.on >= 4.5, near);
    ok('nothing threw on the way', errors.slice(e0).filter((e) => !/ERR_FAILED/.test(e)).length === 0, errors.slice(e0));
    await c.close();
  }

  /* ── TODAY, REDRAWN: the week as its dates, the gauge with eaten and goal
     either side, a line a macro in your colour, and a meal's foods on its card ── */
  {
    console.log('\n  today: the week of dates, the gauge, open meals'); kv.clear();
    const { c, page } = await ctx({ v: 1, seen: true, off: true }), e0 = errors.length;
    const num = (t) => +String(t).replace(/[^\d.]/g, '');
    await page.evaluate(() => { const fd = fuBaseFood(BASE[0]), fb = fuBaseFood(BASE[1]), day = (n) => ymd(addDays(window.today(), -n));
      S.log = {}; [0, 1, 2, 3, 4, 5, 6, 7, 8].forEach((n) => { S.log[day(n)] = { e: [{ id: 'z' + n, m: 'l', fd, sn: '100 g', sm: 1, q: 2, t: 1 }, { id: 'y' + n, m: 'l', fd: fb, sn: '100 g', sm: 1, q: 1, t: 2 }], w: [] }; });
      S.tg = { goal: 'keep', cm: 180, age: 31, sex: 'm', act: 1, own: { p: 160, c: 220, f: 60 } }; fuSaveNow(); fuRender(); });
    await ringRest(page);
    /* ONE RING AND ITS MACROS UNDER IT, on the page with no card round them; the arc is the share eaten */
    const g = await page.evaluate(() => { const q = (x) => document.querySelector(x), r = (x) => q(x).getBoundingClientRect(), t = fuDayTot(tk()), tg = fuTarget(tk()), a = window.__ringAt();
      const tx = (x) => { const rg = document.createRange(); rg.selectNodeContents(q(x)); return rg.getBoundingClientRect(); }, rg = r('#fuSum .fu-ring'), mc = r('#fuMac'), sm = r('#fuSum'), mb = tx('#fuSum .fu-mid b');
      return { eaten: fuCalFigs(tk())[0].v, goal: fuCalFigs(tk())[1].v, mid: q('#fuSum .fu-mid b').textContent, lbl: q('#fuSum .fu-mid small').textContent, at: a, want: Math.min(1, t.k / tg.k), mine: window.__nearTo(a.c, '--log'), svg: q('#fuSum .fu-ring').querySelectorAll('svg').length,
        round: Math.abs(rg.width - rg.height) < .6, side: rg.bottom < mc.top && Math.abs((rg.left + rg.right) / 2 - (sm.left + sm.right) / 2) < 1 && rg.width >= sm.width * .5, bare: getComputedStyle(q('#fuSum')).boxShadow === 'none' && !q('#fuSum').classList.contains('fu-card'), cen: Math.abs((mb.left + mb.right) / 2 - (rg.left + rg.right) / 2) < 1 && mb.left > rg.left + rg.width * .1 && mb.right < rg.right - rg.width * .1,
        rows: [...document.querySelectorAll('#fuMac > div')].map((d) => { const b = d.getBoundingClientRect(), n = tx('#fuMac [data-m="' + d.dataset.m + '"] .fu-mn'), v = tx('#fuMac [data-m="' + d.dataset.m + '"] .fu-mv'), c = (b.left + b.right) / 2; return [Math.abs((n.left + n.right) / 2 - c) < 1, Math.abs((v.left + v.right) / 2 - c) < 1, n.top >= v.bottom - 3, Math.round(b.width), Math.round(b.top)]; }),
        old: document.querySelectorAll('#fuSum .fu-gs, #fuSum .fu-sum, #fuSum .fu-eq, #fuSum .fu-trs, #fuSum .fu-trk, #fuSum .fu-tot').length }; });
    ok('what is left is in one whole ring in the middle of the page, half its width or more, with no card round it, and the three macros are equal columns under it, each a figure over its name', g.round && g.side && g.bare && g.cen && /left$/.test(g.lbl) && g.rows.length === 3 && g.rows.every((x) => x[0] && x[1] && x[2]) && new Set(g.rows.map((x) => x[3] + '/' + x[4])).size === 1 && g.old === 0, g);
    ok('goal less eaten is the figure in it', num(g.goal) - num(g.eaten) === num(g.mid) && num(g.mid) > 0, g);
    ok('its line of light runs from the top as far as was eaten of the goal, in the app\'s colour', Math.abs(g.at.f - g.want) < .002 && g.want > .05 && g.want < .95 && g.at.a > 150 && g.mine && g.svg === 0, g);
    await page.evaluate(() => { fuDayW(tk()).e.push({ id: 'big', m: 'd', fd: fuCleanFood({ n: 'Feast', per: { g: 0, p: 0, c: 0, f: 0, k: 4000 }, sv: [{ n: '1 serving', m: 1 }], src: 'mine' }), sn: '1 serving', sm: 1, q: 1, t: 3 }); fuSaveNow(); fuRender(); });
    await ringRest(page);
    const ov = await page.evaluate(() => { const q = (x) => document.querySelector(x), bad = (() => { const p = document.createElement('i'); p.style.color = 'var(--bad)'; document.body.appendChild(p); const v = getComputedStyle(p).color; p.remove(); return v; })();
      return { eaten: fuCalFigs(tk())[0].v, goal: fuCalFigs(tk())[1].v, mid: q('#fuSum .fu-mid b').textContent, lbl: q('#fuSum .fu-mid small').textContent, at: window.__ringAt(), mine: window.__nearTo(window.__ringAt().c, '--log'), said: q('#fuCalOpen').getAttribute('aria-label'), red: [q('#fuSum .fu-mid b'), q('#fuSum .fu-mid small')].some((e) => getComputedStyle(e).color === bad) }; });
    ok('past the goal it is everything eaten, never how far over, the button says the same aloud, the line goes all the way round, and nothing goes red', ov.lbl === 'kcal eaten' && ov.mid === ov.eaten && num(ov.mid) > num(ov.goal) && ov.said === ov.eaten + ' kcal eaten. Details' && ov.at.f >= 1 && ov.mine && !ov.red, ov);
    await page.evaluate(() => { const d = fuDayW(tk()); d.e = d.e.filter((x) => x.id !== 'big'); fuSaveNow(); fuRender(); });
    await ringRest(page);
    /* THE MACROS ARE THE ICON'S COLOUR: three shades of it, three greys on Graphite */
    const mac = await page.evaluate(() => { const R = document.documentElement, cv = document.createElement('canvas'); cv.width = cv.height = 1; const x = cv.getContext('2d', { willReadFrequently: true }), pr = document.createElement('i'); document.body.appendChild(pr);
      const px = (c) => { pr.style.color = c; x.clearRect(0, 0, 1, 1); x.fillStyle = getComputedStyle(pr).color; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const hsl = (p) => { const r = p[0] / 255, g = p[1] / 255, b = p[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2; let h = 0; if (d) h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
      const lab = (p) => { const l = p.map((v) => (v /= 255) <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)), f = (t) => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, X = f((.4124 * l[0] + .3576 * l[1] + .1805 * l[2]) / .95047), Y = f(.2126 * l[0] + .7152 * l[1] + .0722 * l[2]), Z = f((.0193 * l[0] + .1192 * l[1] + .9505 * l[2]) / 1.08883); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
      const dE = (a, b) => { a = lab(a); b = lab(b); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }, apart = (t) => Math.round(Math.min(dE(t[0], t[1]), dE(t[1], t[2]), dE(t[0], t[2])));
      const tok = () => ['--mp', '--mc', '--mf'].map((v) => px('var(' + v + ')')), a0 = localStorage.getItem('fuel2.icon.v1'), out = { hue: [], grey: 1 }; // () => { const b = document.body.appendChild(fuMacBars({ p: 1, c: 1, f: 1 }, null)), v = [...b.querySelectorAll('.fu-trk i')].map((i) => px(getComputedStyle(i).backgroundColor).join()); b.remove(); return v; }, a0 = localStorage.getItem('fuel2.icon.v1'), m0 = R.getAttribute('data-mode'), out = { none: [], hue: [], grey: [], drawn: true };
      const set = (v) => { if (v === null) localStorage.removeItem('fuel2.icon.v1'); else localStorage.setItem('fuel2.icon.v1', v); fuAccPaint(); fuRender(); };
      let t;
      ['ember', 'gold', 'violet', 'green', 'teal', 'pink'].forEach((k) => { set(k); t = tok(); const h = hsl(t[0])[0]; out.hue.push({ k, off: Math.max(...t.map((p) => { const d = Math.abs(hsl(p)[0] - h); return Math.round(Math.min(d, 360 - d)); })), apart: apart(t), same: t[0].join() === px('var(--log)').join() }); });
      set('graphite'); t = tok(); out.grey = Math.round(Math.max(...t.map((p) => hsl(p)[1])) * 100) / 100; out.gap = apart(t);
      set(a0); pr.remove(); return out; });
    ok('protein, carbs and fat are three shades of the icon\'s colour, the first of them that colour, far enough apart to tell on every icon', mac.hue.length === 6 && mac.hue.every((x) => x.off <= 9 && x.apart >= 12 && x.same), mac.hue);
    ok('and three greys on Graphite', mac.grey < 0.2 && mac.gap >= 7, { grey: mac.grey, gap: mac.gap });
    /* A MEAL'S FOODS ARE ON ITS CARD, and a press on one opens the meal, on request, with the food a press further in */
    const ml = await page.evaluate(() => { const c = document.querySelector('#fuToday [data-meal="l"]'), es = fuDayOf(tk()).e.filter((x) => x.m === 'l'), rows = [...c.querySelectorAll('.fu-mrows .fu-trow')];
      return { n: rows.length, want: es.length, names: rows.map((r) => r.querySelector('b').textContent).join('|') === es.map((x) => x.fd.n).join('|'), k: rows.map((r) => r.querySelector('.fu-k').textContent).join() === es.map((x) => fuE(fuEntMac(x).k)).join(), h: Math.min(...rows.map((r) => Math.round(r.getBoundingClientRect().height))), under: !!rows[0] && rows[0].getBoundingClientRect().top >= c.querySelector('.fu-mfd').getBoundingClientRect().bottom, first: es[0].fd.n }; });
    /* a build with no rows fails here by name, and does not wait on a row that never comes */
    if (ml.n) { await page.click('#fuToday [data-meal="l"] .fu-mrows .fu-trow'); await settle(page); }
    const mp = await page.evaluate(() => { const l = document.getElementById('fuMealList'), c = l && l.querySelector('.is-focus'), q = c && c.getBoundingClientRect(); return { food: !!document.getElementById('fuFood'), ml: c ? c.dataset.ml : '', seen: !!q && q.top >= 0 && q.top < innerHeight - 100, foods: c ? [...c.querySelectorAll('.fu-ent b')].map((x) => x.textContent).join('|') : '', said: document.querySelector('#fuToday [data-meal="l"] .fu-trow').getAttribute('aria-label') }; });
    if (mp.foods) { await page.click('#fuMealList .is-focus .fu-ent'); await settle(page); }
    const fp = await page.evaluate(() => { const s = document.getElementById('fuFood'); return s ? s.textContent : ''; });
    ok('a logged meal lists each food with its energy under the head, a real press target each', ml.n === 2 && ml.want === 2 && ml.names && ml.k && ml.h >= 44 && ml.under, ml);
    ok('a press on one opens that meal with it in view, never the food, says so, and the food is a press further in', !mp.food && mp.ml === 'l' && mp.seen && mp.foods.split('|').length === 2 && mp.foods.indexOf(ml.first) >= 0 && mp.said.indexOf(ml.first) === 0 && /Show lunch$/.test(mp.said) && fp.indexOf(ml.first) >= 0, { mp, fp: fp.slice(0, 60) });
    await page.evaluate(() => fuCloseAll()); await settle(page);
    /* THE WEEK IS ITS DATES: one takes you to that day */
    await dayBefore(page);
    const pick = await page.evaluate(() => { const b = [...document.querySelectorAll('.fu-std button')].filter((x) => !x.disabled && x.dataset.k !== fuDay)[0]; b.focus(); b.click(); return b.dataset.k; });
    await settle(page);
    const went = await page.evaluate(() => ({ day: fuDay, sel: [...document.querySelectorAll('.fu-std .is-sel')].map((x) => x.dataset.k).join(), pressed: [...document.querySelectorAll('.fu-std [aria-pressed="true"]')].map((x) => x.dataset.k).join(), focus: document.activeElement && document.activeElement.dataset.k, date: document.getElementById('fuDates').getAttribute('aria-label'), rows: document.querySelectorAll('#fuToday .fu-trow').length }));
    ok('a date in the week takes you to that day: it is picked out, it keeps the focus, and the page under it is that day', went.day === pick && went.sel === pick && went.pressed === pick && went.focus === pick && new RegExp(' ' + +pick.slice(8) + ' ').test(went.date + ' ') && went.rows === 2, { pick, went });
    const ahead = await page.evaluate(() => { fuDay = tk(); fuRender(); const b = [...document.querySelectorAll('.fu-std button')].filter((x) => x.disabled)[0]; if (b) b.click(); return { any: !!b, day: fuDay, t: tk() }; });
    ok('a day still to come is not a press', ahead.day === ahead.t, ahead);
    {
      /* THE WHOLE OF IT FITS A SMALL PHONE, in kJ, where the figures are longest */
      const fit = [];
      for (const vp of [[390, 844], [320, 568]]) { await page.setViewportSize({ width: vp[0], height: vp[1] });
        fit.push(await page.evaluate(() => { S.un.e = 'kJ'; fuDayW(tk()).e.push({ id: 'kj', m: 'd', fd: fuCleanFood({ n: 'A very long name for a food that will not fit on one line of a small phone', br: 'A brand with a long name too', per: { g: 0, p: 150, c: 300, f: 100, k: 2900 }, sv: [{ n: '1 serving', m: 1 }], src: 'mine' }), sn: '1 serving', sm: 1, q: 1, t: 9 }); fuRender();
          const o = { sw: document.documentElement.scrollWidth, w: innerWidth, out: [...document.querySelectorAll('#fuToday *')].filter((x) => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + .5 || r.left < -.5); }).length,
            cut: [...document.querySelectorAll('#fuSum .fu-mid b, #fuMac .fu-mv, #fuMac .fu-mn, #fuToday .fu-mfd')].filter((x) => x.scrollWidth > x.clientWidth + 1).length + ((() => { const m = document.querySelector('#fuSum .fu-mid b'), g = document.createRange(), rr = document.querySelector('#fuSum .fu-ring').getBoundingClientRect(); g.selectNodeContents(m); const t = g.getBoundingClientRect(); return t.left < rr.left + rr.width * .09 || t.right > rr.right - rr.width * .09 ? 1 : 0; })()), eaten: fuCalFigs(tk())[0].v, cols: new Set([...document.querySelectorAll('.fu-std button')].map((b) => Math.round(b.getBoundingClientRect().top))).size };
          fuDayW(tk()).e = fuDayW(tk()).e.filter((x) => x.id !== 'kj'); S.un.e = 'kcal'; fuRender(); return o; })); }
      await page.setViewportSize({ width: 390, height: 844 });
      ok('nothing on Today runs off the side or is cut at 390 or at 320, in kJ with a five-figure day and a long food', fit.every((f) => f.sw <= f.w && f.out === 0 && f.cut === 0 && f.cols === 1 && f.eaten.length >= 6), fit);
    }
    ok('nothing threw on the way', errors.slice(e0).filter((e) => !/ERR_FAILED/.test(e)).length === 0, errors.slice(e0));
    await c.close();
  }
  /* ── FRIENDS IS A CARD A PERSON, AND THE CARD IS THEIR TODAY. Two phones
     through the real worker: what one logs is what the other reads, as
     figures and times and never a food, and a friend's page has their last
     thirty days ── */
  {
    console.log('\n  friends: a card a person, and thirty days on their page'); kv.clear();
    const seed = { v: 1, seen: true, off: true, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1, own: { p: 150, c: 200, f: 60 } } };
    const A = await ctx(seed), B = await ctx(seed), e0 = errors.length;
    const on = async (P, name) => { await P.page.click('.fu-bar [data-v="fr"]'); await settle(P.page); await P.page.fill('#frName', name); await P.page.click('#frOn'); await P.page.waitForTimeout(900); return P.page.evaluate(() => JSON.parse(localStorage.getItem('fuel2.fr.v1'))); };
    const fa = await on(A, 'Ana'), fb = await on(B, 'Ben');
    const link = await A.page.evaluate((c) => frAddCode(c), fb.code), back = await B.page.evaluate((c) => frAddCode(c), fa.code);
    /* a food with a name no figure could spell, logged at a known minute */
    const log = (P, m, q, h, mi, p) => P.page.evaluate(([m, q, h, mi, p]) => { const d = window.today(); d.setHours(h, mi, 0, 0);
      const fd = fuCleanFood({ n: 'Zebrafruit crumble', per: { g: 100, p: p, c: 20, f: 5 }, sv: [{ n: '100 g', m: 1 }], src: 'mine' });
      fuDayW(tk()).e.push({ id: fuId(), m, fd, sn: '100 g', sm: 1, q, t: Math.min(d.getTime(), Date.now()) }); fuSaveNow(); fuRender(); return frPush(true); }, [m, q, h, mi, p]);
    const cards = async (P) => { await P.page.evaluate(() => frPull()); await settle(P.page); return P.page.evaluate(() => [...document.querySelectorAll('#frBoard .fr-row')].map((x) => { const a = x.querySelectorAll('.fr-rg circle')[1];
      return { k: x.dataset.k, l: x.getAttribute('aria-label'), cls: x.className.replace('fu-card fr-row', '').replace('is-me', '').trim(), lines: [...x.querySelectorAll('.fr-t small')].map((s) => s.textContent), ic: [...x.querySelectorAll('.fr-ri span')].map((s) => s.className).join(''), arc: a ? [parseFloat(a.getAttribute('stroke-dasharray')) / (2 * Math.PI * 21), a.getAttribute('stroke')] : null, h: Math.round(x.getBoundingClientRect().height) }; })); };
    const of = (L, k) => L.filter((x) => x.k === k)[0] || {};
    const rec = () => JSON.parse(kv.get('fuelfr:' + fa.code) || 'null');
    const shape = await B.page.evaluate(() => ({ top: document.querySelector('#frBoard .fr-top span').textContent, rows: document.querySelectorAll('#frBoard .fr-row').length, old: document.querySelectorAll('#frSegF, #frFeed, #fuFr .fr-ring, #fuFr .fr-strip, #fuFr .fr-ev').length, tabs: document.querySelectorAll('.fu-bar button[data-v]').length }));
    ok('the two add each other, and Friends is a tab again: one list headed Today, a card each, with no feed and no week\'s ring', link === 'ok' && back === 'ok' && shape.top === 'Today' && shape.rows === 2 && shape.old === 0 && shape.tabs === 5, { link, back, shape });
    const c0 = of(await cards(B), fa.code);
    ok('with nothing logged a card says so: an empty ring, no glow, one line', c0.lines.join('|') === 'Nothing logged today' && c0.arc === null && c0.cls === '' && c0.ic === '' && /^Ana, Nothing logged today$/.test(c0.l), c0);
    await log(A, 'b', 2.5, 0, 1, 10);
    const c1 = of(await cards(B), fa.code), r1 = rec();
    ok('a breakfast one phone logs is on the other\'s card: eaten of the goal and what is left, the meal and when, and a ring that far round', /^Ana, 413 of 1,940 kcal . 1,527 left, Breakfast at 12:01 am$/.test(c1.l) && c1.lines.length === 2 && !!c1.arc && Math.abs(c1.arc[0] - 413 / 1940) < 0.01 && c1.cls === '', c1);
    ok('what left the phone is figures and times: today, and the day in the thirty, with the food\'s name nowhere', !!r1 && r1.fd.length === 1 && r1.fd[0].e === 413 && r1.fd[0].ev.length === 1 && r1.h.length === 1 && r1.h[0].join() === r1.fd[0].k + ',413,1940,0' && !/zebra|crumble/i.test(kv.get('fuelfr:' + fa.code)), kv.get('fuelfr:' + fa.code));
    ok('and your own card on your own phone reads the same', /, 413 of 1,940 kcal . 1,527 left, Breakfast at 12:01 am$/.test(of(await cards(A), 'me').l), of(await cards(A), 'me'));
    /* protein reached: 150 g wanted and 25 g in, so 132 g more, short of the calorie goal */
    await log(A, 'l', 2.2, 0, 2, 60);
    const c2 = of(await cards(B), fa.code);
    ok('reaching protein lights the card in the protein colour, says so, and adds its mark', c2.cls === 'is-p' && c2.lines[1] === 'Protein hit \u00b7 Lunch at 12:02 am' && c2.ic === 'p' && rec().h[0][3] === 1, c2);
    /* over the goal by more than a day's slack */
    await log(A, 'd', 9, 0, 3, 2);
    const c3 = of(await cards(B), fa.code);
    const look = await B.page.evaluate((k) => { const c = document.querySelector('#frBoard .fr-row[data-k="' + k + '"]'), me = document.querySelector('#frBoard .fr-row.is-me'), pr = document.createElement('i'); pr.style.color = 'var(--bad)'; document.body.appendChild(pr); const bad = getComputedStyle(pr).color; pr.remove();
      return { name: getComputedStyle(c.querySelector('.fr-t b')).color === bad, glow: getComputedStyle(c.querySelector('.fr-t b')).textShadow !== 'none', edge: getComputedStyle(c).boxShadow !== getComputedStyle(me).boxShadow, mine: getComputedStyle(me.querySelector('.fr-t b')).color !== bad, mark: !!c.querySelector('.fr-ri .o') && getComputedStyle(c.querySelector('.fr-ri .o')).color === bad }; }, fa.code);
    ok('a day gone over is a red card: the name red and glowing, the ring and its mark red, an edge a plain card has not', c3.cls === 'is-o' && /473 over/.test(c3.lines[0]) && c3.arc[1] === 'var(--bad)' && Math.abs(c3.arc[0] - 1) < 0.01 && c3.ic === 'po' && look.name && look.glow && look.edge && look.mine && look.mark, { c3, look });
    /* a cheat day is said as one, not as a slip */
    await A.page.evaluate(() => { fuCheatSet(tk(), true); return frPush(true); });
    const c4 = of(await cards(B), fa.code);
    ok('marked a cheat day, the red goes and the card is the cheat colour, with the slice and the words', c4.cls === 'is-c' && c4.arc[1] === 'var(--ch)' && c4.ic === 'pc' && /^Cheat day . Dinner at 12:03 am$/.test(c4.lines[1]) && rec().fd[0].ch === 1 && (rec().h[0][3] & 2) === 2, c4);
    await A.page.evaluate(() => { fuCheatSet(tk(), false); return frPush(true); });
    {
      /* cards are one height at 390 whatever they say, so one that loads does not shove the rest */
      const hs = (await cards(B)).map((x) => x.h);
      ok('a card with one line under the name and a card with two are the same height', hs.length === 2 && new Set(hs).size === 1 && hs[0] >= 80, hs);
    }
    /* THIRTY DAYS: yesterday on target, the day before under, a cheat day last week */
    await A.page.evaluate(() => { const day = (n) => ymd(addDays(window.today(), -n)), fd = (k) => fuCleanFood({ n: 'Zebrafruit stew', per: { g: 0, p: 0, c: 0, f: 0, k }, sv: [{ n: '1 serving', m: 1 }], src: 'mine' });
      [[1, 1940], [2, 1000], [5, 3000]].forEach((x) => { fuDayW(day(x[0])).e.push({ id: fuId(), m: 'l', fd: fd(x[1]), sn: '1 serving', sm: 1, q: 1, t: 1 }); });
      S.cheat = [day(5)]; fuSaveNow(); fuRender(); return frPush(true); });
    await cards(B); await B.page.click('#frBoard .fr-row[data-k="' + fa.code + '"]'); await settle(B.page);
    const pg = await B.page.evaluate(() => { const q = (x) => document.querySelector('#frPage ' + x), d = q('#frDay'), m = q('#frDays'); if (!d || !m) return null; const bars = [...m.querySelectorAll('.fr-mo i')], H = m.querySelector('.fr-mo').getBoundingClientRect().height;
      return { name: q('.fr-bt b').textContent, day: d.getAttribute('aria-label'), sum: d.querySelector('.fu-sum').textContent, mac: d.querySelector('.fu-mac').textContent, n: bars.length, cls: bars.map((b) => b.className).join(''), on: Math.round(bars[28].getBoundingClientRect().height / H * 100), line: m.querySelector('.fr-mo').classList.contains('has-g'), stats: [...m.querySelectorAll('.fr-stats b')].map((b) => b.textContent).join('|'), lbl: m.getAttribute('aria-label'), order: d.getBoundingClientRect().bottom <= m.getBoundingClientRect().top + 1, ends: m.querySelector('.fr-mox').textContent }; });
    ok('a card opens that friend, with today on the gauge: eaten, the goal, how far over, and the three macros', !!pg && pg.name === 'Ana' && /^Today: 2,413 kcal of 1,940 kcal$/.test(pg.day) && /eaten/.test(pg.sum) && /goal/.test(pg.sum) && /over/.test(pg.sum) && /Protein/.test(pg.mac) && /Carbs/.test(pg.mac) && /Fat/.test(pg.mac), pg);
    ok('under it their last thirty days, a bar a day: nothing for a day not logged, quiet under the goal, theirs on it, pink on a cheat day, red over it', !!pg && pg.order && pg.n === 30 && pg.cls === 'n'.repeat(24) + 'c' + 'nn' + 'u' + 'g' + 'o' && pg.line && pg.on >= 78 && pg.on <= 82 && /Today$/.test(pg.ends), pg);
    ok('and what the thirty come to: the average, the days on target of the days logged, and the days protein was reached', !!pg && pg.stats === '2,088|1 / 4|1' && /^Last 30 days: 4 days logged, average 2,088 kcal, 1 on target, protein reached on 1$/.test(pg.lbl), pg && [pg.stats, pg.lbl]);
    await B.page.evaluate(() => fuCloseAll()); await settle(B.page);
    {
      const fit = [];
      for (const vp of [[390, 844], [320, 568]]) { await B.page.setViewportSize({ width: vp[0], height: vp[1] }); await settle(B.page);
        const a = await B.page.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: innerWidth, out: [...document.querySelectorAll('#fuFr *')].filter((x) => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + .5 || r.left < -.5); }).length }));
        await B.page.click('#frBoard .fr-row:not(.is-me)'); await settle(B.page);
        a.page = await B.page.evaluate(() => { const s = document.getElementById('frPage'); return [...s.querySelectorAll('#frDay *, #frDays *')].filter((x) => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + .5 || r.left < -.5); }).length + (s.querySelector('.fu-sh-bd').scrollWidth > s.querySelector('.fu-sh-bd').clientWidth + 1 ? 100 : 0); });
        await B.page.evaluate(() => fuCloseAll()); await settle(B.page); fit.push(a); }
      await B.page.setViewportSize({ width: 390, height: 844 });
      ok('the cards and a friend\'s thirty days fit a small phone: nothing runs off the side', fit.every((f) => f.sw <= f.w && f.out === 0 && f.page === 0), fit);
    }
    {
      /* a name reads on a card in every colour */
      const cr = await B.page.evaluate(() => { const cv = document.createElement('canvas'); cv.width = cv.height = 1; const x = cv.getContext('2d', { willReadFrequently: true }), pr = document.createElement('i'); document.body.appendChild(pr);
        const px = (c) => { pr.style.color = c; x.clearRect(0, 0, 1, 1); x.fillStyle = getComputedStyle(pr).color; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3); };
        const lum = (p) => { const l = p.map((v) => (v /= 255) <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * l[0] + .7152 * l[1] + .0722 * l[2]; }, r = (a, b) => { a = lum(a); b = lum(b); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
        const out = { name: 99, bad: 99 };
        ['dark'].forEach(() => { const card = px('var(--card)');
          [-1].concat([...Array(36)].map((_, i) => i * 10)).forEach((h) => { out.name = Math.min(out.name, r(px(frNameCol(h)), card)); });
          out.bad = Math.min(out.bad, r(px('var(--bad)'), card)); });
        pr.remove(); return out; });
      ok('a name in any friend\'s colour, and the red of going over, read on a card', cr.name >= 4.5 && cr.bad >= 4.5, cr);
    }
    /* SHARE MY CALORIES OFF: the figures are taken back, the day's state is not */
    await A.page.click('#frCalSw'); await A.page.waitForTimeout(700);
    const offRec = rec(), c5 = of(await cards(B), fa.code);
    await B.page.click('#frBoard .fr-row[data-k="' + fa.code + '"]'); await settle(B.page);
    const offPg = await B.page.evaluate(() => document.querySelectorAll('#frPage #frDay, #frPage #frDays').length);
    await B.page.evaluate(() => fuCloseAll()); await settle(B.page);
    ok('turning Share my calories off takes today and the thirty days back off the server; the friend\'s card falls back to how the day stands, and their page has no figures', offRec.fd.length === 0 && offRec.h.length === 0 && Object.keys(offRec.d).length === 4 && c5.lines.join('|') === 'Over today' && c5.arc === null && c5.cls === '' && offPg === 0 && await A.page.evaluate(() => document.getElementById('frCalSw').getAttribute('aria-checked') === 'false'), { fd: offRec.fd, h: offRec.h, c5, offPg });
    ok('your own card still shows your day, which is yours to see', /2,413 of 1,940 kcal/.test(of(await cards(A), 'me').l), of(await cards(A), 'me').l);
    /* turning it back on asks first, in full */
    await A.page.click('#frCalSw'); await settle(A.page);
    const ask = await txt(A.page, '#frCalAsk');
    ok('turning it on says what friends will see before anything goes: calories and goal for thirty days, macros and meal times for today and yesterday, a cheat day, never a food', /calories eaten and your goal for each of the last 30 days/.test(ask) && /protein, carbs and fat/.test(ask) && /when you logged each meal/.test(ask) && /cheat day/.test(ask) && /Never a food/.test(ask) && rec().fd.length === 0, ask);
    await A.page.click('#frCalYes'); await A.page.waitForTimeout(700);
    ok('and Share sends it', rec().fd.length >= 1 && rec().h.length === 4 && of(await cards(B), fa.code).cls === 'is-o');
    {
      /* A PHONE THAT HAD FRIENDS ON BEFORE ITS CARDS SHOWED CALORIES never said yes to this */
      await A.page.evaluate(() => { const o = JSON.parse(localStorage.getItem('fuel2.fr.v1')); delete o.cal; delete o.cq; localStorage.setItem('fuel2.fr.v1', JSON.stringify(o)); });
      await A.page.reload(); await A.page.waitForTimeout(2600);
      await A.page.click('.fu-bar [data-v="fr"]'); await A.page.waitForTimeout(900);
      const old = await A.page.evaluate(() => ({ card: !!document.getElementById('frCalCard'), sw: document.getElementById('frCalSw').getAttribute('aria-checked'), body: frBody(true).fd.length + frBody(true).h.length }));
      ok('a phone with Friends on from before sends no figures until it says yes, and is offered the choice once', old.card && old.sw === 'false' && old.body === 0 && rec().fd.length === 0 && rec().h.length === 0, { old, fd: rec().fd });
      await A.page.click('#frCalNo'); await settle(A.page);
      ok('Not now puts the card away for good and sends nothing', await A.page.evaluate(() => !document.getElementById('frCalCard') && JSON.parse(localStorage.getItem('fuel2.fr.v1')).cq === true) && rec().fd.length === 0);
    }
    {
      /* THE SERVER KEEPS A SHAPE, not what it was sent */
      const put = (b) => worker.fetch(new Request(WORKER + '/v1/fuelfr/' + fb.code, { method: 'PUT', headers: { Authorization: 'Bearer ' + fb.key, 'Content-Type': 'application/json' }, body: JSON.stringify(b) }), env).then((r) => r.status);
      const now = Date.now(), k = new Date(now).toISOString().slice(0, 10);
      const st = await put({ n: 'Ben', ac: 20, d: {}, st: 0, bs: 0, ml: [], fd: [{ k, e: 9e9, g: -5, m: [1, 2, 'x'], ch: 'yes', food: 'Zebrafruit', ev: [{ y: 'b', t: now, k: 400, n: 'Zebrafruit' }, { y: 'zz', t: now, k: 1 }, { y: 'l', t: 5, k: 1 }, null] }, { k: '1999-01-01', e: 1, g: 1, m: [], ev: [] }, 'junk', { k, e: 1, g: 1, m: [], ev: [] }],
        h: [[k, 9e9, -1, 7, 'Zebrafruit'], ['1999-01-01', 1, 1, 0], 'junk', ['nope', 1, 1, 0], [k, 'x']] });
      const rb = JSON.parse(kv.get('fuelfr:' + fb.code));
      ok('a day is clamped, a stray field dropped, an event of no known kind or time refused, an old day and a third day left out', st === 200 && rb.fd.length === 1 && rb.fd[0].e === 20000 && rb.fd[0].g === 0 && rb.fd[0].m.join() === '1,2,0,0,0,0' && rb.fd[0].ch === 1 && rb.fd[0].ev.length === 1 && Object.keys(rb.fd[0].ev[0]).sort().join() === 'k,t,y' && !/zebra/i.test(kv.get('fuelfr:' + fb.code)), rb.fd);
      ok('and each of the thirty is a date and three figures: clamped, a day outside the window or with no date left out', JSON.stringify(rb.h) === JSON.stringify([[k, 20000, 0, 3], [k, 0, 0, 0]]), rb.h);
      const dm = await worker.fetch(new Request(WORKER + '/v1/fuelfr/TRYFUEL2?by=' + fb.code, { headers: { Authorization: 'Bearer ' + fb.key } }), env).then((r) => r.json());
      ok('the demo friend has a day and a month to show', Array.isArray(dm.fd) && dm.fd.length === 1 && dm.fd[0].g === 2300 && Array.isArray(dm.h) && dm.h.length >= 20 && dm.h.every((x) => x.length === 4 && x[2] === 2300), { fd: dm.fd, h: dm.h.length });
    }
    ok('nothing threw on the way', errors.slice(e0).filter((e) => !/ERR_FAILED/.test(e)).length === 0, errors.slice(e0));
    await A.c.close(); await B.c.close();
  }

  /* ── SAY WHAT YOU ATE. A microphone in the search box, where the phone can
     listen on its own: the words become a list to check, and one press logs
     it. The phone's reader is stood in for here, so what is held is the page:
     what it makes of the words, what it shows, and that nothing is logged
     unseen or sent anywhere ── */
  {
    console.log('\n  say what you ate');
    const seed = { v: 1, seen: true, off: true, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1, own: { p: 150, c: 200, f: 60 } } };
    const W = await ctx(seed), e0 = errors.length;
    await W.page.click('.fu-meal[data-meal="l"] .fu-add'); await settle(W.page);
    ok('the website has no microphone: a browser\'s own dictation uploads it', await W.page.locator('#fuMic').count() === 0 && await W.page.locator('#fuQ').count() === 1);
    await W.page.evaluate(() => { fuCloseAll(); fuOwnSheet('l', tk(), '', {}); }); await settle(W.page);
    ok('nor has its Enter macros page one', await W.page.locator('#fuOwnSay').count() === 0 && await W.page.locator('#fuOwnN').count() === 1);
    ok('nor is there one in the bar', await W.page.evaluate(() => !document.getElementById('fuBarSay') && [...document.querySelectorAll('.fu-bar button')].filter((e) => e.getClientRects().length).map((e) => e.id || e.dataset.v).join() === 'today,cal,fuBarAdd,prog,fr,you'));
    await W.c.close();
    const { c, page } = await ctx(seed);
    await c.addInitScript(() => {
      window.__ls = []; window.__hears = []; window.__stops = 0; window.__mode = 'text'; window.__said = '';
      window.Capacitor = { isNativePlatform: () => true, Plugins: { FuelWidgets: {
        setSnapshot: async () => {}, caps: async () => ({ group: false }),
        addListener: (n, f) => { const h = { n, f }; window.__ls.push(h); return Promise.resolve({ remove() { window.__ls = window.__ls.filter((x) => x !== h); } }); },
        hear: (o) => { window.__hears.push(o); if (window.__mode !== 'text') return Promise.resolve(window.__mode === 'denied' ? { denied: true } : window.__mode === 'none' ? { unavailable: true } : { text: '' }); return new Promise((res) => { window.__res = res; }); },
        hearStop: async () => { window.__stops++; const r = window.__res; window.__res = null; if (r) r({ text: window.__said }); } } } };
    });
    await page.reload(); await page.waitForTimeout(500);
    /* foods of your own: a thigh you had today, a fish and chips with no weight, and a burger a careless match would take for an egg */
    await page.evaluate(() => {
      const mk = (n, per, sv, br) => fuCleanFood({ id: fuId(), n, br, per, sv, src: 'mine' });
      const thigh = mk('Chicken thigh fillets', { g: 100, p: 19, c: 0, f: 9 }, [{ n: '100 g', m: 1 }], 'Coles'), fc = mk('Fish and chips', { g: 0, p: 30, c: 80, f: 40 }, [{ n: '1 serving', m: 1 }]), vb = mk('Veggie burger', { g: 100, p: 12, c: 14, f: 8 }, [{ n: '100 g', m: 1 }, { n: '1 patty', m: 1.1 }]), br = mk('Wholemeal toast', { g: 100, p: 9, c: 40, f: 3 }, [{ n: '100 g', m: 1 }, { n: '1 slice', m: 0.38 }]);
      S.mine.push(thigh, fc, vb, br); S.recent = [vb, br]; window.__ids = { thigh: thigh.id, fc: fc.id }; fuSaveNow();
    });
    const parse = await page.evaluate(() => [
      'chicken 200 grams and rice 150', 'Chicken 200 g and rice 150 g.', 'two hundred and fifty grams of milk', 'i had three slices of toast and a banana for breakfast', 'chicken, 200 grams',
      'half a cup of oats', 'one and a half scoops of whey', '1 kg of chicken thighs then 2 eggs', 'a banana with 30g of whey', 'um', '', '1,5 kg rice',
    ].map((t) => fuSayParse(t).map((x) => x.w + ':' + (x.g != null ? x.g + 'g' : x.n != null ? x.n + (x.u || '') : '-')).join('|')));
    ok('the words become foods and amounts: a weight in any of its words, a number said as words, a count of slices or scoops, and what is not food left out',
      JSON.stringify(parse) === JSON.stringify(['chicken:200g|rice:150', 'chicken:200g|rice:150g', 'milk:250g', 'toast:3slice|banana:-', 'chicken:200g', 'oats:0.5cup', 'whey:1.5scoop', 'chicken thighs:1000g|eggs:2', 'banana:-|whey:30g', '', '', 'rice:1500g']), parse);
    const match = await page.evaluate(() => { const nm = (t) => fuSayItems(t).map((it) => (it.fd ? it.fd.n : 'NONE') + ' @ ' + (it.fd ? fuAmt({ fd: it.fd, sn: it.ent.sn, sm: it.ent.sm, q: it.ent.q }) : '-')).join(' | ');
      return { egg: nm('2 eggs'), raw: nm('chicken breast 180 g'), rawSaid: nm('raw chicken breast 180 g'), mine: nm('chicken thigh 150 grams'), bare: nm('rice 150'), slice: nm('3 slices of toast'), fc: nm('fish and chips'), two: nm('chicken and rice'), none: nm('dragonfruit sorbet 100 g'), plain: nm('banana') }; });
    ok('a word said starts a word of the food: two eggs are eggs, never the veggie burger you had last', /^Egg/.test(match.egg) && !/Veggie/.test(match.egg) && / @ 100 g$/.test(match.egg), match.egg);
    ok('a food said plainly is the cooked one, and raw when you say raw', match.raw === 'Chicken breast, grilled @ 180 g' && match.rawSaid === 'Chicken breast, raw @ 180 g', match);
    ok('your own foods come before the built-in list, a bare 150 on a weighed food is grams, slices are the food\'s own slice, and nothing said is what you had last or its first serving', match.mine === 'Chicken thigh fillets @ 150 g' && match.bare === 'White rice, cooked @ 150 g' && match.slice === 'Wholemeal toast @ 114 g' && /^Banana @ /.test(match.plain), match);
    ok('fish and chips is one food when you have one called that; chicken and rice is two; a food you have never had is not guessed at', match.fc === 'Fish and chips @ 1 serving' && /^Chicken.* \| White rice, cooked/.test(match.two) && match.none === 'NONE @ -', match);
    /* WHAT WAS REPORTED: said, shown, the mic pressed, and "no match". The
       words said to the app are not the food's, a food has more than one
       name, and an empty last answer from the phone is not an answer */
    const loose = await page.evaluate(() => { const nm = (t) => fuSayItems(t).map((it) => (it.fd ? it.fd.n : 'NONE') + ' @ ' + (it.fd ? fuAmt({ fd: it.fd, sn: it.ent.sn, sm: it.ent.sm, q: it.ent.q }) : '-')).join(' | '), pr = (t) => fuSayParse(t).map((x) => x.w + ':' + (x.g != null ? x.g + 'g' : x.n != null ? x.n + (x.u || '') : '-')).join('|');
      return { said: ['Chicken 200 grams log that', 'chicken 200 g in', 'Add chicken 200 g to lunch please', 'Chicken 200 grammes', 'can you log chicken 200 grams for me', 'tuna in springwater'].map(pr), yog: nm('greek yogurt 200 g'), shake: nm('a protein shake'), own: nm('toast'), spoon: nm('peanut butter one tablespoon'), bacon: nm('bacon 3 rashers'), orange: nm('an orange'), oj: nm('orange juice 250 ml'), none: nm('pizza') }; });
    ok('what is said to the app is not part of the food: "log that", "in", "to lunch" and "can you" all leave chicken, 200 g', JSON.stringify(loose.said) === JSON.stringify(['chicken:200g', 'chicken:200g', 'chicken:200g', 'chicken:200g', 'chicken:200g', 'tuna springwater:-']), loose.said);
    ok('a food is found by its other name when its own finds nothing (yogurt, a protein shake), and a food of yours called that still comes first', /^Greek yoghurt, natural @ 200 g$/.test(loose.yog) && /^Whey protein powder @ /.test(loose.shake) && /^Wholemeal toast @ /.test(loose.own) && loose.none === 'NONE @ -', loose);
    ok('a tablespoon is the food\'s tbsp, three rashers are three of its rashers, and an orange is the fruit before the juice', loose.spoon === 'Peanut butter @ 20 g' && loose.bacon === 'Bacon, grilled @ 75 g' && /^Orange @ /.test(loose.orange) && /^Orange juice @ 250/.test(loose.oj), loose);
    /* A CALORIE FIGURE SAID IS A QUICK ADD, on request ("can 5000cals"): the Quick add
       tile's own entry, calories and nothing else, checked on the list before it is logged */
    const qsay = await page.evaluate(() => { const pr = (t) => fuSayParse(t).map((x) => x.qk ? 'Q' + x.qk : x.w + ':' + (x.g != null ? x.g + 'g' : x.n != null ? x.n + (x.u || '') : '-')).join('|');
      return ['can 5000cals', '5,000 calories', 'five thousand calories', 'two thousand five hundred calories', 'add 300 calories to lunch', 'a thousand calories', 'quick add 450 kcal', '2000 kilojoules', 'chicken 200 grams and 300 calories', '500 cal then rice 150 grams', '0 calories', 'chicken 200 grams'].map(pr); });
    const named = await page.evaluate(() => { const it = (t) => fuSayItems(t).map((x) => (x.nf ? 'NEW ' : x.quick ? 'QUICK ' : '') + (x.fd ? x.fd.n + '@' + Math.round(fuEntMac({ fd: x.fd, sn: x.ent.sn, sm: x.ent.sm, q: x.ent.q }).k) + '/' + Math.round(fuEntMac({ fd: x.fd, sn: x.ent.sn, sm: x.ent.sm, q: x.ent.q }).p) : 'NONE')).join(' | ');
      return [it('pizza 800 calories 30 protein 90 carbs 35 fat'), it('zzqq bar 210 calories'), it('quick add 450 kcal'), it('add 300 calories'), it('banana and a zzqq pie 450 calories')]; });
    ok('a name said with its calories is that food, new, with the figures said: never a quick add with the name thrown away; and with no name it is still the quick add',
      JSON.stringify(named) === JSON.stringify(['NEW Pizza@800/30', 'NEW Zzqq bar@210/0', 'QUICK Quick add@450/0', 'QUICK Quick add@300/0', named[4]]) && /^Banana@\d+\/\d+ \| NEW Zzqq pie@450\/0$/.test(named[4]), named);
    ok('a calorie figure said is a quick add: with the unit run on, with a comma, said as words in thousands, in kilojoules, beside a food, and never for nought or for grams',
      JSON.stringify(qsay) === JSON.stringify(['Q5000', 'Q5000', 'Q5000', 'Q2500', 'Q300', 'Q1000', 'Q450', 'Q478', 'chicken:200g|Q300', 'Q500|rice:150g', '', 'chicken:200g']), qsay);
    /* HOW IT IS SAID IN ONE BREATH (the night's rounds). Dictation hands over no commas, so the
       amounts are what part one food from the next; a thing taken back mid-sentence is taken back;
       a fraction, a dozen, a size and a serving that counts two of a thing are read as said */
    {
      const R = await page.evaluate(() => { const pr = (t) => fuSayParse(t).map((x) => x.qk ? 'Q' + x.qk : x.nf ? 'NF ' + x.nf.n + ' ' + x.nf.e : x.w + ':' + (x.g != null ? x.g + 'g' : x.n != null ? x.n + (x.u || '') : '-')).join('|'),
        nm = (t) => fuSayItems(t).map((it) => (it.nf ? 'NEW ' : '') + (it.fd ? it.fd.n : 'NONE') + ' @ ' + (it.fd ? fuAmt({ fd: it.fd, sn: it.ent.sn, sm: it.ent.sm, q: it.ent.q }) : '-')).join(' | ');
        const o = { many: ['200g chicken 150g rice 100g broccoli', 'Chicken 200 rice 150 broccoli 100', '3 eggs 2 toast 1 banana', 'Two scoops of whey protein in 300 ml of milk', '2 chicken thighs 300 grams', 'rice 150 grams cooked', 'One banana one apple one orange'].map(pr),
          fix: ['Chicken 200 grams no wait 250 grams', 'Chicken 200 grams actually make that 150', 'chicken no wait turkey 200 grams', 'chicken and actually some rice too', 'coke no sugar 375 ml', 'rice sorry 200', 'actually I had rice'].map(pr),
          frac: ['Three quarters of a cup of rice', 'A third of a cup of oats', 'two thirds of a cup of rice', 'Half a dozen eggs', 'a dozen oysters', 'point five cups of rice'].map(pr),
          whole: ['Coke Zero 375 ml', 'zero sugar coke', 'zero calories', '7 up 600 ml', 'Up and Go 200 calories', 'four and twenty pie', 'zero grams of rice'].map(pr),
          count: ['Had two Weet-Bix', '3 weetbix', 'half an avocado', 'one and a half cups of oats', '2 pieces of toast'].map(nm),
          size: ['a large flat white', 'a small tin of tuna', 'a large tin of tuna', 'one medium potato', 'two big tablespoons of peanut butter'].map(nm),
          never: ['toast with butter', 'mince', 'an apple', 'avocado', 'an avocado'].map(nm),
          on: ['eggs on toast', 'half an avocado on toast', 'corn on the cob', 'fish and chips'].map(nm),
          dish: ['mac and cheese 500 calories', 'chicken and rice 600 calories 40 protein', 'banana and a zzqq pie 450 calories'].map(nm),
          aka: ['avo', 'a long black', 'two boiled eggs', 'porridge'].map(nm) };
        /* had before, its amount is the one you had: the 100 g of butter you logged, not a teaspoon */
        const d = fuDayW(tk()), bt = fuSayFind('butter')[0];
        d.e.push({ id: 'nvb', m: 'b', t: Date.now(), fd: bt, sn: '100 g', sm: 1, q: 1 }); fuSave();
        o.had = nm('toast with butter');
        d.e = d.e.filter((x) => x.id !== 'nvb'); fuSave();
        return o; });
      ok('several amounts in one breath are several foods, with no "and" said: each name takes the amount beside it, a weight said after a count is that food\'s weight, and one amount is still one food however it is described',
        JSON.stringify(R.many) === JSON.stringify(['chicken:200g|rice:150g|broccoli:100g', 'chicken:200|rice:150|broccoli:100', 'eggs:3|toast:2|banana:1', 'whey protein:2scoop|milk:300g', 'chicken thighs:300g', 'rice cooked:150g', 'banana:1|apple:1|orange:1']), R.many);
      ok('a thing taken back is taken back: "no wait" and "actually make that" change the amount, a new name keeps the amount said, an "and" before it is no correction, and "no sugar" is still a name',
        JSON.stringify(R.fix) === JSON.stringify(['chicken:250g', 'chicken:150', 'turkey:200g', 'chicken:-|rice:-', 'coke no sugar:375g', 'rice:200', 'rice:-']), R.fix);
      ok('three quarters, a third, two thirds, half a dozen, a dozen and "point five" are the numbers they say', JSON.stringify(R.frac) === JSON.stringify(['rice:0.75cup', 'oats:0.33cup', 'rice:0.67cup', 'eggs:6', 'oysters:12', 'rice:0.5cup']), R.frac);
      ok('a name with a nought, a number or an "and" of its own is kept whole: Coke Zero, zero sugar, 7 Up, Up and Go, Four\'N Twenty; and a nought beside what it counts is still nothing',
        JSON.stringify(R.whole) === JSON.stringify(['coke zero:375g', 'zero sugar coke:-', '', '7 up:600g', 'NF Up and go 200', 'four n twenty pie:-', 'rice:-']), R.whole);
      ok('a serving that counts two of a thing, or half of one, is counted by what was said: two Weet-Bix are one "2 biscuits", three are one and a half, half an avocado is the food\'s half, a cup and a half of oats is three half cups, and two pieces of toast are two slices',
        JSON.stringify(R.count) === JSON.stringify(['Wholegrain wheat biscuits @ 33 g', 'Wholegrain wheat biscuits @ 50 g', 'Avocado @ 75 g', 'Rolled oats, dry @ 120 g', 'Wholemeal toast @ 76 g']), R.count);
      ok('a size said picks the food\'s own serving of that size and is no part of the search: a large flat white, the small tin and the large tin, a medium potato, two big tablespoons',
        JSON.stringify(R.size) === JSON.stringify(['Flat white, full cream milk @ 350 g', 'Tuna in springwater, drained @ 70 g', 'Tuna in springwater, drained @ 300 g', 'Potato, boiled @ 150 g', 'Peanut butter @ 40 g']), R.size);
      ok('a food never had, with no amount said, is one of what it comes in where it has one (a teaspoon of butter, one apple, the half avocado its serving is, and a whole one for "an avocado") and 100 g where it has not; had before, it is the amount you had',
        JSON.stringify(R.never) === JSON.stringify(['Wholemeal toast @ 38 g | Butter @ 5 g', 'Beef mince, lean, raw @ 100 g', 'Apple @ 150 g', 'Avocado @ 75 g', 'Avocado @ 150 g']) && R.had === 'Wholemeal toast @ 38 g | Butter @ 100 g', { never: R.never, had: R.had });
      ok('"on" is two things as "and" is: eggs on toast are eggs, and toast, the half is the avocado\'s; a thing neither half of which this phone knows stays one thing to look up, and your Fish and chips is still one food',
        JSON.stringify(R.on) === JSON.stringify(['Egg @ 50 g | Wholemeal toast @ 38 g', 'Avocado @ 75 g | Wholemeal toast @ 38 g', 'NONE @ -', 'Fish and chips @ 1 serving']), R.on);
      ok('one dish said with its calories is one new food under its whole name; with "a" before the second it is two things', JSON.stringify(R.dish.slice(0, 2)) === JSON.stringify(['NEW Mac and cheese @ 1 serving', 'NEW Chicken and rice @ 1 serving']) && /^Banana @ .* \| NEW Zzqq pie @ 1 serving$/.test(R.dish[2]), R.dish);
      ok('what people call it finds it: avo, a long black, boiled eggs, porridge', /^Avocado @ /.test(R.aka[0]) && R.aka[1] === 'Black coffee @ 250 g' && R.aka[2] === 'Egg @ 100 g' && /^Rolled oats, dry @ /.test(R.aka[3]), R.aka);
      const R2 = await page.evaluate(() => { const pr = (t) => fuSayParse(t).map((x) => x.qk ? 'Q' + x.qk : x.nf ? 'NF ' + x.nf.n + ' ' + x.nf.e : x.w + ':' + (x.g != null ? x.g + 'g' : x.n != null ? x.n + (x.u || '') : '-')).join('|'),
        nm = (t) => fuSayItems(t).map((it) => (it.nf ? 'NEW ' : '') + (it.fd ? it.fd.n : 'NONE') + ' @ ' + (it.fd ? fuAmt({ fd: it.fd, sn: it.ent.sn, sm: it.ent.sm, q: it.ent.q }) : '-')).join(' | '),
        fig = (t) => fuSayItems(t).map((x) => { const m = x.fd ? fuEntMac({ fd: x.fd, sn: x.ent.sn, sm: x.ent.sm, q: x.ent.q }) : null; return (x.nf ? 'NEW ' : x.quick ? 'QUICK ' : '') + (x.fd ? x.fd.n + '@' + [m.k, m.p, m.c, m.f].map(Math.round).join('/') + (x.fd.per.g ? ' ' + fuAmt({ fd: x.fd, sn: x.ent.sn, sm: x.ent.sm, q: x.ent.q }) : '') : 'NONE'); }).join(' | '),
        food = (t) => { const r = fuSayFood(t); return [r.br, r.n, r.e === null ? '-' : r.e + r.eu, r.p, r.c, r.f, r.w].join('|'); };
        return { fill: ['Can I get 200 grams of chicken logged for lunch', 'Um I think it was about 150 grams of rice maybe', 'Only a banana today', 'One more egg', 'Never mind'].map(pr),
          num: ['A cup and a half of rice', 'A litre and a half of water', 'One and three quarter cups of milk', '1 1/2 cups of rice', '1/3 cup of oats', '3/4 cup of rice', 'A pound of mince', 'Two fifty grams of rice', 'One fifty grams of chicken', 'twenty five grams of butter', 'a hundred and fifty grams of chicken', '2 x eggs', 'eggs times two'].map(pr),
          meal: ['For lunch chicken for dinner steak', 'Add rice to today\u2019s lunch', 'Morning tea a muffin', 'For afternoon tea two biscuits', 'Dessert was ice cream', 'Brunch eggs on toast', 'a splash of milk in my tea', 'chicken for tea'].map((t) => fuSayMeal(t) + ':' + fuSayParse(t).map((x) => x.w).join('+')),
          cal: ['a muffin 400 calories, 6 grams of protein, 50 carbs, 18 fat', 'pizza 800 calories and 30 grams of protein', '500 calories 30 protein 40 carbs', '300 calories and 20 grams of protein', '200 calories worth of rice', 'Lunch was about 600 calories', 'I had a 300 calorie snack', 'zzqq loaf 330 calories, 200 grams'].map(fig), whey: fig('banana and 30 grams of protein'),
          cnt: ['eleven almonds', 'a dozen almonds', '10 prawns', '5 blueberries', 'blueberry', '6 eggs', '2 cups of rice'].map(nm),
          rm: ['Take the banana off', 'take that off.', 'take the banana out of lunch', 'take off the banana', 'take away the banana'].map((t) => { const r = fuSayRm(t); return r ? r.said.map((x) => x.w).join('+') + '/' + r.meal : 'null'; }), clr: ['take the fat off', 'take off the fat'].map((t) => (fuSayClear(t) || ['null']).join('')),
          food: ['Energy 850 kilojoules protein 6.5 grams fat 3.2 grams carbohydrates 34 grams serving size 40 grams', 'Sugar 12 grams protein 5 carbs 20 fat 3 calories 120 zzqq muesli', 'Saturated fat 2 fat 5 protein 10 carbs 20 150 calories', 'Sodium 200 milligrams protein 10 carbs 20 fat 5 150 calories zzqq crackers', 'One serve is 30 grams 120 calories 24 protein 2 carbs 1 fat zzqq whey', 'Less than one gram of fat 10 protein 5 carbs 70 calories zzqq tuna', 'The brand is Zzqq the name is cottage cheese 90 calories', 'salt and vinegar chips 150 calories'].map(food) }; });
      ok('words said round the food are no part of it: "can I get", "I think", "maybe", "only", "one more"; and "never mind" is no food at all', JSON.stringify(R2.fill) === JSON.stringify(['chicken:200g', 'rice:150g', 'banana:-', 'egg:1', '']), R2.fill);
      ok('a cup and a half, a litre and a half, one and three quarters, a fraction written as one, a pound with no number, "two fifty grams", and "2 x" are the amounts they say',
        JSON.stringify(R2.num) === JSON.stringify(['rice:1.5cup', 'water:1500g', 'milk:1.75cup', 'rice:1.5cup', 'oats:0.33cup', 'rice:0.75cup', 'mince:453.6g', 'rice:250g', 'chicken:150g', 'butter:25g', 'chicken:150g', 'eggs:2', 'eggs:2']), R2.num);
      ok('a meal named ends the food before it and is the meal: two meals said are two foods, today\u2019s lunch is lunch, morning tea, afternoon tea and dessert are snacks, brunch is breakfast; milk in tea is not dinner, and "for tea" is',
        JSON.stringify(R2.meal) === JSON.stringify(['l:chicken+steak', 'l:rice', 's:muffin', 's:biscuits', 's:ice cream', 'b:eggs+toast', ':milk tea', 'd:chicken']), R2.meal);
      ok('macros said after the calories are that food\u2019s, across a comma or an "and", never a food called protein; with no name they go with the quick add; "worth of rice" is rice; a meal or "snack" with a figure names no food; and a weight said after is what the calories were for',
        JSON.stringify(R2.cal) === JSON.stringify(['NEW Muffin@400/6/50/18', 'NEW Pizza@800/30/0/0', 'QUICK Quick add@500/30/40/0', 'QUICK Quick add@300/20/0/0', 'NEW Rice@200/0/0/0', 'QUICK Quick add@600/0/0/0', 'QUICK Quick add@300/0/0/0', 'NEW Zzqq loaf@330/0/0/0 200 g']) && /^Banana@.* \| Whey protein powder@\d+\/23\//.test(R2.whey), { cal: R2.cal, whey: R2.whey });
      ok('eleven almonds are not eleven handfuls and ten prawns not a kilo: a count of a food that is measured or only weighed is one of its serving; blueberries are found by "blueberries" and by "blueberry"; six eggs are still six, and two cups two',
        JSON.stringify(R2.cnt) === JSON.stringify(['Almonds @ 30 g', 'Almonds @ 30 g', 'Prawns, cooked @ 100 g', 'Blueberries @ 150 g', 'Blueberries @ 150 g', 'Egg @ 300 g', 'White rice, cooked @ 370 g']), R2.cnt);
      ok('"take the banana off" is a removal like "take off the banana", with the meal it was taken out of; and on Enter macros "take the fat off" is the fat', JSON.stringify(R2.rm) === JSON.stringify(['banana/', '/', 'banana/l', 'banana/', 'banana/']) && JSON.stringify(R2.clr) === JSON.stringify(['f', 'f']), { rm: R2.rm, clr: R2.clr });
      ok('a panel read out line by line fills the right boxes: "energy" is no name, sugars, saturated fat and sodium take their own figures and are dropped, "one serve is 30 grams" is the weight, "less than one gram" is one, a brand ends at "the name is", and salt in a name with no figure stays in it',
        JSON.stringify(R2.food) === JSON.stringify(['||850kJ|6.5|34|3.2|40', '|Zzqq muesli|120kcal|5|20|3|0', '||150kcal|10|20|5|0', '|Zzqq crackers|150kcal|10|20|5|0', '|Zzqq whey|120kcal|24|2|1|30', '|Zzqq tuna|70kcal|10|5|1|0', 'Zzqq|Cottage cheese|90kcal||||0', '|Salt and vinegar chips|150kcal||||0']), R2.food);
    }
    /* ROUND 3: accents, sentences that are no food, the shapes dictation writes, your own foods
       with an "and" in the name, and the AI's figures held to what was said */
    {
      const R3 = await page.evaluate(() => { const pr = (t) => fuSayParse(t).map((x) => x.qk ? 'Q' + x.qk : x.nf ? 'NF ' + x.nf.n + ' ' + x.nf.e : x.w + ':' + (x.g != null ? x.g + 'g' : x.n != null ? x.n + (x.u || '') : '-')).join('|'),
        nm = (t) => fuSayItems(t).map((it) => (it.nf ? 'NEW ' : '') + (it.fd ? it.fd.n : 'NONE') + ' @ ' + (it.fd ? fuAmt({ fd: it.fd, sn: it.ent.sn, sm: it.ent.sm, q: it.ent.q }) : '-')).join(' | '),
        food = (t) => { const r = fuSayFood(t); return [r.br, r.n, r.e === null ? '-' : r.e + r.eu, r.p, r.c, r.f, r.w].join('|'); },
        mk = (n) => fuCleanFood({ id: fuId(), n: n, br: '', per: { g: 100, p: 10, c: 20, f: 5 }, sv: [{ n: '1 serving', m: 2 }], src: 'mine' }),
        F = (name, o) => Object.assign({ name, brand: '', grams: 0, count: 0, unit: '', kcal: 0, protein: 0, carbs: 0, fat: 0 }, o || {}),
        ai = (t, foods) => { try { return fuAiItems({ act: 'add', meal: '', foods }, t).map((x) => x.said + ':' + (x.nf ? 'NEW ' + Math.round(x.fd.per.k || 0) + '/' + x.fd.per.p + '/' + x.fd.per.c + '/' + x.fd.per.f : x.fd ? x.fd.n + (x.g != null ? ' ' + x.g + 'g' : x.n != null ? ' x' + x.n : '') : 'NONE')).join(' | '); } catch (e) { return 'THROW ' + e.message; } };
        const o = { acc: pr('A caf\u00e9 latte and jalape\u00f1o poppers 6 pieces'),
          ask: ['I burned 500 calories', 'I have 300 calories left', 'How many calories in a banana', 'Set my goal to 2000 calories', 'Thank you'].map(pr), notask: ['Set of ribs 600 grams', 'Burnt toast two slices', 'What I had was 2 eggs'].map(pr),
          shape: ['Two 100 gram chicken breasts', 'Eggs 2 100 grams rice', '200 grams, chicken', 'A 12 inch pizza', '2 Weet-Bix w/ milk', 'Oats 40g + banana + 200ml milk', 'Milk 2 percent 250 ml', 'Breakfast: oats. Lunch: rice.', 'Chicken 200 grams and that\u2019s all thanks', 'M&Ms 30 grams', '7-Eleven coffee'].map(pr),
          one: nm('m'),
          food: ['450 calories 20 grams of protein per pie', '120 calories each', '300 calories a slice', '200 calories for the muffin', 'zzqq pie 450 calories per pie'].map(food),
          ai: [ai('2 eggs and 200 grams of rice', [F('egg', { count: 2, kcal: 200, protein: 2 }), F('rice', { grams: 200 })]), ai('a zzqq pie four hundred and fifty calories eighteen grams of protein', [F('zzqq pie', { kcal: 450, protein: 18, carbs: 40 })]),
            ai('zzqq pie 1883 kilojoules', [F('zzqq pie', { kcal: 450 })]), ai('zzqq pie 1883 kilojoules', [F('zzqq pie', { kcal: 1883 })]), ai('zzqq pie 450 calories', [F('zzqq pie', { kcal: 450, protein: 30 })]), ai('a banana', [null, 'x', F('banana', { count: 1e9 })])] };
        const r0 = S.recent.slice(), m0 = S.mine.slice(), d = fuDayW(tk()), e0 = d.e.slice();
        S.recent.unshift(mk('Egg')); S.recent.unshift(mk('Egg fried rice')); S.mine.push(mk('Bacon and egg roll')); S.mine.push(mk('Ham cheese and tomato toastie'));
        o.own = ['2 eggs', '2 bacon and egg rolls', 'ham, cheese and tomato toastie', 'a coffee and a bacon and egg roll'].map(nm);
        [['Bacon and egg roll', 'r3a'], ['Bacon, grilled', 'r3b'], ['Egg', 'r3c']].forEach((x, i) => d.e.push({ id: x[1], m: 'b', t: Date.now() + i, fd: mk(x[0]), sn: '1 serving', sm: 2, q: 1 }));
        o.rm = ['remove the bacon and egg roll', 'remove the bacon and the egg'].map((t) => (fuSayRmItems(t, 'b', tk()) || []).map((x) => x.said + '>' + (x.x ? x.x.id : 'NONE')).join('|'));
        S.recent = r0; S.mine = m0; d.e = e0; fuSave();
        return o; });
      ok('an accent written by the phone is read without it: "caf\u00e9", "jalape\u00f1o"', R3.acc === 'cafe latte:-|jalapeno poppers:6piece', R3.acc);
      ok('said to the app and no food at all: calories burned or left, a question, a goal. It is not made a food; and "set of ribs", "burnt toast", "what I had was" still are',
        R3.ask.join('') === '' && R3.ask.length === 5 && JSON.stringify(R3.notask) === JSON.stringify(['set ribs:600g', 'burnt toast:2slice', 'eggs:2']), R3);
      ok('the shapes dictation writes: "two 100 gram" is that many of that weight, an amount before its comma, "12 inch" a size, "w/", "+", "percent", "Breakfast:", "that\u2019s all", "M&Ms", "7-Eleven"',
        JSON.stringify(R3.shape) === JSON.stringify(['chicken breasts:200g', 'eggs:2|rice:100g', 'chicken:200g', '12 inch pizza:-', 'weet bix:2|milk:-', 'oats:40g|banana:-|milk:200g', 'milk 2%:250g', 'oats:-|rice:-', 'chicken:200g', 'm and ms:30g', '7 eleven coffee:-']), R3.shape);
      ok('one letter said is not every food that begins with it', R3.one === 'NONE @ -', R3.one);
      ok('on Enter macros, "per pie", "each", "a slice" after the figures is what they are for and never the name; "for the muffin" and a name said first still are',
        JSON.stringify(R3.food) === JSON.stringify(['||450kcal|20|||0', '||120kcal||||0', '||300kcal||||0', '|Muffin|200kcal||||0', '|Zzqq pie|450kcal||||0']), R3.food);
      ok('THE AI NEVER SUPPLIES A FIGURE: calories it returns are kept only where that number was said beside calories or kilojoules, a macro beside its own word; a reply that is not a food is skipped and an amount is capped',
        JSON.stringify(R3.ai) === JSON.stringify(['egg:Egg x2 | rice:White rice, cooked 200g', 'zzqq pie:NEW 450/18/0/0', 'zzqq pie:NEW 450/0/0/0', 'zzqq pie:NONE', 'zzqq pie:NEW 450/0/0/0', 'banana:Banana x100']), R3.ai);
      ok('among your own foods the one named exactly what was said goes first; and a food of yours with "and" in its name is one row, at the amount said, across a comma too',
        JSON.stringify(R3.own) === JSON.stringify(['Egg @ 400 g', 'Bacon and egg roll @ 400 g', 'Ham cheese and tomato toastie @ 200 g', 'Black coffee @ 250 g | Bacon and egg roll @ 200 g']), R3.own);
      ok('"remove the bacon and egg roll" is the roll, not also the bacon logged beside it; "the bacon and the egg" is still two', JSON.stringify(R3.rm) === JSON.stringify(['bacon and egg roll>r3a', 'bacon>r3b|egg>r3c']), R3.rm);
    }
    /* ROUND 4, reported: a spoon the food has no serving for, a calorie figure too big to keep,
       the day said, eggs however cooked, and more than twelve in a breath */
    {
      const R4 = await page.evaluate(() => {
        const nm = (t) => fuSayItems(t).map((it) => (it.fd ? it.fd.n : 'NONE') + ' @ ' + (it.fd ? fuAmt({ fd: it.fd, sn: it.ent.sn, sm: it.ent.sm, q: it.ent.q }) : '-') + (it.amt ? ' SET' : '') + (it.fd && !it.on ? ' off' : '')).join(' | ');
        const kc = (t) => fuSayItems(t).map((x) => (x.quick ? 'Q' : x.nf ? 'N' : x.fd ? 'F' : '-') + (x.fd ? Math.round(fuEntMac({ fd: x.fd, sn: x.ent.sn, sm: x.ent.sm, q: x.ent.q }).k) : '')).join('|');
        const r0 = S.recent.slice(), l0 = JSON.stringify(S.log); S.recent = []; S.log = {}; fuVer++;
        const o = { spoon: ['a tablespoon of butter', 'a tablespoon of honey', 'a teaspoon of peanut butter', 'two tablespoons of olive oil', 'a tablespoon of rice', 'a cup of milk'].map(nm),
          none: ['a cup of almonds', 'a handful of blueberries', 'a bar of dark chocolate', 'a bowl of oats', 'a cup of chicken'].map(nm), own: ['a handful of almonds', 'half a cup of oats', 'a banana'].map(nm) };
        S.recent = r0; S.log = JSON.parse(l0); fuVer++;
        o.big = ['ten thousand calories', '9001 calories', '40000 kilojoules', 'pizza 12000 calories', 'zzqq loaf 5000 calories 200 grams', '9000 calories', 'zzqq pie 8000 calories'].map(kc);
        o.eggs = ['scrambled eggs', '2 fried eggs', 'eggs scrambled'].map((t) => fuSayItems(t).map((x) => x.fd ? x.fd.n : 'NONE').join());
        const many = fuSayItems('a banana, an apple, an orange, rice, chicken, milk, oats, an egg, toast, butter, honey, almonds, blueberries and tuna'); o.many = many.length + '/' + many.cut; o.few = fuSayItems('a banana and an apple').cut;
        const y = ymd(addDays(today(), -1)); o.day = [fuSayDay('two eggs yesterday', tk()) === y, fuSayDay('two eggs', tk()) === tk(), fuSayDay('Two eggs, yesterday.', '2020-01-01') === y, fuSayWhen(y), fuSayWhen(tk())];
        return o; });
      ok('V1: a spoon the food has no serving for is worked out from the spoon it has, four teaspoons to a tablespoon, or is that many ml of a drink: never 100 g',
        JSON.stringify(R4.spoon) === JSON.stringify(['Butter @ 20 g', 'Honey @ 28 g', 'Peanut butter @ 5 g', 'Olive oil @ 28 g', 'White rice, cooked @ 15 g', 'Milk, full cream @ 250 g']), R4.spoon);
      ok('V1: a measure that cannot be worked out is not guessed: the row is unticked and says the amount needs setting; a measure the food has is still that measure',
        R4.none.length === 5 && R4.none.every((x) => / SET off$/.test(x)) && JSON.stringify(R4.own) === JSON.stringify(['Almonds @ 30 g', 'Rolled oats, dry @ 40 g', 'Banana @ 120 g']), R4);
      ok('V2: a calorie figure too big to keep is no food and no quick add, never one of 0; 9,000 and under still are', JSON.stringify(R4.big) === JSON.stringify(['', '', '', '-', '-', 'Q9000', 'N8000']), R4.big);
      ok('V4: eggs scrambled or fried are eggs', JSON.stringify(R4.eggs) === JSON.stringify(['Egg', 'Egg', 'Egg']), R4.eggs);
      ok('V3: the day said is the day it goes to', JSON.stringify(R4.day) === JSON.stringify([true, true, true, 'yesterday\u2019s ', '']), R4.day);
      /* through the page: the amount to set, the day in the title, and where it lands */
      await page.evaluate(() => { fuCloseAll(); const r0 = S.recent.slice(); window.__r4 = r0; fuSaySheet('d', tk(), 'a cup of almonds and a banana, an apple, an orange, rice, chicken, milk, oats, an egg, toast, butter, honey, blueberries and tuna', {}); }); await settle(page);
      const setRow = await page.evaluate(() => { const rows = [...document.querySelectorAll('#fuSayList .fu-frw')], r = rows.filter((x) => /^Almonds/.test(x.textContent))[0], cut = document.getElementById('fuSayCut'); return { n: rows.length, t: r ? r.textContent : '', out: !!r && r.classList.contains('is-out'), cut: cut ? cut.textContent : '' }; });
      ok('V1: on the list the row says "Set the amount" and is left out of what the button logs', /Set the amount/.test(setRow.t) && setRow.out, setRow);
      ok('V5: fourteen said is twelve listed, and the list says two are still to say', setRow.n === 12 && /first 12/.test(setRow.cut) && /Still to add: [a-z]+, [a-z]+$/.test(setRow.cut) && R4.many === '12/2' && R4.few === 0, { setRow, many: R4.many, few: R4.few });
      /* said through the microphone, "yesterday" */
      await page.evaluate(() => fuCloseAll()); await settle(page);
      const y0 = await page.evaluate(() => { const y = ymd(addDays(today(), -1)); return { y: (S.log[y] ? S.log[y].e.length : 0), t: fuDayOf(tk()).e.length }; });
      let yd = null;
      {
        await page.evaluate(() => { fuAddSheet(fuMealNow(), tk(), { hear: true }); }); await page.waitForTimeout(800);
        await page.evaluate(() => { window.__said = 'two eggs yesterday'; window.__ls.forEach((h) => h.f({ text: window.__said })); });
        if (await page.$('#fuMic')) { await page.click('#fuMic'); await page.waitForTimeout(900); }
        const title = await page.evaluate(() => { const h = document.querySelector('#fuSay .fu-sh-hd, #fuSay h2'); return h ? h.textContent : ''; });
        if (await page.$('#fuSayGo')) { await page.click('#fuSayGo'); await settle(page); }
        yd = await page.evaluate((title) => { const y = ymd(addDays(today(), -1)); return { title, y: (S.log[y] ? S.log[y].e.length : 0), t: fuDayOf(tk()).e.length, toast: document.getElementById('fuToast').textContent }; }, title);
        await page.evaluate(() => { const u = document.querySelector('#fuToast button'); if (u) u.click(); }); await settle(page);
      }
      const y1 = await page.evaluate(() => { const y = ymd(addDays(today(), -1)); return { y: (S.log[y] ? S.log[y].e.length : 0), t: fuDayOf(tk()).e.length }; });
      ok('V3: "two eggs yesterday" said to the microphone is listed for yesterday by name, logged to yesterday and not today, says so, and Undo takes it back',
        !!yd && /yesterday\u2019s/.test(yd.title) && yd.y === y0.y + 1 && yd.t === y0.t && /yesterday\u2019s/.test(yd.toast) && y1.y === y0.y && y1.t === y0.t, { y0, yd, y1 });
      await page.evaluate(() => { fuCloseAll(); window.__hears = []; window.__stops = 0; window.__res = null; window.__said = ''; }); await settle(page);
    }
    /* ROUND 4, from the comparison with main: when unsure, unticked and visible */
    {
      const Q = await page.evaluate(() => {
        const nm = (t) => fuSayItems(t).map((it) => (it.fd ? it.fd.n : 'NONE') + ' @ ' + (it.fd ? fuAmt({ fd: it.fd, sn: it.ent.sn, sm: it.ent.sm, q: it.ent.q }) : '-') + (it.amt ? ' SET' : '') + (it.fd && !it.on ? ' off' : '')).join(' | ');
        const mk = (n, sv, g) => fuCleanFood({ id: fuId(), n: n, br: '', per: { g: g === 0 ? 0 : 100, p: 10, c: 20, f: 5 }, sv: sv || [{ n: '100 g', m: 1 }], src: 'mine' });
        const food = (t) => { const r = fuSayFood(t); return [r.n, r.e === null ? '-' : r.e + r.eu, r.p, r.c, r.f].join('|'); };
        const r0 = S.recent, m0 = S.mine, l0 = S.log, o = {};
        const hs = mk('Home schnitzel'), roll = mk('Bacon and egg roll', [{ n: '1 serving', m: 2 }]), bowl = mk('Chicken burrito bowl', [{ n: '1 serving', m: 1 }], 0), thigh = mk('Chicken thigh fillets'), lite = mk('Lite milk'), d = {};
        S.recent = [roll, bowl, thigh, lite]; S.mine = [hs]; S.log = {}; S.log[tk()] = { e: [{ id: 'q5a', m: 'b', t: 1, fd: hs, sn: '100 g', sm: 1, q: 2 }, { id: 'q5b', m: 'b', t: 2, fd: fuBaseFood(BASE.filter((x) => x[1] === 'Egg')[0]), sn: '100 g', sm: 1, q: 1 }, { id: 'q5c', m: 'l', t: 3, fd: fuBaseFood(BASE.filter((x) => x[1] === 'Egg')[0]), sn: '100 g', sm: 1, q: 1 }, { id: 'q5d', m: 'd', t: 4, fd: thigh, sn: '100 g', sm: 1, q: 1 }, { id: 'q5e', m: 'd', t: 5, fd: lite, sn: '100 g', sm: 1, q: 1 }], w: [] }; fuVer++;
        o.count = ['two home schnitzels', 'half a home schnitzel', 'home schnitzel', '10 prawns', '10 home schnitzels'].map(nm);
        o.is = ['two eggs', '200 grams of chicken thigh', 'milk 250 ml', 'a bacon and egg roll', 'burrito bowl'].map(nm);
        S.recent = [roll, bowl, lite]; fuVer++;
        o.dish = ['200 grams of chicken', 'chicken 200', 'chicken burrito bowl 200'].map(nm);
        o.big = ['chicken 5 kilos', 'chicken 1 kilo'].map(nm);
        S.recent.push(mk('Zzqq cordial', [{ n: '330 ml can', m: 3.3 }])); fuVer++; o.liq = ['a cup of zzqq cordial', 'two tablespoons of zzqq cordial'].map(nm);
        const R = (t) => (fuSayRmItems(t, 'd', tk()) || []).map((x) => (x.x ? x.x.id : 'NONE:' + x.said) + (x.on ? '+' : '')).join(' ');
        o.rm = ['clear breakfast and lunch', 'remove the last two eggs', 'remove the last two', 'Delete dinner please', 'remove yesterday', 'undo that', 'remove the last 2 zzqq'].map(R);
        S.recent = r0; S.mine = m0; S.log = l0; fuVer++;
        o.meals = [fuSayMeals('For breakfast oats 50 grams for lunch chicken 200 grams').join(''), fuSayMeals('two eggs for breakfast').join(''), fuSayMeals('eggs for brekkie and toast for breakfast').join('')];
        o.panel = ['protein 5.2 grams fat total 3.1 saturated 0.8 carbohydrate 24 sugars 7', 'total fat 3 grams saturated fat 1 gram carbs 20 protein 5 calories 130', '2 protein 14 carbs 3 fat 90 calories'].map(food);
        o.up = fuSayParse('Two 7 ups').map((x) => x.w + ':' + x.n).join();
        return o; });
      ok('R2: two, or half, of a food you weigh and have logged is that many of what you logged; ten prawns never had are still not a kilo, and five or more is not multiplied',
        JSON.stringify(Q.count) === JSON.stringify(['Home schnitzel @ 400 g', 'Home schnitzel @ 100 g', 'Home schnitzel @ 200 g', 'Prawns, cooked @ 100 g', 'Home schnitzel @ 200 g']), Q.count);
      ok('R4: a dish of yours that only has the word in it is not the food said: "two eggs" is Egg with a Bacon and egg roll saved; your Chicken thigh fillets and your Lite milk are still yours, and the dish is found by its own name',
        JSON.stringify(Q.is) === JSON.stringify(['Egg @ 100 g', 'Chicken thigh fillets @ 200 g', 'Lite milk @ 250 g', 'Bacon and egg roll @ 200 g', 'Chicken burrito bowl @ 1 serving']), Q.is);
      ok('R4: "chicken 200" with a Chicken burrito bowl saved is 200 g of chicken, never 200 bowls; and a bare 200 of a food kept by the serving is left to set',
        JSON.stringify(Q.dish) === JSON.stringify(['Chicken breast, grilled @ 200 g', 'Chicken breast, grilled @ 200 g', 'Chicken burrito bowl @ 1 serving SET off']), Q.dish);
      ok('a row over 3,000 kcal is never ticked by itself: it says the amount is to set', /SET off$/.test(Q.big[0]) && /^Chicken breast, grilled @ 5,?000 g/.test(Q.big[0]) && Q.big[1] === 'Chicken breast, grilled @ 1,000 g', Q.big);
      ok('V1: a spoon or a cup of a drink is that many ml: a cup 250, a tablespoon 20', JSON.stringify(Q.liq) === JSON.stringify(['Zzqq cordial @ 250 ml', 'Zzqq cordial @ 40 ml']), Q.liq);
      ok('R3, R5: "clear breakfast and lunch" is all of both, "the last two eggs" the newest two eggs, "delete dinner please" dinner; words that name nothing ("remove yesterday") find nothing and tick nothing; "undo that" is still the last one',
        JSON.stringify(Q.rm) === JSON.stringify(['q5b+ q5a+ q5c+', 'q5c+ q5b+', 'q5e+ q5d+', 'q5e+ q5d+', 'NONE:yesterday', 'q5e+', 'NONE:the last 2 zzqq']), Q.rm);
      ok('R7: a panel read out word first is read word first: "protein 5.2 grams fat total 3.1 saturated 0.8 carbohydrate 24 sugars 7"; figure-first still reads figure-first',
        JSON.stringify(Q.panel) === JSON.stringify(['|-|5.2|24|3.1', '|130kcal|5|20|3', '|90kcal|2|14|3']), Q.panel);
      ok('R8: "two 7 ups" is two of 7 up', Q.up === '7 up:2', Q.up);
      await page.evaluate(() => { fuCloseAll(); fuSaySheet('b', tk(), 'For breakfast oats 50 grams for lunch chicken 200 grams', {}); }); await settle(page);
      const two = await page.evaluate(() => { const n = document.getElementById('fuSayTwo'); return n ? n.textContent : ''; });
      await page.evaluate(() => { fuCloseAll(); fuSaySheet('b', tk(), 'oats 50 grams for breakfast', {}); }); await settle(page);
      const one = await page.evaluate(() => !!document.getElementById('fuSayTwo'));
      ok('R6: two meals said in one breath go to one, and the list says which, in words; one meal said has no such line', JSON.stringify(Q.meals) === JSON.stringify(['bl', 'b', 'b']) && /^All of this goes to breakfast/.test(two) && /Untick the rest/.test(two) && !one, { meals: Q.meals, two, one });
      await page.evaluate(() => fuCloseAll()); await settle(page);
    }
    /* THE PLAIN FOOD SAID BEFORE A FOOD OF YOURS THAT ONLY HAS THE WORD IN IT. One food of yours
       saved at a time (kept by the serving, or by weight where its name ends :g; a brand after |),
       one sentence, and what is listed: tests/fixtures/fuel2-say-own.json */
    {
      const own = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'fixtures', 'fuel2-say-own.json'), 'utf8'));
      const got = await page.evaluate((P) => { const r0 = S.recent, m0 = S.mine, l0 = S.log, o = [];
        P.forEach(([nm, t]) => { let v; try { const g = /:g$/.test(nm), parts = nm.replace(/:g$/, '').split('|'), fd = fuCleanFood({ id: fuId(), n: parts[0], br: parts[1] || '', per: { g: g ? 100 : 0, p: 10, c: 20, f: 5 }, sv: [{ n: g ? '100 g' : '1 serving', m: 1 }], src: 'mine' });
          S.recent = [fd]; S.mine = [fd]; S.log = {}; fuVer++;
          v = fuSayItems(t).map((x) => (x.fd ? x.fd.n + ' @ ' + fuAmt({ fd: x.fd, sn: x.ent.sn, sm: x.ent.sm, q: x.ent.q }) + (x.on ? '' : ' off') + (x.amt ? ' SET' : '') : 'NONE(' + x.said + ')')).join(' | '); } catch (e) { v = 'THROW ' + e.message; } o.push(v); });
        S.recent = r0; S.mine = m0; S.log = l0; fuVer++; return o; }, own);
      const off = own.filter((x, i) => got[i] !== x[2]).map((x) => x[0] + ' / ' + x[1] + ' => ' + got[own.indexOf(x)] + ' (held: ' + x[2] + ')');
      ok('the plain food said comes before a food of yours that only has the word in it, and yours is still found by its own name: ' + own.length + ' pairs', own.length >= 60 && off.length === 0, off.slice(0, 8));
      const weighed = own.map((x, i) => [x, got[i]]).filter((y) => /\d ?(?:grams?|g|ml)\b/.test(y[0][1]) && !/:g$/.test(y[0][0]));
      ok('and a weight said is never thrown away unseen: with a food of yours kept by the serving, the row is a food that can be weighed, or is unticked with the amount to set', weighed.length >= 15 && weighed.every((y) => / @ [\d,.]+ (?:g|ml)$/.test(y[1]) || / off SET$/.test(y[1])), weighed.filter((y) => !(/ @ [\d,.]+ (?:g|ml)$/.test(y[1]) || / off SET$/.test(y[1]))).map((y) => y[0][1] + ' => ' + y[1]));
      const yd = await page.evaluate(() => [fuSayDay('Two eggs and yesterday\u2019s leftover rice', tk()) === tk(), fuSayDay("two eggs and yesterday's rice", tk()) === tk(), fuSayDay('two eggs yesterday', tk()) !== tk()]);
      ok('"yesterday\u2019s leftover rice" is a food, not a day', JSON.stringify(yd) === JSON.stringify([true, true, true]), yd);
      /* "Set the amount" on its dimmed row, on composited pixels */
      const con = [];
      for (const scheme of ['dark']) {
        await page.evaluate(() => { fuCloseAll(); const r0 = S.recent, l0 = S.log; S.recent = []; S.log = {}; fuVer++; fuSaySheet('d', tk(), 'a cup of almonds', {}); S.recent = r0; S.log = l0; fuVer++; }); await settle(page); await page.waitForTimeout(300);
        const box = await page.evaluate(() => { const e = document.querySelector('#fuSayList .fu-frw.is-set .fu-pfc em'); if (!e) return null; const rg = document.createRange(); rg.selectNodeContents(e); const r = rg.getBoundingClientRect(); return { x: r.left, y: r.top, width: Math.min(r.width, 92), height: r.height, t: e.textContent, face: getComputedStyle(document.body).backgroundColor }; });
        if (!box) { con.push(scheme + ':no row'); continue; }
        /* the PNG is read here, in Node: 8-bit RGB or RGBA, inflated and unfiltered */
        const buf = await page.screenshot({ clip: { x: Math.floor(box.x), y: Math.floor(box.y), width: Math.ceil(box.width), height: Math.ceil(box.height) } });
        const r = (() => { const zlib = require('zlib'); let p = 8, w = 0, h = 0, ch = 3; const idat = [];
          while (p < buf.length) { const len = buf.readUInt32BE(p), ty = buf.toString('ascii', p + 4, p + 8); if (ty === 'IHDR') { w = buf.readUInt32BE(p + 8); h = buf.readUInt32BE(p + 12); ch = buf[p + 17] === 6 ? 4 : 3; } if (ty === 'IDAT') idat.push(buf.slice(p + 8, p + 8 + len)); p += 12 + len; }
          const raw = zlib.inflateSync(Buffer.concat(idat)), st = w * ch, px = Buffer.alloc(st * h);
          for (let y = 0; y < h; y++) { const f = raw[y * (st + 1)]; for (let x = 0; x < st; x++) { const v = raw[y * (st + 1) + 1 + x], a = x >= ch ? px[y * st + x - ch] : 0, b = y ? px[(y - 1) * st + x] : 0, c = x >= ch && y ? px[(y - 1) * st + x - ch] : 0; let o = v;
            if (f === 1) o = v + a; else if (f === 2) o = v + b; else if (f === 3) o = v + ((a + b) >> 1); else if (f === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); o = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); } px[y * st + x] = o & 255; } }
          const n = {}; let top = '', tn = 0; for (let i = 0; i < px.length; i += ch) { const k = px[i] + ',' + px[i + 1] + ',' + px[i + 2]; n[k] = (n[k] || 0) + 1; if (n[k] > tn) { tn = n[k]; top = k; } }
          const lum = (k) => { const f = k.split(',').map((v) => { v = v / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
          const g = lum(top); let best = 1; Object.keys(n).forEach((k) => { const l = lum(k), q = (Math.max(l, g) + 0.05) / (Math.min(l, g) + 0.05); if (q > best) best = q; }); return Math.round(best * 100) / 100; })();
        con.push(scheme + ':' + (/^Set the amount/.test(box.t) ? r : 'no words'));
      }
      await page.evaluate(() => fuCloseAll()); await settle(page);
      ok('"Set the amount" is read at 4.5:1 or better on its dimmed row, on composited pixels', con.length === 1 && con.every((x) => +x.split(':')[1] >= 4.5), con);
    }
    /* THE STANDING TABLE: every sentence tried in the rounds, with how it reads on a phone that has
       logged nothing, so a later fix cannot quietly undo an earlier one. A reading changed on
       purpose is changed in tests/fixtures/fuel2-say.json with it */
    {
      const table = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'fixtures', 'fuel2-say.json'), 'utf8'));
      const got = await page.evaluate((L) => {
        const r0 = S.recent, m0 = S.mine, l0 = S.log; S.recent = []; S.mine = []; S.log = {}; fuVer++;
        const o = {};
        L.forEach((t) => { let v; try { const rm = fuSayRm(t);
          v = rm ? 'RM ' + (rm.all ? 'all' : rm.lastN ? 'last' + rm.lastN : '') + '/' + (rm.meals ? rm.meals.join('') : rm.meal) + '/' + rm.said.map((x) => x.w).join('+') + (rm.what ? '?' + rm.what : '')
            : fuSayMeal(t) + '>' + fuSayItems(t).map((x) => (x.nf ? 'NEW ' : x.quick ? 'QUICK ' : '') + (x.fd ? x.fd.n + ' @ ' + fuAmt({ fd: x.fd, sn: x.ent.sn, sm: x.ent.sm, q: x.ent.q }) + ' = ' + Math.round(fuEntMac({ fd: x.fd, sn: x.ent.sn, sm: x.ent.sm, q: x.ent.q }).k) + (x.on ? '' : ' off') : 'NONE(' + x.said + ')')).join(' | '); } catch (e) { v = 'THROW ' + e.message; } o[t] = v; });
        S.recent = r0; S.mine = m0; S.log = l0; fuVer++;
        return o; }, Object.keys(table));
      const off = Object.keys(table).filter((t) => got[t] !== table[t]);
      ok('the standing table: ' + Object.keys(table).length + ' sentences from every round still read as they did', Object.keys(table).length > 400 && off.length === 0, off.slice(0, 6).map((t) => t + ' => ' + got[t] + ' (was ' + table[t] + ')'));
      ok('and no row in it is both over 3,000 kcal and ticked, or a food of 0 kcal made from a figure said', Object.keys(got).every((t) => !/= (?:[3-9]\d{3}|\d{5,})(?: \||$)/.test(got[t].replace(/(?:NEW|QUICK) [^|]*/g, '')) && !/(?:NEW|QUICK) [^|]* = 0(?: |$)/.test(got[t])), Object.keys(got).filter((t) => /= (?:[3-9]\d{3}|\d{5,})(?: \||$)/.test(got[t].replace(/(?:NEW|QUICK) [^|]*/g, ''))).slice(0, 5).map((t) => t + ' => ' + got[t]));
    }
    {
      const before = await page.evaluate(() => ({ n: (S.log[tk()] ? S.log[tk()].e.length : 0), rec: S.recent.length, mine: S.mine.length, k: fuSum((S.log[tk()] || { e: [] }).e).k, p: fuSum((S.log[tk()] || { e: [] }).e).p }));
      await page.evaluate(() => { fuCloseAll(); fuSaySheet('d', tk(), 'can 5000cals', {}); }); await settle(page);
      const shown = await page.evaluate(() => ({ rows: [...document.querySelectorAll('#fuSayList .fu-frw')].map((r) => r.textContent), go: document.getElementById('fuSayGo').textContent, none: document.querySelectorAll('#fuSayList .is-none').length, logged: S.log[tk()] ? S.log[tk()].e.length : 0 }));
      ok('said, it is shown first and not logged unseen: one row reading Quick add, calories only, 5,000, and a button that says what it will log', shown.rows.length === 1 && /^Quick add/.test(shown.rows[0]) && /Calories only/.test(shown.rows[0]) && /5,000/.test(shown.rows[0]) && shown.none === 0 && /^Log 5,000 kcal$/.test(shown.go) && shown.logged === before.n, shown);
      /* only pressed where the row is the quick add: on a build that made a food of it, a press
         opens a search and the steps after it would crash the file instead of failing */
      const isQ = shown.rows.length === 1 && shown.none === 0 && /^Quick add/.test(shown.rows[0]);
      let off = null, after = null;
      if (isQ) {
        await page.click('#fuSayList .fu-row'); await settle(page);
        off = await page.evaluate(() => { const g = document.getElementById('fuSayGo'); return { dis: g ? g.disabled : null, sheet: !!document.getElementById('fuSay') }; });
        await page.click('#fuSayList .fu-row'); await settle(page);
        await page.click('#fuSayGo'); await settle(page);
        after = await page.evaluate(() => { const e = S.log[tk()].e, x = e[e.length - 1], t = fuSum(e); return { n: e.length, name: x.fd.n, k: x.fd.per.k, m: x.m, rec: S.recent.length, mine: S.mine.length, tk: t.k, tp: t.p, kept: S.recent.concat(S.mine).filter((f) => f.n === 'Quick add').length }; });
      }
      ok('its row is its own tick (it has no amount page), and logged it is 5,000 calories in the meal with no macros moved and nothing kept as a food', !!off && !!after && off.dis === true && off.sheet && after.n === before.n + 1 && after.name === 'Quick add' && after.k === 5000 && after.m === 'd' && Math.round(after.tk - before.k) === 5000 && after.tp === before.p && after.rec === before.rec && after.mine === before.mine && after.kept === 0, { off, before, after });
      await page.evaluate((n) => { const d = S.log[tk()]; if (d && d.e.length > n) { d.e.pop(); fuSave(); } fuCloseAll(); fuRender(); }, before.n); await settle(page);
    }
    const join = await page.evaluate(() => { const run = (a) => { const st = { kept: '', last: '' }; let o = ''; a.forEach((t) => { o = fuSayJoin(st, t); }); return o; };
      return [run(['Chicken', 'Chicken 200 g', '']), run(['Chicken 200 g and', 'chicken 200 g and rice 150 g']), run(['Chicken 200 grams', 'And', 'And rice', 'And rice 150']), run(['Two eggs', '2 eggs']), run(['', ''])]; });
    ok('the words so far: an empty answer changes nothing, a longer one replaces, and a reader that starts again after a pause is added on, not swapped in', JSON.stringify(join) === JSON.stringify(['Chicken 200 g', 'chicken 200 g and rice 150 g', 'Chicken 200 grams And rice 150', '2 eggs', '']), join);
    /* the page */
    const off0 = offReq.length, wk0 = workerReq.length;
    await page.click('.fu-meal[data-meal="l"] .fu-add'); await settle(page);
    const mic = await page.evaluate(() => { const m = document.getElementById('fuMic'), r = m.getBoundingClientRect(), sb = m.closest('.fu-search').getBoundingClientRect(); let own = 0; for (let d = -30; d <= 30; d++) if (document.elementFromPoint(r.left + r.width / 2 + d, r.top + r.height / 2) === m || m.contains(document.elementFromPoint(r.left + r.width / 2 + d, r.top + r.height / 2))) own++;
      return { in: r.left >= sb.left && r.right <= sb.right + 7 && r.top >= sb.top && r.bottom <= sb.bottom + 1, w: Math.round(r.width), own, label: m.getAttribute('aria-label'), pressed: m.getAttribute('aria-pressed'), sw: document.documentElement.scrollWidth <= innerWidth }; });
    ok('in the app the microphone sits on the search line: 34 drawn, 44 to press, named, and nothing made wider', mic.in && mic.w === 34 && mic.own >= 40 && mic.label === 'Say what you ate' && mic.pressed === 'false' && mic.sw, mic);
    await page.click('#fuMic'); await page.waitForTimeout(250);
    await page.evaluate(() => { window.__ls.forEach((h) => h.f({ text: 'Chicken 200 g and rice' })); });
    const live = await page.evaluate(() => { const m = document.getElementById('fuMic'), q = document.getElementById('fuQ'), t = document.querySelector('#fuAddBody > .fu-tiles'), h = document.getElementById('fuHear');
      return { pressed: m.getAttribute('aria-pressed'), label: m.getAttribute('aria-label'), box: q.value, ro: q.readOnly, note: h ? h.textContent : '', role: h && h.getAttribute('role'), out: getComputedStyle(t).pointerEvents, dim: +getComputedStyle(t).opacity, hears: window.__hears.length, words: Array.isArray(window.__hears[0].words) && window.__hears[0].words.indexOf('Veggie burger') >= 0, ls: window.__ls.map((x) => x.n).join() }; });
    ok('pressed, it listens: the box shows the words as they are heard, a line says so, and the page under it is put out of reach', live.pressed === 'true' && live.label === 'Stop listening' && live.box === 'Chicken 200 g and rice' && live.ro && /^Listening/.test(live.note) && live.role === 'status' && live.out === 'none' && live.dim < 0.5 && live.hears === 1 && live.words && live.ls === 'heard', live);
    const dayBefore = await page.evaluate(() => fuDayOf(tk()).e.length);
    await page.evaluate(() => { window.__said = 'Chicken 200 g and rice 150 g'; });
    await page.click('#fuMic'); await page.waitForTimeout(700);
    const heard = await page.evaluate(() => { const rows = [...document.querySelectorAll('#fuSayList .fu-frw')]; return { sheet: [...document.querySelectorAll('.fu-sheet')].map((s) => s.id).join(), said: document.getElementById('fuSaid').textContent, rows: rows.map((r) => r.querySelector('b').textContent + '/' + r.querySelector('.fu-pfc em').textContent + '/' + r.querySelector('.fu-k').textContent + '/' + r.querySelector('.fu-saytick').getAttribute('aria-pressed')), go: document.getElementById('fuSayGo').textContent, again: !!document.getElementById('fuSayAgain'), stops: window.__stops, ls: window.__ls.length, logged: fuDayOf(tk()).e.length }; });
    ok('pressed again it stops, and what it heard is a list: the sentence, each food (your own chicken before the built-in one) at the amount said with its calories, ticked, and nothing logged yet', heard.sheet === 'fuSay' && heard.said === 'Chicken 200 g and rice 150 g' && JSON.stringify(heard.rows) === JSON.stringify(['Chicken thigh fillets/Coles \u00b7 200 g/314/true', 'White rice, cooked/150 g/188/true']) && heard.stops === 1 && heard.ls === 0 && heard.logged === dayBefore, heard);
    const bub = await page.evaluate(async () => { const m = (id) => { const w = document.getElementById(id), r = w.getBoundingClientRect(), s = w.closest('.fu-sheet').getBoundingClientRect(); return { h: Math.round(r.height), fs: parseFloat(getComputedStyle(w).fontSize), left: Math.round(r.left - s.left), right: Math.round(s.right - r.right), role: w.getAttribute('role'), open: w.getAttribute('aria-expanded'), l: w.getAttribute('aria-label') }; }, one = m('fuSaid');
      const T = '250 g of rice and 150 g of chicken and 20 g of mayonnaise and some sauce which I think was around 20 g and two slices of toast with butter and a banana', sh = document.getElementById('fuSaid').closest('.fu-sheet').querySelector('#fuSayBody'), w = fuSaidBub(T, 'zzBub'); sh.insertBefore(w, sh.firstChild); await new Promise((r) => setTimeout(r, 80)); const long = m('zzBub'), r = document.createRange(); r.selectNodeContents(w.querySelector('span')); const b = w.getBoundingClientRect(), q = [...r.getClientRects()]; long.all = w.innerText.replace(/\s+/g, ' ') === T; long.cut = Math.max(...q.map((x) => Math.max(x.bottom - b.bottom, x.right - b.right, b.left - x.left))); long.rows = new Set(q.map((x) => Math.round(x.top))).size; w.remove(); return { one, long }; });
    ok('what was said is small and faded beside the ball that heard it, never the biggest thing there', bub.one.fs <= 13 && bub.one.h <= 60 && bub.one.role === 'note' && bub.one.l === 'You said Chicken 200 g and rice 150 g', bub);
    /* IN THE THEME, picked off three: no grey box, and a light behind each tick where there was a white disc. AND THE BALL IS STILL ALIVE, on request */
    const lk = await page.evaluate(async () => { window.__fuCalm = 0; const wait = (ms) => new Promise((r) => setTimeout(r, ms)), w = document.getElementById('fuSaid'), c = w.querySelector('canvas.fu-orb'), sum = () => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) n = (n * 31 + d[i]) % 1e9; return n; }, at = () => getComputedStyle(c).transform; await wait(300); const s0 = sum(), m0 = at(); await wait(500); const s1 = sum(), m1 = at(); window.__fuCalm = 1; const tk = [...document.querySelectorAll('#fuSayList .fu-saytick')], G = (b) => ({ on: b.getAttribute('aria-pressed'), o: +getComputedStyle(b, '::after').opacity, img: getComputedStyle(b, '::after').backgroundImage, bg: getComputedStyle(b).backgroundColor, c: getComputedStyle(b).color }), on = G(tk[1]); tk[1].click(); await wait(700); const off = G(tk[1]); tk[1].click(); await wait(400); const cs = getComputedStyle(w); return { turns: s0 !== s1, floats: m0 !== m1, bg: cs.backgroundColor, on, off, ball: c.offsetWidth, next: w.querySelector('span').getBoundingClientRect().left - c.getBoundingClientRect().right }; });
    ok('no box round it, and the ball beside it goes on turning and floating as it does when nobody is talking', lk.bg === 'rgba(0, 0, 0, 0)' && lk.turns && lk.floats && lk.ball >= 48 && lk.next > 6, lk);
    ok('a tick is a white mark with a light behind it, and one left out has none', lk.on.on === 'true' && lk.on.o === 1 && /radial-gradient/.test(lk.on.img) && lk.on.bg === 'rgba(0, 0, 0, 0)' && lk.on.c === 'rgb(255, 255, 255)' && lk.off.on === 'false' && lk.off.o === 0, lk);
    const ty = await page.evaluate(() => { const w = fuSaidBub('two eggs', '', 'You typed'); return { n: w.querySelectorAll('canvas').length, t: w.textContent, l: w.getAttribute('aria-label') }; }); ok('words that were typed have no ball: nobody spoke', ty.n === 0 && ty.t === 'two eggs' && ty.l === 'You typed two eggs', ty);
    ok('and it is all there however long, on request: every word seen, nothing to press for the rest', bub.long.all && bub.long.rows >= 3 && bub.long.cut < 1 && bub.long.h > 55 && bub.long.role === 'note' && bub.long.open === null && bub.long.fs <= 13, bub.long);
    ok('one button says what it will log and how much that is', heard.go === 'Log both \u00b7 502 kcal' && heard.again, heard.go);
    await page.click('#fuSayList .fu-frw:nth-child(2) .fu-saytick'); await page.waitForTimeout(120);
    const out1 = await page.evaluate(() => ({ go: document.getElementById('fuSayGo').textContent, p: document.querySelector('#fuSayList .fu-frw:nth-child(2) .fu-saytick').getAttribute('aria-pressed'), l: document.querySelector('#fuSayList .fu-frw:nth-child(2) .fu-saytick').getAttribute('aria-label') }));
    await page.click('#fuSayList .fu-frw:nth-child(2) .fu-saytick'); await page.waitForTimeout(120);
    ok('a tick leaves a food out and the button follows; the same press puts it back', out1.go === 'Log 1 food \u00b7 314 kcal' && out1.p === 'false' && out1.l === 'Put back White rice, cooked' && await txt(page, '#fuSayGo') === 'Log both \u00b7 502 kcal', out1);
    /* a row is that food's amount page, opened on the amount said */
    await page.click('#fuSayList .fu-frw:nth-child(1) .fu-row'); await settle(page);
    const amt = await page.evaluate(() => ({ name: document.getElementById('fuFoodName').textContent, q: document.getElementById('fuQty').value, sv: document.getElementById('fuSvs').selectedOptions[0].textContent, other: !!document.getElementById('fuFoodOther'), go: document.getElementById('fuFoodGo').textContent }));
    await page.fill('#fuQty', '250'); await page.click('#fuFoodGo'); await settle(page);
    const amt2 = await page.evaluate(() => ({ row: document.querySelector('#fuSayList .fu-frw .fu-pfc em').textContent, go: document.getElementById('fuSayGo').textContent, logged: fuDayOf(tk()).e.length }));
    ok('a row opens the food on the amount said, and a changed amount comes back to the list, still unlogged', amt.name === 'Chicken thigh fillets' && amt.q === '200' && /g/.test(amt.sv) && amt.other && amt.go === 'Save' && amt2.row === 'Coles \u00b7 250 g' && amt2.go === 'Log both \u00b7 581 kcal' && amt2.logged === dayBefore, { amt, amt2 });
    /* the wrong chicken: another food for the same words */
    await page.click('#fuSayList .fu-frw:nth-child(1) .fu-row'); await settle(page);
    await page.click('#fuFoodOther'); await settle(page);
    const pickPg = await page.evaluate(() => ({ sheet: [...document.querySelectorAll('.fu-sheet')].map((s) => s.id).join(), q: document.getElementById('fuQ').value, mic: !!document.getElementById('fuMic'), names: [...document.querySelectorAll('#fuRes .fu-frw b')].map((x) => x.textContent) }));
    await page.evaluate(() => { [...document.querySelectorAll('#fuRes .fu-frw')].filter((r) => r.querySelector('b').textContent === 'Chicken breast, grilled')[0].querySelector('.fu-qadd').click(); }); await settle(page);
    const swapAmt = await page.evaluate(() => ({ name: document.getElementById('fuFoodName') && document.getElementById('fuFoodName').textContent, q: document.getElementById('fuQty') && document.getElementById('fuQty').value }));
    await page.click('#fuFoodGo'); await settle(page);
    const swapped = await page.evaluate(() => ({ sheet: [...document.querySelectorAll('.fu-sheet')].map((s) => s.id).join(), rows: [...document.querySelectorAll('#fuSayList .fu-frw')].map((r) => r.querySelector('b').textContent + '/' + r.querySelector('.fu-pfc').textContent.replace(/\s+/g, ' ')), logged: fuDayOf(tk()).e.length }));
    ok('Not the right food opens the search holding the word said, with no microphone of its own, and a food chosen there comes back at the amount said', pickPg.sheet === 'fuAdd' && pickPg.q === 'chicken' && !pickPg.mic && pickPg.names.indexOf('Chicken breast, grilled') >= 0 && swapAmt.name === 'Chicken breast, grilled' && swapAmt.q === '200' && swapped.sheet === 'fuSay' && /^Chicken breast, grilled\/200 g/.test(swapped.rows[0]) && swapped.logged === dayBefore, { pickPg, swapAmt, swapped });
    /* log the lot */
    const want = await page.evaluate(() => Math.round(2 * fuEntMac({ fd: fuBaseFood(BASE.filter((x) => x[1] === 'Chicken breast, grilled')[0]), sn: '100 g', sm: 1, q: 1 }).k + 150 * fuEntMac({ fd: fuBaseFood(BASE.filter((x) => x[1] === 'White rice, cooked')[0]), sn: '100 g', sm: 1, q: 1 }).k / 100));
    await page.click('#fuSayGo'); await settle(page);
    const done = await page.evaluate(() => { const e = fuDayOf(tk()).e; return { sheets: document.querySelectorAll('.fu-sheet').length, e: e.map((x) => x.m + ':' + x.fd.n + ':' + x.sn + ':' + x.q), k: Math.round(fuSum(e).k), toast: document.querySelector('#fuToast span').textContent, undo: !document.querySelector('#fuToast button').hidden, rec: S.recent.slice(0, 2).map((x) => x.n).sort().join() }; });
    ok('Log files each food under the meal at its amount, to the calorie the button said, and the page goes back to the day', done.sheets === 0 && JSON.stringify(done.e) === JSON.stringify(['l:Chicken breast, grilled:1 g:200', 'l:White rice, cooked:1 g:150']) && done.k === want && done.toast === 'Added 2 foods to lunch' && done.undo && done.rec === 'Chicken breast, grilled,White rice, cooked', { done, want });
    await page.click('#fuToast button'); await settle(page);
    ok('and Undo takes both back', await page.evaluate(() => fuDayOf(tk()).e.length) === dayBefore);
    ok('none of it asked anything of a server: not the words, not the foods', offReq.length === off0 && workerReq.length === wk0, { off: offReq.slice(off0), wk: workerReq.slice(wk0) });
    /* A PAUSE IS THE END: the words stop, and so does the listening */
    await page.click('.fu-meal[data-meal="l"] .fu-add'); await settle(page);
    await page.evaluate(() => { window.__stops = 0; window.__said = 'dragonfruit sorbet 100 grams and a banana'; });
    await page.click('#fuMic'); await page.waitForTimeout(200);
    await page.evaluate(() => { window.__ls.forEach((h) => h.f({ text: 'dragonfruit sorbet' })); });
    await page.waitForTimeout(1200); const early = await page.evaluate(() => window.__stops);
    await page.waitForTimeout(2000);
    const paused = await page.evaluate(() => ({ stops: window.__stops, sheet: [...document.querySelectorAll('.fu-sheet')].map((s) => s.id).join(), rows: [...document.querySelectorAll('#fuSayList .fu-frw')].map((r) => r.className.replace('fu-frw', '').trim() + ':' + r.querySelector('b').textContent + ':' + (r.querySelector('small') ? r.querySelector('small').textContent : '')), go: document.getElementById('fuSayGo') ? document.getElementById('fuSayGo').textContent : '' }));
    ok('a couple of seconds with no new word ends it without a press', early === 0 && paused.stops === 1 && paused.sheet === 'fuSay', { early, paused });
    /* with searching allowed it has been looked up by now, and the stand-in database has nothing called that */
    await page.waitForFunction(() => !document.querySelector('#fuSayList .is-busy'), null, { timeout: 5000 }).catch(() => {});
    const paused2 = await page.evaluate(() => ({ rows: [...document.querySelectorAll('#fuSayList .fu-frw')].map((r) => r.className.replace('fu-frw', '').trim() + ':' + r.querySelector('b').textContent + ':' + (r.querySelector('small') ? r.querySelector('small').textContent : '')), go: document.getElementById('fuSayGo') ? document.getElementById('fuSayGo').textContent : '' }));
    ok('a thing said that no list has is a row that says so and searches, and only the rest is offered to log', paused2.rows.length === 2 && paused2.rows[0] === 'is-none:Dragonfruit sorbet:Not found. Tap to search' && /^:Banana:/.test(paused2.rows[1]) && /^Log 1 food/.test(paused2.go), { paused, paused2 });
    if (paused.sheet !== 'fuSay') { await page.evaluate(() => { fuCloseAll(); fuSaySheet('l', tk(), window.__said, {}); }); await settle(page); }
    const offN = offReq.length;
    if (await page.locator('#fuSayList .fu-frw.is-none .fu-sayfind').count()) { await page.click('#fuSayList .fu-frw.is-none .fu-sayfind'); await settle(page); await page.waitForTimeout(400); }
    const srch = await page.evaluate(() => ({ sheet: document.querySelector('.fu-sheet').id, q: document.getElementById('fuQ') ? document.getElementById('fuQ').value : null, res: document.getElementById('fuRes') ? document.getElementById('fuRes').textContent.length : 0 }));
    ok('its search is the add page with the words in the box, already searching: the press that asked is not asked for twice', srch.sheet === 'fuAdd' && srch.q === 'dragonfruit sorbet' && offReq.length > offN && offReq.slice(offN).every((u) => /dragonfruit/.test(u)), { srch, off: offReq.slice(offN) });
    await page.click('#fuAdd .fu-hbk'); await settle(page);
    /* Try again is the page already listening */
    await page.evaluate(() => { window.__hears = []; });
    await page.click('#fuSayAgain'); await page.waitForTimeout(900);
    const retry = await page.evaluate(() => ({ sheet: [...document.querySelectorAll('.fu-sheet')].map((s) => s.id).join(), on: document.getElementById('fuMic').getAttribute('aria-pressed'), hears: window.__hears.length }));
    ok('Try again goes back to the add page, listening', retry.sheet === 'fuAdd' && retry.on === 'true' && retry.hears === 1, retry);
    /* LEAVING WHILE IT LISTENS stops the microphone, and a late answer opens nothing */
    await page.evaluate(() => { window.__stops = 0; window.__res = null; window.__late = null; const P = window.Capacitor.Plugins.FuelWidgets; P.hearStop = async () => { window.__stops++; }; });
    await page.evaluate(() => fuCloseAll()); await settle(page);
    const left = await page.evaluate(() => ({ stops: window.__stops, sheets: document.querySelectorAll('.fu-sheet').length, ls: window.__ls.length }));
    ok('closing the page while it listens turns the microphone off', left.stops === 1 && left.sheets === 0 && left.ls === 0, left);
    /* refused, unable, and silence each say what to do and leave you where you were */
    const said = [];
    for (const m of ['denied', 'none', 'empty']) {
      await page.evaluate((m) => { window.__mode = m; document.querySelector('#fuToast').classList.remove('is-up'); }, m);
      if (!await page.locator('#fuAdd').count()) { await page.click('.fu-meal[data-meal="l"] .fu-add'); await settle(page); }
      await page.click('#fuMic'); await page.waitForTimeout(350);
      said.push(await page.evaluate(() => document.querySelector('#fuToast span').textContent + '|' + document.getElementById('fuMic').getAttribute('aria-pressed') + '|' + [...document.querySelectorAll('.fu-sheet')].map((s) => s.id).join() + '|' + !!document.getElementById('fuHear') + '|' + document.getElementById('fuQ').readOnly));
    }
    ok('a microphone refused, a phone that cannot listen on its own, and nothing heard each say what to do, with the page as it was', /^Allow the microphone and Speech Recognition for Solva Food in Settings\|false\|fuAdd\|false\|false$/.test(said[0]) && /^This iPhone cannot listen on its own yet\..*\|false\|fuAdd\|false\|false$/.test(said[1]) && /^Did not catch that\..*\|false\|fuAdd\|false\|false$/.test(said[2]), said);
    /* THE WORDS IN THE BOX ARE THE WORDS USED. The phone's last answer after
       the mic is stopped can be empty, or never come */
    const hearFlow = async (emit, stop) => {
      await page.evaluate((stop) => { window.__mode = 'text'; window.__said = stop.said; window.__stops = 0; document.querySelector('#fuToast').classList.remove('is-up'); fuCloseAll();
        window.Capacitor.Plugins.FuelWidgets.hearStop = async () => { window.__stops++; if (stop.hang) return; const r = window.__res; window.__res = null; if (r) r({ text: window.__said }); }; }, stop);
      await settle(page); await page.click('.fu-meal[data-meal="l"] .fu-add'); await settle(page);
      await page.click('#fuMic'); await page.waitForTimeout(250);
      for (const t of emit) await page.evaluate((t) => { window.__ls.forEach((h) => h.f({ text: t })); }, t);
      const box = await page.evaluate(() => document.getElementById('fuQ').value);
      await page.click('#fuMic'); await page.waitForTimeout(120);
      const atOnce = await page.evaluate(() => ({ note: document.getElementById('fuHear') ? document.getElementById('fuHear').textContent : '', sheet: [...document.querySelectorAll('.fu-sheet')].map((x) => x.id).join() }));
      await page.waitForTimeout(stop.hang ? 1300 : 600);
      return Object.assign({ box, atOnce }, await page.evaluate(() => ({ sheet: [...document.querySelectorAll('.fu-sheet')].map((x) => x.id).join(), said: document.getElementById('fuSaid') ? document.getElementById('fuSaid').textContent : '', rows: [...document.querySelectorAll('#fuSayList .fu-frw')].map((r) => r.className.replace('fu-frw', '').trim() + ':' + r.querySelector('b').textContent + ':' + (r.querySelector('.fu-pfc em') ? r.querySelector('.fu-pfc em').textContent : '')), toast: document.querySelector('#fuToast').classList.contains('is-up') ? document.querySelector('#fuToast span').textContent : '' })));
    };
    const empty = await hearFlow(['Chicken', 'Chicken 200 g log that'], { said: '' });
    ok('words shown and then an empty last answer from the phone are still the words: the list, not "did not catch that"', empty.box === 'Chicken 200 g log that' && empty.sheet === 'fuSay' && empty.said === 'Chicken 200 g log that' && empty.rows.length === 1 && /^:Chicken [^:]+:(Coles \u00b7 )?200 g$/.test(empty.rows[0]) && !empty.toast, empty);
    const hang = await hearFlow(['Two eggs'], { said: '', hang: true });
    await page.evaluate(() => { if (window.__res) window.__res({ text: 'a banana' }); }); await page.waitForTimeout(300);
    const late = await page.evaluate(() => [...document.querySelectorAll('#fuSayList .fu-frw b')].map((x) => x.textContent).join());
    ok('the mic pressed says Got it at once, and a phone that never answers is not waited on: the words in the box become the list, and a late answer changes nothing', /^Got it/.test(hang.atOnce.note) && hang.atOnce.sheet === 'fuAdd' && hang.sheet === 'fuSay' && hang.rows.length === 1 && /^:Egg:/.test(hang.rows[0]) && late === 'Egg', { hang, late });
    const restart = await hearFlow(['Chicken 200 grams', 'And', 'And rice', 'And rice 150'], { said: 'And rice 150' });
    ok('a reader that starts again after a pause loses nothing said before it', restart.box === 'Chicken 200 grams And rice 150' && restart.sheet === 'fuSay' && restart.rows.length === 2 && /^:Chicken [^:]+:(Coles \u00b7 )?200 g$/.test(restart.rows[0]) && /^:White rice, cooked:150 g$/.test(restart.rows[1]), restart);
    /* a recipe's ingredient is found by typing: no microphone on a picker */
    await page.evaluate(() => { fuCloseAll(); fuAddSheet('l', tk(), { pick: function () {} }); }); await settle(page);
    ok('finding an ingredient has no microphone', await page.locator('#fuAdd').count() === 1 && await page.locator('#fuMic').count() === 0);
    {
      /* A FOOD SAID THAT IS NOT ON THE PHONE IS LOOKED UP. Reported with "Smiths chips": No match
         on the list, and a search for the same words full of them */
      {
        const sp = (code, name, brand, kcal) => ({ code, product_name: name, brands: brand, countries_tags: ['en:australia'], serving_size: '27 g', serving_quantity: 27, nutriments: { proteins_100g: 6.5, carbohydrates_100g: 51, fat_100g: 33, 'energy-kcal_100g': kcal } });
        const SM = [sp('9310015240010', 'Original Smith\u2019s', "Smith's", 547), sp('9310015240027', 'Thinly Cut Potato Chips Original', "Smith's", 548), sp('9310015240034', 'Salt & Vinegar', "Smith's", 533)];
        const S_URL = OFF + '/cgi/search.pl**';
        await page.route(S_URL, async (r) => { const q = new globalThis.URL(r.request().url()).searchParams.get('search_terms') || ''; await new Promise((z) => setTimeout(z, 350)); try { await r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ products: /smith/i.test(q) ? SM : /sorbet/i.test(q) ? [sp('9310015249999', 'Mango sorbet', 'Weis', 120)] : [] }) }); } catch (e) {} });
        const rd = () => page.evaluate(() => ({ rows: [...document.querySelectorAll('#fuSayList .fu-frw')].map((r) => ({ c: r.className.replace('fu-frw', '').trim(), n: r.querySelector('b').textContent, t: r.textContent, on: r.querySelector('.fu-saytick') ? r.querySelector('.fu-saytick').getAttribute('aria-pressed') : null })), go: document.getElementById('fuSayGo').textContent, dis: document.getElementById('fuSayGo').disabled }));
        const idle = () => page.waitForFunction(() => !document.querySelector('#fuSayList .is-busy'), null, { timeout: 6000 }).catch(() => {});
        const o0 = offReq.length, d0 = await page.evaluate(() => ({ n: fuDayOf(tk()).e.length, rec: S.recent.length }));
        await page.evaluate(() => fuCloseAll()); await settle(page);
        await page.evaluate(() => { fuSaySheet('d', tk(), 'Log me 150 g of Smiths chips', {}); }); await page.waitForTimeout(120);
        const busy = await rd(); await idle(); const got = await rd();
        const asked = offReq.slice(o0);
        ok('said and not on the phone, it is looked up without a press: the row says Searching, then is the product that carries every word said, at the amount said, ticked and ready to log', busy.rows.length === 1 && /is-busy/.test(busy.rows[0].c) && /Searching/.test(busy.rows[0].t) && busy.dis === true && got.rows.length === 1 && got.rows[0].c === '' && got.rows[0].n === 'Thinly Cut Potato Chips Original' && /Smith's \u00b7 150 g/.test(got.rows[0].t) && !/Closest/.test(got.rows[0].t) && got.rows[0].on === 'true' && /^Log 1 food \u00b7 822 kcal$/.test(got.go), { busy, got });
        ok('what was asked for is the food\'s name and nothing else said: not the amount, not "log me"', asked.length > 0 && asked.every((u) => /search_terms=smiths(%20|\+)chips(&|$)/.test(u)), asked);
        /* pressed only where there is something to log: on a build that found nothing the button is
           off, and a press on it waits out the whole file instead of failing */
        if (!got.dis) { await page.click('#fuSayGo'); await settle(page); }
        const lg = await page.evaluate(() => { const e = fuDayOf(tk()).e, x = e[e.length - 1]; if (!x) return { n: 0 }; return { n: e.length, name: x.fd.n, g: Math.round(x.fd.per.g * x.sm * x.q), m: x.m, rec: S.recent[0] ? S.recent[0].n : '', now: fuSayItems('smiths chips 30 grams').map((it) => it.fd ? it.fd.n : 'NONE').join() }; });
        ok('logged, it is 150 g of it in that meal and is on the phone from then on: said again it needs no search', lg.n === d0.n + 1 && lg.name === 'Thinly Cut Potato Chips Original' && lg.g === 150 && lg.m === 'd' && lg.rec === lg.name && lg.now === lg.name, lg);
        await page.evaluate((d) => { const dd = fuDayW(tk()); if (dd.e.length > d.n) dd.e.pop(); S.recent = S.recent.filter((f) => f.n !== 'Thinly Cut Potato Chips Original'); fuSave(); fuCloseAll(); fuRender(); }, d0); await settle(page);
        await page.evaluate(() => { fuSaySheet('d', tk(), 'dragonfruit sorbet and zzqq 20 grams', {}); }); await page.waitForTimeout(120); await idle();
        const near = await rd();
        ok('a search\'s answer is not the food: one that carries only some of the words is shown as the closest match and left unticked, and one that carries none is not shown at all', near.rows.length === 2 && near.rows[0].n === 'Mango sorbet' && /Closest match/.test(near.rows[0].t) && near.rows[0].on === 'false' && /is-out/.test(near.rows[0].c) && /is-none/.test(near.rows[1].c) && /Not found\. Tap to search/.test(near.rows[1].t) && near.dis === true && /Nothing to log/.test(near.go), near);
        if (await page.locator('#fuSayList .fu-saytick').count()) { await page.click('#fuSayList .fu-saytick'); await settle(page); }
        const put = await rd();
        ok('its plus takes the closest match after all', put.rows.length > 0 && put.rows[0].on === 'true' && put.dis === false && /^Log 1 food/.test(put.go), put);
        /* the search itself is stood in for here: a request that fails is a line in the console, and this file counts those */
        await page.evaluate(() => fuCloseAll()); await settle(page);
        await page.evaluate(() => { window.__offS = fuOffSearch; fuOffSearch = () => new Promise((res, rej) => setTimeout(() => rej(new Error('offline')), 200)); fuSaySheet('d', tk(), 'smiths chips', {}); }); await page.waitForTimeout(120); await idle();
        const down = await rd();
        ok('with no signal the row says it could not search, and nothing is guessed', down.rows.length === 1 && /is-none/.test(down.rows[0].c) && /No signal\. Tap to retry/.test(down.rows[0].t) && down.dis === true, down);
        await page.evaluate(() => { fuOffSearch = window.__offS; fuCloseAll(); }); await settle(page);
        const o1 = offReq.length, w1 = workerReq.length;
        await page.evaluate(() => { S.off = false; fuSave(); fuSaySheet('d', tk(), 'smiths chips 150 grams', {}); }); await page.waitForTimeout(900);
        const shut = await rd();
        ok('before searching online has been allowed nothing is asked of anybody: the row waits for its tap, which is where that is asked', shut.rows.length === 1 && /No match\. Tap to search/.test(shut.rows[0].t) && !/is-busy/.test(shut.rows[0].c) && offReq.length === o1 && workerReq.length === w1, { shut, off: offReq.slice(o1), wk: workerReq.slice(w1) });
        await page.evaluate(() => { S.off = true; fuSave(); fuCloseAll(); }); await settle(page);
        await page.unroute(S_URL);
      }
      /* A FOOD SAID WHOLE, on the Enter macros page: asked for as the quick way to add one no
         database has. The name, the brand, the calories and the macros in one breath */
      {
        const sf = await page.evaluate(() => { S.mine.push(fuCleanFood({ id: 'mus1', n: 'Protein cookie', br: 'Musashi', per: { g: 100, p: 30, c: 20, f: 8 }, sv: [{ n: '100 g', m: 1 }], src: 'mine' }));
          const f = (t) => { const r = fuSayFood(t); return [r.br, r.n, r.e === null ? '-' : r.e + r.eu, r.p, r.c, r.f, r.w].join('|'); };
          const out = ['Original chips by Smiths 148 calories 2 protein 14 carbs 9 fat 27 grams', 'brand Smiths original chips calories 148 protein 2 carbs 14 fat 9', 'Smiths original chips, 148 cals, 2g protein, 14g carbs, 9g of fat per 27 g serving',
            'add Musashi high protein bar two hundred and ten calories twenty grams of protein fifteen carbs seven fat sixty gram bar', 'Coke Zero 2 calories 0 protein 0 carbs 0 fat 375 ml', '148 calories 2 protein 14 carbs 9 fat called original chips brand Smiths',
            '1,250 kilojoules chicken wrap 30 protein 35 carbs 9 fat 220 grams', 'whey protein 24 protein 3 carbs 1 fat 120 calories 30 grams', 'low fat milk 8 grams of protein 12 grams of carbs 2 grams of fat 100 calories 250 ml',
            'protein is 20 grams carbs are 30 grams fat is 5 grams chicken sandwich 300 calories', 'yoghurt 5.5 protein 7.2 carbs 3.1 fat 97 calories per 100 grams', 'protein 25', 'um'].map(f);
          S.mine = S.mine.filter((x) => x.id !== 'mus1'); return out; });
        ok('a food said whole is its brand, name, energy, three macros and weight: figures either side of their word, a brand after "by" or "brand" or one this phone knows, a name that holds a macro\'s word, and nothing made of nothing',
          JSON.stringify(sf) === JSON.stringify(['Smiths|Original chips|148kcal|2|14|9|27', 'Smiths|Original chips|148kcal|2|14|9|0', '|Smiths original chips|148kcal|2|14|9|27', 'Musashi|High protein bar|210kcal|20|15|7|60', '|Coke zero|2kcal|0|0|0|375', 'Smiths|Original chips|148kcal|2|14|9|0',
            '|Chicken wrap|1250kJ|30|35|9|220', '|Whey protein|120kcal|24|3|1|30', '|Low fat milk|100kcal|8|12|2|250', '|Chicken sandwich|300kcal|20|30|5|0', '|Yoghurt|97kcal|5.5|7.2|3.1|100', '||-|25|||0', '||-||||0']), sf);
        const st0 = await page.evaluate(() => { window.__mode = 'text'; window.__stops = 0; window.__ls = []; window.__said = ''; window.Capacitor.Plugins.FuelWidgets.readText = async () => ({ lines: [] }); fuCloseAll(); return { mine: S.mine.length, n: fuDayOf(tk()).e.length }; }); await settle(page);
        await page.evaluate(() => fuOwnSheet('d', tk(), '', {})); await settle(page);
        const box = () => page.evaluate(() => { const v = (i) => document.getElementById(i).value, sb = document.getElementById('fuOwnSay'), sd = document.getElementById('fuLabelSaid'); return { n: v('fuOwnN'), br: v('fuOwnBr'), e: v('fuOwnE'), p: v('fuOwnp'), c: v('fuOwnc'), f: v('fuOwnf'), w: v('fuOwnW'), on: sb.getAttribute('aria-pressed'), name: sb.getAttribute('aria-label'), said: sd.textContent, shown: sd.getClientRects().length > 0 && !sd.hidden, k: document.getElementById('fuOwnK').textContent }; });
        const row = await page.evaluate(() => { const two = document.querySelector('#fuOwnBody .fu-lbl2'), k = [...two.children].map((e) => { const r = e.getBoundingClientRect(); return [e.id, Math.round(r.width), Math.round(r.height), Math.round(r.top), e.scrollWidth <= e.clientWidth + 1]; }); return { k, sw: document.documentElement.scrollWidth, in: k.every((x) => true) && two.getBoundingClientRect().right <= innerWidth - 16 }; });
        ok('on Enter macros the microphone is the third in the row with the two cameras: a 48px square, named, on their line, and neither camera loses its words', row.k.length === 3 && row.k[2][0] === 'fuOwnSay' && row.k[2][1] === 48 && row.k[2][2] >= 44 && row.k.every((x) => x[3] === row.k[0][3] && x[4]) && row.sw <= 390 && row.in && /^Say it/.test((await box()).name), row);
        await page.click('#fuOwnSay'); await page.waitForTimeout(250);
        const l1 = await box();
        const T = 'Original chips by Smiths 148 calories 2 protein 14 carbs 9 fat 27 grams';
        await page.evaluate((t) => { window.__said = t; window.__ls.forEach((h) => h.f({ text: 'Original chips by Smiths' })); }, T); await page.waitForTimeout(200);
        const l2 = await box();
        ok('pressed, it listens and says how to say it; the words show as they are heard, and no box is touched yet', l1.on === 'true' && /^Stop/.test(l1.name) && /^Listening/.test(l1.said) && l1.shown && l2.said === 'Original chips by Smiths' && l2.n === '' && l2.p === '', { l1, l2 });
        await page.evaluate(() => window.__ls.forEach((h) => h.f({ text: 'Original chips by Smiths remove' }))); await page.waitForTimeout(1000); const lw = await box(); ok('and "remove" takes back what was just said there too, still listening', lw.said === 'Removed. Go again' && lw.on === 'true' && lw.n === '', lw);
        await page.evaluate((t) => window.__ls.forEach((h) => h.f({ text: 'Original chips by Smiths remove ' + t })), T);
        await page.click('#fuOwnSay'); await page.waitForTimeout(700);
        const l3 = await box(), st1 = await page.evaluate(() => ({ mine: S.mine.length, n: fuDayOf(tk()).e.length, stops: window.__stops }));
        ok('pressed again, what was said fills the name, the brand, the energy, the three macros and the weight, the line says what was said, and nothing is kept or logged', l3.on === 'false' && l3.n === 'Original chips' && l3.br === 'Smiths' && l3.e === '148' && l3.p === '2' && l3.c === '14' && l3.f === '9' && l3.w === '27' && l3.k === '148' && l3.said === T && st1.mine === st0.mine && st1.n === st0.n && st1.stops === 1, { l3, st0, st1 });
        await page.click('#fuOwnSay'); await page.waitForTimeout(200);
        await page.evaluate(() => { window.__said = 'protein 5'; }); await page.click('#fuOwnSay'); await page.waitForTimeout(700);
        const l4 = await box();
        ok('a second go that says only the protein changes the protein and leaves every other box as it was', l4.p === '5' && l4.n === 'Original chips' && l4.br === 'Smiths' && l4.e === '148' && l4.c === '14' && l4.f === '9' && l4.w === '27', l4);
        await page.evaluate(() => { window.__mode = 'denied'; }); await page.click('#fuOwnSay'); await page.waitForTimeout(500);
        const l5 = await box(), toast = await page.evaluate(() => { const t = document.getElementById('fuToast'); return t ? t.textContent : ''; });
        ok('refused the microphone, it says where to allow it and fills nothing', /Allow the microphone/.test(toast) && l5.on === 'false' && l5.p === '5' && l5.n === 'Original chips', { l5, toast });
        await page.evaluate(() => { window.__mode = 'text'; window.__stops = 0; }); await page.waitForTimeout(300);
        await page.click('#fuOwn .fu-sh-ft .fu-btn.is-log'); await settle(page);
        const kept = await page.evaluate(() => { const e = fuDayOf(tk()).e, x = e[e.length - 1], m = S.mine.filter((f) => f.n === 'Original chips')[0]; return { n: e.length, name: x && x.fd.n, br: x && x.fd.br, meal: x && x.m, mine: !!m, p: m && m.per.p, said: fuSayItems('original chips 54 grams').map((it) => it.fd ? it.fd.n + '@' + Math.round(it.fd.per.g * it.ent.sm * it.ent.q) : 'NONE').join() }; });
        ok('added, it is logged to the meal and kept as a food of yours with its brand, so saying it next time finds it on the phone', kept.n === st0.n + 1 && kept.name === 'Original chips' && kept.br === 'Smiths' && kept.meal === 'd' && kept.mine && kept.said === 'Original chips@54', kept);
        /* leaving while it listens stops the microphone, and a late answer fills nothing */
        await page.evaluate(() => { const d = fuDayW(tk()); d.e.pop(); S.mine = S.mine.filter((f) => f.n !== 'Original chips'); S.recent = S.recent.filter((f) => f.n !== 'Original chips'); fuSave(); fuCloseAll(); fuRender(); }); await settle(page);
        await page.evaluate(() => { window.__stops = 0; fuOwnSheet('d', tk(), '', {}); }); await settle(page);
        await page.click('#fuOwnSay'); await page.waitForTimeout(200);
        const eL = errors.length;
        await page.evaluate(() => { window.__late = window.__res; fuCloseAll(); }); await settle(page);
        await page.evaluate(() => { if (window.__late) window.__late({ text: 'late words 100 calories' }); window.__ls.forEach((h) => h.f({ text: 'late' })); }); await page.waitForTimeout(300);
        const gone = await page.evaluate(() => ({ stops: window.__stops, sheets: document.querySelectorAll('.fu-sheet').length, ls: window.__ls.length }));
        ok('leaving the page while it listens stops the microphone, and a late answer opens and breaks nothing', gone.stops >= 1 && gone.sheets === 0 && gone.ls === 0 && errors.length === eL, { gone, errs: errors.slice(eL) });
      }
      /* NO MICROPHONE ON THE MAIN SCREEN, THE MEAL SAID, REMOVING BY VOICE, and a food nothing has
         said off its packet. Asked for as making tap to talk as easy and as understanding as it
         can be */
      {
        await page.evaluate(() => { window.__mode = 'text'; window.__stops = 0; window.__said = ''; S.off = true; fuCloseAll(); fuDay = tk(); fuRender(); }); await settle(page);
        const dock = await page.evaluate(() => { const k = [...document.querySelectorAll('.fu-bar button')].filter((e) => e.getClientRects().length); return { ids: k.map((e) => e.id || e.dataset.v).join(), can: fuSayCan(), tabs: k.map((b) => [Math.round(b.getBoundingClientRect().width), b.scrollWidth <= b.clientWidth + 1]), sw: document.documentElement.scrollWidth }; });
        ok('in the app too the bar has its tabs and the plus and no microphone, and no tab is cut', dock.can && dock.ids === 'today,cal,fuBarAdd,prog,fr,you' && dock.tabs.every((t) => t[0] >= 44 && t[1]) && dock.sw <= 390, dock);
        await page.evaluate(() => { fuAddSheet(fuMealNow(), tk(), { hear: true }); }); await page.waitForTimeout(800);
        const one = await page.evaluate(() => ({ sheet: [...document.querySelectorAll('.fu-sheet')].map((x) => x.id).join(), mic: document.getElementById('fuMic') ? document.getElementById('fuMic').getAttribute('aria-pressed') : null, hears: window.__hears.length }));
        ok('opened to listen, the add page is up with its microphone on', one.sheet === 'fuAdd' && one.mic === 'true' && one.hears >= 1, one);
        /* the second tap of a double tap on Try again came 120 ms after the first, while the page was up and not yet listening, and landed on a food in the list */
        {
          await page.evaluate(() => { fuCloseAll(); }); await settle(page);
          const h0 = await page.evaluate(() => window.__hears.length);
          const at0 = await page.evaluate(() => { fuAddSheet(fuMealNow(), tk(), { hear: true }); const body = document.getElementById('fuAddBody'), res = document.getElementById('fuRes'); const o = { hear: !!body && body.classList.contains('is-hear'), res: res ? getComputedStyle(res).pointerEvents : 'none?', tiles: body && body.querySelector('.fu-tiles') ? getComputedStyle(body.querySelector('.fu-tiles')).pointerEvents : '' }; return o; });
          await page.waitForTimeout(800);
          const two = await page.evaluate((h) => ({ sheets: [...document.querySelectorAll('.fu-sheet')].map((x) => x.id).join(), hears: window.__hears.length - h, ls: window.__ls.length, mic: document.getElementById('fuMic') ? document.getElementById('fuMic').getAttribute('aria-pressed') : null }), h0);
          ok('opened to listen, the list and the tiles under it are out of reach from the first frame: one page, listening once', at0.hear && at0.res === 'none' && at0.tiles === 'none' && two.sheets === 'fuAdd' && two.hears === 1 && two.ls === 1 && two.mic === 'true', { at0, two });
          await page.evaluate(() => fuCloseAll()); await settle(page);
          const nA = await page.evaluate(() => fuDayOf(tk()).e.length);
          await page.evaluate(() => { fuSaySheet('l', tk(), 'a banana and two eggs', {}); }); await settle(page);
          await page.evaluate(() => { const g = document.getElementById('fuSayGo'); if (g) { g.click(); g.click(); } }); await settle(page);
          const nB = await page.evaluate(() => fuDayOf(tk()).e.length);
          if (await page.locator('#fuToast button').count()) { await page.click('#fuToast button'); await settle(page); }
          const nC = await page.evaluate(() => fuDayOf(tk()).e.length);
          ok('Log pressed twice logs once, and its Undo takes back all of it', nB === nA + 2 && nC === nA, { nA, nB, nC });
          await page.evaluate((n) => { const d = fuDayW(tk()); d.e.length = Math.min(d.e.length, n); fuSave(); fuCloseAll(); fuRender(); }, nA); await settle(page);
          await page.evaluate(() => { const d = fuDayW(tk()); d.e.push({ id: 'dbl', m: 'b', t: Date.now(), fd: fuSayFind('banana')[0], sn: '100 g', sm: 1, q: 1 }); fuSave(); fuSayRmSheet('b', tk(), 'remove the banana', {}); }); await settle(page);
          const hadDbl = await page.evaluate(() => [...document.querySelectorAll('#fuRmList .fu-saytick')].length);
          await page.evaluate(() => { const g = document.getElementById('fuRmGo'); if (g) { g.click(); g.click(); } }); await settle(page);
          const rB = await page.evaluate(() => fuDayOf(tk()).e.filter((x) => x.id === 'dbl').length);
          if (await page.locator('#fuToast button').count()) { await page.click('#fuToast button'); await settle(page); }
          const rC = await page.evaluate(() => fuDayOf(tk()).e.filter((x) => x.id === 'dbl').length);
          ok('Remove pressed twice removes once, and its Undo still puts the food back', hadDbl === 1 && rB === 0 && rC === 1, { hadDbl, rB, rC });
          await page.evaluate(() => { const d = fuDayW(tk()); d.e = d.e.filter((x) => x.id !== 'dbl'); fuSave(); fuCloseAll(); fuRender(); }); await settle(page);
          await page.evaluate(() => { fuAddSheet(fuMealNow(), tk(), { hear: true }); }); await page.waitForTimeout(800);
        }
        const meals = await page.evaluate(() => ['two eggs for breakfast', 'add a banana to my snacks', 'chicken 200 grams', 'Lunch chicken and rice', 'had a protein bar as a snack', 'toast with dinner'].map((t) => fuSayMeal(t) + ':' + fuSayParse(t).map((x) => x.w).join('+')));
        ok('a meal said is the meal it goes to, and its words are no part of the food', JSON.stringify(meals) === JSON.stringify(['b:eggs', 's:banana', ':chicken', 'l:chicken+rice', 's:protein bar', 'd:toast']), meals);
        const n0 = await page.evaluate(() => fuDayOf(tk()).e.length);
        await page.evaluate(() => { window.__said = 'a banana for breakfast'; window.__ls.forEach((h) => h.f({ text: window.__said })); }); await page.waitForTimeout(150);
        await page.click('#fuMic'); await page.waitForTimeout(1400);
        const tb = await page.evaluate(() => ({ sheet: [...document.querySelectorAll('.fu-sheet')].map((x) => x.id).join(), title: document.querySelector('#fuSay .fu-sh-hd') ? document.querySelector('#fuSay .fu-sh-hd').textContent.trim() : '', go: document.getElementById('fuSayGo') ? document.getElementById('fuSayGo').getAttribute('aria-label') : '' }));
        if (tb.sheet === 'fuSay') { await page.click('#fuSayGo'); await settle(page); }
        const lgd = await page.evaluate(() => { const e = fuDayOf(tk()).e, x = e[e.length - 1]; return { n: e.length, name: x ? x.fd.n : '', m: x ? x.m : '' }; });
        ok('said from the main screen with its meal, it is listed for that meal and logged there, whatever the clock says', tb.sheet === 'fuSay' && /breakfast/i.test(tb.title) && / to breakfast, /.test(tb.go) && lgd.n === n0 + 1 && lgd.name === 'Banana' && lgd.m === 'b', { tb, lgd });
        /* REMOVING BY VOICE */
        const rmP = await page.evaluate(() => { const d = fuDayW(tk()), t0 = Date.now();
          d.e.push({ id: 'rm1', m: 'l', t: t0 + 50, fd: fuCleanFood({ id: 'rmc', n: 'Chicken breast, grilled', per: { g: 100, p: 31, c: 0, f: 4 }, sv: [{ n: '100 g', m: 1 }], src: 'mine' }), sn: '100 g', sm: 1, q: 2 });
          d.e.push({ id: 'rm2', m: 'd', t: t0 + 60, fd: fuCleanFood({ id: 'rmq', n: 'Quick add', per: { g: 0, p: 0, c: 0, f: 0, k: 5000 }, sv: [{ n: '1 serving', m: 1 }], src: 'mine' }), sn: '1 serving', sm: 1, q: 1 });
          d.e.push({ id: 'rm3', m: 'd', t: t0 + 70, fd: fuCleanFood({ id: 'rmd', n: 'Chicken thigh fillets', br: 'Coles', per: { g: 100, p: 19, c: 0, f: 9 }, sv: [{ n: '100 g', m: 1 }], src: 'mine' }), sn: '100 g', sm: 1, q: 1 });
          fuSave(); fuRender();
          const it = (t, m) => { const r = fuSayRmItems(t, m || 'd', tk()); return r === null ? 'null' : r.map((x) => x.said + '>' + (x.x ? x.x.id : 'NONE')).join(' | '); };
          return [it('remove the banana'), it('delete the chicken from lunch'), it('remove the chicken'), it('take off the 5000 calories'), it('undo that'), it('remove the pizza and the banana'), it('banana 120 grams'), it('I had chicken'), it('Remove the last one.')]; });
        ok('a sentence that opens on remove, delete or undo finds what is in the day: by its name, in the meal named or this meal first, a quick add by its calories, and the last thing logged for "that"; what is not there is said to be not there, and a sentence that adds is not one',
          /^banana>/.test(rmP[0]) && !/NONE/.test(rmP[0]) && rmP[1] === 'chicken>rm1' && rmP[2] === 'chicken>rm3' && /^5,000 kcal>rm2$/.test(rmP[3]) && rmP[4] === 'the last one>rm3' && /^pizza>NONE \| banana>/.test(rmP[5]) && rmP[6] === 'null' && rmP[7] === 'null' && rmP[8] === 'the last one>rm3', rmP);
        /* ALL OF IT, AND THE LAST FEW: "remove everything" is every entry of the day, "clear dinner" every one of that meal, "the last two" the newest two, and "all the chicken" is the chicken */
        const rmA = await page.evaluate(() => { const it = (t, m) => { const r = fuSayRmItems(t, m || 'b', tk()); return r === null ? 'null' : r.map((x) => (x.x ? x.x.id : 'NONE') + (x.on ? '+' : '-')).sort().join(); }, all = fuDayOf(tk()).e.map((x) => x.id + '+').sort().join();
          return { all, a: [it('remove everything'), it('Clear today.'), it('delete it all')], din: [it('clear dinner'), it('remove everything from dinner'), it('remove my dinner')], last: [it('remove the last two'), it('undo the last 2 things')], one: [it('remove all the chicken', 'd'), it('remove that')], none: it('clear supper', 'b') === it('clear dinner', 'b'), empty: it('clear snacks') }; });
        ok('"remove everything" lists every entry of the day and "clear dinner" every one of that meal, each ticked to be kept or not; "the last two" are the newest two; "all the chicken" is one chicken and "remove that" still the last thing; a meal with nothing in it says so',
          rmA.all.split(',').length >= 3 && rmA.a.every((x) => x === rmA.all) && rmA.din.every((x) => x === 'rm2+,rm3+') && rmA.last.every((x) => x === 'rm2+,rm3+') && rmA.one[0] === 'rm3+' && rmA.one[1] === 'rm3+' && rmA.none && rmA.empty === 'NONE-', rmA);
        {
          const e0r = await page.evaluate(() => fuDayOf(tk()).e.map((x) => x.id).join());
          await page.evaluate(() => { fuCloseAll(); fuSayRmSheet('b', tk(), 'clear dinner', {}); }); await settle(page);
          const al = await page.evaluate(() => ({ rows: [...document.querySelectorAll('#fuRmList .fu-frw')].map((r) => r.textContent), go: document.getElementById('fuRmGo') ? document.getElementById('fuRmGo').textContent : '', ids: fuDayOf(tk()).e.map((x) => x.id).join() }));
          if (/^Remove 2 foods/.test(al.go)) { await page.click('#fuRmGo'); await settle(page); }
          const al1 = await page.evaluate(() => fuDayOf(tk()).e.map((x) => x.id).join());
          if (await page.locator('#fuToast button').count()) { await page.click('#fuToast button'); await settle(page); }
          const al2 = await page.evaluate(() => fuDayOf(tk()).e.map((x) => x.id).join());
          ok('said, a whole meal is shown first with nothing taken off; one press removes those two and no other, and Undo puts them back', al.rows.length === 2 && /^Remove 2 foods/.test(al.go) && al.ids === e0r && al1 === e0r.split(',').filter((x) => x !== 'rm2' && x !== 'rm3').join() && al2 === e0r, { al, al1, al2, e0r });
          await page.evaluate(() => fuCloseAll()); await settle(page);
        }
        const r0 = await page.evaluate(() => fuDayOf(tk()).e.map((x) => x.id).join());
        await page.evaluate(() => { fuAddSheet(fuMealNow(), tk(), { hear: true }); }); await page.waitForTimeout(700);
        await page.evaluate(() => { window.__said = 'Remove the 5000 calories and the pizza'; window.__ls.forEach((h) => h.f({ text: window.__said })); }); await page.waitForTimeout(150);
        await page.click('#fuMic'); await page.waitForTimeout(1400);
        const rs = await page.evaluate(() => ({ sheet: [...document.querySelectorAll('.fu-sheet')].map((x) => x.id).join(), rows: [...document.querySelectorAll('#fuRmList .fu-frw')].map((r) => r.className.replace('fu-frw', '').trim() + ':' + r.textContent), go: document.getElementById('fuRmGo') ? document.getElementById('fuRmGo').textContent : '', ids: fuDayOf(tk()).e.map((x) => x.id).join() }));
        ok('said to the microphone, it is shown before anything goes: the quick add ticked, the pizza not in today\'s log, a button that says what it removes, and the day untouched', rs.sheet === 'fuSayRm' && rs.rows.length === 2 && /^:Quick addDinner5,000$/.test(rs.rows[0]) && /^is-none:PizzaNot in today/.test(rs.rows[1]) && /^Remove 1 food \u00b7 5,000 kcal$/.test(rs.go) && rs.ids === r0, rs);
        const rl = await page.evaluate(() => { const b = document.querySelector('#fuRmList .fu-saytick.is-done'); return b ? { o: getComputedStyle(b, '::after').opacity, tl: fuRgb(getComputedStyle(b).getPropertyValue('--tl').trim()).map((v) => Math.round(v * 255)), ball: document.querySelectorAll('#fuRmSaid canvas').length } : null; }); ok('the page that takes away is the same page with a red light behind its ticks', !!rl && rl.o === '1' && rl.tl[0] > 200 && rl.tl[1] < 70 && rl.tl[2] < 70 && rl.ball === 1, rl);
        if (rs.sheet === 'fuSayRm') { await page.click('#fuRmGo'); await settle(page); }
        const r1 = await page.evaluate(() => ({ ids: fuDayOf(tk()).e.map((x) => x.id).join(), sheets: document.querySelectorAll('.fu-sheet').length, toast: document.getElementById('fuToast') ? document.getElementById('fuToast').textContent : '' }));
        await page.click('#fuToast button'); await settle(page);
        const r2 = await page.evaluate(() => fuDayOf(tk()).e.map((x) => x.id).join());
        ok('one press removes that entry and no other, and Undo puts it back where it was', r1.ids === r0.split(',').filter((x) => x !== 'rm2').join() && /Removed Quick add/.test(r1.toast) && r2 === r0, { r0, r1, r2 });
        await page.evaluate((n) => { const d = fuDayW(tk()); d.e = d.e.filter((x) => !/^rm\d$/.test(x.id)); if (d.e.length > n) d.e.pop(); fuSave(); fuCloseAll(); fuRender(); }, n0); await settle(page);
        /* ON ENTER MACROS THE SAME WORDS EMPTY A BOX */
        const clr = await page.evaluate(() => ['remove calories', 'Remove the protein.', 'delete carbs and fat', 'clear the macros', 'remove all', 'remove that', 'remove the brand', 'remove pizza', 'chicken 200 grams'].map((t) => { const r = fuSayClear(t); return r === null ? 'null' : r.join('') || '-'; }));
        ok('on Enter macros remove names the boxes to empty: the calories, any macro, the macros, the brand, or all of them; a thing that is no box is none, and a sentence that is no removal is not one', JSON.stringify(clr) === JSON.stringify(['e', 'p', 'cf', 'pcf', 'nbrepcfw', 'nbrepcfw', 'br', '-', 'null']), clr);
        await page.evaluate(() => fuOwnSheet('d', tk(), '', {})); await settle(page);
        const boxes = () => page.evaluate(() => ['fuOwnN', 'fuOwnBr', 'fuOwnE', 'fuOwnp', 'fuOwnc', 'fuOwnf', 'fuOwnW'].map((i) => document.getElementById(i).value).join('|'));
        const sayIt = async (t) => { await page.click('#fuOwnSay'); await page.waitForTimeout(200); await page.evaluate((x) => { window.__said = x; }, t); await page.click('#fuOwnSay'); await page.waitForTimeout(700); };
        await sayIt('Original chips by Smiths 148 calories 2 protein 14 carbs 9 fat 27 grams');
        const c0 = await boxes(); await sayIt('remove calories'); const c1 = await boxes();
        await page.click('#fuToast button'); await page.waitForTimeout(300); const c2 = await boxes();
        await sayIt('remove protein and fat'); const c3 = await boxes();
        await sayIt('remove pizza'); const c4 = await boxes(), c4t = await page.evaluate(() => document.getElementById('fuToast').textContent);
        await sayIt('remove all'); const c5 = await boxes();
        ok('said there, "remove calories" empties the energy and nothing else and Undo puts it back; two macros named are those two; a thing that is no box changes nothing and says what can be said; and "remove all" empties every box',
          c0 === 'Original chips|Smiths|148|2|14|9|27' && c1 === 'Original chips|Smiths||2|14|9|27' && c2 === c0 && c3 === 'Original chips|Smiths|148||14||27' && c4 === c3 && /Say which to remove/.test(c4t) && c5 === '||||||', { c0, c1, c2, c3, c4, c4t, c5 });
        await sayIt('Zzqq crisps 148 calories 2 protein 14 carbs 9 fat'); const t0 = await boxes();
        await sayIt('take the fat off'); const t1 = await boxes();
        await sayIt('remove all');
        ok('said there, "take the fat off" empties the fat and is not typed into the name', t0 === 'Zzqq crisps||148|2|14|9|' && t1 === 'Zzqq crisps||148|2|14||', { t0, t1 });
        /* the calories off the back and a name are enough */
        await sayIt('Rice crackers 96 calories');
        const eo = await boxes(), d1 = await page.evaluate(() => fuDayOf(tk()).e.length);
        await page.click('#fuOwnGo'); await settle(page);
        const eo2 = await page.evaluate(() => { const e = fuDayOf(tk()).e, x = e[e.length - 1]; return { n: e.length, name: x ? x.fd.n : '', k: x ? Math.round(fuEntMac(x).k) : 0, p: x ? x.fd.per.p : null, sheets: document.querySelectorAll('.fu-sheet').length }; });
        ok('a name and its calories are enough to add a food: no macro has to be made up', eo === 'Rice crackers||96||||' && eo2.n === d1 + 1 && eo2.name === 'Rice crackers' && eo2.k === 96 && eo2.p === 0, { eo, eo2 });
        await page.evaluate((n) => { const d = fuDayW(tk()); if (d.e.length > n) d.e.pop(); S.mine = S.mine.filter((f) => f.n !== 'Rice crackers'); S.recent = S.recent.filter((f) => f.n !== 'Rice crackers'); fuSave(); fuCloseAll(); fuRender(); }, d1); await settle(page);
        await page.evaluate(() => fuOwnSheet('d', tk(), '', {})); await settle(page);
        await page.click('#fuOwnGo'); await page.waitForTimeout(300);
        const emp = await page.evaluate(() => ({ t: document.getElementById('fuToast').textContent, open: !!document.getElementById('fuOwn') }));
        ok('with neither calories nor a macro there is nothing to add, and it says so', /Type the calories, or at least one/.test(emp.t) && emp.open, emp);
        /* A FOOD NOTHING HAS IS SAID OFF ITS PACKET, from its own row */
        await page.evaluate(() => { S.off = false; fuSave(); fuCloseAll(); }); await settle(page);
        await page.evaluate(() => fuSaySheet('l', tk(), 'zzqq bar 50 grams', {})); await settle(page);
        const nr = await page.evaluate(() => { const r = document.querySelector('#fuSayList .fu-frw'), b = [...r.querySelectorAll('button')]; return { t: r.textContent, b: b.map((x) => x.className.replace('fu-plus ', '')).join(), name: r.querySelector('.fu-saysay') ? r.querySelector('.fu-saysay').getAttribute('aria-label') : '', w: r.querySelector('.fu-saysay') ? Math.round(r.querySelector('.fu-saysay').getBoundingClientRect().width) : 0, own: (() => { const m = r.querySelector('.fu-saysay'); if (!m) return 0; const q = m.getBoundingClientRect(), e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return e && m.contains(e) ? 1 : 0; })() }; });
        ok('a food no list has carries a microphone on its row beside the search, named for what it does', /^Zzqq bar/.test(nr.t) && nr.b === 'fu-row,fu-saysay,fu-sayfind' && /^Say the calories and macros of zzqq bar$/.test(nr.name) && nr.w >= 34 && nr.own === 1, nr);
        await page.evaluate(() => { window.__said = '210 calories 20 protein 15 carbs 7 fat 60 grams'; });
        if (nr.name) { await page.click('#fuSayList .fu-saysay'); await page.waitForTimeout(1200); }
        const ow = await page.evaluate(() => ({ sheet: [...document.querySelectorAll('.fu-sheet')].map((x) => x.id).join(), n: document.getElementById('fuOwnN') ? document.getElementById('fuOwnN').value : null, on: document.getElementById('fuOwnSay') ? document.getElementById('fuOwnSay').getAttribute('aria-pressed') : null, go: document.getElementById('fuOwnGo') ? document.getElementById('fuOwnGo').textContent : '' }));
        ok('pressed, Enter macros opens with the name already in, listening without a second press', ow.sheet === 'fuOwn' && ow.n === 'Zzqq bar' && ow.on === 'true' && /Add to list/.test(ow.go), ow);
        if (ow.on === 'true') { await page.click('#fuOwnSay'); await page.waitForTimeout(800); await page.click('#fuOwnGo'); await settle(page); await page.waitForTimeout(300); }
        const bk = await page.evaluate(() => ({ sheet: [...document.querySelectorAll('.fu-sheet')].map((x) => x.id).join(), rows: [...document.querySelectorAll('#fuSayList .fu-frw')].map((r) => r.className.replace('fu-frw', '').trim() + ':' + r.textContent), go: document.getElementById('fuSayGo') ? document.getElementById('fuSayGo').textContent : '' }));
        ok('what is said there comes back as that row at the amount said: 50 g of a food that is 210 in 60 g, ticked and ready to log', bk.sheet === 'fuSay' && bk.rows.length === 1 && /^:Zzqq bar50 g/.test(bk.rows[0]) && /175$/.test(bk.rows[0]) && /^Log 1 food \u00b7 175 kcal$/.test(bk.go), bk);
        await page.evaluate(() => { S.off = true; S.mine = S.mine.filter((f) => f.n !== 'Zzqq bar'); S.recent = S.recent.filter((f) => f.n !== 'Zzqq bar'); fuSave(); fuCloseAll(); fuRender(); }); await settle(page);
      }
      /* THE AI, FOR A SENTENCE THE RULES COULD NOT READ. Asked for as a fallback: only once it
         is allowed, only the words, never a figure of its own, and the rules' reading stands
         whenever it is slow, spent, unreachable or no better */
      {
        const AI_URL = WORKER + '/v1/ai/food';
        let reply = null, status = 200, wait = 250; const bodies = [];
        const food = (name, o) => Object.assign({ name, brand: '', grams: 0, count: 0, unit: '', kcal: 0, protein: 0, carbs: 0, fat: 0 }, o || {});
        await page.route(AI_URL, async (r) => { bodies.push(r.request().postData()); await new Promise((z) => setTimeout(z, wait)); try { await r.fulfill({ status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(status === 200 ? { f: reply } : { error: status === 429 ? 'day' : 'busy' }) }); } catch (e) {} });
        const rd = () => page.evaluate(() => ({ sheet: [...document.querySelectorAll('.fu-sheet')].map((x) => x.id).join(), rows: [...document.querySelectorAll('#fuSayList .fu-frw')].map((r) => r.className.replace('fu-frw', '').trim() + ':' + r.textContent), ai: document.getElementById('fuSayAi') && !document.getElementById('fuSayAi').hidden ? document.getElementById('fuSayAi').textContent : '', btn: !!document.getElementById('fuSayAiGo'), go: document.getElementById('fuSayGo') ? document.getElementById('fuSayGo').textContent : '' }));
        const open = async (t, m) => { await page.evaluate(() => fuCloseAll()); await settle(page); await page.evaluate(([x, y]) => { fuSaySheet(y || 'b', tk(), x, {}); }, [t, m]); await page.waitForTimeout(150); };
        const landed = () => page.waitForFunction(() => { const n = document.getElementById('fuSayAiNote'); return !n || !/^Asking/.test(n.textContent); }, null, { timeout: 6000 }).catch(() => {});
        const T = 'had a couple of weeties with a splash of milk about 200 mil and a nana';
        await page.evaluate(() => { S.off = false; S.ai = false; fuSave(); });
        reply = { act: 'add', meal: '', foods: [food('wheat biscuits', { count: 2 }), food('milk', { grams: 200 }), food('banana', { count: 1 })] };
        await open(T); await page.waitForTimeout(500);
        const a0 = await rd();
        ok('until it is allowed nothing is sent: a sentence the rules could not place offers the AI as one line under the list', a0.rows.length === 3 && /^is-none:/.test(a0.rows[0]) && /^is-none:/.test(a0.rows[2]) && a0.btn && /Have an AI read this/.test(a0.ai) && bodies.length === 0, { a0, bodies });
        await page.click('#fuSayAiGo'); await settle(page);
        const ask = await page.evaluate(() => { const q = document.getElementById('fuAiAsk'); return q ? { t: q.textContent, link: !!q.querySelector('a[href*="privacy"]'), b: [...q.querySelectorAll('.fu-btn')].map((x) => x.textContent).join() } : null; });
        ok('the press is where it is asked, in two short lines: your words go to an AI, only the words, and they are not kept, with the policy one press away', !!ask && /Your words are sent to an AI/.test(ask.t) && /Only the words/.test(ask.t) && /aren\u2019t kept/.test(ask.t) && ask.t.length < 190 && ask.link && ask.b === 'Not now,Allow' && bodies.length === 0, ask);
        await page.click('#fuAiNo'); await settle(page);
        const no = await page.evaluate(() => ({ ai: S.ai, sheet: [...document.querySelectorAll('.fu-sheet')].map((x) => x.id).join() }));
        ok('Not now sends nothing and allows nothing, and the list is still there', no.ai === false && no.sheet === 'fuSay' && bodies.length === 0, { no, bodies });
        await page.click('#fuSayAiGo'); await settle(page); await page.click('#fuAiYes'); await page.waitForTimeout(120);
        const a1 = await rd(); await landed(); await page.waitForTimeout(150); const a2 = await rd();
        ok('allowed, the rules\' list stays up while it asks, then the AI\'s reading takes its place: three foods found on this phone at the amounts said, with this phone\'s figures and a line saying who read it',
          /Asking the AI/.test(a1.ai) && a1.rows.length === 3 && a2.rows.length === 3 && /^:Wholegrain wheat biscuits/.test(a2.rows[0]) && /^:Milk, full cream200 g/.test(a2.rows[1]) && /^:Banana/.test(a2.rows[2]) && /^Read by the AI/.test(a2.ai) && /^Log 3 foods/.test(a2.go) && !a2.btn, { a1, a2 });
        ok('what was sent is the words on the screen and nothing else', bodies.length === 1 && bodies[0] === JSON.stringify({ t: T }) && await page.evaluate(() => S.ai === true), bodies);
        /* allowed, it is asked without a press, and never for a sentence the rules read whole */
        bodies.length = 0; await open('banana 120 grams'); await page.waitForTimeout(500);
        const whole = await rd();
        ok('a sentence the rules read whole asks the AI nothing', whole.rows.length === 1 && /^:Banana/.test(whole.rows[0]) && whole.ai === '' && bodies.length === 0, { whole, bodies });
        await open(T); await landed(); await page.waitForTimeout(150);
        ok('and one they could not is asked by itself from then on', bodies.length === 1 && /^Read by the AI/.test((await rd()).ai), bodies);
        /* no better, spent, unreachable, nothing found: the rules stand and the line says which */
        reply = { act: 'add', meal: '', foods: [food('zzqq')] }; bodies.length = 0;
        await open('banana and zzqq'); await landed(); await page.waitForTimeout(150); const same = await rd();
        ok('a reading that places no more than the rules did leaves the rules\' list as it was', same.rows.length === 2 && /^:Banana/.test(same.rows[0]) && /^is-none:Zzqq/.test(same.rows[1]) && /same way/.test(same.ai), same);
        /* the two refusals are lines in the console, which this file counts: they are the ones asked for here */
        const eA = errors.length;
        status = 429; await open('zzqq and a nana'); await landed(); await page.waitForTimeout(150); const spent = await rd();
        status = 502; await open('zzqq and a nana'); await landed(); await page.waitForTimeout(150); const down = await rd();
        for (let i = errors.length - 1; i >= eA; i--) if (/status of (429|502)/.test(errors[i])) errors.splice(i, 1);
        status = 200; reply = { act: 'none', meal: '', foods: [] }; await open('zzqq and a nana'); await landed(); await page.waitForTimeout(150); const none = await rd();
        ok('past its free day, unreachable, or finding no food, it says which and the rules\' list stands', /free goes for today/.test(spent.ai) && spent.rows.length === 2 && /could not be reached/.test(down.ai) && down.rows.length === 2 && /found no food/.test(none.ai) && none.rows.length === 2, { spent, down, none });
        /* a list changed by hand is not replaced under the hand */
        wait = 900; reply = { act: 'add', meal: '', foods: [food('banana', { count: 1 })] };
        await open('banana and zzqq'); await page.waitForTimeout(150);
        await page.click('#fuSayList .fu-saytick'); await landed(); await page.waitForTimeout(200); const hand = await rd();
        wait = 250;
        ok('a list you have already changed is left as you changed it', hand.rows.length === 2 && /^is-out:Banana/.test(hand.rows[0]) && /^is-none:Zzqq/.test(hand.rows[1]), hand);
        /* a food said with its calories is that food, with the figures said and no others */
        reply = { act: 'add', meal: '', foods: [food('zzqq pie', { brand: 'Corner Bakery', kcal: 450, protein: 18, carbs: 40, fat: 24 })] };
        const d0 = await page.evaluate(() => ({ n: fuDayOf(tk()).e.length, mine: S.mine.length }));
        await open('zzqq and a zzqq pie from the corner bakery 450 calories 18 protein 40 carbs 24 fat', 'l'); await landed(); await page.waitForTimeout(150); const nf = await rd();
        if (/^Log 1 food/.test(nf.go)) { await page.click('#fuSayGo'); await settle(page); }
        const nf2 = await page.evaluate(() => { const e = fuDayOf(tk()).e, x = e[e.length - 1], m = S.mine.filter((f) => f.n === 'Zzqq pie')[0]; return { n: e.length, name: x ? x.fd.n : '', br: x ? x.fd.br : '', k: x ? Math.round(fuEntMac(x).k) : 0, p: x ? Math.round(fuEntMac(x).p) : 0, meal: x ? x.m : '', mine: !!m }; });
        ok('a food the AI read with its calories is a new food of yours with exactly the figures said, logged to the meal and kept', nf.rows.length === 1 && /^:Zzqq pieNew food \u00b7 Corner Bakery/.test(nf.rows[0]) && /450$/.test(nf.rows[0]) && nf2.n === d0.n + 1 && nf2.name === 'Zzqq pie' && nf2.br === 'Corner Bakery' && nf2.k === 450 && nf2.p === 18 && nf2.meal === 'l' && nf2.mine, { nf, nf2 });
        await page.evaluate((n) => { const d = fuDayW(tk()); if (d.e.length > n) d.e.pop(); S.mine = S.mine.filter((f) => f.n !== 'Zzqq pie'); S.recent = S.recent.filter((f) => f.n !== 'Zzqq pie'); fuSave(); fuCloseAll(); fuRender(); }, d0.n); await settle(page);
        /* it says they were taking something off: that is the other page */
        await page.evaluate(() => { const d = fuDayW(tk()); d.e.push({ id: 'aib', m: 'b', t: Date.now(), fd: fuBaseFood(BASE.filter((x) => x[0] === 'Banana' || x.n === 'Banana')[0] || BASE[1]), sn: '100 g', sm: 1, q: 1 }); fuSave(); fuRender(); });
        const bn = await page.evaluate(() => fuDayOf(tk()).e.filter((x) => x.id === 'aib')[0].fd.n);
        reply = { act: 'remove', meal: '', foods: [food(bn.toLowerCase())] };
        await open('actually zzqq I never had that ' + bn.toLowerCase().split(',')[0] + ' zzqq'); await landed(); await settle(page); await page.waitForTimeout(300);
        const rmv = await page.evaluate(() => ({ sheet: [...document.querySelectorAll('.fu-sheet')].map((x) => x.id).join(), rows: [...document.querySelectorAll('#fuRmList .fu-frw')].map((r) => r.textContent), ids: fuDayOf(tk()).e.map((x) => x.id).join() }));
        ok('read as a removal, it opens the page that removes, with that entry found and nothing taken off yet', rmv.sheet === 'fuSayRm' && rmv.rows.length === 1 && rmv.rows[0].indexOf(bn) === 0 && /aib/.test(rmv.ids), rmv);
        await page.evaluate(() => { const d = fuDayW(tk()); d.e = d.e.filter((x) => x.id !== 'aib'); fuSave(); fuCloseAll(); fuRender(); }); await settle(page);
        /* a figure it made up is not taken, through the page as well */
        reply = { act: 'add', meal: '', foods: [food('zzqq pie', { count: 1, kcal: 450, protein: 20, carbs: 40, fat: 22 }), food('banana', { count: 1 })] };
        await open('a zzqq pie and a nana'); await landed(); await page.waitForTimeout(200); const inv = await rd();
        ok('a calorie figure nobody said does not make a food: the row is still one to look up', inv.rows.length === 2 && /^is-none:Zzqq pie/.test(inv.rows[0]) && /^:Banana/.test(inv.rows[1]) && !/New food/.test(inv.rows.join()) && !/450/.test(inv.rows.join()), inv);
        /* it left out a food you said: the line says how many it read and how many were heard */
        reply = { act: 'add', meal: '', foods: [food('banana', { count: 1 })] };
        await open('zzqq and yyxx and a nana'); await landed(); await page.waitForTimeout(200); const less = await rd();
        ok('R8: where the AI read fewer foods than were heard, the line says both numbers', less.rows.length === 1 && /as 1 food, where Solva Food heard 3/.test(less.ai), less);
        /* a reply that cannot be read never leaves the line on Asking */
        await page.unroute(AI_URL);
        await page.route(AI_URL, async (r) => { bodies.push(r.request().postData()); try { await r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"f":{"act":"add","meal":"","foods":[null,{"name":"banana","count":1}]}}' }); } catch (e) {} });
        await open('zzqq and a nana'); await page.waitForTimeout(900); const bad = await rd();
        ok('a reply with something in it that is no food is read for the rest, and the line does not stay on Asking', !/Asking/.test(bad.ai) && bad.ai.length > 0 && bad.rows.length >= 1, bad);
        await page.unroute(AI_URL);
        await page.route(AI_URL, async (r) => { bodies.push(r.request().postData()); await new Promise((z) => setTimeout(z, wait)); try { await r.fulfill({ status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(status === 200 ? { f: reply } : { error: status === 429 ? 'day' : 'busy' }) }); } catch (e) {} });
        /* an answer that lands while a row is open: kept, never applied under your hand, never asked twice */
        wait = 700; bodies.length = 0; reply = { act: 'add', meal: '', foods: [food('rice', { grams: 150 }), food('banana', { count: 1 })] };
        await open('rice 150 grams and a nana'); await page.waitForTimeout(100);
        let heldA = null, heldB = null;
        if (await page.$('#fuSayList .fu-frw:not(.is-none) .fu-row')) {
          await page.click('#fuSayList .fu-frw:not(.is-none) .fu-row'); await page.waitForTimeout(1200);
          if (await page.$('#fuQty')) { await page.fill('#fuQty', '222'); await page.click('#fuFoodGo'); await page.waitForTimeout(900); heldA = await rd(); }
        }
        ok('an amount chosen while the AI was out is kept when its answer lands: the list is yours, and it was asked once', !!heldA && heldA.sheet === 'fuSay' && /^:White rice, cooked222 g/.test(heldA.rows[0] || '') && bodies.length === 1, { heldA, n: bodies.length });
        bodies.length = 0; await open('rice 150 grams and a nana'); await page.waitForTimeout(100);
        if (await page.$('#fuSayList .fu-frw:not(.is-none) .fu-row')) {
          await page.click('#fuSayList .fu-frw:not(.is-none) .fu-row'); await page.waitForTimeout(1200);
          await page.evaluate(() => { const s = stack[stack.length - 1]; if (s && s.back) s.back(); }); await page.waitForTimeout(1000); heldB = await rd();
        }
        ok('and coming back with nothing changed, the answer kept is read then, with no second ask', !!heldB && heldB.sheet === 'fuSay' && heldB.rows.length === 2 && /^:Banana/.test(heldB.rows[1]) && /Read by the AI/.test(heldB.ai) && bodies.length === 1, { heldB, n: bodies.length });
        wait = 250;
        /* Settings: allowed or off, in the app */
        await page.evaluate(() => { fuCloseAll(); }); await settle(page);
        await page.evaluate(() => fuYouSheet('Settings', 'fuYouSet', fuYouSet, null, true)); await settle(page);
        const swAt = () => page.evaluate(() => { const r = document.getElementById('fuSetAi'); return r ? { said: r.getAttribute('aria-label'), on: r.getAttribute('aria-checked'), t: r.textContent, S: S.ai, off: document.getElementById('fuSetOff').getAttribute('aria-checked'), foc: document.activeElement === r } : null; });
        const row = await swAt(); await page.click('#fuSetAi'); await settle(page); const row1 = await swAt(); await page.click('#fuSetAi'); await settle(page); const row2 = await swAt();
        ok('Settings has an icon for it beside the one for online lookups: lit and On while it is allowed, a press each way, and it keeps the focus', !!row && row.said === 'AI for what you say or type' && row.on === 'true' && /On$/.test(row.t) && row.S === true && row1.on === 'false' && /Off$/.test(row1.t) && row1.S === false && row1.foc && row1.off === row.off && row2.on === 'true' && row2.S === true, { row, row1, row2 });
        await page.evaluate(() => { S.ai = false; fuSave(); }); bodies.length = 0;
        await open(T); await page.waitForTimeout(600); const off = await rd();
        ok('turned off, nothing is sent again and the line is an offer once more', bodies.length === 0 && off.btn && off.rows.length === 3 && /^is-none:/.test(off.rows[0]) && /^is-none:/.test(off.rows[2]), { off, bodies });
        /* the offer pressed twice is asked once */
        const twice = await page.evaluate(() => { const g = document.getElementById('fuSayAiGo'); if (!g) return -1; g.click(); g.click(); return document.querySelectorAll('#fuAiAsk').length; });
        ok('the offer pressed twice is one question, not a second standing behind the first', twice === 1, twice);
        await page.evaluate(() => { S.off = true; S.ai = false; fuSave(); fuCloseAll(); fuRender(); }); await settle(page);
        await page.unroute(AI_URL);
      }
      /* the list on a small phone, with a long name and a long sentence */
      await page.evaluate(() => { fuCloseAll(); S.mine.push(fuCleanFood({ id: fuId(), n: 'Slow cooked pulled pork shoulder with smoky barbecue sauce', br: 'A very long brand name indeed', per: { g: 100, p: 20, c: 5, f: 12 }, sv: [{ n: '100 g', m: 1 }], src: 'mine' })); });
      await page.setViewportSize({ width: 320, height: 568 }); await settle(page);
      /* THE MICROPHONE ON A 320 PHONE: the search field's own width pushed it out of the box and half off the screen, while it was the button that ends the listening */
      await page.evaluate(() => { fuCloseAll(); fuAddSheet('l', tk(), {}); }); await settle(page);
      if (await page.locator('#fuMic').count()) { await page.click('#fuMic'); await page.waitForTimeout(250); await page.evaluate(() => { window.__ls.forEach((h) => h.f({ text: 'two hundred grams of chicken breast and a cup of rice and a large flat white' })); }); await page.waitForTimeout(150); }
      const m320 = await page.evaluate(() => { const m = document.getElementById('fuMic'); if (!m) return null; const r = m.getBoundingClientRect(), sb = m.closest('.fu-search').getBoundingClientRect(), q = document.getElementById('fuQ').getBoundingClientRect(); let own = 0; for (let d = -30; d <= 30; d++) { const e = document.elementFromPoint(r.left + r.width / 2 + d, r.top + r.height / 2); if (e && (e === m || m.contains(e))) own++; } return { l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width), sb: [Math.round(sb.left), Math.round(sb.right)], q: Math.round(q.width), own, on: m.getAttribute('aria-pressed'), sw: document.documentElement.scrollWidth }; });
      ok('on a 320 phone the microphone is still inside the search box and on the screen while it listens, 34 drawn and 44 to press, with the words in the box beside it', !!m320 && m320.on === 'true' && m320.w === 34 && m320.l >= m320.sb[0] && m320.r <= m320.sb[1] + 7 && m320.r <= 320 && m320.own >= 40 && m320.q >= 120 && m320.sw <= 320, m320);
      if (await page.locator('#fuMic[aria-pressed="true"]').count()) { await page.evaluate(() => { window.__said = ''; }); await page.click('#fuMic'); await page.waitForTimeout(1200); }
      await page.evaluate(() => fuCloseAll()); await settle(page);
      await page.evaluate(() => fuSaySheet('l', tk(), 'pulled pork 1250 grams and dragonfruit sorbet and rice 150 grams and a banana and two eggs', {})); await settle(page);
      const fit = await page.evaluate(() => { const s = document.getElementById('fuSay'), go = document.getElementById('fuSayGo').getBoundingClientRect(); return { sw: document.documentElement.scrollWidth, out: [...s.querySelectorAll('*')].filter((x) => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + .5 || r.left < -.5); }).length, side: s.querySelector('.fu-sh-bd').scrollWidth <= s.querySelector('.fu-sh-bd').clientWidth + 1, goIn: go.bottom <= innerHeight && go.height >= 44, goLines: Math.round(go.height), n: s.querySelectorAll('.fu-frw').length }; });
      ok('five things said fit a small phone: nothing off the side, and the button on screen on one line', fit.sw <= 320 && fit.out === 0 && fit.side && fit.goIn && fit.goLines <= 54 && fit.n === 5, fit);
      await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => fuCloseAll()); await settle(page);
    }
    ok('nothing threw on the way', errors.slice(e0).length === 0, errors.slice(e0));
    await c.close();
  }

  /* ── THE HOME SCREEN ICON. Solva's eight, with Fuel's flame on them: one
     press asks the phone for that icon and the app's colour goes with it.
     The phone is stood in for, so what is held is which name is asked for,
     when, and that every picture the page shows is a file that is there ── */
  {
    console.log('\n  the app icon');
    const seed = { v: 1, seen: true, off: true, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1, own: { p: 150, c: 200, f: 60 } } };
    const { c, page } = await ctx(seed), e0 = errors.length;
    await c.addInitScript(() => {
      window.__icons = [];
      window.Capacitor = { isNativePlatform: () => true, Plugins: { FuelWidgets: { setSnapshot: async () => {}, caps: async () => ({ group: false }), setIcon: (o) => { window.__icons.push(o.name); return Promise.resolve({ ok: true }); } } } };
    });
    await page.reload(); await page.waitForTimeout(500);
    const open = async () => { await page.evaluate(() => { fuCloseAll(); fuYouSheet('Appearance', 'fuYouLook', fuYouLook); }); await settle(page); };
    await open();
    const at = () => page.evaluate(() => {
      const g = document.getElementById('fuIco'), bs = g ? [...g.querySelectorAll('button')] : [], rs = bs.map((b) => b.getBoundingClientRect());
      return { n: bs.length, keys: bs.map((b) => b.dataset.k).join(), names: bs.map((b) => b.textContent).join(), on: bs.filter((b) => b.getAttribute('aria-checked') === 'true').map((b) => b.dataset.k).join(),
        loaded: bs.every((b) => { const i = b.querySelector('img'); return i && i.complete && i.naturalWidth === 180 && i.naturalHeight === 180; }),
        rows: [...new Set(rs.map((r) => Math.round(r.top)))].length, minH: Math.min.apply(null, rs.map((r) => r.height)), minW: Math.min.apply(null, rs.map((r) => r.width)), sw: document.documentElement.scrollWidth,
        said: fuIcoName(), key: localStorage.getItem('fuel2.icon.v1'), link: document.querySelector('link[rel="apple-touch-icon"]').getAttribute('href'),
        acc: localStorage.getItem('fuel2.accent.v1'), log: getComputedStyle(document.documentElement).getPropertyValue('--log').trim(), asked: window.__icons.slice() };
    });
    const a0 = await at();
    ok('Appearance offers seven icons, every picture there, in two rows, each a target a thumb can hit, and Solvas is put away', a0.n === 7 && a0.keys === 'gold,violet,graphite,ember,green,teal,pink' && a0.names === 'Gold,Violet,Graphite,Ember,Green,Teal,Pink' && a0.loaded && a0.rows === 2 && a0.minH >= 44 && a0.minW >= 44 && a0.sw <= 390, a0);
    ok('it starts on Ember, the icon the app ships with, in Ember\'s colour, and opening the page asks the phone for nothing', a0.on === 'ember' && a0.said === 'Ember' && a0.acc === null && /^#ff6b35$/.test(a0.log) && a0.key === null && a0.link === 'icon-180.png' && a0.asked.length === 0, a0);
    await page.click('#fuIco [data-k="teal"]'); await settle(page);
    const a1 = await at();
    ok('one press asks the phone for that icon by the name iOS knows it by, marks it, and names it', a1.asked.join() === 'AppIcon-Teal' && a1.on === 'teal' && a1.said === 'Teal' && a1.key === 'teal' && a1.link === 'icons/teal.png', a1);
    ok('and the app\'s colour goes with it, as Solva\'s does: the hue of that icon, kept nowhere but the icon', a1.acc === null && a1.log === '#36c5b8' && a1.log !== a0.log, [a0.log, a1]);
    {
      /* each icon's colour, read off the page after its press, and the day behind the sheet wearing it */
      const each = {};
      for (const k of ['violet', 'green', 'teal', 'pink', 'graphite', 'gold']) { await page.click('#fuIco [data-k="' + k + '"]'); await settle(page); const q = await at(); each[k] = [q.log, q.on].join('|'); }
      ok('every icon brings its own colour, the one Solva has for it', JSON.stringify(each) === JSON.stringify({ violet: '#a35aed|violet', green: '#4fd06b|green', teal: '#36c5b8|teal', pink: '#ff7eb6|pink', graphite: '#b3b7c1|graphite', gold: '#d3a566|gold' }), each);
      /* and the day itself is in the colour, not just the sheet */
      await page.click('#fuIco [data-k="teal"]'); await settle(page);
      const day = await page.evaluate(() => { fuCloseAll(); const cs = getComputedStyle(document.documentElement); return { log: cs.getPropertyValue('--log').trim(), mp: cs.getPropertyValue('--mp').trim(), row: (document.querySelector('#fuRowLook') || document.body).textContent }; });
      ok('the app is that colour when the sheet is gone, macros and all', day.log === '#36c5b8' && day.mp === '#36c5b8', day);
      await page.evaluate(() => { fuYouSheet('Appearance', 'fuYouLook', fuYouLook); }); await settle(page);
      await page.click('#fuIco [data-k="gold"]'); await settle(page);
    }
    await page.reload(); await page.waitForTimeout(500);
    const boot = await page.evaluate(() => ({ asked: window.__icons.slice(), link: document.querySelector('link[rel="apple-touch-icon"]').getAttribute('href') }));
    ok('opening the app again never changes the icon by itself: iOS puts up a note each time, and that has to answer a press', boot.asked.length === 0 && boot.link === 'icons/gold.png', boot);
    await open();
    const a2 = await at();
    await page.click('#fuIco [data-k="violet"]'); await settle(page);
    const a3 = await at();
    ok('the choice and its colour are kept across a reload, and Gold is remembered though it was once what nothing stored meant', a2.on === 'gold' && a2.said === 'Gold' && a2.key === 'gold' && /^#[0-9a-f]{6}$/.test(a2.log) && a3.asked.join('|') === 'AppIcon-Violet' && a3.on === 'violet' && a3.key === 'violet' && a3.link === 'icons/violet.png' && a3.log === '#a35aed', [a2, a3]);
    { const fs = require('fs'), rd = (f) => fs.readFileSync(require('path').join(__dirname, '..', 'fuel2-ios', 'assets', f)), g = rd('icons/AppIcon-Ember.png');
      ok('the icon the App Store shows is the ember one, and gold is still there to pick', rd('icon-only.png').equals(g) && !rd('icons/AppIcon-Gold.png').equals(g)); }
    await page.focus('#fuIco [data-k="violet"]'); await page.keyboard.press('ArrowLeft'); await settle(page);
    const a4 = await at(), foc = await page.evaluate(() => document.activeElement && document.activeElement.dataset.k);
    ok('the arrows move the choice, as they do in any set where one is on', a4.on === 'gold' && foc === 'gold' && a4.asked.slice(-1)[0] === 'AppIcon-Gold' && a4.key === 'gold' && a4.link === 'icons/gold.png', [a4.on, foc, a4.asked]);
    await page.click('#fuIco [data-k="ember"]'); await settle(page);
    const a6 = await at();
    ok('Ember is the build\'s own icon, so it is asked for with no name and nothing is stored for it', a6.asked.slice(-1)[0] === '' && a6.on === 'ember' && a6.key === null && a6.link === 'icon-180.png' && /^#ff6b35$/.test(a6.log), a6);
    /* a stored name this build does not have is Ember, and asks for nothing */
    await page.evaluate(() => { localStorage.setItem('fuel2.icon.v1', 'chartreuse'); window.__icons.length = 0; }); await open();
    const a5 = await at();
    ok('a stored name this build does not have reads as Ember', a5.on === 'ember' && a5.said === 'Ember' && a5.asked.length === 0, a5);
    await page.evaluate(() => { localStorage.removeItem('fuel2.icon.v1'); fuCloseAll(); });
    /* the website: the same picker, and it is the icon the page names for a Home Screen */
    const web = await ctx(seed);
    await web.page.evaluate(() => { fuCloseAll(); fuYouSheet('Appearance', 'fuYouLook', fuYouLook); }); await settle(web.page);
    await web.page.click('#fuIco [data-k="teal"]'); await settle(web.page);
    const w1 = await web.page.evaluate(() => ({ link: document.querySelector('link[rel="apple-touch-icon"]').getAttribute('href'), on: document.querySelector('#fuIco [aria-checked="true"]').dataset.k, log: getComputedStyle(document.documentElement).getPropertyValue('--log').trim() }));
    ok('on the website a press changes the icon the page names when it is added to a Home Screen, and the colour with it', w1.link === 'icons/teal.png' && w1.on === 'teal' && w1.log === '#36c5b8', w1);
    await web.c.close();
    ok('nothing threw on the way', errors.slice(e0).length === 0, errors.slice(e0));
    await c.close();
  }

  /* ── THE SOLVAS LOOK IS PUT AWAY, as it is in Solva: Appearance has no icon for it, and whoever
     had it on is on Ember with their choice kept. One phone can still show it (fuel2.lookshow.v1),
     and there it is held whole: black and dark green hills, readable, and gone without a trace
     when another icon is picked ── */
  {
    console.log('\n  the Solvas look');
    const seed = { v: 1, seen: true, off: true, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1, own: { p: 150, c: 200, f: 60 } } };
    const { c, page } = await ctx(seed), e0 = errors.length;
    await c.addInitScript(() => {
      window.__icons = []; window.__snaps = [];
      window.Capacitor = { isNativePlatform: () => true, Plugins: { FuelWidgets: { setSnapshot: (o) => { window.__snaps.push(o.json); return Promise.resolve(); }, caps: async () => ({ group: false }), setIcon: (o) => { window.__icons.push(o.name); return Promise.resolve({ ok: true }); } } } };
    });
    await page.reload(); await page.waitForTimeout(500);
    const wgt = async () => { await page.waitForTimeout(900); return page.evaluate(() => { const j = window.__snaps[window.__snaps.length - 1]; if (!j) return null; const s = JSON.parse(j); return { tint: s.today.tint || '', next: s.next.day.tint || '', mac: s.today.mac.map((m) => m.c).join(), skin: s.skin || null }; }); };
    /* a day with food on it, a cheat day behind it and an empty one, so the calendar has all three to draw */
    await page.evaluate(() => {
      const put = (i) => { const k = ymd(addDays(today(), -i)); const fd = fuCleanFood({ id: fuId(), n: 'Quick add', per: { g: 0, p: 20, c: 90, f: 10, k: 600 }, sv: [{ n: '1 serving', m: 1 }], src: 'mine' }); fuDayW(k).e.push({ id: fuId(), m: 'l', fd: fd, sn: fd.sv[0].n, sm: fd.sv[0].m, q: 1, t: Date.now() }); return k; };
      put(0); const ch = put(1); S.cheat = [ch]; fuSave(); fuSaveNow(); fuRender();
    });
    const read = () => page.evaluate(() => {
      const root = document.documentElement, cs = getComputedStyle(root), tok = (k) => cs.getPropertyValue(k).trim();
      const pr = document.createElement('i'); document.body.appendChild(pr);
      const rgb = (v) => { pr.style.color = ''; pr.style.color = v; const m = getComputedStyle(pr).color.match(/[\d.]+/g).map(Number); return m.slice(0, 3); };
      const lum = (c) => { const f = (x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
      const cr = (a, b) => { const x = lum(rgb(tok(a) || a)), y = lum(rgb(tok(b) || b)); return +((Math.max(x, y) + .05) / (Math.min(x, y) + .05)).toFixed(2); };
      const out = { look: root.getAttribute('data-look'), sheet: !!document.getElementById('fuSolvasCss'), inHead: !!document.querySelector('head > #fuSolvasCss'), mode: root.getAttribute('data-mode'),
        bg: rgb(tok('--bg')).join(), card: rgb(tok('--card')).join(), log: rgb(tok('--log')).join(), inline: ['--log', '--log-ink', '--mp', '--mc', '--mf'].filter((k) => root.style.getPropertyValue(k)).join(),
        font: getComputedStyle(document.body).fontFamily.split(',')[0].replace(/["']/g, '').trim(), meta: (document.querySelector('meta[name="theme-color"]') || {}).content,
        art: getComputedStyle(document.body).backgroundImage.slice(0, 26), artLen: getComputedStyle(document.body).backgroundImage.length, artSum: Array.from(getComputedStyle(document.body).backgroundImage).reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 1000000007, 7), pad: parseFloat(getComputedStyle(document.getElementById('fuToday')).paddingTop),
        h1: (() => { const h = document.querySelector('section:not([hidden]) .fu-h1'); return h ? getComputedStyle(h).fontWeight + '/' + getComputedStyle(h).fontSize : ''; })(), sw: root.scrollWidth };
      if (out.look) out.cr = { inkBg: cr('--ink', '--bg'), dimBg: cr('--dim', '--bg'), dimCard2: cr('--dim', '--card2'), quietBg: cr('--quiet', '--bg'), quietCard2: cr('--quiet', '--card2'), logInkBg: cr('--log-ink', '--bg'), logInkCard2: cr('--log-ink', '--card2'),
        onLog: cr('--on-log', '--log'), liftInkCard: cr('--lift-ink', '--card'), leaf: cr('#ffffff', '--sv-leaf'), leaf2: cr('#ffffff', '--sv-leaf2'), onCh: cr('--on-ch', '--ch'), mp: cr('--mp', '--card'), mc: cr('--mc', '--card'), mf: cr('--mf', '--card'), logCard: cr('--log', '--card'), markOff: cr('--mark-off', '--card') };
      pr.remove(); return out;
    });
    const off0 = await read();
    ok('it is off: no look on the page, no sheet built, and the app its own black', off0.look === null && !off0.sheet && off0.bg === '0,0,0' && off0.font === 'Inter' && off0.meta === '#000000' && off0.pad < 40, off0);
    await page.evaluate(() => { localStorage.setItem('fuel2.icon.v1', 'solvas'); }); await page.reload(); await page.waitForTimeout(500);
    const away = await read(), awayI = await page.evaluate(() => { fuGo('you'); $('#fuRowLook').click(); const l = [...document.querySelectorAll('#fuIco button')].map((b) => b.dataset.k); return { l: l.join(), on: [...document.querySelectorAll('#fuIco [aria-checked="true"]')].map((b) => b.dataset.k).join(), kept: localStorage.getItem('fuel2.icon.v1'), asked: window.__icons.length }; }), wAway = await wgt();
    ok('a phone that had it on is on Ember, app and widgets, with no icon asked for and its choice kept', away.look === null && !away.sheet && away.log === '255,107,53' && awayI.l.split(',').length === 7 && !/solvas/.test(awayI.l) && awayI.on === 'ember' && awayI.kept === 'solvas' && awayI.asked === 0 && !!wAway && wAway.tint === '#ff6b35' && !wAway.skin.sv, [away.log, awayI, wAway]);
    /* shown on this one phone */
    await page.evaluate(() => { localStorage.removeItem('fuel2.icon.v1'); localStorage.setItem('fuel2.lookshow.v1', '1'); }); await page.reload(); await page.waitForTimeout(500);
    /* chosen in Appearance: one press on the Solvas icon, no reload */
    await page.evaluate(() => { fuCloseAll(); fuGo('you'); $('#fuRowLook').click(); }); await settle(page);
    await page.click('#fuIco [data-k="teal"]'); await settle(page);
    await page.click('#fuIco [data-k="solvas"]'); await settle(page);
    const pick = await page.evaluate(() => ({ asked: window.__icons.slice(), on: document.querySelector('#fuIco [aria-checked="true"]').dataset.k }));
    const on1 = await read();
    ok('one press on the Solvas icon puts the whole look on at once: its icon asked for, its charcoal, its letters, and its sheet in the head', pick.asked.join() === 'AppIcon-Teal,AppIcon-Solvas' && pick.on === 'solvas' && on1.look === 'solvas' && on1.inHead && on1.bg === '0,0,0' && on1.card === '20,20,21' && on1.font === 'Lexend' && on1.meta === '#000000', [pick, on1]);
    ok('Solvas is moved by no colour: the last icon\'s is off the page and every colour is the look\'s own', on1.log === '123,166,73' && on1.inline === '', [pick, on1]);
    /* the widgets go with it: the look's green ring and its three macros, tomorrow's empty day too */
    const wOn = await wgt();
    ok('the widgets wear the look too: its green for the ring and its clay, leaf and ochre for the macros, today and tomorrow', !!wOn && wOn.tint === '#7ba649' && wOn.next === '#7ba649' && wOn.mac === '#e08a5f,#8fbf5c,#e0b95a', wOn);
    ok('and are told it is Solvas, so they draw its wreath, blocks and waves rather than a glow', !!wOn && !!wOn.skin && wOn.skin.sv === true && wOn.skin.mode === 'dark' && !wOn.skin.g, wOn && wOn.skin);
    const C = (o) => o.cr && Math.min(o.cr.inkBg, o.cr.dimBg, o.cr.dimCard2, o.cr.quietBg, o.cr.quietCard2, o.cr.logInkBg, o.cr.logInkCard2, o.cr.onLog, o.cr.liftInkCard, o.cr.leaf, o.cr.leaf2, o.cr.onCh) >= 4.5 && Math.min(o.cr.mp, o.cr.mc, o.cr.mf, o.cr.logCard) >= 3;
    ok('every word in it reads (4.5 to 1) and every line shows (3 to 1)', C(on1), on1.cr);
    /* the pictures: terraces on Today, a frond everywhere else, and Today moved down to clear them */
    await page.evaluate(() => fuCloseAll()); await settle(page);
    await page.click('.fu-bar [data-v="today"]'); await settle(page);
    const tdy = await read();
    await page.click('.fu-bar [data-v="cal"]'); await settle(page);
    const cal = await read();
    ok('Today sits under the terraces and every other page under one frond, drawn on the page and never fetched', /^url\("data:image\/svg\+xml/.test(tdy.art) && /^url\("data:image\/svg\+xml/.test(cal.art) && tdy.artLen > cal.artLen * 2 && tdy.pad > 90 && tdy.sw <= 390 && cal.sw <= 390 && /^300\//.test(cal.h1), [tdy.art, tdy.artLen, cal.artLen, tdy.pad, cal.h1]);
    /* the calendar: a day you tracked is a leaf, a cheat day's is its own pink, and an empty day has none */
    const leaves = await page.evaluate(() => {
      const cs = getComputedStyle(document.documentElement), pr = document.createElement('i'); document.body.appendChild(pr);
      const rgb = (v) => { pr.style.color = ''; pr.style.color = v; return getComputedStyle(pr).color; };
      const one = (b) => { if (!b) return null; const sp = b.querySelector('span'), be = getComputedStyle(sp, '::before'), gl = getComputedStyle(b, '::before');
        return { leaf: be.content !== 'none' && be.content !== 'normal' && be.opacity === '1', bg: be.backgroundColor, mask: (be.webkitMaskImage || be.maskImage || '').slice(0, 20), w: parseFloat(be.width), num: getComputedStyle(sp).color, glow: gl.display, lit: b.classList.contains('is-lit'), ch: b.classList.contains('is-ch') }; };
      const t = tk(), y = ymd(addDays(today(), -1)), e = ymd(addDays(today(), -2));
      const q = (k) => document.querySelector('#fuGrid button[data-day="' + k + '"]');
      /* the frond is 95px tall from the top right, which is where the month's arrows are */
      const hb = document.querySelector('#fuCal .fu-calh .fu-ic').getBoundingClientRect();
      const out = { under: hb.top >= 89, today: one(q(t)), cheat: one(q(y)), empty: one(q(e)), leafTok: rgb(cs.getPropertyValue('--sv-leaf').trim()), leaf2Tok: rgb(cs.getPropertyValue('--sv-leaf2').trim()), chTok: rgb(cs.getPropertyValue('--ch').trim()), onCh: rgb(cs.getPropertyValue('--on-ch').trim()) };
      pr.remove(); return out;
    });
    const sameMonth = leaves.today && leaves.cheat && leaves.empty;
    ok('on the calendar a day you tracked is a leaf with its number in white, and no light behind it', !!leaves.today && leaves.today.lit && leaves.today.leaf && /^url\("data:image/.test(leaves.today.mask) && leaves.today.w >= 30 && (leaves.today.bg === leaves.leafTok || leaves.today.bg === leaves.leaf2Tok) && leaves.today.num === 'rgb(255, 255, 255)' && leaves.today.glow === 'none' && leaves.under, leaves);
    ok('a cheat day\'s leaf is its own pink, and a day with nothing on it has no leaf at all', !sameMonth || (leaves.cheat.ch && leaves.cheat.leaf && leaves.cheat.bg === leaves.chTok && leaves.cheat.num === leaves.onCh && !leaves.empty.lit && !leaves.empty.leaf), leaves);
    /* from the first frame: the look is on the root before the body exists, so nothing is drawn in the other face first */
    await c.addInitScript(() => { document.addEventListener('readystatechange', () => { if (window.__first === undefined && document.body) window.__first = { look: document.documentElement.getAttribute('data-look'), sheet: !!document.getElementById('fuSolvasCss') }; }); });
    await page.reload(); await page.waitForTimeout(500);
    const boot = await page.evaluate(() => ({ first: window.__first, asked: window.__icons.slice(), look: document.documentElement.getAttribute('data-look') }));
    ok('opened again it is the look from the first frame, and the phone is asked for no icon', !!boot.first && boot.first.look === 'solvas' && boot.first.sheet && boot.look === 'solvas' && boot.asked.length === 0, boot);
    await page.click('.fu-bar [data-v="you"]'); await settle(page);
    const row = await page.evaluate(() => document.querySelector('#fuRowLook').textContent);
    ok('You says which look it is', /Solvas/.test(row), row);
    /* a small phone: nothing off the side on any page */
    await page.setViewportSize({ width: 320, height: 568 }); await settle(page);
    const narrow = [];
    for (const v of ['today', 'cal', 'prog', 'you']) { await page.click('.fu-bar [data-v="' + v + '"]'); await settle(page); narrow.push(await page.evaluate(() => document.documentElement.scrollWidth)); }
    ok('on a small phone nothing in the look runs off the side', narrow.every((w) => w <= 320), narrow);
    await page.setViewportSize({ width: 390, height: 844 }); await settle(page);
    /* and leaving it: another icon's press takes the whole look off and brings that icon's colour */
    await page.evaluate(() => { fuCloseAll(); fuGo('you'); $('#fuRowLook').click(); }); await settle(page);
    await page.click('#fuIco [data-k="ember"]'); await settle(page);
    const off1 = await read(), back = await page.evaluate(() => ({ log: getComputedStyle(document.documentElement).getPropertyValue('--log').trim() }));
    ok('another icon takes the look off whole: no sheet left, the app\'s own letters, and that icon\'s colour', off1.look === null && !off1.sheet && off1.bg === '0,0,0' && off1.font === 'Inter' && off1.meta === '#000000' && /^#ff6b35$/.test(back.log), [off1, back]);
    /* THE WIDGETS MATCH EVERY ICON, not just Solvas: the page, its glow, the headings, the ring, the macros and the water, in the colours Solva's own widgets have for that icon */
    const hueOf = (x) => { const r = parseInt(x.slice(1, 3), 16) / 255, g = parseInt(x.slice(3, 5), 16) / 255, b = parseInt(x.slice(5, 7), 16) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return -1; const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return Math.round(((h * 60) + 360) % 360); };
    const near = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b)) <= 2;
    const wEm = await wgt();
    ok('on another icon the widgets are that icon\'s colour: the ring, three macros told apart, the water and the glow, today and tomorrow', !!wEm && wEm.tint === '#ff6b35' && wEm.next === wEm.tint && !!wEm.skin && !wEm.skin.sv && wEm.skin.b === '#0a0302' && wEm.skin.g === '#c43a1a' && wEm.skin.l === '#ffb08f' && wEm.skin.w === '#ff6b35' && wEm.mac.split(',')[0] === '#ff6b35' && wEm.mac.split(',').every((x) => near(hueOf(x), 17)) && new Set(wEm.mac.split(',')).size === 3, wEm);
    const wIcons = {};
    for (const k of ['pink', 'graphite', 'gold', 'green', 'teal', 'violet']) { await page.click('#fuIco [data-k="' + k + '"]'); await settle(page); wIcons[k] = await wgt(); }
    ok('and every icon moves all of it: no two icons share a ring, a glow, a heading or a water colour', ['tint'].every((q) => new Set(Object.values(wIcons).map((x) => x[q])).size === 6) && ['g', 'l', 'w', 'b'].every((q) => new Set(Object.values(wIcons).map((x) => x.skin && x.skin[q])).size === 6) && Object.values(wIcons).every((x) => x.tint === x.next && x.skin.w === x.tint), wIcons);
    /* a phone that has chosen nothing is on Ember, the icon in the build, and its widgets are Ember's */
    await page.evaluate(() => { localStorage.removeItem('fuel2.icon.v1'); window.fuAccPaint(); fuRender(); fuWidgetSoon(); });
    const wNew = await wgt();
    ok('and a new phone starts on Ember there too: the ring, the page and the glow are the ember icon\'s', !!wNew && wNew.tint === '#ff6b35' && !!wNew.skin && wNew.skin.b === '#0a0302' && wNew.skin.g === '#c43a1a', wNew);
    await page.evaluate(() => { localStorage.removeItem('fuel2.icon.v1'); fuCloseAll(); });
    ok('nothing threw on the way', errors.slice(e0).length === 0, errors.slice(e0));
    await c.close();
  }

  /* ── THE LIGHT AND THE SAND, as they run on a phone: every other section holds both still. The light is on
     Today and on a card that removes something and nowhere else, it moves, it stops when it cannot be seen,
     a tap goes through it, and a phone that cannot draw it has the plain light instead ── */
  {
    console.log('\n  the light and the sand');
    const seed = { v: 1, seen: true, off: true, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1, own: { p: 150, c: 200, f: 60 } } };
    const { c, page } = await ctx(seed, { ctx: { live: true }, frHide: true }), e0 = errors.length;
    const chip = await page.evaluate(() => { const x = document.createElement('canvas').getContext('webgl'); return !!x; });
    await page.evaluate(() => { fuDayW(tk()).e = [{ id: 'a', m: 'b', fd: fuBaseFood(BASE[0]), sn: '100 g', sm: 1, q: 1, t: 1 }]; for (let i = 1; i < 4; i++) fuDayW(ymd(addDays(today(), -i))).e = [{ id: 'b' + i, m: 'b', fd: fuBaseFood(BASE[0]), sn: '100 g', sm: 1, q: 1, t: 1 }]; fuSave(); fuRender(); }); await page.waitForTimeout(1500);
    /* what is on the screen itself: how light and how orange a few places are */
    const look = async (pts) => { const buf = await page.screenshot(); return page.evaluate(async ([b64, pts]) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const cv = document.createElement('canvas'), k = im.width / innerWidth; cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0); return pts.map((p) => [...g.getImageData(Math.round(p[0] * innerWidth * k), Math.round(p[1] * k), 1, 1).data].slice(0, 3)); }, [buf.toString('base64'), pts]); };
    const lum = (p) => (p[0] + p[1] + p[2]) / 3, warm = (p) => p[0] > p[2] + 40;
    const pts = [[.97, 6], [.5, 6], [.03, 700]];
    const a = await look(pts), st = await page.evaluate(() => { const g = document.getElementById('fuGlow'), cv = g.querySelector('canvas'), e = document.elementFromPoint(innerWidth - 4, 6); return { gl: g.classList.contains('is-gl'), cv: !!cv, w: cv ? cv.width : 0, thru: !e || !e.closest('#fuGlow'), hid: g.getAttribute('aria-hidden') }; });
    ok('Today is lit from its top in the app\'s colour and black at its foot, the light is out of the way of a finger and of a screen reader', warm(a[0]) && lum(a[0]) > 60 && lum(a[2]) < 14 && st.thru && st.hid === 'true' && st.gl === chip && st.cv === chip, { a, st, chip });
    const frames = (ms) => page.evaluate((ms) => new Promise((q) => { const cv = document.querySelector('#fuGlow canvas'); if (!cv) return q(-1); const g = cv.getContext('webgl'), d = g.drawArrays.bind(g); let n = 0; g.drawArrays = (...x) => { n++; return d(...x); }; setTimeout(() => { g.drawArrays = d; q(n); }, ms); }), ms);
    if (chip) {
      const f0 = await frames(1000); await page.click('.fu-bar [data-v="cal"]'); await page.waitForTimeout(700); const f1 = await frames(1000), b = await look(pts);
      ok('it breathes on Today, no more than thirty times a second, and on another tab it is gone and does no work', f0 >= 4 && f0 <= 34 && f1 === 0 && b.every((p) => lum(p) < 14), { f0, f1, b });
      await page.click('.fu-bar [data-v="today"]'); await page.waitForTimeout(700); const f2 = await frames(800); await page.evaluate(() => fuAddSheet('b', tk())); await page.waitForTimeout(500); const f3 = await frames(800); await page.evaluate(() => fuCloseAll()); await settle(page);
      ok('back on Today it goes again, and under a page it does no work', f2 >= 3 && f3 === 0, { f2, f3 });
    }
    await page.evaluate(() => fuAsk('Delete lunch?', '2 foods, 300 kcal.', 'Delete', () => {})); await page.waitForTimeout(1600);
    const red = await page.evaluate(() => { const s = document.getElementById('fuAskS').getBoundingClientRect(); return [(s.right - 20) / innerWidth, s.top + 60]; }), rp = await look([red]);
    ok('a card that removes something is lit in red', rp[0][0] > 90 && rp[0][0] > rp[0][1] * 2.2 && rp[0][0] > rp[0][2] * 2.2, rp);
    await page.evaluate(() => fuCloseAll()); await settle(page);
    /* the sand: the streak's number, and the totals at the foot of You */
    const grains = async (q) => { const out = []; for (let i = 0; i < 2; i++) { const bx = await page.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { x: Math.max(0, r.left), y: Math.max(0, r.top), w: r.width, h: Math.min(innerHeight, r.bottom) - Math.max(0, r.top) }; }, q), buf = await page.screenshot(); out.push(await page.evaluate(async ([b64, b]) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const cv = document.createElement('canvas'), k = im.width / innerWidth; cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(b.x * k, b.y * k, b.w * k, Math.max(1, b.h * k)).data; let n = 0, s = 0; for (let j = 0; j < d.length; j += 4) if (d[j] + d[j + 1] + d[j + 2] > 330) { n++; s = (s * 31 + j) % 1000003; } return [n, s]; }, [buf.toString('base64'), bx])); await page.waitForTimeout(450); } return out; };
    await page.click('#fuStk'); await page.waitForTimeout(2200); const sk = await grains('#fuStkS .fu-skn');
    ok('the streak is a number made of grains, and it turns', !!sk && Math.max(sk[0][0], sk[1][0]) > 300 && sk[0][1] !== sk[1][1], sk);
    /* THE SAND HAS NO BOX, on report: coming up, its grains were cut in a straight line above and below the number. Every
       stage of it is drawn here, by the chip and the plain way, and read back: nothing on the last dots of any side, grains well past
       the strip the number stands in, and nothing between the sand and its card that would cut it */
    const boxed = (q, strip) => page.evaluate(([q, strip]) => {
      const cv = document.querySelector(q), W = cv.clientWidth, H = cv.clientHeight, x = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), out = {}, had = fuSand.no; x.canvas.width = W; x.canvas.height = H;
      for (const way of had ? ['plain'] : ['chip', 'plain']) {
        fuSand.no = way === 'plain' ? 1 : had; let edge = 0, past = 0, ink = 0;
        for (const p of [.12, .2, .3, .45, .6, .8, 1]) for (const A of p < 1 && q === '#fuSums canvas' ? [null, fuSand.fig('14.8', 100)] : [null]) {
          fuSand.draw(cv, W, H, 1, 5, { P: q === '#fuSums canvas' ? fuSand.fig('27.2', 100) : fuSand.fig('24', 150), A, S: 46, p, x: W / 2, y: H / 2 }); x.clearRect(0, 0, W, H); x.drawImage(way === 'plain' ? cv : fuSand.c, 0, 0, W, H);
          const d = x.getImageData(0, 0, W, H).data, top = (H - strip) / 2; for (let j = 0, i = 3; j < W * H; j++, i += 4) if (d[i] > 14) { const X = j % W, Y = j / W | 0; ink++; if (X < 2 || Y < 2 || X > W - 3 || Y > H - 3) edge++; if (Y < top - 8 || Y > H - top + 8) past++; } }
        out[way] = { edge, past, ink }; }
      fuSand.no = had; cv.getContext('2d') && cv.getContext('2d').clearRect(0, 0, 9999, 9999);
      const cut = []; for (let e = cv.parentElement; e && !e.matches('.fu-sheet, main'); e = e.parentElement) if (getComputedStyle(e).overflowY !== 'visible') cut.push(e.className);
      return { out, cut, H, z: getComputedStyle(cv).zIndex, thru: getComputedStyle(cv).pointerEvents }; }, [q, strip]);
    const free = (b) => Object.values(b.out).every((w) => w.edge === 0 && w.past > 40 && w.ink > 2000) && !b.cut.length && b.z === '-1' && b.thru === 'none', bx1 = await boxed('#fuStkS .fu-skn canvas', 172);
    ok('the streak comes up out of sand with no box round it, however it is drawn', free(bx1), bx1);
    await page.keyboard.press('Escape'); await settle(page);
    await page.click('.fu-bar [data-v="you"]'); await page.waitForTimeout(400); await page.evaluate(() => scrollTo(0, 99999)); await page.waitForTimeout(3200); const su = await grains('#fuSums'), w0 = await txt(page, '#fuSums b');
    await page.click('#fuSums'); await page.waitForTimeout(1700); const su2 = await grains('#fuSums'), w1 = await txt(page, '#fuSums b');
    ok('so are the totals at the foot of You, and a press goes to the next of them', !!su && Math.max(su[0][0], su[1][0]) > 300 && !!su2 && Math.max(su2[0][0], su2[1][0]) > 300 && w0 !== w1 && /all time|logged/.test(w0 + w1), { su, su2, w0, w1 });
    const bx2 = await boxed('#fuSums canvas', 160); ok('nor have the totals one, coming up or going from one to the next', free(bx2), bx2);
    ok('nothing threw with the light and the sand running', errors.slice(e0).length === 0, errors.slice(e0));
    await c.close();
    if (chip) {
      /* THE COLOURS MOVE ABOUT, slowly, on request: the heavy side goes from one side of Today to the other and back.
         The clock is run three times as fast, as far as the light lets it, and the words over it can be read all the way */
      const Q = await ctx(seed, { ctx: { live: true }, frHide: true }); await Q.c.addInitScript(() => { const R = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => R((t) => f(t * 3.2)); }); await Q.page.reload(); await Q.page.waitForTimeout(900);
      const S1 = [], rd = [];
      for (let i = 0; i < 9; i++) {
        const buf = await Q.page.screenshot({ clip: { x: 0, y: 0, width: 390, height: 260 } }); S1.push(await Q.page.evaluate(async (b64) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const cv = document.createElement('canvas'), k = im.width / 390; cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0); const m = (x, y, w, h) => { const d = g.getImageData(x * k, y * k, w * k, h * k).data; let s = 0; for (let j = 0; j < d.length; j += 4) s += d[j] + d[j + 1] + d[j + 2]; return Math.round(s / (d.length / 4) / 3); }; return [m(2, 120, 20, 60), m(368, 120, 20, 60)]; }, buf.toString('base64')));
        rd.push(await Q.page.evaluate(() => document.querySelector('#fuGlow').classList.contains('is-gl'))); await Q.page.waitForTimeout(650); }
      const d = S1.map((x) => x[0] - x[1]), step = d.slice(1).map((x, i) => Math.abs(x - d[i]));
      ok('Today\'s colours move about: the light is heavier on one side, then on the other, and never jumps there', rd.every(Boolean) && Math.max(...d) > 12 && Math.min(...d) < -12 && Math.max(...step) < (Math.max(...d) - Math.min(...d)) * .75, { S1, step });
      await Q.c.close();
    }
    {
      /* a phone whose chip will not draw it, and one that asks for less motion */
      const N = await ctx(seed, { ctx: { live: true }, frHide: true }); await N.c.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...x) { return /webgl/.test(t) ? null : g.call(this, t, ...x); }; });
      await N.page.reload(); await N.page.waitForTimeout(900);
      const n = await N.page.evaluate(() => { const g = document.getElementById('fuGlow'); return { gl: g.classList.contains('is-gl'), css: getComputedStyle(g, '::before').backgroundImage.slice(0, 40), cont: getComputedStyle(g, '::before').content, an: getComputedStyle(g, '::before').animationName, on: +getComputedStyle(g).opacity }; });
      await N.page.evaluate(() => { fuGo('you'); scrollTo(0, 99999); }); await N.page.waitForTimeout(600);
      ok('with no chip to draw it Today has the plain light, drifting, and nothing breaks', !n.gl && n.an === 'fu-drift' && /gradient/.test(n.css) && n.cont !== 'none' && n.on === 1 && await N.page.evaluate(() => !document.querySelector('.fu-sheet')), n);
      await N.c.close();
      const M = await ctx(seed, { ctx: { live: true, reducedMotion: 'reduce' }, frHide: true }); await M.page.waitForTimeout(700);
      const m = await M.page.evaluate(() => new Promise((q) => { const cv = document.querySelector('#fuGlow canvas'); if (!cv) return q({ n: 0, none: 1 }); const g = cv.getContext('webgl'), d = g.drawArrays.bind(g); let n = 0; g.drawArrays = (...x) => { n++; return d(...x); }; setTimeout(() => q({ n }), 900); }));
      ok('asked for less motion the light is there and stands still', m.n === 0, m); await M.c.close();
    }
  }

  /* ── STRAIGHT LINES. Reported off the phone as something out of line on Today and
     the add page's tabs stopping short. What is held is the geometry itself: the ring on
     the middle of the page, three equal columns under it on one baseline, the tabs' words
     ending where the cards and tiles end, and the bar the width of the phone with the plus in its middle ── */
  {
    console.log('\n  straight lines');
    const seed = { v: 1, seen: true, off: true, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1, own: { p: 150, c: 200, f: 60 } } };
    for (const W of [390, 430, 320]) {
      const { c, page } = await ctx(seed, { ctx: { viewport: { width: W, height: W === 320 ? 568 : 844 } }, frHide: true }), e0 = errors.length;
      const g = await page.evaluate(() => {
        const tx = (e) => { const rg = document.createRange(); rg.selectNodeContents(e); const r = rg.getBoundingClientRect(); return { l: r.left, r: r.right, c: (r.left + r.right) / 2, t: r.top, b: r.bottom }; };
        const bx = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, c: (r.left + r.right) / 2, t: r.top, b: r.bottom, m: (r.top + r.bottom) / 2 }; };
        const S = document.querySelector('#fuSum'), ring = bx(S.querySelector('.fu-ring')), mac = bx(S.querySelector('#fuMac')), mid = S.querySelector('.fu-mid');
        return { card: bx(document.querySelector('#fuToday .fu-meal')), sum: bx(S), ring, mac, fig: tx(mid.querySelector('b')), lab: tx(mid.querySelector('small')),
          rows: [...document.querySelectorAll('#fuMac > div')].map((d) => ({ n: tx(d.querySelector('.fu-mn')), v: tx(d.querySelector('.fu-mv')), k: bx(d) })), wk: [...document.querySelectorAll('.fu-std button')].map(bx),
          dock: [...document.querySelectorAll('.fu-bar button')].filter((e) => e.getClientRects().length).map(bx), bar: bx(document.querySelector('.fu-bar')), foot: innerHeight, sw: document.documentElement.scrollWidth };
      });
      const eq = (a, b, t) => Math.abs(a - b) <= (t || .6);
      ok('at ' + W + ' the ring is on the middle of the page, its figure and label on its own, and Today is as wide as the cards under it', eq(g.ring.c, g.card.c) && eq(g.sum.l, g.card.l) && eq(g.sum.r, g.card.r) && eq(g.mac.l, g.card.l) && eq(g.mac.r, g.card.r) && eq(g.fig.c, g.ring.c, 1) && eq(g.lab.c, g.ring.c, 1) && eq((g.fig.t + g.lab.b) / 2, g.ring.m, 4), { ring: g.ring, mac: g.mac, fig: g.fig, lab: g.lab, card: g.card });
      ok('at ' + W + ' the three macros are equal columns, each figure and name on its column\'s middle, Carbs under the ring\'s, all on one line, and none touches the next', g.rows.length === 3 && g.rows.every((x) => eq(x.n.c, x.k.c, 1) && eq(x.v.c, x.k.c, 1) && eq(x.v.t, g.rows[0].v.t) && eq(x.n.t, g.rows[0].n.t) && eq(x.k.r - x.k.l, g.rows[0].k.r - g.rows[0].k.l)) && eq(g.rows[1].k.c, g.ring.c) && g.rows[1].v.l >= g.rows[0].v.r + 6 && g.rows[2].v.l >= g.rows[1].v.r + 6, g.rows);
      ok('at ' + W + ' the week is seven equal days, as far from one side as from the other, no narrower than the cards', g.wk.length === 7 && eq(g.wk[0].l, W - g.wk[6].r) && g.wk[0].l <= g.card.l && g.wk[0].l >= 8 && g.wk.every((x) => eq(x.r - x.l, g.wk[0].r - g.wk[0].l)), g.wk);
      ok('at ' + W + ' the bar is the width of the phone, five on one line evenly spread with the plus in the very middle, and nothing runs off the side', g.dock.length === 5 && eq(g.bar.l, 0) && eq(g.bar.r, W) && eq(g.dock[2].c, W / 2, 1) && g.dock.every((x) => eq(x.m, g.dock[0].m, 1) && x.b <= g.foot) && eq(g.dock[0].c, W - g.dock[4].c, 1) && eq(g.dock[1].c, W - g.dock[3].c, 1) && g.dock.slice(1).every((x, i) => x.l >= g.dock[i].r - .5) && g.sw <= W, { dock: g.dock, bar: g.bar, sw: g.sw });
      await page.click('#fuBarAdd'); await page.waitForTimeout(600);
      const t = await page.evaluate(() => { const r = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.right]; }; const row = document.querySelector('.fu-atabs'); const tr = (e) => { const g = document.createRange(); g.selectNodeContents(e); const b = g.getBoundingClientRect(); return [b.left, b.right]; }; return { tabs: [...document.querySelectorAll('.fu-atab')].map(tr), tiles: r(document.querySelector('#fuAddBody .fu-tiles')), q: r(document.querySelector('.fu-search')), sw: row.scrollWidth, cw: row.clientWidth }; });
      const gaps = t.tabs.slice(1).map((x, i) => x[0] - t.tabs[i][1]);
      ok('at ' + W + ' the four tabs run end to end: the first word starts with the search line and the tiles, the last ends with them, the gaps between are equal, and none is cut', t.tabs.length === 4 && eq(t.tabs[0][0], t.tiles[0], 1) && eq(t.tabs[3][1], t.tiles[1], 1) && eq(t.tiles[0], t.q[0]) && eq(t.tiles[1], t.q[1]) && gaps.every((x) => x >= 11 && eq(x, gaps[0], .7)) && t.sw <= t.cw + 1, { t, gaps });
      ok('nothing threw at ' + W, errors.slice(e0).length === 0, errors.slice(e0));
      await c.close();
    }
  }

  /* ── ICONS, AS SOLVA HAS THEM, on request. You was fourteen rows of words in three cards and
     the settings four near-empty pages. What is held: one card of icons, a drawing over a short
     word each, settings in a card in the middle whose icons light, one card up at a time, the
     menus the same way, and every one of them a real press that says its whole name ── */
  {
    console.log('\n  icons, as Solva has them');
    const seed = { v: 1, seen: true, off: true, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1, own: null }, wlog: { '2026-01-01': 80 }, meals: [{ id: 'm1', n: 'Usual', m: 'b', items: [{ fd: { n: 'Oats', per: { g: 100, p: 10, c: 60, f: 7 }, sv: [{ n: '100 g', m: 1 }] }, sn: '100 g', sm: 1, q: 1 }] }] };
    for (const W of [390, 320]) {
      const { c, page } = await ctx(seed, { ctx: { viewport: { width: W, height: W === 320 ? 568 : 844 } }, frHide: true }), e0 = errors.length;
      await page.click('.fu-bar [data-v="you"]'); await settle(page);
      const read = (q) => page.evaluate((q) => { const box = document.querySelector(q), L = [...box.querySelectorAll('.fu-it')].map((b) => { const r = b.getBoundingClientRect(), i = b.querySelector('i').getBoundingClientRect(), t = b.querySelector('b'), e = b.querySelector('em'); return { id: b.id, n: t.textContent, st: e ? e.textContent : '', said: b.getAttribute('aria-label'), w: Math.round(i.width), h: Math.round(i.height), top: Math.round(i.top), mid: Math.abs((i.left + i.right) / 2 - (r.left + r.right) / 2) < 1, one: t.offsetHeight < parseFloat(getComputedStyle(t).fontSize) * 1.6 && (!e || e.offsetHeight < 18) && t.scrollWidth <= t.clientWidth + 1, press: Math.min(r.width, r.height) >= 44, svg: !!b.querySelector('svg') }; }); const R = box.getBoundingClientRect(); return { L, l: R.left, r: R.right, t: R.top, b: R.bottom, w: innerWidth, h: innerHeight, sw: document.documentElement.scrollWidth }; }, q);
      const neat = (g, cols) => g.L.length && g.L.every((x, i) => x.svg && x.mid && x.one && x.press && x.w === x.h && x.w === g.L[0].w && x.top === g.L[i - i % cols].top) && new Set(g.L.map((x) => x.n)).size === g.L.length && g.sw <= g.w;
      const you = await read('#fuYouMenu');
      ok('at ' + W + ' You is one card of icons, four across: a drawing over a short word, every one the same box, none cut or on two lines, each saying its whole name', neat(you, 4) && you.L.map((x) => x.n).join() === 'Weight,Recipes,Meals,Products,Solva,Water,Appearance,Settings' && you.L[2].said === 'Your meals, 1' && you.L[3].said === 'Add products, Add' && await page.locator('#fuYou .fu-yrow').count() === 0, you);
      await page.click('#fuRowSet'); await settle(page);
      const set = await read('#fuYouSet');
      /* AN IPHONE UP TO iOS 26.0 SHUT THESE CARDS TO THEIR TITLES: their body was a share of a height (flex-basis 0%), which this browser reads
         as the content and WebKit read as nothing. So the basis itself is what is held, with a card too tall for the phone still scrolling */
      const mid = await page.evaluate(async () => { const w = (t) => new Promise((r) => setTimeout(r, t)), out = [];
        const one = async (n, go) => { fuCloseAll(); await w(400); go(); await w(60); const s = document.querySelector('.fu-sheet.is-mid.is-up'), b = s.querySelector('.fu-sh-bd'), c = getComputedStyle(b); out.push([n, c.flexBasis, c.flexShrink, b.clientHeight >= b.scrollHeight - 1, s.offsetHeight <= innerHeight - 48, c.overflowY]); };
        await one('calories', () => fuCalSheet(tk())); await one('units', () => fuYouSheet('Units', 'fuYouUnits', fuYouUnits, null, true));
        await one('tall', () => { const d = document.createElement('div'); d.style.height = '2000px'; fuSheet({ mid: true, title: 'Tall', body: d }); });
        await one('settings', () => fuYouSheet('Settings', 'fuYouSet', fuYouSet, null, true)); await w(400); return out; });
      ok('at ' + W + ' every card in the middle is as tall as what is in it, not a share of a height an iPhone reads as nothing, and one too tall scrolls', mid.length === 4 && mid.every((x) => x[1] === 'auto' && x[2] === '1' && x[4] && x[5] === 'auto' && x[3] === (x[0] !== 'tall')), mid);
      ok('at ' + W + ' Settings is a card in the middle of the screen, three icons across, with the page still there behind it', neat(set, 3) && Math.abs((set.l + set.r) / 2 - set.w / 2) < 1 && Math.abs((set.t + set.b) / 2 - set.h / 2) < 2 && set.t > 40 && set.l >= 16 && set.L.map((x) => x.n).join() === 'Units,Food search,Backup,Import', set);
      const lit = await page.evaluate(() => { const on = document.querySelector('#fuSetOff'), un = document.querySelector('#fuRowUnits'); return { on: window.__litIn(on, '--log'), un: !window.__litIn(un, '--log'), role: on.getAttribute('role'), ck: on.getAttribute('aria-checked'), t: on.querySelector('em').textContent }; });
      await page.click('#fuSetOff'); await settle(page);
      const off = await page.evaluate(() => { const b = document.querySelector('#fuSetOff'); return { S: S.off, ck: b.getAttribute('aria-checked'), t: b.querySelector('em').textContent, foc: document.activeElement === b }; });
      await page.click('#fuSetOff'); await settle(page);
      const again = await page.evaluate(() => ({ S: S.off, said: document.getElementById('fuToast').textContent }));
      ok('at ' + W + ' one that is on is lit in the app colour and says On, a press turns it off and back, and turning it on says what it does', lit.on && lit.un && lit.role === 'switch' && lit.ck === 'true' && lit.t === 'On' && off.S === false && off.ck === 'false' && off.t === 'Off' && off.foc && again.S === true && /looked up online/.test(again.said), { lit, off, again });
      await page.click('#fuRowUnits'); await settle(page);
      const two = await page.evaluate(() => ({ n: stack.map((x) => x.id).join(), seen: [...document.querySelectorAll('.fu-sheet.is-mid')].map((x) => +getComputedStyle(x).opacity).join(), dim: [...document.querySelectorAll('.fu-scrim')].filter((x) => getComputedStyle(x).backgroundColor !== 'rgba(0, 0, 0, 0)').length }));
      await page.click('#fuUnits [data-u="b"] button[data-v="lb"]'); await settle(page); await page.keyboard.press('Escape'); await settle(page);
      const bk = await page.evaluate(() => ({ n: stack.map((x) => x.id).join(), seen: +getComputedStyle(document.getElementById('fuYouSet')).opacity, st: document.querySelector('#fuRowUnits em').textContent }));
      ok('at ' + W + ' Units opens in its place, one card up and the page dimmed once, and closing it gives Settings back with the new unit on it', two.n === 'fuYouSet,fuYouUnits' && two.seen === '0,1' && two.dim === 1 && bk.n === 'fuYouSet' && bk.seen === 1 && /lb/.test(bk.st), { two, bk });
      await page.keyboard.press('Escape'); await settle(page);
      /* the goal and how active you are are picked the same way */
      await page.click('#fuTargetCard'); await settle(page);
      const pk = await page.evaluate(() => { const f = (g) => [...g.querySelectorAll('.fu-it')].map((b) => b.querySelector('b').textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join(); return [...document.querySelectorAll('#fuYouTarget .fu-gpk')].map(f); });
      const act = await page.$('#fuYouTarget .fu-gpk [data-v="3"]'); if (act) { await act.click(); await settle(page); }
      const ac2 = await page.evaluate(() => [S.tg.act, (document.querySelector('#fuYouTarget .fu-gpk [data-v="3"]') || { getAttribute() {} }).getAttribute('aria-pressed'), document.documentElement.scrollWidth <= innerWidth].join());
      ok('at ' + W + ' the goal and the activity level are icons to pick from, lit where they stand, and a press moves it', pk.join('|') === 'Lose,Maintain*,Gain|Low,Medium*,High,Very high' && ac2 === '3,true,true', { pk, ac2 });
      await page.evaluate(() => { fuCloseAll(); fuDayW(tk()).e.push({ id: 'z', m: 'b', fd: fuBaseFood(BASE[0]), sn: '100 g', sm: 1, q: 1, t: 1 }); fuSave(); fuGo('today'); }); await settle(page);
      await page.click('[data-meal="b"] .fu-mdot'); await settle(page);
      const mn = await read('#fuMealMenu'), mh = await page.evaluate(() => { const d = [...document.querySelectorAll('#fuMealMenu svg')].map((x) => x.innerHTML); return { t: document.querySelector('#fuMealMenu h2').textContent, own: new Set(d).size === d.length, role: [...document.querySelectorAll('#fuMealMenu button')].every((b) => b.getAttribute('role') === 'menuitem'), shade: document.querySelectorAll('.fu-popx').length }; });
      ok('at ' + W + ' a meal\'s ••• is the same card of icons in the middle, headed by the meal, each with a drawing of its own', neat(mn, 4) && mh.t === 'Breakfast' && mh.own && mh.role && mh.shade === 1 && Math.abs((mn.t + mn.b) / 2 - mn.h / 2) < 2, { mn, mh });
      await page.mouse.click(W / 2, 12); await settle(page);
      ok('and a press beside it puts it away, shade and all', await page.locator('.fu-pop, .fu-popx').count() === 0);
      /* THE BIN, on request, asks on the red card, says what goes, and has an Undo */
      const bin = () => page.evaluate(() => { const d = fuDayOf(tk()), a = document.querySelector('#fuAskS'); return { menu: !!document.querySelector('#fuMmdel'), ask: a ? a.querySelector('h2').textContent + '|' + a.querySelector('.fu-p').textContent + '|' + [...a.querySelectorAll('.fu-sh-ft button')].map((b) => b.textContent).join() : '', red: !!a && a.classList.contains('is-rm') && !!a.querySelector('.fu-bad'), n: document.querySelectorAll('#fuAskS').length, ids: d.e.map((x) => x.id).join(), w: d.w.join(), toast: document.querySelector('#fuToast').classList.contains('is-up') ? document.querySelector('#fuToast span').textContent : '' }; });
      const had = await page.evaluate(() => JSON.stringify(fuDayOf(tk())));
      await page.evaluate(() => { const f = (id, m) => ({ id, m, fd: fuBaseFood(BASE[0]), sn: '100 g', sm: 1, q: 1, t: 1 }), d = fuDayW(tk()); d.e = [f('b1', 'b'), f('l1', 'l'), f('b2', 'b')]; d.w = [250]; document.querySelector('#fuToast').classList.remove('is-up'); fuSave(); fuRender(); }); await settle(page);
      await page.click('[data-meal="b"] .fu-mdot'); await settle(page);
      await page.evaluate(() => { const b = document.querySelector('#fuMmdel'); b.click(); b.click(); }); await page.waitForTimeout(450); const b1 = await bin();
      ok('at ' + W + ' a meal\'s bin asks once on the red card, a double tap is still only the asking, and nothing has gone', /^Delete breakfast\?\|2 foods, .*\|Keep it,Delete$/.test(b1.ask) && b1.red && b1.n === 1 && !b1.menu && b1.ids === 'b1,l1,b2' && !b1.toast, b1);
      const fits = await page.evaluate(() => { const a = document.querySelector('#fuAskS').getBoundingClientRect(), g = document.querySelector('#fuAskS .is-log').getBoundingClientRect(); return a.top >= 0 && a.bottom <= innerHeight && a.left >= 0 && a.right <= innerWidth && g.bottom <= innerHeight && g.height >= 44; });
      ok('at ' + W + ' the red card is whole on the screen with its button', fits);
      await page.click('#fuAskS .fu-sh-ft .fu-btn:not(.is-log)'); await settle(page); const b4 = await bin();
      ok('Keep it keeps it', b4.ids === 'b1,l1,b2' && !b4.ask, b4);
      await page.click('[data-meal="b"] .fu-mdot'); await settle(page); await page.click('#fuMmdel'); await settle(page); if (await page.$('#fuAskS .is-log')) await page.click('#fuAskS .is-log'); await settle(page); const b2 = await bin();
      ok('Delete takes out all of that meal and nothing else, says so and shuts', b2.ids === 'l1' && b2.w === '250' && b2.toast === 'Deleted breakfast' && !b2.ask && await page.locator('.fu-popx').count() === 0, b2);
      await page.evaluate(() => { fuDayW(tk()).e.push({ id: 'new', m: 'b', fd: fuBaseFood(BASE[0]), sn: '100 g', sm: 1, q: 1, t: 1 }); fuSave(); fuRender(); const u = document.querySelector('#fuToast button'); if (!u.hidden) u.click(); }); await settle(page); const b3 = await bin();
      ok('Undo puts every food back where it was, and keeps what was logged since', b3.ids === 'b1,l1,b2,new' && b3.w === '250' && await page.evaluate(() => JSON.parse(localStorage.getItem('fuel2.v1')).log[tk()].e.length) === 4, b3);
      await page.evaluate((h) => { S.log[tk()] = JSON.parse(h); document.querySelector('#fuToast').classList.remove('is-up'); fuSave(); fuRender(); }, had);
      /* the card the ring opens, in kJ where the figures are longest; the meal on a food's page; and how the app looks */
      await page.evaluate(() => { S.un.e = 'kJ'; fuSave(); fuRender(); }); await calOpen(page);
      const cal = await read('#fuDayCal');
      ok('at ' + W + ' the calories are the same card, every figure whole on one line in kJ', await page.evaluate(() => { const c = document.querySelector('#fuDayCal'), L = [...c.querySelectorAll('.fu-csr, .fu-csl')]; return L.map((x) => x.querySelector('span').textContent).join() === 'Goal,Eaten,Left,Cheat day' && L.every((x) => [...x.querySelectorAll('span, b')].every((e) => { const g = document.createRange(); g.selectNodeContents(e); return g.getClientRects().length === 1 && e.scrollWidth <= e.clientWidth + 1; }) && x.getBoundingClientRect().right <= c.getBoundingClientRect().right) && c.scrollWidth <= c.clientWidth; }), cal);
      await page.evaluate(() => { S.un.e = 'kcal'; fuCloseAll(); fuSave(); fuRender(); fuFoodSheet(fuBaseFood(BASE[0]), { meal: 'l', day: tk() }); }); await settle(page);
      await page.click('#fuFood .fu-mealtap'); await settle(page); const fm = await read('#fuWhich'); await page.click('#fuWhich .fu-popi:nth-child(4)'); await settle(page);
      await page.click('#fuFoodGo'); await settle(page);
      const fmv = await page.evaluate(() => fuDayOf(tk()).e.map((x) => x.m).join());
      ok('at ' + W + ' a food\'s page picks its meal from the same four icons, and that is the meal it is logged to', neat(fm, 4) && fmv === 'b,s', { fm, fmv });
      await page.evaluate(() => { fuCloseAll(); fuYouSheet('Backup', 'fuYouData', fuYouData, null, true); }); await settle(page); const bk2 = await read('#fuYouData');
      await page.evaluate(() => { fuCloseAll(); $('#fuRowLook') || fuGo('you'); $('#fuRowLook').click(); }); await settle(page); const lk = await page.evaluate(() => { const b = [...document.querySelectorAll('#fuIco button')].map((x) => x.getBoundingClientRect()), s = document.querySelector('.fu-sheet.is-mid.is-up').getBoundingClientRect(); return { n: b.length, in: b.every((x) => x.left >= s.left && x.right <= s.right && x.width >= 44 && x.height >= 44), mid: Math.abs((s.left + s.right) / 2 - innerWidth / 2) < 1, whole: s.top >= 0 && s.bottom <= innerHeight, sw: document.documentElement.scrollWidth <= innerWidth }; });
      ok('at ' + W + ' and so is the backup, and Appearance is a card in the middle with its seven icons', neat(bk2, 2) && bk2.L.map((x) => x.said).join() === 'Copy a backup,Restore a backup' && lk.n === 7 && lk.in && lk.mid && lk.whole && lk.sw, { bk2, lk });
      await page.evaluate(() => fuCloseAll()); await settle(page);
      ok('nothing threw at ' + W, errors.slice(e0).length === 0, errors.slice(e0));
      await c.close();
    }
  }

  /* ── THE CALENDAR IS A SOFT LIGHT BEHIND EACH DATE, AND THE ICONS CHANGE WHAT THE LIGHT SHOWS.
     The month is planted on a day that is not the 1st and a week that has a day with nothing on it,
     so a full light, a small one and none at all are each on screen ── */
  {
    console.log('\n  the calendar');
    const T1 = { v: 1, tg: { goal: 'own', own: { p: 160, c: 200, f: 60 }, cm: 180, age: 30, sex: 'm', act: 1 } };
    const at15 = () => { const n = new Date(2026, 9, 15, 12, 0).getTime(), R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [n])); } static now() { return n; } }; };
    const plant = (page) => page.evaluate(() => {
      const D = (d) => '2026-10-' + ('0' + d).slice(-2), e = (id, k, p) => ({ id, m: 'l', fd: { id: 'x' + id, n: 'Planted', per: { g: 100, k, p, c: 10, f: 5 }, sv: [] }, sn: '100 g', sm: 1, q: 1, t: 1 });
      const E = (d, k, p) => { fuDayW(D(d)); S.log[D(d)].e = [e('q' + d, k, p)]; };
      const gk = fuTarget(D(1)).k; E(10, gk, 160); E(11, gk / 2, 80); E(12, gk, 155); E(14, gk, 40); E(15, gk / 4, 160);
      S.lift = { at: Date.now(), days: { [D(11)]: { n: 1, m: 60 }, [D(13)]: { n: 1, m: 45 } }, bw: null }; S.un.e = 'kcal'; S.cheat = [D(12)]; fuSave(); fuRender();
    });
    const see = (page) => page.evaluate(() => { const R = getComputedStyle(document.documentElement), tok = (v) => R.getPropertyValue(v).trim(), C = { [tok('--log')]: 'log', [tok('--ch')]: 'ch' };
      /* every day with something to say: how full it is, and the colour of a lit one; 0 is a day that is there and not lit */
      const o = {}; document.querySelectorAll('#fuGrid button').forEach((b) => { if (b._v === undefined || b._v === null) return; const s = getComputedStyle(b, '::before'), lit = b.classList.contains('is-lit') && +s.opacity > .25; o[+b.dataset.day.slice(-2)] = lit ? Math.round(b._v * 100) + C[getComputedStyle(b).getPropertyValue('--bc').trim()] : '0'; });
      const K = [...document.querySelectorAll('#fuCalK .fu-it')], on = K.filter((b) => b.getAttribute('aria-pressed') === 'true');
      return { bars: JSON.stringify(o), ico: K.map((b) => b.querySelector('b').textContent + ' ' + b.querySelector('em').textContent).join(), on: on.map((b) => b.dataset.v).join(), tint: on.map((b) => window.__litIn(b, '--ch') ? 'ch' : window.__litIn(b, '--log') ? 'log' : '').join(), top: Math.round(document.querySelector('#fuCalK').getBoundingClientRect().top + scrollY), over: document.documentElement.scrollWidth - innerWidth, h: document.querySelector('#fuCal h1').textContent, focus: document.activeElement.dataset.v || document.activeElement.getAttribute('aria-label') || '' }; });
    const open = async (x) => { const o = await ctx(T1, { ctx: x || {} }); await o.c.addInitScript(at15); await o.page.reload(); await o.page.waitForTimeout(500); return o; };
    for (const W of [390, 320]) {
      const e0 = errors.length, { c, page } = await open({ viewport: { width: W, height: 844 } });
      await plant(page); await page.click('.fu-bar [data-v="cal"]'); await page.waitForTimeout(1600);
      /* worked out from the record itself, never from the page: what was eaten over that day's goal */
      const want = await page.evaluate(() => { const out = { k: {}, p: {} }; [10, 11, 12, 14, 15].forEach((d) => { const k = '2026-10-' + d, t = fuDayTot(k), g = fuTarget(k), v = (a, b) => Math.round(Math.min(1, a / b) * 100); out.k[d] = v(t.k, g.k) + (fuCheat(k) ? 'ch' : 'log'); out.p[d] = v(t.p, g.p) + 'log'; }); return out; });
      const R = {}; for (const v of ['k', 'p', 't', 'c']) { await page.click('#fuCalK [data-v="' + v + '"]'); await settle(page); R[v] = await see(page); }
      ok('at ' + W + ' the heading is the month and four icons carry its figures', R.k.h === 'October 2026' && R.k.ico === 'Calories 1,485,Protein 3 of 5,Training 2,Cheat days 1' && R.k.over <= 0, R.k);
      ok('at ' + W + ' Calories: how far each day got towards its goal, the cheat day in its own colour, and no light on a day with no food', JSON.stringify(want.k) === R.k.bars && R.k.on === 'k', R.k.bars);
      ok('at ' + W + ' Protein: how far each day got towards its protein', JSON.stringify(want.p) === R.p.bars && R.p.on === 'p' && R.p.tint === 'log', R.p.bars);
      ok('at ' + W + ' Training: the days you trained, food or none, and no light on the others', R.t.bars === '{"10":"0","11":"100log","12":"0","13":"100log","14":"0","15":"0"}' && R.t.on === 't' && R.t.tint === 'log', R.t.bars);
      ok('at ' + W + ' Cheat days: that day alone', R.c.bars === '{"10":"0","11":"0","12":"100ch","14":"0","15":"0"}' && R.c.on === 'c' && R.c.tint === 'ch', R.c.bars);
      /* a month with six weeks in it and one with five: the icons stay under the finger */
      await page.click('#fuCalK [data-v="k"]'); const tops = [R.k.top];
      for (let i = 0; i < 2; i++) { await page.click('#fuCal [aria-label="Month before"]'); await settle(page); const q = await see(page); tops.push(q.top); if (i === 1) R.aug = q; }
      const six = await page.evaluate(() => { const b = [...document.querySelectorAll('#fuGrid button')].pop().getBoundingClientRect(), k = document.querySelector('#fuCalK').getBoundingClientRect(); return { rows: Math.ceil(document.querySelectorAll('#fuGrid > *').length / 7), clear: k.top - b.bottom }; });
      ok('at ' + W + ' the icons never move, whichever is picked and however many weeks the month has', new Set([...tops, R.p.top, R.t.top, R.c.top]).size === 1 && six.rows === 6 && six.clear >= 0, { tops, six });
      ok('at ' + W + ' an empty month says so and lights nothing', R.aug.h === 'August 2026' && R.aug.bars === '{}' && R.aug.ico === 'Calories None yet,Protein None yet,Training 0,Cheat days 0', R.aug);
      ok('nothing threw on the calendar at ' + W, errors.slice(e0).length === 0, errors.slice(e0)); await c.close();
    }
    { const { c, page } = await open(); await plant(page); await page.click('.fu-bar [data-v="cal"]'); await page.waitForTimeout(1600);
      const look = await page.evaluate(() => { const a = [...document.querySelectorAll('#fuCal .fu-calh .fu-rb')], n = document.querySelector('#fuGrid .is-now'), g = getComputedStyle(n, '::before'), s0 = (k) => { const b = document.querySelector('#fuGrid [data-day="2026-10-' + k + '"]'); return [+b.style.getPropertyValue('--o'), +b.style.getPropertyValue('--s')]; }; return { bare: a.map((b) => { const s = getComputedStyle(b), r = b.getBoundingClientRect(); return s.backgroundColor === 'rgba(0, 0, 0, 0)' && s.boxShadow === 'none' && s.borderTopWidth === '0px' && r.width >= 44 && r.height >= 44; }), white: /rgba\(255, 255, 255/.test(g.backgroundImage) && !/color\(|107/.test(g.backgroundImage), round: g.borderRadius, now: getComputedStyle(n).boxShadow, edge: getComputedStyle(n).borderTopWidth, cur: n.getAttribute('aria-current'), day: n.getBoundingClientRect().height, full: s0(10), half: s0(11), card: document.querySelectorAll('#fuCal .fu-card').length, nxt: a[1].disabled }; });
      ok('the arrows are only arrows, today is a white light and not an outline, and a day that got there glows more than one that got half way', look.bare.every(Boolean) && look.white && look.round === '50%' && look.now === 'none' && look.edge === '0px' && look.cur === 'date' && look.day >= 44 && look.full[0] > look.half[0] + .3 && look.full[1] > look.half[1] && look.card === 1 && look.nxt, look);
      /* in place: the page and the days are the same ones, and the bars move rather than jump */
      const mv = await page.evaluate(async () => { const g = document.querySelector('#fuGrid'), b = document.querySelector('#fuCalK [data-v="t"]'), w = () => +getComputedStyle(g.querySelector('[data-day="2026-10-10"]'), '::before').opacity, w0 = w(); b.focus(); b.click(); await new Promise((r) => setTimeout(r, 120)); const mid = w(); await new Promise((r) => setTimeout(r, 400)); return { same: g === document.querySelector('#fuGrid'), w0, mid, end: w(), focus: document.activeElement === b, said: g.querySelector('[data-day="2026-10-11"]').getAttribute('aria-label') }; });
      ok('an icon changes the lights in place and they fade there, with the focus kept', mv.same && mv.w0 > .9 && mv.mid > .02 && mv.mid < mv.w0 - .02 && mv.end === 0 && mv.focus && /, trained$/.test(mv.said), mv);
      const fade = await page.evaluate(async () => { document.querySelector('#fuCal [aria-label="Month before"]').click(); await new Promise((r) => setTimeout(r, 90)); const o = document.querySelector('.fu-calb .fu-pgo'), n = document.querySelector('#fuGrid'), x = { two: document.querySelectorAll('.fu-calb .fu-grid').length, out: o && +getComputedStyle(o).opacity, in0: +getComputedStyle(n).opacity, inert: o && o.inert && !o.id }; await new Promise((r) => setTimeout(r, 500)); return { ...x, left: document.querySelectorAll('.fu-calb .fu-grid').length, end: getComputedStyle(n).opacity, h: document.querySelector('#fuCal h1').textContent }; });
      ok('an arrow lets one month fade into the next', fade.two === 2 && fade.out > 0 && fade.out < 1 && fade.in0 < 1 && fade.inert && fade.left === 1 && fade.end === '1' && fade.h === 'September 2026', fade);
      await page.click('#fuCal [aria-label="Month after"]'); await settle(page);
      const back = await see(page); ok('back at this month the arrow on goes quiet and the focus goes to the other', back.h === 'October 2026' && back.focus === 'Month before' && back.on === 't', back);
      await page.click('#fuCalK [data-v="p"]'); const sp = await page.getAttribute('#fuGrid [data-day="2026-10-11"]', 'aria-label');
      ok('on Protein a day is read out with its protein', sp === '11 October, 80 g protein, trained', sp);
      /* no goal, and nothing from Solva: the icons say what to do and the lights claim nothing */
      const none = await page.evaluate(() => { S.lift = null; S.tg = { goal: '', cm: 0, age: 0, sex: '', act: 0 }; fuRender(); return [...document.querySelectorAll('#fuCalK .fu-it em')].map((x) => x.textContent).join() + '|' + [...document.querySelectorAll('#fuGrid button.is-lit')].length; });
      await page.click('#fuCalK [data-v="t"]'); await settle(page);
      ok('with no goal Protein asks for one, and with no Solva Training is the way to connect it', /^1,485,Set a goal,Connect,1\|0$/.test(none) && await page.evaluate(() => stack.map((x) => x.id).join() === 'fuYouLift' && document.querySelector('#fuCalK [aria-pressed="true"]').dataset.v === 'p'), none);
      await c.close(); }
    { const { c, page } = await open({ reducedMotion: 'reduce' }); await plant(page); await page.click('.fu-bar [data-v="cal"]'); await page.waitForTimeout(60);
      const rm = await page.evaluate(() => { const f = document.querySelector('#fuGrid [data-day="2026-10-10"]'), o = () => +getComputedStyle(f, '::before').opacity, a = o(); document.querySelector('#fuCalK [data-v="t"]').click(); const z = o(); document.querySelector('#fuCal [aria-label="Month before"]').click(); return { a, z, n: document.querySelectorAll('.fu-calb .fu-grid').length }; });
      ok('under Reduce Motion nothing slides and nothing fades', rm.a > .9 && rm.z === 0 && rm.n === 1, rm); await c.close(); }
  }

  /* ── PROGRESS IS ONE BIG CHART AND THE ICONS CHANGE IT, chosen off three drawn over the real
     page. It was six cards of charts down two screens. Every figure below is worked out by hand
     from the five days planted, never read back off the page ── */
  {
    console.log('\n  progress is one chart');
    const T0 = { v: 1, seen: true, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1, own: { p: 150, c: 215, f: 60 } } };
    /* five days of food: kcal 1,600 to 2,400, protein 100 140 150 200 160; two of them trained,
       which put 200 and 300 on those days' goals: 2,000 and 500 over the thirty is 2,017 */
    const plant = (page) => page.evaluate(() => {
      const D = (n) => ymd(addDays(today(), -n)), e = (k, p, c, f) => ({ id: 'x' + k + p, m: 'l', fd: { n: 'Lunch', per: { g: 0, k, p, c, f }, sv: [{ n: '1 serving', m: 1 }] }, sn: '1 serving', sm: 1, q: 1 });
      [[4, 1600, 100, 210, 40], [3, 2000, 140, 210, 66], [2, 2400, 150, 285, 73], [1, 2200, 200, 200, 66], [0, 1800, 160, 200, 40]].forEach((d) => { const day = fuDayW(D(d[0])); day.e = [e(d[1], d[2], d[3], d[4])]; });
      S.wlog = { [D(20)]: 82, [D(6)]: 81, [D(0)]: 80 }; [[2, 3000], [1, 2000], [0, 1000]].forEach((w) => { fuDayW(D(w[0])).w = [w[1]]; });
      S.lift = { at: Date.now(), days: { [D(3)]: { n: 1, m: 60 }, [D(1)]: { n: 2, m: 90 } }, bw: null }; fuSave(); fuRender();
    });
    /* the last five days as they are drawn, read off the canvas: how tall each line stands and its colour, w white, c the
       app's, d dim, o the point of a day with nothing on it */
    const LINES = (g) => { const cv = g.querySelector('canvas'), x = cv && cv._x; if (!x || !x.bars) return { n: x ? (x.mac || x.line || []).length : 0, H: [], on: '' }; const D = cv.width / cv.offsetWidth, c = cv.getContext('2d'), PD = parseFloat(getComputedStyle(cv.parentNode).getPropertyValue('--pad')), n = x.bars.length, pitch = (cv.offsetWidth - PD * 2) / n, B = cv.offsetHeight - 6, H = [], on = [], m = getComputedStyle(document.documentElement).getPropertyValue('--log').trim().match(/^#(..)(..)(..)$/).slice(1).map((v) => parseInt(v, 16));
      for (let i = n - 5; i < n; i++) { const X = Math.floor((PD + pitch * (i + .5)) * D), col = c.getImageData(X, 0, 1, cv.height).data, a = (y) => col[y * 4 + 3]; if (x.bars[i] === null) { H.push(0); on.push('o'); continue; } let mx = 0; for (let v = 0; v < cv.height; v++) mx = Math.max(mx, a(v)); const dim = mx < 150; let y = 0; while (y < cv.height && a(y) < (dim ? 50 : 215)) y++; H.push(Math.round((B - y / D) * 10) / 10); const q = Math.round(y + (B * D - y) * .18) * 4, p = [col[q], col[q + 1], col[q + 2]]; on.push(dim ? 'd' : p.every((v) => v > 235) ? 'w' : p.every((v, j) => Math.abs(v - m[j]) < 40) ? 'c' : '?'); }
      return { n, H, on: on.join('') }; };
    const at = (page) => page.evaluate((src) => { const LINES = (0, eval)('(' + src + ')'), g = document.querySelector('#fuPg'), f = (q) => (g.querySelector(q) || {}).textContent, k = document.querySelector('#fuPgK').getBoundingClientRect(), in0 = (x) => { const r = x.getBoundingClientRect(); return r.left >= 15.5 && r.right <= innerWidth - 15.5; }, L = [...g.querySelectorAll('.fu-pgh > *, .fu-pgw, .fu-pgs')]; window.__lines = window.__lines || LINES; return { big: f('.fu-pgh b'), u: f('.fu-pgh span'), sub: [...g.querySelector('.fu-pgs').childNodes].map((x) => x.textContent).join('|'), said: g.getAttribute('aria-label'), top: Math.round(k.top + scrollY), lit: [...document.querySelectorAll('#fuPgK [aria-pressed="true"]')].map((b) => b.dataset.v).join(), ...window.__lines(g), fits: L.every(in0) && g.querySelector('.fu-pgs').scrollWidth <= g.querySelector('.fu-pgs').clientWidth && document.documentElement.scrollWidth <= innerWidth, apart: !g.querySelector('.fu-pgw') || g.querySelector('.fu-pgh').lastElementChild.getBoundingClientRect().right + 6 <= g.querySelector('.fu-pgw').getBoundingClientRect().left }; }, LINES.toString());
    for (const W of [390, 320]) {
      const { c, page } = await ctx(T0, { ctx: { viewport: { width: W, height: W === 320 ? 568 : 844 } }, frHide: true }), e0 = errors.length;
      await plant(page); await page.click('.fu-bar [data-v="prog"]'); await settle(page);
      const ico = await page.evaluate(() => [...document.querySelectorAll('#fuPgK .fu-it')].map((b) => b.querySelector('b').textContent + ' ' + b.querySelector('em').textContent).join());
      ok('at ' + W + ' Progress is one chart and six icons, each with its figure for the range on it', ico === 'Calories 2,000,Macros P 150 g,Protein 3 of 5,Training 3,Weight 80 kg,Water 2 L' && await page.locator('#fuProg .fu-chart').count() === 1, ico);
      const R = {}; for (const v of ['k', 'm', 'p', 't', 'w', 'a']) { await page.evaluate((v) => document.querySelector('#fuPgK [data-v="' + v + '"]').click(), v); await page.waitForTimeout(1100); R[v] = await at(page); }
      ok('at ' + W + ' an icon turns the chart to its own: the figure, what it is and a line under it, right for the days planted', R.k.big + R.k.u + '/' + R.k.sub === '2,000kcal a day/Goal 2,000 \u00b7 5 days logged' && R.m.big + R.m.u + '/' + R.m.sub === '150g protein a day/221 g carbs \u00b7 57 g fat' && R.p.big + R.p.u + '/' + R.p.sub === '3of 5 days/Protein goal reached \u00b7 150 g a day' && R.t.big + R.t.u === '3sessions' && R.t.sub === '150 minutes \u00b7 500 kcal burned' && R.w.big + R.w.u + '/' + R.w.sub === '80kg/\u22122 kg in this range' && R.a.big + R.a.u + '/' + R.a.sub === '2L a day/Goal 3 L', R);
      ok('at ' + W + ' only the one pressed is lit, the icons never move, and nothing is cut or runs off the side', Object.keys(R).every((v) => R[v].lit === v && R[v].top === R.k.top && R[v].fits && R[v].apart), R);
      const near = (a, b) => Math.abs(a / b - 1) < .035, h = R.k.H;
      ok('at ' + W + ' the lines are as tall as their days, today white, and on Protein only the days that reached it lit', near(h[0] / h[2], 1600 / 2400) && near(h[1] / h[2], 2000 / 2400) && near(h[4] / h[2], 1800 / 2400) && R.k.on === 'ccccw' && near(R.p.H[0] / R.p.H[3], .5) && R.p.on === 'ddccw' && near(R.a.H[4] / R.a.H[2], 1 / 3) && near(R.t.H[1] / R.t.H[3], 60 / 90) && R.t.H[0] === 0, { k: R.k, p: R.p, a: R.a.H, t: R.t.H });
      /* training's own card goes under the icons, and only there */
      await page.evaluate(() => document.querySelector('#fuPgK [data-v="t"]').click()); await settle(page);
      const vs = await page.evaluate(() => ({ t: [...document.querySelectorAll('#fuPgT .fu-trvs b')].map((x) => x.textContent).join(), under: document.querySelector('#fuPgT').getBoundingClientRect().top >= document.querySelector('#fuPgK').getBoundingClientRect().bottom - 1 }));
      await page.evaluate(() => document.querySelector('#fuPgK [data-v="k"]').click()); await settle(page);
      ok('at ' + W + ' Training days against Rest days is under the icons, and goes with it', vs.t === '2,100,1,933' && vs.under && await page.locator('#fuPgT').count() === 0, vs);
      /* the widest units there are */
      const wide = await page.evaluate(() => { S.un.e = 'kJ'; S.un.b = 'st'; S.un.w = 'floz'; const out = []; ['k', 'm', 'p', 't', 'w', 'a'].forEach((v) => { progV = v; fuRenderNow(); const g = document.querySelector('#fuPg'), w = g.querySelector('.fu-pgw'), e = g.querySelector('.fu-pgh').lastElementChild.textContent ? g.querySelector('.fu-pgh').lastElementChild : g.querySelector('.fu-pgh b'), s = g.querySelector('.fu-pgs'); out.push([v, g.querySelector('.fu-pgh').textContent, e.getBoundingClientRect().right <= (w ? w.getBoundingClientRect().left - 4 : innerWidth - 15.5), s.scrollWidth <= s.clientWidth, [...document.querySelectorAll('#fuPgK em')].every((x) => x.scrollWidth <= x.clientWidth + 1 && x.getClientRects().length === 1)]); }); S.un.e = 'kcal'; S.un.b = 'kg'; S.un.w = 'L'; progV = 'k'; fuRenderNow(); return out; });
      ok('at ' + W + ' and it holds in kilojoules, stones and fluid ounces', wide.every((x) => x[2] && x[3] && x[4]), wide);
      /* a range turns the chart and leaves the icon picked */
      await page.evaluate(() => document.querySelector('#fuPgK [data-v="a"]').click()); const n = []; for (const i of [0, 2, 1]) { await page.click('#fuProg .fu-seg button >> nth=' + i); await settle(page); const a = await at(page); n.push(a.n + a.lit); }
      ok('at ' + W + ' Week, Month and 3 months are that many days, on the icon already picked', n.join() === '7a,90a,30a', n);
      ok('nothing threw at ' + W, errors.slice(e0).length === 0, errors.slice(e0));
      if (W === 390) {
        /* IT FADES, on the same page: the icon pressed is the same node and keeps the keyboard */
        await page.evaluate(() => document.querySelector('#fuPgK [data-v="k"]').click()); await settle(page);
        const fade = await page.evaluate(() => new Promise((res) => { const b = document.querySelector('#fuPgK [data-v="w"]'); b.focus(); b.click(); const L = []; const t0 = performance.now(); (function f() { const g = document.querySelector('#fuPg .fu-pgo'), x = document.querySelector('#fuPg > .fu-pgh'); L.push([g ? +getComputedStyle(g).opacity : null, +getComputedStyle(x).opacity]); if (performance.now() - t0 < 600) requestAnimationFrame(f); else res({ start: L[0], mid: L.some((q) => q[1] > .1 && q[1] < .9), out: L.some((q) => q[0] !== null && q[0] > .1 && q[0] < .9), end: L[L.length - 1], same: document.activeElement === b && b.isConnected, ids: document.querySelectorAll('#fuPg').length }); })(); }));
        ok('the old chart fades out as the new one fades in, and the icon keeps the keyboard', fade.mid && fade.out && fade.start[1] < .2 && fade.end[0] === null && fade.end[1] === 1 && fade.same && fade.ids === 1, fade);
        await page.click('#fuLogW'); await settle(page); await page.fill('#fuWIn', '79'); await page.click('#fuWGo'); await settle(page); const lw = await at(page);
        ok('Log weight is on the weight chart, and the figure, its line and its icon follow', lw.big === '79' && lw.sub === '\u22123 kg in this range' && await txt(page, '#fuPgK [data-v="w"] em') === '79 kg' && lw.lit === 'w', lw);
        const few = await page.evaluate(() => { const k = Object.keys(S.wlog), keep = JSON.stringify(S.wlog), o = []; S.wlog = { [tk()]: 79 }; fuRenderNow(); o.push([document.querySelector('.fu-pgs').textContent, document.querySelectorAll('#fuPg canvas').length, document.querySelector('#fuPg canvas')._x.line.filter((v) => v !== null).length]); S.wlog = { '2020-01-01': 79 }; fuRenderNow(); o.push([document.querySelector('.fu-pgs').textContent, document.querySelector('.fu-pgn').textContent, document.querySelectorAll('#fuPg canvas').length]); S.wlog = JSON.parse(keep); fuRenderNow(); return o; });
        ok('one weigh-in is a dot, and none in the range says so instead of a line', few[0].join('|') === 'One weigh-in in this range|1|1' && few[1].join('|') === 'No weigh-ins in this range|No weigh-ins to draw yet|0', few);
      }
      await c.close();
    }
    {
      /* a phone with nothing on it yet, and one that asks for less motion */
      const { c, page } = await ctx({ v: 1, seen: true }, { ctx: { reducedMotion: 'reduce' }, frHide: true }), e0 = errors.length;
      await page.click('.fu-bar [data-v="prog"]'); await settle(page);
      const E = []; for (const v of ['k', 'm', 'p', 'w', 'a']) { E.push(await page.evaluate((v) => { const b = document.querySelector('#fuPgK [data-v="' + v + '"]'); b.click(); return [b.querySelector('em').textContent, document.querySelector('.fu-pgh').textContent, document.querySelector('.fu-pgs').textContent, document.querySelectorAll('.fu-pgo').length, /NaN|undefined|Infinity/.test(document.querySelector('#fuProg').innerHTML)]; }, v)); }
      ok('with nothing logged every chart says so in words, no figure made up, and with less motion asked for it changes at once', E.every((x) => /^None yet$/.test(x[1]) && /Nothing logged|No water|Not logged/.test(x[2]) && x[3] === 0 && !x[4]) && E[3][0] === 'Log it' && E[0][0] === 'None yet', E);
      await page.click('#fuPgK [data-v="t"]'); await settle(page);
      const cn = await page.evaluate(() => ({ id: stack.map((x) => x.id).join(), st: document.querySelector('#fuPgK [data-v="t"] em').textContent, lit: document.querySelector('#fuPgK [aria-pressed="true"]').dataset.v }));
      ok('Training with no Solva connected is the way to connect it', cn.id === 'fuYouLift' && cn.st === 'Connect' && cn.lit === 'a', cn);
      ok('nothing threw on an empty phone', errors.slice(e0).length === 0, errors.slice(e0));
      await c.close();
    }
  }

  /* ── FROM THE QA SESSION. Faults reported from another session, each reproduced before it
     was changed: what is held is the record, or the page as measured ── */
  {
    console.log('\n  from the QA session');
    const day = { e: [{ id: 'q1', m: 'b', fd: { n: 'Zzqq oats', per: { g: 100, p: 10, c: 60, f: 7 }, sv: [{ n: '100 g', m: 1 }] }, sn: '100 g', sm: 1, q: 1 }], w: [600] };
    const seed = { v: 1, seen: true, off: true, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1, own: { p: 150, c: 200, f: 60 } }, log: { '2026-11-02': day, '2026-11-03': day }, mine: [{ id: 'qm', n: 'Zzqq bar', per: { g: 100, p: 20, c: 30, f: 10 }, sv: [{ n: '100 g', m: 1 }], src: 'mine' }] };
    const { c, page } = await ctx(seed, { frHide: true }), e0 = errors.length;
    /* M1: a backup that is not one is refused with the record untouched */
    {
      const state = () => page.evaluate(() => { const d = JSON.parse(localStorage['fuel2.v1'] || '{}'); return [Object.keys(S.log).length, S.mine.length, S.tg ? S.tg.cm : 0, Object.keys(d.log || {}).length, (d.mine || []).length].join('/'); });
      const restore = async (txt) => {
        await page.evaluate(() => { fuCloseAll(); fuRestoreSheet(); }); await settle(page);
        if (!(await page.$('#fuRestTa')) || !(await page.$('#fuRestGo'))) return 'no sheet';
        await page.fill('#fuRestTa', txt); await page.evaluate(() => document.getElementById('fuRestGo').click()); await settle(page);
        return (await page.evaluate(() => document.getElementById('fuToast').textContent.replace(/Undo$/, ''))) + ' ' + (await state());
      };
      const s0 = await state(), good = await page.evaluate(() => JSON.stringify(S));
      const bad = []; for (const t of ['{"log":5}', '{"log":"x"}', '{"log":[1]}', '{"log":true}', '{"log":{"foo":1}}', '{"log":{"2026-11-02":7}}', '{"log":{}}', '[{"log":{}}]', 'null', 'not json']) bad.push(await restore(t));
      ok('M1: a paste that is no backup ({"log":5}, {"log":"x"}, {"log":[1]}, a log of no days) is refused, and every day, food and the target are still there, on the disk too',
        s0 === '2/1/180/2/1' && bad.length === 10 && bad.every((x) => x === 'That is not a Solva Food backup ' + s0), { s0, bad });
      await page.reload(); await settle(page);
      ok('M1: and after a reload', (await state()) === s0, await state());
      const old = await restore(JSON.stringify({ log: { '2026-10-01': { e: day.e } } }));
      const emp = await restore(JSON.stringify({ v: 1, log: {}, mine: [], recent: [] }));
      const own = await restore(good);
      ok('M1: a genuine backup still restores: an older one that is only its days, one of an app with no days yet, and this phone\u2019s own', old === 'Restored 1/0//1/0' && emp === 'Restored 0/0//0/0' && own === 'Restored ' + s0, { old, emp, own });
    }
    /* C1: a second MyFitnessPal file replaces only what it covers */
    {
      const imp = async (food, wts) => { await page.evaluate(([food, wts]) => { fuCloseAll(); const ks = [...new Set(food.map((x) => x.d))].sort(); fuMfpAsk({ food, wts }, ks, Object.keys(wts).length); }, [food, wts]); await settle(page);
        if (!(await page.$('#fuMfpGo'))) return 'no sheet'; await page.evaluate(() => document.getElementById('fuMfpGo').click()); await settle(page);
        return page.evaluate(() => { const st = JSON.parse(localStorage['fuel2.v1']).log, m = (L) => [].concat(...Object.keys(L).map((k) => L[k].e.filter((x) => /^mfp:/.test(x.id)))); return [m(S.log).length, m(st).length, document.getElementById('fuToast').textContent.replace(/Undo$/, ''), Object.keys(S.log).filter((k) => S.log[k].e.some((x) => x.id === 'q1')).length].join('/'); }); };
      const dk = (i) => '2026-01-' + String(i + 1).padStart(2, '0');
      const A1 = [], B1 = []; for (let i = 0; i < 20; i++) A1.push({ d: dk(i), m: 'b', p: 20, c: 40, f: 10 }); for (let i = 20; i < 28; i++) B1.push({ d: dk(i), m: 'l', p: 30, c: 50, f: 15 });
      const r1 = await imp(A1, {});
      await page.evaluate((d) => { S.log[d].e.filter((x) => /^mfp:/.test(x.id))[0].q = 2; fuSave(); }, dk(3));
      const r2 = await imp(B1, {}), r3 = await imp([], { '2026-01-02': 80 }), r4 = await imp(A1, {});
      const kept = await page.evaluate((d) => S.log[d] ? S.log[d].e.filter((x) => /^mfp:/.test(x.id)).map((x) => x.q).join() : 'gone', dk(3));
      const r5 = await imp([{ d: dk(0), m: 'd', p: 5, c: 5, f: 5 }, { d: dk(3), m: 'b', p: 25, c: 40, f: 10 }], {});
      const after = await page.evaluate(([a, b]) => [S.log[a].e.filter((x) => /^mfp:/.test(x.id)).map((x) => x.m).join(), S.log[b].e.filter((x) => /^mfp:/.test(x.id)).map((x) => x.q + '@' + x.fd.per.p).join()], [dk(0), dk(3)]);
      ok('C1: a second MyFitnessPal file adds to the first: 20 days then the next 8 is 28, on the disk too, and what you logged yourself is still there', r1 === '20/20/Imported 20 days/2' && r2 === '28/28/Imported 8 days/2', { r1, r2 });
      ok('C1: a file with no food in it (the weigh-ins) removes no food, and says what it brought', r3 === '28/28/Imported 1 weigh-in/2', r3);
      const csv = 'Date,Meal,Protein (g),Carbohydrates (g),Fat (g)\n2026-02-01,Snacks,10,20,5\n2026-02-01,Snacks,4,6,1\n2026-02-01,Lunch,30,40,10\n';
      const d3 = await page.evaluate((c) => { const s = (x) => x.food.map((y) => [y.d, y.m, y.p, y.c, y.f].join(' ')).sort().join('|'); return [s(fuMfpParse([{ text: c }])), s(fuMfpParse([{ text: c }, { text: c }]))]; }, csv);
      ok('C1: two rows of one meal on one day in a file are added together, and the same file picked twice is not counted twice', d3[0] === '2026-02-01 l 30 40 10|2026-02-01 s 14 26 6' && d3[1] === d3[0], d3);
      ok('C1: the same file twice is not a second copy, and an amount you changed on an imported meal is kept', r4 === '28/28/Imported 20 days/2' && kept === '2', { r4, kept });
      ok('C1: on a day the new file has food for, an imported meal it no longer has goes and one whose figures changed is the new figures; other days are untouched', r5.indexOf('28/28/') === 0 && JSON.stringify(after) === JSON.stringify(['d', '1@25']), { r5, after });
      await page.evaluate(() => { Object.keys(S.log).forEach((k) => { S.log[k].e = S.log[k].e.filter((x) => !/^mfp:/.test(x.id)); fuTidy(k); }); fuSave(); fuCloseAll(); fuRender(); }); await settle(page);
    }
    /* A SECOND TAP LANDS ON WHAT HAS MOVED UNDER THE FINGER. Real touches, apart by the gaps it was reported at, and three in a row */
    {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.evaluate(() => { fuCloseAll(); S.recent = []; for (let i = 0; i < 14; i++) S.recent.push(fuCleanFood({ id: 'dt' + i, n: 'Zzqq food ' + i, br: '', per: { g: 100, p: 10, c: 20, f: 5 }, sv: [{ n: '100 g', m: 1 }], src: 'mine' })); fuSave(); fuRender(); }); await settle(page);
      const cnt = () => page.evaluate(() => fuDayOf(tk()).e.length), wat = () => page.evaluate(() => fuDayOf(tk()).w.join()), J = JSON.stringify;
      const shut = async () => { await page.evaluate(() => fuCloseAll()); await page.waitForTimeout(600); };
      const taps = async (sel, gap, n) => { const e2 = await page.$(sel), b = e2 ? await e2.boundingBox() : null; if (!b) return false; for (let i = 0; i < (n || 2); i++) { if (i) await page.waitForTimeout(gap); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); } await page.waitForTimeout(800); return true; };
      const h1 = [], G = [[100, 2], [300, 2], [260, 3]];
      for (const [g, n] of G) { const n0 = await cnt(), did = await taps('#fuBarAdd', g, n); h1.push([did, (await cnt()) - n0, await page.evaluate(() => stack.map((x) => x.el.id).join())].join('/')); await shut(); }
      ok('the plus tapped twice, or three times, opens the add page and logs nothing', J(h1) === J(['true/0/fuAdd', 'true/0/fuAdd', 'true/0/fuAdd']), h1);
      const same = []; for (const g of [100, 300]) { await page.click('#fuBarAdd'); await page.waitForTimeout(800); const n0 = await cnt(), did = await taps('#fuRecent .fu-qadd', g); same.push([did, (await cnt()) - n0].join('/')); await shut(); }
      ok('and the same + tapped twice on purpose is still two servings', J(same) === J(['true/2', 'true/2']), same);
      const h2 = [];
      for (const g of [100, 300]) {
        await page.click('#fuBarAdd'); await page.waitForTimeout(800); await page.fill('#fuQ', 'zzqq food 7'); await page.waitForTimeout(800);
        await page.evaluate(() => { const b = [...document.querySelectorAll('#fuAddBody .fu-qadd')].filter((x) => /Zzqq food 7/.test(x.getAttribute('aria-label') || ''))[0]; if (b) b.id = 'qaH2'; });
        const n0 = await cnt(), did = await taps('#qaH2', g); h2.push([did, await page.evaluate((k) => fuDayOf(tk()).e.slice(k).map((e) => e.fd.n).join('+'), n0)].join('/')); await shut();
      }
      ok('a + tapped twice on a search result logs that food once and nothing else', J(h2) === J(['true/Zzqq food 7', 'true/Zzqq food 7']), h2);
      const h3 = [];
      for (const [g, n] of G) { await page.evaluate(() => { fuDayW(tk()).w = [600, 1500]; fuSave(); fuRender(); fuWaterSheet(tk()); }); await page.waitForTimeout(600); await page.click('.fu-sheet .is-cu'); await page.fill('.fu-sheet input', '0.5'); const did = await taps('.fu-sheet .fu-btn.is-log', g, n); h3.push([did, await wat()].join('/')); await shut(); }
      ok('Add on the water sheet tapped twice, or three times, adds once and takes nothing off', J(h3) === J(['true/600,1500,500', 'true/600,1500,500', 'true/600,1500,500']), h3);
      const m6 = [];
      for (const g of [100, 300]) {
        await page.evaluate(() => { fuDayW(tk()).w = [600, 1500, 250]; fuSave(); fuRender(); fuWaterSheet(tk()); }); await page.waitForTimeout(600);
        await page.evaluate(() => { const x = document.querySelectorAll('.fu-sheet .fu-list .fu-plus')[1]; if (x) x.setAttribute('data-qa', 'x'); });
        const did = await taps('[data-qa="x"]', g), after = await wat(); await page.evaluate(() => { const u = document.querySelector('#fuToast button'); if (u) u.click(); }); await page.waitForTimeout(400); m6.push([did, after, await wat()].join('/')); await shut();
      }
      ok('the X on one drink tapped twice takes one off, and Undo brings it back', J(m6) === J(['true/600,250/600,1500,250', 'true/600,250/600,1500,250']), m6);
      await page.evaluate(() => { fuDayW(tk()).w = [600]; fuSave(); fuRender(); });
      const cp = await page.evaluate(() => { fuCloseAll(); fuCopyDayPick('from', tk()); fuCopyDayPick('from', tk()); const n = [stack.length, document.querySelectorAll('.fu-sheet.is-up').length].join(); fuCloseAll(); return n; }); await page.waitForTimeout(600);
      ok('Copy from asked for twice at once is one page, so a day is copied once', cp === '1,1', cp);
      /* the recipe editor's second one took over the first one's way out, and what was typed went without being asked about */
      await page.evaluate(() => { fuCloseAll(); fuYouSheet('Recipes', 'fuYouRecipesSh', fuYouRecipes); }); await page.waitForTimeout(600);
      const did = await taps('#fuYouRecipeNew', 90), eds = await page.evaluate(() => stack.filter((x) => x.id === 'fuRecipe').length);
      if (eds) { await page.fill('#fuRcN', 'Sunday soup'); await page.keyboard.press('Escape'); await page.waitForTimeout(400); }
      const asks = await page.evaluate(() => /Leave without saving/.test(document.body.innerText));
      ok('a new recipe tapped twice is one editor, and it still asks before what you typed is lost', did && eds === 1 && asks, { did, eds, asks }); await shut();
      /* BESIDE A SMALL MENU IS NOWHERE: a finger there puts the menu away and nothing under it is pressed. It logged the food */
      const mside = [];
      for (const [x, hold] of [[372, 0], [372, 320], [40, 0]]) {
        await page.evaluate(() => { fuCloseAll(); fuFoodSheet(S.recent[0], { meal: 'l' }); }); await page.waitForTimeout(600); const n0 = await cnt(), page0 = await page.evaluate(() => stack.length);
        await page.click('.fu-mealtap'); await page.waitForTimeout(400); const up = await page.locator('.fu-pop').count();
        if (hold) { const cd = await page.context().newCDPSession(page); await cd.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: 30 }] }); await page.waitForTimeout(hold); await cd.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await cd.detach(); } else await page.touchscreen.tap(x, 30);
        await page.waitForTimeout(600); mside.push([up, await page.locator('.fu-pop, .fu-popx').count(), (await cnt()) - n0, (await page.evaluate(() => stack.length)) - page0].join('/')); await shut();
      }
      ok('a tap beside Which meal? puts it away and logs nothing, over Log, over the X, or held a moment', J(mside) === J(['1/0/0/0', '1/0/0/0', '1/0/0/0']), mside);
      await page.evaluate(() => { fuCloseAll(); fuFoodSheet(S.recent[0], { meal: 'l' }); }); await page.waitForTimeout(500); await page.click('.fu-mealtap'); await page.waitForTimeout(300); await page.keyboard.press('Escape'); await page.waitForTimeout(400);
      ok('Escape puts the menu away and leaves the page it is over', await page.evaluate(() => !document.querySelector('.fu-pop') && stack.length === 1)); await shut();
      /* AND THE BAR UNDER THE SECOND TAP DOES NOT MOVE: Food goal tapped twice changed the macros with nothing said */
      const tg0 = await page.evaluate(() => JSON.stringify(S.tg)), bal = [];
      for (const g of [60, 90, 120, 200]) {
        await page.evaluate(() => fuCloseAll());
        await page.click('#fuCalOpen'); await page.waitForTimeout(500);
        const at = await page.evaluate(() => { const b = document.querySelector('.fu-sheet #fuGoal'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
        if (at) { await page.touchscreen.tap(at.x, at.y); await page.waitForTimeout(g); await page.touchscreen.tap(at.x, at.y); await page.waitForTimeout(700); }
        bal.push([!!at, await page.locator('#fuBal').count(), await page.evaluate(() => JSON.stringify(S.tg)) === tg0].join('/')); await shut();
      }
      ok('Food goal tapped twice opens the goals and changes none of them', J(bal) === J(['true/1/true', 'true/1/true', 'true/1/true', 'true/1/true']), bal);
      /* and a press straight on the bar still moves it, right after another tap somewhere else */
      await page.evaluate(() => fuCloseAll()); await page.click('#fuCalOpen'); await page.waitForTimeout(400); await page.evaluate(() => document.querySelector('.fu-sheet #fuGoal').click()); await page.waitForTimeout(700);
      const br0 = await page.evaluate(() => { const e = document.getElementById('fuBal'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.x + r.width * 0.12, y: r.y + r.height / 2 }; }); await page.touchscreen.tap(br0.x, br0.y); await page.waitForTimeout(300);
      ok('the bar itself still answers a finger', await page.evaluate(() => JSON.stringify(S.tg)) !== tg0);
      await page.evaluate((t) => { S.tg = JSON.parse(t); fuSave(); fuCloseAll(); fuRender(); }, tg0); await page.waitForTimeout(500);
      await page.emulateMedia({ reducedMotion: 'reduce' });
    }
    /* A LOOKUP THAT FAILS WITH THE CODE STILL IN FRONT OF THE CAMERA. The camera and the reading are stood in for; the scanner is the page's own */
    {
      await page.evaluate(() => {
        fuCloseAll(); try { delete window.BarcodeDetector; } catch (e) {}
        const cv = document.createElement('canvas'); cv.width = 320; cv.height = 180; const g = cv.getContext('2d'); window.__iv = setInterval(() => { g.fillStyle = 'hsl(' + (Date.now() / 20 % 360) + ',40%,70%)'; g.fillRect(0, 0, 320, 180); }, 60);
        Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: async () => cv.captureStream(15) } });
        window.__see = '9300633812348'; window.__dc = fuDecodeCanvas; window.fuDecodeCanvas = () => window.__see ? { code: window.__see, n: 3 } : null;
        window.__got = []; window.__gc = fuGotCode; window.fuGotCode = (code, m, k, cl, o) => { window.__got.push(code); setTimeout(() => o.fail(), 80); }; fuScan('b');
      });
      const until = (fn) => page.waitForFunction(fn, null, { timeout: 8000 }).then(() => true, () => false);
      const first = await until(() => window.__got.length >= 1 && document.getElementById('fuScanHand')); await page.waitForTimeout(1500);
      const f = await page.evaluate(() => ({ n: window.__got.length, busy: document.querySelector('.fu-scan').classList.contains('is-busy'), msg: document.querySelector('.fu-scan-msg').textContent, hand: (document.getElementById('fuScanHand') || {}).textContent, box: document.getElementById('fuScanIn').value }));
      ok('a lookup that fails is asked once, says so, offers Add it by hand, and leaves the number in the box', first && f.n === 1 && !f.busy && /Could not reach/.test(f.msg) && f.hand === 'Add it by hand' && f.box === '9300633812348', f);
      await page.evaluate(() => { window.__see = '9310072011691'; }); const other = await until(() => window.__got[1] === '9310072011691');
      await page.waitForTimeout(500); await page.evaluate(() => { window.__see = ''; }); await page.waitForTimeout(2100); await page.evaluate(() => { window.__see = '9310072011691'; }); const again = await until(() => window.__got.length === 3);
      ok('another packet is looked up at once, and the same one again after it has been away', other && again, await page.evaluate(() => window.__got));
      await page.evaluate(() => { if (scanApi) scanApi.close(); clearInterval(window.__iv); window.fuDecodeCanvas = window.__dc; window.fuGotCode = window.__gc; });
    }
    /* THREE MONTHS ON THE SMALLEST PHONE: ninety lines, every one of them there */
    {
      const was = page.viewportSize(), at = await page.evaluate(() => progN); await page.setViewportSize({ width: 320, height: 568 });
      const w = await page.evaluate(() => { progN = 90; fuGo('prog'); return ['k', 'm', 'p', 't', 'a'].map((q) => { progV = q; fuRenderNow(); const c = document.querySelector('#fuPg canvas'), x = c._x, w = c.getBoundingClientRect(); return [(x.bars || x.mac).length, (w.width - 40) / 90, w.left >= 0 && w.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth]; }); });
      ok('on a 320 phone every day of three months has room for its line, and the chart fits the screen', w.every((q) => q[0] === 90 && q[1] >= 1.5 && q[2]), w);
      await page.evaluate((n) => { progN = n; progV = 'k'; fuGo('today'); }, at); await page.setViewportSize(was); await settle(page);
    }
    ok('nothing threw in the QA faults', errors.slice(e0).length === 0, errors.slice(e0));
    await c.close();
  }

  /* ── SUPPLEMENTS BUILT IN: read off their labels, found as you type ── */
  {
    console.log('\n  built-in supplements');
    const { c, page } = await ctx({}), e0 = errors.length;
    const bad = await page.evaluate(() => {
      const out = [], seen = {}, cd = (x) => { const d = x.padStart(14, '0').split('').map(Number); return d.reduce((t, v, i) => t + v * (i % 2 ? 1 : 3), 0) % 10 === 0; };
      SUPS.forEach((x) => {
        const f = fuCleanFood(fuSupFood(x)), m = kc(x[3], x[4], x[5]), why = [];
        if (!/^\d{12,13}$/.test(x[0]) || !cd(x[0])) why.push('barcode');
        if (seen[x[0]] || seen[x[2] + x[1]]) why.push('twice'); seen[x[0]] = seen[x[2] + x[1]] = 1;
        if (!f || f.per.k !== x[6] || f.sv.length !== 2) why.push('shape');
        if (x[3] + x[4] + x[5] > 100.5) why.push('over 100 g');
        /* the printed energy sits on the macros, or above them where fibre and polyols are counted, in a bar */
        if (x[6] < m - Math.max(12, m * .13)) why.push('energy under ' + Math.round(m));
        if (x[6] > m + Math.max(12, x[6] * .13) && !/Bar|Cookie|Crisp/.test(x[1])) why.push('energy over ' + Math.round(m));
        if (x[6] * x[8] / 100 < 19) why.push('nothing in it');
        if (why.length) out.push([x[1], why]);
      });
      return { n: SUPS.length, out };
    });
    ok('every built-in supplement has a real barcode, one row, a serving, and energy its macros agree with', bad.n > 100 && bad.out.length === 0, bad);
    await page.click('#fuBarAdd'); await page.waitForTimeout(500);
    await page.fill('#fuQ', 'gold standard whey'); await page.waitForTimeout(250);
    const loc = await page.$$eval('#fuLocal .fu-row b', (x) => x.map((y) => y.textContent));
    ok('one is found by typing alone, with nothing asked online', loc.includes('Gold Standard 100% Whey, Chocolate'), loc);
    await page.click('#fuLocal .fu-qadd'); await page.waitForTimeout(400);
    const e = await page.evaluate(() => { const x = fuDayOf(tk()).e.slice(-1)[0]; return { n: x.fd.n, sn: x.sn, m: fuEntMac(x) }; });
    ok('and logs one scoop as the label prints it', /scoop/.test(e.sn) && Math.round(e.m.p) === 24 && Math.abs(e.m.k - (/Chocolate/.test(e.n) ? 127 : 119)) < 2, e);
    const r = await page.evaluate(async () => {
      const bar = SUPS.find((x) => /Soft Protein Bar/.test(x[1])), rule = SUPS.find((x) => x[2] === 'Rule 1');
      const f0 = window.fetch; let off = 0;
      window.fetch = (u) => { if (/openfoodfacts/.test(u)) off++; return Promise.resolve(new Response('{}', { status: 404 })); };
      S.off = true; const got = await fuLookup(bar[0]), short = await fuLookup(rule[0].replace(/^0/, '')); window.fetch = f0;
      S.recent = []; S.mine = [fuCleanFood(Object.assign(fuSupFood(bar), { id: 'mine9', n: 'My soft protein bar', src: 'mine' }))];
      const l = fuLocalMatch('soft protein bar').map((x) => x.n); S.mine = [];
      return { fat: got.fd && got.fd.per.f, short: short.fd && short.fd.br, off, l, choc: fuSayFind('chocolate').map((x) => x.n), mus: fuSayFind('musashi wafer').map((x) => x.n) };
    });
    ok('a scan of one takes the label, not the listing, with or without the nought in front', r.fat === 16.2 && r.short === 'Rule 1' && r.off === 0, r);
    ok('one you have fixed is yours, once', r.l.join() === 'My soft protein bar', r.l);
    ok('said, a supplement needs its maker: chocolate alone is never a whey', !r.choc.some((x) => /whey|protein|gainer/i.test(x)) && r.mus[0] === 'Protein Wafer', { choc: r.choc, mus: r.mus });
    ok('nothing threw with them', errors.slice(e0).length === 0, errors.slice(e0));
    await c.close();
  }

  /* ── A MEAL TYPED WHOLE, on request, with its spelling put right, and water said or typed as
     water. The box offers one row over the results, which opens the list the microphone makes ── */
  {
    console.log('\n  a meal typed whole');
    const { c, page } = await ctx({ v: 1, seen: true, off: false, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1, own: { p: 150, c: 200, f: 60 } } }), e0 = errors.length;
    const out = []; page.on('request', (r) => { if (!r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url())) out.push(r.url()); });
    const open = async () => { await page.evaluate(() => { fuCloseAll(); }); await settle(page); await page.evaluate(() => fuAddSheet('l', tk())); await settle(page); };
    const day = () => page.evaluate(() => ({ e: fuDayOf(tk()).e.map((x) => [x.m, x.fd.n.split(',')[0], Math.round(x.sm * x.q * 100)]), w: fuDayOf(tk()).w }));
    await open(); await page.fill('#fuQ', '2 eggs, toast and a glass of water'); await page.waitForTimeout(550);
    const row = await page.evaluate(() => { const r = document.querySelector('#fuTypeGo'), b = r.getBoundingClientRect(); return { t: r.innerText.split('\n').filter(Boolean), h: Math.round(b.height), first: document.querySelector('#fuRes').firstElementChild === r, go: !!document.querySelector('#fuOffGo'), tag: r.tagName }; });
    ok('a meal typed in the box is one row at the top, saying what it was read as, with the search still under it', /^Egg, .*bread, Water$/i.test(row.t[0]) && /^2 foods · 250 ml water · \d+ kcal$/.test(row.t[1]) && row.first && row.go && row.h >= 44 && row.tag === 'BUTTON', row);
    ok('and nothing is logged by typing it', (await day()).e.length === 0 && (await day()).w.length === 0);
    await page.press('#fuQ', 'Enter'); await settle(page); await page.waitForTimeout(250);
    const li = await page.evaluate(() => ({ said: document.querySelector('#fuSaid').textContent, name: document.querySelector('#fuSaid').getAttribute('aria-label'), rows: [...document.querySelectorAll('#fuSayList .fu-frw')].map((x) => x.querySelector('b').textContent.split(',')[0] + (x.querySelector('.fu-saytick').getAttribute('aria-pressed') === 'true' ? '' : ' off')), go: document.querySelector('#fuSayGo').textContent, mic: document.querySelectorAll('#fuSayAgain, .fu-saysay').length }));
    ok('Enter opens the list to check, headed by what was typed, with no microphone where there is none', /^You typed /.test(li.name) && li.rows.length === 3 && li.rows[2] === 'Water' && /^Log 2 foods and 250 ml · \d+ kcal$/.test(li.go) && li.mic === 0, li);
    await page.click('#fuSayList .is-water .fu-row'); ok('a press on the water row leaves it out, and the button says so', /^Log both · /.test(await txt(page, '#fuSayGo')) || /^Log 2 foods · /.test(await txt(page, '#fuSayGo')), await txt(page, '#fuSayGo')); await page.click('#fuSayList .is-water .fu-row');
    await page.click('#fuSayGo'); await settle(page); const d1 = await day();
    ok('one press logs the foods to the meal and the water to the day', d1.e.length === 2 && d1.e.every((x) => x[0] === 'l') && d1.w.join() === '250', d1);
    await page.evaluate(() => [...document.querySelectorAll('.fu-toast button')].find((x) => x.textContent === 'Undo').click()); await settle(page); const d2 = await day();
    ok('and one Undo takes all of it back', d2.e.length === 0 && d2.w.length === 0, d2);
    /* the way back keeps the words */
    await open(); await page.fill('#fuQ', 'chicken breast 200g'); await page.click('#fuTypeGo'); await settle(page); await page.click('.fu-sheet .fu-hbk, .fu-sheet .fu-x'); await settle(page);
    ok('the way back is the box with the words still in it', await page.inputValue('#fuQ') === 'chicken breast 200g');
    const rd = (l) => page.evaluate((l) => l.map((q) => { const t = fuTypeMeal(q); return [q, t ? (t.go ? 'go ' : 'row ') + t.items.map((x) => x.water != null ? 'water ' + x.water : x.quick ? 'cal ' + x.quick : x.fd ? x.fd.n.split(',')[0] + (x.on ? '' : ' off') : '?').join('+') : '']; }), l);
    const R1 = await rd(['chiken brest 200g', 'brocoli and sweet potatoe', '2 bannanas', 'eggs for breakfast and a cofee', '300 cals', '500ml water', '1.5 litres water', 'a bottle of water', 'water', 'water 750']);
    ok('misspelt foods are read as they were meant, and a figure and water with them', JSON.stringify(R1.map((x) => x[1])) === JSON.stringify(['go Chicken breast', 'go Broccoli+Sweet potato', 'go Banana', 'go Egg+Black coffee', 'go cal 300', 'go water 500', 'go water 1500', 'go water 600', 'go water 250', 'go water 750']), R1);
    const R2 = await rd(['chicken breast', 'eggs', 'ben and jerrys', '2 minute noodles', '7 up', 'coke zero', 'mac and cheese', 'fish and chips', 'coconut water', 'tonic water', 'watermelon', 'remove the banana', '600 ml', '12 inch pizza', 'ab']);
    ok('a name is still a search: one food, a brand with an "and" or a number in it, and the waters with calories', R2.every((x) => x[1] === ''), R2.filter((x) => x[1]));
    /* a brand one letter from a food is never that food, ticked */
    const R3 = await page.evaluate(() => ['milo', 'cheezels', 'shapes', 'vegemite', 'nutella', 'smiths', 'twisties', 'powerade'].map((b) => { const f = fuTypo(b), i = fuSayItems(b + ' and a banana', true)[0]; return [b, f ? f.q + (f.sure ? '!' : '?') : '', !!i.fd && i.on]; }));
    ok('a brand is never turned into a food and ticked: milo is not milk, cheezels are not cheese', R3.every((x) => !/!$/.test(x[1])) && R3.filter((x) => x[2] && !/vegemite/.test(x[0])).length === 0, R3);
    ok('only what is TYPED is corrected: the phone spells what it hears', await page.evaluate(() => !fuSayItems('chiken')[0].fd && !!fuSayItems('chiken', true)[0].fd));
    await open(); await page.fill('#fuQ', 'chiken brest'); await page.waitForTimeout(550);
    const dy = await page.evaluate(() => ({ cap: [...document.querySelectorAll('#fuRes .fu-cap')].map((x) => x.textContent), n: [...document.querySelectorAll('#fuMeant .fu-row b')].map((x) => x.textContent), box: document.querySelector('#fuQ').value, go: document.querySelector('#fuOffGo').textContent }));
    ok('one food spelt wrong is offered under Did you mean, with your letters left in the box and in the search', dy.cap[0] === 'Did you mean “chicken breast”?' && dy.n.length >= 1 && dy.n.every((x) => /^Chicken breast/.test(x)) && dy.box === 'chiken brest' && /chiken brest/.test(dy.go), dy);
    ok('typing asked nothing of anybody', out.length === 0, out);
    ok('it is quick enough for every letter', await page.evaluate(() => { const t = performance.now(); for (let i = 0; i < 20; i++) { fuTypeMeal('scrambled eggs with toast and coffee and a bannana'); fuTypo('chiken brest'); } return (performance.now() - t) / 20; }) < 16);
    /* an ingredient is one food: its box makes no meal */
    await page.evaluate(() => { fuCloseAll(); }); await settle(page); await page.evaluate(() => { const pk = () => () => {}; fuAddSheet('l', tk(), { pick: pk }); }); await settle(page); await page.fill('#fuQ', '2 eggs and toast'); await page.waitForTimeout(550);
    ok('finding an ingredient is one food, so nothing is offered whole there', await page.locator('#fuTypeGo').count() === 0);
    /* the AI, once allowed here, can be taken back here */
    ok('the AI switch is on the website only once it has been allowed there', await page.evaluate(() => { const has = () => { const r = document.createElement('div'); fuYouSet(r); return !!r.querySelector('#fuSetAi'); }; const a = has(); S.ai = true; const b = has(); S.ai = false; return !a && b; }));
    ok('nothing threw over a typed meal', errors.slice(e0).length === 0, errors.slice(e0));
    await c.close();
  }

  /* ── A MEAL TYPED, WHAT A SECOND PAIR OF EYES FOUND ── */
  {
    console.log('\n  a meal typed, second look');
    const { c, page } = await ctx({ v: 1, seen: true }), e0 = errors.length;
    const rd = (q) => page.evaluate((q) => { const x = fuTypeMeal(q); return x ? (x.go ? 'GO ' : '') + x.items.map((i) => i.water != null ? 'water ' + i.water + (i.on ? '' : ' off') : (i.fd ? i.fd.n : i.said) + (i.on ? '' : ' off')).join(' | ') : 'none'; }, q);
    const wr = await page.evaluate(() => 'beer beers brownies pasty pasties paste bream beets brawn perch port taro salada flank pastry patties bran miso tarts beans flan broccolini milo cheezels'.split(' ').filter((w) => { const x = fuTypo(w); return x && x.q !== w; }));
    ok('a real food one letter from another is never put right to it', wr.length === 0, wr);
    ok('and a plural is judged by the one', await page.evaluate(() => { const x = fuTypo('mliks'); return !x || !x.sure; }));
    const W = {}; for (const q of ['2 beers', '2 eggs, chips and a coffee', 'big mac, fries, coke', 'ben and jerrys', 'yoghurt, greek', 'ham and cheese sandwich', '2 ham and cheese sandwiches', 'chicken and a cheese sandwich', '0 ml water', '2 waters', 'water 16', '16 fl oz water', '8 oz water', '8 oz steak']) W[q] = await rd(q);
    ok('"2 beers" is beers to find, never a steak', W['2 beers'] === 'GO beers off', W['2 beers']);
    ok('commas or a count make Enter the meal', /^GO /.test(W['2 eggs, chips and a coffee']) && W['big mac, fries, coke'] === 'GO big mac off | fries off | coke off', W);
    ok('a name with an and or a comma in it is a search', W['ben and jerrys'] === 'none' && W['yoghurt, greek'] === 'none');
    ok('a ham and cheese sandwich is one sandwich, and a chicken and a cheese sandwich two things', W['ham and cheese sandwich'] === 'none' && W['2 ham and cheese sandwiches'] === 'GO ham and cheese sandwiches off' && / \| cheese sandwich off$/.test(W['chicken and a cheese sandwich']), W);
    const X = {}; for (const q of ['2 rums', 'steak, peas and mash', '2 rolls', '5 olives', '10 peanuts', 'coffee with cream', '2 toasties', 'lemon lime and bitters 300 ml', '2 biscuits', '1 slice of cake', 'milk, skim 200 ml', 'rice, brown', '2 eggs and ham sandwich', 'roast chicken 100g', '2 tbsp peanut butter', '10 ml olive oil']) X[q] = await rd(q);
    ok('a word that only starts another, or is only part of one, is not that food', /^GO rums? off$/.test(X['2 rums']) && / peas off /.test(X['steak, peas and mash']) && X['2 rolls'] === 'GO rolls off' && X['5 olives'] === 'GO olives off' && X['10 peanuts'] === 'GO peanuts off' && /cream off$/.test(X['coffee with cream']) && X['2 toasties'] === 'GO toasties off' && X['lemon lime and bitters 300 ml'] === 'GO lemon lime and bitters off' && X['2 biscuits'] === 'GO biscuits off' && /cake off$/.test(X['1 slice of cake']), X);
    ok('and the whole of its name still is', X['2 tbsp peanut butter'] === 'GO Peanut butter' && X['10 ml olive oil'] === 'GO Olive oil' && X['milk, skim 200 ml'] === 'GO Milk, skim' && X['rice, brown'] === 'none' && /^GO Egg \| /.test(X['2 eggs and ham sandwich']), X);
    ok('water: none is none, two is two glasses, sixteen glasses is asked about, and ounces are fluid', W['0 ml water'] === 'none' && W['2 waters'] === 'GO water 500' && W['water 16'] === 'GO water 4000 off' && W['16 fl oz water'] === 'GO water 473.2' && W['8 oz water'] === 'GO water 236.6' && /steak/.test(W['8 oz steak']), W);
    ok('and with fluid ounces picked, "water 16" is sixteen of them', await page.evaluate(() => { S.un.w = 'floz'; const x = fuTypeMeal('water 16').items[0]; S.un.w = 'L'; return x.on && x.water === 473.2; }));
    await page.click('#fuBarAdd'); await page.waitForTimeout(600);
    ok('the box says it takes a meal', await page.getAttribute('#fuQ', 'placeholder') === 'Search or type a meal');
    /* READ AT A PAUSE: half a word is another food */
    await page.click('#fuQ'); await page.keyboard.type('steak and ch', { delay: 25 });
    const mid = await page.evaluate(() => (document.getElementById('fuTypeGo') || {}).textContent || '');
    await page.keyboard.type('ips', { delay: 25 }); await page.waitForTimeout(600);
    const end = await page.evaluate(() => { const g = document.getElementById('fuTypeGo'); return { t: g ? g.textContent : '', top: g ? g.offsetTop : 0 }; });
    ok('the row waits for the word to be finished, and says what its total leaves out', !/Chicken/.test(mid) && /Beef rump steak, Chips/.test(end.t) && /1 to find/.test(end.t), { mid, end });
    await page.fill('#fuQ', 'two eggs with sourdough toast and avocado and grilled halloumi and spinach'); await page.waitForTimeout(500);
    const go = await page.evaluate(() => { const g = document.getElementById('fuOffGo'); return { h: g.offsetHeight, one: getComputedStyle(g).whiteSpace }; });
    ok('a long meal does not wrap in the search button', go.h <= 56 && go.one === 'nowrap', go);
    /* another day is named before it is logged */
    await page.fill('#fuQ', '500 ml water yesterday'); await page.waitForTimeout(500); await page.press('#fuQ', 'Enter'); await page.waitForTimeout(600);
    ok('water for yesterday says yesterday before it is logged', await page.evaluate(() => [...document.querySelectorAll('.fu-sheet h2')].pop().textContent) === 'Add water to yesterday');
    await page.evaluate(() => { fuCloseAll(); }); await page.waitForTimeout(400);
    const cut = await page.evaluate(() => { fuSaySheet('b', ymd(addDays(today(), -3)), '1 egg, 1 banana, 1 apple, 1 pear, 1 orange, 1 carrot, 1 potato, 1 tomato, 1 onion, 1 kiwi, 1 mango, 1 peach, 1 plum, 1 lime', { typed: true }); const c2 = document.getElementById('fuSayCut'), l = document.getElementById('fuSayList'); return { t: c2.textContent, over: !!(c2.compareDocumentPosition(l) & 4), h: [...document.querySelectorAll('.fu-sheet h2')].pop().textContent, day: DAYN[addDays(today(), -3).getDay()] }; });
    ok('past twelve, the ones left are named over the list, and a day further back by its name', cut.t === 'Only the first 12 fit. Still to add: plum, lime' && cut.over && cut.h === 'Add to ' + cut.day + '\u2019s breakfast', cut);
    ok('nothing threw', errors.length === e0, errors.slice(e0));
    await c.close();
  }
  /* ── HOW A SESSION FELT AGAINST THE DAY BEFORE IT, on request, chosen off four pictures: one
     line, and a press for the rest. Solva sends one mark a day and only once it may ── */
  {
    console.log('\n  how it felt against what you ate');
    const { c, page } = await ctx({ v: 1, seen: true, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1 }, lift: { code: 'ABCDEFGH', at: Date.now(), days: {} } }), e0 = errors.length;
    await page.route(WORKER + '/v1/fuel/**', (r) => r.abort());
    const set = (o) => page.evaluate((o) => {
      const fd = fuCleanFood({ id: 'zz1', n: 'Test food', per: { g: 100, p: 20, c: 60, f: 10 }, sv: [{ n: '1 g', m: .01 }], src: 'mine' }), qa = fuCleanFood({ id: 'zz2', n: 'Quick add', per: { g: 0, p: 0, c: 0, f: 0, k: 2000 }, sv: [{ n: '1 serving', m: 1 }], src: 'mine' });
      const days = {}; S.log = {}; let i = 0;
      for (let n = 1; n < 45 && i < o.s + o.w; n += 3, i++) { const k = ymd(addDays(today(), -n)), w = i < o.w, y = ymd(addDays(parseYmd(k), -1)); days[k] = { n: 1, m: 60, s: 18, f: w ? 2 : 1 };
        S.log[y] = { e: [o.qa ? { id: 'q' + i, m: 'l', fd: qa, sn: '1 serving', sm: 1, q: 1, t: 1 } : { id: 'q' + i, m: 'l', fd, sn: '1 g', sm: .01, q: (w ? o.wg : o.sg) + (i % 4) * o.sp, t: 1 }], w: o.dry ? [] : [w ? o.ww || 2500 : 2500] }; }
      S.lift = fuClean({ lift: { code: 'ABCDEFGH', days, at: Date.now() } }).lift; progV = 't'; view = 'prog'; fuRender();
      const f = document.querySelector('#fuFelt'); return { t: f ? f.innerText.trim() : '', f: fuFelt() };
    }, o);
    await page.click('.fu-bar [data-v="prog"]'); await settle(page); await page.click('.fu-ig [data-v="t"]'); await settle(page);
    ok('four of one kind is not a pattern: nothing is shown', (await set({ s: 9, w: 4, sg: 330, wg: 240, sp: 8 })).t === '');
    const y1 = await set({ s: 9, w: 5, sg: 330, wg: 240, sp: 8, ww: 2000 });
    ok('five of each, and the line names the difference in the food of the day before', /^You ate \d+ g more carbs the day before strong sessions$/.test(y1.t) && y1.f.s === 9 && y1.f.w === 5 && Math.abs(y1.f.m.c.d - (y1.f.m.c.a - y1.f.m.c.b)) < 1e-9, y1);
    ok('eaten less before the strong ones, it says that', /fewer carbs/.test((await set({ s: 6, w: 6, sg: 240, wg: 330, sp: 8 })).t));
    ok('much the same before both is said to be the same', (await set({ s: 9, w: 5, sg: 330, wg: 330, sp: 8 })).t === 'You ate about the same before strong and weak sessions');
    ok('and so is a gap smaller than the days differ anyway', (await set({ s: 5, w: 5, sg: 260, wg: 220, sp: 70 })).t === 'You ate about the same before strong and weak sessions');
    ok('days that are only a calorie figure have no macros to compare, and are left out', (await set({ s: 9, w: 5, sg: 1, wg: 1, sp: 0, qa: true })).t === '');
    const pop = async () => { await page.click('#fuFelt'); await settle(page); const r = await page.evaluate(() => { const s = document.querySelector('.fu-sheet:has(.fu-fts)'); const b = s.getBoundingClientRect(); return { t: [...s.querySelectorAll('.fu-fts > div')].map((x) => x.innerText.replace(/\s+/g, ' ').trim()), n: s.querySelector('.fu-ftn').textContent, mid: s.classList.contains('is-mid'), in: b.top >= 0 && b.bottom <= innerHeight, cols: getComputedStyle(s.querySelector('.fu-fts')).gridTemplateColumns.split(' ').length }; }); await page.keyboard.press('Escape'); await settle(page); return r; };
    await set({ s: 9, w: 5, sg: 330, wg: 240, sp: 8, ww: 2000 }); const p4 = await pop();
    ok('a press opens the rest in the middle: four drawings, signed, and how many sessions it rests on', p4.mid && p4.in && p4.t.length === 4 && p4.cols === 2 && p4.t.every((x) => /^\+/.test(x)) && /^\+500 ml Water$/.test(p4.t[3]) && /9 strong sessions, against 5 weak ones/.test(p4.n), p4);
    await set({ s: 9, w: 5, sg: 330, wg: 240, sp: 8, dry: true }); const p3 = await pop();
    ok('with no water logged it is three in a row, never a hole', p3.t.length === 3 && p3.cols === 3, p3);
    ok('it is there under Training alone', await page.evaluate(() => { document.querySelector('.fu-ig [data-v="k"]').click(); const a = !!document.querySelector('#fuPgM #fuFelt'); document.querySelector('.fu-ig [data-v="t"]').click(); return !a && !!document.querySelector('#fuPgM #fuFelt'); }));
    ok('a mark that is not one of the two is nothing', await page.evaluate(() => { const l = fuClean({ lift: { code: 'ABCDEFGH', at: 1, days: { '2026-01-01': { n: 1, m: 5, s: 1, f: 3 }, '2026-01-02': { n: 1, m: 5, s: 1, f: 'strong' }, '2026-01-03': { n: 1, m: 5, s: 1, f: 2 } } } }).lift.days; return !('f' in l['2026-01-01']) && !('f' in l['2026-01-02']) && l['2026-01-03'].f === 2; }));
    ok('nothing threw over it', errors.slice(e0).length === 0, errors.slice(e0));
    await c.close();
    /* SOLVA'S SIDE, on a phone connected from before: asked once, where there is something to send */
    const lc = await browser.newContext(PHONE), puts = [], now = Date.now(), dd = new Date(), td = dd.getFullYear() + '-' + String(dd.getMonth() + 1).padStart(2, '0') + '-' + String(dd.getDate()).padStart(2, '0');
    await lc.route((u) => !u.href.startsWith(BASE) && !/^(data|blob):/.test(u.href), (r) => { const m = r.request().method(), h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }; if (m === 'PUT') puts.push(r.request().postData()); return r.fulfill({ status: 200, headers: h, body: '{}' }); });
    const ls = { unit: 'kg', tour: true, setup: true, sex: 'm', cyQ: 2, cyAsk: 1, wo: [{ id: 'w1', d: td, s: now - 3600e3, e: now, n: 'Push', x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: 100, r: 5 }] }] }] };
    await lc.addInitScript(`window.__lfNoIntro = 1; if (!localStorage.getItem('lift.v1')) { localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(ls))}); localStorage.setItem('lift.fuel.v1', '{"on":true,"code":"ABCDEFGH","key":"0123456789abcdef0123456789abcdef","at":1}'); }`);
    const lp = await lc.newPage(), e1 = errors.length; lp.setDefaultTimeout(8000); lp.on('pageerror', (e) => errors.push('lift: ' + String(e)));
    await lp.goto(`${BASE}/lift/`); await lp.waitForTimeout(1500);
    await lp.click('.lf-bar [data-v="cal"]'); await lp.waitForTimeout(500);
    await lp.evaluate((td) => document.querySelector('[data-d="' + td + '"]').click(), td); await lp.waitForTimeout(800);
    await lp.evaluate(() => { if (!document.querySelector('.lf-feel')) [...document.querySelectorAll('.lf-sheet .lf-li')].find((q) => /Push/.test(q.textContent)).click(); }); await lp.waitForTimeout(800);
    const vis = () => lp.evaluate(() => { const a = document.querySelector('#lfFeelAsk'); return !!a && a.offsetHeight > 0 && !a.disabled; }), press = (q) => lp.click('.lf-feel-b[data-q="' + q + '"]');
    const v = [await vis()]; await press('std'); v.push(await vis()); await press('strong'); v.push(await vis()); await lp.waitForTimeout(700);
    ok('Solva asks only once there is a strong or a weak to send, and sends none before the answer', v.join() === 'false,false,true' && puts.length > 0 && !/"f":/.test(puts.join('')), { v, puts });
    await lp.click('#lfFeelAsk'); await lp.waitForTimeout(600);
    ok('it says what would go', /one mark a day, strong or weak, for past workouts too/.test(await lp.evaluate(() => [...document.querySelectorAll('.lf-sheet')].pop().textContent)));
    await lp.evaluate(() => [...document.querySelectorAll('.lf-sheet button')].find((x) => x.textContent === 'Turn on').click()); await lp.waitForTimeout(900);
    const y = puts[puts.length - 1];
    ok('yes sends that one mark and not the words pressed, and is not asked again', JSON.parse(y).days[td].f === 1 && !/strong|std|Push|bench/i.test(y) && !(await vis()), y);
    await press('fast'); await lp.waitForTimeout(700);
    ok('strong and fatigued both is neither', !('f' in JSON.parse(puts[puts.length - 1]).days[td]), puts[puts.length - 1]);
    await press('strong'); await lp.waitForTimeout(700); ok('fatigued alone is the other mark', JSON.parse(puts[puts.length - 1]).days[td].f === 2, puts[puts.length - 1]);
    for (let q = 0; q < 3; q++) { await lp.evaluate(() => { const x = [...document.querySelectorAll('.lf-sheet .lf-x[aria-label="Close"]')].pop(); if (x) x.click(); }); await lp.waitForTimeout(350); }
    await lp.click('.lf-bar [data-v="you"]'); await lp.waitForTimeout(500); await lp.click('#lfFuelRow'); await lp.waitForTimeout(600);
    const on = await lp.getAttribute('#lfFuelFelt', 'aria-checked'); await lp.click('#lfFuelFelt'); await lp.waitForTimeout(800);
    ok('the switch under Solva Food takes it back, and the next summary has no mark in it', on === 'true' && await lp.getAttribute('#lfFuelFelt', 'aria-checked') === 'false' && !/"f":/.test(puts[puts.length - 1]) && await lp.evaluate(() => JSON.parse(localStorage.getItem('lift.fuel.v1')).f === false), puts[puts.length - 1]);
    ok('nothing threw in Solva over it', errors.slice(e1).length === 0, errors.slice(e1));
    await lc.close();
  }

  /* ── THE FOODS THAT COME WITH THE APP, on request ("try add all fast food", "pull as many figures as you can"):
     what places to eat publish, everyday foods, and packets by barcode, all looked through on the phone ── */
  {
    console.log('\n  the foods that come with the app');
    const dir = path.resolve(__dirname, '..', 'fuel2'), crypto = require('crypto'), html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
    const file = { eat: fs.readFileSync(path.join(dir, 'foods-eat.txt'), 'utf8'), shop: fs.readFileSync(path.join(dir, 'foods-shop.txt'), 'utf8') };
    const L = { eat: file.eat.split('\n').map((x) => x.split('\t')), shop: file.shop.split('\n').map((x) => x.split('\t')) };
    const stamp = (k) => crypto.createHash('sha1').update(file[k]).digest('hex').slice(0, 8), bkv = html.match(/var BKV = \{ eat: '(\w+)', shop: '(\w+)' \}/) || [];
    ok('each list is asked for by a stamp of what is in it, so a new one is never an old one kept', bkv[1] === stamp('eat') && bkv[2] === stamp('shop'), [bkv[1], stamp('eat'), bkv[2], stamp('shop')]);
    const bad = [].concat(...['eat', 'shop'].map((k) => L[k].filter((x) => !x[0] || !/^(g|m|[sv]\d+)$/.test(x[2]) || [3, 4, 5, 6].some((i) => !(+x[i] >= 0)) || (/^[gm]$/.test(x[2]) && +x[4] + +x[5] + +x[6] > 105) || (x[8] && !/^[1-9]\d{4,13}$/.test(x[8]))).map((x) => k + ': ' + x.slice(0, 7).join(','))));
    ok('every line is a name, a unit and four figures that can be', bad.length === 0, bad.slice(0, 5));
    /* energy that its own protein, carbohydrate and fat do not come to is a line typed wrong; alcohol and fibre are the
       everyday list's to have, so only what the places and the packets print is held to it */
    const off = [].concat(...['eat', 'shop'].map((k) => L[k].filter((x) => x[1] && !/calories only/.test(x[0])).filter((x) => { const m = 17 * x[4] + 17 * x[5] + 37 * x[6]; return m - x[3] > Math.max(90, 0.16 * x[3]) || x[3] - m > Math.max(140, 0.3 * x[3]); }).map((x) => x.slice(0, 7).join(','))));
    ok('a place\'s energy, and a packet\'s, is what its macros come to', off.length < 60, { n: off.length, some: off.slice(0, 6) });
    const twice = {}; L.eat.filter((x) => x[1]).forEach((x) => { const k = x[0].toLowerCase() + '|' + x[1]; twice[k] = (twice[k] || 0) + 1; });
    const codes = L.shop.map((x) => x[8]).filter(Boolean), cr = fs.readFileSync(path.join(dir, 'foods-credits.txt'), 'utf8');
    ok('nothing is there twice, by name in a place or by barcode', !Object.values(twice).some((n) => n > 1) && new Set(codes).size === codes.length, Object.keys(twice).filter((k) => twice[k] > 1).slice(0, 5));
    ok('and whose they are is said beside them, licence and all', /Open Database Licence \(ODbL\) 1\.0/.test(cr) && /CC BY 4\.0/.test(cr) && /AUSNUT 2023/.test(cr) && /each place publishes/.test(cr));

    const { c, page } = await ctx({ v: 1, seen: true, off: false, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1, own: { p: 150, c: 200, f: 60 } } }, { foods: true }), e0 = errors.length, r0 = offReq.length + workerReq.length;
    const load = await page.evaluate(async () => { const a = performance.now(); await fuBkLoad('eat'); await fuBkLoad('shop'); return { ms: Math.round(performance.now() - a), eat: BKL.eat.L.length, shop: BKL.shop.L.length, places: fuBkBrands().length }; });
    ok('both are read in a moment, twenty places and over fifty thousand packets', load.ms < 4000 && load.places >= 21 && load.shop > 50000 && load.eat > 5000, load);
    const table = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'fuel2-foods.json'), 'utf8'));
    const say = () => page.evaluate((qs) => qs.map((q) => { const t = performance.now(), it = fuSayItems(q); return [q, it.map((x) => x.water != null ? 'water ' + x.water : x.quick ? 'quick ' + x.quick : x.fd ? (x.on ? '' : x.near ? '? ' : '- ') + x.fd.n + (x.fd.br ? ' (' + x.fd.br + ')' : '') + ' = ' + Math.round(fuEntMac({ fd: x.fd, sm: x.ent.sm, q: x.ent.q }).k) : 'none').join(' | '), performance.now() - t, it.some((x) => x.near && x.on)]; }), table.map((x) => x[0]));
    const got = await say(), wrong = got.filter((x, i) => x[1] !== table[i][1]).map((x) => x[0] + ' => ' + x[1]);
    ok(table.length + ' things said read as they did when each was looked at: places, sizes, meals, pieces, halves, names run together', wrong.length === 0, wrong.slice(0, 8));
    const is = (q) => (table.find((x) => x[0] === q) || [])[1];
    ok('the two sentences it was asked for in are two foods and one', is('log mcchicken from McDonalds and latte') === 'McChicken (McDonald\u2019s) = 431 | Latte, medium (McDonald\u2019s) = 160' && is('sushi 10 pieces') === 'Sushi, chicken = 503', [is('log mcchicken from McDonalds and latte'), is('sushi 10 pieces')]);
    ok('a closest match is never ticked', !got.some((x) => x[3]));
    const ms = got.map((x) => x[2]).sort((a, b) => a - b); ok('and a sentence is read before a finger is lifted', ms[Math.floor(ms.length / 2)] < 60 && ms[ms.length - 1] < 600, [ms[Math.floor(ms.length / 2)], ms[ms.length - 1]].map(Math.round));
    ok('nothing of it left the phone', offReq.length + workerReq.length === r0, offReq.concat(workerReq).slice(-3));
    /* yours go first, whatever a place calls it */
    const own = await page.evaluate(() => { const mk = (n, k) => fuCleanFood({ id: fuId(), n, per: { g: 100, p: 1, c: 1, f: 1, k }, sv: [{ n: '100 g', m: 1 }], src: 'mine' }); S.mine = [mk('Whopper', 11), mk('Iced latte', 12), mk('Hash brown', 13)]; const o = ['a whopper', 'iced latte', 'hash brown', 'whopper from hungry jacks'].map((q) => fuSayItems(q)[0].fd).map((f) => f.n + ' ' + Math.round(f.per.k)); S.mine = []; return o; });
    ok('a food of your own by that name is still yours', own.slice(0, 3).join() === 'Whopper 11,Iced latte 12,Hash brown 13', own);

    /* WHAT AN AGENT SENT TO TRIP IT UP FOUND, before it went live. Each of these ticked something wrong or lost something said */
    const trip = await page.evaluate(() => { S.recent = []; S.mine = []; const f = (q) => fuSayItems(q).map((x) => x.water != null ? 'water' : x.fd ? (x.on ? '' : '-') + x.fd.n.split(',')[0] + ' ' + Math.round(fuEntMac({ fd: x.fd, sm: x.ent.sm, q: x.ent.q }).k) : 'none').join(' | ');
      return ['coffee with two sugars', 'a scone with jam and cream', 'peas', 'chicken nuggets', 'last night i smashed a parmi with chips at the pub', 'around ten i had a latte', 'toast at half past seven', 'five or six slices of pizza', 'mayo', 'feta', 'two freddos', 'good morning', 'yes', 'latte no sugar', 'toast and eggs no wait no toast', 'a flat white no a latte', 'six nuggets from kfc', 'half a chicken breast', 'mic chicken and a flat wide', 'to eggs and a sausage role', 'i went to maccas and got a big mac', 'i shared a pizza with my girlfriend'].map((q) => q + ': ' + f(q)); });
    const want = ['Black coffee 4 | Sugar 31', 'Scone 217 | Jam 53 | Cream 68', 'Peas 50', 'Chicken nuggets 285', 'Chicken parmigiana 548 | Hot chips 346', 'Latte 167', 'Wholemeal bread 86', 'Pizza 1199', 'Mayonnaise 127', 'Feta 77', '-Freddo 536', '', '', 'Latte 167', 'Egg 69', 'Latte 167', 'Nuggets 311', 'Chicken breast 133', 'McChicken 431 | Flat white 114', 'Egg 139 | Sausage roll 370', 'Big Mac 621', '-Pizza 1826'], miss = trip.filter((x, i) => x.split(': ')[1] !== want[i]);
    ok('a spoon of sugar and not a cup, a time and not an amount, a mishearing put right, and a greeting is no food', miss.length === 0, miss);
    /* A PAUSE AND A NEW START keeps what came before; the same words said further, or put right, do not double */
    const joins = await page.evaluate(() => { const run = (L) => { const st = {}; let out = ''; const D = Date.now; let at = D.call(Date); Date.now = () => at; try { L.forEach(([gap, t]) => { at += gap; out = fuSayJoin(st, t); }); } finally { Date.now = D; } return out; };
      return [run([[0, 'I had'], [200, 'I had two eggs'], [300, 'I had two eggs on toast'], [1500, 'I had a flat white'], [900, '']]), run([[0, 'banana'], [1400, 'and yoghurt']]), run([[0, 'mic'], [200, 'mic chicken'], [250, 'McChicken'], [300, 'McChicken and a latte']]), run([[0, 'two eggs'], [400, '2 eggs and'], [300, '2 eggs and toast']]), run([[0, 'a large flat white'], [1300, 'a large flat white and a muffin']])]; });
    ok('a pause that starts the phone\'s reader again keeps both halves, and words put right are not said twice', /two eggs on toast.*a flat white/.test(joins[0]) && /banana.*yoghurt/.test(joins[1]) && joins[2] === 'McChicken and a latte' && joins[3] === '2 eggs and toast' && joins[4] === 'a large flat white and a muffin', joins);
    /* REPORTED WITH A PICTURE: the stretch came again with "ABC" put in it, and the mayonnaise was on the list twice */
    const again = await page.evaluate(() => { const run = (L) => { const st = {}; let out = ''; const D = Date.now; let at = D.call(Date); Date.now = () => at; try { L.forEach(([gap, t]) => { at += gap; out = fuSayJoin(st, t); }); } finally { Date.now = D; } return out; };
      return [run([[0, 'Yeah I just ate'], [1600, '250 g of rice and 150 g of chicken from Woolworths'], [1500, 'And 20 g of mayonnaise and some sauce which I think was around 20 g'], [1500, 'And 20 g of mayonnaise and some ABC sauce which I think was around 20 g']]), run([[0, '200 g of rice'], [1500, '200'], [200, '200 g of chicken']]), run([[0, 'two eggs on toast'], [1300, '2 eggs on toast']]), run([[0, 'a flat wide'], [1500, 'a flat white']]), run([[0, 'a slice of toast with butter'], [1500, 'a slice of toast with jam']]), run([[0, 'banana'], [1400, 'yoghurt']]), run([[0, 'Chicken 200 g and'], [1400, 'rice 150 g']])]; });
    ok('a stretch sent again with a word put right is said once, and another food after a pause is kept, whatever it starts with', JSON.stringify(again) === JSON.stringify(['Yeah I just ate, 250 g of rice and 150 g of chicken from Woolworths, and 20 g of mayonnaise and some ABC sauce which I think was around 20 g', '200 g of rice, 200 g of chicken', '2 eggs on toast', 'a flat white', 'a slice of toast with butter, a slice of toast with jam', 'banana, yoghurt', 'Chicken 200 g and rice 150 g']), again);
    const whole = await page.evaluate((j) => fuSayItems(j).map((x) => (x.on ? '' : '-') + (x.fd ? x.fd.n + ' ' + Math.round(fuEntMac({ fd: x.fd, sm: x.ent.sm, q: x.ent.q }).k) : 'none')).join(' | '), again[0]); ok('and that whole sentence is the four foods in it: the chicken is chicken and never the stock, and the sauce is 20 g', whole === 'White rice, cooked 314 | Chicken breast, grilled 235 | Mayonnaise 127 | Sweet Soy Sauce 66', whole);
    /* the AI names the shop with the food, and with the rice beside it: the pick is the same */
    const aip = await page.evaluate(() => fuAiItems({ foods: [{ name: 'rice', brand: 'Woolworths', grams: 250 }, { name: 'chicken', brand: 'Woolworths', grams: 150 }] }, '250 g of rice and 150 g of chicken from woolworths').map((x) => x.fd.n).join(' | ')); ok('and so it is when the AI read it', aip === 'White rice, cooked | Chicken breast, grilled', aip);
    /* SAY "REMOVE" AND WHAT WAS JUST SAID GOES, on request. Only the word that ends what was said, and never a sentence that opens on it */
    const wipe = await page.evaluate(([Y, N, F]) => ({ no: Y.filter((x) => !fuSayWiped(x)), yes: N.concat(F).filter((x) => fuSayWiped(x)) }), [
      ['250 g of rice and chicken remove', 'two eggs remove that', 'a latte, no, remove it.', 'rice and chicken delete everything', 'rice remove everything I just said', 'toast and eggs start over', '250 g of rice clear that', 'rice removed', 'how many calories did I have remove', 'remove the banana remove that', 'rice oops scrap that', 'a wrap and chips undo that please'],
      ['remove', 'remove that', 'remove everything', 'can you remove', 'I want you to remove that', 'oops remove that', 'remove the banana', 'rice and remove the banana', 'clear lunch', 'delete the last two', 'chicken scratch that 250 g', 'a clear broth', '250 g of rice', 'scrap'], table.map((x) => x[0]).concat(Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'fuel2-say.json'), 'utf8'))).filter((x) => !/^(?:remove|delete)|(?:remove|delete)/i.test(x)))]);
    ok('"remove" at the end of what was said takes it all back, said a dozen ways, and no removal from the day or food is taken for it', !wipe.no.length && !wipe.yes.length, wipe);
    const after = await page.evaluate(() => { const run = (L) => { const st = {}; let o = ''; L.forEach((t) => { if (t === 'WIPE') { fuSayWipeNow(st); o = fuSayJoin(st, ''); } else o = fuSayJoin(st, t); }); return o; };
      return [run(['rice and chocolate remove', 'WIPE', 'Rice and chocolate, remove.']), run(['rice and chocolate remove', 'WIPE', 'rice and chocolate remove 250 g', 'Rice and chocolate, remove. 250 g of chicken']), run(['rice remove', 'WIPE', 'chicken', 'chicken 200 g']), run(['rice remove', 'WIPE', 'rice remove that', 'rice remove that two eggs']), run(['rice remove', 'WIPE', 'rice remove two eggs remove', 'WIPE', 'rice remove two eggs remove a latte'])]; });
    ok('the phone goes on sending the words that went, and only what comes after them counts; one that starts again from nothing is all new', JSON.stringify(after) === JSON.stringify(['', '250 g of chicken', 'chicken 200 g', 'two eggs', 'a latte']), after);
    const halves = await page.evaluate((j) => fuSayItems(j).map((x) => (x.fd ? x.fd.n.split(',')[0] : 'none')).join(' | '), joins[0]); ok('and both halves are on the list', halves === 'Egg | Wholemeal bread | Flat white', halves);
    /* REMOVING takes the thing itself, by what it is called or what was said */
    const rem = await page.evaluate(() => { const k = tk(), mk = (q, i) => { const it = fuSayItems(q)[0]; return { id: 'r' + i, fd: it.fd, sn: it.ent.sn, sm: it.ent.sm, q: it.ent.q, m: 'l', t: 1000 + i }; }; const keep = S.log[k]; S.log[k] = { e: ['egg', 'milk', 'bacon and egg roll', 'latte', 'fries', 'banana', 'chicken parmigiana'].map(mk), w: [] }; const f = (q) => (fuSayRmItems(q, 'l', k) || []).map((x) => (x.x ? x.x.fd.n.split(',')[0] : 'none')).join(' | '); const o = ['delete the eggs', 'remove the milk', 'remove the fries', 'i want to remove the banana', 'take off the parmi', 'delete the latte', 'remove the pizza'].map(f); if (keep) S.log[k] = keep; else delete S.log[k]; return o; });
    ok('"delete the eggs" is the eggs and not the roll with one in it, the milk not the latte, and the fries the Hot chips they went in as', rem.join() === 'Egg,Milk,Hot chips,Banana,Chicken parmigiana,Latte,none', rem);

    /* TYPED: the add page, with nothing sent */
    await page.click('.fu-meal[data-meal="l"] .fu-add'); await settle(page);
    const typed = async (q) => { await page.fill('#fuQ', q); await page.waitForTimeout(520); return page.evaluate(() => [...document.querySelectorAll('#fuLocal .fu-plus')].map((x) => x.parentElement).map((e) => e.innerText.replace(/\s*\n\s*/g, ' | '))); };
    const t1 = await typed('mcchick'), t2 = await typed('starbucks'), t3 = await typed('smiths original');
    ok('typing finds them: the start of a name, a place\'s whole menu under its name, and a packet by its maker', /McChicken/.test(t1[0] || '') && t2.filter((x) => /Starbucks/.test(x)).length >= 40 && t3.some((x) => /Smith/.test(x)), [t1.slice(0, 2), t2.length, t3.slice(0, 2)]);
    await page.fill('#fuQ', 'big mac, fries and a coke zero'); await page.waitForTimeout(600);
    const go = await page.evaluate(() => { const b = document.getElementById('fuTypeGo'); return b ? b.innerText.replace(/\s*\n\s*/g, ' | ') : ''; });
    ok('a whole order typed is one row to press', /Big Mac/.test(go) && /3 foods/.test(go), go);
    ok('and still nothing left the phone', offReq.length + workerReq.length === r0);
    await page.evaluate(() => fuCloseAll()); await settle(page);

    /* SCANNED WITH NO SIGNAL: a packet on the list is found with the server and Open Food Facts both out of reach */
    await c.route(OFF + '/**', (r) => r.abort()); await c.route(WORKER + '/**', (r) => r.abort());
    const pk = L.shop.find((x) => x[8] && x[8].length === 13 && x[8].slice(0, 2) === '93'), scan = await page.evaluate(async (code) => { S.off = true; const t = performance.now(); const a = await fuLookup(code).catch(() => null), z = await fuLookup('9300000000001').then((x) => (x.none ? 'none' : 'found'), () => 'failed'); return { n: a && a.fd && a.fd.n, bc: a && a.fd && a.fd.bc, k: a && a.fd && a.fd.per.k, ms: performance.now() - t, z }; }, pk[8]);
    ok('a packet scans with no signal, by its own barcode, and one nobody has is not made up', scan.n === pk[0] && scan.bc === pk[8] && Math.abs(scan.k - pk[3] / 4.184) < 0.6 && scan.z !== 'found', { scan, pk: pk.slice(0, 9) });
    const e1 = errors.splice(e0).filter((x) => !/ERR_FAILED|Failed to load/.test(x)); ok('nothing threw over them', e1.length === 0, e1); errors.push(...e1);
    await c.close();
    /* and where they cannot be read the app is what it was */
    const N = await ctx({ v: 1, seen: true, off: false, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1, own: { p: 150, c: 200, f: 60 } } }, { foods: true });
    await N.c.route('**/foods-*.txt*', (r) => r.abort()); const e2 = errors.length; await N.page.reload(); await N.page.waitForTimeout(1700);
    const nl = await N.page.evaluate(async () => { const a = await fuBkLoad('eat'), it = fuSayItems('2 eggs and a whopper'); return { a, s: it.map((x) => (x.fd ? x.fd.n : 'none')).join(' | ') }; });
    ok('with the lists out of reach the everyday foods are still found and the rest is left to look up', nl.a === null && /^Egg.* \| none$/.test(nl.s), nl); errors.splice(e2);
    await N.c.close();
  }

  /* ── THE PLUS AS A MICROPHONE, on request with a picture: a glowing round button, turned on in Settings,
     that listens the moment it is pressed ── */
  {
    console.log('\n  the plus as a microphone');
    const seed = (o) => Object.assign({ v: 1, seen: true, off: true, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1, own: { p: 150, c: 200, f: 60 } } }, o || {});
    const W = await ctx(seed({ orb: true })); 
    ok('on the website, which cannot listen, the plus is the plus whatever was chosen', await W.page.evaluate(() => { const b = document.getElementById('fuBarAdd'); return !b.classList.contains('is-orb') && b.getAttribute('aria-label') === 'Add food'; }));
    await W.page.evaluate(() => fuYouSheet('Settings', 'fuYouSet', fuYouSet, null, true)); await settle(W.page);
    ok('and there is nothing in Settings to turn on', await W.page.locator('#fuSetOrb').count() === 0); await W.c.close();
    const phone = (c, dark) => c.addInitScript(() => {
      window.__ls = []; window.__hears = 0; window.__stops = 0; window.__mode = 'text'; window.__said = '';
      window.Capacitor = { isNativePlatform: () => true, Plugins: { FuelWidgets: { setSnapshot: async () => {}, caps: async () => ({ group: false }), setIcon: async () => {}, tap: async () => {},
        addListener: (n, f) => { const h = { n, f }; window.__ls.push(h); return Promise.resolve({ remove() { window.__ls = window.__ls.filter((x) => x !== h); } }); },
        hear: () => { window.__hears++; if (window.__mode !== 'text') return Promise.resolve(window.__mode === 'denied' ? { denied: true } : window.__mode === 'none' ? { unavailable: true } : { text: '' }); return new Promise((res) => { window.__res = res; }); },
        hearStop: async () => { window.__stops++; const q = window.__res; window.__res = null; if (q) q({ text: window.__said }); } } } };
      window.fuN = () => fuDayOf(tk()).e.length;
      window.__word = (t) => window.__ls.filter((x) => x.n === 'heard').forEach((x) => x.f({ text: t }));
    });
    const { c, page } = await ctx(seed(), { foods: true }), e0 = errors.length; await phone(c); await page.reload(); await page.waitForTimeout(1700);
    const bar = () => page.evaluate(() => { const b = document.getElementById('fuBarAdd'), r = b.getBoundingClientRect(); return { orb: b.classList.contains('is-orb'), l: b.getAttribute('aria-label'), w: Math.round(r.width), h: Math.round(r.height), r: Math.round(innerWidth - r.right), art: b.querySelectorAll('canvas.fu-orb').length, kids: b.children.length }; });
    /* what the button is made of: its grains above, below and in the middle, as lit dots and their colour */
    const sand = () => page.evaluate(() => { const c = document.querySelector('#fuBarAdd .fu-orb'), W = c.width, d = c.getContext('2d').getImageData(0, 0, W, W).data, z = { up: [0, 0, 0, 0], low: [0, 0, 0, 0], mid: [0, 0, 0, 0], out: [0, 0, 0, 0] }; let sum = 0; for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, a = d[i + 3]; sum = (sum * 31 + a) % 1e9; if (a < 60) continue; const u = (x / W - .5) * 2, v = (y / W - .5) * 2, r = Math.hypot(u, v), k = r > .97 ? 'out' : Math.abs(u) < .42 && Math.abs(v) < .3 ? 'mid' : v < -.25 ? 'up' : v > .25 ? 'low' : null; if (!k) continue; const q = z[k]; q[0] += d[i]; q[1] += d[i + 1]; q[2] += d[i + 2]; q[3]++; } const o = { sum, w: c.offsetWidth }; for (const k in z) o[k] = { n: z[k][3], c: z[k].slice(0, 3).map((s) => Math.round(s / Math.max(1, z[k][3]))) }; return o; });
    const b0 = await bar(); ok('in the app it is off until it is asked for', !b0.orb && b0.l === 'Add food', b0);
    await page.evaluate(() => fuYouSheet('Settings', 'fuYouSet', fuYouSet, null, true)); await settle(page);
    const tile = async () => page.evaluate(() => { const t = document.getElementById('fuSetOrb'); return { on: t.getAttribute('aria-checked'), t: t.innerText.replace(/\s*\n\s*/g, ' | '), l: t.getAttribute('aria-label') }; });
    const s0 = await tile(); await page.click('#fuSetOrb'); await page.waitForTimeout(250); const s1 = await tile(), b1 = await bar();
    /* ON REQUEST, SO IT IS NOT LIKE A PHOTO: the grains turn, and it costs nothing while a page is over it */
    const mv = await page.evaluate(async () => { window.__fuCalm = 0; const P = CanvasRenderingContext2D.prototype, cr = P.clearRect, b = document.getElementById('fuBarAdd'); let n = 0; P.clearRect = function () { if (b.contains(this.canvas)) n++; return cr.apply(this, arguments); }; const st = () => b.getAnimations({ subtree: true }).map((a) => a.playState).join(), wait = (ms) => new Promise((r) => setTimeout(r, ms)); await wait(800); n = 0; const over = st(); await wait(900); const under = n; fuCloseAll(); await wait(900); n = 0; const t0 = performance.now(), free = st(); await wait(1500); const rate = n / (performance.now() - t0) * 1000; P.clearRect = cr; return { under, rate, over, free }; });
    ok('it moves, about twenty times a second and no more, and is not drawn at all while a page is over it', mv.under === 0 && mv.rate > 6 && mv.rate <= 24 && mv.over === 'paused' && mv.free === 'running', mv);
    const s2 = await sand(); await page.waitForTimeout(300); const s3 = await sand();
    ok('it is a ball of grains, pale on top and the app\'s colour underneath, with the voice bars in the middle poured from the same sand', s2.sum !== s3.sum && s2.up.n > 18 && s2.low.n > 120 && s2.mid.n > 60 && Math.abs(s2.up.c[0] - s2.up.c[2]) < 26 && s2.low.c[0] - s2.low.c[2] > 80 && Math.abs(s2.mid.c[0] - s2.mid.c[2]) < 60 && s2.mid.c[1] > 150, { s2 });
    await page.evaluate(() => { window.__fuCalm = 1; });
    await page.emulateMedia({ reducedMotion: 'reduce' }); await page.waitForTimeout(700); const s4 = await sand(); await page.waitForTimeout(700); const s5 = await sand(); ok('and under Reduce Motion it is there and still', s4.sum === s5.sum && s4.low.n > 120 && await page.evaluate(() => document.getElementById('fuBarAdd').getAnimations({ subtree: true }).length === 0), { s4, s5 }); await page.emulateMedia({ reducedMotion: 'no-preference' });
    ok('Mic button in Settings turns it on, says so, and the button changes under it there and then', s0.on === 'false' && s1.on === 'true' && /^Mic button \| On/.test(s1.t) && /plus/i.test(s1.l) && b1.orb && b1.l === 'Say what you ate' && b1.art === 1 && b1.kids === 1 && b1.w === b0.w && b1.h === b0.h && b1.r === b0.r, { s0, s1, b0, b1 });
    await page.evaluate(() => fuCloseAll()); await settle(page); ok('it is kept, and in the backup', (await store(page)).orb === true); await page.reload(); await page.waitForTimeout(1700); ok('and there next time', (await bar()).orb);
    const r0 = offReq.length + workerReq.length;
    await page.click('#fuBarAdd'); await page.waitForTimeout(700);
    const o1 = await page.evaluate(() => { const r = (q) => { const e = document.querySelector(q), b = e.getBoundingClientRect(); return { w: b.width, h: b.height, l: b.left, t: b.top, b: b.bottom }; }; return { up: document.querySelectorAll('.fu-orbs.is-up.is-live').length, op: getComputedStyle(document.getElementById('fuOrbs')).opacity, t: document.getElementById('fuOrbT').textContent, h: window.__hears, sheets: document.querySelectorAll('.fu-sheet').length, x: r('.fu-orbs .fu-x'), m: r('#fuOrbM'), tx: r('#fuOrbT'), tip: document.getElementById('fuOrbH').textContent, tb: r('#fuOrbH'), all: document.getElementById('fuOrbs').innerText, btn: [...document.querySelectorAll('.fu-orbs button')].filter((b) => b.offsetWidth).length, gl: document.querySelector('.fu-orbw').classList.contains('is-gl'), foc: document.activeElement.id }; });
    ok('one press and it is listening, with nothing else to press', o1.up === 1 && o1.op === '1' && o1.h === 1 && o1.t === 'What did you eat?' && o1.sheets === 0 && o1.foc === 'fuOrbM', o1);
    ok('the orb is the button and the only one but the close: Search or scan is gone, and nothing is written under it', o1.btn === 2 && !/Search or scan|\bTry\b/i.test(o1.all) && o1.all.trim() === 'What did you eat?' && o1.tip === '' && Math.abs((o1.m.t + o1.m.b) / 2 - 422) < 3 && o1.x.w >= 40 && o1.x.h >= 40 && o1.m.w >= 240 && Math.abs(o1.m.w - o1.m.h) < 1 && o1.m.l >= 0 && o1.m.l + o1.m.w <= 390, o1);
    ok('drawn on the phone\'s graphics, with the words in the clear of it', o1.gl && o1.tx.l > o1.m.l + 30 && o1.tx.t > o1.m.t + 40 && o1.tx.b < o1.m.b - 60, o1);
    /* IT MOVES AS YOU TALK, on request: quiet it is a ball, loud it swells past its own edge and carries the words */
    const lit = async () => { const buf = await page.screenshot(); return page.evaluate(async (b64) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'), k = im.width / innerWidth; c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const D = g.getImageData(0, 0, c.width, c.height).data, w = document.querySelector('.fu-orbw').getBoundingClientRect(), m = (/translate3d\((-?[\d.]+)px, ?(-?[\d.]+)px/.exec(document.querySelector('.fu-orbc').style.transform) || [0, 0, 0]).map(Number), cx = w.left + w.width / 2 + m[1], cy = w.top + w.height / 2 + m[2], R = w.width / 2, rs = []; let near = 0, clear = 0, ne = 0, nc = 0; for (let y = 0; y < c.height; y += 1) for (let x = 0; x < c.width; x += 1) { const u = (x / k - cx) / R, v = (y / k - cy) / R, r = Math.hypot(u, v), i = (y * c.width + x) * 4, on = D[i] + D[i + 1] + D[i + 2] > 90; if (r > 1.3) continue; if (on && r > .6) rs.push(r); if (r > .78 && r < .95) { ne++; near += on; } if (v < -.16 && r < .5) { nc++; clear += on; } } rs.sort((a, b) => a - b); return { reach: +rs[Math.floor(rs.length * .985)].toFixed(3), edge: +(near / ne).toFixed(3), clear: +(clear / nc).toFixed(3) }; }, buf.toString('base64')); };
    const loud = (v, ms) => page.evaluate(([v, ms]) => new Promise((q) => { const t = performance.now(); (function f() { window.__ls.filter((x) => x.n === 'level').forEach((x) => x.f({ v })); if (performance.now() - t < ms) setTimeout(f, 50); else q(); })(); }), [v, ms]);
    const q0 = await lit(), lp = loud(.8, 2600); await page.waitForTimeout(900); const q1 = await lit(); await lp; await loud(0, 1500); const q2 = await lit();
    ok('it is thick at the edge and clear in the middle, swells with a loud voice, and settles when it is quiet', q0.edge > .08 && q0.clear < q0.edge * .15 && q1.reach > q0.reach + .035 && q2.reach < q0.reach + .02, { q0, q1, q2 });
    /* IT HOVERS WHILE NOBODY IS TALKING AND MOVES ABOUT AS IT PICKS YOU UP, on request, the words with it all the way */
    const roam = (v, ms) => page.evaluate(([v, ms]) => new Promise((q) => { const t0 = performance.now(), at = (e) => (/translate3d\((-?[\d.]+)px, ?(-?[\d.]+)px/.exec(e.style.transform) || [0, 0, 0]).slice(1).map(Number), o = { x: [9e9, -9e9], y: [9e9, -9e9], off: 0, edge: -999, n: 0 }, cv = document.querySelector('.fu-orbw .fu-orbc'), tx = document.getElementById('fuOrbT'); let k = 0;
      (function f() { if (v && k++ % 3 === 0) window.__ls.filter((x) => x.n === 'level').forEach((x) => x.f({ v: v * (.7 + .3 * Math.sin(k)) })); const a = at(cv), b = at(tx), w = document.querySelector('.fu-orbw').getBoundingClientRect(); o.x = [Math.min(o.x[0], a[0]), Math.max(o.x[1], a[0])]; o.y = [Math.min(o.y[0], a[1]), Math.max(o.y[1], a[1])]; o.off = Math.max(o.off, Math.hypot(a[0] - b[0], a[1] - b[1])); o.edge = Math.max(o.edge, w.right + a[0] - innerWidth, -(w.left + a[0])); o.n++; if (performance.now() - t0 < ms) requestAnimationFrame(f); else q(Object.assign(o, { w: o.x[1] - o.x[0], h: o.y[1] - o.y[0] })); })(); }), [v, ms]);
    const m0 = await roam(0, 4200), m1 = await roam(.8, 4200); await loud(0, 100); await page.waitForTimeout(3200); const m2 = await roam(0, 2600);
    ok('quiet, it hovers: up and down, hardly sideways', m0.h > 8 && m0.h < 34 && m0.w < 14, m0);
    ok('talked to, it moves about, both ways and further, and goes back to hovering after', m1.w > 24 && m1.w > m0.w * 2 && m1.h > m0.h && m2.w < 16, { m0, m1, m2 });
    ok('the words go with it, and it stays on the screen', Math.max(m0.off, m1.off, m2.off) < 3 && Math.max(m0.edge, m1.edge) < 0, { m0, m1, m2 });
    /* THE WORDS ARE FADED AND NEVER BOLD, on request, and can still be read: in all eight colours */
    const tone = await page.evaluate(async () => { const px = (c) => { const x = document.createElement('canvas'); x.width = x.height = 1; const g = x.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, 1, 1); g.fillStyle = c; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); }, lum = (c) => { const f = c.map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; }, seen = [];
      const H = document.documentElement, was = H.getAttribute('data-mode'), t = document.getElementById('fuOrbT'), out = []; let w = 0, ink = 9; t.style.transition = 'none';
      for (const m of ['dark']) for (const k of FU_ICO.map((x) => x[0])) { H.setAttribute('data-mode', m); localStorage.setItem('fuel2.icon.v1', k); fuAccPaint(); const cs = getComputedStyle(t), op = +cs.opacity, bg = [14, 12, 12], c = px(cs.color).map((v, i) => v * op + bg[i] * (1 - op)), pushed = seen.push(c.map(Math.round).join()), a = lum(c), b = lum(bg), rt = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); w = Math.max(w, +cs.fontWeight); ink = Math.min(ink, rt); out.push(m + ' ' + k + ' ' + rt.toFixed(2)); }
      localStorage.removeItem('fuel2.icon.v1'); H.setAttribute('data-mode', was); fuAccPaint(); t.style.transition = ''; return { w, ink, out, tones: [...new Set(seen)], z: parseFloat(getComputedStyle(t).fontSize), sh: getComputedStyle(t).textShadow }; });
    ok('the words are small and faded and never bold, and read at 4.5 to 1 or better', tone.w <= 400 && tone.ink >= 4.5 && tone.ink < 13 && tone.z <= 18, tone);
    ok('in the sand\'s own pale tone whatever the icon, with none of its colour in them and no light behind them', tone.tones.length === 1 && tone.tones[0].split(',').map(Number).every((v, i, a) => Math.abs(v - a[0]) < 16) && tone.sh === 'none', tone);
    await page.evaluate(() => window.__word('Log')); await page.waitForTimeout(200); await page.evaluate(() => window.__word('Log McChicken from McDonalds')); await page.waitForTimeout(200);
    ok('the words come up in it as they are heard', await page.evaluate(() => document.getElementById('fuOrbT').textContent) === 'Log McChicken from McDonalds');
    /* TWO LINES AND NO MORE, on request, however long it goes on: read at every word of it */
    const two = () => page.evaluate(() => { const T = document.getElementById('fuOrbT'), R = T.getBoundingClientRect(), on = [...T.querySelectorAll('i')].filter((n) => !n.classList.contains('is-old')), r = on.map((n) => n.getBoundingClientRect()), rows = new Set(on.map((n) => n.offsetTop)); return { rows: rows.size, tail: T.textContent.endsWith(on.map((n) => n.textContent).join(' ')), old: T.querySelectorAll('i.is-old').length, all: T.textContent, over: Math.max(...r.map((b) => Math.max(b.right - R.right, R.left - b.left))), mid: (Math.min(...on.map((n) => n.offsetTop)) + Math.max(...on.map((n) => n.offsetTop + n.offsetHeight))) / 2 - T.clientHeight / 2, faded: [...T.querySelectorAll('i.is-old')].map((n) => +getComputedStyle(n).opacity) }; });
    const LONG = 'Log McChicken from McDonalds and a latte and two eggs on toast and a chicken burrito with a coke zero and a hash brown', LW = LONG.split(' '), rows = []; for (let i = 5; i <= LW.length; i++) { await page.evaluate((x) => window.__word(x), LW.slice(0, i).join(' ')); await page.waitForTimeout(40); const q = await two(); rows.push(q.rows + (q.tail ? '' : 'x') + (Math.abs(q.mid) > 30 ? 'off' : '')); }
    await page.waitForTimeout(700); const w2 = await two();
    ok('never more than two lines are seen, always the newest, in the middle of the ball', Math.max(...rows.map(Number)) === 2 && w2.rows === 2 && w2.tail && Math.abs(w2.mid) < 3 && w2.over <= 1, { rows: rows.join(' '), w2 });
    ok('the words before them are gone from sight and none is lost: all of it is still read out', w2.old > 10 && w2.faded.every((o) => o === 0) && w2.all === LONG, w2);
    /* A WORD COMES OUT OF THE SAND, picked off three: grains gather where it will be, it comes through, and they are gone */
    const out = await page.evaluate(async (L) => { window.__fuCalm = 0; const wait = (ms) => new Promise((r) => setTimeout(r, ms)), T = document.getElementById('fuOrbT'), dots = () => { const c = document.querySelector('.fu-orbg'); if (!c) return -1; const W = document.querySelector('.fu-orbw').offsetWidth, k = c.width / (W * 1.4), y0 = Math.round((T.offsetTop + T.clientHeight + W * .2) * k), d = c.getContext('2d').getImageData(0, y0, c.width, c.height - y0).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++; return n; }, F = []; window.__word(L + ' and a banana'); const t0 = performance.now(), nw = [...T.querySelectorAll('i')].pop(); while (performance.now() - t0 < 1700) { F.push([Math.round(performance.now() - t0), dots(), +(+getComputedStyle(nw).opacity).toFixed(2)]); await wait(60); } window.__fuCalm = 1; return { w: nw.textContent, F, most: Math.max(...F.map((f) => f[1])), end: F[F.length - 1] }; }, LONG);
    ok('a new word gathers out of the ball\'s own grains, and then it is plain letters with no grain left', out.w === 'banana' && out.most > 60 && out.F[0][2] < .5 && out.end[1] === 0 && out.end[2] === 1, out);
    const kept = await page.evaluate(async (L) => { const T = document.getElementById('fuOrbT'), a = [...T.querySelectorAll('i')]; window.__word(L + ' and a banana split'); const b = [...T.querySelectorAll('i')]; return { same: a.every((n, i) => n === b[i]), one: b.length - a.length }; }, LONG);
    /* THE ONES PUSHED OUT BY A THIRD LINE BREAK INTO SAND, on request, and run up out of the way of the line that takes their place */
    const went = await page.evaluate(async (L) => { window.__fuCalm = 0; const wait = (ms) => new Promise((r) => setTimeout(r, ms)), T = document.getElementById('fuOrbT'), seen = () => [...T.querySelectorAll('i:not(.is-old)')], top = () => T.offsetTop + Math.min(...seen().map((n) => n.offsetTop)), box = document.querySelector('.fu-orbw').offsetWidth; let x = L + ' and a banana split', was = seen(), k = 0; const more = ['with', 'cream', 'and', 'some', 'strawberries', 'and', 'honey']; let gone = []; while (!gone.length && k < more.length) { was = seen(); x += ' ' + more[k++]; window.__word(x); gone = was.filter((n) => n.classList.contains('is-old')); if (!gone.length) await wait(1000); }
      const F = [], t0 = performance.now(), y0 = top(); while (performance.now() - t0 < 1700) { const c = document.querySelector('.fu-orbg'), W = c.width, d = c.getContext('2d').getImageData(0, 0, W, c.height).data, k2 = W / (box * 1.4); let up = 0, hi = 9e9; for (let y = 0; y < c.height; y += 1) { const by = y / k2 - box * .2; if (by > y0 - 4) break; for (let q = 0; q < W; q++) if (d[(y * W + q) * 4 + 3] > 40) { up++; hi = Math.min(hi, by); } } F.push([Math.round(performance.now() - t0), up, Math.round(y0 - Math.min(hi, y0)), Math.max(...gone.map((n) => +getComputedStyle(n).opacity))]); await wait(70); } window.__fuCalm = 1; return { gone: gone.map((n) => n.textContent).join(' '), F, most: Math.max(...F.map((f) => f[1])), high: Math.max(...F.map((f) => f[2])), end: F[F.length - 1] }; }, LONG);
    ok('the ones pushed out by a third line turn to sand and run up into the ball, and leave nothing behind', went.gone.split(' ').length > 1 && went.most > 120 && went.high > 60 && went.F.filter((f) => f[0] > 320).every((f) => f[3] === 0) && went.end[1] === 0, went);
    ok('the words already there are left where they are and only the new one is made', kept.same && kept.one === 1, kept);
    await page.click('.fu-orbs .fu-x'); await page.waitForTimeout(450); await page.evaluate(() => { window.__hears = 0; window.__stops = 0; }); await page.click('#fuBarAdd'); await page.waitForTimeout(600);
    await page.evaluate(() => { window.__word('Log McChicken from McDonalds and latte'); window.__bare = 0; const t0 = performance.now(); (function f() { const e = document.elementFromPoint(195, 420); if (!e || !e.closest('.fu-sheet, .fu-orbs')) window.__bare++; if (performance.now() - t0 < 4600) requestAnimationFrame(f); })(); });
    await page.waitForTimeout(4700);
    const o2 = await page.evaluate(() => ({ orb: document.querySelectorAll('.fu-orbs').length, id: [...document.querySelectorAll('.fu-sheet')].map((x) => x.id).join(), t: (document.getElementById('fuSay') || { innerText: '' }).innerText.replace(/\s*\n\s*/g, ' | '), bare: window.__bare, log: fuN(), hears: window.__hears, stops: window.__stops, left: window.__ls.length }));
    ok('a pause ends it, and the list is up to be checked before anything is logged', o2.orb === 0 && o2.id === 'fuSay' && /McChicken \| McDonald\u2019s/.test(o2.t) && /Latte, medium/.test(o2.t) && /Log both/.test(o2.t) && o2.log === 0 && o2.hears === 1 && o2.stops === 1 && o2.left === 0, o2);
    ok('with no frame of the page behind between the two', o2.bare === 0, o2.bare);
    /* A CLEAN FADE ONTO THE NEXT PAGE, on request, never a switch: the words and the ball go on their own page, the
       next is built whole with nothing in sight, and only then comes up. A press before it is in sight lands on nothing */
    const gone = await page.evaluate(() => { fuCloseAll(); return new Promise((q) => setTimeout(q, 420)); }).then(async () => { await page.click('#fuBarAdd'); await page.waitForTimeout(700); return page.evaluate(() => new Promise((q) => { const F = [], t0 = performance.now(); window.__said = 'log 5,000 calories'; window.__word('log 5,000 calories'); document.getElementById('fuOrbM').click();
      (function f() { const o = document.getElementById('fuOrbs'), s = document.getElementById('fuSay'), e = document.elementFromPoint(300, 800); F.push({ t: performance.now() - t0, o: o ? +getComputedStyle(o).opacity : 0, b: o ? +getComputedStyle(o.querySelector('.fu-orbw')).opacity : 0, w: o ? +getComputedStyle(o.querySelector('.fu-orbt')).opacity : 0, s: !!s, up: s ? getComputedStyle(s).opacity === '1' && /none|matrix\(1, 0, 0, 1, 0, 0\)/.test(getComputedStyle(s).transform) : null, sw: s ? s.classList.contains('is-swap') : false, hit: !!(e && e.closest('.fu-sheet')) }); if (performance.now() - t0 < 1900) requestAnimationFrame(f); else q(F); })(); })); });
    const fSee = gone.filter((f) => f.s && f.o > .02 && f.o < .98), fBall = gone.filter((f) => f.o === 1 && f.b > .02 && f.b < .98), fEarly = gone.filter((f) => f.o < 1 && f.b > .03 && f.o > 0), fHit = gone.filter((f) => f.hit && f.o === 1), t5 = gone.find((f) => f.s && f.o < .98), t6 = gone.find((f) => f.s && f.o === 0);
    ok('"log 5,000 calories" fades to its list: the ball first, then the page', fBall.length >= 3 && fSee.length >= 4 && !fEarly.length && t6 && t6.t - t5.t > 250 && t6.t < 1500, { ball: fBall.length, page: fSee.length, early: fEarly.length, t5, t6 });
    ok('the list is whole from its first sight, with no fade of its own on top, and out of reach until then', gone.filter((f) => f.s).every((f) => f.up && !f.sw) && !fHit.length && await page.evaluate(() => /5,000/.test(document.getElementById('fuSay').innerText) && fuN() === 0), { bad: gone.filter((f) => f.s && (!f.up || f.sw)).slice(0, 2), hit: fHit.slice(0, 2) }); ok('and nothing sent', offReq.length + workerReq.length === r0, workerReq.slice(-2));
    await page.evaluate(() => [...document.querySelectorAll('#fuSay button')].find((x) => /^Try again/.test(x.textContent)).click()); await page.waitForTimeout(800);
    ok('Try again is this page again, listening', await page.evaluate(() => document.querySelectorAll('.fu-orbs.is-live').length === 1 && document.querySelectorAll('.fu-sheet').length === 0 && window.__hears === 3));
    await page.evaluate(() => { window.__said = 'two eggs and a banana'; }); await page.click('#fuOrbM'); await page.waitForTimeout(1300);
    ok('the soundwave pressed ends it at once with the words it had', /Egg.*Banana/s.test(await page.evaluate(() => (document.getElementById('fuSay') || { innerText: '' }).innerText)));
    await page.evaluate(() => [...document.querySelectorAll('#fuSay button')].find((x) => /^Log /.test(x.textContent)).click()); await page.waitForTimeout(900);
    const lg = await page.evaluate(() => ({ n: fuN(), sheets: document.querySelectorAll('.fu-sheet').length })); ok('one press logs them and Today is there', lg.n === 2 && lg.sheets === 0, lg);
    const press = async (mode, wait) => { await page.evaluate((m) => { window.__mode = m; window.__said = ''; }, mode); await page.click('#fuBarAdd'); await page.waitForTimeout(wait || 600); return page.evaluate(() => ({ t: (document.getElementById('fuOrbT') || { textContent: '' }).textContent, live: document.querySelectorAll('.fu-orbs.is-live').length, l: (document.getElementById('fuOrbM') || document.body).getAttribute('aria-label'), tip: (document.getElementById('fuOrbH') || { textContent: '' }).textContent, n: document.querySelectorAll('.fu-orbs').length })); };
    const none = await press('empty'); await page.evaluate(() => { window.__mode = 'text'; }); const h1 = await page.evaluate(() => window.__hears); await page.click('#fuOrbM'); await page.waitForTimeout(300);
    ok('and what went wrong is the one thing ever written under it', none.tip === 'Tap to try again', none);
    ok('nothing caught says so and stays, and the soundwave goes again', /Didn\u2019t catch that/.test(none.t) && none.live === 0 && none.l === 'Try again' && await page.evaluate((h) => window.__hears === h + 1 && document.querySelectorAll('.fu-orbs.is-live').length === 1, h1), none);
    await page.keyboard.press('Escape'); await page.waitForTimeout(500);
    ok('Escape stops it listening and puts it away', await page.evaluate(() => document.querySelectorAll('.fu-orbs, .fu-sheet').length === 0 && window.__ls.length === 0 && window.__res === null));
    const den = await press('denied'); await page.click('.fu-orbs .fu-x'); await page.waitForTimeout(500); const una = await press('none'); await page.click('.fu-orbs .fu-x'); await page.waitForTimeout(500);
    ok('not allowed, and not able, each say what to turn on', /can\u2019t hear you/.test(den.t) && /Allow the microphone and Speech Recognition/.test(den.tip) && /Turn on Dictation/.test(una.tip) && await page.locator('.fu-orbs').count() === 0, [den, una]);
    /* SEARCH AND SCAN ARE ASKED FOR BY NAME, on request, where a button under the orb had led to both */
    const ask1 = async (x, ms) => { await press('text'); await page.evaluate((x) => window.__word(x), x); await page.waitForTimeout(ms || 4100); };
    await ask1('pull up the search bar'); ok('"pull up the search bar" is the add page with the search ready to type in, and it stops listening', await page.evaluate(() => !!document.getElementById('fuQ') && document.activeElement === document.getElementById('fuQ') && document.getElementById('fuQ').value === '' && document.querySelectorAll('.fu-orbs').length === 0 && window.__ls.length === 0)); await page.evaluate(() => fuCloseAll()); await settle(page);
    await ask1('search for sushi for lunch'); ok('"search for sushi for lunch" is that search, for lunch', await page.evaluate(() => (document.getElementById('fuQ') || {}).value === 'sushi' && /lunch/i.test(document.querySelector('.fu-sheet h2').textContent) && document.querySelectorAll('#fuRes button').length > 0)); await page.evaluate(() => fuCloseAll()); await settle(page);
    await ask1('pull up the barcode scanner'); const sc1 = await page.evaluate(() => ({ s: !!document.getElementById('fuScan'), o: document.querySelectorAll('.fu-orbs').length, sh: document.querySelectorAll('.fu-sheet').length, n: window.__ls.length })); await page.click('#fuScan .fu-x'); await page.waitForTimeout(500);
    ok('"pull up the barcode scanner" is the scanner, and leaving it is the page it was asked from', sc1.s && sc1.o === 0 && sc1.sh === 0 && sc1.n === 0 && await page.evaluate(() => !document.getElementById('fuScan') && document.querySelectorAll('.fu-sheet, .fu-orbs').length === 0 && !document.getElementById('fuToday').hidden), sc1);
    /* ONLY ONCE YOU HAVE FINISHED, on request, and with nothing pressed */
    const up = async (x) => { await press('text'); await page.evaluate((x) => window.__word(x), x); await page.waitForTimeout(1500); const early = await page.evaluate(() => document.querySelectorAll('.fu-orbs.is-live').length === 1 && !document.getElementById('fuScan') && !document.getElementById('fuQ')); await page.waitForTimeout(2600); const o = await page.evaluate((early) => ({ early, s: !!document.getElementById('fuScan'), q: !!document.getElementById('fuQ'), say: !!document.getElementById('fuSay') }), early); await page.evaluate(() => { const x = document.querySelector('#fuScan .fu-x'); if (x) x.click(); fuCloseAll(); if (orbApi) orbApi.close(true); }); await settle(page); return o; };
    const u1 = await up('barcode scanner'), u2 = await up('search bar'), u3 = await up('two eggs and open the scanner');
    ok('only "barcode scanner", or only "search bar", brings it up by itself once you have stopped talking and not before', u1.early && u1.s && u2.early && u2.q, { u1, u2 });
    ok('food said beside it is kept, and is what comes up', u3.early && !u3.s && u3.say, u3);
    const said = await page.evaluate(([S, F, N]) => ({ s: S.filter((x) => (fuSayOpen(x) || {}).go !== 'scan'), f: F.filter((x) => { const o = fuSayOpen(x) || {}; return o.go !== 'find' || o.q; }), n: N.filter((x) => fuSayOpen(x)) }), [
      ['barcode scan', 'Pull up the bar code scanner.', 'scan this', 'can you open the scanner please', 'pull up barcode scam', 'scan something for breakfast', 'i want to scan a packet', 'bring up barcode', 'barcode', 'scanner', 'bar coat scanner', 'scan her', 'I reckon I need the barcode scanner', 'where is the barcode scanner', 'scan my protein tub thing'], ['pull up search', 'open the search page', 'search', 'can you pull up the search bar for dinner', 'let me search', 'show me the food search', 'search bar', 'searching', 'surge bar', 'church bar', 'give us the search bar', 'I would love the search bar please champion'],
      ['a protein bar', 'two muesli bars and a latte', 'chicken from the salad bar', 'a can of tuna', 'show me my stats', 'put in a cup of tea', 'it looks like a chicken curry', 'an open sandwich', 'such a good burger', 'scones with jam', 'a banana and open the barcode scanner', 'I scanned it already', 'do not open the scanner', 'the scanner was broken', 'I searched for ages'].concat(Object.keys(require('./fixtures/fuel2-say.json')))]);
    ok('said many ways it is read as asked, and no food anybody has said is taken for it', !said.s.length && !said.f.length && !said.n.length, said);
    await press('text'); await page.evaluate(() => window.__word('remove the banana')); await page.click('#fuOrbM'); await page.waitForTimeout(1400);
    ok('and it removes as it logs, shown first', await page.evaluate(() => /banana/i.test((document.querySelector('.fu-sheet') || { innerText: '' }).innerText) && /Remove/.test((document.querySelector('.fu-sheet') || { innerText: '' }).innerText) && fuN() === 2)); await page.evaluate(() => fuCloseAll()); await settle(page);
    await page.click('.fu-meal[data-meal="l"] .fu-add'); await settle(page); ok('the plus on a meal is still a plus', await page.locator('#fuQ').count() === 1 && await page.locator('.fu-orbs').count() === 0); await page.evaluate(() => fuCloseAll()); await settle(page);
    /* SAY "REMOVE", on request: the words go and it goes on listening. A word said straight after it is what to remove, and waits to be heard */
    const n0 = await page.evaluate(() => fuN()), see = () => page.evaluate(() => ({ t: (document.getElementById('fuOrbT') || { textContent: '' }).textContent, live: document.querySelectorAll('.fu-orbs.is-live').length, h: window.__hears, s: window.__stops, tip: (document.getElementById('fuOrbH') || { textContent: '' }).textContent, sheet: [...document.querySelectorAll('.fu-sheet')].map((x) => x.id).join(), n: fuN() })), word = (x) => page.evaluate((x) => window.__word(x), x);
    await press('text'); const v0 = await see(); await word('250 g of rice and chocolate'); await word('250 g of rice and chocolate remove'); await page.waitForTimeout(350); const v1 = await see(); await page.waitForTimeout(1000); const v2 = await see(); await page.waitForTimeout(2600); const v3 = await see();
    await word('250 g of rice and chocolate remove 250 g of rice'); await word('250 g of rice and chocolate remove 250 g of rice and 150 g of chicken'); await page.waitForTimeout(300); const v4 = await see(); await page.evaluate(() => { window.__said = '250 g of rice and chocolate, remove. 250 g of rice and 150 g of chicken'; }); await page.click('#fuOrbM'); await page.waitForTimeout(1300); const v5 = await page.evaluate(() => ({ said: (document.getElementById('fuSaid') || {}).textContent, rows: [...document.querySelectorAll('#fuSayList .fu-row b')].map((x) => x.textContent).join('|') })); await page.evaluate(() => fuCloseAll()); await settle(page);
    ok('"remove" wipes what was just said and it goes on listening for as long as it takes, and nothing logged is touched', /remove$/.test(v1.t) && v2.t === 'Removed. Go again' && v2.live === 1 && v3.live === 1 && v3.t === v2.t && v3.s === v0.s && v3.h === v0.h && v3.tip === '' && v3.sheet === '' && v3.n === n0, { v0, v1, v2, v3 });
    ok('and what is said next is all there is: in the ball, and on the list', v4.t === '250 g of rice and 150 g of chicken' && v5.said === '250 g of rice and 150 g of chicken' && v5.rows === 'White rice, cooked|Chicken breast, grilled', { v4, v5 });
    await press('text'); await word('two eggs and'); await word('two eggs and remove'); await page.waitForTimeout(450); await word('two eggs and remove the banana'); await page.waitForTimeout(1300); const v6 = await see(); await page.keyboard.press('Escape'); await page.waitForTimeout(400); ok('with more said straight after it, it is not that', v6.t === 'two eggs and remove the banana', v6);
    await press('text'); await word('two eggs remove'); await page.evaluate(() => { window.__said = 'two eggs remove'; }); await page.click('#fuOrbM'); await page.waitForTimeout(500); const v7 = await see(); await page.click('.fu-orbs .fu-x'); await page.waitForTimeout(450); ok('and pressed to finish on it, nothing is made of the words', v7.t === 'Removed' && v7.sheet === '' && v7.live === 0 && v7.n === n0, v7);
    /* the microphone in the search box, the same */
    await page.click('.fu-meal[data-meal="l"] .fu-add'); await settle(page); await page.evaluate(() => { window.__said = ''; }); await page.click('#fuMic'); await page.waitForTimeout(300); await word('some chocolate remove'); await page.waitForTimeout(1100); const a1 = await page.evaluate(() => ({ v: document.getElementById('fuQ').value, note: (document.getElementById('fuHear') || {}).textContent, on: document.getElementById('fuMic').getAttribute('aria-pressed') })); await word('some chocolate remove two eggs'); const a2 = await page.evaluate(() => document.getElementById('fuQ').value); await page.evaluate(() => fuCloseAll()); await settle(page);
    ok('so it is in the search box', a1.v === '' && /Removed\. Go again/.test(a1.note) && a1.on === 'true' && a2 === 'two eggs', { a1, a2 });
    /* pressed twice it is one page, and the second half of a double tap ends nothing */
    await page.evaluate(() => { const b = document.getElementById('fuBarAdd'); b.click(); b.click(); }); await page.waitForTimeout(500); ok('a double press is one page', await page.locator('.fu-orbs').count() === 1); await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    await page.waitForTimeout(700); const c0 = (await sand()).low.c; await page.evaluate(() => fuIcoSet('violet')); await page.waitForTimeout(900); const c1 = (await sand()).low.c;
    ok('its colour is the app\'s, so it is the icon\'s', c0[0] > c0[2] + 60 && c1[2] > c1[0] && c1[2] > c1[1] + 30, { c0, c1 });
    ok('nothing threw over it', errors.slice(e0).length === 0, errors.slice(e0)); await c.close();
    /* THE SMALLEST PHONE, a long sentence, and Reduce Motion */
    const M = await ctx(seed({ orb: true }), { ctx: { viewport: { width: 320, height: 568 }, reducedMotion: 'reduce' } }); await phone(M.c); await M.page.reload(); await M.page.waitForTimeout(600);
    await M.page.click('#fuBarAdd'); await M.page.waitForTimeout(400);
    const still = await M.page.evaluate(() => document.getAnimations().filter((a) => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.fu-orbs') && a.playState === 'running').length);
    await M.page.evaluate(() => window.__word('log mcchicken from McDonalds and latte and 10 pieces of sushi and a chicken burrito from guzman y gomez with a coke zero and a hash brown and a banana and two eggs on toast')); await M.page.waitForTimeout(250);
    const sm = await M.page.evaluate(() => { const b = (q) => document.querySelector(q).getBoundingClientRect(), w = b('.fu-orbw'), T = document.getElementById('fuOrbT'), on = [...T.querySelectorAll('i:not(.is-old)')], r = on.map((n) => n.getBoundingClientRect()); return { rows: new Set(on.map((n) => n.offsetTop)).size, last: on[on.length - 1].textContent, shut: [...T.querySelectorAll('i.is-old')].length, in: [Math.min(...r.map((x) => x.top)) - w.top, w.bottom - Math.max(...r.map((x) => x.bottom)), Math.min(...r.map((x) => x.left)) - w.left, w.right - Math.max(...r.map((x) => x.right))], z: parseFloat(getComputedStyle(T).fontSize), w: [w.left, w.right], a: b('#fuOrbH').bottom, sc: document.documentElement.scrollWidth, gr: document.querySelectorAll('.fu-orbg').length }; });
    ok('at 320 a long sentence is its newest two lines, clear of the edge of the ball', sm.rows === 2 && sm.last === 'toast' && sm.shut > 12 && Math.min(...sm.in.slice(0, 2)) > 60 && Math.min(...sm.in.slice(2)) > 24 && sm.z >= 16 && sm.a <= 568 && sm.w[0] >= 0 && sm.w[1] <= 320 && sm.sc <= 320, sm);
    ok('with Reduce Motion it stands still, and no grain flies', still === 0 && sm.gr === 0, { still, gr: sm.gr });
    const jump = await M.page.evaluate(() => new Promise((q) => { let go = 0; window.__said = 'log 500 calories'; window.__word('log 500 calories'); const n = document.querySelector('.fu-orbw .fu-orbc'), tr = n ? n.style.transform : ''; document.getElementById('fuOrbM').click(); setTimeout(() => q({ tr, o: document.querySelectorAll('.fu-orbs').length, s: !!document.getElementById('fuSay') }), 160); }));
    ok('and goes straight to the next page', jump.tr === '' && jump.o === 0 && jump.s, jump); await M.c.close();
    /* A PHONE WITH NO GRAPHICS CHIP TO GIVE has the same ball, drawn the plain way */
    const N = await ctx(seed({ orb: true })); await N.c.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k) { return /webgl/.test(k) ? null : g.apply(this, arguments); }; }); await phone(N.c); await N.page.reload(); await N.page.waitForTimeout(600); await N.page.click('#fuBarAdd'); await N.page.waitForTimeout(900);
    const pl = await N.page.evaluate(() => { const c = document.querySelector('.fu-orbw .fu-orb'), W = c.width, d = c.getContext('2d').getImageData(0, 0, W, W).data, b = c.getBoundingClientRect(); let n = 0, m = 0; for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 60) { if (Math.hypot(x / W - .5, y / W - .5) < .14) m++; else n++; } return { gl: document.querySelector('.fu-orbw').classList.contains('is-gl'), vis: getComputedStyle(c).visibility, n, m, w: b.width, t: document.getElementById('fuOrbT').textContent }; });
    ok('with no graphics chip it is the same ball of grains drawn the plain way, clear in the middle', !pl.gl && pl.vis === 'visible' && pl.n > 900 && pl.m < pl.n * .03 && pl.w > 300 && pl.t === 'What did you eat?', pl); await N.c.close();
  }

  /* ── ASK FOR ANY FIGURE, on request ("use it to ask for stats from the past 3 months", "as well as logging"):
     the microphone answers from this phone's own record. The right answers are worked out here, apart from the app ── */
  {
    console.log('\n  asking for any figure');
    const DAY0 = [2026, 11, 22], at = (i) => { const d = new Date(DAY0[0], DAY0[1], DAY0[2] - i); return d; }, iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    /* 200 days: a breakfast and a dinner each, every ninth day with nothing on it, water on two days of three, a weigh-in a week, training every third day */
    const log = {}, wlog = {}, ld = {}, D = []; for (let i = 0; i < 200; i++) {
      const k = iso(at(i)), none = i % 9 === 8, b = { p: 20 + i % 7, c: 50, f: 10 }, d = { p: 60 + i % 5 * 4, c: 100 + i % 11 * 3, f: 30 }, kk = (m) => m.p * 4 + m.c * 4 + m.f * 9, en = (n, m, x) => ({ id: 'e' + i + m, m, fd: { id: 'f' + n, n, br: '', per: { g: 0, p: x.p, c: x.c, f: x.f }, sv: [{ n: '1 serving', m: 1 }], src: 'mine' }, sn: '1 serving', sm: 1, q: 1, t: at(i).getTime() + 3e7 });
      const w = i % 3 ? [600, 1500] : [], dn = i % 10 === 1 ? 'Pizza, margherita' : 'Beef mince bowl';
      if (!none || w.length) log[k] = { e: none ? [] : [en('Rolled oats', 'b', b), en(dn, 'd', d)], w }; if (i % 7 === 0) wlog[k] = 80 + i / 70; if (i % 3 === 0) ld[k] = { n: 1, m: 50 };
      D.push({ k, i, dow: at(i).getDay(), k_: none ? null : kk(b) + kk(d), p: none ? null : b.p + d.p, b: none ? null : kk(b), w: w.length ? 2100 : null, piz: !none && i % 10 === 1, t: i % 3 === 0 });
    }
    const base = { v: 1, seen: true, off: true, orb: true, log, wlog, cheat: [iso(at(4)), iso(at(40))], lift: { code: 'ABCDEFGH', days: ld, bw: null, at: 1 }, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1, own: { p: 150, c: 200, f: 60 } } };
    const phone = (c) => c.addInitScript(() => {
      const T = new Date(2026, 11, 22, 18, 40).getTime(), t0 = performance.now(), Rr = Date; window.Date = class extends Rr { constructor(...a) { super(...(a.length ? a : [T + performance.now() - t0])); } static now() { return T + performance.now() - t0; } };
      window.__ls = []; window.Capacitor = { isNativePlatform: () => true, Plugins: { FuelWidgets: { setSnapshot: async () => {}, caps: async () => ({ group: false }), setIcon: async () => {}, tap: async () => {},
        addListener: (n, f) => { const h = { n, f }; window.__ls.push(h); return Promise.resolve({ remove() { window.__ls = window.__ls.filter((x) => x !== h); } }); },
        hear: () => new Promise((res) => { window.__res = res; }), hearStop: async () => { const q = window.__res; window.__res = null; if (q) q({ text: window.__said || '' }); } } } };
      window.__say = async (t) => { window.__said = t; if (!document.querySelector('.fu-orbs')) document.getElementById('fuBarAdd').click(); else if (!document.querySelector('.fu-orbs.is-live')) document.getElementById('fuOrbM').click(); await new Promise((r) => setTimeout(r, 120)); document.getElementById('fuOrbM').click(); await new Promise((r) => setTimeout(r, 700)); for (let i = 0; i < 40 && document.querySelector('.fu-orbs.is-go'); i++) await new Promise((r) => setTimeout(r, 50)); };
    });
    const { c, page } = await ctx(base, { foods: true }), e0 = errors.length; await phone(c); await page.reload(); await page.waitForTimeout(1500); await page.evaluate(async () => { await fuBkLoad('eat'); });
    /* the reading: every sentence as it is written down, and no sentence of food taken for a question */
    const L = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/fuel2-ask.json'), 'utf8'));
    const got = await page.evaluate((L) => L.map((l) => { const q = fuStatRead(l); return !q ? 'food' : [q.ab.join('+'), q.h || '', q.w ? q.w.a + '..' + q.w.b + (q.w.only ? ' on ' + q.w.only : '') : '', q.w2 ? 'vs ' + q.w2.a + '..' + q.w2.b : '', q.meal ? 'meal ' + q.meal : '', q.food ? 'food ' + q.food : '', q.of ? 'of ' + q.of : '', q.th ? (q.th.up ? '>=' : '<') + q.th.n : ''].join('|').replace(/\|+$/, ''); }), L.map((x) => x[0]));
    const off1 = L.map((x, i) => [x[0], x[1], got[i]]).filter((x) => x[1] !== x[2]); ok(L.length + ' questions and the sentences beside them are each read as written down', L.length > 170 && off1.length === 0, off1.slice(0, 5));
    const foodSaid = ['fuel2-say.json', 'fuel2-foods.json'].flatMap((n) => { const j = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', n), 'utf8')); return Array.isArray(j) ? j.map((x) => Array.isArray(x) ? x[0] : typeof x === 'string' ? x : x.t || '') : Object.keys(j); }).filter(Boolean);
    const took = await page.evaluate((F) => F.filter((t) => fuStatRead(t)), foodSaid); ok('and of ' + foodSaid.length + ' sentences about food, only the questions are taken', foodSaid.length > 800 && took.length <= 6 && took.every((t) => /^(what|how|show)\b/i.test(t)), took);
    /* the figures, against sums made here */
    const avg = (l) => l.reduce((a, v) => a + v, 0) / l.length, pick = (f, a, b) => D.filter((d) => d.i >= a && d.i <= b && d[f] !== null).map((d) => d[f]), n0 = (v) => Math.round(v).toLocaleString('en-US'), inM = (f, m) => D.filter((d) => at(d.i).getMonth() === m && d[f] !== null).map((d) => d[f]);
    const ans = (q) => page.evaluate((q) => { const a = fuStatAns(fuStatRead(q)); return { big: a.big, u: a.u, sub: a.sub, rows: a.rows || [], n: a.bars ? a.bars.v.length : 0, go: a.go && a.go[0] }; }, q);
    const kc90 = pick('k_', 0, 89), p90 = pick('p', 0, 89);
    let a = await ans('show me my stats from the past 3 months'); const row = (n) => (a.rows.find((r) => r[0] === n) || [])[1];
    ok('stats for three months: the average day, and a line each for protein, water, goals, weight and training', a.big === n0(avg(kc90)) && a.u === 'kcal a day' && row('Protein') === Math.round(avg(p90)) + ' g a day' && row('Water') === '2.1 L a day' && row('Weight') === '\u22121.2 kg' && row('Training') === '30 sessions' && row('Days logged') === kc90.length + ' of 90' && a.n === 13, a);
    const P = await page.evaluate(() => { const O = fuProgAll(fuRange(90)); return [O.k.st, O.m.big]; }); ok('and it is what Progress says for the same stretch', P[0] === a.big && row('Protein') === P[1] + ' g a day', P);
    const T1 = [['how much protein did I average last month', Math.round(avg(inM('p', 10))) + '', /last month/], ['how many calories did I eat yesterday', n0(D[1].k_), /Yesterday/], ['total calories last week', n0(pick('k_', 2, 8).reduce((x, y) => x + y, 0)), /In total last week/], ['how many times did I have pizza in the past 3 months', D.filter((d) => d.i < 90 && d.piz).length + '', /Pizza over the past 3 months/],
      ['how much weight have I lost since October', '\u22121.1', /Since October/], ['how many times did I train last month', D.filter((d) => at(d.i).getMonth() === 10 && d.t).length + '', /Last month/], ['how many calories do I eat on Mondays', n0(avg(D.filter((d) => d.i < 90 && d.dow === 1 && d.k_ !== null).map((d) => d.k_))), /on Mondays/], ['what is my average for breakfast', n0(avg(pick('b', 0, 29))), /for breakfast/],
      ['how many days did I get over 90 grams of protein this month', D.filter((d) => d.i <= 21 && d.p >= 90).length + '', /With 90 g or more of protein, this month/], ['what was my highest calorie day last month', n0(Math.max(...inM('k_', 10))), /Your highest last month, on \d+ November/], ['how much water do I drink a day', '2.1', /goal 3 L/], ['how many calories do I have left', n0(150 * 4 + 200 * 4 + 60 * 9 - D[0].k_), /of/], ['when was my last cheat day', 'Friday', /last cheat day/], ['when did I last have pizza', 'Yesterday', /The last time/], ['how many calories in a Big Mac', '621', /McDonald/]];
    const bad = []; for (const [q, w, s] of T1) { const r = await ans(q); if (r.big !== w || !s.test(r.sub)) bad.push([q, w, r.big, r.sub]); } ok(T1.length + ' figures asked for, each the sum made here', bad.length === 0, bad);
    const cm = await ans('compare this week to last week'), dm = avg(pick('k_', 0, 1)) - avg(pick('k_', 2, 8)); ok('one stretch against another, with the difference said', Math.abs(dm) > 20 && cm.big === n0(Math.abs(dm)) && cm.u === 'kcal ' + (dm > 0 ? 'more' : 'less') + ' a day' && cm.rows[0][1] === n0(avg(pick('k_', 0, 1))) && cm.rows[0][3] === n0(avg(pick('k_', 2, 8))), cm);
    const cs = await ans('compare this month to last month'); ok('and two within a hundredth of each other are the same', cs.big === 'The same' && Math.abs(avg(inM('k_', 11)) - avg(inM('k_', 10))) < 14, cs);
    ok('what is not kept says so, and nothing is made up', /not one of them/.test((await ans('how much sugar have I had')).sub) && (await ans('how much sugar have I had')).big === '\u2013' && (await ans('what did I eat on the 14th of December')).big === '\u2013' && /Nothing logged/.test((await ans('what did I eat on the 14th of December')).sub));
    /* on the page */
    const was = JSON.stringify(await store(page)), r0 = offReq.length + workerReq.length;
    const look = () => page.evaluate(() => { const o = document.querySelector('.fu-orbs'), A = document.getElementById('fuAns'); if (!o) return null; const b = (n) => { const r = n.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right, w: r.width, h: r.height }; }, m = document.getElementById('fuOrbM'), f = document.getElementById('fuOrbA'), B = document.getElementById('fuOrbB'), D = document.querySelector('.fu-ansd'), N = document.querySelector('.fu-ansb'), bm = b(m), hit = document.elementFromPoint((bm.l + bm.r) / 2, (bm.t + bm.b) / 2); return { ans: A ? A.innerText.replace(/\s*\n\s*/g, ' | ') : '', n: document.querySelectorAll('.fu-ans').length, d: D && b(D), num: N && b(N), wt: N && getComputedStyle(N.querySelector('b')).fontWeight, mic: B && B.offsetWidth ? b(B) : null, m: bm, f: f && b(f), foot: f ? f.textContent : '', bar: Math.max(0, ...[...document.querySelectorAll('.fu-ansc i')].map((x) => x.offsetWidth)), bars: document.querySelectorAll('.fu-ansc i').length, hit: !!hit && m.contains(hit), t: document.getElementById('fuOrbT').textContent, live: o.classList.contains('is-live'), H: innerHeight, W: innerWidth, sw: document.documentElement.scrollWidth }; });
    await page.evaluate(() => __say('show me my stats from the past 3 months')); await page.waitForTimeout(500); let v = await look();
    ok('asked out loud, the figure is in the orb, faded as the words are, with its chart and list under it', v.ans.startsWith('Show me my stats from the past 3 months | ' + n0(avg(kc90)) + ' | kcal a day | Average over the past 3 months') && /A bar a week/.test(v.ans) && v.num.l > v.m.l && v.num.r < v.m.r && v.num.t > v.m.t && v.num.b < v.m.b - v.m.h * .25 && +v.wt <= 400 && v.d.t >= v.m.b, v);
    ok('its chart is Progress\'s thin lines of light, not blocks', v.bars > 8 && v.bar > 0 && v.bar <= 3, v);
    ok('its button and the microphone are at the foot where the bar has them, nothing over anything and the orb there to press', v.d.b <= v.f.t && v.f.b <= v.H && v.f.h >= 44 && v.mic.w >= 48 && Math.abs(v.mic.t + v.mic.b - v.f.t - v.f.b) < 3 && v.mic.l >= v.f.r && v.hit && v.sw <= v.W, v);
    await page.evaluate(() => __say('and protein')); await page.waitForTimeout(400); v = await look(); ok('"and protein" is the same question about protein', v.n === 1 && v.ans.includes(Math.round(avg(p90)) + ' | g protein a day') && /past 3 months/.test(v.ans), v.ans);
    await page.evaluate(() => __say('what about last month')); await page.waitForTimeout(400); v = await look(); ok('and "what about last month" the same about last month', v.ans.includes(Math.round(avg(inM('p', 10))) + ' | g protein a day | Average last month'), v.ans);
    await page.click('#fuOrbB'); await page.waitForTimeout(500); v = await look(); ok('the microphone pressed listens again, with the answer gone', v.live && v.n === 0 && v.t === 'What else?' && v.foot === '' && !v.mic, v);
    await page.evaluate(() => { window.__said = 'average protein past 3 months'; }); await page.click('#fuOrbM'); await page.waitForTimeout(800); await page.click('#fuOrbA'); await page.waitForTimeout(1200);
    ok('See Progress is that chart over that stretch', await page.evaluate(() => !document.querySelector('.fu-orbs') && !document.getElementById('fuProg').hidden && progN === 90 && progV === 'p' && /Protein/.test(document.getElementById('fuPg').getAttribute('aria-label'))));
    await page.evaluate(() => fuGo('today')); await page.evaluate(() => __say('what did I eat on the 10th of December')); await page.waitForTimeout(300); v = await look(); await page.click('#fuOrbA'); await page.waitForTimeout(1200); ok('See the day is that day', /See the day/.test(v.foot) && await page.evaluate(() => fuDay === '2026-12-10' && !document.querySelector('.fu-orbs'))); await page.evaluate(() => { fuDay = tk(); fuRender(); });
    ok('asking changes nothing and sends nothing', JSON.stringify(await store(page)) === was && offReq.length + workerReq.length === r0, workerReq.slice(-2));
    await page.evaluate(() => __say('how many calories in a Big Mac')); await page.waitForTimeout(300); await page.click('#fuOrbA'); await page.waitForTimeout(1200); ok('the calories in a food can be logged from there, checked first', await page.evaluate(() => /Big Mac/.test((document.getElementById('fuSay') || { innerText: '' }).innerText)) && JSON.stringify(await store(page)) === was); await page.evaluate(() => fuCloseAll()); await settle(page);
    await page.evaluate(() => __say('two eggs and a banana')); await page.waitForTimeout(400); ok('and food said is still food', await page.evaluate(() => /Egg.*Banana/s.test((document.getElementById('fuSay') || { innerText: '' }).innerText))); await page.evaluate(() => fuCloseAll()); await settle(page);
    /* the AI, for a question the rules cannot read: it only puts it in plain words */
    await page.evaluate(() => { window.__ai = 0; window.fuAiFood = (t) => { window.__ai++; window.__aiT = t; return window.__aiF ? Promise.resolve(window.__aiF) : Promise.reject(Object.assign(new Error('ai'), { why: 'busy' })); }; }); const odd = 'what is the go with my protein the last three months mate honestly';
    await page.evaluate((o) => __say(o), odd); v = await look(); ok('one it cannot read says what can be asked, and sends nothing until that is allowed', /I can\u2019t answer that one/.test(v.t) && /Have an AI read this/.test(v.foot) && await page.evaluate(() => window.__ai === 0), v);
    await page.evaluate(() => { window.__aiF = { act: 'ask', ask: 'average protein past 3 months', meal: '', foods: [] }; }); await page.click('#fuOrbA'); await settle(page); await page.click('#fuAiYes'); await page.waitForTimeout(1100); v = await look();
    ok('allowed once, it is put in plain words and answered from this phone', v && v.ans.includes(Math.round(avg(p90)) + ' | g protein a day') && await page.evaluate((o) => window.__ai === 1 && window.__aiT === o, odd), v);
    await page.evaluate(() => { window.__aiF = { act: 'ask', ask: 'how many days under 1700 calories this month', meal: '', foods: [] }; }); await page.evaluate(() => __say('how have I been travelling food wise with the festive season on')); await page.waitForTimeout(300); v = await look(); ok('a figure it put in that was never said is not answered', v.n === 0 && /can\u2019t answer/.test(v.t), v);
    await page.evaluate(() => { window.__aiF = null; }); await page.evaluate(() => __say('what is the weather')); await page.waitForTimeout(300); v = await look(); ok('and with no answer from it, the page says so and can be asked again', v.n === 0 && /can\u2019t answer/.test(v.t) && !v.live && v.hit, v); await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    /* the microphone in the search box answers the same way, over the page it is on */
    await page.evaluate(() => fuAddSheet('l', tk())); await settle(page); await page.evaluate(() => { window.__said = 'how much water did I drink last week'; }); await page.click('#fuMic'); await page.waitForTimeout(200); await page.click('#fuMic'); await page.waitForTimeout(900); v = await look();
    ok('asked from the search box, it is answered over that page', v && /2\.1 \| L a day \| Average last week/.test(v.ans), v); await page.click('.fu-orbs .fu-x'); await page.waitForTimeout(500); ok('and closing it is that page again', await page.evaluate(() => !document.querySelector('.fu-orbs') && !!document.getElementById('fuQ')));
    await page.evaluate(() => { window.__said = 'pull up the barcode scanner'; }); await page.click('#fuMic'); await page.waitForTimeout(200); await page.click('#fuMic'); await page.waitForTimeout(900); ok('and the scanner opens from that microphone too', await page.evaluate(() => !!document.getElementById('fuScan'))); await page.evaluate(() => { const x = document.querySelector('#fuScan .fu-x'); if (x) x.click(); }); await page.waitForTimeout(400);
    ok('no errors from any of it', errors.length === e0, errors.slice(e0)); await c.close();
    const S2 = await ctx(base, { ctx: { viewport: { width: 320, height: 568 }, reducedMotion: 'reduce' } }); await phone(S2.c); await S2.page.reload(); await S2.page.waitForTimeout(700); await S2.page.evaluate(() => __say('show me my stats from the past 3 months')); await S2.page.waitForTimeout(300);
    const sm = await S2.page.evaluate(() => { const b = (q) => document.querySelector(q).getBoundingClientRect(), D = document.querySelector('.fu-ansd'); D.scrollTop = 9999; const l = [...D.querySelectorAll('.fu-ansr > div')].pop().getBoundingClientRect(); return { d: [b('.fu-ansd').top, b('.fu-ansd').bottom], m: b('#fuOrbM').bottom, f: [b('#fuOrbA').top, b('#fuOrbA').bottom], num: b('.fu-ansb').width, orb: b('#fuOrbM').width, last: l.bottom, sw: document.documentElement.scrollWidth, run: document.getAnimations().filter((x) => x.playState === 'running' && x.effect.target && x.effect.target.closest && x.effect.target.closest('.fu-orbs')).length }; });
    ok('on the smallest phone the list scrolls between the orb and the foot, all of it reached, and Reduce Motion is still', sm.d[0] >= sm.m && sm.d[1] <= sm.f[0] + 1 && sm.last <= sm.d[1] - 10 && sm.f[1] <= 568 && sm.num <= sm.orb && sm.sw <= 320 && sm.run === 0, sm); await S2.c.close();
  }

  /* ── EVERY PAGE GONE OVER, on request ("anything that looks out of ordinary or doesn't look clean, fix it ... every page
     like switches cleanly and it isn't any lag to it"): each fault that was found, held ── */
  {
    console.log('\n  every page gone over');
    const it = (n, br, g, q, sn) => ({ id: 'e' + n, m: 'b', fd: { id: 'f' + n, n, br, per: { g, p: 20, c: 40, f: 10 }, sv: [{ n: sn || '1 serving', m: 1 }], src: 'mine' }, sn: sn || '1 serving', sm: g ? 4.7 : 1, q, t: Date.now() });
    const d0 = new Date(), k0 = d0.getFullYear() + '-' + String(d0.getMonth() + 1).padStart(2, '0') + '-' + String(d0.getDate()).padStart(2, '0');
    const base = { v: 1, seen: true, off: true, log: { [k0]: { e: [it('Rolled oats', '', 0, 1.4), it('Burger meal', '', 0, 2, '1 regular'), it('Grilled chicken burrito', 'Guzman y Gomez', 100, 1)], w: [600, 750] } }, wa: { goal: 2250, adds: [600, 750] }, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1 }, wlog: { [k0]: 82.8 },
      meals: [{ id: 'm1', n: 'Oats and banana', items: [it('Rolled oats', '', 100, 1)] }] };
    base.recent = base.log[k0].e.map((x) => x.fd);
    const z = (p, t) => p.waitForTimeout(t);

    { const { c, page } = await ctx(base, { frHide: true }), e0 = errors.length;
      /* one page fades off the next: at no moment is there only black */
      await page.evaluate(() => fuAddSheet('b', tk())); await settle(page);
      const sw = async (go) => { const R = await page.evaluate((g) => new Promise((res) => { const L = [], t0 = performance.now(); (0, eval)(g); (function f() {
        const P = [...document.querySelectorAll('.fu-sheet.is-page')], op = (e) => +getComputedStyle(e).opacity * +getComputedStyle(e.querySelector('.fu-sh-bd')).opacity, gone = P.filter((e) => e.classList.contains('is-gone')), now = P.filter((e) => !e.classList.contains('is-gone'));
        L.push({ n: now.length, full: now.length === 1 && op(now[0]) > .99, g: gone.length, over: !gone.length || !!(now[0] && now[0].compareDocumentPosition(gone[0]) & 4), dead: gone.every((e) => e.inert && e.getAttribute('aria-hidden') === 'true') }); if (performance.now() - t0 < 520) requestAnimationFrame(f); else res(L); })(); }), go); return { ok: R.every((x) => x.n === 1 && x.full && x.over && x.dead) && R[0].g === 1 && R[R.length - 1].g === 0, first: R[0], last: R[R.length - 1] }; };
      const a = await sw("document.querySelector('#fuAdd .fu-list .fu-row').click()"), top = await page.evaluate(() => (stack[stack.length - 1] || {}).id), b = await sw("document.querySelector('#fuFood .fu-hbk').click()"), back = await page.evaluate(() => (stack[stack.length - 1] || {}).id);
      ok('from one page to the next the new one is whole at once and the old one fades off it, out of reach, there and back', a.ok && b.ok && top === 'fuFood' && back === 'fuAdd', { a, b, top, back });
      await page.emulateMedia({ reducedMotion: 'reduce' }); const still = await page.evaluate(() => { document.querySelector('#fuAdd .fu-list .fu-row').click(); return document.querySelectorAll('.is-gone').length; }); await page.emulateMedia({ reducedMotion: 'no-preference' });
      ok('with less motion asked for it changes at once', still === 0, still);
      /* the way back is the list with what was typed in it, and logging goes on out */
      await page.evaluate(() => { fuCloseAll(); fuAddSheet('b', tk()); }); await settle(page); await page.fill('#fuQ', 'burrito'); await page.click('#fuAdd .fu-list .fu-row:has-text("burrito")'); await settle(page); const lb = await page.getAttribute('#fuFood .fu-hbk', 'aria-label'); await page.click('#fuFood .fu-hbk'); await settle(page);
      const kept = await page.evaluate(() => [(stack[stack.length - 1] || {}).id, (document.querySelector('#fuQ') || {}).value, S.log[tk()].e.length]); await page.click('#fuAdd .fu-list .fu-row:has-text("burrito")'); await settle(page); await page.click('#fuFood .fu-hlog'); await settle(page); const out = await page.evaluate(() => [stack.length, S.log[tk()].e.length]);
      ok('back from a food is the list with what was typed still in it, and logging it closes the lot', lb === 'Back' && kept[0] === 'fuAdd' && kept[1] === 'burrito' && out[0] === 0 && out[1] === kept[2] + 1, { lb, kept, out });
      await page.evaluate(() => { S.log[tk()].e.pop(); fuSave(); fuRender(); });
      /* the amount is what stays */
      await page.evaluate(() => { fuCloseAll(); fuAddSheet('b', tk()); }); await page.setViewportSize({ width: 320, height: 568 }); await settle(page);
      const am = await page.evaluate(() => { const r = [...document.querySelectorAll('#fuAdd .fu-list .fu-row')].find((x) => /burrito/.test(x.textContent)), l = r.querySelector('.ld'), q = l.lastChild; return { said: l.textContent, whole: q.scrollWidth <= q.clientWidth + 1, amt: q.textContent.trim(), in0: l.getBoundingClientRect().right <= r.querySelector('.fu-pfc .p').getBoundingClientRect().left }; });
      ok('on the smallest phone a food with a long maker still says how much of it', am.whole && /\d+ g$/.test(am.amt) && am.in0, am);
      ok('1.4 of a serving is 1.4 servings, and two of anything else is still two of it', await page.evaluate(() => { const e = S.log[tk()].e; return fuAmt(e[0]) === '1.4 servings' && fuAmt(e[1]) === '2 × 1 regular'; }), await page.evaluate(() => S.log[tk()].e.map(fuAmt)));
      /* titles stay on one line, and the calendar's longest month clears its arrows */
      const one = await page.evaluate(async () => { const o = {}, L = { t: () => fuYouTarget(), c: () => fuYouSheet('Credits', 'fuYouAck', fuYouAck) }; for (const k in L) { fuCloseAll(); await new Promise((r) => setTimeout(r, 360)); L[k](); await new Promise((r) => setTimeout(r, 60)); const h = document.querySelector('.fu-sheet h2'); o[k] = [h.textContent, h.offsetHeight < 56]; } fuCloseAll(); fuGo('cal'); const h = document.querySelector('.fu-calh .fu-h1'); h.firstChild.textContent = 'September '; o.sep = h.scrollWidth <= h.clientWidth; return o; });
      ok('the daily target and the credits have a title on one line at 320, and September does not run into the arrows', one.t[0] === 'Daily target' && one.t[1] && one.c[0] === 'Credits' && one.c[1] && one.sep, one);
      await page.setViewportSize({ width: 390, height: 844 });
      /* FOUND BY A SEPARATE LOOK, on request: a height or an age that cannot be is not taken and what was there stays; 182 cm is 6 ft 0 and never 5 ft 12;
         Back tapped twice on a food goes back once; Copy meal comes up under the page it left; and on a short phone the last captions clear the bar */
      const hw = await page.evaluate(async () => { const w = (t) => new Promise((q) => setTimeout(q, t)), was = JSON.stringify([S.tg, S.un]), set = (e, v) => { e.value = v; e.dispatchEvent(new Event('change')); }, o = {};
        S.tg.cm = 182; S.tg.age = 30; S.un.h = 'cm'; fuCloseAll(); await w(700); fuYouTarget(); await w(60); const c = document.querySelector('#fuCm'), a = document.querySelector('#fuAge');
        set(c, '18'); set(a, '3'); o.bad = [c.value, S.tg.cm, a.value, S.tg.age].join(); set(c, '181'); o.good = S.tg.cm;
        S.tg.cm = 182; S.un.h = 'ftin'; fuCloseAll(); await w(700); fuYouTarget(); await w(60); const f = [...document.querySelectorAll('.fu-ftin input')]; o.ft = f.map((x) => x.value).join(); set(f[0], '1'); o.ftbad = f.map((x) => x.value).join() + ' ' + S.tg.cm; set(f[0], '5'); o.five = Math.round(S.tg.cm);
        const z = JSON.parse(was); S.tg = z[0]; S.un = z[1]; fuCloseAll(); fuSave(); fuRender(); await w(500);
        fuAddSheet('l', tk()); await w(500); document.querySelector('#fuAddCopy').click(); o.copy = [document.querySelectorAll('.fu-sheet.is-gone#fuAdd').length, +getComputedStyle([...document.querySelectorAll('.fu-sheet:not(.is-gone)')].pop()).opacity]; await w(450); o.after = document.querySelectorAll('.is-gone').length; fuCloseAll(); await w(400); return o; });
      ok('a height or an age that cannot be is put back, 182 cm is 6 ft 0, and the page Copy meal leaves fades off a card already there', hw.bad === '182,182,30,30' && hw.good === 181 && hw.ft === '6,0' && hw.ftbad === '6,0 182' && hw.five === 152 && hw.copy.join() === '1,1' && hw.after === 0, hw);
      await page.click('#fuBarAdd'); await page.waitForTimeout(700); await page.click('#fuAdd .fu-list .fu-row'); await page.waitForTimeout(600);
      const bk = await page.evaluate(() => { const r = document.querySelector('.fu-sheet .fu-hbk').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await page.touchscreen.tap(...bk); await page.waitForTimeout(140); await page.touchscreen.tap(...bk); await page.waitForTimeout(500);
      ok('Back tapped twice on a food goes back to the list and stays there', await page.evaluate(() => stack.map((x) => x.id).join()) === 'fuAdd', await page.evaluate(() => stack.map((x) => x.id).join())); await page.evaluate(() => fuCloseAll()); await page.waitForTimeout(350);
      const sh = {}; for (const [w, h] of [[375, 812], [375, 667], [320, 568]]) { await page.setViewportSize({ width: w, height: h }); sh[w + 'x' + h] = await page.evaluate(() => ['cal', 'prog'].map((v) => { fuGo(v); scrollTo(0, 99999); return Math.round(document.querySelector('.fu-bar').getBoundingClientRect().top - Math.max(...[...document.querySelectorAll((v === 'cal' ? '#fuCal' : '#fuProg') + ' .fu-it em')].map((e) => e.getBoundingClientRect().bottom))); })); }
      ok('on a short phone the last captions stand clear of the bar at the end of the page', Object.values(sh).every((q) => q.every((x) => x >= 24)), sh);
      /* nothing is left to scroll by a sliver */
      const sl = {}; for (const [w, h, t, b2] of [[390, 844, 47, 34], [393, 852, 59, 34]]) { await page.setViewportSize({ width: w, height: h }); sl[w + 'x' + h] = await page.evaluate(([t, b]) => { let s = document.querySelector('#zzSafe'); if (!s) { s = document.createElement('style'); s.id = 'zzSafe'; document.head.appendChild(s); } s.textContent = ':root{--safe-t:' + t + 'px!important;--safe-b:' + b + 'px!important}'; return ['cal', 'prog'].map((v) => { fuGo(v); const bar = document.querySelector('.fu-bar').getBoundingClientRect().top, sec = document.querySelector(v === 'cal' ? '#fuCal' : '#fuProg'), end = Math.max(...[...sec.querySelectorAll('.fu-it em, .fu-it b')].map((e) => e.getBoundingClientRect().bottom)); return [document.documentElement.scrollHeight - innerHeight, end < bar]; }); }, [t, b2]); }
      ok('Calendar and Progress fit an iPhone whole, clear of the bar, with no sliver to scroll', Object.values(sl).every((q) => q.every((x) => x[0] <= 0 && x[1])), sl);
      await page.setViewportSize({ width: 390, height: 844 });
      const hd = await page.evaluate(() => { const mid = (e) => { const g = document.createRange(); g.selectNodeContents(e); const q = g.getBoundingClientRect(); return q.top + q.height / 2; }; fuGo('today'); fuDay = ymd(addDays(today(), -3)); fuRender(); const o = Math.abs(mid(document.querySelector('#fuDates span')) - mid(document.querySelector('.fu-back'))); fuDay = tk(); fuRender(); return o; });
      ok('the day and the way back to today stand on one line', hd < 1.1, hd);
      /* a bottle is what it holds */
      const wt = await page.evaluate(() => { const o = [...(fuWaterSheet(tk()), document.querySelectorAll('#fuWaterSheet .fu-row b'))].map((x) => x.textContent), g = document.querySelector('#fuWaterSheet .fu-fig').textContent; fuCloseAll(); fuGo('you'); return [o, g, fuWIn(750), fuWaterSay(1250)]; });
      ok('750 ml is 0.75 L where it was put in, and a goal of 2.25 L says so', wt[0].includes('0.75 L') && /of 2\.25 L/.test(wt[1]) && wt[2] === .75 && wt[3] === '1.25 L', wt);
      /* a meal of yours opens to be changed */
      await settle(page); await page.click('#fuRowMeals'); await settle(page); await page.click('#fuYouMeals .fu-row'); await settle(page); const me = await page.evaluate(() => ({ id: stack[stack.length - 1].id, n: (document.querySelector('#fuMeN') || {}).value }));
      ok('a meal of yours opens to be changed, as a recipe does', me.id === 'fuMealEd' && me.n === 'Oats and banana', me);
      /* what goes under a heading fades, and only while something is under it */
      await page.evaluate(() => { fuCloseAll(); fuYouTarget(); }); await settle(page); const fd = async () => page.evaluate(() => getComputedStyle(document.querySelector('#fuYouTarget .fu-sh-hd'), '::after').opacity); const f0 = await fd(); await page.evaluate(() => { document.querySelector('#fuYouTarget .fu-sh-bd').scrollTop = 200; }); await z(page, 330); const f1 = await fd();
      ok('what scrolls under a page\'s heading fades there, and at the top nothing is dimmed', f0 === '0' && f1 === '1', [f0, f1]);
      const ht = await page.evaluate(() => ({ u: document.querySelector('#fuCm + .fu-sub').textContent, line: getComputedStyle(document.querySelector('#fuCm')).borderBottomWidth, age: getComputedStyle(document.querySelector('#fuAge')).borderBottomWidth, c: [...document.querySelectorAll('#fuBody .fu-lr > span:first-child')].map((e) => getComputedStyle(e).color) }));
      ok('your height says cm, no box has a line of its own over the row\'s, and every label is one colour', ht.u === 'cm' && ht.line === '0px' && ht.age === '0px' && new Set(ht.c).size === 1, ht);
      /* the lit tick, and red where it takes away */
      await page.evaluate(() => { fuCloseAll(); fuSaveMealSheet('b', tk()); }); await settle(page); const tkc = (q) => page.evaluate((q) => { const e = document.querySelector(q), a = getComputedStyle(e, '::after'), m = /radial-gradient\([^,]*, *(?:color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)|rgba?\((\d+), (\d+), (\d+))/.exec(a.backgroundImage) || []; return { bg: getComputedStyle(e).backgroundColor, lit: a.opacity, c: m[1] ? m.slice(1, 4).map((x) => x * 255) : m.slice(4).map(Number) }; }, q);
      const t1 = await tkc('#fuMealPick [aria-checked="true"] .fu-ck'); await page.evaluate(() => { fuCloseAll(); fuGo('today'); }); await settle(page); await page.click('#fuViewDiary'); await settle(page); await page.click('#fuMlEdit'); await settle(page); await page.click('#fuMealList .fu-pick'); await z(page, 380); const t2 = await tkc('#fuMealList .fu-pick[aria-checked="true"] .fu-ck'), clip = await page.evaluate(() => getComputedStyle(document.querySelector('#fuMealList .fu-pick').parentNode.closest('.fu-mlist') || document.body).overflowX);
      ok('a tick is the lit one everywhere: the app\'s colour to keep, red to take away, and never cut off by its list', /, 0\)$|transparent/.test(t1.bg) && t1.lit === '1' && /, 0\)$|transparent/.test(t2.bg) && t2.lit === '1' && t2.c[0] > 200 && t2.c[1] < 60 && clip === 'visible' && Math.abs(t1.c[1] - t2.c[1]) > 20, { t1, t2, clip });
      ok('no page errors going over them', errors.length === e0, errors.slice(e0)); await c.close(); }

    { /* the heavy work waits until what it is on has arrived */
      const { c, page } = await ctx(base, { ctx: { live: true }, frHide: true, foods: true }), e0 = errors.length; await z(page, 700);
      const st = await page.evaluate(() => new Promise((res) => { const o = {}; fuSand.L.length = 0; fuStreakOpen(); setTimeout(() => { o.early = fuSand.L.length; }, 200); setTimeout(() => { o.then = fuSand.L.length; res(o); }, 900); }));
      const yo = await page.evaluate(() => new Promise((res) => { const o = {}; fuCloseAll(); setTimeout(() => { fuSand.L.length = 0; document.querySelector('.fu-bar [data-v="you"]').click(); setTimeout(() => { o.early = fuSand.L.length; }, 160); setTimeout(() => { o.then = fuSand.L.length; res(o); }, 800); }, 400); }));
      ok('the sand is cut once the card, or You, is up, and not while it is coming up', st.early === 0 && st.then === 1 && yo.early === 0 && yo.then >= 1, { st, yo });
      const bk = await page.evaluate(() => new Promise((res) => { fuCloseAll(); fuGo('today'); bkP = {}; BKL.eat = BKL.shop = null; const g = [], F = window.fetch, ti = window.setTimeout; let asked = 0; const t0 = performance.now(); window.fetch = function (u) { if (/foods-/.test(u) && !asked) asked = performance.now() - t0; return F.apply(this, arguments); };
        window.setTimeout = function (f, ms) { const isSlice = typeof f === 'function' && /BKL\[k\]/.test(String(f)); return ti(isSlice ? function () { const a = performance.now(); f(); g.push(performance.now() - a); } : f, ms); };
        fuAddSheet('b', tk()); ti(function w() { if (!BKL.shop && performance.now() - t0 < 9000) return ti(w, 100); window.fetch = F; window.setTimeout = ti; g.sort((a, b) => a - b); res({ asked, n: g.length, mid: g[g.length >> 1], got: !!BKL.shop }); }, 100); }));
      ok('the big food list is read in small slices, and not before the add page is up', bk.got && bk.asked > 300 && bk.n > 6 && bk.mid < 12, bk);
      ok('no page errors there either', errors.length === e0, errors.slice(e0)); await c.close(); }
  }

  /* ── A WORD HEARD WRONG IS PUT RIGHT WHERE IT STANDS, on request: what was heard wrong had to be said again whole ── */
  {
    console.log('\n  putting right what was heard');
    const seed = (o) => Object.assign({ v: 1, seen: true, off: false, orb: true, tg: { goal: 'keep', cm: 180, age: 30, sex: 'm', act: 1, own: { p: 150, c: 200, f: 60 } } }, o || {});
    const phone = (c) => c.addInitScript(() => {
      window.__ls = []; window.Capacitor = { isNativePlatform: () => true, Plugins: { FuelWidgets: { setSnapshot: async () => {}, caps: async () => ({ group: false }), setIcon: async () => {}, tap: async () => {},
        addListener: (n, f) => { const h = { n, f }; window.__ls.push(h); return Promise.resolve({ remove() { window.__ls = window.__ls.filter((x) => x !== h); } }); },
        hear: () => new Promise((res) => { window.__res = res; }), hearStop: async () => { const q = window.__res; window.__res = null; if (q) q({ text: window.__said || '' }); } } } };
      window.__say = async (t) => { window.__said = t; document.getElementById('fuBarAdd').click(); await new Promise((r) => setTimeout(r, 120)); document.getElementById('fuOrbM').click(); for (let i = 0; i < 60 && document.querySelector('.fu-orbs'); i++) await new Promise((r) => setTimeout(r, 50)); await new Promise((r) => setTimeout(r, 120)); };
    });
    const touch = { ctx: { hasTouch: true, isMobile: true } }, { c, page } = await ctx(seed(), Object.assign({ foods: true }, touch)), e0 = errors.length; await phone(c); await page.reload(); await page.waitForTimeout(1200); await page.evaluate(() => fuBkLoad('eat'));
    const see = (pg) => (pg || page).evaluate(() => { const sh = [...document.querySelectorAll('.fu-sheet:not(.is-gone)')].pop(), f = document.activeElement, q = (x) => sh && sh.querySelector(x); return { id: sh ? sh.id : '', all: document.querySelectorAll('.fu-sheet').length, h: sh ? sh.querySelector('h2').textContent : '', said: q('.fu-said') ? q('.fu-said').getAttribute('aria-label') : '', box: f.className === 'fu-saidi' ? [f.value.slice(f.selectionStart, f.selectionEnd), f.selectionStart, f.value.length] : null, rows: sh ? [...sh.querySelectorAll('.fu-list .fu-frw')].map((r) => r.querySelector('b').textContent + '/' + ((r.querySelector('.fu-pfc em, small') || {}).textContent || '') + '/' + ((r.querySelector('.fu-saytick') || { getAttribute() {} }).getAttribute('aria-pressed') || '-')) : [], go: q('.is-log') ? q('.is-log').textContent : '', n: fuDayOf(tk()).e.length, orb: document.querySelectorAll('.fu-orbs').length }; });
    const tap = async (w, pg) => { const p = pg || page, r = await p.evaluate((q) => { const sp = document.querySelector('.fu-sheet:not(.is-gone) .fu-saidb > span'), tw = document.createTreeWalker(sp, 4); let n; while (n = tw.nextNode()) { const i = n.data.indexOf(q); if (i >= 0) { const R = document.createRange(); R.setStart(n, i); R.setEnd(n, i + q.length); const b = R.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; } } return null; }, w); await p.touchscreen.tap(r[0], r[1]); await p.waitForTimeout(300); };
    const all = async (t) => { await page.keyboard.press('Control+A'); await page.keyboard.type(t); };
    await page.evaluate(() => window.__say('Two eggs on toast, 150 g of chicken and a flat light for breakfast')); const a0 = await see();
    const look = await page.evaluate(() => { const w = document.getElementById('fuSaid'), b = w.querySelector('.fu-saidb'), g = getComputedStyle(b); return { t: w.textContent, tag: b.tagName, l: b.getAttribute('aria-label'), pen: b.querySelectorAll('svg').length, bg: g.backgroundColor, bd: g.borderTopWidth, h: b.offsetHeight, fs: parseFloat(g.fontSize) }; });
    ok('the words at the top of the list can be pressed: the words, small, and a pencil after the last, with no box round them', look.t === 'Two eggs on toast, 150 g of chicken and a flat light for breakfast' && look.tag === 'BUTTON' && look.l === 'Change what was heard' && look.pen === 1 && look.bg === 'rgba(0, 0, 0, 0)' && look.bd === '0px' && look.h >= 44 && look.fs <= 13 && a0.rows.length === 4, { look, a0 });
    await page.evaluate(() => document.querySelectorAll('#fuSayList .fu-saytick')[1].click()); const sent = offReq.length + workerReq.length;
    await tap('light'); const a1 = await see(), dim = await page.evaluate(async () => { await new Promise((r) => setTimeout(r, 260)); const g = (q) => getComputedStyle(document.querySelector(q)), f = document.activeElement; return { o: +g('#fuSayList').opacity, pe: g('#fuSayList').pointerEvents, again: g('#fuSayAgain').pointerEvents, fs: parseFloat(getComputedStyle(f).fontSize), bd: getComputedStyle(f).borderTopWidth, cut: f.scrollHeight - f.clientHeight, ke: f.getAttribute('enterkeyhint') }; });
    ok('the word pressed is the one picked out, ready to be typed over, and the button at the foot is Done', a1.box && a1.box[0] === 'light' && a1.go === 'Done' && a1.n === 0, a1);
    ok('its letters are large enough that an iPhone does not zoom, all of them are in sight, and the list waits, faint and out of reach', dim.fs >= 16 && dim.bd === '0px' && dim.cut <= 0 && dim.o < .4 && dim.pe === 'none' && dim.again === 'none' && dim.ke === 'done', dim);
    await page.keyboard.type('white'); await page.keyboard.press('Enter'); await page.waitForTimeout(450); const a2 = await see();
    ok('Enter reads it again: that food alone is another, the one left out is still left out, and nothing is logged', a2.said === 'You said Two eggs on toast, 150 g of chicken and a flat white for breakfast' && a2.all === 1 && a2.box === null && JSON.stringify(a2.rows.slice(0, 3)) === JSON.stringify([a0.rows[0], a0.rows[1].replace('/true', '/false'), a0.rows[2]]) && /^Flat white/.test(a2.rows[3]) && a2.rows[3] !== a0.rows[3] && /^Log 3 foods/.test(a2.go) && a2.n === 0, { a0, a2 });
    /* left as it was: beside it, Escape, and emptied */
    await tap('eggs'); await page.waitForTimeout(400); await page.touchscreen.tap(200, 560); await page.waitForTimeout(400); const l1 = await see(); await tap('eggs'); await page.waitForTimeout(400); await all('two beers'); await page.keyboard.press('Escape'); await page.waitForTimeout(400); const l2 = await see(); await tap('eggs'); await page.waitForTimeout(400); await all(' '); await page.keyboard.press('Enter'); await page.waitForTimeout(400); const l3 = await see();
    ok('with nothing changed, on Escape, or emptied, it is the list it was', [l1, l2, l3].every((x) => JSON.stringify(x) === JSON.stringify(a2)), { l1, l2, l3 });
    /* a food picked by hand, then its amount put right */
    await page.evaluate(() => { document.querySelectorAll('#fuSayList .fu-row')[2].click(); }); await page.waitForTimeout(500); await page.click('#fuFoodOther'); await page.waitForTimeout(500);
    await page.fill('#fuQ', 'turkey'); await page.waitForTimeout(500); await page.evaluate(() => document.querySelector('#fuRes .fu-frw .fu-row, #fuRes .fu-row').click()); await page.waitForTimeout(600); await page.click('#fuFoodGo'); await page.waitForTimeout(600); const mine = await see();
    await tap('150'); const b0 = await see(); await page.keyboard.type('200');
    const g = await page.evaluate(() => { const r = document.getElementById('fuSayGo').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await page.touchscreen.tap(g[0], g[1]); await page.waitForTimeout(120); await page.touchscreen.tap(g[0], g[1]); await page.waitForTimeout(500); const b1 = await see();
    ok('Done pressed, even twice, is Done and never Log: the amount is put right and nothing is logged', b0.box && b0.box[0] === '150' && b1.id === 'fuSay' && b1.n === 0, { b0, b1 });
    ok('and a food picked by hand stays picked where only its amount was put right', mine.id === 'fuSay' && /[Tt]urkey/.test(mine.rows[2]) && /150 g/.test(mine.rows[2]) && b1.rows[2] === mine.rows[2].replace('150 g', '200 g'), { mine, b1 });
    /* the meal and the day are words too */
    await tap('breakfast'); await page.waitForTimeout(400); await page.keyboard.type('lunch yesterday'); await page.keyboard.press('Enter'); await page.waitForTimeout(450); const m1 = await see(); await tap('yesterday'); await page.waitForTimeout(400); await page.keyboard.press('Backspace'); await page.keyboard.press('Enter'); await page.waitForTimeout(450); const m2 = await see();
    ok('the meal and the day go with the words, and come back with them', m1.h === 'Add to yesterday\u2019s lunch' && m2.h === 'Add to lunch', { m1: m1.h, m2: m2.h });
    await page.click('#fuSayGo'); await page.waitForTimeout(700); const lg = await page.evaluate(() => fuDayOf(tk()).e.map((x) => x.m + ':' + x.fd.n)); ok('and then Log logs it as it stands', lg.length === 3 && lg.every((x) => x[0] === 'l'), lg);
    /* a removal heard as a food, and a question heard as one */
    await page.evaluate(() => window.__say('move the egg')); const r0 = await see(); await tap('move'); await page.keyboard.type('remove'); await page.keyboard.press('Enter'); await page.waitForTimeout(500); const r1 = await see();
    await tap('egg'); const r2 = await see(); await page.keyboard.type('turkey'); await page.click('#fuRmGo'); await page.waitForTimeout(500); const r3 = await see();
    ok('"move" put right to "remove" is the page that takes off, asked first', r0.id === 'fuSay' && r1.id === 'fuSayRm' && r1.said === 'You said remove the egg' && /^Egg/.test(r1.rows[0]) && r1.n === 3, { r0, r1 });
    ok('and what it takes off is put right the same way, with nothing gone', r2.go === 'Done' && r2.box && r2.box[0] === 'egg' && r3.id === 'fuSayRm' && /^Turkey/i.test(r3.rows[0]) && /^Remove 1 food/.test(r3.go) && r3.n === 3, { r2, r3 });
    await tap('turkey'); await all('how much protein have I had today'); await page.keyboard.press('Enter'); await page.waitForTimeout(700); const q1 = await page.evaluate(() => ({ a: (document.querySelector('.fu-ansb b') || {}).textContent, orb: document.querySelectorAll('.fu-orbs').length })); await page.click('.fu-orbs .fu-x'); await page.waitForTimeout(500); const q2 = await see();
    ok('put right to a question it is answered, over the page it was asked from', q1.orb === 1 && /\d/.test(q1.a || '') && q2.id === 'fuSayRm' && q2.box === null && /^Remove 1 food/.test(q2.go) && q2.n === 3, { q1, q2 }); await page.evaluate(() => fuCloseAll()); await settle(page);
    ok('none of it was sent anywhere', offReq.length + workerReq.length === sent, { off: offReq.slice(-2), w: workerReq.slice(-2) });
    const ty = await page.evaluate(() => { fuSaySheet('b', tk(), 'two eggs', { typed: true }); return document.querySelectorAll('.fu-saidb').length; }); ok('what was typed goes back to its own box, as it did', ty === 0); await page.evaluate(() => fuCloseAll()); await settle(page);
    /* the AI's answer, out while the words are being put right */
    const ai = await page.evaluate(async () => { const F = fuAiFood, wait = (ms) => new Promise((r) => setTimeout(r, ms)); let n = 0; S.ai = true; window.fuAiFood = () => { n++; return new Promise((r) => setTimeout(() => r({ act: 'remove', foods: [{ name: 'chicken' }] }), 500)); };
      fuSaySheet('b', tk(), 'zzqq pie', {}); await wait(200); document.querySelector('.fu-saidb').click(); await wait(800); const o = { at: [...document.querySelectorAll('.fu-sheet')].map((x) => x.id).join(), box: document.activeElement.className, go: document.getElementById('fuSayGo').textContent }; document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(900); o.then = [...document.querySelectorAll('.fu-sheet')].map((x) => x.id).join(); o.n = n; window.fuAiFood = F; S.ai = false; fuCloseAll(); return o; });
    ok('an answer from the AI waits until the words are left alone, and never takes the box away', ai.at === 'fuSay' && ai.box === 'fu-saidi' && ai.go === 'Done' && ai.then === 'fuSayRm' && ai.n === 1, ai); await settle(page);
    ok('nothing threw over it', errors.slice(e0).length === 0, errors.slice(e0)); await c.close();
    /* the smallest phone, a long sentence, and the keyboard up */
    const M = await ctx(seed(), { foods: true, ctx: { viewport: { width: 320, height: 568 }, reducedMotion: 'reduce', hasTouch: true, isMobile: true } }); await phone(M.c); await M.page.reload(); await M.page.waitForTimeout(1000); await M.page.evaluate(() => fuBkLoad('eat'));
    await M.page.evaluate(() => window.__say('250 g of rice and 150 g of chicken and 20 g of mayonnaise and some sauce which I think was around 20 g and two slices of toast with butter and a banana for lunch'));
    const at = () => M.page.evaluate(async () => { fuKb(253, 0); await new Promise((r) => setTimeout(r, 500)); const f = document.activeElement, r = f.getBoundingClientRect(), b = f.closest('.fu-sh-bd').getBoundingClientRect(), y = r.top + r.height * f.selectionEnd / f.value.length, go = document.getElementById('fuSayGo').getBoundingClientRect(); const o = { sel: f.value.slice(f.selectionStart, f.selectionEnd), y: Math.round(y), top: Math.round(b.top), foot: Math.round(b.bottom), go: Math.round(go.bottom), wide: document.documentElement.scrollWidth, off: r.right > innerWidth }; f.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); fuKb(0, 0); await new Promise((r) => setTimeout(r, 300)); return o; });
    await tap('rice', M.page); const k1 = await at(); await tap('butter', M.page); const k2 = await at();
    ok('at 320 with the keyboard up, the line being changed and Done are both in sight', k1.sel === 'rice' && k2.sel === 'butter' && [k1, k2].every((k) => k.y > k.top && k.y < k.foot && k.go <= 568 - 253 && !k.off && k.wide <= 320), { k1, k2 }); await M.c.close();
  }

  /* ═══ A PHOTO OF THE FOOD ITSELF ═══ The app against a stand-in for the AI's answer. The first one is what the real
     model said of the real photo it was asked for with: a sandwich, "Ham Cheese Mayo $6.50" on it in marker pen */
  {
    const errors = [], { c, page } = await ctx({ v: 1 }, { foods: true }); page.on('pageerror', (e) => errors.push(e.message));
    const PH = WORKER + '/v1/ai/photo', sent = []; let F = null, st = 200, hold = 0;
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' };
    await c.route(PH, async (r) => { if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors }); sent.push(r.request().postDataJSON()); if (hold) await new Promise((q) => setTimeout(q, hold)); if (st === 0) return r.abort(); return r.fulfill({ status: st === 'you' || st === 'day' ? 429 : st, headers: cors, contentType: 'application/json', body: JSON.stringify(st === 200 ? { f: F } : { error: st }) }); });
    const SAND = { kind: 'meal', words: 'Ham Cheese Mayo $6.50', printed: 0, foods: [{ name: 'ham and cheese sandwich', brand: '', grams: 150, kcal: 420, protein: 18, carbs: 35, fat: 20, sure: true, extra: false }, { name: 'mayonnaise', brand: '', grams: 15, kcal: 100, protein: 0, carbs: 1, fat: 11, sure: true, extra: true }] };
    let LINES = []; await c.exposeBinding('__lines', () => LINES);
    await c.addInitScript(() => { window.Capacitor = { isNativePlatform: () => true, Plugins: { FuelWidgets: { readText: async () => ({ lines: await window.__lines() }), setSnapshot: async () => {}, caps: async () => ({ group: false }), hear: () => new Promise((r) => { window.__hd = r; }), hearStop: async () => { window.__hd({ text: window.__ht || '' }); }, addListener: async (n, f) => { if (n === 'heard') window.__heard = f; return { remove() {} }; } } } }; });
    await page.reload(); await page.waitForTimeout(500);
    const PEN = ['Ham', 'Cheese', 'Mayo', '$6.50'], rows = (l) => l.map((t, i) => ({ t, x: 0.4, y: 0.3 + i * 0.07, w: 0.2, h: 0.045 }));
    /* a real photo's shape, drawn here: 1200 by 1600 */
    const JPG = Buffer.from(await page.evaluate(() => { const v = document.createElement('canvas'); v.width = 1200; v.height = 1600; const x = v.getContext('2d'); x.fillStyle = '#a5562f'; x.fillRect(0, 0, 1200, 1600); x.fillStyle = '#f3e6c8'; x.fillRect(420, 420, 380, 800); return v.toDataURL('image/jpeg', .9).split(',')[1]; }), 'base64');
    const shoot = async (l) => { LINES = rows(l); await page.evaluate(() => { fuCloseAll(); }); await page.waitForTimeout(380); await page.evaluate(() => fuAddSheet('l', tk())); await page.waitForTimeout(420); await page.setInputFiles('#fuPhotoIn', { name: 'p.jpg', mimeType: 'image/jpeg', buffer: JPG }); };
    const see = () => page.evaluate(() => ({ top: stack.length ? stack[stack.length - 1].el.id : '', sum: (document.querySelector('#fuPhSum b') || {}).textContent, rows: [...document.querySelectorAll('#fuPhList .fu-frw')].map((w) => ({ n: w.querySelector('b').textContent, t: w.querySelector('.fu-t').textContent, k: w.querySelector('.fu-k').textContent, on: w.querySelector('.fu-saytick').getAttribute('aria-pressed') === 'true' })), go: (document.getElementById('fuPhGo') || {}).textContent, dead: (document.getElementById('fuPhGo') || {}).disabled, foot: document.querySelector('#fuPh .fu-sh-ft') ? getComputedStyle(document.querySelector('#fuPh .fu-sh-ft')).display : '', said: document.querySelector('.fu-pho') ? document.querySelector('#fuPhSum p').textContent : '', btn: [...document.querySelectorAll('.fu-pho .fu-btn')].map((x) => x.textContent), log: fuDayOf(tk()).e.length }));
    const num = (t) => +String(t).replace(/[^0-9]/g, '');

    F = SAND; hold = 500; await shoot(PEN); await page.waitForTimeout(500);
    const a0 = await page.evaluate(() => ({ t: (document.getElementById('fuPhAsk') || {}).textContent, link: (document.querySelector('#fuPhAsk a') || {}).href, on: S.aiP, ai: S.ai }));
    ok('a photo of food with no figures on it is asked about before it goes, whose AI it is and that it is not kept, on its own and not under the yes for words', /sent to an AI run by Cloudflare/.test(a0.t) && /aren’t kept/.test(a0.t) && /privacy\.html$/.test(a0.link) && a0.on === false && sent.length === 0, a0);
    await page.click('#fuPhYes'); await page.waitForTimeout(250);
    const a1 = await page.evaluate(() => ({ busy: document.getElementById('fuPhBody').classList.contains('is-busy'), t: document.querySelector('#fuPhSum').textContent, img: document.querySelector('.fu-phi img').src.length > 1000, foot: getComputedStyle(document.querySelector('#fuPh .fu-sh-ft')).display, h: document.querySelector('#fuPh h2').textContent }));
    ok('while it is looked at, the page is the photo and that it is being looked at, with nothing to log', a1.busy && /Looking at your photo/.test(a1.t) && a1.img && a1.foot === 'none' && a1.h === 'Add to lunch', a1);
    await page.waitForSelector('#fuPhPart'); await page.waitForTimeout(500); const a2 = await see();
    ok('ONE ROUGH TOTAL AND THEN THE LIST, ticked, with nothing logged', a2.rows.length === 2 && a2.rows.every((r) => r.on) && num(a2.sum) === a2.rows.reduce((n, r) => n + num(r.k), 0) && /^Log 2 foods/.test(a2.go) && a2.log === 0 && num(a2.sum) > 380 && num(a2.sum) < 620, a2);
    const own = await page.evaluate(() => { const f = fuSayFind('ham and cheese sandwich')[0], e = fuSayEnt(f, { g: 150, said: '' }); return { n: f.n, k: Math.round(fuEntMac({ fd: f, sn: e.sn, sm: e.sm, q: e.q }).k) }; });
    ok('the calories are this app\'s own sandwich at the weight it saw, not the AI\'s figure', a2.rows[0].n === own.n && num(a2.rows[0].k) === own.k && own.k !== 420 && a2.rows[0].t === own.n + '150 g', [a2.rows[0], own]);
    ok('the sauce is a row of its own that says it is a usual amount', /^Mayonnaise/.test(a2.rows[1].n) && a2.rows[1].t === 'MayonnaiseUsual amount · 15 g', a2.rows[1]);
    const cl = await page.evaluate(() => { const R = (n) => n.getBoundingClientRect(), i = R(document.querySelector('.fu-phi')), s = R(document.querySelector('#fuPhSum')), p = document.querySelector('#fuPhBody'); return { img: [i.width, i.height], beside: s.left >= i.right && s.top >= i.top - 2 && s.bottom <= i.bottom + 2, pfc: p.querySelectorAll('.fu-pfc').length, notes: p.querySelectorAll('.fu-note').length }; });
    ok('THE PAGE IS CLEAN, on report: one small square of the photo with the total beside it and nothing over it, the macros once, and no small print', cl.img[0] === cl.img[1] && cl.img[0] <= 96 && cl.beside && cl.pfc === 1 && cl.notes === 0, cl);
    const im = await page.evaluate((b) => new Promise((r) => { const i = new Image(); i.onload = () => r([i.naturalWidth, i.naturalHeight]); i.src = 'data:image/jpeg;base64,' + b; }), sent[0].i);
    ok('what went is a small copy of the photo and the words on it, and nothing else: no meal, no diary, no place it was taken', Object.keys(sent[0]).sort().join() === 'i,w' && sent[0].w === 'Ham, Cheese, Mayo, $6.50' && Math.max(...im) === 768 && !/Exif/.test(Buffer.from(sent[0].i, 'base64').toString('latin1')), [Object.keys(sent[0]), sent[0].w, im]);
    ok('and the photo is written nowhere on the phone', await page.evaluate(() => !Object.values(localStorage).some((v) => /\/9j\//.test(v))));

    /* all, half, a quarter: the whole of it at once, and back again exactly */
    const part = async (v) => { await page.click('#fuPhPart button[data-v="' + v + '"]'); await page.waitForTimeout(120); return see(); };
    const h = await part('0.5'), q = await part('0.25'), al = await part('1');
    ok('Half and Quarter are the whole meal at once, and All is where it started', Math.abs(num(h.sum) * 2 - num(a2.sum)) <= 2 && Math.abs(num(q.sum) * 4 - num(a2.sum)) <= 4 && al.sum === a2.sum && JSON.stringify(al.rows) === JSON.stringify(a2.rows) && /75 g/.test(h.rows[0].t), [a2.sum, h.sum, q.sum, al.sum]);

    /* what is wrong with it, typed or said */
    const tell = async (t) => { await page.fill('#fuPhFix input', t); await page.press('#fuPhFix input', 'Enter'); await page.waitForTimeout(150); };
    await tell('no mayo'); const f1 = await see();
    ok('"no mayo" takes the mayonnaise out, here on the phone, and leaves it there to put back', f1.rows[1].on === false && f1.rows[0].on && f1.sum === f1.rows[0].k + ' kcal' && sent.length === 1, f1);
    await tell('I only ate half'); const f2 = await see();
    ok('and "I only ate half" is Half', num(f2.sum) === Math.round(own.k / 2) || Math.abs(num(f2.sum) - own.k / 2) <= 1 && sent.length === 1, f2.sum); await part('1');
    F = { kind: 'meal', words: '', printed: 0, foods: [{ name: 'chicken and cheese sandwich', brand: '', grams: 150, kcal: 390, protein: 27, carbs: 35, fat: 15, sure: true, extra: false }] };
    await tell('it was chicken not ham'); await page.waitForTimeout(900); const f3 = await see(), s3 = sent[1] || {};
    ok('anything else goes to the AI as the list and the words, with no photo', sent.length === 2 && s3.say === 'it was chicken not ham' && !('i' in s3) && s3.was.length === 1 && s3.was[0].name === 'ham and cheese sandwich' && s3.was[0].grams === 150, s3);
    ok('and the list is the one it puts right, what was left out still left out', /chicken/i.test(f3.rows[0].n) && f3.rows[0].on && f3.rows.length === 2 && !f3.rows[1].on, f3.rows);
    /* said: the microphone in the same box */
    await page.click('#fuPhMic'); await page.waitForTimeout(80); await page.evaluate(() => { window.__heard({ text: 'a quarter of it' }); window.__ht = 'a quarter of it'; }); await page.click('#fuPhMic'); await page.waitForTimeout(300);
    ok('it can be said as well as typed', await page.getAttribute('#fuPhPart button[data-v="0.25"]', 'aria-pressed') === 'true'); await part('1');

    /* a row opens that food's amount and comes back to the same photo; Log puts it in the day, once */
    await page.click('#fuPhList .fu-row'); await page.waitForTimeout(500); const g1 = await see(); await page.click('.fu-sheet .fu-hbk'); await page.waitForTimeout(500); const g2 = await see();
    ok('a food pressed opens its amount, and the way back is the photo and the list as they were', g1.top !== 'fuPh' && g2.top === 'fuPh' && g2.sum === f3.sum && sent.length === 2 && await page.evaluate(() => document.querySelector('.fu-phi img').src.length > 1000), [g1.top, g2.top, g2.sum]);
    await page.evaluate(() => { const b = document.getElementById('fuPhGo'); b.click(); b.click(); }); await page.waitForTimeout(500);
    const lg = await page.evaluate(() => ({ e: fuDayOf(tk()).e.map((x) => x.m + ':' + x.fd.n), open: stack.length, t: document.getElementById('fuToast').textContent }));
    ok('Log logs what is ticked, to the meal, once however often it is pressed, with one Undo', lg.e.length === 1 && /^l:.*chicken/i.test(lg.e[0]) && lg.open === 0 && /Undo/.test(lg.t), lg);
    await page.click('#fuToast button'); await page.waitForTimeout(200); ok('and Undo takes it back', await page.evaluate(() => fuDayOf(tk()).e.length) === 0);

    /* a food this app has not got is the AI's figure and says so; a name that finds the wrong food does too */
    const it = await page.evaluate(() => { const go = (x) => { const r = fuPhItems({ foods: [x] })[0]; return { n: r.fd.n, gs: !!r.gs, k: Math.round(fuEntMac({ fd: r.fd, sn: r.ent.sn, sm: r.ent.sm, q: r.ent.q }).k), on: r.on }; };
      return { a: go({ name: 'zzqq dumpling hotpot', grams: 300, kcal: 510, protein: 20, carbs: 60, fat: 20, sure: true }), b: go({ name: 'banana', grams: 120, kcal: 107, protein: 1, carbs: 27, fat: 0 }), c: go({ name: 'banana', grams: 120, kcal: 700, protein: 1, carbs: 27, fat: 60 }), w: fuPhItems({ foods: [{ name: 'water', grams: 250, kcal: 0 }] })[0].water, none: fuPhItems({ foods: [{ name: '', grams: 5 }, { name: 'x', grams: 0 }] }).length }; });
    ok('a food that is not here is the AI\'s own figure, called a guess', it.a.gs && Math.abs(it.a.k - 510) <= 6 && it.a.on, it.a);
    ok('a food that is here is never a guess, until what it comes to is nowhere near what was seen', !it.b.gs && it.b.k > 90 && it.b.k < 125 && it.c.gs && Math.abs(it.c.k - 700) <= 7, it);
    ok('a glass of water is water, and nothing with no name or weight is a food', it.w === 250 && it.none === 0, it);

    /* the packet prints its calories and no macros: exactly those, the macros in their shares, and no sauce on top */
    F = SAND; await shoot(['Ham cheese mayo', '2150 kJ', '$6.50']); await page.waitForSelector('#fuPhPart'); await page.waitForTimeout(400); const p1 = await see();
    const pm = await page.evaluate(() => { const x = document.querySelector('#fuPhSum .fu-pfc').textContent.match(/\d+/g).map(Number); return x[0] * 4 + x[1] * 4 + x[2] * 9; });
    ok('calories printed on the packet are the calories, to the one, with the protein, carbs and fat worked out and the sauce not counted twice', num(p1.sum) === 514 && p1.rows.length === 1 && /Calories off the packet/.test(p1.rows[0].t) && Math.abs(pm - 514) < 40, [p1, pm]);

    /* nothing there, a menu, no signal, and the free goes spent: each said plainly, with a way on */
    const end = async (f, s) => { F = f; st = s; await shoot(PEN); await page.waitForSelector('.fu-pho'); await page.waitForTimeout(200); const r = await see(); st = 200; return r; };
    hold = 0; const e1 = await end({ kind: 'none', words: '', printed: 0, foods: [] }, 200), e2 = await end({ kind: 'menu', words: '', printed: 0, foods: [] }, 200), e3 = await end(null, 'you'), e4 = await end(null, 'day'), e5 = await end(null, 0);
    ok('no food, a menu, their photos used, everybody\'s used and no signal each say which it is, with nothing to log', /can’t see any food/.test(e1.said) && /looks like a menu/.test(e2.said) && /all your photos for today/.test(e3.said) && /free goes for today/.test(e4.said) && /Check your signal/.test(e5.said) && [e1, e2, e3, e4, e5].every((x) => x.foot === 'none' && x.btn.includes('Search instead') && x.log === 0), [e1, e2, e3, e4, e5].map((x) => [x.said, x.btn]));
    F = SAND; const n5 = sent.length; await page.click('#fuPhRe'); await page.waitForSelector('#fuPhPart'); ok('Try again sends the same photo again', sent.length === n5 + 1 && sent[n5].i === sent[n5 - 1].i);
    ok('a photo with macros on it still never leaves the phone', await (async () => { const n = sent.length; await shoot(['Pad thai 620 Cal', 'P 20g C 90g F 18g']); await page.waitForTimeout(700); const s = await see(); return s.top === 'fuOwn' && sent.length === n; })());
    /* WHAT A SEPARATE LOOK OVER IT FOUND, each put right before it went out */
    {
      const M = (name, grams, kcal, protein, carbs, fat, o) => Object.assign({ name, brand: '', grams, kcal, protein, carbs, fat, sure: true, extra: false }, o || {}), meal = (...foods) => ({ kind: 'meal', words: '', printed: 0, foods });
      const up = async (f) => { F = f; await shoot(PEN); await page.waitForSelector('#fuPhPart'); await page.waitForTimeout(400); return see(); };
      /* another photo, from a photo with nothing in it: the phone reads it first */
      const other = async (l) => { await end({ kind: 'none', words: '', printed: 0, foods: [] }, 200); LINES = rows(l); F = SAND; const n = sent.length; const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.click('#fuPhNew')]); await fc.setFiles({ name: 'q.jpg', mimeType: 'image/jpeg', buffer: JPG }); await page.waitForTimeout(1100); return { s: await see(), n: sent.length - n, w: (sent[sent.length - 1] || {}).w }; };
      const o1 = await other(['Pad thai 620 Cal', 'P 20g C 90g F 18g']), o2 = await other(['Beef pie', '650 Cal']);
      ok('ANOTHER PHOTO is read by the phone first, as the first one was: with macros on it, it goes nowhere', o1.s.top === 'fuOwn' && o1.n === 0, o1);
      ok('and with none it goes with its own words, not the last photo\'s, and its own printed calories', o2.s.top === 'fuPh' && o2.n === 1 && o2.w === 'Beef pie, 650 Cal' && num(o2.s.sum) === 650, o2);
      /* Half, then another food for a row */
      await up(meal(M('scrambled eggs', 150, 220, 15, 3, 16), M('toast', 60, 150, 5, 28, 2))); await part('0.5');
      await page.evaluate(() => { document.querySelector('#fuPhList .fu-row').click(); }); await page.waitForTimeout(450);
      const hf = await page.evaluate(() => { const P = document.querySelector('.fu-sheet'), b = [...P.querySelectorAll('button')].find((x) => /another|different|not this|wrong/i.test(x.textContent + (x.getAttribute('aria-label') || ''))); return b && (b.click(), b.textContent); }); await page.waitForTimeout(500);
      await page.fill('#fuQ', 'boiled egg'); await page.waitForTimeout(500); const hq = await page.evaluate(() => { const r = [...document.querySelectorAll('#fuAddBody .fu-frw')].find((x) => /egg/i.test(x.textContent)); const b = r && (r.querySelector('.fu-plus') || r); return b && (b.click(), r.textContent); }); await page.waitForTimeout(600); await page.evaluate(() => { const g = document.getElementById('fuFoodGo'); if (g) g.click(); }); await page.waitForTimeout(600);
      const h1 = await see(), hg = await page.evaluate(() => [...document.querySelectorAll('#fuPhList small')].map((x) => x.textContent));
      ok('another food picked while it is on Half comes in at half of what was seen, not the whole of it', h1.top === 'fuPh' && /\b75 g/.test(hg[0]), [hf, hq, hg, h1.top]);
      /* the wrong food for the right calories, a brand nobody read, a name with its sauce in it */
      const pk = await page.evaluate((L) => L.map((x) => fuPhItems({ foods: [x] }).map((r) => [r.fd.n, r.fd.br || '', !!r.gs, !!r.ex, Math.round(fuEntMac({ fd: r.fd, sn: r.ent.sn, sm: r.ent.sm, q: r.ent.q }).k)])), [M('chicken salad', 250, 300, 28, 10, 16), M('teriyaki chicken', 200, 320, 34, 18, 12), M('katsu curry', 450, 800, 34, 100, 28), M('bagel with cream cheese', 130, 370, 12, 52, 12), M('iced latte', 350, 140, 9, 13, 6), M('ham and cheese sandwich with mayonnaise', 150, 420, 18, 35, 22), M('mixed green salad', 60, 12, 1, 2, 0, { extra: true }), M('\u5bff\u53f8', 150, 220, 9, 38, 3), M('cooking oil', 7, 62, 0, 0, 7, { extra: true }), M('tuna salad', 300, 450, 35, 5, 30), M('salad roll', 200, 300, 10, 42, 9)]);
      ok('THE MACROS HAVE TO AGREE AS WELL AS THE CALORIES: a chicken salad is no sandwich, teriyaki chicken no sushi, a katsu curry no green curry', !/sandwich/i.test(pk[0][0][0]) && !/sushi/i.test(pk[1][0][0]) && !/green/i.test(pk[2][0][0]) && !/sandwich|roll/i.test(pk[9][0][0]) && /sandwich|roll/i.test(pk[10][0][0]), [pk.slice(0, 3), pk.slice(9)]);
      ok('a brand nobody read on it is never logged', pk.every((r) => r.every((x) => !x[1])), pk);
      ok('A SANDWICH WITH MAYONNAISE IN ITS NAME, which is what the real one came back as, is this app\'s sandwich and a row of mayonnaise', pk[5].length === 2 && pk[5][0][0] === own.n && !pk[5][0][2] && /^Mayonnaise/.test(pk[5][1][0]) && pk[5][1][3], pk[5]);
      ok('a salad is not a usual amount of something unseen, a name in another alphabet is kept, and cooking oil is oil', !pk[6][0][3] && pk[7][0][0] === '\u5bff\u53f8' && /oil/i.test(pk[8][0][0]) && !pk[8][0][2] && pk[8][0][3], pk.slice(6, 9));
      /* oil the AI saw and did not list */
      const ol = await page.evaluate(([A, B, C]) => [A, B, C].map((f) => fuPhOil(fuPhItems(f), f).map((x) => [x.fd.n, !!x.ex, x.g])), [meal(M('fried egg', 100, 200, 13, 1, 16)), meal(M('boiled egg', 100, 145, 13, 1, 10)), meal(M('fried egg', 100, 200, 13, 1, 16), M('cooking oil', 7, 62, 0, 0, 7, { extra: true }))]);
      ok('a fried egg this app has as an egg brings a usual amount of oil with it, once, and a boiled one none', ol[0].length === 2 && ol[0][1][1] && ol[0][1][2] === 7 && ol[1].length === 1 && ol[2].length === 2, ol);
      /* while it is being changed: a row left out then is one row after, and there is nothing to log yet */
      await up(SAND); F = SAND; hold = 900; await page.fill('#fuPhFix input', 'a bit more like that'); await page.press('#fuPhFix input', 'Enter'); await page.waitForTimeout(200);
      const w1 = await page.evaluate(() => document.getElementById('fuPhGo').disabled); await page.evaluate(() => { document.querySelectorAll('#fuPhList .fu-saytick')[1].click(); }); await page.waitForTimeout(1300); hold = 0;
      const w2 = await see(), w3 = await page.evaluate(() => document.getElementById('fuPhGo').disabled);
      ok('a food left out while the list is being changed is there once, and still left out', w2.rows.length === 2 && !w2.rows[1].on, w2.rows); ok('and Log waits until it has been', w1 === true && w3 === false, [w1, w3]);
      /* renamed with the old figures under it, and a packet's calories through a change */
      await up(meal(M('scrambled eggs', 350, 520, 35, 7, 38))); const eg = await page.evaluate(() => ({ g: +document.querySelector('#fuPhList small').textContent.match(/(\d+) g/)[1], k: +document.querySelector('#fuPhList .fu-k').textContent.replace(/\D/g, '') }));
      F = meal(M('fish and chips', eg.g, eg.k, 35, 7, 38)); await tell('it was actually fish and chips'); await page.waitForTimeout(700); const rn = await see(), fc2 = await page.evaluate((g) => { const f = fuSayFind('fish and chips').filter((x) => !x.br)[0], e = fuSayEnt(f, { g: g, said: '' }); return Math.round(fuEntMac({ fd: f, sn: e.sn, sm: e.sm, q: e.q }).k); }, eg.g);
      ok('a food put right by name has that food\'s calories, not the old one\'s', /fish/i.test(rn.rows[0].n) && Math.abs(num(rn.rows[0].k) - fc2) <= 2 && !/AI guess/.test(rn.rows[0].t), [rn.rows, fc2, eg]);
      F = SAND; await shoot(['Ham cheese mayo', '2150 kJ']); await page.waitForSelector('#fuPhPart'); await page.waitForTimeout(400); F = meal(M('chicken and cheese sandwich', 150, 390, 27, 35, 15)); await tell('it was chicken not ham'); await page.waitForTimeout(700); const pq = await see();
      ok('what the packet printed is still what it is after a change to what is in it', num(pq.sum) === 514 && /Calories off the packet/.test(pq.rows[0].t) && /chicken/i.test(pq.rows[0].n), pq);
      F = meal(M('ham and cheese sandwich', 150, 420, 18, 35, 20)); await shoot(['Chicken wrap', '820 kJ per 100 g']); await page.waitForSelector('#fuPhPart'); await page.waitForTimeout(400); const ph = await see();
      ok('and calories printed for 100 g are worked up to the weight it looks', Math.abs(num(ph.sum) - 294) <= 1, ph.sum);
      /* a guess logged is not what the next one is */
      const gs = await page.evaluate((x) => { const a = fuPhItems({ foods: [x] })[0]; fuRemember(a.fd); const b = fuPhItems({ foods: [Object.assign({}, x, { kcal: 420, carbs: 40 })] })[0], c = fuCleanFood(JSON.parse(JSON.stringify(a.fd))); S.recent = S.recent.filter((y) => y !== a.fd); return [a.gs, b.gs, Math.round(fuEntMac({ fd: b.fd, sn: b.ent.sn, sm: b.ent.sm, q: b.ent.q }).k), c.gs]; }, M('zzqq dumpling hotpot', 300, 510, 20, 60, 20));
      ok('an AI guess is still a guess the second time, at the new photo\'s figure, and after a reload', gs[0] && gs[1] && Math.abs(gs[2] - 420) <= 5 && gs[3] === 1, gs);
      /* everything unticked, and a reader that falls over */
      await up(SAND); await page.evaluate(() => { document.querySelectorAll('#fuPhList .fu-saytick').forEach((x) => x.click()); }); const n9 = sent.length; await tell('it was chicken'); const un = await page.evaluate(() => [document.querySelector('#fuPhFix input').value, document.getElementById('fuToast').textContent]);
      ok('with everything unticked the words stay and it says why nothing happened', un[0] === 'it was chicken' && /Tick a food first/.test(un[1]) && sent.length === n9, un);
      await page.evaluate(() => { const W = window.Capacitor.Plugins.FuelWidgets; window.__rd = W.readText; W.readText = async () => { throw new Error('reader'); }; }); const rf = await up(SAND); await page.evaluate(() => { window.Capacitor.Plugins.FuelWidgets.readText = window.__rd; });
      ok('a phone whose reader falls over still gets its answer', rf.top === 'fuPh' && rf.rows.length === 2, rf);
    }
    /* its switch, and what a backup holds */
    const sw = await page.evaluate(() => { const r = document.createElement('div'); fuYouSet(r); const b = r.querySelector('#fuSetAiP'); return b && { l: b.getAttribute('aria-label'), on: b.getAttribute('aria-checked'), ai: r.querySelector('#fuSetAi').getAttribute('aria-checked') }; });
    ok('it is switched off in Settings, by itself', sw && sw.on === 'true' && sw.ai === 'false' && /photo/i.test(sw.l), sw);
    /* the smallest phone */
    await page.setViewportSize({ width: 320, height: 568 }); await shoot(PEN); await page.waitForSelector('#fuPhPart'); await page.waitForTimeout(400);
    const sm = await page.evaluate(() => { const bd = document.querySelector('#fuPh .fu-sh-bd'), R = (n) => n.getBoundingClientRect(); return { over: bd.scrollWidth - bd.clientWidth, out: [...document.querySelectorAll('#fuPhBody *')].filter((n) => { const r = R(n); return r.width && !n.closest('.fu-phi') && !n.closest('.fu-saytick') && (r.right > 321 || r.left < -1); }).length, tap: Math.min(...[...document.querySelectorAll('#fuPhPart button')].map((b) => R(b).height)), cut: document.querySelector('#fuPhSum b').scrollWidth - document.querySelector('#fuPhSum b').clientWidth }; });
    ok('it fits a 320 phone, with nothing off the side and every button big enough to press', sm.over === 0 && sm.out === 0 && sm.tap > 43.9 && sm.cut <= 0, sm);
    await page.setViewportSize({ width: 390, height: 844 });
    /* THE CAMERA, asked for out loud */
    const CW = require('./fixtures/fuel2-camera.json'), eaten = []; const walk = (x) => { if (typeof x === 'string') eaten.push(x); else if (x && typeof x === 'object') Object.keys(x).forEach((q) => { eaten.push(q); walk(x[q]); }); }; walk(require('./fixtures/fuel2-say.json')); walk(require('./fixtures/fuel2-ask.json'));
    const said = await page.evaluate(([Y, N, S]) => ({ y: Y.filter((x) => (fuSayOpen(x) || {}).go !== 'photo'), n: N.concat(S).filter((x) => (fuSayOpen(x) || {}).go === 'photo'), sc: (fuSayOpen('scan the barcode with the camera') || {}).go }), [CW.camera, CW.not, eaten]);
    ok('"take me to photos", "open camera", "let me take a photo of my food" and every way of putting it is the camera; a no, one already taken, a food and a question are not, and scanning is still the scanner', CW.camera.length > 150 && eaten.length > 1000 && said.y.length === 0 && said.n.length === 0 && said.sc === 'scan', said);
    await page.evaluate(() => { const v = document.createElement('canvas'); v.width = 1440; v.height = 1920; const x = v.getContext('2d'); window.__cam = 0; window.__stop = 0; setInterval(() => { x.fillStyle = '#a5562f'; x.fillRect(0, 0, 1440, 1920); x.fillStyle = '#f3e6c8'; x.fillRect(420, 420, 600, 1000); }, 60);
      Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: async (o) => { window.__cam++; window.__want = o; if (window.__noCam) throw new Error('denied'); const s = v.captureStream(10); s.getTracks().forEach((t) => { const f = t.stop.bind(t); t.stop = () => { window.__stop++; f(); }; }); return s; } } }); });
    const say = async (t) => { await page.evaluate(() => { fuCloseAll(); }); await page.waitForTimeout(380); await page.evaluate(() => { fuOrbOpen('d'); }); await page.waitForTimeout(400); await page.evaluate((x) => { window.__heard({ text: x }); window.__hd({ text: x }); }, t); await page.waitForTimeout(1300); };
    LINES = rows(PEN); F = SAND; await say('take me to photos'); await page.waitForFunction(() => { const b = document.getElementById('fuCamGo'); return b && !b.disabled; }, null, { timeout: 8000 }).catch(() => {});
    const k1 = await page.evaluate(() => { const R = (n) => n.getBoundingClientRect(), g = document.getElementById('fuCamGo'), l = document.getElementById('fuCamLib'); return g && { orb: !!document.getElementById('fuOrbs'), go: !g.disabled, lib: l.getAttribute('aria-label'), beside: R(l).right < R(g).left && Math.abs(R(l).top + R(l).height / 2 - R(g).top - R(g).height / 2) < 2, tap: [R(l).width, R(g).width], back: window.__want.video.facingMode, cap: document.getElementById('fuCamIn').hasAttribute('capture') }; });
    ok('said out loud, it is the camera, already looking, with a shutter and a small icon beside it for the library', k1 && !k1.orb && k1.go && /library/.test(k1.lib) && k1.beside && k1.tap[0] >= 44 && k1.tap[1] >= 60 && k1.back === 'environment' && !k1.cap, k1);
    const n6 = sent.length; await page.click('#fuCamGo'); await page.waitForSelector('#fuPhPart', { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(500);
    const k2 = await see(), k3 = await page.evaluate(() => ({ cam: !!document.querySelector('.fu-cam'), stop: window.__stop, h: (document.querySelector('#fuPh h2') || {}).textContent }));
    const iw = sent[n6] && await page.evaluate((b) => new Promise((r) => { const i = new Image(); i.onload = () => r([i.naturalWidth, i.naturalHeight]); i.src = 'data:image/jpeg;base64,' + b; }), sent[n6].i);
    ok('the shutter goes straight to the total and the list, for the meal it was asked on, and the camera is off', sent.length === n6 + 1 && k2.top === 'fuPh' && k2.rows.length === 2 && k3.h === 'Add to dinner' && !k3.cam && k3.stop === 1, [k2, k3]);
    ok('and the photo is what was on the screen, not the sides it cut off', iw && Math.abs(iw[0] / iw[1] - 390 / 844) < .01, iw);
    /* the library from there, and with no camera at all */
    await page.evaluate(() => { window.__noCam = 1; }); await say('open the camera'); const k4 = await page.evaluate(() => ({ t: document.querySelector('.fu-camm').textContent, go: document.getElementById('fuCamGo').offsetWidth }));
    const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.click('#fuCamLib')]); await fc.setFiles({ name: 'p.jpg', mimeType: 'image/jpeg', buffer: JPG }); await page.waitForSelector('#fuPhPart', { timeout: 8000 }).catch(() => {}); const k5 = await see();
    ok('with no camera it says so and the library is still there, and a photo from it goes the same way', /Choose a photo from your library/.test(k4.t) && k4.go === 0 && k5.top === 'fuPh' && k5.rows.length === 2, [k4, k5.top]);
    /* a panel photographed there is read on the phone; one with nothing to say, and no yes, says so and the camera goes on */
    await page.evaluate(() => { window.__noCam = 0; }); LINES = rows(['Pad thai 620 Cal', 'P 20g C 90g F 18g']); const n7 = sent.length; await say('take me to photos'); await page.waitForFunction(() => !document.getElementById('fuCamGo').disabled); await page.click('#fuCamGo'); await page.waitForTimeout(900); const k6 = await see();
    LINES = rows(PEN); await page.evaluate(() => { S.aiP = false; }); await say('take me to photos'); await page.waitForFunction(() => !document.getElementById('fuCamGo').disabled); await page.click('#fuCamGo'); await page.waitForTimeout(900); const k7 = await page.locator('#fuPhAsk').count(); await page.click('#fuPhNo'); await page.waitForTimeout(400); const k8 = await page.evaluate(() => ({ t: document.querySelector('.fu-camm').textContent, go: !document.getElementById('fuCamGo').disabled }));
    ok('macros photographed there are read on the phone as ever, and with no leave to send it nothing goes and the camera is still up', k6.top === 'fuOwn' && k7 === 1 && /No calories or macros/.test(k8.t) && k8.go && sent.length === n7, [k6.top, k7, k8]);
    await page.keyboard.press('Escape'); await page.waitForTimeout(400); ok('Escape leaves it, with the camera off', await page.evaluate(() => !document.getElementById('fuCam') && window.__stop === window.__cam - 1));
    ok('nothing threw over a photo', errors.length === 0, errors);
    await c.close();
  }

  await browser.close();
  console.log(`\n  ${pass} passed, ${fail} failed\n`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
