/* THE CYCLE'S OTHER PAGES, photographed for the cycle film: patterns, history, when you lift most, adding past periods, the recap, the month.
     DIR=work node tools/stories/cycle-pages.js      work/raw/cyc/p-*.png at 1206 wide, and pages.json: where each card and line on them is */
const fs = require('fs'), path = require('path'), { openApp } = require('../ads/app.js');
const OUT = path.resolve(process.env.DIR || '.') + '/raw/cyc', src = fs.readFileSync(path.join(__dirname, 'cycle-app.js'), 'utf8'), CY = eval(src.match(/const CY = (\(\(\) => \{[\s\S]*?\}\)\(\));/)[1]);
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const J = {};
  const p = await openApp({ mode: 'dark', skin: 'ember', dpr: 3, rec: { sex: 'f', cy: CY } }), w = (ms) => p.waitForTimeout(ms);
  await p.addStyleTag({ content: '.lf-toast{display:none!important}html{scroll-behavior:auto!important}' }); await p.evaluate(() => { window.__lfNoCyAsk = 1; });
  const rects = (s) => p.evaluate((s) => [...document.querySelectorAll(s)].map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height, e.innerText.replace(/\n/g, ' | ').slice(0, 90)]; }), s);
  const shot = async (n, o = {}) => { await w(700); J[n] = {}; for (const k in o) J[n][k] = await rects(o[k]); await p.screenshot({ path: OUT + '/p-' + n + '.png' }); console.log(n, JSON.stringify(J[n]).slice(0, 700)); };
  const to = (s, y) => p.evaluate(([s, y]) => { const e = document.querySelector(s); scrollTo(0, e.getBoundingClientRect().y + scrollY - y); }, [s, y]);
  const cyc = () => p.evaluate(() => [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Cycle').click());
  try {
    await p.go('home'); await shot('home', { ask: '.lf-cyask' });
    await p.go('cal'); await w(500); await p.evaluate(() => [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Month').click()); await shot('month', { card: '.lf-card:not([hidden])', cells: '.lf-cal-c, .lf-cal button' });
    await cyc(); await w(900); await p.evaluate(() => document.querySelector('#lfCyLog').click()); await w(700);
    await p.evaluate(() => document.querySelector('#lfCySx').click()); await w(700); for (const n of ['Heavy', 'Cramps', 'Tired']) { await p.evaluate((n) => [...document.querySelectorAll('.lf-sheet.is-up button.st-t')].find((x) => (x.getAttribute('aria-label') || x.textContent.trim()).startsWith(n)).click(), n); await w(200); }
    await p.evaluate(() => document.querySelector('#lfCyDone').click()); await w(700);
    await to('#lfCyPat', 300); await shot('patterns', { card: '#lfCyPat', rows: '#lfCyPat .lf-cyq' });
    await p.evaluate(() => { scrollTo(0, 0); document.querySelector('#lfCyHistRow').click(); }); await shot('history', { sum: '#lfCySum', trends: '#lfCyTrends' });
    await p.evaluate(() => document.querySelector('.lf-pill[data-t="tr"]').click()); await w(500); await to('.lf-cyc-h', 330); await shot('strong', { rows: '.lf-cyk-r', head: '.lf-cyc-h', foot: '.lf-cyc-h ~ .lf-cyc-c' });
    await to('#lfCyList', 230); await shot('list', { card: '#lfCyList', rows: '#lfCyList > button, #lfCyList > div', all: '#lfCyList > *' });
    await p.evaluate(() => document.querySelector('#lfCyPast').click()); await w(700); console.log('past', (await p.evaluate(() => [...document.querySelectorAll('.lf-sheet.is-up button')].map((b) => (b.getAttribute('aria-label') || b.textContent.trim()).slice(0, 26)).join(' / '))).slice(0, 900)); await shot('past0', { sheet: '.lf-sheet.is-up' });
    const tap = async (d) => { const b = await p.evaluate((d) => { const e = document.querySelector('.lf-sheet.is-up [aria-label="' + d + '"]') || [...document.querySelectorAll('.lf-sheet.is-up button')].find((x) => (x.getAttribute('aria-label') || '').endsWith(d)), r = e.getBoundingClientRect(); e.click(); return [r.x, r.y, r.width, r.height]; }, d); return b; };
    const T = {}; T.a = await tap('13 May'); await shot('past1'); T.prev = await tap('Month before'); await shot('past2'); T.b = await tap('15 Apr'); await shot('past3'); J.past3.taps = T;
    await p.evaluate(() => document.querySelector('.lf-sheet.is-up [aria-label="Close"]').click()); await w(700);
    /* the card that comes up when a new period is logged */
    await p.evaluate(() => { window.__lfRecap = 1; }); await p.go('home'); await w(1500); if (!await p.$('#lfCyRecap')) { await p.go('cal'); await w(1500); } await shot('recap', { card: '#lfCyRecap > *', all: '#lfCyRecap' });
  } catch (e) { console.log('MISS', e.message.split('\n')[0]); await p.screenshot({ path: OUT + '/p-miss.png' }); }
  fs.writeFileSync(OUT + '/pages.json', JSON.stringify(J)); await p.end();
})();
