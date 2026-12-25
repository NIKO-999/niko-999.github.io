/* THE STORY FILMS, 13 seconds and one more held on the end, 30 a second: the two phones turn right round on the floor and come back with other screens on.
     DIR=work node tools/stories/film.js solva|food [parts] [part]     frames to work/film/<app>; then ffmpeg, as in README.md */
const { open, LIST } = require('./open.js'), fs = require('fs');
const N = 390;
(async () => {
  const [, , k, of = 1, me = 0] = process.argv, only = (process.env.F || '').split(',').filter(Boolean).map(Number), o = await open(1.5), A = LIST[k], out = o.DIR + '/film/' + k; fs.mkdirSync(out, { recursive: true });
  await o.p.evaluate(async (A) => {
    FL = A.floor || 1478; for (const s of A.film.flat()) await tex(s);
    $('ic').src = '/' + A.icon; await $('ic').decode(); ending(A); const go = $('ct').firstChild, words = $('es').firstChild; $('ct').innerHTML = A.cta ? '<div class="cta go" id="c1">' + A.cta + '</div>' : ''; if (go) $('ct').append(go);
    const END = [words, go].filter(Boolean);
    const cl = (x) => Math.max(0, Math.min(1, x)), io = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, out = (x) => 1 - Math.pow(1 - x, 4), sg = (t, a, b) => cl((t - a) / (b - a));
    /* when the phones turn, and when it ends */
    const TURN = [3.35, 6.55], D = 1.25, LAST = 9.7, H = A.heads.map((h, i) => { say(h); const e = $('tx').firstChild; e.querySelectorAll('p').forEach((x) => x.remove()); return e.cloneNode(true); });
    $('tx').innerHTML = ''; H.forEach((e) => $('tx').append(e));
    window.frame = (t) => {
      const i = t < TURN[0] + D / 2 ? 0 : t < TURN[1] + D / 2 ? 1 : 2, bye = sg(t, LAST, LAST + .95), inn = out(sg(t, -.35, 1.35));
      const side = (s) => { const d = s * .1, q = TURN.reduce((a, b) => a + io(sg(t, b + d, b + d + D)), 0), yaw = (31 + 3 * Math.sin(t * .55)) + 360 * q - (1 - inn) * 170 + 190 * io(bye);
        const n = TURN.filter((b) => { const f = io(sg(t, b + d, b + d + D)) * 360 + 31; return f > 180; }).length;
        return { s: A.film[n][s], x: (s ? 1 : -1) * (236 + 26 * Math.sin(Math.PI * cl(TURN.reduce((a, b) => a + (t > b && t < b + D + d ? (t - b - d) / D : 0), 0))) + (1 - inn) * 120), y: 0, z: -(1 - inn) * 900 - 1500 * io(bye), r: (s ? 1 : -1) * yaw, k: 372, a: bye < 1 ? 1 : 0 }; };
      const L = [side(0), side(1)], dim = (1 - io(sg(t, LAST + .1, LAST + .8))) * cl(t / .3 + .6);
      pose(L, bye < 1 ? 1 : 0); ['ph', 'rf', 'pool', 'floor'].forEach((q) => { $(q).style.opacity = q === 'rf' || q === 'ph' ? dim : dim * .999; }); $('wall').style.opacity = (.8 + .2 * out(sg(t, 0, 1.2))) * (1 - io(sg(t, LAST + .2, LAST + 1.2)));
      H.forEach((e, j) => { const a = j ? TURN[j - 1] + D * .52 : -.35, b = j < 2 ? TURN[j] + .02 : LAST; const v = out(sg(t, a, a + .7)), g = io(sg(t, b, b + .42)), o = Math.min(v, 1 - g); e.style.opacity = o; e.style.transform = 'translateY(' + ((1 - v) * 46 - g * 40) + 'px)'; e.style.visibility = o > .002 ? '' : 'hidden'; });
      const c = $('c1') || document.createElement('i'), co = Math.min(out(sg(t, .55, 1.2)), 1 - io(sg(t, LAST, LAST + .4))); c.style.opacity = co; c.style.transform = 'translate(-50%,' + (1 - out(sg(t, .55, 1.2))) * 40 + 'px)';
      const E0 = LAST + .5, u = out(sg(t, E0, E0 + .8)); $('end').style.visibility = u > 0 ? 'visible' : 'hidden'; $('ring').style.opacity = u; $('ring').style.transform = 'scale(' + (.93 + .07 * u) + ')'; lock(A, io(sg(t, E0 + .5, E0 + 1.35)), (1 - u) * 60, cl(u * 1.4));
      END.forEach((e, j) => { const v = out(sg(t, E0 + 1.05 + j * .16, E0 + 1.7 + j * .16)); e.style.opacity = v; e.style.transform = (e === go ? 'translate(-50%,' : 'translate(0,') + (1 - v) * 40 + 'px)'; });
    };
  }, A);
  const list = only.length ? only : Array.from({ length: N }, (_, i) => i).filter((i) => i % of === +me);
  for (const f of list) { await o.p.evaluate((t) => frame(t), f / 30); await o.p.screenshot({ path: out + '/' + String(f).padStart(4, '0') + '.png' }); }
  await o.end();
})();
