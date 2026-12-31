# The widgets: "New widgets."

Asked for on 31 December 2026: "an advert of the cut short and the finishing one, the friend training now widget, the streaks widgets, workouts this week widget, and the like start widget ... and also the rest timer ... cinematic using the golden standard." Then: "Not all of them at once", "I wanted to make it like practical, like the reason why it's useful to see these things, not just showcasing them", and "that cinematic feel with the cinematic music, zoom in effect". Held to `docs/COMING-SOON-GOLD-STANDARD.md`. 36.3 seconds, 1080 x 1920, 30 a second.

One shot round the gold standard iPhone, never cut, told as one day of training. ONE WIDGET IS ON THE GLASS AT A TIME, the camera pushes in on it, and two short lines under it say why it is worth having.

| From | What | Words |
|---|---|---|
| 0 s | Close on a flame that is out; it catches, 23 is 24 | Day 24. Don't miss today. |
| 4.0 s | The week's goal | 3 of 4 done. One to go. |
| 7.5 s | Friends | Ella's training now. Join in. |
| 10.9 s | Start, pressed at 13.0 | One tap. You've started. |
| 13.8 s | The whole phone, locked, and in to the rest | Phone locked. Rest still counting. |
| 18.2 s | Cut short, in red | Leave early, and it shows. |
| 21.1 s | Finished. At 23.2 the logo's own sand comes off the glass and is the icon at 28.7 | Finish, and so does that. |

- `screens.html` is what is on the glass by the film's clock, as iOS draws it; `film.py` the camera and the light (the phone and the sand are the first advert's own, `phone.py` and `shots.py`); `cut.py` the words and the ending; `music.py` the first advert's music with nine and a half seconds more in front, so its hits fall on this one.
- **To draw it:** put `widgets` in `tools/advert/draw.json` and push. The ending is Solva and "New widgets." alone: "Remove the coming soon", on request.
- Two lamps stand behind the phone, where only its metal sees them. No dust between the camera and the glass: a grain there is a black speck on a widget.
