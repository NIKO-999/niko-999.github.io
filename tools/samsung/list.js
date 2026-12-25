/* THE FIVE SAMSUNG ADS, a line each. Every one stands alone, so every one has the grey "Coming soon" line under its words and the name at its foot. s: the screen; r past 90 shows the back. */
const SOON = 'Coming soon to Samsung.', PAIR = (a, b) => [{ s: a, x: -236, r: -31, k: 372 }, { s: b, x: 236, r: 31, k: 372 }];
module.exports = { samsung: { name: 'Solva', icon: 'lift/icon-512.png', floor: 1520, z: .4, Y: 1662, list: [
  { n: '1-coming', name: 1, h: ['Solva,', 'on Samsung.', 'Coming soon.'], p: [{ s: 'home', x: -186, r: 157, k: 384, z: -60, pen: 1 }, { s: 'home', x: 262, r: 26, k: 392 }] },
  { n: '2-know', name: 1, h: ['Know what to train.', 'Every day.', SOON], p: PAIR('home', 'coach') },
  { n: '3-describe', name: 1, h: ['Describe your split.', 'Solva builds it.', SOON], p: PAIR('split-type', 'split') },
  { n: '4-plans', name: 1, h: ['Pick a plan,', 'ready to go.', SOON], p: [{ s: 'plans', r: 27, k: 418 }] },
  { n: '5-lifts', name: 1, h: ['See which lifts', 'are going up.', SOON], p: [{ s: 'trend', x: -240, r: 155, k: 376, z: -120 }, { s: 'trend', x: 205, r: 27, k: 384 }] }] } };
