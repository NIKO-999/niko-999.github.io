/* THE NEXT THREE, in the same row of phones as names.js: "Now give me another 3 instead of saying" Solva this, Solva that. So each title says what the thing is, and no two start alike. None of names.js's features again.   LIST=more */
/* LAID OUT AS names.js IS, words on top and the same lean. A row with the phones hanging from the top was made first and looked "off" on the profile: the row above runs its phones off the bottom, so the two met in the middle in one block. Every row that shares the page keeps this one shape. */
const P = (s, x, top, front) => ({ s, x: x + 44, top, k: 474, r: 15, l: -7, z: front ? 120 : 0, dim: front ? 1 : .8 });
module.exports = { W: 1080, H: 1440, out: 'more', lock: 0, h1: 132, sub: 41, top: 118, line: 0, fade: .55, glow: [890, 1.5],
  phones: [P('pl-2', 20, 650), P('pl-1', 540, 520, 1), P('pl-d', 1080, 650), P('cycle', 1620, 520, 1), P('cycle-log', 2160, 650), P('friends', 2700, 520, 1), P('friend', 3225, 650)],
  list: [
    { n: '1-plans', h: ['Workout <i>plans</i>', '16 to choose from.<br>Pick one and start today.'], up: [{ p: 1, s: 'pl-1', r: [34, 656, 334, 100], q: 14, x: 545, y: 1215, z: 1.64 }] },
    { n: '2-cycle', h: ['Cycle <i>tracking</i>', 'Log your period and symptoms.<br>Know how hard to train today.'], up: [{ p: 3, s: 'cycle-home', r: [16, 73, 370, 88], q: 18, x: 545, y: 1130, z: 1.56 }] },
    { n: '3-together', h: ['Train <i>together</i>', 'See when your friends work out.<br>Keep each other going.'], up: [{ p: 5, s: 'friends', r: [16, 341, 370, 144], q: 16, x: 545, y: 1056, z: 1.54 }] }] };
