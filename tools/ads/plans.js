/* THE PLANS, CUT OUT OF THE APP. node plans.js <colour> : raw3/plans-<colour>/sheet-1.png ... (the Training plans screen on nothing, its deck empty, one a count), card-<id>.png (the poster as the app has it) and poster-<id>.png (the same without its button, for when it leaves the phone).
   Nobody's targets are set in the record it is opened on, so there is no "% fit" on a poster. */
const fs = require('fs'), { openApp } = require('./app.js');
const SKIN = process.argv[2] || 'violet', DPR = +process.env.DPR || 3, OUT = (process.env.OUT || 'raw3') + '/plans-' + SKIN;
/* the four the website shows, no two lighting the same muscle, then the one the deck rests on */
const DECK = ['Chest and Delts', 'Quad Dominant', 'Wide Back', 'Glute Builder', 'Push Pull Legs x2'];
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const p = await openApp({ mode: 'dark', skin: SKIN, dpr: DPR, rec: { focus: [] } });
  await p.go('lib'); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('#lfPlansOpen').click()); await p.waitForTimeout(1500);
  await p.addStyleTag({ content: '.pl-mt b,.pl-lean{display:none!important}' }); await p.evaluate(() => { const c = document.querySelector('.pl-ct'); new MutationObserver(() => { if (c.textContent.includes(' ·')) c.textContent = c.textContent.split(' ·')[0]; }).observe(c, { childList: true, characterData: true, subtree: true }); c.textContent = c.textContent.split(' ·')[0]; }); await p.waitForTimeout(200);
  const at = await p.evaluate((DECK) => {
    const d = document.querySelector('#plDeck'), by = (n) => [...d.children].find((c) => c.querySelector('h3').textContent === n); DECK.slice().reverse().forEach((n) => d.prepend(by(n))); d.scrollLeft = 0; d.style.scrollSnapType = 'none';
    const r = d.children[0].getBoundingClientRect(), s = d.children[1].getBoundingClientRect(), sh = document.querySelector('.pl-sheet'), q = sh.getBoundingClientRect(); return { card: [r.x, r.y, r.width, r.height], step: s.x - r.x, sheet: [q.x, q.y, q.width, q.height], cls: sh.className, count: document.querySelector('.pl-ct').textContent, lean: document.querySelector('.pl-lean').textContent };
  }, DECK); console.log(JSON.stringify(at));
  await p.waitForTimeout(600);
  const box = async (i) => p.evaluate((i) => { const d = document.querySelector('#plDeck'); d.scrollLeft = d.children[i].offsetLeft - (d.clientWidth - d.children[i].offsetWidth) / 2; const r = d.children[i].getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }, i);
  await p.screenshot({ path: OUT + '/whole.png' });
  for (const [kind, css] of [['card', ''], ['poster', '.pl-go{visibility:hidden!important}']]) {
    const st = await p.addStyleTag({ content: css || '/**/' });
    for (let i = 0; i < DECK.length; i++) { const r = await box(i); await p.waitForTimeout(250); await p.screenshot({ path: OUT + '/' + kind + '-' + (i + 1) + '.png', clip: r }); }
    await st.evaluate((e) => e.remove());
  }
  /* the screen on its own, with nothing behind it and nothing in its deck */
  await p.addStyleTag({ content: 'html,body{background:transparent!important}body>*{visibility:hidden!important}.pl-sheet,.pl-sheet *{visibility:visible!important}#plDeck>*{visibility:hidden!important}#plDeck>* *{visibility:hidden!important}' });
  for (let i = 1; i <= DECK.length; i++) { await p.evaluate((i) => { const c = document.querySelector('.pl-ct'); c.textContent = i + c.textContent.slice(c.textContent.indexOf(' ')); }, i); await p.waitForTimeout(120); await p.screenshot({ path: OUT + '/sheet-' + i + '.png', omitBackground: true }); }
  fs.writeFileSync(OUT + '/at.json', JSON.stringify(at)); await p.end();
})();
