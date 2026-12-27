# A cleaner look: a mock-up

A playable mock-up of a new intro, set-up, Home, workout and tabs for Solva, made on request on 27 December 2026 with a screen recording of another app as inspiration, "to not copy it". Nothing here is in the app, and nothing in the app has changed.

It is made of three things: **one light in the app colour, big type, and ash.** Everything else is black, white and grey, small, with a lot of room round it.

| Where | What happens |
|---|---|
| Intro | Ash builds the icon from its foot up, Solva comes out from behind it in the one burst of ash, softly lit, the two go to the corner as the light rises, and "Guesswork, gone." writes itself. A press skips it |
| How to start | Built for you, said in a sentence, or a split you already have |
| Questions | How long lifting, where, what to grow, what to go easy on, how long, how often. None about a goal. What is picked is said back on the plan |
| Apple Health | A chain link at the foot of the two icons |
| How long, how often | One control (`Roll()`): the number, its neighbours beside it, thin lines under it that fill |
| It being made | Four short steps, the colours taking turns |
| Home | Today's workout, one white button, the week, then **Weekly set targets** |
| Logging a set | Tick it and the light comes up from the foot and goes down with your rest |
| Calendar | The week, with what is left as a number in ash. Press December and it all turns to ash and settles as the month (`turn()`), a ring of ash for each day trained. It stays until pressed again |
| Quick actions | The split and its seven days, then the app's own eight buttons |
| Friends | The ring, the people and what they wear. Press one for their page, their medals and Train with them |
| Settings | Icons. Medals and Appearance open pages of their own |

What was asked for, so it is not undone:

- **No barbell.** A first version was built round a 3D one and turned down: "That's just an icon."
- **No fire**: "a subtle glow with maybe small flames coming from it", round the link only.
- **Ash, not sand, and not one bright colour**: "whitish and the accent colorish with lighter colors" (`flakes()`, `tone()`).
- **No curved dial, no wheel, no arrow, nothing that rocks.** All three were built and turned down: "very simplistic but clean".
- **The colours behind the numbers are the app's own eight, laid over one another** (`WITH`). It all follows the colour picked in Appearance (`wear()`).
- **No goal questions.** No "Know what to lift", no "First up", no flame with 24, no "24 weeks in a row", no "2 training now", and no Join on the list.
- **The medals are behind the Medals icon**, not on top of Settings, and the colours are behind Appearance.
- **Sign in is on the first screen on request.** The app has no accounts today, so in the app it needs something to sign in to, terms, and a way to delete the account.

The record is invented and its figures agree from screen to screen. `feel()` names the taps, and every button gives one. On 27 December 2026 the app's own five tabs and Week/Month gave none.

`index.html` opens as it is from the repo's own server. `?shot` draws an iPhone's status bar and stands still, `window.__open('homeA', { done: true })` goes to a screen and `window.__wear('violet')` changes the colour. To put it somewhere by itself, copy `arc/fonts/Inter.woff2` beside it. The medals in `m/` are copies of `solva/img/m-*.webp`.
