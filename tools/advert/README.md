# The cinematic advert: "The new look. Coming soon."

Asked for on 29 December 2026 off two short films by another maker: "Cinematic feel", "Slow and clean", "The cinematic music", "It feels premium. Be creative with it and make our own thing." Of the rough cut: "I love it just want it sharp". **There is no friend called Maya in it, on request.** Of the finished film: "That should be the golden standard for coming soon videos", so what any other one has to keep is in `docs/COMING-SOON-GOLD-STANDARD.md`.

    tools/advert/make.sh <folder>        the finished film is solva-new-look.mp4, 1080 x 1920, 30 a second, 26.8 seconds

| From | What | Made by |
|---|---|---|
| 0 s | One grain of sand, close. A light goes through it, the camera comes back, and there are hundreds | `grain-shot.py` |
| 4.4 s | The gold standard iPhone wakes in the dark, on Home | `phone.py b` |
| 7.4 s | A set is ticked, and its row lights | `phone.py c` |
| 9.6 s | The Friends ring | `phone.py d` |
| 11.9 s | "3.1M kilos lifted, all time" in the app's own sand; it lifts off the glass, streams come out of the dark, and it is the icon at 19.2 s | `phone.py e` |
| 19.2 s | The sand turns smooth, Solva slides out, "The new look." and "Coming soon." | `cut.py` |

- **The phone** is `tools/iphone/phone3d.js`, its own shape written out by `phone-out.js`. **The screens** are the real app over a made-up record, filmed a frame at a time by `screens.js`. The workout is Strength & Conditioning.
- **The sand** is real shapes in Blender: hundreds with glass in them for the opening, 63,000 for the icon. The camera, the lights and every move are in `shots.py`.
- **The music** is made from nothing by `music.py`, so it is ours. One low note, four hits about five and a half seconds apart (2.45, 8.2, 13.7 and 19.2 s), and a breath of quiet before the last. If a shot moves in `cut.py`, change the times at the top of `music.py` to match.
- **The film look** (glow, soft whites, grain) is `grade.py`.
- **"Out now."** is this film with one line changed, on request (30 December 2026), picked over a new one made for it (`countdown/`): "I like the first the coming soon". `node layers.js '#ff7a45' 'Out now.'`, then only the frames from 690 on are drawn again by `cut.py`. It is posted once the new look is on the App Store.

Things that cost a retake:

- Two shots drawn at once on one machine take three times as long each. One at a time.
- Half the time of a frame was the noise cleaner. `FAST` and `BALANCED` look the same here and take half.
- A lamp is seen as a square in the glass of the phone. `visible_glossy` off for anything close up.
- A camera aimed with `to_track_quat` rolls as it passes the middle. `aim` in `grains.py` keeps it level.
- Judge the movement small first: `phone.py e 270 480 7 L/e 0 450 2`, then `cut.py lo`.
