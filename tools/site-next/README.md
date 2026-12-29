# Solva's next website

A copy of `solva/`, changed here and nowhere else. NOTHING IN HERE IS LIVE: solvas.app is built from
`solva/` on `main`, and this goes there only when the owner says to launch it ("don't launch until I say that").

THE RULE: whatever the page shows of the app is the app's own drawing: its sizes, words, colours, figures
and light, on request ("make sure the stuff you're showing on the website looks exactly like how it looks
on the app"). So each part is stood beside the real screen, both 402 wide, before it is called done, and a
change to that screen in `lift/` is made here too.

What was worked out by the app and only copied here: the described split (`SPLIT` in `data.js`), the badges'
names, tiers and words (`MED`), the calendar's days, `month.js`, and the filmed phones in `img/tw-*`.

ONE WORKOUT RUNS THROUGH THE PAGE, on request ("I want you to make it better"). A part plays itself once for whoever has not
touched it (`alone` and `touch` in `site.js`): the first set is ticked, cramps comes forward and holds two lifts, and you finish
and pass Jordan. That same workout is then on the calendar (today, open to press), in the streak and in the widget. The best
five have the biggest headings (`.big`), and the words under every heading are a sentence or two. Today lit up on the calendar is
the app's own: a white number in an orange light. Film it before changing it: a machine that draws slowly never gets to a part's turn.

ONLY THE IMPORTANT FEATURES, on request: the phone, a workout, describing a split, the cycle, progress, friends, the
calendar, the streak, the Watch, the widgets, the medals and the ending. Ten more parts were built and taken off for it: the
count-in, setting up, pasting a workout in, the page after a workout, weekly targets, the all-time numbers, the month played
back, sharing, the reminders and Also in Solva. All of them are whole in commit `bef8f2c0`, so any one can come back from there.
`site/sand.js`, `site/month.js` and `sand.py` belonged to them and nothing loads them now.
