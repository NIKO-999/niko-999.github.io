# Working on this repo

Single-file apps that share a design system:

- `trading/index.html` — the ledger, calendar, log, metrics, risk,
  backtesting, resources and the check-in
- `days/index.html` — habits and reminders
- `orrery/index.html` — the star chart over an Obsidian vault
- `cadence/index.html` — the day, habits, month and training log, the
  day drawn as the block you are in and every other screen as a figure
  and dots: its own build of `schedule/`'s mechanisms, not a skin over
  them
- `lift/index.html` — **Solva** (called Lift until 2.21; the folder, the
  keys, the plugin and the build keep the old name so nobody's record or
  link is lost, and a badge called Signature Lift means the exercise) —
  the workout log: a set at a time, last time's
  figures beside it, a calendar of what you trained. Standalone PWA,
  not a shell consumer. `EXERCISES` and the seven-day `PROGRAM` are
  code, keyed by ids that never change once a workout names them.
  A Garmin reaches it only through Apple Health (`healthWorkouts` on the
  plugin, sources whose bundle id starts `com.garmin`): runs, rides, swims,
  rows and hikes come in as cardio marked `src: 'garmin'`, keyed by the
  minute they started (`S.hki`) so a deleted one stays deleted. Walks and
  lifting never. PUT AWAY FOR NOW, on request: nothing offers, names or reads
  Garmin; `lift.garmin.v1` = `1` shows it on one phone. A week is judged by the goal it HAD (`S.gh`, `lfGoalAt`).
  Cycle: spotting is its own map (`S.cy.sp`) that nothing counting periods
  can see; `S.cy.sv` is mild 1 / strong 2, and mild never holds a weight.
  Its advice (`lfCySay`) is put together from what was logged, so no two logs
  read the same: `CY_ONE` one symptom, `CY_FL` bleeding with one, `CY_TWO` a
  pair, and `CY_ADD` a line for each thing left over. What happens to the
  weights is worked out (`lfCyWt`) and never written into those sentences. A
  day off uses `CY_OFF`, a day with nothing logged `CY_CALM`. No phase names.
  ITS COLOUR IS THE APP'S, on request (`lfCyTok`), where it was a rose and a teal: the
  period is the app colour gone darker, lighter as it ends, ovulation the lightest. Only
  Friends has colours that are really different. Solvas's is its green.
  TRAINING TODAY IS A HEADING, THEN A SMALLER TITLE, THEN ONE SHORT LINE, on request, with a small icon
  lit in the app colour for what it is about (`lfCyTi`: a glass for drink, a moon for sleep). It is read
  off the words, so a new line gets one by itself; with nothing logged the line has to fit one line.
  On request it never mentions pads, tampons or seeing a doctor. Home logs in
  one press (`#lfCyPlus`), the Cycle view says the next 7 days (`lfCyNext`:
  days, never a workout), and past periods are pressed in by their first day
  (`lfCyPastSheet`). A Flo file or Apple Health is not built: neither has been
  tried on real data. So nothing in the app names Flo, on request.
  iCloud backup (`icl*`, tested by `tests/icloud.js`): on request, in place of any
  sign-up; nothing in the app or on its site talks about accounts, and the site
  no longer says "No ads" either, on request, only "Free for iPhone". It saves by itself to the person's own iCloud key-value
  store, and a new install is offered it back. Never written over a copy another
  install made: that waits for Restore or Replace. Apple forbids health data in
  iCloud, so the cycle, body weight, the day's log and anything from Apple Health
  are left out by name (`ICL_NO`). In a build only with the `icloud` box ticked,
  which turns iCloud on for the App ID by itself (`signin-cap.mjs icloud`). It had
  never been on in any build until 31 December 2026, when it was asked for.
  ACCOUNTS ARE BACK, on request (29 December 2026: "It's just so you can have the saved
  data, so when we do transfer it over to other devices, they can keep that account"), after
  being turned down for iCloud above. Continue with Apple and Skip straight under it on the
  first page; somebody already using it signs in from Account in Settings and everything on
  the phone goes in. Google is built and HIDDEN, on request, until `GOOGLE_IOS` in
  `worker/wrangler.toml` holds its ID: no new version is needed. No name or email is asked
  for. Module YOUR ACCOUNT (`ac*`) in `lift/`, `/v1/acct*` on the worker, `SolvaSignIn.swift`
  on the iPhone, tested by `tests/account.js` and `tests/worker.js`. Signing in only ever
  adds; two phones are put together, never one thrown away (`acMerge`), and what iCloud is
  never given (`ICL_NO`) is never given to this either. The card does not say so, on request.
  In a build only with the `signin` box ticked. The website has none of it.
  NOTHING LOGGED IS EVER LOST, AND NOBODY IS TOLD THERE IS ANYTHING TO KNOW, on request ("The users
  shouldn't know, but ... we're just making sure that we're not losing anything"). Three things, tested by
  `tests/spare.js`, `tests/account.js` and `tests/worker.js`: the app keeps a copy of everything in a file of its own
  (`sp*`, `sparePut` and `spareGet` on the plugin, three days of it, never in a backup or sent), since an iPhone short
  of room may clear what a page has stored; every save writes down how many workouts there are (`lift.acct.n.v1`), so
  fewer as it opens is a loss and never a deletion, and they are put back without a word; and the server keeps five
  older versions of an account, one a day and one before any save that takes three workouts or more away (`?old=`).
  DELETING THE APP LOSES NOTHING EITHER, on request ("let's say they deleted it by accident ... I don't want it to reset
  all their progress"), for everybody who has not signed in: the spare is also kept in the iPhone's KEYCHAIN, the safe
  (`safePut`, `safeGet` in the plugin, 3 in `spLook`), which normally outlives the app. Put back on, Solva opens as it was
  left, the start never seen (`spWait` holds it black) and nothing said. Apple has never promised it, so nothing depends on
  it. A COPY NOBODY HAS BROUGHT BACK IS NEVER WRITTEN OVER, whatever is in it (`left`, `spLate`): somebody who began again
  first gets all of it, the cycle, body weight and friends too, with what they have logged since on top (`spMix`). It never
  leaves that iPhone.
  Seen on a simulated iPhone by `safe-check.yml`: forty workouts, the app deleted and put back on. And since deleting the
  app no longer deletes anything, Settings, Backup ends on DELETE EVERYTHING (`lfErase`): the phone, the safe, iCloud and
  what friends see, and nothing at all with no signal and Friends on. Whatever saves or sends is stopped BEFORE it deletes:
  each of them sends once more as the page goes, and put the copy straight back. The privacy page says all of this.
  PRIVACY IS SAID IN THREE PLACES AND THEY CHANGE TOGETHER, on request ("update all the privacy ... so when we upload it, there
  can't be any issues"): `lift/privacy.html`, the file inside the app that Apple reads (`PrivacyInfo.xcprivacy`, one each for the app,
  the widgets and the Watch; the build stops without them) and the App Store answers (`ios-wrapper/APP-STORE-LISTING.md`). The
  suite holds them to each other. The page is linked from the first page and from the foot of Settings, More, at the address that
  is really there: niko-999.github.io, never solvas.app, which has no such page. Apple Health is asked only for what is read.
  WHAT IS NOT ON A PHONE HAS NOT BEEN DELETED: only what somebody removed by hand on it (`lift.acct.del.v1`, `acDels`) ever leaves an account. A phone that lost its record, put an old backup back or signed out in between took workouts out of the account before that rule.
  Anything new that puts back or swaps the whole of `S` has to go through `lfSave`, and must not run while Undo is up.
  Turn on in the notifications card brings up Apple's own Allow box, on request, which an
  iPhone shows once and never again: refused some other day, a card opens its Settings (`lfNtOff`).
  Settings is a card of icons in the middle of the screen (`lfSetFill`, `.is-mid`),
  on request: a press turns a thing on and its icon lights in the app colour, with
  On or Off under it so it is never colour alone. Sex and Backup open a small card of
  their own over it, one card on screen at a time. The how-to videos and the guide to
  putting a program in were taken out of it on request.
  You, the exercise menu, Log cardio, Log a class and the cycle log are
  icons too (`LF_II`, `.st-g`, `lfIiPick`, `lfMenuIcons`), on request, chosen off
  before-and-after pictures: a drawing, a short word, and lit while it is picked.
  You's icons are in the app colour, as Quick actions' are, on request. The
  words are short, so the full name is the `aria-label`. Numbers stay numbers: Home
  and the sets are not icons. Move up and Move down were taken off the exercise menu,
  so an exercise is HELD AND DRAGGED (`lfDragOn`), Alt and the arrows on a keyboard.
  THE EXERCISE YOU ARE ON HAS A SOFT GLOW, on request, in place of the pin that
  locked the others (`lfLive`, `act.cur`, `act.co`). Ticking a set makes it current
  until it is finished; opening another to look moves nothing. Sets in a second one
  while the first is part way light both, and going back and forth asks in a
  pop-up in the middle, once a pair (`lfSsOffer`), and never makes one itself. The ring icon that chose it by hand
  was taken out on request. Nothing is locked. Soft, still, picked over a
  stronger one. A finished exercise goes to the bottom in the same movement that
  brings the next one up: a second movement later logged the wrong set. The Watch and the lock screen follow the current one.
  How long is one row: 20, 30, 45, 60 and Other.
  CARDIO IS A RING YOU TAP, AND IT IS TIMED, on request ("this way it's like you actually have to do it"): the ring
  by Start on Home, pick what it is, tap the ring to start, TAP IT AGAIN TO PAUSE, on request ("it pauses and comes up with the icon and if you press it continues":
  a play icon in the middle, the time small under it, Finish and Discard below), and one more tap carries on (`lfCardio`, `cdPage`, `.cdr`,
  `lift.cdlive.v1`). No minutes are typed for it any more. The ring is SOLVA FOOD'S OWN, on request, the new one of 28 December (a thin line of light, white at its head: `cdDraw` is its `fuRingDraw`; the thick one before it was pointed out as "the old one"), and
  IT IS NEVER FULL TO START WITH, on request: it fills with how long you have been going, an hour the whole way round as
  on a clock, and past that it goes round again over the first. It is drawn once a second; the pulse round it is
  transform and opacity. Under a minute is not logged. DISCARD, on request, is under Finish (`#lfCdDrop`) and asks on the red light. Keep going was there and was taken out on request. The time comes off the moment it was started less the pauses (`cdMs`, which everything showing
  or logging it asks), so it is right with the phone locked or the app closed, paused or not. A workout and cardio are never both running. Cardio put inside a workout, and one
  on a day gone by, are still typed (`lfCardioPick`), as is a class (`lfActSheet`). Finished, the minutes stay up with
  Share and Done under them.
  CARDIO'S SHARE CARDS ARE ITS OWN, on request ("its its own thing separate looking from the workout ones"): `cdShare`,
  `cdShDraw`, `LF_CS`. A workout is a glass sheet with a list; cardio is ROUND, made of its own ring, no box and no list:
  Ring, Halo (a big open one to stand inside), Small, Week (a pane a day) and Page, the page it finished on as a photo
  with the time in sand. Solva left, what you did right. Dark and Light on all but the photo. The workout's cards,
  stickers and photos are not offered for it. A class, or cardio inside a workout, still shares as a workout.
  TUTORIALS (`tuAll`, `lfTutOpen`, `.is-tut`, tested by `tests/tutorials.js`), on request: "pop-ups in the
  middle of the screen", "as easy as possible", "icons so you can select which tutorial", "the same size card".
  An icon on You opens twelve icons, and for a woman a row of three more on the cycle, on request (find your way
  round it, the period, symptoms), and each is two to five steps on a card of exactly the same size: the app's own buttons on a small screen, a ring round the one
  to press, a finger pressing it, one line saying it, and Try it at the end, which goes there. They are made with
  the app's own classes and words, so a button that is moved or renamed is changed here too.
  NOTHING IN ONE EVER GOES EMPTY, on report ("it's quite glitchy"): each loop and each page went by way of
  black. A take is a layer that fades in whole over the last one, which goes once that is whole and never by a clock (`play`), a page leaving fades off the one
  under it, the ring and the finger are laid over the screen and never part of a button, and the finger comes
  up beside what it presses and leaves. A new step says what happens and never how long it lasts.
  THE TODAY LIST ENDS ON LOG A CLASS, on request: Empty workout and New routine were under it and were taken off, and that
  was the only way to make a routine. One made before still edits from Quick actions; Second session lost its empty one too, on request.
  Quick actions is your split with its seven days on a card, then two columns of one
  button, icon beside name (`.lf-qsp`, `.lf-q2`), chosen off three pictures after a grid
  of icons under headings was not liked. An odd one out is a full row, never a hole.
  Four pieces of lit glass over a plain list was built and turned down ("Leave it to how it was").
  ANOTHER MACHINE IS ONE RECORD HOWEVER THE EXERCISE IS SPELLED, on report: a split saying
  "Tricep push downs" made its own copy of "Triceps pushdowns", and every machine logged on
  the first said Not used yet. `lfExKey` reads a name without spaces, dashes and plurals;
  `lfMachJoin` runs whenever a record is read and moves the sets to one. It joins marked
  machines only, never two exercises of your own.
  THE TOP OF YOUR SPLIT IS ONE LINE, on request ("I don't like how messy it is"), agreed off a picture: the split you are on, in
  the app colour, and a press opens the others as plain lines under it (`lfPkd`, `.lf-spc`, `.lf-spl`). ONLY THERE, on request: the
  muscle pills, Pick from a list and cardio on a past workout were done the same way for a day and put back as they were.
  Manage (Your splits, `lfProgManage`) is a line a split, on request ("cleaner"):
  a press opens the exercise menu's card of icons (`lfMenuPop`) with Use (on request,
  the split goes on from here; not offered on the one you are on), Share, Rename
  and Remove, where each split had been a card with its own buttons, fourteen in
  all. It is filled in where it stands, and for 600 ms after Remove a press on the
  list is nothing, since a double tap's second lands on the next split. Every one of
  these menu cards has the X at its top right that the other cards have, on request.
  Describe your split (`aiPanel`, `/v1/ai/split`): Cloudflare's AI turns a
  sentence into FACTS (days, minutes, kit, what to go easy on) and `aiBuild`
  makes the split from the library, so nothing in it can be invented. The
  worker counts neurons in one `LIVE` object and stops under the free 10,000
  a day; the same facts can be picked by hand when it is used up. Asked once
  (`lift.ai.v2`, `c` when the cycle is part of it) before anything typed leaves.
  THE AI DROPS AND INVENTS FACTS, found by trying the real one: "4 days, definitely
  Monday, gym, an hour" came back as four days, "no legs today" as a sore back. So
  `aiWords` reads the plain facts off the words too, fills in what is missing and takes
  out what nobody said; `aiKeep` holds the old facts through a change; `aiDayMus` reads
  the muscles of a day, "no legs" and "back at the gym" included. The worker's schema
  makes every field required, since left to choose it stopped after the first.
  Workout for the day has the same two ways in (`lfPasteSheet`): Describe sends
  `day: 1` to the same route and `aiDayOf` turns the muscles into one day,
  built by `aiBuild` like a split's; Paste is what follows.
  What either makes is drawn as the website draws it, on request (`aiDays`): a
  bar in the app colour, the day over what it trains, the
  weekday on the right, days off quiet, every day shut at first. A list that is
  PASTED opens there too; typed, it keeps the box. Placeholders are a few plain
  words ("Type something", "Paste it here"), never a worked example.
  Paste anything: a plain list is still read by `planParse`; a message
  (`rdNeed`) or a session already done (`rdDone`) goes to `/v1/ai/read`,
  which returns names and figures as written, and the app fills gaps and
  says so. Done ones land in the history on their day (`rdLog`).
  Ask your coach (a question box answered by the AI) was built and taken out
  on request; the coach's own lines on a lift and on the cycle are not it. The
  period has no words box: on request, its buttons are quicker.
  A training plan's card is a poster: its name in big letters IN FRONT, a real
  anatomy figure behind them with what the plan trains lit in the app colour,
  fading out into the card, the week under it. Black on the dark page, cream on
  the light. `lift/body` is four views and a mask a plan (`tools/plan-body`);
  the makers must stay credited, behind Credits at the foot of Settings
  (`#lfCredit`): the licence asks for it, so it is never taken out. 3D gym
  kit was drawn and turned down for it.
  The Solvas theme (built as Bali: `lfBali`, `lift.look.v1`) is a whole look picked in Appearance, not an
  accent: IT IS THE CLASSIC APP IN FRONT OF A DIFFERENT PLACE, on request ("everything to be the same as the
  original, only the background"). It brings the scenery (rice terraces and a sun by day, black with dark green
  hills and a moon by night, a palm in the corner), the paper or black behind it, and its own green, the cycle's
  included. Every ring, letter, bar, card and calendar is Classic's: petals on the friends ring, leaves, bamboo,
  wreaths, clay beads and Lexend were all built and all asked for to go. `tests/lift.js` holds every element of
  every tab to the same shape, size and letter in both, so a rule added to its sheet is a colour or the scenery.
  Its sheet is built in the head
  only while it is on, from one light palette that `NIGHT` swaps. Changing the
  look fades to black and reloads; turning it ON sets a one-shot flag and
  the next open is a welcome (`lbHi`), never an ordinary open. The stories (a finished workout, the week,
  the month) have its page and colours through `lfShPal`; stickers do not.
  ITS WIDGETS ARE ITS OWN, on request, and both apps' and the Watch's come from one
  folder, `ios-wrapper/native/Solvas`, copied into every target by the two
  `add-widgets.rb`: `SolvasArt.swift` is the app's terraces, frond, petals and leaf said
  again in numbers (no SwiftUI, so it compiles on Linux and can be drawn and compared),
  `SolvasViews.swift` draws them, `Looks.swift` is the palette for every icon, and Lexend
  is cut to three weights because a widget cannot load a web font. Paper or black goes by
  the app's own light, dark or auto (`mode` in the snapshot), and auto by the phone. What
  is not done is a tint, never a colour, so it stays faint when iOS draws the Home Screen
  in one colour. The Watch takes the look's own ring, never the page's accent: that is
  darkened for the light face and its screen is always black. The small Lock Screen
  widgets are iOS's own one colour and are left alone.
  FIVE HOME SCREEN WIDGETS WERE PICKED BY NUMBER, on request, off a sheet of twenty-two drawings (31 December 2026):
  small Streak (the flame and the days in a row), Weekly goal (a ring) and Start (today's workout and a button that starts
  it), medium Muscles and Friends (`HomeWidgets.swift`). The small three took the place of the small sizes there were, so
  nobody has to add them again. A WIDGET IS DRAWN WITH THE APP SHUT, so it is given what it needs to be right on another
  day: the last day the streak stands (`lfStkLast`), what comes after today, and nought for a new week. Friends asks the
  server itself, one small request for everybody and a record only when it has changed. A press goes to the page as
  `solvaworkout://start` or `friends` (`lfOpenTo`). Seen in iOS's own gallery by `popup-check.yml` with `what=widgets`.
  THE FRIENDS TAB IS A RING EACH WITH THE NAMES BESIDE IT, AND ONE BAR UNDER EVERYBODY FOR THEIR
  WEEK, on request (29 December 2026), picked after some twenty looks. The five furthest ahead,
  you always one of them: thick, round ends, lit at the tip, whoever is winning outside and first
  of the names, each with a light in their colour and their days on the right, as in a screenshot
  of the app the owner sent ("More like this"). NOTHING IS ON THE RINGS OR IN THE MIDDLE ("I don't
  like how it has the profile circles on the ring", "I don't want anything to be said in the
  ring"). Under it a row a person: a small dot in their colour left of the name and Training now in it too, both on request (somebody with nothing done this week has no bar to show it), name, medals, "2 of 4 this week" or Training now, and a bar as
  full as their own goal (`.fr-bar`). The week as seven dashes is gone ("I don't like the streaks
  that we got, like the dashes") and is not to come back. Tiles that fill up, places written out
  and "1 more passes Maya" were drawn and turned down. TRAINING NOW GLOWS (`.fr-on`), on request:
  a light with a ring going out from it, by transform and opacity alone.
  NOW, ON A FRIEND'S WORKOUT, IS THE EXERCISE THEY LAST LOGGED A SET IN (`frCurEx`, `act.lt`), on report: it
  was the first in the list with a set to do, and everybody trains in their own order. Finished, it is still
  the one until a set goes in elsewhere, and nothing logged is nothing now. No Up next, on request. `frNowOf`
  reads a phone that has not updated, which still marks the first one.
  IT IS A RACE, on request ("places and passing people", "a winner every week"): passing somebody
  swaps the two rings, the two names and the two rows and says so (`is-sw`, `is-pass`, `is-up`),
  from where you last looked (`lift.lgrk.v1`, `lift.bdrk.v1`). LAST WEEK'S WINNER WEARS A CROWN
  ALL WEEK (`frLast`, worked out of the thirty days each phone already sends, so nothing new is
  sent), and the first look at a new week shows it won (`frWinPlay`). IT IS SETTLED ONCE AND NEVER
  MOVES (`lift.frwin.v1`), and only once every friend's record has answered: worked out afresh each
  time, a goal changed on a Thursday took the crown off somebody. Until six on Monday it also waits for
  a friend whose Sunday may not have come in, where that could change who it is (`frLastSure`), and then goes by records asked for after six. It goes
  by the goal, then days, then the sets of that week, WHICH EVERY PHONE IS SENT THE SAME OF: by what this
  phone last saw, two friends were each told they had won. Level is nobody. The goals are the ones of
  that week (`lift.frstood.v1`), and only somebody on the board then can win it, so a new phone is told
  nothing. The finish waits for the top of the tab with nothing over it (`frWinTry`), and the week and
  month in review wait for the finish (`frWinOn`). Being told on the phone
  that somebody passed you was asked for too and is NOT built: it needs a push key from the
  owner's Apple account, and nothing here can send to an iPhone yet.
  The last ninety days, a point of light a day, on request,
  in a row in their colour (`d90`, picked off sixteen layouts; a phone that has not updated
  sends thirty and those are drawn), and the weeks you have both kept are on their page. `frWk7` finds where a friend's thirty days end from
  their last workout, because they end on the day their phone sent them.
  NOTHING INSIDE THE RING MOVES ONCE IT HAS SWEPT IN, on report ("kind of laggy"): the
  glow on whoever was in front pulsed, and a loop inside the svg redraws the whole card
  sixty times a second for as long as the tab is open (182 redraws in three seconds, 6
  now). The light at the tip of somebody training (`.fr-rg-p`) sits over the svg and
  moves by transform and opacity alone. The glow is a picture of its own over the rings
  (`.fr-rg-gl`), drawn once and faded in as they land, never a blur on an arc that is
  sweeping. And your medals for friends are worked out once a record (`frBgAll`): opening
  the tab went through every set ever logged, twice, before it drew anything.
  FROM A STUDY OF THE WHOLE APP (30 December 2026), six fixes and the three ideas they picked ("build 1, 3, and 4"),
  each in place of something already on the screen and none of them a new card. THE COACH ASKS FOR WEIGHTS YOUR GYM HAS
  (`lfStepOf`, `lfNextW`, `lfShareW`): the step is read off what was logged on that lift, since 2.5 kg every time asked
  for a 34.5 dumbbell. A bar always has small plates, so it only learns with good reason. STEPS OF LIGHT (`lfSol`) are a
  lift's page from Progress, where three sessions stood on a grey card: a step a weight, as long as you stayed on it, and
  in words how long yours usually take; a lift with no weight, or up and down, is a line in the same light. YOUR OLD TOP
  SET IS YOUR WARM-UP (`lfOldTop`), one line on the finish page, the first time only and from six weeks back or more.
  PROGRESS AND THE COACH SAY ONE THING: where the coach says go lighter the lift is Stuck (`lfPvOf`), and the coach wins.
  The week in review says its records and badges whatever fell short, and above it; the week somebody started in is Your
  first week and never red. The month holds its last card in the app (`w.hold`) and loops only on the site. STRONGEST
  BEFORE YOUR PERIOD is held against the weeks round each session (`lfCyBase`), never the average of all time, or getting
  stronger is taken for the cycle. Friends are sent what time you trained and for how long, wanted, and the privacy page says so.
  A HOLD, AN ASSISTED LIFT AND A BADGE'S UNIT, on report. Reps stop at 50 and a
  hold's seconds at 600 (`lfRepMax`, by id or by name, since a stored set says
  nothing else); past 50 they add nothing to reps or volume. On an assisted lift
  (`lfAst`, by name) the figure is HELP, so less is better: `lfScore` and
  `lfTopOf` rank it, the coach takes it away (`lfAimAst`), and it is never volume,
  a record or a plaque. Anything new that reads a set's weight has to ask. Badge
  goals are kilos for everybody, with the pounds said beside them (`BD_KG`); a lift
  badge has a round number in each unit, so a set is held to the one it was loaded
  in (`lfLiftOn`) and changing the unit changes nothing.
  How a workout felt (`LF_FT`): Standard is the answer to whichever pair was left
  alone, on request (it had taken the other four off): alone it is standard strength
  and a standard session, beside Strong a strong one that was a standard session. Never
  beside a word in both pairs. The coach plans from it as from nothing said.
  CALISTHENICS IS IN THE APP'S COLOUR, on request, where it had a green of its own (`--cal`
  follows `--log`, `--cal-t` is the one for letters). Only a rest that is up is red.
  THE APP COLOUR AND THE PROFILE COLOUR ARE TWO THINGS, on request. `lift.skin.v1`
  is one of eight (`LF_SKN`: Violet, Gold, Graphite, Ember, Green, Teal, Pink, Chocolate); it
  dresses the app, share cards and widgets, changes the Home Screen icon
  (`setIcon` on the plugin, only ever on a press) and is never sent.
  EMBER IS THE ICON IN THE BUILD AND WHAT SOMEBODY NEW STARTS ON, on request (it was
  violet, then gold for an hour); `AppIcon-Ember` stays for whoever had picked it, and
  nobody's own app colour moves.
  `lift.accent.v1` is the one bar of hues, plus earned colours: your name's dot,
  ring and row to friends, and nothing in the app. An old wheel colour moves to
  the nearest of the first seven once (`lfSknNear`). Solvas hides them all, is moved by
  none of them, and has its own icon. All are drawn by `tools/make-icons.js colours`.
  THE WORKOUT IS ON THE LOCK SCREEN FROM THE FIRST SET TO THE LAST, on request, off a recording of another
  app's card ("copy the exact widgets ... make that our accent color and obviously our logo, and use the sand
  particles"), where it was the rest timer alone (`lfLiveNow`, `live` on the plugin, `WorkoutCard.swift`). The
  exercise (no next one, on request: "we have no way to indicate or structure that"), what the set is, the rest or the
  time so far, and a line of light a set as tall as its weight (`lfLiveTall`), as Home's week is, picked off five where it
  was a thick bar a set: the app colour, the one you are on white, a record nearly white and glowing. At the end "Finished." with the logo in sand in the app
  colour, or "Cut short." (more than a quarter of the sets left) with it in red and blowing away, left up an hour.
  ALL FOUR STAND ON THE HOME SCREEN WIDGETS' OWN GROUND, on request ("so they all match", `NightGlow`): nearly black, the
  colour coming up from the foot, red when cut short. While you rest that light drifts, on request (`RestLight`): iOS moves nothing of ours there but a
  countdown, so it is two countdown bars blurred until they are light.
  The grains are pictures with no colour in them (`tools/widget-sand/bake.py`), since iOS draws that card as a still,
  and never larger than the card or it draws nothing. Seen on a real Lock Screen by `popup-check.yml` with `what=live`.
  THE NAME IS DRAWN ONE WAY, on request ("that's the font standard that I want for our
  app"): Solva, one capital, Inter at 650 and tight, a soft light in the app's colour behind
  it, sliding out from behind the icon in one piece where it has an entrance, as the site's
  new scroll ends. `lfName` in `lift/` is the only place it is given a face (`LF_NM` the
  figures); the photos, the month and the backs of the medals all ask it. Printed or
  engraved it has no light. Never SOLVA.
  EVERY NUMBER AND EVERY LOOSE GRAIN IS SAND, on request ("anyone that has that sand animation ... needs to match the new version"), where it was ash: a solid
  figure cut out of pale grains, its sides lit, turning slowly, a few grains in the app's colour (`lfSand`, one painter for all of it). `fig` is a number, `pts` any
  points (the puff behind an icon or a badge, week into month), `draw` one frame, `lfSandLoop` a number that moves while it is on the screen. Built slowly, never snapped. The light
  at the foot of a workout is your rest running (`lfRestLit`), strongest once you are over, and never passes the middle. A WORKOUT IS THE
  WHOLE SCREEN, on request, where it was a sheet: the arrow at its top left puts it away and the bar brings it back.
  DARK ONLY, on request: light mode and its buttons are gone from Solva (`data-mode` is always `dark`, the iPhone shell says `UIUserInterfaceStyle` Dark). Share cards and photos keep their own light ones.
  SOLVA OPENS WITH ITS OWN NAME (`lfHello`), on request ("our Solva intro should play every [time] you close the app fully and open it"), with the icon beside it, on request
  too, and SMALL beside it (`LF_HL`; at the standard size it was asked to be smaller): both written in the start's own sand (`lfObDust` with a picture), in the icon somebody picked (`icons/*-l.webp`,
  `tools/icons-large.py`). Then the two FADE SLOWLY and only when they are gone does Home come up, on request. Under four seconds, a tap skips it. An app put aside and come back to is not opened, nor is one
  loading itself again. The first open is the same two, on request (it was the word alone). IT IS `lfStkOn` WHILE IT PLAYS, so whatever waits for the streak (the week, the month, the streak itself) waits for it, and
  it takes every press until Home can be seen: the second half of a double tap to skip it had started a workout.
  THE START (`lfOb`) IS ONE FULL SCREEN, on request, in place of the four-page card: the icon and Solva are written in sand of the app's own colour (`lfObDust`; for
  three days it was the word alone, on request, until the icon was asked for here too; no burst, and gold was wrong), glide to their corner together, "Guesswork, gone." writes itself, then male or female, years lifting, building or maintaining (`S.gx`, which sets the
  weekly sets), days a week, Apple Health in the app, then Describe it (a page of its own; empty, the week comes from the answers,
  `lfObWeek`) or Make my own. NO ACCOUNT is made or asked for, and every question can be skipped. The big numbers snap; no dial, no arrow.
  APPLE HEALTH IN IT is black with orange sand thrown out round the two icons, on request (grey dots first): Health slides out from behind Solva, the link lands at
  their feet and pulls them together, and only then do the words come (`drawHealth`).
  ITS LIGHT MOVES, on request ("just how it moves"): one soft light a page, each with its own colour and side, that swells over the
  words as they go and draws back for the next (`sweep`), cool to hot while the week is made. Going into the app it fills the
  screen and BECOMES HOME'S OWN LIGHT, on request ("it should automatically flow into the next flow"): Home's light takes it over just as full and
  draws up to where it hangs (`pour` in `lfFlow`), Home coming in under it from the foot up. It was a fade to a black Home, and the light came on after.
  THE YEARS AND THE DAYS ARE SET WITH A BUTTON (Continue), on request, where it was slid across; the numbers themselves still move under a finger. Pools of colour in the
  middle were "mushed"; four colours with rings and lines on every page were "too much".
  NOTHING OPENS OVER THE START, on request: a described week is read on the phone (`aiWords`), the AI only for somebody who has already
  allowed it; I'VE USED SOLVA BEFORE WAS TAKEN OFF THE FIRST PAGE, on request ("kind of pointless having that"): what is in iCloud is offered by itself
  once the start is over (`iclOffer`, which waits as long as it takes), and a backup kept by hand goes in from Settings.
  YOUR WEEK IS READY SHOWS THE APP'S OWN WEEK, on request ("it should look like how it looks in the app. And I want to be able to open it up"): the list a split is
  shown as (`aiDays`, with nothing to call when an exercise is changed), where it was seven lines and a count of sets. A day folds open to its exercises, one at a time. They
  are not buttons there: the picker is a page, and nothing opens over the start. It scrolls by itself between the words and the button.
  NO PAGE OR TAB CAN BE PULLED PAST ITS TOP, on request: a pull slid the light down and left a black gap over it (`overscroll-behavior: none` on the page and `.lf-sh-bd`, `bounces` off in the plugin, `sky._y` never under 0, and nothing that fills the screen, the workout included, is dragged by its top). The light behind a page is `.lf-pgsky`: it was called `.lf-pgl`, as the list on Your splits is, so a second light lay over that page's way back and took the press.
  EVERY TAB AND EVERY BIG PAGE HAS THE MOVING LIGHT, on request ("background improvements ... in general across the app"), off a film of it (`lfFlow`, `lfHomeLight`, `lfPageLight`), where for one day only Home did. It is one light that changes shape as you go from tab to tab (`LF_SKY`: the side it hangs from, how deep, how strong, its edge bowed) and FLOWS IN ITS OWN WAY ON EACH, NEVER BREATHING, on request ("it's not breathing, but it's like kind of just like moving and flowing, but still looks exactly the same"): Home rolls to the right, the calendar to the left with a wide swing, Quick actions ripples, Friends is the quickest, Settings drifts. SLOW, on request, asked for twice (it went four times as fast at first), and FROM ONE SCREEN TO THE NEXT CLEANLY, on request: the light glides across on a spring that never overshoots (`ease`), a page left half way down lets it back in from above (`slip`), a big page opens on the very light the tab had and gives it back (`take`), and the old words are gone before the new ones come. It is the same soft edge, as big and as bright at every moment, which `tests/lift.js` holds: only its shape moves. It had come down and drawn back, and swelled between tabs. One that crosses the page, layered waves, curtains, rays, mist and one that follows the finger were drawn as other ways and turned down. Big pages take turns with three. A friend's page has it in their colour. It goes up with what you scroll, and is never so bright that white on it cannot be read. THE WORKOUT WAS LEFT AS IT IS, on request, after being shown tidied with the light moving between the top and the rest clock. Pop-ups stay black but for an occasion (`LF_LAMP`: a finished workout, a goal closed, sharing, the week and the month) and the streak's own flame.
  Appearance is lit by the icon you are on. A new pop-up is black unless it is one of those.
  WHATEVER DISCARDS OR REMOVES ASKS UNDER THE SAME LIGHT IN RED, on request (`lfAsk`, `.is-rm`): workout, exercise, superset, swap that loses sets, split, routine, target, friend, cycle, Solva
  Food. A new removal goes through `lfAsk` and starts its button with Remove, Delete or Discard. Only the swipe that takes one set out is not asked.
  EVERY POP-UP IS THE START'S LANGUAGE, on request: near black, a large name on the left, lines and never boxes, fields that are the words, a white button and the way out as words
  under it (`q: 1`). A light from the foot has only a button on it, never small words. Medals and the update screen keep their own.
  NOTIFICATIONS ARE ONE CARD, ONCE, on request (`lfNtAsk`, `lift.note.v1`): a rest that is over, half an hour before you usually train (`lfNtUsual`), and the week on Sunday at
  seven. It is the app's own pop-up with Settings' lit tiles, on request ("match what we have on the app"), where it was a grey card with a bell. Booked with the phone by the app (`notesSet`, `note` on `startRest`), sent by nobody, quiet after three weeks away. Alerts in Settings turns each off. The alert at the end of a rest had been taken out before and is back with this.
  A RATING IS ASKED FOR AFTER A MEDAL, on request ("a pop up for rating ... maybe when getting a medal"; `lfRateSoon`, `lift.rate.v1`,
  `askRate`, `SolvaRate.swift`): as soon as a medal is clicked off, on request, See shelf
  and Nice alike, over the shelf or the summary it stood on; or after a workout from the fifth on.
  Never before the third workout, in one, or over any other pop-up; once a version, four months apart. IT IS APPLE'S OWN BOX: one of ours, or a
  question first that sends only the pleased on, is against its rules. TestFlight never shows it; `popup-check.sh` does, on a simulated
  iPhone. RATE US is an icon in Settings, in the space after More, on request, and opens
  the App Store's page for writing one. It was Rate Solva behind More, then for an hour a lit star at the top right.
  EVERYTHING IS FELT, on request: every press gives one tap (firmer on a page's white button, `LF_FIRM`) and every slide a run of fine ones, asked
  for in one place and never control by control. `buzz(5)` or less is `notch` on the iPhone, its own soft wheel tick, so a slide is not a rattle of presses.
  A POP-UP'S LIGHT KEEPS DRIFTING, on request, one of three ways round (`lf-dr0` to `2`), and the page's own light leans to your finger (`lfFin`
  and the block under it). A bloom under the finger was built and taken out on request. Both are still with motion off.
  THE BAR IS ICONS ON THE PAGE, on request, the one you are on white, with no light under it,
  and the dark behind it clears at the end of a page (`is-end`). The ash that lay along the floor there, on Home and on
  Settings, was taken off on request: the big number stays, and nothing of it is under the bar.
  THE LIGHT IS NEVER LEFT BEHIND (`seen` in `lfFlow`), on report ("for some reason the background is gone"): changing tab from far down a page
  held it exactly its own height up, that read as out of sight, and it was never let down again on any tab. On its way it always counts as seen, it asks for a new chip
  when the phone takes the old one, and it never asks the page where it is (`lfPgY` is told by the scroll): that was a layout sixty times a second.
  SAND ON ITS WAY IS A CLOUD, NEVER A BOX, on report ("make sure I can't see that it's in a box"): each grain has a place in a soft oval (`ell`) and goes through it, the
  corners leave first and arrive last, and nothing is cut at the end of the canvas.
  THE HEAVY WORK WAITS (`lfQuiet`), on report ("a delay to open up the friends part"): the 3D engine started a twelfth of a second after Friends was pressed, before the page was
  in. It waits for nothing pressed, scrolled or opening, is made a piece at a time, never in the countdown and in a workout only in a long rest. THE MEDALS ON THE FRIENDS LIST ARE
  STILL PICTURES (36 points wide; the light behind each stays): turning them took half the phone the whole time the tab was open. They move on a friend's page and the shelf.
  A FRIEND'S PAGE OPENS WITH ITS MEDALS ALREADY TURNING, on request ("a split second where they stale images"): `bdReady` builds them while
  the Friends list is looked at, and one not ready comes up in its light, never as its picture first. ON A FRIEND'S PAGE THE REAL MEDALS TURN, on request ("I don't like how it like hovers like that and it looks like a stale picture"), picked off four (standing still, taking
  turns, the best one large in front): all three together, eight seconds there and back (`x.turn`), a crystal with its glow made by the graphics chip (`crLive`). On the shelf crystals stay pictures.
  `lfBadges` is counted once a record (`lfBgMemo`), and the plans are measured all together (`plFillAll`).
  NOTHING MAY LAG, on report with a recording. The sand is one job for the graphics chip on one canvas that moves to the number on screen (`lfSand`),
  never thousands of `drawImage`; a medal on a shelf has a plain patch of light and no `drop-shadow`; no `backdrop-filter` on a black page; choosing an
  icon draws the app under it once, on the way out (`lfAprDone`). A TICK ONLY TICKS, on report: inside an exercise the list never moves for it, and a
  press on a ticked set within half a second of another tick is not an undo (`lfTickAt`, `lfHoldRow`).
  YOUR STREAK IS AT THE TOP RIGHT OF HOME (`lfStkTop`), on request: a flame lit from inside and its number in white, nothing else. A press opens a card in the middle that plays (`lfStreakCard`), on request: the flame catches, the number counts up, then the week lights a day at a time, each by a spark off the flame. The flame is the only light on it, and How streaks work is a line of words at its foot. THE CARD HAS THREE FLAMES YOU SWIPE BETWEEN, on request ("swipe the flame left ... blue and pink"): the day streak in the app's colour, days back to back in blue (`lfB2B`; a best to beat and never a thing lost, since every rest day ends it), weeks on goal in pink, gold where the app is pink (`lfFlames`). The swap is one number everything is drawn from (`lfStreakCard`), so it follows the finger: the flames lean, one ember goes across and lights the next, and the light behind runs from one colour into the other and is never out. The next flame stands small at the side. Nothing runs once it is still. THE FLAME HAS TWO TONGUES AND A WIDE FOOT, on report ("That looks like a period"): with one point it was the calendar's own drop. A number that went from white to orange was turned down. ONLY A DAY
  YOU TRAINED ADDS ONE, on request (`lfDayStreakNow`): a rest day, a day off the split and a freeze add nothing and keep it going, and a missed workout ends it unless its week still reached the goal (`lfWkHeld`).
  WHEN IT HAS GONE UP, THE NEXT OPEN SHOWS IT (`lfStkHi`), WITH THE LITTLE FLAME, on request ("Like how it has that little flame"),
  in place of the number in sand, asked to go: out of the black Solva's own opening ends on a spark comes up, the card's flame catches, only the figure that changed turns
  over, and the flame and the number go to their own places at the top right of Home and become the real ones. Once a rise, over Home and nothing else, a tap skips it, and
  the number last shown is `lift.stk.v1`, this phone's own. By transform and opacity alone.
  THE BIG NUMBERS STAY INSIDE THEIR OWN SMALL AREA: lines, liquid, glass, focus, gathering or rising lines, drops, a galaxy, a globe, a stream, lights,
  a sea of dots, and particles over the whole screen were each drawn and turned down before the sand.
  NO WORKOUTS, SETS AND KG UNDER THE MEDALS ON A PROFILE, on request: three big figures stood between the medals and the week.
  A profile's workouts are a list like the rest of its page, on request: the last three and a line for the others, where they were a grey pill.
  THE SAND IS CHECKED AND STARTED AGAIN (`lfSand.ink`, `drop`), on report of a caption with no number over it on an iPhone: the first full frame is read back,
  waking the app starts the chip afresh, and a chip that draws nothing twice is given up for the plain way.
  NOTHING IS COUNTED UNDER THE NAME OF THE MONTH, on request: workouts, sets and weight stood there.
  A DAY YOU TRAINED HAS A POINT OF LIGHT UNDER ITS NUMBER, on request ("Points of light"), picked off five drawn from the app's own light and
  sand: the point a day of your split has in Quick actions, its glow wider the more you did, the number plain white. The number itself lit up came before,
  and with nearly every day trained all of them glowed. Rings of ash, flat bars and dots, a line of light under each, squares, joined bands and a patch of heat were turned down.
  The weeks in a row are twelve points of light, AND THE FREEZES ARE AT THE END OF THAT LINE (`.lf-calz`), on request, the mark and how many. A freeze is SIX POINTS OF LIGHT round a white one (`FZ_ICE`), on request, picked off five
  in place of a flat snowflake, and `FreezeMark` in `SolvasViews.swift` is the same one for the widgets and the Watch. Nothing counts rest days.
  Today is a soft light behind its number, a day of the period has a small drop over its
  number, on request, with the point under it if you trained; a day is 66 tall while the cycle is on, so it stays clear of the week above. Spotting is a smaller faint one, lit from inside (a flat orange one was not enough of the theme), filled when logged and an outline when
  expected; a flat pill, then a band of light, came first. A rest day is a faint number and nothing else. And the week has its dates, today lit, and the weight moved beside each tick. In the week in review red is only for a week
  short of its workouts; workouts done and sets short is not red.
  NOTHING SWITCHES IN ONE FRAME, on request ("I want everything to have smooth transitions from page to page or opening or closing something"),
  asked of Weekly set targets first, held by `tests/smooth.js` at the first frame of each. A fold is `lfDrawer`, measured with its clip on, or what is under it
  jumps by a margin at both ends. A part drawn again is `lfRedo(host, draw)`: what is the same glides, what differs fades, what grew opens downwards.
  Every press in a tab or a card that changes it already goes through that (`lfSoft`), so nothing new has to ask; `data-own` on a button leaves it out.
  A tick is left alone, and so is anything over 900 elements. A tab being left is never hidden first (`lfOutHeld`) or all on it starts again. What came in by
  an animation goes by one: a transition cannot move an opacity an animation is holding, and the card went in a frame. `lfFadeTo` moves `scale`, never `transform`.
  The suites have it off (`__lfCalm`), since for a moment there are two of everything; `__lfMove` puts it on.
  START COUNTS YOU IN (`lfCount`), on request: one tap, never a hold ("without holding"), 3, 2, 1 in sand with the light climbing, over the workout
  that is already open. A tap skips it; the Watch and Reduce Motion have none. Each number shakes the whole phone (`lfBig`, `count` and `go` in the
  plugin, Core Haptics held at full strength), asked for as "not a small buzz". It is for starting a workout and nothing else.
  WEEKLY SET TARGETS ARE ALWAYS OPEN ON HOME, on request ("make weekly targets not collapsible", `lfLegCard`), where for two days they were one line that a press opened: every muscle and its bar, the cardio, and Edit targets at the foot. Nothing folds them.
  EACH AREA USES THE LIGHT ITS OWN WAY, on request ("different variations of the same language ... to match the area"), after one oval had ended up behind
  everything. Home's week stands up, a thin line a day as tall as what you moved (`#lfWkS`, `--h`); a set done lights its row, the last one brightest, and nothing else
  on that page is lit but the rest; a set count is words ("3 sets", "1 of 3", `.lf-ex-dots`); an icon that is on is THE ICON ITSELF IN THE APP'S COLOUR with a soft light round it on the same grey square, on request, after a filled block and then a glowing edge (in the cycle what is not picked is grey, mild is plain and strong is lit); Progress is every lift
  as one line with light under it (`lfPvAll`, real figures, never drawn under four weeks); a tab is lit from the floor. THE CALENDAR WAS LEFT ALONE, on request: its
  month as one patch of heat was drawn and turned down. Before putting the oval on something new, ask what that area is about.
  NO STRIP UNDER THINGS, on request ("I don't like how we have that like strip under like everything ... that little bloom effect, but behind it"). What is picked
  is white with a soft bloom BEHIND it (a day you trained is a white number over a point of light, above); one of a row (a week, a day of ninety) is a
  small point of light and a speck when unlit. Friends is a smooth bar a person now, never a line a day (above). Today, not trained yet, is white light. A bar is still a hair-thin track and a line white where it has got to. One
  block at the end of the styles, THE LIGHT: gradients only, so it cannot lag, and `--lc` for a thing with a colour of its own.
  A new mark joins that block. Friends' ring, share cards and medals keep theirs.
  IN A WORKOUT THE COACH IS WORDS IN THE APP'S COLOUR (`.lf-aim-t`), on request, a quiet word before them and nothing behind: orange capitals and a sparkle were the old look, a bloom behind white came next. The page is a
  size down, on request ("feels like it's so zoomed in"), with every press as big as it was and the figures you type at 16 or an iPhone zooms.
  APPEARANCE IS THE ICONS AND NOTHING ELSE, on request: move along and the app changes under it. Your name
  and your colour bar are in Friends (`lfMeSheet`, the pencil by the plus, and your own page), the Christmas
  switch is with the others behind More. SOLVAS IS PUT AWAY for now, on request: nothing offers it and whoever
  had it on is in Classic, their choice kept; `lift.lookshow.v1` = `1` shows it on one phone. The last tab is
  called Settings: Workouts a week, then the icons, then your stats in sand (`lfStatAsh`), one number and its
  name and nothing under it: the kilos first, a tap or five seconds goes to the next. Nothing about the week, on request.
  THE BEST FEATURES ARE FIVE, IN ORDER, on request ("When I ask for show the best
  features, these are the best features right here"): READ `docs/BEST-FEATURES.md` FIRST,
  before anything that shows Solva off. Training (logging sets), splits (describing one),
  the cycle (the coach adapts to symptoms), progress (progressive overload), friends
  (training now, and joining them). In a video or on a website each one moves and every
  change between them is smooth. Everything else comes beneath them. The ending is not a
  feature: whatever is shown ALWAYS finishes clean, into the icon.
  ANY IPHONE SHOWN, in a video, an ad, the site, a mock-up or a store picture, is the
  gold standard one, on request ("make this the golden standard"): READ
  `docs/IPHONE-GOLD-STANDARD.md` FIRST. `tools/iphone/phone3d.js` is the phone and
  `tools/iphone/shot.js` makes stills and video frames of it. Never draw another.
  ANY WEBSITE, SCROLL PAGE OR VIDEO for Solva or Solva Food is held to the live site and
  the running track, on request ("create a golden standard for the websites and the
  frameworks you use ... applied to videos as well"): READ `docs/WEBSITES-GOLD-STANDARD.md`
  FIRST. `tools/scroll` is the engine, the rendered track and the page filmer. The track is
  a mock-up: the live site is not replaced unless the owner says so.
  ANY COMING SOON VIDEO is held to the cinematic one, on request ("That should be the golden
  standard for coming soon videos"): READ `docs/COMING-SOON-GOLD-STANDARD.md` FIRST.
  `tools/advert` makes it, and its SOUND IS MADE BY WHAT IS ON THE SCREEN, on request (`tools/advert/sound`), never music laid on top. Slow, black, a few glimpses of the real app, one thing becoming the
  next until it is the icon, and "Coming soon." in plain type only at the very end.
  ANY NEW MEDAL OR BADGE is held to the gold standard, which since 1 January 2027 is THE FIVE LOOKS, on
  request ("change the golden standard into this now, because these are the best"): READ
  `docs/MEDALS-GOLD-STANDARD.md` FIRST, and judge it beside them with `tools/badge-compare.js`.
  Five more looks, 6 to 10, were drawn on request and are NOT in the app: `tools/crystal/looks/five-more.py`.
  THE DARES ARE A RARITY OF THEIR OWN, WON ANOTHER WAY, on request ("a different type of rarity and a different way to obtain
  it"), 1 January 2027: fifteen characters so far (`DARES`, tier `d`), of about a hundred to come in batches of fifteen, EACH
  BATCH SHOWN AND SAID YES TO BEFORE IT GOES IN. Nothing already done wins one: you take one from its page, it runs 7 days
  (30 for Worthy), and only a workout started after that counts (`S.dr`, `lfDareAt`, `DR_DO`). One at a time; out of time it
  goes back and nothing is held against you (`S.drw` is what was won, for good). A line on Home only while you are on one.
  NO ANIMALS ("I'm kind of sick of animals"), no clocks or trains, and EVERY ONE HAS COLOURS AND A STAND METAL OF ITS OWN (`DMET`):
  a set that was all red, blue and gold was sent back. THE GOALS ARE REALISTIC: 300 swings and 5,000 kg squatted were "really
  unrealistic", so each is one good workout, or two or three ordinary ones, for somebody who trains three times a week.
  THE MACHINES ARE THEIR OWN THING, on request ("not theirs, but its own thing"), 51 of them: a section called Machines over
  the Dares, tier `k`, one table (`MACH`). Nothing is taken on and there is no clock: USE THE MACHINE and hit its number in
  one workout, or in one week (Monday to Sunday) for cardio. Read off the whole log, so a long record has some already, and the
  update that brought them says nothing about those (`S.bseen.v18`). Each does its own exercise when it is pressed (`mcKit`,
  `gmKit`) and has SIX LOOKS of its own, the galaxy and five picked off ten new ones (light lines, lava, northern lights, hologram,
  deep sea: 11 to 15, in `mxMach`), no two the same side by side. ITS COLOUR IS ITS OWN and not a rarity's (`lfMcCol`, `lfMcTint`): the
  medal, the glow, the pill, the words, the bar. One won by cardio or a class comes in as that page goes. Prism, oil, circuit, stained
  glass, opal, tiny places, planets and weapons were drawn and not picked. The exercises a machine counts are in its own
  pattern: try a new one on every name in the library, since T-bar took "Straight-bar dips".
  AN EXERCISE SOMEBODY MADE WINS BY ITS NAME, on request ("as long as that has those names ... there needs to be a system where it
  differentiates it"). The library's names are read as they are; theirs go through `exSay` first: short forms, words run together or
  apart, one letter wrong, other names for a machine, its maker. Then the words turned round, and a bare name ("Curls", "Extensions")
  goes by the muscle they gave it (`EX_FOR`). Cardio or a class made as an exercise counts too (`exCd`), its reps its minutes, and a
  rower is not a row. The Dares and the barbell lifts read names the same way (`drHit`, `lfLiftHit`). A new way people say a machine
  is a row in `EX_SHORT` or `EX_SAID` and one in the test's list, with one that only sounds like it. Never a lookbehind here: an
  iPhone before iOS 16.4 cannot read the page at all, and one that had been in it is gone.
  THE PR BADGE IS ONE MEDAL YOU DRESS, on request ("PR bases which should just say PR on it and then what it was on", then
  "I want u to be able to choose the style and what PR display" and "Depending on what PR u got unlocks certain styles that
  then u can use on any pr"), 2 January 2027. Its own section, Your PR, over the Machines. It says PR, the lift and your best
  on it (`lfPbList`: the heaviest weight for a rep, or the most reps where there is no weight; an assisted lift, a hold and
  cardio made as an exercise have none). WHICH PR is yours to pick (`S.pb.e`, the newest until you do) and so is the STYLE
  (`S.pb.s`): ten, picked off three sheets (`PB_ST`, ids `pb0` to `pb9`, in `BADGE` and never in `BADGES`, so nothing counts
  them as ten medals). A STYLE IS OPENED BY A KIND OF PR AND THEN WORN ON ANY (`lfPbOpen`): Letters from the start, Electric
  your first PR, Barbell one on a barbell lift, Going up one lift beaten three times, Speed two in one workout, Sparkle three
  different lifts, Striped one on a machine (a barbell on a bench is the barbell's), Orbit three different months, Number
  100 kg or more (220 lb to somebody in pounds), Laurel ten in all. A locked one is grey in the card and says what opens it
  when it is pressed; one no longer open falls back to Letters. THE LETTERS ARE THE APP'S OWN TYPEFACE, CUT CLEAN, on report
  ("even more cleaner I want them perfect"): `PB_G` is made by `tools/pr-letters/make.py`, its outlines already drawn in by
  the chamfer (three's own bevel folded the faces over and left lines on them), its curves in steps of 4.5 degrees, and
  `mxCut` leaves them whole (`userData.min`) and shades a curve as one face (`calm`). Eleven before them (letters built of
  bars, on steps, on fire, crowned, winged) were "I don't like them". The Number style is drawn on the phone (`bdStaticUrl`
  gives it no picture), since the figure is yours. Friends are sent the lift and the figure with the medal (`bg` carries four
  for a `pb` id, and the worker passes them on for those alone); the privacy page says so. A newly opened style is marked New
  once (`b:pb`). THE MEDAL ITSELF NEVER MAKES AN ENTRANCE (`lfBSeen`): it is yours from the first set, and left to be news it took
  the first workout's confetti and came up as a second card behind every other medal.
  ALL 75 MEDALS THAT ARE THINGS ARE CUT LIKE GEMS AND DRAWN IN ONE OF FIVE LOOKS, on request ("Just build all of
  them ... randomized in one of these looks out of the 5"), picked off five shown: 1 crystal in gold, 2 every colour,
  3 black armour, 4 a galaxy inside, 5 broken free. `MX` has which, drawn from a hat once and never again (twelve changed by hand, where the draw hid what the thing was). `mxLook` builds
  the same model its scene always did (what is said of each below still holds: what it is, how it is won, its move), cuts
  it (`mxCut`) and puts it on its look's stand with the whole line round it, in place of the stands, plates and plaques
  the kits make (`A.mx`). THEY STAND ON THE STAND, on request ("actually
  connected to the stand"; a stocking, a snowflake and two watches may float: `MX_FLOAT`), held by the suite and `tools/medal-touch.js`. EACH HAS A MOVE OF ITS OWN AND NONE ONLY JUMPS, on request, and its look answers a tap too. THE
  ONE OF ONES ARE NEVER TOUCHED, on request ("don't ever change those"), nor the Eye in Giant Slayer. The crystals are as they
  were: there the colour is the rarity. A word is drawn whole (`userData.word`) so it can be
  read, but for the 365 calendar, whose letters are cut with the rest, on request ("I prefer that").
  THE FESTIVE BADGES ARE THINGS, NOT PINS, on request ("rare badges for days
  like Christmas Eve, Christmas Day and New Year's, with their own rare look"):
  a tier of their own (`x`, Festive) in `BD_SCENE`, drawn whole in 3D. A snow
  globe (24 Dec), an emerald present (25), a red boxing glove (26), a pocket
  watch at a minute to twelve (31), a gold firework (1 Jan), and a snowflake
  with five stones for all five days in one season, December to January. Each
  moves, and a tap makes it do its own thing. Not won, the slot says ??? like a
  hidden one: only the heading says there are six. A colour that is not metal
  takes a third of the studio's light (`K.mat`) or it comes out a pastel, and a
  point's size ignores the lens, so it is written 4.5 times up (`K.dots`).
  Change one and redraw its picture: `ONLY=` on `tools/badge-stills-render.js`,
  `MERGE=1` on `make-badge-stills.py`, and the `m1` in `bdKey` and
  `bdStaticUrl` goes up, never `BD_VER`, which fetches every badge again.
  THE EIGHT MYTHICS ARE THINGS TOO, on request (`MY_SCENE`, `myKit`), made to be
  "cleaner and not laggy": parts that never move are welded into one (`bdWeld`),
  so anything that does move has to be marked with `K.mv` or it stands still. The
  shelf draws two badges a frame turn about, and none while it is scrolled
  (`bdScrolling`). The lava, embers and rainbow rings that were laid over them are
  gone; each stands in one soft light of its own (`MY_GLOW`). Owner and The Eye
  have shelf pictures too, made by the same tools, and no grey one.
  GIANT SLAYER IS A MYTHIC SCENE TOO, on request: a sword driven through the creator's own
  medal, the exact same Eye (`myEye` makes both, so change it once), with the galaxy it always
  had let into the steel and turning round the hilt. A barbell for its crossguard was drawn and
  turned down ("It's not a kiddie's toy"): no weights on it.
  INTERTWINED IS A ONE OF ONE, on request: two koi, emerald and jade, for one person, opened
  by a code (`lfCodeSheet`, at the foot of Badges, to the worker's `/v1/gift`). The code is
  nowhere in here: the worker holds its hash (`GIFT_KOI`), and the first phone to use it has
  it for good. It is on no shelf until it is won, and has no description, on request. They
  swim round each other, wind like two strands of a rope and lock, AND NEVER GO THROUGH EACH
  OTHER: the suite measures the gap between the two bodies all the way round, so change
  their thickness (`rad`) or their path (`lay`) and it has to pass again. Thick skin, big
  fins and the darker gold were each asked for. It is the one one of one that is green and
  not orange (`bdTone` 'g').
  THE THIRTEEN HIDDEN ONES ARE GYM KIT THAT SAYS HOW IT WAS WON, on request ("it can't
  just be random objects"; a slot machine and a wishing lamp were turned down): `HD_SCENE`,
  `hdKit`. A tap holds off a second one (`K.hold`) and the winning card waits for it.
  Never give one a grey picture: its slot says ??? and that would tell.
  THE BARBELL SQUAT HAS A BADGE EVERY 20 KG FROM 120 TO 300, on request: `SQ_SCENE`, a
  figure in a full squat (frog, kangaroo, bull, polar bear, gorilla, rhino, elephant, golem,
  samurai, Spartan) under a bar loaded with exactly that, sculpted in the page by `sqKit`.
  The plates match each lifter's belt and sleeves, on request: they were a gym's own red.
  Pounds have their own plates and pictures (`-lb`). The ids are out of order (180 is `sq6`)
  because an id never changes; 143 became 140.
  THE BENCH AND THE SHOULDER PRESS ARE FIGURES TOO, on request: `BP_SCENE`, the bench at 120
  to 200 every 20 (bulldog, shark, tiger, Viking, machine), the press at 100, 120, 140 and 150
  (bee, eagle, Valkyrie, Zeus). The bench always leans to whoever is looking (`K.lean`).
  THE RARITY OF A LIFT GOES BY ITS WEIGHT, on request: a squat is Legendary at 120 and Mythic
  past it, a bench Legendary at 100 and Mythic past it, a press Mythic from 100. The deadlift,
  incline bench and row are still flat badges.
  THE LEGENDARIES ARE BEING REBUILT THE SAME WAY, on request, in batches the user sees first:
  `LG_SCENE`, `lgKit`, nineteen of them so far. The rule is theirs: "they need to make sense to ...
  how to obtain it". So each starts from how it is won (an owl and seven lanterns for seven
  nights) and a bent gold plate on the front says it in words (`K.plaque`). One family by its
  stand, black with gold stars, but the user found nineteen on one stand too alike, so THREE HAVE
  GROUND OF THEIR OWN AND NO PLATE, on request: Stormcaller, the 365 Club and 1M Moved, where
  the figure is in the scene (cut in the cliff, on the calendar, down the side of the ship).
  The other sixteen keep the stand, on request too. A flat training board for Don't Miss was
  "trash" and became a lynx archer, and a pile of plates in the clouds for two million kilos was
  "way too big of a reward for it to look like just a bunch of plates" and became a storm giant
  with a mountain over his head. A steam engine for one million was asked to be "better" and not to
  look like the two million one: it is a lion hauling a loaded ship up a beach. Nothing that is only a
  sign, a chart or a stack. `plate210` is still a flat badge on
  purpose: its lifter's face came out a caricature and is not to be shown until it is redone.
  EVERY OTHER BADGE AND THE MONTHLY MEDALS ARE CRYSTALS, on request ("I absolutely love this design", "I want them all on
  the app"), picked off six looks drawn for the old flat ones: a thing in dark crystal on a black lacquer stand, its number
  lit on the front, the light inside it rising from its foot as the app's own light does. THE THING SAYS HOW IT IS WON
  (`CR_OF`, by id), THE COLOUR IS THE TIER, and a rarer one has more light in it and more on the stand.
  THEY ARE HELD TO THE FIRST PICTURES OF THEM, on
  request ("I want it to look more like these"): soft light near white at the foot and nothing shining on it, clear glass,
  a plain black stand with two thin lit edges, black all round. Stones, metal rings and a disc of
  colour behind were each made and taken off. Their pictures have a glow (`crBloom`), so on the shelf they stay pictures.
  Set beside those pictures again: the light at the foot glows in its own colour and never goes grey, WHAT STANDS ON THE STAND IS SEEN AGAIN IN ITS TOP (`crMirror`), and
  the back medal and the phoenix have real wings, an arm and five feathers, where a fan of them read as a leaf. ONE WON AGAIN HAS MORE IN
  IT, so no two next to each other are the same picture with another number: small flames for a longer run, a small gem a week,
  a heart, a star for every hundred workouts, a clock filled by its hours. Shoulders are cut boulders (balls read as bubbles),
  abs a stomach drawn in to the waist (six squares read as screens), a row its bar with the back's wings whole behind it.
  One engine (`crKit`, `CR_IT`, `CR_DO`), a few plain draws each, the room worked out in its own shader; a new badge is a
  row in `CR_OF`. A month (`crMonth`) is its calendar, a square lit for every week on goal. Outlines come from
  `tools/crystal/outlines.py`. The solid 3D ones are not crystals: they have the five looks, above.
  THE GLASS IS CUT AS A GEM IS AND ITS LIGHT HAS TWO COLOURS, on request ("1 and 10 build it"), picked off twenty looks drawn for them
  (`tools/crystal/looks`), where it was blown smooth. `crGem` cuts any outline: a row of faces up from the edge, kites, a flat table;
  `crCut` makes the faces of anything else flat. Each face is dark or alight by itself, so it sparkles as it turns, with a clean line where
  two meet. The second colour (`CR_C2`) comes down from the top of the light only and is near the tier's own: a Rare that went purple
  looked Epic. The glass is laid on as light on light (`glow`): added outright, gold ran to lemon and blue to cyan.
  AND SMOKE CURLS IN THE LIGHT, on request ("1 and 10 and smoke in the light"), picked beside smoke all through the glass, which hid the cut. It is
  in the shader (`smoke`), only once a medal is won, always bright at the foot, and calm in small pieces or a calendar's square looked undone.
  EACH SAYS WHAT IT IS FOR, on request ("alot of them just have like 4 n u dont know what they're for"), picked off five: a whole word (4 weeks,
  2k reps) and a line under it on the shelf, in the colour of its rarity and glowing, on request, grey until it is won. `BD_SAY` and `bdSay` hold both; a new
  badge needs a row there, two short lines at most. The three one of ones and anything still hidden have none.
  THE WHOLE LINE RUNS ROUND A CRYSTAL'S STAND, on request ("Full line", then "Do B"), picked off ten: 200 TIMES · GLUTES OR HAMSTRINGS, one size on
  all of them, over a thin line of light. Shrunk to fit and two lines were drawn and not picked. A long one starts where its figure faces you.
  THE DAY A SPECIAL ONE WAS WON IS NOT ON IT, on request (festive, the Christmas
  medals, the Mythics: anything in `BD_SCENE`): it is a line under the name, glowing
  low in its tier's colour (`.lf-cv-d`; a one of one says One of one there). The gold plates
  are gone and the backs are finished instead. Every other badge is as it was.
  ONE MEDAL, ONE COLOUR, on request ("it should just match the rarity"): the pill, the line
  over the name, the name, the day, the light behind it and the bar under it all take the
  tier's (`bdTone`, `bdGlow`). Never the colour of its finish or of what it is about. A one
  of one is orange, and is ITS NAME AND THE WORDS One of one IN ITS COLOUR, on request and for every one from now on
  (for a day it was the name alone): no day, no Given, no Earned, on its card or on the one for winning it. The
  record still keeps a day (`LF_BORN`, the day Solva was made). Every medal on the friends board and the shelf has its tier's light
  behind it, the 3D ones and the eleven Christmas ones too (those had none until it was asked for).
  A WON MEDAL COMES IN AS ITSELF, on report ("it looks like a still picture"): every
  medal has one card (`lfUnlock`) and one entrance (`bdArrive`): rare ones as the workout
  ends, Christmas, monthly and commoner ones when the summary closes. The live medal out of the dark, lights up as it lands, 3D foil
  (`BD_ARR` has its colours), its own tap, one whole turn. Commoner ones throw less foil, and a
  flat one has a dimmer room there (`bdEnv(r, q)`), or it gives the wide light back and lands pale. The still is
  shown only where 3D fails, and whatever fails, it must LAND: an iPhone has no Escape. A Hidden one is black until it lands. Under Reduce Motion it stands
  still, and its words must not wait on an animation: the page stops them all.
  BOTH APPS START UP APPLE'S NEW WAY, on request ("Yes update it"): from April 2027 Apple takes nothing made with anything older than
  Xcode 27, and an app started the old way does not open there at all. `ios-wrapper/native/scene.rb` does it to the project after
  `cap add ios`, for Solva and Solva Food alike (`ready_for_xcode_27`). It also takes out the two questions Capacitor stops the page to ask
  before anything of ours is read: one was sometimes never answered and the app stayed black. It stops the build if Capacitor asks them
  another way, so an update of Capacitor is looked at there first. Notifications are booked on a line of their own (`Self.notes`) for the
  same reason: nothing slow may hold the app as it opens. `opens-check.yml` opens both on simulated iPhones, `popup-check.yml` brings up
  Apple's own boxes. TestFlight builds use today's tools until the `newest` box is ticked, since GitHub has few of the newer Macs.
  NO BIG BADGE STANDS AT THE TOP OF BADGES, on request: the rarest one won was there whatever was equipped, and a badge taken off a profile looked stuck. The page opens on its
  name, then Equipped.
  THE MEDAL ITSELF GLOWS, THE SAME ON EVERY ONE AND EVERYWHERE, on request ("Make them all even everywhere", then "Do 8 and that should
  be across the app"), picked off eight on the real Friends list (`tools/badge-glow.js`): a bright edge cut to its own shape and a softer light round it, in its tier's
  colour. There were a dozen patches of light of different strengths, and a crystal's could hardly be seen. IT IS A PICTURE, NEVER A
  FILTER: `lift/bd/g/` has one for every picture, and what the phone draws itself (a month) gets one there (`bdAura`). A shelf of
  `drop-shadow`s was "super laggy". Medals added or redrawn: run the tool, and `BD_GLV` goes up. No kind of medal gets a light of
  its own again. The card a medal opens on keeps the light of its room. `lfDrawer` cuts a shelf by a shape that lets the light out.
  THE UPDATE SCREEN (`lfForceUpdate`, `.lf-upd`, for an app below `min.json`) is a dark glass card
  with the ember light running round its edge, picked by the owner off nine and then three: the
  website's colours whatever the app wears, no picture to load, one slim Update. It is built into
  each version, so an old one goes on showing its own.
  THE CARDS ARE THE FIRST TAB OF SHARING A WORKOUT, on request (`LF_CD`, `lfCdDraw`): a sheet
  of dark or pale glass with the photo showing through it, to lay on a picture of yourself.
  Fifteen layouts, one switch for dark or light: the first five were called "so clean" and
  ten more were asked for in the same hand (`LF_CDW` has their widths). One with nothing to say
  about a workout is not offered for it (`lfCdNames`). SOLVA IS ALWAYS ON THE LEFT AND THE WORKOUT'S NAME ON THE
  RIGHT, with "Today's work" over it on the day and the date on any other. Quiet on purpose:
  six in holographic foil and rainbow were drawn first and were "terrible". The app's colour is
  only on that line, a bar a set and a record.
  A MONTH IS CARDS TOO, on request ("make a few for calendar just like we do on the days"): Share November under the month
  (`#lfCalSh`, `lfCalShare`), eight layouts dark and light (`LF_CM`, `lfCmDraw`), drawn by the same `lfCdDraw` on the same glass.
  A day you trained is the calendar's own point of light. Workouts only: never the cycle, a day off or a freeze.
  THE EIGHTEEN STORY STICKERS (`LF_TK`, `lfTk`) take the app colour as an ACCENT, on
  request: each keeps colours of its own and the record above all is in the app's; only
  Fire and Chrome are lettered in it whole. The real icon is on the three a phone would
  show it on (Notification, Live activity, AirDrop), the bar is printed on Receipt and
  Boarding pass, and the rest have no mark. A set recoloured whole with the icon on every
  one, six in 3D, and flames behind Fire were all drawn and turned down. `LF_TKG` needs a
  row for a new app colour.
  THE CHRISTMAS MEDALS WERE STICKERS, on request rebuilt "like the globe", in 3D:
  eleven solid things (`XM_SCENE`, scene ids `xm` + the old sticker id) in the
  Festive section of Badges, on request, after the six (`lfXmAll`; no row of their own on You), earned from the log on 1 to 25 December (`lfXmEarn`).
  Medallions on ribbons were drawn first and turned down. The ids, `S.showSk`, the
  `sk` friends are sent and the `sk:` New marks keep their sticker names, or people
  lose what they hold and older phones stop reading it. Their pictures are made by
  the same two tools as the badges'. The stickers for a story are something else
  and still stickers.
  SHARING IS PHOTOS, NOT VIDEOS, on request ("remove the videos and just do photos"):
  a workout, the week and the month are each a still picture the size of a story in FOURTEEN
  LOOKS (`LF_PH`, `lfPhDraw`): eight asked for as professional and modern, then six picked
  from an earlier set (light, thin, pen, notebook, sticky notes, a receipt). The written ones
  carry the icon in their own pen and the receipt has it printed (`sign`), on request. All draw one
  list of facts (`lfPhWorkout`, `lfPhWeek`, `lfPhMonth`), so none can leave anything out:
  the split, the day and hour, the figures, and every exercise with every set. Past six
  exercises the list goes into two columns when that makes the letters larger. The picker
  is laid out as the stickers are, small pictures five to a line, on request, and the look
  is remembered (`lift.photo.v1`). Before that: icons sliding in, a press like a rep,
  "+1,400" flying into the total, tiles from the accent to silver, all turned down.
  THE MONTH STILL PLAYS IN THE APP (`lfMonthSheet`, `lfMoCard`): that is a recap, not a share. IT IS THE APP'S OWN PAGE, on request ("Monthly recap needs to
  be changed to the theme"), where it was a grey card with rings, flat bars and a pen of its own: the whole screen, the moving light hung another way for each
  card (`LF_MOZ`) and gliding there, one number in sand that melts into the next one's, points of light for the days, a lift's steps, standing lines for the
  weeks, a point for every time you started, and the month's own medal turning at the end if it was won. It plays by itself, a press goes on or back, a finger
  held on it holds it, and Share photo and Done are on the last card only.
  THE ACCENT HAS TO BE EARNED, on request: on the words it is the kg and a record,
  never a name or an hour. A glow on names, rings, stars and rows was "way too much".
  ITS SITE IS GLOW (`solva/index.html` with `site.js`, `site.css`, `data.js`, `words.js`,
  `month.js`), live on solvas.app since 26 December 2026, on request: a black page that
  scrolls, one ember light behind the part being read, ashes, and every feature a small
  thing to press made of the app's own screens and words. No anatomy, no little figures, no
  part pinned and played like a video, never a page full of orange, no icon over a heading.
  In the cycle part the symptoms go round the ring as the app's own icons, and the one
  tapped comes to the front as a card, on request. A photo tried under a share card is drawn
  on the page and sent nowhere. The Earth below was the site before: its files are still
  here, `tools/instagram` and the ads use some of them, and nothing links to it.
  THE NEXT ONE IS IN `tools/site-next` AND IS NOT LIVE, on request ("Don't update it straight away"). Whatever it shows of the
  app is the app's own drawing, on request ("looks exactly like how it looks on the app"): stand each part beside the real screen
  before calling it done, and change it when that screen changes.
  NOT LAUNCHED UNTIL THEY SAY LAUNCH, their word for it. It holds only the important features, on request; ten more parts are in commit `bef8f2c0`.
  THE BIG WATCH (`tools/watch/ultra.py`, `ultra-screen.js`, `ultra-pic.py`) was asked for off another app's picture, "exactly the same but with our
  theme": our own model, a woven strap in black and orange or in tan. Its screen is a picture and not what the Watch app draws yet.
  THE SITE BEFORE WAS THE EARTH AT NIGHT (`solva/world.html`), on request: one page scrolled
  through, where the phone comes apart and goes back together, turns into a shooting star,
  and the app's parts come out of it one by one; it ends on the icon in a ring of light with
  Solva sliding out. It opens in ember, on request, as the app does. On a phone it has a
  top speed, on request (`CAP` in `kit.js`, two and a half screens a second). `stage.js` holds the scenes and `world.html` this
  page's words and moves; `star.js` the 3D phone and star, `world.js` and `arcs.js` the
  Earth. `recap.js` is the month the app had until the end of 2026 (`tools/site/recap.py` reads it from the commit it was last in); there the name sits in the corner from
  the start, on request, because it is too small for its entrance. With no 3D the page still
  runs. Privacy and Credits stay at its foot: two licences ask for it. `colour.html` was the
  site before and nothing links to it; `tools/instagram` still films from it. What follows
  is about that page and `site.html`, except the bar over them.
  Its site is `solva/` (`lift/about/` only forwards there): `index.html` is a bar
  over a frame, whose icon opens the looks to pick from, on request (a row of all
  of them was there first; Solvas was one of them and was taken out on request),
  `colour.html` the seven colours (one page, the hash says which), `site.html`
  Solvas, which nothing links to now and which sends a visitor to the site (`#film` is
  how `tools/instagram` still opens it). CHOCOLATE is a dark brown on purpose, on request ("I don't want it
  to look like anything else"): lighter browns were drawn and read as Gold or Ember. In the app its
  words are a paler brown than its fill, and on the site they are lifted (`WORDS`, `LIFT` in
  `kit.js`); its phone screens are Gold's, recoloured by `tools/site/chocolate.py`. Solva Food
  does not have it. The split scene is about guesswork, on request: three
  questions turned over to answers counted off the split drawn under them, then
  "Guesswork, gone." The scene after the split is the month, wrapped (`story.js`), chosen after
  a calendar and then progressive overload were both turned down: four pages of
  the app's own month story, drawn by a copy of its pen (`lfWrapDraw`,
  `lfShPen`, `lfBali.page`), which the app itself no longer has. Its
  calendar page and its strength graph are left out on purpose. No scene
  has a speed limit on `site.html` and `colour.html`: one was built on request and taken out on request, with
  the sections cut by about 40%, so a swipe goes straight through.
  Medals and friends
  were scenes and were replaced on request, as were muscle targets and a
  mid-workout swap after them. What stands there now is the training plans, then
  the month, then the widgets with the Watch (`scenes.js`, `scenes.css`). The
  plans are four of the app's sixteen (`lfPlansSheet`), few on request, no two
  lighting the same muscle (chest, quads, back, glutes), whose
  Details turns the card over to its week: the app's own names, words and
  posters (2.28: the name in big letters over the body, what it trains lit in
  the picked look), painted into one canvas a card because three layers and a
  blend are too much to redo as it turns. `solva/body/` is a copy of the four
  plans' share of `lift/body`, and its licence asks for the Credits link at the
  foot of both pages, so that is never taken out. The page ends on the icon
  stepping aside and Solva sliding out from behind it, lit softly in the look's
  colour (`signoff`), on request; the widgets and Watch are drawn off
  `ios-wrapper/native`. Solva is ON the App Store (since
  November 2026), so nothing on the site says coming soon: Download sits in the
  bar from top to bottom and is the only one, on request; the foot had its own
  under the word Solva and it was taken out. The closing list (`extras`) is four features the owner
  named, each with a small drawing in place of a tick: warm-ups and drop sets,
  the cycle, the calendar as that look draws it, and friends. A change to either is made here too.
  The Instagram package is this site filmed, never drawn again, on request ("exactly
  like that"): `tools/instagram/make.sh` makes ten pictures to swipe, seven single
  posts, a 38 second Reel and eight stories out of its own scenes, so a change here
  means making it again. The small line under the globe that says where the gym
  numbers come from is left off the package and its captions, on request, and stays
  on the site. The globe's 184 million is IHRSA's count for
  2019; the 230 million often quoted was its goal for 2030, not a count.
  Three ads are a package of their own (`tools/ads/make.sh`), asked for with
  three other companies' ads as the layouts to follow: words crossed out down
  to "Just Solva." over a tilted phone, five phones on a page that takes each
  look's colour, and two phones standing on a studio floor. The words, screens
  and phone are Solva's own: the screens are the app itself, filmed being used
  and laid on a 3D phone. The only claims are free and no ads. What matters
  stays clear of a Reel's own buttons, 92 in from the sides and nothing below
  1620. The colours and Solvas in them came after the App Store's 1.21 (23
  December 2026), so they run once the next update is out.
  The first ("Just Solva.") was the favourite "by far", and stands again in the
  website's look and the app's seven colours (`site.js`, `site.py`, `site.json`,
  in the same folder): "exact same thing, we're just changing the language",
  which is the LOOK and never the words. "Notes app. Paper logs. Guesswork." and
  "Just Solva.", every place, the tilt of the lines and the phone's angle are the
  first ad's; the page is `solva/`'s black, light and Inter, and each word is
  crossed out slowly, on request. The site's own lines in it ("Guess the weight."
  and so on) were made and turned down. Everything down the left stands on one
  line, the Get Solva button included. A Solva ad looks like the site.
  A second one is told the same way, on request (`SAYS=solves` in front of the
  same two): no WORKOUT LOG, only the emblem, and the name comes out to its right
  as it does at the foot of the site. The three words crossed out stay "the big
  standout part", "Solva solves that." goes under them, and four of the site's
  headings under that, small and grey. Ticked in beside boxes, with the words
  shrunk to make room and pieces lifting off the phone, it was turned down: "I
  didn't ask for that".
  The one asked for after it is the favourite with a second half (`SAYS=plans`,
  `plans.py`): the name goes back into the emblem and comes out as "Still don't
  know? Solvas got you." (no apostrophe, on request), and four of the app's own plan posters leave the phone
  and go round it, as in the website's "Taken apart" mock-up. Before
  that the split is described to it as on the website (`describe.js`, the app
  itself), so it goes from one to the other. It has no Get
  Solva, on request: it fades out, the emblem comes back up, and it ends on
  "Completely free.", Download today and a small, thin, grey "Only for iPhone".
  THE STORIES ARE TWO PACKAGES, on request, Solva's and Solva Food's (`tools/stories`):
  six pictures and a 14 second film each, 1080 by 1920, in Ember, with an ad of two phones
  standing on a studio floor as the inspiration and not the copy. The phone is the gold
  standard one. THE TYPE IS THE WEBSITE'S, on request, never a gradient, a tag
  or a thick button. "Coming soon" and
  Download today are ONLY ON THE LAST ONE, never on the way through.
  The App Store photos are ten in ember (`tools/appstore/make.sh`, its README has the choices),
  redone on 30 December 2026 off a film of another app's being fixed: one real thing comes out of
  each, the coach's number in the app's sand on the first and the icon coming out of it on the last (never a weight plate, on request), and the last is a real review, word
  for word, never a made up one. No badges, on request. They show the new look, so they go up
  with the update that has it. The 3D Watch is `tools/watch/watch.py`, silver on request.
  The maker's page (`/v1/owner`) is totals from KV key metadata, opened by
  the key behind friend code `OWNER` and nothing else; never a name.
- `doors/index.html` — Encounters: a log of the people you meet. One
  encounter is a name, an age, what they were doing, positive or
  negative, and a note, and it can be a close with a sale amount; daily
  goals for encounters, closes and sales (`goal`, `gc`, `gs`) read on
  the day card; a day can end on its takeaways (`days`, keyed
  by date), drawn last under the day's encounters; every figure (best activity, age, time of day,
  what to work on) is worked out from that one list. It began as a
  door-knock counter and was rebuilt around the encounter on request;
  the folder kept its name so the installed link still works.
  Standalone PWA modelled on `lift/`, key `encounters.v1`. The report
  is one screen made to be screenshotted for a mentor; nothing is ever
  sent.
- `fuel2/index.html` — FUEL2, Lift's twin for food: protein, carbs and
  fat, and the energy the label prints where it is known (per.k, kcal on
  the food's base: entered first in Enter macros, read off a panel or Open
  Food Facts), else calories worked out from the three (4/4/9), water,
  breakfast / lunch / dinner, saved meals, barcode scanning (a product
  from any country: a barcode is one exact product) and food search
  limited to Australia and New Zealand (Open Food Facts, plus the
  products Fuel users shared under a barcode at the worker's
  `/v1/food/<barcode>`, read first on a scan and written from Enter
  macros with Share on; the product only, never who sent it; then
  FatSecret at `/v1/fsbar/<barcode>`, the worker holding FS_ID /
  FS_SECRET / FS_REGION, inert without them; asked
  only on a press and only after a one-time consent), and a target
  from Mifflin-St Jeor, with what Lift says you trained shown beside it. Standalone PWA
  modelled on `lift/`, key `fuel2.v1`. Lift posts a day-by-day count
  (workouts, minutes, sets, latest bodyweight — never an exercise or
  a weight lifted) to the worker's `/v1/fuel/<code>` under a pairing
  code you type into FUEL2, because two Home Screen apps on an iPhone
  share no storage and a link from one opens Safari, not the other.
  The barcode decoder is its own (EAN-13 / UPC-A / EAN-8), because
  Safari has no BarcodeDetector; it reads blurred bars down to about
  2.7 px a module, so frames are decoded at up to 1280 px wide. It reads
  a code held at any angle: the bars' direction is found from the frame's
  edges and lines are read along it, with a sweep every 15 degrees behind.
  A nutrition label is read in the App Store app only: the photo goes to
  the iPhone's own Vision text reader (`readText` on the FuelWidgets
  plugin), never off the phone, and `fuLabelParse` turns the lines into
  per-100 g figures. `tests/fixtures/fuel2-labels.json` is 294 panels
  written to break it; every one has to read. The camera is iOS's own
  document camera (`scanLabel`): one photo, squared up, its own flash.
  A camera that waited for a steady, fully-read panel was built and
  taken out: it threw away good photos whenever the energy line was
  missed. A photo fills what it read and never refuses for what it did
  not.
  The add page's Photo tile (History: Barcode scan, Copy meal, Photo,
  Quick add) reads any photo the same way — a panel, a meal-prep sticker,
  a menu screenshot — and `fuPhotoParse` turns it into ONE serving's
  macros, weight and name for a prefilled Enter macros; a panel with its
  columns named goes through `fuLabelParse`. A calorie figure is shown,
  never logged alone from a photo. The website takes the text pasted instead.
  Quick add (`fuQuickSheet`) is a calorie figure and nothing else needed,
  on request: protein, carbs and fat are optional under it, there is no
  name or brand, and nothing is kept as a food. Typed calories are the
  ones counted; left empty over macros, they are worked out. A named food
  is typed in from a search that found nothing, a scan nobody has, or a
  photo; an ingredient always is, so its tile says Enter macros.
  `tests/fixtures/fuel2-photos.json` holds the shapes, junk included.
  Enter macros checks its own boxes (`fuMacroCheck`): the three heavier
  than the serving, energy off the macros by over 15% at 17/17/37 kJ, or a
  serve column a tenth or ten times the 100 g one. Only a failure shows,
  as one line and a dashed box, never red and never a refusal. A barcode
  sharing seven or more leading digits with one you have (`fuSibling`, the
  GS1 maker prefix) offers that product's name, brand and serving.
  A scanned product's page carries a camera icon beside No and Yes (App
  Store only): it opens Fix this food on the label camera, and a reading
  `fuMacroCheck` passes is saved there and then as that barcode's food,
  which `fuLookup` finds before any database; one that fails stays open.
  Yes settles a product: it is kept in your foods, an Open Food Facts one
  is shared to `/v1/food/<barcode>` (never a FatSecret one), and that
  barcode, or any food already yours, is not asked again.
  A scan nobody has goes straight to Enter macros, one line at its top
  saying "We don't have this one yet" (it was a sheet of its own, and before
  that it opened the camera by itself); Scan label and Snap front share a
  row. The glass in its Name box searches on a press, never as you type,
  three matches at most, and one pressed fills every box by the label's own
  serving, kept under the barcode scanned. What sharing sends is said under
  the switch the first time only (`S.told`). The phone's scanner also reads
  the number printed under the bars (`sawPrint`: a check digit, a UPC's
  spacing, and the same number twice), opens zoomed 1.8 times in, and takes
  up to three stills by itself while nothing has read. No hold-still timer,
  on request. A listing with no figures (`fuOffPart`, one Australian protein
  powder in eight) goes on to FatSecret, then hands its name, brand and
  serving to Enter macros. A typed 0 is an answer, so creatine can be added;
  an all-nought food stays on the phone. A food typed in is always kept and
  always in Recently logged (there is no Save switch); only a figure with no
  name and no barcode is not. A pressed search also looks through Fuel's own
  database: the whole list comes from `/v1/foods` and is matched on the phone,
  so the words typed never reach Fuel's server. After six seconds of not reading a
  code the scanner offers Add it by hand, and at once with no camera or no
  signal, keeping the number it read. UPC-E opens out to its UPC-A
  (`fuUpcE`, and `upcE` in the plugin).
  Open Food Facts is typed in by anybody, so of its kcal and its kJ the one
  the macros agree with is kept (`fuOffK`), and neither when both are far
  off. A drink is read off its own servings (`fuIsL`) and measured in ml. A
  fix that changes only the name or the weight keeps the food's own figures
  and servings, and History logs the fixed food. Left is worked out from
  the rounded Goal and Eaten it sits under; a weight is kept to
  the gram, so pounds read back as typed.
  Say what you ate (App Store only): a microphone in the add page's search
  box. `hear` on the FuelWidgets plugin is Apple's speech reader held to the
  phone (`requiresOnDeviceRecognition`; a phone that cannot answers
  unavailable, never a server), and the website has no button at all.
  `fuSayParse` turns the words into foods and amounts, `fuSayFind` matches
  each on the phone alone (what you had, what you typed in, the built-in
  list, the cooked one unless raw is said; a word said has to BE a word of
  the name, one or many), and `fuSaySheet` shows it, ticked, to log in one press:
  never logged unseen. A row opens the food's amount page, which offers
  another food through the add page as a picker (`pk.into === 'say'`). A
  pause of 2.4 s ends the listening, as does the mic. Chosen off pictures:
  the mic in the box, not a round button over the list.
  Reported as said, shown, the mic pressed and "no match", and it was three
  faults. THE WORDS IN THE BOX ARE THE WORDS USED (`fuSayJoin`): the phone's
  last answer after a stop can be empty, and after a pause its reader can
  start again from nothing, so an empty answer changes nothing and a restart
  is added on; a stop says Got it at once and waits 900 ms at most. Words
  said TO the app are not the food (`SAY_NOT`: "log that", "in", "to
  lunch"). A word that finds nothing is tried under its other name
  (`SAY_AKA`, yogurt, toast, a protein shake), after your own foods. A row
  with no match searches on the one press (`o.go`), which sends that name
  to Open Food Facts; the privacy page says so. (It is looked up by itself
  now once searching is allowed: see below.)
  A FOOD SAID THAT IS NOT ON THE PHONE IS LOOKED UP, on report ("Smiths
  chips" said, No match shown, a typed search full of them): `fuSayLook` runs
  the pressed search's own `fuOffSearch` for the row with no press, ONLY once
  looking food up online has been allowed (`S.off`); before that the row waits
  for its tap, where that is asked. `fuSayBest` takes an answer only where it
  carries the words said: every word and the row is ticked, some and it is the
  Closest match, unticked, none and the row says No match found. The list is
  carried from sheet to sheet, so an answer repaints whichever is up
  (`items.paint`). What is sent is the food's name, never the amount.
  A NEW FOOD CAN BE SAID WHOLE, on request, as the quick way to add one no
  database has: Enter macros has a microphone third in the row with the two
  cameras (`#fuOwnSay`, App Store only), `fuHearOnce` is one listen for a page
  that is not the add page (a 3.2 s pause, since figures are read off a
  packet), and `fuSayFood` turns "original chips by Smiths, 148 calories, 2
  protein, 14 carbs, 9 fat, 27 grams" into the boxes. WHICH SIDE THE FIGURES
  ARE ON IS DECIDED ONCE FOR THE SENTENCE: it is read both ways and the reading
  that gives more of the four a figure is kept, a tie going to the number
  first; a macro's word with no figure beside it is part of the name (a
  protein bar). The brand is what follows "by" or "brand", or the front of the
  name where this phone already has that brand. `fuSayFill` fills only what
  was said, and nothing is kept until the button at the foot is pressed.
  THE MICROPHONE IS IN THE ADD PAGE'S SEARCH BOX AND NOT ON THE MAIN SCREEN. One
  stood between the bar and the plus on every screen, on request, and was taken
  off on request ("for now"), after five other places were drawn: top of Today, on
  each meal, above the plus, the middle of the bar, a line under the ring. Try
  again still opens the add page listening (`o.hear`).
  THE MEAL SAID IS THE MEAL IT GOES TO (`fuSayMeal`: "for breakfast", "to my
  snacks"); with none said it is the clock's.
  REMOVING IS SAID THE SAME WAY: a sentence that OPENS on remove, delete, clear
  or undo never adds. `fuSayRmItems` looks for each thing said in that day's
  entries, the meal named or this meal first and the newest first, a calorie
  figure being the quick add of that size and "that" the last thing logged, and
  `fuSayRmSheet` shows them ticked: nothing is taken off unseen, and one press
  removes with an Undo. On Enter macros the same words empty a box
  (`fuSayClear`, `fuSayWipe`): "remove calories" the energy alone, "remove
  protein and fat" those two, "remove all" every box, each with an Undo.
  A FOOD NOTHING HAS IS SAID OFF ITS PACKET: its row carries a microphone beside
  the search, which opens Enter macros with the name in and listening (`o.say`),
  and what is added there comes back as that row at the amount said. THE
  CALORIES OFF THE BACK AND A NAME ARE ENOUGH there now: Enter macros refuses
  only when there is neither energy nor a macro.
  THE AI IS THE FALLBACK AND NEVER THE READER, on request, to make the voice
  the strongest thing here. The rules read every sentence first, on the phone.
  Where they are left with a food they cannot place, or with nothing, the same
  words can go to `/v1/ai/food` (`fuAiFood`, the worker's `aiSay`, Llama on
  Cloudflare through `aiGo`, forty a day a caller under its own letter so a
  day of logging does not spend Solva's twenty). ONLY ONCE ALLOWED (`S.ai`,
  `fuAiAllowed`): until then the list offers one line, Have an AI read this,
  and that press is the consent, TWO SHORT LINES on request (it went in as two
  paragraphs). What leaves is the words on the screen and nothing else. IT
  NEVER SAYS A FIGURE THAT WAS NOT SAID: it returns names, amounts, the meal and
  add-or-remove; calories and macros come from the phone and the databases
  (`fuAiItems` finds each by `fuSayFind`). Its reading replaces the rules' only
  where it places at least as many foods, never a list changed by hand
  (`items.touched`), and the line under the list says which happened: read by
  the AI, the same way, no food, spent, or unreachable. A removal it reads
  opens the remove page with the names handed over whole (`o.names`), never as
  a sentence to split again. The switch is AI, in Settings on You: in the app always, on the
  website once it has been allowed there.
  A SHEET OVER A SHEET HAS ITS SHADE OVER THE FIRST (`.fu-scrim.is-on`), and a question is asked once
  (`fuAskS`), found by a check asked for as "opens, closes cleanly, nothing overlaps": Leave without
  saving read as more of the card behind it, every button on that card still pressed, and a double tap
  left a second one on the main screen. THE SCANNER FADES OFF WHAT IS ALREADY UNDER IT (`api.close`,
  `api.cancel`, `fuScanOver`): the page goes back first, whole, or You showed through between. What the
  server would refuse (over 105 g in 100 g) is refused on the card, never called saved and then taken
  back under the camera; one it still refuses opens to be fixed when scanned again. ONE CAMERA AT A TIME:
  a second Scan label took the first one's place in `scanHost`, and Save and Cancel on the one in view
  did nothing, so `whenClear` answers cancelled rather than put a second one up.
  BESIDE A SMALL MENU IS NOWHERE (`.fu-popx` takes the click itself): it closed as the finger landed, so
  the tap went on to what was under it, and beside Which meal? that was Log. And the second half of a
  double tap never drags a bar that came up under it, which is why a pointerdown is watched as well as a
  click: Food goal tapped twice moved the Macro balance with nothing said. Solva's questions dim the sheet
  they are over the same way (`lfSheet`'s `over`). All of it was run in WebKit 16.4 to 26 before it shipped.
  SCAN MY PANTRY (`fuPantry`, `fuPanCard`, `S.pan`), on request, built as drawn: Products on You is a
  page of its own, how many this phone has added, a list, and one button. It scans; one Solva Food or
  Open Food Facts has says so and the scanner stays; one nobody has opens the label camera, then the
  front, then a small card, and Save and scan next puts the scanner back saying what was saved (`title`
  and `note` on `scanBarcode`). Per 100 g always, nothing logged and nothing kept in your foods. A press
  on one in the list fixes it and sends it again; Not added is one the server would not have. It took
  the place of Enter macros' `seed` way. A separate agent went over it before it shipped, on request, and
  these came of that: NO SIGNAL IS NOT NOBODY HAS IT (`fuLookOut`'s `sure`), since saving over a miss
  wrote over what somebody had already added; the scanner stays up through a run (`stay`), and the phone's
  own never reads the one just done again (`skip`); leaving with something typed asks; a drink goes by
  100 ml; and ENERGY TYPED THAT CANNOT BE KCAL IS READ AS KJ (`guess`), because packs here lead with kJ
  and 265 typed in a kcal box went out four times over. ONLY ONCE ALL FOUR BOXES ARE IN, and by which unit
  is nearer the macros: asked after each box, a right 89 became kJ on the way. A box left empty is asked
  for. The words on a button are rewritten only when they change, or the tap that leaves a box is lost.
  A figure ten times out is only named where the serving could
  hold it (`fuMacroCheck`): 20 g of protein in 100 g was offered as 200.
  A REAL FOOD ONE LETTER FROM ANOTHER IS NOT A MISTAKE: "2 beers" was a rump steak and "pasties" pasta,
  ticked. Sure is judged on the singular, and the front of `TYPO_X` is the ones seven hundred food words
  turned up. A WORD SAID HAS TO BE A WHOLE WORD OF THE NAME
  (`fuSayWordRe`), where it only had to start one: rums were rump, peas peanut butter, rolls rolled oats; and
  one that is another food by itself has to be what the name ends on (`SAY_MOD`: olives are not olive
  oil, cream not full cream milk). A ham and cheese sandwich is one sandwich (`SAY_BUN`); commas or a count make Enter the meal;
  the row waits for a pause, since half a word is another food, and its total says what it leaves out.
  A WHOLE MEAL CAN BE TYPED, on request, off another app's adverts ("Type it. Don't worry about
  typos"): `fuTypeMeal` reads the search box with the voice's own reader, and where it holds more
  than one thing or an amount one row (`#fuTypeGo`) goes over the results and opens the same list
  (`fuSaySheet`, `o.typed`). It is offered and never in place of the search, since "ben and jerrys"
  is one food; Enter takes it where an amount was typed or every food in it is known.
  A WORD SPELT WRONG (`fuTypo`) IS PUT RIGHT ONLY WHERE IT WAS TYPED, never in what the phone heard,
  whose words are spelt already. One letter out in five or more is sure; one in four or two in eight
  is a guess, shown as the closest match and never ticked, or milo is milk and cheezels cheese. One
  food misspelt is Did you mean over what is on the phone; the box and the online search keep the
  letters typed, and the corrected words are searched only on a press.
  THE FOODS THAT COME WITH THE APP, on request ("try add all fast food", "pull as many figures as you can"):
  `fuel2/foods-eat.txt` is what 21 places to eat publish and the everyday foods of AUSNUT 2023, portions and all;
  `foods-shop.txt` is 52,000 packets by barcode off Open Food Facts, only where the energy is what the macros come to.
  Both are made by `tools/foods` and never edited by hand, asked for by a stamp of what is in them (`BKV`), read into
  memory and searched on the phone (`fuBkSay` said, `fuBkType` typed, `fuBkCode` scanned): nothing said or typed leaves
  for them, and `foods-credits.txt` says whose they are, which two licences ask for. A place's own figure is used as
  printed, but for Hungry Jack's mayonnaise, whose printed energy is a quarter of its own fat's; KFC prints kilojoules
  and nothing else, so its rows say calories only. McDonald's and KFC refuse automated visits: leave them alone.
  A place said is that place's food; with nobody named the plain food goes first; some of a name is the closest match
  and NEVER TICKED. A word that is only in one of a food's other names is not that food (mayo, the chicken and mayo
  sandwich). Every other test reads the app with the lists held back.
  A SHOP IS WHERE IT WAS BOUGHT (`fuSayShop`), on report: "chicken from Woolworths" was Woolworths Chicken Stock, ticked. A
  shop's packet is the food only where the packet is called exactly that; otherwise it is the plain food, with that shop's
  packets behind it. The dry rice and pasta packets wait behind the cooked. And a maker's packet that only tastes of the food
  said (`BK_ELSE`, `BK_MEAT`) is the closest match, never ticked.
  A STRETCH THE PHONE SENDS AGAIN WITH A WORD PUT RIGHT IS SAID ONCE (`fuSayTwo`), on the same report: "some sauce" came back as
  "some ABC sauce" and the mayonnaise was logged twice. What the two share is counted in order; another food is another stretch.
  HOW PEOPLE TALK, AND WHAT THE PHONE MISHEARS (`SAY_HEARD`), found by an agent sent to trip it up before it went live, on
  request: a time is not an amount ("around ten I had a latte" was ten lattes), "last night I smashed a parmi at the pub" is
  a parmi, "mic chicken" and "to eggs" are put right, and a spoon goes on things, never the cup the survey lists first
  ("two sugars" was 1,150 kcal). "For nuggets", "bun me" and "asahi" are said for themselves and are left. A packet that
  prints no serving is never 100 g ticked, nor is a pizza shared. A pause that starts the phone's reader again keeps
  what came before (`fuSayNewStart`), and removing takes the thing itself before a thing with it in. Never a lookbehind
  in a pattern here: an older iPhone cannot read the page at all.
  THE PLUS AS A MICROPHONE (`S.orb`, `fuOrbOpen`), on request with a picture, off until Mic button is turned on in
  Settings and only where the phone can listen: one press listens, a pause ends it, and the list is up to be checked.
  THE ORB IS A BALL OF THE APP'S OWN SAND (`fuOrbGl`), on request, picked off four (folds of light in glass, a ring of light,
  sand, a soft glow) once the app had its black page: pale grains on top, the app's colour underneath, clear in the middle. The
  first, off a picture, was rings and "bad quality"; the ball of glass after it went for this. It moves as you talk, on request:
  it swells and its grains ripple with the voice (`level` from the iPhone, the loudness alone, kept nowhere). `fuBall` is the same
  ball drawn the plain way: the button in the bar, and the large one on a phone with no graphics chip to give.
  IT HOVERS WHILE NOBODY IS TALKING, MOVES ABOUT AS IT PICKS YOU UP, AND FADES INTO WHERE IT IS GOING, on request ("it doesn't
  just instantly switch to the next page"): one path all the way, wider and quicker while there is a voice, the words with it, and
  still under an answer's figure. Then (`to`) the words and the ball go on their own page, the next page is built whole with nothing
  in sight, and it comes up: search, scanner, list and removal alike. Nothing under it can be pressed until it is well in sight.
  THE WORDS IN IT ARE SMALL, FADED AND NEVER BOLD, on request: 18 points in the sand's own pale tone (`--sand`), none of the
  app's colour and no light behind them. At 24, tinted and glowing they "just feel wrong". A WORD COMES OUT OF THE SAND, picked off
  three: grains gather where it will be and it is plain letters after (`grains`); the ones already there glide to their new places.
  TWO LINES AT MOST, on request, the newest two: the ones before them break back into sand and run UP into the top of the ball
  (down, they fell through the line taking their place). ALL OF WHAT WAS SAID IS ON THE PAGE AFTER, on request. An answer's
  figure is the same tone, and its chart is Progress's thin lines. NOTHING IS WRITTEN UNDER IT, on request: a line of things to try went by there.
  Only what has gone wrong goes there (`tell`). THERE IS NO SEARCH OR SCAN BUTTON, on request: "search bar" or "barcode scanner" is said,
  however it is put (`fuSayOpen`). It opens ONLY ONCE YOU HAVE FINISHED TALKING AND ONLY WHERE IT MAKES SENSE, on request:
  opening the moment the word was heard was turned down, "I scanned it already" opens nothing, and a food said beside it is kept.
  THE BUTTON IN THE BAR IS THE SAME SAND AND MOVES TOO, on request ("so it doesn't look like a stock photo", "the voice icon needs
  to match in with it"): the ball turns and the voice bars in it are grains as well, twenty drawings a second at most and none
  while a page is over it.
  WHAT WAS SAID IS OVER THE LIST, SMALL, AND THE WHOLE OF IT (`fuSaidBub`), on request ("you should see everything that you
  said"): the sand's own tone, no box, beside a small ball of the same sand that GOES ON TURNING AND FLOATING, on request ("still
  moving like it's idle"). It was a grey speech bubble, two lines and a press for the rest. Typed words have no ball. A TICK
  THERE IS A WHITE MARK WITH A SOFT LIGHT BEHIND IT, picked off three (sand ticks, and the total written in sand, were the others),
  in the app's colour, and red on the page that removes.
  A WORD HEARD WRONG IS PUT RIGHT WHERE IT STANDS (`fuSaidFix`, `fuSaidRedo`), on request ("what if the ai miss hears you"): the
  words over the list are pressed, the one under the finger is picked out to be typed over, and Done reads the sentence again.
  A pencil after the last word is all that says so. While it is open the button at the foot is Done and the list is out of
  reach: nothing is logged off words that are not yet right. A row whose words did not change is the row you had, choices and
  all; the meal, the day, a removal or a question come out of the new words as if they had been said.
  SAY "REMOVE" WHILE TALKING AND WHAT WAS JUST SAID GOES (`SAY_WIPE`, `fuSayWiped`), on request ("in case I can see that it's
  wrong"): the words go back into the sand, it says Removed. Go again, and it goes on listening. Only where the word ends what was said and
  nothing follows for 0.8 s; a sentence that OPENS on remove is still about the day, and nothing logged is ever touched by it.
  The phone keeps sending the words that went, so only what comes after the last of them counts (`fuSayAfter`).
  It is also to ask out loud in a voice that is not like Siri, with voices to pick in Settings: neither is built yet.
  THE MICROPHONE ANSWERS AS WELL AS LOGS, on request ("just use it to ask for stats from the past 3 months", "as well as
  logging"): `fuStatRead` reads a question by rules, `fuStatWhen` the time in it, `fuStatAns` answers from this phone's own
  record and never changes anything. Voice that ran every setting was offered and narrowed to this. The figures are Progress's
  own (an average is over the days with food on them, three months is 90 days), and the suite holds the two equal. NOT SURE IT
  IS A QUESTION MEANS IT IS FOOD: with no question word, every word has to be one of a question's (`ST_FILL`). "And protein"
  changes the last question (`fuStatNext`). What it cannot read goes to the free AI only once that is allowed, WHICH ONLY PUTS
  THE QUESTION IN PLAIN WORDS (`ask` from `/v1/ai/food`), read again by the same rules: it never sees or says a figure of
  theirs, and a number it added is refused. `tests/fixtures/fuel2-ask.json` is each question with how it reads.
  WATER SAID OR TYPED IS WATER (`fuSayWater`): a row of its own on the list, a glass 250 ml, a
  bottle 600, and logged to the day with the foods, one Undo for both. Coconut and tonic water are
  foods.
  A NAME SAID WITH ITS CALORIES IS A FOOD, NOT A QUICK ADD, by the rules alone:
  "pizza 800 calories 30 protein" was logged as 800 with the pizza thrown away.
  It is a new food with exactly the figures said (`fuSayNewFood`), kept as one
  of yours when logged; with no name it is the quick add it always was.
  A CALORIE FIGURE SAID IS A QUICK ADD, on request ("can 5000cals"):
  `fuSayParse` reads a number beside cal / cals / calories / kcal / kJ as
  `qk`, thousands said as words included, and `fuSayItems` makes the Quick
  add tile's own entry of it: calories and nothing else, shown on the list
  first, its row its own tick, and nothing kept as a food.
  HOW IT IS SAID IN ONE BREATH, found by a night of sentences run through the
  page, each fault seen before it was fixed. Dictation hands over no commas, so
  SEVERAL AMOUNTS ARE SEVERAL FOODS ("200g chicken 150g rice", "3 eggs 2 toast
  1 banana"): a name takes the amount beside it, a weight after a count is that
  food's weight, and one amount is still one food ("rice 150 grams cooked").
  A THING TAKEN BACK IS TAKEN BACK (`SAY_ISFIX`: "no wait", "actually", "make
  that", "sorry"): what follows replaces the amount or the food before it,
  unless an "and" came between. Three quarters, a third, a dozen and "point
  five" are numbers. A nought, a number or an "and" inside a name stays in it
  (Coke Zero, 7 Up, Up and Go: `SAY_KEEP`). "ON" IS TWO THINGS AS "AND" IS:
  eggs on toast are eggs, and toast; a thing neither half of which the phone
  knows ("corn on the cob") stays one row to look up. ONE DISH SAID WITH ITS
  CALORIES IS ONE NEW FOOD ("mac and cheese 500 calories"); "a" before the
  second makes it two.
  A SERVING THAT COUNTS TWO OF A THING IS COUNTED BY WHAT WAS SAID
  (`fuSaySvN`): two Weet-Bix were 66 g, since "2 biscuits" was taken as one
  each, and half an avocado a quarter. A SIZE SAID PICKS THE FOOD'S OWN SERVING
  (`SAY_SZ`: a large flat white, the small tin) and is left out of the search
  where the name with it in finds nothing. A FOOD NEVER HAD, WITH NO AMOUNT
  SAID, IS ONE OF WHAT IT COMES IN, in the voice list only: "toast with butter"
  was 100 g of butter, ticked. Where its only other amount is a bare 100 g it
  is its first countable serving (a teaspoon, a slice, "an avocado" a whole
  one); had before, it is still what you had.
  "Remove everything" lists the day, "clear dinner" that meal and "the last
  two" the newest two, every row ticked to be kept or not, nothing off unseen.
  MACROS SAID AFTER THE CALORIES ARE THAT FOOD'S, across a comma or an "and":
  "a muffin 400 calories, 6 grams of protein, 50 carbs" was a muffin, 6 g of
  whey powder and two rows of nothing. With no name they go with the quick add
  (`qm`), as the tile's own can. "Worth of rice" is rice; a meal's word or
  "snack" beside a figure names no food (`SAY_NFX`, `SAY_NFN`).
  A MEAL NAMED ENDS THE FOOD BEFORE IT (`SAY_MEALW`, one list for the reader and
  for `fuSayMeal`): morning tea, afternoon tea, smoko and dessert are snacks,
  brunch breakfast. "Tea" is dinner only after "for": milk goes in tea.
  A COUNT IS NOT ALWAYS A COUNT OF SERVINGS: eleven almonds were eleven
  handfuls (2,053 kcal) and ten prawns a kilo. Five or more of a food measured
  by the cup or handful, with no measure said, is one of its serving, and a
  count of a food that is only weighed is what you had. "Two fifty grams" is
  250, "1/3 cup" a third, a cup and a half one and a half.
  A PANEL READ OUT LINE BY LINE (`fuSayFood`): sugars, saturated fat, fibre and
  sodium take their own figures and are dropped (`SAYF_X`), or every macro
  after them was one line out; "energy" is no name. "Coles brand rolled oats"
  still reads as the brand following the word: it cannot be told from "original
  chips brand Smiths", so the rule above stands.
  "Take the banana off" is "take off the banana" (`fuSayRmT`), there and on
  Enter macros, where it was typed into the Name box.
  ONE PRESS IS ONE PAGE. Opened to listen, the add page's list is out of reach
  from its first frame: the listening starts 320 ms after the page, and the
  second tap of a double tap on the microphone, or on Try again, opened a
  food's page with nothing listening. Log and Remove answer once: pressed
  twice in one task they logged twice, and Remove's second press took the Undo.
  ON A 320 PHONE the search field's own width pushed the microphone out of the
  box and half off the screen (`min-width: 0`).
  THE AI'S FIGURES ARE CHECKED ON THE PHONE (`fuSaySaidNums`), not left to its
  instructions: a stubbed reply with 450 kcal for "a zzqq pie and a coffee"
  made a new food of 450, ticked. A calorie figure is kept only where that
  number was said beside calories or kilojoules, a macro beside its own word.
  Its answer is never read under your hand: landing while a row was open it
  replaced the list and the amount then chosen was gone. It is kept
  (`items.aiF`) and read when the list is back, unless you changed it, and
  never asked for twice. The offer pressed twice is one question.
  SAID TO THE APP AND NO FOOD AT ALL (`SAY_ASK`): "I burned 500 calories" was a
  new food called Burned, "my goal is 2000 calories" one called Goal. Calories
  burned or left, a goal, a question are no food; "set of ribs" still is.
  WHAT DICTATION WRITES: an accent is read without it (`fuSayPlain`), "w/" is
  with, "+" and, "2 percent" 2%; "two 100 gram chicken breasts" is 200 g;
  "200 grams, chicken" is that chicken; "12 inch" is a size; M&Ms, mac and
  cheese, salt and vinegar and 7-Eleven are kept whole (`SAY_KEEP`). One
  letter said is that letter, not every food beginning with it.
  YOUR OWN FOOD NAMED EXACTLY WHAT WAS SAID GOES FIRST AMONG YOURS: "2 eggs"
  was the Egg fried rice had after the Egg. A food of yours with an "and" in
  its name is one row across the "and" and a comma, at the amount said
  (`fuSayAndRe`): "2 bacon and egg rolls" was two rows. Removing, the run has
  to be an entry's whole name: "remove the bacon and egg roll" also offered
  the bacon beside it, ticked.
  ON ENTER MACROS "per pie", "each", "a slice" after the figures is what they
  are for, never the name: it replaced the name already typed.
  WHEN UNSURE, UNTICKED AND VISIBLE beats ticked and guessed, on report. A
  measure the food has no serving for was its 100 g, ticked: a tablespoon of
  butter 733 kcal. A spoon or cup is worked out from the one the food has (four
  teaspoons to a tablespoon, 20 ml; a cup 250 ml), or is ml of a drink; any
  other measure of a food never had, a bare 200 of a food kept by the serving,
  and any row over 3,000 kcal, is listed with "Set the amount" and left
  unticked (`ask`, `fuSayBig`). A calorie figure over 9,000 is no food: it was
  kept as a Quick add of 0, live to log.
  Two, or half, of a food you weigh and have logged is that many of what you
  logged; five or more, and a food never had, are not multiplied (the prawns).
  THE PLAIN FOOD SAID COMES BEFORE A FOOD OF YOURS THAT ONLY HAS THE WORD IN
  IT, which narrows "your own foods first" to a real match: with a Milk
  chocolate bar saved "milk 200 ml" was the bar, with Banana bread "a banana"
  the bread. Where a built-in food IS what was said (its name before the comma
  ends in those words; toast read as bread), it goes first and yours is
  offered under it. Yours is still first where it is that food: named exactly
  that, or that plus only words for how it comes (`SAY_FORM`: Chicken thigh
  fillets, Lite milk), its brand, or the built-in food's own words. With no
  built-in food that is the thing, yours is first as before, except a dish
  (`SAY_DISH`). A weight said of a food kept by the serving is never thrown
  away unseen: a food that can be weighed is taken first, else the row is
  unticked with the amount to set. `tests/fixtures/fuel2-say-own.json` holds
  71 pairs. Known: a brand written into the name ("Coles lite milk") is not
  read as that milk, and "almond milk" saved is not "milk".
  "Set the amount" stays at full strength on its dimmed row. "Yesterday's
  leftover rice" is a food, not a day.
  "Yesterday" said files to yesterday, and the title and the toast name it
  (`fuSayDay`). Two meals in one breath still go to one, and the list says so
  (`fuSayTwo`): each item to its own meal is not built. More than twelve said
  is twelve listed and a line for the rest. Where the AI read fewer foods
  than were heard its line gives both numbers.
  Removing: "clear breakfast and lunch" is all of both, "the last two eggs"
  the newest two eggs, and words that name nothing ("remove yesterday") find
  nothing rather than offering the last thing logged, ticked.
  `tests/fixtures/fuel2-say.json` is every sentence from the rounds with how
  it reads on a phone that has logged nothing. A reading changed on purpose is
  changed there with it (`night/gen.js` wrote it; the check rebuilds the row).
  A SECOND MYFITNESSPAL FILE REPLACES ONLY WHAT IT COVERS, on report: every
  earlier import was taken out first, so the next 26 days left 26 of 116 and
  the weigh-ins file left none. A meal already here with the same figures is
  left as you left it, amount and all; only on days the file has food for are
  imported meals it lacks removed. A weights-only file says its weigh-ins.
  RESTORE REFUSES WHAT IS NOT A BACKUP (`fuIsBackup`), on report: the only test
  was that the paste had a "log", so {"log":5} said Restored and the record was
  gone. The log has to be days by date; one with no days has to carry the lists.
  A SECOND TAP IS DROPPED WHERE IT LANDS ON SOMETHING ELSE (`fuTapAt`), on report:
  the plus tapped twice logged the food whose + rose under the finger, and Add on
  the water sheet took a glass off. Within half a second, in the same place, on a
  different control, a finger tap does nothing; the same + twice is still two
  servings. And `fuSheet` asked for the same id within 600 ms builds one that never
  goes on the page: handed the first one back, a second recipe editor took over its
  way out and leaving stopped asking about changes.
  A FAILED SCAN IS ASKED ONCE: the same code is skipped until it has been away from
  the camera for a second and a half, or the message was never seen.
  SUPPLEMENTS ARE BUILT IN (`SUPS`), asked for off Supplement Mart's page and
  told "they need to be right". Their own site is not the source: its terms
  forbid copying it. The products come from Open Food Facts and EVERY FIGURE
  WAS READ OFF THE PHOTO OF ITS LABEL, because listings were wrong by half.
  No readable label, no row; add one the same way, never from a listing. A
  scan takes the built-in one before Open Food Facts and after what a Fuel
  user shared; said aloud, one needs its maker's name.
  Water is the add page's fourth tab, `fuWaterBody` shared with the sheet.
  The four tabs run end to end, on report: they start with the search box and
  end with the tiles, the room between shared evenly (`.fu-atabs`).
  ITS WEBSITE (`fuel2/about`) IS IN THE LANGUAGE OF SOLVA'S, on request ("make the website look more like our theme"): one black
  page, one light behind the part being read, ashes, and the app's own things to press, the ball of sand first, hearing a meal.
  A meal logged from the list there is in the ring further down. `app.js` in it is cut out of the app by `tools/food-site/parts.py`
  and never edited; the App Store address goes in `STORE` in `site.js`. It was violet, with cards and flat phones.
  Its privacy page is `fuel2/privacy.html` and You links it absolute,
  in a new tab: a Home Screen app has no back button, so a page opened
  inside it cannot be left. Its App Store shell is `fuel2-ios/`, Lift's
  wrapper without the widgets, built by `fuel2-testflight.yml` under its
  own `FUEL2_BUNDLE_ID`; the listing, icon and screenshots live there. The
  icon is a flame with Lift's own heavy bar cut out of it, on the same
  ember glow as Lift's, so the two read as siblings: both are written
  to every size by `tools/make-icons.js`, never edited by hand.
  EMBER IS THE ONE IT STARTS ON AND THE ONE THE APP STORE SHOWS, on request
  (the same as Solva; it was violet, then gold): the built-in iPhone icon, the
  website's icons, the picker, the app's colour and the widgets of a phone
  that has chosen nothing. So nothing stored is Ember, and Gold (`gold`) is
  written down when picked.
  THE WHOLE APP HAS SOLVA'S NEW LOOK, on request ("switch that theme over onto our food app"), agreed on a mock-up of
  every page first. DARK ONLY, as Solva is: `data-mode` is always `dark`, the shell says so, and `tests/names.js` holds
  both apps to it (the light face last stood in 51f90724). Pages are black and only Today is lit, by Solva's own breathing
  light in the app's colour (`fuBreath`, `#fuGlow`); a card that takes something away has the same light in red (`fuAsk`,
  `.is-rm`: the white button does it, Keep it is words under it). The streak's number and the totals at the foot of You
  are Solva's sand (`fuSand`). BOTH ARE SOLVA'S CODE BROUGHT OVER, so a change to `lfBreath` or `lfSand` is made here too.
  EVERY PAGE WAS GONE OVER, on request ("anything that looks out of ordinary or doesn't look clean, fix it ... every page
  like switches cleanly"), and these hold for the next one. ONE PAGE FADES OFF THE NEXT (`fuSwap`, `.is-gone`): the new one is
  whole at once under it, where each step went by way of black. A food's arrow goes back to the list with what was typed in it,
  and logging goes on out (`done`). A page and a card do the same (Copy
  meal), and Back tapped twice goes back once (`fuTapAt` knows which page a button is on). A height or an age that cannot be is put back, never
  saved: it had wiped the whole target. THE HEAVY WORK WAITS FOR WHAT IT IS ON: the sand is cut once its card or You is up (`wait`
  on `fuSandRun`), and the big food list is read 5 ms at a time, after the add page has risen. What scrolls under a page's
  heading fades (`is-under`), a title is one line at 320, Calendar and Progress leave no sliver to scroll
  on a phone 830 tall or more (a shorter one scrolls, or its last captions end in the bar's dark), a tick is the lit
  one (red where it takes away), and a row's amount is never what is cut to make room (`fuLead`). 1.4 of a serving is
  1.4 servings; a 750 ml bottle is 0.75 L (`fuWx`), a day's total still to a tenth.
  THE SAND HAS NO BOX, on report ("where the sand comes up u can see its in a box"): a number's grains fly in from well outside
  it and were cut in a straight line at the end of a strip its own height. Its canvas is as tall as they fly, behind the words, what
  nears an end of it fades out (`E`), and the cloud it starts as is round (`Q`). Nothing round it may clip it. This part is this app's own.
  TODAY'S COLOURS WANDER, slowly, on request, where Solva's swell in one place: the heavy side swings across the top and
  back in half a minute, the pale place and a deeper shade go about (`Z` in `fuBreath`, this app's own; the red card has
  Solva's as it is). The pale place is kept above the words, which cannot be read on it.
  They stop when they cannot be seen, are still under Reduce Motion, and with no graphics chip a plain light stands in.
  Lists are hairlines and never cards, a pop-up is near black with its title large on the left, a page's title is under its
  arrow, a foot is one white button with the other way as words under it, an icon that is on is lit from inside (`.fu-it`).
  The bar is icons on the page with no words, the plus or the microphone in the very middle of it. The suite holds light and
  sand still (`window.__fuCalm`) but for the one section that passes `live: true`.
  Where a note below says a light face, a card round a list, a bar or a dash, this is what replaced it.
  The Home Screen icon is one of Solva's, on request, with the flame in
  the bar's place (`FU_ICO`, `fuel2.icon.v1`, drawn by `make-icons.js colours
  fuel2`): picked in Appearance and asked of the phone by `setIcon` only ever on
  a press. THE APP'S COLOUR IS THE ICON'S AND THERE IS NO OTHER WAY TO PICK ONE,
  on request ("the colors should just be used with the icons now"): `fuIcoCol`
  in the head has three figures an icon, Solva's own: the colour, and the two lighter shades the macros
  are drawn in, held equal to the widgets' by `tests/names.js`. The bar of hues and the four plain
  colours were taken out of Appearance "for now", so a colour somebody had off
  the bar is still on their phone under `fuel2.accent.v1` and nothing reads it.
  SOLVAS IS PUT AWAY, as in Solva: Appearance offers seven, whoever had it is on Ember with the choice
  kept, and `fuel2.lookshow.v1` = `1` shows it on one phone. It is the whole Solvas LOOK
  (`fuSolvas`, built in the head while `fuel2.icon.v1` is `solvas`, so there is
  one choice and no second key), Lift's own terraces, frond and night map
  character for character, black with green hills, Lexend from the app's own folder. It owns every colour while it is on,
  and a tracked day on the calendar is a leaf. Another
  icon's press takes it off whole. THE WIDGETS WEAR WHAT THE APP WEARS, on
  request, as Solva's do (`fuWidgetLook`): the snapshot carries `tint` for the
  ring, three macro colours, and `skin`: the page, the glow from its foot, the
  headings and the water, which goes with the icon too. `FU_WL` is Solva's own
  palette for each icon, held equal to `Looks.swift` by the suite.
  Solvas sends `sv` and its light or dark, and
  draws a wreath, blocks and waves that rise with the day's water.
  All of it is optional in `FuelSnap`. Its Solvas
  sun sits off to the side, because a pale flame tip on a pale sun is one shape.
  Its widgets (Calories, Macros, Water) are `fuel2-ios/native/FuelWidgets`,
  fed by `capacitor-fuel-widgets` through `group.<bundle id>`: the page
  sends today's totals already worded in your units, and tomorrow's empty
  day so a widget turns over at midnight unopened. Never a food's name.
  THE STREAK IS A FLAME AND ITS NUMBER AND NOTHING ELSE, on request, at the end of Today's line, and a press opens
  a card (`fuStreakOpen`): the days in a row in sand, this week, the best and how many days are logged. It counts days
  logged, and is about food only: a mock-up with Solva's period days on it was sent back. A streak mark, the day one is
  reached, is still the message chosen off three (`fuDbd`): it springs out of the streak, seven days tick one by one,
  today lands last and the count goes up with it, then it goes back in. It dims nothing and
  a tap sends it away. It is that card, small, on request ("Make this match our theme the streak part"): near black, a light in the corner, a lit flame, a faint point a day until its lit tick comes, all in the app's colour, where it was a grey box of solid discs. Each tick is a tap you feel (`tap` on the FuelWidgets plugin). The friends' card
  stays only on a friend's page, one plain colour a rarity (`FU_MYTHC`): the rainbow and the
  foil shine were taken out on request.
  A cheat day is a mark on a date and changes no figure: the slice at the
  top of Today puts it on (`S.cheat`, a list of dates, in the backup, never
  sent), and it is pink on the button, the ring, the day's point in the week and
  the light behind its date on the calendar, whose Cheat days icon shows them alone (a slice or
  any symbol there was turned down). `--ch` goes teal when your
  accent is near the pink, the way training goes blue near its purple.
  Today is the week's dates, a gauge and open meals, chosen off pictures of
  another app's logger: seven dates, each in a ring that fills with its day
  (a date takes you to that day, one ahead cannot be pressed); an open arc
  with what is left in it, eaten on its left and the goal on its right,
  training a line under it; a line a macro; and each meal's foods listed on
  its card under a plus (`fuTodayRow`, its own class, never the meal page's
  `.fu-ent`, since both are in the document at once; a press on one opens the
  meal, on request, not the food). Protein, carbs and
  fat are shades of your accent; with none chosen they are coral, teal and
  gold, where they were three browns.
  TODAY'S SUMMARY IS THE RING BESIDE ITS MACROS (`.fu-sum2`), chosen off four
  layouts drawn over the real screen (a number and a bar, a big ring, this,
  and a ring a macro): what is left in a WHOLE ring on the left, a line a
  macro down the right with its figures at the line's end, and under a rule
  the sum read across, eaten, what training added, the goal (`.fu-tot`). It
  replaced the open gauge with a figure either side over three columns, and
  the alignment pass made on that the same day. The week card is its seven
  dates alone: its heading went, the count of days on target is still said to
  a screen reader, and the streak stands beside Today (`fuStreakTag`, today's
  page only, the number and flame alone under 385px). It follows the accent
  as before. A friend's day and the target card keep the gauge and the three
  columns (`.fu-sum`, `.fu-mac`): the new rules are `#fuSum`'s own. The bar
  and its plus end where the cards end.
  TODAY IS ONE RING NOW, AND WHAT EXPLAINS IT IS FOLDED AWAY, on report ("it's
  just a lot going on, especially that with the cheat meal thing at the top"),
  chosen off five drawn over the real screen (one number, this, a solid colour
  card, a slim bar, the week as bars). It replaces the summary card and the
  week card above, and the meals under it were left alone on request. What is
  left in a wide thin ring on the page itself, no card, and the macros as three
  figures under it with no bars (`fuMacFigs`). The ring is one thin line of light on a canvas
  (`fuRingDraw`), white at its head with a bloom there. THE RING IS A PRESS, on request: it opens a card in the middle
  (`fuCalSheet`, figures from `fuCalFigs`) WRITTEN AS THE SUM IT IS, on report
  ("my goal and eaten don't make sense"): the goal, eaten taken off, and under a line what is left,
  or Over; four icons side by side with eaten first never said how they came to the ring. Each row
  keeps its icon and goes to the goals, the diary or Solva; training and the cheat day stand clear
  under the sum, since they change no figure, and the slice lights.
  TRAINING IS SHOWN AND NEVER COUNTED, on request ("The training should just be there for visual
  purposes"): what a session burned was added to that day's goal and to its carbs, and `fuTarget` gives
  the same goal every day now. `fuBurn` is a figure to look at: the card, the diary's line, Progress and
  a question asked out loud. PAST THE GOAL IT SAYS WHAT WAS EATEN, on request ("the actual
  calories consumed"), where it said how far over; up to it, what is left. The widgets
  say the same. An arrow under the ring that dropped the same four down
  the page was built first and replaced by it. The week is seven letters with a point of light each, the
  day shown the brightest, and the day's own name (`#fuDates`) turns them into their dates
  with the weeks before behind an arrow; the day arrows went. The streak is a
  flame and its number at the end of that line. An arrow here is ONLY the
  arrow, on request: no circle, box or shadow round it. The dates open
  and shut by fading and sliding, on request ("not instant"): `fuWkTurn` draws
  the week alone again and fades the old one over it.
  ICONS, AS SOLVA HAS THEM, on request ("use the same iteration but on the food
  app", then "where else can we apply that"). One tile, `fuTile` (a drawing, a
  short word, what it is set to; the whole name is the `aria-label`), and
  `fuIcoSeg` for picking one of a few, lit where it stands. You is one card of
  them, four across, where it was fourteen rows in three cards. Settings is a
  card in the middle (`fuSheet` with `mid`, `fuYouSet`): Units, Reminders, Food
  search, AI, Backup, Import, with the policy, terms, contact and credits
  as four quiet words at its foot. A small card opened from it takes its place
  and gives it back (`youOpen` is handed down and back). Also icons: every menu
  (`fuPopMenu`, a card with a heading and a shade), which meal (`fuMealTap`,
  laid over the select that still holds the answer), the goal, the activity
  level, water's bottles in its sheet, and the backup. Numbers
  stay numbers, and Body, Units and the serving size stay words.
  A MEAL'S MENU ENDS IN A BIN, on request, which asks on the red card and says what goes ("2 foods,
  689 kcal"), as every delete here does now. The toast has Undo for six seconds, and Undo keeps
  anything logged since. It was a bin pressed twice.
  A CARD IN THE MIDDLE IS SIZED BY WHAT IS IN IT (`.is-mid .fu-sh-bd { flex: 0 1 auto }`),
  on report: Calories came up on the iPhone as its title and the tops of three icons. With
  `flex: 1` the body is a share of the card, the card is held top and bottom, and WebKit up to
  iOS 26.0 reads that share as nothing (80 px, where 184 was meant); 26.5 and Chromium do not, so
  nothing here showed it. Found by running the page in Playwright's WebKit, old versions
  included, from a throwaway workflow on GitHub's machines: the way to ask an iPhone from here.
  Solva's `.lf-sheet.is-mid` had the same rule and the same fault (build 300, on the App Store, has it) and takes the same line.
  HOW A SESSION FELT AGAINST THE FOOD OF THE DAY BEFORE, on request, chosen off four pictures: under
  Training on Progress, one line (`fuFeltCard`) and a press for the rest in the middle. Solva sends
  ONE MARK A DAY, `f`, 1 strong or 2 weak or fatigued, both being neither, and only on `FU.f`: a new
  connection is told before it connects, a phone connected from before is asked once under the feel
  buttons, and the switch is under Solva Food on You. What was eaten never leaves the food app.
  Nothing until five of each, and a difference is named only where it is a tenth and twice the
  standard error; short of that it says they were about the same.
  PROGRESS IS ONE BIG CHART AND THE ICONS CHANGE IT, on request, chosen off three drawn over
  the real page (icons that open pop-ups, this, and six small charts). It was six cards of
  charts down two screens. `fuProgAll` works the six out for the range, `fuProgHero` draws the
  one picked (`progV`), and an icon or a range changes the chart in place with a fade, never
  the page. The figure, its line and the chart keep one height, so the icons do not move under
  the finger. The days stand up as thin lines of light (`fuChartDraw`, one canvas that keeps what it drew in `_x`), today
  white, a day short of its protein dim; the weight is one line that climbs. Training against rest days
  (`fuTrainVs`) goes under the icons while Training is up; with no Solva its icon connects it.
  THE CALENDAR IS A SOFT LIGHT BEHIND EACH DATE, as Solva's is, AND FOUR ICONS THAT CHANGE WHAT IT SHOWS, on request.
  It was a thin bar a day ("keep the thin bars"), chosen before the new look and gone with it. The light is as strong as the
  day was full of its goal (`share`, `--o` and `--s` in `fuRenderCal`) and never says so in a colour; today is white, a cheat
  day pink. Training and Cheat days light only their days (`calV`). There is always room for six weeks, so the icons do not
  move. In Solvas the page starts under the frond, or the arrows are lost in it.
  Friends is put away for now (`FR_HIDE`; `fuel2.frshow.v1` shows it on one
  phone, which is how the suite reaches it) while its layout is chosen.
  Behind that switch it is a card a person, and the card is their TODAY
  (`frTodayCard`): a ring for how far through their goal, eaten of the goal,
  the last meal and when, and a glow for what the day is: protein reached,
  a streak mark, a cheat day (pink), or red with a red name for a day gone
  over. Asked for as today only and not a feed; a feed of events and the
  week's ring were both built and turned down. A friend's page carries
  their today on the gauge and their last thirty days as a bar a day
  (`frDaysCard`). The figures go only with Share my calories on
  (`FRS.cal`): today and yesterday (`fd`) and thirty days of eaten, goal
  and two marks (`h`), clamped by the worker, never a food. A phone that
  had Friends on before is asked once and sends none until it says yes.
  The paragraph below is the board as it was: its code, its Report, Block
  and consent all stand; only the week's ring and rows went.
  Friends is a fifth tab, off until turned on: Lift's board for days on
  target, a ring of seven days each. It sends `/v1/fuelfr/<code>` a name,
  a hue, each of the last 35 days as under / on / over, the streaks and
  the meals you choose to share (a name and three figures), never a food,
  a calorie figure, a target or a weight. Its own key, `fuel2.fr.v1`, not
  in the backup. Every read is asked as somebody (`?by=<your code>` and
  your key), which is what makes Block real: the worker refuses a blocked
  reader and a blocked add, and only the owner reads who added them.
  Somebody who adds you waits above the board for Add back / Not now /
  Block. Report (a person, or one shared meal's flag) goes to
  `/v1/fuelrep`, kept 90 days under `fuelrep:` for the developer to act on
  within a day (SETUP-CLOUD.md), and hides it from the reporter at once.
  A name or shared meal is checked against `FR_BAD`, one list in the app
  and the same in the worker, held equal by the suite. Turning off deletes
  everything server-side, your name on others' lists included. The
  consent card says what leaves, who sees it, 13+, and links the terms
  and policy. `FU_MAIL` is the one support address,
  fuel2support@gmail.com.
- `shell.css` + `shell.js` at the root — the shared shell they all
  consume. A rule that only two of them need belongs in the two, not
  in the file every one of them loads.

**`arc/` is not an app any more.** It held a vision board and a
long-term timeline and both are gone, along with its five test files.
What is left in that folder is not optional and must not be tidied
away: `arc/bg/` holds the fourteen backdrop photographs that
`shell.css` names by path, and `arc/fonts/` holds the face every app
preloads. Delete the folder and every screen loses its wallpaper.

No build step, no framework, no CDN. Vanilla JS, everything inline, one
file per app.

---

## Layout

**Side by side means the same box.** Anything sitting on one row —
panels, cards, figures, halves of a split — is the same width, the same
height, and top-aligned. Two things of the same kind at different
heights read as a mistake, because they are one. In practice:

- The container stretches its children (`align-items: stretch`), it does
  not let each take its own height.
- Give the drawings the same viewBox and the same drawn scale, not just
  the same frame. A matching card around a visibly smaller picture still
  reads as mismatched.
- Make the part that varies absorb the difference: let the figure grow
  into whatever height the row settles on and centre inside it, so a
  caption wrapping to two lines on one card and one on the other cannot
  push the two pictures out of line.
- One exception, and only one: a **folded** panel is a title bar and
  opts out with `align-self: start`. Stretching it to an open
  neighbour's height leaves a title bar on 300px of nothing, which is
  worse than the mismatch.

`gauntlet.js` measures this on every view. It reports `SIBLINGS` when
two boxes share a row and disagree.

**Folding panels** follow the gate's alignment table: a `<button>`
inside the `<h3>` (never an `<h3>` inside a button — invalid, and it
loses the heading for screen readers), `aria-expanded` / `aria-controls`,
the shared `chev` icon rotated **180°** when open (90° lays it on its
side), and the state remembered per panel in localStorage. Default shut:
a reference you cannot put away stops being a reference and becomes
furniture.

---

## Names

Three functions and two CSS classes have been silently clobbered by
generic names in this file's history — `clock()`, `pick()`, `.live`,
`.grid`. A collision here does not throw; it replaces, and the symptom
turns up screens away.

- Prefix anything a screen owns: `bt*` for backtesting, `cp-*` for the
  candle panel, `rs-*` for resources.
- Before adding a top-level function or a CSS class, grep for the name.
- Descendant-scoping (`.bt-fig .cell`) is not enough on its own: a later
  global rule still supplies every property yours does not name.

**A later rule in the same file is the live one, and that has bitten
three times.** `.prime` kept a microphone's 13px radius from the bar it
replaced, so the add control drew as a rounded square after being
written as a circle. `.ghost svg circle` filled the view icon's ring
into a blob. And `.bar` had a whole second copy of itself at the foot of
`schedule/app.css` — 554 lines of that file were duplicated verbatim —
imposing the previous bar's padding over the padding the live rule's own
comment explained. That third one is the worst, because the numbers it
forced were themselves measured, just for a different bar, so nothing on
screen ever looked wrong. **A dead rule that still cascades is not
dead.**

Unlike `.live` and `.grid`, this IS statically decidable: it asks
whether one selector, spelled identically, is written twice in one file,
and the answer is in the text. `tests/names.js` checks it. Eleven pairs
were already standing in four other screens when it was written and are
baselined by name — a debt written down, not an approval, and each is a
place where editing the first rule does nothing. **The baseline is
checked in both directions**: a named pair that has gone fails too,
because otherwise the list rots into an inventory of things that do not
exist and quietly waves through the duplicate that replaced them.

## Data

Everything lives in this browser and is never uploaded. `ledger.v1`
holds trades and capital; `backtest.v1`, `ledger.res.v1` and the rest
keep to their own keys.

**Habits never reach the money either** — which is why they are not in
that app any more. `habits.v1` holds only its own days, and `days/`
reads no ledger key at all. Both screens keep their IIFE wrappers:
`renderHabits` and `renderReminders` are the only names that escape,
and the two would otherwise collide with each other over `due`,
`rate`, `chain` and `state`.

**The check-in did NOT go with them.** It reads the ledger in three
places — it locks once the day has a trade on it, and it colours both
the pad and its log by what that day made. It is a trading instrument
that happens to ask about you, so it stays with the thing it reads.

**Sleep is the sixth of the five.** Every other item on that screen is
something you went and did; this is what happened while you were not
deciding anything, and it is the number that explains the other five.
It is not `neu` — Fuel is the one figure there where more is not
better, and a long night is a good night. Six rows fit a 390x844 phone
with 37px to spare, measured before it was written.

**And a watch was going to fill it, which is why it went in.** Two
routes were built and both came back out: a fragment a Shortcut opens
the app with, and an inbox on the worker a Shortcut posts to in the
background. Neither was wrong and both worked — the fragment costs an
app-switch a morning because opening a URL is the only channel a static
page has, and the inbox costs four numbers and a date sitting on the
worker until the app collects them. What killed them is that the setup
is a Shortcut somebody has to build by hand, twice, and a feature whose
first step is twenty minutes in an editor is a feature nobody turns on.
The row stays because the row was worth having on its own.

**The habit list is code, not data.** Only the days are saved. It used
to be written alongside them and read back in preference to the file,
so any browser that had ever ticked a box kept whatever the list was
when it first saved: reordering did nothing and a new habit never
arrived at all. Nothing in the app can edit it, so there was never
anything to preserve — and the one array in `DEFAULT` decides the rows,
the pips in every cell, and the arms of the radar, in that order.

**Colour on the HABITS screen says WHICH, never whether** — and
`schedule/`'s tally does the opposite, deliberately. There are six
habits to tell apart, so a colour there has a WHICH to say and a wash
of red across a week you missed would be a judgement about you. The
tally counts one thing at a time, so there is no WHICH left for a
colour to carry; its kept mark is the accent and its missed one is the
flat neutral, which is the same rule seen from the other side —
nothing is ever coloured to say you failed.

**Colour on that screen says WHICH, never whether.** The screen had
none on purpose: a wash of red across a week you missed is a judgement
about you, and that is what makes you stop opening it. A habit's colour
is an identity, so a kept mark takes it and a missed one stays hollow.
The six are never an accent (the accent moves with the palette) and
stay ΔE ≥ 12 from the four split colours, which are on the same screen.
`tests/days.js` measures this in Lab rather than comparing hex.

A damaged stored shape is **repaired, not discarded**. Rejecting the
whole object because the definitions list is broken throws a year of
days away with it, and the two are independent: the days are what you
cannot get back.

**Backtests never reach the money.** The equity curve, win rate, capital
and drawdown are summed by walking `state.events`, so a rehearsal that
risked nothing must not be in it. R is allowed on a run you wrote up —
it is one figure on one row and nothing aggregates it.

**Reminders are their own screen and their own key** (`reminders.v1`),
not part of habits: a habit is a shape you are keeping, a reminder is
one thing on one date that stops existing once it has happened, and
sharing a part of life is not enough to share a page.

They are also the one exception to the rule below. Delete is final there
and there is no bin, deliberately: a bin protects a record you cannot
rebuild, and a reminder you have dealt with is not a record of anything.
Everything else keeps its bin.

**Nothing deletes without a way back.** Removals go through a bin: 30
days, 50 records, the chart blob swept with the record. The one delete
that asks first is emptying the bin, because that is the one that is
final.

Chart images live in IndexedDB (`SHOTS`), keyed by record id, never in
localStorage — two screenshots would blow the 5MB quota and take the
ledger with them. Backtest charts use a `bt-` prefix so the two stores
cannot collide.

## Writing

House voice: terse, declarative, second person. Say what a thing is and
what it is for, not what was built.

- **No instrument or pair names anywhere** in written-up content — no
  gold, silver, NQ, YM, RTY, ES, GBP. The models are the point, not what
  somebody traded them on. The ledger's own `sym` field is exempt: that
  is the user typing what they traded.
- **An order block is a CISD.** Use the account's terminology, not the
  source's, even where the source disagrees.
- No peer references, no Instagram, no dialogue from transcripts.
- Comments explain *why*, at the place the decision lives. A comment
  that restates the code is noise; one that records what was tried and
  rejected is the only copy of that.
- **No new `.hint` paragraph describing a control, going forward.** A
  worked example under a field, a reassurance that a figure "stays on
  this phone" — these read as description, and a control that needs a
  caption to be understood should be clearer instead. Two kinds still
  get one: an irreversible action with no bin behind it needs a
  sentence saying what is about to be lost, and a screen that is the
  actual moment of consent before something first leaves the phone
  needs to say so in full, once, there — never a reminder of a
  decision already taken.

## Verifying

    npm install     # once
    npm test        # everything, ~4 minutes
    npm test bt     # one file

`tests/run.js` owns the server: it finds a free port, serves the repo,
waits for it, runs every file and tears it down. It used to be a server
you started by hand in another terminal, and the failure mode was ugly —
the server dies, thirteen files report connection refused, and the output
is indistinguishable from thirteen regressions.

`tests/lib.js` finds a browser. Prefer it over hardcoding a path:
playwright-core resolves Chromium by the build number it was compiled
against, so asking the disk what is actually installed is what makes the
suite survive a different machine. Override with `CHROME=/path npm test`.

Add to the suite rather than checking by eye. Measure the composited box,
sample real pixels, read values back out of the page. "Looks fine" has
been wrong about the font axis, an upscaling image viewer, a 1.02:1
contrast ratio and two class collisions.

`tests/run.js` also refuses to run if `tests/` holds a file the SUITE
list does not name. The list is ordered on purpose so it cannot be a
directory scan — but a hardcoded list silently skips what is not in it,
and it did: a new file was added, the suite reported all green, and none
of its assertions had run. Nothing is more expensive than a test that is
not running and looks like it is.

`tests/names.js` runs first and needs no browser: duplicate top-level
declarations, duplicate ids, ids the script fetches that are not in the
markup, `var(--token)` where the token is defined nowhere, and the IIFE
wrapper in `shell.js` that is the only thing stopping its `KEY` /
`readStore` / `mode` from colliding with the apps.

**Add a new app to that file's list the day you create it.** `days/`
shipped with a `var(--ink-on)` whose token it had not brought across —
an invalid declaration does not fall back, it inherits, so the chip ran
at 1.74:1 and looked deliberate. The static check would have found it
in a tenth of a second; a browser test found it four minutes later.

**A check only sees what is on screen.** The habits "nothing is red"
scan ran at a point where the month was up, so the week strip was empty
and its marks were never looked at — painting every missed pip in the
week red passed it cleanly. It now drives the scale switch itself and
scans both. If a screen has two renderers, visit both.

`tests/gauntlet.js` reports faults rather than passes, and runs last.
When it names something, either fix the layout or narrow the check —
but only narrow it when the thing it compared genuinely cannot be
ragged, and prove the narrowing by breaking something on purpose and
watching it still bite.

**The apps have no dependencies.** `package.json` exists for the test
suite alone. No build step, no framework, no CDN; both apps are still
plain static files you can open off the disk.

## The history a row opens

The tally is five ROWS now, not five cells across, and the layout turned
because the space was measured first: across, each cell was 66px and
there was nowhere to put half a year of anything. Down, the ring and its
two lines take 131 of the 354 the page has and the rest is a 26-week
strip. **A row is two press targets** — the card logs, the strip beside
it opens the record — and they are SIBLINGS, because a `<button>` inside
a `<button>` is invalid and collapses to one press while looking exactly
right.

**The glow is ONE filter, not one hundred and eighty-two.** Every lit
day is drawn into a `<g>`, the group is duplicated and blurred, and the
copy goes behind. Each block gets its own falloff at the cost of one
filter pass over a panel that does not move. The sketch before it put a
larger low-alpha rect behind each cell: same idea, hard edges, and a
hard edge is what makes a glow read as cartoon.

**Two passes, because one is not a glow** — a tight bright core hugging
each block AND a wide faint one under all of them, which is what a light
source does. And a wider halo was measured and rejected: at blur 3.2
grown 14% the falloff reaches into the gaps and greys the unlit days
out, and losing the misses is the one thing a record of showing up must
never do.

**It is polarity-dependent and that is the design.** In a dark palette
`--ink` is near-white, so the blurred copy is a genuine emissive bloom;
in a light one it is a contact shadow. Ink on paper under a lamp glows
by casting. **Every palette is dark now** — the seven light ones were
deleted in one pass — so the emissive half is what ships and the
contact-shadow half is history the drawing still supports. It stays
polarity-dependent rather than being simplified to the case that
remains, because the mechanism is the same either way and the day a
light palette comes back it works. The only literal glow on a white page
is painting the marks in the accent, which costs the rule that one mark
means one thing at all three sizes it is drawn.

**The first sheet was judged on a wall.** 168 of 182 days lit is one
solid mass, and a per-block glow can then only show around the OUTSIDE
of it — every interior block's falloff is painted over by its
neighbours. A per-block treatment judged on a shape with no interior
gaps measures nothing.

**The veil was tuned DOWN four times, and the crop is what hid it.**
22px of blur under a 46% wash took the page away; so did 14 under 14; so
did 8 under 26; 5 under 22 lost the words. It sits at 3 under 18, where
the title, the streak figure and the tab bar are all still readable and
all still obviously behind something. Every one of the first four was
judged on a screenshot cropped to the panel — with the page out of the
frame there is nothing for the blur to be measured against. **A veil is
a statement about the thing behind it, so it can only be judged on a
frame that contains it.**

**The three figures are not the same three for every item**, and cannot
be: two of the five are ticks and three are numbers. A tick has no
average, so it gets shape — longest streak, days on now, days a week.
A number has no shape and it has a SPREAD, so its three are the
middle, the top and the bottom of one distribution. **And Fuel is the
one number you do not want more of**: "your best" on a calorie count
calls your biggest day a win, so it says "your highest" — the same
figure, named without the praise. The unit rides the figure rather
than the caption, because `2,631` and `2.7` are unreadable side by
side without one.

**A STREAK IS A TICK'S FIGURE, AND ONLY A TICK'S.** It sat on the
numbers too, where it counted the days you RECORDED one rather than
anything about the number — for Sleep, the longest run of nights you
remembered to type a figure in. That is a fact about your logging, not
about your sleep, and the foot of the same panel already said it
better as "121 of 182 days": two statements of one thing, neither of
them about the quantity the panel is for. Your lowest replaced it —
the half of the range a highest on its own hides, and on Sleep the
more useful half. Asserted as ABSENT from every number, because
putting it back is one line.

**And the bottom is never called your WORST.** The top says "your
highest" on Fuel because more is not better there; the bottom is
neutral on all of them, for the reason this screen never colours
anything to say you failed. Its glyph is the peak MIRRORED, which is
the one place the rule about two glyphs sharing a silhouette does not
apply: the two sit side by side and are the two ends of one figure, so
reading as a pair is the point.

It is **streak** everywhere, never "run" — the panel and the foot of the
same screen using two names for one idea in one glance.

## The head says which day, and how much of it is left

**The name, then the date and the clock.** It went in as a bare 30px
figure with the day name taken off it, on the argument that today's
card in the deck already prints the name in the accent. That argument
was right about the COLOUR and wrong about the line: a lone number
over a title reads as a count, not as a date. It is a sentence now —
"Saturday 29th · 16:19" — and the day name is repeated from the card
below on purpose, because what makes this a date is the three parts
together. What is not repeated is the ordinal and the clock.

**And the rule the name broke is intact.** The head's copy is plain
`--dim`, never the accent, so the red still marks exactly one day name
on the screen — `tests/schedule.js` holds both halves.

**The clock runs on the LIVE pass, not the render.** The minute
changes and the date does not. Half a minute of lag on a display that
only shows minutes is a clock that is never more than one minute
wrong, which is the trade for not standing a second timer up beside
the one that already runs. 24-hour, matching the span below it — a
meridiem beside an axis written in 24-hour figures is two clocks on
one screen.

**The subtitle is gone, not emptied.** It only ever held "Up at 6:00 ·
down at 22:45" — which the span below now DRAWS, with a dot on it
saying where in that window you are. A sentence and a picture of the
same fact, one under the other, is the duplication this project keeps
having to take back out. The field, its Settings row and the tap to
edit went with it, and `scClean` drops the stored key rather than
carrying it: a string nothing renders and nothing can edit is not
preserved data, it is a key that outlives everyone who knows what it
was for.

**AND THERE IS NOTHING UNDER THE SPAN BUT THE SPAN.** There was a
hero: a state, a 44px clock time and a sentence, then a 10px label
riding the dot. Each round of taking one out made the next one look
like what it was — the running block is already the one row on the
open card wearing the accent and a sweep, four inches below, and the
dot already says where in the day that is. A head that repeats the
card is a head you stop reading. `scLive` now does two things: mark
the rows behind you, and move the dot.

Asserted as the ABSENCE of the elements, never of their text — an
emptied node still reserves its line — and by measuring where the head
ends, so a rule that merely hid the hero would not pass.

**The span is the divider.** The hero used to hang off a 3px black
rule, which was the loudest object above the fold and carried nothing.
The same line is now the day's own first minute to its last — never
midnight to midnight — with the spent half in `--ink` and a dot at the
clock. 24-hour figures, because a meridiem on an AXIS says what the
dot's position already says.

**The mark casts.** Two shadows on the dot and the order is the
design: a hard ring of `--paper` first, which is what keeps it a dot
where it lands on the boundary between the spent half and the rest,
then a soft bloom of the accent outside that. Without the ring the
bloom washes the join and the mark reads as a smudge. Polarity-
dependent the way the tally's glow is — emissive on a dark palette, a
cast light on paper — and measured on composited pixels rather than
read off the declaration, as redness against the other two channels so
the check holds either way round.

**It is `role="img"` with a written label, never `aria-hidden`.** The
first and last block are the only facts up here that nothing else
repeats, so hiding it from a screen reader throws them away.

**A day with one instant on it divides by zero**, and the dot then
lands at `NaN%`, which renders at the track's left edge and looks
deliberate. The span is floored at one minute. The dot is CLAMPED to
the ends rather than the whole thing being hidden outside them: before
the first block and after the last, a dot parked on the end is the
honest picture, and a head that goes blank at 23:00 is a head that
goes blank at the hour you are most likely to be looking at it.

**`scDeckFit` has to run AFTER the head is put back.** It reads
`#scDeckWin`'s own `top`, and coming back to the week from any other
tab the hero was still hidden when it ran — so the deck was measured
against a head three registers shorter than the one it would be a
frame later, and came out that much too tall. Nothing about the deck
looked wrong, because it is a window with cards clipped inside it; the
whole visible symptom was the page dots missing, having gone under the
bar and then off the bottom of the screen. It survived for as long as
the error was exactly the hero's height and the dots had that much
slack to give. The span put another 35px on the head and spent it.

**And a ratio a change to a DIFFERENT screen can push under the bar
was never clearing it.** `.ty-hint` is 11px on the history glass —
`--g0` at 82% over a blurred page — and it sat at `--spent`, which is
4.74:1 on flat paper. Twenty-odd pixels of the page moving down behind
the veil took it to **4.43:1**. That is the tell, and it is the row
time's lesson twice: `--spent` is the LIGHTER token, and 4.74 is a
rounding error above the bar rather than a margin.

## The ring is gone

It drew today as a dial with the running span lit, and it was the app's
second view. What killed it is the head: the span is the same day drawn
the same way, on the screen you are already on, and the ring's own
middle said what the label under the dot now says. A whole tab you had
to leave the week to reach, for a picture the week now carries.

**A stored view has to fall through.** `sched.view.v1` outlives the
code that wrote it, so `VIEWS.indexOf(sv)` failing has to mean the
week rather than a blank page with a bar on it. `tests/schedule.js`
plants `ring` in the key, reloads, and measures that the deck has a
real box.

**Deleting the first arm of an if/else chain is not deleting a
statement.** `if (ring) {...} else if (tal) ... else if (fr) ... else
scLive()` sat directly under `if (save) {...}`. Taking the first line
out joined the whole chain onto the SAVE branch, so every view painted
only when it was not being saved — clicking a tab stopped painting it.
Nothing threw, the tabs still lit, and it surfaced four hundred lines
later as the friends board never claiming a code.

## The week is a deck

**Seven cards side by side, one open.** It was a single column of seven
stacked day cards, and the whole week was then one very long page on
which the boundary between Sunday night and Monday morning — the least
meaningful gap in the list — got the same treatment as the gap between
work and sleep. A day is a UNIT, so moving between days is a different
gesture from moving within one.

**Every card carries its rows; only the open one draws them.** The
first design rendered rows for the open day alone and needed a
re-render on every swipe. This way a swipe moves one class and the
browser does the rest, and the whole week is in the document for
anything that needs to read it. The shut cards collapse to bars —
length is duration, gaps are the session breaks, no words, because at
76px a name is a clipped fragment and a clipped word reads as a
rendering fault.

**MONDAY FIRST, and it used to be today first.** A rail that began on
today was right for a scrolling column: the thing you want is at the
top and the week runs away from it. A deck cannot do that — its
leftmost card would move every morning, so the week would have no shape
to remember and Thursday would sit somewhere different each time you
looked. You scroll to today instead, and where today sits is itself
information.

**A deck must not skip an empty day.** The rail drew only days with
something on them, because a column of empty cards was furniture. Seven
cards are the week's spine: a Tuesday that vanishes because you cleared
it leaves six cards and no way to put anything back on the day that
went.

**The bleed needs a scroller, and that is not a detail.** The cards run
past the poster's padding so the neighbours are cut by the SCREEN — a
peek that stops short of the edge reads as a small card rather than a
deck that continues. Bled without `overflow-x`, the page overflows
horizontally and mobile Chromium answers by zooming the whole page out:
measured at 390x844, `innerHeight` went **844 to 992**, so every
measurement was taken in a coordinate space 844/992 of the one being
photographed and the card ran off the bottom of the screen while the
numbers said it fitted.

**The height is measured, never set.** The gap from the top of the rail
to the top of the fixed bar, less what the dots take — including their
MARGIN, which is not in `getBoundingClientRect().height` and whose
omission left the dots sitting inside the bar. A constant here is the
same number written where it cannot see the hero reflow, the notch
change, or the type scale move.

**THE FLOOR IS WHAT IS PAINTED, NOT THE BAR'S BOX.** `.bar` is
`background: none` — a transparent frame holding two drawn things, the
tab pill and the add button, and its own padding puts both of them 7px
below the box it reports. Measuring the box threw those seven pixels
away for a surface that draws nothing. The comment that used to sit on
this arithmetic said the opposite — that the pill reaches ABOVE its
reported box — and it was simply false: measured at 390x844 the box
top is 759 and the pill's is 766, on every viewport tried. It is read
off the bar's children now, so a change to either one moves it alone.

**And the rest of the room was two gaps.** The dots' margin went 12 to
8 and the clearance under them 18 to 12, which with the reclaimed
padding takes the card from 595px to 612 at 390x844. That is the whole
of what is available: what is left above it is the head, and what is
left below is the dots, and both are things somebody decided to have
rather than slack.

**AND IT HAS TO RUN AGAIN WHEN THE VIEWPORT MOVES.** The height was
measured once per render, which is right on a home screen — where the
viewport is a constant — and wrong in every browser, where it is not.
Safari collapses its URL bar as you scroll and hands the page back
fifty-odd pixels; rotating does the same anywhere, and so does a
keyboard closing. The deck kept whatever height it was given while the
chrome was still showing: measured at 390x750 growing to 844, the card
stayed at **518px while the floor moved to 766** — a hundred and twenty
pixels of room, visible under the card, with no way to claim it. It was
reported from a phone, in Safari, as exactly that.

`visualViewport`'s resize is the one that fires for a URL bar
collapsing — `window.resize` does not do it reliably on iOS — so both
are heard, plus `orientationchange`, and the work is idempotent. It is
coalesced into one frame because a resize arrives as a burst and
`scDeckFit` reads layout: doing it per event is a forced reflow per
event. It refuses to run unless the deck is the view that is up, since
writing a height onto `#scDeckWin` while the tally is showing measures
a rail that is not on screen.

**Asserted in both directions, because "as large as possible" quietly
becomes "one pixel into the tab bar".** Every drawn thing must clear
the next with a real gap, AND the deck must come within 30px of the
painted floor — the first fails if the deck grows into the bar, the
second if it goes back to stopping at the bar's box. Neither catches
the other: proved by making each mistake on purpose and watching the
right one fall over.

**Overflow that ESCAPES its box is the kind a narrow column never warns
you about.** The day's committed hours sit opposite its name; on a 76px
shut card, with `white-space: nowrap` in a space-between head, it did
not wrap and did not clip — it ran out of the card and printed itself
over the open one beside it. `tests/schedule.js` measures every
descendant of every shut card against the card's own right edge.

**`[hidden]` HAS TO BE SAID ONCE A VIEW TAKES A `display`.** The app
puts a view away by setting the `hidden` attribute, which works only
because of the browser's own `[hidden] { display: none }` — and any
author rule outranks it. The rail was a plain block for its whole life,
so `hidden` did what it looked like it did; the day it became `display:
flex` for the deck the attribute stopped meaning anything and the week
stayed on screen underneath the friends board and the tally. Nothing
threw, the property was still being set, and it had quietly stopped
working. The dots went the same way for a different reason: they are a
SIBLING of the rail rather than a child — a page indicator that scrolls
sideways with the cards it indicates is not an indicator — so they are
a second thing to hide and were the half left behind.

**The check that missed it read the property.** `!scRail.hidden` was
true throughout the bug. It measures the LAYOUT now — on each view,
exactly one of the four has a real box on screen — because what is
drawn is the only thing the attribute was ever a proxy for.

**A CARD IS OPENED BY BEING PRESSED, and that replaced a pile of
arithmetic.** It opened by being nearest the middle of the scroller
after a swipe, which is geometry standing in for an intention, and the
geometry could not be made to work:

- A scroller stops at `scrollLeft` 0, and with the open card at 268px
  against 76px neighbours the middle of the rail at that point sits
  over the THIRD card. Monday and Sunday were not awkward to open, they
  were **impossible**.
- Special-casing the two ends made them reachable and left Tuesday
  needing two swipes, because opening a card takes it 76px to 268px and
  the deck reflows around the thing just centred — the next pass then
  finds a different card under the middle and opens that one instead.
- A lead-in equal to half the difference between the rail and a card
  fixed all of it, and had to be measured off a SHUT card rather than
  an open one, since the card is chosen while it is still shut and the
  open one is mid-transition whenever you measure it.
- Underneath all three, `scrollLeft` is measured from the scroller's
  content box and `offsetLeft` from the offsetParent, which for a bled,
  unpositioned rail is neither. Mixing them biased every comparison,
  self-consistently — the centring used the same wrong arithmetic and
  landed where the picker expected — so it only surfaced once something
  else moved the deck.

Four fixes, each correct, for a mechanism that should not have existed.
A press says which day you meant and none of that has to be right. The
whole picker, the end clamp and the lead-in went with it.

**The press target is a real BUTTON over the shut card**, not a
listener on the list item: focusable, named, and reachable from a
keyboard, so every day of the week is available to somebody who is not
swiping at all. It is a SIBLING of the rows rather than their ancestor
— a button inside a button is invalid and collapses to one press while
looking exactly right — and it is `display: none` on the open card,
where a transparent button over the rows would swallow every press
meant for a block.

**IT IS A WINDOW AND A TRACK, NOT A SCROLLER — and that was four
fixes too late.** Centring a card inside a horizontal scroller took
four attempts, each of which worked on this machine and not on the
phone. `scrollLeft` stops at 0, so the first card could never reach the
middle. Padding either side fixed that here — and Safari does not count
a scroll container's TRAILING padding in its scrollable width, so the
end of the week sat off-centre and clipped. Flex spacers fixed that,
and then the gap between a spacer and the first card was lead-in as
well. Written as `flex: 0 0 max(...)`, a math function in a SHORTHAND,
Safari's parser could drop the whole declaration and leave no spacer at
all.

A transform has none of it. The track is laid out once, a window clips
it, and the open card is centred by moving the track a number of pixels
— the same number in every engine. Nothing clamps and nothing is
silently dropped. The scroller, the snap, the end clamp, the padding
and the spacers all went.

**And the position is WORKED OUT, never read off the page.** The first
transform read `offsetLeft` and `offsetWidth` the instant the class
moved — but the card's width is transitioned, so the read describes the
layout BEFORE it and the deck centred each card where the previous one
had been. It measured 96px out on every day of the week, with the
applied transform at -551 where -455 was right: a constant error, which
is what an off-by-one layout looks like when every card is the same
size. The shut width, the open width and the gap are all tokens now,
and the deck's position is arithmetic on the three — index, then shut
cards and gaps before it, then half an open card. There is nothing left
to be stale.

The rail is `position: relative` regardless, so a card's `offsetLeft`
is a coordinate inside the track rather than inside whatever ancestor
happens to be positioned.

**`[hidden]` HAS TO BE SAID ONCE A VIEW TAKES A `display`.** The app
puts a view away by setting the `hidden` attribute, which works only
because of the browser's own `[hidden] { display: none }` — and any
author rule outranks it. The rail was a plain block for its whole life,
so `hidden` did what it looked like it did; the day it became `display:
flex` for the deck the attribute stopped meaning anything and the week
stayed on screen underneath the friends board and the tally. Nothing
threw, the property was still being set, and it had quietly stopped
working. The dots went the same way for a different reason: they are a
SIBLING of the rail rather than a child — a page indicator that scrolls
sideways with the cards it indicates is not an indicator — so they are
a second thing to hide, and they were the half left behind.

**The check that missed it read the property.** `!scRail.hidden` was
true throughout the bug. It measures the LAYOUT now — on each view,
exactly one of the four has a real box on screen — because what is
drawn is the only thing the attribute was ever a proxy for.

**Nearest-to-centre cannot reach the ends.** A scroller stops at
`scrollLeft` 0, and with the open card at 268px against 76px
neighbours the middle of the rail at that point sits over the THIRD
card: Monday and Sunday were not awkward to open, they were impossible.
At either end the answer is the end card, which is also what somebody
swiping to the end means.

**And opening a card moves it.** 76px to 268px, so the deck reflows
around the thing that was just centred and it is no longer centred —
the picker's next pass then finds a different card under the middle and
opens that one, and the deck walks sideways a card at a time without
settling. `scDeckCentre` runs after the class moves; the scroll that
causes runs the picker once more, which finds the same card and returns
at the equality check. A test driving the scroller by hand has to do
the same thing twice for the same reason.

**`scrollLeft` and `offsetLeft` are not the same origin.** One is
measured from the scroller's content box and the other from the
offsetParent, which for a bled, unpositioned rail is neither. Mixing
them put a constant bias in every comparison, and it was
self-consistent — the centring used the same wrong arithmetic and
landed where the picker expected to find it, so it only showed once
something else moved the deck. Two viewport rects need no origin at
all.

**The card OPENS rather than jumping open, and the re-centre is smooth
only when it is a correction.** A whole card's width appearing in one
frame, with the deck shuffling in the same frame to keep it centred,
read as a snap on the end of your own swipe. Width is a layout property
and animating one is usually the wrong answer — here there are seven
boxes, all siblings of a fixed-height scroller, so the reflow is
bounded, and a transform cannot do the job because scaling a 76px card
to 268px stretches its type. **Both states must be a length**: between
`auto` and a number there is nothing to interpolate, and a transition
naming `width` over an `auto` does nothing while looking identical in
the stylesheet — which is what the test asserts rather than the
declaration. Arriving at the screen stays instant: a week that appears
already mid-animation looks like it was left running while you were
somewhere else.

## The card is an object, and the pill that was not

Two changes chosen the way this repo chooses things: six whole visual
languages were injected over the REAL app at 390x844 and read at 1:1
— `.claude/workflows/skin-render.js` is the harness, `SKINLIVE=1`
shoots the shipped app on the same fixture as the baseline. What came
back was that the app's chrome was already close to right and its two
weakest objects were the card and the block that is happening now.

**THE FACE IS A MATERIAL, NOT A TINT, and that half shipped.** It was
a flat 4% wash of the ink inside a 10% border, which on a near-black
page is a rectangle very slightly lighter than the page — a REGION of
the screen rather than an object on it. Three shadows and each does a
different job: a specular hairline along the top edge where a light
above the phone would catch, a contact shadow that puts it on
something, and a wide offset one that puts a gap under it. One flat
blur does all three badly, which is the workout card's own lesson at
a different size.

**AND THERE IS NO `backdrop-filter` ON IT, DELIBERATELY.** That is
what the material would be in the OS and it is the one thing this
deck cannot afford: a backdrop pass is redone whenever the FILTERED
element's own subtree repaints, and these cards move — the track
transforms on every press and the open card's WIDTH is transitioned
for 260ms. Seven faces re-blurring every frame of that is exactly the
bug that cost the orrery three rounds of performance work, and it
would arrive here already known. Nothing is lost by drawing it: a
static wash cannot tell you what is behind it, and behind it is a
card-shaped piece of one flat ground.

**THE DAY CARD IS THE ONE THING THAT CASTS**, which reverses half the
founding idiom and is named in `app.css` rather than smuggled in. A
timetable is printed ON the paper; the deck is a hand of cards HELD
above it, and the whole gesture of the week is about objects rather
than regions of one sheet. The TOAST was already casting with no note
beside it — which is how an exception becomes a precedent nobody
argued for — so `tests/schedule.js` holds both by name and everything
else at zero. A hairline written as a spread with no blur is a RING
rather than a cast, and does not count.

### The running block was a pill for a day, and it is a rule again

**It was built, measured, shipped and taken back out**, which is worth
writing down because the reasoning for it still looks good and the
answer was still no. The argument was that a 4px rule down the left
edge is a MARGIN NOTE — it says something about the row without being
the row — and that the block happening now should be the one object
on the card. Filled, it was. It was also the loudest thing on a
screen whose whole job is the words, and it read as a selected cell
rather than as a schedule.

**Three geometry faults on the way, and the third is the one to
remember.** Reaching 13px LEFT and growing by 13 keeps the right edge
still; a plain `width: 100%` with the negative margin SLIDES the box
and the time column steps out of the one alignment this design is
built on. Equal margins either side fixed the slide and broke the
shape — **`.day-card` is a SCROLLER**, so a row wider than its parent
has exactly its four rounded corners clipped off. The radius was
applied, the corners were cut square, and it was reported as *that
doesn't look like the pill shape*.

**A corner has to be measured against the CARD, not the row.** A
sample taken inside the row's own box lands OUTSIDE the card while
the row is wider than it, reads the page, and reports "the radius is
clipping" — which is what it did, on a pill whose corners were being
cut off. That measurement was wrong in interpretation rather than in
arithmetic, which is the harder kind to notice.

**THE FILL HAD A CEILING THE ACCENT SET, and that survives the
removal.** At the same alpha a blue keeps its identity and a lime does
not: 20% blue over near-black still reads blue, 15% lime reads olive.
Worse, the ceiling is tighter where it is needed most — `--dim` over a
lime pill is 5.01:1 at 26% and 4.33:1 at 30%, where blue holds 5.44:1
at 34%. Any future ground behind that row is bounded by the row's own
TIME, not by taste.

**And the sweep decides colours on this row, for the third time.** A
24% fill plus the sweep's own 13% wash put `--dim` at 3.74:1 — under
the bar, and under it only for the 68px the trail happens to be
covering, which is a contrast failure that MOVES. The suite caught it
as 14% of the row spoiled. It is why the time is neither `--spent`
nor, on a filled row, `--dim`.

**What survived is one assertion the rule never had**: a running row's
glyph and name sit exactly where every other row's do, and its right
edge holds. That is the 13px slide written down as a check, and it was
one character away from happening again at any time.

**THE ACCENT WAS NEVER THE POINT AND CANNOT BE SYSTEMBLUE.** The lens
this came from was rendered in Apple's own blue, and the wheel refuses
it: every hue is floored at 6:1 on this ground and `#0A84FF` is about
3.6:1, so asking for that angle returns a cyan. The blue in the lab
shot was forced past the wheel with `!important`.

### Two checks that only passed on certain days

Both were found by a container's clock rolling past midnight, and
neither had anything to do with the change that surfaced them.

**A day was found by its LABEL, and the open card prints a different
one.** A shut card shows `TUE` and the open one shows `Tuesday`, so
`textContent === 'TUE'` finds nothing on the one day of the week when
Tuesday happens to be open — `find` returns undefined and the next
line reads `querySelectorAll` off it, taking the whole file down with
a crash forty assertions before the thing it was testing. It is found
by `data-d` now, the weekday the card was BUILT for, which does not
move when the card opens. The same trap is written up against
`week-render`, which threw on `wednesday` for exactly this reason:
position was replaced by label, and label carried the same class of
bug one level down.

**And the fade check sampled one line and hoped.** It read a single
row of pixels 26px above the card's foot, which lands on a word only
if the rows sit where they sat the day it was written — and a row's
height changes with whether its time is drawn, which changes with how
much of today is behind you. Run in the small hours, with nothing
past and every row taller, the line fell in the GAP between two rows
and both readings came back as bare card: 6 against 6, a failure that
says nothing about the mask. The card is scrolled so the first row
reaching into the zone has its bottom 6px above the card's, which
puts its two lines inside the fade at any row height and at any hour;
the band is read deep, where the mask actually bites — the same line
measures 255 unmasked, 240 at bot-36 and 161 at bot-24, so a band
starting at the top of the ramp measures it at its weakest. And the
unmasked reading is now held to being BRIGHT before the difference is
allowed to mean anything, so a fixture with nothing under the fold
says so rather than blaming the mask.

## The card has a back

**The objectives live on the back of the day's own card**, because they
are the same day seen from the other side. The schedule says when
things happen; this says which two or three of them actually matter. A
second screen for three lines would be a tab you stop opening.

**AND EVERY CARD IS ITS OWN DATE, which it was not.** `scObjBack`
resolved a card through `scDateOfDow` — the TICK path's resolver,
which looks back over the two-day backfill window and then returns
TODAY so `scTallyOpen` can refuse a day that has shut. That is right
for a tick and silently wrong for this: every card more than two days
behind, and every day still ahead, read and WROTE today's objectives.
Friday's card showed today's list, and adding one to Friday added it
to today. `scObjDay` is its own resolver — the Monday-first week
containing today, which is what the deck is — and a day still to come
simply has none yet, because you decide an objective on the day.

**A card's own column check has to read the rows that DRAW a time.**
Narrowing the running-row check for the finished blocks left the
per-card one comparing a box that is not drawn, which reports 0,
against a real column. It passed for months and then failed on the
hour, because the real clock has to put a block behind you AND the
file has to reach that line — which is the shape of a check that only
sometimes runs. It also had to move from `=== 1` to `<= 1` plus a card
that actually has times: a shut card now contributes an empty list
rather than a column of zeros, and `<= 1` alone would pass on a screen
with no times drawn anywhere.

**PER DATE, not per weekday.** The schedule repeats — every Monday has
the same shape, which is what makes it a shape. An objective does not:
"the thing that matters today" is a decision you take on the day, and
one that repeated every Monday would be a routine wearing an
objective's clothes. Kept to a ninety-day window, because this is one
record per date and an objective from March is not something anybody
wants back.

**A SENTENCE, and there is no field for how much.** "Call a hundred
clients" is the objective. A second box for the amount would make you
take a decision apart in order to type it in, and then keep the two
halves in step. The glyph is worked out from the same sentence through
the app's own keyword table, so nothing is set twice.

**The glyph is a MARKER, not a picture.** It went in at 30px and was
the loudest object on a face whose whole job is the words — a drawing
that competes with the text it labels has stopped labelling it. 15px,
beside 13px type, with no rules between the rows: a hairline under each
makes it a table, and a table is a thing you scan for a value rather
than a list of things you have decided.

**Position is priority and the first is the frog** — the one you would
rather not start. It takes one step of weight on its words and a
heavier stroke on its glyph, and NOT a rank number: a column of figures
down the side of five short sentences is a second ordering drawn over
the one the list already has. Re-ranking is one move and always the
same move, *make this first*, because up-and-down arrows on five rows
is four presses to do what one should.

**EVERY glyph takes the accent, and that cost the frog its colour.**
They were `--dim` with only the first in red, and marking one of five
as important said the other four were not — the list is the important
thing. What it costs is real and is written down rather than papered
over: the frog is now told apart by stroke weight and type weight
alone, which is quieter than a colour. `tests/schedule.js` asserts both
halves — every glyph the same accent, and the first still heavier.

**AND THE WORDS WENT THE SAME WAY, one round later.** The frog had
`--ink` to itself over four `--dim` rows, which is the glyphs' mistake
in the other column: greying four of five says those four are the ones
that do not matter, and the list is the thing that matters. Every
objective you have not done is full strength now, and the step of type
weight is the WHOLE of what marks the first. Done still goes to
`--spent`, which is a different claim — that one is about a row you
have finished rather than a row that counts for less.

**The face names itself in that same accent.** `MAIN OBJECTIVES` is the
sessions' treatment from the front — small caps, a hairline running off
it — but in `--red` rather than `--spent`, because a grey heading over
red marks reads as a caption for something else. Drawn only over a list
that exists.

**The turn control is in the SAME CORNER on both faces.** It sat
between the day and the hours on the front and at the end on the back,
so you pressed one place to turn the card over and a different one to
come back. Asserted in LAYOUT coordinates, not client rects: the front
lives inside a 180° rotation while the card is turned, so its rects
come back mirrored — a control 11px from its own right edge reported
227px from the card's right, which is 238 minus 11, the same corner
seen from behind.

**THE TURN CONTROL WEARS WHAT IT OPENS.** It was a bare 19px glyph on
the card's own ground and it read as a decoration rather than a
control. Six affordances were rendered over the real card first — a
hairline pill, a tint chip, the glyph plus a word, the accent, a
folded corner, and a card-with-an-arrow glyph — and what settled it is
that none of the six said anything about the BACK. The pill carries
the objectives face's own two marks instead: the sheen, mixed from the
palette exactly as the back's is, and a rim that travels. The thing
you press looks like the thing it turns to.

**IT IS ON ALL SEVEN CARDS, and it was on one.** It was built `if
(isOpen)`, and the deck opens a card by moving a class rather than by
re-rendering — so the control existed only on whichever day happened
to be open when the rail was last built. Press any other day and there
was no way to reach its objectives at all; worse, the one that did
exist stayed drawn on that card once it shut, clipped at the edge of a
76px bar. Built for all seven now and put away by CSS on the shut
ones, the same way `.wk-face` is put away on the open one.

**AND IT IS HIDDEN WHILE THE CARD IS TURNED.** `backface-visibility`
held for everything on the front except this: the foil's turning
square is an animated transform, so it is promoted to its own
compositor layer, and a composited descendant of a backface-hidden
ancestor is not reliably culled with it. On iOS the pill drew straight
through the back — MIRRORED, because the back is a 180-degree
rotation, so a control 11px from the front's right edge landed on top
of the day name on the left. It reported as "the objective icon inside
the title", and Chromium does not reproduce it. The rule is therefore
about the ELEMENT rather than aimed at the bug: a face turned away has
no control to press, so there is nothing to draw whichever way an
engine would have culled it.

**A TURNED FACE IS NOT DRAWN, and `backface-visibility` alone does
not do that.** The running row's sweep is an infinite animation on
`transform`, so it is promoted to its own compositor layer — and a
composited descendant of a backface-hidden ancestor is not reliably
culled with it. On iOS the whole running row came through the
objectives face MIRRORED, over the card you were reading. It is the
pill's bug a second time, from a different element, which is why the
rule is now about the FACE: `.day.is-flipped .wk-front` goes
`visibility: hidden`, so the next animated thing added to the front is
covered on the day it is added.

**Hidden HALFWAY through the turn, not at the start of it.** The front
is the thing rotating away and you are still looking at it for the
first half. `visibility` transitions as a discrete property, so a
delay of half the flip is the whole mechanism; coming back it is
immediate, because by then the front is what you are turning to.

**AND `visibility` ALONE WAS NOT ENOUGH — it was reported again.** The
running row still came through the objectives face with that rule in
place. `visibility` is a PAINT-time property, and the whole shape of
this bug is a layer the compositor keeps and draws without consulting
the paint tree, which is why hiding the ancestor missed it twice.
**`opacity` is the lever that reaches the layer itself**, and it
transitions, so it carries the same half-a-turn delay rather than
needing a second mechanism. The animation stops as well, stated as a
property of the SUBTREE: a thing that is not animating is not
promoted, and a rule naming the element that leaked is one the next
animated thing walks straight past.

**The check that missed it could not see the culprit.** It counted
`querySelectorAll('*')` — and the sweep is `.row.is-now::after`, a
pseudo-element, which that cannot reach. It found ONE animation, the
turn pill's foil rim, which another rule already pauses, and reported
"nothing is animating" while the element the bug is about went
unlooked at. It passed cleanly with the fix deleted. It walks
`::before` and `::after` now, plants `is-now` rather than waiting for
an hour when a row happens to be running, and requires at least one
pseudo-element among what it found — because a check that cannot see
the thing it is about is worse than none.

**The face is headed whether or not it has a list.** `MAIN OBJECTIVES`
was drawn only over objectives that existed, on the argument that a
heading over nothing names something that is not there. That was right
about headings and wrong about which nothing this is: an empty card is
not a card with no heading, it is a card with no objectives YET, and
the heading is what says so. Without it the face opens on a plus and a
sentence floating in a gradient, anchored to nothing.

**One box, two skins.** The two faces' controls have to land on the
same pixel, so the box is shared and only the surface differs. Written
as two boxes with two sets of margins they came out 1px apart across
and 3px down — which is what the same-corner check is for.

**The turning square is sized off the pill's HEIGHT**, which is its
smaller dimension, at 340% — enough to clear the diagonal of a box
three times as wide as it is tall. A non-square leaves the ends unlit
for part of every turn, which reads as a fault rather than a
highlight; it is the card's own lesson at a different aspect ratio.

**THE DECK'S TWO ENTRANCES ANSWER `prefers-reduced-motion` TOGETHER,
OR NEITHER.** The second level's lift went in behind that query while
the deal — 46px of travel with a rotate and a scale, on three cards —
has never had one. That is exactly backwards: it gated the gentler of
the two and left the stronger one running, so a phone with Reduce
Motion on saw the deal every time and the lift never, which is
indistinguishable from the lift not shipping. Today neither answers
it, which is the decision the deck made on the day it was asked to fly
in.

**And a duration is not a length of motion — the curve decides how
much of it you see.** The lift went in at 14px over 200ms on the
deal's own `cubic-bezier(.22, 1, .36, 1)`, which is four fifths done
in the first third: a 200ms animation that is really a 70ms one with a
long tail nothing moves during. It was reported as invisible. 26px
over 260ms on a gentler curve spends the time on travel you can watch,
and is still a bit over half the deal on both counts.

**And it stops when its face turns away.** That check was written
first as "paused on every card that is not open", which found nothing
and failed for it — the control is built for the open card alone, so a
shut card has no rim to pause. The case that exists is the flip: the
front stays in the document with the schedule turned away from you,
and a conic gradient turning behind it costs a compositor pass a frame
to draw what nobody can see. **A check that finds nothing must not
pass**, so the count is asserted beside the state.

**The glyph's ground moved, so its contrast was re-measured.** `--dim`
went from flat paper to four layers of wash. Measured on composited
pixels to 3:1, because a glyph is a graphic — the arithmetic only
knows about `--paper` and this repo has already shipped one thing that
passed the arithmetic and read 2.92:1 on screen.

**The mark is a checklist and a target, reduced.** The reference had
four ticked rows and a target with an arrow through it, which at the
19px this is drawn at is a smudge with a hole in it. Two rows, one ring
and a centre. The page's outline BREAKS where the target crosses it —
drawn through, the two shapes merge into one blob. And the ring is r5
around a dot at r1.2, leaving 3.8 units of the 24 box between them:
above the 3.4 this repo measured as the floor before a closed shape
fills in. Two rings, as the reference has, leaves 3 and closes up.

**The plus is nearly nothing.** A full-width dashed box was a second
object on the card, competing with the objectives it was meant to sit
behind. It is a small mark in the glyph's own column now, and the press
target is still the 44px everything else holds to — only the drawing is
small.

**The back is the rare one.** A sheen rather than a colour: two washes
of the accent and one of the ink, angled across the same paper the
front is. It is the only surface in this app that is not flat, and that
is the point — the objectives are the one thing on the screen you chose
rather than scheduled. **Mixed from the palette, never a literal**:
the wheel moves `--red` through every hue there is, so a gradient in hex
would be somebody else's card on twelve of them. The alphas stay low
enough that it is a sheen and not a ground the words have to fight, and
`tests/schedule.js` measures a line of it on composited pixels.

**The rim is a foil edge, and it LOOPS.** A light that keeps going
round the card — the only thing on this screen that moves while you are
not doing anything, which is what makes the card read as something you
would keep rather than a panel. **Two boxes**: the outer one is the
ring, a border-width mask with the middle excluded, and the inner one
is a conic gradient turning at its own centre. A mask applies to an
element AND its content, which is what confines the turn to the band —
and it is why the turning box cannot be the masked one, since rotating
the ring swings a rounded rectangle round on its corner.

**The turning box is SQUARE, sized off the card's height.** A
200%-by-200% box is not square, and at 45° a non-square leaves the
ring's corners unlit for part of every turn: a gap crossing a corner
reads as a fault rather than as a highlight.

**And it is PAUSED unless the face is towards you.** Both faces of all
seven cards are in the document at all times, so left running that is
seven rotating conic gradients, each in its own masked layer, costing a
compositor pass a frame to draw something nobody can see. Reduced
motion stops the travelling and keeps the rim — the rim is the thing
that was asked for.

**`getBoundingClientRect` reports a box whether or not an ancestor is
hiding it.** The shut-card overflow check walks children now and STOPS
at anything that clips: the foil's turning square is 578px inside a
76px card and draws none of it, and a flat `querySelectorAll('*')`
reported six cards bleeding when nothing was.

**Two faces, one of them turned away** — `backface-visibility: hidden`
is what makes it a card with a back rather than two panels that swap,
and without it the schedule reads through the objectives mirror-imaged.
The turn is NOT remembered: an objective is for today, and a card found
face-down tomorrow morning is the app having kept the wrong half of a
decision.

**The back's title is `.ob-day`, not `.day-name`.** The front already
owns that class, and a second one per card made every query for the
week's day names return two — the deck read as "Tuesday, Tuesday" and
today counted twice against the rule about what the accent is spent on.

## A day off

**The week is a template and that is what makes it a shape** — every
Monday the same. What it could not say is that THIS Monday is not: a
holiday, a swapped shift, an injury. The only tool was deleting the
block, which changes every Monday there will ever be.

Two halves, and **the first needed no new record at all.**

**A DAY THE THING WAS NEVER ON IS NOT A DAY YOU MISSED IT.** The strip
read `tickLog` and nothing else, so Train on a three-day-a-week
schedule drew four misses every week for ever — and the figures under
it were a report on the schedule rather than on you: measured on that
fixture, a longest streak of **1** and **3.0 days a week** out of seven
with every single session kept. It reads a streak in the twenties and
7.0 now. Only the two items FED BY BLOCKS can fail to apply; Steps,
Fuel and Water are numbers you log and nothing about the week excuses
one.

Judged against TODAY's schedule for every day in the window, because
the week is a template and this app keeps no history of it. Storing a
copy of the shape every time it changes is a second record of the thing
the first record IS — and it would be wrong in the other direction the
moment anybody restored a backup.

**Then the exception the schedule cannot express**: one block, one date,
`sched.off.v1`, the same shape and the same grain as `blockLog`.

**IT IS THE ONE RECORD HERE WRITTEN FORWARD.** Everything else is
something that happened; a day off is what you set in advance. So it
takes the backfill window behind — correcting the last two days — and
no limit at all ahead. Never further back than that, because a day off
SKIPS a day in the streak, and a record you can edit six months later
is a leaderboard nobody can trust.

**Three states, and the third is a SIZE.** Kept is the accent, missed
is the flat neutral, and a day it was never on is the same neutral
drawn at 45%. Colour is not available: the rule on this screen is that
a colour never says whether, and a third hue would be inventing a
judgement for the one state that is not one. Size costs no contrast at
all — a dot beside a square. Drawn rather than left out: a hole keeps
the grid's geometry and scatters gaps through it that read as a
rendering fault.

**A tick always wins.** Train on a Sunday it is not scheduled is still
a day you trained; drawing that as "did not apply" throws away the one
thing the record is for.

**Struck out on the row, never removed.** A row that vanishes is a
block you have to remember was ever there, and the whole point of an
exception is that the shape underneath it is unchanged. The strike is
what tells it from a row behind you, which is `--spent` as well and is
a different claim — that one happened. It is also neither running nor
past: both of those are claims about a thing that was going to happen.

**Done and off are opposite claims about one block on one day**, so
setting either clears the other. Both standing leaves a row that is
struck out AND ticked, and a record that says the block both happened
and was not on.

**The toggle is a BAR, not a tick.** Every tick in this app is the
accent and they all say one thing — this happened. A day off is the
only state on the screen that is not a claim about doing anything, so
it takes neither the mark nor the colour: it wears the flat neutral the
strip draws it in, which is the record and the control agreeing.

**A control's HEADING is part of what it says.** It went in below the
workout picker first, under a label reading TRAINED, and read as a
second thing to train. It sits under the day's own heading now, beside
Done and above Trained.

### "Done today" was drawing on cards it could not address

`scDateOfDow` falls back to TODAY for a weekday outside the two-day
window, and the comment on it said `scTallyOpen` refuses that on the
way in. `scTallyOpen(today)` is TRUE, so it never did. *Done today*
drew on all seven cards, and pressing it on Friday's card from a
Tuesday marked **today** done — for Friday's block, which then rendered
back through the same fallback and looked entirely correct.

**A round trip through one wrong answer is self-consistent**, which is
why nothing ever showed. `scDowDate` is the same question able to say
no, and the editor uses it. Rendering keeps the fallback: a block's id
is per weekday, so a card reading today's log finds nothing of its own
in it.

**And the toast was a white slab.** `--ink` on `--paper` inverts the
page, which was right for exactly as long as the page was white — the
day the light palettes went it became a full-width white bar over a
near-black screen, on every save. It is the page's own surface with a
hairline now: the same answer that replaced the 3px white strip above
the workout deck, on the day that should have been.

## Morning, afternoon, evening

**Noon and five o'clock**, which is where the words already sit in
English rather than anywhere this app decided.

**A RULE, not a panel and not a tint.** The card already has a heading,
a border and a shadow; three tinted blocks inside it is a frame inside
a frame inside a frame. Rendered and looked at: the tinted version put
a red wash under eight greyed-out past rows and read muddier than the
hairline, and it cost enough vertical space to lose most of a session.
This is one line of 9.5px type and one hairline.

**A session with nothing in it is not drawn.** An "Afternoon" heading
over no rows is furniture, and on a real week at least one of the three
is empty most days — the seeded Tuesday has no shift on it, which is
what makes that testable rather than merely stated. **Both directions
are checked**: watching a heading disappear would pass on code that
never drew an afternoon at all, so the test puts a block after noon,
sees the heading appear in its right place, then takes it away again.

**The headings are interleaved with the rows, not wrapping them.** A
row's own grid aligns the glyph, the time and the name; nesting each
session in a box of its own gives three separate grids that agree only
by luck.

**The session you are in takes the accent** — a fourth use of the red
on this screen, after today's name, the running block and a place. It
is the same fact as the running block seen one level up, never a
different one.

## The week's rows

**The time is ABOVE the name, and the row lost a column for it.** It sat
in a third track at the right margin, so reading a row was a movement
out to the edge and back for every line, and the name — squeezed by a
column it could never collide with — wrapped on anything long. The rows
are taller (six blocks fill the screen where seven used to) and that is
the trade: the full width for the name, and one direction of travel.

**The time is `--dim`, and `--spent` was a real regression.** It went in
as `--spent` on the reasoning that the smallest type wants the quieter
token, which has the two backwards: `--spent` is the LIGHTER one at
4.74:1, and 4.74 is a rounding error above the bar rather than a margin.
The suite caught it from an angle nothing anticipated — the running
row's sweep lays a 13% wash of the accent across that line, and a wash
over 4.74:1 is under 4.5:1.

**A glyph per row, worked out from the name, with nothing to set.** A
schedule you have to decorate is a schedule you stop keeping. It has
the gutter to itself and sits centred against the pair of lines.

**The deck did NOT reverse any of this, and it nearly did.** The lab
mock the card layout was chosen from put the time in a right-hand
column beside the name, on one line — which is exactly the arrangement
the paragraphs above record replacing, for reasons that were measured.
What was being chosen in that mock was the SESSION treatment; the row
underneath it was a lab construction nobody had opinions about, and
shipping it would have undone a decision by way of a mock that happened
to be drawn differently. The gutter narrowed from `--meas` at 52px to
30px, because 52 was the left margin of a full-width row and is a fifth
of a 268px card — the glyph is the only thing in there now, so the
column is sized to the glyph. Nothing else about the row moved.

**Tap edits; a long press ticks.** The week is where you CHANGE the
schedule, so the tap keeps doing what it always did. The long press is
550ms and cancels on any movement over 10px — without the move guard
every scroll of the deck that begins on a row fires it, because the
finger is on a row for the whole gesture and the gesture is a scroll. A
scroll inside `.day-card` does not reliably cancel the pointer on the
row it began in, so the guard is a `moved` flag rather than
`pointercancel`. The click that follows a fired press is swallowed by
an explicit flag, never by inferring from the timer: the timer is null
after an ordinary tap too, so a check on it swallows every click.

It is deliberately not the only way to tick a block — the tally does
the same thing with a plain press and always did. A long press reaches
neither a keyboard nor a screen reader, so it is a shortcut from the
row the block is on, not a feature that lives here.

**The measure is gone.** It was a rule as long as the block is — the one
thing this design added, and the reason the layout was picked. What
killed it is that the row PRINTS the range now: with `10:00–18:00` on
the line above, a bar saying the same thing is the tally-card titles all
over again. And on a real morning almost every block is under an hour,
so the rule was a 3px stub beside the glyph, reading as a stray dash
rather than as a length. Its three assertions were replaced rather than
deleted — the printed range has to be each block's real start and end,
and more than one distinct value, because a constant string is "present"
too.

**It was also the only mark for a block the tally had counted**, so
removing it silently would have made a finished block identical to an
untouched one — and the two records agreeing about one morning is why
the link between them runs both ways. That state is a tick beside the
glyph now, drawn only when the block is done: a mark that APPEARS rather
than one that changes, so an ordinary row's gutter still holds one
thing. **It is the ACCENT**, and it was `--ink` on the argument that
the accent already meant the block running now. Counting the uses was
the wrong question: what the accent means on this app is ONE claim —
this happened, or is happening — and a done block, a kept day on the
tally, today's name, the running row and what you trained are all that
sentence. Adding to it made the rule shorter rather than longer.
Behind you it goes to `--spent` with the rest of its row, because the
accent is for what is left of the day.

**EVERY TICK ON THE RECORD IS THE ACCENT.** A done objective, a done
block on its row, a picked workout, a kept day on the tally — one
claim, one colour. The objectives' tick was `--ink`, which on the one
face in the app that is not flat made a ticked-off objective the same
colour as the words it was ticking off.

**AND EVERY TITLE AND EVERY FILLED CONTROL IS WHITE.** That is the
other half of the same rule and it was got wrong in both directions on
the way here. *Done today* went to the accent for one round on the
argument that a done block and a kept day are the same claim — true of
the RECORD, and that toggle is a control. Beside it the day chips were
`--ink` and the Save button under them was the accent, so one form
answered two questions in two colours, under headings that were a
third.

**The accent marks what happened. Chrome is white.** Titles: `.label`,
the tally's own label, the parsed preview's day.
Filled controls: Save, the deck's *Log …*, *Done today*, the add
button, a set chip, Undo on the toast, a picked workout chip.

**`MAIN OBJECTIVES` is the one title that keeps it**, and it is not an
exception smuggled in. The face it names is the only surface in this
app that is not flat — a sheen mixed from the accent — and a grey
heading over it reads as a caption for something else rather than as
the name of the thing you turned the card to find.

**Two more keep it and both are the record wearing a title's
clothes.** The session you are IN is a heading, and it is the running
block seen one level up rather than a word naming a section. Today's
day name is the same: it says which day you are on. A heading that
names a section is white; a heading that says YOU ARE HERE is a mark.

**What sits on the accent is your FACE now, and the check had to
move.** It read the add button — accent ground with `--on-red` on it —
and the day that went white the measurement became near-black on
white at 18:1, which passes without looking at the accent at all. The
face is the one place `--on-red` still lands, and it is pushed to your
friends, so it is drawn on pages this one has never seen.

**And what you trained is a step smaller than the place beside it.** A
place is where you have to be and reads at the row's own weight; a
session is a note about what already happened. At one size the two read
as a single label broken in half. Asserted as a relationship rather
than a pixel count, so a change to the type scale moves both and the
check still means what it says — which needed a place PLANTED on the
fixture, since the starter week has none typed on it and a comparison
against nothing reported `9 against undefined`.

**And a check that only passes at certain hours is worse than none.**
The check on this colour read the fixture's own 06:30 Train, which is
`is-past` from about seven in the morning — and `--spent` is one of the
two answers it accepts, so reverting the colour to `--dim` sailed
through it at every hour anybody would run the suite. `is-past` is set
on `.day.is-today .row` alone, so it now reads a row on another card,
which cannot be behind you at any hour. Proved by reverting the colour
and watching it fall over.

**NOTHING IS DRAWN BETWEEN THE ROWS.** There was a hairline under
every one of them, and the session heading had a rule running off it
and a count of what was under it — on a full day, seventeen marks
carrying nothing. A line between every two items in a list is what
makes it a table, and a table is a thing you scan for a value rather
than a list of things you are going to do. Space does the same work
and draws nothing to do it. Six other treatments were rendered over
the real card first: one line a block with the glyph gone, the start
time only, ghosted glyphs, a vertical spine through the gutter. The
spine was the best picture and the wrong answer — it removes six rules
and adds one, which is a different ornament rather than less of one.

**A FINISHED BLOCK HAS NO TIME.** The figure is what you plan against
and there is nothing left to plan about a morning that has happened,
so the card empties out behind you as the day goes and what is left on
it is what is left of the day. Only TODAY's card: `is-past` is set by
`scLive` on `.day.is-today .row` alone, and a Monday with its mornings
rubbed out would be the deck claiming the week only runs forwards. It
costs a screen reader nothing — the row's `aria-label` carries the
full range through `scRangeLong`, drawn or not.

Measured as a BOX, never as a class or a computed `display`, and both
sides of it: "no past row draws a time" passes on a rule that hid
every time on the card, and on a day with nothing behind you it passes
by finding nothing at all.

**And the column check had to be narrowed for it.** `.t`'s left edge
is one number down the card — but a box that is not drawn reports 0,
so a finished row was being compared against a real column. It reads
the rows that DRAW a time now. The GLYPH is still every row, because
every row has one and that is the column the narrowing could have
hidden. Proven by shifting the running row's time 8px and watching it
fall over.

**The name went 16/700 to 15/600 with the rules.** The hairlines were
carrying the separation and the name was carrying the emphasis; with
them gone the name is the only thing on the row at full strength, and
16/700 sixteen times down a card reads as a wall. Three steps still —
800 running, 600 ahead, 500 done.

**A CSS comment cannot quote a close-comment marker.** Writing one in
prose ends the comment there, and every line after it becomes
declarations the parser throws away along with the next rule. This
happened twice in one edit: the comment lost its terminator, the `.ic`
rule vanished and the unsized `<svg>` filled its parent at 300x150 —
and the replacement comment, which was explaining that exact trap, broke
the same rule again by naming the marker.

**Judged at 22px, which is the size a row draws them.** Not a
formality: the first sheet had `drive` and `rest` as the same silhouette
(a body with no wheels under it is a sofa), `clean` reading as a pencil
with a plus beside it, and eat, coffee and cook as three bowls of steam
told apart only by which way a handle pointed. All four looked fine at
88px. **Two glyphs with one silhouette is worse than a glyph missing,
because the row is then confidently wrong.**

**A closed shape inside a glyph needs 3.4 units of the 24 box, or it
fills in.** The sneaker was drawn five times with a midsole as its own
band — four units deep, a 1.8 stroke on each edge, so 2.2 units of white
between them, which is about two device pixels on the row. All five
closed into a solid slab and read WORSE than the flat shoe they were
meant to beat. Anything inside an outline at this size is a single
stroke; the shape has to come out of the silhouette. The lace flap, the
heel counter and the swoosh each went the same way.

**The ORDER of the keyword table is the whole mechanism.** First hit
wins, so every pair where one phrase contains another is listed the long
way round — `walk the dog` before `walk`, `work out` before `work`,
`school run` before `run`, `water plants` before `water`, `meal prep`
before `meal`. Each was a real collision before it was a line. Matching
is on word boundaries: a substring match looked perfect on the seed and
mislabels the moment anybody types a sentence.

**And "Train" is the gym, not the railway.** It is genuinely both; this
app's own schedule ships a Train block that is a gym session, so the gym
wins and the railway is reached by commute, travel or flight. A word
that means two things has to be DECIDED, and the decision belongs in the
open where a test can hold it.

The glyphs are anonymous paths, so the icon's key is written onto the
element — without it there is no way to assert from outside that "walk
the dog" reached the paw and not the walker, which is the only thing the
ordering exists to do. `tests/schedule.js` also holds both directions of
coverage: a keyword pointing at a glyph that does not exist draws an
empty box, and a glyph nothing can reach is dead weight that looks like
coverage.

**`tests/gauntlet.js` does not visit `schedule/` at all.** Known, not
fixed here. Its twelve standing faults are all RADIUS in `jade/`.

## An invitation is a link, and the link carries the server

**A code alone names nothing.** `K7PQ2M4X` is a row in one KV
namespace, so handing it to somebody is only an invitation if their app
is already pointed at the same worker — and nothing in their app knows
whether it is. It worked because every copy shares one `HOME`, which is
a coincidence of there being one deployment rather than a property of
the design. Deploy a second and every code is ambiguous with no error
to show for it: the read misses and the app says *nobody has that
code*, which is indistinguishable from a typo.

So the invitation is a URL carrying both, and `at` is written **only
when the server is not HOME**. A link that names the default is a link
that breaks the day the default moves, and pinning every invitation to
today's address is how a rename becomes a dead link in everybody's
messages.

**It is the fragment, never the query.** Both survive GitHub Pages, but
a query string is sent in the request line and a fragment never leaves
the browser. A friend code in somebody's access log is a small thing,
and it is the only kind of thing this app has spent every other
decision not doing.

**Read at boot, redeemed at the tab.** Reading a hash costs nothing and
reaches nothing; the join and the add happen through the same
`scArriveFriends` every ordinary visit takes. An invitation that joined
a server from the wiring would be the single hole in *no request until
you are on that screen*, which is the assertion the whole friends half
is built to keep.

**The link decides the server only for somebody who has not joined.**
Once you are on one, your record and every code on your list live
there, and letting a link move you would orphan both silently — every
existing friend would then read as *nobody has that code*. A link to
another server is refused with a sentence, not followed.

**And the hash is stripped the moment it is read.** Spent, it adds
nothing on a reload; left in the bar, a bookmark of the page is
somebody else's invitation for as long as it exists. `replaceState`,
not `location.hash =`, which pushes a history entry and turns Back into
a no-op that looks broken.

**The invitation is cleared BEFORE the request, not in the callback.**
A fetch that fails offline must not leave a pending add that fires
again on the next repaint — and `scAddFriend` refuses a duplicate
politely enough that the second attempt would look like it had worked.

**The test is a second phone, and it is the only thing that can hold
this.** Every part of the feature is invisible from the sending device:
the hash being read, the server arriving from the link rather than the
build, the add happening untyped, the bar being clean afterwards. A
fresh context with nothing in `localStorage` and one URL is the whole
check. **The live worker is routed to a refusal in it** — if the link
is not read, `HOME` is the fallback, and the test would otherwise make
a real request to the deployed server and could pass while doing it.
Breaking the arrival on purpose fired that guard exactly as intended.

`navigator.share` is stubbed to record rather than open, because
Chromium has none: without it the button falls to the clipboard branch,
the link is only readable through a permission grant, and the branch a
phone actually takes goes untested.

## The one browser this is developed on is not the one it runs on

**Four fixes for one bug went out on a model of it rather than a
measurement.** The edit sheet's two time fields overflowed their row on
iOS and on nothing else, and every attempt was about track sizing —
`minmax(0, 1fr)` for the `1fr`, `min-width: 0`, `max-width: 100%`,
`margin: 0`. All four were reported back as still clipping.

It was never the track. **A natively-appearing form control in Safari
keeps its own metrics and does not take the author's.** Measured on the
phone: tracks 191px each and correct, the field's `width` computed to
191px as told, and its border box 221px — `box-sizing` came back
CONTENT-BOX in spite of the `*` reset at the top of the file. 191 of
content plus 28 padding plus 2 border is 221, and two of those overflow
by 30. `-webkit-appearance: none` is what hands the box back, and
`box-sizing` then has to be said again locally, because the universal
selector is where it was being taken from. The picker is not the cost:
tapping still opens the iOS wheel.

The tell was in the same sheet and was read past three times: `.grid2
.field` sets `min-width` and `max-width` in ONE rule, and the phone
reported `max-width: 100%` applied while `min-width` came back as
**45px**. One rule, half of it landing, is never a specificity story.

**Chromium is the only browser on this machine, and it sizes
`input[type=time]` to fit.** So every layout assertion written for this
passed identically whether the fix was there or not. A check that cannot
fail is worse than none, because it is what made three of the four
claims of "fixed" sound verified. The tests were green the entire time
the app was broken.

**What ended it was a page that took the measurement on the device.**
`schedule/probe.html` drew the row and printed its own computed tracks,
box-sizing, appearance, min-width and overflow — one screenshot, and the
cause was in it. Then the same page drew the row twice, as shipped and
with the native box forced back, so a second screenshot confirmed the
fix rather than another round of reasoning. It was deleted the moment it
had answered, which is the whole shape of the thing: **a probe is
written to be thrown away, and leaving it in is how it rots into a page
nobody dares delete.**

Only then is a test worth writing. Forcing `appearance: auto` reproduces
the phone's numbers exactly in Chromium, so the assertion is a
measurement — the fields are sized by their border box, the native
appearance is gone, and nothing draws wider than its track — and it was
proven to bite by reverting the fix and watching it fall over. **A
source-text check for the declaration would have passed on a stylesheet
that had the line and no effect.**

If a phone reports something the suite says is fine, the suite is
measuring the wrong machine. Ship a probe, read a number off the device,
and only then reason.

## "Now" is a time, and it brings an hour

The one time word with no digits in it. It resolves to the clock and
defaults to sixty minutes, for the same reason a bare "at 9" gets an
hour: that is the length of the block you would have typed, and it is
the one thing about "now" you can be wrong about without losing the
sentence.

**It is scanned whatever else the sentence carries, and used for the
TIME only if nothing else set one.** An explicit clock beats it —
somebody who says both is correcting themselves and the digits are the
correction. But the word is struck out either way and supplies the day
either way: "read now at 3" was landing a block called "Read Now" that
still did not know which day it was on, which is the app hearing the
word and using none of it.

**Two patterns, not one with an optional tail.** An optional group
after `\bnow\b` makes "now" and "now for 2 hours" the same match at
the same index, and which one wins is then the engine's backtracking
rather than a decision.

**Clamped to the end of the day, never rolled over.** A block that
starts at 23:40 and ends at 00:40 is on two days, and this app's whole
record is one day per row.

## The clock is the phone's, not the app's

Every time a PERSON reads now follows the device: 24-hour where the
phone is, 12-hour with a meridiem where it is not. `scHHMM` stays
strict 24-hour and is not part of that — it is the value an `<input
type="time">` takes and the format the parser reads back, and a sweep
that reached those fields would break the edit sheet on exactly the
phones this was written for. `scT` is what a person sees.

**Asked by FORMATTING a known afternoon time and looking for letters**,
never by reading a locale off `Intl`. The 24-Hour Time switch in iOS
Settings changes what `toLocaleTimeString` draws while the locale stays
whatever it was, so the only reliable question is what the device
actually renders. `Intl` is the fallback for an engine that says
nothing, and 24-hour is the last resort because it is the reading that
cannot be ambiguous. Resolved ONCE at boot: it cannot change without a
reload, and a locale lookup per row is sixteen a render.

**The meridiem is once per range, on the end.** A row reading
"9:00 AM–11:00 AM" spends the column the name needs, and with an end
time known and a block under twelve hours the start has one reading
anyway. The span's ends are the exception in the other direction: on a
24-hour phone an axis needs no letters, but "5:45" and "11:00" without
them are two times that could be either half of the day.

**THE SUITE'S LOCALE IS PINNED, and that is not tidiness.** With the
output following the device, an unpinned context measures the machine:
the same assertion reads "09:00–11:00" here and "9:00–11:00 AM" on a
box set to en-US, and the one that fails is the box. `PHONE` is en-GB,
and the 12-hour half is measured on its own en-US context at the foot
of the file — a format that follows the device cannot be checked on
one device.

## Nobody is called "You"

`scJoin` defaulted the name to `'You'` and PUSHED it, so every person
who had not set one was literally called that on the server. Add a
friend and the board reads "You" twice. "You" is a label for your own
row, decided when the row is drawn; it is not a name and must not
leave the browser.

Records already out there carry it, so a peer named "You" is read as
unset and falls through to their CODE — unique, and the string you
typed to add them. Nobody picks it as a nickname, and the one person
it could honestly belong to is the one row that is not drawn from peer
data.

**A profile is offered before a friend is — and it is the ONLY thing
offered.** Before a nickname there is nothing to add anybody to: your
row says "You", which is a label rather than a name, and a friend who
adds you back sees a code. Drawing both was offering a choice with one
right answer, so Add a friend is not on the screen at all until there
is a profile; and the offer stops the moment it is done, because a
"create a profile" that never leaves is a task you can never finish.
Both states are measured, since each passes on the other's bug.

**The line under it says why the other action is missing**, not what
the sheet is about to ask for. The board carried a description under
every action, which is a screen reading as instructions for itself.
What survives beside it is the promise — one line, because it is not a
description of a control.

**A LINK NEEDS NO PROFILE, and a typed code does.** The two doors are
not the same: arriving on a link adds somebody untyped through
`scArriveFriends`, which has nothing to do with your own record, while
typing a code in is you putting yourself on somebody's board. The
suite's link-phone had to be given a nickname before it could use the
second door, which is the rule working rather than a fixture detail.

**And your own row opens you.** Rows were pressable only when there
was a friend behind them, on the rule that a name you can press which
opens nothing is worse than a name you cannot. Your own row was the
one that opened nothing — and the setting it needed was three taps
away behind a link called "Your code". A board that says "You" twice
is somebody who could not find the place to fix it.

## The first minute

**The seed was one person's real week, and it was the default.** Wake,
Train and Walk around an actual shift pattern and actual trading hours,
taken from `routine/data.js`. Every stranger sent the link opened it and
found somebody else's life filled in, down to which days they worked.
It shipped because a file that made a good default for the person who
wrote it was never asked whether it made a good default for anybody
else — it was doing two jobs, fixture and first run, and only one of
them was a default.

The app ships a generic starter now — five blocks a day most people
recognise, at times most people could live with — and the specific week
moved into `tests/schedule.js`, which is where a fixture belongs. The
argument for having a seed at all survives: a first open should be a
week with a shape rather than an empty frame with instructions in it.

**The app names its server, and the promise moved rather than went.**
`HOME` in `schedule/app.js` carries the `.workers.dev` address, so
nobody is handed a URL to type and mistype. What used to be checked —
friends is off until you turn it on — has become something stricter and
truer: **the week, the ring and the tally reach nothing that says
anything about you**, and a single request off origin before the
Friends tab is opened fails the suite. Arriving at that tab claims a
code; drawing it still only draws, which is the same split that stopped
the first version recursing.

**That sentence read "reach nothing at all" and it had to be narrowed
once, on the day Mind's Popular list got real jackets.** The honest
version of the claim was never the COUNT of requests — it is that
nothing leaving carries your day: not the schedule, not a tick, not a
date, not a note, and above all not what you typed. Six public book
covers are the same six from every phone, chosen before anybody opened
the app.

**So the allowance is two exact URL SHAPES and never a host**, written
once at the top of `tests/schedule.js` and read by every off-origin
check in the file: `/b/isbn/<digits>-M.jpg?default=false` and
`lookup?id=<digits and commas>`. `openlibrary.org` serves the SEARCH
and `covers.openlibrary.org` serves the jackets, so allowing the host
would wave through the one request these checks exist to catch, and an
id list of digits cannot smuggle a title. **Widening it back to a host
is how the leak gets in.**

**The sentence about what leaves has to live where nobody presses
through it.** It was on the turn-on sheet, on the argument that a
paragraph you press through is a decision and one you merely arrive at
is a disclaimer. With the sheet gone that argument inverts: it sits on
the board now, visible every time instead of once.

**An init script runs on every navigation.** `tests/schedule.js` seeds
`sched.net.v1` so it never touches the live server, and written
unconditionally it put the record back to `on:false` with no code after
the page reloaded halfway through — throwing away the claim the test had
just made. It surfaced four hundred lines later as a log post that never
landed. Seed only when the key is absent.

**And a test that points the app at a dead end must answer it.** Left to
the static server a POST gets 405; answered 404 it is still a failed
fetch, and Chromium logs any failed fetch as a console error — which the
last assertion in that file counts, and whose text carries no URL, so it
cannot be filtered by path either. The stand-in answers 200.

## The worker

`worker/` is the one thing in this repository that is not a static file
in a browser: a Cloudflare Worker over one KV namespace, and the server
for the friends half of `schedule/`. It exists because a leaderboard
between two phones cannot be done inside one of them. Nothing else
reaches it and nothing else may — the promise that a screen keeps its
data on the device is still the promise everywhere the worker is not,
and `schedule/` is the only app that has a URL for it.

**It cannot tell you who anybody is, and the friend list is the reason.**
There are no accounts, no email and no sessions; identity is two strings
the client generates — a short public `code` that reads, and a secret
32-hex `key` that writes, stored only as its SHA-256. **The friend list
lives on the client**, so there is no `/friends` endpoint and the server
holds no graph. That absence is load-bearing: the endpoint that would
make it convenient is one line shorter and hands the whole social graph
to somebody else's machine for nothing. `tests/worker.js` asserts the
door is not there, which is the only kind of check a missing feature can
have.

**Thirty days is the shape of the data, not a policy note**, and the
window runs two days AHEAD of the server. That is not slack. The worker
runs on UTC and the client files a day under its OWN local date — which
is what stops a tick taken at 9pm in London landing on yesterday — so
east of Greenwich the two disagree for part of every day. A window that
stopped at the server's today would drop the day being lived in, on
write, and answer 200.

**A Worker is a function from a Request to a Response**, so `tests/
worker.js` runs the real file in Node against a Map standing in for KV:
no account, no network, a second and a half, and it goes second in the
suite behind `names`. Everything it checks fails SILENTLY in production
— a day filed under the wrong date, a write accepted without a key, a
picture id that dedupes nothing. Two of those three were in the first
draft, and the second is the sharpest lesson in the folder: the id was
hashed from `Date.now()` under a comment that said "stored by content
hash, so posting the same picture twice costs one entry". It reads
identically, it dedupes nothing, and the comment was the only place the
intent ever existed. **That happened twice in one day** — the client
pushed each log's `local` field, the whole data URL of its own
photograph, under a comment saying "this is never sent".

**The CORS allowance is a pattern, not a list.** It named three origins,
one of them a hardcoded dev port, and the app's own suite could not talk
to it: `tests/run.js` finds a FREE port at run time, so it is never on
any list written in advance. It surfaced as "could not reach that
address" — a CORS rejection wearing a network error. Loopback on any
port is allowed now, because a local port number was never a security
boundary; the production origin is still exact, and `*` never.

**The client half is inert until you turn it on, and that is measured.**
`scApi` returns before it builds a request when there is no URL, so
`tests/schedule.js` can keep counting every request the main page makes
and failing on one that leaves the origin — the app's whole promise.
The friends section runs on its OWN page for exactly that reason:
relaxing that filter to let the section through would quietly relax it
for everything else.

**Both clocks have to be frozen together.** The page files a day under
its own local date and the worker trims to a window from its own clock.
Freeze only the page and you are measuring a five-day skew rather than
the app — the first run of the round trip reported an empty board and
looked like a bug in the client.

**A paint must not fetch.** The first version refreshed from inside
`scPaintFriends` and repainted from inside the fetch. That is a loop,
and it did not even need a server to close it: with nobody on your list
`scPullAll` has nothing to wait for and calls back synchronously, so the
first paint recursed until the stack went — and came out as a board with
its buttons and no rows, which reads as an empty leaderboard rather than
as a crash. Arriving at the screen fetches; drawing it only draws.

**A friend's accent is a colour your page never agreed to.** Thirteen
themes each way is 169 pairings, and every crown measurement before this
was of your own accent on your own page — the one case a palette cannot
get wrong. `scCrown` mixes their colour toward your ink and stops at the
first step that clears 3:1 for a graphic. All 169 were measured on
composited pixels: aiming at a bare 3.0 puts **26 of them under 3:1 on
screen, worst 2.92:1**, because the page draws three washes over `--g0`
and the arithmetic only knows about `--g0`. At 3.4 the worst measured is
3.25:1 and **97 of the 169 never move at all**. The suite measures the
six that came out worst, and dropping the constant is what it catches.

That measurement was itself wrong twice before it was right: the first
harness reloaded a page whose `addInitScript` re-seeded the peer record,
so all 169 pairings measured the same black accent; the second planted
the accent only in the client's cache, and arriving at the screen
re-fetched the peer and overwrote it before a pixel was read. **A
measurement that produces a plausible sheet of numbers is not evidence
that it measured the thing.**

**Options came from lenses on the friends screen too**, and the pattern
held: five ways to take things OFF the board, four for a friend's page,
three for the state before you turn it on — each rendered over the real
app at 390x844, which is the phone rather than a grid cell. What shipped
was the one nobody would have converged on: **two stops**, so the board
and the feed are never on screen together and the CONTROL is the
heading. A label naming a section beside the thing that takes you to
that section is the same word twice.

**Nothing on that screen is a filled block any more.** Two solid accent
rectangles for things done about once a week each, sitting under a
three-row list, were louder than the board they were about. A line of
type with a glyph is the same 44px tap. **The glyph carries meaning**:
`+` for the actions that make something exist, a chevron for `Your
code`, which shows you a string you already have — given the plus as
well it read as a fourth thing to create, on the row directly under the
one that adds people.

**The friend's week is discs whose SIZE says how many, and that is a
correction.** The first cut varied the ALPHA of their accent from .42 to
1, which measured **1.30:1 on the white page for solar's amber** — and
the same pass established that opacity was never the lever, because that
amber is about 1.9:1 on white at FULL strength. Diluting a colour that
already fails only makes the number worse. Size costs no contrast at
all: every disc is drawn at the one strength `scCrown` has already
solved to clear 3:1 on your page, and the count moves the diameter.
A day with none is a flat neutral, never a red one — the habits screen's
rule, for the habits screen's reason.

**A polarity-agnostic measurement, or none.** The pass that caught the
disc also reported the unlit stop's label at **1.05:1**, which was the
measurement and not the control: it took the 3rd percentile as ink and
the 90th as ground, and the themes are dark, so it compared the track
against itself. Measured from the most
common pixel outward it is **7.64:1**. This repo has now made the
light-on-dark assumption in three separate harnesses.

**A DAY IS TWO COUNTS NOW: the five, and the blocks.** A friend could
see you ticked three of the five and had no way to know whether you
trained — the blocks were never sent at all. `days[k]` is
`{ t, b }`: how many of the five, and how many of your blocks you
kept. Never which five and never which blocks, because a count says
you showed up and a list says what your day is, and the second is the
thing this app exists not to send. The schedule itself has still never
left a phone.

**Every record written before that carries a bare NUMBER**, and those
records are on the server right now with up to thirty days left to
live. Read as an object they give NaN in every figure they feed, so
the shape is normalised on the way IN — `scDayOf` — rather than
migrated on the way out: the writer is the phone that owns the record
and it overwrites itself on the next push, so there is nothing to
migrate. `tests/schedule.js` plants an old-shape record and reads the
board off it.

**The strip is the blocks, and the two figures above are the five.**
The question you open somebody's profile with is whether they are
doing the thing, and the thing is the blocks. The count rides the
heading rather than taking a third figure — three at 26px do not go
across a phone, and this one is about the picture under it.

**And a day showing up is a day you did ANYTHING.** `scRunOf` counted
ticks alone, which was all there was; a day you kept every block and
touched none of the five was a day off.

**The friend's week became a MONTH, and the mark changed with it.**
The record already holds thirty days and both figures above the strip
are about thirty, so seven of them was hiding three quarters of what
is there. Two things fell out of the count and both are the same
arithmetic: the two-letter day labels went, because nine pixels a cell
does not take two characters — and they were telling a Tuesday from a
Thursday, which is a question about a WEEK — and the disc went back to
a BAR. A disc's diameter is bounded by the cell's width, so at thirty
the smallest is about four pixels and antialiasing alone took it to
**1.18:1** on the white page. A bar's height is free of the count, so
it holds its colour at any width. The note saying a chart of seven
numbers between 0 and 5 is more apparatus than the numbers deserve was
written about SEVEN; thirty of them is a shape, and a shape is what
you came to read.

**And the contrast check has to sample a LIT bar.** An unlit day is
deliberately the flat neutral — a day with none is never a red one —
so it makes no colour claim, and holding it to 3:1 measures a mark
that is not breaking the rule. Over thirty days the first cell is
usually empty, which is how a passing design started reporting 1.18:1.

**A post is a card.** A hairline and a 16px radius, so a feed is a
stack of things rather than one column of text with photographs in it
— the boundary between two posts was carried by nothing but a gap,
which is enough between two lines and not between two pictures. A
border and never a shadow: the tally earned this app's one exception
to "nothing rounded or shadowed" by making the photograph the card,
and here the photograph is IN the card, so the card only has to be an
edge. The radius nests — 16 outside, 12 on the image — because two
rounded rectangles at one radius read as a mistake.

**A profile is a WALL, not a second feed.** It drew every log out in
full, one under another — which is the feed, and the feed is its own
stop two taps away. A profile wants the shape of what somebody has
done: three across, square, the photograph filling its tile, and the
words one press in. A log with no photograph still gets a tile
carrying its own first line, because dropping it would make this a
photo album, and a photo album is a different claim about somebody.

**The post that opens carries the way back.** The sheet is one at a
time in this app, so opening a tile REPLACES the profile — without a
way back, closing lands you on the board and the profile you were
reading is two presses away again.

**Inside the friend's sheet the post is BARE**, because there the frame
is the sheet and a card in a card is the frame-inside-a-frame this
project keeps taking out.

**Deleting a log ASKS, and there is no bin.** The rule here is that
nothing deletes without a way back, and the written exception is the
reminders — a bin protects a record you cannot rebuild, and a reminder
you have dealt with is not a record of anything. A log is the other
way round: a photograph and a line about a day, and the photograph is
the half you cannot get back. There is no bin on this screen, so the
ask stands in for one. Nothing sweeps the picture and nothing needs
to: the worker puts every image under a TTL two days past its own
window, so a blob nothing points at expires by itself. The push is the
whole record, so the delete reaches every friend's feed on their next
fetch. And the control is drawn ONLY on your own posts — one that
exists and refuses is worse than one that is not there.

**And `.sheet .fp-k` rather than `.fp-k`.** `.label` and `.menu-item` are
defined further down `schedule/app.css`, so at equal specificity they
win however the new rule is written: the friend sheet shipped one round
with two red capital headings and a hairline under Remove, with the new
classes sitting on the elements doing nothing. That is the fourth time.

**The tally cards are glyphs now, and the glyph IS the name.** Each
card carried its title at 17px bold in one corner and nothing in the
other; with a mark opposite it the two said the same thing, and the
word was the half that could go. What did NOT go is the name in the
card's accessible name — without that, a screen reader arriving at the
grid is handed five buttons called "logged" and "Tap", so the check is
in two halves: nothing draws the word, every card still says it.

**An inline `<svg>` with no width or height falls back to 300x150 and
fills its parent.** It happened the moment the sizing moved off the
markup and into a sheet, and it is silent — the glyph is still there
and still correct, just enormous. Measured rather than assumed.

**Steps is two prints and both are the same path scaled.** Drawing a
small footprint by hand a second time lost the taper that makes the
first one read, and two shapes nearly the same but not quite look like
a mistake rather than a pair. The first cut placed them at .55 and they
came out as SPECKS on the real card — the 4x sheet said they were fine.
That is the second time an enlargement has lied about a treatment; a
glyph is judged at the size it is drawn, full stop.

## Finish a training block and it asks what you trained

**IT HANGS OFF THE TICK, NOT THE TAP.** Tap edits — that is the week's
rule and it stays — so the moment to ask is the one press that already
means *that happened*. Three doors: the tally's Train card, a long
press on the row, and the editor's *Done today*. The editor is not the
convenience one, it is the only one a keyboard or a screen reader can
reach; the long press is a shortcut from the row it is about.

**Two levels, because a split is not a workout.** Four kinds — Bro
split, PPL, Run, Recovery — and the one you press opens into its own.
One flat list put Push beside Run as if they were the same answer and
had nowhere to put a session that is not a lift. A fourth level of
*which press variation* would be a training log, and this is one press
at the end of a session.

**RECOVERY IS A GROUP, NOT A ROW UNDER A SPLIT.** A stretch, a slow
incline walk and a cold plunge have nothing in common except when you
do them, which is exactly what makes them a group. Without it they are
not loggable at all, and a day spent recovering reads as a day off.

**A SESSION CAN BE MORE THAN ONE THING.** Pull and abs, legs and core:
most people's actual session is a lift plus one small thing, and made
to pick one they either lie or stop logging. So the card TOGGLES and
the foot is the answer — "Log Pull + Abs", naming what it is about to
file. That costs a press on a single pick and buys a screen where you
can see what you are filing.

**The keys are joined in the SAME field**, not kept in a second one:
every reader of this record goes through `scWorkoutsOf`, so a shape
nothing else knows about cannot leak, and a record written before this
is a list of one. Order is press order, so "Pull + Abs" reads the way
it was chosen rather than the way the list happens to be sorted. A
component naming a workout this build no longer has is dropped and the
rest of the session survives.

**The chip is the PAGER, not the picker.** `aria-pressed` says which
card is at the front; whether that card is chosen is the card's own
state, and a chip meaning both would be one control answering two
questions. The tick on a chip is a readout, so a pick scrolled off the
front is still visible without stepping through the deck to find it.

**A SESSION IS ONE ROW, NAMED FOR THE WHOLE OF IT.** It landed in every
panel it named first — Pull and abs counting toward Pull and toward Abs
— and that was wrong: Pull and core is ONE thing you do. It has its own
length, its own days and its own place in the week, and split across
two panels none of that is anywhere. The row is "Pull + Core" and its
time is both parts summed. What that costs is that Pull alone and Pull
+ Core are different rows, which is right — they are different sessions
— and it is why the order is press order, so the same two chosen the
same way always land on the same row.

The session count is one entry per logged BLOCK either way, or a day
you trained once reads as two.

**The way back is an ARROW.** It was the words "All kinds", underlined,
sitting under the deck beside "Take it off", so the two ways out read
as a paragraph of options rather than as a way back and a delete. A
back control is the one thing on a screen that never needs naming.

**The key is QUALIFIED — `ppl.legs`, not `legs`.** Legs is in two
groups and Core is in two more, so a bare key names two cards with two
colours, and the one it resolved to would be whichever came first in
the list. That is not a decision anybody took.

**Every workout carries a literal hex, and it is the one exception on
this screen.** Everything else mixes its colour out of the palette,
because the wheel moves `--red` through every hue there is. A colour
that says WHICH thing this is has to be the same on every theme or it
has stopped being that thing's colour — the habits screen's argument.
It never says whether: the card is `--ink` with `--paper` on it in
every accent, so the hue is a wash in one corner and the figures at
the top.

**46%, and the arithmetic is not where that came from.** Mixed 66%
toward `--paper` the figures compute to 4.6:1 against `--ink` across
thirteen palettes by nine hues — and measured **3.28:1** on screen,
because the card is not `--ink`: there is a wash of the hue in one
corner and a swoop across the middle, and the sum knows about neither.
Same gap as the friends crown, same direction, about the same size. 52
then measured 4.47, which is under the bar by a rounding error and is
the `--spent` lesson a third time.

### The card carries its colour all the way across

It was a 30% wash of the hue in the near corner running to nothing by
56%, so more than half of it was flat `#101013` — and it was reported
as simply too dark. The hues read as a muddy maroon and a muddy navy
rather than as red and blue, because the only place they existed at
strength was one corner. 44% to 28% over a lifted base now: **the far
corner measures 7.9x the luminance it did.**

**THE GROUND AND THE TEXT ON IT ARE ONE SETTING.** Every step lighter
costs the figures contrast, and they are `--wc-lit`, the hue mixed
toward white — so lightening the card means mixing MORE white into
them, which means the percentage of the hue goes DOWN. Moving the
ground alone put them at **3.6:1**. 62% to 42%, and what that costs is
real: 42% of a red is a salmon rather than a red, and it is the reason
the ground was not taken any lighter than it was. Past this the
figures stop being the hue at all, which is the one thing a card built
to carry a colour cannot trade.

**AND THE SCRIM IS WHAT MADE IT AFFORDABLE.** The figures and the
glyph sit in the LIGHTEST corner, which is why every attempt to
lighten the card took contrast off them first. A short dark fade down
from the head, behind those two and nothing else, puts their own
ground back where it was and lets the rest of the card go as light as
it likes. **One named stack** — `--wc-wash` — because b1 and b2
restate the background to sit two steps up and would each need their
own copy of every layer.

**The label was the one thing nothing measured, and it was the one
that needed measuring.** 9.5px uppercase is the smallest type on the
card and the weakest white on it, so it is the first thing a lighter
ground breaks — and it was already at **4.58:1** before anything
moved, a rounding error above the bar rather than a margin. It reads
5.54:1 now and the suite holds it.

**AND THE FACET'S CHECK HAD QUIETLY STOPPED DISCRIMINATING.** It
compared absolute perimeter values, which worked only while the card
was nearly black: the day the ground was lightened the wash swamped
the ring, the linear rim it replaced scored **.37 against a bar of
.30**, and the check would have passed on the treatment it exists to
reject. It measures the ring's OWN contribution now — each edge pixel
less the card's ground 7px in along the same normal. Facet **.44**,
linear rim **.23**, ring deleted fails the other half at **.03**. It
is the friends crown's lesson and the Workouts panel's ring, a third
time: **a thin mark over a coloured ground has to be measured as the
difference it makes.**

**EFFORT IS YOURS, AND THE MINUTES ONLY SUGGEST IT.** It went in as a
field somebody typed — Hard, Hard, Hard, Light — which is the app
holding an opinion about a session it knows nothing about. Then it was
derived from the time, which is honest and still wrong, and said so in
its own words: an Easy run at forty minutes came back *Moderate*. So
the minutes set where the control starts and a press moves it. **The
row is a SIBLING of the card**, because the card is a `<button>` and a
button inside a button is invalid and collapses to one press while
looking exactly right.

**AND THE LENGTH IS ASKED FOR TOO, on the same argument one step
further.** The card's own figure was an estimate for a KIND of
session, so every Chest ever logged was fifty minutes and the panel a
tab away called that an average. A ladder of the lengths a session
actually comes out at — 15 to 120 — with **the card's own estimate
spliced in wherever it is not already a rung**, so the figure the card
is showing you is always pressable and the ladder never disagrees with
the thing above it. It is scrolled sideways rather than wrapped: the
rungs are one row you run your thumb along, and a second line of them
is a grid you have to read.

The card says **Est. time** until you press one and **Time** after,
which is the whole state visible in one word — and after a press it is
the SESSION's total rather than the card's, because Pull + Abs is one
thing that took one length of time.

**Records written before it carry no length at all**, and are repaired
on the way in with the summed estimate rather than left at zero: zero
minutes is a number, and a panel averaging it would report a figure
nobody's session ever had. The repair is WRITTEN BACK — `scTrainSave`
— because a repair held only in memory is redone every boot and lost
the moment anything else writes the key.

**THE CARD IS ITS OWN OBJECT, NOT THE PAGE INVERTED.** It was `--ink`
with `--paper` on it, which made it the one inverted thing on the
screen — right for exactly as long as every palette was a light one. On
a dark theme `--ink` is near-white, so the day the light palettes went
every workout card turned into a pale sticker. The ground is its own
now and the SAME whatever the accent is, which is the argument the
nine hues already make: a card built to carry a colour that means
*which* is the same object for the same reason. It is the one surface
in this app that does not follow the theme, and `--wc-lit` is a fixed
62% toward white because the ground no longer moves.

**Three shadows, each doing a different job.** A half-pixel ring of the
workout's own colour gives the card an EDGE, so it stops fading into a
page that is nearly the same black; a tight contact shadow puts it on
something; a wide offset one puts a gap under it. One flat 14px blur
did all three badly and the card read as a rectangle that happened to
be darker. Over it, a generated grain at 14% in `overlay` — the card is
a 284px sweep from a tinted corner to near-black, which is exactly the
shape that BANDS on an 8-bit display.

**The deck is DEALT, on an angle, and the two behind are FANNED.** Three
degrees apart and offset, so the stack reads as a hand rather than as
one card with two shadows under it: square, the pair only showed along
the bottom and the right, and a fan shows a corner of each. The
entrance slid straight up once and read as a panel appearing, which is
what every other sheet in this app already does.

**AND THE TWO BEHIND ARE MORE OF THE SAME CARD.** They were the next
two workouts in the group once, drawn in full and clipped to the
corner showing — so pressing a chip changed what was BEHIND the card
as well as the card itself, the deck read as moving through the whole
list, and mid-deal another session's name and figures slid under the
one you were reading. That is still wrong. Then they were empty grey
slabs, which said *there are more of these* and left out WHICH these
are: a stack of grey behind a red card is a stack of something else.

They carry the front card's own hue and its own swoop now, so Chest is
a hand of Chest and stepping to Push turns the whole hand over. **No
WORDS**, and that is not a shortcut — the fan is 13 and 25 pixels, so
nothing but an edge is ever visible and a name drawn there is DOM the
deck pays for on every draw.

**AND A LITERAL COPY OF THE SURFACE IS NOT IT.** The card's ground is
a 150° wash of its hue running to transparent by 56%, and the corner
the fan shows is the FAR one — so copying the ground exactly gives a
near-black sliver, DARKER than the grey slabs it replaced, and the
deck goes back to reading as one card. Four grounds were rendered over
the real sheet, at rest and halfway through a pass. The two behind
carry the hue at the GROUND instead, two steps up, so the edge that is
actually visible is the one that says which card this is.

**THE TWO LEVELS MOVE DIFFERENTLY, AND THAT IS THE WHOLE THING.** The
four kinds are a HAND: pressing between All exercises, PPL, Run and
Recovery deals it again every time, because at that level you are
choosing what sort of session this was and the deal is what that
screen is. Inside a group you are stepping THROUGH one hand, so the
card in front is put down and the next is underneath it. Dealing there
would say you had started again.

**Three entrances, one variable.** A draw is a deal, a lift, a shuffle
or nothing, set where the intent is and consumed by the next draw so
nothing else inherits it. `draw()` also runs on an effort, a length and
a pick, and on every one of those the card in front is the SAME card
with different figures on it — a deck that moved for a press on Hard
would be answering a question nobody asked.

**This reversed a rule.** The deck dealt once and every later draw put
the same fold up with no entrance, because re-dealing on every press
meant sitting through four entrances to compare four splits. That was
right about `draw()` and wrong about WHICH draws: the cost was never
the deal, it was dealing when you had not changed hands.

**The card put down is KEPT, not rebuilt.** It carries the workout you
were looking at — its name, its colour — and the whole gesture is that
THAT card is the one going away. A fresh element would be a different
card pretending.

**`textContent = ''` detaches it, and that is what makes it work**: an
element removed and re-inserted starts its animation on insertion, so
the pass begins when the new hand is laid out rather than whenever
the class happened to land. It is swept on `animationend` AND on a
timer, because an animation that never runs — a background tab —
would otherwise leave a dead card on the pile for the next press to
stack on.

### A CASCADE between the kinds, a PEEL inside a group

The first hand-off receded onto b2's resting position — down and
right, onto the fan — fading to nothing while painted ON TOP of the
card arriving. All three were reported and all three were separate
faults: **300ms is over before you have read it**; **the fade put two
names and two swoops on screen at once**, which is a card going
THROUGH another card rather than past it; and **a card that ends at
zero opacity has not gone anywhere** — it has vanished, which is
exactly what it looked like.

Then the whole hand went off the left as ONE BLOCK, and that was
reported too, for the reason the block could never fix: a rigid
object has no interior, so the two behind read as a shadow on the
front card rather than as cards. What was being asked for was the
hand coming APART.

**SEVEN CANDIDATES WERE BUILT AS A PLAYABLE LAB, not a contact
sheet.** A grid of paused frames is how the block was chosen and it is
what missed this: motion is the subject, and five stills of it are
five stills. The lab ran the real card — same 284px, same rim, same
grain, same fan, same swoop paths and hues read out of `app.js` — with
a play button, a speed control and a scrubber, at both levels. The
shipped durations are the lab's own figures at 0.8x rather than
anything guessed at: **1.03s for the cascade, 1.21s for the peel.**

**THE SPEED IS A SETTING SEPARATE FROM THE SHAPE.** Both gestures were
picked at HALF speed — 1.64s and 1.94s — which is what you choose when
you are watching a pass once to see how it works, and a length you
feel on the fifth chip press rather than the first. It came back to
0.7x and then to 0.8x, and **no keyframe moved on either pass**: every
duration and delay in the two rules is the lab's figure divided by the
rate, so a change costs one number per rule and no rendering. **A
motion is chosen at the speed you STUDY it and set at the speed you
LIVE with**, and those are not the same number.

That separation is the reusable part. The shape was settled by looking
at seven of them; the clock is a setting, and treating it as one is
what made three rounds of it cheap.

**And the two levels got different answers, which is the rule the
deck already had.** Between the four kinds you are choosing what sort
of session this was, so the hand comes apart and reassembles — the
front card leaves first and the two behind follow it out 113ms apart,
then the new hand lands back to front. Inside a group you are
stepping through one hand, so the cards come off the top one at a
time, 188ms apart, each lifting and arcing away. Cascading inside a
group would say the four sessions were one stack; peeling between
kinds would say you had started again.

What was rejected is worth as much: UNFOLD opened the fan before it
went, STRETCH gave each card its own speed, RIFFLE splayed them on
widening arcs, and PUSH-OFF made the arriving hand shove the outgoing
one out. All five say the same thing at different volumes.

**The peel's pivot is the lower-left corner, and ONLY the front card
gets it.** `transform-origin` applies to a resting `transform` as well
as to an animation, and b1 and b2 carry their whole fan in one — so
putting the pivot on them swings them off their own position the
instant the class lands, before a single frame of the pass has run.
Measured on the real deck: **b1 drops 14.1px and b2 drops 27.8px**
between the frame the deck is at rest and the frame the peel starts.
The front card has no resting transform, so it costs nothing there,
and it is the card you are watching leave. Rendered side by side: with
the pivot on all three there is a visible drop at t=0 and the arcs are
otherwise indistinguishable.

**Nothing fades.** There is no opacity in any of the four keyframes,
deliberately, and putting one back is how this reverts. The sheet is a
scroll container, so its own left edge cuts a leaving card and nothing
has to fade for it to be gone.

**AND IT IS THE HAND THAT GOES, NOT ITS TOP CARD.** With the two
behind carrying the same card, taking only the front one off left two
Chest slabs standing while a Push card slid in over them — the
treatment seen from the other side. All three leave and all three
arrive; the keyframes name `translate` / `rotate` / `scale`, which
COMPOSE with b1 and b2's resting `transform`, so one pair of keyframes
moves the whole fan and each hand keeps its own 3° spacing.

**The LIFT still moves the front card alone.** Lifting the whole hand
into a group was built and looked at for it: at the top of that curve
the front card is still at zero opacity, so a hand that lifts together
spends its first frames as a wordless coloured stack. The front card
arriving over a hand that was already there is the gesture.

**Each card sweeps ITSELF now.** It was one `animationend` listener on
the hand, which is right only while all three move together — both
passes are staggered, and the card that finishes LAST is b2 at the
back, so a single listener on the front one fired before the other two
were home and tore them off the screen mid-flight. The fallback timer
has to outlast the longest CARD rather than the pass — the peel's b2,
at its delay plus its own duration.

**And a press landing mid-pass drops the hand already going.** At well
over a second, walking down the chips faster than the animation is
ordinary rather than perverse — and without that, the next draw marks
the leaving hand `is-out` a second time, so six cards leave, then
nine.

**The arriving card starts a CARD'S WIDTH off to the right, not a
nudge from behind the fan.** Tried at 64px — just past b2 — the two
share almost the whole window for the whole pass, so the one leaving
is covered before it has gone anywhere and you never see it leave.

**The travel is a PERCENTAGE.** Each card clears its own width
whatever the phone is, which is the only figure that means "off the
side" on a screen this app does not know the width of.

**The leaving hand goes in BEFORE the arriving one.** Source order is
the stacking order, so that is what puts it underneath — and with
nothing fading any more, that order is the only thing keeping the two
hands from being double-exposed while they cross.

**`.sheet` had to say `overflow-x: hidden` out loud.** Its overflow-x
was `visible`, which computes to `auto` beside a scrolling overflow-y
— so the 368px the arriving card puts outside the sheet was not merely
clipped, it was PANNABLE for as long as the pass runs.

**And two checks were measuring the animation rather than the app.**
The card's contrast scan sampled its figures 420ms after a chip press
— comfortably past the 300ms the pass used to take, a third of the way
into 600, a fifth of the way into the peel — so every sample came back
off a card still sliding in, reading 1.57:1 on a colour nothing had
touched. The sweep check waited 800ms for a hand that takes longer
than that to leave. Both wait out the ANIMATIONS now rather than a
number of milliseconds — which is the same lesson as the check that
only passed at certain hours, in the other units, and it is what let
the durations move twice without either check needing an edit.

**A stagger is asserted as three different DELAYS, never as a name.**
A cascade whose three cards share one delay is the block this
replaced, and it would sail through any check that only read the
keyframes it names.

### The card has an edge, and it is lit on a CONE

It was a slab with a half-pixel ring of its own hue round it, and
against a page that is nearly the same black that ring is the only
thing there: the card read as a rectangle that happened to be darker.
It is the day card's foil trick at rest — a border-width mask with the
middle excluded, rather than a `border`, because a border is one flat
colour all the way round and that is the whole of what this is not.

**A LINEAR gradient gives the card a lit side and a dark one; a CONIC
gives it corners.** That is the whole difference and it is not a
matter of taste: a linear gradient's brightness is a function of
position along one axis, so walking round the perimeter it rises once
and falls once. A conic is a function of the ANGLE from the centre, so
each edge and each corner meets the light at its own incidence — two
bright arcs, two dark ones, and the corners between them catching in a
way a straight sweep cannot produce. It reads as a machined block
under one lamp rather than as a card with a highlight drawn on it.

**Six edges were rendered over the real deck, at rest AND mid-pass.**
The hairline rim this replaced; a three-pixel BEZEL, an outer bright
edge over an inner dark one; an EXTRUDE, six hard offsets giving the
card a literal side you could grip; a PANE, glass with a gloss across
the upper third; and a LIFT with no drawn edge at all, floating on a
wide shadow. **An edge is judged on a MOVING deck**: at rest you are
looking at one line round one card, and in a pass there are six cards
on screen with five of them showing nothing but an edge, which is the
case the two behind exist for.

**The check is in two halves and each catches a different reversion.**
Both are ratios measured on composited pixels round the card's own
perimeter, so they survive a change to its ground. LIT is the
brightest point on the ring against the card's interior — **32x with
the facet, 18x for the linear rim, 3.6x with the ring deleted**. ARCS
is the brightest point at least a quarter-turn away from the first, as
a fraction of it — **.42 with the facet and .15 for the linear rim**,
which is the cone showing up as a number. Sampled along the STRAIGHT
edges only: the corner radius is 22px, so a sample at 45 degrees lands
where the ring is turning and half a pixel either way is off it.

**And the bevel went from two sides to three.** Light inside the head,
light inside the trailing edge, shadow inside the foot — a bevel lit
only top and bottom under a light that comes round the corner is the
two halves disagreeing about where the lamp is.

**On every `.wc`, so the two behind get it too.** They carry no words
at all, so an edge is the only thing they have to say they are there
with — and the hand-off above is the moment you look at them.

**A ring is an edge; a BEVEL is a thickness.** Lines of light and
shadow just inside it are what give the edge a thickness, and a
thickness is the whole of what reads as three-dimensional. They are a
token because `.wc.is-picked` replaces the shadow list outright to
draw its accent ring, and a card you had chosen would otherwise be
the one in the deck with a flat edge.

**`z-index: 1`, or the rim is not on top of the card.** The swoop is
`inset: 0` and later in the source, so it draws across the rim; the
14% overlay grain lies over the lot, which is enough to make a 1px
highlight granular.


**A swoop, not a wordmark, and not waves.** Three treatments: four
contour waves, stretched to the card's width with the stroke stretched
with them, which drew as black bars lying across it; then the card's
own name blown up and cropped, which was better and still wrong,
because it says in ghost type what the 34px line at the bottom already
says and the eye reads a word whether or not it is meant to. A curve
carries no reading at all — it fills the empty middle, gives the name
something to sit on, and there is nothing in it to understand.

**Six of them, and which one is DATA.** Twenty-two cards is too many
for one drawing, and the deck is three deep so two are always on screen
together. Assigned by character rather than one each: the heavy lifts
share the solid band, the runs the open arcs, recovery the quietest.
The viewBox is 100x80 against a 354x284 card — the same ratio to within
half a percent — so `slice` crops almost nothing. **The strokes are
non-scaling**, which is the waves' lesson kept: a width in viewBox
units is multiplied by whatever the box is stretched to, and it fails
silently, because the drawing stays correct and comes out several times
too heavy.

**Ten lift glyphs were drawn twice and cut both times.** Chest, Back,
Shoulders, Arms, Legs, Abs, Push, Pull and Core. At 26px beside the
name every one was a smudge; redrawn for the 40px slot they were
legible and WRONG — the back's V-taper read as a shield, the flexed arm
as a squiggle, the bent leg as a hook, the waist with two bands as a
coffee bean. **The four runs work because a pace profile is not a
picture of an object**, it is the shape of the session, which is a
thing a line can be. A lift has no equivalent: every honest drawing of
one is a bar with plates, so ten would be one silhouette ten times.

A ramp for the incline walk and a snowflake for the cold went the same
way, later and for a softer reason: both were legible and both were
stock. A right triangle is a set square and a six-barbed flake is the
one in every icon set there has ever been. The first ramp was also
drawn **mirrored**, descending left to right against four profiles that
all rise, and that survived two rounds of looking at it.

**RECOVERY HAS NO GLYPH AT ALL.** It had the row's stretching figure,
which is a stick person — and at 40px that is a circle on four sticks
rather than a marker. It was also false on two of the four cards: a
figure stretching over one whose line reads *Abs, obliques and lower
back*. Nothing honest replaces it. A rolled mat reads as a hook, a
padlock or a capsule; a circular arrow is a refresh button; a foam
roller is a battery; a dome is the wake glyph. An empty slot is what
this app already concluded about the ten lifts, and the card **skips
the element** rather than drawing an empty 40px box the layout still
pays for.

**All four pace profiles sit on the same baseline and run left to
right.** `easy` had its baseline at 19.6 with the profile a parallel
line above it — no figure and no ground, which at 40px is an equals
sign. And **tempo is a plateau, not a step**: drawn as rise-and-hold it
was `long` shifted left, the same silhouette with the knee in a
different place, which at this size is a parameter rather than a shape
— and the two are adjacent cards in one group.

**`[hidden]` HAS TO BE SAID ONCE A THING TAKES A `display`, and the
toast never said it.** `.toast` is `display: flex`, so a put-away toast
was a full-width fixed bar at z-index 60 sitting at opacity 0 across
the screen 92px up — invisible, and taking every press that landed on
it, which is exactly where a sheet's own foot controls are. The rail's
bug and the dots' bug, a third time, and the attribute was being set
correctly throughout.

**`scClean` mints an id for every block that has none, and `scLoad` did
not save the result.** `blockLog` and `trainLog` are keyed BY id, so a
stored week that predates ids got new ones on every open and orphaned
its whole record — silently, and again on the next open. Writing the
cleaned shape back is what makes an id a fact about a block rather than
a fact about this page view. `scTrainLoad` had the same hole: a repair
held only in memory is redone every boot and lost the moment anything
else writes the key, which is how *repaired, not discarded* quietly
becomes *discarded on the next write*.

**The two cards behind ARE a transform**, and it was deleted once
already — a rewrite of the rule above them took the region between two
anchors and both were inside it. Nothing threw; the deck simply arrived
as a single card with a heavier shadow, which is not a shape anybody
would report. It is why the deal animates `translate` and `scale`
rather than `transform`: keyframes naming `transform` replace the
resting position outright, and the pair land square on the front card.
The check reads the matrix back off `.wc.b1` **while the animation is
running**, so it fails on the deletion and on the overwrite alike.

**Agents were put on the glyphs and both were worth having.** One asked
to critique and one to propose, each required to render in the real app
at 390x844 and read its own screenshot. They independently found the
mirrored ramp; the critic found that dropping every glyph would not fix
Recovery, because the stick figure was the group's FALLBACK. That is
the shape to keep: a critic that must name the failure, and a designer
that must produce a picture — never a verifier asked to argue.

## Workouts is the second stop on Today

What you actually trained, as against the five you ticked. **A stop
rather than a fourth tab**: the bar holds three and an add control at
390px, and a fourth would be the control that made the row too tight to
press. Pattern is the third stop, added later for the same reason and
by the same mechanism. It is the friends board's own pattern, and the CONTROL IS THE
HEADING — the hero's own "Showing up" label went with it, because a
word naming a section directly under the button that opens that section
is the same word twice.

**THE CALENDAR BELONGS TO THE CARD YOU PRESS.** Three months of dots
with the days you did THAT session lit. A calendar of everything, with
nine hues scattered through it, says you were busy and nothing else —
and the question you open this screen with is whether you are actually
doing the one thing you say you do. So the panel CONTAINS the picture
rather than sitting above it: a row that opens something drawn
elsewhere on the page is two things to look at for one press.

**The top one opens by itself.** A first visit showing three shut rows
hides the whole point behind a press nobody knows to make. Which panel
is open is NOT stored — it is a position on a screen you are looking
at, and one restored from last week opens on a session you have stopped
doing. Which STOP you were on is stored, in its own key.

**One panel per workout you actually did**, not per workout that
exists: twenty-two panels, nineteen reading zero, is a menu rather than
a record, and the deck two taps away is already the menu.

**It says which day it lands on only where three sessions say so.** A
majority of one is one, and "Sundays" under a panel reading 1 is the
app inventing a routine out of a single Sunday. Below three it says how
long ago instead.

**Three figures on the right, about the SESSION.** How long it takes,
how hard it comes out, and what share of THIS MONTH it is — where the
left half is about the day. Over the whole thirteen weeks the share
barely moves, which makes it a fact about your history rather than
about what you are training now; thirty days is short enough to move
when you change what you do and long enough not to swing on one week
off. A session with nothing in that window carries no share at all
rather than a 0%, because "11 weeks ago" on the same panel has already
said it. **Both the time and the effort are real averages now**, and
for one round only the effort was: they are the two things on this
record you choose per session, so five Hard and three Light come back
Moderate, and four thirty-minute sessions and four sixty-minute ones
come back 45 — a word and a number in neither input, which is what
tells an average from a pick. It still says **Avg** out loud, because
it is the one figure here somebody could read as this session's actual
length. The shares have to sum to the whole, or the denominator is
wrong.

**The fixture is what makes that a claim.** Held at the card's own
estimate the figure was "present" and "a number of minutes" and passed
every check written about it — the panel read 50 because every Chest
estimates 50, and the assertion could not tell the mean from the thing
it replaced. The eight Chests are four 30s and four 60s now, against a
card that says 50: reverting the panel to the estimate reads 50 and
falls over, which was proven by doing it.

**LIGHT, NOT EASY.** "Easy" is a verdict on the session and half the
time an untrue one; a light day is a decision you took, and the word
for it should not sound like a shrug. Every record written before the
rename says Easy, and read as an unknown effort those would all be
recomputed from the minutes — throwing away a choice somebody actually
made. Renamed on the way in: the word moved, the record did not. The
check plants it on a sixty-minute session, whose derived effort is
Hard, because a fixture whose rename and recompute agree cannot tell
the two apart — the first one was on a twenty-minute session and could
not.

**Spoken once, not as five marks.** Two glyphs and three figures read
out separately would charge twice for what the panel already says, so
the block is `aria-hidden` and the panel carries one sentence.

**And the marks wear the THEME's accent, not the nine hues.** The cards
carry a literal colour each because a colour that says WHICH session
this is has to be the same at every hue. Here nothing needs saying
— the panel prints the name and the calendar belongs to one card — so a
hue would be a second colour system down a screen that already has an
accent, and on the shipped lime page it would draw the marks red.

**Every surface here is filled, never outlined.** The first cut drew
each panel as a hairline box, and on a page that is nearly black a 1px
border is the only thing there: the screen read as a wireframe of
itself. A filled surface is an OBJECT; an outlined one is a diagram of
where an object would go.

**And the OPEN one is ringed in the accent.** It went to `--ink` in
the pass that put every title and every filled control back to white,
and that pass was about CHROME — a heading naming a section, a button
you press. This ring is neither: it says which panel the calendar
under it belongs to, and a calendar of the days you did that session
is the record, which is the one thing the accent is for. A third of
the accent rather than the whole of it, because a full-strength ring
round a nearly-black surface is a box drawn on the page rather than an
edge on the object.

Measured as the ring's OWN contribution — the edge pixel less the
panel's interior — because a third of the accent over a wash of
`--ink` is nobody's colour. That difference is a grey with no spread
across its channels when the ring is `--ink` and carries the accent's
own spread when it is the accent: **0 against 62**. Held to the
accent's strongest channel as well, so it means the same at every
angle of the wheel rather than only where the default happens to sit.
**And read off the screen rather than the declaration**: the computed
box-shadow serialises as `color(srgb 0.78 0.98 0.26 / 0.34)` rather
than an `rgba`, so a string check against `--red`'s own hex passes on
nothing and fails on everything.

**There is no weight on it and there will not be.** This app has never
asked what you weigh, and a number you are asked for every morning is a
different relationship with a screen than one that only ever says you
showed up.

**Today's two stops wear `.fr-stop`, and that claimed them.** They are
the same control, so they share the class — and the friends wiring said
`querySelectorAll('.fr-stop')`, so pressing Workouts also ran
`scFrStop` with an undefined stop, fell through to `board`, and cleared
`aria-current` from every stop on the page including the one just
pressed. The panes still switched, so the only symptom was a screen
reader being told nothing was current. Both halves are scoped by the
data attribute now, and the friends assertions that read a bare
`.fr-stop` were reading Today's.

**A CHECK THAT ONLY PASSES AT CERTAIN HOURS IS THE SHAPE ITS OWN
COMMENT WARNS ABOUT.** "The times in a card share one right edge" reads
the column off a card with times drawn — and a finished block draws
none, `is-past` is set on today's card alone, and a shut card draws no
rows at all. So the only card that could supply a column was today's,
and only while it still had un-elapsed blocks. Run at 23:00 every list
came back empty and it failed on the CLOCK. It measures another day's
card now, which has no past rows by construction at any hour.

**AND THE SHEET LOST ITS WHITE STRIP.** `border-top: 3px solid
var(--ink)` was a black rule setting the sheet off a white page, and
the day the light palettes went it became a 3px white slab across the
screen — the loudest object in the app and the first thing you saw
every time a sheet came up. A radius was the obvious replacement and
is not allowed: exactly five things in this app are rounded and a
sixth smuggled in for a sheet is that list becoming a suggestion, which
`tests/schedule.js` catches. Nor can it be a shadow, because the page
is nearly black and a dark shadow over it separates nothing. One pixel
of `--hair`.

## Pattern is the record read back

**THIS SCREEN IS GONE — see "Pattern is gone, and the ask stayed" at
the foot of this file.** Everything below is the reasoning it was
built on, kept because half of it is about the ASK, which survives it.

Every other screen in this app SHOWS you the record. This one reads
it: of everything you log, which things are on your good days and
which are on your rough ones, ranked by how far each one moves a day.
The third stop on Today, beside Showing up and Workouts — the same
data one level up, which is what makes it a stop rather than a fourth
tab the bar has no room for.

**IT IS THE ONE THING THIS APP ASKS FOR.** Nothing on this record says
whether a day was any good — ticks say what you did, blocks say what
you kept, and neither is an opinion — so there is nothing for the rest
of it to line up against, and no arithmetic over the existing keys
invents one. Deriving the outcome from the day's own completeness was
the obvious dodge and is circular: it would rank the five things you
log against a count of the five things you log.

**IT WENT IN AS THREE WORDS AND IT IS FIVE MARKS.** Good, Fine and
Rough on 0, 1 and 2, argued for as the smallest ask that could work.
The argument was half right: it is still not a number you type, and
this app still has never asked what you weigh. But three points is
fewer honest answers than the question has, and a row you fill in is a
control nobody has to be taught. The reasoning that survives is the
shape of the ask — one press, no typing, no field.

**A count is not the grade the old note was refusing.** What that
paragraph was against is a WORD like "poor", which is a verdict on
you; a count of five is a rating of the DAY, which is the thing being
asked about.

**THEY ARE CIRCLES, NOT STARS.** A star is a rating somebody else's
app gives a hotel, and it carries a verdict in the shape itself —
five gold stars is a review. A circle carries nothing at all, which
is what lets HOW MANY do the whole of the talking, and it is the mark
this app already fills in everywhere else.

**The lit ones are the accent and the unlit ones are the flat
neutral.** The accent makes exactly one claim — that something
happened — and what happened here is that you ANSWERED. How the day
went is carried by HOW MANY are lit, never by a colour: a red mark for
a bad day would be the screen grading you back. Measured on composited
pixels, and the unlit one is held to being a GREY with no channel
standing out, which is the whole of what stops this screen having an
opinion.

**A KEPT MARK IS FILLED AND A MISSED ONE IS HOLLOW**, which is the
habits screen's own rule — and here it does a second job. Drawn filled
either way, a row of five discs at the foot of the card is the DECK'S
PAGE DOTS, which are a row of discs a couple of inches below it; two
rows of the same mark on one screen read as one control answering two
questions. Hollow until you answer is what tells them apart, and it
costs no contrast to say. Asserted at the exact MIDDLE of each mark
rather than by a brightest-pixel scan, because a filled unlit circle
and a hollow one peak at the same grey.

**Pressing the mark you are on clears the day.** A mis-tap has a way
back without a second control to explain it.

**Yesterday is offered only while it is unrated AND still open**, so
the row is a thing to catch rather than a second permanent control.
Two days behind is inside the backfill window and is not offered: at
that distance you are not remembering a day, you are guessing at one.

### The ask is in two places and it is one control

The foot of TODAY's card, and Pattern. The first version was on
Pattern alone, and that put the ask on the screen you go to in order
to READ what the answers add up to — which is not where you are
standing when a day ends. The foot of the day is.

**One control, built once and used twice.** Two drawings of one
question is how they drift, and a day rated four at the foot of the
card had better be a day rated four on Pattern. Asserted as exactly
that: rate it in one place, read it in the other.

**TODAY'S CARD AND NO OTHER**, resolved through `scDowDate` — the one
that can say no. Every card is built for its own weekday, so a rating
written from Friday's card on a Tuesday would land on today under a
heading that says Friday. That is the round trip through one wrong
answer that *Done today* made, self-consistently, for months. Asserted
as a COUNT across all seven cards, because "it is on today's card"
passes on a build that puts it on all of them.

It sits INSIDE the scroller rather than under it, so on a long day it
is the thing you arrive at having gone through everything, which is
when the question makes sense to answer.

**AND IT IS NOT THERE UNTIL THE DAY IS DONE.** "How was today?" at
nine in the morning is a question you cannot answer, and a rating row
standing under a card with five things still on it is a sixth thing on
the list. `scDayDone` asks whether every block the day actually asked
of you is ticked — a block marked OFF is not one of them, because
counting an exception you granted yourself as a thing you failed to do
is the day-off record's whole point.

**A day with NOTHING on it is not done**, deliberately: "all of them"
over an empty list is vacuously true, so an empty Tuesday would call
itself finished at one minute past midnight. There has to be something
to have finished.

**Pattern's ask is NOT gated, and must not be.** A day you never
finished is still a day you can say something about, and that screen
is where you go to fill one in afterwards — the card's ask is a
convenience at the end of a day, not the only door. Both halves are
asserted, and the gate is asserted in both directions: absent with
work outstanding, absent one block short, present once the last one is
ticked. "All but one" is the case an off-by-one gate waves through,
and a gate that only ever refuses is indistinguishable from a row that
was never built.

### A second key, because the two scales overlap

`sched.rate.v2`. The old scale was 0, 1 and 2 and the new one is 1 to
5, and they SHARE the values 1 and 2: a stored `1` is either the old
Fine or one star, and nothing in the number says which. A record that
cannot be read twice needs a second key rather than a cleverer guess.

Rough, Fine and Good come across as one, three and five — the bottom,
the middle and the top, which keeps their order and the even spacing
they had. Converted only when there is nothing under the new key: a v2
record is the one somebody has been writing since, and a migration
that ran twice would put months-old answers back over it. **The old
key is removed rather than left**, and asserted GONE rather than
merely ignored — left there it is a second record of the same days
that nothing reads. Same shape as the stored palette name when the
wheel landed.

### The figure is a difference of means, and that is the whole model

Mean rating of the days a thing was on, less the mean of the days it
was not. Deliberately the simplest statistic that answers the question
asked — anything with a coefficient in it is a model, and a model you
cannot see the working of is exactly the kind of answer this app
refuses everywhere else.

**Both halves are asserted, because the obvious wrong answer passes
half of them.** A screen printing the MEAN OF THE DAYS IT WAS ON is
what somebody reaches for first, and on a fixture of Good-days-on
against Rough-days-off it reads +2.0 — the same as the right answer.
The second fixture is the same yes-side against ordinary days and
reads +1.0, which is what makes it a difference rather than an
average.

**A DAY IT WAS NEVER ON IS NOT A DAY YOU MISSED IT**, which is the
strip's own rule and the thing this screen would have got silently
wrong. A night you did not record is not a short night; a weekday
Train is not scheduled is not a skipped session. Both are dropped from
that factor's arithmetic rather than counted as a no. Measured on a
fixture where the two readings differ — twenty unlogged days rated
Good give +2.0 read correctly and +0.7 counted as misses.

**A NUMBER IS SPLIT AT ITS OWN MIDDLE**, never at a figure this app
picked. Eight thousand steps is somebody else's target; halving your
own record is also the only threshold that guarantees both sides have
days on them, which is the entire condition for a difference of means
to say anything.

**Five days either side, or it is not ranked.** Two days against
eighty is not a comparison, and a difference of means over a sample
that small swings on one bad night and prints it as a finding. Both
directions are checked — a floor that only ever refuses is
indistinguishable from a factor that never worked.

**Fourteen rated days before the screen says anything at all**, and
below that it says how many more. The honest thing to do with nothing
is to say what would fix it, and it is also the only useful thing this
screen can do on its first open.

**"Over 7.5 h", never "7.5 h+".** The suffix hangs off a unit that
already has a space in front of it, so it read as a typo — and the
name is dropped whole into the sentence at the top, where a word is a
word and a plus sign is punctuation nobody speaks.

**The blocks nothing else asks about are half of what this screen is
for.** Train and Mind already carry Train, Walk and Read, so listing
those blocks again is one question asked twice under two names. What
is left — the shift, the trading hours, the wind-down — is the half
the tally could never have produced. **By name, not by id**: a block's
id is per weekday, so "Work" on a Monday and "Work" on a Tuesday are
two records, and a factor built on one has twelve days in a twelve-
week window.

**Twelve weeks, where the tally's own window is twenty-six.** That one
is the shape of one thing over time; this is a comparison, and a
comparison over half a year is a comparison with somebody you no
longer are.

**The sentence at the top names the strongest thing in each direction
and claims nothing else.** "is on your good days" is what the
arithmetic actually found; anything warmer is a sentence the data
cannot pay for. The foot says it out loud rather than leaving it to be
inferred from a bar: it says what your days have in common, never what
caused what.

### The axis is the whole of what says up or down

Which side of it a bar sits on is the only thing carrying the
direction, because a colour here would be this screen saying WHETHER —
the one thing it never does. Both directions wear the same accent and
the number beside them carries the sign in words. Size and side cost
no contrast at all, which is the day-off dot's own argument.

**So the axis has to be visible, and it went in at 1.01:1.** It was
`--g0`, which is `var(--paper)`: the line was painted in the page it
was drawn on. It looked like a faint line in the screenshot because
the two rows nearest zero drew a bar about a pixel wide, and **a green
sliver is not an axis**. `--hair` and `--tick-off` both LOOK like the
token for this and measure 1.27:1 and 1.60:1 as hairlines — they are
surfaces separating panels, not marks carrying a fact. Mixed to 3:1,
measured as the brightest pixel in a band across where the axis is
against the ground a few pixels off it.

**And the check that measures it was itself looking at the wrong
pixel.** It sampled two pixels up from the row's foot — which is the
axis's own excluded bottom EDGE, since it is inset two pixels top and
bottom — so every sample came back as bare page and it reported
**1.00:1 on an axis that is plainly there in a screenshot**. Proved
both ways afterwards: 3.08:1 as shipped, 1.00:1 with the colour
reverted to `--g0`. A check can be wrong about WHERE it is looking as
easily as about what it is looking for, and the two failures are
indistinguishable from the output.

**It is ONE axis down the whole list, not six ticks.** Six 1px marks
on a near-black page are six specks, and the bars then read as
floating at arbitrary places rather than as two directions off a
middle. The three column figures are tokens because the axis and the
grid have to agree about where the middle of the track is; written as
literals in two places they are two numbers to keep in step, and the
one that drifts is the invisible one.

**A row at zero draws no bar.** Scaled against the top of the list a
lift of .02 comes out about a pixel wide — a green speck sitting ON
the axis, which made the axis look green on exactly the rows that have
nothing to say. **And nothing ever prints −0.0**: the sign is read off
the ROUNDED figure, because a minus sign on nothing reads as a
rendering fault rather than as a thing that makes no difference.

**Nothing is drawn between the rows**, which is the week card's rule
for the week card's reason: a line between every two items is what
makes a list a table, and a table is a thing you scan for a value. The
bars are already the picture.

### How you felt never leaves the phone

The record already says a COUNT means you showed up and a LIST means
what your day is, and that the second is the thing this app exists not
to send. How a day felt is further down that road than either.
`sched.rate.v1` is not in `scPushNow`'s body and `scSetRate` does not
call `scPush`.

**Two halves, because each passes on the other's bug**: rating a day
must make no request at all, and a push that happens for some other
reason must not be carrying one. The second is the check that was
missing the two times a comment reading "this is never sent" was the
only place the intention existed.

**A stored stop has to fall through**, and there are three of them
now. `sched.ty.v1` outlives the code that wrote it, so a value naming
a pane this build no longer has has to mean the first one rather than
a bar with nothing above it — the same rule `sched.view.v1` already
keeps, and the reason the list is written out rather than trusted.
`[hidden]` is said out loud for the new pane too: the tally's panes
take a `display`, and that is the third chance to make the mistake
that once left the week on screen underneath the friends board.

**A damaged entry is dropped and the record is not.** The days are
what you cannot get back. Asserted as the good days SURVIVING rather
than as the bad one being refused — rejecting the whole object passes
any check written the other way round.

## The first open explains itself, once

Four cards over the app on a first visit, and the rule for what gets
one is narrow: it has to be something you could not find by pressing
around. A card about the tab bar is a picture of the thing you are
already looking at.

**IT WENT IN AT SIX AND TWO OF THEM WERE THE SAME CARD.** "Plan your
week" and "Track your day" were both about the week and what you put
on it, in different verbs. What replaced the second is the only claim
in this app that is not about the week at all, which is the record
being read back to you. A count is not a shape: six cards that cover
everything are worse than four that each say one thing, because the
one people actually need is then a quarter of what they have to sit
through.

**THE OBJECTIVES GO LAST**, because they are the one feature here with
no visible name anywhere and the last card is the one still on screen
when the intro ends.

**AND THE COPY IS NOT THIS FILE'S VOICE.** It went in reading "where
today sits is itself information", which is right for the notes beside
the code and wrong on a screen somebody reads once before they have
any idea what the app is. Two or three words on top, one plain
sentence under it. **No dashes**: an aside set off mid-sentence is a
second thought, and each card is allowed exactly one. Asserted rather
than trusted, because prose drifts back.

### The icon is a scene, and it moves

Each card carried a still glyph, and the objectives one carried a
**diagram** as well: a day card at its real proportions with the turn
pill lit in a corner and a ring bleeding over the edge, because the
objectives lived behind a control a sentence could only give the
POSITION of. That diagram is false twice over now — there is no back
to a card and no pill in its corner — and the reason it had to exist
went with them.

**What replaced it is the argument against it.** A still picture can
only say WHERE a thing is; that is why the pointer needed a ring, an
inset card and a halo allowed outside the box, all to aim at one
corner. A moving one says WHAT HAPPENS, which is the thing nobody
guesses: a sheet comes up from the head. So the second drawing is not
redrawn, it is absorbed — one object per card, which is this project's
own rule about a frame inside a frame.

**EVERY SCENE IS COMPLETE AT REST.** The animation ADDS to a picture
that already reads: every keyframe set runs from a partial state TO
the element's natural one, so `animation: none` under reduced motion
leaves the finished scene rather than a frame with a piece missing.
That is the ambient trickle's lesson the other way round — its line
had no opacity outside its keyframes, so stopping it would have left a
static line at full strength, worse than absent. Asserted on COMPUTED
values in its own context: nothing hidden, nothing scaled away,
nothing parked off its own position.

**And only the card on screen animates.** Three of the four are laid
out off the side at all times, so a loop on one of them is a
compositor pass a frame to draw what nobody can see. Stated on the
SUBTREE rather than on a list of its elements, and `!important`,
which is the foil rim's rule and the orrery's flight rule for the
reasons both of those had to be written that way. **The count is
asserted beside the state**, because "every animation is paused" is
vacuously true of a card with no animations left on it.

**Four keyframe sets, transform and opacity only.** A caret crossing a
field and a row landing under it; three bars growing off an axis; a
crown dropping onto a podium; a sheet rising from the foot of a page.
Nothing here costs a layout pass, which is what lets all four sit in
the document at once.

**A presentation attribute beats an INHERITED value, and that is what
holds the scenes together.** `.tr-ic svg` sets fill and stroke on the
svg element, so children take them by inheritance — the weakest thing
there is — and `fill="currentColor"` on a child wins. It is what lets
one scene mix stroked outlines with filled bars without a rule per
shape, and it would NOT survive the selector being widened to `.tr-ic
svg *`, which is worth knowing before somebody tidies it that way and
every filled mark in here disappears.

**TWO OF THE FOUR SENTENCES WERE ALSO WRONG.** "Seven day cards"
described a deck that is a strip of chips, and "Flip for objectives"
described a mechanism that has been deleted. A first open that teaches
a gesture the app does not have is worse than no first open, because
the person then goes looking for it.

**And the icon sits on a tile** — the head's own `.h-ic` material at
twice the size. A bare glyph floating on the ground was the one object
in this app that was not on anything, and read as a sticker rather
than as part of the screen it introduces. It is the ink now rather
than the accent: colour says WHICH, and a picture of a feature is
chrome.

**A COMPARISON STRIP MUST NOT CLONE WHAT IT COMPARES.** The four were
first judged side by side by cloning each `.tr-ic` into one row —
which duplicates the objectives scene's `clipPath` id, so `url(#..)`
resolved to the wrong one and the sheet vanished. It reported as the
scene being broken at rest. Shot from the real cards one at a time it
was correct all along. A harness that produces a plausible picture is
not evidence that it measured the thing.

### One meaning per control, and no hidden third state

Continue advances; the last card starts the week. "Don't show again"
leaves from any card. **Both mark it seen, and Escape does what "Don't
show again" does** — a way out that quietly means "ask me tomorrow" is
a state nothing on screen tells you about, and an intro that comes back
after you dismissed it has stopped being an intro and become furniture.

Which is only affordable because it is not lost: Settings carries
**Show the intro** and it plays again from the top. Every way out is
final, so there has to be a way back.

Both halves of every exit are asserted. A "Don't show again" that
merely closes passes any check that only watches the element go.

### The glyphs were judged against each other, not on their own

Four marks at 52px, rendered side by side in a strip and looked at
together. Three of them were fixed by that and no other way:

- **The deck** was two stroked outlines that crossed, and the back card
  read as a bracket. The front one is FILLED with the ground now, so it
  covers the one behind it.
- **The crown** drew its own base twice — the path closes with a `z`
  and there was a rule under it as well, so the bottom edge was heavier
  than the sides.
- **Pattern would not read at all.** It draws bars either side of a
  centre axis, and that is what was drawn first: the bar crossing the
  axis at its midpoint makes a plus sign, moving the crossing down
  makes a flag, and four bars close enough to fill the box merge into
  a blob. Three attempts, each rendered beside the other three glyphs,
  each worse than its neighbours. It is ranked bars off an axis at the
  side now — the panel's other true fact, which reads as a chart at a
  glance. **When every honest drawing of a thing is illegible at the
  size it is drawn, draw a different true thing**, which is the ten
  lift glyphs' lesson arriving a second time.

A glyph was also visibly SMALLER than the ones beside it while being
correct on its own: it filled about half its box where the crown and
the deck fill theirs. That is invisible in isolation and obvious in a
strip.

### It is a window and a track

The deck's own answer, here for the deck's own reasons: a scroll
container clamps at 0, Safari leaves trailing padding out of its
scrollable width, and a math function inside a flex shorthand can be
dropped by a parser without a word. A transform is the same number of
pixels in every engine.

Off-screen cards are `inert` and `aria-hidden`. Left in the tab order a
keyboard walks into one laid out 390px off the side and the focus ring
goes with it, which looks exactly like the page having scrolled
sideways.

**`[hidden]` is said out loud, and this is the fourth time.** The rail,
the page dots and the toast each had that bug — the attribute set
correctly throughout while an author `display` outranked the browser's
own rule. Here the failure is a full-screen surface at z-index 70
taking every press on the app behind it, invisibly. The check measures
the BOX.

### Every other test page has to mark it seen

It opens over the whole app on a first visit, which is every fresh
context the suite makes. Left unset, every assertion in the file that
presses anything would be pressing the intro. Seeded only when ABSENT,
like the schedule and the net record beside it: an init script runs on
every navigation, and written unconditionally it puts the key back
between a test clearing it and the reload that test is making. That
exact bug cost four hundred lines of chasing once already.

## A long day would not scroll, and the face turned away was why

Reported as "if I have multiple things on a day, it doesn't allow me to
scroll downwards and go through everything". On a day with fourteen
blocks the card holds ten and the last one is cut clean at its edge.

**Every property this repo could have read was correct.** The box is a
real scroller — `overflow-y: auto`, a scrollHeight 260px past its own
clientHeight — and a script writing `scrollTop` moves it the whole way.
`touch-action` is `auto` on the card and on every ancestor, and no
handler anywhere calls `preventDefault` on a touch. Only a finger did
nothing.

**The two faces of a day card overlap exactly, and inside
`preserve-3d` the one turned AWAY was taking the touch.**
`backface-visibility: hidden` stops it being drawn and does not stop it
being hit. Hiding the face that is turned away costs nothing that was
on screen and hands the gesture back to the face you are looking at:
two rules, no JavaScript, and the mirror image of a rule the front
already had.

**A WHEEL IS NOT THE GESTURE.** The first measurement used
`mouse.wheel` and read 0, which was right by luck — mobile emulation
does not deliver it. The check drives a real touch drag through CDP,
and it opens with a CONTROL: a plain scroller dropped on the same page
and dragged identically. Without that, a zero is indistinguishable from
a harness that cannot dispatch a scrolling touch at all, and the whole
section would pass or fail for reasons that have nothing to do with the
app. It measured 124px while the day card measured 0.

### Four fixes were built first and every one of them was wrong

`will-change`, `translateZ(0)`, `contain: paint` and `isolation` on the
scroller each moved it 0px. Then `transform-style: flat` at rest with a
class putting the 3D back for the turn — a class, a timer and a
`transitionend`, carefully got right in both directions, including the
return leg where `is-flipped` comes off at the START of the turn home.
It worked. It was also a whole mechanism for what two rules do, and it
FORCES the back-hiding rule to exist anyway, because flat is exactly
the state in which `backface-visibility` stops working. It was deleted
after the isolation below, and the assertion that the card still turns
in 3D is what would have caught it being kept for nothing.

### The isolation was itself wrong twice, and that is the lesson

Injecting the old declarations back with `addStyleTag` **after the page
had settled** reported every variant as fixed — including the
combination that is the shipped bug. A scroller that is already
composited does not go back when you change the property that stopped
it composing. Read that sheet and the conclusion is "none of my changes
did anything", which is what it said.

Each variant has to be written to the file and loaded COLD. Done that
way the table is unambiguous and every row is reproducible:

| from a cold load | scrollTop |
| --- | --- |
| as shipped | **0** |
| hide the turned-away face | 260 |
| `transform-style` conditional | 260 |
| the fade alone | **0** |

**A/B testing a compositing bug by mutating the live page measures the
page you already have.** It is the probe lesson in a new place: the
answer came from writing the file and reloading, not from reasoning
about the cascade.

### And reachable is not findable

The scrollbar is hidden, so the fix made those rows reachable while the
card still looked like it ended. A short fade at the foot, on a day
that actually overflows, and off again at the end of the travel — a
soft edge over nothing is the same lie in the other direction.

**A MASK, not a gradient laid over the card.** The ground is a 4% wash
of `--ink` over whatever the page gradient is doing behind it, so a
fade painted in `--paper` is a near-match that reads as a smudge
somewhere on the wheel. Masking fades the CONTENT and lets the real
ground through, and there is no colour to get wrong. Measured as the
difference it makes to real pixels — 174 against 255 unmasked — rather
than as a class being present, which is exactly what a mask that has
stopped applying still has.

It is asked AFTER `scDeckFit`, which is what gives a card its height:
called before it, every card reports the whole page's worth of room and
nothing ever overflows.

## Every deploy landed one open late

`app.css` and `app.js` are requested with a `?v=` fingerprint of their
own contents, so a new build is a new URL and the service worker can
never serve one stale. **The only thing that knows the new
fingerprints is `index.html`** — and it was served cache-first like
everything else, so it was itself a build behind. You opened the app
after a deploy, got yesterday's markup pointing at yesterday's assets,
and the fresh copy went into the cache for next time. The comment on
that handler said "never a version behind for longer than one open",
which is a fair description of a bug.

It surfaced as **"I can't notice a difference"** about a change that
had shipped and was working — the worst shape a caching bug has,
because everything downstream of it looks like the change was too
subtle.

The document goes to the network first and falls back to the cache: a
few kilobytes on a connection you have, and the cached copy on one you
do not. Offline is unchanged. `'./'` and `'./index.html'` are one page
and the cache holds both, so the offline fallback tries the request
and then the shell's own entry — without that, a navigation to the
folder does not match the file and an offline open of the bookmark
fails while an open of the file works.

## The themes are gone and there is a wheel

Thirteen palettes came out of `app.js` in one pass. Seven light ones
had gone a year before — Paper, Blush, Slate, Linen, Mist, Bloom, Sand
— and six new dark ones went in beside the six that stayed; those
thirteen are what this replaced.

**Every one of them moved `--paper`, `--ink` and both greys together**,
so each was a page to solve and a page to measure, and twelve of them
were the shipped page with a different hue washed over it. What is
chosen now is the hue and nothing else. There is one ground, it is the
Lime page's, and the accent turns.

**WHICH MAKES THE HUE THE WHOLE SETTING, and that is the argument for a
wheel.** A list of thirteen names is a list somebody else wrote, and
there was never a reason yours had to be on it.

**THE WHEEL PICKS A HUE AND THE APP OWNS THE LIGHTNESS.** A free colour
picker lets you choose `#101010` for type on a near-black page, and
"you chose it" is not an answer to a screen you cannot read. So every
point on the circle is SOLVED rather than taken: the hue at its
fullest — the OKLCH lightness at which sRGB holds the most of that
colour — lifted until it clears **6:1** on this ground, with chroma
capped at the default's own so nothing comes out fluorescent beside a
default that is not. 4.5 is the bar and this repo has now twice
shipped 4.74 believing that was a margin. Measured at all 360 degrees:
the worst point on the wheel is exactly **6.00:1** and the default is
**16.6:1**.

**The lightness therefore varies round the wheel and it has to.** A
yellow at a blue's lightness is mud and a blue at a yellow's is white.
Holding one lightness for every hue was built and looked at — the
greens survive it and everything from cyan round to red comes out
pastel, which is a wheel of one colour and eleven tints.

**The ring is painted from the ACCENTS, not from hue.** A conic
gradient of raw hues shows a bright blue at the bottom and hands you
the pale one the floor actually produces: a control that lies about
its own output. Thirty-seven stops, each the exact colour that angle
gives. The check measures every stop against the page AND measures the
raw rainbow beside it — without that second half it passes on any
rainbow whose stops happen to be bright.

**The middle is the page with the accent on it**, off the same tokens
the body uses, so it repaints itself and needs no JavaScript at all.
The pairing is the thing being chosen; a swatch beside the page rather
than on it lets you judge the colour without judging the combination.

**It is the sixth rounded thing and it is named in `app.css`.** The
rule there is that the exceptions are named, and that the day the list
of exceptions is longer than the list of squares the rule has become
its opposite. This one does not test the rule: a colour wheel that is
not round is not a colour wheel.

**`--on-red` is derived now, and it had to be**: with a wheel there is
no author left to name one per palette. The floor puts every accent at
a luminance of at least .26, so a near-black on any of them clears the
bar by the same arithmetic that put it there — worst measured 5.8:1
all the way round.

**AND NOW YOU CAN PICK RED, so danger is the app's to hold apart.**
"Clear everything" reading as a highlight rather than a warning was a
palette author's mistake to make; with a wheel it is one anybody can
make in a second. It holds, and not by luck: `--bad` is a pale
desaturated red and every accent the wheel produces sits at full
chroma, so the nearest the whole circle comes is **ΔE 17.9 at hue 18**.
Measured in Lab, over the wheel rather than over a list.

**A stored palette name comes back as its own hue, once.** A palette is
a choice somebody made and the half of it this app still has is the
hue; dropping everyone onto lime because the ground changed would throw
that away for nothing. Read once and the old key is spent — a name that
resolves to a number is not something to keep resolving — and the test
asserts the old key is GONE rather than merely ignored. Same shape as
Easy → Light: the word moved and the record did not.

**`:root` is still the one thing written down twice**, and what is
duplicated is now the OUTPUT of one function at one angle rather than a
set somebody typed. The stylesheet has to carry a complete palette for
the first paint before `app.js` runs, and a page that flashed white for
a frame is worse than a duplicated hex. The check reads the tokens off
a page that has never run `scPaint` — the key is clear — then turns the
wheel to 124 and reads them again, so it compares the two copies rather
than one copy with itself.

**A stored accent that is not an angle falls through to the default.**
The key outlives the code that wrote it, and `NaN` degrees resolves to
a colour silently.

### What survived the deletion

**Black, grey, white and one accent.** Nothing else on the page is
coloured at all. The gradient is the accent too — the same colour at a
fifth strength rather than a tint dropped on a grey page — and it is
the accent itself now rather than a second, slightly deeper hex beside
it, which was a copy that drifts. **The workout cards keep their own
nine colours**, and that is the point rather than an exception: a
colour that says WHICH session this is has to be the same at every hue,
so the card reads as the one coloured object on the screen.

**The greys were solved again, not read backwards.** A grey that
measures 4.7:1 as ink on white does not measure 4.7:1 as ink on black,
because luminance is not symmetric about the middle. `--dim` and
`--spent` are 9.8:1 and 6.1:1 on this ground.

**`--tick-off` is lighter than it looks like it needs to be, and that
is measured.** The tally's calendar draws every unlit day in it and
lays a glow over the lit ones; at `#1b1b1f` an unlit mark separated
from the panel behind it by **.009 of luminance**, which is a day you
cannot see you missed. Losing the misses is the one thing a record of
showing up must never do.

**Three assertions were pinned to the shipped red and measured nothing
once it moved.** `rgb(226, 35, 26)` was typed into the running-row
check, the accent-budget scan and the row's workout mark; the scan in
particular passes by finding NOTHING. They ask the root for `--red`
now — which is what makes them survive a setting that can be any
colour at all.

**And a name nothing matches is a check that has stopped running.**
`if (t.id === 'paper') return;` exempted the one palette where danger
and the accent were deliberately the same red; Paper was gone, so the
exemption went with it. The same bug was found again in the friends
crown when the wheel landed: its six worst reader-against-leader
pairings named `slate`, `blush`, `mist` and `linen` — all deleted a
year earlier — so `scTheme` fell back to the first entry on every one
of them and all six had been measuring the same page. **Twice is a
pattern: an identifier in a fixture is a reference nothing type-checks,
and the failure mode is always green.**

### The duplicate-name check was reading column zero

`tests/names.js` catches a name declared twice in one file, which is
this codebase's oldest bug — a duplicate declaration does not throw, it
REPLACES. It read **column zero only**, and `schedule/app.js` is five
thousand lines inside a single IIFE, so every name in the largest file
in the repo sat at column 2 and none of them was ever looked at.

It let this very change through: `scLum` and `scRatio` went in for the
accent solver four hundred lines above the pair the friends board
already had, silently replacing them. The friends crown is on a screen
you have to add somebody to reach, so the first symptom would have been
a friend's colour coming out wrong, weeks later. The suite was green
and the check was running.

The indent is measured now, from the first real line inside the
wrapper rather than assumed: jade's IIFE holds its body at column zero
and schedule's at two, and guessing either way round reports every
local in the other. **And a wrapped run is its own SCOPE** — `trading`
and `days` each carry a small wrapped pre-paint script beside a large
unwrapped one, and each pair declares `phone`; those cannot collide,
because that is what the wrapper is for.

## The sweep

`.claude/workflows/sweep.js` drives the orrery across every state —
flying, zoomed to both clamps, mid-drag, both themes, every palette,
damaged input — and reports what it measured. Run it with the Workflow
tool by name before shipping anything that touches the map, or when
something is reported as glitchy and hand-measurement has not found it.

It earns its keep. Its first run filed 21 findings and all 21 were
real — including the chip ballooning 2.38x through a camera flight,
which was the cause of a "glitchy when it zooms in" report that had
been chased by hand three times and missed.

**It has no verify phase, deliberately.** There was one: a panel told
to REFUTE each finding, defaulting to refuted when uncertain. Across
two runs it dismissed about sixteen findings that were real and
correctly killed almost nothing. Gating on it would have shipped none
of the fixes. The failure is structural rather than bad luck — an
agent asked to argue will always find words, and one that could not
reproduce something writes a confident essay instead of saying so. It
also cost about half the run's agents.

What validates a finding is reproducing it, which takes about thirty
seconds because every finding carries its steps and its numbers. That
contract is the whole design: **a finding arrives with a repro and a
measurement, or it does not arrive.**

If a verify stage is ever wanted back, it must be told to REPRODUCE
and report what it measured, never to argue. A verifier that must
produce a number either confirms it or reports that it could not, and
both of those are worth having.

## The design skills

Four, added on request for Solva and Fuel, each with its licence beside it:
`impeccable` (pbakaus/impeccable dfc1d23), `ui-ux-pro-max`
(nextlevelbuilder/ui-ux-pro-max-skill 26c1ca9), `no-ai-design-slop`
(mengto/skills e822e1e) and `animate` (emilkowalski/skills 82d613b).

- **This file wins.** Where a skill would undo something recorded here as
  asked for or chosen, the choice stays and the clash is raised.
- Before-and-after pictures of the real screens come before a design change.
- `impeccable/scripts` is left out on purpose: its launcher downloads a
  program and runs it unsandboxed. Use the skill's own "Launcher unavailable"
  path and take pictures with Playwright. Its hooks stay off.
- `animate` stands in for the `animate-expo` that was asked for: that one is
  React Native only, and both apps are web pages in a Capacitor shell.

## The plush characters, put away

Eight plush characters in the manner of the Mallow app, and a look for Solva and
Fuel taken off the cream one (wool, plum, gold, Gabarito headings), were drawn on
request and turned down on both apps' own screens: "I don't like it but save it
in the back". A brighter set before it was "too cute". Neither app was changed.
Everything is in `tools/mascots/`, loaded by nothing. Bring it back only when it
is asked for.

## The review skill

`.claude/skills/review/` writes the weekly review into the Obsidian
vault. The intelligence lives in a session and never in the apps —
which is the only way they keep the promise that nothing leaves the
browser. No model, no key, no network call goes into `trading/` or
`orrery/` to make this work.

**It only runs where the vault is.** A cloud session cannot see a folder
on the user's machine, and the workaround does not exist: this
repository is **public**, served at niko-999.github.io, so a note
committed here is a note published. The skill says so and stops rather
than improvising.

The backup is its input, which is why the copy now carries `checkin`
and `risk` alongside the events. It said "a copy" and did not carry the
mornings — silent, because the file wrote and restored without
complaint. A trade can be rebuilt off a broker statement; how you felt
before you took it cannot.

## The map's chrome

**One card, and it is glass.** There were two: Categories top-left and
The field bottom-left — notes, links, categories, loose ends. Four
figures that do not change while you look at them, parked over a corner
of the thing that does. They are answers now: ask Jarvis and he says all
four, which is where a number you want once an hour belongs.

The card that stayed is translucent over the backdrop photograph, blurred
and desaturated. **The alpha is not free.** It is mixed off `--menu`
rather than `--glass` — near .75 in both themes — because the rows are
6pt type over a photograph, and an unblurred or thinner card puts them
at a contrast ratio that looks deliberate and is not. `tests/orrery.js`
measures every row on real pixels at every backdrop; thin it and the
measurement is what says so. It also proves the glass IS glass: `--menu`
does not move with the backdrop, so anything inside the card that
changes when the photograph changes got there by being seen through.

**Jarvis lives in the field he is asked in.** A labelled button in the
top bar made him read as a mode you put the app into, and it was a sixth
control on a row that had five. Icon only, named by `aria-label` and
`title`, accent when he speaks.

**His answer strip sits at z-index 40, and that is measured.** The strip
is anchored in the top bar and the cards in the stage, so the two meet
in the root stacking context: at 4 the Categories card at 5 painted
straight over the answer. The answer was still there underneath, which
is worse than no answer.

## The rim

**The rim says what the vault is ABOUT.** Three registers of type round
the limb: the region's name, and its contents ranked the way the vault
ranks them, most-linked first. It replaced four atmosphere hairlines, a
hundred and eighty identical ticks and a dotted ring — three hundred-odd
marks of even weight carrying nothing. The map answers what is near what
brilliantly and answers what is in here nowhere; that gap is the rim's
job.

**The old rule said NO RIM TYPE** and the reasoning was sound as far as
it went: the poster this came from is a print, and a print has to say
what it is because nothing else on the page will. That argument only
holds against type that says what the thing IS. Type carrying
information the map cannot is not furniture competing with the notes.
The rule still stands for a title, a legend, or a sentence about the
instrument.

**Type on a path runs the way the path is drawn**, so the bottom half of
the circle is drawn backwards or every word down there is upside down.
Nothing about the bounding box tells you which — `tests/orrery.js` reads
the path's first point and compares it against both ends.

**The colour is mixed toward `--ink`, and the number is measured.** Drawn
in the raw category colours at the opacities it was designed at, the rim
ran **1.40:1 to 3.67:1** over three backdrops in two themes and looked
deliberate — the failure this repo has shipped before. 65% of the
category over 35% ink clears 4.5:1 everywhere with margin and still
reads as that category's hue; past 75% it loses the bar again.

**Size did more of that work than opacity.** Below about 5 CSS pixels
antialiasing alone caps what is reachable, so no opacity rescues type
that is too small. A third register held a census — *n* notes, *n*
links — and it is gone, but not for contrast: the Categories card is on
screen with exactly those counts, so the rim was repeating the loudest
thing next to it.

**Each register is named on the element** (`or-rim-n`, `or-rim-c`). The
tests keyed off `font-size` for one round; a type change then silently
stops finding what it was watching, and a check that finds nothing
passes.

**It dims with the isolate**, through the same `orPaint.hubMatch` every
hub uses. A rim naming all seven regions at full weight while the map
shows one is the loudest contradiction on the screen.

## Options come from lenses, not from one mind

The first six rim proposals were six variations on *instrument bezel*
and read as one idea shown six times, because they came from one pass of
one mind converging. The second round put six agents on deliberately
distant lenses — an old sea chart, a clock of the vault, a machined
object seen edge-on, language, something grown or eroded, and absence —
each forbidden the others' vocabulary. Four returned something nobody
had proposed; the one that shipped came from the lens that had to argue
its way past a house rule to exist.

**Every proposal was rendered in the real app before it was shown.**
`.claude/workflows/` has the harness: an agent writes a generator, the
harness injects it into the live page over the real vault and
screenshots both themes, and the agent has to READ ITS OWN SCREENSHOT.
An agent that only writes SVG returns something plausible. The round
before this one was rejected as "too cartoonish" because the drawings
looked better than the thing did.

## The field settles

Switching formations, or letting go of a dragged note, used to make the
field visibly ring — a note would arrive at its new home, overshoot,
and swing back, which read as a spider web being shaken rather than a
diagram forming. One constant, `SIM.damp`, decayed every node's
velocity by the same fraction every tick, tuned by eye against
Orrery's own home spring — the softest one there is. Terraces and
Chord hold a note up to 3.4x harder, a hub sits on top of that again,
and the SAME constant left over that stiffness underdamped: the
stiffer the pull, the more it rang.

Fixed by deriving each node's damping from its OWN spring rate rather
than reading one constant off `SIM`: `orSim.DP[i] =
exp(-2·ζ·√HK[i])`, the standard figure for a critically damped spring
of rate `HK[i]` at a one-tick timestep, computed once in `orSim.seed`
alongside `HK` itself. `ζ` sits at .9, just under critical — 1 kills
the overshoot but also reads as inert, like a diagram snapping into
place rather than a thing that had somewhere to be. Measured on the
stiffest real case in the seed vault (Orrery → Chord, the note that
moves farthest): the overshoot past its own home fell from roughly a
fifth of the distance it had to travel to under a tenth.

`SIM.damp` still exists — it is what a HELD node bleeds its
pointer-given velocity down by while your hand is still on it, which
is a different question from how a released spring settles, and nudging
one must not silently nudge the other.

**The test is the mechanism, not a threshold on a noisy multi-second
trace.** A node's damping compared under Orrery and under Chord has to
come out different; reverting `orSim.DP` to the old flat constant
makes them equal, which is what `tests/orrery.js` actually asserts.
The behavioural trace underneath it — watch the worst-case note settle
after a real formation switch — carries a wide margin on purpose: the
exact figure jitters run to run, and catching a damping constant
reverted to flat is the assertion above's job, not this one's.

## The work is not on the main thread

Three rounds of performance work shipped and the report survived all
three. Each round found something real — animations under a moving
camera, four measured cuts to the interaction paths, a 252px stage jump
and a camera frozen for a fifth of every flight — and none of them was
the thing.

A real Chrome trace, which nobody had taken in three rounds, says why.
Of a click-to-settled interaction: **script 4.4%, layout 1.8%, style
1.5%, paint 1.1% — and 86% compositing, tile management and raster.**
Throttling the renderer's main thread 6x changes the frame cost by
**1.00x**. The interaction does not live where every previous round was
working, and the three fixes above were between them optimising about
6% of the problem.

**The dominant cost was `backdrop-filter` on `.app`** — the panel that
is the ancestor of every app's content, including the orrery's camera.
A backdrop pass is redone whenever the FILTERED ELEMENT'S OWN SUBTREE
repaints, not only when what is behind it changes, so an 880ms flight
re-blurred four megapixels every frame to arrive at the same pixels
each time. The backdrop is a photograph. It does not move.

Measured, frames delivered in a fixed window, six runs each way with
the order alternated: **flight 1.9x, click 2.6x, close 2.4x**, ranges
non-overlapping in all three. Median frame gap on a real click:
**66.7ms to 16.7ms** — four vsyncs to one, in 6/6 runs. The repo's own
test suite ran 195s against 243s with the live blur restored.

So the photograph is blurred ONCE on a static underlay and composited
from then on. Three things about that fix are load-bearing and each was
found by screenshot rather than by reading the cascade:

- **The tint is drawn twice, on `.app` and on `.app::after`.** An
  element's own background paints BELOW its negative z-index children,
  so the one on `.app` is hidden wherever the underlay reaches — but
  `overflow` clips descendants to the PADDING box, so no pseudo-element
  can paint the 1px ring under the border and only the element itself
  can. Dropping it left a bright hairline right around the panel,
  measured at 210/255 in one channel in light mode.
- **Radius was never the lever.** blur(4), blur(10) and blur(20) all
  cost the same, and even blur(0) still paid two thirds. Two thirds of
  the cost is the render pass existing. Thinning the blur would have
  spent the panel's contrast for nothing.
- **Moving it to a pseudo-element with `backdrop-filter` still on it
  does not work** — built and measured at 16 frames against 17. It has
  to stop being a backdrop pass.

**The Categories card KEEPS its backdrop-filter and that is not an
oversight.** Four lenses measured removing it and `* { backdrop-filter:
none }` came out **2.1x WORSE** — raster tasks 1972 to 4549, no overlap
over five runs — because the filter is what promotes the card to its
own composited layer, and without it the card's region falls back into
the same layer as the moving stage. The glass is paying for itself. The
contrast argument in this file remains the only argument that applies
to it.

**The suite has a blind spot that explains all three failed rounds.**
`tests/orrery.js` measures element counts, paint rects and pixel
colours, and none of those move when the compositor is the bottleneck.
Its continuous-motion budget counts ANIMATED ELEMENTS at `< 12%`, and
it measured 9 of 956 — **0.9%, thirteen times under the ceiling, while
the display compositor ran at 95%.** The unit is wrong. What costs is
not how many elements animate, it is whether anything forces a
compositor property to be recomputed per frame over a large area.

**And a test that samples a spring at a fixed wall-clock moment is
measuring the frame rate.** "A stretched link brightens on its way
home" read 260ms after a fling and required every link to be bright. It
passed only because the main thread was too loaded to tick the
simulation far in that time: with the blur gone the sim runs about four
times as far in the same wall clock — 492 units from home at t+480ms
before, 128 after — so the flung node's neighbours have time to follow
it and a link to a neighbour that came along is genuinely slack. It
asserts the mechanism now: sample every frame, and hold every link that
IS stretched to being bright.

## Two things measured in CSS pixels, so they transfer

The blur's SIZE does not transfer — it was measured on a software
rasteriser with no GPU, where every absolute millisecond is untrustable.
The mechanism transfers unchanged; the multiple will not. These two do
transfer, because they are main-thread work measured in CSS pixels:

**The link surge ran three passes and dammed up behind the flight.**
`stroke-dashoffset` is neither transform nor opacity, so it can never be
composited, and in Blink it dirties SVG layout as well as paint. Three
passes is 3.9s, held for the flight, so it was still going 4.9s after
the click. Over a 3s band starting once the camera lands: 96 paints
against 24, 32 layouts against 14, 1532ms of main thread against 474.
One pass. The stagger came down from -.17s to -.05s with it, because a
negative `animation-delay` can only truncate — at the old step the
worst-placed link got 0.28s of its only 1.3s pass.

**And `orOpen` kept working for 100-170ms after the pane was already on
screen.** `orPaint` rebuilds every ring, link, node and label, and each
layer is written and then READ BACK, so style and layout flush for the
whole drawing several times over, synchronously, inside the pointerup
handler — and none of it can paint until the handler returns. Deferred
to one `requestAnimationFrame`: 133/208/147/120/130ms against
52/53/43/48/43ms on a 312-note vault. It is the only cost here that
GROWS with the vault — 63ms at 52 notes, 78 at 156, 134 at 312.

`orZoom.reframe` stays synchronous inside that handler and must: it is
what stops the stage jump above, and deferring it by a frame is the
snap. The deferred half re-reads `state.sel` rather than closing over
it — a second click inside the deferred frame has already moved the
selection on, and painting the previous one would be a frame of the
wrong note.

**The dial was shortened rather than skipped.** Its 2.1s turn is paused
at zero for the whole flight and released the instant the camera lands
at 2.4x, with the rings, three dust shells and the rim re-rasterised
every frame for as long as it runs: 63.1ms of raster CPU in the 2.6s
after landing against 28.5ms, five runs each way with no overlap. The
measured-better fix was to not turn the dial for a note that is already
on the map — and that is a feature removal wearing a performance
argument, because the turn is what says the instrument was used and
opening a note is the main way you use it. 1.15s, on a curve that does
not spend a fifth of itself turning less than two degrees.

## The stage is a frame, and it moves

The reading pane is `flex: none` at `clamp(380px, 42%, 620px)` and it
comes and goes with `hidden`, so opening or closing a note resizes
`#orStage` by about 490px in a single layout pass. The svg is
`preserveAspectRatio="xMidYMid meet"`, so a change to the stage
re-letterboxes the whole 1000-unit viewBox into whatever box it now
has — and **every star on screen moves while the camera sits
perfectly still**.

Measured on a close at 1512x950, dark and light identical to 0.1px:
the svg goes 673.8 to 1161.6 CSS px, the base scale .674 to .758, and
the 59 stars move a **median of 252px, max 317**, with `state.zoom` at
2.4 throughout. The biggest step the 880ms passage that follows ever
takes in one frame is **20.6px**. So the jump is 12.3x the fastest
legitimate frame of the flight — and it is in the OPPOSITE direction:
the map snaps left, then the flight travels back right. That is what
was reported as the zoom rocking rather than flying, and no easing on
the camera could ever have hidden it, because the camera is not what
moved.

`orZoom.reframe` re-expresses the camera in the new stage's terms
before the flight starts: the picture holds exactly where it is and
the passage absorbs the difference over its own 880ms, which is what
it is for. Both callers capture the frame **before any layout change**
— at the very top of `orOpen`, because `orCloseCat` runs first and the
list and the note share the column. It is all one task and the browser
paints once at the end, so the only geometry that matters is what was
on screen when the function was called.

**Written as two scalars, not as a matrix inversion**, and the reason
is exactness. `T' = V1⁻¹·V0·T` is the same thing and was the first
version; it left `state.zoom` at 0.9999999999999999 on a stage that
had only moved sideways, because `(1/a)·a` is not 1 in floating point.
`z' = z·a0/a1` **is** exactly z when the base scale did not change.
A residue that compounds over a session of opening and closing notes
is not a rounding detail, it is a slow leak.

**It only fires when a flight will follow.** At the fit, the
re-letterboxing IS the desirable behaviour — `meet` is what keeps the
whole field inside the narrower stage — so cancelling it with nothing
to absorb the difference would leave you cropped with only the fit
button to get back.

**And it changes what the arithmetic means.** A stacked close nearly
doubles the stage, so the reframed camera can come out BELOW 1 and the
glide home is then an INCREASE in `state.zoom` — measured at .45 after
zooming to the floor with the pane open. Left to `z > z0`, closing a
note throws eleven debris streaks at you and parts the field.
`orZoom.glide` takes `back` and `orClose` passes it: a return is not a
passage, said outright rather than inferred. The test asserts `z < 1`
first, because without that it passes vacuously in any layout where
the stage does not change.

## The camera needs more decimals than everything else

`orLayout.N` rounds to 2dp. That is right for every number in this app
that is drawn once and then sits still, and wrong for the one that is
written 60 to 120 times a second. A .01 quantum of **scale** is worth
about 4 screen px for a star half the viewBox out, so the camera spent
whole frames re-writing the number it wrote last frame: the map does
not move, and then it jumps.

Counted over the real velocity profile: **13-15% of a flight's frames
are frozen at 60Hz, 20-23% at 120Hz**. Nearly a quarter of the flight,
stuttering harder the better the display — which is why it reported
from a Mac, and why this repo's own test browser can never reproduce
it by watching: rAF is throttled to about 20Hz here, where the steps
are far too big to ever collide. At 4dp it is 0-2 frames of the whole
flight.

**So the test asserts the mechanism, not the symptom.** The camera has
to write a number it was given rather than a rounded one — set
`state.zoom` to 1.2345, sync, and read `scale(1.2345)` back off the
attribute. Reverting `orPan` to `orLayout.N` makes it `scale(1.23)`
and the assertion falls over. A frame-timing threshold measured here
would prove nothing about the machine the bug was reported on.

This is the third time a number that looked like a formatting choice
turned out to be load-bearing, and the pattern is the same each time:
the value is fine everywhere it is read by a person and wrong in the
one place it is read by the compositor.

## The passage

Clicking a star used to move the camera on a CSS transition — linear
in `transform`, which moves the SCALE linearly. What the eye reads as
speed is d(ln z)/dt, not dz/dt: going 1→1.2 and 2→2.4 are the same
amount of travel, and a flight in to 2.4x always read as giving up
halfway, whatever easing curve was bent over the linear ramp.

The camera is driven per FRAME now, on `z(t) = z0·(z1/z0)^S(t)` — ln z
moves at a rate S sets, not the raw scale — with pan following the 1/z
law so the star you asked for slides to the middle EARLY and the back
half of the flight is closing on something you are already looking at.
S is an explicit velocity profile — pull away, cruise, berth, with
smoothstep shoulders — three numbers you can hold an opinion about,
which a cubic-bezier is not.

**`state.zoom` is now wherever the camera actually is, every tick.**
It used to hold the flight's DESTINATION for the whole trip, with the
visible position catching up underneath — which is why the old wheel-
mid-flight test asserted `after < claimed`: `claimed` was the stale
2.4, and the fix was proven by the multiplied result landing under it.
Under the passage `claimed` is already the true position, so the same
interruption naturally gives `after ≈ claimed × 1.25` — a bigger
number, correctly. A test asserting the old inequality is testing the
old bug's symptom, not the invariant; asserting `zooms 1.25x from
where the camera IS` is what survives the rewrite.

**Debris rushes outward from the star you are flying to, for a flight
that gets CLOSER only** — orClose's glide back to the fit is a return,
not a passage, and spawns none. Eight-odd streaks, `<animateMotion>` +
`<animate>` on `opacity`, the same declarative bead orSignal already
sends down a link: dies with the element, nothing per frame once it is
spawned. Measured at under a millisecond of synchronous JS per streak
and zero ongoing cost — the motion runs on the browser's own SMIL
timeline, never through the camera's rAF loop.

**`begin`, including the IMPLICIT default of 0s, is measured against
the SVG document's own animation clock — never against when the
element joined it.** A dynamically inserted `<animateMotion>` with no
`begin` looks like it starts "now"; on a page open more than about
`dur` seconds, "0s" on the document's clock has already passed, and
the browser resolves it straight to its frozen end state on arrival.
No motion, no error, nothing to catch by looking at the element a
moment after creating it. **orSignal's own bead has carried this since
it shipped** — a dot that lands on the right point of the right path
and vanishes 950ms later reads as a dot doing its job, not as one that
never moved, which is exactly how it went unnoticed. Known, not fixed
here: fixing it is one line the same shape as the one below, but it
was not what this pass was asked to touch.

The fix is the SMIL API built for this: `begin="indefinite"` turns off
the automatic clock-relative start, and `beginElementAt(offset)`
schedules it `offset` seconds from NOW, genuinely relative to
insertion. `tests/orrery.js` proves it the only way that means
anything — its own browser, held open several REAL seconds before the
first flight, so the assertion is running in the exact window the bug
needed. Sampled from inside the camera's own rAF loop, not a separate
timer: a `setInterval` competing with a live flight for the main
thread starved for most of a second in testing, which is a measurement
artefact worth knowing about on its own, not a verdict on the frame
cost — the actual synchronous cost of a tick, measured directly, is a
fraction of a millisecond.

## The ambient field

Asked for "debris and particles... always there, not just event-
triggered," which is two words and was built as two mechanisms —
`orAmbient.trickle` answering "debris," `orAmbient.wander` answering
"particles" — rather than one setting tuned two ways. **Only the
trickle is left**; see the end of this section for where the particle
half went and why it is not worth reviving as it was. **Options came from lenses again**: four
agents (a straight-line parallax drift, the flight debris run as a
permanent trickle, the existing dust breathing in place, and motes
ambling on a curved path) each rendered their proposal in the real app
across three moments of its own loop, not a single still — motion is
the entire subject, so a still is not a proposal. `.claude/workflows/
particle-lab.js` and `particle-render.js` are the harness, mirroring
`rim-lab`/`rim-render`. The trickle and the wander were the two that
survived; the honest write-up on the breathing-dust one said so itself
— "this may genuinely be too little to answer the ask."

**It is built once, at boot, and lives outside `#orRings`** — same
reasoning as `orDebris`: a filter keystroke or a re-file repaints
`#orRings` wholesale, and content that lived inside it would be rebuilt
or wiped on every one of those. `#orAmbient` sits as a sibling instead.

**A generated `<style>` must never go in `<defs>`.** Nothing generates
one any more — the wander was the only thing that did — but the trap is
worth keeping, because `<defs>` is right there and is where `orDebris`
puts ITS gradient. `orPaintRings` owns `<defs>` and overwrites its
`innerHTML` wholesale on every repaint, for reasons that have nothing to
do with the ambient field, and the failure is silent: the elements
survive (they are not inside `#orRings`), only their `@keyframes` do
not, so the field looks correct in a screenshot and is frozen the moment
anyone touches the map. A `<style>` is document-wide regardless of where
it sits, so `<head>` is both safe and free. Whatever tests this has to
measure MOTION across a real `orPaint()` and not element counts — a
count is exactly what this bug sails through, since nothing about the
count ever changes.

**It is a handful, on purpose, and the number is not a taste call — it
is a budget.** `tests/orrery.js` already asserted "almost nothing on
the map is in continuous motion" (`< 12%` of every SVG element sitting
inside a running animation), written after the old precession bug
animated the ancestor of the entire drawing. The existing dust shells
already spend most of that budget — 10.8% before this shipped. The
first cut of this field (5 trickle streaks, 9 wander motes, each
trickle streak wrapped in an extra `<g>` for no reason that survived
scrutiny) landed at exactly 12.0%, which is not under 12. Dropping the
redundant wrapper and trimming the counts brought it under — the fix was
making the feature cheaper, not moving the ceiling: the ceiling is
correct and the budget was almost entirely spent already. Every later
attempt to add to this field ran into the same wall, which is the
honest reason there is so little of it.

**Reduced motion does not freeze this field — it is never built.** The
trickle is entirely a property of its own animation: its line has no
opacity outside its keyframes, so `animation: none` under
`prefers-reduced-motion` would leave a static line at full strength —
worse than absent. `orAmbient.boot` checks the media query itself and returns
before building anything, the same shape as `orDebris.spawn`'s own
check.

**Eleven particle fields were rendered and none of them shipped.** The
ask was for visible drifting particles; the options ran from bokeh and
motes through embers, fireflies, streams and a depth swarm, then a
second set varying silhouette (spikes, angular flecks, hollow rings),
colour (tinted by the nearest note's folder) and distribution (clumped
flocks). Flecks were picked, built, tested, deployed — and then looked
at for a day and removed. They are worth knowing about rather than
re-deriving: `.claude/workflows/look-render.js` renders any of them
over the real vault in both themes, and the generators are small.

**What the exercise actually settled** is that the map does not want
another scatter of light in it. It already has ninety-odd field stars,
sixty gradient-haloed notes and a photograph behind all of it; a new
particle layer either disappears into that or competes with the notes,
and flecks were the version that competed. If this comes up again, the
thing to try is not another texture — it is motion the map does not
already have, or something that carries information the notes do not.

**The wander motes went with them, and stay gone.** They were cut to
pay for the flecks' budget, and the reason they were the right thing to
cut outlived the feature: they cost six elements, and they carried the
only CSS filter in the app — the six `blur(.35px)` motes that were the
cause of the flight stuttering on a Retina Mac. There are now no CSS
filters anywhere on this map and `orAmbient` no longer generates a
`<style>` at all, which is worth more than the motes were.

**A comparison sheet has to show a treatment at ITS OWN SIZE.** The
eleven particle options were rendered at the stage's real 758px and
then laid out in a grid at 372px a cell, so every one of them was
judged at half scale. The choice was made on an image that understated
how loud the winner is. Render the grid at whatever size, but send the
pick at 1:1 before building on it.

**And it stops dead while the camera is flying — which it did not, and
that shipped.** Everything the map draws sits inside `#orView`, so a
flight rescales all of it every frame, and anything still animating
through that cannot be cached: it is re-rasterised at each new scale.
There was already a rule pausing exactly that, and a comment above it
explaining why. It named `.or-turn` and the three dust shells — the
three layers that existed when it was written — so the ambient field,
added later and sitting in the same subtree, animated straight through
every flight and carried the app's only CSS filter (six `blur(.35px)`
motes) while it did. It reported as **"the fly-in glitches its way to
the star on a Mac"**, which is where it would surface first: a Retina
panel renders each of those frames at four times the pixels this box
does.

The fix is stated as a property of the subtree rather than a list of
its members — `#orSvg.or-flying #orView * { animation-play-state:
paused }` — so the next layer is covered on the day it is added. Two
things that fall out of that and are worth knowing:

**It has to be `!important`, and that is load-bearing.** `orAmbient.
wander` gives every mote its own keyframes through an INLINE
`animation` shorthand, and `orTwinkle` writes `style.animation` onto a
halo. An inline shorthand beats any selector however specific, and
resets `animation-play-state` to `running` on the way past. Without
`!important` the rule covers only what happens to be styled from a
sheet — the same shape of failure as the list it replaced.

**SMIL does not read `animation-play-state`, which is the only reason
the rule is allowed to be this blunt.** The flight debris is
`<animateMotion>` and MUST run in exactly this window. That is a claim,
and `tests/orrery.js` measures both halves in the same window: zero CSS
animations under `#orView` mid-flight, and the debris demonstrably
still moving.

**The old check had the rule's own blind spot**, which is why it caught
nothing: it read `animationPlayState` off `#orNod`, `#orDustA` and
`.or-turn` by name. A layer added afterwards passed it without ever
being looked at. It counts every element under `#orView` now. Twice
now, a hardcoded list of what to check has silently skipped what was
not in it — the other time was `tests/run.js` — and both times the
symptom was a green suite that had not run the assertion that mattered.

## Jarvis

A librarian, not an oracle. Every branch of `orAsk` answers out of the
index already in memory — a category, a folder, a title, what links to
what — so a question costs a lookup and reaches nothing. `tests/
orrery.js` watches every request the page makes across the whole Jarvis
pass and fails if one leaves the origin. That assertion IS the feature:
it is what refuses a model, a key or a lookup added later to make him
cleverer.

**He refuses exactly one thing, deliberately: a view.** Ask what he
makes of a note and he says he cannot, opens it, and puts a written
prompt on your clipboard for the session on your machine that reads the
files — the review skill's job, not his. A model pretending to have
read your vault from inside a static file would be wrong in a way that
sounds right, and you would have no way to audit it.

The prompt is rendered BEFORE the clipboard write and upgraded to
`copied` afterwards. Rendering only inside the promise callback left
the strip showing the answer to the previous question for as long as
the write was pending, which reads as him ignoring you.

**Typed in, spoken back.** Speech synthesis is local and free.
Dictation is not — `SpeechRecognition` in this browser uploads the
microphone to a server — so there is no listen button and there will
not be one.

**No voice that leaves the machine is ever chosen for you.** Chrome
lists "Google UK English Male" beside the OS voices; it is the best
thing in the list and it synthesises on Google's servers, so speaking
with it uploads the sentence — your note titles, your folder names — to
be spoken. Nothing automatic reaches those: `orVoice.list` is
local-only, filtered on `localService` and by name as a backstop for a
browser that leaves the flag unset.

**But refusing on your behalf was the wrong shape, and shipping that was
a mistake.** A stock Mac has exactly one local British voice and it is
the compact MacinTalk one, so "local only" quietly meant "sound like a
railway announcement, permanently". The promise here is that nothing
leaves without you saying so — not that you may never say so. The cloud
voices are listed, marked on the chip (an arrow and a dashed edge, never
colour: the accent moves with the palette and a warning that changes
with the wallpaper is not a warning), and taken only on a press.

The consent is stored **beside** the name, not folded into it. A
remembered cloud voice whose flag is gone falls back to a local voice
rather than quietly resuming an upload on the next reload. While one is
in use the mic button's own label says so — it is the only thing on
screen that is always there to say it.

Playwright's request interception cannot see speech traffic, so these
assertions are the only thing guarding any of it. Prove them by making
the remote voice outrank the local one: an earlier version pitted a
cloud voice against a `WANT`-listed local one that already beat it on
rank, so it passed with the filter deleted.

**Then locale, then tier, then warmth.** macOS ships "Daniel" and
"Daniel (Enhanced)" as two entries sharing a base name; the plain one is
the compact MacinTalk voice and it is what "extremely robotic" sounds
like. Ranking by name first picked it whenever both were installed.
Locale outranks tier — a premium American is still American, and the
accent was the ask.

If the best available is still base-tier, he says so and gives the
macOS path to download an Enhanced or Premium voice. On that machine the
fix is a download, not code, and pretending otherwise wastes your time.

**The voice is chosen by asking, not by a control.** `voices` lists the
local ones as chips; pressing one switches and leaves the list up,
because you are auditioning. `use Serena` does the same by name. It is a
thing you set once — a seventh button on a bar that just lost two would
be the wrong trade.

The list is populated asynchronously in every browser that has one, so
the pick is deferred to the first thing he says and cleared on
`voiceschanged`. Your choice is stored by name and re-resolved, never
held as an object across that event. The toggle costs the voice and
nothing else: the strip under the box is written either way.

**NOT `orVoice.name`.** Every function already owns a non-writable
`name`, and assigning to it fails silently outside strict mode. That
field held the voice you chose; the `localStorage` write beside it
succeeded, so the choice was durable and simply never applied — read
back as the string `"orVoice"`, matched nothing, defaulted every time.
`tests/names.js` now refuses `name`, `length`, `caller` and `arguments`
as state on any top-level function. Namespacing onto a function is the
pattern this whole codebase uses (`orSearch.t`, `orPaint.match`,
`orLoose.miss`); this is the one square on that board that is mined.

**Speech can never take the answer down with it.** Assigning a voice
throws if the object came from a `getVoices()` batch the browser has
since replaced. `orReply` writes first and speaks second, and the speak
is wrapped — a throw on the way to the speaker would otherwise come back
out through `orAsk` and lose the sentence you asked for.

**The grammar is ordered and the order is load-bearing.** `review` is a
word in the advice branch and the title of a note in the seed, so "what
links to the review" has to reach backlinks first. There is an
assertion holding that order.

**The answer never outlives the question.** Typing again clears the
strip — a reply left up under a box that now says something else reads
as a reply to what you are typing now. Escape takes the answer first
and the filter second, and BOTH branches call `preventDefault`:
Chromium clears a `type="search"` input on Escape by itself, and that
native clear emptied the box without touching `state.q`, leaving the
map filtered by a word no longer on screen with no visible way to clear
it. Enter cancels the pending `orSearch` debounce for the same reason —
without it the filter lands 140ms later carrying the whole question.

## Cadence is schedule's mechanisms in another hand

Asked for as the same daily task and workout calendar, built fresh and
not looking like `schedule/`. **What carries over is behaviour**: a
weekly template of blocks, a tick per date open for the two days
behind, a day off written forward, a sentence parser, a session asked
for when a training block is finished, rest exclusive both ways,
habits fed by the blocks, a month read back, a training summary.
**None of the code, and none of the look.**

**`[hidden] { display: none !important }` is said once, globally**, so
the bug `schedule/` recorded eight times cannot happen here by
construction.

**The backup carries every key**, which is the gap `schedule/`'s own
notes admit to, and restoring asks for nothing but a paste.

`tests/cadence.js` freezes the clock at Friday 25 September 2026, 10:20,
so which block is running is a fact about the fixture, not the hour.

### Seven looks, and the one picked was not the one liked

Mono on everything with heavy tickets and a black dock; then warm paper,
white cards, a ring, a raised add button; then a sunset photograph as
the page, a burning limb and dark earth. Each was reported in one line,
and the third report named the fault the second had as well: **it looked
too much like the daily-process app.** A column of rows with a time on
the left, a name, and a check on the right IS that app's drawing,
whatever it is painted in.

The fourth took the alignment app's language whole, as asked, and came
back as **make your own twist, not a complete copy.** The fifth kept that
app's premise and made its own parts — the hour's light as the one
accent, a bold italic face, a row of beats, every block a tile on one
line of time — and came back in four words: **no, don't like that.**

**Five rounds of building a whole look blind is five guesses**, so the
sixth was chosen instead: four DAY screens rendered over the same
fixture at 390x844 and put up side by side — the block happening now as
the whole screen, a column of time, a dial, the day written as a
sentence. The dial was picked, built across every screen, tested and
shipped.

**And the answer to the shipped dial was a screenshot of a different
mockup** — the block happening now — with four words: *I like this
more.* Nothing was wrong with the dial as built. What changed is that
the pick was made off four stills, and the dial had to exist as an app
before the other one could be seen for what it was. **A choice between
mockups is a choice made before any of them was lived with**, so the
losing sheets are worth keeping: the seventh look was built straight
off its mockup, because the mockup was still there to build from.

**A mockup page needs its own viewport meta.** Without one, mobile
emulation lays it out at 980px and scales it down, and the first sheet
of four came back at about forty per cent: every one of them judged
small, which is the particle sheet's half-scale lesson in a new place.

### The day is the block you are in

**Its name is the biggest thing on the screen**, at 46px in Inter's
light weight, and the suite holds it to being the largest type drawn.
Over it, in the block's own colour, what part of life it is and the
clock; under it, what is left and when it ends. A name wraps to two
lines before it is cut, because the name is the whole of what it says.

**A line says how far through**, two pixels by 210, lit in the block's
colour: the one fact a figure of minutes left cannot show at a glance.
It is drawn only while a block runs, and the suite reads its width off
the drawing — 80 of Deep work's 180 minutes at 10:20.

**Then the one after it**, and neither is repeated in the list below: a
thing said twice on one screen is said once too many. Asserted as the
ids the list carries, so a build that listed every block and also drew
the middle fails. **Both open their block**, because nothing else on
the screen can: the name is a button, and so is the line after it.

**AND THEN THE LIST TOOK THEM BACK, on report.** Left out as said twice,
the two read from the phone as holes: the list is where the day is read
top to bottom and ticked, and a day missing its running and next rows is
not the day. The list is every block now, and the checks that held the
absence hold the presence, at the running hour and between blocks.

**Between blocks the middle is the next one** and how soon; after the
last it is what today kept, with nothing to tick; a day with nothing on
says so and offers the way to put something there. **Any other day has
no clock on it**, so the middle is how much of that day was kept, or how
much is planned, and every block is in the list.

**ONE WHITE CONTROL, AND IT TICKS THAT BLOCK.** A round check at the
foot of the day, named for the block it will keep. You never go looking
for the row you are in, because the screen already knows which it is.
Kept, it lights in the block's own colour — the row's dot, at the size
of the one thing you came to do — and a second press unticks. It is not
drawn when there is nothing to tick or the day is shut. Ticking a
training block through it asks what you trained, the same as the row.

**The pane clears it**, and that is asserted on a long day and only once
the pane has actually moved: on a day short enough to fit, "the last
row stops above the check" is true of any padding at all.

**The mockup had no add and no settings**, so they went either side of
the four words at the top, and both are glyphs. Add is the ink where
settings is quiet — and not a second white round, because two white
rounds on one screen are two answers to *what do I press*. The suite
holds the white fill to exactly one button on the day.

**What you trained rides the row's own line** in the session's colour,
as the mockup drew it: *Gym · Push + Core*. A place stays on a second
line under the name.

### A dot says how much was kept

**The week is a dot over a letter.** Filled for a whole day, a quieter
fill for part of one, hollow for a day in the record where nothing was
kept — the habits screen's rule, that filled is kept and hollow is
missed, and no colour says whether. **A day that makes no claim is the
faint dot**: a day still to come, a day before the record began, and
today while nothing is kept yet, because today is not over. Every claim
is held to 3:1 at its strongest pixel against the sky beside it, and a
day to come is asserted fainter than any of them.

**The mockup's week was 26 pixels a day and a press target is 44**, so
the week is 308 wide where the mockup's was 152. That is the cost of
the rule, paid rather than argued.

**The month is the same dot under each date**, and a day you trained
carries a second dot beside it in the session's colour: did you keep
the day and what did you do are two questions, so they are two marks
rather than one mark asked to answer both. A day before the record
draws no dot at all.

**Habits**: the figure is how many of today's are kept, and under it a
dot a habit, lit in its own colour. Each habit is a hairline row whose
dot logs it and whose name opens its record — siblings, never one
inside the other — with a fortnight of dots under the name and today
last. **Training** is thirty dots, a day each, lit in the colour of what
was trained; twelve weeks as columns of dots, a dot a session, seven at
most, and a week with none as one hollow dot, because a week you did not
train is a fact the record has to show.

### The sky stops short of the mockup's horizon

The mockup's gradient ran to `#50636F`, and a quiet label over it
measures 3.6:1 — a list scrolls down there on every screen but the day.
It stops at `#2A4050`, where the same label clears 4.9.

### A grey is measured as what it adds

**A missed dot is white at forty per cent laid over a blue night**, so
its composited pixel is blue — `[111, 125, 135]` — and a check asking
the bare pixel for a grey fails a dot that is exactly right. What the
dot ADDS to the sky under it is the claim: a neutral adds about the same
to every channel, a hue does not. Painted in `--bad` it adds
`[232, 111, 83]`, which is what the check exists to catch.

**And a glow's colour is not an `rgb()`.** A box-shadow mixed with
`color-mix` serialises as `color(srgb …)`, so it is read through the
parser; a pattern match reported a glow in exactly the right colour as
wrong.

### Fourteen scripted breaks

Each undone by its own inverse and hashed back: the list repeating the
middle; the line drawing what is left instead of what is gone; the check
ticking the next block; a kept check left white; "in" changed to
"soon"; a hollow week dot drawn faint; a missed dot painted red; today
drawn as missed before it is over; a fortnight run backwards; the month
drawing dots before the record; the thirty days reversed; a week with no
sessions drawn as nothing; add made a second white round; and the pane's
room for the check taken away. Every one failed the check aimed at it.


### A tap logs, a hold opens the record, and Training is gone

**A habit row was two targets and the big one was the rare one**: the
name opened the history and only a 44px dot logged. Reported as wanting
the row to log. The whole row logs now; a 500ms hold with a 10px move
guard opens the record, and a real button, off the screen until it has
focus, is the same door for a keyboard.

**AND THE HOLD'S FLAG HAD TO CLEAR ITSELF.** The click that ends a hold
lands on the sheet it just opened, not the row, so nothing reset the
flag and the NEXT tap on a habit was eaten. The keyboard check found it
by failing, because Enter was that next click. It clears on the press's
own pointerup now.

**The Training tab is gone** and the question it read back is not: a
gym block still asks what you trained and the day still says it. **The
month's second dot went with it** — one small dot a habit hit that day,
in the habit's own colour, with the legend naming the habits and the
caption counting goals achieved. It says WHICH, never whether: a day
with none draws none, never a red one.

### Goals, notes, and a calendar that says what mattered

**A GOAL IS A LINE IN ITS OWN KEY, AND WHETHER IT WAS MET IS WORKED
OUT, NEVER STORED.** Asked for as needing "a back end", and it does
not: `cad.goal.v1` holds what you aim at and every day's answer comes
off the record already here, so the goal and the log can never
disagree. Three shapes — a figure in a day (20,000 steps), times a
week (a habit, one workout, or any of a kind), a main task done on a
date. A week goal is met ONCE, on the day its count arrived, or the
calendar rings every day after it too.

**NOTES ARE A LINE TO A DAY, NOT A DOCUMENT.** `schedule/`'s notes are
titled pages with layouts and marks; this is the opposite on purpose.
No title, no folders — the date is the heading, it can be ahead, and
the only mark is IMPORTANT, which is what puts a note on the calendar.
Delete asks, because there is no bin and a note is only what you typed.

**TWO MARKS ON A MONTH CELL, TWO SHAPES.** The workout rides under the
date by NAME in its kind's colour, an important note is a diamond in the
corner. A gold ring for a goal met shipped for one round and was taken
off on request, with its key, its count in the caption and its section
on the day sheet: goals are read on the habits screen, not the month. Cells stack from the top, because centred a day
with a workout and one without put one row's dates at two heights.
Ahead opens only when something is waiting there.

### A missed block is struck through, and a kept habit just says so

Reported off two screenshots. **A block behind you that was never kept
is struck through**, in the quiet ink rather than red, so a missed one
reads at a glance without the screen grading you. A day off was
already struck; it still says Off where the time goes, which is what
tells the two apart. Asserted both ways on one day with one block
ticked, and as nothing struck on a day still to come.

**Today, only half an hour after it ends.** A row that struck itself
out the minute its end ticked past was calling a block missed while you
were still finishing it. `MISS_AFTER` is 30 minutes past the end (past
the start for a moment); any earlier day is behind you whole. Asserted
at 12:29 and 12:30 on a block ending at noon, because a build that never
strikes passes one side and one that strikes on the minute passes the
other. The list already repaints every thirty seconds, so the row turns
over on its own.

**And the missed name is the faint grey**, asked for on top of the
strike: the one piece of type in the app held under 4.5:1, on purpose,
because it is a record of something that did not happen. It is held to
the 3:1 a mark gets instead, and taken out of every 4.5 sweep by its
own selector rather than by relaxing the sweep. Only the name, and only
on the day's list.

**A habit kept by something else says Complete, not "Completed by a
session".** The row already names the block; who did the keeping is
the day's business.

**A kept block carries a small tick after its name**, in the block's
own colour. It went in first inside the dot, which grew to 16px to hold
it, and was taken back out on sight: the tick belongs on the task, and
the dot stays the dot. Asserted on pixels in the tick's own box against
the sky beside the name, so a tick drawn in a colour that does not show
fails, and read defensively so a build with no tick fails by name rather
than crashing the file.

### There is no day off

Out on request: the *Off this day* toggle in the editor, the struck row
that said Off where its time went, and every read of the record behind
it. **The whole feature, not just the button**: with the toggle gone a
block already marked off would have stayed struck, with its dot hidden,
and no way left on screen to take it back. `cad.off.v1` is not swept,
on the goals' precedent, and the backup no longer carries it because
the backup is built from `K`. Asserted as the toggle and the word being
absent, proved by putting the words back and watching it fail.

### The check asks before it completes

Asked for in one line. The white check is the largest control on the day
and sits where a thumb rests, so a press on the way to something else
finished a block you were still in. It opens *Complete Deep work?* with
**Not yet** and **Complete**; the Undo on the toast stays, because a
confirm is not a way back. The block and the day are taken at the press,
so a clock turning over while the sheet is up cannot change which block
the answer is about. Only the foot check asks: a row's own dot is small,
aimed and already the correction path.

**A SHEET OPENED RIGHT AFTER A CLOSE WAS BEING PUT AWAY.** `cdClose`
hides the sheet on a 240ms timer, and confirming a training block closes
the confirm and opens *What did you train?* in the same tick, so the
timer then hid the new sheet. `cdSheet` clears it now. Both halves are
bite-proved: skipping the ask fails the ask checks, and dropping the
clear fails the training check.

**AND THE ASK DREW TWO LINES OVER NOTHING.** Its body is only the
foot, so the head's own hairline and the foot's top rule sat 22px apart
with nothing between them: the reported *what are those lines*. A foot
that is the whole body is `is-only`, with no margin and no rule. And the
two answers were already the same 168x50 box. Not yet read as the smaller
one because a hairline outline beside a solid fill looks smaller at an
identical size, so it is a quiet fill (`soft`) now. Both are asserted:
the box and the fill, because the width alone was never what was wrong.

**A TRAINING BLOCK IS ANSWERED WITH *Completed · log session*.** The
press does two things there — it keeps the block and opens *What did
you train?* — so the button says both, and nothing about the sheet that
follows is a surprise. Every other block still reads *Complete*. It fits
one line at 320, and the pair stays one box. Both labels are asserted,
and the bite proof is putting *Complete* back on the gym.

### The day sheet's caption sits between its rules

Reported off a screenshot: *0 of 0 completed* hugged the head's hairline
with the next rule far below it. It carried a bottom margin and no top
one. It is equal padding and no margin now, so whatever follows starts
as far below the words as the head ends above them: a row's own
hairline, or the foot's rule on an empty day. **An empty day drew an
empty list**, whose collapsed margin pushed the foot further down; the
list is only built when it has rows, and a foot straight after the
caption drops its own margin. Measured off the words' text box against
both rules, on a full day and an empty one, and bite-proved by putting
the old margin back.

### The whole week clears in one press

Settings carries **Clear all blocks**, because starting the template over
was one delete per block. It asks first, saying how many go, and then
offers Undo on the toast: every block on every day goes at once, and a
mis-press there is the week. **The record is left alone**: a tick is a
fact about a day that happened, not about the template. An emptied week
is stored as `[]` and stays empty across a reload, because the starter
week is only seeded when nothing is stored at all; asserted, since
seeding on an empty list would undo the clear on the next open. With
nothing to clear the control is disabled.

**The check presses the control through the DOM after Undo**, because a
broken Undo leaves it disabled and a Playwright click on a disabled
button hangs the file rather than failing the assertion that names why.

### Goals are gone

Out on request: the section on the habits screen, its sheet, the three
shapes, `cdGoalClean`, `cdPaintGoals`, `cdHabById`, the `.cd-gr` and
`.cd-gbar` rules and `--gold`, which had nothing left to dress. A dated
task was the one thing besides an important note that held the months
ahead open on the calendar; that went with it.

**`cad.goal.v1` IS NOT SWEPT**, on `schedule/`'s objectives precedent:
a main task is a sentence somebody wrote, and deleting those is not a
tidy-up. It sits on the phone, read by nothing, and the backup no longer
carries it because the backup is built from `K`. Asserted in both
directions: the planted list is byte-for-byte what it was after a load,
and the habits screen has no section, no door and not the word, since an
emptied list still draws its heading.

### The site is the app, photographed

`cadence/about/` is one static page in the app's own sky and type, and
every picture on it is the real app at 390x844 over an invented week —
this repo is public, so nothing real can be a screenshot. It claims only
what the app does: no account, nothing leaves the browser, a backup you
can paste back. **It does not say offline**, because there is no service
worker behind that word. The images are eager rather than lazy: a
full-page capture of a lazy page is a column of blank phones.

### A note opens into a page

Asked for off a screenshot of Apple Notes: press a note and it opens,
with headings, sub-headings, colour highlights and pictures. The list
stays a line to a day; the page is the whole note.

**A NOTE IS A LIST OF BLOCKS.** Title, heading, subhead, body, quote or
picture, and a text block is a list of runs, `[words, colour]`, so a
colour can sit on three words rather than on the whole line. `t` is
worked out from the blocks on every write, for the list and the day
sheet, so it cannot drift from them. A note from before is its `t`, a
body line a line, and a damaged block costs itself and never the note.

**ONE SURFACE OF WORDS, NOT A FIELD A LINE.** It is `contenteditable`,
which `schedule/` refused. The difference is that nothing structural is
left to the browser. Return, a Backspace that joins lines, a forward
delete, a cut across lines, a paste, a style and a colour all go
through the block list and are drawn again. Typing inside one line is
the browser's, which is what keeps a keyboard's composing and
correcting working. Anything the browser leaves that the record has no
word for (a styled span from a join, a nested div) is read as its words
and the page is redrawn.

**THAT REDRAW IS THE REAL GUARD, AND THE BITE PROOF SAID SO.** Taking
out the Backspace handler alone failed nothing: a native join in
Chromium normalises into the same record. With the redraw also gone,
Chromium leaves a span behind and the check names it.

**A caret colours its whole line; a selection colours what it holds.**
The same colour again takes it off. A highlight is the colour on the
words and a wash behind them, never the wash alone. A quote is the grey
bar that groups lines under a heading, as in the screenshot; Return
continues it and an empty one ends it.

**PICTURES ARE IN INDEXEDDB (`cad.pic`), NEVER LOCALSTORAGE**, fitted to
1280 on the long edge rather than cropped, and the line keeps the
aspect so the box is reserved before the blob arrives. A key no note
names is swept at boot and when a note closes. Pictures are not in the
backup, which copies localStorage alone: known, and not solved here.

**The page is built and removed, never hidden**, the lesson this repo
has paid for nine times. An emptied note goes when you leave it, and
Delete asks.

**`blob:` is not off origin.** The request filter counted the page's own
object URLs as leaving. A blob URL cannot leave the browser, so it is
excluded beside `data:`.

**AN OPEN NOTE WEARS THE SKY.** It was a flat `--bg`, so opening a
note dropped you off the app's own picture onto a different ground.
The page is viewport-sized and a scroller's background does not scroll
with its content, so `var(--sky)` there lands exactly where body draws
it; the sticky head is a slice of the same sky sized to the viewport
and pinned to its own top edge, so rows pass under the picture rather
than under a band of colour. **And the highlight had to be solved again
for it**: the hue at full strength over a 20% wash of itself measured
3.8:1 at the sky's lightest stop, so the words take a quarter of the ink
and the wash is 16%. Asserted as the same gradient as body and as the
foot of the page lighter than just under the head, which a flat ground
can never be.

### The sweep, and what it found

Asked for as *make sure nothing is clipping or leaking out of its
areas*. The probe drove every screen and sheet at 390x844, 375x667,
360x740, 320x568 and 430x932: the day, a Monday, a Sunday, the habits,
a history, the month, a day sheet, the notes, a note page, the add
sheet typed and untyped, the goal forms, the dial, the training
picker, settings, a toast, the empty first open and the site. Every
state was also shot and read at 1:1 on contact sheets, because two of
the faults below were in no measurement.

**What it measured**: the page or an element running off the side,
text cut by an ancestor that clips it, a scroller the finger has to
move sideways, one control drawn over another, a word run into the
next, and a line of type printed on the line above it.

**Fixed, and each one was real on the phone:**

- **A place was being CUT IN THE DATA.** `cdClean` capped it at 40
  while the field took more, so the rest was thrown away on save and
  nothing on screen looked clipped. The field caps and the repair caps
  agree now: 60 for a name, 80 for a place.
- **The seven day chips ran out of the sheet at 360.** A grid of seven
  `minmax(0, 1fr)` columns, each chip at most 44 and allowed to shrink.
- **`1fr` is `minmax(auto, 1fr)`**, so the top bar, the month head,
  the day letters, the month grid and the note's style row each let
  their widest child grow its track. All `minmax(0, 1fr)`.
- **At 320 the four tab words did not go across**, and the month name
  pushed its next arrow off the side. A small-phone block tightens
  both.
- **A word with no spaces ran straight out of its box.** `body` breaks
  long words, and the big figure breaks anywhere.
- **"7of 30 days"**: `.cd-figs` had no CSS at all, so three figures and
  their captions ran together as one line of text.
- **The note page's date was the browser's `mm/dd/yyyy` field**, cut at
  the header's edge. It reads as the day it is now, with the real date
  field laid transparent over it.
- **The day sheet's note leaked past the sheet.** It is the list's own
  preview now, as a button that opens the note.
- **The toast wrapped at half the screen.** A fixed box at `left: 50%`
  shrinks to fit the room from its left edge to the screen's right,
  which is half the phone. `width: max-content`.
- **Mono captions at `line-height: 1` printed their second line on the
  first** when they wrapped at 320. So did a foot button's label.
- **The length ladder wrapped 4, 3 and a lone 120m.** A four-column
  grid: two even rows at every width.
- **A sticky head and foot cut the rows passing under them with no
  edge**, which reads as clipped. A hairline on each.

**Held in `tests/cadence.js` at 320, each proved by breaking it**:
nothing runs off the side on any tab, the month's cells fit the grid,
a wrapped caption keeps its leading, the day chips fit the sheet, the
toast is one line, the ladder is two rows of four, and a foot button
keeps its leading.

**Two of the fixes bite on nothing, said rather than hidden.** Taking
the month grid back to `1fr`, or the dot row back to `nowrap`, fails no
check on the fixture: the dots are flex items that shrink before they
overflow, and nothing in a cell has a min-content wider than its
track. Both stay as defence, and the check that guards the claim —
seven cells inside the grid — bites the moment a cell grows.

**The wrap check has to count LINES, not rects.** A small unit beside
a large figure is a second rect on the same line, and the first cut
reported 179 faults, none real. Rects clustered at half the font size
are lines; two lines closer than 1.08em are type printed on type.
Display type at 30px and over sets its own leading and is skipped.

### The check finishes the block, and the toast was only half padded

Reported off the phone with two screenshots: the check on a running
block lit up and nothing else moved — *33m left* stood under a block
you had just said you were done with — and *Saved Trading* ran into
the right-hand end of its own pill.

**A KEPT BLOCK NEVER HOLDS THE MIDDLE.** You press the check because
you are done, and finishing early is still finishing. `cdHeroOf`
chooses the running and the next block from the ones you have NOT
kept, so the screen moves on to what is next and the kept one goes
back into the list, where its own dot unticks it. The check therefore
never draws a kept state, and its lit rule went rather than cascading
at nothing.

**AND IT SAYS SO, WITH AN UNDO.** A press that moves the screen is a
press you cannot take back from where you are looking, so *Completed
Deep work* comes up with a way back that puts it in the middle again.
A training block gets the sheet asking what it was instead, because
that sheet is the answer to the press.

**THE TOAST'S PADDING WAS WRITTEN FOR A TOAST WHOSE RIGHT END IS A
BUTTON.** 18px on the left and 4 on the right is right beside Undo and
wrong without it. `is-bare` gives the words the same room both sides.
Asserted as the two insets being equal, measured off the text range.

**The probe learned the shape.** `PILL-PAD` looks for any rounded,
painted pill whose words sit within 6px of one edge and more than 8px
off the other. It found one more: the keyboard-only history button
drew its dots against the left of its own circle while focused.

### The sky follows the clock

Asked for as *when it's dark the app goes dark with it*, a day look by
day and at night a dark blue at the bottom with stars. The sky was one
fixed gradient, a slate night at every hour.

**FOUR PHASES AND THE HOUR BETWEEN THEM.** Night, dawn, day and dusk, each
six stops top to foot, and `cdSky` interpolates the two either side of
the time on the half-minute pass the clock already runs. A change takes
an hour and a half, so at thirty-second steps it is never seen to move.
`data-sky` on the root names the nearer phase, which is what the tests
read and what gates the twinkle.

**NO LOCATION, SO AN ORDINARY SUN.** Up by half seven, down by half
eight, by the phone's own hours. Working out a real sunrise needs to know
where you are, and a sky is not a reason for this app to ask.

**THE SKY MOVES IN HUE, NEVER IN HOW MUCH LIGHT IT GIVES THE WORDS.**
The ink is white on every screen and stays white. So "day" cannot be a
bright sky: every stop of every phase is held to no lighter than the
fixed sky's stop at the same height, where a quiet label cleared 4.9:1 at
the foot. Day is a clear saturated blue, the lightest at the TOP because
a day sky is; night is near-black running down to a deep navy. The blue
is cheap: it carries almost no luminance, so a sky can be much bluer at
the same depth. A true light face, dark words on a pale sky, is a second
set of every token and every hue measured again, and is not this.

**AND THE GLOW HAD TO COME DOWN FOR IT.** The lift behind the block you
are in went in brighter by day and the suite caught two words under 4.5
at the middle of the screen, a date on the month at 4.45 and a category
word at 4.33. Only the glow moved.

**THE STARS ARE ONE LAYER, FADED, NEVER BUILT AND REMOVED.** Ninety of
them from a fixed seed, so the same sky every night. They sit in the top
half only, and under two pixels across where the smallest dot the app
draws is five, because a star beside the week's row must never read as
one more day. Percentages, not a stretched viewBox, or every star is an
ellipse the shape of the phone. A few twinkle and only at night: an
animation on a layer at zero opacity is a compositor pass for nothing.
Reduced motion keeps them and stops the twinkle.

**THE MISSED-DOT CHECK WAS READING THE SKY, NOT THE DOT.** It asked what
the dot adds to each channel and wanted the three about equal. A white at
40% adds 40% of the ROOM each channel has left, so over a saturated blue
it adds much more to red than to blue and a correct grey read as red. It
reads coverage now, the addition over the room, which is equal on any
sky for a neutral and uneven for a hue.

### "In an hour" is a time

Reported off the add sheet: *Backtest charts in an hour* came back
*Still needs what time*, with *Backtest charts in hour* by hand. The
"in" pattern took digits only, so "an" fell through to the name strip,
which ate the article and left the stranded "in". It reads `an`, `a`
and `half an` now, the way "for" already did, and strikes the whole
phrase, and a number run into its unit ("in 1hr", "in 45mins") reads
the same. Counted from now, today when no day is said, a moment unless a
length is stated, and refused past midnight rather than clamped.

**The clock is read BEFORE "in" and "now".** It was read after, only
when nothing had set a start, so "read in an hour at 3pm" landed an
hour out and dropped the correction. Somebody who says both is
correcting themselves, and the digits are the correction.

### Underline is a third mark on a run

A run is `[words, highlight]`, and an underlined one carries a third
element, `1` — absent rather than `0` when off, so every note written
before this reads back byte for byte. Inside the editor each character
carries one code: the highlight's letter, then `u` when underlined. No
highlight letter is a `u`, so the two never collide, and a run break is
simply a change of code.

**It reaches the way a colour does** — a caret takes the line, a
selection takes what it holds, a second press takes it off — **and it
keeps the colour it lands on**, in both directions: a highlight pressed
over underlined words leaves the underline, and the reverse. Drawn as
`<u>` inside the `<mark>`, and the read-back accepts either nesting,
since a browser's own join is free to swap them.

**The pressed state reads the FIRST character of a selection**, not the
one before it. That rule is right for a caret, where the character
before is what typing continues; on a selection it read the space in
front of the words and said the underline was off while it was on.

**Eight across the tool row is 352px against a 346px column at 390**,
so the row reaches 4px into each gutter. The marks are 22px drawn
inside 44px boxes, so nothing drawn comes near the edge, and every
control keeps its 44. Narrower than that the boxes give ground rather
than running off the side.

### A thought a day, in the middle

One card a day on the first open, the same all day and new tomorrow:
thirty-six of them, alternating between a question to sit with (*what
would your higher self do today?*) and advice for anchoring a morning
(*do the hardest thing first, before the day gets a vote*). Which one is
WORKED OUT from the date — the day number since 1 January 2026 walks the
list in order — so nothing is stored but whether today's has been seen,
and no two days in a row share one.

**IT WENT IN AS A SHEET WITH A TEXT BOX AND CAME BACK THE SAME DAY.**
*I don't want there to be a text box, just something that you see — and
not from the bottom, in the middle.* A sheet from the foot is this app's
surface for something you pulled up to work in; this arrived on its own
and asks for a moment, so it is a card in the middle of a scrim, the
double-tap card's own conclusion in `schedule/`. The answer field, its
day-sheet read-back and the stored `a` went with it.

**BUILT AND REMOVED, NEVER HIDDEN**, for the reason this repo keeps
paying for: a full-screen surface put away with `hidden` goes on taking
presses. Got it, Escape and a press outside the card all remove the node,
asserted as the node being GONE. Settings shows today's again.

**SEEN THE MOMENT IT IS SHOWN**, so closing it is the whole answer and it
never comes back that day. Every other section of the suite marks today
seen, only when the key is ABSENT, because a card over the app on every
fresh context is a surface every other check would press through.

**NOT FOCUSED ON ARRIVAL.** A programmatic focus on a page nobody has
touched draws the keyboard ring round Got it — seen in the first render
as a second outline round the only button on the card.

**Bite-proved**: placed at the foot (the middle check reads 278px off
centre), faded rather than removed (Got it, Escape and the outside press
all fail), one thought for every day, and never shown.

### The thought is put away by an arrow

Asked for in one line: not *Got it*, an arrow. A word on the only
button reads as a REPLY to the card, and the card asks for nothing
back. A round soft fill with the arrow drawn in the ink, centred
under the words, named *Continue* for a screen reader. Asserted as no
text drawn, an `aria-label`, an svg and a 44px box, and proved by
putting the word back beside the arrow.

**Then smaller, on request**: the circle is drawn at 34 and the arrow
at 18, inside a 44px button. The drawing shrank and the target did
not, which is `.row-ed`'s own split.

### The thought is drawn on the sky, and the page's ground is its foot

Reported as not matching the rest of the app. It was a dark slab under
a black scrim, the one surface here that was neither the sky nor a
sheet, so it read as a dialog from another app. **The overlay is the
hour's own sky now**: the card has no ground of its own, the question
is 30px in Inter's light weight like the day's own name, and the arrow
is a hairline ring. It is never a white fill, because on the day screen
white means the one control that keeps a block.

**A black band showed at the foot of the screen.** `html` carried
`--bg`, the near-black at the TOP of the sky. Whatever the phone draws
below the body shows the html's colour, so that strip was black under
a navy foot. It is `--sky-foot` now, and `cdSky` moves it with the
hour's last stop. Asserted as the html's computed colour matching the
sky's own last stop. **This machine cannot draw the phone's bottom
strip**, so the check guards the colour and not the band itself. If
the band survives on the device, the next step is a probe there.

**AND A SHEET HAS A FOOT OF ITS OWN.** Taking the page's ground to the
sky's last stop fixed the band on the day and moved it: open any sheet
and the strip under it was the sky's blue below a near-black sheet, the
same band in another colour. While a sheet is up the foot of the screen
IS the sheet, so `cdSheet` puts `is-sheet` on the root and the html
takes `--sheet`; the class comes off with the close's own timer, so the
colour does not flip back while the sheet is still sliding away.
Asserted both ways, the sheet's colour while it is up and the sky's
foot once it has gone.

### The thought can be turned off

Asked for as an off and on. **A switch under Today's thought in
Settings, `Show each morning`**, on by default: off stops the card
arriving on the first open, and the button above it still shows
today's whenever you ask, because turning off the interruption is not
the same as never wanting the line. `cad.rfoff.v1` stores OFF and only
off: anything that is not exactly `true` reads as on, so a damaged key
keeps the thought rather than losing it, and the backup carries it
because the backup is built from `K`. Asserted in both directions
across a reload, and bite-proved by making the boot ignore it; the
first proof crashed on a thought covering the gear, so the check puts
a stray card away before the next press rather than timing out.

### A note's first line is its name, and the plus opens a page

Reported off the Notes list: the body under "Trade taken" read at nearly
the heading's own size. **The first line is the name, the way Notes draws
one** — 15px in weight — and the rest sits under it at 13px in `--dim`,
whichever kind of line the first one was, because a note that opens on a
body line still has a name and the list was drawing it as more body.

**THE PLUS ON NOTES OPENS A BLANK PAGE.** It used to scroll up and focus
the line composer, which made the one press that says *add* a second
door to a field already on screen. The composer stays for a sentence; a
note with headings and pictures wants the page from the start. It opens
on a Title with the caret in it and a quiet `Title` placeholder drawn by
`:has(> br:only-child)`, and `cdEdSave` keeps it only once it has words,
so a page left blank leaves nothing behind. The plus is named `New note`
there and `Add a block` everywhere else.

**AND 15 OVER 13 WAS NOT ENOUGH, reported the same day** as the
heading still looking like the body. Two pixels and a weight step is a
difference you can measure and not one you see at a glance on a phone.
The name is 18/700 now, five pixels over the body, and the check holds
the gap to four with the weight at 700, so the shipped 15/600 fails it.

Both bite-proved: the body back at 15px in the ink fails the size check,
and the plus back on the composer fails by name, not by timing the file
out — the first proof did time out, so the open is awaited with a short
timeout and the rest of the block skipped when it does not come.

### The composer is one line until you touch it

Reported off a screenshot of the composer: a two-line box over a row of
Important, a date and Add, standing on the screen before a word was
written. **A form at rest is chrome at rest.** It is one line now, a
44px pill reading *Write it down*, and the row comes out the moment a
caret or a press lands inside it.

**IT STAYS OPEN FOR ANYTHING YOU WOULD LOSE BY IT SHUTTING**: words,
Important pressed, or a date that is not today. Read after focus lands
rather than on blur, because a press on Important takes the focus off
the line on its way to the button, and a composer that shut on that
blur would swallow the press it was about to receive.

Asserted as four states, because each passes on another's bug: at rest
one line with no row, touched it opens, left empty it shuts, left with
words it stays. Bite-proved by drawing the row at rest and by taking
the shut away. The first run fell on this file's oldest test trap: a
`const opened` already declared four hundred lines down.

### A long name steps down instead of wrapping

Reported off a screenshot: *Putting room together* at 46px took two
lines and pushed the day down the screen. The middle's name is fitted
now — `cdHeroFit` measures it on one line against the hero's own
content width and steps down 2px at a time until it fits, floored at
28, which is still the largest type drawn. Past the floor it wraps to
two lines rather than being cut, because the name is the whole of what
the middle says.

**Measured against the PARENT, never the button.** The button is
shrink-to-fit, so its own box always fits its words and a scrollWidth
check on it can never fail. It runs on every paint of the hero and on
resize, and returns when the view is hidden, since a hidden pane
reports no width.

**And "cut" had to be asked of the words, not the box.** The first
check read `scrollHeight > clientHeight` and failed a name that fits:
at 1.05 leading the font's content area sits 2px taller than its line
box at any size, the full 46 included. The claim is that the words sit
inside the hero, so the check reads the text range against it.
Bite-proved by taking the fit loop out: the name comes back at 46 over
two lines.

**THEN IT WAS TOO SMALL, reported the same day.** Two faults, and the
bigger one was not the arithmetic. The fit ran on the first paint,
before the real face had loaded, so it measured the wider fallback and
settled a size or more under what Inter needed; nothing measured again
once the face arrived. It now re-fits on `document.fonts.ready`, which
is the one proved by breaking it: without it the name stops at 32.5
where 33 fits. The other half is the step: 2px at a time could leave a
name two pixels short of its room, so the size is solved from the
measured width and then settled to the half pixel both ways. Asserted
as the fit being SNUG — half a pixel more no longer fits on one line —
because "it fits" passes on a name drawn at the floor.

### From 960 up it is two columns

Asked for as a desktop version. A 560px phone column in the middle of a
1440px screen is a strip with two walls of sky beside it. So from 960
up, each screen puts its figure on the left and its list on the right,
and the figure stays where it is while the list scrolls past it.

**It is one app at two widths, not two apps.** The change is pure layout
in one media query. Nothing is drawn differently, no screen gains a
control, and the phone is asserted untouched. 960 is a width, not a
device class: a tablet on its side is as wide as a laptop and wants the
same thing.

**The check sits at a quarter of the section, and that is arithmetic.**
The two columns are equal, and the pane's padding is half the gap. That
puts the left column's middle at exactly 25% of the section. Hanging the
check off the middle of the screen would put it on the list.

**The sticky figure's `top` equals its own margin.** Set to 0, it slid
up 108px before it stuck, which is a figure that moves once and then
stops. The check scrolls the list and holds the figure to the pixel.

**Notes gives up the stickiness.** A sticky box is held inside its own
grid area, so the figure and the composer could only stick separately.
A composer drifting loose from the figure it belongs to reads as a
fault.

**The month keeps one column.** It is one picture, not a figure and a
list, so it gains room instead: 860px and taller cells.

**A sheet is a dialog in the middle.** A sheet rising from the foot of
a 900px screen is a long reach for a pointer, and its grab bar goes,
because nothing here is dragged.

Bite-proved by moving the breakpoint out of reach: seven checks fail.

### Sync is a code, and the server holds what it cannot read

Asked for as a login, so the phone and the desktop stop being two
records typed in twice. Three shapes were put to the person who owns
the app: email and password, a one-off transfer with no server, and a
sync code with the record sealed on the device. The code was chosen.

**THERE IS NO ACCOUNT.** A sixteen-character code is shown once, and
PBKDF2 over it (150,000 rounds) gives three things: an AES-GCM key, a
vault id, and a write token. The id and the token go to the worker.
**The key never leaves the device**, so the worker stores ciphertext it
has no way to open, and the token only as its SHA-256. Nothing is
emailed, reset or recovered. Losing the code loses the synced copy,
never the record on either device, and the turn-on sheet says so in
full, once, because it is the moment something first leaves the phone.

**THIS REVERSES "NOTHING LEAVES THE BROWSER" FOR CADENCE, and only when
you turn it on.** With sync off there is no request. That is asserted,
and the worker cannot read what arrives when it is on. The shape of the
promise changed from "never leaves" to "never leaves readable". The
tests decrypt the vault with the code alone, which proves nothing else
is needed.

**WHAT GOES IS THE BACKUP**: every key `K` names, the same object
`Copy a backup` already produces. Pictures in notes live in IndexedDB,
which the backup has never carried, so they stay on each device.

**A write names the revision it was built on**, and a 409 means the
other device moved first. The two records are then MERGED, never one
thrown away: maps are unioned two levels deep, lists of things with ids
are unioned by id, and this device wins a clash. The cost is that a
delete made on the other device in the same minute comes back, which is
the right way round for a record. KV is eventually consistent, so this
is a guard rather than a lock, and for one person on two devices that
is the right size.

**A remote change is applied by reloading, and only on an idle
screen.** S is read once at boot, so writing the keys and reloading is
the one path that cannot leave memory and the store disagreeing. It
waits while a sheet, a note, the thought card or a field is open,
because a thing you are halfway through must never be pulled out from
under you. Writes that came FROM the vault are not marked dirty, or
every pull would echo straight back as a push.

**Pulled on open, on coming back to the front, and once a minute while
looked at; pushed 2.5 seconds after the last write.** Never on a
render. `cdWrite` is the one door every save goes through, so it is the
one place that marks the record dirty.

**The tests run the real worker file in the test process** and answer
both browser contexts' requests with it, so the round trip is the
shipped client against the shipped server. A phone creates, a desktop
joins, each writes, both write at once and are merged, a wrong code is
refused, and deleting the synced copy lets the other device go.
Bite-proved three ways: plaintext sent instead of ciphertext fails the
two sealed-copy checks by name, a merge that keeps only the remote copy
fails the at-once check, and a worker that skips the token check fails
two writes that must be refused.

**THE CIPHERTEXT CHECK READS THROUGH THE BASE64.** Base64 of plain JSON
hides a block name from a string search exactly as well as encryption
does, so the first version of the check could not have failed. The
first bite proof also crashed the file instead of failing, because the
test's own decrypt threw. It returns null now, which fails the check
that asked.

**A 409 and a 404 are logged by Chromium as console errors**, with no
URL in the text. In the sync section, and only there, those two are
the protocol's own answers and are filtered out of "no page errors".

**The worker has to be redeployed** for any of this to work in
production. A Git-connected worker redeploys itself when `main` moves.
Until then sync says it cannot reach the server and changes nothing.

### And you can choose the code

Asked for straight after the code shipped. **A code you choose is a
password**, and there is no account behind it to tell two people
apart, so whoever types the same words opens the same vault. It is held
to twelve letters or numbers at least. `Use this code` stays disabled
below that, which states the rule without a caption. `Suggest one`
fills the field with sixteen random characters for anyone who would
rather not choose.

**READ AS ITS LETTERS AND NUMBERS ALONE, IN LOWER CASE.** "Rex and the
morning run" and "rex AND the morning-run" are one code, because a
phone keyboard capitalises and spaces as it likes, and a code that
fails on a capital is a code nobody can type twice. It is shown back
the way you typed it.

**AND A CODE SOMEBODY ALREADY HAS IS REFUSED.** Creating is a write on
base 0, so on a vault that exists the worker answers 409. Taking the
code would have handed this device somebody else's record. What the
refusal costs is that it confirms the code is in use. At twelve
characters and a deliberately slow derivation, that is the right side
of the trade.

### On a desktop the check is a pill under the block

Reported off a photo of the desktop: the check sat at the foot of the
left column, half a screen below the name it acts on, so it read as a
control for the page rather than for that block. It hangs 28px under
the figure now. `cdGoPlace` writes `top` off the figure's own foot,
because the figure is a different height with and without its bar and
its Then line, and a constant would float the pill or put it on the
words. It is a pill with the word Complete beside the tick, because a
pointer has room for a word and a lone glyph on a wide screen is a
control you hover to understand. **Desktop only**: the phone keeps its
round button at the thumb, with no word, and that is asserted as well.
Bite-proved by leaving `top` unwritten, which reads a 124px gap.

### Complete taps the phone

Asked for off a list of iPhone improvements. **iOS gives a web page no
vibration call**, so the tap comes from a side door: since iOS 18 a
checkbox carrying the `switch` attribute taps the phone when it flips,
and clicking its label flips it. One sits off screen and the confirm's
Complete clicks its label. Android has `navigator.vibrate` and takes
that instead. On an iPhone before iOS 18 the switch flips silently and
nothing else happens.

**ONLY ON COMPLETE.** Not on Not yet, and not on a row's own dot: a tap
on every press is noise, and this is the one press the screen exists
for. Both refusals are asserted, because a build that taps on
everything passes any check that only watches Complete.

**NOT `display: none`**, which takes it out of the page the tap comes
from; off screen, out of the tab order and `aria-hidden`, because it is
not a control. It has to fire inside the press itself, since both routes
only answer a real gesture.

**Chromium cannot feel it**, so the check records instead: a stand-in
`vibrate` for the Android path and the switch's own `change` events for
the iPhone one, with `vibrate` removed. That proves the right door is
knocked on, never that a phone buzzes. Bite-proved by moving the tap
onto Not yet and by taking the label click out.

### Reminders are sent sealed, at the minute

Asked for straight after the tap. **iOS lets a web page SHOW a
notification and never lets it SCHEDULE one**: there is no local timer
that survives the app being shut. So a reminder has to be sent by a
server at the minute, and the worker that holds the sync vault does it.

**IT IS HANDED THE LEAST THAT CAN WORK.** The times the next fourteen
days of blocks start, and for each a message the phone has already
sealed with its OWN push keys (RFC 8291, aes128gcm). The worker posts
the sealed bytes to Apple or Google and forgets them: it carries a
block's name without being able to read it, which is the vault's rule
for the vault's reason. What it cannot help knowing is WHEN, and the
turn-on sheet says exactly that, once, because that is the moment
something first leaves the phone for this.

**FOURTEEN DAYS, REFILLED ON OPEN.** A server holding the template
could remind you for ever, and would then be holding the template,
which is the half of the week this worker never sees. It is refilled
on boot, on coming back to the front, and two seconds after the week
changes; a fortnight away from the app is the one way it runs dry.

**THE SIGNING KEY IS MADE BY THE WORKER AND NEVER LEAVES KV.** Web push
needs a VAPID key the push services check the sender against, and this
repository is public. Rather than a secret somebody pastes into a
dashboard, the worker mints its own on first ask and hands out only the
public half. Its one race is two first asks at once minting two keys,
which costs a subscription made in that instant. Said rather than
locked against.

**THE ENDPOINT IS A PUSH SERVICE OR NOTHING.** A subscription is a URL
the phone supplies and the worker POSTs to later, so it is an SSRF the
moment it can be any URL. Apple, Google, Mozilla and Windows, by host,
over https, on no port. Asserted with a metadata address, an http one,
a lookalike host and a port, and proved by deleting the check.

**ONE KV READ A MINUTE.** The timer reads `push:ix`, the next-due time
per queue, and opens a queue only when it is due. That is 1,440 reads a
day of the free tier's 100,000. A reminder more than ten minutes late is
dropped rather than sent, so a phone that was off does not get an hour
of them at once. A 404 or 410 from the service deletes the queue,
because that is the only word the worker gets that a phone turned
reminders off without saying.

**THIS PHONE'S OWN, NEVER SYNCED.** `cad.push.v1` is not in K, so it is
in neither the backup nor the vault: a subscription is one device's
address, and copying it would send one phone's reminders into
another's queue. Asserted against K's own text.

**THE SERVICE WORKER ONLY ANSWERS PUSHES.** `cadence/sw.js` has no
fetch handler, because a service worker that intercepts requests is a
cache, and a cache is how `schedule/` ran yesterday's app. That is why
the About page still does not claim offline. Asserted on the file.

**ASKED INSIDE THE PRESS.** iOS answers a permission request only from a
real gesture, and anything awaited before it spends the gesture, so
`requestPermission` is the first thing Turn on does. On a phone that is
not running Cadence from the Home Screen there is no PushManager at
all, and the switch says to add it there rather than failing quietly.

**THE TEST IS THE PHONE'S OWN KEYS, MADE IN THE TEST.** Headless
Chromium has no push service, so `PushManager.subscribe` is faked at
the page with keys generated in the test process. The queue is then
decrypted there, the way the phone's browser would, and the worker's
timer is run at 12:30 to show what it posts opens to Lunch. The leak
check reads THROUGH the base64, the sync check's own lesson. Bite-
proved by sending plaintext (four checks fall), by dropping the
re-queue on a week change, by deleting the endpoint check and by
dropping the lateness rule.

**Chromium cannot show the notification**, so nothing here proves a
phone buzzes. It proves the right bytes reach the right door at the
right minute. **The worker has to be redeployed**, with its new minute
trigger, before any of it works.

### A task carries a glyph, and the dot stays the dot

Asked for in one line, with the condition that the dot is never
replaced. **The dot is the check and says WHETHER; the glyph says
WHAT**, and one mark cannot say both, so the row carries two: the dot
where it was, the glyph in its own 18px column between it and the name.
One glyph a kind, off the same keyword table that already decides the
block's colour, so nothing is set twice and a new word in the table
reaches the glyph the same day.

**Drawn in the dot's own thin line and the block's own colour**, so the
pair read as one row rather than two ornaments, and a missed block's
glyph goes to the same quiet grey its dot does. A block the table
cannot place gets a small square rather than a second circle, because a
circle beside the dot is two dots. Judged at 18px on the real list:
the first walk glyph was two footprints and read as "0 0" at that size,
so it is a trail.

**Its own column, so every name starts at the same x** whatever the
glyph is. Asserted as the dot being present beside it (a build that
drew the glyph instead of the dot passes every glyph check), the order
dot, glyph, name in layout, one glyph per kind and never two kinds
sharing one, the colour matching the dot's, and 3:1 on composited
pixels. Bite-proved twice: the glyph in `--hair` fails the colour and
the contrast, and the dot taken out fails the dot half and the four
older dot checks.

### And a switch takes them off

Asked for straight after. **Show task glyphs** under Your week in
Settings, on by default. `cad.glyphoff.v1` stores OFF and only off,
the thought's own rule, so a damaged key keeps the glyphs; it is in
`K`, so the backup and sync carry it. **The dot is not part of it**:
it is the check, and a row without it cannot be ticked.

**Off gives the column back.** Leaving the 18px column empty would put
every name after a gap for a mark that is not there, so the list takes
`no-g` and the names move to where they sat before glyphs existed.
Asserted as the name's x moving by the column and its gap, as every
dot surviving, and across a reload. Bite-proved by a switch that
stored off and went on drawing.

### Forty kinds, because a grey square is the table not knowing

Reported off a real day: half the rows drew the fallback square. The
table knew fourteen kinds and a week is made of more than that. It knows
forty-one now: backtesting is charts, a warm-up is its own flame, and
swim, bike, sport, pets, plants, water, podcasts, music, code, writing,
sunlight, email, calls, meetings, money, planning, cooking, shopping,
laundry, cleaning, a shower, meds, the doctor, people, a screen and a
game each have a glyph of their own.

**A BRAND IS NOT A KIND.** Kmart and *Putting room together* stay the
plain square, as asked: a guess drawn confidently is worse than the
square that says the table does not know.

**Order is still the mechanism.** Chart comes before run so *market
run* is not a jog, *coffee chat* is a meeting before it is a coffee,
email before calls so *Emails and calls* is one thing, cooking before
eating. Journal moved from calm to write, and Mind's habit reads write
and listen as well, so nothing that fed it stopped. Swim, bike, sport
and warm-up feed Train.

**Held from the source**: every kind the table can return has a glyph
and a colour, and no two glyphs are the same drawing, read off the file
so the forty-first kind is checked the day it is added. Thirty common
names are asserted by kind. Proved by breaking warm-up's phrase and by
giving shop the fallback's drawing.

**Then sixty.** Hikes, fishing, news, ideas, art, photos, filming
content, flights, the car, a baby's bottle, drinks out, bins, packing,
repairs, a haircut, self care, birthdays and tickets. Driving left the
commute's arrow for a car of its own and hiking left the walk for a
mountain; *watch* is the screen, so *watch a show* is not a gig.

**The walk is a figure in stride**, on request. The trail it replaced
was an S with a dot on it, which said path rather than walking.

### A block says how early it reminds you

Asked for off a list of what reminders now make possible. **Per
block**, because Wake at the minute and Gym fifteen minutes out are
both right: Off, At start, 5, 10, 15 or 30 minutes before, stored as
`r` on the block and written by `cdBlock` like every other field.

**A block with no `r` reads as at the start**, which is what every
block did before this, so nothing already on a phone changes. A
figure this build does not offer falls back to at the start rather
than to off: a reminder you set is one you meant to get.

**Early, the words change.** "Now" ten minutes before is a
notification that lies about the clock, so it reads *In 10 min · at
12:30*. The lead is in the queue's fingerprint, so changing it
re-queues like any other edit to the week.

**The choice is only drawn while reminders are on.** A control whose
effect you cannot see is worse than none; the figure stays on the
block either way. Asserted both ways, and proved by a queue that
ignored the lead and one that ignored Off.

### Reminders ask, carry the thought, and keep quiet

**A block that ends unticked asks** fifteen minutes on — *Did you do
it? · ended 12:00* — and a tap opens the app on that block's own
Complete sheet: a message to an app already open, a `#tick=` hash to a
cold one, spent the moment it is read. **The tick takes the question
back**, because the worker cannot read what it carries and so cannot
know you did the thing: ticking re-queues the fortnight without it,
which is why the day's log is in the queue's fingerprint. A tick made
with no signal leaves it standing, and a question about something done
costs one tap.

**The thought rides the day's first reminder** as a second line rather
than coming as its own notification in the same minute. It is worked
out from the date, so a fortnight of them is known today; a day whose
blocks all stay quiet gets it alone at eight.

**Quiet hours drop, never defer.** A reminder held until seven for a
block at six is a reminder for something already over. Across midnight
by default, 22:00 to 07:00.

**All three live on `cad.push.v1`**, this phone's own and never synced,
and undefined reads as on so a phone that turned reminders on earlier
gets them as they ship. Drawn only while reminders are on.

**The queue doubled, so the cap did.** A start and a question for
every block is two messages where there was one, and the worker's 200
would refuse a busy fortnight outright — every reminder gone rather
than the last few days. 400 on both sides, the list sorted soonest
first and cut there, so a week busier than the cap loses its tail.

### Hold a row and drag to move it

Held still for a moment it lifts; dragged, its start moves five minutes
every eight pixels with its length kept; let go and it saves with Undo.
**The row stays put and only its time changes**, because a row's place
in the list is its order, not its hour. **A move before the hold is a
scroll** and cancels it. Once lifted the page is held still by a
non-passive `touchmove`.

**No click is swallowed after a drop, and one was.** A lifted press
always ends by drawing the day again, so the row it started on is gone
before its click can arrive. Proved by taking the swallowing out and
watching the drop-back check still pass, then deleted as dead code.

### Putting a room together is furniture, and sixty-six kinds

Asked for straight after the brand rule, on the one phrase it had held
back. *Putting room together* stayed the square because nothing in it
was a word the table knew; it is a sofa now, and so is assembling,
flat pack, IKEA, a sofa, shelves and decorating. Kmart stayed the
square for one round, which the next section reverses.

**Assemble and IKEA left the wrench.** A spanner says something broke,
and a new desk did not. The furniture row sits directly before fix, so
*Fix the sink* is still a repair.

Five more with it: home (moving, an inspection, a renovation), trip (a
suitcase, listed after pack so *Pack for trip* is still packing), dance,
surf and beach. **Surf was a board and read as a leaf at 18px; beach was
an umbrella and read as a lamp.** Both were redrawn as the thing around
them, a wave curling over a line and an umbrella leant into sand, and
judged again at the size a row draws them.

### A shop is where you go, and that is a kind

Reversed on request: *Kmart and retail should come up as something
too.* The brand rule was that a name you go to is not a thing you do,
and it was wrong about the one kind of place whose name IS the errand:
nobody writes *Kmart* on their week for any reason but to go to Kmart.
So the Australian retailers are a bag (`shop`), and the supermarkets
are a CART (`grocery`) — a big shop and a quick trip to Myer are
different errands, and one glyph for both said neither.

**They are an early entry, ahead of `chart`**, because *farmers market*
and *weekend markets* would otherwise be trading. A bare `markets` is
left to `chart`, so *Check markets* is still charts. The generic
`shopping` stays where it was, below `coffee`, so *coffee shop* is still
a coffee.

**Four new glyphs for what is done here and had none**: a kettle BBQ, a
tent, a skier and a pram for daycare, kindy and the school run. The
tent went in with a triangular door inside a triangle and read as a
triforce at 18px; it is a flap now.

**And a hundred-odd words into the kinds that already existed**:
parkrun, footy, AFL, NRL, bushwalk, brekkie, Maccas, the bottle-o,
rego, the servo, Centrelink, myGov, Medicare, the chemist, uni, TAFE,
the tip, Bunnings (the wrench), the ferry and Opal, the zoo, pub trivia.

**`run` refuses what a run is not.** *School run*, *tip run*, *coffee
run*, *Kmart run* and a dozen like them are errands, so the pattern
carries a lookbehind for them rather than each kind being moved above
it. And *baby* gave up a bare `bottle`, which had sent *Bottle-o* to
feeding the baby.

**Dance, surf and ski feed Train now**, beside swim, cycle and sport:
each is a session you did, and leaving them out was a day of surfing
counting as a day off.

### Nine more, and three words moved to the kind they are

A bath (and a spa, a massage, a float), a tooth, a balloon for a
party, a yarn ball on needles for craft, a puzzle piece, a board with a
chart for a presentation, a hammock for a rest day, a ballot box, and a
star for a night outside. Eighty kinds now.

**Three words left a kind that had been standing in for them.**
Massage left stretch, the dentist left the cross, and a party left
people: each was the nearest thing when there was no glyph for it, and
a stand-in stops being right the moment the real one exists.

**Order decided four of them.** Party sits above baby so *baby shower*
is a party; teeth and bath sit above shower so *brush teeth* is not a
wash; the star sits above everything so *meteor shower* is the sky;
and *democracy sausage* is a vote rather than a BBQ.

**Craft went in as a ball of yarn with a strand off it and read as a
magnifying glass over a basketball; vote went in as a box with a slot
and read as a printer.** Both redrawn, both judged again at 18px.

### Pictures go with the backup and the sync, and it opens with no signal

The two gaps the notes above admitted to: *pictures are not in the
backup, which copies localStorage alone*, and *it does not say offline,
because there is no service worker behind that word.* Both closed.

**THE BACKUP CARRIES THEM AS DATA URLs UNDER `pic`**, only the ones a
note still names — the sweep's own rule for what is kept. Restoring
puts every picture back in IndexedDB BEFORE the keys go in, so a note
never loads naming a picture that is not there yet. A value that is not
an image is skipped rather than refusing the whole backup: the record is
in the keys and is the half you cannot rebuild.

**THE CLIPBOARD HAS TO BE WRITTEN INSIDE THE PRESS**, and reading the
pictures out of IndexedDB is a wait. iOS refuses `writeText` once the
gesture is spent, so a `ClipboardItem` is handed a PROMISE — written
inside the press and filled when the promise lands — with `writeText`
after the wait as the fallback and the field underneath as the last one.
The suite stubs both, because Chromium takes the first.

**SYNC SEALS EACH PICTURE ON ITS OWN, BESIDE THE RECORD, NOT IN IT.** In
the record a dozen photographs take the 2 MB vault past its cap, and
every pull once a minute would carry all of them. `/v1/vault/:id/p/:key`
holds one AES-GCM blob per picture, read by the vault's id and written
with its token — and never into a vault that does not exist, because the
token can only be checked against a vault's own hash. The vault keeps an
index of its pictures (`vpix:`), which is what lets deleting it take
every one with it and caps it at 400; KV's `list` is not used, so the
fake KV in both test files stays a Map.

**WHICH PICTURES THIS DEVICE HAS SENT IS ITS OWN LIST**, per vault,
`cad.picup.v1`, and never synced. After the record settles, a picture a
note names and this device has but has not sent goes up; one it names
and lacks comes down and fills the box already drawn for it; one this
device sent or fetched that no note names any more is taken off. **Only
what THIS device knows about is ever deleted**, so a picture another
device added and this one has not heard of yet is left alone.

**THE FETCH HANDLER IS NETWORK FIRST, AND THAT IS THE WHOLE DESIGN.**
`schedule/`'s document was cache first and every deploy landed one open
late. Here the network is always asked first and the cache is only what
answers when it cannot be reached — so with a signal this is exactly the
app with no service worker, and without one it is the last copy that
loaded. Same origin and GET only: a stale answer from the sync server is
a wrong answer. Filled on install as well, so the FIRST open with no
signal works, and matched with the query ignored, because a reminder
opens `./?from=push#tick=…`. Registered on every open now rather than
only when reminders are turned on, since it is what opens the app. The
About page says so, and says what sync sends.

**Asserted by behaviour, not by the file alone**: offline the app opens
on the day, cold from a reminder too; and with a signal a route serving
a different page is what loads — which fails the moment the worker
answers from its cache first.

### Two devices minted one id

Found by the picture check, not by looking for it. `cdId` was
`'b' + Date.now() + counter` — unique on ONE device, and sync made two.
On the suite's frozen clock both counters start at nought, so the note
written at the desk and the one written on the phone came out with one
id; the merge kept both, and editing one wrote over the other, which
deleted *Phone second* from the record with nothing thrown. Off the
test clock it needs one millisecond and one counter to coincide, which
is rare and is not never. Four random characters on the end. Asserted as
every note id after the merge being distinct, and proved by taking the
suffix off.

**The existing merge check passed through it** because it read the
record the instant the merge landed, when both notes were still there
under their one id. The loss only happened on the NEXT edit — a check
that stops at the moment something looks right has not seen what it
does next.

**And a poll that reads a page mid-reload throws.** The other device
reloads to apply what it pulled, so `evaluate` inside an `until` lost
its context and took the file down — reported as a crash rather than a
failing check. It returns 0 now, and the steps after a picture that
never went up fail by name instead of waiting out every step on an
undefined key.

### A morning routine is its own kind, and so is the evening one

*Morning routine* drew the plain square: nothing in it was a word the
table knew, and "routine" alone is too generic to claim — *skincare
routine* is a wash and stays one. So the table claims the PHRASE, not
the word: a morning routine, an AM routine, a morning ritual or
checklist is a small sun over a list, and an evening, night, bedtime or
PM routine is the same list under a crescent. **Two kinds rather than
one**, because a sun on a routine you do at ten at night is the glyph
being confidently wrong.

**First in the table**, above wake, so *wake up routine* is the routine
rather than the alarm. Judged at 18px beside wake, sleep and plan: the
sun is small enough not to read as the day's own `sun`, and the list is
what tells both apart from the sunrise and the moon they borrow from.

### A habit can be logged on a day you forgot

Asked for as *allow me to edit previous day habits, as I did forget to
log.* The habits screen logged today and only today, so a missed
evening was a missed day for good.

**THE CAPTION THE SCREEN ALREADY HAD STEPS BACK.** *Today* sits between
two arrows now and walks back through the fortnight the rows already
draw. A press on a row logs THAT day, the figure and the dots at the top
count it, and its mark in the fortnight gets a ring. Nothing else on
the screen is new.

**A FORTNIGHT, WHICH IS WHAT THE SCREEN SHOWS.** The two-day window
that bounds a block's tick is about the schedule's own record. A habit
you forgot to log a week ago is still a habit you kept, and the
fortnight of dots under each name is the range you can see is missing.
Further back than you can see is further back than you can check.

**NOT STORED, AND ARRIVING IS TODAY.** Which day the screen is on is a
position on a screen you are looking at. If it came back as yesterday,
this morning's tick would land on the wrong day with nothing to say
so. It is also clamped on every read, so a screen left open past
midnight follows the clock.

Asserted both ways: the tick lands on yesterday AND today is left
alone, because a build that logged today whatever the caption said
passes any check that only reads the caption. Bite-proved by pointing
the press back at the real today.

### Cardio is its own kind

*Cardio* drew the square. It is not a run: a treadmill, a rower, a
stair climber and zone 2 are the machine half of a gym session. So it
is its own kind, drawn as a pulse line so it cannot be mistaken for the
heart glyph self care already has. It sits above `run` and `surf`,
because *rowing machine* is not a boat. It feeds Train and asks what
you trained, like a gym block does.

### Chest, back and shoulders, and the length is worked out

Weights carries Chest, Back, Shoulders and Arms as sessions of their own,
beside Push, Pull and Legs: a split is what somebody actually trains,
and filing a chest day under Push says a different thing.

**THE LENGTH IS PRE-SET FROM THE BLOCK, NOT ASKED FROM NOTHING.**
Completed while it runs, or up to half an hour past its end, it is the
time since the block started, to five minutes; completed later, or on
a day behind you, it is the block's own length, because twelve hours
since a 6:30 gym is not a session. A stored length wins, and a press
still changes it. **Spliced over the nearest rung rather than added**,
so the ladder stays two rows of four and the figure it pre-selects is
always one you can see pressed. Asserted at 07:40 on a 07:30 gym (10)
and at 10:20 on one that ended at 08:30 (60); proved by dropping the
default, which fails both and the filed-session check.

### A habit's figure can be typed

Asked for with the condition that nothing looks different. The number
sheet's big figure IS the field now: a `contenteditable` span inside
`.cd-num`, `inputmode="decimal"`, with no box, no ring and no ground, so
the sheet draws exactly what it did and a press on the figure brings the
keyboard up. The dial and its marks are untouched beside it.

**The whole figure is selected on arrival**, on focus and again on the
press that focused it, because the press ends after the focus and would
otherwise drop a caret into the middle of the old number. Enter saves.

**A typed figure is kept as typed.** The dial snaps to its own step, so
1.8 L shows the thumb at 1.75 and saves 1.8; and a figure past the
track's end takes the track with it rather than being cut back to it.

Asserted as the figure being the field with the same font and no box,
typing replacing it, an off-step figure saved exactly, the track
following, and Clear taking it off again. Bite-proved by making the
figure not editable and by leaving the track where it was. **A build
where Enter does nothing leaves the sheet over the next row**, which
hung the file rather than failing it, so the check puts a stray sheet
away before it presses on.

### Every tick says its streak the same way

Reported off a screenshot: Mind read *2-day streak* and Train read
*Complete*. Train was kept by a session, and the line gave the word
instead of the streak whenever something other than a press kept it.
One rule for every tick now: a streak once the run passes a day,
otherwise Complete or Not yet. Who kept it was never what the line was
for. Asserted off each row's own fortnight of dots rather than a typed
figure, and bite-proved by putting the keeper's branch back.

### A shift is never asked whether it happened

Reported in one line: a shift is fixed every time it goes on the week,
so *Did you do it?* after it is a question with one answer. It still
gets its start reminder and never the follow-up.

**BY NAME, NOT BY KIND.** The keyword table puts Deep work in the same
`work` kind as a shift, and Deep work is exactly the block you can skip,
so skipping the kind would take away the one question worth asking.
`cdIsShift` reads a name that says shift anywhere, or one that starts
with work or job, but not work out. Asserted on one queue: the shift
has its start and no question, and Deep work still asks. Proved by
breaking the name match and watching the check fail.

### The plan is a week you block out, and only on a desktop

Asked for off a screenshot of a gold-on-black week grid: a timeblock
calendar that works like Google Calendar, in this app's own look, with
trading and data collection and live trading in place of the reference's
sales and client work, and starting empty.

**ITS OWN RECORD, `cad.plan.v1`, AND IT STARTS EMPTY.** The Day screen's
week is what you tick; this is the week you are designing, and seeding
it from the other would hand you a grid somebody else already filled.
It is in `K`, so backup and sync carry it, and the Day screen's week is
asserted untouched by it.

**A BLOCK IS ONE DAY, NOT A LIST OF DAYS.** Something you drag between
columns has to be a single object; a new block may be dropped on several
days at once and lands as one block each, so they can be moved apart.

**THE CALENDAR'S GESTURES.** Drag down an empty column to make a block
for exactly that span, press an empty slot for an hour, drag a block to
move it to another time or day at the same length, drag its foot to
change only the end, press it to name it and pick its kind. A quarter
hour grain, overlapping blocks side by side in lanes, a line at the
clock on today's column, and it opens scrolled to five in the morning.
Moves, resizes and deletes each come with Undo. Driven with the real
mouse in the suite, because the claim is how it feels.

**EIGHT KINDS, IN THE APP'S OWN HUES**: Calibration + planning, Train,
Growth block, Trading + data, Frequency raiser, Live trading, Meals and
Life. A block is a tinted wash with the hue down its left edge, the
same material as the rest of the app rather than the reference's gold.

**DESKTOP ONLY, BY WIDTH.** Seven columns at 390px are 45px each, so the
tab and the screen exist from 960 up. A phone left on it lands on the
day, and two older checks that counted every tab in the markup now
count the drawn ones.

**AND IT FOUND A RACE IN THE TYPED FIGURE.** The number sheet re-selects
its figure a tick after the press that focused it, and a key typed in
that tick was selected and replaced: `1.8` came out `.8`. A keystroke
cancels the re-select now.

### A plan block is a card and a dot

Reported as not liked, and chosen off a sheet of eight rendered over a
real week at 1440x900: a mix of the card-with-a-dot and the light type.
The tinted slab with a coloured left edge made a full week a wall of
eight colours, and spaced capitals on every name read as a spreadsheet.

**The card is one grey for every kind and the kind is a 6px dot** before
the name, so colour says WHICH in the smallest mark that can. The name
is 14px light Inter in sentence case; what it is and when sit under it
in small mono lifted 70% toward the kind's colour, so the dot and the
line under it read as one mark. The legend's squares went to the same
dot. **Life is `--faint`**, the weakest of the eight, so the check
plants one and reads every word on every block at 4.5:1 on composited
pixels. Bite-proved by drawing the dot in the ink and the time in the
bare hue: both checks fall.

### Sleep is a clock

Reported off the sheet reading **6.75 H** over chips reading 6 7 8 9:
a decimal hour is a figure nobody says. It reads **6h 45m** now, on
the sheet, its marks (6h to 9h), the row, the history and the day
sheet. **The record stays hours**, so the dial, the 15-minute grain,
the seven-day average and every sum are untouched; only the words
change. They carry their own units, so the `h` label beside them is
empty and `:empty` puts it away rather than leaving its margin to push
the figure off centre.

**Typed as a clock too.** Focus shows `6:45`, and `7:20`, `7h20`,
`45m` and a bare `6.75` all read; the field asks for a text keyboard
on hours, because the decimal one has no colon. Asserted as the marks,
the figure, a typed `7:20` saved as 7.33 and the row reading `7h 20m`,
then cleared, since later checks count today's kept habits. Bite-
proved by putting the decimal back: three fail by name, not by a hang
— the first proof hung on a chip pressed by its words, so it is
pressed by position.

### Cardio is not asked what you trained

Reported off the editor: *Log what you trained* on a Cardio block. The
sheet it opens is lifts, runs and recovery, and a treadmill session
has no answer on it, so the question had one honest reply and it was
not on the list. Cardio left `TRAINING`, which is the one set every
door reads: the tick, the confirm's label, the editor's link and the
Train tile's choice of block. **It still keeps the Train habit**,
because that comes through the habit's own `from`, which is a
different question from what the sheet can file. This reverses the
line under *Cardio is its own kind* that said it asks. Asserted as a
tick that raises no sheet, a tick that is still kept, and an editor
with no link; proved by putting cardio back, which fails the first
and the third by name.


### A day in a habit's record opens

Asked for off a screenshot of Train's fourteen days. **Every row is a
disclosure, on every habit**: a button with `aria-expanded` and
`aria-controls`, shut by default, the chevron turning 180° when open,
and the detail underneath rather than in a second sheet — the fortnight
is the thing being read, and a sheet over it hides the other thirteen.

**What it says is that day's own record**: for Train the session, how
hard and how long, and which training block was kept; for a tick every
block that feeds it that day, kept or not, and whether you ticked it
yourself; for a number the figure logged. And one change, the one the
habits screen already allows on that day: *Change the session* or *Log
a session*, *Change* or *Log it*, *Mark done* or *Take it off*. A tick
kept by a block offers nothing, because untick it on the day is the
only honest route. The tick toggle and Train's door became
`cdHabToggle` and `cdTrainAt`, shared with the row, so the two cannot
disagree.

Asserted on Steps, Train and Mind: fourteen shut 44px rows, a press
that opens with the right figure and a second that shuts it, Train's
two sessions read on the days they were filed, and *Mark done* landing
on that day rather than today. Bite-proved by a panel that never opens
and by the detail reading today: six fall. The action is pressed
through the DOM, because the first proof hung on a hidden button.


### Water adds by the bottle

Asked for in one line: the two bottles actually carried are 600 ml and
1.5 L, so those are the two bumps on the water sheet, where 0.25 and
0.5 were. **They read the way the bottle says** — `+600 ml` and `+1.5
L` — rather than `+0.6`, which is the same figure in a unit nobody
reads off a bottle. The dial's step stays 0.25; a bump adds the exact
figure and the dial snaps to show it, which the typed figure already
does. Asserted as the two labels and as 600 ml plus 1.5 L landing on
2.1.

### A rest day is on the month

Reported off the phone: the day sheet said *Trained · Rest day* and the
cell above it was blank. The month drew the first session that was not
rest, on the reasoning that a rest day is not a workout. True, and a
blank cell says you filed nothing, which is false: rest is an answer to
what you trained. A real session still wins the cell, and a day that
was only rest says **Rest** in the rest kind's own grey. That grey is
the neutral the day sheet already draws it in, because rest is the one
answer that is not a claim about doing anything and a hue would say it
was. Asserted on a seeded rest day against the computed `--k-rest`, and
proved by putting the filter back.

### Quads and hamstrings are sessions of their own

Asked for in one line. They sit under Weights straight after Legs, so
a leg day can be filed as the whole thing or by the half of it you
trained, the way Chest and Back already sit beside Push and Pull. Two
entries in `LIFT` and nothing else: every reader of a session goes
through `LIFTN`, so the picker, the month's pill, the day sheet and
the habit history all name them the day they exist. The check reads
the picker's own order, so a key that never reached the board fails.

### Plan B is written before the day that needs it, and only on a desktop

Asked for as a goal contingency plan tab, desktop only. **Desktop only
because it is where you sit down and plan for a bad day**, not
something reached for on a phone in the middle of one — and the phone's
four tabs are already as many as fit at 320. It is the Plan tab's own
gate: `PLAN_MQ`, no tab under 960, and a phone left on it lands on the
day.

**ONE KEY, `cad.cont.v1`, in `K`**, so the backup and sync carry it:
`min`, the bad-day version of each habit keyed by its id, and `plans`,
the if-then lines.

**PROTECT TODAY IS "NEVER MISS TWICE".** A habit missed yesterday and
not kept today leads the screen with its bad-day version beside it — but
only one you WERE keeping, any day in the fortnight before yesterday.
Without that, a first open and a habit added this morning would flag
everything, which is a list of all of it rather than of what is at
risk. Log it goes through the habits screen's own doors: a tick
toggles with Undo, a number opens the dial, Train opens the session.

**A PLAN'S RECORD IS ONE ANSWER A DAY.** It worked or it didn't, and
the other press replaces the day's answer rather than adding a second;
the same press takes it back off. The question is whether the fallback
rescued the day, not how many times it was pressed. The card counts all
of it and the figure counts thirty days.

**A bad-day version does not count as keeping the habit.** It is
written down so it is there when you need it; whether doing it keeps
the streak was left alone, because that changes what every habit
figure in the app means.

### Plan B carries the daily process, and it lands on the week

Asked for in one line: a daily process in Plan B that *translates over
to my task, automatically*. **Lines, not a form**: one step a line with
the time anywhere in it, the way it is written down — `3:30am Wake up`,
`Read book + 1L water 3:45am`. A bare number is not a time (`1L` is
water), so a time needs a colon or an am/pm, and the first one on the
line that reads as a time is it. A line with no time is drawn as such
and skipped.

**A step runs until the next one starts**, and the last runs an hour
unless the line says `for 30 mins`. The preview under the field shows
exactly that before anything is saved.

**THE BLOCKS ARE OWNED BY THE PROCESS.** Their ids start `pb_` and come
off the step's NAME, never its position or time, so moving a step keeps
today's tick on its block. Leaving the field rewrites every owned block
and nothing else — except a block you already had with a step's name,
which the step takes over rather than drawing the thing twice. Every
apply comes with Undo, because a process typed over in a hurry is six
blocks gone from every day at once. The days chips decide which days;
`pt` and `pd` ride on `cad.cont.v1`.

### Both sides on one page

Asked for in so many words: the daily process inside Plan B, *to
ensure my daily habits are aligning to my highest version of myself,
and I can see both sides on one page.* So the process is no longer one
section down a list. It leads the tab as a pair: **Highest version**
on the left, the day as written, and **Today** on the right, the same
steps read back against what has actually happened. Two boxes of one
size on one row, which is this repo's own rule about side by side, and
the gap between the two columns is the whole point of the screen.
Protect today with the bad-day versions, and the if-then plans, are a
second such row underneath. The sticky hero went: a figure for how
many plans there are was the least important number on the page, and
it rides the plans' own heading now.

**TODAY IS THE DAY'S OWN RECORD, READ BACK.** Kept, Now, Ended, To
come, Missed, worked out from the owned blocks on today and the same
`MISS_AFTER` the day list waits before striking a block. Missed is
struck in the quiet grey, never red. **Ended** is its own word because
between a step's end and that half hour it has neither happened nor
is still to come, and the first cut said To come there. A press ticks
through `log`, the record the day's row writes, and a training step
still asks what you trained.

**THE WRITTEN DAY IS READ AS STEPS AND WRITTEN AS LINES**, one at a
time. Field and list together were the same day twice, so the list is
up with Edit beside it, and the field only while you type or while
nothing is written yet. The field grows to its lines, because a
scrolling box clipped the first step.

**`.cf-steps li` is a grid, and the Today rows inherited it.** Each
row's button landed in the 58px time column and every name came out a
letter a line. Asserted as the names' own boxes, one line each and
wider than 150px, and proved by putting the inherited grid back.

### Higher self is its own tab, and Plan B is the contingency alone

Asked for as *what is my higher self doing, and am I aligning my daily
process with it*, with the decision left here. **Its own desktop tab**,
beside Plan B rather than inside it: Plan B answers what happens when a
day goes wrong, mostly in business and trading, and this answers what
an ordinary day looks like when it goes right. Two questions on one
screen is the duplication this project keeps taking out. The daily
process and Today moved with it, and Plan B kept Protect today and the
if-then plans.

**WHO HE IS, NEVER WHERE HE IS.** A villa in four months is an outcome
and a date, and a screen measured against it grades every day you are
not there yet. So the identity is statements in the present tense, and
the figure beside them counts **days lived as him**: a day on which
every step of the daily process was kept. Part of one is a quieter dot,
none is a hollow one, and a day before the process existed makes no
claim, which is the record's oldest rule. Today counts in the
denominator from the first minute and in the figure only once it is
whole, because today is not over.

**THE RECORD STARTS WHEN THE PROCESS IS WRITTEN.** `ps` on
`cad.cont.v1`, set the first time `pt` has words, and dropped when it is
cleared. A process written before this shipped starts on the first day
any of its blocks was ticked, written back once.

**THE LINES ARE PERSONAL AND THIS REPOSITORY IS PUBLIC**, so nobody's
higher self is written into the code. It arrives as a link: `#self=`
and a URL-encoded `{ h, p, d }`, read once at boot or on a hash change
(a link opened into a tab already on the app changes only the hash),
stripped from the bar, and undone by the toast's Undo with the week as
it was. A fragment never leaves the browser.

**Asserted** as the tab's four headings, the two rows of equal boxes,
the strip's four states on one fixture, the link filling, stripping and
undoing, a broken link changing nothing, and no tab on a phone.

### His own is hard-coded, and read-only

Asked for in so many words: *hard code everything into my higher
self, I don't want to be able to change anything.* **This reverses the
line above about nothing personal in the code**, and it was put to the
person who owns it first: this repository is public, so the lines are
readable in the source. Chosen knowingly.

**`SELF` IS DRAWN ONLY ON A DEVICE THAT OPENED `#self=mine`.** That sets
`own` on `cad.cont.v1`, which is in `K`, so sync carries it to the
desktop. A device that never opened it gets the empty, editable tab, so
nobody else who uses the app is handed somebody else's day. It is not a
lock against anyone who reads the source, and it does not claim to be.

**PUT BACK ON EVERY BOOT.** An edit carried in by sync, made in the day
editor, or typed into the store does not stand past the next open: the
self, the process and its days are reset to `SELF` and laid on the week.
On an owned device the fields, the Edit links and the day chips are not
drawn, the handlers refuse, and a `#self={...}` link cannot replace it.

### A stacked line takes the thing it is for

Reported off the Day list: three of the hard-coded steps drew the wrong
glyph. **Each was the table's first-match rule reading a line made of
several things**, and each is decided in the open rather than patched.

**Wind down is the evening routine, not the camera.** *Wind down:
mindset content + check the day* reached `film` on the word content,
which sits far above `sleep`, where wind down was. It moved to
`nightly`, the moon over a list, which is what a wind down is and is
checked first.

**Lights out is sleep, and it is read before calm.** It knew neither
word and drew the square, and the same line primes an intention for
tomorrow, which is now calm's word. So it is an early entry of its own.

**Water comes after everything else on a line.** A glass beside a coffee
and a book is the least of the three: *1L water + coffee + mindset book*
is the book, *water + coffee* is the cup, and water still wins a line it
is the whole of. **Grounding and setting an intention are calm**, which
took *Ground + set intention* off the square.

**What it costs is said:** read and calm both feed Mind, so those two
steps now keep the Mind habit when ticked. That is the right answer for
a mindset book and a grounding, and it is a change.

**Dinner is a step, around seven.** Asked for as *dinner around 7,
7:30, 8pm latest, whole foods*. A step is one time, so it starts at 7
and runs half an hour, which ends at 7:30; the "never later than 8" is
a sentence in who he is rather than a second block. The checks count
eleven steps on every day now.

### Opened in Safari, it says how to get on the Home Screen

Asked for so a link sent to somebody lands them on the app rather than
on a web page. **A tab is not the app**: iOS gives a page in Safari no
PushManager, so no reminders, and gives an installed web app its OWN
storage, so whatever is typed in the tab does not follow it onto the
Home Screen. That second fact is why it is the first thing shown, before
the thought and before anything can be entered, and why the card says
so in one line — it is the one loss nobody would think to expect.

**`navigator.standalone` is the test and only iOS WebKit defines it**:
false is a tab, true is the Home Screen, undefined is every other
browser, which it leaves alone. Touch rules out a Mac. An app's own
browser — Instagram, Messenger, TikTok — cannot add to the Home Screen
at all, and a shared link lands there more often than anywhere, so
that is a second set of steps sending it to Safari first, read off the
user agent because a webview need not define `standalone`.

**The thought's surface, because it is the same kind of thing**: it
arrived on its own and asks for a moment. What it adds is a LIST, left-
aligned inside the centred card, each step led by the mark the person
is hunting for in a share sheet. No press outside puts it away, unlike
the thought: this one is read while you go and do something else.

**The thought waits and is not marked seen**, so it arrives on the
first open from the Home Screen instead of over the steps. Settings
offers the card again for as long as this is a tab and not at all once
it is installed, and the reminder switch opens it rather than a toast,
because in a tab the one answer that helps is how to stop being one.

**Its seen-flag is `cad.a2hs.v1` and it is not in `K`.** It is a fact
about one tab on one phone; synced, a second phone would never be told.

Chromium defines no `standalone`, which is exactly why no other section
of the suite ever sees the card; its own section plants it, and takes
`PushManager` away the way an iOS tab has it. **Nothing here can prove
the iOS share sheet says what the steps say** — iOS 26 moved Share under
••• in Safari's compact bar, which is why the first step names both. If
the wording on a phone disagrees, the phone is right.

### The first frame is the card, and a first open shows examples

Reported as *it glitches, shows the task, and then it goes to that —
it looks like a cheap app*. The thought and the install steps went up
450ms after boot on a timer, over a 0.22s fade, so every first open
painted the day and then swapped it out. **They go up in the boot's
own pass now, with no fade**, and a script in the head works out
before anything paints whether a card is due and holds the app back
until it is up. The boot reaches the same answer itself and lets the
app through either way; a 2.5s timer is only there so a failed script
cannot leave a blank sky. Asserted off `requestAnimationFrame` from
before the page runs: every frame recorded has the card in it.

**A FIRST OPEN IS EXAMPLES, NOT A WEEK.** Asked for as *have no blocks,
but show some example blocks, and once you add a block it removes
them*. The starter blocks carry `x: 1`, a line over the list says they
are examples, and the first block you add takes every one off with
whatever was ticked on them. **The flag is written only when true**, so
a week saved before this reads back byte for byte and is never
touched. Editing an example makes it yours; laying the daily process
on the week counts as adding; and the sync merge drops examples
whenever either side has a real block, or a phone that has only seen
the examples would union them into a real week.

**The first open runs on what it SAVED**, read back from storage,
rather than on the copy it built — so memory and the record cannot
start out disagreeing. It is also what lets the suite keep the starter
week as its fixture: every section but the examples one stores it
unflagged through a `setItem` hook, so a check that adds a block still
has the week it was written against.

### Plan B is gone, they are who they are, and #fresh starts clean

Plan B went on request: the tab, its screen, the bad-day versions and
the if-then plans. `cad.cont.v1` stays because the higher self lives in
it, and `cdContClean` drops a stored `min` or `plans` on the way in, so
an old record is cleaned and written back off the disk. A stored view of
`cont` falls through to the day. Asserted as the tab and the screen
being absent and an old record losing them while keeping `him`.

**THE HIGHER SELF IS WRITTEN AS THEY, NOT HE.** It could be anybody
reading it, so the headings are *Who they are* and *Days lived as them*,
the placeholder and the caption say they, and the owner's own hard-coded
lines were rewritten in the plural, verbs and all.

**`#fresh` CLEARS RATHER THAN FILLS.** Opened from an old link the app
showed somebody's earlier week, because storage belongs to the browser,
not the link. The exact fragment `#fresh` removes every `cad.` key, the
session and the picture store before anything reads them, then spends
itself. In a tab already open it changes only the hash, so the wipe is
followed by a reload: the app's memory would otherwise write it all back.
The head script owns it, so it runs before the card check reads a key.

**And `pkill -f` killed its own shell again** while stopping the test
server, which is the second time this file has had to say so.

### Copy a day, an icon badge, and a search

Asked for as three of six ideas. **COPYING A DAY ADDS DAYS TO ITS BLOCKS
and makes no second blocks.** A block already belongs to as many days as
its chips say, so Monday copied to Tuesday is Monday's blocks gaining
Tuesday: one record, like every other multi-day block. What it costs is
that editing one edits both; the editor's day chips are the way out.
Examples are never copied, and a day of nothing but examples offers no
copy. Undo puts each block's days back exactly. The control is a link
after the list, not a row in it, so the last row keeps its hairline.

**THE BADGE IS ONLY AS FRESH AS THE LAST TIME THE APP WAS OPEN.** Only a
page can set it, and it needs the notification permission iOS ties it
to, so it is written on every paint, on the half-minute and as the app
goes to the background: blocks still ahead today, not ticked, not yet
half an hour past their end. A "3" can therefore sit on the icon
overnight. That is said rather than hidden, and it is the reason to
drop the feature rather than patch it if it reads as wrong. Asserted
with a stand-in `setAppBadge`, because Chromium has none.

**A SEARCH FIELD ONLY ONCE THERE IS ENOUGH TO SEARCH**: six notes. Under
that the list is shorter than the field. It looks in every block of a
note, not just the line the list shows, and it is static markup outside
the list so a repaint cannot take the caret with it.

### A new note can start from a shape

Asked for as the fifth of six ideas. **THE SHAPES ARE OFFERED ONLY ON A
PAGE THAT IS STILL BLANK**, as four chips above the title — Daily review,
Plan, Goal, Meeting — and they are gone the moment anything is typed. A
note written from nothing therefore costs no extra press, which is why
this is not a picker the plus opens first. A chosen shape is plain
blocks, the same as typed ones, and the caret waits in the first empty
body line. They name no instrument and no person. Asserted as the chips
appearing blank, the blocks and the caret position, the chips going on
the first word, and an existing note never offering them.

### A plan block can point at a task

Asked for as *link task and plan together*. **THE LINK IS ONE ID ON THE
PLAN BLOCK, NEVER A COPY OF THE TASK.** `k` on a `cad.plan.v1` block names
a Day block; the editor offers the week's real blocks as a row of chips
under Kind, one press to link and the same press to unlink. Starter
examples are not offered: they are not yours yet.

**THE TICK IS READ, NOT STORED.** A linked block shows a small check when
the task is kept on THIS week's date of the block's weekday, so the plan
and the Day screen cannot disagree. A task removed from the week costs the
plan block its check and nothing else. Asserted both ways: linking draws
the check and unlinking takes it off.

### Higher self does not stick

Reported as *make sure when I enter my higher self it doesn't stick*. The
view was kept in `sessionStorage`, so a reload while on Higher self (or
Plan) put you straight back on it. Both desktop-only screens are somewhere
you go, not somewhere the app opens: a reload lands on the day. Only the
`#self` link sends you there on arrival. Asserted on a desktop context:
open the tab, reload, the day is up and the screen is not.

### "Tomorrow" is a date, and a block can carry a note

Reported as *I add it for tomorrow and it lands on a Monday from a while
back*. The week is a template, so a weekday with no date on it is every
Monday there has been, the past ones included. "Today" and "tomorrow"
now write `on`, one ISO date, and `cdOn` reads a block with `on` for
that date alone; any weekday word, "every day" or a day chip lets go of
it. Copy a day skips one-offs. The strip follows `sel`, with arrows to
walk weeks, because tomorrow is next week on a Sunday.

`nt` is a note up to 600 characters, drawn whole under the task with its
line breaks. `p` stays the one-line place. Both fields are written only
when set, so every saved block reads back byte for byte.

### A weekday you name is a date, and a session can be planned ahead

Reported off the phone: *Monday to Friday gym* only marked the ends, a
session logged for a later day ticked the block at once, and a task put
on "Monday" landed on every Monday for ever.

**A SINGLE PLAIN WEEKDAY IS THE NEXT SUCH DATE**, a one-off block like
"tomorrow". Weekly takes a word that says so: *every*, a plural, a
range (*Monday to Friday*), or several days. *Next Monday* is the one
in the week after. **No day at all means today**, for a time said with
nothing else, because the only other reading is one you would have
said.

**A DATE CAN BE SAID OR PICKED.** *28 oct*, *3rd of november*, *3/11*;
no year means the next occurrence. The editor carries a Date row, and
a day chip clears it. The placeholder reads *Gym Monday to Friday 6:30
to 8*, the long form, not an abbreviation.

**PLANNING AHEAD NEVER TICKS.** Choosing what you will train for a day
still to come files the session and leaves the block unkept; the
labels say *Plan* and *Planned*. Ticking stays today and two days back.

**The first failure of the suite for this was a flake**, not the
parser: the same section passed on the runs either side with no change
to the code, and a probe showed the saved block and its note intact.

## Git

Develop on the designated feature branch. Deploy by fast-forwarding
`main` — only when the suite is green. Never open a pull request unless
asked.

## Craft: the app has a light face and a dark one

Twenty-three variants were built in an artifact over the same fixture
and looked at side by side; what was chosen was **Craft** — a pale
gradient ground, every row its own floating card with real depth, the
sessions as colour pills, circular checks — and its night version, an
indigo-to-plum sky with the same cards as slabs of dark glass. This
section is the record of bringing the whole app to it. **Everything
else here about the lime page, the ring on the tally, the flat rows
and "exactly five rounded things" is history that the checks below
replaced**; the reasoning in those sections still stands where it is
about mechanism, and is superseded where it is about the look.

**The workout cards are the one thing kept as they were.** They carry
their own nine hues for a reason older than this pass, and a card
built to say WHICH session is the same object on both faces. The
bottom bar is the original too — the glass pill of three tabs and the
round add button — because it was asked for by name.

**The mode follows the device unless a chip says otherwise.**
`sched.mode.v1` is `auto`, `light` or `dark`; `auto` reads
`prefers-color-scheme` and listens for it changing. Resolved BEFORE
the stylesheet by an inline script in `index.html` that stamps
`data-mode` on the root, because a page that paints one face and
flips to the other a frame later is worse than either. A stored value
this build does not have falls back to the device, and the suite
plants `sepia` to prove it.

**The suite's phone is DARK, on purpose.** Playwright's device is
light unless told otherwise, and with the app following the device
every pixel measurement in `tests/schedule.js` was suddenly being
taken on the light face while every figure in it was written for the
dark one — the first run after the mode landed reported the shipped
ground as `[246, 245, 246]`. `PHONE` carries `colorScheme: 'dark'`
now, and the light face is measured on its own context at the foot of
the file: the tokens, the accent floor at seven hues, a name and a
pill read against a card on composited pixels, the chip beating the
device, and the stylesheet's light copy against the script's, token
for token.

**Two grounds, and the wheel solves against the one that is up.**
`GROUND` is the dark sky's own `#17142B` — it was `[6, 6, 7]`, the old
near-black, and an accent floored at 6:1 on that measured 5.3 on the
new paper. `LIGHT_GROUND` is `#FBF9FF`, and on it the solver steps the
lightness DOWN until the hue clears 6:1, so the same angle is a
different colour on the two faces: 284 is `#8f87ff` at night and
`#5c43d2` by day. The settings caption reads its ratio against
whichever ground is live; it printed 2.7:1 for a colour that measured
6:1 until it did.

**284 is the hue it ships with**, where 124 was. Violet was the
prototype's own, and lime on a white page is the pastel the floor
turns it into.

**The row is two lines and the name has the width.** The pills went
in as a third column beside the name for one render — on a 268px
card the range and the length left the name about sixty pixels and
"Trading" was "Trad…". That is the arrangement this card already took
out once, for the same reason, and it was nearly shipped again by way
of a prototype drawn at 354px. The name sits over its pills: the
range, the length, and Now while it runs.

**The running row is a RING, not a rule.** The 4px rule down the
margin reached 13px left and had to grow by 13 rather than slide —
arithmetic one character from breaking the column at any time. A card
that is its own object takes its state on its own edge: a 1.5px ring
in the accent, the same one the session heading wears, and the Now
pill under the name. The sweep still runs across it.

**And the sweep decided colours on that row for the FOURTH time.**
`--dim` over the trail's 13% wash measured under 4.5:1 — 16% of the
row spoiled — so the pills on the running row take `--ink`. The check
that caught it samples a band across the row's foot against the
pill's own colour, and it was itself probed to find WHICH pixels were
failing before anything was changed: thirteen of them, all under the
trail.

**The Now pill is the accent, never a fifth colour.** The prototype
drew it green by day and a fixed red by night; here the accent makes
exactly one claim — something is happening — and the ring is already
making it. A green would be a second word for it, and a fixed red is
somebody else's card on eleven twelfths of the wheel.

**The sessions are colour pills, and they are the app's one literal
pair per face.** Amber, blue and purple: `--s-m-*`, `--s-a-*`,
`--s-e-*`, muted washes by day and vivid by night because a dark
ground can take them. They say WHICH, the way the workout hues do, so
they are the same in every accent.

**The check is a circle beside the row, and it is a sibling.** A
`<button>` inside the row's `<button>` is invalid and collapses to one
press while looking exactly right, so `.rowwrap` lays the two over
each other and the row leaves 44px of room. The tick that used to sit
beside the glyph IS this, moved to where a thumb expects it. The same
`.chk` serves Showing up, where it fills on a kept item.

**Showing up is a list of the same cards.** The ring, the 44px figure
and the two-column hero went: the count and the streak are one line
under the stops, the glyph sits where the row's does, and the 26-week
strip is the right-hand third of the row at 92px — dense, and still
the record at a glance. Three press targets a row, all siblings: the
check and the card log, the strip opens the history. A run of days
rides the row as a pill, for a TICK only and from two, because a
streak on a number is a fact about your logging and "1 day" under a
thing you just did is the check saying it twice.

**Workouts is a gallery.** A swatch in the session's own hex carrying
the count, the name with its group as a tinted pill, the figures as
pills, two up, and the open one takes the row and shows its three
months. The strip of kinds above it lists All and only the groups you
have actually done — a chip for a kind with nothing under it is a
filter that empties the screen. The ring and the three right-hand
figures went with the panel they were built for. The swatch is drawn
from `--wo-c` written on the element, and `.wo-p` declares a default
so the static check can see the token exists.

**Pattern's rows are cards with the thing's own glyph** — the tally's
for one of the five, the block's for a block — and the lift rides as
a pill, accent from +0.5. The axis is still ONE line down the list,
drawn OVER the cards at `z-index: 1`, and it went to 50% of the ink
because it is read against the card now and 35% measured 2.36:1
there.

**List or Board, on the week and on Showing up.** Each session is in
a box of its own now — the rows carry their own grids, so the old
argument against wrapping them went with the column it protected —
and the board is those boxes laid out as columns in a horizontal
scroller, 212px wide with a peek of the next. Showing up's board is
two columns, kept and still to do, and a row moves between them when
it is pressed. Two keys, `sched.wkview.v1` and `sched.tyview.v1`,
because a board for one list is not a board for the other; the
switcher is built on every card and put away on the shut ones by CSS,
since the deck opens a card by moving a class. The Now pill wraps in a
column, so `.props` wraps.

**Everything is a card now, and a card has corners.** The "exactly
five rounded things" rule is dead and the check that held it became a
SCALE — 5, 8, 12, 14, 16, 18, 22, 26 — so a stray 9px is still a
slip. The same for casting: the rows, the tally rows, the pattern
rows, the friend rows and the posts all cast the one card shadow, and
what must NOT cast is the scroller, the poster and the press targets
inside a card.

**The card material is three tokens per face**: `--card`, `--card-edge`
(the specular hairline along the top) and `--card-shadow`; the deck
faces take `--deck`, `--deck-open` and `--deck-edge`. No
`backdrop-filter` on any of them, for the reason the day card already
gave — these move.

**The neutral is a GREY, and Craft's tints had to give way to it.**
`--tick-off` went in as a lilac to match the sky, and the rating
row's unlit mark then read a channel spread of 33 against a rule that
an unlit mark is a grey with no channel standing out — the whole of
what stops this screen having an opinion. `#46464F` by night and
`#E3E2EA` by day.

**The crown sits on a card, not on the page.** `scCrown` solved
against `--g0` and measured 2.82:1 on the friend row it is actually
drawn on, because the row is a wash of white over the ground now. It
composites the `--card` alpha over the ground before it solves.

**The harness learned the mode and the board.** `SKINMODE=light|dark`
and `SKINBOARD=1` seed the keys before the first load, the workout
fixture was corrected to the record's real shape (it had been drawing
an empty Workouts screen and nobody had noticed because the old
harness never shot it), and the week and the log are seeded only when
absent — re-seeded on every navigation they minted fresh ids each
reload and orphaned the ticks the harness had just written.

**Assertions that moved, and why each one moved rather than went**:
the glyph is 20px not 22; the tally caption carries the streak; the
running row's mark is read off its box-shadow; the dot's bloom is a
distance from the page rather than redness, because a blue has none
to rise by, and all three samples sit on one line above the track
because 26px up is the date's own type; the intro figure's accent
pixels are a colour distance, because the per-channel gate let
`--dim` through on a violet; the long-day scroll asks for 300px
rather than the exact maximum, because the rows grew; and the fade is
a ratio, because what the band lands on changed with the row's height
and the mask takes the same share off either.

## The deck is gone, and the week is a strip

Craft shipped as the app's look and the week underneath it was still
seven cards on a track: a window measured against the painted floor of
the bar, a transform that centred the open one, page dots, a press
target over every shut card, and a width transition between two
lengths. It was reported as **"it looks like the old one with Craft
implemented"** — which was exactly right. A skin over the old
structure is the old app.

**ONE DAY, DRAWN IN FULL.** The seven days are a strip of chips —
Monday first, for the deck's own reason: a rail that begins on today
moves every morning, so the week has no shape to remember and Thursday
sits somewhere different each time you look. The day you press is
drawn as one list under it.

**And the page became a COLUMN.** `.poster` is a flex column with the
head fixed and the view scrolling, so the list owns the room between
the head and the bar without anything measuring it. `scDeckFit`,
`scDeckRefit`, `scDeckCentre`, `scDeckJump` and the three viewport
listeners went with it — four rounds of arithmetic doing what one flex
child does. Five sections of `tests/schedule.js` went with them, and
that is the point rather than a cost: they were all fixes for problems
the deck created.

**THE HEAD IS THE DAY.** It was an uppercase app name, a date line and
the day's span with a dot on it. What is up here now is a glyph tile
saying which screen, the day at 30px, and one line: the date, the
hours committed, and the clock. The app's own name is a screen
reader's heading and nothing drawn — renaming lives in Settings,
beside the other things you set once.

**The hours, not a count of blocks.** The prototype's line reads "9
blocks"; the hours carry more, and they are the figure a day off
changes. A count of rows could never say that, and the day-off check
would have lost its subject.

**THE SPAN WENT WITH THE DECK, and it is the second thing here removed
for saying something twice.** It drew the day's first minute to its
last with a dot at the clock — and the row that is running draws the
same fact four inches lower, on the block it is actually about. Its
dot's cast, its written label and its two ends were four assertions,
and the running row's own checks already hold what they were for.

**THE FRONT FACE DRAWS NOTHING.** Every row is a card, so a panel
around them is a card inside a card inside the page — the
frame-inside-a-frame this project keeps taking back out, and the last
thing that made a day read as a card off a deck. The BACK keeps its
surface: the objectives are one sheet rather than a list of objects,
and the sheen is the whole of what says you turned something over.

**The turn control moved to the head, and that dissolved two bugs.**
It was built on all seven cards and drawn on the open one; there is
one now, it turns the panel both ways, and it is OUTSIDE the rotation
— so the iOS bug where a composited descendant of a backface-hidden
ancestor drew through the back cannot happen, rather than being
guarded against. The same-corner check became the same control.

**`[hidden]` HAS TO BE SAID ONCE A THING TAKES A DISPLAY, and that is
the fifth time.** The rail, the page dots, the toast and the intro
each had the attribute set correctly while an author `display`
outranked the browser's own rule. Here it left the objectives control
drawn on Today and on Friends, where there is no day to turn over.

**A test that counts rows on screen is counting one day now.** Five
assertions about the WEEK — a sentence naming two days writing two
rows, a delete taking every day a block is on, undo putting it back —
read the record instead, which is where the week lives. The ones that
are genuinely about another day press its chip and read what is drawn:
`rowsOf`, the per-date objectives, the finished-block time, what you
trained, and the rating row walking all seven.

## Black, grey, white, and one accent

Craft's grounds were a pale gradient by day and an indigo-to-plum sky
at night, over a violet near-black page. Both are flat and neutral
now: `#0C0C0E` and `#F7F7F9`, with `--g1` gone from both faces. Every
surface is white at a low alpha, so **the greys ARE the ground seen
through the cards** rather than a second palette, and the one coloured
thing on a screen is whatever the wheel is set to. A gradient is a
colour nobody chose sitting behind everything that was.

`GROUND` and `LIGHT_GROUND` moved with them, so the accent floor is
solved against the page that ships: 284 is `#897eff` on the black and
`#5c43d2` on the paper.

**The session pills and the workout hues stay**, and that is the same
rule rather than an exception: a colour that says WHICH has to be the
same at every angle of the wheel. Nothing else is coloured at all.

## A fact is type, not a tag

Every figure on every screen was a grey chip: two on a schedule row,
four on a workout tile, one on every item of Showing up. A screen of
little boxes, each drawn as loudly as the last, none of them saying
anything the words alone would not — **a chip that means nothing in
particular is a chip that has stopped meaning anything at all.**

A CHIP IS FOR SOMETHING CATEGORICAL: which session a block is in,
which group a workout belongs to, and the one row running now. Those
keep a fill, fully round. Every figure — a time, a length, an average,
a share, how long ago — is quiet tabular type with a middle dot
between, which is how a sentence separates two facts.

**The dot rides the second item** as a `::before` rather than being an
element of its own: a separator is punctuation, not a thing to lay
out. **And only where the line cannot wrap** — a wrapped line begins
with the separator, which reads as a bullet nobody asked for. The rows
and the tally's items get dots; the workout tile, whose four figures
wrap by design, gets a wider gap instead. A finished block draws no
time and a hidden element is still a sibling, so the length came up
wearing a leading dot with nothing in front of it.

**A run of days is the accent as a COLOUR, not as a ground**, and so
is a strong lift on Pattern: those are figures about you rather than
states of the screen. The single filled chip in the app is Now.

**The group heading is a heading, not a chip.** Small caps and a
count, the same label wherever a list is headed.

## The objectives face is the same page

It was the one surface in this app that was not flat: a sheen of the
accent inside a card with a foil rim travelling round it, headed in
small caps with a hairline running off the heading, over rows that
were bare lines with a glyph and a tick floating on the wash. Every
other screen became cards on a ground, and **a panel behind a list of
cards is the frame-inside-a-frame this project keeps taking back
out.**

The back draws nothing now. The two faces are the same page showing
different lists and the turn is the whole of what says which. An
objective is one of the same cards every other screen is made of: a
circle check, the row's own 20px glyph, the sentence. The check is
drawn rather than pressed — the whole row is the button, and a button
inside a button is invalid.

**The heading keeps the accent**, and that is not the exception it was:
it is the one heading you have to turn something over to reach, and
the colour is what says the list under it is the one you CHOSE rather
than the one you scheduled. `.grp-h.ob-head .pill`, not `.ob-head b` —
the group label's own rule is later in the file, so anything less
specific loses to it and the accent quietly becomes grey. That is the
fifth time in this file.

**The mark moved from the stroke to the ground.** The tick was drawn
in the accent on nothing; it is `--on-red` on an accent circle now,
which is what every other check in the app is.

**And the turn control went with the face it advertised.** It wore the
sheen and a foil rim on the argument that the thing you press should
look like the thing it turns to. With the face flat that argument is
gone, and a sheen chip with a moving light in it was the last
ornamented object in the app. It is the head's own glyph tile, on the
other side of the line. **There is no conic gradient anywhere in
`schedule/` any more** — asserted, because that is the kind of thing
that comes back one element at a time.

**A contrast scan has to sample the row, not the ring.** The check
that reads every row's ink against its own ground sampled 4px in and
3px up — which on a 14px radius with a 1.5px accent ring lands on the
ring where it curves round the corner, and reported 3.28:1 against a
colour no text is ever drawn over. It measures where the text is.

## The time is a column again, and it is on the other side

The row printed its range on the line above the name, and the name had
the full width under it. That layout was itself a fix: before it, the
time sat in a third track at the RIGHT margin, so reading a row was a
movement out to the edge and back for every line.

**This is the same figure on the other side, which is not the same
arrangement.** Reading starts at the left, so a time column there is
where the eye already is: it goes down the times and the names sit
against them, one direction of travel rather than two. The old third
track also squeezed the name from a column it could never collide
with; this one cannot, because it holds a single figure of fixed
width.

**It prints the START, and the length says the rest.** A range does not
fit in 54px and does not need to — `06:30` in the gutter with `1h 30m`
directly under the name is the same fact as `06:30–08:00`, spent over
two lines that were both already there. The rule that the row must
print a range came in when the measure bar was deleted, and what that
rule was protecting is that the row still says how long the block is.
It does.

**54px, not 44, and that is the 12-hour phone.** `scT` follows the
device, so a gutter sized to `06:30` wraps on any phone set to
12-hour. **And the meridiem moved to the START**, reversing the rule
that put it on the end: that rule is about a RANGE, where the pair has
one reading and the second meridiem is the one that can go. With one
figure drawn there is no pair, and `6:30` alone is two different times
of day. The full range is still spoken either way — `scRangeLong`
feeds the row's `aria-label` whether or not anything is drawn.

**And the card went, because a card fights a gutter.** Craft made every
row a floating slab. With a time column down the left the slab reads
as a frame the gutter is outside of, so the figure and the name it
belongs to sit on two different surfaces. A hairline puts them back on
one sheet.

**Which reverses NOTHING IS DRAWN BETWEEN THE ROWS, and the reversal is
the gutter's cost rather than an ornament creeping back.** That rule
was written about rows with 8px of air and a card under each, where
space genuinely separated them. With the cards gone, space stops
working: a two-line row against a one-line neighbour reads as one
block of four lines and the times stop lining up with anything. Take
the rule out and look at it — that is the whole argument.

**`background: none` on `.row` is load-bearing and is not a redundant
reset.** `.row` is a `<button>`. A button with no background declared
is painted in the UA's own `buttonface` — a mid-grey slab on the dark
face, near-white on the light. It shipped that way once in an
unreleased pass and read as a panel behind every session.

**The check moved to the END of a schedule row** and stayed at the
start on Showing up, because only one of the two has a gutter. Both
are still siblings of the row rather than children of it: a `<button>`
inside a `<button>` is invalid and collapses to one press.

**The figure is the row on Showing up.** What you actually did today
was drawn as a chip the same size as the word "logged" — the one thing
you came to that screen to read, at the size of everything else. It
takes 17px and the ink. Only a VALUE does: `not yet` and `missed` are
states, and an absence drawn at the size of an achievement is the
screen shouting about something that has not happened.

### The static check caught the thing it exists for, twice in one edit

`.row .t` was in the group rule `.row .t, .row .dur, .row .st, .pill`
and I gave it a second `font-size` in its own rule. Written BEFORE the
group rule the group won and my size did nothing while looking exactly
right in the file; moved after it, `tests/names.js` still failed —
correctly, because one selector carrying one property twice is a file
with two values in it and only one of them live, whichever order they
are in. The fix is that `.row .t` came OUT of the group list and
carries its own six declarations. **Sharing a rule and then overriding
one property from it is the duplicate, not a way around it.**

### The live session is not ringed

`.wk-sh.is-live b` carried a 1.5px accent ring, on the argument that
the session you are in is the running block seen one level up and so
earns the accent. That argument was sound and it was already being
said twice: the running row four inches below wears the Now chip in
the same accent about the same fact, and the heading's own badge is
already the one coloured thing at the top of its group. A ring in a
fourth colour around a badge that has one read as a selected cell.

### Four is a control, six is a ladder

The workout sheet's kinds were four pills on a horizontal scroller,
which says "here are some options, there may be more". Four is a
closed set you choose FROM, so it is one segmented track: equal
shares, the whole choice visible without moving. Inside a group there
can be six, and six equal segments on a 390px phone is 58px each,
which clips "Shoulders" — those stay a scroller, which is also the
honest shape for a pager you step along.

**Toggled off the COUNT, not off which level you are on.** The
deciding fact is whether they fit. And it is the same buttons with the
same `aria-pressed` — only the frame changes — so the chip is still
the pager and every assertion about which card is at the front still
reads the same element.

### The board is 212px, and the gutter does not fit in it

The list and the board draw the same row. A board column is 212px, and
the list's row spends 54 of it on the time and 34 on the check — about
a hundred pixels of name, so "Wind down" clipped and the rows ran out
of their column. **Found by opening the board on the real app after
the gutter went in**, which is the whole reason to look at a screen
other than the one you changed.

What moved is two numbers rather than the arrangement: 42px of gutter,
20px of glyph, a 26px right margin and a smaller check. Putting the
time back among the properties in board mode was tried first and is
wrong — `.t` and `.props` are siblings in the row's grid, so they land
in the same cell and stack on top of each other. **One row layout,
two sets of measurements.**

### A finished block spends its time rather than losing it

`.row.is-past .t { display: none }` was right for a time drawn ABOVE
the name: the row simply lost a line, and the card emptied out behind
you as the day went. In a COLUMN it leaves a hole, and three holes
down a morning read as missing data — a column you scan cannot have
gaps in it and still be a column.

The claim survives in weight instead of in absence: a finished row's
time drops to `--spent` with the rest of the row. The check moved with
it, from "no past row draws a time" to a computed colour against the
tokens, and it grew a third case it did not have — **the running row
is `--ink`, not `--dim`**, because `--dim` under the sweep's 13% wash
measures below 4.5:1. Folding that row in with "everything ahead"
makes a check that fails on the hour and passes the rest of the day.

### And a test file has scopes too

`const cols` was already declared forty lines above the one I added,
and a second one is a SyntaxError that takes the whole file down
before a single assertion runs. It reported as **"0 assertions across
1 files"** — which is the greenest-looking failure there is, because
nothing said FAIL. This repo's oldest bug, wearing test-file clothes.

## Nothing in this app scrolls sideways

The board was a horizontal scroller of 212px columns, so a third
session sat off the side of the phone and the first was cut in half the
moment you moved it. It was reported from the phone as exactly that,
with **"Morning" clipped to "ng" at the left edge**.

The rule that came out of it is broader than the board: **you never
move a finger sideways to reach anything.** A column you cannot see is
a column you have to go looking for, and a pager whose end is off the
screen is a control that hides its own options.

Three things went with it. The board is a **two-column grid** and a
third session wraps to a second row. The workout sheet's six chips
**wrap to two rows** instead of scrolling. The length ladder does the
same — two rows of four fit exactly, which is better than a row you
have to push, because the rung you are on can no longer be the one off
the edge.

**NO GUTTER IN A HALF-WIDTH COLUMN.** A board column is about 145px. A
36px time column left roughly 70px for the name and "Wind down"
clipped, which is the exact fault the two-column board exists to fix.
The gutter is the LIST's argument — a column of times is worth its
width when there is width to spare, and at 145px there is not — so in
a board the start joins the length on the second line and the name has
the whole row.

**AND THERE IS EXACTLY ONE EXCEPTION, GRANTED ON PURPOSE.** The
objectives row is a sideways scroller. It was built wrapped first,
looked at, and rejected by the person who owns the screen — *I think
scroll would look better just in this case, so I can approve it just
for this case.* That is the shape an exception to a measured rule has
to have: raised, argued, and then decided by somebody, rather than
quietly slipping past.

What makes it affordable there and nowhere else is that **there is
nothing to LOSE off the edge**. A board column held rows you had to
read; the objectives row holds at most five cards and having two or
three is the whole point of the feature, so a card off the side is one
you have already decided about. The add control is the case that would
have broken it, and it is pinned FIRST for exactly that reason —
written at the end it measured **131px off the right edge with two
objectives on the day**, which is the one control you need sitting
behind a swipe.

**The exception is NAMED, never a relaxed check.** `tests/schedule.js`
excludes `#scObjStrip` by id and holds every other element in the app
to the rule. Widening the check to "scrollers are allowed" is what
would let the board back in.

**Asserted as a SCROLLER, never as a clip.** The first cut flagged any
element whose content was wider than its box, and every ellipsised
name in the app came back with it: `text-overflow: ellipsis` is
scrollWidth over clientWidth by definition. What the check asks is the
one question that means a finger has to move — is this element a
horizontal scroll container with something outside it — on every view,
because the app puts a screen away with `hidden` and an element that is
not laid out reports nothing at all.

**And it runs in its OWN CONTEXT at the foot of the file.** Written
into the middle of the run it pressed tabs and dismissed sheets, and
the next section then measured an edit sheet that was no longer open:
three failures, none of them about overflow. **A check that changes the
state of the app is a check that has to be alone.**

## Showing up is seven tiles

It was a full-width list with a 26-week strip down the right of every
row, and before that a two-column board headed Kept and Still to do.
Both are gone. The question you open that screen with is what you have
actually done today, and the answer is a figure — so **the figure is
the loudest thing on the tile** at 22px and everything else is a label
for it. Two across fits seven items on one screen with no scrolling in
either direction.

**The switcher went with them.** List and Board sat directly under the
three stops, which are themselves a row of tabs — two rows of chrome,
one on top of the other, before a single row of the thing the screen is
about. Reported as *it's just looking like too much*. `sched.tyview.v1`
is removed rather than ignored, the way the old palette name and the
subtitle key were.

**ONE CONTROL A TILE: A TAP LOGS AND A HOLD OPENS THE RECORD.** It was
the other way round — the card opened the history on a plain press and
a check beside it logged — which put the rare thing on the big target
and the daily one on a 20px circle.

**So the circle is DRAWN, not pressed.** With the whole tile logging, a
check that also logged would be two targets for one action on a 145px
card, which is the arrangement this screen removed once already. It is
a `<span>` inside the button now, where a second button would be
invalid, and it carries `pointer-events: none` — a span still swallows
the press that lands on it, and the press that lands on it is the one
aimed at the mark saying what it will do.

**AND THE HOLD IS NEVER THE ONLY WAY IN.** A long press reaches neither
a keyboard nor a screen reader. On the week that is affordable because
the tally does the same tick with a plain press; here there was nothing
else, so the route had to be built: a real button per tile, focusable
and named, drawn off screen rather than `display: none` — which would
take it out of the accessibility tree and leave twenty-six weeks of
record behind one gesture. It comes back on focus, because somebody who
has tabbed to it has to see where they are.

## The week is two taps too

**A TAP TICKS AND TWO TAPS EDIT**, which is the way round it should
always have been: you edit a block a few times ever and tick one most
mornings, and the old arrangement put the rare thing on the easy
gesture and the daily one behind a long press.

**The long press went rather than being kept beside it.** Two gestures
for one action is a control answering the same question twice, and the
one to lose is the one nothing on screen can describe. `scHold` was
cut with it — a mechanism nothing calls reads as one somebody might
edit, which is the accent solver's lesson one screen over.

**A keyboard gets a real control**, off screen and drawn again on
focus: a double tap reaches a pointer and nothing else. The check
beside the row is the keyboard's tick; `.row-ed` is its edit. Both use
`:focus` rather than `:focus-visible` — the control is clipped to a
pixel, so a pointer can never land on it and every focus it gets is a
keyboard's, which the `:focus-visible` heuristic does not always agree
with.

### Every row says where it stands

Four states, four words, and the tag is the same object every other
tag in this app is: **Completed** green, **In progress** the colour set
under Now, **Missed** red, **Not yet** the flat neutral.

**MISSED REVERSES A RULE, and that is written down rather than
smuggled.** This file said a tag never goes red for a thing you have
not done, because that is the screen grading you. The rule was written
against a wash of red across a week you had not kept, which is a
judgement; an hour that has been and gone without a tick is a fact
about the day, and it is the state you would most want to catch
without reading. It is the only red tag in the app.

**Not yet stays neutral**, which is the half of the rule that
survives: a tag takes a hue when it names something that HAPPENED, and
a thing you have not got to has not happened.

**Missed is read off `is-past`, which scLive sets on TODAY's rows
alone** — so a block on another day is "Not yet" whatever the hour, and
the week does not start claiming it only runs forwards.

**9.5px, which is the floor.** A state tag sits on every row, so at
11.5 it was six chips down a card competing with the names they belong
to. 9.5 is what the workout card's own label runs at and is as small as
anything here goes. Smaller does not relax the ratio: WCAG's
larger-text allowance starts at 18.66px bold, so it is held to the same
4.5:1.

### What you trained is a tag, and it comes first

It hung off the name as a small italic — the one loose piece of type on
a row otherwise made of a name and two figures. It is a tag beside the
state now, at the state's own size, and it sits BEFORE it: what you did
is closer to the block it belongs to, and whether you have finished
reads last.

**IN THE WORKOUT'S OWN COLOUR, THROUGH A TOKEN.** Which session this
was is the purest WHICH there is, so it is exactly what a tag's colour
is for — taken from the FIRST component, because that is what names the
session: Pull + Abs is a Pull.

**The card's own hex could not serve.** The nine are grounds for one
fixed dark card, and the card deliberately does not follow the theme; a
tag does. Read as a 22% wash under a 72% label they came to **3.36:1**
on the light page, the amber worst. Each hue has a light-face twin now,
solved by taking the same hue down until the tag clears with margin —
worst measured **4.70:1**. Seven pairs rather than twenty-two, because
seven is what is actually different.

### The crown is gold

It was the leader's own colour, run through `scCrown` to clear 3:1 on
your page. That is a lot of arithmetic for a mark whose whole job is to
say FIRST — and a crown in somebody's chosen violet says which PERSON,
which the name beside it already says. Gold says which PLACE.

`scCrown` stays: the month of bars under a friend's name is still drawn
in THEIR colour, and that is where a colour saying which person
belongs.

### It is a double tap now, and a card teaches it

The hold worked and was invisible. **Nothing on a tile can say "hold
me"**, and the moment a gesture needs teaching, the thing that teaches
it could as easily teach either one — so the gesture became the one
people already try.

**THE FIRST TAP IS DEFERRED, and that is the cost, said out loud.** A
second press cannot be recognised without waiting for it, so logging
lands 260ms after your finger leaves rather than on the frame. The
alternative was to act immediately and undo on the second tap, which
is worse in exactly the case that matters: four of the six items open
a sheet asking for a number, and the second tap of a double would land
on that sheet rather than on the tile.

**`touch-action: manipulation` is not optional.** This page sets no
maximum-scale, so a double tap is a ZOOM gesture on iOS by default —
the app would answer the second tap of its own gesture by magnifying
the screen. Nothing here reproduces it, which is the whole reason it
is written beside the code that needs it.

**The card comes UP rather than lying in the page.** The first version
was a note at the foot of the grid, which put a thing ABOUT the screen
into the screen: one more object under six tiles, competing with what
it described, and still there on the second visit as furniture. It is
the intro's shape now — a surface over the app, one card, two ways out
— which is also what makes it obviously temporary.

**IN THE MIDDLE, NOT AT THE FOOT.** It was bottom-anchored first,
which is this app's idiom for a SHEET: something you pulled up, with
the page continuing behind it. This is not that. It arrived on its own
and it is asking for a moment, and the middle is where a thing that
interrupts you belongs — which also took it off the tab bar, where it
had been showing a control through a surface that had just disabled
it. The entrance went with the position: 16px of rise is a sheet
coming from somewhere, and a centred card has nowhere to come from, so
what is left is the scale.

**Three exits, and the third is the best one.** "Got it" is for this
visit, "Don't show again" is final, and USING THE GESTURE retires it:
somebody who has just opened a record by double tapping has learned it
more thoroughly than any button press could say. That is not the
hidden third state the intro refuses — what it refuses is a way out
that quietly means "ask me tomorrow" while nothing on screen says so.

**AND EVERY OTHER SECTION OF THE SUITE HAS TO MARK IT SEEN**, which is
the intro's rule arriving a second time and for a sharper reason: this
card dims the whole app behind it, so a context that has not seeded the
key is measuring every pixel through a 62% wash and clicking a surface
rather than a tile. It cost a run of `no summary` and a workout glyph
reading 2.14:1 on a card nothing had touched.

**`.gh`, not `.hint` — and the class collision was mine.** There were
already ten `<p class="hint">` in this app, and a full-screen fixed
rule dropped on that name turned every one of them into an overlay
that swallowed the clicks meant for the sheet behind it. The rule about
grepping a name before taking it is the oldest one in this file and it
still has to be followed on the day you are busy.

### The gesture is one function now

`scHold` — 550ms with a 10px move guard, and both numbers are tuned
rather than picked. **The week still holds it**; Showing up went to a
double tap, and the helper stayed because one screen using a mechanism
is not a reason to inline it again.

**The click that ends the gesture is swallowed by an explicit flag**,
never by inferring from the timer: `held` is null after an ordinary tap
too, so a check on it swallows every click.

**It is belt and braces in this browser, and that is written down
rather than left to be rediscovered.** A click's target is the nearest
common ancestor of the elements the pointer went down and up on — so
when a hold opens the history over the top, the finger lifts on the
veil, the click lands on the poster, and it reaches neither the card
nor the veil. Measured both ways: with the guard and without it, the
veil is up and the item unlogged, identically. The guard is kept
because that is a Chromium measurement of a rule engines do not all
apply the same way, and this repo has already shipped one bug that
reproduced on a phone and on nothing here. **A fix kept for a reason
is not the same as a fix kept because it looked necessary** — the
first version of this ate the click at the document, on a diagnosis
that turned out to be wrong.

### Two probes lied before either of them was right

**The first looked for the wrong element.** The history is a veil and a
glass panel, not a `.sheet`, so a probe asking for `.sheet:not([hidden])`
reported the hold doing nothing three times running — on a hold that
was working the whole time. It produced a plausible answer to a
question nobody had asked.

**The second put its own pointer on a scrim.** Tapping a NUMBER opens
the sheet that asks for one, and Escape left that sheet up longer than
the 240ms the check allowed — so the hold that followed landed its
`pointerdown` on the scrim and its `pointerup` on the card, and
reported as the hold not working. It waits for the sheet to be gone
now rather than sleeping past it. **A check that leaves a surface over
the screen is a check that breaks the next one**, which is the bar
contrast sweep's lesson in a second place.

**What it costs is the strip, and that was the argument against it.**
26 marks in 120px is four pixels a week, and a record you cannot read
is not a record. The three states are still drawn — the calendar in the
history sheet is where they live now, one press away.

**SIDE BY SIDE MEANS THE SAME BOX, and this got it wrong first.** Left
to itself a tile is as tall as what is in it, so a logged figure at
22px stood beside a "not yet" at 11.5 and the two read as a mistake.
The grid stretches its children and the card pushes its figure to the
bottom of whatever height the row settles on.

**`left: auto` is load-bearing on the tile's check.** The base `.chk`
is positioned from the LEFT for the schedule rows, so setting `right`
alone leaves both edges anchored — the tick drew over the glyph, seen
on the real app as a purple check sitting on a dumbbell.

### A test file has scopes, and a move is not a copy

Two self-inflicted faults in one pass, both of them this repo's oldest
bug in new clothes. `const cols` was already declared in the file and a
second one is a SyntaxError that reports as **"0 assertions across 1
files"** — the greenest-looking failure there is. And a script that cut
a block out and re-inserted it found the same anchor twice, so the file
ended up with two copies of one section and no closing brace. Both were
recovered by restoring the file from the last commit and re-applying
the edits in one pass, which is cheaper than unpicking them.

## The objectives are a sheet, and the now mark is a progress line

Two things went in one pass, and both are removals of a mechanism
rather than a redraw of one.

**THE FLIP IS GONE.** The objectives lived on the back of the day
panel and were reached by turning it over. A face you have to turn a
card to find is a feature named nowhere: it needed a card of the intro
to say it existed at all, and **every engine bug this app has had
about a composited layer drawing through a backface came from that one
mechanism** — the running row's sweep and the turn pill's foil rim each
came through the back on iOS, mirrored, and were reported twice.

`perspective`, `transform-style: preserve-3d`, `backface-visibility`,
the visibility delay of half the turn, the opacity fallback that
reached the compositor layer the paint-time properties could not, and
the rule pausing every animation on the face turned away — all of it is
gone with the thing it was guarding.

**The sheet is the surface every other secondary screen here already
uses**, it is one press from the head, and it draws in two dimensions.
The list itself is unchanged: `scObjBack` builds the same rows.

**The sheet's own title heads it.** `.ob-head` is dropped when the list
is built for a sheet — a heading under a title bar saying the same
words is the frame-inside-a-frame this project keeps taking out, in
type. **And the accent went with the heading**: it was the one heading
in the app that kept the red, because it named a list you had to turn
something over to reach. There is nothing to turn over, so a red title
on one sheet out of eight would be an exception with its reason gone.
The MARKS still wear the accent, which is the half of that rule about
the record rather than about a heading.

**A redraw re-opens rather than repaints.** Adding, removing and
re-ranking each open a sheet of their own and then call `scClose`, so a
redraw that only repainted an open sheet would find none and leave you
on the week — you would press the head again to see the thing you just
typed. `scSheet` replaces the body when one is up and opens one when it
is not, so re-opening covers both.

**AND `.wk-turn[hidden]` WAS NEVER WORKING.** The line above it ended
in a comment that swallowed its own selector, so the rule read
`.wk-flip.is-flipped .wk-front .wk-turn[hidden]` — scoped to a face
that was turned away, which is the one state the button was never in.
This file already warns that a CSS comment cannot be trusted to end
where it looks like it ends; this is that trap catching the very rule
written to fix the bug it describes.

### The sweep is a progress line

It was a 68px trail of the accent travelling across the running row
every 2.8 seconds, for ever — the only thing moving on a screen where
nothing else does, and it looped whether or not anybody was looking.
Reported as exactly that.

**What replaced it says something the sweep never did: how much of the
block is LEFT.** A 3px track on a third line under the row, filled by
the fraction that has gone. It is the same fact as the "3h 18m left"
beside the length, drawn.

**NOTHING ANIMATES, and nothing transitions either.** The width is set
on the half-minute pass that already moves the clock and marks the rows
behind you, so the mark STEPS. `transition: none` is said out loud,
because the app carries a global transition and a width set on that
pass would otherwise slide — the travelling mark arriving by the back
door.

**Built on every row, drawn by CSS on the running one.** A track built
`if (running)` exists on whichever row happened to be live when the
week was last drawn, which is the turn control's own bug.

**The old check's point survives, inverted.** It sampled the row twice
700ms apart and required the pixels to DIFFER, because a sweep that is
present and still looks correct in a screenshot. The claim now is the
opposite one and it is worth as much: a screen nobody is touching is a
screen that does not move. Same measurement, other direction. Beside
it, the fill is checked against the CLOCK rather than merely being
non-zero — a track stuck at 100% or at 1% is present, coloured and
wrong.

**And the row's figures go back to `--dim`.** This is the fourth time
the running row's colours were decided by what was drawn across it, and
the first time the answer is that nothing is.

### A check that changes the state of the app has to put it back

The bar's contrast sweep came back at **1.62:1** against a bar that had
not changed. Three runs went into that number: the glass was thickened
from 78% to 88% on a confident and wrong explanation, and the figure
did not move by a hundredth — which was the tell, and was read past.

The cause was an earlier section leaving a SHEET open, so the sheet's
own `--spent` text sat behind the "Today" label. The fix is that the
sweep now presses Escape and goes to the week before it measures
anything, and the glass went back to 78 rather than keeping a change
justified by a false story.

**What made it findable was making the failure say more than a
number.** The payload carries which label, its colour and the pixel
behind it now. A bare ratio tells you a check failed; it does not tell
you the app was in a state the check never meant to measure.

## The accent is gone, and the colour is in the tags

The wheel picked a hue, the hue was solved against the ground, and
that one colour then said everything: today's name, the running block,
a kept day, a done objective, a picked workout, a filled control, a
strong lift on Pattern. **One colour carrying eight meanings says
none of them** — the screen was a wash of one hue with a claim
somewhere in it, and which claim was a thing you had to already know.

**The chrome is neutral now.** `--red` is `--ink` on both faces —
white on the black page, near-black on the paper — so a title, a
filled control, a tick and a ring are all just the ink. `--g1` is
`transparent`: the gradient was the accent at a fifth strength, and
with no accent there is nothing for it to be. `--on-red` is `--paper`,
which is the same swap seen from the other side.

**COLOUR SAYS WHICH, AND ONLY A TAG SAYS WHICH.** Six hues on the
week and six on Showing up, one per thing: the three sessions
(`--s-m`, `--s-a`, `--s-e`) and the six items' own (`--t-train`,
`--t-walk`, `--t-read`, `--t-steps`, `--t-fuel`, `--t-water`). That is
the habits screen's rule arriving in the one place on this app that
was still spending a colour on whether.

### Three treatments, and the third is the one

**A SOLID pill first**, which was the loudest object on a page whose
whole job is the words. **Then an OUTLINE** — a ring at 72% of the hue
with no fill at all — and that was reported from the phone as exactly
what it was: *a pill corner, but nothing filling it in.*

**Both are the same mistake at opposite ends.** A tag's colour has to
read as an AREA, because the point of it is catching which session a
row is in without reading the word. An outline gives the colour a
perimeter; a solid gives it the whole card. A translucent wash gives
it an area at a volume that does not compete — which is the Notion
tag, and is what was asked for by name.

**22% AND 72%, SOLVED RATHER THAN PICKED.** The fill sits under the
label, so the two move together: every step of fill darkens the ground
the text is on and every step of text saturates it. Both halves were
run over all eighteen tag hexes — nine hues by two faces — against the
CARD each actually sits on rather than the page, and again over the
sixteen Now swatches against the PAGE, because a Now chip has no card
under it and that is a different ground for one declaration. 22 under
72 is the strongest tint whose worst pairing still clears 4.5:1: worst
**5.13:1** on the tags and **5.28:1** on the swatches.

**AND THE NOW CHIP WAS THE HOLDOUT.** It was the single filled chip in
the app, on the argument that the one thing happening earns the one
solid treatment. Set beside a Morning tag it read as a different
component rather than as the same one saying a different word, and the
note calling it "the one filled chip" was describing the exception
rather than making the case for it. **There are no filled chips now**,
the 999px pill went to the same 6px corner as the other two, and the
three are named in one rule so none of them can drift back alone.

**The ring's numbers are kept because they are why the wash was
measured that way.** At 46 the violet Evening ring composited to
**2.44:1** on the dark page while the amber beside it cleared 3.11 —
the shape of a failure a check on one hue would miss. 58 fixed the
dark face and left the light one at **2.58:1**. Nine hexes a face is
eighteen colours, and the face nobody is developing on is the one that
breaks.

**AND A STATE IS NEVER COLOURED.** `not yet` and `missed` wear the
flat neutral — `--tick-off` on the ring, `--spent` on the label —
because a tag that goes red when you have not done a thing is the
screen grading you, and this app has never done that. A tag takes its
hue only when it names a VALUE.

**AND THE SOLVER WENT WITH THE WHEEL.** A hundred and ten lines
stood under it: Ottosson's OKLCH transform written out by hand, a
bisection for the most chroma sRGB holds at a lightness and a hue, a
chroma cap taken off the default, the 6:1 floor, a cache per face and
the two grounds it solved against. Every line was correct and none of
it was reachable — there is no angle to turn any more. Dead code that
still parses is *a dead rule that still cascades* one language over:
it reads as a mechanism somebody might edit, and the first thing they
would find is that nothing calls it.

**The tags are literal hexes for the reason the solver cannot
serve**: a colour that says WHICH has to be the same colour every
time you see it, and a solved one is a colour that moves with its
ground.

## Two things you choose a colour for

The accent went and the chrome went neutral with it, which left the
app no colour of its own. Two objects turn out to have a WHICH after
all, and they are the two that were asked for.

**YOUR FACE, which is identity.** Which person this is, is the purest
WHICH there is — and it is the one setting here that TRAVELS: the
colour is pushed with your record, so a friend's board draws you in
it. That is what makes it worth choosing rather than deriving. It read
`--red` before, and `--red` is the ink, so left alone every friend
would have drawn you as a white disc and the setting would be one only
you could see.

**THE NOW CHIP, which is the one thing happening.** A state rather
than a judgement: this screen never says a day went well or badly, it
says a block is running. The row's ring and its progress line already
carry that claim in the ink, and the colour is the third register of
it.

**AND NOTHING ELSE READS THE TWO TOKENS.** That is the whole
discipline, because this is one press away from being the wheel again
under another name. `--red` is still the ink, so every tick, every
filled control and every title stay neutral. `--live` is read by one
CSS rule, the Now chip's; `--me` by no stylesheet at all, only by the
two places that DRAW your face — `scFaceIn`, and the push that sends
it. Asserted as the chrome NOT having moved, beside the two having.

**A colour each, not one shared.** One token passes every check
written about either on its own, and the bug it hides is the two
moving together — so pressing a swatch under Now is asserted to move
that colour AND to leave the other alone.

**A NAME, NOT A HEX.** What is stored is the swatch's name, so it
resolves per face — the only way one choice can be a bright chip on a
black page and a deep one on white. A stored name this build no longer
has falls through to the default, which is the rule `sched.view.v1`
and `sched.ty.v1` already keep.

**Eight swatches, sixteen hexes, and one set for both faces failed.**
A chip bright enough to stand off a near-black page is about 2:1
against a white one — the tag ring's lesson at a bigger size. So each
swatch is a PAIR, and what sits on it is `--paper` either way, which
falls out of the pairing rather than needing a token of its own: black
on the bright chip, white on the deep one. Worst measured 5.54:1 for
the label and 5.09:1 against the page.

**FOUR ACROSS, TWO DOWN, and that is measured.** One row of eight
needs 356px inside a sheet that has about 318, so the eighth wrapped
onto a line of its own and read as a mistake rather than as a palette.
The drawing is 34px and the press target is the 44px everything else
holds to, which is the objectives plus's own rule.

**A row of set colours rather than a wheel**, for the reason the tags
already gave: a colour that says WHICH has to be the same colour every
time you see it, and a solved one moves with its ground.

### A crash after 23:00, forty assertions from the end

The light face read `.row[data-id]:not(.is-past)` off whatever day
was drawn, which is TODAY — and `is-past` is set on today's rows
alone. Run after the last block of the seeded week the selector
matched nothing, the next line read `getBoundingClientRect` off null,
and the whole file went down forty assertions early on an app that
was in no way broken. **It failed on the CLOCK**: green all day, a
crash after 23:00, and it reported as `no summary` rather than as a
FAIL, which is the shape that looks like a broken build.

**This file has now written that lesson down three times** — the
running-row colour that only bit at certain hours, the per-card column
check that reported 0 on a finished row, and this. The answer is the
same one every time: measure a day the hour cannot reach. Tuesday's
card has no past row by construction whatever time it is.

**And a check that finds nothing now says so.** The lookup throws with
a sentence naming what it wanted rather than handing null to the next
line, so the next one of these reports where it happened instead of
forty assertions later.

**Two captions were stale and the render is what found them.**
*Drawn from your accent* named a thing that no longer exists, and
*Six cards on what this app does* had been four for two commits. Both
were a screen away from the change being made, which is the whole
argument for opening a screen other than the one you edited.

**The stored hue and the stored palette name are both removed on
boot**, not merely ignored. A key nothing reads is a second record of
a decision that no longer exists — the same answer the subtitle key
and the old rating scale got.

**A CSS comment cannot quote a close-comment marker, and it happened
TWICE in this very pass.** The comment above the tag rule lost its
terminator, which swallowed `.wk-sh b.m/.a/.e` — so `--tg` was never
set and every tag drew white. And the note reading THERE IS NO FLIP,
written one commit earlier, had lost its own: it ran on and ate the
comment under it. That one cost nothing, because what it swallowed
was itself a comment — which is the reason it survived a green suite
and a deploy.

**So it is a static check now**, and it should have been one three
faults ago. Comments do not nest, so a `/*` reached while already
inside one means either a comment quoting the opener or a comment
that never closed, and both are visible in the text without running
anything. `tests/names.js` scans every stylesheet and every inline
`<style>`, and names the two lines. Proved by re-breaking the flip
comment and watching it report `schedule/app.css:1135 a /* inside the
comment opened at line 1121`.

**Four times, and every one of them was in a comment written to
explain the rule underneath it.** The `.ic` rule vanishing and an
unsized `<svg>` filling its parent at 300x150; `.wk-turn[hidden]`
scoped to a face that is never in that state; the tags drawing white;
and this one. The browser test that catches the consequence is four
minutes and a screenshot away — the text check is a tenth of a
second, which is the same argument `days/`'s missing token made.

**And a hue scan that filters on `getClientRects()` measures nothing
when the view is put away.** The check that every coloured pixel on
the week belongs to a tag reported `tags: 0, stray: []` and passed —
a zero shaped exactly like a pass. It reads the elements regardless
now, which is the `!scRail.hidden` lesson in the other direction:
there, reading the property missed a layout fault; here, reading the
layout missed everything.

## The objectives are on the day, and the row is the way in

They were behind a 19px mark in the head's top-right corner. **A glyph
in a corner names nothing** — you had to be told the feature was
there, and it took a card of the intro to say so, which is the same
argument that killed the flip one round earlier. The corner was the
flip's replacement and it inherited the flip's real problem: the
objectives were invisible until you pressed something you had no
reason to press.

They are cards ON the day now, a row under the week strip, and the row
is the whole of the access. `scHeadTurn`, `#scHdTurn` and the
checklist-and-target glyph are gone — the mark was reduced five times
to read at 19px and there is nothing left for it to label, so it went
rather than being left to read as a mechanism somebody might edit.

**THE ROW SCROLLS SIDEWAYS, AND THAT IS AN APPROVED EXCEPTION.** It is
written up beside the rule it reverses. What matters here is that the
WRAPPED version was built and rendered first: at 390px every card
takes most of the width, so wrapping produces a COLUMN of cards — the
objectives becoming a second list above the schedule, three registers
tall before the day has started. That is what was looked at and
rejected.

**The bleed is not a detail.** The row runs past the poster's padding
so a cut card is cut by the SCREEN, which reads as *there is more*
rather than as a card that has been clipped. A peek that stops short
of the edge reads as a small card — the deck's own lesson, kept after
the deck went.

**THE PLUS IS PINNED FIRST, AND THAT IS MEASURED.** Written at the end
of the row, which is where a trailing control belongs in a list that
does not move, it sat **131px off the right edge with only two
objectives on the day**: the one control you need, behind a swipe. A
scroller has no end you can rely on being visible, so anything that
must be reachable goes at the start.

**THE EMPTY DAY IS A GHOST CARD, and three were rendered.** Drawing
NOTHING is silent — the row vanishes and there is no way in, which is
exactly the hole the corner glyph was filling. A bare `+ Objective`
chip says add something without saying what for. The ghost is a real
card's box with a dashed edge and a greyed tag reading *What matters
today*: the SHAPE of the missing thing, so it teaches the feature by
being it, and pressing it opens the sheet with the field already on
it. **On an empty day the ghost IS the add control**, so the plus is
not drawn beside it — two targets for one action on one row is the
arrangement Showing up removed once already.

**Its tag is the flat neutral, because a state is never coloured.** A
ghost names no objective, so there is no WHICH for a colour to carry.
Asserted as a grey with no channel standing out, which is the whole of
what stops this screen having an opinion.

**Tap ticks, double tap opens the sheet.** The week row's own gesture
and Showing up's own gesture, so there is nothing here to learn — and
`scDoubleTap` was already built, so this cost no mechanism. The sheet
is still where you add, re-rank and remove; only the door moved.
`touch-action: manipulation` is not optional on the card: this page
sets no maximum-scale, so a double tap is a ZOOM gesture on iOS by
default and the app would answer the second tap of its own gesture by
magnifying the screen.

**The row is OUTSIDE the day card.** The card is a scroller, so a row
inside it scrolls away on a long day and takes the only add control
with it. The objectives are the day's frame, not one of its items.

**`[hidden]` HAS TO BE SAID ONCE A THING TAKES A DISPLAY, and this is
the sixth time.** The row is a flex row, so without the rule it stays
drawn over Today and Friends, where there is no day for it to be
about. Measured as the BOX on every view, because reading the property
is what missed it each of the five previous times.

**The hue needed its own light-face twin**, for the reason the workout
hues did: read as a 22% wash under a 72% label, the dark face's pink
measures **3.75:1** on the light page. Same hue taken down until it
clears with margin rather than by a rounding error — **5.18:1**
against 5.75 on the dark. This repo has now shipped 4.74 twice
believing that was a margin, so the solver's floor is 5.15.

**A replace with two anchors put `scObjStrip(d)` where there is no
`d`.** `scDate(); scHeadTurn();` appeared in `scRender` AND in
`scSetView`, and only the first has a day in scope. It threw a
`ReferenceError` on every view change while the strip still drew
correctly from the render path — which is why it was caught by a
harness that COLLECTS pageerror rather than by looking at the
screenshot, and the screenshots looked perfect. **Assert the anchor
count, not just that the old name is gone.**

**AND A BACKUP FILE ATE THE WHOLE EDIT.** A probe meant to prove the
tick check bites did `cp schedule/app.js /tmp/app.js.bak`, broke the
file, ran, and copied the backup back. The shell's working directory
had been reset between the commands, so the FIRST copy failed with
*cannot stat* — and `/tmp/app.js.bak` already existed from a session
the day before. The restore then wrote a day-old file over an hour of
work, and reported success while doing it.

Three things came out of it, and the third is the one worth keeping:

- **A relative path in a multi-command line is a bug waiting for the
  cwd to move.** Absolute paths, or nothing.
- **A `cp` you do not check is not a backup.** The failure was printed
  and scrolled past, and the only signal anything was wrong was a sha1
  that did not match the fingerprint written minutes earlier.
- **DO NOT BACK A FILE UP TO BREAK IT. SCRIPT THE BREAK AND ITS
  INVERSE.** The bite test was redone as two exact string replacements
  — the second undoing the first — with **the sha1 checked back against
  the known-good value afterwards**. That has no backup file to go
  stale, no copy to fail silently, and it PROVES the restore instead
  of assuming it. Recovery was the same discipline: `git checkout HEAD
  -- schedule/app.js`, re-apply the edits in one scripted pass, and
  confirm the file hashes to the fingerprint `index.html` was already
  carrying.

## What you put in your head

Mind was the one tick on that screen with nothing behind it. Train
asks what you trained; Mind was satisfied by a Walk or a Read block
going green and then had no more to say — so a month of Mind ticks
recorded that you had done SOMETHING thirty times and could not tell
you what.

It is the workout deck's question for a different subject: **four
kinds, and the foot of the sheet names what it is about to file.**
Read and Podcast take a title, because those are the two where WHICH
thing matters. Walk takes nothing — an outdoor walk is the same walk
every time and asking which one is a form standing between you and a
tick. Journal takes only the words, because that IS the thing.

**What counts as Mind is the keyword table's answer**, not a second
list kept in step with it by hand. That is `scIsTrain`'s rule, and it
is why adding a word in one place makes the sheet appear here too.

**IT IS DELIBERATELY NOT THE WORKOUT DECK'S MACHINERY.** No deal, no
peel, no two cards fanned behind the front one. That is right for
choosing between twenty-two sessions and it would be a performance in
front of a text field. This was asked for as something small and
seamless, and four chips over a field is what that is.

**THE KIND CARD WAS BUILT AND CUT.** Each kind had a hue, a glyph and
a sentence, drawn as a tinted card under the chips. Rendered and
looked at, it said the kind's name directly under a chip that had just
said it, over a placeholder saying it a third time — **the same words
three ways in eighty pixels**, which is the duplication this project
keeps having to take back out. The four hue tokens went with it rather
than being left declared: the chips are the only place a kind appears
and a filled control in this app is white, so a colour there had no
WHICH left to say.

### The one place this app reaches off origin, besides friends

Covers come from Open Library (books) and the iTunes Search API
(podcasts) — both free, both keyless. **What leaves is the words you
type into the search box and nothing else**: not the block, not the
date, not the tick, not your notes. `scMindFind` is the only function
outside the friends half that builds a request, and it is called from
one place.

**AND NOTHING HAPPENS UNTIL YOU SEARCH.** Not on boot, not on a
render, not on OPENING the sheet — measured with the sheet up and
before a key is typed. That keeps the assertion that has guarded the
week and the tally since the friends half landed exactly as it was:
the strict page never types in that field, so it still sees zero.

**The debounce is a promise rather than a polish.** Every keystroke
would be a request off the device; 400ms and a two-character floor
make a typed title cost one or two rather than fifteen.

**THE TYPED TITLE IS THE BASE, NOT THE FALLBACK.** Every one of these
is somebody else's server: it can be down, slow, blocked, or simply
unreachable on a phone with no signal, and its response shape is not
something this repo controls. So *use what you typed* is offered above
the results and whatever the search did, and a failure says what still
works rather than that something broke. **The API makes a record
prettier and is never what makes it possible.**

**The drawn cover is UNDERNEATH the image, not swapped in on an
error.** A blocked or broken jacket degrades to a real cover instead
of to a hole, with nothing to time and nothing to fail. Its hue comes
off the title's own characters, so one book is the same colour every
time you see it — which is most of what a cover does at 44px.

**Read defensively at every field.** The mapper checks rather than
assumes, and the suite feeds it an entry missing the field it keys on:
a third-party shape changing must cost the covers, never the screen.

**A late reply is dropped.** `scMindFind` hands back its own sequence
number so the caller can record which search is live. Reading it off
`mindSeq` afterwards was the first version and it was off by one in
the only direction that matters — every reply then compared as older
than the request that produced it, so the field sat on *Looking…* for
ever while the fetch had already answered.

**I could not verify either API from the session this was built in.**
The egress proxy denies all general outbound traffic, so the response
shapes and the cover URL patterns come from knowledge rather than from
a measurement, and the suite stubs both. That is the probe lesson
arriving as an absence: **when you cannot measure the real thing,
build so that being wrong about it costs a picture rather than the
feature** — which is exactly what the typed-title base is for.

### And it is a tag on the row

A record you can only see by opening a sheet is a record you stop
keeping — the objectives' own argument, one feature along. The book or
the show by name, the kind's word where there is no title, never both.

**NOT `--t-walk`, WHICH IS MIND'S OWN HUE, and that was measured.**
The obvious pick is the colour the Mind tile already wears, and it is
wrong for the one reason a tile cannot see: this tag sits directly
beside the STATE tag, and Completed is `--st-ok`. In Lab, `--t-walk`
against `--st-ok` is **dE 12.7 on the dark face and 5.7 on the light**
— under the dE >= 12 floor this app already holds two colours on one
screen to, so a finished row wore two greens a shade apart and read as
one smeared tag. `--t-read` is **dE 93** from it on both faces, and it
is the honest colour anyway: this record is a book, a show or a page.
Asserted on composited pixels rather than by token name, so it holds
whatever either one is changed to.

**AND THE REPAIR IS WRITTEN BACK — the third time this hole shipped.**
`scMindLoad` normalised a damaged day and an unknown kind in memory
and never saved, so the repair was redone every boot and lost the
moment anything else wrote the key. `scClean` did it with block ids
and `scTrainLoad` did it with the summed estimate; this one was caught
by the check written for it rather than by a symptom, which is the
only reason it is a footnote instead of a section. Written back only
when something actually CHANGED, so an intact record costs no write
on every open.

**A note token has to be one no search term can contain.** The check
that the note never leaves looked for the word "indexed" — which is a
word in the query the test itself types into the search box, so it
matched the app working exactly as designed and reported a leak.
A filter that can match correct behaviour is worse than no filter.

### Two corrections, and both were about where the thing lives

**IT ASKED FROM THE WRONG PLACE.** The sheet hung off the tick of a
Read or a Walk BLOCK, and the record was keyed by block id. That was
wrong twice over. A question about your day does not belong on a line
in a timetable — Mind is one of the five things on Today, and *press
Mind and it asks what you put in your head* is the whole feature in
one sentence. And it could not be reached from that tile at all: the
tile's door refuses when more than one block feeds the item, because
Train's record is per block and a day with two sessions has no way to
say which one the answer is about. **The seeded week feeds Mind from a
Walk AND a Read**, so the gate that is right for Train silently closed
the only door that mattered here.

Mind's record is per DATE now, so there is nothing to be ambiguous
about and the question is always askable. The block doors, the
editor's standing row and `scIsMind` all went with it. **What blocks
FEED the tick is unchanged** and still lives where it always did — the
`from` list on the tally item.

**The row tag went too, and had to land somewhere.** Keyed by date it
would have drawn the same book on the Walk row and the Read row, since
neither is what the record is about. The tile carries it instead, at a
label's size rather than a figure's: 22px is for a number, and a title
at that size would be the loudest thing on a screen of six tiles.

**AND THE SEARCH FIELD WAS REBUILT UNDER THE CARET.** Every keystroke
called the sheet's full redraw, which replaced the whole body — so the
input was destroyed and made again between one character and the next,
taking the focus and the caret with it. It reported as **"it cancels
out my writing, I can only type one thing at a time"**, which is
exactly what it was.

The field is built ONCE per pass now and only what a keystroke can
actually change is repainted: the results, and the word on the foot.
That is why the sheet holds references to its own boxes instead of
rebuilding from the top — **a container you can repaint is the whole
difference between a search field that works and one that fights
you.**

**And `fill` would have passed on the broken build**, because it sets
the value in one go. The check types character by character and then
asserts the three things a rebuild takes away: the field still holds
what was typed, it still has focus, and the caret is still at the end.

**The ladder is Mind's own, and four across.** `.wc-min` is
`flex: 1 1 auto`, so a row that does not divide evenly lets its last
rung GROW to fill the line — eight rungs came out as seven and a
full-width 120, which reads as a mistake rather than as a ladder. A
grid cannot do that. The rungs start at 10 rather than the workout's
15, because ten minutes with a notebook is the ordinary case here, and
every kind's estimate is already one of them so the splice never fires
and a lone rung on a third row cannot happen.

### The covers landed, and one of them was a blank box

Reported working from the phone, which is the only place either API
could be measured — the session this was built in has an egress proxy
that denies all general outbound traffic, so every claim about Open
Library and iTunes up to that point was reasoning rather than
evidence.

**`default=false` IS THE WHOLE OF WHY A MISSING COVER WORKS.**
`covers.openlibrary.org` answers an id it has no artwork for with a
**blank placeholder image and a 200**, not a 404. So `onerror` never
fires, the `<img>` stays, and an empty white box is painted over the
cover this app drew — which reads as the artwork having FAILED rather
than as there being none. With the parameter a missing cover is a
genuine 404, the image removes itself, and the drawn cover shows
through as designed.

That is the whole "degrades to a real cover instead of a hole"
argument depending on a query parameter nobody would think to check,
and it is the shape of every third-party integration bug: the failure
case answered 200.

**AND THE ONES WITH ARTWORK COME FIRST.** Relevance order alone buries
them — Open Library returns a lot of editions and only some carry a
cover, so a search for a book you own could come back as six coloured
rectangles. Twenty are asked for, the covered ones are kept ahead of
the bare ones with **order preserved inside each half**, and twelve
are drawn. The top of the list is still the most relevant answers; it
is the most relevant answers THAT HAVE A COVER. Nothing is dropped —
a book the index has no artwork for is still there, below them.

**The service worker was ruled out rather than assumed.** Its fetch
handler returns early on any request whose origin is not its own, so
cross-origin calls pass straight through untouched and none of this
was ever a caching question.

## Which episode, and the first thing that needed the worker

The search names a SHOW. Which EPISODE is in the show's RSS feed, and
a feed is XML served by whoever hosts the podcast, almost never with a
CORS header — so a browser cannot read one. That is the whole reason
this route exists, and it is the only thing in the app besides friends
that the worker does at all.

**THE CALLER NEVER SUPPLIES A URL, AND THAT IS THE DESIGN.** The
obvious shape is `/feed?url=…` and it is an open proxy: anything on
the internet, fetched by your worker, reflected to whoever asked.
Point it at a metadata address and it is an SSRF; point it at anything
large and it is somebody else's bandwidth on your account.

So the request is a **numeric id and nothing else**, and the feed
address comes from Apple's own lookup rather than from the caller.
That does not make the URL trusted — anyone can submit a podcast whose
feed points anywhere — so it is still checked: https only, and no
loopback, private or link-local host. **Two gates, and the first one
removes the whole class rather than filtering it.**

**And nothing is reflected.** The body is never passed through; what
comes back is a handful of parsed fields, each truncated. An open
proxy that can only ever return thirty short strings is not one.

**PARSED BY HAND, AND NOT WITH HTMLRewriter.** That is the idiomatic
Cloudflare answer and it is exactly the wrong one here: it does not
exist in Node, and `tests/worker.js` runs the real worker file in
Node against a Map. Reaching for it would trade every automated check
on the worker for a nicer parser.

**A SCAN, NOT A REGEX.** `<item>([\s\S]*?)</item>` global is the
obvious line and it is the one that goes quadratic on a feed with an
unclosed tag — this is somebody else's file and it is allowed to be
broken. `indexOf` cannot backtrack. The body is read with a hard
ceiling rather than by calling `.text()` and hoping, because a feed
that streams for ever would otherwise hold the request open until the
platform kills it.

**Cached six hours.** A feed is a file somebody publishes twice a week
and this is asked for every time you open a show; the second ask
reaches nothing, which takes the repeat cost off both the worker and
whoever hosts the podcast.

### Two levels, and `pick` is not `show`

A book is chosen and done. A show is a place you have ARRIVED at — the
thing you actually did is one episode of it — so choosing one opens a
second level rather than answering the question.

They are separate variables because **Change has to mean "a different
episode of this show"** rather than "start the search again". With one
variable it can only mean the second, and re-picking would cost a
fresh search every time. The way back out is an ARROW, which is the
workout deck's own conclusion after it shipped an underlined sentence
beside a delete.

**THE SHOW IS ALREADY A COMPLETE ANSWER**, offered above the episodes
and whatever the feed did. That is the typed title's rule one level
down: the episode list is an enrichment and must never be the thing
standing between you and a record. A show the search gave no id for is
picked outright rather than opening a level that could never fill.

**The episode is the thing and the show is what it is by**, so they
land the way the record already reads: `t` is the thing and `a` is
what it is by. The tile then names the episode, which is the answer to
what you did.

**An absent fact is drawn as absent.** An episode the feed gave no
duration for draws no figure rather than "0 m" — a duration nobody
published is not zero minutes.

### The assertion that was wrong about its own subject

The SSRF checks included `/v1/pod/1200361736?url=http://169.254.169.254/`
and required a 404. That is not an attack that fails, it is **a
parameter that does not exist**: the route reads the path and nothing
else. Written that way it would have forced the route to start caring
about query strings in order to reject them — the right assertion is
that the answer is unchanged and the address in the query is never
fetched.

**AND A HELPER READ THE WORDS ON THE TILE INSTEAD OF THE RECORD.**
`openMind` has to untick before it ticks, so it needs to know whether
the tile is already on — and it asked whether the tile's text matched
any of "logged", "Frog", "indexed" or "Kept", which is a list of the
titles the assertions above it happened to log. The moment one filed
an episode called something else, the helper decided the tile was off,
pressed once, turned it OFF, and the sheet never opened. Forty
assertions died on a fixture detail.

That is the same trap as a palette name nothing matches and a workout
key nothing resolves: **an identifier in a fixture is a reference
nothing type-checks, and the failure mode is always green until it is
not.** A tick is a record. Ask the record.

## The sheet, cleaned up on report

Reported as messy from a real screenshot: the length ladder sitting
above the note on every visit, "Which book" over a field reading "Eat
That Frog…" as if that were an instruction, and nothing to press
before you had typed a character. Three changes, none of them a
redraw of what was there.

**THE LADDER IS A STATE OF THE FOOT, NOT A ROW ON THE SCREEN.** It sat
between the pick and the note on every open, which is one control too
many on something meant to be a tap and a sentence. `Log` asks now:
the first press replaces itself with the ladder in the SAME place —
`asking`, a var on the foot rather than a second screen — and a rung
both answers the question and files the record. Skipped entirely once
a length is already known, which is every second time you log the
same kind of thing, because the record from last time is what set
`saidMin` on the way in.

**AND A WAY BACK, WHICH THE FIRST CUT DID NOT HAVE.** With no `Not
now` and no `Take it off` while asking, the length step was a dead
end — Escape or a swipe would abandon the pick and the note along with
the question, which is the whole record thrown away for changing your
mind about one figure. The same back arrow the episode level already
uses, this time beside its own label rather than a row of its own.

**SEARCH, THE SAME WORD FOR EVERY KIND.** The label and the
placeholder used to name the kind — "Which book" over "Eat That
Frog…" — and one example sitting alone in a field reads as an
instruction to type THAT rather than as a placeholder. Both say
"Search" now, on every kind that has one.

**AND SOMETHING TO PRESS BEFORE YOU HAVE TYPED.** An empty field over
an empty list reads as broken rather than as waiting. `MIND_POPULAR`
is six lines of the app, one book and one podcast list, written in the
same way `MIND_KINDS` is — not fetched, not ranked by anything, just
there. Tapping one picks it outright with a drawn cover, the same
trade the typed title already makes: there is no id here to ask a
search for a real jacket with, and typing over the list is what
reaches the real one. **Costs no network to show** — checked the same
way the sheet opening does, before a character is typed — and typing
replaces it; clearing the field back to empty brings it back.

## The Now colour is fixed, and Mind has a wall

Two requests, and both take something specific away or add it back in
a shape the rest of the app already has.

**THE NOW SWATCH ROW IS GONE.** It was the second row under Settings,
"the mark the whole screen orients around is worth making yours the
way your own face is." Taken away on request: one row of swatches now,
"Your colour" alone, and the running row is Amber wherever it is, on
both faces — `scPickDflt` is `scPickHex` with no key to read, resolved
to the DEFAULT swatch rather than to whatever a phone might still have
stored. The old key is swept on boot rather than left: a preference
for a control that no longer exists is a second record of a decision
nothing can act on.

## Mind's history is a wall, not a heat map

Every other item on Showing up opens the same 26-week calendar —
ticks, kept against missed, which is the right picture for a thing
you either did or did not do. Mind is not that: what you read has a
COVER, and a heat map of dots would throw away the one thing this
record has that the others do not.

**THE FRIENDS BOARD ALREADY SOLVED THIS, FOR A DIFFERENT WALL.** "A
profile is a WALL, not a second feed... three across, square, and the
photograph fills its tile." Reused rather than redrawn — `.mn-hist-t`
is `.fp-t`'s own shape, and the reasoning is the same one level up:
a profile wants the SHAPE of what somebody has done, and the words
are one press in.

**THE DOOR IS THE ONE EVERY TILE ALREADY HAS.** No new gesture: the
double tap that opens the 26-week map for the other five opens the
wall for Mind. `scOpenHist` branches on the item id and nothing about
the press changes — only what is on the far end of it.

**TWO FIGURES, AND NEITHER IS A STREAK.** "A streak is a tick's
figure, and only a tick's" — it counts days you RECORDED something,
which for Mind would be a fact about your logging rather than about
what you read. What the record actually carries instead: how long you
gave to it, and how many entries carry a note.

**A TILE IS A WAY IN, NOT A SECOND READ-ONLY PICTURE.** Tapping one
opens the same editor a fresh log does, handed a PAST date instead of
today's — it already reads whatever is on that day and writes back to
it, so a second, read-only sheet would only drift from the one that
can change the record. `scMindAsk(day)` was already general over any
date; the wall is the first thing to actually call it with one.

**AND A REAL RENDER CAUGHT A BUG BEFORE ANY TEST DID.** Walk and
Journal have no title — asking a search for one would be a form
standing between you and a tick, which is why those two kinds have no
`ask`. Drawing a cover off an EMPTY title gave both the same lone dot
(`scMindInit('')`) on the same fixed hue (`scMindHue('')`), so a walk
and a journal entry were indistinguishable tiles on the wall. Screenshotted,
not reasoned about — the two red squares with a period in them were
the tell. Fixed by keying titleless entries on the KIND instead: its
own glyph stands in for the initials, and its own hue for the hash,
so Walk and Journal are as easy to tell apart as any two books are.

**THE STAT LENGTH FORMATTER WAS TWO FUNCTIONS PRETENDING TO BE ONE.**
`scMindDur` takes SECONDS, off a podcast feed's own duration field.
The history wall's total is already in MINUTES — the ladder only ever
writes 10 through 120 — and calling `scMindDur` on it would divide by
60 a second time: 45 minutes logged would read as "0 m" on the wall
that is supposed to prove you gave 45 minutes to something. Split into
`scMindFmtMin`, which both now call, so the unit the wrong call would
silently swap is not a unit either of them has to reason about again.

## A cover is drawn inside a sheet, and the sheet starts off the screen

Reported as "titles not showing," and the screenshot showed titles —
every one of them, correctly, in the Popular list. What did not show
was the artwork: real covers never arrived, not even for books
everybody has heard of, while the drawn fallback covers (initials on
a hue) worked every time. That split is the tell — the network call
that finds a book was fine, and something after it, specific to an
actual image, was not.

**`loading="lazy"` INSIDE A `.sheet` IS THE BUG, AND IT WAS IN THREE
PLACES.** Every image this app builds — a Mind cover, a friend's post,
a profile wall's tile — is built inside `.sheet`, and `.sheet` rests
at `transform: translateY(100%)` — fully below the viewport — until
`.is-open` animates it up. WebKit decides whether an image is "near
the viewport" from where it sits at the moment it is evaluated, and an
element sitting off-screen by TRANSFORM can be judged not-near and
never fetched at all, even once the sheet has visibly slid up over it.
It was never one mistake; the same `img.loading = 'lazy'` line had
been written at all three of this app's image call sites, because it
reads as the obviously-correct thing to do on a small thumbnail.

**CHROMIUM DOES NOT REPRODUCE IT, PROBED RATHER THAN ASSUMED.** A
minimal page — one `<img loading="lazy">` inside a box resting at
`translateY(100%)`, served locally so the network is not a confound —
loaded the image before the transform ever ran, on this browser,
regardless of the attribute. That is the same shape as the edit
sheet's time-field overflow: the only browser on this machine cannot
show the bug, so the fix is reasoned from the mechanism rather than
proven here, and the proof has to come from the device that has it.

**THE STATIC CHECK ALMOST FLAGGED ITS OWN EXPLANATION.** The first
version matched `loading\s*=\s*['"]lazy['"]`, which is exactly as
happy to match the PROSE in the comment explaining the fix — `NO
loading="lazy"` — as it is to match a real `img.loading = 'lazy'`
assignment. Tightened to `\.loading\s*=\s*'lazy'`, the property
assignment this file's own convention always writes, which the
comment's double-quoted mention does not contain. A check that flags
its own explanation is worse than none, and this repo has shipped
that exact shape of bug before, in a CSS comment quoting its own
closing marker.

**THE CHECK IS A GUARD AGAINST REINTRODUCING THE MISTAKE, NOT PROOF
THE FIX WORKS** — said so in the comment beside it, because the two
are different claims and this repo has conflated them before. Proven
to bite by putting the line back and watching it fail, then taking it
out again.

## Popular wears real jackets, and the promise was re-stated rather than relaxed

Reported twice — *titles not showing*, then *still only showing this
no real covers* — and both screenshots were the **Popular list**,
which had no real covers by design. Six lines written into the app
with no id to ask a search with, so every one drew its initials on a
hue. That was a correct reading of *the API makes a record prettier
and is never what makes it possible*, and it was still the wrong
answer: the whole point of showing something before you have typed is
that it looks like the thing you are about to find.

**AN ISBN AND A SHOW ID ARE PART OF THE LIST, NOT A LOOKUP.** A book
carries its ISBN, so its jacket is a URL this repo can write out —
`?default=false`, so a wrong number 404s and the drawn cover shows
through, which is the same trap that cost the search a round. A
podcast carries a numeric show id, and artwork is not derivable from
one, so the six are fetched in **ONE batched lookup** rather than six:
`itunes.apple.com/lookup?id=a,b,c`, cached in `popArt` for the life of
the page, with `paint()` called back only if nothing has been typed in
the meantime. Written into the app either way — what is fetched is the
picture, never WHICH six.

**AND IT BROKE THE APP'S OLDEST PROMISE, WHICH IS THE DANGEROUS
PART.** *The week and the tally reach nothing at all* is the line the
whole friends split exists to keep — and pressing Mind on Today now
opens the picker, so the tally reached six jackets. That is not a test
to relax quietly: it was put to the person who owns the app, with the
alternative spelled out (jackets only once you tap the field, which
keeps the line byte for byte and means anybody picking straight off
the list never sees one). The covers were chosen and the line was
rewritten to say what it now guarantees. **The allowance lives at the
top of `tests/schedule.js` and every off-origin check in the file
reads it**, so there is one place to widen and one place to argue
about.

**A NARROWED CHECK NEEDS A POSITIVE HALF OR IT IS A HOLE.** Six drawn
rectangles pass *nothing leaked* perfectly, which is exactly the build
that was reported. The count of `<img>` in the Popular list is
asserted beside it, so the two halves together say what was actually
asked for: real jackets, and still no search.

**A BLOCKED IMAGE IS A FACT ABOUT THE SANDBOX, NOT THE APP.** Egress
here is denied outright, so the six jackets logged six
`ERR_TUNNEL_CONNECTION_FAILED` console errors and took four *nothing
threw* assertions down with them. They are stubbed with a 1x1 gif in
every context that opens Mind — which does NOT hide them from the
off-origin checks, because `page.on('request')` fires whether or not a
route answers. Relaxing the *nothing threw* checks instead would have
been the mistake: those are what catch a real fault.


### A popular hit is a hit, and it was two objects wearing one shape

Reported as *the cover isn't showing once I click it now* — the
jackets drew in the list and vanished the moment one was pressed.
Nothing was wrong with the covers.

**THE POPULAR HIT BUILT ITS PICK BY HAND**, with `c: ''` written into
it, and that was correct for exactly as long as Popular had no
artwork. The day the jackets landed it became the one line that threw
them away — and the drawn cover underneath is what made it read as
deliberate rather than broken, which is the same thing that hid the
Open Library placeholder for a round.

**The same line dropped the ID, which was the quieter half.** A show
pressed off Popular logged the show; the identical show pressed off
the SEARCH opened its episodes. One object, two behaviours, decided
by which list you happened to reach it from. It is the search hit's
own two lines now — `openShow` on a podcast with an id, otherwise the
pick with `h.c` — so there is no second place for the two to drift
apart.

**A CHECK THAT CHANGES THE STATE OF THE APP HAS TO PUT IT BACK**, and
the new block did not. It opened the episode level and stopped, so
the day ended with no record — and the section under it reads
`Object.keys(o)[0]` to find a day to damage, wrote a key literally
named `undefined`, and failed four assertions about a fall-through
that was working perfectly. It files the episode now.

### The Workouts fixture read the wrong clock, and it passed on one day a year

Six assertions went red at midnight, four hundred lines from anything
that had changed, on a screen the edit could not reach. Proven not to
be the change by running clean HEAD after the rollover and watching
the same six fall over.

**`d0` was NODE's clock and the page has been frozen at 2026-09-01
since line 1124.** The two agree on exactly one real date — the one
the fixture was written on — and on any later one `back(2)` lands
AFTER the page's today. `scWorkAll` walks backwards from that today,
so it never visits the day, and one Chest disappears: **7 of 8, 14
sessions of 15, and a 47-minute mean where 45 is the entire point of
the fixture** (four at 30 and four at 60 average to a figure in
neither input; three and four average to 47).

**The app was right the whole time**, which is what a probe settled in
thirty seconds: told the same date, it draws 8 and lights 8. This is
*both clocks have to be frozen together* in the other direction, and
it is the fourth time this file has recorded a check that only passes
at certain hours. The fixture reads the page's own `Date.now()` now,
so it cannot drift from the clock it is measured against.

## The running row counts down, and a finished one has no length

Reported as doubt rather than as a bug: *is this actually moving with
the time? I swear I've just seen it at halfway and we're not even
halfway in yet.* Measured two ways before anything was changed —
reloaded at eight points across a block, and stepped through the app's
own half-minute pass with no reload — and the fill was **exact at every
one of them**: 11.7, 25, 38.3, 50, 75, 86.7, 98.3 against truth,
including the hand-off to the next block. The screenshot agreed with
itself: 9:23 into a 9:00–10:00 block is 38.3%, and the bar measured 38.

**SO THE BAR WAS RIGHT AND NOBODY COULD TELL, WHICH IS ITS OWN
FAULT.** There was no figure anywhere on the row — the length, and
nothing else — so the bar was the only statement of the fact with
nothing to check it against, and a fill between a third and a half is
genuinely hard to read. The note in this file claiming the line was
"the same fact as the *3h 18m left* beside the length" described a
figure that had never been built.

**IT REPLACES THE LENGTH RATHER THAN JOINING IT.** Two figures about
one block, one of which you can do nothing with, is the duplication
this project keeps taking back out — and on the row that is running,
the length is the one you cannot act on.

**`e - scNowMin()` IS ALREADY THE CEILING**, which is what stops it
ever reading "0 min left" on a block still going: the clock floors to
its own minute and every block ends on one, so at 9:23:45 of a block
ending at 10:00 it is 37 with 36.25 genuinely left, and the row stops
being live on the same tick the figure would reach zero.

**NOT `scDurShort`.** That reads a length and prints "1.5 h", which is
right for a figure you plan against and unreadable as a countdown —
nobody says an hour and a half is one point five hours left. A
countdown is spoken in the two units it has.

**And it is written on EVERY pass, not when the state turns over.** A
block that has just finished has to get its length back, and keying
the restore off the class change would put it on whichever row
happened to change.

### A block behind you has no length

Done or missed, the figure carries nothing and the tag beside it is
the whole of what the row still has to say.

**THIS DOES NOT REVERSE THE RULE THAT PUT THE START BACK, AND THE
DIFFERENCE IS THE COLUMN.** The start lives in a gutter, so hiding it
leaves a hole and three holes down a morning read as missing data. The
length is a property inline with the tags, so taking it out closes up
and leaves no gap at all.

**In CSS, not in `scLive`.** `is-done` is set at RENDER and on every
day of the week, while the live pass walks today's rows alone — a rule
there never visits the block you ticked on Thursday.

**The check that guarded the length was reading the STRING.** A
`display: none` element still returns its textContent, so "every block
prints its length" passed on a build where not one of them was drawn.
It measures the box now.

**And it planted the two states rather than waiting for them.**
Written as a filter over whatever was on screen it read `gone: []` and
failed: `is-past` is set on TODAY's rows alone and the day open there
need not be today, so it only had something to be true of at certain
hours on certain days. That is the shape this file has now recorded
four times. WHEN the app sets those classes is asserted elsewhere at
length; the claim here is only that a row wearing one draws no length,
so the class goes on, the box is read, and the class comes off inside
one evaluate — with the length asserted BACK afterwards, so a rule
that hid it permanently fails too.

## No edge in this app is broken

The ghost objective and the plus beside it were dashed, on the usual
reading that a broken edge draws a thing that is not there yet.
Reported from the phone as *those split lines... can we just have a
complete border*, which is exactly what it is: at 14px of radius the
dashes break across the corners, so the box never closes, and a row of
short marks is the loudest thing about a card whose whole job is to
sit quietly behind the schedule.

**What still says the card is empty is that it has no GROUND** — no
fill and no shadow, where every other card in this app has both —
which is read without reading an outline at all.

**Both edges changed, and that is one decision rather than two.** They
sit side by side, so a dashed edge against a solid one reads as a
mistake in the drawing rather than as two states.

**Asserted over EVERY element on every view, not as two selectors.**
That is this file's own conic-gradient rule: a treatment comes back one
element at a time, and a check naming the two boxes that have it today
walks straight past the third. All four sides, because a
`border-bottom` is as dashed as a `border-top`.

**NOT over the friends board.** The first version swept it and would
have claimed a code and made the first request this page is allowed to
make — breaking the assertion the whole file is built around. A check
that has to break the app's central promise in order to run is a check
that has to be narrower.

**AND IT HAS TO HAVE SEEN AN OUTLINED BOX.** "No edge is broken" is
vacuously true of a screen with no drawn borders at all. The two
outlined boxes are the ghost and the plus and exactly ONE is on screen
at a time — the ghost IS the add control on an empty day — so what is
counted is drawn borders rather than either selector.

**The bite proof failed first, and the probe was what was wrong.**
Planting a dashed edge on `.obs-add` reported nothing, which looked
exactly like a blind check; `.obs-add` does not exist on an empty day.
Planted on `.row` the same scan found five instantly. Chasing a proof
that failed for the wrong reason is what turned up the vacuity hole —
which was real, and was not what the proof was about.

## A profile, and the oldest rule reversed

Asked for as a friend's page worth opening: their picture, a bio,
their goals as the tags they already are, their workout stats "just
like how we have our own", and what they have read — "obviously, if
you wanna share it, you just toggle it... everything should be able to
be hideable. And if this goes against any rules, change those rules."

**IT DOES GO AGAINST THE OLDEST ONE.** The line was that a COUNT may
leave and a LIST never may — *a count says you showed up and a list
says what your day is, and the second is the thing this app exists not
to send.* Books, sessions and objectives are all lists, so a profile
cannot be built under it. What replaces it is narrower than "anything
goes" and wider than what it replaces: **NOTHING LEAVES UNLESS YOU
TURNED IT ON.** One switch per thing, every switch OFF until you touch
it, and all four on one screen so what you are sharing is something
you can read in one go rather than infer from four places.

**AND THREE THINGS STILL HAVE NO SWITCH**, because a switch would
imply they are on the table. The WEEK never leaves: it is the shape of
your life and it is the one record this app has never sent. How a day
FELT never leaves, which was already its own rule. And the NOTE on a
Mind entry never leaves — the title is what you read, the note is what
you thought, and only the first is a fact about a book. Asserted
against the WHOLE record rather than a field, with tokens no title can
contain: the note check's first version looked for "indexed", which is
a word the test itself types into a search box.

**The bio is its own switch**, and that is the one place a switch
would be furniture: a sentence that exists only to be read by somebody
else is shared by being written and taken back by being cleared. A
field that does nothing until you also find a toggle is two controls
for one intention.

**ONE SWITCH SENDS ONE THING**, asserted per switch rather than by
turning them all on — "everything arrives" passes on a build where any
switch sends everything, which is the bug the screen exists to make
impossible. And an OFF switch sends the EMPTY SHAPE rather than
omitting the key: a reader cannot tell a field somebody turned off
from a field this build did not have, and the first has to overwrite
what is already on the server.

### The almanac

Chosen from ten treatments rendered over the real app at 390x844 and
read at 1:1. The first five were one idea five ways — a head, then
stacked sections — which is one mind converging, and the second round
came from deliberately distant structures: the app's own stops, a
passport, a year grid, a typographic ledger, and their column against
yours.

**TIME FIRST.** A year of days answers *are they actually doing this*
in a way no figure can — two people with the same streak look nothing
alike over twelve months — so the grid is the page and everything else
hangs under it. The two 26px figures that used to open the sheet are
one line now: they summarise the picture directly below them, and a
summary above the thing it summarises is the duplication this project
keeps taking back out.

**A YEAR IS 371 BYTES, NOT NINE KILOBYTES.** Written as
`{ "2026-09-04": { t: 3, b: 5 } }` a year is about 9KB of a record
that shares a 96KB ceiling with thirty logs; as one digit a day it is
371 characters. Oldest first, so the grid reads the way it is drawn.

**LIT OR NOT, AND NO RAMP — which was got wrong first.** The count
went in as OPACITY, which is precisely the mistake the month strip's
own note was written against: size was chosen over opacity there
because a diluted accent measured 1.30:1, and *diluting a colour that
already fails only makes the number worse*. A strip can answer that by
varying height; a year grid cannot, because every cell is the same box
— and at four pixels a five-step ramp is invisible anyway. So the mark
is binary and every lit day is drawn at the one strength `scCrown` has
already solved to clear 3:1 on YOUR page. What it costs is real: the
grid says whether, not how much, and the figures above carry how much.

**The check moved rather than went.** It measured a lit bar of the
thirty-day strip; the claim is identical and only the drawing changed,
so it reads a lit cell of the almanac now. Three other checks moved
the same way — a year of cells where there were thirty, one flat
colour where there was a size ramp, and every heading rather than a
count of two, since sections come and go with what somebody shared.

**AND IT MEASURED THE WRONG PIXEL.** The ground sample was 14px above
the cell, which on this sheet lands on the MONTH LABELS: it read
`[140,140,148]`, which is `--spent`, and reported **1.28:1 on a mark
drawn at the full accent**. The 2.5px gap between two cells is the
sheet's own ground and is five device pixels wide, so its centre is
clean — 7.5:1 to 10.7:1 across four accents. A check can be wrong
about WHERE it looks as easily as about what it looks for, and the two
are indistinguishable from the output. The Pattern axis made this
exact mistake once already.

**The worker CLAMPS every new field rather than trusting the client.**
The 96KB ceiling stops a record being enormous, which is not the same
as these fields having a shape — and the client is the one part of
this anybody can replace. A bio to 140, a year to 371 digits with
non-digits stripped, six goals, six sessions, twelve books. Clamped,
never rejected: a record a little too long is somebody on an old
build, and dropping their whole day over it is the harshest possible
reading.

**`.sheet .pf-gt`, NOT `.pf-gt` — the fifth time.** `.obs-t` sets its
own `--tg` further up the file, so at equal specificity the later rule
wins however this one is written. It shipped one render with the new
class sitting on the element doing nothing and every goal tag drawing
pink. A screenshot caught it; the cascade did not.

## The caption leads, and the picture opens

Reported from the feed: the caption belongs "up top underneath your
name", and the image should open full.

**The caption sat UNDER the photograph**, which is where one goes on a
printed page and the wrong way round here: the card crops to a square,
so on a phone the words were most of a screen below the name that owns
them and you read the picture with nothing to read it against.
Asserted as BOXES rather than source order — a rule that reordered
them visually would pass any check on the DOM, and an element moved in
the source and pushed back by CSS is the same bug from the other side.

**The picture is a BUTTON**, focusable, named, and a sibling of the
post's delete rather than its descendant, because a button inside a
button is invalid and collapses to one press. `background: none` is
load-bearing on it for the reason `.row` already records.

**CONTAIN, NOT COVER.** The card crops to a square and the viewer is
the screen that does not, which is the entire reason to press it — a
viewer that cropped the same way would show you nothing new.

**BUILT AND REMOVED, NEVER HIDDEN.** A full-screen surface put away
with the `hidden` attribute has broken six times in this app — the
rail, the page dots, the toast, the intro, the objectives row — every
one of them invisibly, because an author `display` outranks the
browser's own rule while the attribute goes on being set correctly. An
element that is not in the document cannot swallow a press. Asserted
as the node being GONE rather than not drawn. It takes Escape before
the sheet underneath, which is the history veil's rule one layer up.

### Three runs failed for reasons that were not the code

**A check that changes the state of the app has to put it back, and it
caught me a third time.** Pressing a switch does not close the profile
— it is a setting, not an answer — so the sheet was still up when the
next step reached for the row underneath it. Playwright named it
exactly: *the sheet's subtree intercepts pointer events*. Every open
goes through one idempotent helper now.

**A friend planted in the list but not on the SERVER is a friend the
app goes and fetches.** Two plants across two reloads asked the stub
worker for records it did not have, and three 404s reached the console
check that guards this whole section. Seeding both is the more honest
fixture anyway: it exercises the real pull rather than only the copy
kept for painting offline.

**AND `tests/run.js` PRINTS `name: 'TimeoutError'` AND DROPS THE
STACK.** Three runs reported nothing usable. Running `tests/
schedule.js` directly against a standalone server keeps Playwright's
full error, which named the selector in one go — worth fixing in the
runner, and not fixed here. Twice in the same stretch a monitor
watched the shell wrapper's pid rather than node's, which makes a
still-running suite look finished.

## Nobody has a face until they set one

The avatar was a coloured disc with two eyes and an offset mouth,
generated from a colour you picked out of eight swatches. It is the
grey silhouette every other app uses now, and there is no colour to
choose.

**A PICTURE OF NOBODY IS WHAT AN EMPTY AVATAR SHOULD BE.** A generated
face is a small claim about somebody who has not made one — and it was
a different face per person, which made it look like a decision they
had taken. Two marks: a head and a pair of shoulders.

**THE SHOULDERS RUN OFF THE BOTTOM EDGE**, which is the whole of what
makes it a person rather than a lollipop: the picture is clipped to a
circle, so a figure ending inside the box reads as two separate
shapes. Asserted on the path, so a later tidy-up cannot tuck it in.

**The flat neutral, and the pair is measured.** `--tick-off` under
`--spent` — the two this app already uses for a mark on a neutral
surface — at **3.38:1 on the dark face and 3.33:1 on the light**,
against the 3:1 a graphic needs. Asserted as NOT `--me` as well, since
"it is grey" passes on a build where the chosen colour happens to be.

**A FRIEND'S FACE IS THE SAME SILHOUETTE, which it was not.** Theirs
was drawn in the colour they chose, and that was the whole reason
`acc` travels with a record. Their colour has not stopped travelling —
it is still what the almanac's lit days are drawn in — but an avatar
nobody chose says nothing, so it says it in the neutral.

**And the swatch checks went with the swatches.** Sixteen hexes were
measured, eight a face, each held to 4.5:1 for its label and 3:1
against the page. Both are checks on a control that does not exist,
and sixteen assertions about nothing are worse than none. What the
light-face half was FOR survives: that is where the one-set-for-both
mistake was caught, so the light context measures the SILHOUETTE now —
the one drawing that changed.

**The stored key is removed on boot, not ignored.** A preference for a
control that no longer exists is a second record of a decision nothing
can act on: the same answer the old palette name, the subtitle key and
the Now colour all got.

## Seeing your own profile the way a friend does

A row of switches says what you have agreed to. It does not say what
somebody SEES, and those are different questions — which is the whole
reason this exists.

**ONE DRAWING, TWO CALLERS.** `scProfileBody` is the friend sheet's
body, and the preview goes through it. Written as a second rendering
the two drift, and a preview that has drifted is worse than none,
because the entire point of one is being true.

**IT IS THE PAYLOAD, NOT THE RECORD.** Built from the same builders
`scPushNow` uses, gated by the same switches — so a section you have
turned off is absent here too. Asserted as the switches DECIDING it:
two on and two off, and the two that are off have to be missing.

**It reads `share` rather than the last thing pushed**, because the
push may not have happened yet: you flick a switch and look, and a
preview waiting on the network would be answering the previous
question.

**No Remove on it**, which is the one control a preview must not have
— removing yourself from your own preview cannot mean anything, and a
control that exists and refuses is worse than one that is not there.

**And the way back is a LEVEL, not a close.** Shutting it would land
you on the board with the switches two presses away again.

## Habits of your own

The six are CODE and stay code: each has a made thing behind it —
Train asks what you trained, Mind asks what you read and goes and
fetches the cover — and none of that can be generated from a name
somebody typed. What this adds is a seventh KIND of row: one you name,
that keeps a tick or a number, and that everything already built reads
without knowing it is yours.

**NO PRESET LIST, and that was decided rather than skipped.** A grid
of ready habits was built and rendered first, and it is the fastest
way in: tap one and it exists, no typing at all. It was rejected for
the reason it works — *a list tells you what to care about*, which is
the opposite of how the six were chosen. You type a word instead.

**THE KIND COMES FROM THE NAME**, the way a block's glyph already
does. It is a CONFIRMATION rather than a question — a sentence saying
what it worked out, with one row of three under it to correct — and
the guess only moves while you have not corrected it, because typing
on must not undo you. Anything the table does not know falls to a
TICK, which is the safe end: a tick can become a number later and no
day is lost either way.

**ONE LIST, SO NOTHING HAD TO KNOW.** `scItems()` is the six plus
yours, and the grid, the count, Pattern's factors, the friends push
and the history all read it. A habit of yours is a row of the same
shape `TALLY` already had — `{ id, n, k, unit }` — which is the whole
reason this was affordable rather than a parallel system with its own
everything.

**THE COUNT SAYS HOW MANY YOU HAVE.** "1 of 7 today", never "of 6".
Adding a habit makes today harder and the figure has to say so; a
constant there would be the screen lying about what it is counting. A
habit can opt out with a switch, which is the exception rather than
the default.

**THE COLOURS ARE BORROWED, NOT INVENTED.** The six tally hues are
solved to sit ΔE ≥ 12 from each other AND from the four session
colours, so a seventh would have to be solved and a tenth may not
exist at a comfortable distance. Yours take the seven WORKOUT hues:
already literals, already measured as a 22% wash under a 72% label,
already used as a tag on the week's rows. Stored on the record rather
than keyed by position, so a habit keeps its colour when you remove
the one above it.

**NO NEW GESTURE.** A tap logs and two taps open the record; a third
would be a long press, which this app deleted on the grounds that two
gestures for one screen is a control answering the same question
twice. So the pointer route to a habit's settings is inside its own
history — and both routes have an off-screen button beside them,
because a route only a gesture can reach is a route half the people
using this app do not have.

**THE HISTORY IS THE ONE THE SIX ALREADY HAVE**, and bars were shown
and not built. The 26-week calendar already serves the built-in
NUMBERS — Steps, Fuel and Sleep all open it — so giving a custom
number bars would make yours behave differently from Steps. Bars are
worth having; they are a change to every number, which is a different
decision from this one.

**AND TWO HABITS DREW THE SAME GLYPH.** Cold plunge and Charting both
came out as the generic mark: the keyword table knew `chart` and the
name was `charting`, which a word boundary does not match, and it had
never heard of a plunge. *Two glyphs with one silhouette is worse than
a glyph missing, because the row is then confidently wrong* — and this
was worse still, being the SAME glyph twice. The habit-shaped words
went in and two glyphs with them: a thermometer reading LOW rather
than a snowflake, because the workout deck already rejected a
six-barbed flake as the one in every icon set there has ever been.
`tests/schedule.js` holds every tile on the grid to a distinct
silhouette.

**And a check that grabbed the FIRST row failed on the clock.** It
asserted a row's length is drawn before planting `is-done` itself, and
at some hours the first row is already behind you — so `before` came
back false against a rule that was working. Fifth time this file has
recorded that shape; it reads a row that is neither done nor past now,
and throws with a sentence naming what it wanted rather than handing
false to the next line.

## The press answers where your finger landed

Reported as wanting a response on everything, and the count is what
made it a real complaint rather than a preference: **seven selectors in
the whole app answered a press** — `.row`, `.prime`, `.btn.go`,
`.fr-link`, `.fr-row.is-tap` and two glyphs. The tally tiles, the day
chips, the tabs, the stops and the objective cards all changed state in
silence. On a fast phone that reads as instant; on a slow one it reads
as a press that missed.

**FIVE SYSTEMS WERE BUILT AS A WORKING PAGE, not a contact sheet.**
Motion is the subject and five stills of it are five stills — the same
thing `particle-lab` concluded. Each was applied to the same six real
controls in the app's own palette: WEIGHT compresses the object, INK
draws the mark and never moves it, ORIGIN radiates from the touch
point, LIFT takes the object off the paper, SPRING overshoots. With a
sixth showing what ships today, so the control was pressable too.

**Origin, and at half speed** — which is the workout deck's rule
arriving again from the other side: *a motion is chosen at the speed
you study it and set at the speed you live with*. Those two passes were
chosen at half speed and shipped at 0.8x with no keyframe moving. This
one was chosen at half speed and **shipped at it**, because the choice
was the speed rather than merely the shape. It is one token either way.

**ONE LISTENER, IN CAPTURE, NEVER A WIRING PER CALL SITE.** The app
builds buttons in about forty places and rebuilds most of them on every
render, so anything wired where a control is made is a list that
silently skips whatever is added next — the flight-pause rule's own
bug, and `tests/run.js`'s. Capture, because a handler that stops
propagation is a handler about what the press MEANS and this is about
the press landing; those are not the same event and one must not be
able to swallow the other.

**THE HOST CLIPS IT, AND THE BUTTON IS NOT TOUCHED.** A circle reaching
the far corner of a 44px control is several times the control, and
setting `overflow: hidden` on every button in the app to cut it would
be changing what a hundred controls do at rest to draw something that
exists for under a second. A wrapper does it: inset to the host,
`border-radius: inherit` so a circle stays a circle and a 10px card
stays a card. The only thing written on the host is `position:
relative`, and only when it computes static — measured first across
every view and inside a sheet, **no static button in this app has an
absolutely positioned descendant**, so it moves nothing.

**The reach is worked out per press.** The far corner FROM THE FINGER,
because pressing a wide row at its left edge and pressing it in the
middle are different distances to the end of the same object: one
constant leaves half the row untouched on the first and overshoots a
44px circle on every one.

### `currentColor` is the obvious colour and it is wrong

It is right on an ordinary surface and right on an inverted one — the
white add button's own text is `--paper`, so the wash comes out dark
without anybody saying so. What it gets wrong is the case in between: a
stop whose label is `--spent` washes itself toward its own grey, so the
label and its ground close on each other from both ends at once.
Measured at **4.57:1** where the ink gives **4.70:1**.

`--ink` alone fails the other way, drawing white on the white button.
**Whichever of the two the host's TEXT is nearer** is correct in all
four cases — ordinary and inverted, on both faces — and it is a rule
rather than a list of elements that rots.

### The bar is the press state the app already had

The tightest pair in the app is `--spent` on the 9%-ink chip that the
"Not yet" tag and the ghost objective share: **4.82:1** before anything
is drawn over it, which is a rounding error above the bar and not a
margin. Held to *no label may go under 4.5* the wash caps at **4.9%**,
and at **3.5%** for a margin worth the name — too faint to be a press
response at all. Lifting that one label from `--spent` to `--dim` would
buy 12.6%, and it is a change to two tags nobody asked about.

**What settled it was measuring what already shipped.** `.row:active`
filled the whole row with `--tick-off`, and that fill takes the same
tag to **2.55:1** for as long as your finger is down. This app has
never held a press state to 4.5:1; it had simply never been measured.
So the claim the check makes is the one that is actually this change's
to keep: **the wash is better than the fill it replaced**, at 3.95:1 on
the pair that binds, with the next-tightest thing in the app at 5.35
reading 4.70. Both faces, because the one nobody develops on is the one
that breaks.

**And the row's own fill went with it.** Two answers to one press on
one surface, and the louder of the two was the one costing contrast.
Read off the RULE rather than off a pressed pixel: a wash sitting over
a fill measures as "something changed" either way.

### Three measurements were wrong before one was right

**A min/max over a label's box picks antialiased edge pixels at both
ends.** It reported a shipped, suite-green screen at **4.02:1** and had
me solving a constraint the app never had. The ground is the MOST
COMMON pixel in the box — the polarity-agnostic technique the friends
board already settled on — and the text is its computed colour, which
is exact and needs no pixel at all.

**A probe that presses and then screenshots twice has measured
nothing.** The first look at the ripple reported `NO RIPPLE` three
times: two screenshots and their waits came to more than the 840ms
pass, so every reading was taken after the sweep. It looked exactly
like a feature that had not shipped.

**And the wash I was looking at was mostly not the wash.** Pressing a
row takes its ground from `[12,12,14]` to `[58,58,66]` — which is
`.row:active`, not the ripple — so the first three rounds of "that is
far too strong" were about a rule that had been there for a year. The
control that found it is one line: press with `--rp-a: 0`.


**And two checks were waiting exactly as long as the thing they were
testing takes.** `scDoubleTap` defers a first press by 260ms. One check
pressed a tile, waited **260**, and then asserted the sheet that press
opens was up — a check decided by whichever of the two won the frame.
The other pressed Mind, waited **220**, and pressed on: under the
deferral, so the press had not landed yet and the picker opened later,
over whatever was pressed next. It survived because the sheet was
reliably late enough to miss the click behind it, and any change that
moved either number by forty milliseconds broke it — which is what a
handler doing a style read on every press did.

Both are the same fault as sampling a spring at a fixed wall-clock
moment: **a check timed to the mechanism it is testing is measuring the
machine.** Waited past, not on — and Mind is dismissed like the deck
two lines above it, which was the actual missing step.

### A control is not always a button

Asked what else was still silent, and a sweep of every view and every
sheet found exactly two things — opposite faults with one fix between
them.

**THE FRIENDS BOARD'S ROW IS AN `<li>`**, because a row is only
pressable when somebody is behind it and the app puts that on a class
rather than changing the element. So the check written the day before
could not see it: it presses `button, [role="switch"]`, which is the
selector the handler used, so the check and the bug agreed with each
other. A row had a faint opacity dip and nothing else.

**Fixed by RULE, never by name.** Naming `.fr-row.is-tap` in the
selector is the list this handler exists not to be, and the next
non-button control would be silent again with nothing to say so. The
rule is the one the app already writes down: a button, a switch, or the
OUTERMOST box carrying `cursor: pointer` of its own. Pressed on a
child — a name, a crown, a figure — it resolves to the row rather than
washing a 29px span in the middle of it.

**AND THAT ONLY WORKS BECAUSE OF THE SECOND ONE.** The two cards fanned
behind a workout carry `.wc`'s `cursor: pointer`, so the walk would
have washed a decoration. `scTrainCard`'s own note says outright that
the pair behind show an edge each and CANNOT be pressed — they are
`aria-hidden` divs with no handler — and the cursor had been denying it
for as long as they had existed, on the 13 and 25 pixels of each that a
thumb can reach. **A response to a press that does nothing is worse
than no response at all**, so the cursor is gone, the hit-test with it,
and that half is asserted beside the other.

Everything else came back clean and is worth writing down so nobody
sweeps it again: the text and time fields answer with a caret, and the
veils and scrims answer by the panel going away.

**A probe counted its own artefacts.** The row looked like it had two
absolutely positioned descendants, which would have meant
`position: relative` on it moved something — it was the wash's own
wrapper and dot, counted after they were inserted. Read the element
before you touch it, and the second reading is not a measurement of the
first.

## Orrery is parked, and parked is not deleted

Out of `npm test` on request. `tests/run.js` refuses to start if
`tests/` holds a file its list does not name — written after a new file
was added, the suite reported all green, and none of its assertions had
run — so quietly deleting the name from SUITE would have been that
exact failure committed on purpose: three minutes off the run and no
line anywhere saying three hundred assertions had stopped.

It is named in `PARKED` instead, the guard reads both lists, and the
default run PRINTS what it is skipping every time. The file is
untouched and still runs when it is asked for by name, because the
argument path checks the disk rather than SUITE. The day it is wanted
back it moves one line up.

## The number sheet is a dial, and it adds

Reported as decision fatigue, and named exactly: *it comes out with the
text you have to re-enter it*. The path was measured rather than
guessed, and the worst line in it is not a press.

`scNumSheet` opened a text field **pre-filled with the day's running
total** and focused it. So adding a 620 lunch to 2,000 already logged
cost a tap, four presses of backspace on a caret that had landed in the
middle of the digits, four more to type the new figure, a tap on Save —
and, before any of it, **working out 2,000 + 620 yourself**. Ten
interactions and a sum in your head to record a sandwich, and the sum
is the half a computer is better at.

**THREE THINGS CHANGED AND THEY ARE ONE CHANGE.** It starts at ZERO, so
there is nothing to clear — the running total moved out of the field
and into a readout above it, where it can be seen while you work rather
than being the thing you are deleting. It ADDS, so what you set is what
you just did and the app owns the arithmetic; every number here is
something you accumulate, and a field asking for the total was asking
you to keep a running sum in your head between visits. And it is
DRAGGED, which on a phone is the whole interaction rather than a
detail: the system keyboard covers the sheet, and with the total now
above the field it covers the exact thing you are adding to.

**THE BOUND IS ON ONE DRAG, NEVER ON THE DAY.** Steps 50,000, Fuel
10,000, Water 5 L, Sleep 12 h — four different ceilings, because one
shared figure would put every real glass of water inside the first two
pixels of the track. What the bound buys is RESOLUTION, and it is only
affordable because the way past it is on screen at the moment you reach
it: the top of the track says *that is the most one drag adds — add it
and open again for more*, and a day reaching 12,620 through two drags
on a 10,000 cap is asserted.

**THE GRAIN IS PART OF THE BOUND.** 100 steps, 10 kcal, 0.1 L, 15
minutes. Fuel went in at 25 and a 620 lunch landed on 625 — a figure
nobody typed, from a control nobody could aim. A fixture had to move
with it: the friends check filed 18,437 steps, which is not a value the
track can produce, so it files 18,400. **A test whose fixture the
control cannot reach is testing a number nobody could enter.**

**AND IT IS AN `input[type=range]`, NEVER A DIV WITH A POINTER
HANDLER.** A drag reaches neither a keyboard nor a screen reader, and
this app's own rule is that a route only a gesture can reach is a route
half the people using it do not have. A range is arrows, Home, End and
a spoken value for free. It is also the exact opposite case to the edit
sheet's time fields: those needed `appearance: none` because Safari
kept its own metrics over the author's, and here the native box and its
drag behaviour are precisely what is wanted — so only the paint is
dropped. Both halves are asserted, because driving it with synthetic
`input` events alone would pass on a div.

**A `Clear`, because there is no keyboard to retype into.** A wrong
figure needs a way back to nought, and it is offered only when there is
something to clear — otherwise that button is Cancel, since a Clear
that clears nothing is a control that does nothing. Asserted in both
directions.

**A habit of yours is bounded by what you aimed at**, twice it and
rounded up, because a constant would be wrong for every unit at once —
and a round default when no aim is set, since a track from nought to
nought is not one.

**Sleep was not asked about and had to get something.** It is the
fourth number on the same sheet, so leaving it alone would have left
one item with a control the other three no longer have.

### `aim` reads like a target and is DAYS A WEEK

The dial's ceiling for a habit of your own went in as twice `item.aim`,
which reads exactly like the figure you are shooting for. It is not:
`scHabitLoad` clamps it to **0-7**, because it means how many days a
week you want the habit on. So twice the aim gave every custom number a
ceiling of at most **twenty** — whether it counted pages, kilometres or
R — and the code said `aim * 2` in a way nobody reading it would
question.

**The check written for it is the only thing that found it**, and only
because it asserted the FIGURE rather than that a figure existed. An
assertion reading "a number of your own has a max" passes on twenty as
happily as on a hundred.

**It comes off the record now**: the largest figure you have actually
logged for that habit, with half as much again above it, so the track
always has room to beat your own best and never runs to a number nobody
has. A round default until there is a record, and it moves the first
time you log anything.

**Asserted in BOTH directions**, on the same habit, twice — once before
it has been logged and once after. A default passes on a build that
ignores the record entirely; a record-following figure passes on one
with no default. Neither half catches the other.

This is the same shape as the palette name nothing matched and the
workout key that resolved to two cards: **an identifier that reads
plausibly and means something else, where the failure mode is always
green.**

## What is inside a block

A four-hour shift is one block with things in it — lunch, an hour of
trading content — and none of them is a block of its own. They have no
clock, they do not belong on the day's spine, and giving them times
would put six more rows in the column you scan.

**TWO STATES, CHOSEN AS A PAIR.** Shut, the children are DOTS IN THE
GUTTER, one each and filled as they are done — so a shift says how much
of itself is left **without taking a line**, and every ordinary row
around it stays exactly where it was. Asserted as the row measuring
identical to a childless one, because "the list is hidden" passes on a
build that still reserves its space. Open, they hang off a hairline
dropped from the block's own glyph: the line is what says they belong
to it, so nothing has to be indented to say the same thing twice.

**THE DOTS ARE THEIR OWN BUTTON.** The row already answers a tap by
ticking and a double tap by opening the editor; a third gesture on one
target is the control answering one more question than it can. A
sibling press target is what `.chk` and `.row-ed` already are — and a
button INSIDE the row is invalid and collapses to one press while
looking exactly right.

**THE CHILDREN NEVER TAKE THE TIME COLUMN.** That gutter is the day's
one continuous line and the column you scan. A child has no clock, so
an invented time there — or a ragged hole down the column — costs every
other row in order to serve one row that is not ordinary. Asserted as
nothing of a child's drawing inside the 54px the time owns.

**A THIRD RECORD, AND NOT A CORNER OF THE SECOND.** A child's done-ness
is the same KIND of claim a block's is, which is the argument for
folding it into `blockLog` and is exactly why it must not be:
`scShareWork` sends **how many blocks you kept** and the friends board
draws that figure, so children in the same map would silently change
what that number counts — on records already on the server, with
nothing anywhere saying so. `sched.kid.v1`, asserted as the tick
landing there and nowhere near `sched.log.v1`.

**AND FOUR OF FOUR IS NOT THE BLOCK BEING DONE.** You can have had
lunch and watched the content and still not call the shift kept.
Deriving one from the other would be the app deciding something about
your day that you did not.

**They are part of the block's SHAPE**, so they repeat every week the
way its time does and are edited in its editor rather than on the row —
the row is where you tick them, not where you decide what they are.
Eight is the cap: past that the list is a screen of its own and this is
the wrong place for it. Open is NOT remembered, which is the tally
panels' own argument — a position on a screen you are looking at, and
one restored from yesterday opens on a shift you are not on.

**A name still in the field when Save is pressed is one you meant.**
Losing it because you did not also press Add is a form throwing away
work you can see on the screen.

**And a damaged list costs the children, never the block.** The
schedule's oldest rule about a stored shape, asserted on a list of five
where two are good.

### The tags are warmer, and the two numbers moved in opposite directions

Asked for higher saturation on Completed, In progress and Not yet.

**THE OBVIOUS WARMER IS BOTH NUMBERS UP AND IT FAILS.** A tag is
`--tg` at 22% fill under a label mixed 72% toward the ink, and the two
pull the same way: a label moved further toward a mid-tone hue closes
on a ground moving toward that same hue from the other side. Measured
over the three state hues on both faces, 30/80 gives **3.69:1** on the
light face and 34/88 gives **3.20**.

A tag reads warmer by strengthening the GROUND while the label stays
near the ink. **36% under a label 40% of the way to the hue** is a chip
about two thirds stronger than the one it replaces and measures
**5.79:1** at its worst across both faces.

**IT IS THE STATE TAGS ONLY.** The same arithmetic dresses every tag in
the app, and the binding hues there are the WORKOUT ones —
`--w-violet` is 4.63:1 on the dark face at the shipped 22/72 and
`--w-green` 4.24 on the light. Raising the shared rule would have taken
a dozen tags under the bar to warm up three. `.row .st` came OUT of the
group and carries its own pair, which is what the static check requires
anyway: one selector in a group and again in its own rule is the same
property written twice with only the last one live, and `.row .t`
already had to be split for exactly this.

**AND NOT YET WENT TO `--dim`, WHICH FIXED A FAILURE NOBODY HAD
FOUND.** It was `--spent` on a 9% wash of the ink, and that pair
measures **3.36:1 on the light face** — under the bar, shipped, and
asserted nowhere. It is the one tag with no hue in it, so neither
number above touches it; making it read stronger meant moving the
grey. 7.71:1 on the dark face now and 6.86 on the light, and still the
flat neutral, which is the half of the rule that matters.

**And the check that measured it planted four states on one element.**
Which states are DRAWN depends on the hour, so all four have to be
planted — and the first cut planted them in one pass and shot the page
once. There are not always four tags on screen, so the same element
took each class in turn and ended as the last one: the check then
compared a colour read at one moment against pixels from another and
reported **2.04:1 on a chip that is 6.6**. One state, one screenshot,
each time. **A colour and the pixels it is measured against have to
come from the same frame** — which is the spring sampled at a fixed
wall-clock moment in different units, and the dangerous kind, because a
contrast number that looks wrong invites somebody to change a colour
that was never wrong.

**AND A COMPUTED COLOUR IS NOT ALWAYS `rgb()`.** Chromium serialises a
`color-mix` result as `color(srgb 1 0.79 0.79)` — three floats in 0..1,
not three bytes — so pulling the numbers out with a bare digit match
reads a near-WHITE label as near-black. That is how the warmer tag,
which measures **6.98:1**, was reported at **2.04** twice running, and
it very nearly had a colour changed that was never wrong. A probe
printing the actual pixels settled it in one go: fill `[99,51,52]`,
label `[255,202,202]`, exactly what the arithmetic predicted. There is
an `rgbOf` at the top of the file now that handles both forms.

This repo has met the same serialisation once before, on a box-shadow
whose value a string check against a hex could not see. **Twice is a
pattern: read a colour through a parser, never through a digit match.**

**And a chained edit whose failure nobody reads is an edit that did not
happen.** The fix above was applied by a script that threw on its own
assertion — correctly, because three separate `const ratio` definitions
in that file meant the anchor was not unique. It was chained ahead of
`node --check` inside one backgrounded command, so the traceback went to
a task file while the check ran happily against the UNMODIFIED file and
the suite re-ran the old code to the same failure. The assertion did its
job; nothing was reading it. **Run the edit in the foreground and look
at what it printed before running anything on the result.**

### The drawing is five pixels and the press is the whole gutter

Reported straight after it shipped: a thumb aimed at the dots landed on
the ROW and ticked the block, which is the one wrong answer available
there. The dots went in as their own box and that made the target about
thirteen pixels tall.

**The mark did not change. What grew is what a finger can hit** — which
is the objectives plus's own rule, a small drawing inside the 44px
everything else in this app holds to.

**It spans the ROW's height rather than a number of pixels**, so it
cannot reach into the row above however tall a row gets — and rows here
are not one height: a running block draws a countdown and a progress
line and comes out at 71px where a plain one is under 50. A constant
would have been right on one of those and wrong on the other.

**And it is bounded to the 54px the time owns**, so it can never take a
press meant for the name. The row keeps its whole width and its own
check.

**What it costs is said rather than hidden: on a block with children
the gutter no longer ticks.** That is the rule — the time column IS the
way in — and the row still has two other ways to tick.

**Asserted at the TIME's own centre, not at the dots'**, which is the
whole point: the press has to be claimed well away from the mark. And
in BOTH directions, because "the children opened" passes on a build
that also ticked, and that is exactly what was reported.

**And the check for it failed on the CLOCK, which is this file's oldest
shape.** "Shut it costs the row not one pixel" compared the children's
row against a NEIGHBOUR — and rows are not one height: the block the
children go on is a running one for part of every day, drawing a
countdown and a progress line at **71px** where a plain row is **59**.
Green all morning, red for the hour the block is live.

It compares the row against ITSELF now, measured before the children
are planted and after. That is the only version of the claim that is
true at every hour, and it is a stronger one — a neighbour matching
proves nothing about the row that changed.

**Run the file a change touches, not the whole suite.** `schedule` is
six minutes and the full run is twelve; a change to one app is covered
by that app's file plus `names`, which is a tenth of a second and is the
one that catches a duplicate declaration or a token nothing defines. The
full suite is for a change that crosses files — the shell, a shared
token, the runner itself — and before a release you care about.

## A rest day is a session, and it is asked nothing

*Can you add in a rest option for the workout?* — so Recovery has a
fifth card. **A rest day is a real answer to what did you train**, and
it is the one answer with neither of the two figures every other card
carries: how hard it was and how long it took are questions about a
session, and a rest day with fifty minutes and *Light* against it is
the app inventing a fact about your day.

**NOT DISABLED, ABSENT.** The two rows are not drawn at all when the
only thing picked is Rest — a control that exists and refuses is worse
than one that is not there, which is the deck's own conclusion about
the way back out.

**REST IS EXCLUSIVE, AND THAT REVERSED THE FIRST ANSWER.** It shipped
for a day as one card among the rest, on the reading that a session
can be more than one thing — so Rest beside Core was "a real session
that happens to include a card called Rest" and was asked both
questions like any other. `every`, not `[0]`, carefully.

Reported back in one line: *rest shouldn't have a timer, and it
shouldn't say how hard it was. Rest is just rest.* **You cannot
half-rest.** A day with core work on it is a Core day, and Rest
sitting beside it is the record saying you did nothing AND did
something — which is not a session, it is two claims about one day.

So picking Rest clears the rest and picking anything else clears Rest.
The two figures then have no path to a rest day AT ALL, rather than
one guarded in three places: the state is impossible instead of
handled. Asserted in both directions, because each passes on the
other's bug — a build that only clears on the way in leaves Rest +
Core reachable by pressing them the other way round.

**`scRestOnly` stays, and it is now the REPAIR's function rather than
the picker's.** Records written by the build that allowed the pair are
on disk with up to ninety days to live, and `scTrainLoad` is what has
to keep reading them without filling their blanks back in.

**FOUR PLACES ASK THAT QUESTION AND ONE FUNCTION ANSWERS IT.** The
sheet decides whether to draw the two rows, the CARD decides whether to
print its Effort figure, the commit decides whether to file the two
figures, and the repair decides whether a missing one is damage or the
point. The first version asked it three times in three places and got
the fourth wrong by not knowing it existed — `scRestOnly` is the
answer, and the comment beside it says why writing it out again is how
these drift.

**THE CARD'S EFFORT FIGURE IS A READOUT OF THE ROW BELOW IT**, so on a
card with no row it is a figure with nothing behind it: the head read
*Today · Rest day* and *Effort · Light* in one breath, which is the
card contradicting itself in the space of two columns. That was found
by reading the card's own text off a probe rather than by looking at
the screenshot, where the two sit far enough apart to scan past.

**AND THE REPAIR GAVE THE FIX A LIFE OF EXACTLY ONE PAGE LOAD.**
`scTrainLoad` reads an effort outside `EFFORTS` as an unknown one and
`!(m > 0)` as a record written before minutes existed — so it filled
both in and **wrote the result**: `{e:'', m:0}` came back from the next
boot as `{e:'Light', m:1}`, in the record, silently. The commit was
right, the sheet was right, and the app undid both while you were not
looking. **A record whose POINT is a blank field cannot go through a
repair that reads a blank as damage.** Measured across a real reload,
because a repair that only runs at boot is invisible to any check that
does not take one.

**AND THE PANEL MUST NOT AVERAGE THE BLANK.** Read as the rest of them
a rest day gives `Avg 0 min`, which is a duration nobody's day had
rather than the absence of one. The effort pill was already right by
accident — `scWorkEffort` skips a word it does not know, so a rest
record contributes nothing to it — and the time pill is the same claim
in the other unit, said out loud. Both halves are checked, because *the
rest panel has no time* passes on a build where no panel has one. The
panels are per SIGNATURE, so rest never diluted another session's
average; what was wrong was only rest's own figure.

**ITS TAG IS THE FLAT NEUTRAL, AND THAT PATH HAD NEVER BEEN DRAWN.**
`.wo.is-off` is the fallback for a workout whose colour is not one of
the seven solved pairs — and every workout's colour WAS one of them,
so the rule shipped as dead code and was measured for the first time
the day something reached it: **3.33:1 on the light face** at
`--spent`. That is the LIGHTER token under 9.5px type, which is this
file's own mistake for the third time. `--dim` measures 7.79 and 5.11.

The neutral is also the right answer rather than a fallback: a colour
here says WHICH, and rest is the one entry on that list that is not a
claim about doing anything — the day-off toggle's own argument, one
screen over.

## The figures you reach for are one press

*Can you put a marker at ten thousand, fifteen, twenty thousand so I
could just click that and automatically go to that?* Ten thousand steps
is a drag across most of a track, done by eye, and landing on 9,800
instead is the same decision fatigue the dial was built to remove.

**A MARK SETS; THE DIAL ADDS.** That is the one thing about this that
could have gone either way and only has one right answer: the dial adds
to the day, which is right for a drag, but a chip labelled 10,000 has
to MEAN ten thousand — pressing it on a day already carrying 2,000 and
getting 12,000 is a control that lies about its own label. So it moves
the dial to the figure and the foot then says what that will add.

**THE TICKS ARE ON THE TRACK AND THE LABELS ARE AN EVEN ROW**, which
looks like an inconsistency and is a measurement: drawn at their true
positions the four labels are 36px apart and about 49px wide, so they
sit on top of one another. A tick carries the position and a chip
carries the press, and neither has to do both.

**FOUR PER NUMBER, AND THEY ARE THAT NUMBER'S OWN.** 5/10/15/20k steps,
500-3,500 kcal, 0.5-3 L, 6-9 h. Asserted as the exact four rather than
as *there are marks*, because one shared set passes that — and five
thousand steps of water is not a figure anybody aims at.


## A file that crashed needs its tail, not a filter

`tests/run.js` printed the failing lines of a file by grepping its
output for `FAIL`, `✗`, `Error` or `error`. That is right for a file
that RAN and reported failures. It is wrong for one that DIED: a
Playwright error is a multi-line object and the only line in it
matching `/Error/` is `name: 'Error'` — the message, the selector and
the stack all fall through the sieve, and the runner prints one useless
word.

It cost two seven-minute round trips in one afternoon, each ending in
running `tests/schedule.js` by hand against a server started by hand,
which is the exact thing the runner exists to remove. `no summary` is
the tell that tells them apart: the file produced no count, so there
are no failures to filter down to and the last thing it said is the
whole of what there is. Twenty-four lines, verbatim.

**And the crash it hid was this file's own oldest trap.** `addInitScript`
runs on EVERY navigation. The Rest section seeded `sched.view.v1` and
`sched.ty.v1` unconditionally, so the reload three assertions later —
made precisely in order to draw the WEEK — put the view back to the
tally. The tag it was about was then in the document with a zero-width
box, and `page.screenshot` threw on the clip rather than failing an
assertion. The net record was bitten by exactly this once before and
the note beside it already said so.

Two things came out of it. Seed only when the key is ABSENT, which is
what the net record already does. And **measure the BOX before
screenshotting it** — a check that throws takes the file down and
reports as a broken build, where a check that fails names the thing.

## The double tap was shorter than a finger

Reported from the phone as *I just found a glitch where if the time's
already gone, I can't double click it or edit it.*

**IT WAS NEVER ABOUT THE BLOCK BEING PAST.** Every row failed the same
way; a block behind you is simply the one you want to correct, so it is
where you try hardest and where the tick you get instead is most
obviously wrong.

**260ms was the whole of it.** The window went in "rather than the 300
a platform usually allows", on the grounds that it was the shortest
that caught every deliberate double tap in testing — and that testing
was a script, which taps as fast as it is told to. Measured with real
touch events at 120, 200, 300 and 400ms between taps: **120 and 200
open the editor on every row; 300 and 400 tick and then untick.** So a
person taps twice, watches the row change and change back, and
concludes the app has no editor.

The mechanism is that the deferred single fires at the window and calls
`scRender()`, which rebuilds every row — so the second tap lands on a
NEW element whose own `wait` is null, and is a fresh first tap.

**380ms**, above Android's `getDoubleTapTimeout` and iOS's own
threshold, both about 300, and below the 500 a desktop browser allows
so the tick does not feel stuck. The 120ms it costs the common action
is the price of the rare one existing at all: a feature nobody can
reach is not a saving. Re-measured after the change — 300 opens the
editor on every row, 400 does not.

**WIDENING WAS THE ONLY FIX AVAILABLE**, and the two that were not are
worth having written down. Acting immediately and undoing on the second
tap was already rejected and the argument still holds: the second tap
lands on the sheet the first one opened. And undoing AFTER the single
has fired cannot work either, for that same reason seen from the other
side — on a **Train** row the single opens the workout deck, and at a
300ms gap the second press was measured landing on `.scrim`, not on the
row. There is nothing for a correction handler on the row to hear.

**And the check that missed it drove the gesture as fast as Playwright
can.** `page.dblclick` and two synchronous `.click()` calls both land in
one task, so they are recognised at ANY window and would pass at 50ms.
The assertion is on the WINDOW now: the sheet is still shut 300ms after
a first tap and open by 620.

**Four waits in the suite were sized against 260 and had to move with
it.** Three of them sat 40 to 60ms past the old window — which was
already the race the comment beside one of them warns about, one step
worse, because a wait level with the deferral is decided by whichever
of the two wins the frame.

### And the window was only half of it

Reported again after the widening: *when I'm double clicking it and
it's not letting me edit it.* It read as a timing fault a second time
and was not one.

**THE CHECK CARRIED A PLAIN CLICK.** It is a 44px target laid over the
END of the row — a sibling of it, so the row's own double tap never
sees a press that lands there — and it ticked and nothing else. Two
taps on it ticked twice and opened nothing **at any speed**. Measured
on real touch at three places along one row: the name and the gutter
opened the editor at 150, 250 and 350ms between taps, and the check
opened it at none of them.

The row is wide, the name is at the left and the check is the one
drawn mark on the right, so aiming at "the row" and landing on the
check is not a mis-tap — it is where a thumb goes. **Nobody
distinguishes the row from the check on the row**, so one press means
one thing across the whole of it: `scDoubleTap` on the check too, with
the single tap still ticking.

Both halves are asserted because they fail apart — a build that simply
moved the editor onto the check passes the second and breaks the
first, and the single tap there is the only tick a keyboard can reach.

**The dots are the one thing on a row that stays different**, and that
is the exception already argued for: they are their own control, so
two taps there open and shut the children rather than the editor.

**Three probes were needed and the first two lied by omission.** One
pressed only the middle of the row and reported the gesture working;
one drove it through `page.dblclick`, which lands both clicks in a
single task and is recognised at any window at all. What found it was
pressing the SAME row at three fractions of its width — 0.07, 0.55 and
0.94 — with real touch events at four gaps. **A gesture check that
presses one point on a control has measured one point, not the
control.**

## A time can be another block, and no day means today

Two asks in one sentence: *if I write train from seven thirty to eight
thirty and I don't write the day, it should automatically think it's
gonna be today* — and *if I write walk after the gym, it should
automatically put it after training, for an hour.*

**A TIME WITH NO DAY IS A TIME TODAY.** `train from 7:30 to 8:30` was
answered with *still needs which day*, which is the app asking about
the only day it could sensibly have meant: every other reading — next
Tuesday, the whole week — is a thing you would have said. `now` already
did this for itself and the reason generalises.

**ADD ONLY.** A delete finds its block by name and needs no day at all;
a `clear` with no day is destructive, and a guess there is a day of
somebody's week gone on an assumption. Asserted in both directions,
because a default that only ever fires is indistinguishable from one
that fires everywhere.

### The order was the fact, not the digits

*After the gym* is how you say when a thing happens when the clock is
not the point. The other thing already has a time on the day; the new
one starts where it ends. An hour, for the same reason a bare "at 9"
gets one.

**THROUGH THE KEYWORD TABLE, and that is what makes it worth having.**
Nobody calls their gym session "Train" out loud. Two passes: the NAME
first, both directions — "after training" finds Train, "after work"
finds Work — and then the glyph, because two names resolving to one
glyph are the same kind of thing and gym=Train is already written down
once. Nothing had to be written down twice.

The reverse containment is floored at three characters: a block
somebody named "PT" would otherwise match every phrase carrying those
two letters anywhere in it. And it takes the FIRST match in the day's
own order — a day with two gym blocks is ambiguous however it is
resolved, and the one thing a guess must be is predictable.

**STRUCK OUT ONLY IF IT RESOLVES.** Eaten unconditionally, "lunch after
the meeting" on a day with no meeting came back as a bare "Lunch"
needing a time — the words gone and nothing to show for them. A phrase
the app cannot place stays in the name, which is exactly where it was
before this existed, so a sentence it does not understand costs
nothing.

**BUT AN EXPLICIT CLOCK DOES NOT PUT IT BACK.** The phrase is scanned
whatever else the sentence carries and used for the TIME only when
nothing else set one — "now"'s own rule for "now"'s own reason. `Walk
after the gym at 4` is a Walk at four, not a block called "Walk After
the Gym". Both halves are asserted because they fail apart.

**TRIMMED AT A WORD ALREADY STRUCK OUT.** The day words are marked long
before this runs, so "after work tomorrow" and "after the gym on
monday" both put a used span inside the capture. Checking `free` over
the WHOLE match rejected them outright and the anchor never fired: the
phrase is "work" and "gym", and the rest was never part of it. Then
longest-first with a pop, so a two-word block name gets its chance
before the one-word fallback.

A bare `for 30 minutes` needed its own pattern — `RE_AT_FOR` requires a
clock in front of its "for", so a length with no time before it had
nowhere to be read.

### One clock cannot speak for several days

The parse fixes a span off the FIRST day so the preview has something
to print, and `scApply` resolves it again for each day it lands on.
Without that, "coffee after work on monday and friday" files Monday's
answer under both — silently, and self-consistently, which is the shape
of every bug this file has had to write down twice. **The fixture is
what makes it a claim**: Work ends 21:00 on Monday and 18:00 on Friday,
so one span is provably wrong for one of them, where a fixture with the
anchor at the same time each day would pass on the bug.

**And the preview says which block rather than one day's clock**, when
there is more than one day. Measured: Train at 06:30 on Monday and
18:00 on Wednesday puts Stretch at 07:30 and 19:00, under a preview
reading 07:30 for both. It prints the resolved block's NAME rather than
the phrase you typed — "after Train" says what it found, where "after
Gym" only repeats what you said.

**A day the anchor is not on keeps the preview's span** rather than
being skipped: that is what was shown and agreed to, and dropping the
block would be the app refusing after the fact.

### And a length check that only passed before eleven at night

`every block prints its start in the gutter and its length below`
required at least two rows still AHEAD of you, read off whatever day
was open — which is today. `is-past` is set on today's rows alone, so
that is a fact about the clock rather than about the app: at 22:5x the
seeded day is down to one block still running and everything before it
behind, and after 23:00 there are none at all. Green all day, red for
the last hour of it, on a rule that was working perfectly.

**The sixth time this file has recorded that shape**, and the answer is
the same one every time: measure a day the hour cannot reach. Another
day's card has no past row by construction, and the claim — that a row
prints its start and its length — was never about today. The half that
IS about today is the check under it, which plants `is-done` and
`is-past` itself rather than waiting for them, and whose own comment
had already written the lesson down.

**And the day it switches to has to be switched back.** The section
forty rows above it already does exactly that, which is what makes
leaving it out the easy mistake — a check that changes the state of the
app is a check that breaks the next one.

## The times you already use

Two `<input type="time">` is two system wheels: tap, spin the hour,
spin the minute, spin AM/PM, dismiss — then again for the end. About
ten presses to say a thing you say every week, and the wheel is the one
control on the sheet that hides the rest of it.

**THE CHIPS ARE THE SCHEDULE READ BACK, NOT A LIST SOMEBODY WROTE.**
8:00, 8:30, 9:00 is a guess at what a sensible hour is; the times on
your own week are a fact about you. `scCommonTimes` counts them off
`state.items`.

**THIS BLOCK'S OWN TIMES FIRST**, and that is the whole of what makes
them worth pressing. Reported in one line: *trading shouldn't recommend
its last used for gym*. A suggestion is only a suggestion if it is one
for THIS thing.

It also fixes what ranking the whole week could not, and the numbers
are why the first version was wrong. Counted on the real fixture:
**twelve distinct starts against eight slots, and the four that fall
off are the once-used ones** — which are the SHIFT starts, the times
that move and therefore the ones you opened the sheet to change. The
stable half of the week (wake, train, walk) was crowding out the half
being worked on. Per name, a shift's own four hours are guaranteed
slots: editing Work gains 12:00 and 13:00 and gives up Trading's 08:45
and 09:00, which is asserted as that exact trade in both directions —
"Work's times are there" passes on a build that simply shows more of
them.

**RECENCY WAS THE ASK AND PER-NAME IS THE ANSWER.** A log of the times
you last set was built for a minute and taken back out: it needs a key
of its own, with a cap, a repair and a sweep, to approximate what
`state.items` already knows exactly. Recency was a proxy for RELEVANCE,
and same-task is relevance itself.

**THEN THE REST OF THE WEEK**, so a block with one time to its name
still gets a full row — Train sits at 06:30 all week, and its own list
is a single rung. A new block, which has no name until you type one,
gets the week until it does.

**RANKED BY HOW OFTEN INSIDE EACH HALF, then by the clock.** Frequency
is what makes it your list; the clock is what makes it readable once
the counts tie — and without it the row reorders itself every time you
add a block, which is a control that moves under your thumb.

**AND THE CHIPS FOLLOW THE NAME FIELD**, not the saved name: type Work
into a new block and the row becomes the hours Work is kept at. On an
existing block the two agree until you rename it, and then the chips
are for what it is BECOMING, which is the useful half. Debounced by a
frame, because this reads every block on the week and doing that per
keystroke is a scan a character.

**A CHIP SETS, AND THE FIELD STAYS.** The number dial's own shape, for
the dial's own reason: the chips make the common answer one press and
the control underneath reaches every other answer. Taking the fields
away would make an odd time HARDER than it is today and would take the
keyboard and the screen reader's route with it — a chip row reaches a
pointer and a keyboard, but the field is what a screen reader announces
as a time.

**PRESSING A START KEEPS THE LENGTH.** Moving a block is the common
edit and its length is not what you are changing; an end that stayed
put would silently stretch or invert it.

**THE BLOCK'S OWN TIME IS ALWAYS A RUNG**, spliced in wherever it is
not already there — the workout ladder's rule for the workout ladder's
reason: the figure the sheet is SHOWING has to be pressable, or the
control disagrees with the thing above it. The least common one is
dropped to make room rather than the row growing, so the count is fixed
and the layout cannot move.

**REDRAWN OFF THE FIELD, NEVER OFF A VARIABLE.** A time typed or
wheeled in lights its own chip and splices itself in, because there is
only one place the answer lives.

**EACH ROW UNDER THE FIELD IT SETS.** Built first as two full-width
rows below the pair, which came out as four indistinguishable rows of
figures with nothing saying which was which — and labelling them costs
two more registers of type on a sheet that already has six. Under its
own field there is nothing to say: the association is the position.
Asserted as the BOX, because "there are two rows" passes on a build
that stacks them.

**A FIXED BASIS, NOT A GROWING ONE.** `flex: 1 1 0` let a row that does
not divide evenly stretch its last rung across the whole line: five
chips came out as four and a full-width fifth, which reads as a mistake
rather than as a ladder. That is the Mind ladder's own fault arriving a
second time, and the fix is the same — every chip is exactly half its
column whether or not the last row is full. Measured as the widths,
because the declaration can be right and the layout still ragged.

**And the chips are NAMED.** The figure alone is "06:30, pressed" —
which of the two it sets is carried by position, and position is the
one thing a screen reader does not get. The fields gained labels with
them: the heading above the pair is a `<span>` rather than a `<label>`,
so they were announced as two unnamed time fields.

## One line, commas

The sub-item field took the whole of its value as one item, so three
things was three trips through a field and an Add button. It splits on
commas now: **"lunch, trading content, emails"** is one field for a
whole shift rather than one field used three times, and it is how you
would say it out loud.

**WHAT IT COSTS IS A NAME WITH A COMMA IN IT**, and that is the trade
this was chosen for rather than an oversight — the placeholder says the
shape, so it is visible before you type rather than after.

**CAPPED IN THE MIDDLE, NOT REFUSED WHOLE.** Pasting eight when four
are already there takes the four that fit; refusing the lot is a field
that silently does nothing, which reads as broken. A stray comma is a
typo rather than an item, so the empties between them are dropped.

## One tap ticks, and the pencil edits

The editor was behind a DOUBLE tap and it was reported as
inconsistent, which it was. The window is **380ms** against a platform
threshold of about **300**, and at **400ms** between taps the row ticks
twice instead — measured on real touch. That is a race against a clock
you cannot see: the same press means two different things depending on
how fast the second one lands, and no window makes it right for
everybody. Widening it once already cost the common action 120ms and
did not remove the class of fault.

**A VISIBLE CONTROL CANNOT BE MISTIMED.** That is the whole of the
argument. Ten routes were built as a working page — a swipe, a mode, a
long press, the time column, the glyph, a drag, an accordion, a
handle, the toast — and every one of them is either a gesture with a
hidden rule, a mode you can be in without noticing, or a region of the
row you have to learn. The pencil is the only one a person gets right
the first time and every time after.

**AND IT IS THE SAME BUTTON A KEYBOARD ALWAYS HAD.** `.row-ed` was
clipped to a pixel and drawn only on focus, because the pointer's way
in was a gesture and a gesture reaches no keyboard. Now that the
pointer's way in is a button, the two are ONE button — which is the
reason to prefer a control over a gesture, and why this is not a new
element beside the old one.

**THE DRAWING IS 26px AND THE TARGET IS 44.** It went in at 26 for
both, which is a small thing to aim at beside another small thing, and
the argument for a control is that you hit it first time. The
objectives plus and the children's dots are the same arrangement. The
row's right padding went 34 → 80 to clear both the drawing and the
target: measured, a name now stops exactly on the target's edge, and
without it a tap meant for a long name opens the editor — the fault
this control exists to remove, arriving from the other side.

**AS QUIET AS A CONTROL CAN BE.** A hairline, no fill, `--spent` —
5.86:1 on the dark face and 4.08:1 on the light, against the 3:1 a
graphic needs. The check beside it is the mark that carries the
accent, and two filled marks on one row would make the row read as a
toolbar.

**THE CHECK TICKS, AND ONLY TICKS.** It briefly carried the row's
double tap as well, because a thumb aiming at the row lands on the
check as often as not. With the editor on a button of its own there is
nothing left for it to carry, and a control answering two questions is
exactly what this change removes.

**AND THE WEEK'S TEACHING CARD WENT WITH THE GESTURE.** It read *Two
taps to edit · Tap to tick off, double tap to edit*, which is a card
teaching a gesture the app no longer has — worse than no card, and
this file recorded that once already about the intro. With a visible
control there is nothing left to teach, which is most of the argument
for one. `sched.hintw.v1` is removed rather than left: a key marking a
card seen is a record of a card that does not exist. **Showing up
keeps its own card**, because its tile still opens on a double tap,
and the test holds both halves so this is not a build that quietly
stopped drawing them.

**Asserted as the gesture being GONE**, not merely unused: a build
that kept the double tap beside the pencil passes every other check,
and the gesture is the thing that was reported.

### And a replace whose end marker matched earlier in the file

`s[:start] + new + s[end:]` with `end` found by a bare `s.index(B)`
rather than `s.index(B, start)`. The marker occurred earlier in the
file, so `end < start` and the slice **duplicated 1,614 lines** rather
than replacing 3,887 characters. It reported as `Identifier 'gest' has
already been declared` — a name collision fifteen hundred lines from
anything I had written.

`git diff --stat` is what named it: **1614 insertions, 0 deletions** on
an edit that was supposed to delete. A replace that removes nothing is
not a replace. Bound the search to after the anchor, and assert on the
region's own content before writing it.

## Notes is a tab, and a block can point at one

Goals came out and this went in its place. A goals screen is a list of
things you have not done yet, and this repository has already deleted
one of those — `arc/` held a vision board and a long-term timeline and
both are gone. Every other screen here is a RECORD; **this is the only
one you WRITE**.

**AND WHAT MAKES IT PART OF THE APP RATHER THAN A NOTEPAD BESIDE IT IS
THE TAG ON THE ROW.** A block names a note, the row draws that note's
title in the note's own colour, and pressing it lands you in the note.
That is the whole of what was asked for and it is worth stating
precisely: **not the line copied onto the day — a way back to where it
is written.**

`sched.goal.v1` is REMOVED on boot rather than left. A key nothing can
read is a second copy of a decision that no longer exists, which is the
same call this file has now made about the palette name, the subtitle,
the old rating scale and two view keys.

**Nothing here leaves the phone.** `sched.note.v1` is not in
`scPushNow`'s body and no path from this screen calls `scPush`. A note
is further down the road that *a count may leave and a list may not*
was written about than anything else on the record. Both halves are
asserted, because each passes on the other's bug: pressing around the
screen makes no request at all, AND a push that happens for some other
reason is not carrying one. That second half is the check that was
missing the two times a comment reading "this is never sent" was the
only place the intention ever existed.

### Eleven options, then eight, then eight more

The whole design was chosen from plates rendered at 390x844 in the
app's own palette and type, and the pattern held: **the first round was
one idea four ways.**

Three decisions came out separable — how a line is MARKED, how notes
are HELD, how a note REACHES the day — and only the middle one was
settled first time. Held as **a list** of cards, reached by **a tag on
the row**. The marking took twenty options across three rounds.

**A COMPARISON HAS TO BE ON ONE PAGE.** The first eight were behind
tabs, one at a time, and the fault that kills a mark is only visible
next to the others — a treatment that reads beautifully alone can be
the loudest thing in a row of eight. The second sheet put all twenty up
at once, grouped by what the mark IS: a wash behind the words, the
words themselves, something beside them, the line's own edge, or an
object. **The grouping was the useful half**, because it showed that
five of the rejected options were the same idea at different volumes.

**And the crops were at TRUE SIZE with the height trimmed**, never
scaled down to fit more in. This repo has already chosen a particle
treatment off a sheet rendered at half scale and had to say so.

### The mark is a SWIPE

One stroke of the hue, strong where it started and gone by the end of
the line. It says *this one* without shouting to the end of the
sentence.

What it beat: a **slab** filling the row (the loudest thing on a screen
whose job is the words), a **pen** at one flat alpha, a **margin**
rule, a **section**-only treatment, an **underline**, a **bullet** in
the hue, an **end dot**, a **tag** carrying a word, a **card** the line
lifts onto, a **bracket** spanning a run, a **notch** in the right
margin, **weight** with no colour at all, a **marker** with hand-drawn
edges, a **half-line** wash, a **full-width band**, an **outline**,
**tinted words**, a **strike**, an **indent**, and a **rule under**.

**IT IS A MIRROR BEHIND THE FIELD, and that is the whole mechanism.**
The swipe is fitted to the WORDS and a textarea's own background fills
its BOX — so a wash written on the field runs the width of the column
and fades at a place with nothing to do with where the sentence ends.
A mirror div carries the same text with the same metrics, draws the
wash and paints no ink; the field sits on top with the ink and no
ground. **Every property that decides wrapping is set on both**, or the
two come apart on the first line long enough to wrap and the wash lands
under the wrong words. `tests/schedule.js` asserts the list of them
rather than the look, because that is the only half that can fail
silently.

### The heading is two things, and only the clause is coloured

"Negative — what takes away from me" is a **name** and an explanation,
and only the name is a label. **Two fields, two values, nothing
parsed**: written as one string the two would have to be split back out
on every render, and a dash somebody typed inside a name would be read
as the seam.

The name stays ink and **the clause takes the section's hue**. A
coloured label over coloured marks is the section said twice, and the
name is the half that has to stay legible at label size.

**12.5px, not 9.5.** It went in at the app's own label size, which is
right for a caption naming a control and wrong here: this is the only
heading in the app that names something you WROTE, and over 15px
sentences it read as a caption for the lines rather than as the thing
they are under. The clause went 11.5 to 14 with it — the two are one
heading, and moving one alone makes it a label with a note stuck on the
end.

### There is no bullet, and that is a decision

Chosen over a dash, a dot, a ring, a square, a caret, a checkbox and
the row's own keyword glyph. A note is sentences, and a marker in front
of every one of them is a column of furniture down a screen whose whole
job is the words. **What it costs is real** — a wrapped line is harder
to tell from a new one — and the line height is what pays for it.

Asserted, because a bullet is one line of CSS away from coming back.

**The checkbox was the one that was not a look.** It turns a note line
into something you can complete, which is a feature rather than a mark,
and it was put separately rather than smuggled in with a bullet
choice. It is not built.

### Seven hues, and they are the workout cards' own

A colour that says WHICH has to be the same colour every time you see
it, so it cannot come off the wheel. These seven are already literals
with a light-face twin each, and already measured as a 22% wash under a
72% label — which is exactly the arithmetic a heading's clause and a
line's mark both use. Seven rather than a new set, because seven is
what is actually different.

**A LINE'S MARK TAKES ITS SECTION'S HUE**, never one of its own. That
is the whole of what stopped this screen having nine coloured bars down
it, and it is why a line above every heading can be typed but **not
marked** — a colour nobody chose is the wheel arriving through the back
door. The Mark control says so by REFUSING rather than by not being
there: a control that comes and goes as you move down a note is worse
than one plainly not available yet.

**And the note's own colour is its FIRST heading's, derived rather than
set.** A second colour to choose, that had to agree with the sections
inside it, is one decision too many for a thing whose only job is to be
recognised on a row.

### Return makes a line, Backspace takes one away

Which is the whole reason there is **no per-row furniture**: a delete
control on every line is a column of controls down a screen whose job
is the words. Return splits at the caret, which is what a return in the
middle of a sentence means everywhere else anybody has typed.
Backspace at the head of a line joins it back on — except onto a
HEADING, where merging would put a sentence inside a section name, so
an empty line deletes itself and a full one stays put.

**THE CONTROLS SIT ON THE LINE THAT HAS FOCUS**, which is `.row-ed`'s
own pattern one screen over: one strip, moved, rather than a toolbar
that is always up or a gesture nothing on screen can name. Asserted as
WHICH row it follows, because "the tools exist" passes on a toolbar.

**A quieter focus ring than the app's, and the strip is why.** Every
other field here takes a 2px accent outline, which is right for a boxed
control in a sheet and wrong for a sentence — a white slab drawn round
the line you are typing is the loudest thing on the screen, and this is
the one place in the app you type continuously. What makes that
affordable is that focus is already drawn: the controls appear under
the focused line, which is bigger and more specific than any ring and
moves with the focus.

### Typing writes on a timer, and the page going away is the one exit the app does not control

A note is one localStorage key and a character is not worth a whole-key
write, so typing debounces. Leaving the tab flushes and so does every
structural change — but a phone backgrounding the app, a tab closing or
a reload does neither, and half a second of typing is a whole sentence.
`pagehide` and `visibilitychange`, never `beforeunload`, which iOS does
not fire for a page going into the background at all.

**AND THAT FLUSH BROKE TWO CHECKS, WHICH IS WORTH WRITING DOWN.** A
test that writes the key and reloads has the app write its own
in-memory copy straight back over it on the way out — so the damaged-
shape check measured the note it started with and would have passed on
anything. Its own context is the fix; planting the damage in an init
script on the same page is no answer either, because an init script
runs on every navigation and the seven reloads after it would each get
the damaged record back.

### A block carries a note ID, never the note

Two copies of a title drift the moment you rename one of them, and the
note is the record. It is part of the TEMPLATE like the children are,
so a block that is about your trading rules is about them every week.

**A dangling id costs the tag and nothing else.** `scNoteOf` returns
null and the row simply draws none, which is what happens for a note
removed on another device before this one has caught up — and removing
a note clears the field on every block naming it, so the dangle is the
race rather than the ordinary case.

**THE TAG IS A SIBLING OF THE ROW**, like the check, the pencil and the
children's dots, because a `<button>` inside a `<button>` is invalid
and collapses to one press while looking exactly right. On its own line
at a fixed x, so it needs no measurement against a props line whose
width changes with whatever else is on it.

**98px, MEASURED rather than added up.** The row's grid is 54px of
time, 22 of glyph and two 8px gaps over a 2px padding — and the tag has
to start where the NAME does, which is the only alignment on this row
anybody reads. Computed off the grid it came out **14px short**, and
the check holds the two edges equal rather than holding the constant.

**And a jump has to say it is a jump.** Arriving at Notes clears which
note is open — the tally panels' own rule — so `scNoteJump` sets a flag
the arrival consumes. Without it every tag press lands on the list
while looking entirely correct.

### The plus makes a note, and only on this screen

The bar holds three tabs and one add control at 390px, which is the
whole of what fits — a second button for notes would be the control
that made the row too tight to press. On Notes it makes a note;
everywhere else it is the block sheet it has always been.

**Removing a note ASKS, and there is no bin.** The log's rule rather
than the schedule's: a bin protects a record you cannot rebuild, and
everything else in this app that deletes without one is a thing you can
write again in a second. A note is the opposite — it is the only record
here that is only ever what you typed — so the ask stands in for the
bin. Both halves are asserted, because "it asks" passes on a sheet
whose button does nothing.

### Three faults the suite found, and two were in the checks

**A CHECK THAT MEASURED ONE COLOUR SEVEN TIMES.** The clause-contrast
loop set the hue on a LINE, where `scNoteCleanOne` drops it — because a
colour only means anything on a heading. All seven readings came back
red and the check could not have failed. It finds the heading by `h`
now, and **the number of DISTINCT readings is asserted beside the
floor**, which is the only version of that check worth running.

**A ROW FOUND BY NAME.** The tag check reached for "the Train row",
and the week draws one day whose identity follows the clock — so it
crashed on the day Train was not on the open card. It tags whichever
block is actually drawn now. This file has recorded that shape six
times and it is always the same fix: measure something the hour cannot
reach.

**`gl` outlived the rename.** Two lines still read `tal || fr || gl`
after the view variable became `nt`; `node --check` passes on it
happily because it is a runtime `ReferenceError`, and the symptom was
the week staying on screen under the Notes tab. Found by a render
rather than by reading the diff, which is the whole argument for
opening a screen other than the one you edited.

### A note is READ until you say otherwise

Every line was a field, so a note was always in the state you WRITE
in: a tap put a caret somewhere, the controls came out under whatever
you had touched, and nothing on the screen ever read as a finished
thing. A note is read far more often than it is written.

**It is the week's own control in the week's own place** — the head's
third tile, the same pencil — because it is the same question and the
app already answers it there. Asserted as the FIELDS being absent
rather than as a class, because that is the whole of what the mode is.

**WHERE IT IS NOT THE WEEK'S CONTROL IS THAT THIS ONE STAYS.** There
the mode spends itself on one press, and it has to: a row's ordinary
press TICKS, so a mode you were in without noticing would edit when
you meant to tick. Here the ordinary press does nothing at all — view
is inert — so there is nothing for a standing mode to get wrong, and
you are editing several lines rather than one.

**The mode names itself in the line the head already draws**, which is
that control's own rule, and it is why there is no banner over a
screen whose whole job is the words.

**NOT STORED**, which is the tally panels' argument: a position on a
screen you are looking at. A note found in edit mode tomorrow morning
is the app having kept half a decision. Arriving from the list, from
a tag on a row, or from another tab all land in view.

**THE ONE NOTE THAT OPENS IN EDIT IS A NEW ONE.** It is empty by
construction, so view would draw a title, a sentence saying there is
nothing in it, and a control you would have to find — for a screen you
arrived at by pressing Add.

**Add and Remove are edits**, so neither is on a screen you are
reading, which is also what keeps the foot of it quiet.

**AND THE MARKS HAVE TO BE IDENTICAL IN BOTH.** Reading draws the
swipe straight onto the words; editing needs a mirror behind a field.
That is two drawings of one thing, so switching modes is exactly where
they would drift — and a mode switch that looks like the note changed
is worse than no mode at all. The same lines, the same wash, asserted
in both.

### The name is ruled, with a lead-out

Chosen from **thirteen**, each rendered with THREE headings running
down a page — because one rule on its own says nothing about what
three look like, which is the only question a heading treatment has.
What it beat: nothing at all, a plain hairline, full ink, the section
hue, a marker wash across the letters' lower half, a real text
underline, a double rule, a hairline dropped ten pixels, Swipe's own
gradient turned into a rule, a fixed 22px tick, an overline, and the
rule under the whole row.

**Under the NAME and never the clause.** The clause already carries
the section's hue, and a rule under both turns every section into a
table header — which is what this app keeps removing from lists.

**THE SIXTEEN PIXELS ARE THE POINT.** Ended at the last letter, the
rule and the clause beside it read as one object with a line under
half of it; run past the word, the two are visibly separate things and
the rule reads as belonging to the name. What it costs is that the
clause sits sixteen pixels further right, which is the trade it was
picked with.

### Every tab is a column that scrolls, and three of them were not

The bar is `position: fixed` and `body` is `100dvh`, so a tab that is
a plain block rather than a column with its own scroller simply GROWS
past the bottom of the poster — and the document can then only be
scrolled by however far the poster overflows its parent, leaving the
rest genuinely unreachable.

**The week was the only one built right**: `.week` fills the poster
and `.day-card` inside it does the scrolling. Measured at 390x844 with
the pill's top at 766:

| | last drawn thing | reachable |
| --- | --- | --- |
| Notes, a two-section note | 913 | 73 of 147 |
| Showing up, seven habits | 1013 | 169 of 247 |
| Friends, nine rows | 990 | 146 of 224 |

Reported from the phone as a note clipping into the bar, which is
exactly what it is.

**STATED ONCE OVER THE THREE**, not three times, because it is one
shape and the next tab added should get it by being a tab rather than
by somebody remembering. **The pane scrolls and the stops do not**,
which falls out of the same rule: a segmented control is navigation,
so it stays where the head is rather than sliding away with the list
it names.

**`[hidden]` was already said out loud for all four panes** — the one
thing that would otherwise have broken here, and the eighth time this
app has had that bug.

**And room to scroll PAST the last line**, asked for in those words.
Clearing the bar is the bug; the 40px under it is a reading decision —
a list whose last line stops dead on the bottom edge reads as cut off
whether or not it is.

**THE FIRST PROBE REPORTED THE FIX AS BROKEN.** It looked for anything
drawn below the pill without scrolling the panes first — so content
below the fold INSIDE a scroller counted as content under the bar, and
a working column measured identically to the bug. The check scrolls
every pane to its end before it looks, and asserts that the panes
scrolled at all beside it: "nothing is under the bar" is vacuously
true of a screen that fits.

### A section moves by its heading

Asked for in those words, and the heading is the only honest grab
point: it is the one row that names the whole run, and taking hold of
a line inside a section to move the section would be a control whose
target is not the thing under your finger.

**A SECTION IS A RUN, NOT A RECORD.** The note is a flat list and a
heading is one of its lines, so a section is that heading plus
everything until the next one. Kept flat rather than nested because
every other reader of this record — the list card, the preview, the
colour dots, the tag on a row — walks lines and would each have to
learn a second shape. Moving one is then a splice of a contiguous
slice, which is the whole dividend.

**A DEDICATED HANDLE, NEVER THE WHOLE HEADING.** The heading is two
text fields you have to be able to put a caret in, and a drag starting
anywhere on it would fight every attempt to type. The grip is **the
only element on this screen carrying `touch-action: none`**, which is
the half that makes a drag inside a scrolling column possible at all —
the page still scrolls from everywhere else on the row.

**AND ARROWS FROM THE SAME BUTTON.** A drag reaches neither a keyboard
nor a screen reader, and this app's rule is that a route only a
gesture can reach is a route half the people using it do not have. One
control, two ways, so there is nothing extra drawn for the second —
and focus lands back on the handle you were holding, found by the LINE
it belongs to, because the whole point of the press was that the
position changed.

**Measured ONCE at the start of the drag.** Re-measuring per move
reads a layout the drag is itself changing, which is the deck's own
lesson about reading a box mid-transition. Only the runs parting for
it transition; the one under your finger must be exactly where the
finger is, and a transition on it lags the pointer.

**Lines above the first heading are a run with no head.** There is
nothing to take hold of, so they stay where they are — and the grips
are one per HEADING, which is the same claim from the other side.

**THE CHECK THAT MATTERS IS THAT THE LINES GO WITH IT**, and the proof
is what a heading-only splice does: `Positive` moves above `Negative`
and `Reading` is left behind, landing under `Negative`. **The heading
ORDER comes out correct either way** — `["Positive", "Negative"]` — so
a check written on the headings alone passes cleanly on a build that
orphans every line it moves. Measured both ways rather than reasoned
about.

**And index 0 is the headless run**, which the first version of that
check compared against — so it read a clean swap as a failed drag. A
grip's number and a run's number are only the same once the headless
one is dropped.

## Edit is a mode, and it stays until you turn it off

The editor went the long way round and was reported at every stop: a
double tap, then a pencil on every row, then a pencil a double tap
brought out, then the double tap again with its window measured up
from 260 to 380 to 500ms. **Every one of the middle three was trying
to give a GESTURE something to point at.**

A window is a clock you cannot see. The same press means two different
things depending on how fast the second one lands, and no width makes
that right for everybody — 500 measured 75 of 75 in emulation and was
still a rule nothing on screen could describe.

**A CONTROL IN THE HEAD CANNOT BE MISTIMED**, and the app already had
the rule that settles it: *two gestures for one action is a control
answering the same question twice, and the one that has to go is the
one nothing on screen can describe.*

**IT SPENT ITSELF ON ONE PRESS AND THAT WAS THE NEXT REPORT.** The
argument for one press was that *a mode you can be in without
noticing* is precisely what every other route to this editor was
rejected for — so it armed, the block you pressed opened, and it
disarmed the instant the editor did.

What that cost was measured rather than argued. Armed once and four
blocks pressed in turn: **the first opened the editor and the other
three were TICKED**, one of them raising the workout picker. Four
presses aimed at the editor, one editor and three ticks. Reported as
*still works for some doesn't for others*, which is exactly what a
silently spent mode looks like from outside — and it is worse than a
control that does nothing, because the block you meant to edit comes
back marked done.

**THE ARGUMENT FOR SPENDING IT IS ABOUT A MODE YOU CANNOT SEE, AND
THIS ONE IS DRAWN TWICE OVER.** A pencil appears on every row and the
line under the day says what it is waiting for. Notes already made
this distinction out loud in the other direction — *where it is not
the week's control is that this one STAYS* — on the grounds that a
row's ordinary press ticks, so a standing mode would edit when you
meant to tick. That is a real cost and it is the smaller one: a
spent mode TICKS when you meant to edit, which changes the record.

It ends when you press the control again, or when you walk off the
week. **Not on the day**, either, and that reversed a line as well:
ending it there was right for a mode armed for one press and is the
same silent hand-off one level up now that it stays, since the
pencils are drawn on whichever day you land on.

**Every press target on a row goes the same way and all of them leave
it standing** — the row, the check, the pencil, the note tag, the
children's dots. Three of the five were measured across every block
state there is: done, missed, off, running, a row carrying three note
tags, a row with children in the gutter, and a fourteen-block day.
267 presses, every one of them the editor. **The app had no per-block
fault at all; the only way a block did not open was that the mode had
already gone.**

**And both halves are asserted, because each passes on the other's
bug.** Every block opens while it is on — asserted on a SECOND row,
since "the editor opens" passes on a build that re-opens the one you
already had — and the tick comes back the moment it is turned off,
which a build that can never leave the mode would fail.

**THE MODE NAMES ITSELF IN THE LINE THE HEAD ALREADY DRAWS.** "Pick a
block to edit" replaces the date while armed, rather than a banner
appearing above a screen whose whole job is the words.

**AND EVERY ROW SHOWS ITS PENCIL WHILE IT IS ARMED**, which is the one
honest use for that control being drawn: the point is seeing which
things a press will open, and with the mode standing that is the
whole of what tells you which state the week is in. Asserted beside
the armed state, because "it is armed" passes on a build where the
rows look exactly as they did — which is a mode you cannot see.

**The button is the head's own tile**, 38px beside the glyph and the
face, so the top row reads as tiles and a title rather than as a
control bolted beside one.

**38 DRAWN, 44 REACHABLE — and it shipped 38 and 38.** Reported as the
edit button not working. The arm itself was driven with real touch
across every state it has — at rest, armed, on the pencil, at three
fractions of a row's width, armed twice, and on a second day — and it
worked in all of them on this machine. What MEASURED wrong is the
target: the tile owned exactly its drawn 38px, under the 44 this app
holds every other press target to, in the top-right corner a thumb
reaches across the phone for, with the face 10px away and bare head
behind the gap. A press three pixels wide of it landed on nothing,
which is indistinguishable from a control that does not work.

The fix is the one this app has already applied three times and named
each time: `.row-ed` draws 26 inside 44, the objectives plus draws a
small mark inside 44, and the children's dots grew the target and left
the drawing alone. `::before { inset: -3px }` takes 38 to 44 and
leaves 4 of the 10px gap, so the pair still cannot overlap — any more
and a press aimed at Edit lands on the face, which is a control doing
the wrong thing rather than nothing.

**`position: relative` IS LOAD-BEARING, and the middle state is worse
than the bug.** The target is an absolutely positioned `::before`, and
a static host resolves one against whatever ancestor happens to be
positioned — which for this row is neither. Measured in that state the
tile owns **one pixel**, and the face beside it owns 80. So the two
declarations go together or not at all.

**AND DRIVING A TAP CANNOT MEASURE THIS.** Chromium snaps a touch to a
nearby clickable target within a slop region, so a real tap 22px off a
38px tile's centre still arms it and the reading is IDENTICAL at 38 and
at 44 — a check that cannot fail, which is what made three earlier
claims of "fixed" sound verified. `elementFromPoint` has no such
forgiveness, so the box the element OWNS is walked out from its own
centre until it stops answering: **38x38 before, 44x44 after, drawing
unchanged.** iOS has its own, different forgiveness, which is the whole
reason the app has to own the 44 rather than borrow it.

**And the drawn box is not the claim.** The drawing is deliberately 38,
so a check on `getBoundingClientRect` would fail on the correct build.

**THIS IS NOT A REPRODUCTION, said plainly.** Nothing here could be
made to fail, so the fix is reasoned from a measurement rather than
from the symptom — the `loading="lazy"` case and the edit sheet's time
fields both over again. If a phone still says otherwise, the next step
is a probe on the device rather than another round of reasoning here. Armed is the filled state every other
control in this app uses for one — the ink with the paper on it. A
colour would be inventing a fifth meaning for the accent, which says
WHICH and never what mode you are in.

**And the deferral went with the gesture.** The workout picker was
held back by the whole tap window, because a tick on Train raises a
sheet over the row the second tap needed to land on. With no pair to
wait for, the picker opens on the frame again — `TAP_MS`, `tapId`,
`tapAt` and `askT` are all gone. **A mechanism that exists only to
serve another mechanism goes when that one does**, or it reads as
something somebody might edit.

**`[hidden]` is said out loud for it, the seventh time in this app.**
The control takes a `display: grid`, so the attribute alone stops
meaning anything — the rail, the page dots, the toast, the intro, the
objectives row and the goals section each had that bug with the
attribute set correctly throughout. Measured as the BOX on all four
views.

### The editor opened and its Save was under the phone

Reported as five blocks where the first four worked and the fifth did
not, with a note that I had claimed to check this. **The claim was
267 presses and it was true, and it measured the wrong thing**: every
one of them asked whether the SHEET OPENED. None asked whether you
could do anything once it had.

**MEASURED ON THE REAL WEEK AT 390x844: the editor is 1058px of
content in a 742px sheet, and Save ended at y=1016 — a hundred and
seventy-two pixels under the bottom of the phone.** On a Train block,
which carries a workout picker the others do not, **1099**. The sheet
scrolls, so it was reachable; you had to know to go looking for the
button that files the edit you had just made, which from outside is
the same thing as the edit not working.

**AND THE EDITOR IS NOT ONE HEIGHT**, which is the half that makes it
look like a per-block fault: a Train block is 83px taller than a Wake
block, a block inside the backfill window carries the "this day"
rows, and one with sub-items carries its list. Whether Save was a
short scroll away or a long one was a property of WHICH BLOCK you
pressed.

**THE FIX IS THE WORKOUT BOARD'S OWN RULE**, written down there a
month earlier and never applied to the sheet this app opens most: the
foot is `position: sticky`. `#scSheetBody > .acts:last-child`, so it
is the sheet's FOOT rather than every row of buttons — two of these
sheets put an `.acts` in the middle of their body, and a sticky one
there would hover over its own content. The ground is what stops the
rows scrolling through the buttons and the hairline is what stops
them reading as buttons floating over a list; the history panel's
Settings row already draws the same rule for the same reason. A sheet
short enough not to scroll never sticks and is left exactly as it
was.

**Asserted over a WHOLE DAY and in both halves.** Every row on the
open day is pressed rather than two of them — two cannot see a fault
that depends on where a row sits or how tall its editor is — and the
sheet must genuinely overflow before "Save is on screen" is allowed
to mean anything. Proved to bite: reverted, six blocks report Save
ending at 1016 and 1099 against a screen of 844.

**What could NOT be reproduced is a fifth block.** 48 presses across
every press target a row has — the row, the check, the pencil, the
note tag, the children's dots — on fourteen blocks in every state
there is (done, off, past, running, with children, on another day),
plus five opened and SAVED in sequence, which is the one path every
earlier sweep had skipped by closing with Escape. All 48 opened the
editor, the mode stayed armed through all of them, and saving never
disarmed it. Said plainly rather than left implied: if it still
happens, the next step is a probe on the device, because this browser
cannot show it.

### And the block that would not open was the one you had just made

Reported again after the Save fix: *still issues on the new adding
block*. The sheet was fine. What was not fine is the BLOCK it makes.

**A block added in this session threw inside the editor and fixed
itself on the next reload.** `scEditSheet` reads `item.k.slice()` for
the sub-item list; the parser and the editor's New both pushed a
partial object — an id, a day, a span, a room and a name, with no `k`
and no `nt` — so `.slice()` was called on undefined, the editor never
opened, and nothing was drawn to say why. The row drew, it ticked,
and only the editor was gone. That is the fifth block: the one just
added.

**AND THE ROOT CAUSE IS NOT THE MISSING FIELD.** `scClean` is where a
block's shape is written down, and it was reached from `scLoad` and
`scUndo` — **both readers**. Every writer was trusted to remember
every field, and the two that make a block both forgot the same two.
Guarding the one read that threw would have fixed the report and left
the next writer to find the next reader.

**This app has now shipped that same hole four times**, every one of
them a repair that ran on the way OUT and never on the way IN:
`scClean` minting block ids that `scLoad` did not write back,
`scTrainLoad` filling in a summed estimate it never saved,
`scMindLoad` normalising a damaged day in memory, and this. The first
three are written up above as *a repair held only in memory is redone
every boot* — which named the symptom and missed what they had in
common.

**`scCommit` NORMALISES NOW**, one line, and the comment above it
already claimed every mutation goes through that function. So the
shape does too: a creation site that forgets a field is corrected
before anything can read it, and the record in memory cannot disagree
with the record on disk.

**Measured as sufficient ON ITS OWN.** With the factory reverted to a
hand-rolled push AND the editor's guard removed, leaving only the one
line in `scCommit`, the new block still opens at every point on the
row. That is what makes it a root cause rather than a third patch —
and `scNewBlock` and the guarded read are kept beside it as the
record's own rule about writing a shape out at every construction
site and defending it at every read.

**And the cheap half is static.** `tests/names.js` holds every
`state.items.push` to `scNewBlock`, so the next creation site is
caught at the moment somebody writes it rather than by a browser test
four minutes later — the same argument the missing token in `days/`
made. Proved to bite by putting the hand-rolled push back.

**The behavioural check adds the block through the real sheet and
then edits it**, on both press targets, and asserts the SHAPE in the
record beside it: a build that guards every read while still writing
a partial block passes the behaviour and is wrong for every other
reader of that key. Its own context, because adding a block changes
the week for everything after it.

**And the sweep that missed it pressed rows that were already on the
page.** 267 presses, then 48 more across every state a row can be in,
and not one of them had ever pressed a row the app had just built.
**A fixture is a shape somebody already saved; the bug was in the
shape nobody had saved yet.**

### And a probe's selector reported the feature broken

The pencils came back as **0 while armed** and the rule was right. The
probe asked for `.week.is-today .row-ed`, and `is-today` is on
`#scWeek` itself — it comes OFF the moment you open another day, which
the probe had done three lines earlier. A compound selector matching
nothing filters to an empty list, and an empty list passes `every` and
fails a count identically to a broken feature.

**A zero from a selector is not a measurement until you have proved
the selector matches anything**, which is the `getClientRects()` hue
scan's lesson and the axis sampling its own excluded edge, in a third
place.

### `elsewhere` was already declared

A `const` at the top level of `tests/schedule.js` collided with one
four hundred lines away and took the whole file down with a
SyntaxError before a single assertion ran — **this repo's oldest bug,
in test-file clothes, for the third time.** Found by listing every
top-level declaration and counting them rather than by fixing the one
the parser happened to name first, which is the only version of that
check worth running.

## A note picks a layout, and the layout is the language

Reported as *it doesn't read the same as how it would be for the notes
because it's underneath a daily process — so a different layout*. A
note, a daily process and a goal are three different things and they
were one screen. What separates them is not a label on top of the same
drawing: it is what is big, what is in the gutter, and what carries the
order.

**THE LAYOUT CHANGES THE DRAWING, NEVER THE RECORD.** A note is a title
and a list of lines in all three, so switching a goal back to a plain
note shows the same words in the plain layout with nothing lost. That is
the claim the whole feature stands on and it is asserted directly:
switch a note to a process, to a goal, and back, and every line has to
come back word for word — **with the drawing demonstrably having changed
in between**, or the check passes on a picker that does nothing at all.

**AND NO TICKS ANYWHERE.** A checklist was built as a fourth layout and
rejected in one line: *I don't want no ticks or checklists, I want it to
have its own language.* None of the three ever says whether you did the
thing. The record of what you actually did already lives on the week and
on Showing up; these are what you decided.

### A daily process is a SPINE

One line down the whole height with a node on every step. The fact a
process has that a note does not is **order**, and five ways of carrying
it were rendered over the real palette at 390x844:

- **Timetable** — a clock in the gutter. Too close to the WEEK, which is
  this layout with a time column, so a process would read as a second
  copy of the screen it hangs off.
- **Flow** — each step a tinted block with an arrow. Five tinted blocks
  is a wall of colour and a real day runs to eleven of them.
- **Stair** — one unbroken rule down the left. That is a blockquote; it
  does not read as order at all.
- **Numerals** — outlined figures in the gutter. The plainest way to say
  order and the least interesting to look at, and reordering renumbers
  everything under it.
- **Spine**, which shipped. Nothing else in the app looks like it — the
  week is rows and a note is sentences, and a continuous line is
  neither.

**The heading BREAKS the line**, and that was chosen from ten drawn with
*three* headings running down a page, because one heading on its own
says nothing about what three look like. A ring was six circles down one
line at two sizes — two marks with one silhouette. A rule was the week
card's own treatment. A chip was three filled blocks on a note. What
shipped is a stub on the spine with the label in the note's own colour:
**a break in a line is the one mark that cannot be mistaken for a point
on it**, which is exactly what a session heading has to say.

**A step carries a note under it**, and it is the same `y` a heading's
clause uses. No second shape for a reader to learn, and nothing is
thrown away by switching layouts — it simply stops being drawn.

### A goal is a MARKER

The statement on its own tinted block with a heavy left edge, the date
and what is left of it under it, everything else visibly below. Five
were drawn: **Countdown** makes the clock the subject, and a number that
only ever goes down at 46px is pressure rather than a goal. **Milestones**
asks for a date on every line. **Statement** and **Horizon** were the
close seconds and both are type-only.

**THE STATEMENT IS THE FIRST LINE, not a field of its own.** A goal that
invented a second text box would be the one kind you could not switch
away from without losing something. The date is `d`, ten characters an
`<input type="date">` speaks, so there is nothing to parse — and the
countdown comes OFF it rather than being stored, so there is nothing to
keep up to date and nothing that can disagree with the date. Counted
between DATES rather than as a difference in milliseconds, or an hour of
daylight saving inside the window rounds a whole day off the answer.

**A GOAL HAS TO HAVE SOMEWHERE TO PUT ITS STATEMENT.** A note that opens
with a heading has no leading plain line, so switching it to a goal drew
a screen with no marker at all — which reads as the layout having
failed rather than as a goal with nothing written in it yet. One empty
line is prepended, and that is the one thing a layout switch may do to
the record: **it takes no word away, it makes room for one.** The check
that caught it compares only lines with words in them, for exactly that
reason.

### The mark is ONE claim drawn three ways

A swipe behind the words on a note, a filled node on a process, and
**struck through on a goal — the thing you have ruled out**, which is
the one place this means something other than "this one matters". The
control is named for the layout too: `Mark`, `Key step`, `Ruled out`.

**In EDIT there is a field on top of it, and the first cut got that
wrong.** The swipe is drawn by a MIRROR behind the field, so all three
layouts wore it — a goal with a highlight where it should have had a
strike. The row carries `is-mkd` now and each layout's own rule decides
what it looks like; the mirror's wash is switched off wherever it is not
the note's.

### The card names its kind, and the figures name it again

Nine ways were drawn, every one of which kept the shipped card exactly
as it is — title, preview, section dots, figures — and added one thing.
**An edge in the note's colour was the interesting rejection**: it looks
right and says which NOTE, not which KIND, because you can give a goal
the same teal as a process. Trading the section dots for a glyph loses a
fact to add one. A chip above the title and a tile beside it were the
loudest and both ate something.

What shipped is a small-caps label over the title in the note's own
colour. Beside it the bottom line already speaks each kind's language —
`3 steps · 2 sessions`, `81 days left · due 30 Nov`, `1 line · 1 marked`
— and **both halves are asserted, because each passes on the other's
bug**: a build that labelled every card "Note" passes the figures check,
and one that counted lines for a process passes the label check.

**Only a plain note draws its section dots.** They are a note's own fact
— how many sections and which colours — and the other two draw every
heading in the note's one colour, so there is nothing for a row of dots
to be about.

### The colour is the note's, and it is yours

Seven, the app's own, on the note rather than derived from its first
heading. That derivation was right while a colour only ever meant a
SECTION; with three layouts it also draws the spine, the marker, the
kind label and the tag on a block, and **a note with no headings had no
colour at all**. Repaired from the first heading on the way in, so
nothing already written changes appearance.

A per-section colour is offered **only in the plain layout** — the other
two draw every heading in the note's one colour, so a swatch there would
be a control whose effect you cannot see, which is worse than one that
is not there. The stored value is untouched, so switching back restores
it.

### A block carries several, in one order

Goal, then process, then note. The order you attached them in is not a
fact about the block, so a row carrying three has to read the same way
every time. Capped at three: past that a row stops reading as a row.

**ONE TAG TO A LINE, and the first cut shared them.** Three tags in the
180px between the name's left edge and the pencil came out as
`PR… T… ENE…` — three coloured boxes and no titles, and the whole point
of a tag is the name. Stacked they are all readable and the row is
honestly taller for carrying three. The count goes on the row as a data
attribute so the CSS can reserve the space: the bar is absolutely
positioned, so nothing else can tell the row how tall to be, and
measuring it back would be a forced reflow per row on every render.

**`it.nt` IS A LIST NOW, and every block written before this carries a
bare string** — read as a list of one. The writer is this phone and it
overwrites itself on the next save, so there is nothing to migrate. A
dangling id costs its tag and never the row.

**And the glyph is the layout shrunk** — three rules for a note, a spine
for a process, a flag for a goal — so the tag and the note it opens are
the same object at two sizes. It is what says which KIND, where the
colour only ever says which note.

### `.nt-pick` was already taken, four hundred lines down the same file

The layout picker went in as `.nt-pick` and that is the block editor's
own row of note chips. Caught by grepping the name before writing it
rather than by a screenshot weeks later, which is the oldest rule in
this file and the one that still has to be followed on the day you are
busy. It is `.nt-set`.

### A `<span>` is not the only `<span>`

The tag's title came back as three empty strings on a row that was
drawing perfectly. `querySelector('span')` found the GLYPH — which is a
span as well, and comes first. The label is `.nt-tt` now and the check
asks for it by name. Same shape as a row found by its label instead of
its `data-d`: **the selector matched, it just matched the wrong thing,
and a wrong match reads exactly like a broken feature.**

### Proved to bite, with no backup file

Two claims, two exact string replacements, each undone by its own
inverse, with the files hashed back to the known-good sha1 afterwards.
Striking removed from a goal's marked line reads `none` where the check
wants `line-through`; the tag sort reduced to `return 0` reverses the
row to attachment order. **A `cp` you do not check is not a backup** —
that lesson cost an hour of work once, and the discipline that replaced
it is a scripted break, a scripted inverse, and a hash.

### And the second highlight is a BRACKET

Asked for as *brackets as well for a highlight option* — so the mark
stopped being a flag. `m` is 0, 1 or 2: none, the swipe, the bracket.
A record written before this reads as a swipe because that is the only
mark there was, and **anything else falls to the swipe rather than to
nothing**: a line somebody marked is a line they marked, and a build
that does not know the style still has to draw it.

**A BRACKET SPANS A RUN, WHICH IS THE WHOLE OF WHY IT IS HERE.** A
swipe is per line and cannot say *these three go together*; a bracket
can, and that is the one thing it does that a second colour of wash
would not. It is also what separates it from the **margin rule** this
project already rejected as a mark: a plain vertical line says nothing
about where a run ends, and the feet are the difference.

**The feet are drawn by the run's own first and last row**, so nothing
has to be wrapped. Every row in a run carries the stem, the first adds
the top foot and the last the bottom one, and a run of ONE gets both —
which is the case that has to look like a complete bracket rather than
a stub. The rows stay flat, so the tools strip still slots in beside
any of them and a run is a fact worked out at render rather than a
shape stored.

**A HEADING BREAKS A RUN**, and that guard is belt and braces: a
heading can never carry `m` at all, because `scNoteCleanOne` drops the
field on one. It is written anyway because a heading is a run boundary
as a matter of MEANING — a bracket reaching across a section is
claiming the two sections are one run — rather than as a consequence
of which fields the clean happens to keep. Said plainly because the
bite proof found it: breaking `!q.h` changes nothing on screen, so
that half of the check rides on the clean, and the half that is really
proved is the run of one.

**THE GUTTER IS RESERVED ON THE WHOLE NOTE, NOT PER LINE.** A bracket
lives outside the words, so its row has to give it room — and
indenting only those rows makes the text column step in and out down
the page, which reads as ragged rather than as a mark. Every line in a
note that HAS a bracket shares the gutter; a note with none is
untouched. Asserted as every line sharing ONE left edge.

**Two controls, and only on a note.** `Swipe` and `Bracket`, mutually
exclusive — pressing the one a line is already wearing takes it off. A
process and a goal keep their single control (`Key step`, `Ruled out`),
because those layouts draw the mark their own way and a bracket there
would be a control whose effect you cannot see: the per-section
colour's own rule. `Mark` became `Swipe` the moment there were two of
them, since a control named for the category stops naming anything
once its sibling is in the same category.

**And a bracketed line is still MARKED.** The other two layouts read
`m` for truth rather than for the value 2, so switching a note full of
brackets to a process fills those nodes and to a goal strikes those
lines. Asserted directly, because treating 2 as an unknown and
dropping it is the obvious way for this to go silently wrong.

### And the third is a HUE DOT

Asked for as *hue dot points*, the round after the bracket — so the
mark is a choice of three: behind the words, beside a run of them, or
a point in the margin. `m` is 0, 1, 2 or 3, and **anything the build
does not know still falls to the swipe**, which is the rule the
bracket already set: a line somebody marked is a line they marked.

**IT IS NOT THE BULLET THIS APP REFUSES, AND THE DIFFERENCE IS WHICH
LINES GET ONE.** That rule was written about a marker in front of
EVERY line — a column of furniture down a screen whose whole job is
the words, with the line height paying for what the marker would have
said. A dot on the lines you MARKED is a mark: it is only ever there
because you pressed something, and a note nobody marked draws none at
all and reserves no gutter either. Both halves are asserted, because
one dot on a fixture of six lines passes on a build that draws a
bullet on all six unless somebody counts the other five.

**And the existing check could not have caught it.** *No line draws a
bullet* reads `list-style` and `::marker` on every non-heading row —
which is the right question about an `<li>` and the wrong one about
this app, where the bracket already draws in `::before` and passes it
cleanly. The new check reads the pseudo-element, so the thing being
looked at is a treatment drawn the way this app draws things.

**IT SHARES THE BRACKET'S GUTTER RATHER THAN OPENING A SECOND ONE.**
Two marks outside the words in two different columns make the text
column step in and out down the page, which is the ragged edge the
shared gutter exists to stop — so `is-brs` became `is-gut`, the
reserved 15px covers both, and the one-left-edge check now has a dot
in it. A note using neither is untouched.

**Read off the SAME pseudo-element as the bracket, because the claim
is that they are two drawings in one column**: a dot is a fill with no
stem where a bracket is a stem with no fill. A check on either alone
passes on a build that drew the wrong one, and swapping the dot's
`background` for a `border-left` is exactly what the bite proof did —
it fails on the shape, on the vacuous bullet, and on the contrast,
three assertions out of one break.

**Full strength, where the bracket's stem is 62%.** This is the
smallest mark on the screen and it is a graphic, so a dilute one is a
smudge before it is a colour — the friend's-week disc's own lesson.
Held to 3:1 on composited pixels, sampled at the dot's own centre
against clean gutter **on the same line**: a ground taken from a few
pixels above lands on the row before it, which is the mistake the
almanac's check and the Pattern axis each made once.

**A DOTTED LINE ENDS THE RUN ABOVE IT**, which falls out of the
bracket's own run test rather than needing a rule: `run(j)` asks for
`m === 2`, so a 3 breaks it the way a heading does. The fixture puts
the dot directly under a bracketed run of one, so the feet are
measured against a neighbour that is marked and marked differently.

**Four chips on the strip, and they fit.** `.nt-tools` wraps, so the
fourth was free — measured at 390px it is one row ending 284px in.
Mutually exclusive with the other two: pressing the one a line is
already wearing takes it off, and `m === 3` is still MARKED
everywhere, so a dotted line fills its node on a daily process and is
struck out on a goal.

### Editing is the words, and nothing drawn round them

Reported off the phone with two screenshots: *I don't like how it has
the box, the rim around the line you're about to put in... there
shouldn't be borders around certain things. I want it to literally
feel like Notes.* Three faults, all measured rather than read off the
picture.

**THE RIM, AND `:focus-visible` MATCHES A TEXTAREA ON TOUCH.** The
focused line took a full 1px box at `--spent`, 2px outside itself with
a 4px radius — the loudest object on a page whose whole job is the
words. And the heuristic fires for a text field on a TAP, because
typing is what it expects one to be focused for, so this was never the
keyboard ring it was written as. It is gone from every text field in
the note: the line, the heading's name and clause, the title and a
step's own note.

**What replaces it is not nothing**, which is the only reason this is
allowed where the rest of the app keeps its rings. The tools strip
appears directly under the focused line and nowhere else — a larger,
more specific indicator than an outline — and the caret is in the
words. **Every BUTTON keeps its ring**, because a button has no caret
to say it with, and that is the line the check is drawn on: by what
the element IS, never by a list of the classes that have one today.

**EIGHT OUTLINED PILLS, AND A CONTROL IS A FILL.** Three layout chips
above the words and five tool chips under them, every one a 1px
hairline. A hairline is how this app draws a SURFACE boundary; a
control is told apart by its GROUND. They are a 9% wash of the ink
now, which is also what makes the picker and the strip read as one
system rather than two.

**The one thing that genuinely WAS clipping** is the section name:
`max-width: 46%` cut "THINGS TO REMEMBER" to "THINGS TO REMEMB". The
heading row wraps instead, so a long name takes the width it needs and
the clause drops under it — nothing on this screen is cut. Asserted
with a long name PLANTED, because the fixture's own are eight
characters and a check measuring "Positive" measures nothing.

**And two rows of chrome became one.** The picker sat above seven 28px
colour discs, before a single word of the note — which is the
complaint Showing up took its own switcher out for, reported there as
*it's just looking like too much*. The swatches join the picker's row
and went to 18px with the press target still the 44px everything here
holds to. Seven full discs are seven claims; small marks with the
chosen one ringed is one.

### And the fourth marks WORDS

Asked for as *I want to be able to highlight certain words as an
option too, not the whole line*. A line mark says THIS LINE matters; a
pen says which words in it do, and they are different claims — so a
line carries one or the other and never both.

**THE DRAWING WAS ALREADY FREE, and that is why this was affordable.**
The swipe is an inline span with `box-decoration-break: clone`, fitted
to the WORDS — it is only wrapped round all of them today. A phrase is
the same span at a different width, in both the view and the mirror.

**IT IS NOT THE SWIPE AT A SMALLER WIDTH, and the render is what said
so.** Six treatments were drawn over the real note at 390x844 and read
at 1:1, and the useful result was a rejection: the swipe fades to
nothing by the end of its run, which is what makes it right on a line —
it does not shout to the end of the sentence — and exactly what makes
it wrong on a phrase, where where the phrase STOPS is the whole point.
On a two-word mark the fade ate half of it. **Pen** was picked: a flat
wash with round ends, which says both. What it beat, and two of them
were rejected at LINE scale for running the width of a sentence — an
argument that does not survive the move to three words: **underline**
(the marker-pen idiom, the closest second), **half-line**,
**knockout** (the loudest thing on a screen whose job is the words)
and **ink only** (which collides with the section clause, already the
hue directly above it).

**WORD INDICES, NEVER CHARACTER OFFSETS.** `w` is a list of which
words, so fixing a typo in a different word moves an offset and does
not move an index. An edit is remapped off the common prefix and
suffix: a word before it keeps its index, one after it moves by the
character delta, and **a word the edit reached INTO loses its mark**
rather than sliding onto whatever ends up in that position — which is
the silent kind of wrong this file has written down half a dozen
times. Measured: typing at the head of a line carried `[2,3,4]` to
`[3,4,5]` with the pill on the same words, and typing inside one took
it to `[3,4]`.

**CONSECUTIVE WORDS ARE ONE PILL, NOT FOUR.** Marked 2, 3 and 4 is one
phrase and is drawn as one mark; three pills with the spaces showing
between them was a fault the phrase render found before this shipped.
Non-consecutive runs always have a real unmarked word between them, so
two marks can never read as one — which is the merge fault the flat
wash had at line scale, gone because the MODEL removed it rather than
the drawing.

**NO NEW GESTURE AND NO NEW MODE: it reads the caret.** A caret inside
a word is that word, a dragged selection is every word it touches, and
the chip is on the strip that is already there. Selecting text on a
phone raises the system's own Copy / Look Up bar, so a control needing
handles of its own would be fighting it.

**AND IT READS THE CARET AT THE PRESS, NEVER AT THE BUILD.** The strip
is built when a field takes FOCUS and the caret moves afterwards —
every time, because moving it is how you say which word you mean.
Captured at build time it marked whatever word the caret was in when
the line was first touched: measured, a caret at character 3 of
"Morning light before the phone" marked **phone**. The chip's own
state is refreshed on `selectionchange` as well, because a chip
reading "on" over a word that is not marked is a control lying about
what the next press does.

**ONE LISTENER, NOT ONE PER STRIP.** `selectionchange` is on the
document and the strip is rebuilt on every focus, so registering it
where the chip is built adds a listener a press, each holding a
closure over a line since repainted. The strip publishes its current
sync to one module-level hook and the paint clears it.

**EXCLUSIVE WITH THE LINE MARKS, BOTH WAYS.** Cleared on the way in as
well as on the way out, so the pair is impossible rather than handled
— pressing them the other way round is how the rest day's own first
version left the state reachable.

**AND EVERY CONSTRUCTED LINE CARRIES `w`, which is how this broke a
check four hundred lines away.** A line made by Return had no `w` at
all, so `L.w.length` threw inside the paint — which took the focus
restore with it and reported as a Backspace check finding no field, in
a section about something else entirely. Written out at all seven
construction sites AND guarded at every read: this record has one
writer and a shape a reader has to defend against is a shape somebody
will build without.

**THE PANE HAD TO MAKE ROOM, and the pill was cut until it did.** The
mark reaches 7px past the first and last glyph so its round ends are
not drawn through the letters — and on a run that starts the line that
put it OUTSIDE a pane whose `overflow-x` is deliberately `hidden`.
Measured at **11 against a pane starting at 18**, so the first word's
round end came out square: the day card's own lesson, reported there
as *that doesn't look like the pill shape*. Padding OUT and a margin
back, so the border box grows either side and the content box does
not: the text column is untouched and the clip boundary is 8px wider.
The poster's own padding is 18, so a border box 8px proud of its
content box is still 10px inside its padding box — there is nothing to
scroll sideways to, which is the rule this pane's `overflow-x` was
said out loud for. `.nt-tools` takes `left: 8px` with it, or the chips
sit proud of the words they are about.

**Asserted as BOTH HALVES**: the pill is inside the pane AND it
reaches left of the words, because "inside the pane" is vacuously true
of a pill with no overhang at all — which is the build that reads
cramped rather than cut.

**AND IT PASSED WITH THE ROOM DELETED, WHICH IS A CHECK THAT CANNOT
FAIL.** The fixture note this measured on also carries brackets, and a
bracket anywhere reserves the shared gutter on every line — 15px of
it. With the gutter standing, the text column already sits 15px past
the pane's edge whatever the 8px overhang room is doing, so the pill
never came near either boundary: measured at pane 10 and pane 18, WITH
and WITHOUT the CSS fix, the pill sat at 26 both times. A regression
check proven to bite on the day it shipped had, four days later, a
fixture reshaped under it by an unrelated bracket test and gone blind
without a line of the app changing. It reads the note's OWN current
marks now rather than the ones the fixture was written with — an
earlier pen test already clears a bracket or two of its own on the way
through, which is the other half of the exclusivity above, so a toggle
keyed to what the fixture SHIPPED with found some already off and
switched them back on. Whatever is on comes off for the one
measurement, and back on before anything later reads it.

**The ink over it is 11.87:1 on the dark face and 10.47:1 on the
light**, worst of seven hues each, from the most common pixel outward.
A 30% wash barely moves the ground, which is the whole argument for a
wash over a knockout.

**Note only**, for Bracket and Dot's own reason: a process draws a
filled node and a goal strikes the line through, and neither is a
thing a PHRASE can be.

**And the drawn checks are indexed by LINE, not by record position.**
`.nt-v` and `.nt-mir` exist on the lines alone, so the two headings in
the fixture are not in those lists — three of the new checks failed
first for exactly that, which is the row-found-by-label trap in a
third place.


## Edit mode moved around, and the page was zooming

Reported from the phone with three screenshots: a note in edit mode
panned sideways and oversized, the head riding up under the status bar,
the tab bar clipped at both ends. *It shouldn't be able to do that, the
camera angle.*

**MEASURED OFF THE SCREENSHOTS BEFORE ANYTHING WAS CHANGED, and the
figure is what named the cause.** The text is about **1.1x** bigger in
the panned shot than in the settled one — which is 16/15, and nothing a
finger does. **iOS ZOOMS THE PAGE WHEN YOU FOCUS A FIELD COMPUTING
UNDER 16px**, and what you are left panning is a screen that fitted a
second before. A pinch would have been any ratio at all; 1.07 is the
browser arithmetic.

**AND THE APP ALREADY KEPT THAT FLOOR AND SAID SO.** `.field` carries
`font-size: 16px` under a comment reading *16px exactly: anything
smaller and iOS zooms the page on focus*, and the viewport comment in
`index.html` said there was deliberately no `maximum-scale` **because**
the floor stopped it instead. Notes was built with fields of its own —
`.nt-in`, `.nt-hw`, `.nt-hc` — that never joined `.field`, so the floor
was **a rule kept as a list of members rather than as a property of the
app**, which is the flight-pause rule's own bug and `tests/run.js`'s.

**The lines went to the floor and their view twins went with them.**
`.nt-in` / `.nt-mir` 15 to 16, and `.nt-v`, `.nt-st b` and `.nt-gl`
with them — because a mode switch that changes the type is the note
looking like it changed. **The process step was already drifting**, at
14.5 against a 15px field, and nobody had noticed until the check asked
the two to be equal.

**THE TWO HEADING FIELDS CANNOT PAY IT, AND THAT WAS RENDERED RATHER
THAN ARGUED.** At 16px the section name and its clause dominate the
sentences they head — the clause ends up the size of the lines — which
is the decision that took the name from 9.5 to 12.5 in the first place.
Shot at 390x844 both ways and read at 1:1; the shipped heading is
plainly better.

**So `maximum-scale=1` goes on the viewport, and it is not a shortcut
past the floor.** It is the only thing that covers a field the type
scale will not let up — and the next one added, which is the half a
floor enforced field by field keeps losing. **What it costs is said
rather than hidden**: Android Chrome honours it and drops pinch-zoom
unless Force enable zoom is set. iOS has IGNORED it for user-initiated
zoom since iOS 10, deliberately, so on the phone this was reported from
the pinch survives and only the automatic zoom goes — which is the
thing the old comment was trying to protect.

**Asserted as the CAP plus a field that needs it.** "Every field is at
the floor" is what this build cannot claim, and a cap with nothing
under the floor is a line somebody deletes as redundant, so the two
halves are stated together. Chromium cannot reproduce the zoom, so this
is the `loading="lazy"` case again: **the check is a guard against
reintroducing the mistake, not proof the fix works**, and it says so.

### And six pixels of it really were the layout

The zoom is the big half; the other half was measurable here and was
found by widening the sideways check rather than by reasoning.

**`#scNotePane` was a 6px horizontal scroller, in edit mode only.**
`overflow-y: auto` with `overflow-x` left at `visible` computes the
other axis to `auto` — so anything a child pokes out is not merely
drawn outside, it is PANNABLE. **This is `.sheet`'s own lesson a second
time**, and the note pane never got the rule.

**What poked out was a drag handle's optical pull.** `.nt-grip` carried
`margin-right: -6px` to bring the mark out to the text column's right
edge, which put six pixels of a 34px press target outside the pane —
and six is exactly what the pane scrolled by. The axis is stated on all
four panes now, and the pull is GONE rather than clipped: `overflow:
hidden` clips hit-testing too, so keeping it would have traded a pan
for a smaller target. The mark sits about eight pixels in instead of
two.

**The sideways check visited three views and never a note.** It reads
Notes now, and a note OPENED and put into edit with a field focused —
its own step rather than a fourth entry in the loop, because that is a
state the other three views do not have.

### Three things the checks found about themselves

**A GOAL HAS TWO LINE SIZES.** The first cut read "the first line
field" in each layout — and in a goal that is the STATEMENT, its own
pair at 19. It reported `read: 16, write: 19` on a build where both
pairs were correct. Both are read now, which is strictly stronger: 19
against 19 is right and 19 against a 16px `.nt-gl` is the bug.

**A blank statement draws no marker.** Switching a note that opens on a
heading prepends an empty line, so the statement was empty and the view
drew *nothing in this goal yet* instead of `.nt-mk-s` — the check threw
rather than failed. It types one in and clears it again, because a
check that changes the state of the app is a check that breaks the next
one.

**And the bite proof's INVERSE was not unique.** `scrollbar-width:
none` is in three rules, so restoring `overflow-x: hidden` by that
anchor matched three places and the assertion stopped it. That is the
scripted-break discipline working as designed — the break ran, the
inverse refused, and the file was put back by a unique anchor and
hashed against the known-good sha1 rather than trusted.

## The jank was not the zoom, it was the strip

Reported as *janky whenever I'm trying to put in the notes, and how it
zooms in — how do we make note taking feel a lot more natural?* The
zoom is answered above. This is the rest of it, and it was MEASURED
before anything was proposed, by driving the editor rather than by
reading it.

**TAPPING A LINE MOVED EVERY LINE BELOW IT 43px.** The tools strip was
inserted after the focused row — in the FLOW — so putting a caret in a
sentence pushed the whole note down under your thumb. On the
twenty-line fixture that is twenty lines jumping, every tap. One
number, and it is the whole complaint.

**AND THE THINGS THAT LOOKED WORSE WERE NOT FELT AT ALL.** Return
rebuilds the entire note — **0 of 103 elements kept** — which reads
like the obvious culprit and is not: the scroll position survives
(400 → 402), focus survives, and the caret lands where it should.
Measuring that is what stopped a pointless rewrite of the row builder.
**The expensive thing and the janky thing were different things.**

**THE STRIP FLOATS ABOVE THE KEYBOARD NOW**, which is where a format
bar goes in every editor that has one. Measured after: every row
shifts **0**.

**IT REVERSES A WRITTEN RULE, and the reversal is the measurement.**
*The controls sit on the line that has focus — one strip, moved,
rather than a toolbar that is always up.* That was written for a
screen where every line was a field and there was no reading mode. The
strip is only ever up while a caret is in a line and it goes the
moment focus leaves, so it is still the one strip you are handed
rather than a toolbar you cannot put away — it has simply stopped
paying for that by shoving the words.

**`--kb` IS WHERE THE KEYBOARD ENDS, and iOS is why it has to exist.**
The LAYOUT viewport does not shrink for the keyboard, so `bottom: 0`
alone puts a fixed bar behind the keys. The VISUAL viewport is the one
that moves, and it is the same object the deck's height arithmetic
already trusted for a URL bar collapsing — `window.resize` does not
fire reliably on iOS and that one does. Written as a custom property
so the one rule that needs it reads it in CSS and nothing has to be
told when it changes, and floored at zero because the difference goes
briefly negative while the page rubber-bands.

**Floored above the BAR for the case with no keyboard** — a hardware
one, or a desktop. 78px is what the bar actually PAINTS at 390x844,
which is the pill's own top rather than the bar's box: the box reports
759 and the pill 766, and this file already had to learn that
difference once.

**Fixed positioning was checked against its ancestors first.** A
`transform`, `filter`, `backdrop-filter`, `perspective`, `contain` or
`will-change` on any ancestor turns `fixed` into `absolute` — silently,
and only on the screen that has one. All four of `#scNotePane`'s
ancestors came back clean before a line was written.

**And it is appended to the PANE rather than the poster**, so a
repaint sweeps it. Anywhere the paint does not clear, a strip would
survive every redraw and stack up.

**The room under the last line is taken in EDIT, not on focus.**
`padding-bottom` extends the scroll area without moving a single line,
and spending it when the mode opens rather than when a caret lands is
what keeps the measured shift at exactly zero.

**Asserted as the SHIFT, never as where the strip sits.** A build that
merely moved it somewhere else in the flow passes any check on its
parent and fails the person typing. Proved to bite by putting
`insertBefore` and `position: static` back together — the pair that
was the bug — and watching it report `moved: [-45, -45]`, then
restored and hashed against the known-good sha1.

**WHAT IS STILL NOT APPLE NOTES, said rather than left to be
discovered.** The editor is one `<textarea>` per line — eight form
controls for a six-line note — so a selection cannot span two lines
and a paragraph cannot be dragged over and deleted. That is the one
remaining structural difference and it is a rewrite to a single
contenteditable surface, not a tweak: every reader of this record
walks a flat list of lines with `h`, `c`, `x`, `y`, `m` on each, and a
contenteditable would have to parse back into that on every keystroke.
Not attempted here, and worth knowing before somebody starts.

## The strip is glued to the line, and a mark carries

Reported twice in one message: *I'm still unable to access the bottom
row of the dots, brackets, headings. I can't see it. It needs to
probably be just below or on the side of the text of the note that I'm
doing.* And: *let's say I press bracket, and then I press the spacebar.
It should automatically continue there unless I break off of it.*

### Anchoring it to the keyboard was correct twice and reachable never

The strip was `position: fixed` at the keyboard's own top, off a token
the app wrote from the visual viewport — the layout viewport does not
shrink on iOS, so `bottom: 0` alone is behind the keys. Then a ladder
of re-reads, because iOS pans to reveal a focused field AFTER the
focus lands. Each round was another guess at a keyboard **this machine
cannot draw**, and each came back as *I still can't see it*.

**THE ASK REMOVES THE PROBLEM RATHER THAN FIGHTING IT.** iOS pans the
visual viewport to reveal the focused FIELD — so a strip in the same
coordinates as that field arrives with it, and there is no keyboard
left in the arithmetic. `position: absolute` against `#scNotePane`,
`top` written from the row's own rect in the pane's content
coordinates.

`--kb`, `scKb`, the two `visualViewport` listeners, the
`orientationchange` listener, the `focusin` settle ladder, the capture
`scroll` listener and `schedule/probe.html` all went with it. **A
mechanism that exists only to serve another mechanism goes when that
one does**, or it reads as something somebody might edit.

### It went in ABOVE the line and that was the wrong half of the answer

The argument was that the keyboard is at the FOOT of the screen, so
the band over a revealed field is the one that cannot be covered. It
is true, and it answers a question nobody asked. **A floating strip
COVERS something**, and above the line that something is a sentence
you have already written — reported off the phone with a screenshot
showing a written line gone behind the chips and a clear hundred and
twenty pixels of nothing under the caret: *why is it above where I'm
gonna text, blocking what I've previously written. Make it beneath it
as there is nothing clipping with it.*

**BENEATH, which is what was asked the first time.** Below the line
you are typing is the line you have not got to, and at the foot of a
note it is nothing at all.

**And the keyboard was never the direction's problem.** It is the
ANCHOR's, and the anchor already answers it: the strip is in the same
coordinates as the field, so iOS's own pan to reveal that field brings
the strip with it. What made the old one unreachable was being pinned
to the viewport, not being at the bottom of the screen. Reasoning from
"the keyboard is at the foot" to "so draw it at the top" carried a
solved problem into a decision it had no business in.

Off the row's BOTTOM, so the strip's own height never enters the
arithmetic and there is nothing to measure — which also took out the
clamp, and with it a `Math.max` that could not go negative.

**And nothing re-places it on a keystroke.** A row that wraps gets
taller and its own TOP does not move, so the anchor is stable — an
`input` hook there would have been a forced reflow per character for
a number that cannot change.

### Seamless is the absence of a frame

It shipped for one render as a CARD — a lifted ground, a hairline, the
card cast — and read as a panel bolted onto the note rather than as
part of it. The chips are already pills with edges of their own, so a
box round them is **the frame inside a frame this project has taken
out of five other screens.**

Flat page ground, no border, no radius, no shadow, aligned to the text
column rather than inset from it: it blots the sentence it covers, and
what is left reads as the note having opened a gap for the controls.

**AND IT COVERS WHAT IT COVERS WHOLE.** At 37px over a 43px row the
bottom of the hidden line came through underneath — on a bracketed one
that is six pixels of stem hanging below the chips, which reads as a
stray mark rather than as a line behind something. Sized to a plain
row and laid right on top of one.

### A mark continues, and the second Return is the way out

`m` is inherited by the line a Return creates, so the strip is pressed
once for a RUN rather than once a line — which is what a list does in
every editor anybody has typed in. **A bracket is the one mark that
could not be continued any other way**: it spans a contiguous run, so
an inherited 2 extends it rather than starting a second one beside it.

**THE BREAK OFF NEEDS NO CONTROL.** A Return on a line that is marked
and EMPTY takes the mark off and adds nothing — there is nothing to
add, because the line it would hand you is the one you are already on.
Asked for in those words: *unless I break off of it*.

**Both directions, because each passes on the other's bug.** A build
that inherits and never releases fills the rest of the note with
brackets; one that releases without inheriting has nothing to release.
Proved by breaking each on its own: with the release removed and
inheritance intact, the empty line splits into a second `|1`; with
inheritance removed, the new line is born `|0`.

**And the mark is read off the RECORD, never named in the check.** The
claim is that whatever mark a line wears is the one the next one gets,
which holds for a swipe, a bracket and a dot alike — a value written
into the assertion would make it a check on the fixture. The fixture
carries a swipe, so naming `2` there was a check that could only ever
have passed by accident.

**The check puts the note back**, with the extra line removed the way
the app removes one and the whole record asserted equal to what it
found — four sections below it read that record by index. A check that
changes the state of the app is a check that breaks the next one, and
this file has now recorded that four times.

### An empty string is not an anchor

The scripted break for the release was a replacement to `''`, so its
INVERSE searched the file for `''` and matched 596,811 times. The
assertion refused and nothing was written — which is the whole reason
the discipline is a scripted break, a scripted inverse and a hash,
rather than a copy of the file. The restore was redone against a
unique anchor and the file hashed back to the known-good sha1 before
anything else ran.

### The strip ran into the line, and only typing found it

Reported with a screenshot of the chips sitting on top of the line
being written: *when continuing, it runs into those options. I need you
to run a whole typing process to make sure that it actually works.*

**THE CHECK THAT SHIPPED PUT A CARET IN A ROW THAT WAS ALREADY LAID
OUT**, which is the one path that was never broken. A probe that
actually TYPED — thirteen steps, a caret into a wrapped line, a Return,
four characters, a line grown to three, a Return from that, a break
off, a chip press, a Backspace merge and a heading — found it on the
second step and measured it: **21px of overlap the frame the Return
lands, 43 by the third wrapped line.**

**TWO FAULTS, and the strip's own anchor is why there are two.** It
hangs off the row's BOTTOM, which is a moving number:

- **`scPaintNote` grows every textarea LAST**, after the focus that
  places the strip — so a redraw measured a note whose wrapped rows
  were still one line tall and everything below them sat 45px high.
- **A line that wraps moves its own bottom**, and nothing re-placed the
  strip. That hook had been taken out one round earlier on the
  reasoning that the row's TOP does not move — true, and the anchor is
  not the top. `scNoteGrow` has already written a height and read
  `scrollHeight` back on that keystroke, so the layout is flushed
  either way and two rects on top of it cost nothing.

**AND THE FIRST CHECK WAS BLIND TO THE FIRST FAULT: the suite ran GREEN
with that fix deleted.** Every line on the fixture fits on one, so a
Return taken from one of them puts a one-line row under a one-line row
and growing it changes nothing. **The order is the check**: type until
the field wraps to three lines, and only then press Return. Proved by
running with each fix removed on its own — `onReturn: -45` for the
grow, `onWrap: -43` for the input.

**ASSERTED AS THE GAP, never as overlap alone.** A strip that has come
adrift and sits ninety pixels clear of the line overlaps nothing at
all, which is how three steps of the first probe scored a pass while
plainly wrong.

**A REFERENCE HELD ACROSS A REDRAW IS A DETACHED NODE.** The check
captured `.nt-tools` once; a Return empties the pane and builds a new
strip, so every later read was of an element nothing draws. It reported
`gap: -554` on a build that was working — the same shape as a probe
whose selector matched the wrong thing, and the standalone probe was
right only because it re-queried inside each evaluate.

**And the restore has to clear the SAVE DEBOUNCE.** Every structural
change flushes on its own and a keystroke does not, so a 300ms wait
read the record back before the restore had landed — reporting the note
dirty on a build that had put it back, and leaving it dirty for the
section underneath. 700ms, past the 500 the debounce takes.

### A fragment of a mark reads as a fault; a fragment of a paragraph does not

The strip covers whatever is under it and no one height covers every
row: a plain line is 37px, a heading 59 and a wrapped one 105.
Measured, a heading left its bottom **14px** showing — the tail of the
name, its rule and the grip — which reads as a stray hairline rather
than as a heading behind something.

So a SHORT row is covered whole and a long one is not. Past a heading's
height what is underneath is words, and words half covered still read
as words. The strip takes its height from the row beneath it when that
row is no taller than a heading, and otherwise stays as it is.

## The deck is gone, and the picker is one board

Nineteen sessions under four headings, all on one screen, one press
each. It was a deck: four kinds on a chip row, the one you pressed
opening into its own hand of three cards, dealt on the way in and
cascaded or peeled between.

**THIS REVERSES "TWO LEVELS, BECAUSE A SPLIT IS NOT A WORKOUT."** That
argument was that one flat list puts Push beside Run as if they were
the same answer, and it was right about the thing it was protecting
and wrong about what protected it. **What it was protecting is the
GROUP, not the level** — and a heading carries it exactly as well:
Push sits under PPL and Easy under Run, nothing on the board claims
the two are the same kind of thing, and every session is one press
away rather than three. The level was how the group was SAID; it was
never the only way to say it. It is `.grp-h`, the app's own section
heading, because a heading reads the same wherever one is.

**THE CHOICE WAS MADE ON PRESSABLE OPTIONS, NOT ON PICTURES.** Three
labs, all rendered over the real nineteen sessions at 390x844 and all
pressable, because a picker has to be pressed to be judged: thirty-one
selection layouts, then twelve boards asking what the glyph IS, then
twelve marks in the ring's family. That is the rim lab's rule — options
come from lenses, and every proposal is rendered in the real app before
it is shown.

**WHAT GOES WITH THE DECK IS REAL AND IS LISTED**, so nobody goes
looking for it: the deal, the cascade, the peel and the lift with their
four keyframe sets, the two cards fanned behind the front one, the
swoop and its six drawings, the facet rim lit on a cone, the generated
grain, the scrim behind the figures, `--wc-lit` and `--wc-wash`, the
ten lift glyphs and four pace profiles, and the chip pager that stepped
through a hand. **595 lines of stylesheet and 188 of drawing came out
in one pass** rather than being left to cascade at nothing — a dead
rule that still cascades is not dead, and this repo has shipped that
three times.

**What survives whole is every BEHAVIOUR**, because none of it was
ever about a stack: a session can be more than one thing, rest is
exclusive both ways, the figures are yours and the minutes only
suggest them, the ladder splices the estimate, the foot names what it
is about to file, and the repair still reads a record written before
any of it existed.

### The mark is two rings

**The outer is how long, the inner is how hard.** Six ticks of ten
minutes, full at an hour.

**THE CAP CAME DOWN FROM TWO HOURS AND THAT IS THE WHOLE OF WHY IT
READS.** At 120 every session on the board sat in the bottom two
thirds of the arc and the top third was never drawn. Ten minutes is a
unit people say; fifteen gives four ticks and four marks round a
circle is a cross.

**A FULL MARK MEANS YOU GOT THERE.** Rounding alone lights all six on
a fifty-five minute session at a sixty minute cap, so a mark saying
"an hour" is drawn on a session that was not one. Below the cap the
count is held one short: full is reached by the clock, never by
arithmetic. Asserted in both directions, because a build that simply
never fills passes the first half on its own.

**AND NOTHING LOGGED DRAWS ZERO.** Ten minutes of cold rounding to
nought is an empty ring on a session you did — the day-off dot's rule,
that a thing which happened is never drawn as a thing that did not.
Both tracks are drawn whole under the filled part, so a ring at nought
is a ring rather than a hole, which is the habits screen's own
argument about losing the misses.

**THE INNER RING IS THE SUGGESTION, NOT YOUR ANSWER.** Effort is
derived from the session's own estimate through `scEffort`, the way
the card's Effort figure always was, so a tile says what this KIND of
session usually costs and the row under the board is where you say
what THIS one did. A ring that moved when you pressed Hard would be
the tile answering a question about the session rather than about
itself.

**BOTH RINGS ARE ONE HUE, AND THE INNER IS A LIGHTER OF IT.** That
reverses what stood here for a day: the inner was `--dim`, on the
argument that the same hue on both makes the pair read as one thick
ring with a gap in it. **The argument was about the same hue at the
same STRENGTH** — two marks told apart by nothing. A lighter tint is
told apart by VALUE, which is the register the grey was borrowing
anyway, and it costs nothing to say, because the pair is still one
colour: the tile answers *which session* once.

**62% OF THE HUE TOWARD `--ink`, SOLVED RATHER THAN PICKED.** Two
constraints pull opposite ways — paler separates the rings and costs
the hue, stronger keeps the hue and closes them up — so the figure is
the most hue that still clears a real separation. Measured in Lab
across the eight hues by two faces: at 70% the worst pair is **dE
11.9**, under the dE >= 12 floor this app already holds two colours on
one screen to; at 62% it is **15.6 dark and 22.8 light** with 57% of
the hue's own chroma left, so it still reads as that colour. Against
the CARD, because a ring is a graphic: **6.81:1 dark, 5.90:1 light**.

**AND IT IS `--ink` RATHER THAN WHITE, so "lighter" is per face.** On
the dark page `--ink` is white and the tint is paler; on the light one
it is near-black and the same rule DEEPENS it — which is the only
version of "lighter" that survives a white card, and the workout hues'
own light-face twins made that argument first.

**THREE HALVES, AND EACH IS THE OTHERS' BITE PROOF.** Reverting to
`--dim` reads **chroma 3.3** and fails the hue half while passing the
other two; drawing the inner in `currentColor` reads **dE 0.0** and
fails the two-marks half while passing the other two. Neither is
redundant and that is measured rather than argued. The chroma half is
a CHROMA rather than a hue angle on purpose: an angle off a near-grey
is noise, and `Math.atan2` returns a plausible number for it.

**1.7 WIDE, AND THE ARITHMETIC IS THE REASON.** The radii are 3.2
units apart, so at 1.7 there are 1.5 units of ground between the two
strokes and at 2.4 there are 0.8 — under a device pixel on a 1x
screen, and the pair closes into a disc with a hole in it. The 3.4
floor this repo measured before a closed shape fills in does NOT
apply: that is about an outline inside a glyph, where both edges are
strokes of one drawing and the space between them is a slot. A ring
inside a ring is two marks with ground between them.

**AND NOTHING ON SCREEN SAYS WHICH RING IS WHICH.** That is the cost,
it was named before this was built, and it is paid rather than solved.
What makes it affordable is that neither ring is the only statement of
its fact — the minutes are printed under the name and **both are
spoken in the tile's own accessible name**, which is the half a screen
reader does not have to pay.

**Two glyph passes were run before this and both were rejected**, and
the reason is the one this repo already had in writing: every honest
drawing of a lift is a bar with plates, so ten would be one silhouette
ten times. A tile is a third of a card and has no room to try again.
**The mark is a quantity because a quantity is a thing a shape can
genuinely be** — which is why the four pace profiles survived on the
card when the ten lifts did not.

### The answer must not go below the fold

The deck was 312px with the foot directly under it, so the control
that files your answer was always in view. **Nineteen tiles under four
headings are 841px in a 742px sheet**, measured on the real app at
390x844 — so with the foot in the flow you pick a session and then
have to go looking for the button that logs it. That is the board's one
genuine cost against the deck, and it is one the board does not have
to pay: the foot is `position: sticky`.

It only ever exists once something is picked, so there is nothing
stuck to the foot of a screen you have not answered yet. Asserted as
the button being ON SCREEN at the scroll position a press leaves you
at — a check that merely read `position: sticky` would pass on a foot
stuck to the wrong edge — and beside it that the sheet really does
overflow, because "the answer is in view" is vacuously true of a board
that fits.

**And it was found by opening the screen, not by reading the diff.**
Every other assertion passed on the build that had it buried.

### Two things the surgery itself taught

**`--wb-hue` is written on the element and declared in the sheet.**
The colours are DATA — one more workout is a row in `TRAIN_GROUPS`, not
a rule in the stylesheet — but a token only ever set from JavaScript is
invisible to `tests/names.js`, which fails it as pointing at nothing.
A default on `.wb-t` is what makes the check able to see it. The
Workouts swatch's `--wo-c` had to do exactly this, and the second time
is what makes it a rule.

**A test file has scopes, and `stored` was already taken.** A second
`const` at the same block level is a SyntaxError that takes the whole
file down before one assertion runs — this repo's oldest bug in test
clothes, for the fourth time. Found by listing every top-level
declaration in the section and counting them rather than by fixing the
one the parser happened to name first, which is the only version of
that check worth running.

## Note taking is one of the five

Mind asked what you read and what you listened to and had no answer at
all for the thing you do in this app's own Notes tab. Asked for as *I
want note taking to be a part of Mind as well, which you can select
which one, so you can see the day it was taken on* — so a fifth kind,
and the one pick in that sheet that costs no network at all, because
the list is already on the device.

**IT IS A KIND, NOT A SECOND FIELD ON JOURNAL.** A journal entry is
words with nowhere else to live; this is a session spent in a note that
exists on its own screen. Two different answers to what you put in your
head, and folding them together would have made the title of one the
placeholder of the other.

**WHICH NOTE, NEVER A COPY OF IT.** The record carries `nt`, the note's
id, beside the title it had on the day. The id is what is read where it
still resolves, so renaming a note renames it on the wall — and the
recorded title is what is left when the note has gone, which is the
dangling-id rule the tag on a block already keeps. Asserted as both: the
rename following, and an id pointing at nothing still reading as
something you did.

**THE PICK IS DRAWN THE WAY A BLOCK DRAWS ONE.** `.nt-pick` chips with
the note's own glyph and its own hue — the same control the block editor
offers, single-select here because this is one session in one note where
a block is ABOUT several. And the cover on the wall is the note's glyph
on its own colour rather than initials on a hashed hue: a note already
has both, so a tile is the same object at a bigger size.

**The hue is seeded into the cover's own `--mh` rather than taking
`--w-*` whole.** That material is white on a fixed 42/34 hsl and is
measured at that; pouring a tag literal in at full strength would put
white on a colour nothing has checked. Only the angle moves.

**FIVE CHIPS STILL FIT ON ONE ROW, and that was measured rather than
assumed.** Four was a segmented control and six is a ladder — at 390px
the five come out 68px each with none clipped, so the segmented track
stays. A second row of them is the two rows of chrome Showing up took
its switcher out for.

**THE PICK SURVIVES A CHANGE OF KIND, AND THE FIRST GUARD ASKED THE
WRONG THING.** Written as a comparison between the OLD kind and the NEW
one it was right for Read to Note and wrong for Read to Walk to Note:
Walk has no pick of its own, so the middle press broke the chain and a
book arrived on the note list with the foot still offering to file it.
A pick knows which list it came off — it carries a note id or it does
not — so the question is asked of the PICK. Found by a check that read
the foot as well as the row, because the row alone said the pick had
gone while the foot said it had not.

**And a tick and this record are ONE claim**, so unticking Mind deletes
it. That is the app working and it cost a fixture an hour: a helper that
presses the tile to open the sheet unticks first when the tile is
already on, so a record planted against a ticked tile was gone before
the sheet could read it and the pick came back empty on a build that was
right.

**A note's key is flushed on the way OUT of the page.** So a test that
writes `sched.note.v1` and reloads has the app put the old copy straight
back — which is already written up against the damaged-shape check and
read here as a rename simply not landing. Renamed through the UI
instead, past the 500ms save debounce.

## The calendar is the week read back

Asked for as *a calendar view for the main tab so I can see the things
I've done on those days from a better view*. The strip is seven chips
and the list under it is one day, which is the right shape for the day
you are IN and says nothing about the month behind you.

**THE DOOR IS THE DATE.** The head already prints which day you are on;
pressing it for more days is the control naming itself, which is the
rule that put the stops on Today and took the corner glyph off the
objectives. A calendar glyph in a corner names nothing and this app has
removed one of those already. `#scHdDate` is a `<button>` now and
DISABLED on every other view and while the head is armed — one node
rather than a paragraph swapped for a button, because one node cannot
drift from itself, and a control that does nothing where it does
nothing should not be in the tab order saying so.

**IT IS A READ-BACK, NOT A SECOND EDITOR.** Every write on this app is
refused outside today and the two days behind it, so a month of
pressable rows would be a screen of controls that mostly refuse — which
this file already decided is worse than a control that is not there.
The only buttons in it are the days, the months and the way back, and
that is asserted as the day's rows being `<div>`.

### The cell is a ruled box, a date in its corner, and a rule at its foot

**SIX TREATMENTS WERE DRAWN OVER THE REAL MONTH at 390x844 and read at
1:1**, because what kills a cell treatment is what THIRTY of it look
like rather than what one does. A ring round the date won that round
and shipped. Ten more were drawn a day later, from deliberately
distant structures — a ruled wall calendar, cards, a flood, a tile
grid, dots with no cell at all, stacked marks, a row a day, a bar
chart, an area chart and a clock face — and what was picked off that
sheet is **Paper**: the grid ruled into cells, the date top-left, its
hue dots under it, and one thin rule along the foot for how much of
the day you kept.

**A CALENDAR IS THE ONE LIST IN THIS APP THAT IS A TABLE**, which is
the rule this reverses and the reason it is allowed to. Nothing is
drawn between the rows anywhere else here, because a line between two
items is what makes a list a table and a table is a thing you scan
for a value rather than a list of things you are going to do. A month
IS a thing you scan for a value: the 9th is a cell you find by
counting across and down, and the rules are what you count along.

**AND THE RULE AT THE FOOT IS THE BAR THAT WAS REJECTED**, which only
looks like a reversal. The bar lost on a GAPPED grid, where a mark
floating under a number reads as belonging to the row below it; a
cell with its own four edges is what takes that argument away. The
edge is the whole difference and it is why the two rounds could
honestly reach opposite answers.

**WHAT THE OTHER NINE COST.** Cards and a flood are the loudest
objects on the sheet at the top of their range and cannot separate a
half-kept day from a missed one at the bottom. Dots with no cell are
the purest answer to the hue dots and leave you counting rows to find
the 9th. Stacked marks say how many and never which. A row a day
reads beautifully and is thirty rows of scrolling with the week's
shape gone. A bar chart gives the month's shape and no weekday, so
*I always miss Wednesdays* is unanswerable. An area chart draws a
line between Tuesday and Wednesday, claiming a value that does not
exist. And a clock face is the most distinctive thing of the ten with
no dates and no weekdays at all — it answers what shape the month is,
never what you did on the 9th.

**THE RULE SAYS HOW MUCH, THE DOTS SAY WHICH.** Reported in one line
mid-build — *I wanna see the hue dots indicating what was done that
day* — and it is the rule this app already keeps: a colour says WHICH
and only a colour can say six things inside forty pixels. Each dot is
that item's own hue through `scTagHue`, which is the colour its tag
wears everywhere else, and a habit you added yourself brings its own.
The rule carries no hue at all, because a colour there would be the
screen grading your month back at you.

**A DATE IS A DATE, AT ONE WEIGHT.** The ring version dimmed every
day outside the record, which was right while every cell carried a
mark and a quiet one had to be told from a kept one. With the rule
drawn only where there is something to say, there is nothing left for
the dimming to separate — so it went, and the class stayed, because
it is still what gates the rule and what the check reads.

**A `<button>` CENTRES ITS OWN CONTENT WHATEVER `display` SAYS.** The
cell went in as `display: block` with 3px of padding, and the date
landed **17.9px down a 50px cell** — exactly where the dots start —
so every logged day wore a hue dot across its number. `display: block`
on the number did not move it either; the centring is the BUTTON's.
A flex column is what turns it off. The lab this was chosen from drew
the cell as a `<span>`, which has no such rule, so the treatment was
correct and the shipped copy of it was not: **a mock and the app
disagree about the element, and that is a difference a render finds
and a diff does not.**

Asserted as the GAP between the date's box and the dots', because the
cause is one declaration and the symptom is what anybody would
report. Proved to bite: reverted, it reads `top: 19.4, gap: -11.4`.

**AND THE DAY LETTERS HAD TO LOSE THEIR GAP WITH IT.** `.cl-dows` was
a 7-column grid with a 4px gap over a grid that now has none, so the
two sets of columns no longer describe the same tracks. At `gap: 0`
they agree to within 0.9px at the left edge and 0.1px at the right,
measured rather than assumed.

**A DAY WITH NOTHING TO SAY DRAWS NO RULE AT ALL**, which reverses the
day-off dot's rule about never leaving a hole — and the reason is what
a MONTH is made of. With a track on every cell the eighteen days still
ahead drew eighteen full grey ones, which is wallpaper, and it made
the grey one on a day you actually missed mean nothing. The NUMBER
holds the cell's geometry either way, so there is no hole left.

**AND A DAY BEFORE THE RECORD BEGAN IS NOT A DAY YOU MISSED.** Drawn
from the template alone every cell reads as a full day you kept none
of, so a phone that opened the app yesterday would show a year of
failure — the wash of red across a week you missed that the habits
screen refuses by name. The grid says nothing before the first thing
you ever logged.

**TODAY IS THE STRONGEST TYPE ON THE GRID, NOT A SECOND RING.** A ring
round the date is already the mark and a concentric one is two marks
answering different questions in one drawing.

### And a day opens on everything that was on it

The blocks it asked for and what became of each, in the week row's own
four words; then what you LOGGED by name rather than only how many,
because a count says you showed up and the names say what you did;
then what you trained, what you read and what you had decided mattered.
`scWorkTag` is one drawing of the trained tag now, shared with the
week's row — two constructions of it is two places to keep the token,
the first-component rule and the neutral fallback in step.

**The arrows refuse at both ends** rather than landing you on an empty
grid: nothing before the first thing you logged, and no month that has
not happened.

**And the check for it must not claim a friend code.** The door check
visits Friends to prove the date is not a control there, and arriving
at that tab CLAIMS one — with no url the app falls back to its own
deployed worker and the section made the one request this whole file
exists to forbid. Pointed at a dead end on this origin instead.

## A habit of yours is not asked about streaks

Reported in one line: the built-in three make sense on the things that
are meant to be daily, and none of them makes sense on something like
cooking. **A streak on a habit you keep twice a week can never pass
two whatever you do** — it is a figure about the CALENDAR rather than
about you — and "days on now" is that same figure asked again.

What a habit like that has instead is a shape in the week and a
rhythm: **which day it lands on, how many there have been in thirty
days, and how long it has been.** Yours only. Train and Mind are daily
by design and their streaks mean exactly what they say, which is the
half of the old reading that survives — and a change that swept them in
with yours would have taken the streak off the one item it is truest
about. Both directions are asserted.

**A MAJORITY OF ONE IS ONE**, which is the Workouts panel's own rule
for the same reason: naming "Sundays" under a figure of 1 is the app
inventing a routine out of a single Sunday. Three of them, and a real
share of the whole — with seven days to land on, chance alone is a
seventh, so a day carrying two fifths of them is the day. Anything
less says *Any day*, which is a true answer rather than a missing one.

**Asserted as the ABSENCE of the word as well as the presence of the
three**, because a build that added them beside the old ones passes
every check written the other way round.

**Two glyphs went in with it.** A tally — four uprights and the fifth
struck across them — which cannot be taken for the streak's three
filled blocks, and a clock for how long it has been. The clock never
sits beside `now`, the other ring on that list, because this is the
figure that replaces it.

### And a habit with an AIM is asked about progress instead

Asked for as *can we just try the progress, maybe just having a
progress bar, then how consistent that will be with making progress*
— which turns out to be two questions, and the options split on which
one they answer. **Nine treatments were rendered over the real sheet
at 390x844 on a real record and read at 1:1**, plus two on the tile.

**THE MAP GOES; IT DOES NOT GET A BAR UNDER IT.** That is the whole
of what was chosen and it is what every rejected treatment had in
common — a bar under twenty-six weeks of cells is two pictures of one
record, which is the frame-inside-a-frame this project keeps taking
back out. The six built-ins are daily by design and a map of every
day is the right picture for them; one of yours is kept three times a
week, and on that shape the map is mostly empty while the question
you actually have is whether you are keeping the number you set.

What it beat: **one bar under the map** (the duplication above),
**pips** — the aim drawn in its own units, which is better at three
and is seven slivers at seven — **a marked target**, the only one
that can show you going past the aim and the one that costs a moment
to read, **a percentage of thirty days**, which on a real record
landed on exactly 100% and cannot say you did more, **twelve weeks
under the map**, **now against the thirty days before**, and **a
rolling rate as a line**.

**AND TWO OF THEM FAILED ON A RULE RATHER THAN A LOOK.** Now-against-
before prints a big **−1** when you are level, because the current
thirty days always contain an unfinished week — and a figure that
large saying you have got worse is the screen grading you, which this
app has never done. The rolling line was the only treatment that
SHOWS you got better rather than stating it, and it is the one to
come back to if the consistency question is ever asked on its own.

**AN AIM OF NOUGHT KEEPS THE MAP**, because there is no denominator
to draw against — the same gate `scTagWord` already uses to decide
whether the tile can say "3 a week" at all.

**THE TWELVE WEEKS ARE THE TWELVE BEHIND THIS ONE.** The week in
progress is the figure above them, so drawing it in the strip as well
puts a stub on the end that reads as a week you missed rather than
one you are in — and says the same thing twice. The rendered option
had it; the shipped one does not.

**THE HEAD SAYS WHAT THE PANEL COVERS**, which is what `.ty-span` has
always done: `12 weeks` where every other item says `26`. Left at 26
it is a caption for a drawing that is no longer there.

**AND THE FILL IS MEASURED AGAINST THE CARD, NEVER AGAINST THE
TRACK.** The obvious claim is 3:1 between the filled part and the
rest, and it is **unreachable**: scanned over every grey from black to
white, the best any track can do against the worst of the seven habit
hues is **2.69:1 on the dark face, with a WHITE track** — violet is
simply too mid-luminance for a neutral that also has to be visible
against a near-black card. So the requirement was wrong rather than
the design. The fill's top, foot and leading edges all border the
card, where the worst hue reads **3.52:1 dark and 4.44:1 light**; the
track is a SURFACE, held to what every other unlit mark here is held
to. A track tinted with the hue itself would have cleared it and is
refused on a different rule: an unlit mark is never a weaker copy of
a lit one.

**THE SAME FIGURE IS ON THE TILE**, which is the screen you actually
look at — the sheet is two presses in. The tag already said *3 a
week* and nothing anywhere said how many of the three you had. What
it costs is two windows on one tile: the word is about TODAY and the
track is about the week. Asserted as the tile and the sheet being
EQUAL rather than each against a number, because one source drawn
twice is exactly how the two come to disagree — proved by giving the
tile its own denominator and watching it read 33 against 50.

**`.ty-body` IS `display: contents`**, so a track appended to it
lands in the CARD's own grid and sizes to its content: measured, it
came out about forty pixels wide in a 145px tile. `grid-column: 1 /
-1` is what makes it a bar.

**And the fixture had to be split in two.** The habit the rhythm
figures were measured on had an aim, so the day this shipped it
stopped drawing them — the check would have failed for the right
reason and named the wrong thing. There are two habits now, one with
a number to be measured against and one without, so each path is
measured on the record it is for rather than one of them being
asserted as an absence.

**And a computed background is never the token's own text.**
`--tick-off` is a hex and `getComputedStyle` serialises `rgb()`, so
the first cut of the lit/unlit count compared the two as strings,
matched nothing, and reported **twelve of twelve lit on a panel
drawing ten**. It resolves the token through a probe element the
browser has actually styled. This repo has now met that class of
fault three times — a `color-mix` read by a digit match, a box-shadow
read by a hex compare, and this.

### Two checks the suite found about itself

**A DISABLED CONTROL IS NOT A CONTROL.** The press sweep asks every
button in the app to answer a press, and the handler refuses a disabled
one outright — which is the app's own rule that a response to a press
that does nothing is worse than no response at all. The head's date is
a button on the week and disabled everywhere else, so the sweep was
asking the one thing in the app that is deliberately inert. Narrowed
rather than relaxed, and **proved by breaking something it must still
catch**: a handler taught to skip `.tab` reports four silent tabs. The
first attempt at that proof did not bite and was a bad BREAK rather
than a blind check — excluding tabs from the `closest()` left them
reachable through the `cursor: pointer` fallback, and the handler found
them a second way.

**AND A SELECTOR STRING IN A FIXTURE IS AN IDENTIFIER NOTHING TYPE-
CHECKS.** The state tags' contrast check read its rule with
`sel === '.row .st'`, so the day the calendar's own rows joined that
comma list the check stopped matching and reported an empty tag. It
reads by CONTAINMENT now. Fourth time this file has recorded that
shape, and the first time the identifier was a CSS selector rather than
a palette name or a workout key.

## The week read back, a day a card

Asked for as a weekly view of the calories, the habits, the sleep —
everything on Showing up, a day at a time, in one screen. **Fifteen
were rendered over the real app at 390x844 and read at 1:1**, and the
one that was picked is **day cards**: a card a day, its name and how
many of the items it asked for you kept, and under that every item's
own glyph with its figure beside it.

**THE DOOR IS THE LINE THAT ALREADY SAYS HOW TODAY WENT.** `5 of 6
today · 1 day streak` is the summary of one day, so pressing it for
the rest of the week is the control naming itself — the calendar's own
move, where the head's date opens the month. Nothing new is drawn on a
screen that took its own switcher out for being too much, and the
caption is a `<button>` rather than a paragraph somebody styled to look
pressable.

**IT IS A READ-BACK, NOT A SECOND EDITOR**, which is the calendar's
rule for the calendar's reason: every write here is refused outside
today and the two days behind it, so a week of pressable rows would be
a screen of controls whose only answer is no. Asserted as every card
being a `<div>`.

**ONE NUMBER RULE FOR EVERY ITEM, BECAUSE THE GLYPH SAYS WHICH.** A
tick is a tick, a thousand is `2.6k`, ten thousand is `12k` — the
decimal goes at the point where it stops fitting rather than at the
point where it stops mattering. Six figures with six units spelled out
do not go across a phone, and the column is already named by the mark
above it.

**A DAY THE THING WAS NEVER ON IS NOT A DAY YOU MISSED IT**, and here
it costs no new mark: a dash says it was on and you did not, and
NOTHING says it was never on. Two dashes told apart by weight would be
two glyphs with one silhouette. The fixture is what makes that a claim
rather than a sentence — Train is on Monday's schedule and not
Tuesday's, so one draws a dash and the other draws nothing, and a
build that blanks every miss passes either half on its own.

**AND A TICK ALWAYS WINS IN THE COUNT, which it did not.** The
denominator was `scApplied` alone, so an item you ticked on a day the
schedule never had it was dropped from the count entirely: measured on
a day with five kept things it read **4 of 5**. That is the strip's own
rule — Train on a Sunday it is not scheduled is still a day you
trained — arriving one screen over, and it is the same shape as the
count that reported a three-day-a-week schedule as four misses every
week.

**AND A DAY BEFORE THE RECORD BEGAN DRAWS NO CARD.** Every NUMBER
applies on every day, so a week you never opened the app in comes out
as seven cards of dashes reading `0 of 4` — a wash of red across days
that were never asked of you, which is the one thing this screen never
does. Measured: the fixture's record starts on a Wednesday and the week
before it draws five cards, beginning there. A day still AHEAD draws
none either, for the same reason the calendar's cells do.

**SPOKEN ONCE, NOT AS TWELVE MARKS.** Six glyphs and six figures read
out separately charge twice for what the card already says, so the row
is `aria-hidden` and the card carries one sentence — the Workouts
panel's own rule. It says *not on* where nothing is drawn, which is the
half a screen reader would otherwise have no way to hear.

**SIX ITEMS GO ONE ROW AND EIGHT GO TWO BALANCED ONES.** `--wv-c` is
the item count up to six and half of it rounded up past that, so eight
are 4 and 4 rather than six and a lone pair — the Mind ladder's own
fault, and the lab this was chosen from only ever drew six of them.
Asserted as the measured tops rather than the declaration, because a
column count can be right and the layout still ragged.

**AND IT REACHES BACK, refusing at both ends.** A review you can only
run on the week you are in is a review you cannot run on a Monday,
when the week you want is the one that has just ended. The calendar's
own arrows, reused rather than redrawn: nothing before the first thing
you ever logged, and no week that has not started. Both ends are
asserted, because an arrow that only ever refuses is indistinguishable
from one that does nothing.

### The dash was 2.75:1, and opacity was the lever again

An unlit pair went in at `opacity: .45` over the whole of it — glyph
and figure together — and the figure is 9.5px, the smallest type on the
card. Measured on composited pixels: **2.75:1**, under the bar, on a
mark that had passed every check written about it because none of them
looked at a pixel.

**THE OPACITY WAS A SECOND STATEMENT OF ONE FACT.** The glyph already
says unlit by wearing the flat neutral instead of the item's own hue,
so the .45 said nothing the colour had not, and it was the half costing
contrast. Gone rather than lowered: *opacity was never the lever* is
the friend's-week disc's own measurement at 1.30:1, and *an unlit mark
is never a weaker copy of a lit one* is the progress track's.

**A VALUE TAKES THE INK AND A STATE STAYS QUIET**, which is the tile's
own rule one screen over — *only a VALUE does: `not yet` and `missed`
are states, and an absence drawn at the size of an achievement is the
screen shouting about something that has not happened.* A logged figure
is `--ink` at **17.73:1** and a dash is `--dim` at **8.59:1**.

**Three halves, and the break fails all of them**: the dash's floor,
the value being the ink, and the two being different colours at all.
Put the opacity back and take the ink off and it reads `dash 2.75, val
8.59, valIsInk false, differ false`.

**And `--ink` is a HEX, so a digit match reads it as nothing.**
`rgbOf('#fff')` is null and the check crashed on it — reported as **0
assertions across 1 files**, which this file has already recorded as
the greenest-looking failure there is. The token is resolved through an
element the browser has actually styled. Third time: a `color-mix` read
by a digit match, a box-shadow read by a hex compare, and this.

### The inverse refused, and that is the discipline working

The bite proof broke the tick rule by rewriting one line — and the line
it rewrote to already existed further down the same function, in the
row loop, so the INVERSE anchor matched twice and the assertion wrote
nothing. The file stayed broken and the sha1 said so; the three later
proofs then ran on top of it, which is visible in their output as
Monday reading `4 of 5` throughout. Restored by an anchor carrying the
line UNDER it, which is unique, and hashed back to the known-good
value.

**A break and its inverse are not the same edit read backwards.** One
is unique going in and ambiguous coming out, and the hash is the only
thing that knows.

**AND AN INSERT'S INVERSE HAS TO PUT IT BACK WHERE IT WAS.** The CSS
proof deleted a rule and re-inserted it against the nearest anchor,
which was the rule ABOVE rather than the one below — so the file came
back visually identical (the `:not` carries enough specificity to win
either way round) and hashed differently. The hash is what caught it,
and a restore nobody hashes is a restore nobody has checked.

## The intro's last card is the two doors nobody can find

Asked in one line — *how to access weekly view and also calendar view*
— and that question IS the finding. Both are a LINE OF TYPE that
already says the answer for one day: the head's date opens the month,
and `5 of 6 today · 1 day streak` opens the week. Neither looks like a
control, which is exactly the intro's own rule for what earns a card:
it has to be something you could not find by pressing around.

**AND THE CARD IT REPLACED HAD TO GO ANYWAY.** *Open objectives from
the top of the week* named a control deleted two passes earlier — the
THIRD sentence here to outlive its mechanism, after "Seven day cards"
and "Flip for objectives". It did not need rewording: the objectives
are a row of cards ON the day now, and the ghost card in that row
prints *What matters today* in the shape of the missing thing. **A
card about something the screen already draws is a picture of what you
are already looking at**, which is the one thing this intro refuses.
So the count stays at four.

**THE CHECK THAT WAS MISSING ALL THREE TIMES IS THE ONE ADDED.** The
copy checks hold the VOICE — no dash, one short sentence — and could
not have caught a single one of them. The doors a card names are
asserted to be real `<button>`s on the page behind the intro, so the
day the date goes back to a paragraph the suite fails rather than the
sentence quietly becoming false. Proved by reverting `#scHdDate` to a
`<p>` and watching it fall over.

**AND THE FIRST VERSION OF THAT CHECK FAILED ON THE CORRECT BUILD.**
It also asked the tally caption for its accessible name — which
`scPaintTally` writes, and the intro opens over the WEEK, so the
caption is an empty button until Today is painted. Its *open this
week* is asserted where Today is up, in the week sheet's own section.
A check that cannot pass on a working app is the crown-placement
trap, caught before shipping this time rather than after.

### A month grid was drawn twice and cut both times

**First as a 4x2 of 1.9-unit cells on a sheet rising from the foot** —
the objectives card's own machinery kept, on the argument that the
gesture is the same one. At the 26px this is drawn that is two pixels
a cell: the grid smeared into a keypad under what read as a display,
and the whole thing was a calculator.

**Then bigger — 4x3 at 3.4 units, the page and the sheet gone.**
Rendered at 1:1 it is STILL a numpad, because a short bar over a grid
of rounded squares is that silhouette whatever the cells measure. Two
glyphs with one silhouette is worse than a glyph missing, because the
card is then confidently wrong.

**So it is a different true thing**, which is the ten lift glyphs'
rule and Pattern's own: **a STACK of days**, the one you are on in
front and the ones behind it behind. Three big shapes rather than
thirteen small ones, a silhouette no other card here has, and it is
what both doors actually open — more days than the one you are looking
at. Each page is FILLED with the ground so it covers the one behind,
which is the deck glyph's own fix.

**The one furthest back arrives LAST**, or the pair reads as a shuffle
rather than as days coming out from behind today.

**AND THE FIRST TWO SCREENSHOTS OF IT MEASURED THE ANIMATION.** The
scene was shot at an arbitrary moment and came back as a bare line
with no grid at all, because `0%, 26%` is opacity zero — a full second
of every cycle where the drawing is not there. It reads exactly like a
feature that did not ship. **A drawing is judged at rest**, with
`animation: none`, which is also the only state the reduced-motion
check measures.

**`.tr-sheet` went with the card that used it.** Nothing referenced
those keyframes afterwards, and a dead rule that still cascades is not
dead.

## Pattern is gone, and the ask stayed

The third stop on Today, and the one screen here that READ the record
back rather than drawing it. Out on request. What went with it is the
whole of the arithmetic — the difference of means, the twelve-week
window, the five-days-a-side floor, the fourteen rated days before it
would say anything, the ranked bars and the axis that carried their
direction — plus `scPatMids`, `scPatBlocks`, `scPatHeld`, `scPatRank`,
`scPaintPat`, 158 lines of stylesheet and its card in the intro.

**WHAT STAYED IS THE ASK, BECAUSE IT KEPT A READER.** `sched.rate.v2`
is still written by the row at the foot of today's card and still
drawn on the calendar's day sheet, which printed *rated 4 of 5* among
what that day was long before this. A record with somewhere to be read
is not a key nothing reads — the test this file applies to the palette
name, the subtitle and the old rating scale — and this one passes it.
The data is untouched: nothing sweeps `sched.rate.v2`.

### Removing a screen moved a door, and the gate is why

**THE CARD'S ASK IS GATED AND WAS ONLY EVER AFFORDABLE BECAUSE PATTERN
WAS NOT.** `scDayDone` holds it back until every block the day asked
of you is ticked, which is right — *"How was today?"* at nine in the
morning is a question you cannot answer. The cost of that gate was
paid by a second, UNGATED door, and this file already said so in the
card's own comment: *gating the only ask in the app on finishing
everything would make the record impossible to keep on exactly the
days worth recording.*

Take Pattern out and leave the gate standing and a day you never
finished can never be rated at all. **So the door moved to the
calendar's day sheet**, which is where it belongs rather than anywhere
new: that sheet is the one screen that already READ the rating, and a
reader that cannot answer its own question is a readout beside a
control somewhere else.

**It is the same `scRateRow`**, which is the rule this pair has always
kept — two drawings of one question is how they drift, and a day rated
four on the card had better be a day rated four here.

**AND ONLY ON THE DAYS IT CAN ANSWER.** `scSetRate` refuses outside
today and the two days behind it, so on a day three weeks back the row
would be five controls whose every press is a toast saying no — and a
control that exists and refuses is worse than one that is not there.
Inside the window it is the ask; outside it the figure goes back into
the summary line, which is what that sheet drew before. Both halves
are measured, because each passes on the other's bug.

### Two functions were deleted that were never Pattern's

**`scPatMid` FORMATS A FIGURE WITH ITS UNIT AND THE NUMBER DIAL CALLS
IT EIGHT TIMES** — the readout, the ladder's ends, the foot's *620
added, 2,620 today*, and both of the sub's states. The prefix said one
screen owned it; the dial had depended on it for months. It is `scFig`
now, renamed rather than left under a prefix pointing at a deleted
screen.

**And `scRateOf`, `scRateOK`, `scSetRate` and `scRateLoad` sat inside
the same region** and went with it, while four call sites outside kept
calling them.

**`node --check` WAS PERFECTLY HAPPY WITH BOTH.** A missing function
is a runtime fault: the dial would have thrown on the first drag of
Steps and the day card on the first render, and nothing before those
presses would have said a word. **What found them was opening the
screens** — the parse is not a check that the app still works.

### The rating's repair never wrote back, and that is the fourth time

The stricter check found a bug that had nothing to do with this
change. `scRateLoad` drops a damaged entry from `rateLog` in memory
and **did not save the result**, so three bad values were dropped on
every boot and all three stayed on disk — the repair redone every open
and lost the moment anything else wrote the key.

**It survived because the only thing that ever read it was Pattern,
which read the repaired copy IN MEMORY.** The screen looked right
while the record stayed damaged, for as long as nobody asked the
record. The old check read Pattern's own foot; the new one reads the
store, and reported `n: 40, bad: 3` at once.

`scClean` minting block ids that `scLoad` did not save, `scTrainLoad`
filling in a summed estimate it never saved, `scMindLoad` normalising
a damaged day in memory — and this. **Four times, and every one of
them was found by asking the RECORD rather than the screen.**

### And the intro went to three cards

*It reads itself back — rate how a day went and see what your best
days have in common* named a screen that no longer exists, which is
the fault the card added one commit earlier exists to catch. Removed
rather than reworded: what it taught is gone. `tr-bar`'s keyframes
went with the only scene that used them.

**Three cards is not a worse intro than four.** A count is not a
shape: the rule was always that each card says one thing nobody can
find by pressing around, and the rating row appears at the foot of the
day by itself.

## "How was your day" is gone

The ask itself, not just Pattern's screen: the row of circles at the
foot of today's card and the same control on the ungated door the
calendar's day sheet had become. `scRateRow`, `scSetRate`, `scRateOf`,
`scRateLoad`, `scRateOK`, `scRateSave` and the ring-that-fills glyph
all go with it, and so does the "rated 4 of 5" line the day sheet used
to print among what a day was.

**`sched.rate.v2` IS SWEPT ON BOOT, NOT LEFT.** It joins the palette
name, the subtitle and the goals key in the boot-time removal list: a
record with nowhere left to be read is a second copy of a decision
that no longer exists, and this repo has made that call often enough
that leaving it standing would be the surprise.

**AND `scDayDone` WENT WITH ITS ONLY CALLER.** It existed to gate the
card's ask on every block being ticked, and once the ask is gone the
gate has nothing left to guard — a function nothing calls reads as a
mechanism somebody might edit. `scDowDate`, which the ask also used to
resolve which card a rating belonged to, stays: it is a general
resolver two other places still call.

The whole PATTERN section of `tests/schedule.js` went with it — 512
lines built to measure an ask that no longer exists — along with the
calendar day sheet's `.rt` assertions and the rating half of the
friends-profile network-leak check, which is now "the week and the
note never leave" rather than three things.

## The month is a stop, and a cell says what you did

Reported twice in four words: *I can't see where to change the view.*
The calendar lived behind the date in the head — 12.5px of `--dim`
with no ground, no edge and no mark, which is a caption whatever
element it is. Seven treatments were drawn over the real head at 1:1
and the answer was none of them: **it is a tab now**, which is the one
place in this app nobody has to be told about.

**FIVE STOPS FIT AND THAT IS MEASURED.** 56.4px each at 390 and 53.4
at 375, 49 tall, both over the 44px floor, with `Calendar` at 45px of
label in 54 of room. At 360 it needed two pixels and the tabs' own
side padding paid them. At 320 five stops are **42.4px and under the
floor** — that is an iPhone 5, this app is measured at 390, and it is
a cost written down rather than one designed for.

**THE DATE WENT BACK TO BEING A DATE.** Two doors to one screen is a
control answering the same question twice, and the one that goes is
always the one nothing on screen can describe. Eight declarations
making a `<button>` look like a paragraph went with it, and so did the
intro card that said *press the date for the month* — **a card
picturing a tab is a picture of the thing you are already looking
at**, which is this intro's own rule for what earns a card.

**AND THE HEAD SAYS THE FIGURE, NOT THE MONTH.** It printed
`September 2026` for one render with the row directly under it saying
the same words beside the arrows that STEP it — a caption repeating
the thing it captions. The row names the month; the head says how many
of its days you put something on, which is the one fact the row cannot
carry. Held as a string and worked out on the PAINT: `scDate` runs on
the live pass every thirty seconds whatever view is up, and this walks
thirty-one days of blocks, ticks and sessions for a number that cannot
move while you are looking at it.

**A DAY IS A SHEET OVER A PANE.** The month was a sheet too, so the
day had to replace it and carry its own heading and an arrow back. As
a pane it is simply still there: the way out of a day is the way out
of any sheet in this app, and the sheet's title bar names the date, so
`cl-head is-day` and its arrow both went. Asserted as the grid being
under it the whole time and drawn again after — "the month came back"
passes on a build that rebuilds it and on one that never lost it, and
only the second is what a pane means.

### The cell carries a name

Asked for against a real app's calendar — a ruled grid with green
pills in it — and the one thing that reference cannot do at 390px is
fit a name: seven columns is **50.1px**, about six characters, so
`CHEST/SH` and `CHEST/TRI` both read as *chest something*.

Six treatments were drawn over the same August at 1:1: the reference
faithfully, one-word pills, glyphs, letters, bars, and what shipped.
**Pills carrying ONE WORD** won, because a workout's name already is
one word by construction.

**TASKS ARE THE BLOCKS YOU KEPT, not the ones the day asked of you.**
The schedule repeats, so drawing the template on thirty days is the
same five words thirty times; what changes day to day — and is
therefore the only thing a month can be about — is what you actually
did.

**THE COLOUR IS THE BLOCK'S SESSION**, which is the one WHICH a block
already has: morning, afternoon, evening, the same three the week's
own headings wear. A per-block hue would be a colour nobody chose.
Measured between a morning block and an afternoon one, because **a
fixture whose blocks are all before noon cannot tell a colour that
says which from a colour that says nothing at all** — the first cut of
that check would have passed on one flat amber.

**AND THE HUE DOTS WENT.** They were one dot per thing you TICKED,
which is a third record beside blocks and sessions, and three
registers do not go in 50px. What they said is still said by name in
the day sheet's Logged line, one press away.

**WHAT A CELL CANNOT HOLD, IT CUTS — and the List is the other half.**
The pair is the claim and it is asserted on the same word: `Wind down`
is cut in the grid and whole in the list. The fixture had to grow a
day whose ONLY kept block has the long name, because on a day where it
is the third of three it is a count rather than a pill and nothing is
ever drawn too wide to fit.

**THE OVERFLOW COUNT RIDES THE DATE'S LINE.** It sat under the pills,
where the reference puts `+1 more` — and the foot of a cell here
already belongs to the kept-rule, so the two drew over one another.
The date is right-aligned with the whole left of that line free.

**AND THE KEPT RULE WENT INTO FLOW.** It was pinned 4px off the cell's
bottom, exact while a cell held a number and two 4px dots; with a name
in it the second pill reaches the same band and the rule drew straight
across the word — 1.5px of overlap, a mark printed over type rather
than under it. `margin-top: auto` keeps it at the foot AND makes a
collision impossible, because the content now decides where the foot
is. It is **Tasks' alone**: on the workouts stop there is no
denominator for it to be a share of.

### Two questions, and only one of them is a pair

Tasks or Workouts is WHAT the month is about and rides the stops —
the same segmented control Today and Friends already use. Month or
List is HOW that grid is drawn and rides the month row beside the
arrows.

**MONTH/LIST WENT IN AS A PAIR AND THE MEASUREMENT KILLED IT.** Two
30px glyphs in a 64px track were chosen over two words in 96, on the
argument that the words cost the month name its centre. Reaching each
half to 44 makes them **overlap by twelve pixels**, so the later one
takes presses aimed at the first: the pair owned **38px across** where
a lone control owns 44. Widening it to hold two real targets is 88px,
which is the words' 96 for none of the words' naming — **the icons
were never buying anything.**

**THEN IT WAS 34 DRAWN REACHING 44, AND THAT MEASURED 38 TOO.**
`#scCalPane` is `overflow-x: hidden`, said out loud for `.sheet`'s own
reason, and this control is the last thing on its row: its right edge
and the pane's are the same pixel, so the five pixels the pseudo-
element reached were CLIPPED. Vertically it worked, which is exactly
what made the reading look like a neighbour stealing presses. **A
reach cannot leave its own pane**, so the box is the target: 44x44,
the same size as the two arrows beside it, square where they are round
because they step the month and this changes what the month IS.

One toggle, `aria-pressed`, filled when on — the head's Edit tile's
own shape, and the same control both ways, because a mode you can
enter and not leave is what every route to this app's editor was
rejected for.

### And a cell found by what it READS

`openRate` matched a day on the cell's own `textContent`, which was
the date and nothing else for exactly as long as a cell held a number
and two 4px dots. The day it held a NAME the string became
`13WakeTrain`, `find` returned undefined, and the next line took the
whole file down with *no cell for today* — **forty assertions before
the thing it was testing, and reported as `no summary`**, which is the
greenest-looking failure there is.

**Seventh time this file has recorded that shape**, after a day card
found by its label, a row found by its name, a palette name nothing
matched, a workout key that resolved to two cards, a selector string
in a fixture and a `<span>` that was the wrong span. The fix is always
the same one: ask for the thing the element was BUILT for. It reads
`data-day`.

## Showing up is the reference's screen

Chosen from twelve chart treatments drawn on a real tile at 188px and
three taken across the whole screen at 390x844, each read at 1:1. What
shipped is the area, with Water kept tall as a vertical gauge.

**THE CAPTION AND THE FOOT WERE ONE FACT IN TWO PLACES.** A 12.5px grey
line reading *5 of 6 today · 1 day streak* under the stops, and the
longest run in an 11px line at the very bottom of the screen. They are
one panel now — today, the run you are on, the best you have had, split
by hairlines — and **the panel is still the door to the week**, because
the thing that already says how today went is what asks for the seven
days around it. The denominator stays: adding a habit makes today
harder and the figure has to say so.

**THE NAME BECAME A LABEL.** 11px small caps in the quiet grey, which
is the whole of what buys the figure 27px and the chart its room. The
glyph stayed at 19px on the same line — your reference draws no mark at
all, and it is kept because it is the same object here, on the week's
rows and at the head of the history sheet.

**THE UNIT RIDES THE FIGURE**, so there is no tag on this screen any
more: `kcal` over `2,310 kcal` was the same word twice on the one line
that could have carried a chart.

**A TICK HAS A FIGURE TOO**, and it is the week — kept over the days it
was actually ON, which is the strip's own rule and the only denominator
that does not read a three-a-week habit as 3 of 7 for ever. "Logged"
was a restatement of the mark already in the corner; where the tick
came from moved to the line under the figure, which is where `Today`
and `This week` sit, and where Mind's book lands.

**AN AREA, NOT BARS.** Four bars at 38px is four solid blocks and a lot
of ink per tile, and six tiles of that is the dashboard this screen
keeps taking itself back out of. What an area CLAIMS is the space
between two readings, which on a daily count is a value for a moment
that never had one — the honest objection, taken knowingly, and the
dated ticks underneath are what say these are four readings.

**ONE TILE IS TALL AND IT IS THE ONE YOU ADD TO.** Not because Water
matters more: it is the one figure here you add to in a fixed unit
through the day, so the gauge is a thing you watch fill and the stepper
is the way in. `bump` is that unit and having one is the whole
condition. The stepper is three SIBLINGS of the card — a button inside
a button is invalid and collapses to one press while looking exactly
right — and the middle one is the dial, so the arrows make the common
answer one press and the figure between them reaches every other.

**0.3 L AND NOT 0.25, WHICH IS THE FAMILIAR FIGURE AND IS WRONG.** The
record keeps water at one decimal, so a quarter of a litre cannot be
written down: the first press stores 0.3, the fourth lands on 1.2 where
four glasses should make 1.0, and **the drift is invisible because
every figure on screen is a plausible one**. A bump has to be a
multiple of the item's own `step` or the control is lying about what it
adds.

**FOUR DAYS OF NOTHING IS NOT FOUR DAYS OF ZERO.** With no reading
anywhere in the window every point sits on the floor and draws a flat
line along the bottom of the tile, which reads as four nights you slept
none — the loudest possible claim about a record that does not exist.
Nothing is drawn instead, and the dates go with it.

**And `margin-top: auto` on the chart was doing NOTHING.** The card's
own `1fr` row already holds the slack, so the margin had nothing to
absorb; `align-self: end` is what puts the chart on the foot. Found by
breaking it on purpose and watching the check pass, which is the only
way a redundant declaration is ever found and the reason a check is
proved to bite rather than assumed to.

**A check keyed to POSITION had to move to `data-item`.** The tall tile
is hoisted to second so it starts the right-hand column at the top, so
the grid's order is not the item list's — and a check reading
`marks[i]` reads a different card the day that order moves, silently.

## The objectives are gone

The row of cards under the week strip, the sheet behind it, the frog,
the re-rank, the ghost card, `sched.obj.v1` and everything that read
it. Out on request.

**IT REACHED FURTHER THAN THE SCREEN IT WAS ON**, which is the thing
worth writing down: a feature is not the code that draws it. Three
other places were reading that record and each had to be answered on
its own terms.

**The friends profile had a switch for it.** `SHARE_ROWS` went from
four to three and `scShareGoals` went with the record. What the payload
does NOT do is send `goals: []` for ever: an off switch sends the empty
shape because a reader cannot tell a field somebody turned off from one
this build did not have — and a switch that no longer EXISTS is the
second of those, so the key is absent rather than standing empty.

**But the WORKER still normalises it, and that is not an oversight.**
Records pushed before this went out have up to thirty days left on the
server, and a reader that dropped an unknown key would take the day
with it. So a friend's record can still arrive carrying objectives; it
is read without being drawn, and the fixture carries three to prove it.

**The calendar's day sheet had a *What mattered* section**, which went
with the record it read.

**`scObjDay` OUTLIVED THE FEATURE AND IS NOW `scWeekDate`.** It answers
the Monday-first week containing today, and the day-off record and the
calendar's day sheet both still ask it. Renamed for the QUESTION rather
than the feature, because a helper named for something that no longer
exists is the next person's wrong turn.

**`--t-obj` went too.** A token nothing names is not caught by the
static check, which only asks whether a `var()` points at something —
so a dead colour sits in two palettes and in `TOKENS` looking exactly
like a live one. A dead rule that still cascades is not dead.

### Deleting a test section deleted four helpers with it

`show`, `dblRow` and `holdCard` were all defined inside the objectives
block, and forty-odd assertions elsewhere in the file called them. The
first two reported as **`0 assertions across 1 files`** — the
greenest-looking failure there is, because nothing says FAIL — and the
third took another full run to find, one `ReferenceError` at a time.

They live near the top of the run now rather than beside their first
caller. **A helper's home is not where it happened to be written**, and
a block you are about to delete has to be read for what it DEFINES as
well as for what it asserts: the fix is to list every `const` in the
range and check each against the rest of the file, which takes ten
seconds and would have saved two six-minute rounds.

**And a switch pressed by INDEX is an identifier nothing type-checks.**
`.pv-row >> nth=1` was Objectives and is now Workouts, so three checks
went on passing while measuring a different row. They set each switch
from the state it reports instead. Fifth time this file has recorded
that shape.

**The stored record is NOT swept.** Every other removed key here — the
palette name, the subtitle, the old rating scale, `sched.goal.v1` — was
dropped on boot, on the rule that a key nothing reads is a second
record of a decision that no longer exists. This one is sentences
somebody wrote, and deleting those is not a tidy-up. It sits on disk,
read by nothing.

## Weight training is all the same thing

Reported in one line with the screen attached: the caption goes, and
the selection tab goes *unless it's running or recovery*.

**THE CAPTION SUMMARISED THE PICTURE DIRECTLY UNDER IT.** *3 sessions ·
3 kinds · 3 this month* sat over a list of panels that each print their
own count and their own share of the month — three figures restating
what is already drawn, which is the duplication this project keeps
taking back out. And `kinds` was counting SIGNATURES, so Push + Abs and
Push were two of them: a figure nobody could have checked against
anything on the screen.

**THE PICKER HAS FOUR GROUPS BECAUSE IT HAS TO TELL CHEST FROM PUSH.**
This screen is the record read back, and there *All exercises* against
*PPL* is a distinction about which LIST a session was chosen off rather
than about what you did — two chips that both mean you lifted. What is
genuinely a different kind of session is a RUN and a RECOVERY day.

`scWorkLane` folds every lift group into one and leaves those two
alone. It is a function on this screen rather than a change to
`TRAIN_GROUPS`, because the picker still needs the four.

**AND THE STRIP THEN DISAPPEARS BY ITSELF**, which is the whole of what
the ask wanted: the rule was already *draw it only where there is more
than one lane*, so a phone that only lifts has ONE and no strip at all.
Nothing had to be special-cased for "unless it's running or recovery" —
folding the lanes made the existing rule say it.

**The tile's own pill went with it.** A tile reading `PPL` beside one
reading `All exercises` is two words for one thing, and neither is what
you did. It says `Weights`, `Run` or `Recovery` — the lane.

**`scTrainGroup` had one caller and it was that pill**, so it went too:
a helper nothing reaches is a mechanism somebody will edit, and the
first thing they would find is that nothing calls it. `.wo-head` went
with the caption for the same reason.

**Both halves are asserted and both were proved to bite.** Undoing the
fold reads `All|bro|ppl|Run` — the raw keys, because `LANE_N` has no
entry for them — and putting an empty `.wo-head` back reads `head: 1`.
The lanes check holds the pills beside the chips, because "the lanes
are folded" passes on a build that dropped the strip outright.

## Showing up is a mosaic

Five whole-screen replacements were built as real 390x844 phones in the
app's own palette and type, read at 1:1, and this is the one that was
picked: tiles of deliberately unequal size, a figure with its chart
inside the card, the vertical gauge with its stepper on its face. The
four it beat are worth knowing rather than re-deriving — a printed
LEDGER with dot leaders and no picture at all; a MATRIX of seven
columns by six rows, which answers *I always miss Wednesdays* and
throws every value away; a DIAL of six concentric arcs; a QUEUE holding
one unanswered item at a time.

**AND THE RAINBOW IS THE FINDING THE RENDER PAID FOR.** The dial drawn
in the six item hues is six saturated bands in a fan — a toy rather
than an instrument, and the loudest thing in the set. Six concentric
arcs can only ever be that, so colour has to leave the drawing and live
in the legend. None of that is visible in code.

### The three figures are one line, and the line is the heading

`Streak` over a 250px panel over `Progress` over the tiles: two hundred
and fifty pixels before a single tile, on a screen whose whole claim is
that you can see the day. They are one line now — the heading on the
left, `5 / 6 · 14 days · best 14` on the right — and **that is not a
tidy-up, it is what pays for the mosaic**.

**It keeps every word of the complaint that built the panel.** What was
wrong before the panel was three facts about one thing drawn in two
places at two sizes; one line is one place at one size, which is the
same rule taken further rather than reversed.

**STILL THE DOOR TO THE WEEK**, which is why the id survived the
rewrite: the line that already says how today went is what asks for the
seven days around it. **A `<button>` inside the `<h2>`**, never an h2
inside a button — the second is invalid and loses the heading for a
screen reader.

**30 drawn, 44 reachable.** A heading is about 20px of type and every
press target here clears 44. Claiming the difference as HEIGHT spends
fourteen pixels of the fold on nothing; a `::before` claims it as
TARGET and draws none of it, which is `.row-ed`'s own rule and the
objectives plus's and the children's dots'.

### The ticks lead, and the tall tile had to be re-solved for it

The numbers led, because they are what carry a figure. Asked for the
other way round and **the reason is better than the one it replaces**:
Train and Mind are the two things you DO, and the four numbers are what
happened while you were doing them. The first pair on the screen should
be the pair you came to press.

Nothing here is ordered by whether it is logged — a grid that
rearranges itself as you press it is a grid you cannot learn.

**AND THE TALL ONE STILL STARTS THE RIGHT-HAND COLUMN, which is a
property of the CURSOR rather than of an index.** A two-column grid
places left then right, so the tall tile lands on the right only when
an ODD number of half tiles precede it. It sat at index 1, which was
true by accident of the numbers leading — reorder without re-solving it
and Water drops into the left column with nothing else on screen
looking wrong. It is the first odd slot at or after the ticks now: two
ticks put it third, three put it fourth, and neither is a number
anybody had to choose.

**Asked of the DRAWING, never of a list of ids.** A tile drawing a
seven-block week is a tick and one drawing an area is a number, which
is the same fact the record carries one level down — and a fixture's
own names are an identifier nothing type-checks, which this file has
had to write down five times. **In reading order, never DOM order**:
the grid places its own tiles, so a build that emitted the ticks first
and let the placement put a number above them would pass on the markup
alone.

**And a habit of yours lands at the end of its OWN GROUP**, which is
the claim that survived the reversal. The check said "last on the
grid", which was true only while the numbers led; a tick of yours is
the LAST TICK, and that is a rule rather than a position.

### One tile is wide, and which one is arithmetic

The tall tile takes two cells of a two-column grid, so six items occupy
SEVEN cells and seven cannot pair. Something has to be full width, and
drawing that as a half tile with a hole beside it is the state this
fixes. **Which one is the LAST, and that moved with the order above**:
every tile before the odd cell is a half, so the hole is always the
last cell of the last row. It used to be the first item after the tall
block, which is the same cell seen from the other end while the numbers
led.

**Worked out rather than named**, so a seventh habit re-solves it — at
seven items the cells come out even and nothing is wide at all. That
half is asserted in the habits context, because the main fixture is
always six and a rule stranded on six would pass every check written
against it.

**The add control came OFF the grid for the same arithmetic.** The rows
carry a 108px floor so an eighth habit cannot compress every tile into
a strip of labels — and a 41px control sitting in one of those rows was
drawn at **168px**, a whole tile's worth of the one screen this layout
exists to fit inside. It is not one of your habits, so it does not take
a habit's box.

### An `<svg>` with a viewBox has a RATIO, and it sized the grid

`<svg viewBox="0 0 100 38">` at `width: 100%` resolves its height to
38% of whatever it is given — 66px on a 173px tile. As a flex item with
a basis of `auto` that 66px becomes the row's content height, and the
grid then sizes **every** row to it: measured at **238px a row against
the 108 asked for**, with nothing in the stylesheet looking wrong and
the drawing still correct.

Absolute inside a relative well, and a basis in PIXELS rather than
`auto`, so the well's floor is the number written down and the drawing
is told what it got rather than asked what it wants.

**And the check for it asserts the POSITION, which is the half that
could be proved.** Two consequence measurements were tried and neither
discriminates: the well's own height stretched to **.36 of its width
against an intrinsic .38**, a threshold that has to be wrong one way or
the other; and the row, held to the grid's own declared floor, came
back **169 against a ceiling of 194** with the svg put back in flow,
because the row it sits in is already being stretched by something
else. The 238px rows the bug produced needed a combination of this file
that neither break could reach. Both figures ride the payload, where
they name the shape of a failure; **neither is asserted, and that is
written down rather than left to look verified** — a clause that cannot
fail is worse than none, because it is what makes the rest of a claim
sound checked.

### The plot sits in a well, and only the plot

A curve with no edge is a smear on the card. **This is not the frame
inside a frame this project keeps removing**: that rule is about a
panel drawn round a list of objects, and a well is the AREA the marks
are measured inside. The gauge gets none and the week strip gets none,
because a filled track and seven blocks are already their own shape —
and a check that only looked at the area would pass on a build that put
a well round all three.

**The floor is 30px and it was 22 for one render.** A four-day series
normalised to its own best has the whole of its shape in that height,
and at 22 the curve came out as a smear along the top of the well:
present, correct, and saying nothing.

### The line under the figure names the figure

`5 / 6` is unreadable without `days on this week`, so a tick says that
every time rather than sometimes naming a block instead. **What the
block or the book had to say has not gone** — it moved to the FOOT of
the tile, under the strip, where it is an extra rather than the thing
standing in for the label. `Missed its window` went with it, and gained
the room to be the sentence the old line could only fit one word of.

**A number names its window, and only the tall one names an aim.** `of
3 L` is drawn there because the gauge beside it is literally measured
against that figure. **Steps has no aim anywhere in this app** — its
`marks` are the dial's ladder, so printing `of 20,000` off the top rung
would be the screen inventing a target nobody set. The mock did exactly
that and it had to be caught by reading the record rather than the
picture.

**Three marks on the gauge now.** A scale labelled at the top and the
middle and left bare at the bottom reads as one that runs out rather
than one that starts at nought, which is the end a person actually
checks a water tracker against.

### It does not all fit, and that is said rather than hidden

Six tiles with charts, an add control and a foot note do not clear the
fold on a 390x844 phone: the scroll went from **433px to about 150**,
which is one flick rather than three. The mock fitted because it drew
neither the add control nor the foot note. **Where there IS room the
rows take it** — `flex: 1 0 auto` on the grid with `minmax(108px, 1fr)`
rows, so a taller phone spends the difference on the charts rather than
on a gap at the bottom.

### Two of the mosaic's own checks did not bite

Proved by breaking each on purpose, which is the only way either was
ever going to be found.

**THE WELL CHECK PASSED ON A WELL WITH NO GROUND.** It was written as
`wellBg !== cardBg`, and `background: none` computes to a transparent
black that differs from the card on every channel — so deleting the
plot area's ground sailed through the check that exists to require one.
The ALPHA is the claim: a plot area has to be painted.

**AND A MISSING FOOT TOOK THE FILE DOWN INSTEAD OF FAILING.** One read
of `.ty-ft` had no guard, so removing the foot line threw forty
assertions early and the run reported `no summary` — the greenest-
looking failure there is, and the fourth time this file has recorded
it. It reads defensively now and fails with a name.

### And the glyph check had been measuring the label

It sampled the card's "ground" 34px to the right of the glyph, which on
this tile is the LABEL: measured, that point came back `--spent` on
four of six cards, so the check was comparing the glyph against the
words beside it. Both are around 5:1, so it passed — and it was not
measuring the thing it names. The ground is the card's most common
pixel now, which is the polarity-agnostic technique the friends board
already settled on.

**AND IT SAMPLED TILES THAT WERE NOT ON SCREEN.** `page.screenshot`
captures the viewport, so a tile below the fold read the page behind it
and reported **1.16 on a glyph that is drawn correctly**. Bounded by
the PANE rather than the viewport, because `getBoundingClientRect`
reports a box whether or not an ancestor is clipping it — a card
scrolled under the stops still reports a positive y and is simply not
painted. The pane is walked top and bottom and the COUNT of cards
measured is asserted beside the ratio, since a check that quietly
looked at four of six is a check that would miss the two it skipped.

## A block can be a moment, and a length is a bar

Waking up is not forty minutes long. Every block had a span because
every block had to have one, so a bare "wake at 7" came out as 07:00
to 08:00 — an hour the app invented so the row had a length to print,
and on Wake it was an hour of nothing.

**`e === s`, NOT A NULL END.** Every reader of this shape does
arithmetic on the pair: the head sums `e - s` for the hours committed,
the sort compares them, a move keeps the difference. A moment is a
zero-length span and all of that keeps working, where a null would be
a second shape to defend against at every one of them. Read with `<=`
rather than `===`, so a damaged record reads as a moment rather than
as a negative length.

**`scClean` WAS DROPPING THEM ON THE WAY IN.** Its gate read `e > s`
for as long as every block had a length, and the first render after
this shipped had the moment simply missing from the week — silently,
which is the harshest possible reading of a record that is exactly
what it meant to be. An end BEFORE its start is still refused: that
one cannot be read as anything. **The check asserts the ROW is drawn
rather than that the key still holds it**, because scClean is what
decides and a record it drops is one the week never draws.

**NO LENGTH SAID IS A MOMENT, EVERYWHERE.** One rule rather than a
default per pattern: "at 7", "7pm", "now" and "walk after the gym" all
say WHEN, and how long it takes is a thing you would have said. It
reverses five shipped assertions and that IS the change — the hour was
never measured, it was assumed. What still makes a span is saying so:
"for 45 mins", a stated range, or "no time limit", which is now the
third answer rather than the opposite of the second.

**The `before` anchor lands on the anchor's START.** Which is not
where the old span STARTED — that was an hour earlier — so the
assertion moved from 21:45 to 22:45 and the suite is what caught it.
A test updated from a probe's own fixture rather than from the one it
runs against is a test agreeing with the wrong week.

### The end field is gone and the bar replaced it

**A START AND A LENGTH, NOT TWO CLOCK TIMES.** Three reasons and the
first is the ask: "a moment" is not a time you can type into a second
clock field — it is the absence of one, which a field can only say by
being left equal to the first, which is exactly the state the old Save
refused. Second, it takes the `e <= s` failure away rather than
guarding it, so the toast saying the end has to be after the start is
gone with the check. Third, it is what you were choosing anyway:
nobody knows what time a forty-minute walk from 07:45 finishes.

**IT IS THE NUMBER DIAL'S OWN CONTROL, down to its classes.** `.nm-*`
reused rather than a second control dressed to match, because that is
what stops the two drifting — one set of rules for what a bar in this
app looks like, and both callers read it. No new CSS at all.

**WHAT IT ADDS IS THE LEFT END.** Every other dial here starts at
nought meaning "nothing yet"; here nought is an ANSWER, so the readout
says "A moment" in words and the track's left label does too. Printing
"0 min" would be a length nobody's morning had.

**THE READOUT PRINTS THE END**, which is the figure the deleted field
used to hold — as a consequence of the answer rather than as the
question. So moving the start has to repaint the bar, or it names a
time the block no longer finishes at.

**FIVE-MINUTE GRAIN, matching the start field's own `step`.** The end
is start plus length, so a coarser grain would put ends out of reach
that you can type directly one control up. The ceiling grows to hold a
block already longer than it: a bar that could not express what is
saved would rewrite it on the way past.

### And the start chips went, for what they cost

There was a row of them under the field — your own week's eight
commonest starts, pressable, spliced so the one you were on was always
among them. It worked, it was measured, and it is gone: **three chips
wrap to two rows at 390px**, and two rows of figures between the field
and the length bar is most of a register of that sheet spent on a
shortcut the field underneath already reached.

`scTimeRungs`, `scCommonTimes`, `.chips-t` and `.chip-t` went with
them, and so did `.grid2` — a helper nothing calls reads as a
mechanism somebody might edit, and the first thing they would find is
that nothing calls it. **The iOS fix survived the grid's deletion
because it never lived there**: `-webkit-appearance: none` and
`box-sizing: border-box` are on `.field` itself, and the grid's
`minmax(0, 1fr)` tracks were only the half about two controls sharing
a row. One field in normal flow at `width: 100%` cannot overflow.

### A check that hangs is not a check that fails

The bite-prove broke `scClean`'s gate, which removed the row the
editor half of the test then pressed — and `page.click` on a row that
will never arrive is a HANG, reported as `no summary`, which is the
greenest-looking failure there is. **Fifth time this file has recorded
that shape**, and the second time in two days: the rest-day check had
it for the same reason a week earlier.

Every press that a broken build could make unreachable is now behind
`if (await qp.$(...))`, and everything downstream reports null — which
FAILS, and names which. Proved by breaking three things at once
(`scClean`'s gate, the row's length pill, the parser's bare clock) and
watching fifteen assertions go with no crash.

## The swipe and the pen were swapped out

Two of the four highlights went, and the two that replaced them were
picked off a sheet of five candidates rendered over the real note at
390x844 and read at 1:1. **The record did not change shape at all**:
`m === 1` is still the first line mark and `w` is still a list of word
indices — only the DRAWING moved, which is why a note written before
this reads back identically.

**WHERE THE ROOM WAS IS THE FINDING.** Line-scope had had twenty
treatments and shipped three; word-scope had had exactly one, the pen's
fill. So four of the five candidates were word marks. What they beat:
a BOX ringing a phrase like a term (a real second claim, and the
loudest of the five, with its right edge crowding the next word) and a
STRIKE through the chosen words (the only candidate making a claim
nothing else here can — *not these* — and the one to come back to if
that claim is ever wanted).

### The tab is a line said in the margin

**ALL THREE LINE MARKS ARE IN ONE COLUMN NOW** — a point, a line and a
run, at three scales. The swipe was the only one drawn BEHIND the
words, so what the exchange buys is that no line mark costs the
sentence a point of contrast, and the rule about the field's own marked
line not striking or fading a gutter mark now covers all three rather
than two.

**IT IS A PLAIN VERTICAL RULE, WHICH THIS FILE ALREADY RECORDS AS
REJECTED**, and the rejection was not wrong: *a run of tabbed lines IS
the bracket with its feet missing* — same column, same colour, told
apart only by the feet. That was rendered as a run of four, put up with
the collision in the frame, and chosen anyway. **That is the shape an
exception to a measured rule has to have**: raised, drawn, and then
decided by the person who owns the screen, rather than quietly slipping
past. 3px at full strength against the bracket's 2px at 62% is the
whole of what separates them on a single line, so neither number is
free to move on its own.

### The weight is a stroke, and it could not have been anything else

The pen was a fill BEHIND the words; the weight IS the words — which is
the one thing the mirror cannot paint. `.nt-mir` is `color:
transparent` by construction and a textarea cannot style a substring,
so the mirror had to come UP on top of the field and paint those words
alone, over the field's own white ones. Every earlier mark was drawn
behind it.

**AND `font-weight` IS THE OBVIOUS ANSWER AND IT DOES NOT WORK.**
Measured on a three-word run: **151.61px plain, 158.58 bold.** Seven
pixels, so every word after it in the mirror lands seven pixels right
of where the field puts it, which is the two coming apart on exactly
the line that matters. `-webkit-text-stroke` is apparent weight at
IDENTICAL metrics — the same run measures 151.61 either way.

**DRAWN THE SAME WAY IN READING, AND THAT IS NOT TIDINESS.** Real bold
there would wrap a long line at a different word than editing does, and
a mode switch that re-wraps the note is the note looking like it
changed. The stroke is what lets one declaration serve both faces of
the mode, and the check holds the run to the same WIDTH in both.

**5.67:1 AT ITS WORST**, measured across seven hues on two faces —
16px body text, so the 4.5 bar rather than a graphic's 3. Best is 9.12.
That is a margin rather than the rounding error this file has shipped
twice believing otherwise.

### The mirror was never on the field's box, and nothing had noticed

`.nt-mir` is `inset: 0`, which resolves against its containing block's
PADDING box — and it was parented to the row. So it sat **3px above the
field always**, and a further **15px left of it** on any note reserving
the gutter. A fill 3px out reads as a highlight sitting slightly high;
GLYPHS 15px out are unreadable, which is the only reason this surfaced
now. It was there for every note that carried a bracket and a pen.

Four separate rules set the row's padding, so writing the insets to
match is two numbers to keep in step and the one that drifts is the
invisible one. **A wrapper in normal flow IS the field's box**,
whatever the row's padding does now or later. The line marks stay on
the ROW, because they are drawn in the padding the well sits inside of.
Asserted as the two boxes differing by `0,0,0`.

### And the room the pill needed went with the pill

The pane carried 8px of padding either side, pulled back by an equal
margin, so its clip boundary sat proud of the text column without
moving it — and `.nt-tools` carried a `left: 8px` to cancel it. All of
that was for the pen's 7px overhang. The weight has no ends to protect,
so both went. **Measured across the removal: the text column, the
marked run and the tools strip each held their pixel**, and only the
pane's own box went flush.

Its check went from *the pill reaches left of the words AND is inside
the pane* to *the mark begins exactly where its own line's words do* —
the equality, because "inside the pane" is passed without being looked
at by a mark that cannot overhang. Re-introduce a pill and the negative
margin puts it at 11 against a pane at 18, which is what the break
reported.

**And it reads its OWN line's text**, never the first `.nt-v` on the
page, which is a different row the moment the fixture moves.

### Two checks had their subject moved under them

**The bare-lines check counted a gutter that had grown a third mark.**
It excluded `is-dot` and `is-br`, so the tabbed line joined the set of
lines that must draw nothing and failed for drawing its own bar. Its
floor was `>= 2` bare lines and the tab left only one — so rather than
lower the floor, which weakens the vacuity guard, the claim became
**how many lines WEAR a gutter mark against how many DRAW one**. That
reads every line instead of the handful left over, and a build putting
a bullet on all of them fails whichever lines happen to be bare.

**And eight assertions read `.nt-v.is-mk`**, which was the swipe's
marker on the span. With the mark on the ROW that class is gone rather
than left drawing nothing — a marker a test reads and nothing paints is
the dead rule this file keeps taking out, one language over.

## Push and Legs are split by what they were focused on

A push day is a chest day or a shoulder day, and a leg day is a quad
day or a hinge day. Which one it was is exactly what the Workouts
panel could never tell you: every push session landed on one row
called Push, with one average and one share of the month.

**THE FOCUS IS PART OF THE SESSION, NOT A MODIFIER ON IT.** That is
the decision underneath the drawing and it is bigger than the drawing:
its own key, its own row, its own average, its own share, its own
calendar. A modifier would have kept Push as one row and left the
focus needing somewhere else to be drawn. Five placements were
rendered over the real picker at 390x844 and read at 1:1 before
anything was built — a row at the foot beside *How hard* and *How
long*, chips in the grid under the tile, a two-segment track on the
tile's face, a split colour bar, and more tiles — and the tiles are
the only one that is both the drawing and the CHOICE in one press.

**THE TILE KEEPS THE SESSION'S NAME.** Named *Chest focused* outright
it wraps to two lines at 390px, and worse it stops saying which
session it is: *Chest focused* sits two rows under *Chest* in All
exercises with only a group heading between them. The name stays and
the focus is a line under the minutes, at the minutes' own size, in
the session's own hue — measured, nothing wraps and nothing clips.

**A PLAIN PUSH AND A PLAIN LEGS ARE GONE FROM THE BOARD.** If you are
running PPL your push day IS one or the other, and keeping them makes
PPL eight tiles with three saying *Push*, one of which has no line and
reads as unfinished.

**SIX HUES, AND THE WORST PAIR MEASURES dE 31.2.** They are the seven
solved pairs rather than new literals, because seven is what is
actually different — and the check measures them in Lab off the tiles
rather than comparing the hexes it was given.

**5.95:1 AT ITS WORST**, on the focus line, across four hues by two
faces. 10.5px body type, so 4.5 rather than a graphic's 3 — and
composited against the CARD, which is a wash of the ink over the page.
Solving it against the page alone is the friends crown's own mistake,
and the first measurement made exactly that one: it read the tile's
`rgba(255,255,255,.04)` ground as WHITE and reported 1.99:1 on a line
that is 8.73. **A ground read off the declaration is not the ground.**

### `ppl.push` and `ppl.legs` are retired, not deleted

Records carrying them are on disk with up to ninety days to live, and
a key this build cannot resolve is a component `scWorkoutsOf` DROPS —
so a whole history of push sessions would simply go. They stay in the
table so they still read back under their own name, and `hide` keeps
them off the board so nothing new can be filed under a focus nobody
chose. **Reusing the old keys for the focused versions was the other
option and it is worse**: every push you ever logged would retroactively
claim a focus you never picked.

The board reads the DRAWN list and `WORKOUTS` reads `of`, which is the
whole mechanism — two loops over one table, and only one of them
filters. Asserted in both directions, because each passes on the
other's bug: the retired key is absent from the board AND a record
filed under it still draws its own panel.

### Every trained row is 23px taller, and that is the trade

The week's row carries the name now — `Push · Chest focused` — and the
props line is **176px** against the **198** the tag and the state chip
need together, so it wraps: measured, a trained row goes **59px to
82**. Every one of the four wraps; the shortest is 110px against the
109 that would fit. The short form `Push · Chest` fits at 77px and is
one line away if the density is ever worth more than the word.

### Two of the four breaks fired nothing, which was the finding

The first bite proof broke four things and only two classes of check
answered. **The focus line's COLOUR and the name carrying the focus
were measured by probe and asserted nowhere** — a probe is evidence
that it worked once, and a check is what stops it going. Both were
added and the same break then reported eleven failures against eight.

**And the eleventh was not printed.** `tests/run.js` caps its failure
list at twelve lines and *no page errors* matches its own `/error/`
filter, so two slots go to passing lines: the summary said 11 and the
output showed 10. Running the file directly against a hand-started
server is what showed the last one, which is the same fallback the
runner's own note already records.

### A fixture id is a reference nothing type-checks, again

The reader probe seeded `trainLog` against the first Train block it
found and drew nothing anywhere. A Train block exists **per weekday** —
seven of them — so the drawn row is one day's block and seeding
another day's id lands on a row nothing draws. Each record has to go
on a date its own weekday actually falls on. Sixth time this file has
recorded that shape, and the first time it was a WEEKDAY rather than a
name or a key.

### And a bite proof's inverse has to be unique and non-trivial, twice

`return w.n;` is thirteen characters, under the guard's own floor, and
`color: var(--spent);` matches five rules in the stylesheet. Both
refused, both wrote nothing, and both were fixed by taking the whole
rule rather than the one line that changed. **A break and its inverse
are not one edit read backwards** — this file already said so once and
the same pass met it twice more.

## A budget is a note with figures, and a tracker fills it

**THE TWO NOTES BELOW ARE ONE NOW — see "The two notes become one" much
further down.** What survives here is the mechanics: the pay-fortnight
cycle, the four row kinds, money held as cents, the entries as the
record and the bars as derived from it, the bite-proof figures. What
is superseded is the SPLIT — every sentence below reading "the plan"
and "the tracker" as two notes, "the pair", "the link", or a tracker
found or made by a button, is describing the shape this shipped in for
a day rather than the shape it ships in now.

Asked for as two things you can see side by side — *October budget*
and *October spending* — with the second tracking the first, and a
press that files what you just spent and moves the bar. Two notes in
the list; **one record underneath**.

**THE TRACKER CARRIES AN ID, NEVER A COPY.** That is the whole of
what makes the pair interlinked rather than kept in step: the plan
holds the allocations, the tracker holds only what you pressed, and
an edit to an allocation is already in the bar because there was
never a second number to update. It is the note tag on a block's own
mechanism — a dangling id costs the tracker its ROWS and never its
entries, because the entries are the half you cannot get back.

**ONE TRACKER TO A BUDGET, and it is made FROM the budget.** A
tracker with nothing to read is a note whose first result is broken,
and the only place the id it needs is in scope is the budget itself.
So `trk` is a valid kind the PICKER never offers, and the control
that makes one is the same control that opens it.

### The cycle is a pay fortnight, and that is not a taste call

Everything on the sheet this was built from is fortnightly, and **26
fortnights do not divide into 12 months**: two months a year carry a
third pay, so a monthly reset is wrong for a fortnight after each of
them and a monthly "what is left" is a figure nobody can act on. The
anchor is a PAY DATE. The buffer starts again when the money arrives,
which is the only moment it means anything.

Which also means there are no new notes each month. One pair, an
arrow back through the fortnights that have been, **refusing at both
ends** — nothing before the anchor and no cycle that has not started.

### Four kinds of row, because a budget is not one kind of thing

Ten of the twelve lines on that sheet are **direct debits**. They do
not want a bar, they want a DATE and a tick — and only the two you
actually stand at a till with have anything to press against. That is
the finding the whole layout came out of, and it was in the data
rather than in any mock.

    fix  a date and paid / not yet
    est  an estimate, and what actually landed
    var  an allocation and a bar you press against
    dep  a transfer out. Done or not done.

**THE BUFFER IS NONE OF THE FOUR.** It is what the income leaves once
all of them are out, drawn as one figure with no track — a bar
invites you to fill it and the whole point of a buffer is that you do
not. And it **absorbs the estimates**: a bill landing over its figure
takes the difference out of there, visibly, and nothing else on the
screen moves. Asserted in BOTH directions and with what is left to
spend held still across all three, because a build that folded the
two figures together would read differently on every one of them.

**The five come to the income exactly**, which is the one arithmetic
claim the feature stands on and is asserted as an equality in CENTS
rather than as a rounded pound: the failure this is for is a cent
lost in a conversion, and a cent is invisible in a screenshot.

### Money is an integer number of cents

**And the first reason written down for it was wrong.** The note said
`$10.10 + $20.20` in floating point is `30.299999999999997` and so
prints a cent light. The first half is true and the second is not:
`Math.round(x * 100)` takes that straight back to 3030, and measured,
ten times `0.10` and nine rows of the real sheet both come back exact
through a final round. **A float build draws this fixture
identically**, so the check written to catch it could not have
failed — which is worse than no check, because it is what makes the
rest of a claim sound measured. It is relabelled as what it is: a
guard that the drawn total carries its cents.

The integers stay, on the reason that survives. `===` on an amount
means something, there is no accumulated error to reason about at
any point in the future, and a comparison against an allocation is
exact rather than nearly. That is a discipline rather than a bug
already caught, and it is written as one. Summed and compared as
cents,
turned into dollars only to be drawn, and drawn WITHOUT the cents
when they are zero: a column reading `$300` and `$69.23` is how a
person writes it, where `$300.00` down a whole list is a spreadsheet.

### The entries are the record and the bars are derived

Every press is one entry against one row, so a bar is a sum of things
you can see and correct rather than a figure you have to trust — and
the Ledger is the only way a mistake has a way back. A budget you
cannot correct is one you stop keeping.

**ONE SHAPE FOR ALL FOUR KINDS**, deliberately: a fixed row paid is
an entry of its own amount, an estimate landing is an entry of what
it really was, a deposit done is an entry of the transfer. Four
states, one log, nothing to keep in step.

**A SPENDING ROW ADDS AND AN ESTIMATE SETS**, and the difference is
the record rather than a preference: you go to the shops several
times a fortnight and the power bill lands once. Both are asserted,
because each passes on the other's bug — an estimate that added would
double on a correction, and a shop that set would lose every earlier
receipt.

**The marks are ONE increment, doubled, tripled and quadrupled** —
$25 giving $25 / $50 / $75 / $100, which is what was asked for and is
one number a row rather than four to keep in step. Unset it falls to
a sixteenth of the allocation snapped to a figure people actually
press, which on $400 is $25. Money has its own idea of round: 25 is a
figure you press and 23 is not, so the snap is to a written set
rather than to a power of ten.

**The sheet is the dial the water and steps rows already open**, down
to the class names, because that is what stops the two drifting. What
is NOT shared is the body — the figure means a cycle against an
allocation rather than a day's total, Clear takes entries away rather
than zeroing a tick, and one adds where the other sets. That is most
of the function, so a second builder over the same classes is the
honest split rather than a generalisation of a shipped path.

### Not yet and overdue are not the same word

A fixed row said "not yet" whether its day was next week or nine days
gone, and which of those it is, is the one fact on the screen you
would most want to catch without reading. **It is the app's second
red**, on the Missed tag's own argument: a day that has been and gone
without the money leaving is a fact about the fortnight rather than a
verdict on you. Only where a day is SET — a row with none has nothing
to be late against — and under budget is never drawn green-for-good
in exchange. Both directions are asserted on one screen, because a
build saying "not yet" for both passes any check written on one.

### The plan and the tracker are ordered differently

The plan runs the way the money is arranged: what comes out on its
own, then the estimates, then what is left to spend. The tracker
leads with **spending**, because that is the only group you press
against and the reason you opened it — and eight direct debits above
the bars spend the whole fold. Same rows, two orders, because the two
screens are asked different questions. Found by opening the screen,
not by reading the diff.

**And the buffer came out of the head.** It went in as a second
headline at 26px under a 40px one with a rule between them, which put
the entire fold above the first spending row on the one screen whose
whole job is the rows. It is a FACT rather than a state, so it is
quiet type after a middle dot — this app's own rule about what a
figure looks like.

### `.nt-sh` is the SPINE's heading, and reusing it cost a render

The group heading was `.nt-sh` for one draw. That class belongs to
the daily process: it puts a 14x4 stub at `left: -30px` for the line
it breaks, and it has a rule for a NAME and none for a clause or a
total — so three parts ran together in the browser's own italic at
the inherited 16px. **A heading carrying three things is a different
object from one carrying one**, and taking the class quietly brought
the spine's mark with it. `.bd-g` is its own.

**The static check caught the other one.** `.bd-dy` shared a rule
with `.bd-mk` and then overrode `width` from it — which is the
duplicate `tests/names.js` exists to find, not a way around it:
whichever order the two are written in, the file carries two values
and only the last is live. They are two rules now.

### A budget opens on the shape, not on nothing

Switching an empty note to Budget seeds **one row per kind**, no
figures at all. The four kinds live on the strip under the focused
line, so an empty budget is a screen that hides its own structure —
you type twelve rows all as Fixed, because that is the default, and
never find the other three.

**This is not the preset list that was rejected for habits.** That
one was twelve ready-made habits to choose from and the objection was
that a list tells you what to care about. Four unpriced rows say what
a ROW can be, which is the starter week's own argument: a first open
should have a shape rather than instructions in an empty frame. Only
on a note with nothing written in it, so a note with one word in it
is left alone.

### None of it leaves the phone, and there is no bank connection

A budget is further down the road that *a count may leave and a list
may not* was written about than anything else on this record.
`sched.bspend.v1` is not in `scPushNow`'s body and no path from
either screen reaches the worker. **Two halves, because each passes
on the other's bug**: pressing around the whole of both screens makes
no request at all, AND a push that happens for some other reason is
not carrying one — the second is the check that was missing the two
times a comment reading "this is never sent" was the only place the
intention ever existed. It reads the real POST body for a category
name, an amount in cents, an amount in dollars and both keys.

And it never reads `ledger.v1`. The trading record keeps its own
figures and nothing crosses, which is the rule that keeps habits out
of the money seen from a third screen.

**The obvious next idea is the one that breaks it.** *Let it read my
transactions* is the single feature that would undo the promise the
rest of the app is built on. If that is ever wanted it is a different
app, not a note.

### AND IT IS NOT IN THE BACKUP, WHICH IS A GAP RATHER THAN A DESIGN

`Copy a backup` puts `state` on the clipboard — the SCHEDULE, and the
caption says so. Notes have never been in it, so a budget is not
either, and that means the one record here made of figures somebody
typed can go with a cleared cache and have no way back. Known, not
fixed in this pass: the honest fix is a backup that carries every
`sched.*` key rather than one of them, which is a change to a shipped
restore path and wants its own round. Said out loud because a
financial record with no export is the kind of gap that is only ever
discovered the once.

### The real sheet is not a fixture and not a default

This repo is **public**. The figures this was built from — a salary, a
rent, what somebody is owed — cannot go in it as a starter and cannot
go in it as a test fixture either, because a fixture is published
too. That is the seed week's own lesson arriving with higher stakes:
the app ships a generic skeleton, `tests/schedule.js` carries invented
numbers, and the real ones are typed in on the phone they stay on.

### The bite proof found five of six, and three faults of its own

Six breaks in one run, which is this file's own practice — the deal's
three-at-once is the precedent. Five fired exactly the assertion they
were aimed at: the tracker's order came back `Fixed|Estimated|
Spending|Allocation`, the overdue row read `not yet`, the estimate
filed two entries instead of one, the buffer read `42145` on all
three of over / under / absent, and the damaged entry survived the
reload as `g1|DAMAGED|g2|g3|g4`. The sixth — the money contrast — was
proved on its own pixels rather than in the run, because the file
crashed before reaching it: the row figure measures **1.73:1** in
`--tick-off` against the 4.5 bar.

**And the run found three things wrong with the checks themselves,
which is most of what a bite proof is for.**

**`sched.note.v1` IS FLUSHED ON THE WAY OUT OF THE PAGE, and that is
already written down.** Three checks wrote a stored shape and
reloaded — a deleted budget, a damaged log, an unknown kind — and the
app wrote its own in-memory copy straight back over all three. The
tell was a deleted budget coming back as `kinds: ["bud","trk"]`. Each
is its own CONTEXT now with the shape planted by an init script,
which runs before the app has anything in memory to flush. The note
that warns about this sits twenty lines from where I wrote them.

**`location.reload()` and then awaiting inside the same `evaluate`
destroys the context the await is running in.** "Execution context
was destroyed" took the file down rather than failing anything. The
pattern that works is the one already in the file: return first, wait
outside.

**And a rename matched the prefix of a longer name.** `const card` →
`const bgcard` turned `const cards` into `const bgcards` and left
`cards[want]` pointing at nothing — a `ReferenceError` forty
assertions early. That is the keyword table's word-boundary rule,
self-inflicted, in a rename script rather than in the app.

### The push check refused to pass on nothing, twice over

`posts.length > 0` is in that assertion beside the trace scan, and it
earned itself: the first version reported **`pushes: 0`** and would
have read as *nothing leaked* without it. Two things were wrong and
both are worth knowing.

**EVERY TILE ON SHOWING UP OPENS A SHEET.** Train opens the workout
deck, Mind the picker, and the four numbers the dial — so not one of
them completes a tick in a single press, and the check was pressing
Train and waiting. A week row's own check ticks a block, which is one
press and pushes.

**And `scPush` waits 1500ms.** The check waited 900, so it measured a
push that had not left yet.

**The tokens had to be tightened too.** `1800`, `bud` and `inc` were
on the scan list and all three can match a timestamp or an innocent
key — which would report a leak on a build that is working. That is
the note token's own lesson: a filter that can match correct
behaviour is worse than no filter. Measured clean, the whole payload
is `name / acc / ink / pic / days / bio / year / work / mind / logs /
at`, and `days` is `{ t: 0, b: 1 }` — counts, the way it has always
been.

### AND THE CHIP CARRIES ITS KIND, because the label moved

Shortening the chip broke four checks that pressed it by its WORDS —
`.find(x => x.textContent.indexOf('Daily process') >= 0)` returns
undefined, and `.click()` on that is a TypeError forty assertions
early. Fifth time this file has recorded an identifier in a fixture
that nothing type-checks, after a palette name, a workout key, a CSS
selector string and a cell found by its own text.

`data-k` is on the chip now and every press asks for the KIND. The
card's label is still `n` and still reads "Daily process", because
that is a label with room for the clearer of the two words — and the
one check that reads the CARD reads it there.

### The fourth chip cost the picker a row

Measured at 390, 375 and 360: `Note / Daily process / Goal / Budget`
plus the seven colour swatches went from two rows to three, which is
75px of chrome before a line of the note. A short label on the
longest chip buys it back at **390, where this app is measured** —
two rows and 59px. At 375 and below it is still three, and that is
stated rather than chased: 16px in EDIT mode on a phone narrower than
the design target. `n` is what the card says, `s` is what the chip
says, and "Daily process" is the clearer of the two where there is
room for it.

### Two ways to kill your own shell

**`pkill -f "http.server 8899"` matches the command line it is
running in.** The pattern is in the shell's own argv, so pkill killed
the shell and the whole command reported as SIGTERM with no output —
twice, and read the second time as the suite failing. Use a fresh
port rather than killing the old one.

**And `&` with a backgrounded tool call is not backgrounding.** The
runner detaches on its own; adding `nohup ... &` returns immediately,
the tool's shell exits, and the child goes with it. Same empty output,
same 144.

## The spending row is led by what is left, and the plan has a stack

Chosen off a sheet of seventeen drawn at 390x844 against what shipped,
each marked. Two picked, and both were changed on the way in — stated
here rather than shipped as drawn.

### What is LEFT, and only on the rows you press

The row printed `$265.50 of $400`, which is what you have SPENT. The
decision you take at a till is whether you can spend AGAIN, so the
figure is the remainder at 20px with the name and the allocation as
its caption and a short gauge beside it.

**THE NAME LEADS THE CAPTION.** `Groceries · left of $400`, not the
other way round — a figure-led row loses the ability to scan a list by
CATEGORY, and putting the name first is the whole of what buys it
back.

**AND IT IS THE SPENDING ROWS ALONE**, which is the change to what was
drawn. The sheet showed four figure-led rows in a row and the cost
written against it was that four 20px figures is loud. On a real
budget only TWO of thirteen rows are spending — the others are direct
debits, which are paid or not and have nothing left to decide — so
applying it by KIND rather than to the whole list removes the cost
almost entirely. Both halves are asserted, because a build that gave
every row the treatment passes any check that only reads a spending
one.

**What it costs is one row above the fold**: 64px against 39, so six
rows reach it where seven did. That is the trade, and it was the trade
the option was picked with.

**And the gauge is 64px beside the figure rather than full width under
it.** A full-width rule sits exactly where a divider would and
separates the rows as much as it measures one — which was the
complaint about the row in the first place.

### One stack, five shares, and the headings are the legend

The plan is asked a different question from the tracker: not how far
through, but **where the money goes**. Four group totals are a list of
four numbers; a proportion is a picture, and nothing on that screen
drew one.

**THE LEGEND WENT, which is the second change to what was drawn.** It
carried the group names and their totals — and the group HEADINGS
already print both. Colouring the heading makes the heading the
legend, and takes a whole row of chrome out. The colour then says
WHICH group in two places at once rather than in three.

**A GROUP HAS ONE COLOUR AND EVERYTHING ABOUT IT WEARS IT.** The first
build coloured the plan's headings and left the tracker's on the
NOTE's hue, so Spending was orange on one screen and teal on the next
— a colour saying WHICH on one screen and nothing on the other. It is
on the heading and on every row of the group now, so a spending row's
gauge is the spending colour wherever it is drawn. Caught by opening
the second screen, not by reading the diff.

**THE WORKOUT HUES, not five new literals.** They are already solved
for both faces and already measured as a wash under a label, and the
two systems are never on one screen together. Measured in Lab, the
worst of the five pairs is **dE 31.2 on the dark face and 27.5 on the
light**, against the dE >= 12 this app holds two colours on one screen
to. As headings they measure **7.5:1 at worst on the dark face and
6.24 on the light**, composited.

**Drawn only where it is a share OF something**, and only once more
than one group is priced: a stack of one segment is a bar, not a
picture, and with no income there is no denominator. It is spoken as
the figures rather than left as five widths, which is the tally
strip's own rule — a shape says nothing at all to a screen reader.

**And the qualifier took a column.** A day, an `est`, or the figure
you press sat inline after the name, so every name began at a
different x and the list read ragged. In a column the names line up
and the dates are scannable down the side — twelve rows reach the fold
where nine did. It is `+$25` rather than `$25` for the spending rows:
the column also carries days and the word "est", and a bare figure
beside a $400 allocation reads as an amount rather than as the step it
adds in.

### The stack's shares were asserted against the wrong sheet

Four figures typed into the check — 29.8%, 15.7%, `$691.78`,
`$365.70` — taken from the REAL budget this was designed against
rather than from the fixture the check runs on. And an earlier
assertion in the same file edits that fixture's Food allocation, so
they were stale twice over: wrong sheet, and wrong even for the right
sheet by the time the check ran.

They are computed from the STORE now — every segment against its own
group's share of the income, whatever the record happens to say. That
is the claim worth making anyway, it cannot go stale when something
upstream edits the fixture, and it is the same lesson as an
identifier in a fixture that nothing type-checks: **a figure typed
into a check is a second copy of a number, and the copy is the one
that rots.**

### A check that crashes is not a check that fails, and mine did

The contrast check's `pick` threw a named error when the element was
missing — which is this file's own advice and is right on a working
build. Under a bite proof it is wrong: the break removed the element
it asks for, and the whole FILE went down instead of that one check
failing. Three of the four breaks had already fired by then and the
fourth went unproven.

It records a missing spot now and asserts the COUNT beside the
ratios, so a missing element still fails loudly and still says which
selector found nothing. The naming survives; the crash does not.

### And an edit script that throws applies none of its edits

Three test updates were written, the fourth assertion in the same
script refused, and — correctly — nothing was written at all. Then the
LATER scripts ran and referenced a field the first three would have
added. The suite reported it as two stale regexes and a crash on
`bLive.led` being undefined, four hundred lines from the script that
never ran.

The discipline worked exactly as designed: the assertion fired before
any write and the file was never half-edited. What it costs is that a
refused script has to be re-run in full rather than assumed applied,
and the thing that catches a forgotten re-run is the SUITE rather than
anything cheaper.

### And the option sheet had to be measured, not asserted

The first draft of it claimed the tracker spent **228px** above the
first row and that two rows reached the fold. Measured off the
drawings: **363px and seven rows.** Worse, the "as it is" mockup
stopped after two rows where the alternatives ran on — which
understated what ships and tilted every comparison in the new
options' favour.

All four now share ONE row list and differ only in the head, and every
figure on that page is read off the rendered page rather than
estimated. It changed the recommendation: I expected to pick the
dual-track head, which buys **29px**; the head-as-first-row buys
**72px and two rows** and keeps the pace. **A comparison sheet whose
control is drawn thinner than its candidates is an argument, not a
comparison.**

## The tracker's head is the figure and one line

Picked off the option sheet by screenshot. It was five registers — the
figure, a sentence, a **Money** bar, a **Cycle** bar, and a line of
type under them — which measured **363px of a 390x844 screen before
the first row**, on the one screen whose whole job is the rows. Seven
of thirteen rows reached the fold. Nine do now.

**WHAT IT COSTS IS REAL AND IS WHY IT TOOK A SHEET TO DECIDE.** The
two bars carried a reading no figure replaces: whether $234.50 is
comfortable with two days left is a different question from how much
is left, and nothing on the screen answers it any more. Three other
heads were drawn that kept it — one folded both facts into a single
track with a notch at the cycle, and it bought only **29px**. The rows
won on the measurement.

**The buffer rides the same sentence.** `left to spend · 2 days to go
· $353.83 buffer` — a FACT rather than a state, so it is the line's
own quiet register after a middle dot rather than a headline of its
own. Drawn only where there is an income for it to be left OF.

**And everything the bars needed went with them**: `scBudPace`,
`.tk-p`, `.tk-t.is-lit`, `.tk-t.nu` and `.bd-bv`. A dead rule that
still cascades is not dead, and a function nothing calls reads as one
somebody might edit.

### Lines and Entries, not Rows and Ledger

**A tab you have to ask about is a tab named wrong**, and this one was
asked about by name. "Ledger" is a word somebody has to be told; the
day headings INSIDE that half already say "3 entries", so naming the
tab for its own content means the screen uses one word for one thing
rather than two.

**And it is not "Tracker", which was the first suggestion.** The
crumb directly above those tabs already reads TRACKER — it is the note
KIND — so a tab of that name would be the same word twice on one
screen, which is the duplication this project keeps taking out. Put
back as a question rather than resolved quietly, because the fix
either way is one word and the collision is not obvious from the
screen you are looking at.

**"Rows" was the same fault one press later, asked about in the same
breath.** It is a UI word — a description of the DOM rather than a
fact about the budget — and the budget's own card caption already
reads "12 lines". A line is what you priced; an entry is what you
pressed against one, which is the same distinction the first rename
already drew and is why the two land on different words rather than
on a shared one.

**Proved to bite, four breaks across two runs.** Dropping the buffer
from the sentence, putting a `.tk-p` node back after the head, and
renaming the tab to `Ledger` fired five assertions between them — the
two new ones, the fortnight-back check and the estimate's buffer
reading, plus the fingerprint, which a break to `app.js` always moves.
Renaming the first tab back to `Rows` fired the tab-name assertion on
its own. Restored each time by the script's own inverse and hashed
against the known-good sha1.

## The two notes become one

Asked for in one line, the day after the split shipped: *I want it
all in one note both budget and keep the open tracker.* The plan and
the tracker were never two records — the tracker held nothing of its
own, only an id pointing back — so the split was a second CARD for a
second SCREEN, and the ask was to keep the screen and lose the card.

**`budTrk` IS THE SAME QUESTION `trkEnts` ALREADY ANSWERS, ONE LEVEL
UP.** Which half of a `bud` note is drawn — the plan or the tracker —
is a position on a screen you are looking at, never stored, and reset
wherever the other two already are: opening a card from the list,
jumping to one from a block's tag. Arriving at a budget always opens
on the plan, because that is what "arriving" means for every other
position this app keeps in memory rather than on disk.

**"Open the tracker" NOW FLIPS THE FLAG INSTEAD OF FINDING OR MAKING A
NOTE.** `scBudTrk` and the old `scBudLink` are gone; `scBudOpen` is
one button, unconditionally worded, because there is no longer a
first-press-creates-it state to word differently. The way back is the
episode picker's own arrow — `.wc-back` inside `.mn-mlab`, reused
rather than drawn again — labelled `Budget`, because that is the one
thing on the tracker face that still needs a name: the plan doesn't,
since arriving there is arriving at the note.

**`scTrkBody` TAKES THE BUDGET DIRECTLY NOW; `scBudPlan` IS GONE.** It
used to resolve a tracker's `src` to find the plan it read; the
tracker IS the plan's other face, so there is nothing left to
resolve — every place that took `plan` alongside `n` now takes `n`
once, because after the merge the two were always the same note.

**THE CARD SHOWS WHAT IS LIVE, AND FALLS BACK TO WHAT IS PRICED.**
One card now stands for both of the old ones, and it cannot say both
things at once — the tally strip's own rule about a chip meaning one
thing. Before a cycle is set there is nothing to track, so the card
reads the plan's own two facts: how many lines, what they leave.
Once a cycle is running that is the figure you would open the note
FOR most days, so the card shows it instead — the same "left to
spend · day N of M" the tracker card used to carry on its own.

**THE SPLIT IS UNDONE ON THE WAY IN, ONCE, FOR WHATEVER IS ALREADY ON
THE PHONE.** This shipped for a day, so a real phone can carry the
old shape: a `trk` note with its own id, and its entries filed under
that id rather than the budget's. `trk` STAYS a kind `scNtKind`
recognises — the picker still never offers it — for exactly one
reason: `scNoteCleanOne` has to keep reading it as `trk` long enough
for `scBudMerge` to find it, on the very next load, before anything
is repainted. Coercing it to `note` here the way an unknown kind
falls through would erase the fact that it needs folding in at all.

**THE ENTRIES ARE THE HALF THAT MATTERS, so they are what moves.**
`scBudMerge` walks the loaded notes backwards, and for every `trk` it
finds: looks up the budget it names by `src`, moves that budget's
entries in `sched.bspend.v1` from the tracker's id onto the budget's
own — which is what every read of them uses from here on, since
`scTrkBody` now keys them off `n.id` where `n` is the budget itself —
and drops the tracker note. **AN ORPHANED TRACKER, WHOSE BUDGET IS
ALREADY GONE, HAS NOTHING LEFT TO FOLD IN** and is dropped with its
entries: there is no longer a screen anywhere that reads them by that
id, so keeping them is keeping a key nothing can ever address again —
the same call this file already made about a stored palette name and
a stale view key. Guarded on the KIND, not merely on the id resolving
to something: a budget whose kind has since changed to something else
is the same case as one that is gone.

**NEITHER HALF OF THE MERGE WAS PROVABLE FROM THE APP ALONE, so both
were bite-proved on their own.** One break turned "Open the tracker"
into a button that repaints the plan it is already on; the tracker
tests crashed on the first read of the cycle stepper rather than
failing named, which is the shape this file has recorded before —
so the test that opens the tracker now asserts the cycle stepper
actually exists before reading anything off it, the same "no budget
card" guard `openNote` already had for the list. The other broke the
migration's own move, leaving a legacy tracker's entries behind under
its old id: caught clean, by the two assertions built for exactly
that, with nothing else in the suite so much as flickering. Restored
each time by the script's own inverse and hashed against the
known-good sha1.

**AND THE MIGRATION TEST REUSES THE MAIN FIXTURE'S OWN ENTRIES, FILED
THE OLD WAY.** The happy path is proved end to end rather than by
inspecting the record alone: the same three entries the main context
seeds under the budget's own id are seeded here under a legacy
tracker's, and the merged note's tracker face is asked to read them —
if it prints the same `$290.75` the main test already established for
those entries, the migration did not just move a key, it moved the
one the app actually goes on to use.

### The back button was a chord, not a circle

Reported off a real phone screenshot: the "Back to the budget" control
drew with its left edge cut flat, a bite taken out of what should have
been a round button. `.wc-back` reused `.mn-mlab`'s own row — the way
back was the episode picker's own arrow — and `.mn-mlab .wc-back`
carries `margin-left: -6px`, an optical pull that aligns the circle
with a SHEET's own wider padding.

**THE PULL IS RIGHT FOR A SHEET AND WRONG FOR THIS PANE.** A sheet has
room either side of that -6px to absorb it; `#scNotePane` does not —
it clips at `overflow-x: hidden` flush with its own box, so the same
pull dragged 6px of a 44px circle behind the clip boundary and cut it
off. Nothing overflowed the VIEWPORT — the pane's own box sits inset
by the poster's padding, so a probe checking the document for anything
past 0 or 390 found nothing, which is exactly what made this the kind
of bug a first pass of measuring "does anything cross the screen edge"
does not catch. It was the pane's OWN edge the button crossed, not the
phone's.

**CANCELLED IN A SCOPED RULE, NOT IN THE SHARED ONE.** `.mn-pick
.wc-back` already carries a different pull for a different context —
this is the same pattern a second time: `.tk-back .wc-back { margin-
left: 0; }`, a class added alongside `.mn-mlab` on the tracker's own
back row rather than a change to the rule every reuse of `.wc-back`
shares.

**Asserted as the button's own left edge against the pane's**, because
that is the one measurement a clipped circle fails and a whole one
clears — asserting only that nothing crosses the viewport would have
passed on the exact build that was broken. Proved to bite: reverted,
the button's own box reads `left: 12` against a pane starting at 18.

### Overview and History, the second rename of this pair

Asked for by name, the day after Lines and Entries shipped. The first
rename named what each tab HOLDS; this one names what you are doing
when you press it — taking stock of the cycle, or looking back at
what you pressed against it. Neither is a fault a check found, so
this is the record of a preference rather than a bug write-up.

## A daily process is a row of beads

The spine — one line down the whole height with a node on every step
— was reported as not liked. Five treatments were rendered over the
real note before this one and picked: a mark per step with no line
running through them, order carried by the column rather than drawn
as a rail down it. `.nt-sp` is still the wrapper and the DOM did not
change at all, only what the CSS draws in the gutter it reserves.

**AN ORDINARY BEAD IS THE FLAT NEUTRAL, WITH NOTHING ELSE ON IT.** No
ring, no box-shadow — a plain 6px dot in `--tick-off`, the same token
this app already uses for an unlit mark. **A key step takes the hue,
with a soft halo round it**, which is the mark's third drawing: a
swipe on a note, a bead here, a strike on a goal, one claim in three
skins.

**THE HEADING DRAWS NO MARK AT ALL.** Its stub existed to break the
line, and a line does not run through this layout any more — a stub
with nothing to break is a mark with nothing to say, so it went
rather than being left to read as a mechanism somebody might edit.

Asserted as the pseudo-element's own `content` computing to `none` or
`normal`, which is how this file already tells a real pseudo-element
from one nothing draws — a rule that stopped drawing the line would
otherwise still pass a check that only reads its class.

## Two kinds of hint went, and one kind stayed on purpose

Asked to remove "the description of everything" as unnecessary and
wasted space. That could have meant any of several things this app
draws as a quiet `.hint` paragraph, and most of them are not
descriptions at all — a warning before a delete with no bin behind
it, a sentence a friend-turn-on sheet uses as its actual moment of
consent. Asked which, narrowed to two: the worked examples under the
add sheet, and the reassurances that a figure or a picture stays on
the phone.

**THE ADD SHEET'S EXAMPLES ARE GONE, AND SO IS THE HINT ITSELF WHERE
SPEECH IS AVAILABLE.** "Or type it. 'Walk weekdays 7:45 to 8:30' or
'Walk after the gym for 30 minutes'" was two worked examples under a
field that already fails softly — type the wrong thing and the
preview says what it is still missing. Where a browser has no speech
button at all, one line stays: it is the only route left to
dictation, and there is nowhere else on the screen that says so.

**FIVE REASSURANCES ARE GONE**: the number dial (twice, once for a
tally figure and once for a budget one), the profile-share switches,
the avatar sheet, and the "everything lives in this browser" note
under Settings' backup controls. Each was a repetition of a promise
this file documents everywhere else — the friends worker's own
consent screen still states in full what leaves and what never does,
because that one is the actual decision rather than a reminder of one
already taken, and it stayed.

Not a bug a check found, so there is nothing new to assert — the
suite's own coverage of what the app actually sends over the network
is what still guards the promise these lines were only repeating.

## "In 10 mins" is a time too, counted from now

`now` is the instant; this is a promise about the next one — the
train leaves in ten minutes, not right now, and "Train in 10mins" was
coming back *still needs which day and what time* because nothing in
the parser had ever heard the word.

**READ THE SAME WAY "NOW" IS.** A length only if one is STATED, a
moment otherwise, and its own two patterns for "now"'s own reason: an
optional tail on one regex makes "in 10 mins" and "in 10 mins for 30
mins" the same match at the same index and hands the choice to the
engine's backtracking, which is not a decision to leave to it. An
explicit clock still wins — "read in 10 mins at 3" is fifteen
hundred, not ten minutes from now — because somebody who says both is
correcting themselves and the digits are the correction.

**THE OFFSET IS CHECKED AGAINST THE CLOCK, NEVER CLAMPED.** "Gym in
20 hours" at half past nine in the morning lands after midnight, and
this record is one day per row with no tomorrow to silently put it
on. Refused rather than rolled over or clamped to 23:59, which would
land the block on a time nobody asked for and look exactly as
deliberate as the one they meant.

**AND A DAY-LESS SENTENCE ALREADY MEANS TODAY**, for the reason "now"
generalised it: `out.days` gets today from the same rule that reads
any resolved span, so "in" needed no special case of its own there —
only the one rule this file already has for a time with no day on
it.

## A goal or a process can carry a metric

Neither kind had a number. A goal was a statement and a date; a
process was a spine of steps. Asked what else could help hit one, the
answer that survived a real comparison was the budget's own
arithmetic pointed somewhere else — entries are the record, a total
is derived from them, so a mis-press is undone through the entries
rather than through the target.

**FOUR TREATMENTS WERE RENDERED AS AN ARTIFACT BEFORE ANY OF THIS WAS
BUILT**, each the app's own dark card material rather than a diagram
of one: a progress bar, a stepper with a trend, a presence grid of
kept days, and milestone beads borrowed from the process's own spine.
Two survived being looked at. The presence grid was right for a habit
with a deadline rather than a climbing number, and the beads were
refused for the reason the daily process kept its own spine and never
grew a metric option of its own: reusing that drawing for a
checkpoint list would have made the two features answer to one
picture, and a checkpoint has no partial credit — a number does.

**BAR AND TREND, AND EITHER KIND CAN CARRY ONE.** A goal and a
process are both "a thing with a date and a shape," which is closer
to each other than either is to a note, so there was no reason to
give one the feature and not the other. Bar leads with a track
against the target — cheapest, reuses the budget's own bar, and only
ever shows today's position. Trend leads with the figure, the way
Water and Steps already read, with a fourteen-day sparkline under it
so you can see whether you are accelerating or stalling rather than
only where you stand.

**ONE KEY, NEXT TO THE BUDGET'S OWN.** `sched.ntmetric.v1`, keyed by
note id, holding entries of `{ i, t, v }` — an id, a timestamp, a
signed amount in hundredths. A goal's kilometres and a category's
dollars are the same shape, an amount and a date, so pointing the
same storage at a second domain cost nothing a new key would not have
saved. Capped at three hundred entries a note, for the reason the
budget's own log is capped: a stuck finger must not be able to take
the key past the quota and every other note's metric with it.

**HUNDREDTHS, NOT FLOATS**, for the reason the budget already
gives — `$10.10 + $20.20` is not `$30.30` in floating point, and a
target that is a cent out in the third decimal is a target you stop
trusting. A distance and a page count round the same way a dollar
figure does, so the same arithmetic serves all three: `scMetFmt` is
`scMoney` with the `$` made optional rather than assumed, and `$` is
the one unit that goes in FRONT, because that is the one everybody
already reads that way.

**THE RECORD KEEPS `mt` REGARDLESS OF `n.k`**, the way it already
keeps a goal's date and a budget's income on a note switched to some
other layout. The layout changes the drawing, never the record: a
metric set on a goal and then switched to a plain note and back is
exactly as it was. What IS gated by kind is the offer — the "+
Metric" control and the metric's own drawing appear only on a goal or
a process, because neither a plain note nor a budget has anywhere for
a second number to mean anything.

**THE CARD DRAWS NOTHING UNTIL A TARGET IS SET.** The kind and the
label can be typed with nothing to show for it, and a bar or a trend
with no target is a control with nothing to press against. Silent
absence rather than a line explaining what to go and do in Edit —
this file's own rule against a new hint describing a control, and
there is nothing here worth saying that the editor's own placeholders
(Distance, km, 500, 5) do not already say.

**A STEP UNSET FALLS TO A TWENTIETH OF THE TARGET**, snapped to a
round figure through the budget's own `scBudNice` — the same
function, because a round number is a round number whether it is
counting dollars or kilometres, and a stuck-open control has to add
something the first time it is pressed, before anybody has said how
much.

**THE ENTRIES ARE THE RECORD, AND THAT IS WHERE A MIS-PRESS IS
UNDONE.** Pressing the figure opens the same shape the tracker's own
`scTrkEnts` already draws — grouped by day, newest first, each row
carrying an Undo — pointed at a metric's log instead of a budget's.
Nothing new was drawn for it: `.bd-g` and `.tk-lg` already are what a
grouped, undoable log looks like on this screen.

**REMOVING A METRIC ASKS, AND THERE IS NO BIN**, the note's own rule:
every entry pressed against it lived only in this one key, so taking
the metric off is the same shape as removing a note — a sentence
saying what goes with it, "Keep it" beside "Remove it," never a bare
confirm().

**THE SPARKLINE IS THE TALLY'S OWN AREA CHART, RETARGETED.**
`scTyArea` already draws a fill and a stroke from the ink; here the
CSS repoints both at the note's own colour instead, `--c`, so the
line reads as this goal's rather than a borrowed one. No second
drawing function for a second area chart — one mechanism, and the
only thing that changed is which token it is scoped under.

**A DAMAGED ENTRY COSTS ITSELF, NEVER THE METRIC** — this file's
oldest rule about a stored shape, arriving at this log the way it
already has at the budget's and the tally's. And the repair is
written back on the way in, the way this app has had to relearn four
times: held only in memory it would be redone every boot and lost the
moment anything else wrote the key.

**REACHED FROM NOWHERE `scPushNow` WALKS.** A metric is further down
the road that "a count may leave and a list may not" was written
about than almost anything else here — even the word you typed into
Tracking never reaches the network, because there is no path from
this key to a push at all.

## Showing up is the calendar's third stop

**THIS STOP IS GONE — see "Showing up is gone from the calendar" at
the foot of this file.** Everything below is the reasoning it was
built on, kept because half of it is about the CELL mechanism the
other two stops still use.

Tasks and Workouts already answer "what is this month about" as a
stop rather than a second screen, because only one record fits a
50px cell at a time. Showing up is the third answer, not a fourth
register squeezed in beside them: press it and the grid reads the
tally instead of the blocks or the sessions, and nothing about the
cell's own drawing had to be invented to say so — a pill in the
item's own colour and a rule at the foot are already what Tasks
draws, just fed a different record.

**IT READS `c.did`, THE SAME LIST THE DAY SHEET'S OWN "LOGGED" LINE
ALREADY READS.** The hue dots tried this once as a THIRD LAYER on
every cell and were removed for it — three registers do not fit one
50px square. A third STOP costs nothing, because only one of the
three a cell can say is ever drawn at once; what went was the
layering, not the idea.

**AND ITS TRACK HAS A DENOMINATOR TASKS DOES NOT SHARE WITH
WORKOUTS.** A session has nothing to be a share OF, which is why that
stop alone draws no rule at the cell's foot. An item logged is a
share of the day's own items — the same count the tally tile already
divides by — so Showing up earns the track Tasks has, on its own
arithmetic rather than borrowed.

**QUIET IS ABOUT RANGE HERE, NEVER ABOUT BLOCKS.** Tasks is right to
dim a day where every block is off — there was nothing on the
schedule to keep. An item has no per-day schedule to be off from; it
is asked every day, so a day you logged something on while every
block sat off is not a day this stop has nothing to say about. Task's
own `!c.on.length` gate would have called it quiet anyway, on a fact
about blocks that has nothing to do with the record this stop reads.

**AND "NOTHING KEPT" IS A CLAIM ABOUT BLOCKS.** A month with nothing
ticked on it never had anything to keep in the first place, so the
list view's empty state says so in words for the record it is
actually the record of.

**THE FIGURE RODE THE NAME FOR A DAY, AND CAME BACK OUT.** `scWvFig`
went into the pill — `8,420` down to `8.4k` beside Steps, a tick
staying bare — on the reasoning that a block-pill can never say a
number, so this stop should. That was solving a problem the app had
already solved one press away: the cell already opens the day sheet,
and the sheet's own Logged line already prints every item's name AND
its value. A figure in the 50px pill was the same fact twice, at two
sizes, on two screens — the duplication this project keeps taking
back out. The cell is where you find WHICH days; pressing one is
where you read what happened on it. The pill went back to a bare
name.

## Showing up is gone from the calendar

Asked for in one line: the metrics are already on, so a third stop
reading the tally back is a fourth place carrying a fact the app
already says twice. `CAL_WHAT` is `['task', 'work']` now, `scCalPills`
has one branch left besides Tasks', `#scCalUp` is gone from the
markup, and a stored `'up'` falls through to `'task'` the way a stored
value this build does not have always has here — the list is written
out rather than trusted, so nothing is stranded.

**WHAT IT WAS READING BACK WAS NEVER ONLY HERE.** The day sheet's own
"Logged" line already prints every ticked item by name and its value,
and the tally screen is one tab away for the shape of a month at a
glance — a streak, a share, a history wall per item. The calendar's
own hue dots were the third drawing of a fact the app already carries
in two places built for it, which is the same duplication the pill's
own figure was taken back out for a page earlier in this file.

**TASKS' `!c.on.length` GATE IS THE ONLY QUIET RULE LEFT**, so the
carve-out for "Showing up's own quiet is about range, never about
blocks" went with the stop it was carved out for — there is no longer
a second denominator in `scCalMonth` for it to disagree with.

**AND THE TRACK AT THE CELL'S FOOT IS TASKS' ALONE AGAIN.** It read
`c.ticks / c.items` on this stop and `c.kept / c.on.length` on the
other; with one stop left needing a share at all, the ternary is the
one formula. Workouts still draws none, for the reason it always
did — a session has no denominator to be a share of.

`tests/schedule.js` lost the `clStop.up` half of "TWO QUESTIONS, TWO
CONTROLS" and the whole of "SHOWING UP'S OWN QUIET IS ABOUT RANGE,
NEVER ABOUT BLOCKS" — a fixture built to prove a gate that no longer
exists. What is left asserts two stops fit one row rather than three,
which is the same measurement on the row that remains.

## A checklist is a note with the row's own check

A fifth layout beside Note, Daily process, Goal and Budget — asked for
directly after this file's own note about why the first one was built
and taken back out: *"I don't want no ticks or checklists, I want it
to have its own language."* That argument was against borrowing a
to-do app's language wholesale; what shipped is this app's own mark,
not a second vocabulary, which is the difference that makes the
reversal a decision rather than a retreat from one.

**EIGHT MARKS WERE COMPARED BEFORE ANY OF THIS WAS BUILT**, rendered
on a mock note at real size rather than reasoned about: a circle
check, a square checkbox, strike-only with no glyph at all, the
circle moved to the right edge, the note's own bracket stem filled
solid, a bead on the process's own spine, a fill-under-the-line bar,
and the swipe highlight gone full solid. The one picked is the row's
own check, right-aligned — the same mark this app already fills on a
kept tally item and a finished week block, at the place a thumb
already expects it, rather than a fourth glyph nothing else here
wears.

**IT IS PRESSABLE IN READ MODE, WHICH NO OTHER NOTE MARK IS.** The
swipe, the bracket, the dot, a process's key step, a goal's ruled-out
line — every one of those is a decision about the WORDS, reached
through the tools strip while you are writing them. A checklist is
read and ticked far more than it is written, so the tick has to work
without opening edit at all: the same argument that put a real button
on Showing up's tile rather than behind a gesture. `L.m` is what every
other layout already uses for "this line is marked" read as a plain
truthy flag — proc fills a node on it, a goal strikes on it, a
checklist fills the check on it. No new field, because the record
already had one.

**THE HEADING IS THE GOAL'S OWN, REUSED WHOLE.** `.nt-gh` — a
small-caps label in the note's one colour — rather than a plain
note's name-and-clause, because a checklist's sections are the same
kind of fact a goal's single heading already is: something you group
by, not something that needs an explanation under it. No per-section
colour picker either, for the reason proc and goal do not have one: a
control whose effect you cannot see is worse than one that is not
there.

**AND IN EDIT, THE SAME MARK READS "DONE" — NEVER "TAB".** The one
mark control every non-note kind shares fell to "Tab" by default,
which is a note's own word for a highlight and means nothing here. A
checklist gets its own word, reaching the same field the read-mode
check does, so a keyboard or a screen reader has the identical route
a pointer has.

**THE CARD COUNTS ITEMS AND DONE, NOT LINES AND MARKED.** "2 marked"
is a note's own report of a highlight; a checklist's card says how
many of what you wrote is left, which is the fact the screen is
actually for.

`NT_ORD` — goal, process, checklist, then budget, tracker, note — puts
it beside process rather than at the end, because a block naming
several reads the tags in the same order every time regardless of
when you attached them.

## A budget is adjusted by dragging

Asked for as a screen — two screenshots of a budget calculator with
three headline figures, a stacked bar, a legend under it, an income
field, and then every expense as a slider you drag with the surplus
updating live. *I want our budget to be like this.*

**MOST OF THAT PICTURE WAS ALREADY HERE, AND TWO PARTS OF IT WERE
DELIBERATELY NOT.** The stack is shipped. The group colours are
shipped. The legend was REMOVED on the measured argument that
colouring the headings makes the headings the legend and saves a whole
row of chrome, and the three-figure head is the one the tracker was
cut down FROM — five registers and 363px above the first row, picked
off an option sheet by screenshot, where the shipped head buys seven
rows back. Copying the reference wholesale would have undone both.

**WHAT WAS GENUINELY MISSING IS THE INTERACTION**, and it is the whole
of what shipped: the reference's own section is titled *Adjust*, which
means it is a MODE, and Gemini only drew it permanently on screen
because it had one screen to draw. This app already has that mode. So
the plan face — the thing you read — is untouched at 169px of chrome
and ten rows above the fold, and everything below lands in Edit, which
is where the figures were already being changed.

**EDITING A BUDGET HAD NO RUNNING TOTAL ANYWHERE ON IT.** You typed a
figure and found out what it left by leaving. The one question you are
asking while you change a number is what it leaves, so the buffer and
the stack are pinned above the rows and every row is dragged against
them.

**STICKY, WHICH IS THE WHOLE OF WHY IT WORKS ON A PHONE.** The figure
has to be readable while a thumb is on a dial four rows down, and a
head that scrolls away is a head you cannot drag against — the workout
board's sticky foot, at the other edge. Measured: pinned at the pane's
own top with 500px scrolled. Below `.nt-tools` at 45 and never level
with it, because a sticky box that outranked the strip would take the
presses meant for it.

**IT IS THE PLAN'S OWN TWO MARKS, NOT A THIRD DRAWING.** The same
`.bd-k` and figure the plan face ends on, and the same `.bd-stk` it
opens with — so what you watch move while you drag is the picture you
came back to read. `Short by` in `--bad` past the income, which is
that footer's own word.

**A REPAINT WOULD TAKE THE DIAL OUT FROM UNDER YOUR THUMB.** A drag
rewrites the strip alone — the search field's own lesson, where a
redraw per keystroke destroyed the input between one character and the
next and reported as *it cancels out my writing*. Asserted as the same
NODE surviving its own input, because a rebuild that happened to
restore the value passes any check on the figure.

**AN `input[type=range]`, NEVER A DIV WITH A POINTER HANDLER**, and
`.nm-dial` rather than a second drawing of one. A drag reaches neither
a keyboard nor a screen reader; a range is arrows, Home, End and a
spoken value for free. The field stays beside it: the dial makes the
common answer a thumb and the field still reaches every other one,
which is the number sheet's own split between its marks and its track.

**THE TRACK WEARS ITS OWN GROUP'S COLOUR, and that was the second
render rather than the first.** The strip says which colour each group
is and the rows said nothing at all — the picture and the controls
that move it were two screens' worth of information with no link
between them. Drag an orange dial and the orange block above is the
one that grows. It is the only thing a colour ever says here, and it
costs no height to say. Four kinds are four hues, asserted as four
DISTINCT ones, because a build that put one colour on all of them
passes any check that counts the dials.

**AND CHROMIUM DRAWS A RANGE'S FILLED HALF FROM A CUSTOM PROPERTY**,
not from the value — so every writer of one has to set `--fill` on
each input or the track sits empty under a thumb that has plainly
moved. The first render had exactly that and it read as a slider that
was not working.

**THE CEILING IS TWICE THE ROW'S OWN FIGURE, NEVER A SHARE OF THE
INCOME.** One ceiling off the income makes every track comparable and
the small rows unaimable: a $45 phone bill on a $2,300 track is four
per cent of it, which is the workout ring's own fault at a different
scale. Twice its own figure puts every handle at the middle of its own
track with equal room both ways, and the stack directly above already
answers how the rows compare — **the track is for AIMING and the
picture is for COMPARING.**

**AND NOT THROUGH `scBudNice`, WHICH SATURATES.** That ladder ends at
$1,000 because it picks the STEP a spending row adds in, where a rung
above a thousand dollars would be absurd. Used as a ceiling it pins
every row over five hundred at the end of its own track: measured, a
$1,500 line came back with `max` 100000, its value clamped to 100000
and its thumb at **100%**, with no room left to raise it. A decade
that keeps climbing reads the same and has nothing to run out of —
the same line now reads max 300000 at **50%**.

**AND THE CHECK FOR IT COULD NOT FAIL AS FIRST WRITTEN.** It asked
whether the ceiling cleared the figure — and a ceiling stuck at
$1,000 is still ABOVE a $900 one, so it passed on the bug it was
written for. What the saturation actually costs is ROOM, so that is
what is measured: the thumb keeps a real fraction of its track above
it. Proved by reverting the cap and watching 50% become 100%.

**THE TRACK RESCALES WHILE YOU TYPE AND NEVER WHILE YOU DRAG**, which
is the only order that is safe: a figure typed past the ceiling would
otherwise pin the thumb at the end and then snap your number down to
the cap the first time you touched it. Typing is not a gesture with a
thumb on the track, so moving the ceiling there costs nothing — and a
programmatic write to the field fires no `input`, so a drag can never
rescale its own track mid-gesture.

**THE FILL IS MEASURED AGAINST THE GROUND, NEVER AGAINST THE TRACK**,
which is the habit progress bar's own finding arriving at a second
control. Lit against unlit runs 2.29:1 for the violet on the dark face
and no neutral fixes it — the requirement is wrong rather than the
design. Against the page the worst of the four is **3.98:1 dark and
4.20:1 light**, and the unlit track is a SURFACE held to what every
other unlit mark here is held to.

**WHAT IS NOT THERE IS GROUP HEADINGS IN EDIT**, and that is a cost
rather than an oversight. The rows are drawn in record order, which is
what makes Return, Backspace and drag-to-reorder work on them;
grouping them would reorder the list away from the record and take all
three with it. The track colour carries which group a row is in, and
the reading face one press away has the headings in full.

**AND NO INCOME IS NOT BEING SHORT — a rule this strip broke on the
way in.** The plan face already carries it: with nothing set the
buffer is minus everything the four groups come to, so a fresh budget
announced itself as short by its own total, in red, which is the
screen telling you off for not having filled a field in yet. The strip
was written straight past that and did it again. What the four groups
COME TO is a fact rather than a judgement, and it is the only figure
there is to give until there is an income to measure it against — so
it says `Total` until there is one, and the stack is put away with it,
because five shares of nothing is not a proportion.

**And the rows go 37px to 75, so four reach the fold where ten did.**
That is the trade and it is only affordable because it is paid in the
mode where you are changing one number at a time rather than reading
thirteen. The 44px press target is kept whole; the negative margins
pull the DRAWN track back under its own name, which it needed — left
in flow the 14px track floated fifteen pixels clear and read as a
divider between two rows rather than as part of one.

### And the dial is a hairline

Asked for in one line after the drag shipped: the bars skinnier and
more minimal, and the text with them.

**`.nm-dial` IS RIGHT FOR A SHEET AND WRONG FOR A LIST.** 14px of
track under a 30px thumb is correct for ONE control filling a screen
you opened to answer one question — and ten of them down a form is
ten heavy bars, at which point the budget reads as a mixing desk. 4px
of track under a 12px thumb, scoped to `.bd-dial` so the number
sheet's own dial is untouched: the two are different objects at
different densities rather than one drawing used twice.

**THE PRESS TARGET IS UNTOUCHED AT 44px**, which is the half that
makes it allowed. What got smaller is the DRAWING — the same split
`.row-ed`, the objectives plus and the children's dots all already
make, and the reason the check asserts the box beside the mark.

**THE THUMB KEEPS ITS RING AND LOSES ITS CAST.** The `--paper` ring
is what holds it a DOT where it lands on the boundary between the
filled half and the rest — the head span's own mark, at a smaller
size. A `box-shadow` under a 12px circle is a smudge rather than a
lift.

**AND THE TEXT WENT WITH IT.** The strip's figure 26/700 to 19/600 —
the plan's foot is the last thing you read on a screen, where this is
a readout over a form you are working in — and the stack 18px to 6,
because there it is the one picture on the screen and here it is a
rule over a list. The amount field 15/600 to 14/500: a figure is
quiet tabular type everywhere in this app that it is not pressed, and
15/600 beside a 15/500 name made the amount the loudest thing on a
row whose subject is the name. The field keeps its GROUND, because a
control is told apart by its ground and that is the whole of what
still says this one is editable.

**−16 IS A MEASURED BOUNDARY, NOT A TASTE CALL.** The track sits at
the dial box's own middle, so pulling it up under its name drags 22px
of dead box over the row above. Swept at 14 / 16 / 18 / 20 / 22 with
`elementFromPoint`: the amount field keeps its own bottom edge at 16
and loses it at 18, and a press on the lower third of a field that
starts a DRAG is worse than any gap. What −16 buys is 16px above the
track against 24 below, so it plainly belongs to the row it is under
— at −14 it was 18 and 16, which is a divider floating between two
rows, and that is what the first render actually looked like.

### The thin mark's own check measured three different wrong things

**FIRST, THE GROUND DRIFTED ONTO THE NAME.** The contrast probe read
its ground at a fixed offset ABOVE the track — and the −16 pull moved
the track, so on the dark face that sample came back `[233, 233,
233]`, which is the row's white name. It reported a correct build at
**2.53:1** and read exactly like a thin mark failing for the reason a
thin mark would. Read as the most common pixel INSIDE the dial's own
box instead, it is **3.98:1 dark and 4.20:1 light** — identical to the
14px track, so the thinning cost nothing at all. Fourth time this
file has recorded a check wrong about WHERE it looks.

**THEN THE PSEUDO-ELEMENT LIED.** `getComputedStyle(el,
'::-webkit-slider-runnable-track')` does not return that
pseudo-element's box in Chromium — it hands back the HOST's, so a
correct build reported its 4px track as **44px tall and 354 wide**.
The thickness is measured as the RUN of coloured rows through the
filled half now, which is the thing itself rather than a declaration
about it.

**AND THE SUITE'S PHONE IS `deviceScaleFactor: 2`.** Every reading
here came off a standalone probe at dpr 1, which agreed with the
design; the same code inside the suite addressed half the intended
point and read the name row, then nothing at all. **A probe and the
suite are two different machines**, which is this file's own oldest
warning arriving from the opposite direction — there the phone was
right and the suite wrong, here the probe was right and the suite was
measuring somewhere else entirely.

**A CHECK THAT CHANGES THE STATE OF THE APP BREAKS THE NEXT ONE, and
this time it was mine.** The step above focuses a line so `.nt-tools`
exists to be compared against — and the strip then sits over the rows,
so every pixel sampled after it came back as the strip's own flat
ground, reporting 1:1 on dials that are drawn correctly. It is put
away before anything is read, and that the strip is gone is asserted
rather than assumed.

**Proved to bite, and the two halves are not redundant.** The track
put back to 14px reads `run: 14` on all four dials and fails the
hairline half while the contrast half still passes at 3.98 to 6.31 —
correctly, because the heavy track was never the thing that was wrong
about contrast. The pull put back to −22 reads the field's bottom
edge as `nm-dial bd-dial` and fails that half alone. Restored each
time by the script's own inverse and hashed against the known-good
sha1.

## Thirty type sizes, and ten of them said "caption"

Asked to go over the whole app and make it smaller and more minimal.
Measured first, at 390x844 and read at 1:1 — every element that draws
text on twenty-one screens — and the scan said two things nobody had
written down. **Thirty distinct font sizes were declared and twenty-one
were drawn**, nine of them below 13px doing one job between them. And
every tab spent ninety pixels on a head that named the tab you were
already on.

### The screen's name stayed, and that was reversed on report

`Today` at 30px, over a panel heading reading `Today`, under a lit tab
saying it a third time. `Calendar` at 30px over a row that prints
September 2026 beside the arrows that step it. The argument was this
app's own rule about an intro card - **a head that names the screen
you are on is a picture of what you are already looking at** - so it
was muted on every view but the week, where the day is information
rather than a label.

**REPORTED BACK IN ONE LINE AND PUT STRAIGHT BACK.** *I still want the
day there and keep it at that size.* The whole mechanism went with it:
there is no `.is-mute`, `.title` owns its visually-hidden block alone
again, and `.h-day` is 30px.

**WHICH MAKES 30 THE ONE SIZE OFF THE SCALE ON PURPOSE.** It was taken
to the 26px display step and looked at: at 26 the head reads as a
heading OVER the pane rather than as the pane's subject, which is the
same fault the name was being removed for, one register quieter. So it
is named as an exception in `app.css` beside the field floor rather
than rounded onto a step it does not belong on.

What the head actually lost is **three pixels of padding**, 58 to 55.

### Six steps: 26 / 19 / 15 / 13 / 11 / 9.5, and two exceptions

Applied as a script over every declaration rather than by hand, so it
is reproducible and reversible, with two mechanical rules doing most of
the deciding:

- **An uppercase or tracked-out label is the MICRO register whatever it
  happens to measure today.** 10.5px split between real labels and
  section headings; the ones carrying `text-transform: uppercase` or
  `letter-spacing: .1em`+ went to 9.5 and the rest to 11.
- **`font: inherit` is the honest marker for a CONTROL's own label**,
  because that is what a `<button>` or an `<input>` needs. It is what
  told a 12.5px chip from a 12.5px caption.

**FOUR SIZES WENT UP, WHICH IS NOT A CONTRADICTION.** 8.5 and 9 were
already under this file's own 9.5 floor and had been for as long as
they existed. Minimal here is FEWER STEPS, not smaller type — the space
comes from the head and from density, and the bottom of the scale was a
bug being fixed on the way past.

**TWO THINGS SIT OFF IT AND BOTH ARE NAMED** - the head at 30, above,
and the field floor at 16. Everything else drawn in the app is one of
six numbers: measured across eleven screens, **twenty distinct drawn
sizes came down to eight**.

**A FIELD IS NOT ON THE SCALE.** `.field` is 16px under a comment
saying anything smaller and iOS zooms the page on focus, and it was
never touched because it declares its size inside a `font:` shorthand
the sweep could not see. `.nt-in`, `.nt-v`, `.nt-st b` and `.nt-gl` went
to 15 with everything else and the suite caught all four: a note's line
and its read twin are held to the floor together, or a mode switch
re-wraps the note. They are back at 16, named as the field floor rather
than as a seventh step. `.bd-in` is the body step, because it carries
the figure its own row is about and reads at the name beside it.

**AND A COVER'S INITIAL IS A DRAWING, NOT TYPE.** `.mn-art i` is one
letter scaled to its box at three sizes — 15, 20 and 22 — and forcing
those onto a type scale would size a picture by a rule about words.
Skipped by name.

### Density is nine measured cuts, not a sweep

Where the height actually went was measured before anything moved: on
Today, **129px of chrome above the first tile**. The poster's own top
padding, the pane's margin, the stops, the stops' margin and the
heading each took a slice, and no one of them looked wrong.

12 → 10 on the poster, 10 → 8 under the head - which is the whole
of what the head lost once the name went back, 18 → 10 on the pane, 18 →
12 under the stops, 5 → 2 on the heading, 9 → 8 on the tile grid, 14/8
→ 10/6 on both section headings, 11 → 9 on a week row. 129px of chrome
to 107, a row 59px to 55, and the whole of Showing up now fits one
screen.

**NOTHING THAT IS OR CONTAINS A PRESS TARGET MOVED.** `.fr-stop` keeps
its 44px floor and the stops bar its 52; `.ty-add` and `.btn` are
already 41 and 40 and were left where they are rather than taken
further. The tile heading's own reach is a 44px `::before`, so its
padding is free to go — which is the rule this app already applies to
the pencil, the objectives plus and the children's dots.

### Three checks failed and two of them were about the check

**A RATIO IS TWO SCALE STEPS WRITTEN AS A LITERAL.** "the day is at
more than twice a block's name" read `day > row * 1.8`, which was
30/15 with a fifth of a step in hand. Collapsed onto six steps it comes
out at 1.73 and fails on a head that is plainly the biggest thing on
the screen. It asserts what the head is actually FOR now — **nothing
drawn on the week is larger than the day** — which survives the scale
moving again. Clipped headings are skipped by their `clip-path` rather
than by a size, because `.title` really is 1x1 and a threshold would be
a guess at the next one.

**AND THE BAR'S SWEEP HAD NEVER MOVED ANYTHING.** It scrolled
`window` over nine offsets to put a row behind the bar — and the poster
is a flex column whose panes do their own scrolling, so the document's
height IS the viewport's and all nine samples were the identical frame.
There is nothing to find either way: **the poster's bottom is 748 and
the pill's top is 767**, so a row cannot reach the bar at all since
every tab became a column that stops above it. That geometry is
asserted now instead, so the day a pane goes back to being a plain
block the check fails and says the sweep has to come back.

**It was also reading its own antialiasing.** The technique skipped a
pixel near the label's colour, guarded by a fixed ±2 neighbourhood —
which works while a glyph's stroke is wider than its fringe. At 9.5px a
THIRD of a label's box is fringe, so the day the type came down half a
pixel a fringe pixel scored **1.85:1 against a bar nothing had
touched**. Measured from the most common pixel outward it is 9.53:1 on
every label. Third time this file has recorded that technique and the
first time it was the type size that broke it.

**Two grounds are asserted beside the ratio**, because the lit tab sits
on the pill's own card and the other four sit on the page — one ground
would mean the check had looked at one surface five times.

**AND THE DIAL'S PULL WAS A BOUNDARY, NOT A MARGIN.** `-16px` was
measured against a 24px field and put the dial's box exactly flush with
the field's bottom edge: zero to spare, which two pixels of drift took.
Swept again across the pair — the field's size and the pull together —
rather than splitting a one-pixel difference: at `-14` under a 15px
field it is 21 above against 25 below with three pixels of the field
still free. Both figures are real margins now.

### `String.replace` eats `$$`

An edit script wrote `page.$$('.tab span')` and the file came out
carrying `page.$('.tab span')`, which threw `is not iterable` and took
the whole file down before one assertion ran — reported as **`0
assertions across 1 files`**, the greenest-looking failure there is.
`$$` in a replacement string is the escape for a literal `$`, along
with `$&`, `` $` `` and `$'`. **A replacement string is not a string.**

### And a break that does not invert the claim proves nothing

`.poster { height: auto }` was the obvious way to break *no pane can
put a row behind the bar*, and it does two wrong things: the suite dies
on it, because the bar then intercepts every click and Playwright times
out rather than failing an assertion — and it does not invert the claim
anyway. Measured, `height: auto` makes the poster **shorter** (748 to
473), so it clears the pill by more than it did. Lifting the bar into
the poster is the honest inverse, and it reports `pass: false` where
the other reported `pass: true` on a build that was broken.

## The second dimension was the leading, and nobody had looked at it

The type came onto six steps and the padding took nine cuts, and the
ask came back: smaller still. So it was measured rather than shaved,
and the measurement said two things.

**THE SCALE IS AT ITS FLOOR AND THAT IS ARITHMETIC RATHER THAN
TASTE.** The steps are 26 / 19 / 15 / 13 / 11 / 9.5, and the bottom is
fixed by this file's own 9.5px minimum. Take the body register down
one — 15 to 14 and 13 to 12 — and the label step has to follow to 10.5
to keep its distance, which leaves 10.5 and 9.5 a pixel apart. **That
is the exact fault the first pass existed to remove**: two steps
nobody can tell apart, doing one job under two names. The scale did
not move and the reason is written here so the next pass does not
spend a round rediscovering it.

**WHAT HAD NEVER BEEN LOOKED AT IS THE LEADING: 65 declarations
across THIRTEEN values.** 1, 1.05, 1.15, 1.2, 1.25, 1.3, 1.35, 1.4,
1.42, 1.45, 1.5, 1.55, 1.6 — the type-scale problem in the other
dimension, untouched, because a line-height does not look like a size.

**AND THE APP'S COMMONEST LEADING WAS ONE NOBODY CHOSE.** Forty of
fifty-eight drawn text boxes declared none at all and took the
browser's `normal`, about 1.2. A value that arrived by default is not
a decision, and it was the majority of the app.

**SIX OF FIFTY-EIGHT TEXT BOXES EVER WRAP.** The other fifty-two are
one line, and a one-line box's leading IS its height — an 11px label
at 1.5 is a 16.5px box drawing 11px of type. Fourteen of them can
never wrap at all, by their own `white-space: nowrap` or an ellipsis,
and **eleven of those fourteen carried leading they could not use**.
Read off the source rather than off the fixture, because whether a
name wraps today is a fact about the words somebody typed.

**THREE CEILINGS, AND A CEILING IS NEVER A TARGET.** `1` for a box
that cannot wrap, `1.2` for a line that can, `1.35` for a paragraph
you read. Applied as a MONOTONE pass — an element already below its
ceiling keeps its own value — so nothing on the screen grew to meet a
system. Thirteen values came down to five, and every one of the five
is at or under what it replaced. The script asserts each selector it
names actually matched, which is what caught `.field` and
`.menu-item` writing their leading inside a `font:` shorthand where a
`line-height:` scan cannot see it.

**AND FOUR STRAY SIZES SURVIVED THE FIRST PASS.** 22, 20, 12.5 and
12, one declaration each, which is how a stray hides: a step used
once looks like a decision. Two of them are the cover initial —
`.mn-art i`, one letter scaled to its box, already exempt here as a
DRAWING rather than type. The other two were a workout chip at 12.5
and a picker chip at 12, both doing the job the control step already
does at 13, and both a rounding error away from it. Folded onto it,
which GROWS them by half a pixel and a pixel — the right trade, and
the only place in this pass where anything got bigger: a stray step
kept for being smaller is the fault this whole exercise exists to
remove. **Eight declared sizes now, and one named exception.**

**The nine density numbers went again, and so did eight more.** The
poster 10 to 8, the head's foot 8 to 6, its gap 10 to 8, the week
strip's margin 8 to 6, the tally's 10 to 6 — and the calendar's
**18 to 6**, which is the same job as the tally's and had simply never
been the same number. The stops' padding 4 to 3 and their margin 12 to
8, the tally heading's foot 11 to 6, the grid's gap 8 to 6, a tile's
padding 13/14/12 to 10/12/10, a note card's 13/14 to 10/12, the group
headings' 10/6 to 8/4, the day-letter row's 10 to 6 and the month
grid's 4 to 2.

Measured on the real app at 390x844: **a week row 55px to 51**, its
first row at y159 to **y151**; Showing up's first tile at y202 to
**y180**; the month grid at y230 to **y202**; a note card 134px to
**111**. The whole budget fits one screen with room where it did not.

**AND THE FLOOR IS THREE RULES AND ONE REQUEST.** 44px press targets,
which nothing here touched — every cut is padding, a gap, a margin or
a leading, and where a control's reach is a `::before` its padding was
free to go and its target was not. 9.5px type. 16px fields, because
anything smaller zooms the page on focus in iOS. And the 30px day,
asked for by name. Everything else is at the smallest number that was
measured to work.

**WHAT IS LEFT IS STRUCTURE, NOT SLACK, AND IT IS NOT TAKEN HERE.** A
note spends 53px on the head and another 42 on its crumb — two title
registers, one saying which SCREEN and one saying which NOTE, before a
word of the note. That is the duplication this project keeps removing,
and it is a decision about what the head is for rather than a number
to shave, so it is written down rather than done.

### The dial's pull was a boundary that passed by a sampling offset

The check is named *the amount field keeps every pixel of itself under
the dial*, and it read `elementFromPoint` **two pixels up from the
field's bottom**. At the shipped -14 the dial had already taken two of
them; the name was false and the sampling offset was the only reason
it passed. A pixel moved somewhere in the row above, three went, and
it failed — on a pull nobody had touched.

Swept from -18 to -8: **three of the field's rows eaten at -14, one at
-12, none at -11**, and past -8 the track sits nearer the next row
than its own. -11 is the centre of that band and the only value that
is a margin at both ends. It costs three pixels a dial row, which is
said out loud rather than traded away by measuring somewhere else.

**The check counts now.** It walks up from the field's foot until the
field answers for itself and requires the count to be ZERO — which is
what its own name always claimed. **A check that passes by where it
looks rather than by what is there is the Pattern axis and the
almanac's ground a third time**, and the first two were wrong about
the pixel; this one was wrong about the offset.

## One track, every tab, and the display step down

Asked for in six words — skinnier on all tabs, smaller still. Both
halves measured before either was changed.

**SEVEN ANSWERS TO ONE QUESTION.** Every bar in this app measures a
share of something, and they were **14, 18, 15, 10, 7, 6 and 4**
pixels: the number dial on Today, the budget's stack, the water
gauge, a habit's progress in its history sheet, a metric on a goal,
the tracker, and the budget dial that had already been thinned. Each
was decided on its own screen and none of them had ever been set
beside the others — which is the type scale's own fault in a third
dimension, after the sizes and the leading.

**`--trk`, `--trk-s`, `--thumb`.** 4 for a track, a progress line and
a gauge; 6 for a STACK, which is the one that has segments to tell
apart; 12 for the mark on a dial. The water gauge is 8 wide rather
than 4, because it is read as a VOLUME down its length and 4 is a
line rather than a vessel — the one place the scale is a floor and
not a value.

**AND THE BUDGET DIAL'S FOUR OVERRIDES WENT WITH IT.** It was the
first thing thinned, so it carried a private copy of the whole
geometry — `height: 4px` on three pseudo-elements and `12px` on two
more — to escape a 14px base. With the base AT four, every one of
those is the number it was overriding. **A dead override is a dead
rule that still cascades**, one property at a time.

**A DIAL'S THUMB IS A MARK, NOT A GRIP**, and that is what makes 30
to 12 affordable. What a finger reaches is the input's own 44px box,
which did not move; the 30px circle was drawing the target rather
than a position on the track. The `--card-shadow` under it went too:
a cast under a 12px circle is a smudge, which is the same finding the
budget dial already recorded.

**AND THE SLIDER IS THE HALF THAT IS STATICALLY DECIDABLE.** A range
input's geometry lives in FIVE engine pseudo-elements, so the next
dial somebody adds is five rules nobody diffs and a literal in any
one of them is a heavy track on one screen with nothing anywhere
saying so. `tests/names.js` holds every one of them to the tokens.
The drawn thickness is measured in the browser beside it — as the RUN
of rows that differ from the dial's own ground, because
`getComputedStyle` on a slider's track pseudo-element hands back the
HOST's box and reported a 4px track as 44px tall once already.

### 26 was the display step, and 22 absorbs a stray

The scale's bottom is fixed by the 9.5px floor and the 16px field,
which is why the last pass could not go lower. **The TOP was never
held by anything.** 26 carried eight display figures — the friend
code, a profile pair, the history sheet's three figures, the intro
title, the dial's readout, a metric, the budget's buffer and the
tracker's head — and 26/19 was the one ratio in the scale at 1.37
where every other step is about 1.16.

22 closes that: **22/19 is 1.16**, the same step as the rest. And it
absorbs one of the two strays the last pass had to name, because the
cover initial is already drawn at 22 — so that exception is now one
size rather than two, and the list of things off the scale is
shorter by a line rather than longer.

**19 STAYS, and that is a decision rather than an omission.** It
carries the mosaic tile's own figure, every sheet title and every
note title — a title register rather than a display one — so taking
it down would shrink the words a screen is named by in order to
shrink eight figures.

**Ten more density cuts with it**, all of them the last few pixels:
the friend row 12 to 10 with its list gap 8 to 6, its actions 14 to
10 and its note 12 to 10; a note card's margin 9 to 7; the layout
picker's foot 14 to 10; the history sheet's figures 16 to 14 and its
twelve-week strip 22 to 16; the metric's track and stat 10 to 8.

**AND THE DRAWN CHECK MEASURED THE WRONG UNITS FIRST.** It read
`run: 8` on a correct 4px track and failed — because a screenshot is
DEVICE pixels and the suite's phone is `deviceScaleFactor: 2`. The
budget dial's own scan had already met that and normalises through
`dvDpr`; this one indexed the image directly. It compares against
`trk * dpr` now, which says out loud what a screenshot is. **Third
time this file has recorded the probe and the suite being two
machines**, and the first time both were mine on the same day.

**Proved to bite, both halves from one break.** The dial's track put
back to a literal 14px reports `off the scale:
.nm-dial::-webkit-slider-runnable-track height: 14px` from the static
check in a tenth of a second, and `want: 8, run: 28` from the drawn
one — 14 pixels at dpr 2 — nine minutes later. Restored by the
script's own inverse and hashed back to the known-good sha1.

**AND THE CHROME ABOVE THE FOLD DID NOT MOVE, which is the point of
measuring first.** It is 81px on Today and 75 on a note, and every
number left in it is either a 44px press target, the 30px day that
was asked for by name, or two pixels of separation. The room that is
left in this app is in what it DRAWS, not in what it reserves.

## The bar was a drawing on its own press target

Asked for in six words — bars skinnier, tabs skinnier. The bars were
measured last pass and came onto one scale; the TABS had never been
looked at at all, and the measurement is why this is one change rather
than two.

**84 PIXELS OF AN 844-PIXEL SCREEN, which is a tenth of the phone.**
A 58px add button beside a 60px glass pill whose five tabs were
7/21/3/11/6 — and every one of those forty-eight pixels was the press
target, with the lit lozenge drawn ON it rather than inside it. The
segmented stops were the same: 44px drawn, 50px of chrome directly
under a head, before a word of the thing the screen is about.

**THE DRAWING COMES DOWN AND THE TARGET DOES NOT**, which is this
app's own split and is named here for the sixth time — `.row-ed` draws
26 inside 44, the objectives plus draws a small mark inside 44, the
children's dots grew the target and left the mark alone, the head's
Edit tile draws 38 inside 44, and the Month/List toggle is a 34px
glyph in a 44px box. A tab is 40 drawn and 44 owned; a stop is 28
drawn and 44 owned. **`position: relative` is load-bearing on both**:
static, an absolutely positioned box resolves against whatever
ancestor happens to be positioned, and the Edit tile measured itself
owning ONE pixel in that state.

**THE ADD BUTTON NEEDS NO CLAIMED BOX AND IT MOVED ANYWAY.** 58 to 46
— over the floor on its own, and UNDER the pill beside it, because the
tallest thing in the bar is what sets the bar's height and that should
be the five stops rather than the one control. Its glyph went 26 to
21, matching the tabs' own.

**AND THE WEEK'S OWN DAY STRIP WENT WITH THEM.** Seven chips across
the top of the main screen, each `min-height: 44px` and each drawing
every pixel of it — the same fault as the bar, on the screen you open
the app to. A chip is two lines of type and wants the room THEY need,
so it is 32 drawn and 44 owned, and the first block of the day comes up
from 151 to 139. Four were rendered: at 28 the date drops to 12px,
which is off the type scale, and the chip stops being a chip and
becomes a box drawn tight on its own words.

**AND THE TAB'S GLYPH IS THE ROW'S GLYPH.** 21 to 20, which is the
size a schedule row already draws one at — a tab glyph a pixel off the
row's is the two-steps-nobody-can-tell-apart fault the type scale pass
existed to remove, in a drawing rather than in type.

**FOUR BARS WERE RENDERED OVER THE REAL APP at 390x844 and read at
1:1**, because what kills a bar treatment is what it does to the
glyphs and the words, which a number cannot say. The shipped 84;
**trim**, which gives back the padding and the gap alone (69); the one
that ships (65, with the glyph down a step); and **mute**, which drops
the five labels entirely and reaches 59. Mute is the interesting
rejection: five unlabelled glyphs, two of which — Today's grid and the
calendar — are genuinely ambiguous, and this app's own rule is that a
route only a glyph names is a route you have to be told about. A bar
that is a row of icons is a bar you learn once and re-learn every
month.

**FOUR STOPS WERE RENDERED THE SAME WAY.** The padding alone buys two
pixels; the drawing-and-target split buys eighteen; **thin**, one step
past it at 24, puts "Showing up" hard against the lozenge's own edge
and reads as type crammed into a pill rather than as a control. 28 is
the last step where the word still has room.

**65 AGAINST 84, and the poster took the difference.** `body`'s
bottom reservation is the bar's own height plus twelve and has always
been — 96 was 84 and 12, and it is 75 now. Left at 96 the room would
have been a gap nothing draws in. The pill measures 50 rather than the
48 its padding and tabs come to, because it carries a 1px border top
and bottom: a bar sized off the arithmetic rather than off the drawing
is two pixels short of the thing it is measuring.

### The tracks went one step down, and six strays came with them

`--trk` 4 to 3, `--trk-s` 6 to 5, `--thumb` 12 to 10. **Three were
rendered over the real dial** — the shipped 4, a 3 and a 2 — and 2 is
where the track stops being a track: one device pixel on a 1x screen,
all fringe, with the marks under it invisible and the thumb reading as
a bead floating rather than riding anything.

**AND THE BUDGET STRIP'S OWN STACK WAS A PRIVATE COPY.** `.bd-lv >
.bd-stk` carried `height: 6px` to sit one step up from a track — which
is exactly what `--trk-s` says, written out again where nothing could
see it. That is the budget dial's own fault from the pass before:
a rule that escapes a base by restating it is a second number to keep
in step, and the one that drifts is the invisible one.

**THE GAUGE IS THE ONE MARK WHOSE THICKNESS IS A FLOOR.** Water is
read as a VOLUME down its length rather than as a share across it, so
it is 6 wide where everything else is 3 — the same carve-out it
already had at 8 against 4, one step down.

**AND SIX MARKS WERE STILL LITERALS.** `.ty-card .ty-tl` at 4,
`.row-prog` at 3, `.cl-b` at 2.5, `.wb-bar` at 4, `.grab` at 4 and
`.bd-lv > .bd-stk` at 6 — every one of them a thin horizontal mark,
none of them on the scale, and the last pass missed all six because a
height is not a size and nothing was looking. `.cl-b` GROWS by half a
pixel to join, which is the same trade the type pass made folding 12.5
and 12 onto 13: a step kept for being half a pixel smaller is the fault
the scale exists to remove.

**SO IT IS A STATIC CHECK NOW, AND IT SHOULD HAVE BEEN ONE TWO PASSES
AGO.** The one that shipped last time reads a range input's five engine
pseudo-elements, which is where a literal hides best — and six marks
that were never a slider walked straight past it. `tests/names.js`
holds every painted box between one and eight pixels tall whose width
is not its own height: a dot is square and falls out, a hairline is 1px
and falls out, and the water gauge is a WIDTH and falls out with them.
**Scoped by what the thing IS rather than by a list that rots**, which
is the flight-pause rule's own lesson and `tests/run.js`'s. Proved to
bite by putting `.row-prog` back to a literal.

**The tick's foot is arithmetic now rather than a literal.** It sat at
`bottom: 20px` under a comment saying the track is centred in the
dial's 44 — exact at `--trk` 4 and half a pixel out at 3, which is a
mark drawn off the thing it marks. `calc((44px - var(--trk)) / 2)`.

### A driven tap cannot measure a press target

Chromium snaps a touch to a nearby clickable target inside a slop
region, so a tap aimed 20px off a 40px tab still arms it and the
reading is IDENTICAL at 40 and at 44 — a check that cannot fail, which
is what made three earlier claims of "fixed" on the head's Edit tile
sound verified. What an element OWNS is walked out from its own centre
with `elementFromPoint`, which has no such forgiveness.

**The walk reports one pixel short and that is the method, not the
app.** It stops on the first pixel that is NOT the element, so a box
of 46 reads 45 — proved against `.prime`, whose 46 is declared. The
count adds it back.

**Both directions, because each half passes on the other's bug.** A
build that only shrank the drawing leaves a 40px target and fails the
floor; one that left the box alone passes the floor and fails the
drawing. And the drawn box is deliberately UNDER 44, so a check on
`getBoundingClientRect` alone fails on the correct build.

**AND THREE CHECKS THAT ALREADY EXISTED WERE READING THE DRAWING.**
The friends stops' own floor, the calendar door's, and the add
button's pinned 52 — each of them written when the drawing WAS the
target, and each of them correct until the two stopped being one box.
All three failed on a build that is right, which is the shape of a
check that has to move with a rule rather than be deleted: the
question is still "does a finger reach 44", and the only thing that
changed is where the answer lives. The add button's own floor became
a FLOOR AND A CEILING — over 44 on its own, and no taller than the
pill beside it, because the tallest thing in the bar is what sets the
bar's height and that should be the five stops rather than the one
control.

**And three more moved for the day strip**, which is the same
sentence one screen over: the week's own chips were `min-height:
44px`, so anything asserting the strip's height was asserting the
floor rather than the drawing.

### And a bar this short has to be measured against what it PAINTS

`.bar` is `background: none` — a transparent frame holding the glass
pill and the round add button, and its own padding puts both of them
below the box it reports. That is written up already and it bit again
here in the other direction: the bar's box is 65 and the pill's top is
five pixels inside it, so a reservation sized off the box is five
pixels of room nothing draws in. `body`'s bottom padding is the bar's
own height plus twelve, which is what keeps the poster's foot a
constant distance from the thing you can actually see.

### And then every remaining pixel, asked for as max slim

The pass above took the bar to 65 on the argument that a tab drawn at
40 still reads. **Asked to go as far as it goes**, so the rest was
measured rather than shaved: what is left in the bar is its own
padding, and what is left above the fold is eight gaps nobody had put
beside each other.

**THE BAR IS 56 AND THE ADD BUTTON IS EXACTLY 44.** `.tab` padding
4/3 to 2/2 and its gap 2 to 1 — 36 drawn, `::before` at -4 for the
44 — the pill's own padding 4 to 3, and the bar's 5/10 to 4/8. The
add button lands ON the floor rather than two pixels over it, which
is where it should have been: a control that needs no claimed box is
one whose drawing IS 44.

**ONE STEP PAST IT WAS RENDERED AND REJECTED FOR TWO PIXELS.** The
glyph 20 to 18 with the gap at zero reaches 54 — and it costs the
rule that a tab glyph is the row's glyph, which the pass above had
just paid for. **Two pixels is not a reason to break a rule that was
measured**, and at zero gap the label sits against the mark.

**The stops are 30 and the day strip is 30.** A stop is 26 drawn with
its box at -10; a day chip is 30 drawn at -7. One step past each was
drawn too: at 24 the lozenge hugs the cap height of "Showing up" and
reads as type in a box, and at 29 with no gap SUN sits on 20.

**AND EIGHT GAPS WERE NEVER SET BESIDE EACH OTHER.** The body's top
14 to 10, the poster's 8 to 6, the head's foot 6 to 4, the week
strip's 6 to 4, the stops' foot 8 to 6, the calendar's day letters 6
to 4 and its grid's own 2 to nothing. **`.friends` was at 18 where
its three siblings were at 6** — a stray of exactly the kind the type
scale kept finding, in a margin rather than a size, because nothing
had ever listed the four together.

Measured at 390x844: **the head 52.5 to 51, the first block of the
week y139 to y127, the first tile on Today y162 to y148, and the bar
84 to 56 across the two passes.** Every press target still owns 44,
walked out from its own centre.

**AND THE FLOOR IS NAMED RATHER THAN IMPLIED.** What is left above
the fold is the 30px day asked for by name, a 38px head tile that
reaches 44, and two pixels of separation between things. What is left
in the bar is a 20px glyph, a 9.5px label and 44px of target. There
is no number left in either that is not one of those three, which is
the honest end of this rather than a place to stop.

### A floor cannot see a reach landing in a neighbour

The suite caught the pass above with one failure, and it is the most
useful one this exercise produced: on the calendar, the Month/List
toggle owned **42** of its own 44.

**TWO CUTS THAT WERE EACH FREE ON THEIR OWN.** `.fr-stop` padding went
6 to 5 — two pixels off the drawing, paid for by taking the claimed
box from -8 to -10 — and `.fr-seg`'s foot went 8 to 6. Neither moved
the stop's own reach by a pixel and together they overran it by two:
the reach asks for ten below and only eight was left. On Today what
is under a stop is a heading, so it cost nothing anybody could press;
on the calendar it is a 44px toggle, so **a press aimed at Month
arrived at Workouts** — which is the exact fault that toggle's own
comment was written about, arriving from the other side.

**THE GAP UNDER A CONTROL THAT REACHES IS PART OF THE CONTROL.** That
is the rule the two cuts broke without either of them touching it,
and it is why it is written on `.fr-seg` rather than left implied.

**THE REACH IS ASYMMETRIC NOW, BECAUSE THE ROOM IS.** Above a stop is
the head's own padding, which nothing draws in; below it the next
control begins. Six pairs were swept against every control on three
views: **-14/-6 costs no layout at all and takes four pixels off the
head's face tile**, -12/-6 takes three, -11/-7 takes one. `-10/-8`
with the segment's foot back at 8 is the only one where nothing
anywhere is worse — the stops own 45, the toggle gets its unclipped
45, and the tile keeps all of its own. Two pixels come back, and they
come back in a gap rather than in the drawing: 26 drawn reads slimmer
than 28, and nobody sees a margin.

**AND THE CHECK THAT MISSED IT WAS READING A FLOOR.** Every assertion
about the drawing-and-target split asks *does this control own 44* —
and both controls did, the whole time. What no check asked is whether
a control owns **its own drawing**, which is the question the fault is
actually about. It is asserted on every view now: no control loses a
pixel of its own band to the part of another that lies outside its own
box.

**EVERY ROW OF THE BAND, NEVER A SAMPLE.** The first cut read three
rows — top plus two, the middle, bottom less two — and reported the
broken build as CLEAN, because the fault is two pixels deep and `t +
2` rounds past it. **Fourth time this file has recorded a check wrong
about WHERE it looks**, after the Pattern axis, the almanac's ground
and the dial's own offset, and the first time the narrowing that
blinded it was one I had just written to remove a false positive.

**THREE NARROWINGS, AND EACH IS A CLAIM RATHER THAN A RELAXATION.** A
control that cannot be pressed cannot be robbed — the row's pencil is
`opacity: 0` and `pointer-events: none` until edit is armed, which the
first sweep reported as forty faults. `getBoundingClientRect` reports
a box whether or not an ancestor is clipping it, so the tally's add
control read as sitting under the bar while its own pane had clipped
it away. And **a control that genuinely SITS on another is a
composition, not a reach**: the water tile's stepper is three siblings
laid over its card, so what is flagged is only a pixel taken from
outside the robber's own box. A pixel and a half of slack at a seam,
because two stacked rows meet at a fractional boundary and the row on
it belongs to one or the other by rounding — the fault this exists for
is nine pixels clear of any seam.

**AND THE CALENDAR WAS IN NEITHER SWEEP.** The sideways-scroll check
visits week, today, notes and friends; the calendar is the one view
where a 44px control sits directly beneath the stops, and it was in no
list. It is in this one.

### And then the sheets were looked at, and two of the four picks moved

The bar, the stops, the day strip and the tracks each went out as a
rendered sheet of variants over the real app. **The reply picked
option 3 on the bar, option 2 on the tracks and the LAST on the
stops**, and only one of the three is what was shipping.

**THE BAR GOES BACK UP TO 65, WHICH REVERSES THE PASS ABOVE.** Option
3 is the `glyph` variant — 40 drawn in a 50px pill with a 46px add
button — and the 56 that shipped under *max slim* was a fifth option
**nobody had ever been shown**: it was built and shipped without a
sheet. That is the whole of why this reversed. The nine pixels come
back exactly as they went: `.tab` padding 2/1 to 4/1/3 and its gap 1
to 2, the pill's 3 to 4, the bar's 4/8 to 5/10, the add button 44 to
46 with its glyph 20 to 21, and `body`'s reservation 68 to 75. **The
eight gaps above the fold are NOT reverted** — they were never on a
sheet and were never asked about, so the week's first block stays at
y127.

**AND THE 56 WAS RENDERED BESIDE THE 65 AFTERWARDS**, at 1:1, and
sent — because the honest move when somebody picks from four is to
show them the fifth. Picking again is one line; not knowing it
existed is not a choice.

**THE STOPS GO ONE STEP FURTHER DOWN, AND THE EARLIER NOTE ARGUED
AGAINST IT.** `thin` is 24 drawn where 26 ships, and this file already
records why it lost the first round: *at 24 the lozenge hugs the cap
height of "Showing up" and reads as type in a box.* That reasoning
stands and was overruled by the person who owns the screen, which is
the shape an exception here has to have — raised, drawn, and then
decided. `.fr-stop` padding 5 to 4 and its radius 14 to 13.

**AND THE GAP UNDER IT GREW AGAIN, WHICH IS THE RULE FROM YESTERDAY
PREDICTING ITSELF.** Two pixels off the drawing is two pixels onto
the reach, and 24 needs twenty. Swept at six pairs against every
control on both views: with the foot at 8 there is no clean answer —
`-10/-8` leaves the stop owning **43**, `-11/-9` takes the head's
face tile to 44, `-12/-8` takes it to 43, and `-10/-10` clips the
calendar's toggle to 44. One pixel of foot buys all of it: at
`margin-bottom: 9px` with `inset: -10px 0` the stop owns **45**, the
tile keeps **45** and the toggle keeps **45**. The reach is symmetric
again, so the note explaining why it was asymmetric went with it.

**What it costs is one pixel above the fold**, said rather than
traded away: the first tile on Today is y149 where it was y148, and
the segment is 28 where it was 30.

**THE TRACKS WERE ALREADY THE PICK.** Option 2 is `--trk: 3px`,
`--trk-s: 5px`, `--thumb: 10px` — the scale that shipped a commit
earlier — so the answer there was to change nothing and say so. A
pick that agrees with the build is still worth confirming out loud,
because the alternative is quietly doing nothing and letting it read
as having been missed.

## Friends is gone, and the worker is a feed reader

The tab, the leaderboard, the feed, a friend's profile, the almanac,
the invitation link, the four sharing switches and the push. Out on
request, in one pass: **1,727 lines of `app.js`, 351 of `app.css`, 36
of markup, 221 of the worker and 1,556 of its tests.**

**A FEATURE IS NOT THE CODE THAT DRAWS IT, and that is the whole of
what made this a surgery rather than a delete.** The friends region
was 1,963 contiguous lines and taking it out was the easy half. What
took the work is that four things OUTSIDE it were reading into it,
and three things INSIDE it were not about friends at all.

**Three helpers came home rather than going.** `scReadJSON` and
`scWriteJSON` lived there because friends were the first four keys
that needed them — habits, workouts, Mind and Notes all came to use
them, so they moved to STORE, which is where a helper the whole store
shares belonged anyway. `scAgo` was written for a feed and a note
card still asks the same question. And `scStreak` is written up in
this file as living with the counting in FRIENDS "because the
leaderboard has to count everybody the same way and there were about
to be two implementations of it" — that argument was exactly right
and it expired with the second implementation, so it is back beside
the log it reads.

**`HOME` SURVIVED, AND IT IS WHY THE WORKER DID.** `scMindEps` read
`(net && net.url) || HOME` — the friends server if you were on one,
the build's own otherwise — so deleting `net` took the podcast
lookup's address with it. A feed is XML served by whoever hosts the
show, almost never with a CORS header, so a browser cannot read one:
that route is the one thing in `worker/` that is not about a person,
and it is the only reason the worker still exists. It is `var base =
HOME` now, declared beside its one caller.

**THE WORKER KEPT ONE ROUTE AND LOST EVERY OTHER.** No `claim`, no
`rec`, no `img`, no write key, no thirty-day window, no profile
clamps, no leave. `Access-Control-Allow-Methods` went from
`GET,PUT,POST,DELETE,OPTIONS` to `GET,OPTIONS` and the
`Authorization` header went with them, because nothing writes any
more. **The records already on the KV are not walked and deleted**:
every one carried a thirty-day expiry from the day it was written, so
they age out on their own — which is the same argument the leave
route already made about images it did not chase.

**AND `tests/worker.js` ASSERTS THE DOORS ARE NOT THERE.** It had that
check already, for the endpoint that would put the social graph on
somebody else's machine; it is now eight routes that all used to
exist. A write path with no caller is a write path anybody can still
call, and the way a removal like this half-happens is one of them
being left behind.

### What the removal killed that nothing had noticed

**`--me` HAD EXACTLY TWO READERS AND BOTH WERE IN THE FRIENDS HALF.**
Your face's colour is written up here as the one setting in this app
that TRAVELS — pushed with your record, so a friend's board draws you
in it — and that was the whole argument for it existing. With no
board it became a token computed on every paint and read by nothing,
which is *a dead rule that still cascades* one language over. The
token, its key, its default and `scPickHex` all went; `--live` and
`scPickDflt` stay, because the Now chip still reads one.

The check moved rather than went: it asserted the two colours were
different, which is a claim about a pair. It asserts `--me` resolves
to the EMPTY STRING now — because a token left at a default would
pass any check written as "it is not a colour", and the failure this
is about is the token still being written.

**AND THE FACE IS ASSERTED AS THE NEUTRAL ITSELF**, not as "not the
chip's colour". The second passes on a face drawn in any of a hundred
hues that happen not to be that one.

### The intro lost a card, which is the third time

"Compete with friends" named a screen that no longer exists. This
file has now recorded that fault three times — "Seven day cards"
described a deck that had become a strip, "Flip for objectives"
described a mechanism that had been deleted, and this. **A card
teaching a gesture or a screen the app does not have is worse than no
card, because the person then goes looking for it.**

Three cards to two, and the count is asserted beside the order for
the reason it always was: both are one line to change and neither
would throw. The crown's own keyframes went with the scene, or they
would be a `@keyframes` block nothing names.

### Two stale captions, and only a render could find them

*Your picture — drawn from your colour* named a swatch row deleted
before this change; *Show the intro — four cards* named a count this
change made wrong. Both are a screen away from anything I edited, and
both came back off one screenshot of Settings. **That is the whole
argument for opening a screen other than the one you changed**, and
it is the second time in this file that a caption outlived the
control it described.

### The checks that had to move rather than go

**The suite counted every request the main page made and failed on one
that left the origin** — the app's central promise, and the reason the
friends half ran on its own page. That page is gone and the assertion
is not: the strict count stays exactly as strict, and what changed is
that it no longer has to be pointed away from a live server. **Thirty-
two `sched.net.v1` seeds and six `nofriends` routes** existed only so
the app could not reach the deployed worker on a run; with nothing
left that claims a code, all of it is scaffolding for a fault that
cannot happen.

**THE NOTES PUSH SCAN BECAME THE ABSENCE OF A PUSH.** It read
`scPushNow`'s body out of the source and required it to carry no note
and nothing that reads one — the check that was missing the two times
a comment reading "this is never sent" was the only place the
intention lived. The claim is stronger now and is asserted as such:
not "the one thing that sends is not sending this" but **there is no
`scPush`, no `scPushNow` and no `scApi` in the file at all.** The
budget's own push-body section went entirely, because a leak needs
somewhere to leak to.

**And three sweeps had five views and now have four.** The sideways
check, the reach check and the "exactly one section is drawn" check
each named Friends in a list; the calendar took its place in two of
them, which is the more useful visit anyway — it is the one view where
a 44px control sits directly beneath the stops.

**The press sweep lost its non-button case**, and that is a real cost
written down rather than hidden: the friends board's row was an `<li>`
and was the only thing in the app the first cut of that check could
not see. The RULE it proved survives in the code — a press resolves to
the outermost box carrying `cursor: pointer` — and there is no longer
an element to prove it on.

### The tab bar is four, and the stop count with it

`Week · Today · Calendar · Notes`, each `flex: 1`, so the four simply
divide what five did. The calendar's own `clDoor.stops` assertion went
from 5 to 4 with them — a figure that would have passed silently as a
count of whatever is there.

### The removal's own bug, and the check that now catches it

**`photoOn` AND `scPhotoClose` WERE THE FULL-SCREEN PHOTO VIEWER, and
the Escape handler still called them.** One line survived the cut:

    if (photoOn) { ev.preventDefault(); scPhotoClose(); return; }

So Escape threw a ReferenceError before reaching the history's own
branch — the tally's history panel stopped closing, and the next
`dblclick` landed on the veil instead of the tile. It surfaced a
hundred seconds and forty assertions later as a Playwright timeout
with `no summary`, which is the greenest-looking failure there is.

**`node --check` IS PERFECTLY HAPPY WITH IT**, which is the whole
shape of this class: a missing function is a runtime fault, nothing
throws until the line runs, and the symptom lands wherever that
happens to be. **The scan that should have caught it printed both
names** — a list of 27, with `photoOn 1` and `scPhotoClose 1` in it,
and I read past those two rows.

**So it is a static check now.** `tests/names.js` holds every `scFoo(`
an app CALLS to being one it DECLARES. Scoped to the `sc` prefix
deliberately: a real undefined-variable analysis needs scope tracking
and every browser global, where this asks one narrow question with an
exact answer — by the convention this whole file already follows,
every `scFoo(` is one of its own functions, so a call to one nothing
declares is a bug with no second reading. Proved to bite by putting
the line back: `scPhotoClose() at schedule/app.js:8693 is called and
never declared`, in a tenth of a second, where the browser took a
hundred seconds to say a dblclick timed out.

**The duplicate-name check is the same question from the other side**
and would have caught neither this nor `gl` outliving its rename —
one asks whether a name is declared twice, this asks whether it is
declared at all.

### Three counts of five where there are four

The bar-label contrast sweep required `rows.length === 5`, the slim-bar
check `tabs.length === 5`, and the tab check `tabs.length === 5`. Every
ratio and every measurement in all three payloads was correct; only the
count was stale — which is exactly why the count is asserted beside the
measurement rather than trusted to follow it.

### And `pkill -f` matched its own shell, twice in one command

`pkill -f "http.server 8931"` put the pattern in the running shell's
own argv and killed it before `node` started — exit 144, no output, and
this file already had that written down. Then `pgrep -f "tests/run.js"`
did the same thing one step quieter: it matched the shell asking the
question and reported RUNNING for a process that had never been
launched. **A `-f` pattern is matched against the command line you are
typing it on.**

## There is no red on a block any more

`Missed` was the one red tag in this app, and the argument for it is
written up above: a block whose hour has been and gone without a tick
is a FACT about the day rather than a verdict on you, and it is the
state you would most want to catch without reading. That argument is
about ONE tag.

**RENDERED AND LOOKED AT, A REAL MORNING DRAWS FIVE OF THEM.** A
column of red down the one screen you open the app on, saying what you
did not do — which is exactly the judgement the rule it reversed was
written against. *Nothing is ever coloured to say you failed* had been
eaten by its own exception, and the count is the whole of what
changed: the reasoning was right about one and wrong about five.

**WHAT REPLACES IT IS ABSENCE, NOT A QUIETER WORD.** The obvious fix
is to take the tag to the flat neutral and keep the word. On the week
that is a grey chip on a row that is ALREADY grey: `is-past` dims the
glyph, the time and the name to `--spent` and leaves the check open,
so the row says it three times before a tag opens its mouth. The word
went instead.

**AND IT NEEDED NO MECHANISM.** `.st:empty` is `display: none`
already — it is how a day off draws no tag — so an empty word is a
tag that is not there. Two lines of behaviour and one deleted rule.

**THE DAY SHEET KEEPS THE WORD AND LOSES THE COLOUR**, and that is one
rule rather than two answers. Those rows are not dimmed, their checks
are not drawn and the hour has not visibly passed: it is a flat
read-back of a day that has been, so the word is the only thing
carrying it. Neutral, with Off and Not yet, because all three are the
absence of a claim about doing something rather than three kinds of
it. **A missed block is never coloured, and it keeps its word only
where nothing else on the row already says so.**

**`--bad` STAYS AND IS STILL MEASURED.** It dresses one thing now: a
budget category gone over. That one is about money rather than about
you, which is the whole of why it survives a rule this one could not.

### The alive guard had to MAKE a tag, and two clock traps said so

"No tag says Missed" is vacuously true of a week that draws no tags at
all, so the count of tags drawn is asserted beside the word. Finding a
tag to count turned out to be the hard half, and both failures were
the shape this file has now recorded seven times.

**TODAY'S CARD DRAWS NONE AFTER THE LAST BLOCK.** `is-past` is set on
today's rows alone, so at 23:09 every row on it is gone and the card
is bare. A guard read there passes all morning and fails at night.

**AND ANOTHER DAY DRAWS NONE AT ANY HOUR.** This was the surprise, and
only a probe found it: the tag is written by `scLive`, which walks
`.week.is-today .row` — so no other day has ever drawn one. The note
above reading *a block on another day is "Not yet" whatever the hour*
describes what `gone` EVALUATES to, not what is on screen. Measured:
today 0 drawn, another day 0 drawn.

So there is no day and no hour where a tag can be relied on to be
there already. **Ticking a block MAKES one** — `Completed` is written
on the spot, at every hour — which is the only version of this guard
that cannot pass vacuously. Unticked again immediately, because a
check that changes the state of the app is a check that breaks the
next one.

**And `is-bad` is asserted against the BARE tag**, never against a
hue: "it is not red" passes on a rule that dressed it any other colour
at all, and the claim is that the class does nothing. Proved by
putting both halves back — `words: ["Missed"]` on the behaviour, and
`is-bad` computing `color(srgb 1 0.791 0.791)` against a bare tag's
white on the dress — then restored by the inverse and hashed.

**What it costs is the void, and that is said rather than hidden.**
The rows lost a line, so the week's list now ends about 54% up the
screen where it ended at 45%. That is the next plate's problem and it
is worse for this one having shipped.

### And the row fell under the floor when the tag went

Taking the Missed tag off a block behind you took a LINE off the row
with it, and `row is-past` measured **39px** — under the 44 every press
target in this app holds to, on the most-pressed object on the screen
you open the app to. The suite caught it, and four other failures were
all downstream of the same pixel: a fourteen-block day stopped
overflowing the card, so there was nothing to scroll and nothing under
the fold for the fade to bite on, and the gutter's own press target
fell with the row.

**Said as a floor on the row rather than as padding.** A row's height
is CONTENT — one line, two, or three with a progress track under it —
and a padding big enough to hold the shortest to 44 is too much for
every other row on the card.

**A REMOVAL THAT TAKES A LINE OFF A ROW IS A REMOVAL THAT CAN TAKE IT
UNDER THE FLOOR**, and nothing about the change said so: it was a
string going empty in one branch of a ternary. The check that found it
is the one that walks every control on every view.

### The long-day fixture said fourteen because the row was taller

`heavy(14)` was chosen when a row behind you carried a tag and stood
about 55px. At 44 they no longer overflow the card at all — `max` came
back **0**, so a check about a day that scrolls had nothing to scroll.

**The BAR is untouched at `max > 100`.** What moved is how many blocks
it takes to get there, which is a fact about the row rather than about
the feature: the day card still scrolls and its foot still fades, and
both are still asserted at the same threshold. Twenty blocks measures
`max: 289`. The step went 60 to 45 with it, because twenty of the old
ones from 06:00 runs past midnight and this record is one day a row.

Worth writing down because *the test failed so I changed the test* is
usually the wrong move. It is the right one only when the claim and
its threshold both survive and the fixture was calibrated to something
that moved — which is exactly what a row height is.

### And `indexOf(max)` on white is 0, which is also red's lead

The `is-bad` check asserted the class's lead CHANNEL differed from
`--bad`'s. A bare tag is white, so every channel ties and
`indexOf(max)` returns 0; `--bad` is a pale red, which leads on 0 as
well. **The two coincided by arithmetic rather than by the rule being
back**, so the assertion failed on a correct build.

What belongs there is that `is-ok` differs from BARE — which proves
the measurement can tell a dressed class from an undressed one, and is
the vacuity guard the lead clause was pretending to be. Same shape as
every other lesson in this file about a check that is wrong about what
it is looking at rather than about the thing.

## Showing up, the way Apple would draw it

Asked what Apple would change about that screen, then asked to make
all of it. What came back was one finding rather than a list: **the
screen was a dashboard of tiles and Health is a stack of CARDS**, and
every other difference falls out of that. So the mosaic went — two
columns, one tall tile spanning two rows, one marked wide to fill the
odd cell — and with it the arithmetic that placed them.

**THE COST IS THE FOLD, AND IT IS THE POINT.** Two-up put the whole
day on one screen and it did: six tiles ended at 679px with the bar at
784, a hundred spare. What it could not do is carry a CHART. Seven
days across 150px is seven marks twenty pixels wide, which is why the
tile drew four points and not seven, and four points on a 38px area
was the slab below. The screen scrolls now, deliberately — Health's
does — and the trade is a fold against a chart you can read.

**THE PLACEMENT ARITHMETIC IS GONE, NOT LEFT COMPUTING A CLASS.** The
tall tile was spliced to the first ODD slot so it began the right-hand
column, and the last tile was marked `is-wide` because six items in a
grid where one spans two cells occupy seven and seven cannot pair.
One column has no cursor and no orphan. `is-wide` went entirely;
`is-tall` stays because it answers a question the layout did not ask
— which item you add to through the day — and the gauge, the stepper
and the room for it are all written against it.

### The area was a slab by ARITHMETIC, not by taste

This is the finding worth keeping and it is not about the drawing. The
chart normalised each day to the window's best and plotted it on a
**zero-based** axis, filled to the floor. A real steps week of 6,200
to 9,011 never puts a point below **.69**, so the line had 10 of 38
units to move in and the other **74% was constant fill** — a grey slab
with a slightly wavy top. Sleep is worse: 6.2 to 8.1 hours never
leaves the top fifth.

**ANY COUNT WHOSE RANGE IS SMALL NEXT TO ITS MAGNITUDE DRAWS ONE**,
which is most of what a person logs. It was never a width problem and
widening the tile would not have fixed it.

**FITTING THE AXIS IS THE TEMPTING FIX AND IT IS A LIE.** It buys 3.2x
the visible variation and puts the week's worst day flat on the floor
— 6,180 steps drawn as a day you did not walk. On a count you read
against nought, the base has to be nought.

**BARS SURVIVE THE ZERO BASE AN AREA CANNOT**, because you read them
against each OTHER by height rather than reading one line against a
fill: seven marks at 69%, 82% and 100% are plainly three different
days where one curve across the same three values is flat. Seven
rather than four, which is the window every other figure on the screen
already uses — `days on this week`, the strip beside a tick — so the
chart and the fraction above it are finally about the same seven days.

**ELEMENTS RATHER THAN AN SVG**, which is the week strip's own idiom
one tile over: a stretched `viewBox` turns a 1px corner radius into an
ellipse, and there is no `non-scaling-stroke` for `rx`.

**A FLOOR OF 2%**, so a day you logged something small is a mark
rather than nothing — the day-off dot's rule, that a thing which
happened is never drawn as a thing that did not. A day with NO reading
keeps the empty track, because nothing recorded is not nought.

**AND THE AREA SURVIVES FOR THE ONE PLACE IT IS HONEST.** A goal's
fourteen-day sparkline is a TREND on a number you are pushing up,
where the shape you read is the slope rather than a comparison between
days. `tests/names.js` is what said so out loud: deleting `scTyArea`
left `scMetPanel` calling a function that no longer existed — a
runtime `ReferenceError` on the one screen a goal's metric draws,
which `node --check` is perfectly happy with. Named in a tenth of a
second.

**THE AXIS NAMES THE TOP AND THE END.** Four dated ticks were what
said these were readings rather than a curve; separate bars say that
by being separate. What a bar chart cannot draw is what its tallest
mark is WORTH, so that is what the axis carries — `10,885 best` and
`Today`, which is Health's own answer.

**AND THE WELL LOST ITS GROUND.** A plot area needs an edge when the
plot is an AREA. Seven separate bars are already their own shape, so
the wash under them was a second rectangle saying nothing. The BOX
stays, and it was never about the look: an `<svg viewBox="0 0 100
38">` at `width: 100%` carries an intrinsic RATIO, so in flow its
height resolves to 38% of the tile, becomes the row's content height,
and the grid sizes every row to it. The marks are out of flow and the
box is what gives them a height.

**62px, BECAUSE A BAR HAS TO BE TALLER THAN IT IS WIDE.** Seven across
306px are about 38 each; at the 52 this started on they came out very
nearly square and read as blocks rather than as a chart — the eye
compares HEIGHTS and a square has none to compare.

### Colour says WHICH, and six tiles of one grey said nothing

Every glyph was `--spent`. Six tiles of one grey, and the only way to
tell a card apart was to read the word on it — which is the wall the
whole app's tag system exists to remove. The glyph and the name wear
the item's own hue now, and the bars wear it at 70%.

**TODAY IS THE INK.** It is the figure printed above the chart and the
one mark you are looking for; the other six are the hue, which is what
makes a card findable unread.

**IT IS THE ONE THING A COLOUR IS ALLOWED TO SAY HERE.** Not whether,
which is the rule this screen has kept since it was a strip of pips
and is why there is still no red anywhere on it.

**Both halves are asserted, because each passes on the other's bug**:
six DISTINCT hues, since "they are coloured" passes on six cards
sharing one; and the name matching the glyph, since a hue on the glyph
alone leaves a grey word beside a coloured mark and reads as the mark
belonging to something else.

### The gauge lies down

It was a 6px vertical track with `100% / 50% / 0%` stacked beside it at
their own heights, which on the real screen reads as a hairline with
three unattached captions. **And per cent is not the unit anybody
checks water in** — you do not ask what fraction of three litres you
have had, you ask how many litres.

Horizontal, so the marks sit UNDER the figures they name and the rail
can be thick enough to be a vessel. The divisions are drawn ON the
rail rather than captioned off it, which is what makes it a scale
rather than a bar with numbers nearby — one a whole unit, up to four,
past which they are closer together than the rail is thick.

**AND THE END OF THE RAIL IS `scTyAim` RAW.** Through `scTyNum` it
printed `3.0 L` directly under a line reading `of 3 L` — one figure
drawn twice in two formats on one card.

**Asserted as the FILL being a width**, because a rule that turned the
rail sideways and left the fill growing upward draws an empty rail on
a day you have drunk something.

### The circle went, which leaves one statement

The tile said it three times: `2 / 7`, a seven-mark strip with two lit,
and a filled circle in the corner. The strip is the only part that says
WHICH days and the fraction is the only part that can say two, so the
circle is the one that goes — it repeated the fraction on a card where
the fraction is already the largest thing.

**IT COST NO CONTROL**, and that is the half worth asserting: the mark
was `aria-hidden` with `pointer-events: none`, so the tile is exactly
the button it already was. Asserted as the node being ABSENT rather
than not drawn, because a rule that merely hid it leaves a span still
swallowing the press that lands on it.

### One ring, and three would be a costume

Activity's three work because Move, Exercise and Stand are three goals
in three different units with three targets. This screen asks ONE
question — how many of today's items you kept — so three would be the
idiom worn as decoration rather than used.

**AN UNMET DAY IS AN OPEN RING, NEVER A RED ONE**, which is the same
conclusion the week reached when the Missed tag lost its colour, and
it is the whole of why a ring is worth having here: it says how far
round you got without saying anything about you. The track is the flat
neutral and the arc is the ink.

**INSIDE the caption**, because that line is already the one control
that opens the week and a ring beside it would be two doors to one
room. `aria-hidden`, because the caption's own label already says `6
of 6 today`.

**ASSERTED AT TWO STATES, OR IT CANNOT FAIL.** On a day where
everything is kept the arc is a full circle, and a build that drew a
full circle unconditionally passes a single reading. Two fractions,
each matched against the caption's own figure, required to differ and
required to be neither nought nor whole.

**SEEDED, NOT CLICKED.** Pressing a tile is the obvious way to move
the figure and cannot be relied on: a Train tile that is OFF opens the
workout deck and a number opens the dial, so the tick lands only once
the sheet is committed and Escape leaves the count exactly where it
was. **A check whose two states can come back equal is a check that
reports a working build as broken.**

**AND THE TOKEN GOES THROUGH A PROBE**, never a string compare:
`--ink` is a hex and a computed `stroke` is an `rgb()`, so a digit
match reads one as nothing. This file has now met that three times —
a `color-mix` result, a `box-shadow` serialised as `color(srgb …)`,
and this.

### What was NOT done, and why

Three things Apple would plainly do were left, and each is a decision
rather than an omission.

**A COLLAPSING LARGE TITLE.** Health's `Summary` is 34px and shrinks
into the nav bar as you scroll. This app's head is shared by four
tabs and carries the day, the date and the clock; making it collapse
is a change to the app's chrome rather than to this screen, and it
would want its own round.

**THE TIMESTAMP ON A CARD.** Health prints `23:25` in the corner of
every reading, and **this record has no sample time** — `tickLog`
holds one total a day. Drawing an hour there would be inventing one.
It is a schema change, not a layout one.

**MOVING WATER'S STEPPER OFF THE CARD.** Health has no inline
controls; you tap through to add. Taking the arrows off would remove
the one thing that makes a running total addable in a press, which is
a feature removal wearing a design argument.

### The tile's strip and the calendar had to move together

`tests/schedule.js` failed the pass with three assertions, and all
three were the same rule being kept rather than broken.

**ONE MARK, TWO SIZES, ONE COLOUR.** The strip beside a tick and the
half-year it opens are the same claim at two scales. They were both
the accent while every glyph on the grid was one grey; with the tile
in the item's own hue the calendar had to follow, or opening Train's
record hands you a sheet drawn in a colour Train has never worn.
`scCalSvg` fills through `var(--tc, var(--red))` and `scOpenHistIn`
sets `--tc` on the panel, so anything else that draws a calendar is
untouched.

**AND THE STRIP WENT TO FULL STRENGTH**, which was a 78% wash for one
render: a wash is a different colour whatever it is mixed from, and
the two sizes are the same mark or they are not.

**THE CHECK COUNTED BY THE LITERAL `var(--red)`** and came back
`lit: 0` on a calendar drawing seventy-eight of them — a zero shaped
exactly like a pass on the two counts under it, which are
DIFFERENCES. It reads "not the neutral" now, and `lit > 0` is
asserted beside them.

**A THIRD STATEMENT WENT WITH THE CIRCLE.** The rule was written as
one mark at THREE sizes; the third was the tile's own check, which
went when the fraction beside it made it a third drawing of one
figure. The rule is shorter rather than weaker.

### Four breaks in one run, and each fired its own assertion

- `scTyBars` writing `100%` on every bar → *a number draws seven
  bars* fails on `new Set(bars).size > 1`, reading
  `[100,100,100,100,100,100,100]`.
- the arc's `stroke-dashoffset` pinned to `0` → *its arc is the
  fraction the line beside it prints* fails at `arc: 1, frac: 0.17`,
  which is the build a single reading cannot catch.
- the gauge's fill written as a `height` → *its gauge lies down in
  litres* fails, and takes the stepper's own *the gauge fills with
  it* with it, correctly.
- `.ty-card .ic` back to `var(--spent)` → *every glyph wears its
  item's own colour* fails with six readings of `rgb(140, 140, 148)`.

Restored by the script's own inverse and hashed back to the
known-good sha1.

## The month fills the screen

Asked for the calendar's own Apple pass. Measured at 390x844 before
anything moved, and one number is the whole finding: **the grid ended
at 436 with the bar's pill at 767, so THREE HUNDRED AND FORTY-EIGHT
pixels of a screen whose only job is a month were empty.** A cell was
54px, which holds two pills and hides up to five behind a `+n`.

**THE ROOM WAS ALREADY BEING USED FOR EXACTLY THIS, once a day was
pressed.** The day sheet comes up over the bottom half and the grid
sits above it — which is the reference's own month-above / day-below
layout, arriving by accident and only while a modal is open. The rest
of the time it was a third of a screen of calendar over two thirds of
nothing.

`1fr` rows take it back. A row is **120px** where it was 54, a cell
holds seven pills rather than two, and on a real month the `+n` is not
drawn at all.

**BOTH DIRECTIONS ARE ASSERTED**, because *as large as possible*
quietly becomes *one pixel into the tab bar* — the deck's own lesson,
in the one place left on this app that is a grid. The grid has to
reach the pane's own foot AND leave the painted pill alone, and
neither half catches the other.

**AND THE PANE'S 40px OF SCROLL ROOM GOES WITH IT.** That is a reading
decision about a LIST whose last line would otherwise stop dead on the
edge; a grid that fills its box has no last line to protect, and the
poster already ends nineteen pixels clear of the pill.

**WHAT IT COSTS IS THE WORKOUTS STOP, and that is paid rather than
solved.** One session a day in a 120px cell is a month that is mostly
air. The alternative is rows sized to content, and it is refused for
the reason a calendar is a calendar: **the two stops have to draw the
same grid, or pressing Workouts re-lays the month and the 9th moves.**
A cell you find by counting across and down cannot change size with
how busy the week was.

### What fits is MEASURED, never predicted

It was `pills.slice(0, 2)` with a `+n` off the same figure — two
predictions of one number, in a constant written where it cannot see
the row height, the type scale, or whether the month runs to five
weeks or six. With the grid filling the pane there is no single figure
that is right.

So the cap is not predicted at all: every pill is built, the stack is
given the room, and `scCalFit` takes back whatever did not fit and
builds the count **from what it actually removed**. A cap and a count
that each predicted a figure would eventually disagree; these cannot.

**TAKEN OUT RATHER THAN HIDDEN.** `[hidden]` works on a pill only
because nothing declares a `display` for one, and that is the
attribute this app has had break on it eight times. A pill that is not
in the document cannot be drawn by a rule added later.

**AND A PILL KEEPS ITS OWN HEIGHT, which is what made the first cut
do nothing at all.** A flex item shrinks by default, so a cell with
fourteen blocks on it squashed all fourteen to **five pixels each**
rather than overflowing: every one present, none past the foot,
`scCalFit` with nothing to take back, and not one of them readable.
**Invisible to any check that counts pills rather than measuring
one** — so the check holds a drawn pill to a real height beside the
arithmetic. `flex: 0 0 auto`, scoped to the STACK: the same pill wraps
in a row in the List, where shrinking is what lets a long name
ellipsise instead of running out of the line.

### Two measurement bugs, and both were the fit reading a stale box

**`1fr` IS `minmax(auto, 1fr)`, so the row grew to hold the pills the
fit was about to remove.** Twelve unshrinkable pills inflated the row,
the stack was measured against that inflated box, seven were kept —
and the row collapsed back to its share the moment the other five
went, leaving the seventh **1.4px past a foot it had just been
measured as clearing**. `minmax(0, 1fr)` makes the row the pane's
share and nothing else, so the room a stack reports is the room it
keeps.

**AND `offsetTop` ROUNDS WHERE THE CHECK DOES NOT.** The fit read
offsets and the check reads composited boxes, so a pill whose true
foot was four tenths of a pixel past measured as fitting. The fit
reads rects now: **a fit and the check on it have to measure in the
same units or they disagree by the rounding alone.**

**AND THE HEAD IS WRITTEN BEFORE THE GRID — `scDeckFit`'s own lesson,
in a second place.** `scDate` puts the figure under the title, which
is a register the head does not have until it does. On the FIRST paint
of this screen the grid was measured against a head about to grow and
a pane about to lose eighteen pixels, so the fit kept one pill more
than the row could hold. A repaint with the head already there cut it
correctly, which is the whole tell: **the fit was right and the
geometry was a frame early.**

### The month is a whole rectangle

The days before the 1st were drawn as ruled cells and the days after
the last were not drawn at all, so the grid ended ragged — four empty
columns beside the 30th with no rules on them. That is invisible on a
54px row and is the loudest thing on the sheet at 120: **a table
missing the right-hand end of its last row reads as a drawing that
failed rather than as a month that ended.**

Asserted as the arithmetic rather than as a count — every row is seven
cells at one top — because a figure typed into a check is a second
copy of a number.

### Today is the app's own filled mark, and that reverses a rule

It was weight alone, under a note reading *"not a second mark: a ring
round the date is already the mark and a concentric one is two marks
answering different questions in one drawing."* **That argument was
correct and its subject is gone** — the ring went with the treatment
this grid replaced, so there is no first mark for a second one to be
concentric with, and today was one bold number in a corner against
seven coloured pills.

The ink with the paper on it, which is the filled state every other
two-state control in this app already wears — the head's Edit tile, a
picked chip. Nothing invented and no colour: a hue here would say
WHICH, and which day it is, is not that question.

**Asserted against the other dates in the same breath**, because *it
has a background* passes on a build that gave one to all thirty.

### Four breaks, each firing its own assertion

- `grid-auto-rows: 52px` → *the grid fills the pane* reads
  `slack: 342, cellH: 52` — the hole, back to the pixel.
- the trailing pads removed → *a whole rectangle* reads
  `total: 31, lastTops: 2`.
- `.cl-ps .cl-p` back to `flex: 0 1 auto` → *never squashed* reads
  `minH: 2`, which is a two-pixel pill on a build every other check
  passes.
- today back to weight alone → *the ink with the paper on it* reads
  `bg: rgba(0, 0, 0, 0)`.

Restored by the script's own inverse and hashed back to the known-good
sha1.

### And two stale figures in the suite, both of them counts

`pads === 1` and `kept10.more === '+1'` were correct for a 54px cell
and are facts about the cap rather than about the feature. The first
became the arithmetic; the second became *a day that fits draws every
pill, with no count at all*, with the cutting asserted on a day no
cell can hold — a Saturday of twelve blocks added to the fixture,
because **a fixture that always fits cannot tell a fit that works from
one that never runs.**

## The editor is a grouped list

Picked off a whole-app critique as the one thing to change, and it is
the one finding there that was about STRUCTURE rather than about a
colour or a count. The block editor was **eight tracked uppercase
labels, each on its own line above its own full-width control** —
measured on the seeded week at 390x844, **1,023px of form in a 743px
sheet**, where the only thing telling one control from the next was
which caps word was shouting above it, and no value could be scanned
at all. Nothing was visibly broken, because the sticky foot fixed that
a pass earlier: what it cost was that the form never fitted the sheet
it was in.

It is groups of rows now: label left, value right, one surface with
the rows ruled inside it. **609px in a 684px sheet**, ten rows, eight
caps labels down to one. On a Train block, which carries a row the
others do not, **1,106px to 653**.

**LABEL AND VALUE ON ONE LINE IS THE WHOLE OF IT.** Everything else
here falls out of that — the caps label goes because the row says what
it is, the box goes because the group is the surface, and the value
becomes scannable because there is a column for it to be in. Asserted
as BOXES rather than as source order, because a rule that stacked them
visually would pass any check on the DOM.

**A CAPS LABEL ABOVE A GROUP STAYS; ONE ABOVE A FIELD DOES NOT.**
That is the precise cut, and it is why `.label` is still in this
sheet exactly once. *This day* names a GROUP — everything above it
edits the block for every week there will ever be and everything
inside it is about one date, which is a distinction no row's own
left-hand label can make. *What*, *Day*, *Starts at*, *How long*,
*Where*, *During it*, *About* and *Trained* all named one control
each, and a row can say that itself in the space it already has.

**ONE RIGHT EDGE, BY CONSTRUCTION RATHER THAN BY ARITHMETIC.** The
chevron is out of the flow and every row reserves its gutter, so a row
that has one and a row that does not end their value in the same
place. Written the obvious way — a padding on one kind of row, a
chevron plus a gap on the other — they came out **18px apart**, which
is a right-hand column that is not one, and it is two numbers that
have to agree for ever. There is nothing left to drift.

**EVERY ROW IS THE SAME BOX AND THE RULE IS WRITTEN ONCE.** A value
row is a `<div>`, a disclosure is a `<button>` and a push is a
`<button>`, and all three take `.gl-r` — the moment they are three
rules they come out a pixel apart across and three down, which is what
the old day card's two faces already taught this file. Measured: ten
rows, every one of them 44.

**THE WHOLE ROW IS AT THE 16px FIELD FLOOR, and that is a claim rather
than a stray.** Anything smaller zooms the page on focus in iOS, so a
row carrying an input has to be 16 — and a label at 15 beside a value
at 16 is a one-pixel mismatch on every line of a form whose whole
point is that the pair reads as one row. **A grouped-list row is a
field row.** It is the named exception extended honestly rather than a
seventh step on the type scale.

### The two widest controls are put away, and the row says what they are set to

Which is the only reason a control can be hidden and the screen still
read. **Width decides which, never how often you change them**: seven
day chips and a dial with four marks under it cannot be a right-hand
column at 390px; a name, a clock and a room can.

**THE CHEVRON POINTS DOWN AND TURNS 180°**, which is this repo's own
rule for a folding panel — 90° lays it on its side. A RIGHT chevron
would be a lie: it says the row pushes to another screen, and these
open underneath. The one row that genuinely does push — *Trained*,
into the workout picker — is the one that gets a right chevron, and
that is the difference being drawn rather than a second icon for the
same job.

**AND THE SUMMARY IS WRITTEN BACK ON EVERY PRESS.** A row that only
tells the truth until you touch the thing under it is worse than one
that says nothing. The chips write the day back, `paintKids` writes
the list back on every repaint rather than from the two presses that
change it, and the length bar's own `say` writes the figure.

**`say` IS WHAT STOPS THE BAR DRAWING A SECOND COPY OF ITS FIGURE.**
`scLenBar` built a 22px readout, which inside a disclosure is the
number the row above it has just printed, at four times the size.
Hiding it with a rule would leave a dead element the function still
builds, so passing a `say` skips it instead: a caller that wants the
figure somewhere else says so and gets it there. The number dial,
which passes none, still draws one — asserted as both halves, because
a check on the editor alone passes on a build that took the readout
off every sheet in the app.

### Delete is not a peer of Save

It sat in a red outline at the same weight as Save, side by side at
the foot: the one press on this form you cannot undo, drawn as the
other half of a pair and sitting where a thumb lands on the way to
filing an edit. It is **a row at the END of the list** now — plain red
type on its own surface, past everything the form is actually for.

**Cancel stays a button**, because it is not destructive and it is the
other half of a genuine pair: on a NEW block there is nothing to go
back to and the scrim is the only other way out. On an edit there is
nothing to cancel — Escape and the scrim both leave it alone — so Save
has the row to itself.

**Three halves, because each passes on the others' bug**: it is not in
the row Save is in, it is BELOW Save in layout, and it is still
findable as the last thing on the last group.

**AND `.glist .gl-del`, NOT `.gl-del` — the sixth time in this file.**
The row rule that gives every row its box also sets `color:
var(--ink)` at two classes, so a one-class rule after it loses however
it is written. Delete shipped one render as white type that read as a
second Save, and a screenshot caught it where the cascade did not.

### A toggle in a group is a row, and it KEEPS its fill

`.mark` keeps its class — every check that reads *Done today* still
finds it, and its tick, its `aria-pressed` and its behaviour are
untouched. What it loses is its own BOX.

**What it does NOT lose is the fill, and that was decided rather than
skipped.** An inverted row inside a grouped list is a slab, and the
first cut took it off on exactly that argument. It is back because
this app's own line is that *every filled control is white* and *Done
today* is one of the five it names by name: dropping it would be
reversing a written, measured decision for a look, which is not an
argument. It has to be said again in a scoped rule only because
`.glist .gl-r` sets `background: none` at the same specificity and
later in the file.

**AND TRAINED JOINED THE GROUP.** It was a seventh caps label over a
lone button directly under a grouped list, which is the stack of boxes
seen from the side — and it is the same kind of fact as the two above
it, filed against the same date through the same window. The rule its
own label was written to keep still holds and is why the heading says
*This day*: Off must not sit under a heading reading TRAINED, and
under this one it does not.

### The value column was `--spent`, and that is the fourth time

A value slot is 16px body type, so it is held to 4.5:1 — and `--spent`
over a card measures **4.30:1 on the LIGHT face** against 5.21 on the
dark. Under the bar, shipped for one render, and passed every check
written about it because the only one that looked was reading the
other face. `--dim` measures **8.42:1 and 6.61:1**.

The chevron keeps `--spent` and is held to **3**, because what it
carries is which rows open where the value beside it carries the fact
— and it being quieter than the value is the order the two are read
in. 5.21 and 4.30.

**The ground is the group's MOST COMMON pixel**, never a sample at an
offset: a fixed offset lands on a label, a hairline or the row above
it, and this repo has reported four correct builds broken for exactly
that.

### And the vacuity guard inverted, which IS the outcome

*Save is on screen* passes on any sheet short enough not to scroll, so
the claim was only worth making about an editor that DID scroll —
`wholeDay.some(r => r.over > 0)` was the guard, and it was written for
the build where Save ended a hundred and seventy-two pixels under the
phone, which is the report the sticky foot answered.

The form fits now, so that guard can never be met again. The honest
replacement is the stronger claim — **Save is on screen because there
is no longer anything to scroll past** — with the sticky foot left
behind it as what catches a block carrying eight sub-items and three
note tags on a shorter phone. Both are asserted together: the sheet
fits AND Save is inside it, on every row of the day.

### And the Delete check passed on the build it exists to reject

The bite proof is what found it, four breaks in one run: three fired
exactly the assertion they were aimed at and `.gl-del` fired nothing.
**The check read SAVE's own colour and asked Delete to differ from
it** — and Save is the white-filled control, so its TEXT is `--paper`.
White Delete differs from black just as happily as red does. It was
measuring a pair that can never be equal.

It asks the two questions that were meant: Delete IS `--bad`, and it
is NOT the ink every other row on the sheet takes. Both halves,
because *it is red* passes on a page whose ink went red and *it is not
the ink* passes on any colour at all. Measured: shipped it reads
`rgb(255, 122, 122)` against a row's `rgb(255, 255, 255)`; with the
rule back to one class it reads `rgb(255, 255, 255)` and both halves
go false.

**And the colour is resolved through an element the browser has
actually styled**, never off the token's own text: a computed colour
comes back `rgb()` and a token is a hex, and a digit match on the two
has reported three correct builds broken in this file.

**The object carried `bad` twice on the way there** — the colour and a
count of `.btn.bad` — and an object literal keeps the second. That is
this repo's oldest bug in the smallest possible space, caught by
reading the diff rather than by a run.

### Three checks had their subject moved under them

**THE DAY CHIPS HAD TO BE OPENED TO BE MEASURED.** The 44px sweep
filters on `h > 0`, and a chip behind a shut disclosure reports zero —
so it would have reported clean without ever having looked at seven
controls. **A zero shaped exactly like a pass**, which is the shape
this file has now recorded five times. `openGl` presses the row first
and throws on a label it cannot find, because a selector matching
nothing filters to an empty list and an empty list passes `every`.

**AND THE TOGGLE WAS MEASURED AGAINST `.sheet .field`.** That was the
right comparison while the form was a stack of full-width boxes and
the toggle was one more of them. It is measured against a ROW now, in
another group — a row in its own would match a build where that whole
group came out the wrong size.

**AND THE DAY-CHIP PRESS IS PUT BACK.** A check that changes the state
of the app is a check that breaks the next one, and the fifth time is
still worth the two lines. The ORIGINAL chip is pressed to restore it
rather than the new one: on an existing block the picker is
single-select, so pressing the same chip twice turns the day OFF
rather than putting it back.

## What feeds Train is the keyword table, not a list of names

Reported from the phone: **pressing Train on Showing up just ticked it
instead of asking what you trained** — while the same block's own row
in the week opened the picker the whole time.

**`from: ['Train']` WAS THE SECOND LIST OF WORDS THIS FILE SAYS NOT TO
KEEP.** `scIsTrain` asks the keyword table and `scBlocksFor` matched a
literal name, so the two disagreed about what training is. The comment
sitting on `scIsTrain` already said it — *what counts as training is
the keyword table's answer, not a second list kept in step with it by
hand* — and `from` was that second list, three thousand lines away.

**IT WAS NEVER JUST THE DOOR.** `scBlocksFor` is the one place that
decides which blocks feed a tally item, so a gym block called anything
but "Train" also did not go green when you ticked Train, and the day
did not count as one Train was on — which is the strip's own *a day the
thing was never on is not a day you missed it*, arriving at the wrong
answer from the other side.

**THE ROW WORKED BECAUSE IT NEVER WENT THROUGH `from`.** It asks
`scIsTrain(it)` about the block it is already holding. That is why
exactly one of the two doors worked, and it is the whole shape of the
report.

**A NAME, OR THE GLYPH THAT NAME RESOLVES TO.** `from` is still a list
of names; what changed is that a block also feeds the item when the
table sends its name to the same glyph. So gym, lift and workout all
feed Train, and adding a word to the table adds it here the same day —
which is the point of there being one table.

**`block` IS THE TABLE'S I-DO-NOT-KNOW, and it has to be excluded.** A
`from` name the table cannot place would otherwise match every
unrecognised block on the day, which is a widening that looks
identical to the fix from the door that was broken. Asserted with two
decoys: one the table places somewhere else, and one it cannot place
at all.

**AND THE REACH IS NARROWER THAN IT SOUNDS, which was measured rather
than assumed.** Planting twenty names and reading the glyph the app
itself assigns: `train` catches **Train, Gym and Workout** and nothing
else. `Run`, `Swim`, `Cycle`, `Stretch` and `Yoga` all have glyphs of
their own, so none of them feeds Train — and none of their rows opens
the picker either, because the row asks the same question. The two
doors agree, which is the whole of what was wrong.

**Mind gained exactly one word**: `Book`, which the table sends to
`read`. That is the same correction one item over rather than a side
effect to regret.

**TWO WORDS THE TABLE PLACES BADLY, raised rather than quietly
changed.** `Lift` resolves to `drive` — a lift as in a ride — and
`Hyrox` resolves to nothing at all, though the comment on `scIsTrain`
uses hyrox as its own example of a word that should reach the deck.
Both are the Train/railway decision again: *a word that means two
things has to be DECIDED, and the decision belongs in the open where
a test can hold it.* Neither is changed here, because neither was
what was reported and both are somebody's call rather than mine.

### And the check for it could not fail, twice over

**`.wb-t` SURVIVES ESCAPE.** The sheet is put away with the `hidden`
attribute and its DOM stays, so a bare `querySelector('.wb-t')` reads
the sheet the PREVIOUS press opened. Every picker read here is scoped
to `.sheet:not([hidden])` now. That is the ninth time this app's
`hidden` has been the thing that made something look right.

**AND THE ROW HALF WAS MEASURING A DOOR IT HAD ALREADY SHUT.**
Pressing the tile ticks Train, which greens the gym block — so a row
press in the same page UNticks it rather than asking, and the door
reads as broken on a build where it works. It passed only because of
the stale sheet above: two faults cancelling, which is the worst way
for a check to be green. The row has its own context now.

**THE BREAK THAT PROVED THE GUARD WAS INERT.** Loosening the `block`
exclusion changes nothing today, because every name in a `from` list
is placeable — the guard is defensive for the next one added, and a
break on it cannot bite. The over-wide break is a genuinely over-wide
MATCH instead, and Coffee goes green with it. Said out loud rather
than left looking proven.

### And the name was never the whole of it

Reported again after the table was widened: pressing Train on Showing
up still only ticked. The door had a SECOND gate, and it was the one
written up here as *not fixed, and the design rather than the bug* —
it asked only when **exactly one** block fed the item, so a day with
none ticked in silence and so did a day with two.

**A SILENT TICK IS WORSE THAN A REFUSAL**, which is why both read from
outside as the picker being broken rather than as a limitation: the
tile comes back marked done, so the app has recorded the one thing it
could not ask about.

**THE RECORD STAYS PER BLOCK.** Two sessions in a day are two things
and the Workouts panel counts them apart, so moving Train to per-date
the way Mind went would throw that away. What changed is that the tile
RESOLVES which block instead of refusing when the answer is not
obvious — the first with no session on it yet, because the tick has
just marked them all done and the one you mean is the one you have not
answered for. The sheet already named the block, so the choice is
visible rather than assumed, and a row is still how you correct any
other one.

**A DAY WITH NO TRAINING BLOCK FILES AGAINST THE DATE.** Nothing that
reads `trainLog` resolves an id back to a block — `scWorkAll` walks
the keys — so a reserved key is a session with no row to sit on rather
than a second shape to defend against at every read. `~day`, because
`~` can never begin a block id: `scId` mints `c` and base36.

**AND THE GYM'S OWN VOCABULARY WAS NOT IN THE TABLE.** Measured over
the names people actually give a gym block, **thirteen of forty-two**
reached `train`. Nine of the misses are **this app's own workout
names** — push, pull, legs, chest, back, shoulders, arms, abs, core —
so a block called "Legs" drew the blank glyph AND fed nothing, which is
the picker refusing to open on the one screen named after it. Thirty-
eight of thirty-eight reach it now, with twenty-two ordinary words
asserted NOT to.

**THE AMBIGUOUS ONES ARE DECIDED IN THE OPEN**, which is *Train is the
gym, not the railway* arriving a second time. `back`, `push`, `pull`
and `core` each mean something ordinary in a week — back from a trip,
push a release, a pull request, core hours — so they are claimed only
in their day forms. `lift` goes the other way and moves OFF `drive`: a
lift is still reached by commute, car and taxi, and in a training app
the weight wins.

**AND `session` WAS CLAIMED HERE AND SHOULD NOT HAVE BEEN.** It sat in
the `train` row, which is checked before `trading` — so **"Trading
session" resolved to `train`**, drew a dumbbell, and fed the Train
tile. That is a phantom second block on the one week this author
actually keeps, which is the two-block gate closing in silence: the
report could have been the table feeding the item something that was
never a session at all. It is too generic to claim, and the compound
forms are already covered by `gym` and `training`.

**FOUR CASES, AND EACH PASSES ON ANOTHER'S BUG**: none, one, two, and
the untick. A build that asks only when it can name a block fails the
first; one that files everything against the date fails the third; one
that never clears fails the fourth.

**`dow` WAS A DEAD PARAMETER** on `scTrainAsk`, through all three of
its callers — the sheet reads `item.id`, `item.n` and `day` and
nothing else. It went with the gate, because a parameter that must be
passed and ignored is the next person's wrong turn.

### And the bite proof broke itself twice, on two lessons already here

Both are written down in this file already, and both bit anyway, which
is the only reason they are worth a second entry.

**AN EMPTY STRING IS NOT AN ANCHOR — and the break that needed one was
a REMOVAL.** The `noclear` break deletes a line, so its replacement was
`''`, so the INVERSE searched for `''` and matched **686,400 times**.
The assertion refused, nothing was written, and the file was left with
the break still in it: `scTrainSet(day, TRAIN_DAY, '')` gone from the
untick path, on a tree the commit hook was meanwhile asking to push.
Recovered with `git checkout HEAD -- schedule/app.js` and hashed back.
A removal's inverse is an INSERTION, so the break writes a placeholder
comment rather than nothing, and `swap` now refuses either side shorter
than twenty characters.

**AND A CHECK THAT CRASHES IS NOT A CHECK THAT FAILS.** The helper that
files a session threw when no picker opened, so `onegate` — whose whole
point is that the picker does not open — took the FILE down at that
line and reported **no summary**, the greenest-looking failure there
is. The two assertions under it never ran, so one break proved one
claim where it should have proved three. Every step returns now.

**WHICH MEANS THE FIRST PROOF PROVED LESS THAN IT LOOKED.** It printed
two red lines and read as a break biting cleanly; what it actually did
was die three assertions in. **A break that kills the file is
indistinguishable from a break that works, in the output** — so the
runner's own tell is the one to read: no summary means no count, and no
count means the assertions after the crash are unmeasured rather than
passing.

## The day you began

Asked for as one thing in one line — a **begin journey**, a **reset**,
and a **glow on that day in the calendar so you can clearly see when
you started**.

**EVERY OTHER DATE IN THIS APP IS DERIVED.** The calendar starts at the
first thing you ever logged, a streak counts back from today, a month
is a month. None of that can say when you DECIDED — a first entry is
where you happened to open the app, not where you started — and the day
you decided is the one you go looking for.

**ONE ISO DATE AND NOTHING ELSE.** `sched.start.v1`. A start with a note
on it, or a list of them, is a journal, and this app has one of those
two tabs over. What it is for is a single mark on a single square, so a
single string is the whole of it.

**DAY ONE IS THE DAY YOU PRESSED IT**, not the day after. Nobody counts
the morning they started as day nought, and an off-by-one is the figure
the whole feature is about. Asserted through the CONTROL rather than by
reading the key, because the key being right under a row saying *Day 0*
is the bug.

**A DATE AHEAD OF TODAY READS AS UNSET**, and it is the repair worth
writing down. A junk string is the ordinary damaged case; a FUTURE date
is the one nobody writes on purpose and the one that breaks quietly —
the grid calls a day still ahead quiet, so the mark lands on a square
drawn as nothing, under a Settings row counting backwards into *Day -3*.

**AND IT IS NOT WRITTEN BACK, which reverses the lesson this app has
learned four times.** The thing making a date look wrong here may be
the CLOCK rather than the record: a device an hour behind, or a
timezone crossed, puts a real start date briefly in the future, and
clearing it then is the one thing you cannot undo — where reading it
as unset for an hour costs a mark on a square. The other four repairs
were shapes that could only be damage. **A date has a second way of
being wrong**, and that is the whole of the difference. Nothing
diverges for it either, because the setter overwrites the key outright
rather than merging into it.

**ONE ROW IN TWO STATES, AND THE OFFER STOPS.** *Begin the journey*
until you have, then *Day 11 · Began Monday 14 Sep*. A begin control
still on the screen after you have begun is a task you can never
finish, which is the profile sheet's own rule. Both states are read off
one sheet re-opened, because "the row changed" passes on a build that
drew both.

### Starting again clears the record, not the week

What a reset MEANS is the thing this had to decide, and the split is
the one the app already draws everywhere else: the RECORD is what
happened and the WEEK is the shape you built. Clearing the shape too
hands you day one with nothing to do on it, which is the opposite of
beginning.

So the ticks, the blocks you kept, the sub-items, the days off, the
sessions and what you read all go; the schedule, your habits, your
notes and your pictures stay. **Both halves are asserted**, because
each passes on the other's bug — a reset that clears everything passes
*the ticks are gone* and one that clears nothing passes *the week is
still there* — and the keys are read off the STORE rather than off the
screen, which is how all four of this app's in-memory repairs were
found.

**NOT THROUGH `scMark`.** That snapshots `state`, and none of these
keys is in it, so an Undo toast beside this would offer to put back the
one thing that had not gone.

**IT SAYS WHAT GOES AND WHAT STAYS.** This is the one delete in the app
with no bin behind it and nothing else to rebuild it from, which is
exactly the case this file's rule about a new `.hint` still gives a
sentence to. It names both halves because the half that STAYS is the
surprising one, and finding that out afterwards is not a way to find
out.

**And it stamps day one again**, which is what makes it a start rather
than an erase.

**AND A FIX WENT IN FOR A BUG THAT DOES NOT EXIST.** Settings opens
from any tab, so the reset can be pressed while Today is up, and
Today's tiles are drawn from the same `tickLog` it empties —
reasoning which says the handler must repaint the tally, and which is
wrong. `scRender` ends in `scLive`, and `scLive` repaints whichever
half of Today is up before it returns. The line was written, it was
correct, and it did nothing.

**WHAT FOUND IT WAS THE BREAK FAILING TO BREAK ANYTHING.** Removing
the line left the caption moving exactly as before — so the check
written for it passed on the build it was supposed to reject, which
is the shape this file calls *a check that cannot fail*. The line is
gone and the comment in its place says why, so the next person
reasoning the same way stops before writing it again.

**The check stayed, because the CLAIM is real** — after a reset the
screen you are standing on shows the new record — and the break that
inverts it is removing `scRender` from the handler rather than the
line that never mattered. **Measured with Today ALREADY up**, since
switching to it afterwards repaints either way. And the fixture had
to be given ticks on today for any of it to mean anything: a day with
nothing on it reads the same figure both sides of a reset.

### The mark is gold, and gold says WHICH

Asked for in two words after the neutral version shipped, and shown
before it was shipped: four treatments rendered over the real month at
390x844 and read at 1:1.

**A MEDAL ON AN ORDINARY DAY, A RING ON THE DAY IT IS ALSO TODAY.** A
filled gold date is the strongest mark here and the one that reads as
DAY ONE unread — and on the single day the start is also today it EATS
today's own pill, which breaks the rule the drawing rests on: today is
a FILL, which says which square, and this is a LIGHT, which says what
the square is. Two fills would be one control answering two questions.
So the fill is the medal every ordinary day and steps back to a ring
and a bloom on that one.

**`.is-start.is-now` IS (0,3,1) AGAINST `.is-now`'s (0,2,1)**, so it
wins the shadow on its own specificity and today keeps the ground.
Unlike the ink version, this pair does not depend on source order —
which is one fewer thing for somebody to break by moving a rule.

**WHAT WAS DRAWN AND DROPPED.** A gold ring with an ink numeral, which
is correct everywhere and says nothing about being first on an ordinary
day; a plain gold fill, which is the medal and eats today's mark; and
gold EVERYTHING — ring, bloom and numeral — where the numeral loses its
edge against the ring and the two blur into one gold blob, measured at
**1.95:1** on the overlap day.

**GOLD IS ALLOWED BECAUSE IT SAYS WHICH.** The chrome went neutral
because one accent carrying eight meanings said none of them; day one
is one square out of a year, and no other square is it. The precedent
is in this file already, from a feature since removed: *a crown in
somebody's chosen violet says which PERSON, which the name beside it
already says. Gold says which PLACE.*

**AND `--gold` WAS ALREADY THERE, DEAD.** It dressed that crown and
outlived it as a token nothing read — the dead rule this file keeps
removing, one language over. Giving it a reader again beats adding a
second gold: this app has one gold and it means first.

**BOTH VALUES MOVED WITH THE READER.** `#FFC83D` is a yellow at this
size, and the light face was `#8A6100`, which puts `--paper` on it at
**5.18:1** — a rounding error above the 5.15 floor rather than a
margin, which is the mistake this file has recorded three times. It is
`#E3B341` and `#8A5D00`, measured **10.04:1** and **5.38:1**.

**A PALE GOLD FAILS THE OTHER WAY**, and that is why the light one is
nearly a bronze: `#F2C94C` gives the numeral 12:1 and leaves the fill
itself at **1.50:1** against the page — a faint yellow blob rather
than a mark.

**AND THE LIGHT FACE IS MEASURED NOW, WHICH REVERSES THE NOTE BELOW.**
The bloom needed no light-face check because it was ONE declaration in
`var(--ink)`, and the note under it says so. A fill is not that: it is
a PAIR of literals, which is the exact case this app has been bitten by
three times — and here the light half is the WEAK one rather than the
strong one, at 5.4:1 against 10:1. The reasoning did not change; its
subject did.

**THE PALETTE IS WRITTEN DOWN TWICE AND THE SECOND COPY IS IN
`app.js`.** The token was changed in `app.css`, the fingerprint was
refreshed, and the page still drew `#FFC83D` — because `scPaint` writes
its own copy onto the root and outranks the stylesheet. It reads as a
caching bug for as long as it takes to grep. The suite already holds
the two copies token for token, which is the only reason that is a
footnote.

**AND IT CAUGHT ITSELF AGAIN AN HOUR LATER.** The break written to
prove the light-face ratio bites changed `--gold` in the STYLESHEET
and reported `STILL PASSES` — the page went on drawing `#8A5D00`,
because the copy in `app.js` is the one that wins. The break is aimed
there now. **A break that cannot reach the value it is breaking is a
break that proves the check does not bite**, and it is the same hazard
twice in one change: once as a bug and once as a bad proof.

**Two of the four breaks overlap the same three lines**, so run
separately or the second refuses and the verdicts of the ones after it
are read off a file broken by the first. Measured that way the first
pass reported `litegold FAILS` against a fill that was simply absent.

### The glow hangs off the date, not the cell

**NINE TREATMENTS WERE RENDERED OVER THE REAL MONTH** at 390x844 and
read at 1:1 — a pip, a ring round the cell, a wash, a lit left edge, a
lit top edge, a frame, a corner halo and two strengths of cast. The
finding is that **the date's corner is the one part of a cell that
pills never cover**: on a real month a cell holds up to seven of them,
so every treatment that lights the CELL is a smudge behind the words.

**A BARE `<i>` IS `align-self: stretch`.** So the obvious cast — a
box-shadow on the numeral — blooms along the whole top of the cell
rather than round the number, which on the light face is a white bar
with a grey edge. It takes today's own pill geometry first.

**AND THE RING IS WHAT STOPS IT READING AS A PILL.** A non-inset
box-shadow paints outside the border box, so a bloom on its own leaves
the cell's ground showing through the middle — on the light face that
hole reads as a white pill, a mark this calendar does not have. A
hairline ring defines the edge, and ring-against-fill is the two-state
idiom this app already uses everywhere else.

**MEASURED ON COMPOSITED PIXELS, AND THE DARK FACE IS THE WEAK HALF.**
A white bloom on a near-black ground moves the region's mean luminance
about a third as much as a dark bloom on white: **.076 dark against
.186 light**, where this file's own floor for *a day you cannot see you
missed* is **.009**. Held against the neighbour in its OWN ROW, because
a ground sampled a row above lands on another cell — which is the
mistake the Pattern axis and the almanac's own check each made once.

**AND THE DARK FACE IS THE ONE THE SUITE HOLDS, WHICH IS A DECISION
RATHER THAN AN OMISSION.** This file's own rule is that the face
nobody develops on is the one that breaks — and every time that has
bitten here, the cause was a SECOND VALUE: eight swatches written once
for two faces, nine workout hexes that needed light-face twins, a tag
solved against one ground. There is no second value in this mark. It
is one declaration in `var(--ink)`, so the two faces cannot disagree
about anything except which way the bloom runs, and the dark face is
the weaker of the two by measurement — hold it and the light one is
held with room to spare. The light figure above is a probe rather than
a check, and that is said out loud rather than left to look measured.

**`.cl-c` IS `overflow: hidden`, SO THE BLOOM IS CUT AT THE CELL'S
EDGES.** Judged at 1:1, which is the size it is drawn: the clip is a
hard edge only under magnification, and both ways out are worse —
`overflow: visible` lets that cell's pills run over the day beside it,
which is the shut card's own bug, and insetting the date 5px takes it
out of the column you count along to find the 9th.

**TWO MARKS ON ONE CELL IS THE DESIGN, not a collision to guard
against.** The day you press Begin, both land on the same square, and
they can sit together because they are in different registers: today is
a FILL on the numeral, which says which square, and this is a light
around it, which says what the square is. Two fills would be one
control answering two questions; a fill and a light are not.

**WHICH IS DECIDED BY SOURCE ORDER ALONE.** `.cl-c.is-start > i` and
`.cl-c.is-now > i` are the same specificity, so the start's rule is
written FIRST and today takes the ground. A rule moved below the other
turns today's date white on white, silently — the fifth time in this
file that a cascade order has been the whole mechanism. Asserted as the
computed ground AND the shadow together, because each passes on the
other's bug.

**ONE BOX, TWO SKINS.** The two marks share their geometry and differ
only in surface, or a row carrying both reads as two different objects
— and written as two boxes they come out a pixel apart, which is the
day card's own lesson at a smaller size.

**AND THE FIRST BREAK WRITTEN TO PROVE THAT DID NOT INVERT IT.** It
inserted a copy of `.cl-c.is-now > i` ABOVE the start's rule — which
changes nothing, because the ORIGINAL is-now rule still sits below
both and wins anyway. Measured on the real page with the break
applied, the date was still `--paper` on `--ink`: the assertion would
have passed and the break would have read as *the check does not
bite*. Only `tests/names.js` fired, on the duplicate. The break that
inverts it appends the start's rule BELOW is-now, and then the date
computes to `--ink` on `--ink`, which is the white-on-white the
comment is about. **A break has to be measured doing the thing, not
assumed to** — and a probe reading the two computed values the
assertion reads is thirty seconds where the suite is ten minutes.

**SPOKEN, because a glow is a graphic** and a graphic says nothing at
all to a screen reader. The cell's `aria-label` carries *, the day you
began*.

### `scBudNum` is `scDayNum`

Two helpers turn an ISO date into a day NUMBER and back, so a span is
compared as days rather than as milliseconds — an hour of daylight
saving inside a window otherwise rounds a whole day off the answer.
They were `scBudNum` and `scBudISO`, which was honest while the
budget's cycle was the only thing counting days.

**A PREFIX NAMING ONE SCREEN IS THE NEXT PERSON'S WRONG TURN** the day
a second screen needs the same arithmetic. `scObjDay` became
`scWeekDate` and `scPatMid` became `scFig` for exactly this, and the
rule is the same one every time: name a helper for the QUESTION rather
than for the caller that happened to ask it first.

## A picture in a note

Asked for as *be able to attach image inside of notes, should look how
it would look in the Apple notes*. **Four treatments were rendered over
the real note at 390x844 and read at 1:1**, and what was picked is
**full width** — one picture a line, the text column's own width, its
own aspect — with the **card** shipped beside it as an option, asked
for in those words.

**WHAT THE OTHER THREE COST.** A GRID of squares is what Apple Notes
actually does with several at once, and it CROPS: a portrait receipt
loses its ends until you open it, and a run of adjacent picture lines
is the bracket's own machinery for a drawing that throws away the
thing you attached. A THUMBNAIL beside a filename costs the least
height of the four and tells you nothing about the picture, which is
most of why you attached it — a note of those reads as a file list. And
the CARD, on its own, is a card inside a note: the frame-inside-a-frame
this project keeps taking back out.

**THE CAPTION IS THE SWITCH, and that is what makes the card
affordable.** A picture with something to say sits in a card that holds
it; one with nothing to say is bare. One decision instead of two — no
style toggle to keep in step with a caption field — and it is what
stops a card ever existing as a frame around nothing. Both directions
are asserted, because "it is in a card" passes on the build that puts
every picture in one, which is the treatment that was not chosen.

**THE RADIUS NESTS**, 14 outside and 8 in, because two rounded
rectangles at one radius read as a mistake. **A border and never a
shadow**: the photograph is IN the card, so the card only has to be an
edge — the feed post's own argument, and the rows either side of it are
flat.

### The store already existed, and it is not localStorage

`schedPic` / `pic` is keyed by a string and holds your face under `me`,
so a note's picture is the same store under a minted key. A second
database for the same kind of thing is a second thing to open, upgrade
and fail at.

**NEVER localStorage, which is written down above `scPicDB` and is why
that store exists at all**: a picture there shares a 5MB budget with
the schedule, so the day it is too big it does not fail by itself — it
takes the week with it. Asserted as the RECORD, which may hold a key
and may never hold a `data:` URL.

**THE RECORD HOLDS THE ASPECT, AND THAT IS THE LOAD-BEARING HALF.** The
blob is in IndexedDB and arrives a frame or more late, so an `<img>`
with no aspect on it has no height until it does — and every picture on
the note then reflows as it loads, which is exactly the jank the tools
strip was measured and moved for. `pw`/`ph` are the dimensions of what
was STORED rather than of what was chosen, so the reserved box and the
picture in it cannot disagree. Damaged, they fall to 4:3 rather than to
nothing: a box of no height IS the jump this prevents.

**Measured on a picture whose blob NEVER ARRIVES**, which is the
reserve on its own rather than the reserve racing the fetch: a box that
is right there is right before any picture lands. That check doubles as
the missing-blob case — the row keeps its shape and the press is
disabled, because a control that exists and refuses is worse than one
that is not there.

**A PICTURE THAT ARRIVES LATE FILLS THE IMAGE ALREADY DRAWN.**
Repainting instead takes the caret with it in edit mode — the search
field's own lesson, reported there as *it cancels out my writing* — and
it would repaint once per picture on a note that has several.

**IT FITS RATHER THAN CROPS, and `scPicCrop` could not serve.** That
one takes a square because a face is drawn in a circle at 26px; crop a
note's picture and you throw away the half of a whiteboard photograph
you attached it for. 1280 on the long edge is a 354px column at three
times the density with margin, and a phone camera's four megapixels
kept whole is several megabytes in a database to be drawn at 354. **One
reader, two draws** — the FileReader, the Image and the two failure
paths are identical, and written twice they are two places to get a
broken file wrong.

**AND THE BLOB LANDS BEFORE THE LINE DOES.** A line pointing at a key
nothing wrote is a reserved box with nothing in it, and the record
would then say there is a picture there.

### The caption field is the picture's only control

A picture line has no words, so focus can never land on it and the
tools strip can never be built for it — which is why the caption cannot
live there the way every other decision about a line does. It is a
field on the row, and it IS the switch. **Backspace at the head of an
empty one takes the picture away**, which is every other line's own
delete rather than a control of its own: a remove button on every
picture is the column of furniture this screen has none of. Return puts
a line after it, so attaching a picture and carrying on writing is one
key.

**AND THE STRIP HAD TO BE REFUSED FOR IT, which a render found and a
diff would not.** The caption takes focus like any other field, so the
strip came up over a photograph offering Heading, Tab, Bracket, Dot and
Weight — five controls that mean nothing on a row with no words.
**Heading was the dangerous one**: pressed, it set `h` on the line, the
line was read back as a heading on the next load, and the picture was
then SWEPT. A control that does nothing is a nuisance; one that quietly
deletes a photograph is not. Asserted beside a line that DOES get a
strip, or "the strip is hidden" passes on a build where it never
appears at all.

**A LINE CARRYING BOTH IS READ AS A PICTURE**, and the order is the
repair rather than a tie-break: reading it as a heading throws the
photograph away, where reading it as a picture costs a word somebody
can type again. The days are what you cannot get back, one screen over,
for the same reason.

**A line backspacing onto a PICTURE has nowhere to put its words**, so
it only deletes itself when it is empty — the heading's own rule, and
one line.

### The blob goes with the line, and a key nothing names is swept

Deleting a line deletes its picture on the spot, and removing a note
deletes all of them. That is the ordinary path. **The sweep at boot is
what covers a delete that failed while the database was busy, or a
notes key restored from a backup** — nothing else would ever look at
that blob again, so it would sit there for the life of the browser.
`me` is the face and every other key in this store is a note's, so what
no line names is an orphan; the check asserts the face SURVIVES, which
is the half that says the sweep knows what it is looking at.

**A damaged notes key reads as an empty one, and sweeping is still
right there**: the notes are already gone, so their pictures point at
nothing either way.

**Deferred four seconds, because it is housekeeping** — a walk of every
key in the store has no business competing with the first paint.

### The viewer is built and removed, never hidden

A full-screen surface put away with the `hidden` attribute has broken
in this app **nine times**: the attribute works only because of the
browser's own `[hidden] { display: none }`, and any author `display`
outranks it — so the surface goes on taking every press while the
property is still being set correctly. **An element that is not in the
document cannot swallow a press**, which is why this is asserted as the
node being GONE rather than as not drawn.

**CONTAIN RATHER THAN COVER**, which is the entire reason a viewer
exists: a tall picture is drawn small in a text column, and one that
cropped the way the column does would show you nothing you could not
already see. z-index 80, over the sheet at 50, the toast at 60 and the
intro at 70 — so it takes Escape FIRST, for the reason the history
already takes it before a sheet.

**NO `loading="lazy"`, and `tests/names.js` refuses it statically.** An
image inside a surface resting off-screen by TRANSFORM can be judged
not-near and never fetched at all, which reported as *titles not
showing* once already, from three call sites at once.

### The foot adds it, and the layout never eats it

**NOT THE TOOLS STRIP.** That strip is what belongs to the LINE you are
on — its heading, its mark, its colour — and inserting a new line is
not a property of the current one. The foot is already this screen's
*add something*, so a picture is a third thing of that kind and it is
APPENDED, which is what `+ Line` already does: no new rule about where
a thing you add goes.

**EVERY LAYOUT DRAWS ONE, AND A BUDGET DRAWS IT ONLY IN EDIT.** The
record keeps a picture whatever `n.k` is, because the layout changes
the drawing and never the record. A budget's reading faces are
arithmetic over priced rows and there is nowhere for a photograph to
be — but the row is still drawn while you are editing, because **a row
you cannot reach is a picture you cannot delete.**

**A PICTURE IS NOT A LINE.** Counted as one, "5 lines" is a figure the
card cannot show you five of — and a note that is one photograph and
nothing else previews as empty, which reads as a note with nothing in
it. Its own figure is what says so. **And it is not a STATEMENT
either**: the statement IS a goal's first line, which is what makes the
marker the thing you wrote rather than the first plain line it can
find, so a goal that opens on a picture has none yet.

**The press target clears 44 even where the picture does not.** A very
wide short photograph is 17px tall in this column, and the extra is
dead button rather than a distorted picture — `.row-ed`'s own split
between what is DRAWN and what is REACHABLE, for the seventh time.

**And the sentence before the delete had to say so.** Removing a note
is this app's one delete with no bin behind it, and it now names what
goes: *everything in it, pictures included*.
