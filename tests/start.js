/* THE START, gone through as somebody new does: the four questions, both ways to a plan, a pasted backup and an
   iCloud copy. NOTHING OPENS OVER IT, on request, and nothing typed in it leaves the phone. */
const { chromium, chrome, BASE } = require('./lib.js');
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log(`  \x1b[32m✓\x1b[0m ${n}`); } else { fail++; console.log(`  \x1b[31m✗ FAIL\x1b[0m ${n}`, x === undefined ? '' : '→ ' + JSON.stringify(x)); } };
const REC = JSON.stringify({ unit: 'kg', goal: 4, sex: 'm', tour: true, setup: true, wkSum: '9999-12-31', wkDone: '9999-12-31', moSum: '9999-12', wo: Array.from({ length: 6 }, (_, i) => ({ id: 'w' + i, d: '2026-10-' + (10 + i), s: 1, e: 3600001, n: 'Push', rt: null, x: [{ id: 'bench', n: 'Barbell bench press', sets: [{ w: 60, r: 8 }] }] })) });

(async () => {
  const b = await chromium.launch({ executablePath: chrome(), args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const run = async (name, o, f) => {
    const c = await b.newContext({ viewport: { width: o.w || 402, height: o.h || 874 }, isMobile: true, hasTouch: true, locale: o.loc || 'en-AU', colorScheme: 'light', serviceWorkers: 'block' }), sent = [], errors = [];
    await c.addInitScript(([copy, json, hk]) => {
      window.__up = []; new MutationObserver((m) => m.forEach((x) => x.addedNodes.forEach((n) => { if (n.nodeType === 1 && /\blf-(sheet|gq|xmenu)\b/.test(n.className) && document.querySelector('#lfOb')) window.__up.push(n.textContent.slice(0, 40)); }))).observe(document, { childList: true, subtree: true });
      if (copy) { const P = { caps: () => Promise.resolve({ cloud: true, version: '9.9' }), addListener: () => Promise.resolve({ remove() {} }), cloudGet: (a) => Promise.resolve(Object.assign({ ok: true, meta: JSON.stringify({ dev: 'old', at: 1, n: 6, last: '2026-10-15' }) }, a && a.all ? { json } : {})), cloudPut: () => Promise.resolve({ ok: true }) }; window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: new Proxy(P, { get: (t, k) => (k === 'then' ? undefined : t[k] || (() => Promise.resolve({}))) }) } }; }
      if (hk) window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: { caps: () => Promise.resolve({ health: true, group: false, version: '9.9' }), healthAuth: () => Promise.resolve({ ok: true }), haptic: () => {} } } };
    }, [!!o.copy, REC, !!o.hk]);
    await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => { sent.push(r.request().url() + ' ' + (r.request().postData() || '')); r.abort(); });
    const p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', (e) => errors.push(String(e)));
    const at = (k) => p.waitForFunction((k) => { const q = document.querySelector('.ob-p.is-on'); return q && q.dataset.p === k && !q.classList.contains('is-by'); }, k), w = (m) => p.waitForTimeout(m);
    /* a button to press, on request, where it was slid across */
    const next = () => p.click('.ob-p.is-on [data-set]');
    const text = () => p.$eval('.ob-p.is-on', (e) => e.innerText), rec = () => p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1') || 'null'));
    try {
      await p.goto(`${BASE}/lift/`); await p.waitForSelector('#lfOb'); await w(500); await p.mouse.click(200, 250); await p.waitForSelector('.ob-wel.i4', { timeout: 12000 }); await w(400);
      const ask = async (sex) => { await p.click('#lfObGo'); await at('sex'); await w(700); const s = await text(); await p.click(`[data-k="${sex}"]`); await at('yrs'); await w(1100); const set = await p.$eval('.ob-p.is-on [data-set]', (e) => { const r = e.getBoundingClientRect(); return [e.textContent, Math.round(r.height), Math.round(r.width), +getComputedStyle(e).opacity > .9, document.querySelectorAll('.ob-s').length]; }); await next(); await at('aim'); await w(700); const a = await text(); await p.click('[data-k="build"]'); await at('days'); await w(400); await next(); await at('way'); await w(900); return { s, a, set }; };
      await f({ p, at, w, ask, text, rec, sent, next });
    } catch (e) { ok(name + ': gets to the end', false, e.message.split('\n').slice(0, 3).join(' | ')); }
    const up = await p.evaluate(() => window.__up); /* Make my own ends on the page it is made on, coming up as the start fades */
    ok(name + (o.ends ? ': it ends on the page to make a split on, and nothing else' : ': nothing opened over it'), o.ends ? up.length === 1 && o.ends.test(up[0]) : up.length === 0, up);
    ok(name + ': no page errors', !errors.length, errors.slice(0, 3));
    await c.close();
  };

  await run('described', {}, async ({ p, at, w, ask, text, rec, sent }) => {
    const q = await ask('m');
    ok('it asks male or female with nothing written under them', /Male/.test(q.s) && /Female/.test(q.s) && !/kilo|pound|kg|cycle/i.test(q.s), q.s);
    ok('the years and the days are set with one press of a button, and nothing is slid', q.set[0] === 'Continue' && q.set[1] >= 44 && q.set[2] > 250 && q.set[3] && q.set[4] === 0, q.set);
    ok('and building or maintaining', /build/i.test(q.a) && /maintain/i.test(q.a), q.a);
    const ways = await p.$$eval('.ob-p.is-on [data-w]', (x) => x.map((e) => e.querySelector('b').textContent));
    ok('there are two ways to a plan, describing it and making your own', ways.join() === 'Describe it,Make my own', ways);
    await p.click('[data-w="say"]'); await at('say'); await w(400); await p.fill('.ob-ta', 'push pull legs, 6 days a week, full growth'); await p.click('#lfObSay'); await at('plan'); await w(1200);
    ok('a described week comes back as that week', /six days/i.test(await text()), await text());
    ok('and nothing typed left the phone', !sent.some((x) => /push pull|v1\/ai/.test(x)), sent);
    /* THE WEEK IS THE APP'S OWN, on request, and opens: the list a split is shown as, each day folding open to its exercises */
    const wk = () => p.evaluate(() => { const g = document.querySelector('.ob-wk'), D = [...g.querySelectorAll('.ai-d')], u = document.querySelector('#lfObUse').getBoundingClientRect(), b = g.getBoundingClientRect(), ends = D.map((d) => { const r = document.createRange(); r.selectNodeContents(d.querySelector('u')); return Math.round(r.getBoundingClientRect().right * 2) / 2; }); return { n: D.length, off: g.querySelectorAll('.ai-off').length, day: D.map((d) => d.querySelector('u').textContent).join(), mus: D.filter((d) => !d.classList.contains('ai-off')).every((d) => d.querySelector('em').textContent.length > 3), line: new Set(ends).size, tall: Math.min(...D.map((d) => d.querySelector('.ai-dh').offsetHeight)), clear: b.bottom <= u.top + 1, op: D.map((d, i) => (d.classList.contains('is-op') ? i : -1)).filter((i) => i >= 0).join(), said: [...g.querySelectorAll('[aria-expanded="true"]')].length, ex: D.filter((d) => d.classList.contains('is-op')).map((d) => [...d.querySelectorAll('.ai-r')].filter((r) => r.offsetHeight > 30).map((r) => r.innerText.replace(/\s+/g, ' ')))[0] || [], btn: g.querySelectorAll('.ai-r button, button.ai-r').length }; });
    const w0 = await wk(); ok('the week looks as it does in the app: seven days, what each trains, the weekdays in one line, all of it clear of the button', w0.n === 7 && w0.off === 1 && w0.day === 'Mon,Tue,Wed,Thu,Fri,Sat,Sun' && w0.mus && w0.line === 1 && w0.tall >= 44 && w0.clear && !w0.op, w0);
    const D = p.locator('.ob-wk .ai-d:not(.ai-off) .ai-dh'); await D.nth(0).click(); await w(700); const w1 = await wk(); ok('a day opens to its exercises, with the sets and reps', w1.op === '0' && w1.said === 1 && w1.ex.length > 2 && w1.ex.every((x) => /\d \u00d7 \d/.test(x)) && w1.btn === 0, w1);
    await D.nth(5).click(); await w(1500); const w2 = await wk(), hd = await p.evaluate(() => { const g = document.querySelector('.ob-wk').getBoundingClientRect(), a = document.querySelector('.is-op .ai-dh').getBoundingClientRect(), z = [...document.querySelectorAll('.is-op .ai-r')].pop().getBoundingClientRect(); return [a.top >= g.top - 1, z.bottom <= g.bottom + 1]; }); ok('one at a time, and one at the foot is brought up to where it can be read', w2.op === '5' && w2.ex.length > 2 && hd[0] && hd[1], { w2, hd });
    await D.nth(5).click(); await w(700); ok('and it shuts again', (await wk()).op === '');
    /* THE LIGHT NEVER GOES OUT ON THE WAY INTO THE APP, on request: read off the screen from the whole page of colour to Home standing there. It was orange, then black, then Home's light coming on */
    await p.click('#lfObUse'); await p.waitForSelector('#lfOb.is-in', { timeout: 12000 }); const lum = []; for (let i = 0, t = Date.now(); Date.now() - t < 3400; i++) { const png = (await p.screenshot({ type: 'jpeg', quality: 70 })).toString('base64'); lum.push(await p.evaluate(async (b) => { const im = new Image(); im.src = 'data:image/jpeg;base64,' + b; await im.decode(); const c = document.createElement('canvas'); c.width = 40; c.height = 87; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 40, 87); const L = (y) => { const d = x.getImageData(1, y, 2, 2).data; return Math.round(.2126 * d[0] + .7152 * d[1] + .0722 * d[2]); }; return [L(1), L(52)]; }, png)); }
    ok('the light of the start becomes Home’s: the top is never dark on the way, and the foot goes from full to black once', lum.length > 5 && lum[0][1] > 90 && Math.min(...lum.map((q) => q[0])) > 60 && lum[lum.length - 1][1] < 20 && lum.every((q, i) => !i || q[1] <= lum[i - 1][1] + 14), lum);
    await p.waitForSelector('#lfOb', { state: 'detached' }); await w(400); const r = await rec();
    ok('then it is the app, with the split in it and Start on the first day', await p.locator('#lfGo').count() === 1 && r.setup === true && r.sex === 'm' && r.gx, { gx: r.gx, prog: r.prog });
  });
  /* THE ICON AND THE NAME ARE WRITTEN IN SAND, on request, and stand in the corner together; Apple Health links the two icons before it says a word */
  await run('Health', { hk: 1 }, async ({ p, at, w, rec, next }) => {
    await w(900);
    const nm = await p.evaluate(() => { const c = document.querySelector('.ob-c .w'), W = c.width, d = c.getContext('2d').getImageData(0, 0, W, c.height).data, R = c.getBoundingClientRect(), k = R.width / W, B = { i: [1e9, 0, 1e9, 0, 0], w: [1e9, 0, 1e9, 0, 0] }; let gap = 0, col = new Uint8Array(W);
      for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) col[(i >> 2) % W] = 1; let x0 = col.indexOf(1), x = x0; while (col[x]) x++; const x1 = x; while (!col[x] && x < W) x++; gap = x - x1;
      let red = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { const X = (i >> 2) % W, Y = (i >> 2) / W | 0, q = X < x1 ? B.i : B.w; q[0] = Math.min(q[0], X); q[1] = Math.max(q[1], X); q[2] = Math.min(q[2], Y); q[3] = Math.max(q[3], Y); q[4]++; if (X < x1 && d[i] > d[i + 2] + 60) red++; }
      const box = (q) => ({ l: +(R.left + q[0] * k).toFixed(1), r: +(R.left + q[1] * k).toFixed(1), t: +(R.top + q[2] * k).toFixed(1), b: +(R.top + q[3] * k).toFixed(1), n: q[4] });
      return { icon: box(B.i), word: box(B.w), gap: +(gap * k).toFixed(1), red, op: +getComputedStyle(c).opacity, said: document.querySelector('.ob-c').getAttribute('aria-label'), dust: getComputedStyle(document.querySelector('.ob-du')).display }; });
    ok('the icon stands beside Solva in the top left corner, as tall as the name is, and the sand they came in is put away', nm.icon.n > 9000 && nm.red > 2000 && nm.word.n > 4000 && nm.gap > 3 && nm.gap < 9 && nm.icon.l > 18 && nm.icon.l < 32 && nm.icon.t < 40 && nm.icon.b < 70 && nm.icon.r - nm.icon.l > 18 && nm.icon.r - nm.icon.l < 30 && nm.word.t >= nm.icon.t - 1 && nm.word.b <= nm.icon.b + 1 && nm.op === 1 && nm.said === 'Solva' && nm.dust === 'none', nm);
    await p.click('#lfObGo'); await at('sex'); await w(700); await p.click('[data-k="m"]'); await at('yrs'); await w(400); await next(); await at('aim'); await w(700); await p.click('[data-k="build"]'); await at('days'); await w(400); await next(); await at('hea');
    await p.waitForFunction(() => +getComputedStyle(document.querySelector('#lfObHk')).opacity > .98, null, { timeout: 12000 });
    const h = await p.evaluate(() => { const q = [...document.querySelectorAll('.ob-hp > div')].map((e) => { const r = e.getBoundingClientRect(); return { x: r.left, r: r.right, b: r.bottom, o: +getComputedStyle(e).opacity }; }); return { q, gap: q[1].x - q[0].r, w: innerWidth, t: document.querySelector('[data-p="hea"] h1').innerText.replace(/\s+/g, ' '), lit: document.querySelector('.ob-au').getContext ? 1 : 0 }; });
    ok('Health and Solva stand side by side with the link at their feet, and then it says so', h.t === 'Link Apple Health' && h.q.every((e) => e.o > .98) && h.gap > 4 && h.gap < 24 && h.q[2].x > h.q[0].x && h.q[2].r < h.q[1].r && h.q[2].b > h.q[0].b && h.q[0].x >= 0 && h.q[1].r <= h.w, h);
    /* Don't Allow in Apple's sheet: an answer, so the start goes on, and nothing says it is on. Then back to it and Allow */
    await p.evaluate(() => { window.Capacitor.Plugins.LiftWidgets.healthAuth = () => Promise.resolve({ ok: false, why: 'off' }); }); await p.click('#lfObHk'); await at('way'); const no = await rec();
    ok('Don’t Allow goes on with the start, with Health off and nothing said', !(no && no.hk) && await p.locator('.lf-toast').count() === 0, no && no.hk);
    await w(400); await p.click('.ob-bk'); await at('hea'); await p.waitForFunction(() => +getComputedStyle(document.querySelector('#lfObHk')).opacity > .98, null, { timeout: 12000 }); await p.evaluate(() => { window.Capacitor.Plugins.LiftWidgets.healthAuth = () => { window.__hk = (window.__hk || 0) + 1; return Promise.resolve({ ok: false, why: 'slow' }); }; }); await p.click('#lfObHk'); await p.waitForSelector('.lf-toast'); const late = await p.evaluate(() => ({ t: document.querySelector('.lf-toast').textContent, on: document.querySelector('[data-p="hea"]').classList.contains('is-on'), b: document.querySelector('#lfObHk').disabled, n: window.__hk }));
    ok('Apple’s own pop-up not coming up in time is asked for once more, then said as that, on the same page, with the button ready to press again', /did not answer\. Try again/.test(late.t) && late.on && !late.b && late.n === 2 && !((await rec()) || {}).hk, late);
    /* Apple's page cannot be called back once it is asked for: Not now, Skip and Back are nowhere to go until it has answered, or it came up over the next question */
    await p.evaluate(() => { window.Capacitor.Plugins.LiftWidgets.healthAuth = () => new Promise((f) => { window.__yes = () => f({ ok: true }); }); }); await p.click('#lfObHk');
    const held = await p.evaluate(() => { const b = ['#lfObHn', '.ob-no', '.ob-bk'].map((q) => document.querySelector(q)); b.forEach((x) => x.click()); return { off: b.every((x) => x.disabled), t: document.querySelector('#lfObHk').textContent, fits: document.querySelector('#lfObHk').scrollWidth <= document.querySelector('#lfObHk').clientWidth }; }); await w(600);
    ok('while Apple’s own page is on its way there is nothing else to press, and the button says so', held.off && held.t === 'Opening Apple Health' && held.fits && await p.evaluate(() => document.querySelector('[data-p="hea"]').classList.contains('is-on')), held);
    await p.evaluate(() => window.__yes()); await at('way'); ok('and one press links it, with the way back open again', await p.evaluate(() => ['.ob-no', '.ob-bk'].every((q) => !document.querySelector(q).disabled)) && (await rec()).hk === true); await p.click('.ob-no'); await p.waitForSelector('#lfOb', { state: 'detached' });
  });
  await run('own, on a phone in the US', { loc: 'en-US', w: 375, h: 667, ends: /^Create split/ }, async ({ p, w, ask, rec }) => {
    await ask('f'); await p.click('.ob-p.is-on [data-w="hand"]'); await p.waitForSelector('#lfOb', { state: 'detached' }); await w(400); const r = await rec();
    ok('everybody starts on kilos', r.unit === 'kg', r.unit);
  });
  /* A BUTTON FOR SOMEBODY WHO HAD IT BEFORE WAS TAKEN OFF, on request. What is in iCloud is offered by itself once the start is over, however long that took, and never over it */
  await run('iCloud', { copy: 1 }, async ({ p, at, w, rec }) => {
    ok('nothing on the first page asks whether you have used it before', await p.evaluate(() => !/used Solva|before|backup/i.test(document.querySelector('.ob-wel').innerText) && document.querySelectorAll('.ob-wel button').length === 1));
    await w(2500); await p.click('#lfObGo'); for (const k of ['sex', 'yrs', 'aim', 'days', 'way']) { await at(k); await w(350); await p.click('.ob-no'); } await p.waitForSelector('#lfOb', { state: 'detached' });
    await p.waitForSelector('#iclGo', { timeout: 9000 }); ok('what is in iCloud is offered once the start is over', /6 workouts/.test(await p.locator('.icl-b').textContent()) && (await rec()).wo.length === 0);
    ok('and before anything is asked about notifications, which waits its turn', await p.evaluate(() => { const q = [...document.querySelectorAll('.lf-sheet')].map((e) => e.innerText); return q.length === 1 && /in iCloud/.test(q[0]); }));
    await p.click('#iclGo'); await p.waitForLoadState('load'); await w(1800); ok('and one press brings it back', (await rec()).wo.length === 6);
  });
  await b.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
