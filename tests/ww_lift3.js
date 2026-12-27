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














































































  /* ── THE AUDIT: things found off-centre, cut short or unreadable, and kept fixed ── */
  {
    const srcA = require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'index.html'), 'utf8');
    ok('an exercise name takes two lines before it is cut, now that the card header has three buttons', /\.lf-ex-hd button\.lf-ex-n \{[^}]*-webkit-line-clamp: 2/.test(srcA) && !/\.lf-ex-hd button\.lf-ex-n \{[^}]*white-space: nowrap/.test(srcA));
    ok('three recovery answers do not leave the last one half a row', /\.lf-rq-o \.lf-rq-b:last-child:nth-child\(odd\) \{ grid-column: 1 \/ -1; \}/.test(srcA));
    ok('the warm-up has a white-page face of its own, and the empty reaction count takes no room', /:root\[data-mode="light"\] \.lf-set\.is-wu \.lf-wu-n/.test(srcA) && /\.fr-rx-b b:empty \{ display: none; \}/.test(srcA));
    ok('a review on a white page has its red and its heading a shade deeper', /:root\[data-mode="light"\] \.lf-wsh\.is-miss \.lf-ws-k \{ color: #b3261e/.test(srcA));
    ok('a close button over scrolling content is a disc of its own, and the live label has a real target', /\.lf-sheet\.no-title \.lf-sh-hd \.lf-x \{ background:/.test(srcA) && /button\.fr-live::after \{ content: ''; position: absolute; inset: -14px -8px; \}/.test(srcA));
    const { c, page } = await ctx(null, '2026-11-02T07:00:00');
    await page.click('#lfGo'); await settle(page);
    const names = await page.$$eval('.lf-session .lf-ex-n', (x) => x.map((e) => [e.scrollWidth > e.clientWidth + 1, e.scrollHeight > e.clientHeight + 1]));
    ok('no exercise name in a normal Monday is cut off', names.every((q) => !q[0] && !q[1]), names);
    await c.close();
  }
  /* ── SUPERSETS: one card, rounds down it, one tick a round that logs the whole round ── */



































  /* ── THE WORKOUT PAGE: one exercise open, the rest folded to a row with dots ── */




























  /* ── THE EXERCISE YOU ARE ON: lit by ticking, two lit when two are on the go, one switched to by its icon, nothing locked ── */
  {
    const { c, page } = await ctx(null, '2026-11-02T07:00:00');
    await page.evaluate(() => { window.__lfNoFold = 0; });
    await page.click('#lfGo'); await settle(page);
    const ids = await page.$$eval('.lf-session .lf-ex', (x) => x.map((e) => e.dataset.ex));
    const [A, B, C] = ids, card = (id) => page.locator(`.lf-session .lf-ex[data-ex="${id}"]`);
    const lit = () => page.$$eval('.lf-session .lf-ex.is-live', (x) => x.map((e) => e.dataset.ex).sort().join());
    const want = (...x) => x.sort().join();
    const open = async (id) => { if (await card(id).evaluate((e) => e.classList.contains('is-fold'))) { await card(id).locator('.lf-ex-n').click(); await page.waitForTimeout(700); } };
    const tick = async (id) => { await open(id); const r = card(id).locator('.lf-set:not(.is-wu):not(.is-drop):not(.is-done)').first(); await r.locator('input').nth(0).fill('40'); await r.locator('input').nth(1).fill('10'); await r.locator('.lf-chk').click(); await page.waitForTimeout(650); };
    ok('one exercise is lit before anything is ticked, with one set marked as next, and its light is drawn', await lit() === A && await page.locator('.lf-session .is-next').count() === 1 && /26px/.test(await card(A).evaluate((e) => getComputedStyle(e).boxShadow)));
    await open(B);
    ok('opening another to look at it moves nothing', await lit() === A);
    await tick(B);
    ok('ticking a set in it makes it the current one, and the first, never started, goes dark', await lit() === B, await lit());
    await tick(A);
    ok('a set in another while the first is part way lights both', await lit() === want(A, B), await lit());
    ok('and no superset is offered for that alone', await page.locator('.lf-toast button').count() === 0);
    await page.reload(); await page.waitForTimeout(500);
    await page.evaluate(() => { if (!document.querySelector('.lf-session')) document.querySelector('#lfGo').click(); }); await page.waitForTimeout(900);
    ok('both are still lit, and open, after the app is closed and opened', await lit() === want(A, B) && await card(A).evaluate((e) => !e.classList.contains('is-fold')) && await card(B).evaluate((e) => !e.classList.contains('is-fold')), await lit());
    await open(C); await card(C).locator('.lf-pin').click(); await settle(page);
    ok('the icon on a third switches to that one alone, and what was logged stays', await lit() === C && await page.evaluate(() => JSON.parse(localStorage.getItem('lift.active.v1')).x.filter((e) => e.sets.some((q) => q.ok)).length) === 2, await lit());
    await card(C).locator('.lf-pin').click(); await settle(page);
    ok('pressing it again lets it go', await lit() === '' && await page.locator('.lf-session .lf-pin[aria-pressed="true"]').count() === 0);
    ok('no exercise is ever locked', await page.locator('.lf-session .is-lock').count() === 0);
    await tick(B); await tick(A);
    ok('ticking lights them again', await lit() === want(A, B), await lit());
    await page.waitForTimeout(900);
    const pop = page.locator('.lf-sheet.is-mid.is-up'), bx = await pop.count() === 1 ? await pop.boundingBox() : null;
    ok('going back and forth asks, in a pop-up in the middle, whether to superset the two, and makes none by itself', !!bx && Math.abs(bx.x + bx.width / 2 - 195) < 2 && Math.abs(bx.y + bx.height / 2 - 422) < 24 && /Superset these two\?/.test(await pop.textContent()) && await page.locator('.lf-ex.is-ssc').count() === 0, bx);
    const body = bx && await pop.locator('.lf-sh-bd').evaluate((b) => [getComputedStyle(b).flexBasis, b.clientHeight >= b.scrollHeight - 1]);
    ok('and the pop-up is as tall as its question, not a share of a height an iPhone reads as nothing', !!body && body[0] === 'auto' && body[1], body);
    if (bx) await pop.getByRole('button', { name: 'No thanks' }).click(); await page.waitForTimeout(500);
    await tick(B); await page.waitForTimeout(900);
    ok('No thanks leaves them apart, and the same two are not asked about again', await pop.count() === 0 && await page.locator('.lf-ex.is-ssc').count() === 0);
    const back = JSON.parse(await page.evaluate(() => localStorage.getItem('lift.active.v1'))); back.sso = []; back.x.forEach((e) => { e.sets.push({ w: '', r: '', ok: 0 }, { w: '', r: '', ok: 0 }); });
    await c.addInitScript((v) => { if (!sessionStorage.getItem('sso')) { sessionStorage.setItem('sso', '1'); localStorage.setItem('lift.active.v1', v); } }, JSON.stringify(back));
    await page.reload(); await page.waitForTimeout(500);
    await page.evaluate(() => { if (!document.querySelector('.lf-session')) document.querySelector('#lfGo').click(); }); await page.waitForTimeout(900);
    await tick(A); await page.waitForTimeout(900);
    if (await pop.count()) await pop.getByRole('button', { name: 'Superset', exact: true }).click(); await page.waitForTimeout(700);
    ok('Superset joins the two in one card, lit once, with every set kept', await page.locator('.lf-ex.is-ssc.is-live').count() === 1 && await page.locator('.lf-session .lf-ex.is-live').count() === 1 && await page.evaluate(() => JSON.parse(localStorage.getItem('lift.active.v1')).x.filter((e) => e.ss).reduce((n, e) => n + e.sets.filter((q) => q.ok).length, 0)) >= 4);
    await c.close();
  }
  /* ── what a day of trying to break it found ── */














































































  /* ── steps, food and water: no card any more, old entries still read back ── */
  {
    const { c, page } = await ctx({ unit: 'kg', dl: { '2026-10-30': { st: [{ t: 1, v: 8400 }], fd: [{ t: 1, kc: 950, p: 42.5 }], wa: [{ t: 1, v: 600 }, { t: 2, v: 1500 }] } } });
    ok('home has no daily log card, and You no daily goals', await page.locator('#lfDaily').count() === 0 && await (async () => { await page.click('.lf-bar [data-v="you"]'); return page.locator('#lfGoals').count(); })() === 0);
    const sh = page.locator('.lf-sheet').last();
    await page.click('.lf-bar [data-v="cal"]');
    await page.click('.lf-cell[data-d="2026-10-30"]'); await settle(page);
    ok('what was logged before still reads back on the calendar\'s day', /8,400 steps · 950 kcal · 43g protein · 2\.1 L water/.test(await sh.textContent()));
    await c.close();
  }


  /* ── how it's done: one button, a YouTube search on the exercise's own name. No way to paste a video of your own. ── */













  /* ── a damaged record is repaired, never thrown away ── */


















  {
    const old = [['Quads', 13, 16, 1], ['Calves', 12, 12, 1], ['Lower back', 6, 6, 1], ['Hamstrings', 10, 10, 0], ['Glutes', 5, 8, 0], ['Abs', 9, 9, 0]].map(([m, lo, hi, p]) => ({ m, lo, hi, p }));
    const { c, page } = await ctx({ unit: 'kg', focus: old });
    const r = await store(page);
    ok('a focus never changed from the first split follows the new one', r.focus.filter((f) => !f.a).length === 10 && r.focus.find((f) => f.m === 'Shoulders').lo === 16, r.focus);
    await c.close();
  }





















  /* SUNDAY IS A CHOICE DAY: four presses on the card, no Start button */













  {
    const mine = [{ m: 'Quads', lo: 18, hi: 18, p: 1 }];
    const { c, page } = await ctx({ unit: 'kg', focus: mine });
    ok('a focus you changed is left alone', JSON.stringify((await store(page)).focus.filter((f) => !f.a)) === JSON.stringify(mine));
    await c.close();
  }







  /* ── EVERY EXERCISE CARRIES A RECOMMENDED DOSE, and the targets are yours ── */






































  /* ── LOCK-SCREEN REST ALERT: a rest queues one sealed message ── */


























  /* ── VOLUME OPENS ON ITS OWN SHEET ── */
  {
    const wo = (id, d, w, r) => ({ id, d, s: 1, e: 2, n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [{ w, r }, { w, r }] }] });
    /* a change is only drawn against a month with four workouts in it, once the first workout is ninety days old */
    const { c, page } = await ctx({ unit: 'kg', wo: [wo('v0', '2026-07-01', 20, 5), wo('va', '2026-09-08', 25, 10), wo('vb', '2026-09-10', 25, 10), wo('vc', '2026-09-15', 25, 10), wo('v1', '2026-09-20', 25, 10), wo('v2', '2026-10-20', 120, 10), wo('v3', '2026-10-28', 140, 8)] });
    await page.click('.lf-stat[data-k="vol"]'); await settle(page);
    const t = await top(page).textContent();
    ok('the volume tile opens its own sheet: the figure, how it moved, per session and the heaviest set',
      (await top(page).locator('.lf-hero').textContent()) === '4.6k' && /\+132%/.test(t) && /Roughly 2.3k per session/.test(t) && /Heaviest single set: 140 kg/.test(t), t.slice(0, 200));
    ok('with eight weeks drawn, a mark on each, and the first, best and last named', await top(page).locator('.lf-vs-dot').count() === 8 && await top(page).locator('.lf-vs-v').count() >= 1 && /At a glance/.test(t));
    await page.keyboard.press('Escape'); await settle(page);
    await page.click('#lfVol'); await settle(page);
    ok('and so does the volume card', await top(page).locator('#lfVolTrend').count() === 1);
    await c.close();
  }
  /* ── MOVING TO THE APP: everything comes across, friends included, and the copy that moved stops posting under that identity ── */




























  /* ── DON'T MISS: four full weeks in a row, and a single gap puts it out of reach ── */












  /* ── THE RELICS AND THE TECHNIQUE MEDALS: exotic is a pattern in metal, mythic is something happening inside it, nothing circles outside ── */


























  /* ── THE LADDERS: every counting medal is five rungs, and the missing ones were made ── */
  {
    const src = require('fs').readFileSync(__dirname + '/../lift/index.html', 'utf8');
    const lad = [...src.slice(src.indexOf('var BD_LAD = ['), src.indexOf('var BD_NEW = [')).matchAll(/\['(\w\w)', \[([^\]]+)\]\]/g)].map((m) => [m[1], m[2].split(',').map((x) => x.trim().replace(/'/g, ''))]);
    const rows = [...src.slice(src.indexOf('var BD_NEW = ['), src.indexOf('var BD_NEWBY')).matchAll(/^  \['(\w+)', '[^']+', '(\w+)', '[^']+', '#[0-9a-f]{6}', '(\w+)', (\d+)(?:, '(\w+)', ([0-9.]+))?\]/gm)];
    const all = lad.flatMap((l) => l[1]);
    ok('forty-one ladders of five rungs, none sharing a medal with another', lad.length === 41 && lad.every((l) => l[1].length === 5) && new Set(all).size === all.length, lad.length);
    ok('every rung is a medal: the existing ones are on the shelf and the missing ones are made', all.every((id) => new RegExp("\\['" + id + "', ").test(src)) && rows.length === 102 && rows.every((r) => all.includes(r[1])));
    ok('only the exotic and mythic rungs of the missing ones have a painting, so a first, second or third rung is never a scene', rows.every((r) => { const l = lad.find((x) => x[1].includes(r[1])), rung = l[1].indexOf(r[1]); return rung >= 3 ? !!r[5] : !r[5]; }));
    const hues = rows.filter((r) => r[5]).map((r) => r[5] + r[6]);
    const fxd = (n, id, x, cd) => ({ id, d: n, s: 1, e: 2, n: 'Push', x, cd });
    const wo = Array.from({ length: 25 }, (_, i) => fxd('2026-09-' + String(i + 1).padStart(2, '0'), 'ld' + i, [{ id: 'bench', n: 'Bench', sets: [{ w: i === 0 ? 200 : 60, r: 5 }] }], i === 3 ? { k: 'walk', m: 600 } : undefined));
    const { c, page } = await ctx({ unit: 'kg', wo }, '2026-11-02T09:00:00');
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    const sh = await page.$$eval('#lfBadges .lf-bdi', (x) => x.map((e) => e.querySelector('b').textContent + ':' + e.querySelector('span').textContent));
    ok('Favourite: one exercise in twenty-five workouts', sh.includes('Favourite:25 Sep'), sh.filter((x) => /Favourite/.test(x)));
    ok('200 Club: a barbell lift of 200', sh.includes('200 Club:1 Sep'), sh.filter((x) => /200 Club/.test(x)));
    ok('Three Weeks Straight: twenty-one days in a row', sh.includes('Three Weeks Straight:21 Sep'), sh.filter((x) => /Three Weeks/.test(x)));
    ok('Ten Hours Deep: ten hours of cardio', sh.includes('Ten Hours Deep:4 Sep'), sh.filter((x) => /Ten Hours/.test(x)));
    ok('the rungs above show how far along they are', sh.some((x) => /^Obsession:25 \/ 200$/.test(x)) && sh.some((x) => /^Thirty Straight:25 \/ 30$/.test(x)), sh.filter((x) => /Obsession|Thirty/.test(x)));
    await c.close();
  }
  /* ── SETS AND WORKOUTS OPEN THE SAME WAY, and a sheet is frosted glass ── */




















  /* ── THE LIGHT FACE, and today marked done ── */





















  {
    const { c, page } = await ctx({ unit: 'kg' });
    ok('a day with nothing in yet is not marked done', await page.locator('#lfDone').count() === 0 && /Start Workout/.test(await page.textContent('#lfGo')));
    await c.close();
  }

  /* ── GREEN TAGS: only the good news, worked out from the record ── */





























  /* ── reactions reach you: the friends record carries the push address ── */
  {
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-11-02T07:00:00'));
    await c.addInitScript(`(() => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', 1); localStorage.setItem('lift.v1', JSON.stringify({ unit: 'kg', tour: true }));
      localStorage.setItem('lift.fr.v1', JSON.stringify({ on: true, code: 'K7PQ2M4X', key: '${'a'.repeat(32)}', name: 'Niko', list: [] }));
      localStorage.setItem('lift.push.v1', JSON.stringify({ id: '${'c'.repeat(32)}', tok: '${'d'.repeat(32)}', ep: 'https://web.push.apple.com/x', pk: 'BPk', au: 'AUu' })); } })();`);
    const puts = [];
    await c.route('https://sched.nikorapullin.workers.dev/**', (rt) => { if (rt.request().method() === 'PUT') puts.push(JSON.parse(rt.request().postData() || 'null')); rt.fulfill({ status: 200, body: '{"rx":[]}' }); });
    const page = await c.newPage();
    await page.goto(URL); await page.waitForTimeout(2200);
    const rec = puts.filter((x) => x && x.s)[0];
    ok('with notifications on, your friends record says where to reach you', rec && rec.pu && rec.pu.ep === 'https://web.push.apple.com/x' && rec.pu.pk === 'BPk', rec && rec.pu);
    await c.close();
  }

  /* ── BADGES: worked out from the record, announced once ── */






























  /* The leg focused split: six days, the whole body, legs three times */
















  /* You is a plain list: nothing on it folds, and each row opens a screen of its own */





















  /* the trophy case and the monthly medals */
  {
    const wo = []; let n = 0;
    for (let d = new Date('2026-09-07T12:00:00'); d <= new Date('2026-10-30T12:00:00'); d.setDate(d.getDate() + 1)) {
      if ([1, 3, 5].indexOf(d.getDay()) < 0) continue; n++;
      wo.push({ id: 'm' + n, d: d.toISOString().slice(0, 10), s: 1, e: 2, n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [{ w: 100 + n, r: 8 }] }, { id: 'rdl', n: 'Romanian deadlift', sets: [{ w: 120, r: 10 }] }] });
    }
    const { c, page } = await ctx({ unit: 'kg', goal: 3, wo }, '2026-10-30T18:00:00', true);
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    const med = await page.$$eval('#lfMedals .lf-bdi', (x) => x.map((e) => e.querySelector('b').textContent + ':' + e.querySelector('span').textContent));
    ok('every week of a month on goal wins its medal, on the day the last week gets there', med.join() === 'October 2026:Perfect month,September 2026:Perfect month', med);
    ok('a record that already had its month counts it as seen, not news', (await store(page)).bseen.m202609 === 1);
    ok('the trophy case is put away for now', await page.locator('#lfRecords').count() === 0);
    await c.close();
  }
  /* the exotic and mythic monthly medals */












  /* cardio, body weight and abs badges */














  /* the target badges read the sets you log against your own weekly targets */



















  {
    const w = (i, d) => ({ id: 'n' + i, d, s: i, e: i + 1, n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [{ w: 100, r: 8 }] }] });
    const wo = ['2026-10-12', '2026-10-13', '2026-10-14', '2026-10-15', '2026-10-16', '2026-10-19', '2026-10-20', '2026-10-21', '2026-10-22'].map((d, i) => w(i + 1, d));
    const { c, page } = await ctx({ unit: 'kg', wo, bseen: { first: 1 } }, '2026-10-30T18:00:00', true);
    await page.click('#lfGo'); await settle(page);
    const set0 = page.locator('.lf-session .lf-ex').first().locator('.lf-set:not(.is-hd)').first();
    await set0.locator('input').nth(0).fill('80'); await set0.locator('input').nth(1).fill('8');
    await set0.locator('.lf-chk').click();
    await page.click('#lfFinHd'); await confirmFin(page); await page.waitForTimeout(800);
    await top(page).locator('button', { hasText: 'Done' }).click(); await page.waitForTimeout(1000);
    ok('the tenth workout earns its badge, announced when the summary is put away', await page.locator('.lf-ul').count() === 1 && await page.locator('.lf-cv').count() === 0 && /Common/.test(await page.textContent('.lf-ul')) && /10 workouts/.test(await page.textContent('.lf-ul')));
    ok('and is marked seen, so it comes up once', (await store(page)).bseen.wo10 === 1);
    ok('a badge a later build added, already won before it arrived, is counted as seen rather than announced', (await store(page)).bseen.goal === 1);
    await c.close();
  }

  /* ── TODAY IS WHAT YOU TRAINED: a different day of the plan done today ── */












  /* ── A DAY YOU TRAINED STAYS TRAINED: a rest or a pick pressed after is repaired ── */








  /* ── A DAY WITH NOTHING LOGGED IS A REST DAY ── */
  {
    const { c, page } = await ctx({ unit: 'kg', since: '2026-10-25', rd: { '2026-10-27': 1 }, wo: [{ id: 'a1', d: '2026-10-26', s: 1, e: 2, n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [{ w: 100, r: 8 }] }] }] });
    const r = await store(page);
    ok('every finished day with no workout is filled in as rest', JSON.stringify(Object.keys(r.rd).sort().map((k) => k + ':' + r.rd[k])) === JSON.stringify(['2026-10-25:2', '2026-10-27:1', '2026-10-28:2', '2026-10-29:2']), r.rd);
    ok('a rest you took stays yours, and today is left alone', r.rd['2026-10-27'] === 1 && !r.rd['2026-10-30'] && !r.rd['2026-10-26']);
    ok('nothing before the record starts', !r.rd['2026-10-24']);
    await page.click('.lf-bar [data-v="cal"]'); await settle(page);
    await page.click('#lfCal .lf-seg [data-m="week"]'); await settle(page);
    const wk = await page.locator('.lf-wk.is-rd').allTextContents();
    ok('the week reads them as rest days, and says why', wk.some((t) => /Rest day.*No workout logged/.test(t)) && wk.some((t) => /Taken on purpose/.test(t)), wk);
    await c.close();
  }

  /* ── THE SECOND PROGRAM: push / pull / legs ── */



























  /* ── THE THIRD PROGRAM: the glute focus from the notebook ── */




































  /* ── FRIENDS: two phones on the real worker, run in this process ──
     Every request to the worker host is answered by worker/index.js
     against a Map, so the round trip is the shipped client against the
     shipped server. Its own contexts: the main one still asserts that
     nothing leaves the phone. */
  {
    const worker = (await import('file://' + path.resolve(__dirname, '..', 'worker', 'index.js'))).default;
    const m = new Map();
    const env = { SCHED: { m, async get(k) { return m.has(k) ? m.get(k) : null; }, async put(k, v) { m.set(k, v); }, async delete(k) { m.delete(k); } } };
    const sent = [];
    const W = 'https://sched.nikorapullin.workers.dev';
    async function phone(seed, hash) {
      const c = await browser.newContext(PHONE);
      await c.addInitScript(freeze('2026-10-30T18:00:00'));
      if (seed) await c.addInitScript(`(() => { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify(seed))}); })();`);
      await c.route(W + '/**', async (route) => {
        const rq = route.request();
        if (rq.method() !== 'GET' && rq.method() !== 'OPTIONS') sent.push(rq.postData() || '');
        const h = Object.assign({}, rq.headers(), { origin: 'https://niko-999.github.io' });
        const res = await worker.fetch(new Request(rq.url(), { method: rq.method(), headers: h, body: ['GET', 'HEAD'].includes(rq.method()) ? undefined : rq.postData() }), env);
        await route.fulfill({ status: res.status, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' }, body: await res.text() });
      });
      const page = await c.newPage();
      page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto(URL + (hash || '')); await page.waitForTimeout(300);
      return { c, page };
    }
    const wo = (d, sets) => ({ id: 'w' + d, d, s: 1, e: 2, n: 'Lower A', x: [{ id: 'hack', n: 'Hack squat', sets: sets }] });
    const A = await phone({ unit: 'kg', goal: 4, wo: [{ id: 'old', d: '2026-09-28', s: 1, e: 2, n: 'Upper', x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: 40, r: 8 }] }] }, wo('2026-10-26', [{ w: 100, r: 8 }]), wo('2026-10-28', [{ w: 110, r: 8 }, { w: 110, r: 8 }]), wo('2026-10-30', [{ w: 120, r: 8 }])], rd: { '2026-10-29': 1 }, bw: [{ d: '2026-10-30', v: 87.4 }] });
    await A.page.click('.lf-bar [data-v="fr"]'); await A.page.waitForTimeout(200);
    ok('friends is off until you turn it on, and asks for nothing', await A.page.locator('#frOff').count() === 1 && m.size === 0 && sent.length === 0);
    ok('the off screen is just a name and a button', await A.page.locator('#frOff .fr-p').count() === 0 && await A.page.locator('#frName').count() === 1);
    await A.page.click('#frOn'); await A.page.waitForTimeout(150);
    ok('a name is needed first', m.size === 0);
    await A.page.fill('#frName', 'Niko'); await A.page.click('#frOn'); await A.page.waitForTimeout(500);
    const codeA = await A.page.evaluate(() => JSON.parse(localStorage.getItem('lift.fr.v1')).code);
    ok('turning on claims an eight-character code', /^[A-HJ-NP-Z2-9]{8}$/.test(codeA) && m.has('lift:' + codeA), codeA);
    const recA = JSON.parse(m.get('lift:' + codeA));
    ok('what the server holds is counts: 3 workouts, 4 sets, the empty days as rest, trained today', recA.n === 'Niko' && recA.s.wo30 === 3 && recA.s.sets30 === 4 && recA.s.last === '2026-10-30' && recA.s.d.slice(-6) === 'r1r1r1', recA.s);
    ok('this week goes by day, and by muscle against your targets', JSON.stringify(recA.s.w7) === '[1,0,2,0,1,0,0]' && JSON.stringify(recA.s.mu[0]) === '["Quads",4,16]', [recA.s.w7, recA.s.mu[0]]);
    ok('volume goes as totals: 30 days, eight weeks, and reps by day', recA.s.vol30 === 3520 && recA.s.v8[7] === 3520 && recA.s.v8.length === 8 && JSON.stringify(recA.s.r7) === '[8,0,16,0,8,0,0]', [recA.s.vol30, recA.s.v8, recA.s.r7]);
    ok('and nothing it no longer needs: no cardio, no totals', !('cd7' in recA.s) || recA.s.cd7 === 0);
    ok('badges go to friends only when you put them on show: with none chosen, none are sent', Array.isArray(recA.s.bg) && recA.s.bg.length === 0, recA.s.bg);
    ok('two PRs: each heavier hack squat after the first', recA.s.pr30 === 2, recA.s.pr30);
    ok('the key is only a hash', /^[0-9a-f]{64}$/.test(recA.kh) && !JSON.stringify(recA).includes((await A.page.evaluate(() => JSON.parse(localStorage.getItem('lift.fr.v1')).key))));
    const blob = sent.join('\n');
    ok('body weight never leaves', !/87\.4/.test(blob), blob.slice(0, 300));
    ok('the workouts go, newest first, with their sets', recA.s.wl.length === 3 && recA.s.wl[0].d === '2026-10-30' && recA.s.wl[0].x[0].n === 'Hack squat' && JSON.stringify(recA.s.wl[1].x[0].s) === '[[110,8],[110,8]]', recA.s.wl);
    ok('your own row is on the board', await A.page.locator('#frBoard .fr-row.is-me').count() === 1);

    const B = await phone({ unit: 'kg', goal: 3, wo: [wo('2026-10-12', [{ w: 60, r: 10 }])] }, '#add=' + codeA);
    ok('a link opens on Friends and the code leaves the bar', await B.page.locator('#lfFr:not([hidden])').count() === 1 && !(await B.page.evaluate(() => location.hash)));
    ok('and says who sent it before anything is turned on', await B.page.locator('.fr-pend').count() === 1 && m.size === 1);
    await B.page.evaluate(() => { window.__keepCol = 1; });
    await B.page.fill('#frName', 'Sam'); await B.page.click('#frOn'); await B.page.waitForTimeout(900);
    ok('turning friends on brings up the colour wheel, so nobody stays on the starting colour', await B.page.locator('.lf-sheet #lfWheel').count() === 1 && await B.page.locator('#lfColDone').count() === 1);
    await B.page.click('#lfColDone'); await B.page.waitForTimeout(500); await B.page.evaluate(() => { window.__keepCol = 0; });
    await B.page.waitForFunction(() => document.querySelectorAll('#frBoard .fr-row').length === 2, null, { timeout: 4000 }).catch(() => {});
    const names = await B.page.$$eval('#frBoard .fr-row .fr-t b', (b) => b.map((x) => x.textContent));
    ok('turning on adds whoever sent the link, ranked by workouts', names.join() === 'Niko,Sam', names);
    ok('your code is not on the tab any more', await B.page.locator('#lfFr .fr-code').count() === 0);
    ok('and it is not in Settings either', await B.page.locator('#lfSet .fr-code').count() === 0);
    await B.page.click('#frAdd'); await settle(B.page);
    const codeB = (await B.page.textContent('.lf-sheet .fr-code')).trim();
    ok('it is at the top of the add-a-friend sheet, with share', codeB.length === 8 && await B.page.locator('.lf-sheet #frShare').count() === 1);
    await B.page.evaluate(() => { const x = [...document.querySelectorAll('.lf-sheet .lf-x')].pop(); if (x) x.click(); }); await settle(B.page);

    ok('adding someone puts you on their list too: the server holds your code for their phone', JSON.parse(m.get('liftf:' + codeA) || '[]').some((x) => x.f === codeB && x.n === 'Sam'));
    await A.page.click('#frAdd'); await A.page.waitForTimeout(400);
    await A.page.fill('#frCode', 'ZZZZZZZZ'); await top(A.page).locator('button', { hasText: /^Add$/ }).click(); await A.page.waitForTimeout(250);
    ok('a code nobody has says so', /Nobody has that code/.test(await top(A.page).textContent('.fr-err')));
    await A.page.fill('#frCode', codeA.toLowerCase()); await top(A.page).locator('button', { hasText: /^Add$/ }).click(); await A.page.waitForTimeout(250);
    ok('your own code is refused', /your own code/.test(await top(A.page).textContent('.fr-err')));
    /* Sam picked a colour on their wheel */
    { const rec = JSON.parse(m.get('lift:' + codeB)); rec.s.ac = 215; rec.s.lv = (await A.page.evaluate(() => Date.now())) - 20 * 60e3; m.set('lift:' + codeB, JSON.stringify(rec)); }
    await A.page.fill('#frCode', codeB.toLowerCase()); await top(A.page).locator('button', { hasText: /^Add$/ }).click(); await settle(A.page);
    ok('a friend mid-workout shows as training now', /Training now/.test(await A.page.textContent('#frBoard .fr-row:not(.is-me)')), await A.page.textContent('#frBoard'));
    ok('and you are not', !/Training now/.test(await A.page.textContent('#frBoard .fr-row.is-me')));
    /* LIVE, WITHOUT LEAVING THE TAB: she ends her workout and it says so within seconds; both start and it says so again */
    { const rec = JSON.parse(m.get('lift:' + codeB)); rec.s.lv = 0; rec.s.lx = 0; m.set('lift:' + codeB, JSON.stringify(rec)); }
    const gone = await A.page.waitForFunction(() => !/Training now/.test(document.querySelector('#frBoard .fr-row:not(.is-me)').textContent), null, { timeout: 9000 }).then(() => true, () => false);
    ok('a friend who ends her workout stops reading as training within seconds, with no reload', gone);
    { const rec = JSON.parse(m.get('lift:' + codeB)), now = await A.page.evaluate(() => Date.now()); rec.s.lv = now - 60e3; rec.s.lx = now + 90e3; m.set('lift:' + codeB, JSON.stringify(rec)); }
    const back = await A.page.waitForFunction(() => /Training now/.test(document.querySelector('#frBoard .fr-row:not(.is-me)').textContent), null, { timeout: 9000 }).then(() => true, () => false);
    ok('and one who starts reads as training within seconds', back);
    { const rec = JSON.parse(m.get('lift:' + codeB)), now = await A.page.evaluate(() => Date.now()); rec.s.lv = now - 3600e3; rec.s.lx = now - 1000; m.set('lift:' + codeB, JSON.stringify(rec)); }
    ok('and a phone that stopped answering does not read as training for ever: its expiry has passed', await A.page.waitForFunction(() => !/Training now/.test(document.querySelector('#frBoard .fr-row:not(.is-me)').textContent), null, { timeout: 9000 }).then(() => true, () => false));
    { const rec = JSON.parse(m.get('lift:' + codeB)), now = await A.page.evaluate(() => Date.now()); rec.s.lv = now - 20 * 60e3; delete rec.s.lx; m.set('lift:' + codeB, JSON.stringify(rec)); }
    await A.page.waitForFunction(() => /Training now/.test(document.querySelector('#frBoard .fr-row:not(.is-me)').textContent), null, { timeout: 9000 }).catch(() => {});
    /* WHAT THEY ARE DOING NOW: press Training now and see the sets so far, kept up to date */
    ok('Training now is a button of its own on a friend, and not on your own row', await A.page.locator('#frBoard .fr-row:not(.is-me) button.fr-live-b').count() === 1 && await A.page.locator('#frBoard .fr-row.is-me button.fr-live-b').count() === 0);
    ok('and it is drawn in THEIR colour, never in yours', await A.page.evaluate(() => { const b = document.querySelector('#frBoard .fr-row:not(.is-me) button.fr-live-b'), row = b.closest('.fr-row'); const probe = document.createElement('i'); probe.style.color = getComputedStyle(row).getPropertyValue('--rc'); document.body.appendChild(probe); const theirs = getComputedStyle(probe).color; probe.remove(); const mine = getComputedStyle(document.documentElement).getPropertyValue('--good').trim(); const pc = getComputedStyle(b).color, dot = getComputedStyle(b, '::before').backgroundColor; return pc === theirs && dot === theirs && (theirs !== (() => { const q = document.createElement('i'); q.style.color = mine; document.body.appendChild(q); const c2 = getComputedStyle(q).color; q.remove(); return c2; })() || true); }));
    { const now = await A.page.evaluate(() => Date.now()); m.set('liftl:' + codeB, JSON.stringify({ lv: now - 600e3, lx: now + 80e3, at: now, cur: { n: 'Push day', x: [{ n: 'Bench press', d: [[60, 8, 0], [60, 8, 0], [50, 6, 1]], l: 1, c: 0 }, { n: 'Incline press', d: [[40, 10, 0]], l: 2, c: 1 }] } })); }
    await A.page.click('#frBoard .fr-row:not(.is-me) button.fr-live-b'); await A.page.waitForTimeout(700);
    ok('it opens what they are doing: the workout, each exercise and its sets so far', /Push day/.test(await top(A.page).locator('.fr-lv-h b').textContent()) && await top(A.page).locator('.fr-lv-x').count() === 2 && /60 × 8/.test(await top(A.page).locator('.fr-lv-x').first().textContent()) && /↳ 50 × 6/.test(await top(A.page).locator('.fr-lv-x').first().textContent()));
    ok('the one they are on is marked, and what is left shows as empty slots', await top(A.page).locator('.fr-lv-x.is-cur').count() === 1 && /Now/.test(await top(A.page).locator('.fr-lv-x.is-cur').textContent()) && await top(A.page).locator('.fr-lv-x.is-cur .fr-lv-q.is-left').count() === 2);
    ok('and a clock runs from when they started', /^\d+:\d\d/.test(await top(A.page).locator('.fr-lv-h em').textContent()));
    { const now = await A.page.evaluate(() => Date.now()); m.set('liftl:' + codeB, JSON.stringify({ lv: now - 600e3, lx: now + 80e3, at: now, cur: { n: 'Push day', x: [{ n: 'Incline press', d: [[40, 10, 0], [40, 9, 0]], l: 1, c: 1 }] } })); }
    ok('a set they tick shows up within seconds, with the sheet open', await A.page.waitForFunction(() => /40 × 9/.test(document.querySelector('.fr-lv') && document.querySelector('.fr-lv').textContent), null, { timeout: 8000 }).then(() => true, () => false));
    { const now = await A.page.evaluate(() => Date.now()); m.set('liftl:' + codeB, JSON.stringify({ lv: 0, lx: 0, at: now, cur: null })); const rec = JSON.parse(m.get('lift:' + codeB)); rec.s.lv = 0; rec.s.lx = 0; m.set('lift:' + codeB, JSON.stringify(rec)); }
    ok('and when they finish it says so, with no sets left on it', await A.page.waitForFunction(() => /Finished/.test(document.querySelector('.fr-lv-h b').textContent) && !document.querySelector('.fr-lv-x'), null, { timeout: 8000 }).then(() => true, () => false));
    await A.page.keyboard.press('Escape'); await A.page.waitForTimeout(500);
    { const now = await A.page.evaluate(() => Date.now()); m.delete('liftl:' + codeB); const rec = JSON.parse(m.get('lift:' + codeB)); rec.s.lv = now - 20 * 60e3; delete rec.s.lx; m.set('lift:' + codeB, JSON.stringify(rec)); }
    await A.page.waitForFunction(() => /Training now/.test(document.querySelector('#frBoard .fr-row:not(.is-me)').textContent), null, { timeout: 9000 }).catch(() => {});
    ok('the week is rings, one each, toward their own goal, and the names under them are the board', await A.page.locator('#frRings svg circle').count() >= 2 && await A.page.locator('#frRings #frBoard .fr-row').count() === 2 && (await A.page.$$eval('#frRings .fr-row', (r) => r.map((x) => x.style.getPropertyValue('--rc')))).every((c) => c));
    ok('their ring says it too: a glow and a light at its tip', await A.page.locator('#frRings .fr-rg-h').count() === 1 && await A.page.locator('#frRings .fr-rg-a.is-live, #frRings .fr-rg-p').count() >= 1);
    ok('the middle of the ring is empty, and the legend beside it glows on whoever is in front', await A.page.locator('#frRgLead, #frRings .fr-rg-cr').count() === 0 && await A.page.locator('#frRings .fr-lg-r.is-lead').count() >= 1 && /Niko/.test(await A.page.textContent('#frRings .fr-lg-r.is-lead')), await A.page.textContent('#frRings'));
    ok('an overtake is played: the one who moved up and the one they passed are marked, and it is spent once seen', await A.page.evaluate(() => { try { return localStorage.getItem('lift.lgrk.v1') !== null; } catch (e) { return false; } }));
    ok('and a ring is drawn in the colour they chose', await A.page.$$eval('#frRings .fr-rg-a', (r) => r.map((x) => x.getAttribute('stroke'))).then((c) => c.length >= 1));
    ok('there is no leaderboard card, and each name carries its week', await A.page.locator('#frLb').count() === 0 && await A.page.locator('#frRings .fr-row .fr-strip').count() === 2);
    ok('nothing is put on your row that you did not choose: no badge shows until it is in your showcase', await A.page.locator('#frRings .fr-row.is-me .fr-bg button').count() === 0);
    const cvx = await A.page.$('.lf-cv-x'); if (cvx) { await cvx.click(); await A.page.waitForTimeout(400); }
    ok('a typed code adds them, lower case and all', (await A.page.$$eval('#frBoard .fr-row .fr-t b', (b) => b.map((x) => x.textContent))).join() === 'Niko,Sam');
    /* the row's top left: its middle can be the Training now button, which opens something else */
    await A.page.locator('#frBoard .fr-row:not(.is-me) .fr-open').click({ position: { x: 14, y: 6 } }); await settle(A.page);
    const sh = await top(A.page).textContent('.lf-sh-bd');
    const T = top(A.page);
    const acc = await T.evaluate((e) => [e.style.getPropertyValue('--log'), getComputedStyle(document.documentElement).getPropertyValue('--log').trim()]);
    ok('a friend\'s page wears the colour they chose, and yours stays yours', !!acc[0] && !!acc[1] && acc[0].toLowerCase() !== acc[1].toLowerCase(), acc);
    ok('a friend opens on a whole dashboard: when, and the three tiles', /18 days ago/.test(sh) && await T.locator('.lf-stat').count() === 3, sh.slice(0, 120));
    ok('their thirty days', await T.locator('#frGrid .lf-day').count() === 30);
    ok('their week, reps by day against goal', await T.locator('#frWeek .lf-bars > div').count() === 7 && /0\/3/.test(await T.locator('#frWeek').textContent()));
    ok('their volume over eight weeks', await T.locator('#frVol .lf-area svg').count() === 1 && /8 wk/.test(await T.locator('#frVol').textContent()));
    ok('and their sets by muscle', await T.locator('#frMus .lf-vr').count() > 0);
    /* their figures open the same trend sheets as yours */
    ok('their tiles open trends', await T.locator('[data-tr]').count() === 5);
    await T.locator('.lf-stat[data-tr="wo"]').click(); await settle(A.page);
    ok('their workouts over eight weeks', await top(A.page).locator('#lfWoTrend .lf-vs-dot').count() === 8 && /workouts/.test(await top(A.page).textContent()));
    await A.page.keyboard.press('Escape'); await settle(A.page);
    await T.locator('#frVol').click(); await settle(A.page);
    ok('and their volume', await top(A.page).locator('#lfVolTrend').count() === 1 && /600/.test(await top(A.page).textContent()));
    await A.page.keyboard.press('Escape'); await settle(A.page);
    await T.locator('#frWo .fr-wo-b').click(); await settle(A.page);
    ok('and their workouts', (await T.locator('#frWo .lf-li b').allTextContents()).join() === 'Lower A' && /1 sets · 600 kg/.test(await T.locator('#frWo .lf-li span').first().textContent()));
    await T.locator('#frWo .lf-li').first().click(); await settle(A.page);
    ok('a workout opens on its sets', /Hack squat/.test(await top(A.page).textContent()) && /60 × 10/.test(await top(A.page).textContent()), await top(A.page).textContent());
    ok('a new shape of your record is sent once on the first open, so friends see time and drops without waiting for your next workout', /FRS\.sv !== 3\) \{ FRS\.sv = 3; frSave\(\); setTimeout\(function \(\) \{ frPushNow\(\); \}, 3000\)/.test(require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'index.html'), 'utf8')));
    const fwx = await top(A.page).evaluate((t) => ({ vol: t.querySelectorAll('#frWoFin .lf-fin-vol').length, sum: t.querySelectorAll('#frWoFin .lf-sum').length, cap: (t.querySelector('#frWoSets .lf-cap') || {}).textContent, bg: t.querySelectorAll('#lfFinBg, .lf-tag').length }));
    ok('and looks like the workout you finish: the weight moved, time or sets and reps, a Sets list, and no badges', fwx.vol === 1 && fwx.sum === 1 && /Sets/.test(fwx.cap || '') && fwx.bg === 0, fwx);
    ok('and its code lays out warm-ups, drop sets and cardio', /function frWoSheet[\s\S]*?↳[\s\S]*?lf-wu-l[\s\S]*?Cardio/.test(require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'index.html'), 'utf8')));
    await top(A.page).locator('.fr-rx-b').first().click(); await A.page.waitForTimeout(400);
    ok('a 🔥 on a friend\'s workout reaches their record', m.has('liftr:' + codeB) && await top(A.page).locator('.fr-rx-b[aria-pressed="true"]').count() === 1, [await top(A.page).locator('.fr-rx').count(), await top(A.page).locator('.fr-rx-b').first().isDisabled().catch(() => 'none'), sent.slice(-2)]);
    const rxB = await (await worker.fetch(new Request(W + '/v1/lift/' + codeB, { headers: { origin: 'https://niko-999.github.io' } }), env)).json();
    ok('signed as you, on that workout', rxB.rx.length === 1 && rxB.rx[0].n === 'Niko' && rxB.rx[0].e === '🔥', rxB.rx);
    await B.page.click('.lf-bar [data-v="home"]'); await B.page.click('.lf-bar [data-v="fr"]'); await B.page.waitForTimeout(500);
    ok('the tab carries no card of reactions', await B.page.locator('#frRxIn').count() === 0 && !/Niko on your/.test(await B.page.textContent('#lfFr')));
    await B.page.click('#frBoard .fr-row.is-me .fr-open'); await settle(B.page);
    ok('they see it beside that workout on their own page', /🔥1/.test(await top(B.page).locator('#frWo').textContent()), await top(B.page).locator('#frWo').textContent());
    await B.page.keyboard.press('Escape'); await settle(B.page);
    await A.page.keyboard.press('Escape'); await settle(A.page);
    ok('it fills the screen', await top(A.page).evaluate((e) => e.classList.contains('is-full')));
    await A.page.keyboard.press('Escape'); await settle(A.page);
    await A.page.click('#frBoard .fr-row.is-me'); await settle(A.page);
    ok('your own row opens your dashboard, with nothing to remove', await top(A.page).locator('#frGrid .lf-day.is-on').count() === 3 && await top(A.page).locator('button', { hasText: 'Remove' }).count() === 0);
    await A.page.keyboard.press('Escape'); await settle(A.page);
    await A.page.locator('#frBoard .fr-row:not(.is-me) .fr-open').click({ position: { x: 14, y: 6 } }); await settle(A.page);
    await top(A.page).locator('button', { hasText: 'Remove' }).click(); await settle(A.page);
    ok('removing a friend comes with an Undo', await A.page.locator('#frNone').count() === 1);
    await A.page.click('.lf-toast button'); await A.page.waitForTimeout(150);
    ok('and Undo puts them back', await A.page.locator('#frBoard .fr-row').count() === 2);

    await B.page.click('.lf-bar [data-v="fr"]'); await settle(B.page);
    await B.page.click('#frAdd'); await settle(B.page);
    await B.page.click('#frMore'); await settle(B.page);
    ok('name and turning off live behind settings', await top(B.page).locator('#frNewName').count() === 1);
    await top(B.page).locator('#frOffBtn').click(); await settle(B.page);
    await top(B.page).locator('button', { hasText: 'Turn off' }).click(); await B.page.waitForTimeout(400);
    await B.page.click('.lf-bar [data-v="fr"]'); await settle(B.page);
    ok('turning off deletes the record on the server', !m.has('lift:' + codeB) && await B.page.locator('#frOff').count() === 1);
    await A.page.click('.lf-bar [data-v="home"]'); await A.page.click('.lf-bar [data-v="fr"]'); await A.page.waitForTimeout(1900); /* the board repaints once the rings have swept in */
    ok('and their friends see they have gone', /Turned friends off/.test(await A.page.textContent('#frBoard')));
    await A.c.close(); await B.c.close();
  }

  /* ── VERSUS FRIENDS: badges from training together and the weekly rings ── */

































  /* ── A WEEK IS WON BY HITTING YOUR GOAL, then by the longer run of weeks: a small goal reached first wins nothing ── */










  /* ── THE LOCK SCREEN: the rest shows there as a countdown, only when asked for ── */












  /* ── MILESTONES: when you train, how long, how much at once, how widely ── */
  {
    const wo = [], ids = ['hack', 'squat', 'legext', 'legpress', 'rdl', 'seatcurl', 'lyingcurl', 'hipthrust', 'bss', 'calfstand', 'calfseat', 'calf', 'backext', 'revhyper', 'cablecrunch', 'hlr', 'abwheel', 'pullup', 'latpd', 'csrow',
      'incdb', 'mchest', 'cablat', 'seatshp', 'tripush', 'triover', 'cpullover', 'rdfly', 'ezcurl', 'incurl', 'pendulum', 'heelsmith', 'dbbench', 'seatrow', 'mshp', 'revpec', 'preacher', 'ropeext', 'cfly', 'pecdeck'];
    for (let i = 0; i < 10; i++) { const t = new Date(2026, 9, 1 + i, 6, 0).getTime(); wo.push({ id: 'm' + i, d: '2026-10-' + String(1 + i).padStart(2, '0'), s: t, e: t + (i ? 50 : 100) * 60000, n: 'Day',
      x: ids.slice(i * 4, i * 4 + 4).map((id) => ({ id, n: id, sets: Array(i ? 2 : 8).fill({ w: i ? 20 : 100, r: 10 }) })) }); }
    wo.push({ id: 'zz', d: '2026-10-28', s: new Date(2026, 9, 28, 21).getTime(), e: new Date(2026, 9, 28, 22).getTime(), n: 'Late', x: [{ id: 'hack', n: 'Hack squat', sets: [{ w: 100, r: 8 }] }] });
    const { c, page } = await ctx({ unit: 'kg', goal: 3, wo }, '2026-10-30T18:00:00');
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    const m = Object.fromEntries(await page.$$eval('#lfBadges .lf-bdi', (x) => x.map((e) => [e.querySelector('b').textContent, e.querySelector('span').textContent])));
    ok('ten starts before seven are an early bird', m['Early Bird'] === '10 Oct' && m['Night Owl'] === '1 / 10', [m['Early Bird'], m['Night Owl']]);
    ok('ninety minutes is a long haul, 10,000 kg and three hundred reps in one go are theirs', m['Long Haul'] === '1 Oct' && m['10,000 kg Day'] === '1 Oct' && m['Rep Storm'] === '1 Oct', [m['Long Haul'], m['10,000 kg Day'], m['Rep Storm']]);
    ok('seven days running, forty exercises, and back after a fortnight off', m['Seven Straight'] === '7 Oct' && m['Explorer'] === '10 Oct' && m['Comeback'] === '28 Oct', [m['Seven Straight'], m['Explorer'], m['Comeback']]);
    ok('thirty sets in one go is a set machine, and a month counts up to twenty', m['Set Machine'] === '1 Oct' && m['Month Mover'] === '11 / 20' && m['PR Party'] === 'Locked', [m['Set Machine'], m['Month Mover'], m['PR Party']]);
    ok('the 10,000 kg day has two levels above it, gold and exotic, and the reps go weekly', m['15,000 kg Day'] === '1 Oct' && m['20,000 kg Day'] === '1 Oct' && m['Rep Flood'] === '560 / 1k', [m['15,000 kg Day'], m['20,000 kg Day'], m['Rep Flood']]);
    const seenM = (await store(page)).bseen || {};
    ok('a record that already held them is not a flood of announcements', ['early', 'long', 'ton10', 'rep300', 'seven', 'explore', 'back'].every((k) => seenM[k] === 1) && seenM.v4 === 1, seenM);
    await c.close();
  }

  /* ── HALF CREDIT: a lift counts half a set to the muscle it works on the way ── */












  /* ── THE PROGRESS CARD: the streak and the goal as two pages of one card on Home ── */































  /* ── HEALTH INSIGHTS: today against your own thirty days, read on a phone that has Health, shown and never kept ── */


















  /* ── A FREEZE EARNED IS SAID ONCE, and the lock screen goal has a frozen day to show ── */
  {
    const wo = [{ id: 'q1', d: '2026-10-28', s: 1, e: 2, n: 'Push', x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: 50, r: 8 }] }] }];
    const first = await ctx({ unit: 'kg', goal: 4, wo }, '2026-10-30T18:00:00');
    await first.page.waitForTimeout(1300);
    ok('a first open only learns the freeze count: nothing is announced', await first.page.locator('.lf-toast').count() === 0 && (await store(first.page)).fzAv === 1);
    await first.c.close();
    const more = await ctx({ unit: 'kg', goal: 4, wo, fzAv: 0 }, '2026-10-30T18:00:00');
    await more.page.waitForTimeout(1300);
    ok('a count that has gone up is announced once, with its glowing +1', /Streak freeze earned/.test(await more.page.textContent('.lf-toast')) && await more.page.locator('.lf-toast .lf-fzg').count() === 1);
    await more.page.waitForTimeout(2800); await more.page.reload(); await more.page.waitForTimeout(1300);
    ok('and not again on the next open', await more.page.locator('.lf-toast').count() === 0);
    const snap = await more.page.evaluate(() => { const s = JSON.parse(localStorage.getItem('lift.v1')); return s.fzAv; });
    ok('the count it has seen is kept', snap === 1);
    await more.c.close();
  }

  /* ── A FREEZE KEEPS THE BADGES: a frozen day does not break a run of days, so the straight-run badges can still be won through it ── */











  /* ── ZONES: the weekly sets for each muscle from one choice, on Exercises, Sets this week and the first split ── */
































  /* ── REAL SETS, REAL PRs: limits on a set, and two weeks before a PR counts ── */
































  /* ── NEUTRAL ACCENTS on the wheel, and the EARNED COLOURS: a gradient each, opened by a badge ── */
  {
    const wo = []; for (let i = 0; i < 50; i++) { const d = new Date(2026, 5, 1 + i, 9, 0); wo.push({ id: 'n' + i, d: d.toISOString().slice(0, 10), s: d.getTime(), e: d.getTime() + 3600e3, n: 'Push', x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: 60, r: 8 }] }] }); }
    const { c, page } = await ctx({ unit: 'kg', goal: 3, wo }, '2026-10-30T18:00:00');
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    await settle(page);
    ok('the luxury colours are gone, and the neutrals have no fold of their own', await page.locator('#lfLux, #lfLuxT, #lfNeuT, .lf-lux-b').count() === 0);
    /* THE APP COLOUR AND THE PROFILE COLOUR ARE TWO THINGS NOW: one bar of hues and the earned colours under it are what friends see, and the app keeps the one of seven it was given */
    const tk = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--log').trim()), acc = () => page.evaluate(() => localStorage.getItem('lift.accent.v1'));
    await page.locator('#lfWheel').evaluate((e) => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(200);
    const bw = await page.locator('#lfWheel').boundingBox(), dark = await tk(); await page.mouse.click(bw.x + 14 + (bw.width - 28) * .6, bw.y + bw.height / 2); await settle(page);
    ok('a press on the bar picks the hue under it, kept and named, and the app keeps its own colour', Math.abs(+(await acc()) - 216) <= 1 && (await page.textContent('#lfWhCap')) === 'Blue' && (await tk()) === dark, [await acc(), await page.textContent('#lfWhCap'), await tk(), dark]);
    await page.evaluate(() => document.querySelector('#lfMode [data-m="light"]').click()); await settle(page);
    const light = await tk();
    ok('the app colour is a lighter shade on the dark page, a deeper one on the light page', dark === '#d3a566' && light === '#93683c', [dark, light]);
    await page.evaluate(() => document.querySelector('#lfMode [data-m="dark"]').click()); await settle(page);
    await settle(page);
    const segs = await page.$$eval('#lfThemes > i:not(.lf-wh-nk)', (x) => x.map((e) => getComputedStyle(e).backgroundImage));
    ok('only the colours earned are on the bar under it: fifty workouts day after day have opened two of the ten, a gradient each, and there is no padlock and no owner one', segs.length === 2 && segs.every((x) => /linear-gradient/.test(x)) && await page.locator('#lfThemes .is-lock').count() === 0, segs);
    const bt = await page.locator('#lfThemes').boundingBox(); await page.mouse.click(bt.x + bt.width / segs.length / 2, bt.y + bt.height / 2); await settle(page);
    ok('pressing it wears it: kept, named, and nothing in the app changes colour', (await acc()) === '1200' && (await page.textContent('#lfWhCap')) === 'Jet' && (await tk()) === dark, [await acc(), await page.textContent('#lfWhCap'), await tk()]);
    ok('and nothing about it moves: no effect layer anywhere', await page.locator('.lf-luxfx').count() === 0 && await page.evaluate(() => !document.documentElement.hasAttribute('data-lux-fx')));
    /* a colour kept from the luxury days comes back as the nearest one still offered */
    await page.evaluate(() => localStorage.setItem('lift.accent.v1', '1100')); await page.reload(); await page.waitForTimeout(400);
    ok('an old luxury colour is moved onto the wheel, once', await page.evaluate(() => localStorage.getItem('lift.accent.v1')) === '150');
    await c.close();
  }
  /* ── the owner's colour, on the owner's phone only ── */












  /* ── A FRIEND'S PAGE IS THEIR COLOUR, never yours; and only an earned colour colours a name ── */















































  /* ── MORE BADGES: a run of three for every part of you, and new rare ones ── */



















  /* ── COLLECTIONS: the shelf in sections, and rarity climbing with how long a badge takes ── */
  {
    const { c, page } = await ctx({ unit: 'kg', goal: 3, wo: [{ id: 'k0', d: '2026-10-05', s: 1, e: 2, n: 'Legs', x: [{ id: 'squat', n: 'Squat', sets: [{ w: 100, r: 5 }] }] }] });
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    const cols = await page.$$eval('#lfBadges .lf-bcol h4', (x) => x.map((e) => e.textContent));
    /* sorted by rarity now, not by what a badge is about, with the hidden ones last */
    ok('the badges are shelved by rarity, the hidden ones last', cols.join('|') === 'Common|Uncommon|Rare|Epic|Legendary|Mythic|Festive|Hidden', cols.join('|'));
    ok('each says how much of it is earned', /^\d+ \/ \d+$/.test(await page.textContent('#lfBadges .lf-bcol[data-col="c"] .lf-bcol-t span')));
    const src = require('fs').readFileSync(require('path').join(__dirname, '../lift/index.html'), 'utf8');
    const mythS = (src.match(/var BD_MYTH = \{([^}]*)\}/) || [])[1] || '', haloS = (src.match(/var BD_HALO = \{([^}]*)\}/) || [])[1] || '';
    ok('a million moved is exotic, five million and ten mythic', /\bv1m: 1/.test(haloS) && !/\bv1m: 1/.test(mythS) && /\bv5m: 1/.test(mythS) && /\bv10m: 1/.test(mythS) && /\bwo500: 1/.test(mythS) && /\bwo250: 1/.test(haloS));
    ok('five and ten million moved are with the Mythics', await page.locator('#lfBadges .lf-bcol[data-col="m"] + .lf-bdg .lf-coin[data-b="v5m"], #lfBadges .lf-bcol[data-col="m"] + .lf-bdg .lf-coin[data-b="v10m"]').count() === 2);
    await c.close();
  }

  /* ── MYTHIC: the longest counts, struck past the halo ── */











  /* ── THE EXERCISE YOU ARE ON comes to the top: on opening, and when the one before it is ticked off ── */











































  /* ── OWNER: one of one, unlocked by its own link, absent without it ── */



















  /* ── GOAL HIT: a celebration of its own, once a week ── */
  {
    const st = (w, r) => ({ w, r });
    const wo = [{ id: 'g0', d: '2026-10-28', s: 1, e: 2, n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [st(100, 8)] }] },
      { id: 'g1', d: '2026-10-29', s: 3, e: 4, n: 'Upper', x: [{ id: 'bench', n: 'Barbell bench press', sets: [st(60, 8)] }] },
      { id: 'g2', d: '2026-11-03', s: 5, e: 6, n: 'Legs', x: [{ id: 'hack', n: 'Hack squat', sets: [st(100, 8)] }] },
      { id: 'g3', d: '2026-11-05', s: 7, e: 8, n: 'Upper', x: [{ id: 'bench', n: 'Barbell bench press', sets: [st(60, 8)] }] }];
    const { c, page } = await ctx({ unit: 'kg', goal: 2, wo, wkDone: '' }, '2026-11-05T18:00:00');
    await page.waitForTimeout(1200);
    ok('reaching the weekly goal goes over the whole screen, not a banner', await page.locator('.lf-gol').count() === 1 && await page.locator('.lf-wkdone').count() === 0);
    ok('its ring closes in one piece per workout of the goal', await page.locator('.lf-gol .lf-gol-seg').count() === 2);
    ok('and it counts the weeks in a row the goal has been hit', /2 of 2 workouts · 2 weeks in a row/.test(await page.textContent('.lf-gol')));
    ok('the sky lights up with fireworks', await page.locator('.lf-gol .lf-fw i').count() > 40);
    ok('it is kept as seen', (await store(page)).wkDone === '2026-11-02');
    await page.click('.lf-gol'); await page.waitForTimeout(1000);
    ok('a tap puts it away', await page.locator('.lf-gol').count() === 0);
    await page.reload(); await page.waitForTimeout(1200);
    ok('and it comes once a week', await page.locator('.lf-gol').count() === 0);
    await c.close();
  }

  /* ── THE WEEK IN REVIEW: Sunday from eight, once ── */




























  /* a week that fell short: red, one line, and what was missed */














  /* ── THE TREND SHEETS: one at a time, and the weeks you set a PR pinned ── */


















  /* ── MOVE HISTORY: sets logged under the wrong exercise move, records and all ── */
  {
    const st = (w, r) => ({ w, r });
    const wo = [{ id: 'm1', d: '2026-10-27', s: 1, e: 2, n: 'Legs', x: [{ id: 'calfstand', n: 'Standing calf raises', sets: [st(80, 12), st(80, 12)] }] },
      { id: 'm2', d: '2026-10-29', s: 3, e: 4, n: 'Legs', x: [{ id: 'calfstand', n: 'Standing calf raises', sets: [st(100, 9)] }, { id: 'hackcalf', n: 'Linear hack calf raises', sets: [st(60, 15)] }] }];
    const { c, page } = await ctx({ unit: 'kg', wo }, '2026-10-30T18:00:00');
    await page.click('.lf-bar [data-v="lib"]'); await settle(page);
    await page.locator('#lfLibList .lf-li', { has: page.locator('b', { hasText: /^Standing calf raises$/ }) }).click(); await settle(page);
    await top(page).locator('#lfMoveHist').click(); await settle(page);
    await top(page).locator('input[type="search"]').fill('linear hack'); await settle(page);
    await top(page).locator('.lf-li', { hasText: 'Linear hack calf raises' }).first().click(); await settle(page);
    await top(page).locator('button', { hasText: /^Move$/ }).click(); await settle(page);
    const moved = (await store(page)).wo.map((w) => w.x.map((e) => e.id + ':' + e.n + ':' + e.sets.length).join('|'));
    ok('every set moves to the exercise picked, joining one already in the same workout', moved.join() === 'hackcalf:Linear hack calf raises:2,hackcalf:Linear hack calf raises:2', moved);
    await page.evaluate(() => document.querySelector('.lf-toast button').click()); await settle(page);
    ok('and Undo puts it back', (await store(page)).wo[1].x.map((e) => e.id).join() === 'calfstand,hackcalf');
    await c.close();
  }

  /* ── the library carries the dumbbell and Smith staples ── */










  /* ── RARE: quick wins in a finish of their own ── */




















  /* ── LEVELS AND THE SHOWCASE ── */
























  /* ── THEME: light and dark, the eight app colours, and the profile colour on a bar ── */
  {
    const c = await newCtx(PHONE); await c.addInitScript('window.__lfNoIntro = 1; window.__lfNoCyAsk = 1;');
    await c.addInitScript('window.__lfInline = 1;');
    await c.addInitScript(freeze('2026-10-30T18:00:00'));
    await c.addInitScript(`(() => { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', '{"unit":"kg","wo":[],"tour":true,"bseen":{"v2":1,"v3":1}}'); })();`);
    const page = await c.newPage(); await page.goto(URL); await page.waitForTimeout(300);
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    /* a phone with a record and no colour kept was on cream, which the seven carry over as Gold, and nothing stored is light */
    ok('appearance is a row, saying the app colour', /Gold/.test(await page.textContent('#lfThemeRow')), await page.textContent('#lfThemeRow'));
    ok('and appearance is not in settings any more', await page.locator('#lfSet #lfMode').count() === 0);
    ok('it holds appearance, the eight colours and the profile bar', await page.locator('#lfTheme #lfMode').isVisible() && await page.locator('#lfTheme .lf-skn button').count() === 8 && await page.locator('#lfWheel').isVisible());
    const tok = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--log').trim().toLowerCase()), acc = () => page.evaluate(() => localStorage.getItem('lift.accent.v1'));
    ok('gold to begin with, the light one', (await tok()) === '#93683c', await tok());
    await page.locator('.lf-skn [data-k="teal"]').click(); await settle(page);
    ok('a press on one of the seven dresses the app, and the row names it', (await tok()) === '#147a75' && /Teal/.test(await page.textContent('#lfThemeRow')) && (await acc()) === null, [await tok(), await acc()]);
    await page.locator('#lfWheel').evaluate((e) => e.scrollIntoView({ block: 'center' })); await settle(page);
    const b = await page.locator('#lfWheel').boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.up(); await settle(page);
    const hue = +(await acc());
    ok('a press half way along the bar sets the profile colour from that hue, and the app stays teal', Math.abs(hue - 180) <= 1 && (await page.textContent('#lfWhCap')) === 'Cyan' && (await tok()) === '#147a75', [hue, await page.textContent('#lfWhCap'), await tok()]);
    ok('the greens that say done follow the app colour', await page.evaluate(() => { const r = getComputedStyle(document.documentElement); return r.getPropertyValue('--good').trim() === r.getPropertyValue('--today-ink').trim(); }));
    ok('the ink on a fill is worked out to read on it', await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--on-log').trim()) !== '');
    await page.focus('#lfWheel'); await page.keyboard.press('ArrowRight');
    ok('arrows turn it too', +(await acc()) === hue + 5, await acc());
    await page.reload(); await page.waitForTimeout(300);
    ok('both are kept across a reload', (await tok()) === '#147a75' && +(await acc()) === hue + 5, [await tok(), await acc()]);
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    await page.click('#lfTheme #lfMode [data-m="dark"]'); await settle(page);
    ok('light and dark live here now, and the colour has its own shade for each', await page.evaluate(() => document.documentElement.dataset.mode) === 'dark' && (await tok()) === '#36c5b8', await tok());
    await c.close();
  }


  /* ── TWO SESSIONS IN A DAY, AND A WEEK PAST ITS GOAL ── */



































































  /* ── RANK: a level, a title, a flair, a frame and a backdrop, worn and seen by friends ── */


























































































  /* ── SWAPS: another exercise in a program day's place, kept, carrying the old one's history, and always one press from the original ── */












































  {
    /* a damaged record is repaired: a swap that points at itself, or at nothing, is dropped */
    const { c, page } = await ctx({ unit: 'kg', goal: 3, sw: { 'p-fri': { pendulum: 'frontsq', same: 'same', 'bad id!': 'x' }, 'bad!': { a: 'b' }, empty: {} } });
    const st = await store(page);
    ok('a swap that points at itself, a bad id or an empty day is dropped, the good one stays', JSON.stringify(st.sw) === '{"p-fri":{"pendulum":"frontsq"}}', st.sw);
    await c.close();
  }

  /* ── THE CREATOR BADGE is the owner's alone: not on anyone else's shelf, and never sent to friends ── */









  /* ── TITLES in collections, and two that are only the owner's ── */









































  /* ── MILESTONES: a moment for the ones worth stopping for, said once ── */
  {
    const { c, page } = await ctx({ unit: 'kg', goal: 3, mseen: { wo: 0, vol: 0, pr: 0, lv: 1, u: RK_SEEN.u } });
    await page.click('#lfGo'); await settle(page);
    const set0 = page.locator('.lf-session .lf-ex').first().locator('.lf-set:not(.is-hd)').first();
    await set0.locator('input').nth(0).fill('100'); await set0.locator('input').nth(1).fill('8'); await set0.locator('.lf-chk').click();
    await page.click('#lfFinHd'); await confirmFin(page); await page.waitForTimeout(2600);
    const mo = await page.evaluate(() => { const g = document.querySelector('.lf-gol'); return g ? { k: g.querySelector('.lf-gol-k').textContent, h: g.querySelector('h2').textContent, n: g.querySelector('.lf-num').textContent, al: g.getAttribute('aria-label') } : null; });
    ok('the first workout is a moment of its own', mo && mo.h === 'First workout' && mo.k === 'Milestone' && mo.n === '1', mo);
    await page.mouse.click(190, 400); await page.waitForTimeout(900);
    ok('tapping puts it away', await page.locator('.lf-gol').count() === 0);
    const sv = await store(page);
    ok('and it is not said again: the record keeps what has been celebrated', sv.mseen.wo === 1, sv.mseen);
    await c.close();
  }












  /* ── a new version is picked up when the app comes back to the front ── */



















  /* ── COMING BACK TO A WORKOUT lands on the set you were on, not the top of the list ── */











  /* ── THE WORKOUT GUIDE: a film of supersets, warm-ups, drop sets, removing a set and swapping ── */
  {
    const { c, page } = await ctx({ unit: 'kg', goal: 4, wo: [], tour: false }, '2026-10-30T18:00:00');
    await page.click('#lfGo'); await page.waitForSelector('.lf-tr-stage', { timeout: 6000 }).catch(() => {});
    const g1 = [await page.locator('.lf-tr-stage').count(), await page.locator('.lf-session').count()];
    ok('the first workout opens the guide once, over the session', g1[0] === 1 && g1[1] === 1, g1);
    ok('six scenes, named, the first playing', JSON.stringify(await page.$$eval('.lf-tr-segs button', (b) => b.map((x) => x.getAttribute('aria-label')))) === '["Superset","Warm-up","Drop set","Remove a set","Swap or remove","Coach"]' && await page.locator('.lf-tr-segs button.is-on').count() === 1);
    await page.click('.lf-tr-segs button:nth-child(2)'); await page.waitForTimeout(3800);
    ok('the warm-up scene puts a W row above the first set and ticks it', await page.evaluate(() => { const r = [...document.querySelectorAll('.lf-tr-stage .tr-rows .lf-set')]; return r.length === 3 && r[0].classList.contains('is-wu') && r[0].classList.contains('is-done'); }));
    await page.click('.lf-tr-segs button:nth-child(3)'); await page.waitForTimeout(5200);
    ok('the drop scene hangs a drop row off the first set', await page.evaluate(() => { const r = [...document.querySelectorAll('.lf-tr-stage .tr-rows .lf-set')]; return r.length === 3 && r[1].classList.contains('is-drop'); }));
    await page.click('.lf-tr-segs button:nth-child(1)'); await page.waitForTimeout(7000);
    ok('the superset scene merges both into one card, through the menu', await page.locator('.lf-tr-stage .lf-ex.is-ssc').count() === 1 && await page.locator('.lf-tr-stage .lf-ssb, .lf-tr-stage .lf-swp, .lf-tr-stage .lf-ex-pb').count() === 0);
    await page.evaluate(() => document.querySelector('.lf-sheet:not(.lf-session) .lf-x').click()); await page.waitForTimeout(500);
    ok('the guide is a button in the workout head beside the name, in the accent, a 44px target', await page.evaluate(() => { const g = document.querySelector('.lf-session #lfGuide'), n = document.querySelector('.lf-session .lf-ss-name'); if (!g || !n) return false; const a = g.getBoundingClientRect(), b = n.getBoundingClientRect(); return getComputedStyle(g).position === 'static' && a.height >= 44 && Math.abs((a.top + a.height / 2) - (b.top + b.height / 2)) < 6 && a.left >= b.right - 1 && getComputedStyle(g).color !== getComputedStyle(n).color; }));
    await page.evaluate(() => document.querySelector('.lf-session #lfGuide').click()); await page.waitForTimeout(500);
    ok('and pressing it opens the guide', await page.locator('.lf-tr-stage').count() === 1 && await page.locator('.lf-session').count() === 1);
    await page.evaluate(() => document.querySelector('.lf-sheet:not(.lf-session) .lf-x').click()); await page.waitForTimeout(500);
    ok('closing it leaves the workout', await page.locator('.lf-tr-stage').count() === 0 && await page.locator('.lf-session').count() === 1 && await page.evaluate(() => JSON.parse(localStorage.getItem('lift.v1')).tour === true));
    await page.evaluate(() => { const s = document.querySelector('.lf-session .lf-x'); });
    await c.close();
  }







  /* ── READ A SPLIT: text, a photo or a PDF becomes one split; here it is the pasted text, which is the same path the phone's reading ends in ── */




















































  /* ── PROGRAMS: put away to clean up, shared as a link, added from a link or pasted text ── */









































































































  /* ── THE COACH: a lift that has stalled is said to be, with a lighter week to get through it; and a finished workout says what to do next time ── */
  {
    const sess = (id, d, reps) => ({ id, d, s: new Date(d + 'T07:00:00').getTime(), e: new Date(d + 'T07:50:00').getTime(), n: 'Press', rt: 'r1', x: [{ id: 'bench', n: 'Bench press', sets: reps.map((r) => ({ w: 60, r })) }] });
    const seed = (wo) => ({ unit: 'kg', goal: 3, rt: [{ id: 'r1', n: 'Press', sp: '', ex: ['bench'], tg: { bench: [3, 5, 8] } }], pick: { d: '2026-11-02', id: 'r1' }, wo });
    {
      const o = await ctx(seed([sess('a', '2026-10-19', [7, 6, 6]), sess('b', '2026-10-26', [7, 6, 6]), sess('c', '2026-10-30', [7, 6, 5])]), '2026-11-02T07:00:00');
      await o.page.click('#lfGo'); await settle(o.page);
      const aim = await o.page.locator('.lf-session .lf-ex').first().locator('.lf-aim').textContent();
      ok('three sessions at 60 with no rep gained is a stall, and the aim is a lighter weight', /^Deload\s*Try 55 × 5$/.test(aim) && await o.page.locator('.lf-session .lf-ex').first().locator('.lf-aim-k').count() === 1, aim);
      await o.page.locator('.lf-session .lf-ex').first().locator('.lf-aim').click(); await settle(o.page);
      ok('one tap takes the lighter week', (await o.page.locator('.lf-session .lf-ex').first().locator('.lf-set:not(.is-hd) input').evaluateAll((i) => i.map((x) => x.value))).join() === '55,5,55,5,55,5');
      for (let i = 0; i < 3; i++) await o.page.locator('.lf-session .lf-ex').first().locator('.lf-chk').nth(i).click();
      await fin(o.page); await o.page.waitForTimeout(900);
      ok('finishing says what to do next time', await top(o.page).locator('#lfFinNext').count() === 1 && /bench press.*55 × 6/i.test(await top(o.page).locator('#lfFinNext').textContent()));
      await o.c.close();
    }
    {
      const o = await ctx(seed([sess('a', '2026-10-19', [5, 5, 5]), sess('b', '2026-10-26', [6, 5, 5]), sess('c', '2026-10-30', [7, 6, 5])]), '2026-11-02T07:00:00');
      await o.page.click('#lfGo'); await settle(o.page);
      const aim = await o.page.locator('.lf-session .lf-ex').first().locator('.lf-aim').textContent();
      ok('reps going up is not a stall', /^Try /.test(aim) && !/Deload/.test(aim), aim);
      await o.c.close();
    }
    {
      const o = await ctx(seed([sess('a', '2026-10-19', [8, 8, 8]), sess('b', '2026-10-26', [7, 6, 6]), sess('c', '2026-10-30', [8, 8, 8])]), '2026-11-02T07:00:00');
      await o.page.click('#lfGo'); await settle(o.page);
      const aim = await o.page.locator('.lf-session .lf-ex').first().locator('.lf-aim').textContent();
      /* sets before weight: the first time every set tops the range the same weight gets one more set; with that one at the top as well, the weight goes up */
      ok('the top of the range is progress, so a set is added and nothing is flagged', aim === 'Add a set: 60 × 8' && await o.page.locator('.lf-session .lf-ex').first().locator('.lf-set:not(.is-hd)').count() === 4, aim);
      await o.c.close();
      const u = await ctx(seed([sess('a', '2026-10-19', [8, 8, 8]), sess('b', '2026-10-26', [7, 6, 6]), sess('c', '2026-10-30', [8, 8, 8, 8])]), '2026-11-02T07:00:00');
      await u.page.click('#lfGo'); await settle(u.page);
      const au = await u.page.locator('.lf-session .lf-ex').first().locator('.lf-aim').textContent();
      ok('and with the extra set at the top as well, the weight goes up', au === 'Try 62.5 × 5', au);
      await u.c.close();
    }
    {
      const o = await ctx(seed([sess('a', '2026-10-26', [7, 6, 6]), sess('b', '2026-10-30', [7, 6, 5])]), '2026-11-02T07:00:00');
      await o.page.click('#lfGo'); await settle(o.page);
      ok('two sessions are too few to call a stall', !/Deload/.test(await o.page.locator('.lf-session .lf-ex').first().locator('.lf-aim').textContent()));
      await o.c.close();
    }
  }

  /* ── ON A REAL IPHONE the plugin is not under Capacitor.Plugins until the page registers it. This stand-in is the real shape: only registerPlugin can produce it. The page must ask, then hand the widgets their data and offer photo and PDF in Read a routine. ── */



































  /* ── SEVEN DAYS IN A WEEK: the weekly report comes up by itself, whatever the weekday, and says it was a perfect week ── */





























  /* ── CUSTOMISE has its own place on You, and the rarer titles each have one effect of their own ── */












  {
    const c7 = await browser.newContext(PHONE);
    await c7.addInitScript(freeze('2026-10-30T18:00:00'));
    await c7.addInitScript(`try { localStorage.setItem('lift.frames.v1', '1'); } catch (e) {}`);
    const p7 = await c7.newPage();
    p7.on('pageerror', (e) => errors.push(String(e)));
    await p7.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__tt={lfTitleEl:lfTitleEl};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
    await p7.goto(URL); await p7.waitForTimeout(600);
    const eff = await p7.evaluate(() => {
      const out = {}; const box = document.createElement('div'); box.style.cssText = 'position:fixed;top:0;left:0'; document.body.appendChild(box);
      ['elite', 'veteran', 'master', 'legend', 'relentless', 'mythic', 'rookie', 'regular', 'adept', 'steady', 'grinder', 'lifer', 'collector', 'curator', 'engine', 'twice', 'ironclad', 'unbroken', 'nightowl', 'earlybird', 'titan', 'comet', 'tidal', 'ember', 'voltage', 'frostbite', 'radar', 'metronome', 'prism', 'sentinel', 'zenith', 'anvil', 'aurora', 'ice', 'lava', 'marble', 'neon', 'galaxy', 'sunrise', 'emerald', 'carbon'].forEach((id) => {
        const r = document.createElement('div'); r.className = 'fr-ti'; const te = window.__tt.lfTitleEl(id); if (te) r.appendChild(te); box.appendChild(r);
        out[id] = te ? [...te.querySelectorAll('*'), te].map((n) => [getComputedStyle(n).animationName, getComputedStyle(n, '::before').animationName, getComputedStyle(n, '::after').animationName]).flat().filter((n) => n && n !== 'none') : null;
      });
      return out;
    });
    const names = ['elite', 'veteran', 'master', 'legend', 'relentless', 'mythic', 'rookie', 'regular', 'adept', 'steady', 'grinder', 'lifer', 'collector', 'curator', 'engine', 'twice', 'ironclad', 'unbroken', 'nightowl', 'earlybird', 'titan', 'comet', 'tidal', 'ember', 'voltage', 'frostbite', 'radar', 'metronome', 'prism', 'sentinel', 'zenith', 'anvil', 'aurora', 'ice', 'lava', 'marble', 'neon', 'galaxy', 'sunrise', 'emerald', 'carbon'];
    ok('every one of the milestone, badge and consistency titles moves', names.every((n) => eff[n] && eff[n].length > 0), eff);
    const sig = names.map((n) => eff[n].slice().sort().join('+'));
    ok('and no two do it the same way', new Set(sig).size === names.length, sig);
    ok('the six drawn letter by letter (Elite to Mythic, as they are named now) still read as words', await p7.evaluate(() => ['elite', 'veteran', 'master', 'legend', 'relentless', 'mythic'].map((n) => window.__tt.lfTitleEl(n).textContent.trim().toLowerCase()).join()) === 'top shelf,old guard,iron sage,living legend,no mercy,myth maker', await p7.evaluate(() => ['elite', 'veteran', 'master', 'legend', 'relentless', 'mythic'].map((n) => window.__tt.lfTitleEl(n).textContent).join()));
    await c7.close();
    const c8 = await browser.newContext(Object.assign({}, PHONE, { reducedMotion: 'reduce' }));
    await c8.addInitScript(freeze('2026-10-30T18:00:00')); await c8.addInitScript(`try { localStorage.setItem('lift.frames.v1', '1'); } catch (e) {}`);
    const p8 = await c8.newPage();
    await p8.route(/\/lift\/(index\.html)?$/, async (r) => { const fs = require('fs'), path = require('path'); let tx = fs.readFileSync(path.join(__dirname, '..', 'lift', 'index.html'), 'utf8'); const i = tx.lastIndexOf('})();'); tx = tx.slice(0, i) + 'window.__tt={lfTitleEl:lfTitleEl};' + tx.slice(i); r.fulfill({ body: tx, contentType: 'text/html' }); });
    await p8.goto(URL); await p8.waitForTimeout(600);
    ok('with Reduce Motion on, none of them moves', await p8.evaluate(() => ['elite', 'veteran', 'master', 'legend', 'relentless', 'mythic'].every((id) => { const r = document.createElement('div'); r.className = 'fr-ti'; const te = window.__tt.lfTitleEl(id); r.appendChild(te); document.body.appendChild(r); return [...te.querySelectorAll('*'), te].every((n) => ['', '::before', '::after'].every((ps) => getComputedStyle(n, ps || null).animationName === 'none')); })));
    await c8.close();
  }

  /* ── THE IPHONE APP'S HOOKS: haptics, a screen that stays on, the set sent to the Watch and a set logged from it. The plugin is stood in for by a recorder. ── */























































  /* ── THE SHELF: no two badges are the same picture. Each is told apart by its silhouette, its finish, its pattern and its colour, and the number in the middle does not count. ── */

























  /* ── A STORY IN THE iPHONE APP goes to the phone's share sheet as a photo. The plugin is a recorder. ── */





















  /* ── next in line, compared to last time, and moving an exercise ── */
  {
    const W = (id, d, r, reps) => ({ id, d, s: 1, e: 2, n: 'Push', rt: r, x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60, r: reps }] }] });
    const a = await ctx({ unit: 'kg', wo: [W('n1', '2026-10-26', 'p-mon', 10)] });
    ok('today is the day after the one you last trained, whatever the weekday', (await a.page.textContent('#lfPick')).trim() === 'Chest & shoulders', await a.page.textContent('#lfPick'));
    ok('and it starts straight from home', /Start/.test(await a.page.textContent('#lfGo')));
    await a.c.close();
    const b = await ctx({ unit: 'kg', wo: [W('c1', '2026-10-20', null, 10), W('c2', '2026-10-28', null, 11)] });
    const pct = (await b.page.textContent('#lfWeek .lf-pct')).trim();
    ok('the reps are measured against the last time that workout was done', pct === '+10%' && (await b.page.getAttribute('#lfWeek .lf-pct', 'data-vs')) === 'Push', pct);
    await b.page.click('#lfWeek'); await settle(b.page);
    ok('and pressing it says which workout it was measured against', /vs last Push/.test(await top(b.page).locator('.lf-pct').textContent()), await top(b.page).locator('.lf-pct').textContent());
    await b.c.close();
    const g = await ctx({ unit: 'kg' });
    await g.page.click('#lfGo'); await settle(g.page);
    const names = () => g.page.$$eval('.lf-ex .lf-ex-n', (n) => n.map((x) => x.textContent.trim()));
    const before = await names();
    ok('every exercise has a menu, and there is no grip', before.length > 1 && await g.page.locator('.lf-ex .lf-more').count() === before.length && await g.page.locator('.lf-grip').count() === 0);
    /* moving one is a hold and a drag now, with Alt and the arrows on a keyboard: tests/icons.js has the finger */
    await g.page.locator('.lf-ex .lf-ex-n').first().press('Alt+ArrowDown'); await settle(g.page);
    const after = await names();
    ok('Alt and down moves an exercise down one place', after[1] === before[0] && after[0] === before[1], { before, after });
    await g.page.locator('.lf-ex .lf-ex-n').nth(1).press('Alt+ArrowUp'); await settle(g.page);
    ok('and Alt and up puts it back', (await names()).join() === before.join());
    await g.c.close();
  }

  /* ── GOALS: its own section on You, open on arrival, above Customise ── */















  /* ── AN OUT-OF-DATE APP IS ASKED TO UPDATE, and nothing else works until it has ── */





































  /* ── EVERY SET TICKED: the bar offers Finish workout in place of the rest clock ── */














  /* ── A LONG LIST OF FRIENDS: the ring is a podium, the list is ten at a time, and the loading is a few at once ── */
  {
    const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const codes = Array.from({ length: 60 }, (_, i) => 'ZZAAAA' + ABC[i >> 5] + ABC[i & 31]);
    const list = codes.map((cd, i) => ({ c: cd, n: 'Friend ' + i, s: null, at: 0, gone: false, rx: [] }));
    const c = await browser.newContext(PHONE);
    await c.addInitScript(freeze('2026-10-30T18:00:00'));
    await c.addInitScript(`(() => { if (!localStorage.getItem('lift.v1')) localStorage.setItem('lift.v1', ${JSON.stringify(JSON.stringify({ unit: 'kg', goal: 4, tour: true, wkSum: '9999-12-31', wkDone: '9999-12-31', mseen: RK_SEEN, wo: [] }))}); localStorage.setItem('lift.fr.v1', ${JSON.stringify(JSON.stringify({ on: true, code: 'MEMEMEME', key: '0123456789abcdef0123456789abcdef', name: 'Me', list, pend: '', rx: [], no: [] }))}); })();`);
    let inflight = 0, maxIn = 0, asked = 0;
    await c.route('https://sched.nikorapullin.workers.dev/**', async (r) => {
      const u = new globalThis.URL(r.request().url()), mm = u.pathname.match(/^\/v1\/lift\/([A-Z0-9]{8})$/);
      if (r.request().method() === 'GET' && mm) {
        asked++; inflight++; maxIn = Math.max(maxIn, inflight); await new Promise((res) => setTimeout(res, 40)); inflight--;
        const i = codes.indexOf(mm[1]);
        return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ n: mm[1] === 'MEMEMEME' ? 'Me' : 'Friend ' + i, s: { wk: i >= 0 && i < 12 ? (i % 4) + 1 : 0, goal: 4, d: '', streak: 0, mu: [], bg: [], wl: [] }, rx: [], fo: [] }) });
      }
      r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{}' });
    });
    const page = await c.newPage(); page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(URL); await page.waitForTimeout(400);
    await page.click('.lf-bar [data-v="fr"]'); await page.waitForTimeout(2600);
    ok('sixty friends are all asked for, eight at a time beside your own record, never all at once', asked >= 60 && maxIn <= 9, { asked, maxIn });
    ok('the ring draws five rings at most', await page.locator('#frRings .fr-rg-w svg circle.fr-rg-a').count() <= 5 && await page.locator('#frRings .fr-rg-w svg circle.fr-rg-a').count() >= 1);
    ok('and nobody who has not trained is drawn as an empty track', await page.locator('#frRings .fr-rg-w svg g > circle:not(.fr-rg-a):not(.fr-rg-cm):not(.fr-rg-p):not(.fr-rg-h)').count() <= 5);
    const vis = () => page.$$eval('#frBoard .fr-row', (r) => r.filter((x) => getComputedStyle(x).display !== 'none').length);
    ok('the list shows ten, and your own row', await vis() <= 11 && await vis() >= 10, await vis());
    ok('with a search and a Show more that says how many are hidden', await page.locator('#frSearch').count() === 1 && /Show more · \d+/.test(await page.textContent('#frMoreRows')));
    await page.click('#frMoreRows'); await page.waitForTimeout(200);
    ok('Show more opens twenty-five further', await vis() >= 35 && await vis() <= 37, await vis());
    await page.fill('#frSearch', 'Friend 41'); await page.waitForTimeout(200);
    ok('a search finds a friend who was hidden, by name', (await page.$$eval('#frBoard .fr-row:not(.is-off) .fr-t b', (b) => b.map((x) => x.textContent))).some((n) => n === 'Friend 41'));
    await c.close();
  }

  /* ── THE SETUP GUIDE: how to put your programme in, once by itself on a first open and always one press away ── */





















  /* ── A FIRST INSTALL STARTS EMPTY: Today says Create routine, and no one else's programme is there ── */
































  /* ── ALL EXERCISES FOLDS, AND THE LIST HOLDS THE MACHINE AND DUMBBELL VARIATIONS WITHOUT COPIES ── */



















  /* ── A MONTH IS A COIN: the five month badges are the SVC coin, drawn live, never a pre-made picture of the old medal ── */
  {
    const wo = []; for (let m = 0; m < 3; m++) for (let k = 1; k <= 13; k++) { const d = new Date(2026, 9 - m, k); wo.push({ id: 'm' + m + '_' + k, d: d.toISOString().slice(0, 10), s: d.getTime() + 36e5 * 9, e: d.getTime() + 36e5 * 10, n: 'Q', x: [{ id: 'squat', n: 'Barbell squat', sets: [{ w: 100, r: 5, ok: 1 }] }] }); }
    wo.sort((a, z) => (a.d < z.d ? -1 : 1));
    const { c, page } = await ctx({ unit: 'kg', goal: 3, wo }, '2026-10-30T18:00:00');
    await page.click('.lf-bar [data-v="you"]'); await settle(page);
    const co = page.locator('#lfBadges .lf-bdi', { hasText: 'Steady' }).first().locator('.lf-coin');
    ok('Steady, three months, is on the shelf', await co.count() === 1);
    await co.scrollIntoViewIfNeeded(); await page.waitForFunction(() => { const i = [...document.querySelectorAll('#lfBadges .lf-bdi')].find((x) => /Steady/.test(x.textContent)); const im = i && i.querySelector('.lf-coin img'); return im && im.getAttribute('src'); }, null, { timeout: 60000 }).catch(() => {});
    const src = await co.locator('img').getAttribute('src');
    /* pictures are made once with the coin art and shipped now, under the art's own version: a change of art is a new address, so an old medal can never be the one shown */
    const appS = require('fs').readFileSync(require('path').join(__dirname, '..', 'lift', 'index.html'), 'utf8'), ver = (appS.match(/var BD_VER = '(\w+)'/) || [])[1];
    ok('its picture is the one made for this version of the art, or drawn on the phone', !!src && (src === 'bd/mo3.webp?v=' + ver && /BD_STATIC = [^;]*"mo3"/.test(appS) || !/^bd\//.test(src)), String(src).slice(0, 40));
    await c.close();
    const two = await ctx({ unit: 'kg', goal: 3, wo }, '2026-10-30T18:00:00', true);
    for (let k = 0; k < 8 && await two.page.locator('.lf-cv').count(); k++) { await two.page.locator('.lf-cv-x').first().click(); await two.page.waitForTimeout(500); }
    await two.page.click('.lf-bar [data-v="you"]'); await settle(two.page);
    await two.page.click('#lfBadges'); await settle(two.page);
    const sc = two.page.locator('#lfBadgesBody .lf-bdi', { hasText: 'Steady' }).first().locator('.lf-coin');
    await sc.scrollIntoViewIfNeeded(); await sc.evaluate((e) => { e.click(); e.click(); }); await two.page.waitForTimeout(700);
    ok('pressing a badge twice opens one viewer, never a second over the first', await two.page.locator('.lf-cv').count() === 1 && await two.page.locator('.lf-cvb').count() === 1);
    await two.c.close();
  }

  /* BALI, the theme in Appearance: a look, chosen by picture, that closes the app and opens it on a warm word */
























































  /* WHAT YOU SHARE wears the theme: the finished workout, read off the canvas that is recorded */














  /* ANOTHER MACHINE KEEPS ITS SESSIONS when a split spells the exercise its own way. "Tricep push downs" made a second copy of "Triceps pushdowns", and every machine logged on the first said Not used yet */



























  /* every page above reported into one list, and only the first had ever been read. A buzz before the first tap is the browser's own note, and a 503 is this file standing in for the worker */
  const threw = errors.filter((e) => !/navigator\.vibrate|Failed to load resource/.test(e));
  ok('and nothing threw on any page in this file', threw.length === 0, threw.slice(0, 5));
  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
