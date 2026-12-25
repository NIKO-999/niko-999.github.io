/* An invented year and a half of training, so the badges have been won. Built from the same week as the website's record */
const { seed } = require('./app.js');
function long(weeks = 80) {
  const s = seed(), by = {}; s.wo.forEach((w) => { const d = new Date(w.s).getDay(); if (!by[d]) by[d] = w; });
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const now = new Date(2026, 9, 28, 18, 40), wo = [], N = weeks * 7, days = by;
  const feast = { '2025-12-24': 1, '2025-12-25': 1, '2025-12-26': 1, '2025-12-31': 1, '2026-01-01': 1 };
  for (let i = N; i >= 1; i--) {
    const d = new Date(now); d.setDate(d.getDate() - i); const k = iso(d), t = days[d.getDay()] || (feast[k] ? days[2] : null); if (!t) continue; if (!feast[k] && i % 17 === 4 && i > 60) continue;
    const st = new Date(d); st.setHours(6, 5 + (i % 5) * 6, 0, 0); const g = (N - i) / N;
    wo.push({ id: 'y' + i, d: k, s: st.getTime(), e: st.getTime() + (50 + (i % 6) * 6) * 60000, n: t.n, rt: t.rt, x: t.x.map((x) => ({ id: x.id, n: x.n, sets: x.sets.map((q, j) => ({ w: Math.round((q.w * (.72 + .5 * g)) * 2) / 2, r: 8 + ((i + j) % 4) })) })) });
  }
  return { wo };
}
module.exports = { long };
