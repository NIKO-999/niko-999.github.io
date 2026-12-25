# The Samsung, and its five ads

Asked for on 25 December 2026: "we have an iPhone, but I want you to build a Samsung one. Build 5 advertisements for it, and with it coming soon."

`samsung3d.js` has the gold standard iPhone's units, light and calls (`SAMSUNG3D(renderer)`), so everything in `docs/IPHONE-GOLD-STANDARD.md` about showing a phone holds here too.

The first one had five ringed cameras straight on the back. The owner sent a picture of a graphite Galaxy Ultra and said "Should look more like this", so it is matched to that: three black lenses on one raised pill, two smaller ones beside it with the flash between, tight corners, a slim crisp frame, the word on the back a shade off the glass (`SAMSUNG3D(renderer, false)` leaves it off) and the pen (`phone.pen.visible = true`, `PEN=1`, or `pen: 1` in `list.js`).

    PHONE=samsung node tools/iphone/shot.js screen.png out "4,-28,0" "4,152,0"      # a still at each angle, front and back

The ads, 1080 x 1920, off the real app:

    node tools/samsung/bar.js work/raw                                                   # the Samsung's own top line
    SAFE=50,20 OUT=work/raw node tools/appstore/screens.js home,coach,split,plans,trend  # the screens, laid out for it
    DIR=work PHONE=samsung node tools/stories/stills.js samsung                          # five pictures, in work/out/samsung

- `list.js` is every line and screen. The letters are the website's, as the stories' are.
- "Coming soon" is a plain grey line under the headline, never a tag. Each ad stands alone, so each has it, and the name at its foot.
- Nothing about the iPhone in them, and no download line: there is no Android app yet.
