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
    await c.addInitScript(([copy, json]) => {
      window.__up = []; new MutationObserver((m) => m.forEach((x) => x.addedNodes.forEach((n) => { if (n.nodeType === 1 && /\blf-(sheet|gq|xmenu)\b/.test(n.className) && document.querySelector('#lfOb')) window.__up.push(n.textContent.slice(0, 40)); }))).observe(document, { childList: true, subtree: true });
      if (copy) { const P = { caps: () => Promise.resolve({ cloud: true, version: '9.9' }), addListener: () => Promise.resolve({ remove() {} }), cloudGet: (a) => Promise.resolve(Object.assign({ ok: true, meta: JSON.stringify({ dev: 'old', at: 1, n: 6, last: '2026-10-15' }) }, a && a.all ? { json } : {})), cloudPut: () => Promise.resolve({ ok: true }) }; window.Capacitor = { isNativePlatform: () => true, Plugins: { LiftWidgets: new Proxy(P, { get: (t, k) => (k === 'then' ? undefined : t[k] || (() => Promise.resolve({}))) }) } }; }
    }, [!!o.copy, REC]);
    await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => { sent.push(r.request().url() + ' ' + (r.request().postData() || '')); r.abort(); });
    const p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', (e) => errors.push(String(e)));
    const at = (k) => p.waitForFunction((k) => { const q = document.querySelector('.ob-p.is-on'); return q && q.dataset.p === k && !q.classList.contains('is-by'); }, k), w = (m) => p.waitForTimeout(m);
    /* the slide to set is a button to a keyboard, and a press with no pointer behind it is one */
    const next = () => p.$eval('.ob-p.is-on .ob-s button', (e) => e.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 })));
    const text = () => p.$eval('.ob-p.is-on', (e) => e.innerText), rec = () => p.evaluate(() => JSON.parse(localStorage.getItem('lift.v1') || 'null'));
    try {
      await p.goto(`${BASE}/lift/`); await p.waitForSelector('#lfOb'); await w(500); await p.mouse.click(200, 250); await p.waitForSelector('.ob-wel.i4', { timeout: 12000 }); await w(400);
      const ask = async (sex) => { await p.click('#lfObGo'); await at('sex'); await w(700); const s = await text(); await p.click(`[data-k="${sex}"]`); await at('yrs'); await w(400); await next(); await at('aim'); await w(700); const a = await text(); await p.click('[data-k="build"]'); await at('days'); await w(400); await next(); await at('way'); await w(900); return { s, a }; };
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
    ok('and building or maintaining', /build/i.test(q.a) && /maintain/i.test(q.a), q.a);
    const ways = await p.$$eval('.ob-p.is-on [data-w]', (x) => x.map((e) => e.querySelector('b').textContent));
    ok('there are two ways to a plan, describing it and making your own', ways.join() === 'Describe it,Make my own', ways);
    await p.click('[data-w="say"]'); await at('say'); await w(400); await p.fill('.ob-ta:not(.is-bk)', 'push pull legs, 6 days a week, full growth'); await p.click('#lfObSay'); await at('plan'); await w(1200);
    ok('a described week comes back as that week', /six days/i.test(await text()), await text());
    ok('and nothing typed left the phone', !sent.some((x) => /push pull|v1\/ai/.test(x)), sent);
    await p.click('#lfObUse'); await p.waitForSelector('#lfOb', { state: 'detached' }); await w(400); const r = await rec();
    ok('then it is the app, with the split in it and Start on the first day', await p.locator('#lfGo').count() === 1 && r.setup === true && r.sex === 'm' && r.gx, { gx: r.gx, prog: r.prog });
  });
  await run('own, on a phone in the US', { loc: 'en-US', w: 375, h: 667, ends: /^Create split/ }, async ({ p, w, ask, rec }) => {
    await ask('f'); await p.click('.ob-p.is-on [data-w="hand"]'); await p.waitForSelector('#lfOb', { state: 'detached' }); await w(400); const r = await rec();
    ok('everybody starts on kilos', r.unit === 'kg', r.unit);
  });
  await run('a backup', { w: 320, h: 568 }, async ({ p, at, w, rec }) => {
    await p.click('#lfObWas'); await at('was'); await w(500); await p.fill('.ob-ta.is-bk', 'hello'); await p.click('#lfObBack'); await w(500);
    ok('a paste that is not a backup says so', /not a backup/i.test(await p.locator('.lf-toast').textContent()));
    await p.fill('.ob-ta.is-bk', REC); await p.click('#lfObBack'); await p.waitForSelector('#lfOb', { state: 'detached' }); await w(400);
    ok('and a real one brings the workouts back', (await rec()).wo.length === 6);
  });
  await run('iCloud', { copy: 1 }, async ({ p, w, rec }) => {
    await p.click('#lfObWas'); await p.waitForSelector('#lfOb', { state: 'detached' }); await w(400);
    ok('an iCloud copy comes straight back on the one press', (await rec()).wo.length === 6);
  });
  await b.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
