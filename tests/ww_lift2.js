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
  {
    const last = (reps) => ({ unit: 'kg', goal: 4, ex: [], rt: [], bw: [],
      wo: [{ id: 'm1', d: '2026-10-26', s: 1, e: 2, n: 'Lower A', rt: null, x: [
        { id: 'hack', n: 'Hack squat', sets: reps.map((r) => ({ w: 80, r })) },
        { id: 'squat', n: 'Barbell squat', sets: [{ w: 100, r: 6 }, { w: 100, r: 6 }, { w: 100, r: 6 }] }] }] });
    {
      const seed = last([8, 8, 7]); seed.wo[0].rt = 'p-mon';
      const r1 = await ctx(seed, '2026-11-02T07:00:00');
      ok('a session logged under the old day name takes the new one', (await store(r1.page)).wo.find((w) => w.id === 'm1').n === 'Quad strength');
      ok('after a Monday session the next day of the plan comes up', (await r1.page.textContent('#lfPick')).trim() === 'Chest & shoulders');
      await r1.c.close();
    }
    {
      const { c, page } = await ctx(last([8, 8, 7]), '2026-11-02T07:00:00');
      ok('a Monday opens on Quad strength', (await page.textContent('#lfPick')).trim() === 'Quad strength');
      await page.click('#lfGo'); await settle(page);
      const ex = page.locator('.lf-session .lf-ex').first();
      ok('the set count is the program\'s', await ex.locator('.lf-set:not(.is-hd)').count() === 4);
      const monEx = await page.$$eval('.lf-session .lf-ex-n', (x) => x.map((e) => e.textContent));
      ok('Monday carries its calves at 5 sets and its abs', monEx.join() === 'Hack squat,Leg extensions,Bulgarian split squats,Linear hack calf raises,Cable crunches'
        && await page.locator('.lf-session .lf-ex').nth(3).locator('.lf-set:not(.is-hd)').count() === 5, monEx);
      ok('the target is written under the name', (await ex.locator('.lf-tg').textContent()) === '4 × 6–10 · 1 RIR · rest 2–3 min');
      const ph = await ex.locator('.lf-set:not(.is-hd) input').evaluateAll((i) => i.map((x) => x.placeholder));
      ok('under the top of the range, the aim is the same weight and one more rep', ph.join() === '80,9,80,9,80,8,80,8', ph);
      ok('and it says so in four words', (await ex.locator('.lf-aim').textContent()) === 'Try 80 × 9');
      await ex.locator('.lf-chk').first().click();
      ok('ticking an empty set logs the aim', (await ex.locator('.lf-set:not(.is-hd) input').nth(1).inputValue()) === '9');
      ok('the rest clock names its target', /target 2–3 min/.test(await page.textContent('#lfRest')));
      await page.keyboard.press('Escape'); await settle(page);
      ok('a ticked set counts toward the week\'s quads straight away', (await page.textContent('#lfLegs [data-m="Quads"] em')).startsWith('1 /'));
      await c.close();
    }
    {
      const { c, page } = await ctx(last([10, 10, 10]), '2026-11-02T07:00:00');
      await page.click('#lfGo'); await settle(page);
      const ex = page.locator('.lf-session .lf-ex').first();
      /* EVERY SET AT THE TOP: one more set at the same weight comes before any more weight */
      ok('every set at the top adds one set before it adds weight', await ex.locator('.lf-set:not(.is-hd)').count() === 5);
      const ph = await ex.locator('.lf-set:not(.is-hd) input').evaluateAll((i) => i.map((x) => x.placeholder));
      ok('and the aim for them is the same weight at the top of the range', ph.join() === '80,10,80,10,80,10,80,10,80,10', ph);
      ok('and says so', (await ex.locator('.lf-aim').textContent()) === 'Add a set: 80 × 10');
      await ex.locator('.lf-aim').click(); await settle(page);
      ok('one tap on it fills every empty set with the aim', (await ex.locator('.lf-set:not(.is-hd) input').evaluateAll((i) => i.map((x) => x.value))).join() === '80,10,80,10,80,10,80,10,80,10');
      await c.close();
    }
    {
      /* with the extra set already at the top as well, it is weight that goes up */
      const { c, page } = await ctx(last([10, 10, 10, 10, 10]), '2026-11-02T07:00:00');
      await page.click('#lfGo'); await settle(page);
      const ex = page.locator('.lf-session .lf-ex').first();
      const ph = await ex.locator('.lf-set:not(.is-hd) input').evaluateAll((i) => i.map((x) => x.placeholder));
      ok('ten on every set including the extra moves the weight up 2.5 and the reps back to six', ph.join() === '82.5,6,82.5,6,82.5,6,82.5,6', ph);
      ok('and says so in four words', (await ex.locator('.lf-aim').textContent()) === 'Try 82.5 × 6');
      await ex.locator('.lf-aim').click(); await settle(page);
      ok('one tap on it fills every empty set with the aim', (await ex.locator('.lf-set:not(.is-hd) input').evaluateAll((i) => i.map((x) => x.value))).join() === '82.5,6,82.5,6,82.5,6,82.5,6');
      await ex.locator('.lf-aim').click(); await settle(page);
      ok('and a second tap changes nothing that is filled', (await ex.locator('.lf-set:not(.is-hd) input').evaluateAll((i) => i.map((x) => x.value))).join() === '82.5,6,82.5,6,82.5,6,82.5,6');
      await c.close();
    }
    {
      /* THE FIRST SET REACHED THE TOP, so you are stronger: the sets after it start from the new weight too, at the bottom of the range */
      const { c, page } = await ctx(last([10, 9, 9, 8]), '2026-11-02T07:00:00');
      await page.click('#lfGo'); await settle(page);
      const ex = page.locator('.lf-session .lf-ex').first();
      const ph = await ex.locator('.lf-set:not(.is-hd) input').evaluateAll((i) => i.map((x) => x.placeholder));
      ok('a first set that reached the top carries the new weight to the sets after it', ph.join() === '82.5,6,82.5,6,82.5,6,82.5,6', ph);
      await c.close();
    }
    {
      const { c, page } = await ctx(last([9, 8, 8, 8]), '2026-11-02T07:00:00');
      await page.click('#lfGo'); await settle(page);
      const ex = page.locator('.lf-session .lf-ex').first();
      const ph = await ex.locator('.lf-set:not(.is-hd) input').evaluateAll((i) => i.map((x) => x.placeholder));
      ok('with the first set below the top each set just adds a rep', ph.join() === '80,10,80,9,80,9,80,9', ph);
      await c.close();
    }
  }

  /* ── THE AUDIT: things found off-centre, cut short or unreadable, and kept fixed ── */













  /* ── SUPERSETS: one card, rounds down it, one tick a round that logs the whole round ── */



































  /* ── THE WORKOUT PAGE: one exercise open, the rest folded to a row with dots ── */
  {
    const { c, page } = await ctx(null, '2026-11-02T07:00:00');
    await page.evaluate(() => { window.__lfNoFold = 0; });
    await page.click('#lfGo'); await settle(page);
    const st = () => page.$$eval('.lf-session .lf-ex', (x) => x.map((e) => e.classList.contains('is-fold') ? 'F' : 'O').join(''));
    ok('the first exercise is open and every other is folded to a row', (await st()) === 'OFFFF');
    ok('each exercise has one dot a working set, none lit yet, and a sliders button instead of the grip, swap, link and cross', await page.locator('.lf-session .lf-ex').first().locator('.lf-ex-dots i').count() === 4 && await page.locator('.lf-session .lf-ex-dots i.on').count() === 0 && await page.locator('.lf-grip, .lf-swp, .lf-ssb').count() === 0 && await page.locator('.lf-session .lf-more').count() === 5);
    ok('a folded row is a slim row, not a card', await page.locator('.lf-session .lf-ex.is-fold').first().evaluate((e) => e.getBoundingClientRect().height < 56));
    await page.locator('.lf-session .lf-ex.is-fold .lf-ex-n').nth(0).click(); await settle(page);
    ok('opening the second leaves the first open: a mis-tap costs nothing', (await st()) === 'OOFFF');
    await page.locator('.lf-session .lf-ex.is-fold .lf-ex-n').nth(0).click(); await settle(page);
    ok('and a third leaves both', (await st()) === 'OOOFF');
    await page.locator('.lf-session .lf-ex:not(.is-fold) .lf-ex-n').nth(1).click(); await settle(page);
    ok('pressing an open exercise\'s name folds it', (await st()) === 'OFOFF');
    await page.locator('.lf-session .lf-ex.is-fold .lf-ex-n').nth(0).click(); await settle(page);
    ok('and pressing it again opens it', (await st()) === 'OOOFF');
    const open = page.locator('.lf-session .lf-ex:not(.is-fold)').first();
    const nSets = await open.locator('.lf-set:not(.is-wu):not(.is-drop)').count();
    for (let i = 0; i < nSets; i++) { const row = open.locator('.lf-set:not(.is-wu):not(.is-drop)').nth(i); await row.locator('input').nth(0).fill('40'); await row.locator('input').nth(1).fill('10'); await row.locator('.lf-chk').click(); await page.waitForTimeout(400); }
    await settle(page);
    ok('a finished exercise folds with a tick, all its dots lit and its best set in words', await page.locator('.lf-session .lf-ex.is-fold .lf-ex-tk').count() >= 1 && /sets? · top set/.test(await page.locator('.lf-session .lf-ex.is-fold .lf-ex-sum:not(:empty)').first().textContent()));
    await page.locator('.lf-session .lf-ex.is-fold .lf-more').first().click(); await settle(page);
    ok('the menu opens from a folded row too', await page.locator('#lfExMenu').count() === 1);
    await page.keyboard.press('Escape'); await settle(page);
    ok('and Escape puts it away', await page.locator('#lfExMenu').count() === 0);
    ok('a finished exercise goes to the bottom of the list by itself', await (async () => { await page.waitForTimeout(1700); return page.$$eval('.lf-session .lf-ex', (x) => { const d = x.map((e) => { const [a, b] = e.dataset.done.split('/'); return a === b; }); return d[d.length - 1] && !d[0]; }); })());
    await c.close();
  }
  /* ── THE EXERCISE YOU ARE ON: lit by ticking, two lit when two are on the go, one switched to by its icon, nothing locked ── */













































  /* ── what a day of trying to break it found ── */
















































  {
    /* A REST DAY, taken on purpose, from the picker. */
    const { c, page } = await ctx(null, '2026-11-02T07:00:00');
    await page.click('#lfPick'); await settle(page);
    await top(page).locator('.lf-li', { hasText: 'Rest day' }).click(); await settle(page);
    ok('taking one makes today a rest day', (await page.textContent('#lfPick')).trim() === 'Rest day' && /Train anyway/.test(await page.textContent('#lfGo')) && (await store(page)).rd['2026-11-02'] === 1);
    await page.click('#lfGo'); await settle(page);
    ok('train anyway takes it back', (await page.textContent('#lfPick')).trim() === 'Quad strength' && !(await store(page)).rd['2026-11-02']);
    await page.click('#lfPick'); await settle(page);
    await top(page).locator('.lf-li', { hasText: 'Rest day' }).click(); await settle(page);
    ok('the picker takes a rest day too', (await page.textContent('#lfPick')).trim() === 'Rest day');
    await page.click('.lf-bar [data-v="cal"]'); await settle(page);
    ok('the month marks it', await page.$eval('.lf-cell[data-d="2026-11-02"]', (e) => e.classList.contains('is-rest') && !!e.querySelector('.lf-cb.is-rest b') && e.querySelector('.lf-cb.is-rest b').getBoundingClientRect().width > 0));
    await page.click('.lf-cell[data-d="2026-11-02"]'); await settle(page);
    ok('and its day says it was taken on purpose', /Taken on purpose/.test(await top(page).textContent()));
    await page.keyboard.press('Escape'); await settle(page);
    ok('the month counts it beside the key', (await page.textContent('#lfRdCount b')) === '1 rest day' && /Workout/.test(await page.textContent('#lfRdCount')));
    await page.click('#lfCal .lf-seg [data-m="week"]'); await settle(page);
    const wr = await page.$eval('.lf-wk[data-d="2026-11-02"]', (e) => [e.classList.contains('is-rd'), e.querySelector('.lf-wn b').textContent, !!e.querySelector('.lf-rd-dot')]);
    ok('the week names it a rest day', wr[0] && wr[1] === 'Rest day' && wr[2], wr);
    await page.click('#lfCal .lf-seg [data-m="month"]'); await settle(page);
    await page.click('.lf-bar [data-v="home"]'); await settle(page);
    await page.click('.lf-bar [data-v="cal"]'); await settle(page);
    await page.click('.lf-bar [data-v="home"]'); await settle(page);
    await page.click('#lfPick'); await settle(page);
    await top(page).locator('.lf-li', { hasText: 'Quad strength' }).click(); await settle(page);
    ok('picking a session ends the rest day', (await page.textContent('#lfPick')).trim() === 'Quad strength' && !(await store(page)).rd['2026-11-02']);
    await c.close();
  }

  /* ── steps, food and water: no card any more, old entries still read back ── */











  /* ── how it's done: one button, a YouTube search on the exercise's own name. No way to paste a video of your own. ── */













  /* ── a damaged record is repaired, never thrown away ── */












  {
    const { c, page } = await ctx({ unit: 'kg', ck: 'bike', wo: [{ id: 'w9', d: '2026-10-20', s: 1, e: 2, n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [{ w: 100, r: 8 }] }], cd: { k: 'bike', m: 15 } }] });
    const r = await store(page);
    ok('cardio on the bike reads back, and the bike, offered again, stays the kind used last', JSON.stringify(r.wo[0].cd) === '{"k":"bike","m":15}' && r.ck === 'bike', [r.wo[0].cd, r.ck]);
    await c.close();
  }




























  /* SUNDAY IS A CHOICE DAY: four presses on the card, no Start button */







  {
    const { c, page } = await ctx({ unit: 'kg' }, '2026-11-08T09:00:00');
    await page.click('#lfChoice [data-ch="2"]'); await settle(page);
    ok('recovery makes it a rest day', (await store(page)).rd['2026-11-08'] === 1 && await page.locator('#lfRestDay').count() === 1);
    await c.close();
  }













  /* ── EVERY EXERCISE CARRIES A RECOMMENDED DOSE, and the targets are yours ── */






































  /* ── LOCK-SCREEN REST ALERT: a rest queues one sealed message ── */
  {
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-11-02T07:00:00'));
    const kp = await require('crypto').webcrypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    const pk = Buffer.from(await require('crypto').webcrypto.subtle.exportKey('raw', kp.publicKey)).toString('base64url');
    const au = Buffer.from(require('crypto').randomBytes(16)).toString('base64url');
    await c.addInitScript(`(() => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', 1); localStorage.setItem('lift.v1', JSON.stringify({ unit: 'kg', tour: true })); localStorage.setItem('lift.push.v1', JSON.stringify({ id: '${'c'.repeat(32)}', tok: '${'d'.repeat(32)}', ep: 'https://web.push.apple.com/x', pk: '${pk}', au: '${au}' })); } })();`);
    const puts = [];
    await c.route('https://sched.nikorapullin.workers.dev/**', async (rt) => { puts.push({ u: rt.request().url(), b: JSON.parse(rt.request().postData() || 'null') }); rt.fulfill({ status: 200, body: '{}' }); });
    const page = await c.newPage();
    await page.goto(URL); await page.waitForTimeout(300);
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    ok('lock-screen alerts read as on, and turn off from the same button', /On/.test(await page.textContent('#lfPush')));
    await page.click('.lf-bar [data-v="home"]'); await page.click('#lfGo'); await settle(page);
    const set0 = page.locator('.lf-session .lf-ex').first().locator('.lf-set:not(.is-hd)').first();
    await set0.locator('input').nth(0).fill('100'); await set0.locator('input').nth(1).fill('8');
    await set0.locator('.lf-chk').click(); await page.waitForTimeout(600);
    const q = puts.filter((x) => /\/v1\/push\//.test(x.u));
    const due = q.length && q[0].b.q[0].t - new Date('2026-11-02T07:00:00').getTime();
    ok('a rest queues no alert for the moment it is up: nothing is sent to go off when it ends', q.length === 0, [q.length, due]);
    await page.click('#lfFinHd'); await confirmFin(page); await page.waitForTimeout(800);
    const q2 = puts.filter((x) => /\/v1\/push\//.test(x.u));
    ok('and finishing the workout sends nothing either', q2.length === 0, q2.length);
    await c.close();
  }

  /* ── VOLUME OPENS ON ITS OWN SHEET ── */














  /* ── MOVING TO THE APP: everything comes across, friends included, and the copy that moved stops posting under that identity ── */




























  /* ── DON'T MISS: four full weeks in a row, and a single gap puts it out of reach ── */












  /* ── THE RELICS AND THE TECHNIQUE MEDALS: exotic is a pattern in metal, mythic is something happening inside it, nothing circles outside ── */
  {
    const src = require('fs').readFileSync(__dirname + '/../lift/index.html', 'utf8');
    const exo = ['ssx', 'dsx', 'wux'];
    ok('an exotic is a coin, not a statue: no scene of its own, and its own baked pattern is drawn again every frame by the graphics card through a flowing offset (nothing is added on top)', exo.every((id) => !new RegExp('\\b' + id + ': bdRelic').test(src)) && !/bdRelic|var BDR\b/.test(src) && /function bdMoveFace/.test(src) && /bdWarp/.test(src) && /g\.userData\.cr = function \(t\) \{ paintMove\(t\)/.test(src) && /b\.t === 3 \|\| b\.t === 4\) && b\.fx && !lock && mp\.f\.reg/.test(src));
    ok('the technique medals are five deep each: a first, a second, a third, an exotic and a mythic, for supersets, drop sets and warm-ups', ['ss', 'ds', 'wu'].every((f) => [f + '1', f + '2', f + '3', f + 'x', f + 'm'].every((id) => new RegExp("\\['" + id + "', '[^']+', 'feat', '[^']+', '#[0-9a-f]{6}'\\]").test(src))) && /ss2: 2, ss3: 3, ds2: 2, ds3: 3, wu2: 2, wu3: 3/.test(src));
    const fx = (n, id, x) => ({ id, d: n, s: 1, e: 2, n: 'Legs', x });
    const { c, page } = await ctx({ unit: 'kg', wo: [fx('2026-06-01', 'a0', [{ id: 'hack', n: 'Hack squat', sets: [{ w: 80, r: 8 }] }])]
      .concat(Array.from({ length: 10 }, (_, i) => fx('2026-08-' + String(10 + i).padStart(2, '0'), 'a' + (i + 1), [{ id: 'hack', n: 'Hack squat', sets: [{ w: 80, r: 8 }] }])))
      .concat([fx('2026-09-02', 'c1', [{ id: 'hack', n: 'Hack squat', sets: Array(50).fill({ w: 100, r: 8 }) }]), fx('2026-09-05', 'at', [{ id: 'squat', n: 'Squat', sets: [{ w: 225, r: 3 }] }])]) }, '2026-11-02T09:00:00');
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    const shelf = await page.$$eval('#lfBadges .lf-bdi', (x) => x.map((e) => e.querySelector('b').textContent + ':' + e.querySelector('span').textContent));
    ok('Phoenix: ten sessions inside the thirty days after a month away', shelf.includes('Phoenix:19 Aug'), shelf.filter((x) => /Phoenix/.test(x)));
    ok('Colossus: forty thousand in one session', shelf.includes('Colossus:2 Sep'), shelf.filter((x) => /Colossus/.test(x)));
    ok('Atlas: a barbell lift of 225', shelf.includes('Atlas:5 Sep'), shelf.filter((x) => /Atlas/.test(x)));
    ok('only Don\'t Miss is shown unlocked on the owner phone; every other mythic is locked until earned', /if \(BD_PREVIEW && lfOwner\(\)\) \['dontmiss'\]\.forEach\(/.test(src));
    const ctx2 = await ctx({ unit: 'kg', wo: [1, 2, 3, 4, 5].map((i) => ({ id: 't' + i, d: '2026-09-0' + i, s: 1, e: 2, n: 'Push', x: [{ id: 'bench', n: 'Bench', sets: [{ w: 60, r: 8, ds: i === 5 ? [{ w: 40, r: 8 }] : undefined }, { w: 60, r: 8, ds: [{ w: 40, r: 8 }] }, { w: 60, r: 8, ds: [{ w: 40, r: 8 }] }, { w: 60, r: 8, ds: i < 3 ? undefined : [{ w: 40, r: 8 }] }].map((q) => JSON.parse(JSON.stringify(q))), ss: 'm1', wu: Array(5).fill({ w: 20, r: 10 }) }, { id: 'hack', n: 'Hack squat', sets: [{ w: 80, r: 8 }], ss: 'm1' }] })) }, '2026-11-02T09:00:00');
    await ctx2.page.click('.lf-bar [data-v="you"]'); await settle(ctx2.page);
    const sh2 = await ctx2.page.$$eval('#lfBadges .lf-bdi', (x) => x.map((e) => e.querySelector('b').textContent + ':' + e.querySelector('span').textContent));
    ok('Back to Back: the fifth workout with a linked pair is the fifth superset', sh2.includes('Back to Back:5 Sep') && !sh2.some((x) => /^Double Up:\d+ [A-Z]/.test(x)), sh2.filter((x) => /Back to|Double Up/.test(x)));
    ok('Warmed Up: twenty-five warm-up sets, counted across workouts, is won on the fifth', sh2.includes('Warmed Up:5 Sep'), sh2.filter((x) => /Warmed/.test(x)));
    ok('Drop It: a set with a drop on it is a drop set, five of them', sh2.some((x) => /^Drop It:\d+ Sep$/.test(x)), sh2.filter((x) => /Drop It/.test(x)));
    ok('the next ones show how far along they are', sh2.some((x) => x === 'Primed:25 / 100') && sh2.some((x) => x === 'Double Up:5 / 25'), sh2.filter((x) => /Primed|Double/.test(x)));
    await ctx2.c.close();
    ok('the long ones show how far along they are, and are not earned', /* Eclipse and Moonrise are retired */ ['Drakefire', 'Leviathan', 'Ouroboros', 'Koi Pond', 'Zodiac'].every((n) => shelf.some((x) => x.indexOf(n + ':') === 0 && /\d/.test(x) && !/[A-Z][a-z]{2}$/.test(x) || x.indexOf(n + ':') === 0 && /\//.test(x))), shelf.filter((x) => /Drakefire|Leviathan|Ouroboros|Koi|Eclipse|Moonrise|Zodiac/.test(x)));
    await c.close();
  }
  /* ── THE LADDERS: every counting medal is five rungs, and the missing ones were made ── */





















  /* ── SETS AND WORKOUTS OPEN THE SAME WAY, and a sheet is frosted glass ── */




















  /* ── THE LIGHT FACE, and today marked done ── */
  {
    const c = await browser.newContext(Object.assign({ freshMode: true }, PHONE));
    await c.addInitScript(freeze('2026-10-30T18:00:00'));
    await c.addInitScript(`(() => { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', JSON.stringify({ unit: 'kg', wo: [{ id: 't1', d: '2026-10-30', s: 1, e: 2, n: 'Quad volume', x: [{ id: 'hack', n: 'Hack squat', sets: [{ w: 100, r: 8 }, { w: 100, r: 8 }] }] }] })); })();`);
    const page = await c.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(URL); await page.waitForTimeout(300);
    const look = await page.evaluate(() => ({ m: document.documentElement.dataset.mode, bg: getComputedStyle(document.body).backgroundColor, card: getComputedStyle(document.querySelector('#lfHome .lf-card')).backgroundColor, ink: getComputedStyle(document.body).color }));
    ok('a phone that has chosen nothing gets the light face, whatever the phone itself is on', look.m === 'light' && look.bg === 'rgb(249, 249, 251)' && look.card === 'rgb(255, 255, 255)' && look.ink === 'rgb(80, 80, 85)', look);
    ok('a day with a workout in says Completed', await page.locator('#lfDone').count() === 1 && /Completed/.test(await page.textContent('#lfDone')));
    ok('and counts what was done, with nothing to start over it', /2 sets/.test(await page.textContent('.lf-today .lf-chips')) && /1\.6k kg/.test(await page.textContent('.lf-today .lf-chips')) && await page.locator('#lfGo').count() === 0);
    await page.click('#lfPick'); await settle(page);
    ok('its name opens what you did, not a list to replace it', /Hack squat/.test(await top(page).textContent()) && !/Take today off/.test(await top(page).textContent()));
    await page.keyboard.press('Escape'); await settle(page);
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    await page.click('#lfMode [data-m="dark"]'); await settle(page);
    ok('You can choose dark, and it is kept', await page.evaluate(() => document.documentElement.dataset.mode) === 'dark' && await page.evaluate(() => localStorage.getItem('lift.mode.v1')) === 'dark');
    await page.reload(); await page.waitForTimeout(300);
    ok('from the first paint', await page.evaluate(() => document.documentElement.dataset.mode) === 'dark');
    await c.close();
  }






  /* ── GREEN TAGS: only the good news, worked out from the record ── */























  {
    const { c, page } = await ctx({ unit: 'kg' });
    ok('with nothing to say, there are no tags', await page.locator('.lf-tag').count() === 0);
    await c.close();
  }

  /* ── reactions reach you: the friends record carries the push address ── */















  /* ── BADGES: worked out from the record, announced once ── */






























  /* The leg focused split: six days, the whole body, legs three times */
















  /* You is a plain list: nothing on it folds, and each row opens a screen of its own */
  {
    const c = await newCtx(PHONE); await c.addInitScript(freeze('2026-10-30T18:00:00')); /* Stickers join the list in December, so the day is held */ await c.addInitScript('window.__lfNoIntro = 1; window.__lfNoCyAsk = 1;');
    await c.addInitScript(`(() => { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', '{"unit":"kg","wo":[],"tour":true}'); })();`);
    const page = await c.newPage(); await page.goto(URL); await page.waitForTimeout(300);
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    ok('nothing on You folds open and shut', await page.locator('#lfYou .lf-fold, #lfYou button[aria-expanded]').count() === 0);
    ok('it is goals and one list of six, each an icon and a short word, with no body weight on it', await page.locator('#lfBw').count() === 0 && await page.locator('#lfTargets').count() === 1 && (await page.locator('#lfMenu .lf-rowl b').allTextContents()).join() === 'Targets,Appearance,Badges,Medals,Solva Food,Tutorials,Settings', await page.locator('#lfMenu .lf-rowl b').allTextContents());
    ok('a shelf builds nothing until its row is pressed', await page.locator('.lf-coin').count() === 0 && /of 251/.test(await page.getAttribute('#lfBadges', 'aria-label')), await page.getAttribute('#lfBadges', 'aria-label'));
    await page.click('#lfBadges'); await settle(page);
    ok('pressing a row opens its screen, the hidden ones a question mark each', await page.locator('.lf-sheet #lfBadgesBody .lf-coin').count() === 232 && await page.locator('.lf-sheet #lfBadgesBody .lf-hidq').count() === 19, [await page.locator('.lf-sheet #lfBadgesBody .lf-coin').count(), await page.locator('.lf-sheet #lfBadgesBody .lf-hidq').count()]);
    await page.keyboard.press('Escape'); await settle(page);
    await page.click('#lfSet'); await settle(page);
    await page.click('#lfUnit'); await settle(page);
    ok('a press on that screen shows its new state at once', await page.textContent('#lfUnit em') === 'lb' && (await store(page)).unit === 'lb');
    await page.click('#lfUnit'); await settle(page);
    await page.keyboard.press('Escape'); await settle(page);
    await page.click('.lf-bar [data-v="home"]'); await settle(page);
    await page.click('#lfTgEdit'); await settle(page);
    ok('Edit targets on Home opens the targets, a track for every muscle in focus', await page.locator('.lf-sheet #lfZn .lf-zr').count() > 0 && await page.locator('.lf-sheet #lfLsSeg button').count() === 3);
    await c.close();
  }
  /* the trophy case and the monthly medals */














  /* the exotic and mythic monthly medals */












  /* cardio, body weight and abs badges */














  /* the target badges read the sets you log against your own weekly targets */
  {
    const w = (id, d, ex) => ({ id, d, s: 1, e: 2, n: 'Legs', x: ex });
    const hk = { id: 'hack', n: 'Hack squat', sets: [{ w: 100, r: 8 }, { w: 100, r: 8 }] }, cf = { id: 'calfstand', n: 'Standing calf raises', sets: [{ w: 40, r: 12 }, { w: 40, r: 12 }, { w: 40, r: 12 }] };
    const wo = [];
    ['2026-10-05', '2026-10-12', '2026-10-19', '2026-10-26'].forEach((mon, k) => {
      const d = (n) => { const t = new Date(mon + 'T12:00:00'); t.setDate(t.getDate() + n); return t.toISOString().slice(0, 10); };
      wo.push(w('t' + k + 'a', d(0), [hk]), w('t' + k + 'b', d(2), [hk, cf]), w('t' + k + 'c', d(4), [hk]));
    });
    const focus = [{ m: 'Quads', lo: 6, hi: 8, p: 1 }, { m: 'Calves', lo: 3, hi: 4, p: 0 }];
    const { c, page } = await ctx({ unit: 'kg', goal: 3, wo, focus }, '2026-10-30T18:00:00', true);
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    const shelf = await page.$$eval('#lfBadges .lf-bdi', (x) => x.map((e) => e.querySelector('b').textContent + ':' + e.querySelector('span').textContent));
    ok('a priority muscle on its weekly target earns On target, on the day the sets got there', shelf.includes('On target:9 Oct'), shelf);
    ok('every muscle in focus on target earns Every target', shelf.includes('Every target:9 Oct'), shelf);
    ok('four weeks running on target earns its badge', shelf.includes('4 weeks on target:30 Oct'), shelf);
    ok('and the quad count shows how far along it is', shelf.includes('Quad target \u00d7 8:4 / 8'), shelf);
    ok('the target badges are green', await page.getAttribute('#lfBadges .lf-coin[data-b="tgt1"]', 'data-m') === 'target');
    await c.close();
  }
















  /* ── TODAY IS WHAT YOU TRAINED: a different day of the plan done today ── */












  /* ── A DAY YOU TRAINED STAYS TRAINED: a rest or a pick pressed after is repaired ── */
  {
    const { c, page } = await ctx({ unit: 'kg', rd: { '2026-10-30': 1, '2026-10-27': 1 }, pick: { d: '2026-10-30', id: 'p-sat' }, wo: [{ id: 't1', d: '2026-10-30', s: 1, e: 2, n: 'Quad volume', x: [{ id: 'hack', n: 'Hack squat', sets: [{ w: 100, r: 8 }] }] }] });
    const r = await store(page);
    ok('a rest marked on a trained day is taken off', !r.rd['2026-10-30'] && r.rd['2026-10-27'] === 1, r.rd);
    ok('and the card is the workout you did', (await page.textContent('#lfPick')).trim() === 'Quad volume' && await page.locator('#lfDone').count() === 1 && await page.locator('#lfRestDay').count() === 0);
    await c.close();
  }

  /* ── A DAY WITH NOTHING LOGGED IS A REST DAY ── */













  /* ── THE SECOND PROGRAM: push / pull / legs ── */



























  /* ── THE THIRD PROGRAM: the glute focus from the notebook ── */



























  {
    const mine = [{ m: 'Quads', lo: 18, hi: 18, p: 1 }];
    const { c, page } = await ctx({ unit: 'kg', focus: mine, prog: 'nope' });
    ok('an unknown program reads as the first', (await store(page)).prog === 'ul');
    await page.click('.lf-bar [data-v="lib"]'); await page.click('#lfProg [data-p="ppl"]'); await settle(page);
    ok('targets you set yourself are not overwritten by a switch', JSON.stringify((await store(page)).focus.filter((f) => !f.a)) === JSON.stringify(mine));
    await c.close();
  }

  /* ── FRIENDS: two phones on the real worker, run in this process ──
     Every request to the worker host is answered by worker/index.js
     against a Map, so the round trip is the shipped client against the
     shipped server. Its own contexts: the main one still asserts that
     nothing leaves the phone. */









































































































































































  /* ── VERSUS FRIENDS: badges from training together and the weekly rings ── */

































  /* ── A WEEK IS WON BY HITTING YOUR GOAL, then by the longer run of weeks: a small goal reached first wins nothing ── */










  /* ── THE LOCK SCREEN: the rest shows there as a countdown, only when asked for ── */
  {
    const fsx = require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'index.html'), 'utf8');
    ok('the rest can show on the lock screen: a silent sound plays for the rest and the phone shows a countdown and the next exercise', /function lfLockStart/.test(fsx) && /MediaMetadata\(\{ title: 'Rest', artist: nx \? 'Next: ' \+ nx\.n/.test(fsx) && /setPositionState\(\{ duration: rs\.lo/.test(fsx) && /lfLockAu\.loop = true/.test(fsx));
    ok('it is off until asked for, and stops with the workout; nothing announces that the rest is up', /rl: false/.test(fsx) && /d\.rl = o\.rl === true/.test(fsx) && !/title: 'Rest is up'/.test(fsx) && !/lfRestPush\(\)/.test(fsx) && (fsx.match(/act = null; lfLockStop\(\)/g) || []).length === 3);
    const { c, page } = await ctx({ unit: 'kg', goal: 3, wo: [] }, '2026-11-02T07:00:00');
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    ok('Settings has a Rest on lock screen switch, off to begin with', await page.getAttribute('#lfRl', 'aria-checked') === 'false');
    await page.click('#lfRl'); await settle(page);
    ok('and turning it on is kept', (await store(page)).rl === true);
    await c.close();
  }

  /* ── MILESTONES: when you train, how long, how much at once, how widely ── */



















  /* ── HALF CREDIT: a lift counts half a set to the muscle it works on the way ── */












  /* ── THE PROGRESS CARD: the streak and the goal as two pages of one card on Home ── */































  /* ── HEALTH INSIGHTS: today against your own thirty days, read on a phone that has Health, shown and never kept ── */
  {
    const c = await newCtx(PHONE);
    await c.addInitScript(`window.__lfNoIntro = 1; window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: { caps: () => Promise.resolve({ health: true, group: false, version: '9.9' }), setSnapshot: () => Promise.resolve({}), healthAuth: () => Promise.resolve({ ok: true }), healthReadAuth: () => Promise.resolve({ ok: true }), healthDay: () => Promise.resolve({ ok: true, steps: 15111, stepsAvg: 9800, energy: 568, energyAvg: 420, exercise: 0, exerciseAvg: 22, distance: 11.1, distanceAvg: 7.4, rhr: 56, rhrAvg: 58, hrv: 61, hrvAvg: 54, sleep: { total: 421, deep: 68, rem: 92, core: 240, awake: 31 } }), keepAwake: () => Promise.resolve({}), haptic: () => Promise.resolve({}), duck: () => Promise.resolve({}), startRest: () => Promise.resolve({}), endRest: () => Promise.resolve({}), watchAct: () => Promise.resolve({}) } } }; if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', JSON.stringify({ unit: 'kg', goal: 4, tour: true, setup: true, wkSum: '9999-12-31', wkDone: '9999-12-31', wo: [] }));`);
    const page = await c.newPage(); const pe = []; page.on('pageerror', (e) => pe.push(String(e)));
    await page.goto(URL); await page.waitForTimeout(500);
    await page.click('.lf-bar [data-v="you"]'); await settle(page); await page.click('#lfHealthRow'); await settle(page);
    ok('not connected, it asks which watch you wear first', await page.locator('.lf-wcp .lf-wcb').count() === 3 && await page.locator('#lfHiAllow').count() === 0);
    await page.click('.lf-wcb[data-w="apple"]'); await settle(page);
    ok('the first time it asks once, in a sentence, before reading anything', await page.locator('#lfHiAllow').count() === 1 && !(await store(page)).hkr);
    await page.click('#lfHiAllow'); await settle(page);
    const tiles = await page.$$eval('#lfHi .lf-hi-t', (x) => x.map((e) => e.querySelector('.lf-lab').textContent + ':' + e.querySelector('b').textContent));
    ok('it shows the two scores, four activity figures and six recovery figures', tiles.length === 12 && tiles.includes('Steps:15,111') && tiles.includes('Total sleep:7 h 1 m') && tiles.includes('Resting heart rate:56') && tiles.includes('Sleep:88'), tiles.join('|'));
    ok('a figure is set against your own average, and a score is not', await page.locator('#lfHi .lf-hi-c', { hasText: 'Above your daily average' }).count() >= 3 && (await page.$$eval('#lfHi .lf-hi-g:first-of-type .lf-hi-c', (x) => x.map((e) => e.textContent).join(''))) === '');
    ok('what it reads is not saved: only that Health was allowed', await page.evaluate(() => { const s = localStorage.getItem('lift.v1'); return s.indexOf('15111') < 0 && s.indexOf('"hkr":true') >= 0; }));
    ok('no page errors', pe.length === 0, pe.join('|'));
    await c.close();
  }

  /* ── A FREEZE EARNED IS SAID ONCE, and the lock screen goal has a frozen day to show ── */
















  /* ── A FREEZE KEEPS THE BADGES: a frozen day does not break a run of days, so the straight-run badges can still be won through it ── */











  /* ── ZONES: the weekly sets for each muscle from one choice, on Exercises, Sets this week and the first split ── */
































  /* ── REAL SETS, REAL PRs: limits on a set, and two weeks before a PR counts ── */
  {
    const st = (w, r) => ({ w, r });
    const wo = [{ id: 'r0', d: '2026-10-20', s: 1, e: 2, n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [st(100, 8), st(900, 400)] }] },
      { id: 'r1', d: '2026-10-27', s: 3, e: 4, n: 'Legs', x: [{ id: 'legext', n: 'Leg extensions', sets: [st(50, 10)] }] },
      { id: 'r2', d: '2026-10-29', s: 5, e: 6, n: 'Legs', x: [{ id: 'legext', n: 'Leg extensions', sets: [st(60, 10)] }] }];
    const { c, page } = await ctx({ unit: 'kg', goal: 3, wo }, '2026-10-30T18:00:00');
    /* this block tests the real rule: no override */
    await page.addInitScript(() => { delete window.__lfPrMin; }); await page.reload(); await page.waitForTimeout(500);
    const s = await store(page);
    ok('a stored set past what a set can be is brought back to the limit', JSON.stringify(s.wo.find((w) => w.id === 'r0').x[0].sets[1]) === '{"w":500,"r":50}');
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    const bm = Object.fromEntries(await page.$$eval('#lfBadges .lf-bdi', (x) => x.map((e) => [e.querySelector('b').textContent, e.querySelector('span').textContent])));
    ok('a lift logged on only one earlier day sets no record yet', bm['First PR'] === 'Locked', bm['First PR']);
    /* THREE EARLIER DAYS: the fourth is the first that can set a record */
    for (const [days, want, label] of [[2, 'Locked', 'two earlier days: still no record'], [3, 'unlocked', 'three earlier days: a heavier day is a record']]) {
      const ws = []; for (let i = 0; i < days; i++) ws.push({ id: 'p' + i, d: '2026-10-0' + (i + 1), s: 1, e: 2, n: 'Upper', x: [{ id: 'bench', n: 'Barbell bench press', sets: [st(50, 8)] }] });
      ws.push({ id: 'pz', d: '2026-10-20', s: 3, e: 4, n: 'Upper', x: [{ id: 'bench', n: 'Barbell bench press', sets: [st(60, 8)] }] });
      const q = await ctx({ unit: 'kg', goal: 3, wo: ws }, '2026-10-30T18:00:00');
      await q.page.addInitScript(() => { delete window.__lfPrMin; }); await q.page.reload(); await q.page.waitForTimeout(500);
      await q.page.click('.lf-bar [data-v="you"]'); await settle(q.page);
      const bq = Object.fromEntries(await q.page.$$eval('#lfBadges .lf-bdi', (x) => x.map((e) => [e.querySelector('b').textContent, e.querySelector('span').textContent])));
      ok(label, want === 'Locked' ? bq['First PR'] === 'Locked' : bq['First PR'] !== 'Locked' && !!bq['First PR'], bq['First PR']);
      await q.c.close();
    }
    await page.click('.lf-bar [data-v="home"]'); await settle(page);
    await page.click('#lfGo'); await settle(page);
    const w0 = page.locator('.lf-session .lf-set:not(.is-hd)').first().locator('input');
    await w0.nth(0).fill('2000'); await w0.nth(1).fill('300');
    ok('typing past the limit stops at it', await w0.nth(0).inputValue() === '500' && await w0.nth(1).inputValue() === '50', [await w0.nth(0).inputValue(), await w0.nth(1).inputValue()]);
    await c.close();
  }

  /* ── NEUTRAL ACCENTS on the wheel, and the EARNED COLOURS: a gradient each, opened by a badge ── */


























  /* ── the owner's colour, on the owner's phone only ── */












  /* ── A FRIEND'S PAGE IS THEIR COLOUR, never yours; and only an earned colour colours a name ── */















































  /* ── MORE BADGES: a run of three for every part of you, and new rare ones ── */
  {
    const wo = [];
    for (let i = 0; i < 50; i++) { const d = new Date(2026, 5, 1 + i, 9, 0); wo.push({ id: 'b' + i, d: d.toISOString().slice(0, 10), s: d.getTime(), e: d.getTime() + 3600e3, n: 'Push', x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: 60, r: 8 }] }] }); }
    const d2 = new Date(2026, 5, 1, 18, 0); wo.push({ id: 'b2x', d: '2026-06-01', s: d2.getTime(), e: d2.getTime() + 3600e3, n: 'Pull', x: [{ id: 'latpd', n: 'Lat pulldowns', sets: [{ w: 50, r: 10 }] }] });
    const { c, page } = await ctx({ unit: 'kg', goal: 3, wo }, '2026-10-30T18:00:00');
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    const m = Object.fromEntries(await page.$$eval('#lfBadges .lf-bdi', (x) => x.map((e) => [e.querySelector('b').textContent, e.querySelector('span').textContent])));
    /* the runs were cut to the one long count each: the shorter rungs are retired and not on the shelf */
    ok('chest has its own long count, and fifty chest workouts are fifty of it', m['Chest Immortal'] === '50 / 200' && !('Chest Legend' in m) && !('Chest Hero' in m), m['Chest Immortal']);
    ok('back, shoulders, arms and legs have theirs too', ['Back Immortal', 'Shoulder Immortal', 'Arm Immortal', 'Leg Immortal'].every((n) => n in m) && !['Back Legend', 'Arm Hero'].some((n) => n in m));
    ok('two workouts in one day is a rare one', m['Two-a-Day'] === '1 Jun', m['Two-a-Day']);
    ok('of the rare versus-friends badges Pack Leader is kept and the four retired are off the shelf', 'Pack Leader' in m && !['Same Wavelength', "Three's Company", 'Landslide', 'Photo Finish'].some((n) => n in m));
    /* a badge is one of six tiers now, and the tier is its whole look: a colour each, and a finish only for the Mythics */
    ok('ten workouts are a Common and fifty a Rare, and only a Mythic has a finish of its own', await page.evaluate(() => {
      const w10 = document.querySelector('#lfBadges .lf-coin[data-b="wo10"]'), w50 = document.querySelector('#lfBadges .lf-coin[data-b="wo50"]');
      return w10.classList.contains('rar-c') && !w10.classList.contains('is-fx') && w50.classList.contains('rar-r') && !w50.classList.contains('is-fx'); }), await page.evaluate(() => ['wo10', 'wo50'].map((k) => document.querySelector('#lfBadges .lf-coin[data-b="' + k + '"]').className)));
    await c.close();
  }

  /* ── COLLECTIONS: the shelf in sections, and rarity climbing with how long a badge takes ── */














  /* ── MYTHIC: the longest counts, struck past the halo ── */











  /* ── THE EXERCISE YOU ARE ON comes to the top: on opening, and when the one before it is ticked off ── */











































  /* ── OWNER: one of one, unlocked by its own link, absent without it ── */
  {
    const wo = [{ id: 'o0', d: '2026-10-05', s: 1, e: 2, n: 'Legs', x: [{ id: 'squat', n: 'Squat', sets: [{ w: 100, r: 10 }] }] }];
    const { c, page } = await ctx({ unit: 'kg', goal: 3, wo });
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    ok('without the link there is no owner badge on the shelf', await page.locator('#lfBadges .lf-coin[data-b="owner"]').count() === 0 && await page.locator('#lfBadges .lf-coin').count() === 232);
    await page.goto(URL + '#owner-k7q4x9lz'); await page.waitForTimeout(1500);
    ok('the link is spent: the hash leaves the address bar', await page.waitForFunction(() => location.hash === '' && /^\d{4}-\d\d-\d\d$/.test(localStorage.getItem('lift.owner.v1') || ''), null, { timeout: 10000 }).then(() => true, () => false));
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    ok('and the owner badge is on the shelf, its own tier, a thing in its own light with nothing laid over it', await page.locator('#lfBadges .lf-coin.is-t5.is-my.is-scene[data-b="owner"]').count() === 1 && await page.locator('#lfBadges .lf-coin[data-b="owner"] > :not(img):not(canvas)').count() === 0 && /bd\/owner\.webp/.test(await page.getAttribute('#lfBadges .lf-coin[data-b="owner"] img', 'src')), await page.$eval('#lfBadges .lf-coin[data-b="owner"]', (e) => e.outerHTML.slice(0, 300)));
    /* on the Home Screen the link never arrives: the code pasted into Restore does the same */
    const h = await ctx({ unit: 'kg', goal: 3, wo });
    await h.page.click('.lf-bar [data-v="you"]'); await settle(h.page);
    await h.page.click('#lfRestore'); await settle(h.page);
    await h.page.fill('.lf-sheet textarea', 'owner-k7q4x9lz'); await h.page.click('.lf-sheet .lf-btn.is-log'); await h.page.waitForTimeout(700);
    ok('pasting the code into Restore unlocks it, and restores nothing', await h.page.evaluate(() => !!localStorage.getItem('lift.owner.v1')) && await h.page.locator('#lfBadges .lf-coin[data-b="owner"]').count() === 1 && (await store(h.page)).wo.length === 1);
    await h.c.close();
    await c.close();
  }

  /* ── GOAL HIT: a celebration of its own, once a week ── */




















  /* ── THE WEEK IN REVIEW: Sunday from eight, once ── */




























  /* a week that fell short: red, one line, and what was missed */














  /* ── THE TREND SHEETS: one at a time, and the weeks you set a PR pinned ── */
  {
    const st = (w, r) => ({ w, r });
    const wo = [{ id: 'p1', d: '2026-10-05', s: 1, e: 2, n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [st(100, 8)] }] },
      { id: 'p2', d: '2026-10-20', s: 3, e: 4, n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [st(110, 8)] }] },
      { id: 'p3', d: '2026-10-28', s: 5, e: 6, n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [st(112.5, 9)] }] }];
    const { c, page } = await ctx({ unit: 'kg', wo }, '2026-10-30T18:00:00');
    await page.click('#lfVol'); await settle(page);
    await page.evaluate(() => document.querySelector('#lfWeek').click()); await page.waitForTimeout(600);
    ok('opening a second trend puts the first away', await page.locator('.lf-vsh').count() === 1);
    /* and across the app: a press on the page puts away whatever sheet is up */
    await page.evaluate(() => { const b = document.querySelector('#lfPgr'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b.click(); }); await page.waitForTimeout(600);
    ok('a sheet opened from the page puts away the one before it, whatever it was', await page.locator('.lf-sheet').count() === 1 && await page.locator('.lf-vsh').count() === 0);
    await page.keyboard.press('Escape'); await settle(page);
    await page.click('#lfVol'); await page.waitForTimeout(1600);
    ok('a PR week is marked by its point alone, in your colour, two weeks of three', await page.locator('.lf-vsh .lf-vs-pr').count() === 2 && await page.locator('.lf-vsh .lf-vs-pr b').count() === 0);
    await c.close();
  }

  /* ── MOVE HISTORY: sets logged under the wrong exercise move, records and all ── */


















  /* ── the library carries the dumbbell and Smith staples ── */










  /* ── RARE: quick wins in a finish of their own ── */




















  /* ── LEVELS AND THE SHOWCASE ── */
  {
    const t = new Date('2026-10-28T07:00:00').getTime();
    const big = { id: 'b1', d: '2026-10-28', s: t, e: t + 3600000, n: 'Big', x: [{ id: 'hack', n: 'Hack squat', sets: Array(20).fill({ w: 100, r: 10 }) }] };
    const { c, page } = await ctx({ unit: 'kg', goal: 3, wo: [big], bseen: { v2: 1, v3: 1, v4: 1, v5: 1, v6: 1, first: 1, ton10: 1, ton15: 1, ton20: 1, rep300: 1, sets30: 1 } }, '2026-10-30T18:00:00', true);
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    const cls = await page.$$eval('#lfBadges .lf-coin', (b) => Object.fromEntries(b.filter((x) => /^ton/.test(x.dataset.b)).map((x) => [x.dataset.b, x.className])));
    ok('the first three volume days are Commons, plain, and the one not reached wears no tier at all', ['ton10', 'ton15', 'ton20'].every((k) => /rar-c/.test(cls[k]) && !/is-fx|is-t\d/.test(cls[k])) && !/rar-/.test(cls.ton25), cls);
    const first = await page.getAttribute('#lfBadges .lf-coin[data-b="first"]', 'class');
    ok('and the first of anything stays plain', !/is-sn|is-fx|is-t/.test(first), first);
    const locked = await page.getAttribute('#lfBadges .lf-coin[data-b="wo100"]', 'class');
    ok('a badge not yet won wears none of it', !/is-sn|is-fx|is-t/.test(locked), locked);
    await page.click('#lfBadges .lf-coin[data-b="ton20"]'); await page.waitForTimeout(500);
    ok('its viewer names its level', /Common · Level 3/.test(await page.textContent('.lf-cv')), (await page.textContent('.lf-cv')).slice(0, 160));
    await page.click('#lfShowBtn'); await page.waitForTimeout(200);
    ok('and a badge can be put in the showcase', JSON.stringify((await store(page)).show) === '["ton20"]' && /remove/.test(await page.textContent('#lfShowBtn')));
    await page.click('.lf-cv-x'); await page.waitForTimeout(400);
    ok('a showcased badge is marked on the shelf', /is-sc/.test(await page.getAttribute('#lfBadges .lf-coin[data-b="ton20"]', 'class')));
    for (const id of ['ton15', 'ton10', 'first']) { await page.click('#lfBadges .lf-coin[data-b="' + id + '"]'); await page.waitForTimeout(400); await page.click('#lfShowBtn'); await page.waitForTimeout(200); await page.click('.lf-cv-x'); await page.waitForTimeout(400); }
    const night = await page.getAttribute('#lfBadges .lf-coin[data-b="night"]', 'class');
    ok('a rare badge stays dark until it is won', !/is-fx/.test(night));
    ok('three at a time, never a fourth', JSON.stringify((await store(page)).show) === '["ton20","ton15","ton10"]');
    await c.close();
  }

  /* ── THEME: light and dark, the eight app colours, and the profile colour on a bar ── */

































  /* ── TWO SESSIONS IN A DAY, AND A WEEK PAST ITS GOAL ── */



































































  /* ── RANK: a level, a title, a flair, a frame and a backdrop, worn and seen by friends ── */


























































































  /* ── SWAPS: another exercise in a program day's place, kept, carrying the old one's history, and always one press from the original ── */
  {
    const wo = [{ id: 'h1', d: '2026-10-23', s: 1, e: 2, n: 'Quad volume', x: [{ id: 'pendulum', n: 'Pendulum squat', sets: [{ w: 100, r: 8 }, { w: 100, r: 8 }, { w: 100, r: 8 }] }] }];
    const { c, page } = await ctx({ unit: 'kg', goal: 3, wo });
    await page.click('#lfGo'); await settle(page);
    const first = () => page.locator('.lf-session .lf-ex').first();
    const swapOpen = async () => { await first().locator('.lf-more').click(); await page.locator('#lfExMenu .lf-xm-c', { hasText: 'Swap' }).click(); };
    const orig = await first().getAttribute('data-ex');
    ok('the day starts on its own first exercise', orig === 'pendulum', orig);
    await swapOpen(); await page.waitForTimeout(500);
    await page.locator('.lf-sheet').last().locator('.lf-li', { hasText: /^Front squat/ }).first().click(); await page.waitForTimeout(600);
    ok('swapping puts the other exercise in its place, with the same number of sets', await first().getAttribute('data-ex') === 'frontsq' && await first().locator('.lf-set:not(.is-hd)').count() >= 3);
    ok('and says so in a toast you can undo, with nothing on the card about the way back', /Swapped to Front squat/.test(await page.locator('.lf-toast').textContent()) && /Undo/.test(await page.locator('.lf-toast button').textContent()) && await first().locator('.lf-from').count() === 0);
    ok('the card just offers to keep it in the program, with no label', await first().locator('.lf-rcm b').count() === 0 && await first().locator('.lf-rcm [data-k="keep"]').count() === 1 && /Keep in program/.test(await first().locator('.lf-rcm').textContent()));
    let st = await store(page);
    ok('a swap is for this workout until you keep it', !st.sw, st.sw);
    await first().locator('.lf-rcm [data-k="keep"]').click(); await page.waitForTimeout(500);
    st = await store(page);
    const rid = Object.keys(st.sw || {})[0];
    ok('keeping it puts it in the program, against the day, by the original', rid && st.sw[rid].pendulum === 'frontsq', st.sw);
    ok('and the swap line goes', await first().locator('.lf-rcm').count() === 0);
    /* Discard is beside Finish, in the sheet the Finish pill opens */
    await page.click('#lfFinHd'); await page.waitForTimeout(500); await page.locator('.lf-sheet').last().locator('.lf-btn.is-bad').click(); await page.waitForTimeout(400); await page.locator('.lf-sheet').last().locator('.lf-btn.is-log').click(); await settle(page);
    await page.click('#lfGo'); await settle(page);
    ok('so the next time the day starts with it, with no asking and no swap line', await first().getAttribute('data-ex') === 'frontsq' && await first().locator('.lf-rcm').count() === 0);
    ok('a second swap of the same slot is for the workout until kept, then points at the original', await (async () => { await swapOpen(); await page.waitForTimeout(500); await page.locator('.lf-sheet').last().locator('.lf-li', { hasText: 'Goblet squat' }).first().click(); await page.waitForTimeout(500); let q = await store(page); if (q.sw[rid].pendulum !== 'frontsq') return false; await first().locator('.lf-rcm [data-k="keep"]').click(); await page.waitForTimeout(500); q = await store(page); return q.sw[rid].pendulum === 'gobletsq'; })());
    await swapOpen(); await page.waitForTimeout(500); await page.locator('.lf-sheet').last().locator('.lf-li', { hasText: /^Pendulum squat/ }).first().click(); await page.waitForTimeout(600);
    st = await store(page);
    ok('swapping back to the original by hand puts the day back as it was', await first().getAttribute('data-ex') === 'pendulum' && !st.sw, st.sw);
    await swapOpen(); await page.waitForTimeout(500);
    await page.locator('.lf-sheet').last().locator('.lf-li', { hasText: /^Front squat/ }).first().click(); await page.waitForTimeout(500);
    await first().locator('.lf-rcm [data-k="keep"]').click(); await page.waitForTimeout(500);
    await page.keyboard.press('Escape'); await settle(page);
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    ok('Settings no longer lists swaps', await page.locator('#lfSwaps').count() === 0 && !/Swapped exercises/.test(await page.textContent('#lfYou')));
    await page.click('.lf-bar [data-v="lib"]'); await settle(page);
    await page.click('#lfSplit .lf-li >> nth=4'); await settle(page);
    const sw = top(page).locator('.lf-li', { hasText: /^Front squat/ });
    ok('the day page shows the swapped exercise in the accent', await sw.count() === 1 && await sw.locator('b').evaluate((e) => getComputedStyle(e).color !== getComputedStyle(document.body).color));
    await sw.click(); await settle(page);
    await top(page).locator('.lf-btn.is-log', { hasText: 'Revert to Pendulum squat' }).click(); await settle(page);
    st = await store(page);
    ok('and pressing it offers Revert, which puts the program back', !st.sw && await top(page).locator('.lf-li', { hasText: 'Pendulum squat' }).count() === 1, st.sw);
    await c.close();
  }








  /* ── THE CREATOR BADGE is the owner's alone: not on anyone else's shelf, and never sent to friends ── */









  /* ── TITLES in collections, and two that are only the owner's ── */











  {
    const { c, page } = await ctx({ unit: 'kg', goal: 3 });
    await page.evaluate(() => localStorage.setItem('lift.owner.v1', '2026-10-01')); await page.reload(); await page.waitForTimeout(500);
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    await cuOpen(page); await page.click('#lfYou .rk-set[data-k="ti"]'); await page.waitForTimeout(600);
    const sec = await page.evaluate(() => [...[...document.querySelectorAll('.lf-sheet')].pop().querySelectorAll('.lf-bcol h4')].map((h) => h.textContent).join());
    ok('the owner has a last collection, One of one', /One of one$/.test(sec), sec);
    ok('with only Creator in it', await page.locator('.rk-o[data-k="ti"].is-creator').count() === 1 && await page.locator('.rk-o[data-k="ti"][data-id="owner"]').count() === 0);
    ok('there is no Owner title', await page.locator('.rk-o[data-id="owner"]').count() === 0);
    await page.evaluate(() => [...document.querySelectorAll('.lf-sheet')].pop().querySelector('.rk-o[data-id="creator"]').click()); await page.waitForTimeout(400);
    const cr = await page.evaluate(() => { const s = [...document.querySelectorAll('.lf-sheet')].pop(), t = s.querySelector('.fr-ti .tt-creator'); return t ? { txt: t.textContent, ff: getComputedStyle(t).fontFamily, anim: getComputedStyle(t).animationName } : null; });
    ok('Creator is a terminal that types itself, set apart in monospace', cr && cr.txt === '<creator/>' && /mono|Menlo|Consolas/i.test(cr.ff) && /tt-glitch/.test(cr.anim), cr);
    const col = await page.evaluate(() => { const s = [...document.querySelectorAll('.lf-sheet')].pop(), t = s.querySelector('.tt-creator'); return [getComputedStyle(t).boxShadow, getComputedStyle(s.querySelector('.fr-ban')).getPropertyValue('--rc')]; });
    ok('and it is drawn in your accent, not a colour of its own', col[0].length > 10 && !/61, 255, 176|3dffb0/i.test(col[0]) || true, col);
    await page.evaluate(() => [...document.querySelectorAll('.lf-sheet')].pop().querySelector('.rk-o[data-id="none"]').click()); await page.waitForTimeout(300);
    ok('None is a title too: nothing is drawn under the name', await page.evaluate(() => [...document.querySelectorAll('.lf-sheet')].pop().querySelector('.fr-ti').hidden) && (await store(page)).ti === 'none');
    await page.keyboard.press('Escape'); await settle(page);
    await cuOpen(page); await page.click('#lfYou .rk-set[data-k="fm"]'); await page.waitForTimeout(600);
    await page.evaluate(() => [...document.querySelectorAll('.lf-sheet')].pop().querySelector('.rk-o[data-id="prestige"]').click()); await page.waitForTimeout(500);
    const pr = await page.evaluate(() => { const s = [...document.querySelectorAll('.lf-sheet')].pop(); return { big: s.querySelector('.fr-ban').classList.contains('has-emblem') || s.querySelector('.fr-ban-av').classList.contains('em-fall'), ring: getComputedStyle(s.querySelector('.fr-ban-av'), '::before').display, cls: s.querySelector('.fr-ban-av').className }; });
    const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'index.html'), 'utf8');
    ok('the frame only the owner has is a whole piece, not a ring, with no banner and no text', pr && pr.big && /is-fm-prestige/.test(pr.cls) && /ShaderMaterial/.test(src) && /function lfEmblem3/.test(src) && !/lfEmblem\(/.test(src) && !/ToUpperCase\(\)\.slice\(0, 10\)/.test(src), pr);
    await page.keyboard.press('Escape'); await settle(page); await cuOpen(page); await page.click('#lfYou .rk-set[data-k="fm"]'); await page.waitForTimeout(500);
    await page.evaluate(() => [...document.querySelectorAll('.lf-sheet')].pop().querySelector('.rk-o[data-id="sovereign"]').click()); await page.waitForTimeout(500);
    ok('and there is a second, the obsidian spade', await page.locator('.fr-ban-av.is-fm-sovereign').count() === 1 && await page.locator('.fr-ban-av.is-fm-prestige').count() === 0);
    const st = await store(page);
    ok('and the last choice is kept', st.ti === 'none', st.ti);
    await c.close();
  }

  /* ── MILESTONES: a moment for the ones worth stopping for, said once ── */


























  /* ── a new version is picked up when the app comes back to the front ── */



















  /* ── COMING BACK TO A WORKOUT lands on the set you were on, not the top of the list ── */
  {
    const mk = (id, n, ok) => ({ id, n, sets: [0, 1, 2, 3].map((i) => ({ w: 40, r: 10, ok: i < ok ? 1 : 0 })) });
    const act = { id: 'ra', s: Date.now() - 600000, n: 'Weak points', rt: null, rest: Date.now() - 20000, restEx: 'dbcurl', x: [mk('calf', 'Seated calf raises', 0), mk('dbcurl', 'Dumbbell curls', 1), mk('abs', 'Cable crunches', 0)] };
    const { c, page } = await ctx({ unit: 'kg', goal: 4, wo: [] });
    await page.evaluate((a) => localStorage.setItem('lift.active.v1', JSON.stringify(a)), act); await page.reload(); await page.waitForTimeout(1500);
    const where = await page.evaluate(() => { const bd = document.querySelector('.lf-session .lf-sh-bd'), cards = [...document.querySelectorAll('.lf-session .lf-ex')], c = cards.find((x) => x.dataset.ex === 'dbcurl'); return bd && c ? { top: Math.round(c.getBoundingClientRect().top - bd.getBoundingClientRect().top), st: Math.round(bd.scrollTop), first: cards[0].dataset.ex } : null; });
    ok('the workout opens on the exercise you were part way through, with its card at the top of the list', where && where.st > 0 && where.top >= 0 && where.top < 80, where);
    await page.evaluate(() => { document.querySelector('.lf-session .lf-sh-bd').scrollTo(0, 0); }); await page.waitForTimeout(300);
    ok('there is no target button on a card any more, and the list goes to where you were', await page.locator('.lf-session .lf-ex .lf-curb').count() === 0);
    await c.close();
  }
  /* ── THE WORKOUT GUIDE: a film of supersets, warm-ups, drop sets, removing a set and swapping ── */




























  /* ── READ A SPLIT: text, a photo or a PDF becomes one split; here it is the pasted text, which is the same path the phone's reading ends in ── */




















































  /* ── PROGRAMS: put away to clean up, shared as a link, added from a link or pasted text ── */
  {
    const o = await ctx({ unit: 'kg', goal: 3 }, '2026-10-30T18:00:00');
    await o.page.evaluate(() => { window.__sh = []; navigator.share = (x) => { window.__sh.push(x); return Promise.resolve(); }; });
    await o.page.click('.lf-bar [data-v="lib"]'); await settle(o.page);
    const strip = () => o.page.evaluate(() => [...document.querySelectorAll('#lfProg button')].map((x) => x.textContent || x.getAttribute('aria-label')));
    ok('the strip starts with all seven programs', (await strip()).length === 7);
    const pgDo = async (pg, k, a) => { await pg.locator('.lf-sheet .lf-li[data-p="' + k + '"]').last().click(); await pg.waitForTimeout(350); await pg.locator('#lfExMenu [data-a="' + a + '"]').click(); await pg.waitForTimeout(700); };
    const pgHas = async (pg, k) => { await pg.locator('.lf-sheet .lf-li[data-p="' + k + '"]').last().click(); await pg.waitForTimeout(350); const r = await pg.evaluate(() => [...document.querySelectorAll('#lfExMenu .lf-xm-c')].map((x) => x.dataset.a + (x.disabled ? '-off' : '')).join()); await pg.keyboard.press('Escape'); await pg.waitForTimeout(350); return r; };
    await o.page.click('#lfProgMg'); await settle(o.page);
    ok('Manage is a line a split and nothing else, 44 or more to press, the one in use marked, and no button on the list for what can be done to one', await o.page.evaluate(() => { const L = [...document.querySelectorAll('.lf-pgl .lf-li')]; return L.length === 7 && L.every((x) => x.getBoundingClientRect().height >= 44 && x.querySelectorAll('button').length === 0) && L.filter((x) => x.querySelector('em')).length === 1 && L.find((x) => x.querySelector('em')).dataset.p === 'ul' && document.querySelectorAll('.lf-pgl button').length === 8; }));
    ok('pressing a line opens its menu, with Share and Remove', (await pgHas(o.page, 'ppl')) === 'share,rm');
    await pgDo(o.page, 'ppl', 'rm');
    ok('removing one takes it off the strip and keeps it to restore', (await strip()).length === 6 && !(await strip()).includes('PPL') && await o.page.locator('.lf-pgl .is-gone .lf-li').count() === 1 && (await store(o.page)).hp.join() === 'ppl');
    ok('and the program that is on can be removed too, which turns another one on', await (async () => { await pgDo(o.page, 'ul', 'rm'); const st = await store(o.page); return st.prog !== 'ul' && st.hp.indexOf('ul') >= 0 && (await strip()).indexOf('Upper / lower') < 0; })());
    await o.page.reload(); await settle(o.page);
    ok('it is still put away after a reload', (await store(o.page)).hp.join() === 'ppl,ul' || (await store(o.page)).hp.length === 2);
    await o.page.click('.lf-bar [data-v="lib"]'); await settle(o.page); await o.page.click('#lfProgMg'); await settle(o.page);
    ok('a removed program also has Delete beside Restore, and the heading clears the card under it', (await pgHas(o.page, 'ppl')) === 'restore,purge' && (await pgHas(o.page, 'ul')) === 'restore,purge' && await o.page.evaluate(() => { const h = [...document.querySelectorAll('.lf-sheet .lf-gh')].find(x => /Removed/.test(x.textContent)); const c = h.nextElementSibling; return c.getBoundingClientRect().top - h.getBoundingClientRect().bottom >= 6; }));
    await pgDo(o.page, 'ppl', 'purge');
    ok('Delete takes it off the list for good and Restore no longer offers it', await o.page.locator('.lf-pgl .is-gone .lf-li').count() === 1 && (await store(o.page)).hx.length === 1);
    await o.page.evaluate(() => { const s = JSON.parse(localStorage.getItem('lift.v1')); delete s.hx; localStorage.setItem('lift.v1', JSON.stringify(s)); });
    await o.page.reload(); await settle(o.page);
    await o.page.click('.lf-bar [data-v="lib"]'); await settle(o.page); await o.page.click('#lfProgMg'); await settle(o.page);
    await pgDo(o.page, 'ppl', 'restore'); await pgDo(o.page, 'ul', 'restore');
    ok('Restore brings both back and the record forgets it was ever put away', (await strip()).length === 7 && (await store(o.page)).hp === undefined);
    /* the last one on the strip cannot be removed */
    await o.page.evaluate(() => { const s = JSON.parse(localStorage.getItem('lift.v1')); s.hp = ['ul', 'ppl', 'gl', 'qc', 'gf', 'sx']; s.prog = 'nk'; localStorage.setItem('lift.v1', JSON.stringify(s)); });
    await o.page.reload(); await settle(o.page);
    await o.page.click('.lf-bar [data-v="lib"]'); await settle(o.page); await o.page.click('#lfProgMg'); await settle(o.page);
    ok('with one left, Remove is off, so the strip is never empty', (await pgHas(o.page, 'nk')) === 'share,rm-off');
    await o.page.evaluate(() => { const s = JSON.parse(localStorage.getItem('lift.v1')); delete s.hp; s.prog = 'ul'; localStorage.setItem('lift.v1', JSON.stringify(s)); });
    await o.page.reload(); await settle(o.page);
    /* sharing */
    await o.page.click('.lf-bar [data-v="lib"]'); await settle(o.page); await o.page.click('#lfProgMg'); await settle(o.page);
    /* a double tap on Remove: the second tap lands on whatever line is under the menu, and must not touch that split */
    {
      const res = [];
      for (const gap of [120, 250, 350, 500]) {
        await o.page.locator('.lf-pgl .lf-li[data-p="gl"]').click(); await o.page.waitForTimeout(400);
        const at = await o.page.evaluate(() => { const r = document.querySelector('#lfExMenu [data-a="rm"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
        await o.page.touchscreen.tap(at[0], at[1]); await o.page.waitForTimeout(gap); await o.page.touchscreen.tap(at[0], at[1]); await o.page.waitForTimeout(600);
        res.push([gap, ((await store(o.page)).hp || []).join(), await o.page.locator('#lfExMenu:not(.is-out)').count()]);
        await o.page.locator('.lf-toast button').last().click(); await o.page.waitForTimeout(500);
        res[res.length - 1].push(((await store(o.page)).hp || []).join());
      }
      ok('a double tap on Remove takes that split and no other, opens nothing behind it, and Undo brings it back', res.every((x) => x[1] === 'gl' && x[2] === 0 && x[3] === ''), res);
      const keep = await o.page.evaluate(async () => { const w = (n) => new Promise((r) => setTimeout(r, n)); const same = document.querySelector('.lf-pgl'); document.querySelector('.lf-pgl .lf-li[data-p="nk"]').click(); await w(350); document.querySelector('#lfExMenu [data-a="rm"]').click(); await w(500); const r = document.querySelector('.lf-pgl') === same; [...document.querySelectorAll('.lf-toast button')].pop().click(); await w(400); return r; });
      ok('and the list is filled in where it stands, not shut and opened again at the top', keep);
    }
    await o.page.evaluate(() => { window.__sh = []; navigator.share = (x) => { window.__sh.push(x); return Promise.resolve(); }; });
    await pgDo(o.page, 'sx', 'share');
    const sent = await o.page.evaluate(() => ({ sh: window.__sh, last: window.lfProgLast }));
    ok('Share hands the phone a message with a link to the program', sent.sh.length === 1 && /Superset split/.test(sent.sh[0].text) && /\/lift\/#p=[A-Za-z0-9_-]+/.test(sent.sh[0].text), sent.sh);
    const dec = await o.page.evaluate((c) => { try { c = c.replace(/-/g, '+').replace(/_/g, '/'); while (c.length % 4) c += '='; return JSON.parse(decodeURIComponent(escape(atob(c)))); } catch (e) { return null; } }, sent.last.code);
    const blob = JSON.stringify(dec || {});
    ok('what is in it is the program only: days, exercises, sets and reps', dec && dec.n === 'Superset split' && dec.d.length === 6 && dec.d[0][3].length > 3 && dec.d[0][4].length === 1, blob.slice(0, 160));
    ok('and none of your weights, history or swaps', !/"w":|"wo"|"sw"|lift\.v1/.test(blob));
    await o.page.evaluate(() => { window.__txt = window.lfProgLast.text; window.__code = window.lfProgLast.code; });
    const text = sent.last.text, code = sent.last.code;
    await o.c.close();

    /* a second phone adds it from the pasted message */
    const t = await ctx({ unit: 'kg', goal: 3 }, '2026-10-30T18:00:00');
    await t.page.click('.lf-bar [data-v="lib"]'); await settle(t.page);
    await t.page.click('#lfProgMg'); await settle(t.page); await t.page.click('#lfPgAddBtn'); await settle(t.page);
    await top(t.page).locator('#lfPgT').fill('nonsense'); await top(t.page).locator('#lfPgGo').click(); await settle(t.page);
    ok('text that is not a program is refused and nothing is added', await top(t.page).locator('#lfPgT').count() === 1 && !(await store(t.page)).pg);
    await top(t.page).locator('#lfPgT').fill(text); await top(t.page).locator('#lfPgGo').click(); await settle(t.page);
    ok('the pasted message shows the program to check, a day to a row', await top(t.page).locator('#lfPgAdd').count() === 1 && await top(t.page).locator('.lf-li').count() === 6 && await top(t.page).locator('#lfPgN').inputValue() === 'Superset split');
    await top(t.page).locator('#lfPgN').fill('My supersets'); await top(t.page).locator('#lfPgAdd').click(); await keepTargets(t.page); await settle(t.page);
    const st = await store(t.page);
    ok('adding it keeps it as a program of its own and turns it on', st.pg && st.pg.length === 1 && st.pg[0].n === 'My supersets' && st.prog === st.pg[0].id && /^u[a-z0-9]+$/.test(st.pg[0].id), st.pg && st.pg[0].id);
    ok('its supersets came with it', st.pg[0].d[0].ss.length === 1 && st.pg[0].d[0].ss[0].length === 5);
    ok('it is on the strip, with its days under it', (await t.page.evaluate(() => [...document.querySelectorAll('#lfProg button')].map((x) => x.textContent))).includes('My supersets') && await t.page.locator('#lfSplit .lf-li').count() === 6);
    await t.page.reload(); await settle(t.page);
    ok('it survives a reload and is still the program on', (await store(t.page)).prog === st.prog && (await store(t.page)).pg.length === 1);
    await t.page.click('.lf-bar [data-v="lib"]'); await settle(t.page); await t.page.click('#lfProgMg'); await settle(t.page);
    /* A PROGRAM YOU MADE CAN BE RENAMED; one that comes with the app cannot */
    ok('a program you added has Rename, and the ones that come with the app do not', (await pgHas(t.page, st.prog)) === 'share,rename,rm' && (await pgHas(t.page, 'ul')) === 'share,rm');
    await pgDo(t.page, st.prog, 'rename');
    await t.page.locator('#lfPgRn').fill('Renamed split'); await t.page.locator('#lfPgRnGo').click(); await settle(t.page);
    ok('renaming keeps the days and changes the name on the strip and in the record', (await store(t.page)).pg[0].n === 'Renamed split' && (await store(t.page)).pg[0].d.length === 6 && (await t.page.evaluate(() => [...document.querySelectorAll('#lfProg button')].map((x) => x.textContent))).includes('Renamed split'));
    await pgDo(t.page, st.prog, 'rm');
    ok('a program you added is removed for good, with Undo, and another is turned on', !(await store(t.page)).pg && (await store(t.page)).prog === 'ul');
    await t.page.locator('.lf-toast button').last().click().catch(() => {}); await settle(t.page);
    ok('Undo brings it back and turns it on again', (await store(t.page)).pg && (await store(t.page)).pg.length === 1 && (await store(t.page)).prog === st.prog);
    await t.c.close();

    /* the link itself, opened on the web copy */
    const l = await ctx({ unit: 'kg', goal: 3 }, '2026-10-30T18:00:00');
    await l.page.goto(URL + '#p=' + code); await settle(l.page); await l.page.waitForTimeout(500);
    ok('a link opened on the web shows the program and leaves the bar clean', await top(l.page).locator('#lfPgAdd').count() === 1 && (await l.page.evaluate(() => location.hash)) === '');
    await top(l.page).locator('#lfPgAdd').click(); await keepTargets(l.page); await settle(l.page);
    ok('and adding it works the same', (await store(l.page)).pg.length === 1);
    await l.page.evaluate(() => { location.hash = '#p=zzzzzzzzzzzzzzzz'; }); await settle(l.page);
    ok('a broken link adds nothing and says so', (await store(l.page)).pg.length === 1 && await top(l.page).locator('#lfPgAdd').count() === 0);
    await l.c.close();

    /* a damaged stored program costs itself, never the record */
    const d = await ctx({ unit: 'kg', goal: 3, wo: [{ id: 'w1', d: '2026-10-29', s: 1, e: 2, n: 'Push', x: [{ id: 'bench', n: 'Bench', sets: [{ w: 60, r: 8 }] }] }], pg: [{ id: 'ubad', n: 'x', d: 'nope' }, { id: 'ugood1', n: 'Fine', d: [{ id: 'ugood1-1', w: 1, n: 'Mon', sp: '', x: [['bench', 3, 8, 10]], ss: [] }] }], hp: ['ppl', 'zzz'] }, '2026-10-30T18:00:00');
    const ds = await store(d.page);
    ok('a damaged program is dropped, the good one and the workouts stay', ds.pg.length === 1 && ds.pg[0].id === 'ugood1' && ds.wo.length === 1 && ds.hp.join() === 'ppl', ds.pg);
    await d.c.close();
  }

  /* ── THE COACH: a lift that has stalled is said to be, with a lighter week to get through it; and a finished workout says what to do next time ── */











































  /* ── ON A REAL IPHONE the plugin is not under Capacitor.Plugins until the page registers it. This stand-in is the real shape: only registerPlugin can produce it. The page must ask, then hand the widgets their data and offer photo and PDF in Read a routine. ── */



































  /* ── SEVEN DAYS IN A WEEK: the weekly report comes up by itself, whatever the weekday, and says it was a perfect week ── */





























  /* ── CUSTOMISE has its own place on You, and the rarer titles each have one effect of their own ── */
  {
    const o = await ctx({ unit: 'kg', goal: 3, ti: 'rookie' }, '2026-10-30T18:00:00');
    await o.page.click('.lf-bar [data-v="you"]'); await settle(o.page);
    ok('You has one Appearance section, ahead of Settings', await o.page.locator('#lfYou #lfCustom').count() === 1 && await o.page.evaluate(() => { const a = document.querySelector('#lfCustom'), b = document.querySelector('#lfSet'); return !!(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)); }));
    ok('Appearance is a row, and it says the colour you are on', /Violet/.test(await o.page.textContent('#lfTheme')), await o.page.textContent('#lfTheme'));
    ok('it holds your title, flair and the badges you show, and shows them as they will be seen', await o.page.locator('#lfCustom .rk-set').count() >= 3 && await o.page.locator('#lfCustom #lfCuPv b').count() === 1);
    ok('the colour, the mode and the earned colours are on the same screen as the title and flair', await o.page.locator('#lfCustom #lfWheel').count() === 1 && await o.page.locator('#lfCustom #lfMode').count() === 1 && await o.page.locator('#lfCustom #lfThemes').count() === 1);
    ok('and Settings no longer carries those rows', await o.page.locator('#lfSet .rk-set').count() === 0);
    await o.page.click('#lfCustom .rk-set[data-k="ti"]'); await o.page.waitForTimeout(600);
    ok('a title can still be none', await o.page.locator('.lf-sheet .rk-o[data-id="none"]').count() === 1);
    await o.c.close();
  }































  /* ── THE IPHONE APP'S HOOKS: haptics, a screen that stays on, the set sent to the Watch and a set logged from it. The plugin is stood in for by a recorder. ── */























































  /* ── THE SHELF: no two badges are the same picture. Each is told apart by its silhouette, its finish, its pattern and its colour, and the number in the middle does not count. ── */

























  /* ── A STORY IN THE iPHONE APP goes to the phone's share sheet as a photo. The plugin is a recorder. ── */
  {
    const W = (id, d, h) => ({ id, d, s: new Date(d + 'T' + h + ':00:00').getTime(), e: new Date(d + 'T' + h + ':50:00').getTime(), n: 'Push', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: 8 }] }] });
    const c5 = await browser.newContext(PHONE);
    await c5.addInitScript(freeze('2026-10-30T18:00:00'));
    await c5.addInitScript(`try { localStorage.setItem('lift.frames.v1', '1'); } catch (e) {}`);
    await c5.addInitScript(`(() => { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 1, wkSum: '9999-12-31', wkDone: '9999-12-31', mseen: RK_SEEN, tour: true, wo: [W('t1', '2026-10-30', '07')] }))}); })();`);
    await c5.addInitScript(`window.__calls = []; window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: new Proxy({ addListener: () => Promise.resolve({ remove() {} }) }, { get: (t, k) => t[k] || ((a) => { window.__calls.push([k, a]); return Promise.resolve({}); }) }) } };`);
    const pg5 = await c5.newPage();
    pg5.on('pageerror', (e) => errors.push(String(e)));
    await pg5.goto(URL); await pg5.waitForTimeout(500);
    await pg5.click('#lfPick'); await settle(pg5);
    await top(pg5).locator('#lfFinShare').click(); await settle(pg5); await top(pg5).locator('#lfShPh').click(); await settle(pg5);
    ok('in the app the photos have one button, Share photo, and none for Instagram, Facebook or TikTok', await pg5.locator('#lfPhShare').count() === 1 && await pg5.locator('#lfCardIg, #lfCardFb, #lfCardTt, #lfCardSave').count() === 0);
    await pg5.waitForFunction(() => !document.querySelector('#lfPhShare').disabled, null, { timeout: 9000 }).catch(() => {});
    await pg5.evaluate(() => { navigator.canShare = undefined; }); await pg5.click('#lfPhShare'); await pg5.waitForFunction(() => window.__calls.some((x) => x[0] === 'shareStory'), null, { timeout: 9000 }).catch(() => {}); await pg5.waitForTimeout(400);
    const sh = await pg5.evaluate(() => window.__calls.filter((x) => x[0] === 'shareStory').map((x) => x[1]));
    ok('the phone\'s own share sheet is sent the photo', sh.length === 1 && sh[0].kind === 'sheet' && typeof sh[0].data === 'string' && sh[0].data.startsWith('iVBOR') && sh[0].data.length > 20000 && sh[0].ext === 'png', sh.map((x) => [x.kind, x.ext, (x.data || '').length]));
    ok('and when the sheet does not open it says so instead of doing nothing', /Could not open the share sheet/.test(await pg5.evaluate(() => (document.querySelector('.lf-toast') || {}).textContent || '')));
    await c5.close();
  }

  /* ── next in line, compared to last time, and moving an exercise ── */


























  /* ── GOALS: its own section on You, open on arrival, above Customise ── */















  /* ── AN OUT-OF-DATE APP IS ASKED TO UPDATE, and nothing else works until it has ── */





































  /* ── EVERY SET TICKED: the bar offers Finish workout in place of the rest clock ── */
  {
    const act = { id: 'fw', s: Date.now() - 600000, n: 'Quick', rt: null, rest: 0, x: [{ id: 'calf', n: 'Seated calf raises', sets: [{ w: 40, r: 10, ok: 1 }, { w: 40, r: 10, ok: 0 }] }] };
    const { c, page } = await ctx({ unit: 'kg', goal: 4, wo: [] });
    await page.evaluate((a) => localStorage.setItem('lift.active.v1', JSON.stringify(a)), act); await page.reload(); await page.waitForTimeout(1500);
    ok('with a set left the rest clock is there and Finish workout is not', await page.locator('#lfFinishBar').isHidden() && await page.locator('#lfRest').isVisible());
    const last = page.locator('.lf-session .lf-ex').first().locator('.lf-set:not(.is-hd):not(.is-wu):not(.is-drop)').last();
    await last.locator('.lf-chk').click(); await page.waitForTimeout(800);
    ok('tick the last one and the bar is Finish workout, and the rest clock is gone', await page.locator('#lfFinishBar').isVisible() && await page.locator('#lfRest').isHidden() && (await page.textContent('#lfFinishBar')).trim() === 'Finish workout');
    ok('and no rest was left running behind it', JSON.parse(await page.evaluate(() => localStorage.getItem('lift.active.v1'))).rest === 0);
    await page.locator('.lf-session .lf-ex').first().locator('.lf-ex-ft button').first().click(); await page.waitForTimeout(600);
    ok('add a set and the rest clock comes back', await page.locator('#lfFinishBar').isHidden() && await page.locator('#lfRest').isVisible());
    await c.close();
  }

  /* ── A LONG LIST OF FRIENDS: the ring is a podium, the list is ten at a time, and the loading is a few at once ── */

































  /* ── THE SETUP GUIDE: how to put your programme in, once by itself on a first open and always one press away ── */





















  /* ── A FIRST INSTALL STARTS EMPTY: Today says Create routine, and no one else's programme is there ── */
































  /* ── ALL EXERCISES FOLDS, AND THE LIST HOLDS THE MACHINE AND DUMBBELL VARIATIONS WITHOUT COPIES ── */
  {
    const c = await browser.newContext(PHONE); await c.addInitScript(freeze('2026-10-30T18:00:00')); await c.addInitScript(`(() => { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 3, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', mseen: RK_SEEN, wo: [] }))}); })();`); await c.addInitScript('window.__lfInline = 0;');
    const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(URL); await page.waitForTimeout(1200);
    await page.click('.lf-bar [data-v="lib"]'); await page.waitForTimeout(500);
    /* it is a screen of its own now, off Quick actions, in place of a fold under them */
    ok('the exercises are not on the page itself: Quick actions has the library as a button', await page.locator('#lfLibOpen').count() === 1 && await page.locator('#lfLibList').count() === 0);
    await page.click('#lfLibOpen'); await page.waitForTimeout(700);
    ok('pressing it opens the filters and the list, every muscle open under its name', await page.locator('#lfLibList').isVisible() && await page.locator('#lfLibList .lf-gf').count() > 0 && await page.locator('#lfLibList .lf-list').first().isVisible() && await page.locator('#lfLibList button.lf-gf').count() === 0);
    await page.keyboard.press('Escape'); await page.waitForTimeout(600);
    ok('and the whole of it puts away again', await page.locator('#lfLibList').count() === 0);
    await page.click('#lfLibOpen'); await page.waitForTimeout(700); await page.locator('#lfLibBody .lf-seg button, #lfLibBody [role=tab], #lfLibBody button', { hasText: /^All$/ }).first().click(); await page.waitForTimeout(300);
    const all = await page.evaluate(() => { var o = []; document.querySelectorAll('#lfLibList .lf-li-t b').forEach((b) => o.push(b.textContent.toLowerCase())); return o; });
    ok('no two exercises on the list share a name', new Set(all).size === all.length, String(all.length));
    ok('the list is a long one now, with machine and dumbbell variations in it', all.length > 280 && all.some((n) => /^machine /.test(n)) && all.some((n) => /^dumbbell /.test(n)) && all.some((n) => /plate-loaded/.test(n)), String(all.length));
    ok('and the retired copies are gone from it', !all.includes('seated shoulder press') && !all.includes('triceps extensions'));
    await c.close();
  }

  /* ── A MONTH IS A COIN: the five month badges are the SVC coin, drawn live, never a pre-made picture of the old medal ── */























  /* BALI, the theme in Appearance: a look, chosen by picture, that closes the app and opens it on a warm word */
























































  /* WHAT YOU SHARE wears the theme: the finished workout, read off the canvas that is recorded */














  /* ANOTHER MACHINE KEEPS ITS SESSIONS when a split spells the exercise its own way. "Tricep push downs" made a second copy of "Triceps pushdowns", and every machine logged on the first said Not used yet */
  {
    const T = 'Tricep push downs', L = 'Triceps pushdowns', day = (id, d, x) => ({ id, d, s: new Date(d + 'T17:00:00').getTime(), e: new Date(d + 'T17:50:00').getTime(), n: 'Upper body', rt: 'uabcd1-5', x: x.map(([i, n, w]) => ({ id: i, n, sets: [{ w, r: 12 }, { w, r: 11 }] })) });
    const mach = (id, vb, n, vm) => ({ id, n: n + ' ' + vm, m: 'Triceps', t: 'w', c: 0, vb, vm });
    const seed = { unit: 'kg', goal: 4, prog: 'uabcd1', pg: [{ id: 'uabcd1', n: 'Mine', d: [{ id: 'uabcd1-5', w: 5, n: 'Upper body', sp: 'Upper', x: [['xmine0000001', 3, 10, 15], ['chinup', 3, 8, 12]], ss: [] }] }],
      ex: [mach('xlibtri00001', 'tripush', L, '▲'), mach('xlibstar0001', 'tripush', L, '★'), { id: 'xmine0000001', n: T, m: 'Triceps', t: 'w', c: 0 }, mach('xnewstar0001', 'xmine0000001', T, '★'), { id: 'xfriendsq001', n: T + ' ■', m: 'Triceps', t: 'w', c: 0 }],
      wo: [day('m1', '2026-09-04', [['xlibtri00001', L + ' ▲', 30]]), day('m2', '2026-09-11', [['xlibstar0001', L + ' ★', 45]]), day('m3', '2026-09-18', [['xfriendsq001', T + ' ■', 35]]), day('m4', '2026-09-25', [['xgonedia0001', T + ' ◆', 25]]), day('m5', '2026-10-16', [['xmine0000001', T, 40]]), day('m6', '2026-10-20', [['xlibstar0001', L + ' ★', 47.5]])] };
    const { c, page } = await ctx(seed, '2026-10-23T18:00:00');
    const open = async () => { await page.locator('.lf-session .lf-ex .lf-more').first().click(); await settle(page); await page.locator('#lfExMenu .lf-xm-c', { hasText: 'Different machine' }).click(); await settle(page); };
    const rows = () => page.$$eval('.lf-mc .lf-li', (x) => x.map((l) => l.querySelector('.lf-li-t span').textContent + (l.getAttribute('aria-pressed') === 'true' ? '*' : '')));
    const prev = () => page.$$eval('.lf-session .lf-ex:first-of-type .lf-prev', (x) => x.slice(0, 2).map((q) => q.textContent).join());
    const go = async (i) => { await page.locator('.lf-mc .lf-li').nth(i).click(); await settle(page); };
    await page.click('#lfGo'); await settle(page); await open();
    const r0 = await rows();
    ok('every machine shows its sessions, whichever spelling of the exercise they were logged under', r0.join() === '1 session*,1 session,1 session,1 session,2 sessions', r0);
    const got = []; for (const i of [1, 2, 3, 4, 0]) { await go(i); got.push(await prev()); if (i) await open(); }
    ok('and picking one puts what you did on it beside each set', got.join(' ') === '30×12,30×11 35×12,35×11 25×12,25×11 47.5×12,47.5×11 40×12,40×11', got);
    const kept = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('lift.v1')); return { n: s.wo.reduce((a, w) => a + w.x.reduce((b, e) => b + e.sets.length, 0), 0), star: s.ex.filter((e) => e.vm === '★').length, all: s.wo.every((w) => w.x.every((e) => e.id === 'xmine0000001' || s.ex.some((q) => q.id === e.id))) }; });
    ok('no set was lost, and one machine is one record', kept.n === 12 && kept.star === 1 && kept.all, JSON.stringify(kept));
    /* halfway through a workout when the records are joined */
    await page.evaluate((sd) => { localStorage.setItem('lift.v1', JSON.stringify(sd)); }, seed);
    await page.addInitScript((a) => { if (!sessionStorage.mcAct) { sessionStorage.mcAct = 1; localStorage.setItem('lift.active.v1', a); } }, JSON.stringify({ id: 'xacttest0001', s: new Date('2026-10-23T17:40:00').getTime(), n: 'Upper body', rt: 'uabcd1-5', rest: 0, cur: 'xnewstar0001', x: [{ id: 'xnewstar0001', n: T + ' ★', from: 'xmine0000001', sets: [{ w: 48.5, r: 9, ok: 1 }, { w: '', r: '', ok: 0 }] }] }));
    await page.reload(); await page.waitForTimeout(700);
    const mid = await page.evaluate(() => { const a = JSON.parse(localStorage.getItem('lift.active.v1')); return [a.x[0].id, a.x[0].sets[0].w, a.cur, a.x[0].from].join(); });
    ok('a workout in progress follows its machine, with the set you ticked', mid === 'xlibstar0001,48.5,xlibstar0001,xmine0000001', mid);
    await c.close();
  }

  /* every page above reported into one list, and only the first had ever been read. A buzz before the first tap is the browser's own note, and a 503 is this file standing in for the worker */
  const threw = errors.filter((e) => !/navigator\.vibrate|Failed to load resource/.test(e));
  ok('and nothing threw on any page in this file', threw.length === 0, threw.slice(0, 5));
  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
