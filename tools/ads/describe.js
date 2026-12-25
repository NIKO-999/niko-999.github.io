/* DESCRIBE YOUR SPLIT, FILMED IN THE APP. node describe.js <colour> : film/describe-<colour>/000.png ... and taps.json, 30 a second, from T.type - .2 of site.json's second film (SAYS=plans).
   The website's own sentence is typed, Build my split is pressed and the app builds the split itself. Only the reading is answered here in place of the server: six days, push pull legs, for growth. The days come in one after another and Monday opens, as on the website. */
const fs = require('fs'), path = require('path'), { openApp } = require('./app.js');
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'site.json'), 'utf8')).plans, SKIN = process.argv[2] || 'violet', OUT = 'film/describe-' + SKIN, FPS = 30, SAY = '6x day split - PPL for growth';
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const p = await openApp({ mode: 'dark', skin: SKIN, dpr: +process.env.DPR || 3 }); let answer; const asked = new Promise((ok) => { answer = ok; });
  await p.context().route('**/v1/ai/split', async (r) => { await asked; await r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ f: { days: 6, style: 'push pull legs', goal: 'growth' } }) }); });
  await p.evaluate(() => { localStorage.setItem('lift.ai.v2', '1'); }); await p.go('lib'); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('#lfNewSplit').click()); await p.waitForTimeout(900);
  await p.addStyleTag({ content: '*{transition:none!important;animation:none!important;caret-color:transparent!important}.lf-sheet.is-up{height:805px!important;max-height:none!important}' }); await p.waitForTimeout(150);
  const ease = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3), t0 = T.type - .2, taps = [], N = Math.round((T.back2 + .6 - t0) * FPS); let last = null, sent = 0, got = 0, open = 0, n0 = -1;
  const press = async (sel) => p.evaluate((s) => { const b = document.querySelector(s), r = b.getBoundingClientRect(); b.click(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
  for (let i = 0; i < N; i++) {
    const t = t0 + i / FPS, f = OUT + '/' + String(i).padStart(3, '0') + '.png'; let moved = !last;
    const n = Math.round(Math.max(0, Math.min(1, (t - T.type) / 1.6)) * SAY.length);
    if (n !== n0 && !sent) { n0 = n; moved = true; await p.evaluate((v) => { const a = document.querySelector('#lfAiT'); a.value = v; a.dispatchEvent(new Event('input', { bubbles: true })); }, SAY.slice(0, n)); }
    if (!sent && t >= T.press) { sent = 1; moved = true; const xy = await press('#lfAiGo'); taps.push({ f: i, x: xy[0], y: xy[1] }); }
    if (!got && t >= T.days) { got = 1; answer(); await p.waitForSelector('.ai-wk'); }
    if (got && t < T.days + 1.4) { moved = true; await p.evaluate(([u, wait]) => { [document.querySelector('.ai-p'), ...document.querySelectorAll('.ai-wk .ai-d')].forEach((e, k) => { const x = Math.max(0, Math.min(1, (u - k * wait) / .4)), v = 1 - Math.pow(1 - x, 3); e.style.opacity = e.classList.contains('ai-off') ? v * .75 : v; e.style.transform = v < 1 ? 'translateY(' + (1 - v) * 22 + 'px)' : ''; }); }, [t - T.days, .09]); }
    if (!open && t >= T.monday) { open = 1; const xy = await press('.ai-wk .ai-dh'); taps.push({ f: i, x: xy[0], y: xy[1] }); await p.evaluate(() => { const d = document.querySelector('.ai-wk .ai-d'); window.__H = d.offsetHeight; }); }
    if (open && t < T.monday + .7) { moved = true; await p.evaluate((v) => { const d = document.querySelector('.ai-wk .ai-d'); d.style.overflow = 'hidden'; d.style.height = 60 + (window.__H - 60) * v + 'px'; }, ease((t - T.monday) / .5)); }
    if (moved) { await p.screenshot({ path: f }); last = f; } else fs.copyFileSync(last, f);
  }
  const at = await p.evaluate(() => { const r = document.querySelector('.lf-sheet.is-up').getBoundingClientRect(); return [r.x, r.y, r.width, r.height, [...document.querySelectorAll('.ai-wk .ai-r span')].map((e) => e.textContent).join(', ')]; });
  fs.writeFileSync(OUT + '/taps.json', JSON.stringify(taps)); console.log(SKIN, N, JSON.stringify(taps), JSON.stringify(at)); await p.end();
})();
