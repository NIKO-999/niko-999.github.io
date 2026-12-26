/* THE WATCH'S SCREENS IN THE ORDER A WORKOUT GOES THROUGH THEM, off the App Store set's own faces, with the clock left out where the site counts for itself.   OUT=raw node watch.js */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), OUT = process.env.OUT || 'raw';
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 320 }, deviceScaleFactor: 4 });
  await p.goto('file://' + path.join(__dirname, '../appstore/watch-faces.html') + '?size=46&look=ember'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  const box = await p.evaluate(() => { const o = {}; for (const id of ['set', 'rest', 'ready', 'done']) { const s = document.getElementById(id), r = s.getBoundingClientRect(); o[id] = { w: r.width, h: r.height, rad: getComputedStyle(s).borderRadius, b: [...s.querySelectorAll('.btn,.count,.bar,.bar b')].map((e) => { const q = e.getBoundingClientRect(); return [e.className || 'fill', +(q.x - r.x).toFixed(1), +(q.y - r.y).toFixed(1), +q.width.toFixed(1), +q.height.toFixed(1), e.textContent.trim(), getComputedStyle(e).font, getComputedStyle(e).backgroundColor, getComputedStyle(e).letterSpacing]; }) }; } return o; });
  fs.writeFileSync(OUT + '/watch.json', JSON.stringify(box, null, 1)); console.log(JSON.stringify(box));
  const shot = async (id, n) => (await p.$('#' + id)).screenshot({ path: OUT + '/w-' + n + '.png' });
  await p.addStyleTag({ content: '.scr{border-radius:0!important}' });
  await shot('set', 'set3');
  await p.evaluate(() => { const s = document.getElementById('set'); s.querySelector('.ttl').textContent = 'Set 2 of 3'; s.querySelector('.sub').textContent = 'Last 150 × 9'; const n = s.querySelectorAll('.num'); n[0].textContent = '150'; n[1].textContent = '10'; const d = s.querySelectorAll('.dots i'); d[1].className = ''; });
  await shot('set', 'set2');
  await p.evaluate(() => { for (const id of ['rest', 'ready']) { const s = document.getElementById(id); if (id === 'rest') s.querySelector('.count').style.visibility = 'hidden'; if (id === 'rest') s.querySelector('.bar b').style.visibility = 'hidden'; } const d = document.getElementById('done'); [...d.querySelectorAll('.num')].forEach((e) => { if (e.textContent === 'Legs A') { e.innerHTML = 'Strength &amp;<br>Conditioning'; e.style.fontSize = '17px'; e.style.lineHeight = '18px'; e.style.letterSpacing = '-.02em'; } }); const t = d.querySelectorAll('.tiles .num'); t[1].textContent = '18'; t[2].textContent = '24,423'; });
  await shot('rest', 'rest'); await shot('ready', 'ready'); await shot('done', 'done');
  await b.close();
})();
