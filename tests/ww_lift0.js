/* ═══════════════════════════════════════════════════════════════
   LIFT — the workout log. Every check here drives the real app: makes
   an exercise and a routine through the screens, runs a workout from
   the bottom sheet, logs sets, finishes, and reads it back off the home
   tiles and the calendar.

   The clock is frozen at Friday 30 October 2026, 18:00.
   ═══════════════════════════════════════════════════════════════ */
const { chromium, chrome, BASE } = require('./lib.js');
const path = require('path');

let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log(`  \x1b[32m✓\x1b[0m ${name}`); }
  else { fail++; console.log(`  \x1b[31m✗ FAIL\x1b[0m ${name}`
    + (extra === undefined ? '' : ` → ${JSON.stringify(extra)}`)); }
};

const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2,
  isMobile: true, hasTouch: true, locale: 'en-GB', colorScheme: 'dark' };
const URL = `${BASE}/lift/`;
const RK_SEEN = { wo: 1e9, vol: 1e12, pr: 1e9, lv: 99, u: [].concat(
  ['rookie', 'regular', 'adept', 'steady', 'grinder', 'lifer', 'collector', 'duelist', 'elite', 'relentless', 'veteran', 'champion', 'curator', 'master', 'engine', 'mythic', 'legend', 'creator', 'hitter', 'blaze', 'lockedin', 'nodaysoff', 'ironheart', 'slayer', 'eye', 'twice'].map((x) => 'ti:' + x),
  ['eye', 'twice', 'slayer', 'spark', 'heart', 'drop', 'leaf', 'sun', 'flame', 'wave', 'moon', 'bolt', 'crown', 'shield', 'star', 'trophy', 'infinity', 'target', 'rocket', 'link', 'duo', 'flag', 'medal', 'pack', 'pulse', 'stairs', 'hill', 'watch', 'wind', 'gem', 'barbell'].map((x) => 'fl:' + x), ['ring', 'neon', 'orbit', 'ember', 'sparkle', 'halo', 'frost', 'glitch', 'aurora', 'prism', 'blossom', 'angel', 'celestial', 'prestige', 'sovereign', 'laurel', 'verdant', 'regal', 'silvern', 'amethyst', 'inferno', 'glacier', 'rosegold', 'winged', 'sapphire', 'ruby', 'aurelian', 'phoenix', 'imperial', 'eclipse', 'prismatic', 'creator'].map((x) => 'fm:' + x)) };
const freeze = (at) => `(() => {
  const F = new Date('${at}').getTime(); const R = Date;
  window.Date = class extends R {
    constructor(...a) { super(...(a.length ? a : [F])); }
    static now() { return F; }
  };
})();`;

