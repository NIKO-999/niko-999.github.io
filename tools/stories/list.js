/* THE STORIES, a line each. Headlines are the App Store set's and the site's own words. s: the screens. The food app is not out, so everything of its says Coming soon. */
const L = -31, R = 31, PAIR = (a, b) => [{ s: a, x: -236, r: L, k: 372 }, { s: b, x: 236, r: R, k: 372 }];
const ONE = (s, r = -24, x = 0) => [{ s, r, x, k: 414 }];
const pill = (c, t, x, y, l) => '<div class="pill ' + c + '" style="' + x + 'px;top:' + y + 'px;transform:rotate(' + l + 'deg)"><i></i>' + t + '</div>';
module.exports = {
  solva: { name: 'Solva', icon: 'lift/icon-512.png', cta: ['go', 'Download today'], big: 'Completely free.', only: 'Only for iPhone', list: [
    { n: '1-know', h: ['Know exactly<br>what to train.', 'Every day.'], p: PAIR('home', 'coach') },
    { n: '2-describe', h: ['Describe your split.', 'Solva builds it.'], fs: 98, p: PAIR('split-type', 'split') },
    { n: '3-plans', h: ['Or pick a plan,', 'ready to go.'], p: ONE('plans', 25), pills: pill('f', '16 plans', 'left:88', 1010, -4) + pill('o', '5 days a week', 'right:34', 1250, 4) },
    { n: '4-overload', h: ['Progressive overload,', 'tracked.'], fs: 98, p: ONE('trend', -25, -96), pills: pill('f', 'Hack squat +8.1%', 'right:24', 884, 4) },
    { n: '5-watch', h: ['Log every set', 'from your wrist.'], watch: true },
    { n: '6-free', end: true }],
    film: [['home', 'plans'], ['split-type', 'split'], ['trend', 'coach']], heads: [['Know exactly<br>what to train.', 'Every day.'], ['Describe your split.', 'Solva builds it.', 98], ['Progressive overload,', 'tracked.', 98]] },
  food: { name: 'Solva Food', icon: 'fuel2/icon-512.png', soon: 1, cta: ['soon', 'Coming soon'], big: 'Coming soon.', only: 'Only for iPhone', list: [
    { n: '1-macros', h: ['Hit your macros.', 'Every day.'], p: PAIR('food-today', 'food-week') },
    { n: '2-say', h: ['Say what you ate.', 'It adds it up.'], p: ONE('food-say', 25, 120), pills: '<div class="said" style="left:52px;top:1030px;width:452px">200 grams of chicken, 150 grams of rice and an avocado</div>' },
    { n: '3-gram', h: ['Weigh it. Log it', 'to the gram.'], p: ONE('food-gram', -25), pills: pill('f', '220 g', 'right:120', 900, 4) + pill('o', '68 g protein', 'left:66', 1180, -4) },
    { n: '4-together', h: ['Train more.', 'Eat more.', 'Solva and Solva Food, <b>together.</b>'], p: PAIR('home', 'food-today') },
    { n: '5-month', h: ['See where', 'your month went.'], p: ONE('food-week', 25), pills: pill('f', '2,108 kcal a day', 'right:14', 780, 4) },
    { n: '6-soon', end: true }],
    film: [['food-today', 'food-week'], ['food-say', 'food-gram'], ['home', 'food-today']], heads: [['Hit your macros.', 'Every day.'], ['Say it or weigh it.', 'It adds it up.'], ['Train more.', 'Eat more.']] }
};
