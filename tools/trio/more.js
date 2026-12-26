/* THE NEXT THREE, in the same row of phones as names.js: "Now give me another 3 instead of saying" Solva this, Solva that. So each title says what the thing is, and no two start alike. None of names.js's features again.   LIST=more */
/* AND LAID OUT THE OTHER WAY UP, on request ("instead of giving it like how you gave the last 3, give it to me a little bit differently"): the phones hang from the top, nearly whole, leaning right, and the words stand under them. The words themselves were liked and are kept. */
const P = (s, x, top, front) => ({ s, x: x + 6, top, k: 468, r: -16, l: 7, z: front ? 120 : 0, dim: front ? 1 : .8 });
module.exports = { W: 1080, H: 1440, out: 'more', lock: 0, h1: 132, sub: 41, top: 1062, line: 0, fade: 0, glow: [560, 1.6],
  phones: [P('pl-2', 0, -190), P('pl-1', 540, -62, 1), P('pl-d', 1080, -190), P('cycle', 1620, -62, 1), P('cycle-log', 2160, -190), P('friends', 2700, -62, 1), P('friend', 3240, -190)],
  list: [
    { n: '1-plans', h: ['Workout <i>plans</i>', '16 to choose from.<br>Pick one and start today.'], up: [{ p: 1, s: 'pl-1', r: [34, 656, 334, 100], q: 14, x: 540, y: 790, z: 1.66 }] },
    { n: '2-cycle', h: ['Cycle <i>tracking</i>', 'Log your period and symptoms.<br>Know how hard to train today.'], up: [{ p: 3, s: 'cycle-home', r: [16, 73, 370, 88], q: 18, x: 540, y: 640, z: 1.56 }] },
    { n: '3-together', h: ['Train <i>together</i>', 'See when your friends work out.<br>Keep each other going.'], up: [{ p: 5, s: 'friends', r: [16, 341, 370, 144], q: 16, x: 540, y: 466, z: 1.54 }] }] };
