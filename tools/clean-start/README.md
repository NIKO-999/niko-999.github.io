# A cleaner look: a mock-up

A playable mock-up of a new first open, set-up, Home, workout and tabs for Solva, made on request on 27 December 2026 with a screen recording of another app as inspiration, "to not copy it". Nothing here is in the app, and nothing in the app has changed.

It is made of three things: **one light in the app colour, big type, and ash.** Everything else is black, white and grey, small, with a lot of room round it.

| Where | What happens |
|---|---|
| First open | Ash blows in, the light comes up through it, the icon and the name, then the words and Sign in with Apple or Google |
| Apple Health | Our icon comes out of the ash, Health slides out from behind it, and a chain link closes the two at their foot |
| Where, how long | Two more questions, and none about a goal, on request. How long is a wheel |
| How often | A dial with a small arrow its notches knock as they pass, a word for each number, and colour from deep to gold. Slide to set it |
| It being made | Four short steps, the light going from cool to hot as the plan comes together |
| Home | Today's workout, one white button, the week, then **Weekly set targets**. The light is fuller once you are done |
| Three, two, one | The light climbs with each count, each with a stronger tap, into the workout |
| Logging a set | Tick it and the light comes up from the foot and goes down with your rest |
| Calendar | Week is what is left, as a number made of ash. Month is a dot a day, and a day pressed shows its workout |
| Quick actions | The split and its seven days, then the app's own eight buttons |
| Friends | The ring, kept, in their own colours |
| You | Weeks in a row, the icons, and the app colour |
| The bottom of Home | The last of the scroll gathers loose ash into the kilos lifted this month, a tap a notch |

What was asked for, so it is not undone:

- **No barbell.** A first version was built round a 3D one and turned down: "That's just an icon."
- **No flames on the first screen**, and no fire round the link: "Just have like a subtle glow with maybe small flames coming from it."
- **Ash, not sand, and not one bright colour**: "whitish and the accent colorish with lighter colors". `flakes()` draws sixteen torn shapes in five tones and `tone()` shares them out, two in five of them whitish.
- **It all follows the app colour** (`wear()`): the light, the ash, the glow, the icon. Orange until somebody picks.
- **"Know what to lift, every set" is gone** from the first screen, and so is "First up" under Start workout.
- **Sign in is on the first screen on request.** The app has no accounts today, so in the app it needs something to sign in to, terms, and a way to delete the account.

- **Every move has weight** (`Roll()`): it trails the finger a little, carries on, settles with a small rock and pushes back at its ends. A light tap a notch, a harder one on a new number, a thud when the slide locks.

The record is invented and its figures agree from screen to screen. `feel()` names the taps, and every button gives one. On 27 December 2026 the app's own five tabs and Week/Month gave none.

`index.html` opens as it is from the repo's own server. `?shot` draws an iPhone's status bar and stands still, `window.__open('homeA', { done: true })` goes to a screen and `window.__wear('violet')` changes the colour. To put it somewhere by itself, copy `arc/fonts/Inter.woff2` beside it.
