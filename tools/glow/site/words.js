/* the app's own words, copied by prep.py: do not edit */
var CY_ONE = {
  cramps: [['Warm up first', 'Start with five easy minutes. Cramps often ease once you are moving.'], ['Take it slowly', 'Give the warm-up ten minutes and let your belly settle. Stop if it gets worse, not better.']],
  headache: [['Water first', 'Have a glass of water before you start and see how the warm-up feels.'], ['No straining', 'Breathe out on every rep, never hold it in, and rest longer. Stop if lifting makes it worse.']],
  bloating: [['Loosen up', 'Wear something loose at the waist. You will mostly notice it when you bend.'], ['Easy on your belly', 'Leave the lifting belt off, take small sips, and go gently on anything that squeezes your middle.']],
  tired: [['Give it ten minutes', 'Do the warm-up and the first lift, then decide. Energy often turns up once you start.'], ['Do fewer sets', 'Leave out the last set of each lift if you need to. Fewer sets still keeps your strength.']],
  mood: [['Music on, start small', 'Pick something you love listening to and begin. Many people feel a bit better after.'], ['Just the first lift', 'Do one lift, then decide. Going home after that still counts.']],
  cravings: [['Snack, then train', 'A banana or some toast an hour before is plenty.'], ['Eat a real meal first', 'Strong cravings can mean you have not eaten enough. Have a proper meal and train an hour or two later.']],
  back: [['Loosen your back', 'Walk for a few minutes and do some slow bends before you pick anything up.'], ['Look after your back', 'Bend slowly and stop if the pain is sharp, new or runs down your leg.']],
  energy: [['Use it', 'If your plan has a step up ready, today is a good day to take it.'], ['Use it', 'If your plan has a step up ready, today is a good day to take it.']]
};
/* two symptoms together, in the order of CY_SX */
var CY_TWO = {
  'cramps+headache': ['Slow and quiet', 'Warm up gently, breathe out on each rep and rest longer between sets.'],
  'cramps+bloating': ['Give your belly room', 'Both sit in your belly. Wear something loose and walk for five minutes before you lift.'],
  'cramps+tired': ['More warm-up, fewer sets', 'Spend longer getting warm and less time lifting. The first two lifts matter most.'],
  'cramps+mood': ['Get moving, then decide', 'Moving can help both. Warm up, do one lift and see how you feel.'],
  'cramps+cravings': ['Something small to eat', 'A small snack sits better than a big meal when you have cramps. Then start gently.'],
  'cramps+back': ['Warm your middle up', 'Cramps can spread to your lower back. Walk first, then take every bend slowly.'],
  'cramps+energy': ['Warm up, then use it', 'Give the cramps ten easy minutes, then put that energy into your first lift.'],
  'headache+bloating': ['Small sips, easy breaths', 'You need water, just not all at once. Sip between sets and keep breathing.'],
  'headache+tired': ['Check sleep and water', 'A bad night or too little water can cause both. Drink first and finish early if you need to.'],
  'headache+mood': ['Keep it calm', 'Quieter music, longer rests, no rush. Go home if your head starts to pound.'],
  'headache+cravings': ['Eat and drink first', 'A missed meal can bring on a headache. Have food and water, wait half an hour, then see.'],
  'headache+back': ['Smooth and slow', 'Breathe out as you lift and take your time. Stop if your head or your back gets worse.'],
  'headache+energy': ['Steady, not all out', 'You may feel ready to push, but straining can make a headache worse. Keep every rep smooth.'],
  'bloating+tired': ['Comfy and quick', 'Loose clothes and a shorter session. One set for your core is enough today.'],
  'bloating+mood': ['Wear what feels good', 'Comfy clothes, music you like, one lift to start. See where it goes.'],
  'bloating+cravings': ['Eat small', 'A snack will sit better than a big meal. Very salty food can make bloating hang around.'],
  'bloating+back': ['Bend slowly', 'A full belly and a sore back both make bending harder. Take a breath between reps.'],
  'bloating+energy': ['Good energy, loose waistband', 'Push where it feels good, and let your core have a quiet day.'],
  'tired+mood': ['Twenty minutes is enough', 'Getting there is the hard part. Do a little, and count it.'],
  'tired+cravings': ['You may need food', 'Feeling tired and hungry can mean you have not eaten enough. Eat, then see how you feel.'],
  'tired+back': ['Stop while it is tidy', 'A sore back needs good form, and that goes when you are tired. Finish before it does.'],
  'tired+energy': ['Up and down', 'Put the good patch into your first lift, and stop when it fades.'],
  'mood+cravings': ['Look after yourself', 'Eat something you enjoy, then do one lift. That is a good day.'],
  'mood+back': ['Short and gentle', 'A slow warm-up helps your back and gets you going. One good lift is plenty.'],
  'mood+energy': ['Let the energy lead', 'Put it into your first lift. A good set can turn a day around.'],
  'cravings+back': ['Eat, walk, then lift', 'Have a snack, walk for five minutes, then see how your back feels when you bend.'],
  'cravings+energy': ['Fuel it', 'Have something like toast or fruit an hour before, then go for it.'],
  'back+energy': ['Push what does not hurt', 'Use the energy on lifts that leave your back alone, and take the bends slowly.']
};
window.MED=[["st52", "Unbroken", "Your weekly goal, hit fifty-two weeks running."], ["sq11", "300 kg squat", "Squat 300 kilos for a rep."], ["v5m", "5M moved", "Five million, all time."], ["fb7", "200 kg bench", "Bench 200 kilos for a rep."], ["stormc", "Stormcaller", "Two million moved, all time."], ["drakefire", "Drakefire", "Seven hundred and fifty sessions."], ["leviathan", "Leviathan", "Twenty-five million moved."], ["sq5", "200 kg squat", "Squat 200 kilos for a rep."], ["v1m", "1M moved", "A million, all time."], ["rp500k", "Half a Million Reps", "Five hundred thousand reps, all time."], ["sq6", "180 kg squat", "Squat 180 kilos for a rep."], ["fb4", "140 kg bench", "Bench 140 kilos for a rep."], ["atlas", "Atlas", "A barbell lift of 225 kilos."], ["wo365", "365 Club", "Three hundred and sixty-five workouts."], ["sq8", "240 kg squat", "Squat 240 kilos for a rep."], ["sets20k", "Set Deity", "Twenty thousand sets logged, all time."], ["rp100k", "Hundred Thousand Reps", "A hundred thousand reps, all time."], ["dawn", "First Light", "Seven days in a row, each started between 4 and 5:30 am."]];
window.SPLIT=[{"d": "Mon", "n": "Push", "m": "Chest, shoulders, triceps", "x": [["Barbell bench press", "3 × 8–12"], ["Seated dumbbell shoulder press", "3 × 8–12"], ["Incline dumbbell press", "3 × 8–12"], ["Cable lateral raises", "3 × 10–15"], ["Triceps pushdowns", "2 × 10–15"], ["Cable chest flyes", "2 × 10–15"], ["Overhead cable extensions", "2 × 10–15"], ["Lateral raises", "2 × 10–15"]]}, {"d": "Tue", "n": "Pull", "m": "Back, biceps, shoulders", "x": [["Lat pulldowns", "3 × 8–12"], ["Chest-supported rows", "3 × 8–12"], ["Seated cable rows", "3 × 8–12"], ["Reverse pec deck", "3 × 10–15"], ["Incline dumbbell curls", "2 × 10–15"], ["Hammer curls", "2 × 10–15"], ["Pull-ups", "3 × 8–12"]]}, {"d": "Wed", "n": "Legs", "m": "Quads, hamstrings, glutes", "x": [["Hack squat", "3 × 8–12"], ["Romanian deadlift", "3 × 8–12"], ["Hip thrusts", "3 × 8–12"], ["Barbell squat", "3 × 8–12"], ["Standing calf raises", "2 × 10–15"], ["Cable crunches", "2 × 10–15"], ["Seated leg curls", "2 × 10–15"]]}, {"d": "Thu", "n": "Push", "m": "Shoulders, chest, triceps", "x": [["Machine shoulder press", "3 × 8–12"], ["Machine chest press", "3 × 8–12"], ["Machine lateral raises", "3 × 10–15"], ["Dumbbell bench press", "3 × 8–12"], ["Rope triceps pushdowns", "2 × 10–15"], ["Pec deck", "2 × 10–15"], ["Skull crushers", "2 × 10–15"], ["Cable lateral raises", "2 × 10–15"]]}, {"d": "Fri", "n": "Pull", "m": "Back, biceps, shoulders", "x": [["One-arm dumbbell rows", "3 × 8–12"], ["Neutral-grip lat pulldowns", "3 × 8–12"], ["Machine rows", "3 × 8–12"], ["Face pulls", "3 × 10–15"], ["Cable curls", "2 × 10–15"], ["Preacher curls", "2 × 10–15"], ["Close-grip lat pulldowns", "3 × 8–12"]]}, {"d": "Sat", "n": "Legs", "m": "Hamstrings, quads, glutes", "x": [["Lying leg curls", "3 × 10–15"], ["Leg press", "3 × 8–12"], ["Bulgarian split squats", "3 × 8–12"], ["Romanian deadlift", "3 × 8–12"], ["Seated calf raises", "2 × 10–15"], ["Hanging knee raises", "2 × 10–15"], ["Leg extensions", "2 × 10–15"]]}, {"d": "Sun", "n": "Rest", "m": "Day off"}];
/* the weekly sets the app asks of each muscle at each level (targets.js) */
window.LV = [["Low volume","Hold what you have with the fewest sets.",[2,5,8,5,9,8,4,5,8,6]],["Standard","The sweet spot for most people. Steady growth.",[9,13,11,13,13,11,11,13,11,9]],["High volume","More volume. Needs good sleep and food.",[17,20,14,21,17,14,18,23,14,12]]];