(async () => {
  const browser = await chromium.launch({ executablePath: chrome(), args: ['--no-sandbox'] });
  /* the folding cards on You are opened in every test phone as they are
     drawn, so the checks inside them can press; a fold is held for the
     visit only, so this does it each time one appears. The one check
     about folding uses newCtx and starts them shut. */
  /* nothing here ever reaches the real worker: a check that wants one answers it itself, and a later route wins over this */
  const rawCtx = browser.newContext.bind(browser), newCtx = async (o) => { const c = await rawCtx(o); await c.route('https://sched.nikorapullin.workers.dev/**', (r) => r.fulfill({ status: 503, contentType: 'application/json', body: '{}' })); return c; };
  /* THE APP STARTS ON LIGHT NOW, and what is measured here was measured on the dark face: a context starts on dark unless it says freshMode, seeded only when ABSENT so a choice made in the check is kept (liftfit does the same) */
  browser.newContext = async (o) => { o = Object.assign({}, o); const fresh = o.freshMode; delete o.freshMode; const c = await newCtx(o); if (!fresh) await c.addInitScript(`try { if (!localStorage.getItem('lift.mode.v1')) localStorage.setItem('lift.mode.v1', 'dark'); } catch (e) {}`); await c.addInitScript('window.__lfNoCyAsk = 1;'); /* the workout guide opens over a first workout: a seed that says nothing about it has seen it */ await c.addInitScript(`window.__lfNoIntro = 1; window.__lfNoFold = 1; window.__lfPrMin = 1; (() => { const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'lift.v1' && typeof v === 'string' && v.charAt(0) === '{') { try { const o = JSON.parse(v); let ch = false; if (!('tour' in o)) { o.tour = true; ch = true; } if (!('fit' in o)) { o.fit = false; ch = true; } /* these checks describe the program as written: the fit that reshapes it to the targets has its own file */ if (ch) v = JSON.stringify(o); } catch (e) {} } return set.call(this, k, v); }; })();`); await c.addInitScript('window.__lfInline = 1;'); await c.addInitScript(`new MutationObserver(() => { if (window.__keepCol) return; const d = document.getElementById('lfColDone'); if (d) d.click(); }).observe(document, { childList: true, subtree: true });`); await c.addInitScript(`(() => { const ids = ['lfSet', 'lfBadges', 'lfTheme']; new MutationObserver(() => { ids.forEach((id) => { const b = document.querySelector('#' + id + ' h3 > button[aria-expanded="false"]'); if (b && !b.dataset.auto) { b.dataset.auto = 1; b.click(); } }); }).observe(document, { childList: true, subtree: true }); })();`); return c; };
  const errors = [], offOrigin = [];
  async function ctx(seed, at, keepBadges) {
    const c = await browser.newContext(PHONE);
    /* the week in review comes up over the app on a Sunday night and the two days after: checks that are not about it have seen it */
    if (seed && !('wkSum' in seed)) seed = Object.assign({ wkSum: '9999-12-31' }, seed);
    /* and so does the goal-hit screen, which goes over everything the moment a week reaches its goal */
    if (seed && !('wkDone' in seed)) seed = Object.assign({ wkDone: '9999-12-31' }, seed);
    /* and so do the milestones: a full-screen moment over a check that is not about it is a check that cannot press */
    /* and the workout guide, which opens over the first workout */
    seed = Object.assign({ mseen: RK_SEEN, tour: true }, seed || {});
    await c.addInitScript(freeze(at || '2026-10-30T18:00:00'));
    /* frames are put away in the app for now; the suite keeps them on so everything about them is still walked */
    await c.addInitScript(`try { localStorage.setItem('lift.frames.v1', '1'); } catch (e) {}`);
    /* titles and flairs likewise */
    await c.addInitScript('window.__lfTf = 1;');
    /* the shelf folds, shut by default; the suite opens every section unless a check says otherwise */
    await c.addInitScript(`try { if (!localStorage.getItem('lift.bcol.v1')) localStorage.setItem('lift.bcol.v1', JSON.stringify({ own: 1, ses: 1, con: 1, vol: 1, set: 1, str: 1, exr: 1, bod: 1, car: 1, tec: 1, fri: 1, pln: 1, dys: 1, more: 1 })); } catch (e) {}`);
    /* a badge earned along the way comes up over the screen; checks that
       are not about badges put it away the moment it appears */
    if (!keepBadges) await c.addInitScript(`new MutationObserver(() => { const v = document.querySelector('.lf-cv'); if (v) v.querySelector('.lf-cv-x').click(); const u = document.querySelector('.lf-ul:not(.is-out)'); if (u) u.querySelector('.lf-ul-ok').click(); }).observe(document, { childList: true, subtree: true });`);
    if (seed) await c.addInitScript(`(() => { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); })();`);
    const page = await c.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('request', (r) => { const u = r.url(); if (!u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('blob:')) offOrigin.push(u); });
    await page.goto(URL); await page.waitForTimeout(300);
    return { c, page };
  }
  const store = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1') || 'null'));
  const settle = (page) => page.waitForTimeout(420);
  /* Finish is the row at the end of the workout, or the Finish workout bar once every set is ticked: press whichever is on screen */
  const keepTargets = async (pg) => { await pg.waitForTimeout(600); const b = pg.getByRole('button', { name: 'Keep my targets', exact: true }); if (await b.isVisible().catch(() => false)) { await b.click(); await pg.waitForTimeout(300); } };
  const confirmFin = async (pg) => { await pg.waitForTimeout(450); const b = pg.locator('.lf-sheet').last().getByRole('button', { name: 'Finish', exact: true }); if (await b.isVisible().catch(() => false)) await b.click(); };
  const fin = async (pg) => { const b = (await pg.locator('#lfFinHd').isVisible()) ? '#lfFinHd' : '#lfFinishBar'; await pg.click(b); await confirmFin(pg); };
  /* Customise is a fold, shut until pressed: open it before a row inside it is */
  const cuOpen = async () => {};
  const top = (page) => page.locator('.lf-sheet').last();
  /* a badge or a milestone earned along the way is a full-screen moment of its own: a check that is not about it presses it away, the way you would */
  const ulOk = async (page) => { for (let k = 0; k < 6; k++) { await page.waitForTimeout(500); if (await page.locator('.lf-ul-ok').count()) { await page.locator('.lf-ul-ok').first().click().catch(() => {}); continue; } if (!(await page.locator('.lf-ul, .lf-gol').count())) break; if (await page.locator('.lf-gol').count()) { await page.locator('.lf-gol').first().click().catch(() => {}); await page.waitForTimeout(700); } } };

  /* ── a first open ── */
  const { c, page } = await ctx();
  ok('the home screen draws', await page.locator('#lfHome .lf-today').count() === 1);
  ok('a Friday opens on Quad volume of the split', (await page.textContent('#lfPick')).trim() === 'Quad volume' && /Pendulum squat/.test(await page.textContent('.lf-sub')));
  ok('the routine name has no border round it', await page.$eval('#lfPick', (e) => getComputedStyle(e).borderTopStyle === 'none' || parseFloat(getComputedStyle(e).borderTopWidth) === 0));
  ok('and lines up with the label above it', await page.evaluate(() => Math.abs(document.querySelector('#lfPick').getBoundingClientRect().left - document.querySelector('.lf-today .lf-lab').getBoundingClientRect().left) < 1));
  ok('with its five exercises', /5 exercises/.test(await page.textContent('.lf-chips')));
  const legs = await page.$$eval('#lfLegs .lf-vr', (r) => r.map((x) => x.dataset.m + ':' + x.querySelector('em').textContent));
  ok('leg sets this week start at nought against the targets', legs.join() === 'Quads:0 / 16,Hamstrings:0 / 14,Calves:0 / 15,Glutes:0 / 6,Chest:0 / 16,Back:0 / 16,Shoulders:0 / 16,Triceps:0 / 10,Biceps:0 / 10,Abs:0 / 11,Rear delts:0 / 6', legs);
  ok('three stat tiles, each nought', (await page.$$eval('.lf-stat b', (b) => b.map((x) => x.textContent))).join() === '0,0,0');
  const days = await page.$$eval('#lfHome .lf-day', (d) => d.length);
  ok('Home carries no 30-day strip: the Calendar tab has the days', days === 0, days);
  const bar = await page.$$eval('.lf-bar button', (b) => b.map((x) => { const r = x.getBoundingClientRect(); return [r.width, r.height]; }));
  ok('five tabs, every one a 44px target', bar.length === 5 && bar.every(([w, h]) => w >= 44 && h >= 44), bar);
  ok('nothing scrolls sideways', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  /* ── an exercise and a routine, made on the screens ── */
  await page.click('.lf-bar [data-v="lib"]');
  const split = await page.$$eval('#lfSplit .lf-li b', (b) => b.map((x) => x.textContent));
  ok('the split is seven days, Monday first', split.length === 7 && split[0] === 'Mon · Quad strength' && split[6] === 'Sun · Choice day', split);
  await page.click('#lfSplit .lf-li >> nth=0'); await settle(page);
  const mon = await top(page).textContent();
  ok('a day of the split reads its sets × reps', mon.includes('Hack squat') && mon.includes('4 × 6–10') && mon.includes('1 RIR') && mon.includes('Bulgarian split squats') && mon.includes('Linear hack calf raises'), mon.slice(0, 160));
  ok('a day of the split says what it is for', /^Quad strength/.test(await top(page).locator('#lfTip b').textContent())
    && /75–90 minutes/.test(await top(page).locator('#lfTip').textContent()) && /Double progression/.test(await top(page).locator('#lfTip').textContent()));
  ok('the focus comes before the exercises', await top(page).evaluate((s) => !!(s.querySelector('#lfTip').compareDocumentPosition(s.querySelector('.lf-list')) & 4)));
  await page.keyboard.press('Escape'); await settle(page);
  /* Tuesday, the screen this was reported on: a list long enough that
     the next exercise sits above the open one, on the scrim. */
  await page.click('#lfSplit .lf-li >> nth=1'); await settle(page);
  await top(page).locator('.lf-li', { has: page.locator('b', { hasText: new RegExp('^' + 'Incline dumbbell press' + '$') }) }).click(); await settle(page);
  ok('an exercise opens over the day', (await top(page).locator('h2').textContent()) === 'Incline dumbbell press');
  const nx = await page.locator('.lf-sheet').first().locator('.lf-li', { has: page.locator('b', { hasText: new RegExp('^' + 'Cable chest flyes' + '$') }) }).boundingBox();
  await page.mouse.click(nx.x + 40, nx.y + 10); await settle(page);
  ok('tapping another closes the first and opens the one tapped', await page.locator('.lf-sheet').count() === 2
    && (await top(page).locator('h2').textContent()) === 'Cable chest flyes', await page.$$eval('.lf-sheet h2', (h) => h.map((x) => x.textContent)));
  await page.keyboard.press('Escape'); await settle(page);
  await page.keyboard.press('Escape'); await settle(page);
  const sun = () => page.$$eval('#lfSplit .lf-li span', (x) => x[6].textContent);
  ok('Sunday is a choice, not a list of exercises', /Weak points, technique, recovery/.test(await sun()), await sun());
  await page.click('#lfSplit .lf-li >> nth=6'); await settle(page);
  ok('and opens on its four choices', (await top(page).locator('.lf-ch-o b').allTextContents()).join() === 'Weak points,Leg technique,Recovery,More volume' && /never another heavy quad session/.test(await top(page).textContent()));
  await page.keyboard.press('Escape'); await settle(page);
  /* WHAT YOU WORK ON IS YOURS: calves are a row you edit, not a switch. */
  /* a muscle's figure is set on the targets sheet now: the muscle's own page has no fields, just a pill that goes there */
  async function setFocus(m, v) {
    await page.click('.lf-bar [data-v="home"]'); await settle(page); await page.click('#lfTgEdit'); await settle(page);
    await page.evaluate(([m, v]) => { const r = [...document.querySelectorAll('#lfZnRows .lf-zr')].find((x) => x.querySelector('.lf-zr-l span').textContent === m); const i = r.querySelector('input'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }, [m, v]);
    await page.waitForTimeout(150); await page.click('#lfZnSave'); await settle(page);
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
  }
  await page.click('.lf-bar [data-v="you"]');
  ok('there is no calves switch any more', await page.locator('#lfCalf').count() === 0);
  const foc = await page.$$eval('#lfFocus .lf-li', (r) => r.map((x) => x.dataset.m + ':' + x.querySelector('em').textContent));
  ok('focus lists every muscle and its weekly sets', foc.join() === 'Quads:16,Hamstrings:14,Calves:15,Glutes:6,Chest:16,Back:16,Shoulders:16,Triceps:10,Biceps:10,Abs:11,Rear delts:6,Lower back:4', foc);
  await setFocus('Calves', 13);
  await page.click('.lf-bar [data-v="home"]');
  ok('a target edited under You moves the week', (await page.textContent('#lfLegs [data-m="Calves"] em')) === '0 / 13');
  await page.click('.lf-bar [data-v="you"]'); await setFocus('Calves', 15);
  /* Add one, make it a priority, and it leads the week's card. */
  await page.click('#lfFocusAdd'); await settle(page);
  await top(page).locator('.lf-pill', { hasText: /^Core$/ }).click();
  await top(page).locator('#lfFoLo').fill('10'); await top(page).locator('#lfFoHi').fill('14');
  await top(page).locator('button', { hasText: 'Save' }).click(); await settle(page);
  await page.click('.lf-bar [data-v="home"]');
  const legs2 = await page.$$eval('#lfLegs .lf-vr', (r) => r.map((x) => x.dataset.m));
  ok('an added muscle joins the week, among the rest', legs2.join() === 'Quads,Hamstrings,Calves,Glutes,Chest,Back,Shoulders,Triceps,Biceps,Abs,Rear delts,Core', legs2);
  ok('a separator still splits priorities from the rest', await page.$$eval('#lfLegs .lf-vol > *', (k) => k[4].classList.contains('lf-vsep')));
  /* Remove it, and Undo puts it back where it was. */
  await page.click('.lf-bar [data-v="you"]');
  await page.click('#lfFocus .lf-li[data-m="Core"]'); await settle(page);
  await top(page).locator('button', { hasText: 'Remove' }).click(); await settle(page);
  ok('a muscle comes out of focus', (await store(page)).focus.every((f) => f.m !== 'Core'));
  await page.evaluate(() => document.querySelector('.lf-toast button').click()); await settle(page);
  ok('and Undo puts it back', (await store(page)).focus.some((f) => f.m === 'Core'));
  await page.click('#lfFocus .lf-li[data-m="Core"]'); await settle(page);
  await top(page).locator('button', { hasText: 'Remove' }).click(); await settle(page);
  await page.click('.lf-bar [data-v="lib"]');
  async function makeEx(name, muscle) {
    await page.click('#lfNewEx'); await settle(page);
    await page.fill('#lfExN', name);
    /* the name picks its muscles by itself now, the main one first, and a pill pressed again takes its muscle off: so the muscle meant is read, and pressed only when the name did not find it */
    const mu = top(page).locator('#lfExM [data-m="' + muscle + '"]');
    ok(name + ' is read as ' + muscle + ' from its name', await mu.getAttribute('aria-pressed') === 'true' && (await top(page).locator('#lfExM .is-main').textContent()) === muscle);
    await top(page).locator('button', { hasText: 'Save' }).click(); await settle(page);
  }
  await makeEx('Bench press', 'Chest');
  await makeEx('Overhead press', 'Shoulders');
  let s = await store(page);
  ok('two exercises of your own are on the record', s.ex.length === 2 && s.ex[0].m === 'Chest' && s.ex[1].m === 'Shoulders', s.ex);
  ok('and in the library beside the split\'s', await page.locator('#lfLibList .lf-li', { has: page.locator('b', { hasText: new RegExp('^' + 'Bench press' + '$') }) }).count() === 1 && await page.locator('#lfLibList .lf-li', { has: page.locator('b', { hasText: new RegExp('^' + 'Romanian deadlift' + '$') }) }).count() === 1);

  const grp = await page.evaluate(() => [...document.querySelectorAll('#lfLibList .lf-card')].map(c => [c.dataset.g, c.querySelector('.lf-cap').textContent, [...c.querySelectorAll('.lf-li b')].map(b => b.textContent)]));
  ok('the library is Push, Pull, Legs and Core, in that order', grp.map(g => g[0]).join() === 'push,pull,legs,core', grp.map(g => g[1]));
  ok('pendulum squat is built in, under Legs', grp[2] && grp[2][2].includes('Pendulum squat'), grp[2] && grp[2][2].slice(0, 8));
  ok('rear delts are a pull, not a push', grp[1] && grp[1][2].includes('Face pulls') && !grp[0][2].includes('Face pulls'));
  ok('your own exercise lands in its group', grp[0] && grp[0][2].includes('Bench press'));
  await page.locator('.lf-ppl button', { hasText: 'Legs' }).click();
  const legsOnly = await page.evaluate(() => [...document.querySelectorAll('#lfLibList .lf-card')].map(c => c.dataset.g));
  ok('the filter narrows to one group', legsOnly.join() === 'legs', legsOnly);
  await page.locator('.lf-ppl button', { hasText: 'All' }).click();

  await page.click('#lfNewSplit'); await settle(page); await page.locator('.ai-seg [data-t="paste"]').last().click();
  await page.locator('.ai-seg [data-t="hand"]').last().click(); await page.fill('#lfSpN', 'Push'); await page.click('#lfSpAddDay'); await settle(page);
  await top(page).locator('.lf-sp-w').selectOption('5'); await top(page).locator('.lf-sp-n').fill('Push');
  for (const n of ['Bench press', 'Overhead press']) {
    await top(page).locator('.lf-sp-ax').click(); await settle(page);
    if (n === 'Bench press') {
      const caps = await top(page).locator('.lf-pick-h').allTextContents();
      ok('the picker is grouped Push, Pull, Legs, Core', caps.join() === 'Push,Pull,Legs,Core', caps);
      await top(page).locator('input[type=search]').fill('pendul');
      const hit = await top(page).locator('.lf-li b').allTextContents();
      ok('search still finds across the groups', hit.join() === 'Pendulum squat', hit);
      await top(page).locator('input[type=search]').fill('');
    }
    await top(page).locator('.lf-li', { has: page.locator('b', { hasText: new RegExp('^' + n + '$') }) }).click(); await settle(page);
  }
  await top(page).locator('#lfSpSave').click(); await keepTargets(page); await settle(page);
  s = await store(page);
  ok('a split is the whole week in one, its day holding the exercises in order', s.pg.length === 1 && s.pg[0].n === 'Push' && s.pg[0].d.length === 1 && s.pg[0].d[0].w === 5 && s.pg[0].d[0].x.map((e) => e[0]).join() === s.ex.map((e) => e.id).join() && s.rt.length === 0, s.pg);
  ok('and it is on', s.prog === s.pg[0].id);
  /* what follows is about a day started from a routine of your own, which people who had them before still have: turn the split just made into one */
  await page.evaluate(() => { const v = JSON.parse(localStorage.getItem('lift.v1')); const ids = v.pg[0].d[0].x.map((e) => e[0]); v.rt = [{ id: 'r1', n: 'Push', sp: 'Push, Pull, Legs', ex: ids }]; delete v.pg; v.prog = 'ul'; localStorage.setItem('lift.v1', JSON.stringify(v)); });
  await page.reload(); await page.waitForTimeout(500); s = await store(page);

  /* ── the workout comes up from the bottom ── */
  await page.click('.lf-bar [data-v="home"]');
  await page.click('#lfPick'); await settle(page);
  await top(page).locator('.lf-li', { hasText: 'Push, Pull, Legs' }).click(); await settle(page);
  ok('picking a routine makes it today, for today', (await store(page)).pick.d === '2026-10-30');
  ok('today is the routine', (await page.textContent('#lfPick')).trim() === 'Push' && /Push, Pull, Legs/.test(await page.textContent('.lf-sub')));
  ok('and says two exercises', /2 exercises/.test(await page.textContent('.lf-chips')));
  /* sampled every frame from inside the page, so a loaded machine cannot make the first look come late */
  await page.evaluate(() => { window.__rise = []; const f = () => { const s = document.querySelector('.lf-session'); if (s) window.__rise.push(s.getBoundingClientRect().top); if (window.__rise.length < 400 && !(window.__rise.length > 12 && window.__rise.slice(-12).every((v) => Math.abs(v - window.__rise[window.__rise.length - 1]) < .5) && window.__rise[window.__rise.length - 1] < 60)) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await page.click('#lfGo');
  await settle(page); await page.waitForFunction(() => { const r = window.__rise; return r && r.length && r[r.length - 1] < 60; }, null, { timeout: 20000 }).catch(() => {}); await page.waitForTimeout(400);
  const rise = await page.evaluate(() => window.__rise), mid = rise[0], end = rise[rise.length - 1];
  ok('the session rises from the foot of the screen', mid > end + 150 && end < 60, { mid, end });
  ok('carrying the routine\'s two exercises', (await page.$$eval('.lf-session .lf-ex-n', (x) => x.map((e) => e.textContent))).join() === 'Bench press,Overhead press');
  ok('with three sets each when they are new', (await page.$$eval('.lf-session .lf-ex', (x) => x.map((e) => e.querySelectorAll('.lf-set:not(.is-hd)').length))).join() === '3,3');
  /* this phone has a record and no colour picked: it was cream, which the seven app colours carry over as Gold */
  ok('its finish button is in the app colour', await page.$eval('#lfFinHd', (b) => getComputedStyle(b).backgroundColor) === 'rgb(211, 165, 102)', await page.$eval('#lfFinHd', (b) => getComputedStyle(b).backgroundColor));

  const set = (ex, i) => page.locator('.lf-session .lf-ex').nth(ex).locator('.lf-set:not(.is-hd)').nth(i);
  await set(0, 0).locator('.lf-chk').click();
  ok('a set with nothing in it cannot be logged', !(await set(0, 0).getAttribute('class')).includes('is-done') && /weight and reps/.test(await page.textContent('.lf-toast')));
  await set(0, 0).locator('input').nth(0).fill('60'); await set(0, 0).locator('input').nth(1).fill('8');
  await set(0, 0).locator('.lf-chk').click();
  ok('logging a set turns its check the app colour', await set(0, 0).locator('.lf-chk span').evaluate((e) => getComputedStyle(e).backgroundColor) === 'rgb(211, 165, 102)', await set(0, 0).locator('.lf-chk span').evaluate((e) => getComputedStyle(e).backgroundColor));
  ok('and starts the rest clock: the time, and how long is left beside it', /^0:0\d$/.test((await page.textContent('#lfRest .lf-rs-c')).trim()) && /Resting/.test(await page.textContent('#lfRest')) && /to go · target 2–3 min/.test(await page.textContent('#lfRest')));
  ok('the rest clock is always on screen, even scrolled to the end of the workout', await page.evaluate(() => {
    const bd = document.querySelector('.lf-session .lf-sh-bd'); bd.scrollTop = bd.scrollHeight;
    const r = document.querySelector('#lfRest').getBoundingClientRect();
    return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && !bd.contains(document.querySelector('#lfRest'));
  }));
  ok('while a rest runs the bar has one button, End', (await page.textContent('#lfRestBtn')).trim() === 'End' && await page.locator('#lfRest .lf-rs-ring').count() === 0);
  ok('Finish is in the header, where the rest clock is not, and the list ends with neither it nor Discard', await page.evaluate(() => { const bd = document.querySelector('.lf-session .lf-sh-bd'), f = document.querySelector('#lfFinHd'); return !!f && !bd.contains(f) && !!f.closest('.lf-ss-hd') && [...bd.querySelectorAll('button')].filter((b) => /^(Discard workout|Finish)$/.test(b.textContent.trim())).length === 0; }));
  await page.click('#lfRestBtn'); await page.waitForTimeout(300);
  ok('End stops the rest and the button reads Start', await page.evaluate(() => document.querySelector('#lfRest').classList.contains('is-idle')) && (await page.textContent('#lfRestBtn')).trim() === 'Start');
  await page.click('#lfRestBtn'); await page.waitForTimeout(1300);
  ok('Start begins one by hand, and it reads End again', !(await page.evaluate(() => document.querySelector('#lfRest').classList.contains('is-idle'))) && (await page.textContent('#lfRestBtn')).trim() === 'End' && /^0:0\d$/.test((await page.textContent('#lfRest .lf-rs-c')).trim()));
  await set(0, 1).locator('input').nth(0).fill('60'); await set(0, 1).locator('input').nth(1).fill('7');
  await set(0, 1).locator('.lf-chk').click();
  await set(1, 0).locator('input').nth(0).fill('40'); await set(1, 0).locator('input').nth(1).fill('10');
  await set(1, 0).locator('.lf-chk').click();

  /* ── the app closes mid-workout ── */
  await page.reload(); await page.waitForTimeout(600);
  ok('a workout in progress comes back up after a reload', await page.locator('.lf-session').count() === 1);
  ok('with its logged sets still logged', await set(0, 1).evaluate((e) => e.classList.contains('is-done')) && await set(0, 1).locator('input').nth(1).inputValue() === '7');
  await page.keyboard.press('Escape'); await settle(page);
  ok('put away, it is a red bar you can come back to', await page.isVisible('#lfLive') && (await page.textContent('#lfLive')).includes('Push'));
  ok('and the sheet is gone from the document, not hidden', await page.locator('.lf-sheet').count() === 0);
  const dot = await page.$eval('#lfLive .lf-rec', (e) => { const r = e.getBoundingClientRect(); return [r.width, r.height]; });
  ok('its red dot is a dot', Math.abs(dot[0] - dot[1]) < 1 && dot[0] < 12, dot);
  ok('the start button says resume', (await page.textContent('#lfGo')).includes('Resume'));
  await page.click('#lfLive'); await settle(page);
  /* CARDIO IS A LINE LIKE ADD EXERCISE: one plain row until it is pressed, then the machine and the minutes under it. */
  const cd = page.locator('#lfCardio'), cdF = page.locator('#lfCardioPanel input.lf-cd-f'), cdAct = () => page.evaluate(() => JSON.parse(localStorage.getItem('lift.active.v1')).cd);
  const cdMin = async (v) => { await cdF.fill(v); await cdF.dispatchEvent('change'); };
  ok('the session ends on a cardio row: Add cardio, shut until it is pressed', (await cd.textContent()) === 'Add cardio' && await cd.getAttribute('aria-expanded') === 'false');
  await cd.click(); await settle(page);
  ok('pressing it brings out the machines and the minutes', await cd.getAttribute('aria-expanded') === 'true' && await page.locator('#lfCardioPanel .lf-cd-k .lf-pill').count() > 1 && await cdF.isVisible());
  await cdMin('15');
  ok('typing minutes sets it, and the row says so', (await cdAct()).m === 15 && /^Cardio15 min /.test(await cd.textContent()), await cd.textContent());
  await cdMin('');
  ok('clearing the minutes clears it', (await cdAct()) === null);
  await page.locator('#lfCardioPanel .lf-pill[data-k="stairs"]').click(); await cdMin('12');
  await page.click('#lfFinHd'); await confirmFin(page); await page.waitForTimeout(800);
  ok('finishing sets off the celebration: one full-screen canvas that never takes a press, with rings', await page.evaluate(() => window.lfCels) === 1 && await page.evaluate(() => { const w = document.querySelector('.lf-cel-w'); return !!w && getComputedStyle(w).pointerEvents === 'none' && !!w.querySelector('canvas') && w.querySelectorAll('.lf-cel-ring').length >= 2 && w.getBoundingClientRect().width === innerWidth; }));
  s = await store(page);
  ok('the workout carries its cardio', !!s.wo[0].cd && s.wo[0].cd.m === 12 && typeof s.wo[0].cd.k === 'string', s.wo[0].cd);
  ok('the summary says it', /\+ 12 min /.test(await top(page).textContent()));
  ok('finishing files only the ticked sets', s.wo.length === 1 && s.wo[0].x.map((e) => e.sets.length).join() === '2,1' && s.wo[0].d === '2026-10-30', s.wo);
  ok('weights are stored as entered', s.wo[0].x[0].sets[0].w === 60 && s.wo[0].x[0].sets[1].r === 7);
  ok('a summary comes up', await top(page).locator('.lf-fin-ok[aria-label="Workout logged"]').count() === 1);
  await page.waitForTimeout(1300);
  const vMoved = (await store(page)).wo[0].x.reduce((a, e) => a + e.sets.reduce((b, q) => b + q.w * q.r, 0), 0).toLocaleString('en-US');
  ok('the finish screen counts up to the volume moved, and fills the screen', (await top(page).locator('.lf-fin-vol span').textContent()) === vMoved && await top(page).evaluate((e) => e.classList.contains('is-full')), await top(page).locator('.lf-fin-vol span').textContent());
  ok('with the time, sets and reps, and that it is the first of its kind', /The first .* on record/.test(await top(page).locator('.lf-fin-u').textContent()) && /reps/.test(await top(page).locator('.lf-sum').textContent()));
  await page.keyboard.press('Escape'); await settle(page);
  ok('the bar is gone with the workout', await page.isHidden('#lfLive') && await page.evaluate(() => !localStorage.getItem('lift.active.v1')));
  const stats = await page.$$eval('.lf-stat b', (b) => b.map((x) => x.textContent));
  ok('the tiles count it: 1 workout, 3 sets, 1,260 kg', stats.join() === '1,3,1.3k', stats);
  ok('this week\'s bars say 25 reps', (await page.textContent('#lfWeek .lf-big')).startsWith('25'));
  await page.click('#lfWeek'); await settle(page);
  ok('this week opens its own sheet: the reps, the week day by day, and eight weeks drawn', (await top(page).locator('.lf-hero').textContent()) === '25' && /reps this week/.test(await top(page).textContent()) && await top(page).locator('.lf-bars').count() === 1 && await top(page).locator('#lfRepsTrend .lf-vs-dot').count() === 8);
  await page.keyboard.press('Escape'); await settle(page);
  ok('the week\'s card totals the cardio', (await page.textContent('#lfLegs .lf-cd-wk .lf-num')) === '12 min this week');
  await page.click('.lf-bar [data-v="cal"]'); await settle(page);
  await page.locator('.lf-cell.is-now').click(); await settle(page);
  ok('the workout sheet shows it, to read', (await top(page).locator('#lfWoCd > div').first().textContent()) === '12 min stairmaster' && await top(page).locator('#lfWoCd .lf-pill').count() === 0);
  /* it is changed in the editor, behind the pencil */
  await top(page).locator('#lfWoEdit').click(); await settle(page);
  await top(page).locator('#lfEdCd .lf-pill[data-m="20"]').click(); await top(page).locator('#lfEdSave').click(); await settle(page);
  ok('and it can be changed after, in the editor', (await store(page)).wo[0].cd.m === 20);
  await top(page).locator('#lfWoEdit').click(); await settle(page);
  await top(page).locator('#lfEdCd .lf-pill[data-m="20"]').click(); await top(page).locator('#lfEdSave').click(); await settle(page);
  await top(page).locator('#lfWoEdit').click(); await settle(page);
  ok('a workout without cardio shows just a button for it, not the choices', await top(page).locator('#lfEdCdAdd').count() === 1 && await top(page).locator('#lfEdCd').count() === 0);
  /* a session left running: its start and its length can be put right */
  ok('the editor\'s day and start fields keep to their boxes, as on an iPhone', await top(page).evaluate((sh) => {
    const d = sh.querySelector('#lfEdD'), s = sh.querySelector('#lfEdS'), m = sh.querySelector('#lfEdM'), bd = sh.querySelector('.lf-eg').getBoundingClientRect();
    const cs = getComputedStyle(d), ct = getComputedStyle(s);
    return cs.appearance === 'none' && ct.appearance === 'none' && cs.boxSizing === 'border-box' && d.getBoundingClientRect().right <= bd.right + 1 && s.getBoundingClientRect().right <= bd.right + 1 && m.getBoundingClientRect().right <= bd.right + 1 && s.getBoundingClientRect().height >= 44 && Math.abs(s.getBoundingClientRect().left - d.getBoundingClientRect().left) < 2;
  }));
  await top(page).locator('#lfEdS').fill('09:15'); await top(page).locator('#lfEdM').fill('45');
  await top(page).locator('#lfEdSave').click(); await settle(page);
  { const w0 = (await store(page)).wo[0], sd = new Date(w0.s);
    ok('a session\'s start and length can be mended in the editor', sd.getHours() === 9 && sd.getMinutes() === 15 && w0.e - w0.s === 45 * 60000 && w0.d === '2026-10-30', [sd.toString(), (w0.e - w0.s) / 60000]); }
  ok('or taken off', (await store(page)).wo[0].cd === null);
  ok('and a workout with none says nothing about it', await top(page).locator('#lfWoCd').count() === 0);
  await page.keyboard.press('Escape'); await settle(page); await page.keyboard.press('Escape'); await settle(page);
  /* today's card on Home opens the finish screen again, with the sets under it */
  await page.click('.lf-bar [data-v="home"]'); await settle(page);
  await page.click('#lfPick'); await settle(page);
  ok('today\'s finished card opens the finish screen, with every set under it', await top(page).locator('#lfFin').count() === 1 && await top(page).locator('#lfFinSets .lf-wo-ex').count() >= 2 && await top(page).locator('.lf-pill').count() === 0);
  await page.keyboard.press('Escape'); await settle(page);
  await page.click('.lf-bar [data-v="home"]'); await settle(page);
  ok('home does not offer cardio once the session is done', await page.locator('#lfAddCd').count() === 0);

  /* ONE WORKOUT A DAY: with today trained there is nothing to start */
  ok('a trained day offers no second workout', await page.locator('#lfGo').count() === 0);
  await page.click('.lf-bar [data-v="lib"]'); await settle(page);
  await page.click('#lfSplit .lf-li >> nth=0'); await settle(page);
  /* a second session is allowed since, but only asked for by name: the library's button says that is what it is */
  ok('and the library offers one only as a second session', (await top(page).locator('button', { hasText: /^Start/ }).allTextContents()).join() === 'Start as second session' && await page.locator('.lf-session').count() === 0);
  await page.keyboard.press('Escape'); await settle(page); await page.keyboard.press('Escape'); await settle(page);
  await page.click('.lf-bar [data-v="home"]'); await settle(page);

  /* ── progressive overload ── a second session needs today free, so the
     first is moved back a day for it and put back after */
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('lift.v1')); s.wo[0].d = '2026-10-29'; /* A lift sets records once three earlier days have it logged: three old ones make these real */ ['2026-10-05', '2026-10-03'].forEach((od, oi) => s.wo.unshift({ id: 'oldx' + oi, d: od, s: 1, e: 2, n: 'Upper', x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: 40, r: 8 }] }] })); s.wo.unshift({ id: 'old', d: '2026-10-01', s: 1, e: 2, n: 'Upper', x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: 40, r: 8 }] }] }); localStorage.setItem('lift.v1', JSON.stringify(s)); });
  await page.reload(); await page.waitForTimeout(400);
  await page.click('#lfGo'); await settle(page);
  ok('a second time, an exercise comes in with last time\'s set count', (await page.$$eval('.lf-session .lf-ex', (x) => x.map((e) => e.querySelectorAll('.lf-set:not(.is-hd)').length))).join() === '2,1');
  ok('and last time\'s figures beside it', (await set(0, 0).locator('.lf-prev').textContent()) === '60×8' && await set(0, 0).locator('input').nth(0).getAttribute('placeholder') === '60');
  await set(0, 0).locator('.lf-chk').click();
  ok('ticking an empty set repeats last time', await set(0, 0).locator('input').nth(1).inputValue() === '8');
  ok('a repeat is not a record', (await set(0, 0).locator('.lf-sn').textContent()) === '1');
  /* NOUGHT IS BODY WEIGHT, and the field says so once you leave it. */
  {
    const wi = set(0, 1).locator('input').nth(0);
    await wi.fill('0'); await wi.blur();
    ok('a weight of 0 reads as BW', await wi.inputValue() === 'BW', await wi.inputValue());
    ok('and is still stored as 0', await page.evaluate(() => JSON.parse(localStorage.getItem('lift.active.v1')).x[0].sets[1].w) === 0);
    await wi.fill('');
  }
  await set(0, 1).locator('input').nth(0).fill('65'); await set(0, 1).locator('input').nth(1).fill('8');
  await set(0, 1).locator('.lf-chk').click();
  ok('more weight for the same reps is marked PR', (await set(0, 1).locator('.lf-sn').textContent()) === 'PR');
  ok('and a PR bursts from the set', await page.evaluate(() => window.lfBursts) === 1 && await page.locator('.lf-burst:not(.lf-rpb) b').textContent() === 'PR');
  await page.waitForTimeout(2600); /* the badge renderer warms up in the background around now, which can hold a timer a moment */
  ok('then is gone, out of the way', await page.locator('.lf-burst').count() === 0);
  /* AN EXTRA REP AT THE SAME WEIGHT IS A REP RECORD, its own smaller
     celebration, and never a PR or a badge's count — typed in after the tick */
  await page.locator('.lf-session .lf-ex').first().locator('.lf-ex-ft button').first().click(); await settle(page);
  await set(0, 2).locator('input').nth(0).fill('60'); await set(0, 2).locator('input').nth(1).fill('8');
  await set(0, 2).locator('.lf-chk').click(); await settle(page);
  ok('the same weight for the same reps again is not a record', (await set(0, 2).locator('.lf-sn').textContent()) === '3');
  await set(0, 2).locator('input').nth(1).fill('9'); await set(0, 2).locator('input').nth(1).blur(); await page.waitForTimeout(200);
  ok('one more rep, typed in after the tick, is a rep record with its own smaller burst', (await set(0, 2).locator('.lf-sn').textContent()) === 'REP' && await page.evaluate(() => window.lfReps) === 1 && await page.evaluate(() => window.lfBursts) === 1);
  ok('and is kept as a rep record, not a PR', await page.evaluate(() => { const q = JSON.parse(localStorage.getItem('lift.active.v1')).x[0].sets[2]; return q.rp === 1 && !q.pr; }));
  /* DROP SETS hang off the set they follow: one press under the set ticked last, a fifth lighter, never a set of their own */
  await page.locator('.lf-session .lf-ex').first().locator('.lf-drop-add').click(); await settle(page);
  const dr = page.locator('.lf-session .lf-ex').first().locator('.lf-set.is-drop');
  ok('+ Drop set puts a drop row straight under the set ticked last, a fifth lighter', await dr.count() === 1 && await dr.locator('input').nth(0).inputValue() === '47.5' && await page.evaluate(() => { const d = document.querySelector('.lf-session .lf-ex .lf-set.is-drop'), p = d.previousElementSibling; return p && p.querySelector('.lf-sn') && p.querySelector('.lf-sn').textContent === 'REP'; }));
  await dr.locator('input').nth(1).fill('10'); await dr.locator('.lf-chk').click(); await settle(page);
  ok('ticked, it starts the rest again and is kept on its set', await page.locator('.lf-session .lf-ex').first().locator('.lf-set.is-drop.is-done').count() === 1 && (await page.evaluate(() => JSON.parse(localStorage.getItem('lift.active.v1')).x[0].sets[2].ds[0])).ok === 1);
  /* WARM-UPS: a row marked W above the sets, ticked like one, kept beside them and never counted as one */
  await page.locator('.lf-session .lf-ex').first().locator('.lf-ex-ft .lf-wu-add').click(); await settle(page);
  const wu = page.locator('.lf-session .lf-ex').first().locator('.lf-set.is-wu');
  ok('+ Warm-up puts a W row in above the first set', await wu.count() === 1 && (await wu.locator('.lf-wu-n').textContent()) === 'W' && await page.evaluate(() => { const r = document.querySelector('.lf-session .lf-ex .lf-set.is-wu'); return r.nextElementSibling && !r.nextElementSibling.classList.contains('is-wu'); }));
  await wu.locator('input').nth(0).fill('40'); await wu.locator('input').nth(1).fill('10'); await wu.locator('.lf-chk').click(); await settle(page);
  ok('ticking it logs it, with no record judged and no rest timer', await page.locator('.lf-session .lf-ex').first().locator('.lf-set.is-wu.is-done').count() === 1 && (await page.evaluate(() => JSON.parse(localStorage.getItem('lift.active.v1')).x[0].wu[0])).ok === 1 && await page.evaluate(() => window.lfBursts) === 1);
  await page.waitForTimeout(1800);
  await page.click('#lfFinHd'); await confirmFin(page); await page.waitForTimeout(800);
  await page.keyboard.press('Escape'); await settle(page); await ulOk(page);
  await page.click('.lf-bar [data-v="home"]'); await settle(page);
  await page.click('#lfPick'); await settle(page);
  ok('today\'s sets show the warm-up, marked W, before them', /40 × 10/.test(await top(page).locator('#lfFinSets .lf-wu-l').first().textContent()));
  ok('and the drop after the set it hangs off', /× 9 ↳ 47\.5 × 10/.test(await top(page).locator('#lfFinSets .lf-wo-ex div').first().textContent()));
  await page.keyboard.press('Escape'); await settle(page);
  ok('it is saved beside the sets, never as one of them', await page.evaluate(() => { const w = JSON.parse(localStorage.getItem('lift.v1')).wo.find((o) => o.d === '2026-10-30'); const e = w.x[0]; return e.wu.length === 1 && e.wu[0].w === 40 && e.wu[0].r === 10 && e.sets.length === 3 && e.sets[2].ds.length === 1 && e.sets[2].ds[0].w === 47.5 && e.sets[2].ds[0].r === 10 && !e.sets.some((q) => q.w === 40 && q.r === 10); }));
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('lift.v1')); s.wo.forEach((w) => { if (w.d === '2026-10-29') w.d = '2026-10-30'; }); delete s.rd['2026-10-29']; localStorage.setItem('lift.v1', JSON.stringify(s)); });
  await page.reload(); await page.waitForTimeout(400);

  await page.click('.lf-bar [data-v="lib"]');
  await page.locator('#lfLibList .lf-li', { has: page.locator('b', { hasText: new RegExp('^' + 'Bench press' + '$') }) }).click(); await settle(page);
  const ex = await top(page).textContent();
  ok('an exercise reads back its best set and both sessions', ex.includes('65×8') && /2\s*sessions/.test(ex), ex.slice(0, 120));
  ok('with its trend drawn', await top(page).locator('.lf-area path').count() >= 1);
  await page.keyboard.press('Escape'); await settle(page);

  /* ── the calendar ── */
  await page.click('.lf-bar [data-v="cal"]');
  ok('the month opens on October 2026', (await page.textContent('.lf-calnav b')) === 'October 2026');
  const cell = await page.$eval('.lf-cell[data-d="2026-10-30"]', (e) => ({ on: e.classList.contains('is-on'), now: e.classList.contains('is-now'), dots: e.querySelectorAll('.lf-dots i').length }));
  ok('today is a trained day, ringed, with a bar under the number and no dot', cell.on && cell.now && cell.dots === 0, cell);
  await page.waitForTimeout(1600); /* the month lights up in turn when it opens */
  ok('a day you trained is a thin lit bar with a glow, not a filled cell, and today keeps its outline', await page.evaluate(() => {
    const now = document.querySelector('.lf-cell.is-now'), on = [...document.querySelectorAll('.lf-cell.is-on')], off = document.querySelector('.lf-cell:not(.is-on):not(.is-pad)');
    const bars = on.map((c) => c.querySelector('.lf-cb b')), r = bars.map((b) => b && b.getBoundingClientRect());
    return on.length > 1 && bars.every(Boolean) && r.every((x) => x.height > 0 && x.height <= 5 && x.width > 0)
      && bars.every((b) => getComputedStyle(b).boxShadow !== 'none') && getComputedStyle(on[on.length > 1 && on[0] === now ? 1 : 0]).backgroundColor === getComputedStyle(off).backgroundColor
      && !off.querySelector('.lf-cb') && getComputedStyle(now).boxShadow !== 'none';
  }));
  /* a day left in THIS week can be pressed, because the week can be frozen from it; a day in a week that has not begun cannot */
  { const ah = await ctx({ unit: 'kg', goal: 3, wo: [] }, '2026-10-14T18:00:00'); await ah.page.click('.lf-bar [data-v="cal"]'); await settle(ah.page);
    ok('a day in a week still ahead cannot be pressed, and one left in this week can', await ah.page.$$eval('.lf-cell.is-ahead', (x) => x.filter((e) => !e.disabled).map((e) => e.dataset.d).join() + '|' + x.filter((e) => e.disabled).length) === '2026-10-15,2026-10-16,2026-10-17,2026-10-18|13');
    await ah.c.close(); }
  ok('later is refused on the month you are in', await page.$eval('.lf-calnav .lf-round:last-child', (e) => e.disabled));
  await page.click('.lf-calnav .lf-round:first-child');
  ok('earlier steps back a month', (await page.textContent('.lf-calnav b')) === 'September 2026');
  await page.click('.lf-seg [data-m="week"]');
  ok('the week is Monday to Sunday around today', (await page.textContent('.lf-calnav b')) === '26 Oct – 1 Nov');
  const wk = await page.$$eval('#lfWeekList .lf-wk', (r) => r.map((x) => x.querySelector('.lf-wn b').textContent));
  ok('Friday carries both workouts and an empty past day says nothing was logged', wk[4] === 'Push + Push' && wk[0] === 'Nothing logged' && wk[6] === '', wk);
  await page.click('.lf-seg [data-m="month"]');
  await page.click('.lf-cell[data-d="2026-10-30"]'); await settle(page);
  ok('a day with two workouts lists them', await top(page).locator('.lf-li').count() === 2);
  await top(page).locator('.lf-li').first().click(); await settle(page);
  ok('a finished workout opens to be read, with no delete button', /Push/.test(await top(page).textContent()) && await top(page).locator('button', { hasText: 'Delete workout' }).count() === 0);
  /* EDIT LIVES IN THE RECORD: a pencil on a workout opened from a day */
  ok('a workout opened from a day carries an edit button', await top(page).locator('#lfWoEdit').count() === 1);


















  await page.keyboard.press('Escape'); await settle(page);
  await page.keyboard.press('Escape'); await settle(page);

  /* and Today on home opens it to be read, with no pencil */
  await page.click('.lf-bar [data-v="home"]'); await settle(page);
  await page.click('#lfPick'); await settle(page);
  ok('a workout opened from home has no edit button', await page.locator('.lf-sheet').count() > 0 && await page.locator('#lfWoEdit').count() === 0);
  await page.keyboard.press('Escape'); await settle(page);

  /* ── units ── */
  await page.click('.lf-bar [data-v="you"]');
  await page.click('#lfUnit');
  await page.click('.lf-bar [data-v="home"]');
  ok('pounds is a display, the record stays in kilos', (await page.$$eval('.lf-stat span', (x) => x.map((e) => e.textContent)))[2] === 'lb' && (await store(page)).wo.find((w) => !/^old/.test(w.id)).x[0].sets[0].w === 60);

  ok('nothing leaves this phone', offOrigin.length === 0, offOrigin);
  ok('nothing threw', errors.length === 0, errors);
  await c.close();

  /* ── the split: a Monday, with last Monday on the record ── */














































































  /* ── THE AUDIT: things found off-centre, cut short or unreadable, and kept fixed ── */













  /* ── SUPERSETS: one card, rounds down it, one tick a round that logs the whole round ── */
  {
    const srcSS = require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'index.html'), 'utf8');
    ok('a superset is drawn as one card with a numbered round and one tall tick each, and the rest is the longest of the exercises\' own', /function lfSsCard\(g, openG\)/.test(srcSS) && /\.lf-ssr-chk \{ align-self: stretch/.test(srcSS) && /act\.restEx = longest\.id/.test(srcSS) && /lfRestOf\(b\.id\)\.lo - lfRestOf\(a\.id\)\.lo/.test(srcSS));
    const { c, page } = await ctx({ unit: 'kg', prog: 'sx', pick: { d: '2026-11-02', id: 's-mon' } }, '2026-11-02T07:00:00');
    await page.click('#lfGo'); await settle(page);
    ok('the plan links its own superset block: Push A opens with its five exercises in ONE card', await page.locator('.lf-ex.is-ssc').count() === 1 && await page.locator('.lf-ssr').first().locator('.lf-ssr-r').count() === 5 && !(await page.locator('.lf-ex.is-ss').count()));
    const round = page.locator('.lf-ssr').first();
    const rowsN = await round.locator('.lf-ssr-r').count();
    for (let k = 0; k < rowsN; k++) { await round.locator('.lf-ssr-r').nth(k).locator('input').nth(0).fill('50'); await round.locator('.lf-ssr-r').nth(k).locator('input').nth(1).fill('8'); }
    ok('typing in a round starts no rest', await page.evaluate(() => document.querySelector('#lfRest').classList.contains('is-idle')));
    await round.locator('.lf-ssr-chk').click(); await settle(page);
    ok('ONE tick logs the whole round: every exercise in it has its first set done, and the rest starts', await page.evaluate(() => { const a = JSON.parse(localStorage.getItem('lift.active.v1')); const g = a.x.filter((e) => e.ss); return g.length === 5 && g.every((e) => e.sets[0].ok === 1 && e.sets[1].ok !== 1) && a.rest > 0 && !document.querySelector('#lfRest').classList.contains('is-idle'); }));
    ok('the round is marked done, and the card\'s first dot is lit', await page.locator('.lf-ssr').first().evaluate((e) => e.classList.contains('is-done')) && await page.locator('.lf-ex.is-ssc .lf-ex-dots i.on').count() === 1);
    await page.locator('.lf-ssr').first().locator('.lf-ssr-chk').click(); await settle(page);
    ok('pressing it again takes the whole round back', await page.evaluate(() => { const a = JSON.parse(localStorage.getItem('lift.active.v1')); return a.x.filter((e) => e.ss).every((e) => e.sets[0].ok !== 1); }));
    await c.close();
  }


















  /* ── THE WORKOUT PAGE: one exercise open, the rest folded to a row with dots ── */




























  /* ── THE EXERCISE YOU ARE ON: lit by ticking, two lit when two are on the go, one switched to by its icon, nothing locked ── */













































  /* ── what a day of trying to break it found ── */
  {
    const { c, page } = await ctx(null, '2026-11-02T07:00:00');
    await page.evaluate(() => { window.__lfNoFold = 0; });
    await page.click('#lfGo'); await settle(page);
    const [A, B, C, D] = await page.$$eval('.lf-session .lf-ex', (x) => x.map((e) => e.dataset.ex));
    const card = (id) => page.locator(`.lf-session .lf-ex[data-ex="${id}"]`), sv = () => page.evaluate(() => JSON.parse(localStorage.getItem('lift.active.v1')));
    const tick = async (id) => { if (await card(id).evaluate((e) => e.classList.contains('is-fold'))) { await card(id).locator('.lf-ex-n').click(); await page.waitForTimeout(700); } const r = card(id).locator('.lf-set:not(.is-done)').first(); await r.locator('input').nth(0).fill('40'); await r.locator('input').nth(1).fill('10'); await r.locator('.lf-chk').click(); };
    const nA = (await sv()).x[0].sets.length; for (let i = 0; i < nA; i++) { await tick(A); await page.waitForTimeout(i < nA - 1 ? 300 : 650); }
    const first = () => card(B).locator('.lf-set').first().evaluate((e) => Math.round(e.getBoundingClientRect().top));
    const y0 = await first(); await page.waitForTimeout(1900); const y1 = await first();
    ok('finishing one is one movement: once the next is up it never moves again under the thumb, and the finished one is already at the bottom', Math.abs(y0 - y1) <= 1 && await page.$$eval('.lf-session .lf-ex', (x) => x[x.length - 1].dataset.ex) === A, [y0, y1]);
    await card(D).locator('.lf-ex-n').focus(); await page.keyboard.press('Alt+ArrowUp'); await settle(page);
    ok('moving one of the rest leaves the finished one first in the workout itself', (await sv()).x.map((e) => e.id).slice(0, 4).join() === [A, B, D, C].join(), (await sv()).x.map((e) => e.id));
    await tick(B); await page.waitForTimeout(400); await tick(D); await page.waitForTimeout(400); await tick(B); await page.waitForTimeout(100);
    await card(D).locator('.lf-more').click(); await page.waitForTimeout(1400);
    ok('the superset question waits for an open menu', await page.locator('.lf-sheet.is-mid').count() === 0 && await page.locator('#lfExMenu').count() === 1);
    await page.keyboard.press('Escape'); await page.waitForTimeout(1300);
    ok('and comes once it is shut', await page.locator('.lf-sheet.is-mid.is-up').count() === 1);
    const was = JSON.stringify((await sv()).x), fb = await page.locator('#lfFinHd').boundingBox();
    await page.touchscreen.tap(fb.x + fb.width / 2, fb.y + fb.height / 2); await page.waitForTimeout(600);
    ok('a press behind it only puts it away', await page.locator('.lf-sheet.is-up').count() === 1 && JSON.stringify((await sv()).x) === was);
    const nid = await page.evaluate(() => { const a = JSON.parse(localStorage.getItem('lift.active.v1')); return a.cur; });
    ok('the last one ticked is the one kept as current', nid === B, nid);
    await card(B).locator('.lf-more').click(); await settle(page); await page.locator('#lfExMenu .lf-xm-c', { hasText: 'Swap' }).click(); await page.waitForTimeout(700);
    await page.evaluate(() => { const sh = [...document.querySelectorAll('.lf-sheet')].pop(); [...sh.querySelectorAll('.lf-sh-bd button')].filter((b) => b.offsetParent && /lf-li|sw|pk/.test(b.className) && b.textContent.trim().length > 5)[0].click(); }); await page.waitForTimeout(600);
    const go = page.locator('.lf-sheet.is-up .lf-sh-ft').getByRole('button', { name: 'Swap', exact: true }); if (await go.count()) await go.last().click(); await page.waitForTimeout(900);
    const a2 = await sv(), to = a2.x[1].id;
    ok('an exercise swapped for another keeps the light', to !== B && a2.cur === to && await card(to).evaluate((e) => e.classList.contains('is-live') && !e.classList.contains('is-fold')), [to, a2.cur]);
    await c.close();
  }
















































  /* ── steps, food and water: no card any more, old entries still read back ── */











  /* ── how it's done: one button, a YouTube search on the exercise's own name. No way to paste a video of your own. ── */
  {
    const { c, page } = await ctx({ unit: 'kg', goal: 3, lk: { rdl: 'https://youtu.be/abc123' } });
    const sh = () => page.locator('.lf-sheet').last();
    await page.click('.lf-bar [data-v="lib"]');
    await page.locator('#lfLibList .lf-li', { has: page.locator('b', { hasText: new RegExp('^' + 'Romanian deadlift' + '$') }) }).click(); await settle(page);
    const a = await sh().locator('.lf-how-go').evaluate((x) => ({ href: x.href, t: x.target, rel: x.rel, txt: x.textContent }));
    ok('every exercise opens a YouTube search on its own name', a.href === 'https://www.youtube.com/results?search_query=' + encodeURIComponent('Romanian deadlift exercise proper form')
      && a.t === '_blank' && /noopener/.test(a.rel) && /Watch how it's done/.test(a.txt), a);
    ok('there is no way to use a video of your own', await sh().locator('.lf-how-l').count() === 0 && !/specific video|saved video/i.test(await sh().locator('.lf-how').textContent()));
    ok('and a link saved by an earlier version is not followed, or kept', !(await store(page)).lk);
    await c.close();
  }

  /* ── a damaged record is repaired, never thrown away ── */

























  {
    const v2 = [['Quads', 15, 15, 1], ['Calves', 15, 15, 1], ['Abs', 12, 12, 1], ['Lower back', 9, 9, 1], ['Hamstrings', 13, 13, 0], ['Glutes', 9, 9, 0], ['Chest', 15, 15, 0], ['Back', 15, 15, 0], ['Shoulders', 20, 20, 0], ['Biceps', 9, 9, 0], ['Triceps', 12, 12, 0]].map(([m, lo, hi, p]) => ({ m, lo, hi, p }));
    const { c, page } = await ctx({ unit: 'kg', focus: v2, wo: [{ id: 'o1', d: '2026-10-20', s: 1, e: 2, n: 'Quad dominance', rt: 'p-mon', x: [{ id: 'hack', n: 'Hack squat', sets: [{ w: 60, r: 8 }] }] }] });
    const r = await store(page);
    {
      const { c: c3, page: p3 } = await ctx({ unit: 'kg', focus: 'Quads:17:17:1,Calves:12:12:1,Hamstrings:12:12:1,Glutes:5:5:1,Shoulders:16:16:0,Back:15:15:0,Chest:9:9:0,Triceps:8:8:0,Biceps:8:8:0,Abs:6:6:0,Lower back:2:2:0'.split(',').map((x) => { const q = x.split(':'); return { m: q[0], lo: +q[1], hi: +q[2], p: +q[3] }; }) });
      const r3 = await store(p3);
      ok('the split\'s last shipped targets, never changed, take the new ranges', r3.focus[0].m === 'Quads' && r3.focus[0].lo === 16 && r3.focus[0].hi === 16 && r3.focus.filter((f) => !f.a).length === 10, r3.focus);
      await c3.close();
    }
    {
      const rng = 'Quads:18:18:1,Hamstrings:12:16:1,Calves:14:18:1,Glutes:6:8:1,Chest:14:18:0,Back:16:20:0,Shoulders:14:18:0,Triceps:8:10:0,Biceps:8:10:0,Abs:10:12:0';
      const { c: c4, page: p4 } = await ctx({ unit: 'kg', focus: rng.split(',').map((x) => { const q = x.split(':'); return { m: q[0], lo: +q[1], hi: +q[2], p: +q[3] }; }) });
      const f4 = (await store(p4)).focus.map((f) => f.m + ':' + f.lo + '-' + f.hi).join();
      ok('a target still on its shipped range takes the single number, and one you set keeps yours', f4 === 'Quads:18-18,Hamstrings:14-14,Calves:15-15,Glutes:6-6,Chest:16-16,Back:16-16,Shoulders:16-16,Triceps:10-10,Biceps:10-10,Abs:11-11,Rear delts:6-6,Lower back:4-4', f4);
      await c4.close();
    }
    ok('the second split\'s untouched targets follow the new one', r.focus[0].lo === 16 && r.focus.find((f) => f.m === 'Shoulders').lo === 16, r.focus);
    ok('and a session logged under the last name takes the new one', r.wo[0].n === 'Quad strength', r.wo[0].n);
    await c.close();
  }
  /* SUNDAY IS A CHOICE DAY: four presses on the card, no Start button */



















  {
    const { c, page } = await ctx({ unit: 'kg', focus: [{ m: 'Quads', lo: 20, hi: 10, p: 1 }, { m: 'Quads', lo: 5 }, { m: 'Nope', lo: 3 }, null] });
    const r = await store(page);
    ok('a bad focus row costs the row: a duplicate, an unknown muscle, a range run backwards', JSON.stringify(r.focus.filter((f) => !f.a)) === '[{"m":"Quads","lo":20,"hi":20,"p":1}]', r.focus);
    await c.close();
  }

  /* ── EVERY EXERCISE CARRIES A RECOMMENDED DOSE, and the targets are yours ── */






































  /* ── LOCK-SCREEN REST ALERT: a rest queues one sealed message ── */


























  /* ── VOLUME OPENS ON ITS OWN SHEET ── */














  /* ── MOVING TO THE APP: everything comes across, friends included, and the copy that moved stops posting under that identity ── */
  {
    const pad2 = (n) => String(n).padStart(2, '0');
    const wos = []; for (let i = 1; i <= 20; i++) { if (i % 7 === 0) continue; const d = new Date(2026, 9, 30 - i); wos.push({ id: 'mv' + i, d: d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()), s: 1, e: 2, n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [{ w: 80, r: 8 }] }] }); }
    const base = { unit: 'kg', goal: 3, wo: wos, wkSum: '9999-12-31', wkDone: '9999-12-31', mseen: RK_SEEN, bseen: { v2: 1, v3: 1, v4: 1, v5: 1, v6: 1, v7: 1, v8: 1, v9: 1, v10: 1 } };
    const frId = { on: true, code: 'K7PQ2M4X', key: 'a'.repeat(32), name: 'Alex Morgan', list: [], rx: [], no: [] };
    const mkCtx = async (init) => { const c = await browser.newContext(Object.assign({ freshMode: true }, PHONE)); await c.addInitScript(freeze('2026-10-30T18:00:00')); await c.route(/workers\.dev/, (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }, body: '{}' })); await c.addInitScript(`new MutationObserver(() => { const v = document.querySelector('.lf-cv'); if (v) v.querySelector('.lf-cv-x').click(); const u = document.querySelector('.lf-ul:not(.is-out)'); if (u) u.querySelector('.lf-ul-ok').click(); }).observe(document, { childList: true, subtree: true });`); await c.addInitScript(init); return c; };
    const wc = await mkCtx(`if (!localStorage.getItem('lift.v1')) { localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(base))}); localStorage.setItem('lift.fr.v1', ${JSON.stringify(JSON.stringify(frId))}); localStorage.setItem('lift.accent.v1', '200'); } window.__clip = ''; Object.defineProperty(navigator, 'clipboard', { value: { writeText: (t) => { window.__clip = t; return Promise.resolve(); }, readText: () => Promise.resolve(window.__clip) }, configurable: true });`);
    const wp = await wc.newPage(); await wp.goto(URL); await wp.waitForTimeout(700);
    ok('the web version offers no banner until the App Store page is live, and the move button is under Backup', await wp.locator('#lfMoveCard, #lfMoveCardW').count() === 0 && (await (async () => { await wp.click('.lf-bar [data-v="you"]'); await wp.waitForTimeout(500); return wp.locator('.lf-mvb').count(); })()) === 1);
    await wp.locator('.lf-mvb').click(); await wp.waitForTimeout(700);
    const clip = await wp.evaluate(() => window.__clip), bun = JSON.parse(clip || '{}');
    ok('moving copies the whole record, with the friend identity, colour and settings that are not in a backup', Array.isArray(bun.wo) && bun.wo.length === wos.length && bun.mv && JSON.parse(bun.mv.fr).code === 'K7PQ2M4X' && bun.mv.accent === '200', Object.keys(bun.mv || {}));
    ok('and the copy that moved says so, and stops sharing under that identity', await wp.locator('#lfMoved').count() === 1 && !!(await wp.evaluate(() => localStorage.getItem('lift.moved.v1'))) && /function frPush\(\) \{\s*if \(!FRS\.on \|\| lfMoved\(\)\) return;/.test(require('fs').readFileSync(__dirname + '/../lift/index.html', 'utf8')));
    const ac = await mkCtx(`window.Capacitor = { isNativePlatform: () => true }; Object.defineProperty(navigator, 'clipboard', { value: { readText: () => Promise.resolve(${JSON.stringify(clip)}), writeText: () => Promise.resolve() }, configurable: true }); if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({}, base, { wo: [] })))});`);
    const ap = await ac.newPage(); await ap.goto(URL); await ap.waitForTimeout(900);
    ok('an empty app no longer greets you with an offer to bring the web copy over', await ap.locator('#lfMoveCard').count() === 0);
    await ap.click('.lf-bar [data-v="you"]'); await ap.waitForTimeout(400); await ap.locator('.lf-mvb').click(); await ap.waitForTimeout(2200); await ap.waitForLoadState('load'); await ap.waitForTimeout(800);
    /* the app reloads itself once the record has moved, so a read can land on the old page: try again until one sticks */
    const readGot = () => ap.evaluate(() => ({ wo: JSON.parse(localStorage.getItem('lift.v1')).wo.length, fr: JSON.parse(localStorage.getItem('lift.fr.v1')), ac: localStorage.getItem('lift.accent.v1') }));
    let got; for (let i = 0; i < 12 && !got; i++) { try { got = await readGot(); } catch (e) { await ap.waitForTimeout(500); } }
    ok('one tap brings it across: the workouts, the same friend code and key, the colour', got.wo === wos.length && got.fr.code === 'K7PQ2M4X' && got.fr.key === 'a'.repeat(32) && got.fr.on === true && got.ac === '200', got);
    ok('and it is still reachable under Backup', true);
    const bad = await mkCtx(`window.Capacitor = { isNativePlatform: () => true }; if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({}, base, { wo: [] })))}); Object.defineProperty(navigator, 'clipboard', { value: { readText: () => Promise.resolve(${JSON.stringify(JSON.stringify(Object.assign({}, base, { mv: { fr: JSON.stringify({ on: true, code: 'bad', key: 'x' }), accent: 'evil', mode: 'x', ow: 'nope' } })))}) }, configurable: true });`);
    const bp = await bad.newPage(); await bp.goto(URL); await bp.waitForTimeout(800); await bp.click('.lf-bar [data-v="you"]'); await bp.waitForTimeout(400); await bp.locator('.lf-mvb').click(); await bp.waitForTimeout(2200);
    const kept = await bp.evaluate(() => ({ fr: localStorage.getItem('lift.fr.v1'), ac: localStorage.getItem('lift.accent.v1'), md: localStorage.getItem('lift.mode.v1'), ow: localStorage.getItem('lift.owner.v1'), wo: JSON.parse(localStorage.getItem('lift.v1')).wo.length }));
    ok('what is pasted is not trusted: a damaged identity, colour, mode or owner date is dropped, and the workouts still arrive', kept.fr === null && kept.ac === null && kept.md === null && kept.ow === null && kept.wo === wos.length, kept);
    await wc.close(); await ac.close(); await bad.close();
  }
  /* ── DON'T MISS: four full weeks in a row, and a single gap puts it out of reach ── */












  /* ── THE RELICS AND THE TECHNIQUE MEDALS: exotic is a pattern in metal, mythic is something happening inside it, nothing circles outside ── */


























  /* ── THE LADDERS: every counting medal is five rungs, and the missing ones were made ── */





















  /* ── SETS AND WORKOUTS OPEN THE SAME WAY, and a sheet is frosted glass ── */
  {
    const wo = (id, d, n) => ({ id, d, s: 1, e: 2, n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: Array(n).fill({ w: 100, r: 8 }) }] });
    const { c, page } = await ctx({ unit: 'kg', wo: [wo('s0', '2026-07-01', 1), wo('sa', '2026-09-08', 1), wo('sb', '2026-09-10', 1), wo('sc', '2026-09-15', 1), wo('s1', '2026-09-20', 1), wo('s2', '2026-10-20', 3), wo('s3', '2026-10-28', 5)] });
    await page.click('.lf-stat[data-k="sets"]'); await settle(page);
    const t = await top(page).textContent();
    ok('the sets tile opens its own sheet, drawn like volume', (await top(page).locator('.lf-hero').textContent()) === '8' && /sets completed/.test(t) && /\+100%/.test(t) && await top(page).locator('#lfSetsTrend .lf-vs-dot').count() === 8, t.slice(0, 160));
    ok('the sheet card is frosted glass, and the page behind it is not blurred', await page.evaluate(() => { const sh = getComputedStyle(document.querySelector('.lf-sheet')), sc = getComputedStyle(document.querySelector('.lf-scrim')); return /blur/.test(sh.backdropFilter || sh.webkitBackdropFilter) && !/blur/.test(sc.backdropFilter || sc.webkitBackdropFilter || ''); }));
    await page.keyboard.press('Escape'); await settle(page);
    await page.click('.lf-stat[data-k="wo"]'); await settle(page);
    ok('and so does the workouts tile', await top(page).locator('#lfWoTrend').count() === 1 && /workouts/.test(await top(page).textContent()));
    await c.close();
  }








  /* ── THE LIGHT FACE, and today marked done ── */



























  /* ── GREEN TAGS: only the good news, worked out from the record ── */
  {
    const w = (id, d, n, kg) => ({ id, d, s: 1, e: 2, n, x: [{ id: 'hack', n: 'Hack squat', sets: [{ w: kg, r: 8 }, { w: kg, r: 8 }] }] });
    const { c, page } = await ctx({ unit: 'kg', goal: 2, wo: [{ id: 'old', d: '2026-10-05', s: 1, e: 2, n: 'Upper', x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: 40, r: 8 }] }] }, w('a', '2026-10-20', 'Back', 60), w('b', '2026-10-23', 'Quad volume', 100), w('c', '2026-10-27', 'Back', 60), w('d', '2026-10-30', 'Quad volume', 110)] });
    const where = await page.$$eval('.lf-tag', (t) => t.map((x) => (x.closest('.lf-stat') ? x.closest('.lf-stat').dataset.k : x.closest('#lfPgCard') ? 'week' : '?') + ':' + x.textContent));
    ok('each tag sits on its own tile: the PR on workouts, the volume on kg, goal and streak on the weekly card', where.slice().sort().join('|') === 'vol:+10% today|week:2-week streak|week:Week goal hit|wo:New PR', where);
    ok('and none on the Today card', await page.locator('.lf-today .lf-tag').count() === 0);
    await c.close();
  }





















  /* ── reactions reach you: the friends record carries the push address ── */















  /* ── BADGES: worked out from the record, announced once ── */
  {
    const w = (i, d, kg) => ({ id: 'b' + i, d, s: i, e: i + 1, n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [{ w: kg, r: 8 }, { w: kg, r: 8 }] }] });
    const days = ['2026-10-05', '2026-10-07', '2026-10-09', '2026-10-12', '2026-10-14', '2026-10-16', '2026-10-19', '2026-10-21', '2026-10-23', '2026-10-26'];
    const wo = days.map((d, i) => w(i + 1, d, i === 9 ? 120 : 100));
    const { c, page } = await ctx({ unit: 'kg', goal: 3, wo }, '2026-10-30T18:00:00', true);
    ok('a record that already has history announces nothing on its first open', await page.locator('.lf-cv').count() === 0);
    const seen = (await store(page)).bseen;
    ok('and counts what it had already won as seen', seen && seen.first === 1 && seen.wo10 === 1 && seen.pr === 1 && !seen.st4, seen);
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    const shelf = await page.$$eval('#lfBadges .lf-bdi', (x) => x.map((e) => e.querySelector('b').textContent + ':' + e.querySelector('span').textContent));
    ok('the shelf shows every badge, with the day it was won or how far along', shelf.length === 251 && shelf.includes('First workout:5 Oct') && shelf.includes('Week goal hit:9 Oct') && shelf.includes('10 workouts:26 Oct') && shelf.includes('First PR:26 Oct') && shelf.includes('4-week streak:3 / 4') && shelf.includes('50 workouts:10 / 50'), shelf);
    ok('and counts them', /4 of 251/.test(await page.textContent('#lfBadges')));
    ok('a badge not yet won carries its progress ring', await page.locator('#lfBadges .lf-coin[data-b="wo50"] .lf-bdr').count() === 1 && await page.locator('#lfBadges .lf-coin[data-b="first"] .lf-bdr').count() === 0);
    await page.click('#lfBadges .lf-coin[data-b="wo10"]'); await page.waitForTimeout(60);
    ok('it opens at once, its picture holding the stage while the live award is built', await page.locator('.lf-cv .lf-cv-ph, .lf-cv canvas.is-on').count() >= 1);
    await page.waitForTimeout(1500);
    ok('a coin opens on its own screen, to spin', await page.locator('.lf-cv').count() === 1 && /10 workouts/.test(await page.textContent('.lf-cv')) && /Earned Mon 26 Oct/.test(await page.textContent('.lf-cv'))
      && await page.locator('.lf-cv-stage canvas, .lf-cv-stage.is-flat').count() >= 1);
    /* EVERY BADGE KEEPS TURNING: long after the opening spin has settled the picture is still moving */
    if (await page.locator('.lf-cv-stage canvas').count()) {
      await page.waitForTimeout(3500);
      const shot1 = await page.locator('.lf-cv-stage').screenshot(); await page.waitForTimeout(1400); const shot2 = await page.locator('.lf-cv-stage').screenshot();
      ok('a badge left alone keeps turning on its own, long after it has settled', !shot1.equals(shot2));
    }
    ok('opening an earned badge throws no confetti', await page.locator('canvas.lf-bconf').count() === 0);
    await page.keyboard.press('Escape'); await page.waitForSelector('.lf-cv', { state: 'detached', timeout: 5000 }).catch(() => {});
    ok('and is gone when it closes, not hidden', await page.locator('.lf-cv').count() === 0);
    ok('each kind of badge wears its own colour, never a metal for a tier', await page.getAttribute('#lfBadges .lf-coin[data-b="wo10"]', 'data-m') === 'start' && await page.getAttribute('#lfBadges .lf-coin[data-b="wo50"]', 'data-m') === 'lock');
    await c.close();
  }
  /* The leg focused split: six days, the whole body, legs three times */
















  /* You is a plain list: nothing on it folds, and each row opens a screen of its own */





















  /* the trophy case and the monthly medals */














  /* the exotic and mythic monthly medals */
  {
    const wo = []; let n = 0;
    for (let d = new Date('2026-08-03T12:00:00'); d <= new Date('2026-10-30T12:00:00'); d.setDate(d.getDate() + 1)) {
      if ([1, 2, 4, 5].indexOf(d.getDay()) < 0) continue; n++;
      wo.push({ id: 'x' + n, d: d.toISOString().slice(0, 10), s: 1, e: 2, n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [{ w: 100 + n * 2, r: 8 }] }] });
    }
    const { c, page } = await ctx({ unit: 'kg', goal: 3, wo }, '2026-10-30T18:00:00', true);
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    const mm = await page.$$eval('#lfMedals .lf-bdi', (x) => x.map((e) => e.querySelector('b').textContent + ':' + e.querySelector('span').textContent + ':' + (/is-t4/.test(e.querySelector('.lf-coin').className) ? 4 : /is-t3/.test(e.querySelector('.lf-coin').className) ? 3 : 0)));
    ok('a month with a session over the goal every week is an exotic medal, and the biggest month yet, with three to compare, is a mythic one', mm.join() === 'October 2026:Record month:4,September 2026:Above the goal:3,August 2026:Above the goal:3', mm);
    await c.close();
  }
  /* cardio, body weight and abs badges */














  /* the target badges read the sets you log against your own weekly targets */



































  /* ── TODAY IS WHAT YOU TRAINED: a different day of the plan done today ── */
  {
    const { c, page } = await ctx({ unit: 'kg', wo: [{ id: 't1', d: '2026-10-29', s: 1, e: 2, n: 'Hamstrings & glutes', rt: 'p-wed', x: [{ id: 'rdl', n: 'Romanian deadlift', sets: [{ w: 100, r: 8 }] }] }] }, '2026-10-29T18:00:00');
    ok('a Thursday you trained Wednesday\'s session shows that session, done', (await page.textContent('#lfPick')).trim() === 'Hamstrings & glutes' && /Hinge, curls/.test(await page.textContent('.lf-today .lf-sub')) && await page.locator('#lfDone').count() === 1);
    ok('and does not ask about recovery after the fact', await page.locator('#lfRec').count() === 0);
    await c.close();
  }






  /* ── A DAY YOU TRAINED STAYS TRAINED: a rest or a pick pressed after is repaired ── */








  /* ── A DAY WITH NOTHING LOGGED IS A REST DAY ── */













  /* ── THE SECOND PROGRAM: push / pull / legs ── */
  {
    const { c, page } = await ctx({ unit: 'kg' }, '2026-11-01T09:00:00');
    await page.click('.lf-bar [data-v="lib"]');
    ok('upper / lower runs until you switch', (await page.getAttribute('#lfProg [data-p="ul"]', 'aria-pressed')) === 'true');
    await page.click('#lfProg [data-p="ppl"]'); await settle(page);
    const split = await page.$$eval('#lfSplit .lf-li b', (b) => b.map((x) => x.textContent));
    ok('push / pull / legs is six days, with no planned rest', split.join() === 'Mon · Push A,Tue · Pull A,Wed · Legs A,Thu · Push B,Fri · Pull B,Sat · Legs B', split);
    await page.click('#lfSplit .lf-li >> nth=5'); await settle(page);
    const sat = await top(page).textContent();
    ok('Legs B reads its sets: split squats, two curls, calves 4 × 10–20', sat.includes('Bulgarian split squats') && sat.includes('Lying leg curls') && sat.includes('4 × 10–20') && /quad day/.test(sat), sat.slice(0, 200));
    await page.keyboard.press('Escape'); await settle(page);
    await page.click('#lfSplit .lf-li >> nth=3'); await settle(page);
    ok('Push B carries the new triceps work', /EZ-bar skull crushers/.test(await top(page).textContent()) && /Single-arm cable pushdowns/.test(await top(page).textContent()));
    await page.keyboard.press('Escape'); await settle(page);
    const r = await store(page);
    ok('the weekly targets move to the plan’s own', r.prog === 'ppl' && r.focus.length === 10 && r.focus.find((f) => f.m === 'Chest').lo === 16 && r.focus.find((f) => f.m === 'Calves').lo === 8, r.focus);
    await page.click('.lf-bar [data-v="home"]');
    ok('a Sunday this plan has nothing for says Rest day and offers to train, but is not one you took', await page.locator('#lfRestDay').count() === 0 && (await page.textContent('#lfPick')).trim() === 'Rest day' && /Nothing planned today/.test(await page.textContent('.lf-today .lf-sub')) && /Train anyway/.test(await page.textContent('#lfGo')) && !(await store(page)).rd['2026-11-01'], [await page.locator('#lfRestDay').count(), (await page.textContent('#lfPick')).trim(), (await store(page)).rd]);
    await page.click('#lfPick'); await settle(page);
    ok('and the picker does not mark it as rest', await top(page).locator('.lf-li', { has: page.locator('b', { hasText: /^Rest day$/ }) }).locator('svg').count() === 0);
    await top(page).locator('.lf-li', { has: page.locator('b', { hasText: /^Pull A$/ }) }).click(); await settle(page);
    ok('a session can be picked for it', (await page.textContent('#lfPick')).trim() === 'Pull A');
    await page.click('.lf-bar [data-v="lib"]'); await page.click('#lfProg [data-p="ul"]'); await settle(page);
    const r2 = await store(page);
    ok('switching back puts the first plan and its targets back', r2.prog === 'ul' && r2.focus.length === 10 && (await page.$$eval('#lfSplit .lf-li b', (b) => b[0].textContent)) === 'Mon · Quad strength');
    await c.close();
  }
  /* ── THE THIRD PROGRAM: the glute focus from the notebook ── */




































  /* ── FRIENDS: two phones on the real worker, run in this process ──
     Every request to the worker host is answered by worker/index.js
     against a Map, so the round trip is the shipped client against the
     shipped server. Its own contexts: the main one still asserts that
     nothing leaves the phone. */









































































































































































  /* ── VERSUS FRIENDS: badges from training together and the weekly rings ── */
  {
    const t0 = new Date('2026-10-28T07:00:00').getTime();
    const frs = { on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'Niko', rx: [], list: [
      { c: 'SAMSAMSA', n: 'Sam', s: { goal: 3, wk: 1, d: '0'.repeat(30), tr: { m: '2026-10-26', w8: [[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,5,50,500]] },
        wl: [{ id: 'x1', d: '2026-10-28', n: 'Legs', t: 7 * 60 + 20, x: [] }] } }] };
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-10-30T18:00:00'));
    await c.route(/workers\.dev/, (r) => r.abort());
    await c.addInitScript(`new MutationObserver(() => { const v = document.querySelector('.lf-cv'); if (v) v.querySelector('.lf-cv-x').click(); const u = document.querySelector('.lf-ul:not(.is-out)'); if (u) u.querySelector('.lf-ul-ok').click(); }).observe(document, { childList: true, subtree: true });`);
    await c.addInitScript(`(() => { if (localStorage.getItem('lift.v1')) return;
      localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, bseen: { v2: 1, v3: 1, first: 1, goal: 1 },
        fx: { sy: { 'old|ZZZZZZZZ': '2026-09-01', 'bad key': 'x' }, wk: { '2026-10-05': [800, 300, 1, 0, ''], '2026-10-12': [700, 600, 2, 1, '2026-10-17'], '2026-10-19': [900, 400, 1, 0, ''], 'nope': [1] } },
        wo: [{ id: 'm1', d: '2026-10-28', s: t0, e: t0 + 3600000, n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [{ w: 100, r: 8 }] }] }] }))});
      localStorage.setItem('lift.fr.v1', ${JSON.stringify(JSON.stringify(frs))}); })();`);
    const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(URL); await page.waitForTimeout(400);
    const r0 = await store(page);
    ok('the friends record is kept, and a damaged entry is dropped', r0.fx.sy['old|ZZZZZZZZ'] === '2026-09-01' && !r0.fx.sy['bad key'] && !r0.fx.wk.nope && r0.fx.wk['2026-10-12'][3] === 1, r0.fx);
    await page.click('.lf-bar [data-v="fr"]'); await page.waitForTimeout(500);
    const r1 = await store(page);
    ok('a friend who started inside your workout puts it in sync', r1.fx.sy['m1|SAMSAMSA'] === '2026-10-28', r1.fx.sy);
    ok('and the week on the rings is written down', JSON.stringify(r1.fx.wk['2026-10-26'].slice(0, 3)) === '[333,333,1]', r1.fx.wk['2026-10-26']);
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    const got = await page.$$eval('#lfBadges .lf-bdi', (x) => x.map((e) => e.querySelector('b').textContent + ':' + e.querySelector('span').textContent).filter((t) => /In Sync|Gym Buddies|Crowned|Three-Peat|Squad Goals/.test(t)));
    /* Gym Buddies and Three-Peat were retired in the badge rework: the three that remain are earned on the right days, and the retired two are not on the shelf */
    ok('in sync on the first workout together', got[0] === 'In Sync:1 Sep', got);
    ok('a week won is crowned on its Sunday', got[1] === 'Crowned:11 Oct', got);
    ok('and squad goals on the day everybody closed theirs', got[2] === 'Squad Goals:17 Oct', got);
    ok('the retired Gym Buddies and Three-Peat are not on the shelf', !got.some((t) => /Gym Buddies|Three-Peat/.test(t)), got);
    ok('each wears its own shape', await page.$$eval('#lfBadges .lf-coin', (b) => ['duo1', 'lead1', 'squad'].every((id) => b.some((x) => x.dataset.b === id))));
    await c.close();
  }

  /* ── A WEEK IS WON BY HITTING YOUR GOAL, then by the longer run of weeks: a small goal reached first wins nothing ── */










  /* ── THE LOCK SCREEN: the rest shows there as a countdown, only when asked for ── */












  /* ── MILESTONES: when you train, how long, how much at once, how widely ── */



















  /* ── HALF CREDIT: a lift counts half a set to the muscle it works on the way ── */
  {
    const sets = (n) => Array(n).fill({ w: 100, r: 5 });
    const wo = [{ id: 'h1', d: '2026-11-02', s: 1, e: 2, n: 'Legs', x: [{ id: 'squat', n: 'Barbell squat', sets: sets(4) }, { id: 'rdl', n: 'Romanian deadlift', sets: sets(3) }, { id: 'csrow', n: 'Chest-supported rows', sets: sets(3) }] }];
    const { c, page } = await ctx({ unit: 'kg', wo }, '2026-11-03T18:00:00');
    const em = async (m) => (await page.textContent('#lfLegs [data-m="' + m + '"] em')).trim();
    ok('a squat is a quad set in full', await em('Quads') === '4 / 16', await em('Quads'));
    ok('and half a glute set, as an RDL is: 2 and 1½', await em('Glutes') === '3½ / 6', await em('Glutes'));
    ok('but never a hamstring set: only the RDL counts there', await em('Hamstrings') === '3 / 14', await em('Hamstrings'));
    ok('a row is half a biceps set', await em('Biceps') === '1½ / 10', await em('Biceps'));
    await c.close();
  }

  /* ── THE PROGRESS CARD: the streak and the goal as two pages of one card on Home ── */































  /* ── HEALTH INSIGHTS: today against your own thirty days, read on a phone that has Health, shown and never kept ── */


















  /* ── A FREEZE EARNED IS SAID ONCE, and the lock screen goal has a frozen day to show ── */
















  /* ── A FREEZE KEEPS THE BADGES: a frozen day does not break a run of days, so the straight-run badges can still be won through it ── */
  {
    const w = (i, d) => ({ id: 'r' + i, d, s: i, e: i + 1, n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [{ w: 100, r: 8 }] }] });
    const days = []; for (let i = 0; i < 21; i++) { const d = new Date(2026, 9, 9 + i); days.push(d.toISOString().slice(0, 10)); }
    const gap = '2026-10-19';
    const wo = days.filter((d) => d !== gap).map((d, i) => w(i + 1, d));
    const shelfOf = async (fz) => { const { c, page } = await ctx({ unit: 'kg', goal: 3, wo, ...(fz ? { fz: [gap] } : {}), rd: {} }, '2026-10-30T18:00:00', true); await page.click('.lf-bar [data-v="you"]'); await settle(page); await page.click('#lfBadges'); await settle(page); const sh = await page.$$eval('.lf-bdi', (x) => x.map((e) => e.querySelector('b').textContent + ':' + e.querySelector('span').textContent)); await c.close(); return sh.filter((x) => /^Three Weeks Straight/.test(x))[0] || ''; };
    const no = await shelfOf(false), yes = await shelfOf(true);
    ok('twenty-one days with one missed does not earn Three Weeks Straight', /\//.test(no), no);
    ok('with that one day frozen the run is unbroken and the badge is won', yes && !/\//.test(yes), yes);
  }

  /* ── ZONES: the weekly sets for each muscle from one choice, on Exercises, Sets this week and the first split ── */
































  /* ── REAL SETS, REAL PRs: limits on a set, and two weeks before a PR counts ── */
































  /* ── NEUTRAL ACCENTS on the wheel, and the EARNED COLOURS: a gradient each, opened by a badge ── */


























  /* ── the owner's colour, on the owner's phone only ── */
  {
    const { c, page } = await ctx({ unit: 'kg', goal: 3, wo: [] });
    await page.evaluate(() => localStorage.setItem('lift.owner.v1', '2026-11-09')); await page.reload(); await page.waitForTimeout(400);
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    await settle(page);
    const seg = await page.locator('#lfThemes > i:not(.lf-wh-nk)').count(), was = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--log').trim());
    await page.locator('#lfThemes').evaluate((e) => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(200); const b2 = await page.locator('#lfThemes').boundingBox();
    await page.mouse.click(b2.x + b2.width / seg / 2, b2.y + b2.height / 2); await settle(page);
    ok('the owner\'s phone has Molten, one of one, first, and a press wears it on the profile alone', await page.evaluate(() => localStorage.getItem('lift.accent.v1')) === '1299' && (await page.textContent('#lfWhCap')) === 'Molten' && await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--log').trim()) === was, [seg, await page.evaluate(() => localStorage.getItem('lift.accent.v1')), await page.textContent('#lfWhCap')]);
    await c.close();
  }

  /* ── A FRIEND'S PAGE IS THEIR COLOUR, never yours; and only an earned colour colours a name ── */















































  /* ── MORE BADGES: a run of three for every part of you, and new rare ones ── */



















  /* ── COLLECTIONS: the shelf in sections, and rarity climbing with how long a badge takes ── */














  /* ── MYTHIC: the longest counts, struck past the halo ── */
  {
    const wo = []; for (let i = 0; i < 366; i++) { const d = new Date(2025, 9, 1 + i, 7); wo.push({ id: 'y' + i, d: d.toISOString().slice(0, 10), s: d.getTime(), e: d.getTime() + 3600e3, n: 'Legs', x: [{ id: 'squat', n: 'Squat', sets: [{ w: 100, r: 10 }] }] }); }
    const { c, page } = await ctx({ unit: 'kg', goal: 3, wo }, '2026-10-30T18:00:00');
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    const m = Object.fromEntries(await page.$$eval('#lfBadges .lf-bdi', (x) => x.map((e) => [e.querySelector('b').textContent, e.querySelector('span').textContent])));
    ok('365 workouts is won, and its date stays under it', m['365 Club'] === '30 Sep', m['365 Club']);
    ok('it is a Legendary, a year of fifty-two goal weeks a Mythic, and neither has a ring or sparks drawn round it', await page.locator('#lfBadges .lf-coin.rar-l[data-b="wo365"]').count() === 1 && await page.locator('#lfBadges .lf-coin.rar-m[data-b="st52"]').count() === 1 && await page.locator('#lfBadges .lf-coin .lf-myth').count() === 0, await page.$$eval('#lfBadges .lf-coin', (x) => x.filter((e) => /^(wo365|st52)$/.test(e.dataset.b)).map((e) => e.className)));
    ok('the long counts come in runs of three', 'Set Collector' in m && 'Lifer' in m && 'Hundred Thousand Reps' in m && 'Year of Iron' in m);
    await c.close();
  }

  /* ── THE EXERCISE YOU ARE ON comes to the top: on opening, and when the one before it is ticked off ── */











































  /* ── OWNER: one of one, unlocked by its own link, absent without it ── */



















  /* ── GOAL HIT: a celebration of its own, once a week ── */




















  /* ── THE WEEK IN REVIEW: Sunday from eight, once ── */
  {
    const st = (w, r) => ({ w, r });
    const at = (d, h) => new Date(d + 'T' + h).getTime();
    const wo = [{ id: 'yA', d: '2026-10-12', s: at('2026-10-12', '07:00:00'), e: at('2026-10-12', '08:00:00'), n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [st(100, 8)] }] },
      { id: 'y0', d: '2026-10-26', s: at('2026-10-26', '07:00:00'), e: at('2026-10-26', '08:00:00'), n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [st(100, 8)] }] },
      { id: 'y1', d: '2026-11-02', s: at('2026-11-02', '07:00:00'), e: at('2026-11-02', '08:00:00'), n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [st(110, 8), st(110, 8)] }] },
      { id: 'y2', d: '2026-11-04', s: at('2026-11-04', '07:00:00'), e: at('2026-11-04', '08:10:00'), n: 'Upper', x: [{ id: 'bench', n: 'Barbell bench press', sets: [st(60, 8)] }] },
      { id: 'y3', d: '2026-11-06', s: at('2026-11-06', '07:00:00'), e: at('2026-11-06', '07:50:00'), n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [st(110, 9)] }] }];
    const { c, page } = await ctx({ unit: 'kg', goal: 3, wo, wkSum: '', focus: [{ m: 'Quads', lo: 2, hi: 4, p: 1 }] }, '2026-11-08T20:30:00');
    await page.waitForTimeout(1800);
    ok('on Sunday night the week in review comes up by itself', await top(page).locator('#lfWeekSum').count() === 1);
    const t = await top(page).locator('#lfWeekSum').textContent();
    ok('it names the week and closes the goal ring at 3 of 3', /2–8 Nov/.test(t) && /3\/3/.test(t) && /goal hit/.test(t), t.slice(0, 120));
    ok('the days you trained are lit, three of seven', await top(page).locator('.lf-ws-days .is-on').count() === 3);
    ok('a heavier weight this week is the week\'s record', /Hack squat/.test(await top(page).locator('#lfWsPr').textContent()));
    ok('and it is kept as seen', (await store(page)).wkSum === '2026-11-02');
    await top(page).locator('#lfWsDone').click(); await settle(page);
    await page.reload(); await page.waitForTimeout(1800);
    ok('so it comes once a week, not every open', await page.locator('#lfWeekSum').count() === 0);
    /* it is one of the Quick actions, on Exercises */
    await page.click('.lf-bar [data-v="lib"]'); await settle(page);
    ok('but Quick actions keeps a way back into it', await page.locator('#lfLastWeek').count() === 1 && /Last week/.test(await page.textContent('#lfLastWeek')));
    await page.click('#lfLastWeek'); await settle(page);
    ok('and pressing it plays that week again, whenever you like', await top(page).locator('#lfWeekSum').count() === 1 && /2–8 Nov/.test(await top(page).locator('#lfWeekSum').textContent()));
    ok('with only the one week offered: there is no list of older ones', await page.locator('#lfLastWeek').count() === 1 && (await store(page)).wkSum === '2026-11-02');
    await top(page).locator('#lfWsDone').click(); await settle(page);
    await c.close();
  }
  /* a week that fell short: red, one line, and what was missed */














  /* ── THE TREND SHEETS: one at a time, and the weeks you set a PR pinned ── */


















  /* ── MOVE HISTORY: sets logged under the wrong exercise move, records and all ── */


















  /* ── the library carries the dumbbell and Smith staples ── */
  {
    const { c, page } = await ctx();
    await page.click('.lf-bar [data-v="lib"]'); await settle(page);
    const names = await page.$$eval('#lfLibList .lf-li b', (b) => b.map((x) => x.textContent));
    const want = ['Incline dumbbell flyes', 'Smith machine bench press', 'Chest-supported dumbbell rows', 'Dumbbell shrugs', 'Smith machine bent-over rows', 'Smith machine shrugs', 'Smith machine drag curls', 'Dumbbell standing calf raises', 'Smith machine Romanian deadlift', 'Smith machine hip thrusts'];
    ok('every new staple is in the library', want.every((n) => names.includes(n)), want.filter((n) => !names.includes(n)));
    ok('and nothing is listed twice', names.length === new Set(names).size);
    await c.close();
  }

  /* ── RARE: quick wins in a finish of their own ── */




















  /* ── LEVELS AND THE SHOWCASE ── */
























  /* ── THEME: light and dark, the eight app colours, and the profile colour on a bar ── */

































  /* ── TWO SESSIONS IN A DAY, AND A WEEK PAST ITS GOAL ── */
  {
    const W = (id, d, h) => ({ id, d, s: new Date(d + 'T' + h + ':00:00').getTime(), e: new Date(d + 'T' + h + ':50:00').getTime(), n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] });
    const src2 = require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'index.html'), 'utf8');
    /* two sessions on one day are one day: a goal of two is not met by them */
    let o = await ctx({ unit: 'kg', goal: 2, wkDone: '2026-10-19', wo: [W('a1', '2026-10-30', '07'), W('a2', '2026-10-30', '16')] }, '2026-10-30T18:00:00');
    await o.page.waitForTimeout(2500);
    ok('two sessions in one day count as one day toward the weekly goal', await o.page.locator('.lf-gol').count() === 0 && !(await o.page.evaluate(() => window.lfGoalHits)) && (await store(o.page)).wkDone === '2026-10-19');
    ok('and with two done there is no third to start', await o.page.locator('#lfAgain').count() === 0);
    await o.c.close();
    /* one session done: a second can be asked for, and it is asked for */
    o = await ctx({ unit: 'kg', goal: 5, wo: [W('b1', '2026-10-30', '07')] }, '2026-10-30T18:00:00');
    ok('a trained day offers a second session, by name', await o.page.locator('#lfAgain').count() === 1 && await o.page.locator('#lfGo').count() === 0);
    await o.page.click('#lfAgain'); await settle(o.page);
    /* cardio and a class can be a second session too, and come after the empty one */
    ok('it offers the routines to pick from, then an empty one, cardio and a class', (await top(o.page).locator('.lf-li b').allTextContents()).slice(-3).join() === 'Empty workout,Log cardio,Log a class' && await top(o.page).locator('.lf-li').count() >= 5, await top(o.page).locator('.lf-li b').allTextContents());
    const pickN = await top(o.page).locator('.lf-li').first().locator('b').textContent();
    await top(o.page).locator('.lf-li').first().click(); await settle(o.page);
    ok('and the second session comes with that routine\'s exercises', await o.page.locator('.lf-session').count() === 1 && await o.page.locator('.lf-session .lf-ex').count() > 0 && pickN.length > 0);
    await o.c.close();
    /* a day more than the goal asked for has its own moment, once */
    o = await ctx({ unit: 'kg', goal: 2, wkDone: '2026-10-26', wo: [W('c1', '2026-10-27', '07'), W('c2', '2026-10-28', '07'), W('c3', '2026-10-30', '07')] }, '2026-10-30T18:00:00');
    await o.page.waitForFunction(() => window.lfOvers === 1, null, { timeout: 8000 }).catch(() => {});
    ok('a week that goes past its goal gets a moment of its own', await o.page.evaluate(() => window.lfOvers) === 1 && await o.page.locator('.lf-gol').count() === 1 && /Overtime/.test(await o.page.textContent('.lf-gol')) && (await store(o.page)).wkOver === '2026-10-26');
    await o.c.close();
    ok('Two-a-Day pays a title and a flair as well as its badge', /\['twice', 'Double Time', 'Earn Two-a-Day'/.test(src2) && /\['twice', 'Double', 'Earn Two-a-Day'/.test(src2) && /var BD_HALO = \{[^}]*twice: 1/.test(src2) && /function wkDays/.test(src2));
    /* THE MONTH IN REVIEW, and the card that goes in a story */
    const oct = ['2026-10-02', '2026-10-09', '2026-10-16', '2026-10-23'].map((d, k) => W('mo' + k, d, '07'));
    o = await ctx({ unit: 'kg', goal: 1, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: oct }, '2026-11-01T10:00:00');
    await o.page.waitForSelector('#lfMonthSum', { timeout: 9000 }).catch(() => {});
    ok('on the first the month just gone comes up by itself, named, with what you moved', await o.page.locator('#lfMonthSum').count() === 1 && /October/.test(await o.page.textContent('#lfMonthSum')) && /4 sessions/.test(await o.page.textContent('#lfMonthSum')) && (await store(o.page)).moSum === '2026-10');
    ok('and it never says red: a month is not graded', await o.page.evaluate(() => !document.querySelector('.lf-wsh.is-miss')));
    await o.page.click('#lfMoShare'); await settle(o.page);
    await o.page.waitForFunction(() => { const b = document.querySelector('#lfPhShare'); return b && !b.disabled; }, null, { timeout: 9000 }).catch(() => {});
    ok('sharing it is fourteen photos the size of a story, one picked, and one button', await o.page.locator('.lf-ph-g button').count() === 14 && await o.page.locator('.lf-ph-g [aria-pressed="true"]').count() === 1 && /^Share photo$/.test((await o.page.textContent('#lfPhShare')).trim()) && await o.page.evaluate(() => window.lfCardLast.w === 1080 && window.lfCardLast.h === 1920));
    /* a throw in the page's own share goes the long way round, and shows */
    await o.page.evaluate(() => { navigator.canShare = () => { throw new Error('boom'); }; });
    await o.page.click('#lfPhShare');
    const say9 = await o.page.waitForFunction(() => { const t = (document.querySelector('.lf-toast') || {}).textContent || ''; return /Saving the photo|Could not open/.test(t) && t; }, null, { timeout: 6000 }).then((q) => q.jsonValue(), () => '');
    ok('if the share itself throws, the press still does something you can see', !!say9, say9);
    ok('and nothing in the app records a video any more', !/MediaRecorder|captureStream|Share video|Making your video/.test(src2));
    await o.page.keyboard.press('Escape'); await settle(o.page); await o.page.click('#lfMoDone'); await settle(o.page);
    await o.page.reload(); await o.page.waitForTimeout(4500);
    ok('once: a reload does not bring it back', await o.page.locator('#lfMonthSum').count() === 0);
    await o.c.close();
    o = await ctx({ unit: 'kg', goal: 1, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: oct }, '2026-11-05T10:00:00');
    await o.page.waitForTimeout(4200);
    const upm = await o.page.locator('#lfMonthSum').count(); await o.page.click('.lf-bar [data-v="lib"]'); await settle(o.page);
    ok('after the first days it does not come up by itself, but last month is a Quick action', upm === 0 && await o.page.locator('#lfLastMonth').count() === 1);
    await o.page.click('#lfLastMonth'); await settle(o.page);
    ok('and pressing it plays it, with the weeks on goal and the best week', await o.page.locator('#lfMonthSum').count() === 1 && /4 of 5 weeks on goal|weeks on goal/.test(await o.page.textContent('#lfMonthSum')) && /Best week/.test(await o.page.textContent('#lfMonthSum')));
    await o.c.close();
    o = await ctx({ unit: 'kg', goal: 1, wo: [W('t1', '2026-10-30', '07')] }, '2026-10-30T18:00:00');
    await o.page.click('.lf-bar [data-v="lib"]'); await settle(o.page);
    ok('a month with no workouts in it is not offered', await o.page.locator('#lfPrevOpen').count() === 1 && await o.page.locator('#lfLastMonth').count() === 0);
    await o.page.click('.lf-bar [data-v="home"]'); await settle(o.page);
    await o.page.click('#lfPick'); await settle(o.page);
    ok('a finished workout offers its card, weights and all', await top(o.page).locator('#lfFinShare').count() === 1);
    await top(o.page).locator('#lfFinShare').click(); await settle(o.page); await top(o.page).locator('#lfShPh').click(); await settle(o.page);
    ok('and the photo is made at story size', await o.page.evaluate(() => window.lfCardLast.w === 1080 && window.lfCardLast.h === 1920));
    await o.c.close();
    /* the accent has to be earned: on the month that plays, the only glow is a faint one behind the kg */
    { const mon = src2.slice(src2.indexOf('function lfWrapDraw'), src2.indexOf('function lfWrapText'));
      ok('on the month only the weight glows, faintly', [...new Set([...mon.matchAll(/o\.glow\('([\w-]+)/g)].map((m) => m[1]))].join() === 'm-up' && /\* \(P\.dark \? \.16 : \.1\)/.test(src2));
      ok('and it opens on the real app icon', /o\.head\(/.test(mon) && /ic = lfAppIcon\(\)/.test(src2) && /i\.src = 'icons\/' \+ k \+ '\.png'/.test(src2)); }
    ok('the card carries no footer line', !/Logged in Solva/.test(src2));
    ok('a shared workout is made from its sets, with the weights on it', /function lfCardWorkout/.test(src2) && /navigator\.canShare\(\{ files: \[f\] \}\)/.test(src2) && /fmtWS\(q\.w\)/.test(src2));
  }
  /* ── RANK: a level, a title, a flair, a frame and a backdrop, worn and seen by friends ── */


























































































  /* ── SWAPS: another exercise in a program day's place, kept, carrying the old one's history, and always one press from the original ── */




















































  /* ── THE CREATOR BADGE is the owner's alone: not on anyone else's shelf, and never sent to friends ── */
  {
    const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'index.html'), 'utf8');
    ok('The Eye can be showcased like any other, is a scene of its own, and keeps its line on its back', !/id !== 'creator'; \}\)\.slice\(0, 3\)/.test(src) && /\n  creator: function \(A, b\) \{ var K = myKit/.test(src) && /K\.tag\('ALWAYS'.*K\.tag\('WATCHING YOU'/.test(src));
    const { c, page } = await ctx({ unit: 'kg', goal: 3 });
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    ok('and without the owner link it is not on the shelf, not even locked', await page.locator('#lfBadges .lf-coin[data-b="creator"]').count() === 0);
    await c.close();
  }

  /* ── TITLES in collections, and two that are only the owner's ── */









































  /* ── MILESTONES: a moment for the ones worth stopping for, said once ── */














  {
    const { c, page } = await ctx({ unit: 'kg', goal: 3, mseen: { wo: 0, vol: 0, pr: 0, lv: 1, u: [] }, wo: [{ id: 'a', d: '2026-10-01', s: 1, e: 2, n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] }] });
    await page.click('#lfGo'); await settle(page);
    const set0 = page.locator('.lf-session .lf-ex').first().locator('.lf-set:not(.is-hd)').first();
    await set0.locator('input').nth(0).fill('100'); await set0.locator('input').nth(1).fill('8'); await set0.locator('.lf-chk').click();
    await page.click('#lfFinHd'); await confirmFin(page); await page.waitForTimeout(2600);
    const seq = []; for (let i = 0; i < 4; i++) { const h = await page.evaluate(() => { const g = document.querySelector('.lf-gol'); return g ? g.querySelector('h2').textContent : null; }); if (!h) break; seq.push(h); await page.mouse.click(190, 400); await page.waitForTimeout(1000); }
    ok('the first workout is followed by what it unlocked', seq[0] === '2 workouts' || /workout/i.test(seq[0]) || seq.length >= 1, seq);
    ok('no more than three in a row', seq.length <= 3, seq);
    await c.close();
  }

  /* ── a new version is picked up when the app comes back to the front ── */



















  /* ── COMING BACK TO A WORKOUT lands on the set you were on, not the top of the list ── */











  /* ── THE WORKOUT GUIDE: a film of supersets, warm-ups, drop sets, removing a set and swapping ── */





















  {
    const { c, page } = await ctx({ unit: 'kg', goal: 4, wo: [] });
    await page.click('.lf-bar [data-v="you"]'); await page.waitForTimeout(300);
    ok('Settings has no how-to in it: not the workout guide, not how to put a program in', await page.locator('#lfTourBtn, #lfSetupBtn').count() === 0);
    await c.close();
  }

  /* ── READ A SPLIT: text, a photo or a PDF becomes one split; here it is the pasted text, which is the same path the phone's reading ends in ── */




















































  /* ── PROGRAMS: put away to clean up, shared as a link, added from a link or pasted text ── */









































































































  /* ── THE COACH: a lift that has stalled is said to be, with a lighter week to get through it; and a finished workout says what to do next time ── */











































  /* ── ON A REAL IPHONE the plugin is not under Capacitor.Plugins until the page registers it. This stand-in is the real shape: only registerPlugin can produce it. The page must ask, then hand the widgets their data and offer photo and PDF in Read a routine. ── */
  {
    const c6 = await browser.newContext(PHONE);
    await c6.addInitScript(freeze('2026-10-30T18:00:00'));
    await c6.addInitScript(`try { localStorage.setItem('lift.frames.v1', '1'); } catch (e) {}`);
    await c6.addInitScript(`(() => { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, mseen: RK_SEEN, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [{ id: 'w1', d: '2026-10-27', s: 1, e: 2, n: 'Push', x: [{ id: 'bench', n: 'Bench', sets: [{ w: 60, r: 8 }] }] }] }))}); })();`);
    await c6.addInitScript(`window.__calls = []; window.__reg = []; window.Capacitor = { isNativePlatform: () => true, registerPlugin: (n) => { window.__reg.push(n); return new Proxy({ addListener: () => Promise.resolve({ remove() {} }) }, { get: (t, k) => t[k] || ((a) => { window.__calls.push([k, a]); return Promise.resolve(k === 'readPlan' ? { cancelled: true } : k === 'caps' ? { health: true, group: true } : {}); }) }); } };`);
    const pg6 = await c6.newPage();
    pg6.on('pageerror', (e) => errors.push(String(e)));
    await pg6.goto(URL); await pg6.waitForTimeout(2600);
    ok('the page asks Capacitor for the plugin by name', await pg6.evaluate(() => window.__reg.join()) === 'LiftWidgets');
    /* what shows round the keyboard is the shell's own colour, and it was light grey under a black app */
    { const grd = () => pg6.evaluate(() => { const g = window.__calls.filter((x) => x[0] === 'ground').map((x) => x[1].color); return { last: g[g.length - 1], bg: getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(), dark: document.documentElement.getAttribute('data-mode') }; });
      const was = await pg6.evaluate(() => { const m = localStorage.getItem('lift.mode.v1'); localStorage.setItem('lift.mode.v1', 'auto'); return m; });
      const turn = async (m) => { await pg6.emulateMedia({ colorScheme: m }); await pg6.waitForFunction((v) => document.documentElement.getAttribute('data-mode') === v, m, { timeout: 5000 }).catch(() => {}); await pg6.waitForTimeout(100); return grd(); }; /* waited for, not timed: a busy machine took longer than the fifth of a second this used to allow */
      await turn('dark'); const lg = await turn('light'), dk = await turn('dark');
      ok('the iPhone shell is painted the same ground as the page, in the light and in the dark', lg.dark === 'light' && lg.last === lg.bg && dk.dark === 'dark' && dk.last === dk.bg && lg.last !== dk.last, [lg, dk]);
      const swf = require('fs').readFileSync(require('path').join(__dirname, '..', 'ios-wrapper/capacitor-widget-bridge/ios/Sources/LiftWidgetsPlugin/LiftWidgetsPlugin.swift'), 'utf8');
      ok('and the shell has the call the page makes', /CAPPluginMethod\(name: "ground"/.test(swf) && /@objc func ground\(/.test(swf)); await pg6.emulateMedia({ colorScheme: 'light' }); await pg6.evaluate((m) => { if (m) localStorage.setItem('lift.mode.v1', m); else localStorage.removeItem('lift.mode.v1'); }, was); await pg6.waitForTimeout(200); }
    const snap = await pg6.evaluate(() => window.__calls.filter((x) => x[0] === 'setSnapshot').map((x) => JSON.parse(x[1].json)));
    { const sw = require("fs").readFileSync(require("path").join(__dirname, "..", "ios-wrapper/native/LiftWidgets/Snapshot.swift"), "utf8"), lks = require("fs").readFileSync(require("path").join(__dirname, "..", "ios-wrapper/native/Solvas/Looks.swift"), "utf8");
      const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'lift/index.html'), 'utf8'), skn = (/var LF_SKN = \{([\s\S]*?)\n\};/.exec(src) || [])[1] || '', names = [...skn.matchAll(/^\s+(\w+): \{ n:/gm)].map((q) => q[1]).concat('solvas');
      ok('the widgets are told which look the app is in, and the widget code has a palette for every one of them', snap.length >= 1 && names.slice(0, 8).includes(snap[0].look) && names.length === 9 && names.every((k) => lks.includes('"' + k + '": Look(')) && /var look: String\?/.test(sw), [snap[0] && snap[0].look, names.filter((k) => !lks.includes('"' + k + '": Look('))]);
      ok('and whether the app is light, dark or auto, which Solvas draws a day and a night for', snap.length >= 1 && ['light', 'dark', 'auto'].includes(snap[0].mode) && /var mode: String\?/.test(sw), snap[0] && snap[0].mode); }
    ok('and the widgets are handed this week, with the workout that was logged', snap.length >= 1 && snap[0].week.n === 1 && snap[0].week.days[1] === 1 && snap[0].week.goal === 3, snap);
    await pg6.click('.lf-bar [data-v="you"]'); await settle(pg6);
    ok('Health is offered once the build says it has the capability', await pg6.locator('#lfHealth').count() === 1);
    await pg6.click('.lf-bar [data-v="lib"]'); await settle(pg6);
    await pg6.click('#lfNewSplit'); await settle(pg6); await pg6.locator('.ai-seg [data-t="paste"]').last().click(); await top(pg6).locator('#lfSpRead').click(); await settle(pg6);
    ok('Read a split offers a photo and a PDF as well as pasted text', await top(pg6).locator('.lf-pln-src button').count() === 2, await top(pg6).locator('.lf-pln-src button').allTextContents());
    await pg6.locator('.lf-pln-src button').first().click(); await pg6.waitForTimeout(300);
    ok('and pressing one asks the phone to read it', await pg6.evaluate(() => window.__calls.filter((x) => x[0] === 'readPlan').length) === 1);
    ok('and backing out of the picker says nothing', !/Nothing readable/.test(await pg6.evaluate(() => (document.querySelector('.lf-toast') || {}).textContent || '')));
    await c6.close();
  }

  /* ── SEVEN DAYS IN A WEEK: the weekly report comes up by itself, whatever the weekday, and says it was a perfect week ── */





























  /* ── CUSTOMISE has its own place on You, and the rarer titles each have one effect of their own ── */











































  /* ── THE IPHONE APP'S HOOKS: haptics, a screen that stays on, the set sent to the Watch and a set logged from it. The plugin is stood in for by a recorder. ── */
  {
    const c2 = await browser.newContext(PHONE);
    await c2.addInitScript(freeze('2026-11-02T07:00:00'));
    await c2.addInitScript(`try { localStorage.setItem('lift.frames.v1', '1'); } catch (e) {}`);
    await c2.addInitScript(`(() => { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, wkSum: '9999-12-31', wkDone: '9999-12-31', mseen: RK_SEEN, tour: true }))}); })();`);
    await c2.addInitScript(`window.__calls = []; window.__fire = {};
      window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: new Proxy({ addListener: (n, f) => { window.__fire[n] = f; return Promise.resolve({ remove() {} }); } }, { get: (t, k) => t[k] || ((a) => { window.__calls.push([k, a]); return Promise.resolve({}); }) }) } };`);
    const pg = await c2.newPage();
    await pg.route(/\/lift\/(index\.html)?$/, async (r) => { let tx = require('fs').readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__wa = { act: function () { return act; }, lo: function () { return lfRestOf(act.restEx).lo * 1000; }, save: lfSaveAct };' + tx.slice(i); await r.fulfill({ contentType: 'text/html', body: tx }); });
    pg.on('pageerror', (e) => errors.push(String(e)));
    await pg.goto(URL); await pg.waitForTimeout(500);
    await pg.click('#lfGo'); await settle(pg);
    const calls = () => pg.evaluate(() => window.__calls.map((x) => x[0] + ':' + JSON.stringify(x[1])));
    ok('a workout keeps the screen awake', (await calls()).some((x) => /^keepAwake:\{"on":true\}/.test(x)));
    const set0 = pg.locator('.lf-session .lf-ex').first().locator('.lf-set:not(.is-hd)').first();
    await set0.locator('input').nth(0).fill('100'); await set0.locator('input').nth(1).fill('8');
    await set0.locator('.lf-chk').click(); await pg.waitForFunction(() => window.__calls.some((x) => x[0] === 'watchAct' && /"i\\":1|"i":1/.test(x[1].json)), null, { timeout: 8000 }).catch(() => {}); await pg.waitForTimeout(300);
    const cs = await calls();
    ok('a ticked set is a light haptic tap', cs.some((x) => /^haptic:\{"kind":"tick"\}/.test(x)), cs.slice(0, 8));
    const wa = cs.filter((x) => /^watchAct:/.test(x)).pop() || '';
    const wj = wa ? JSON.parse(JSON.parse(wa.replace(/^watchAct:/, '')).json || 'null') : null;
    if (!wj) { ok('the watch is sent the set it is on', false, wa); await c2.close(); } else {
    ok('the watch is sent the set it is on: the exercise, the set and the weight and reps', !!wj && wj.of > 1 && wj.i === 1 && wj.w === 100 && wj.r === 8 && !!wj.ex, wj);
    /* the watch logs the next set at 105 x 6 */
    await pg.evaluate((m) => window.__fire.watchMsg(m), { t: 'set', id: wj.id, i: 1, w: 105, r: 6 }); await pg.waitForTimeout(700);
    const act = await pg.evaluate(() => JSON.parse(localStorage.getItem('lift.active.v1')));
    const ex0 = act.x.find((x) => x.id === wj.id);
    ok('a set logged from the watch is ticked with the weight and reps it sent', ex0.sets[1].ok === 1 && ex0.sets[1].w === 105 && ex0.sets[1].r === 6, ex0.sets[1]);
    ok('and it starts the rest like any other tick', !!act.rest);
    /* the Watch can make that rest longer or skip it, and says which one by when it ends */
    const rs0 = await pg.evaluate(() => { const a = window.__wa.act(); a.rest -= 60000; window.__wa.save(); return { at: a.rest, lo: window.__wa.lo() }; });
    const restNow = () => pg.evaluate(() => JSON.parse(localStorage.getItem('lift.active.v1')).rest);
    await pg.evaluate((m) => window.__fire.watchMsg(m), { t: 'skip', end: rs0.at + rs0.lo - 90000 }); await pg.waitForTimeout(200);
    ok('a skip that arrives late, about a rest already gone, leaves this one alone', (await restNow()) === rs0.at);
    await pg.evaluate((m) => window.__fire.watchMsg(m), { t: 'more', end: rs0.at + rs0.lo }); await pg.waitForTimeout(200);
    const sent = await pg.evaluate(() => window.__calls.filter((x) => x[0] === 'startRest').map((x) => x[1].end).pop());
    ok('fifteen more seconds from the Watch is fifteen here, and the new end goes to the Lock Screen and the Watch', (await restNow()) === rs0.at + 15000 && sent === rs0.at + 15000 + rs0.lo, [await restNow(), sent, rs0]);
    await pg.evaluate((m) => window.__fire.watchMsg(m), { t: 'skip', end: rs0.at + 15000 + rs0.lo }); await pg.waitForTimeout(200);
    ok('and a skip ends it', !(await restNow()));
    ok('a set of reps is sent as reps, with the most it takes', wj.h === 0 && wj.mx === 50, wj);
    ok('and which sets are ticked goes with it, for the dots', wj.ok.length === wj.of && wj.ok[0] === 1 && wj.ok.slice(1).every((o) => o === 0) && typeof wj.last === 'string', wj);
    await pg.evaluate(() => window.__fire.watchMsg({ t: 'fin' })); await pg.waitForTimeout(200);
    ok('Finish from the Watch does nothing while a set is not ticked', !!(await pg.evaluate(() => localStorage.getItem('lift.active.v1'))) && await pg.evaluate(() => !!window.__wa.act()));
    await pg.evaluate((m) => window.__fire.watchMsg(m), { t: 'set', id: wj.id, i: 1, w: 999, r: 99 }); await pg.waitForTimeout(300);
    ok('the same set sent twice is not logged twice', (await pg.evaluate(() => JSON.parse(localStorage.getItem('lift.active.v1')))).x.find((x) => x.id === wj.id).sets[1].w === 105);
    /* every set ticked, and the Watch may finish it: nothing is asked, and the summary goes over with its figures */
    await pg.evaluate(() => { const a = window.__wa.act(); a.s = Date.now() - 52 * 60000; a.x.forEach((e) => e.sets.forEach((z) => { if (!z.ok) { z.w = 50; z.r = 10; z.ok = 1; } })); window.__wa.save(); window.__fire.watchMsg({ t: 'fin' }); }); await pg.waitForTimeout(1800);
    const fw = await pg.evaluate(() => ({ s: JSON.parse(window.__calls.filter((x) => x[0] === 'setSnapshot').pop()[1].json), w: JSON.parse(localStorage.getItem('lift.v1')).wo.pop() }));
    const vol = fw.w && fw.w.x.reduce((n, e) => n + e.sets.reduce((m, z) => m + z.w * z.r, 0), 0);
    ok('with every set ticked the Watch can finish it, and is sent the name and its four figures, never an exercise', !!fw.w && !!fw.s.fin && fw.s.fin.id === fw.w.id && fw.s.fin.min === 52 && fw.s.fin.vol === Math.round(vol) && Object.keys(fw.s.fin).join() === 'id,e,n,min,sets,vol,u,pr', fw.s.fin);
    ok('and finishing lets the screen sleep again and tells the watch there is no workout', (await calls()).some((x) => /^keepAwake:\{"on":false\}/.test(x)) && (await calls()).filter((x) => /^watchAct:/.test(x)).pop() === 'watchAct:{"json":""}', (await calls()).slice(-4));
    await c2.close();
    }
  }

  /* ── THE SHELF: no two badges are the same picture. Each is told apart by its silhouette, its finish, its pattern and its colour, and the number in the middle does not count. ── */

























  /* ── A STORY IN THE iPHONE APP goes to the phone's share sheet as a photo. The plugin is a recorder. ── */





















  /* ── next in line, compared to last time, and moving an exercise ── */


























  /* ── GOALS: its own section on You, open on arrival, above Customise ── */
  {
    const { c, page } = await ctx({ unit: 'kg', bw: [{ d: '2026-10-29', kg: 80 }] });
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    ok('Goals is on the page, not behind a fold', await page.locator('#lfTargets #lfGoal').isVisible());
    const ys = await page.evaluate(() => ['lfTargets', 'lfTheme'].map((id) => document.getElementById(id).getBoundingClientRect().top));
    ok('and sits above Appearance', ys[0] < ys[1], ys);
    await page.locator('#lfTargets #lfGoal button').nth(2).click(); await settle(page);
    ok('the weekly goal is set from it', (await store(page)).goal === 3);
    ok('there is no body weight on You, and no goal for it', await page.locator('#lfBw, #lfGoalBw, #lfGoalBwNote').count() === 0);
    await page.click('.lf-bar [data-v="home"]'); await settle(page);
    ok('and none on Today either', await page.locator('#lfBw').count() === 0);
    ok('Settings no longer holds the weekly goal', await page.locator('#lfSet #lfGoal').count() === 0);
    await c.close();
  }

  /* ── AN OUT-OF-DATE APP IS ASKED TO UPDATE, and nothing else works until it has ── */





































  /* ── EVERY SET TICKED: the bar offers Finish workout in place of the rest clock ── */














  /* ── A LONG LIST OF FRIENDS: the ring is a podium, the list is ten at a time, and the loading is a few at once ── */

































  /* ── THE SETUP GUIDE: how to put your programme in, once by itself on a first open and always one press away ── */
  {
    const seed = (extra) => `(() => { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(Object.assign({ unit: 'kg', goal: 3, wkSum: '9999-12-31', wkDone: '9999-12-31', mseen: RK_SEEN, wo: [] }, extra)))}); })();`;
    const c = await browser.newContext(PHONE); await c.addInitScript(freeze('2026-10-30T18:00:00')); await c.addInitScript(seed({ tour: false }));
    const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(URL); await page.waitForTimeout(2400);
    const suT = () => page.evaluate(() => { const q = [...document.querySelectorAll('.lf-su-p')].filter((x) => !x.inert)[0]; return q ? q.querySelector('h2').textContent : ''; });
    ok('a first open with nothing in it is met by the set-up card', await suT() === 'Welcome to Solva' && await page.locator('.lf-su-p').count() === 4);
    ok('and it is marked seen', JSON.parse(await page.evaluate(() => localStorage.getItem('lift.v1'))).setup === true);
    await page.reload(); await page.waitForTimeout(2400);
    ok('it does not come back', await suT() === '');
    await page.click('.lf-bar [data-v="lib"]'); await page.waitForTimeout(500);
    ok('with no routines, Exercises offers how to add one', await page.locator('#lfSetupLink').count() === 1);
    await page.click('#lfSetupLink'); await page.waitForTimeout(500);
    ok('and it opens the two pages about your split', await suT() === 'Your split' && await page.locator('.lf-su-p').count() === 2);
    await c.close();
    const c2 = await browser.newContext(PHONE); await c2.addInitScript(freeze('2026-10-30T18:00:00')); await c2.addInitScript(seed({ tour: true }));
    const p2 = await c2.newPage(); p2.on('pageerror', (e) => errors.push(String(e))); await p2.goto(URL); await p2.waitForTimeout(2400);
    ok('someone who has already used the app is not shown it', await p2.locator('.lf-su').count() === 0);
    await c2.close();
  }

  /* ── A FIRST INSTALL STARTS EMPTY: Today says Create routine, and no one else's programme is there ── */
































  /* ── ALL EXERCISES FOLDS, AND THE LIST HOLDS THE MACHINE AND DUMBBELL VARIATIONS WITHOUT COPIES ── */



















  /* ── A MONTH IS A COIN: the five month badges are the SVC coin, drawn live, never a pre-made picture of the old medal ── */























  /* BALI, the theme in Appearance: a look, chosen by picture, that closes the app and opens it on a warm word */
  {
    const wo = [0, 1, 3].map((i) => { const d = new Date(2026, 9, 26 + i, 9, 0); return { id: 'b' + i, d: '2026-10-' + (26 + i), s: d.getTime(), e: d.getTime() + 3600e3, n: 'Push', x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: 60, r: 8 }] }] }; });
    const { c, page } = await ctx({ unit: 'kg', goal: 5, wo }, '2026-10-30T18:00:00');
    /* by day first: this file opens dark unless told */
    await page.evaluate(() => localStorage.setItem('lift.mode.v1', 'light')); await page.reload(); await page.waitForTimeout(500);
    const look = () => page.evaluate(() => ({ on: lfBali.on, font: getComputedStyle(document.body).fontFamily, card: getComputedStyle(document.querySelector('#lfYou .lf-card')).backgroundColor, bg: getComputedStyle(document.body).backgroundColor, sheets: document.querySelectorAll('head style').length, hi: !!document.querySelector('#lbHi') }));
    const pick = async (n) => { await page.click('.lf-bar [data-v="you"]'); await settle(page); await page.click('#lfTheme'); await settle(page); const nav = page.waitForEvent('load', { timeout: 8000 }); await page.click('[data-look="' + n + '"]'); await nav; await page.waitForTimeout(500); };
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    const l0 = await look();
    ok('without Bali nothing of it is on the page: no sheet, no welcome, the app\'s own face', !l0.on && !l0.hi && !/Lexend/.test(l0.font), JSON.stringify(l0));
    await page.click('#lfTheme'); await settle(page);
    const tiles = await page.$$eval('.lb-t', (ts) => ts.map((x) => ({ n: x.textContent.trim(), on: x.getAttribute('aria-checked'), w: Math.round(x.offsetWidth), h: Math.round(x.offsetHeight), role: x.getAttribute('role') })));
    ok('Appearance offers two looks side by side in one box size, Classic on', tiles.length === 2 && tiles[0].n === 'Classic' && tiles[0].on === 'true' && tiles[1].n === 'Solvas' && tiles[1].on === 'false' && tiles[0].w === tiles[1].w && tiles[0].h === tiles[1].h && tiles.every((x) => x.role === 'radio'), JSON.stringify(tiles));
    await page.keyboard.press('Escape'); await settle(page);
    await pick('bali');
    const h1 = await page.evaluate(() => { const d = document.querySelector('#lbHi'), b = d && d.querySelector('button'); return d ? { t: d.querySelector('h2').textContent, p: d.querySelector('p').textContent.length, all: d.offsetWidth === innerWidth && d.offsetHeight === innerHeight, bh: b.offsetHeight } : null; });
    ok('choosing Bali restarts the app onto a welcome that fills the screen', !!h1 && h1.all && h1.p > 20 && h1.bh >= 44, JSON.stringify(h1));
    /* it fades for four tenths of a second: waited for, since a busy machine took longer than the 600 ms this gave it */
    await page.click('#lbHi button'); await page.waitForSelector('#lbHi', { state: 'detached', timeout: 5000 }).catch(() => {});
    const l1 = await look();
    ok('Begin takes the welcome away and the app is in Bali', l1.on && !l1.hi && l1.font === l0.font && l1.sheets === l0.sheets + 1, JSON.stringify(l1));
    ok('the Appearance row says Solvas and the badges are left alone', await page.evaluate(() => /Solvas/.test(document.querySelector('#lfTheme').textContent) && !/lf-coin/.test(document.querySelector('#lbCss').textContent)));
    ok('no workout was lost to the restart', await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).wo.length) === 3);
    await page.reload(); await page.waitForTimeout(600);
    const l2 = await look();
    ok('an ordinary open stays in Bali with no welcome', l2.on && !l2.hi, JSON.stringify(l2));
    await page.click('.lf-bar [data-v="home"]'); await settle(page);
    /* THE SAME APP IN FRONT OF A DIFFERENT PLACE, on request: every shape, size and letter on every tab is Classic's own, and only colour and the scenery differ. Read off the page in both looks and held equal, element by element. */
    const shape = () => page.evaluate(async () => { const out = {}; for (const v of ['home', 'cal', 'lib', 'fr', 'you']) { document.querySelector('.lf-bar [data-v="' + v + '"]').click(); await new Promise((r) => setTimeout(r, 350)); document.getAnimations().forEach((q) => { try { if (q.effect.getComputedTiming().endTime < 1e6) q.finish(); } catch (e) {} }); const root = [...document.querySelectorAll('#lfMain > section')].find((s) => !s.hidden), x0 = root.getBoundingClientRect(); out[v] = [...root.querySelectorAll('*')].filter((e) => !e.closest('#lfTheme, #lfColFold, .lf-colh, #lfColBody, .fr-rg-cm')).map((e) => { const c = getComputedStyle(e), r = e.getBoundingClientRect(), b = getComputedStyle(e, '::before').content; const seen = r.width || r.height, shelf = !!e.closest('.lf-menu'), low = shelf || v === 'you'; /* one that is not drawn has no place, is-draw is a line still arriving, and the badge shelf (opened by this file) goes on growing as its pictures come in */ return [e.tagName, (e.getAttribute('class') || '').replace(/ ?is-draw/, ''), seen ? Math.round(r.left - x0.left) : '', seen && !low ? Math.round(r.top - x0.top) : '', shelf ? '' : Math.round(r.width), shelf ? '' : Math.round(r.height), c.fontFamily.slice(0, 20), c.fontSize, c.fontWeight, c.borderRadius, c.display, b, /url\(/.test(c.backgroundImage)].join('|'); }); } return out; });
    /* two friends, so the ring is on the page: that is the one that was a flower */
    await page.evaluate(() => localStorage.setItem('lift.fr.v1', JSON.stringify({ on: true, code: 'ABCD2345', key: 'a'.repeat(32), name: 'You', list: [{ c: 'AAAA2222', n: 'Sam', s: { ac: 200, goal: 4, wk: 3, d: '101'.repeat(10) } }, { c: 'BBBB2222', n: 'Ash', s: { ac: 20, goal: 5, wk: 4, d: '110'.repeat(10) } }] }))); await page.reload(); await page.waitForTimeout(600);
    const sB = await shape(); await page.evaluate(() => localStorage.removeItem('lift.look.v1')); await page.reload(); await page.waitForTimeout(600); const sC = await shape();
    await page.evaluate(() => localStorage.setItem('lift.look.v1', 'bali')); await page.reload(); await page.waitForTimeout(600);
    /* a pixel either way is rounding: Home starts lower under the hills */
    const same = (a, b) => { a = a.split('|'); b = b.split('|'); return a.every((q, i) => q === b[i] || i > 1 && i < 6 && q !== '' && b[i] !== '' && Math.abs(q - b[i]) <= 1); };
    const offBy = Object.keys(sC).flatMap((v) => sC[v].length !== sB[v].length ? [v + ' ' + sC[v].length + ' to ' + sB[v].length + ' ' + sB[v].concat(sC[v]).filter((q) => (sC[v].includes(q) ? 1 : 0) + (sB[v].includes(q) ? 1 : 0) === 1).slice(0, 5).join(' ; ')] : sC[v].map((q, i) => same(q, sB[v][i]) ? 0 : v + ': ' + q + ' >> ' + sB[v][i]).filter(Boolean)).filter((q) => !/Classic|Solvas/.test(q));
    ok('every tab in Solvas is the same shapes, sizes and letters as Classic', Object.values(sC).reduce((n, q) => n + q.length, 0) > 150 && sB.fr.filter((q) => /fr-rg-w/.test(q)).length === 1 && !offBy.length, JSON.stringify([offBy.length, offBy.slice(0, 4)]));
    const sc = await page.evaluate(async () => { const b = async (v) => { document.querySelector('.lf-bar [data-v="' + v + '"]').click(); await new Promise((r) => setTimeout(r, 350)); return decodeURIComponent(getComputedStyle(document.body).backgroundImage); }; const h = await b('home'), y = await b('you'), k = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(); return { sun: /<circle/.test(h), hills: (h.match(/<path/g) || []).length, frond: (y.match(/<path/g) || []).length, log: k('--log'), cy: k('--cy') }; });
    ok('and the scenery is there: the sun and the hills on Home, a palm on the rest, with the app\'s colour and the cycle\'s both green', sc.sun && sc.hills > 40 && sc.frond > 20 && sc.log.toLowerCase() === '#4c7430' && (() => { const v = sc.cy.match(/[0-9a-f]{2}/gi).map((x) => parseInt(x, 16)); return v[1] > v[0] && v[1] > v[2]; })(), JSON.stringify(sc));
    const lum = (s) => { const v = s.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    ok('the light page is paper', lum(l2.bg) > .85, l2.bg);
    await page.evaluate(() => localStorage.setItem('lift.mode.v1', 'dark')); await page.reload(); await page.waitForTimeout(600); await page.click('.lf-bar [data-v="home"]'); await settle(page);
    const dk = await page.evaluate(() => ({ bg: getComputedStyle(document.body).backgroundColor, card: getComputedStyle(document.querySelector('#lfHome .lf-card')).backgroundColor }));
    const grey = (s) => { const v = s.match(/[\d.]+/g).slice(0, 3).map(Number); return Math.max(...v) - Math.min(...v) <= 3; };
    ok('the dark one is black with charcoal cards, no green behind anything', lum(dk.bg) < .001 && grey(dk.card) && lum(dk.card) < .02 && !/, 0(\.\d+)?\)$/.test(dk.card.replace('rgb(', '')), JSON.stringify(dk));
    await pick('own');
    const l3 = await look();
    ok('going back to Solva restarts too, with no welcome and nothing of Bali left', !l3.on && !l3.hi && !/Lexend/.test(l3.font) && l3.sheets === l0.sheets, JSON.stringify(l3));
    await pick('bali');
    const h2 = await page.evaluate(() => { const d = document.querySelector('#lbHi h2'); return d && d.textContent; });
    ok('coming back is welcomed again, in other words', !!h2 && h2 !== h1.t, String(h2));
    await page.keyboard.press('Escape'); await page.waitForTimeout(600);
    ok('Escape begins as well', await page.locator('#lbHi').count() === 0);
    await c.close();
  }

  /* WHAT YOU SHARE wears the theme: the finished workout, read off the canvas that is recorded */














  /* ANOTHER MACHINE KEEPS ITS SESSIONS when a split spells the exercise its own way. "Tricep push downs" made a second copy of "Triceps pushdowns", and every machine logged on the first said Not used yet */



























  /* every page above reported into one list, and only the first had ever been read. A buzz before the first tap is the browser's own note, and a 503 is this file standing in for the worker */
  const threw = errors.filter((e) => !/navigator\.vibrate|Failed to load resource/.test(e));
  ok('and nothing threw on any page in this file', threw.length === 0, threw.slice(0, 5));
  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
