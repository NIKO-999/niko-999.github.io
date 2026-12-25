# Solva for coaches

A mockup kept for later. Nothing here is in the real apps. Every person and figure in it is made up (Maya, Tom, Jonas, Priya, Elle, Ben, coach Sam; today is Friday 25 December 2026).

The screens are the `.dc.html` files in `canvas/project`. They open on a design canvas in Claude, not by themselves in a browser. They are made from two files:

- `logic.js`: what every screen says and what every press does. `STARTS` holds where each screen begins.
- `build.js`: how the screens are drawn, and the list of screens on each page.

Change those two, never the `.dc.html` files, or the next build writes over it.

## Build it again

    cd solva-coaches
    node build.js .

It writes all 102 screens and `canvas.json` into `canvas/project`.

## Check it

    node scan.js .                 anything the screens ask for that is not there
    node flow.js .                 and flow2 to flow10: no line may say FAIL
    node t.js . <part> <parts>     presses every button on every screen; parts 0 to 15 of 16, 4 at a time

    node pic/draw.js . '[["accept","light","Joining"]]' pic/joining.png

draws a screen as a picture. `play/phone.js` is two linked phones, one for the client and one for the coach; `client.md` and `coach.md` are the two parts that were played on it.

## Decided

- It replaces Friends.
- Coaches sign in and can take payments. Clients never sign in: they type a code.
- Coaching is agreed outside the app. The app never says that a coach wants to coach you, and keeps no list of invites.
- When a client joins, Photos starts off and the rest starts on. A coach can ask for photos.
- The period log is never shared. Photos are for 18 and over.
- Leaving a coach also stops the payments. App Store ones are stopped by the client in Settings.
- Clients put in hours of sleep. The coach sees sleep, energy, hunger and stress together.
- The client's side is as simple as it can be, mostly icons, with pop-ups where there is too much for one screen.
- "Connect your AI" is out. Automations, bringing files in and notifications are in.

## Not decided

- Whether a coach may change what a client already logged. Drawn as: the coach suggests, the client says yes; a coach who trains somebody in person can log a missed session for them.

## Not in it

- Changing the exercises for one day only. A coach can skip or move one day, or change it for every week.
- Anything that shows a client how to do an exercise.
- "You" and "Quick actions" are placeholders. The calendar stops at January 2027.

## Before building it for real

- The server and the privacy pages would both have to change: a coach sees far more than Friends sends today.
- Messages between people need a way to report and block.
- Look at Apple's rules on payments again. Drawn as: training in person by Apple Pay or card, online coaching and packs through the App Store.
