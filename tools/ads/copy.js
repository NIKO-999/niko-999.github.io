/* The words that go with the pictures. An id is the picture's file name. */
const TAGS = { lift: '#workoutlog #gymtracker #progressiveoverload #strengthtraining #gymapp', food: '#macrotracking #caloriecounting #highprotein #mealprep #nutritionapp' };
const lift = {
  title: 'Solva: Workout Log', bio: 'Log the set. Beat last time.\nA workout log for iPhone.\nNo account. No ads.',
  posts: {
    '1-beat-last-time': ['Beat last time', 'Last session\'s weight and reps sit right beside the set you are about to do. All you have to do is beat them.\n\nSolva. Link in bio.', 'Solva on an iPhone, showing a leg workout with last session\'s sets beside today\'s.'],
    '2-beside-every-set': ['Last time, beside every set', 'No scrolling back. No guessing what you did on Tuesday. It is on the same line as the set.', 'A hack squat card from Solva with last time\'s sets listed beside today\'s.'],
    '3-what-to-try-next': ['What to try next', 'Last time: 127.5 for 8. Today: try 130 for 6.\n\nSolva reads your last sets and suggests the next one. One tap fills it in.', 'Large numbers. Last time 127.5 by 8. Today, try 130 by 6.'],
    '4-every-day-lit': ['Every day, lit', 'Every day you trained lights up. After a few weeks you will not want to leave a gap.', 'Solva\'s calendar for a month, with each training day marked.'],
    '5-badges': ['Badges', 'First workout. First hundred. The one for training at dawn.\n\nWhich one would you go for first?', 'Sixteen of Solva\'s metal and glass badges in a grid.'],
    '6-start': ['Start lifting', 'Today\'s workout is already waiting. Press start and lift.', 'Solva\'s home screen with today\'s workout and a Start Workout button.'],
    '7-your-colour': ['Your colour', 'Violet, gold, graphite, ember, green, teal or pink. Light or dark. Or Solvas, with rice terraces and a sunset.\n\nWhich one is yours?', 'Five phones showing Solva in different colours, with the Solvas theme in front.'],
    '8-with-food': ['With Solva Food', 'Solva logs the training. Solva Food logs the eating. Connect them and your training days raise your food target.', 'Two phones side by side: the workout log and the food tracker.'],
    '9-solva': ['Solva', 'Log the set. Beat last time. That is the whole idea.\n\nFor iPhone. No account, no ads. Link in bio.', 'The Solva icon with the words Solva, Workout log.']
  },
  ads: [
    ['Know the number to beat', 'Your last weight and reps sit beside every set, so you always know what to beat. Solva suggests the next step and one tap fills it in.', 'Workout log for iPhone', '1-beat-last-time, story 1, or the Reel'],
    ['Stop guessing your weights', 'What did you squat last week? Solva remembers, and tells you what to try today.', 'No account. No ads.', '3-what-to-try-next'],
    ['Every workout, lit up', 'A calendar that lights every day you train, streaks that keep you honest, and badges worth earning.', 'Workout log for iPhone', '4-every-day-lit or 5-badges']
  ],
  carousel: '1, 2, 3, 4, 5, 9'
};
const food = {
  title: 'Solva: Food Tracking', bio: 'Protein, carbs and fat, counted.\nScan it, weigh it, log it.\nYour diary stays on your phone.',
  posts: {
    '1-hit-your-macros': ['Hit your macros', 'Protein, carbs and fat for the day, on one screen. See what you have had and what is left.\n\nSolva Food. Link in bio.', 'Solva Food on an iPhone, showing calories left and the day\'s macros.'],
    '2-scan-it': ['Scan it', 'Point your phone at the barcode, check the serving, done. Back to eating.', 'A large barcode under the words Scan it. Logged.'],
    '3-to-the-gram': ['To the gram', '220 g of chicken is 220 g of chicken. Not "one medium breast".\n\nType the weight and the macros follow.', 'The add food screen with grilled chicken breast at 220 grams.'],
    '4-what-is-left': ['What is left', 'Dinner is easier when you know the number. Eaten, left and goal, side by side.', 'A gauge from Solva Food showing calories eaten, left and the goal.'],
    '5-your-month': ['Your month', 'One day tells you very little. A month tells you plenty. Calories, macros and training on one page.', 'The progress screen with a month of daily calories charted.'],
    '6-streak': ['Streak', 'Log today. Then tomorrow. The calendar does the rest.\n\nWhat is your longest streak?', 'Solva Food\'s calendar with the logged days marked.'],
    '7-your-colour': ['Your colour', 'Pick any colour and the whole app follows, light or dark. What are you having?', 'Five phones showing Solva Food in different colours.'],
    '8-training-days': ['Training days', 'Connect the Solva workout log and your food target goes up on the days you train.', 'Two phones: the workout log and the food tracker with training added to the goal.'],
    '9-solva-food': ['Solva Food', 'Protein, carbs and fat, counted. Your diary stays on your phone.\n\nFor iPhone. Link in bio.', 'The Solva Food icon with the words Solva, Food tracking.']
  },
  ads: [
    ['Macros without the maths', 'Scan the barcode, weigh it or snap the label. Solva Food counts the protein, carbs and fat.', 'Food tracking for iPhone', '1-hit-your-macros, story 1, or the Reel'],
    ['Scan it. Logged.', 'Point your phone at the barcode, check the serving and it is in your day.', 'Food tracking for iPhone', '2-scan-it'],
    ['Know what you have left', 'Calories and macros left for the day, always on the first screen. Your diary stays on your phone.', 'No account needed', '4-what-is-left']
  ],
  carousel: '1, 2, 3, 4, 6, 9'
};
const C = { lift, food };
for (const k in C) { C[k].tags = TAGS[k]; }
const txt = (k) => { const c = C[k]; return [c.title, 'Instagram captions and ad copy', '', 'BIO', c.bio, '', 'CAROUSEL ORDER', c.carousel, '', ...Object.entries(c.posts).flatMap(([id, [n, cap, alt]]) => ['POST ' + id.replace('-', '  ').toUpperCase().replace(/-/g, ' '), cap, '', 'Alt text: ' + alt, '']), 'HASHTAGS', c.tags, '', 'PAID ADS', ...c.ads.flatMap(([h, t, d, w]) => ['Headline: ' + h, 'Primary text: ' + t, 'Description: ' + d, 'Use with: ' + w, ''])].join('\n'); };
module.exports = { C, txt };
