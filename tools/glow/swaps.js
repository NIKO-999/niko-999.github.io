/* WHAT AN EXERCISE IN THE SPLIT CAN BE SWAPPED FOR: moves that do the same job, every one of them in the app's own list under the same muscle, or this stops.   node swaps.js   prints window.SWAPS for site/words.js */
const fs = require('fs'), path = require('path'), h = fs.readFileSync(path.join(__dirname, '../../lift/index.html'), 'utf8'), i = h.indexOf('var EXERCISES = ['), L = new Function(h.slice(i, h.indexOf('\n];', i) + 3) + ';return EXERCISES')();
const T = `Barbell bench press, Dumbbell bench press, Machine chest press
Incline dumbbell press, Incline barbell bench press, Incline machine press
Cable chest flyes, Pec deck, Dumbbell flyes
Seated dumbbell shoulder press, Machine shoulder press, Barbell overhead press
Cable lateral raises, Lateral raises, Machine lateral raises, Leaning lateral raises
Triceps pushdowns, Rope triceps pushdowns, Single-arm cable pushdowns
Overhead cable extensions, Skull crushers, Overhead dumbbell extensions
Lat pulldowns, Pull-ups, Neutral-grip lat pulldowns, Close-grip lat pulldowns
Chest-supported rows, Seated cable rows, Machine rows, One-arm dumbbell rows
Reverse pec deck, Face pulls, Rear delt flyes
Incline dumbbell curls, Cable curls, Preacher curls
Hammer curls, Rope hammer curls, Cable hammer curls
Barbell squat, Hack squat, Leg press, Pendulum squat
Leg extensions, Sissy squat, Spanish squat
Romanian deadlift, Dumbbell Romanian deadlift, Stiff-leg deadlift
Seated leg curls, Lying leg curls, Standing leg curls
Hip thrusts, Glute bridge, Machine hip thrusts
Bulgarian split squats, Reverse lunges, Curtsy lunges
Standing calf raises, Seated calf raises, Leg press calf raises
Cable crunches, Hanging knee raises, Ab wheel rollouts`.split('\n').map((l) => l.split(', '));
for (const g of T) { const m = g.map((n) => { const e = L.find((x) => x.n === n); if (!e) throw new Error('not in the app: ' + n); return e.m; }); if (new Set(m).size > 1) throw new Error('not one muscle: ' + g); }
const window = {}; new Function('window', fs.readFileSync(path.join(__dirname, 'site/words.js'), 'utf8'))(window);
for (const d of window.SPLIT) for (const x of d.x || []) if (!T.some((g) => g.includes(x[0]))) throw new Error('nothing to swap for: ' + x[0]);
console.log('window.SWAPS = ' + JSON.stringify(T) + ';');
