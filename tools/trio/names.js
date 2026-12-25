/* THREE POSTS THAT NAME A FEATURE EACH, asked for with a page of Hubfit's posts: "More like this but our version". The name big, one grey line, and whole iPhones leaning in a row that runs off the sides. Ours: black with the Ember behind, the website's letters,
   they lean left, not right as theirs do, so the line in Progress climbs; the row goes through all three, so the phone cut off by one post carries on in the next. Their boxed tag over the name is left off: a tag has been "cheap and tacky" here before.   LIST=names on stage.js and comp.py
   phones: across all three (3240 wide), x: the middle of its foot-to-head line, top: where it starts, k: how wide; up: a card off phone p */
const P = (s, x, top, front) => ({ s, x: x + 44, top, k: 474, r: 15, l: -7, z: front ? 120 : 0, dim: front ? 1 : .8 });
module.exports = { W: 1080, H: 1440, out: 'names', lock: 0, h1: 132, sub: 41, top: 118, line: 0, fade: .55, glow: [890, 1.5],
  phones: [P('plans', 20, 650), P('plan', 540, 520, 1), P('home', 1080, 650), P('lift', 1620, 520, 1), P('goals', 2160, 650), P('up', 2700, 520, 1), P('cal', 3225, 650)],
  list: [
    { n: '1-splits', h: ['Solva <i>Splits</i>', 'Say what you want.<br>Get your whole week.'], up: [{ p: 1, s: 'plan-in', r: [22, 558, 300, 52], q: 16, x: 560, y: 1225, z: 1.86 }] },
    { n: '2-coach', h: ['Solva <i>Coach</i>', 'It knows your last set.<br>It tells you the next one.'], up: [{ p: 3, s: 'lift', r: [20.5, 161, 361, 168], q: 19, x: 540, y: 872, z: 1.6 }] },
    { n: '3-progress', h: ['Solva <i>Progress</i>', 'Every lift, every session,<br>on one line.'], up: [{ p: 5, s: 'up-one', r: [20, 654.5, 362, 199], q: 14, x: 545, y: 1120, z: 1.56 }] }] };
