/* THE FIVE SAMSUNG ADS, a line each. On request ("make the pain point shine a lot more and where we solve that issue") the first two open on a pain, in the biggest letters on the page, then the answer in Ember; the other three just say it ("I don't want every single one to be a pain point"),
   and the part of the app that answers it comes forward off the phone, lit, while the rest of the screen goes quiet.
   "Don't re use what we've already used": no line and no screen here is in another ad, story, store photo or the site. Not Describe your split, the plans, Just Solva, Know what to train or Still not growing. Look there before adding one.
   Every one stands alone, so every one has the grey "Coming soon" line and the name at its foot. s: the screen; r past 90 shows the back; f: the part that solves it - r: where it is on a 402 wide screen, q: its corner, z: how much bigger it comes, x, y: how far it moves. */
const SOON = 'Coming soon to Samsung.';
module.exports = { samsung: { name: 'Solva', icon: 'lift/icon-512.png', floor: 1548, z: .38, Y: 1682, list: [
  { n: '1-machine', name: 1, h: ['Someone\u2019s on<br>your machine?', 'Swap it. Keep moving.', SOON], p: [{ s: 'swap', r: 24, k: 376, f: { r: [9, 306, 384, 166], q: 17, z: 1.72, y: 20 } }] },
  { n: '2-twenty', name: 1, h: ['Only got<br>20 minutes?', 'Tell Solva. Start lifting.', SOON], p: [{ s: 'day-type', x: -236, r: -29, k: 360, f: { r: [25, 575, 322, 48], q: 13, z: 1.42, x: 15, y: 4 } }, { s: 'day', x: 236, r: 29, k: 360, f: { r: [20.5, 439.5, 361, 191], q: 15, z: 1.32 } }] },
  { n: '3-heavy', name: 1, h: ['Your body talks.', 'Solva listens.', SOON], p: [{ s: 'easy', r: -24, k: 376, f: { r: [22.5, 186.5, 358, 501], q: 22, z: 1.34, y: -10 } }] },
  { n: '4-max', name: 1, h: ['Your max,', 'without testing it.', SOON], p: [{ s: 'max', x: -200, r: 157, k: 368, z: -120, pen: 1 }, { s: 'max', x: 210, r: 26, k: 376, f: { r: [143.5, 180, 115, 63], q: 17, z: 3.3, x: -40, y: 110 } }] },
  { n: '5-forever', name: 1, h: ['Two exercises.', 'One tap.', SOON], p: [{ s: 'pair', r: 24, k: 376, f: { r: [16.5, 306.5, 369, 261], q: 24, z: 1.66 } }] }] } };
