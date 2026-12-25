# The Samsung, and its five ads

Asked for on 25 December 2026: "we have an iPhone, but I want you to build a Samsung one. Build 5 advertisements for it, and with it coming soon."

`samsung3d.js` is the gold standard iPhone's twin: same units, light and calls (`SAMSUNG3D(renderer)`), so everything in `docs/IPHONE-GOLD-STANDARD.md` about showing a phone holds here too. Flat sides, tight corners, a punch-hole camera, volume and power on the right, and each back camera in a ring of its own. No logo on it.

    PHONE=samsung node tools/iphone/shot.js screen.png out "4,-28,0" "4,152,0"      # a still at each angle, front and back

The ads, 1080 x 1920, off the real app:

    node tools/samsung/bar.js work/raw                                                   # the Samsung's own top line
    SAFE=50,20 OUT=work/raw node tools/appstore/screens.js home,coach,split,plans,trend  # the screens, laid out for it
    DIR=work PHONE=samsung node tools/stories/stills.js samsung                          # five pictures, in work/out/samsung

- `list.js` is every line and screen. The letters are the website's, as the stories' are.
- "Coming soon" is a plain grey line under the headline, never a tag. Each ad stands alone, so each has it, and the name at its foot.
- Nothing about the iPhone in them, and no download line: there is no Android app yet.
