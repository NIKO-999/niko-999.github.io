/* THE FOURTH THREE, "another 3 with different features": targets, streaks and sharing. Two phones a post, stepping up, with the Ember line climbing behind all six.   LIST=pairs */
const P = (s, i) => ({ s, x: 238 + i * 540, top: i % 2 ? 512 : 628, k: 462, r: -15, l: 7, z: i % 2 ? 110 : 0, dim: i % 2 ? 1 : .86 });
module.exports = { W: 1080, H: 1440, out: 'pairs', lock: 0, h1: 132, sub: 41, top: 118, line: 1, fade: .5, glow: [900, 1.5],
  phones: ['tg', 'wk', 'sk-fz', 'sk-on', 'sh-2', 'sh'].map(P),
  list: [
    { n: '1-targets', h: ['Muscle <i>targets</i>', 'Know how many sets<br>each muscle needs this week.'], up: [{ p: 1, s: 'wk', r: [16, 119, 370, 167], q: 16, x: 540, y: 1130, z: 1.7 }] },
    { n: '2-streaks', h: ['Weekly <i>streaks</i>', 'Hit your goal every week.<br>Busy week? Freeze it.'], up: [{ p: 3, s: 'sk-on', r: [17, 262, 368, 52], q: 17, x: 545, y: 1130, z: 1.86 }] },
    { n: '3-share', h: ['Share <i>your lifts</i>', 'Every workout becomes a photo.<br>Pick a look and post it.'], up: [{ p: 5, s: 'sh-2', r: [120.5, 194.8, 161, 288], q: 12, x: 312, y: 1080, z: 1.56 }, { p: 5, s: 'sh', r: [120.5, 194.8, 161, 288], q: 12, x: 742, y: 985, z: 1.56 }] }] };
