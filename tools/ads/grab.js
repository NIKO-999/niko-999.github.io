/* node grab.js <mode> <skin> <what,what> : one picture a moment, at three times the size. DPR and OUT in front to change them */
const { openApp } = require('./app.js'), { long } = require('./long.js');
const [, , MODE = 'light', SKIN = 'violet', WHAT = 'home,rest,trend,cal'] = process.argv, OUT = process.env.OUT || 'raw', DPR = +process.env.DPR || 3;
(async () => {
  const p = await openApp({ mode: MODE, skin: SKIN, dpr: DPR, rec: process.env.LONG ? long() : {} });
  const shot = async (n) => { await p.screenshot({ path: OUT + '/' + SKIN + '-' + MODE + '-' + n + '.png' }); console.log('shot', SKIN, MODE, n); };
  const shut = async () => { for (let i = 0; i < 3; i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(250); } };
  for (const w of WHAT.split(',')) {
    try {
      if (w === 'home') { await p.go('home'); await p.waitForTimeout(500); await shot('home'); }
      if (w === 'lib') { await p.go('lib'); await p.waitForTimeout(600); await shot('lib'); }
      if (w === 'cal') { await p.go('cal'); await p.waitForTimeout(1500); await shot('cal'); }
      if (w === 'trend') {
        await p.go('lib'); await p.evaluate(() => { document.querySelectorAll('#lfLib h1,#lfLib h2').forEach((e) => { e.style.visibility = 'hidden'; }); }); await p.click('#lfTrendOpen'); await p.waitForTimeout(600);
        await p.evaluate(() => { const b = [...document.querySelectorAll('.lf-sheet button')].find((x) => x.textContent.trim().startsWith('Going up')); b.click(); });
        await p.waitForTimeout(1200); await shot('trend'); await shut();
      }
      if (w.startsWith('badges')) {
        const tier = w.split(':')[1];
        await p.go('you'); await p.evaluate(() => { document.querySelectorAll('#lfYou h1,#lfYou h2').forEach((e) => { e.style.visibility = 'hidden'; }); }); await p.click('#lfBadges'); await p.waitForTimeout(1200);
        if (tier) await p.evaluate((t) => { const b = [...document.querySelectorAll('.lf-bcol-b')].find((x) => x.textContent.trim().startsWith(t)); b.scrollIntoView({ block: 'start' }); }, tier);
        await p.waitForTimeout(3500); await shot('badges' + (tier ? '-' + tier : '')); await shut();
      }
      if (w === 'rest' || w === 'session') {
        await p.go('home'); await p.click('#lfGo'); await p.waitForTimeout(900);
        if (w === 'rest') { await p.click('[aria-label="Log set 1"]'); await p.waitForTimeout(500); await p.click('[aria-label="Log set 2"]'); await p.waitForTimeout(2600); await p.evaluate(() => window.__go(68000)); await p.waitForTimeout(1800); }
        await shot(w); await shut();
      }
    } catch (e) { console.log('MISS', w, e.message.split('\n')[0]); }
  }
  await p.end();
})();
