# A cleaner start: a mock-up

A playable mock-up of a new first open, Home, countdown, week and page end for Solva, made on request on 27 December 2026 with a screen recording of another app as inspiration, "to not copy it". Nothing here is in the app, and nothing in the app has changed.

**No barbell, on request.** The first version was built round a 3D bar whose plates were the week's workouts and was turned down: "That's just an icon. I want you to not use barbell. We want to keep our thing as clean as we possibly can."

What is left is three things: **one ember light, big type, and dust.**

| Where | What happens |
|---|---|
| First open | The icon and the name, then one question at a time, full screen, in place of the small card (`lfSetupCard`) |
| Apple Health | The two icons, each in a ring, and the rings lock like a chain. Today it is a switch in Settings |
| How often | Swipe the number. The light behind it grows, and the days it falls on light up. Slide to set it |
| Say how you train | The sentence, and what Solva took from it |
| Home | Today's workout, one white button, the week, the first lift. The light is fuller once you are done |
| Three, two, one | The light climbs the screen with each count, each with a stronger tap |
| Your week | What is left, as a number made of dust that a finger blows about |
| The bottom of Home | The last of the scroll gathers loose dust into the kilos lifted this month, a tap a notch |

- **Buttons are white** and the light is the only colour that is not earned by a lift or a day done.
- **No accounts**, on request: the second button on the first screen is the iCloud backup.
- **There is a second Home** (`#homeB`): the lift to beat as the biggest thing on the screen.
- **The record is invented**, and its figures agree from screen to screen.
- **Taps.** `feel()` in `app.js` names them. The plugin has five kinds today (`LiftWidgetsPlugin.swift`). On 27 December 2026 the five tabs and Week/Month gave no tap at all.

`index.html` opens as it is from the repo's own server. `?shot` draws an iPhone's status bar and stands still, and `window.__open('homeA', { done: true })` goes to a screen. To put it somewhere by itself, copy `arc/fonts/Inter.woff2` beside it.
