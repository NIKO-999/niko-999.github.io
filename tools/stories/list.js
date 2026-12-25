/* THE STORIES, a line each. Headlines are the App Store set's and the site's own words. s: the screens. The food app is not out, so its last one says Coming soon under the headline, and nothing before it does. */
const L = -31, R = 31, PAIR = (a, b) => [{ s: a, x: -236, r: L, k: 372 }, { s: b, x: 236, r: R, k: 372 }];
const ONE = (s, r = -24, x = 0) => [{ s, r, x, k: 368 }];
module.exports = {
  solva: { name: 'Solva', icon: 'lift/icon-512.png', floor: 1540, cta: 'Download today', last: ['Your next set', 'starts here.', 'Free for iPhone.'], list: [
    { n: '1-know', h: ['Know what to train.', 'Every day.', 'No guessing when you walk in.'], p: PAIR('home', 'coach') },
    { n: '2-describe', h: ['Describe your split.', 'Solva builds it.', 'One sentence in. A full week out.'], p: PAIR('split-type', 'split') },
    { n: '3-plans', h: ['Or pick a plan,', 'ready to go.', '16 of them, free.'], p: ONE('plans', 25) },
    { n: '4-overload', h: ['Progressive overload,', 'tracked.', 'See which lifts are going up and which are stuck.'], p: ONE('trend', -25) },
    { n: '5-watch', h: ['Log every set', 'from your wrist.', 'Solva on Apple Watch.'], watch: true },
    { n: '6-free', end: true }],
    film: [['home', 'plans'], ['split-type', 'split'], ['trend', 'coach']], heads: [['Know what to train.', 'Every day.'], ['Describe your split.', 'Solva builds it.'], ['Progressive overload,', 'tracked.']] },
  food: { name: 'Solva Food', z: .7, floor: 1540, icon: 'fuel2/icon-512.png', last: ['Your next meal', 'starts here.', 'Coming soon.'], list: [
    { n: '1-macros', h: ['Hit your macros.', 'Every day.', 'Protein, carbs and fat, on one screen.'], p: PAIR('food-today', 'food-week') },
    { n: '2-say', h: ['Say what you ate.', 'It adds it up.', '“200 grams of chicken, 150 grams of rice and an avocado.”'], p: ONE('food-say', 25) },
    { n: '3-gram', h: ['Weigh it. Log it', 'to the gram.', 'The macros work themselves out.'], p: ONE('food-gram', -25) },
    { n: '4-together', h: ['Train more.', 'Eat more.', 'Your training in Solva adds to your day.'], p: PAIR('home', 'food-today') },
    { n: '5-month', h: ['See where', 'your month went.', 'Calories, macros and training days.'], p: ONE('food-week', 25) },
    { n: '6-soon', end: true }],
    film: [['food-today', 'food-week'], ['food-say', 'food-gram'], ['home', 'food-today']], heads: [['Hit your macros.', 'Every day.'], ['Say it or weigh it.', 'It adds it up.'], ['Train more.', 'Eat more.']] }
};
