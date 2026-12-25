# The Samsung, and its five ads

Asked for on 25 December 2026: "we have an iPhone, but I want you to build a Samsung one. Build 5 advertisements for it, and with it coming soon."

`samsung3d.js` has the gold standard iPhone's units, light and calls (`SAMSUNG3D(renderer)`), so everything in `docs/IPHONE-GOLD-STANDARD.md` about showing a phone holds here too.

The first one had five ringed cameras straight on the back. The owner sent a picture of a graphite Galaxy Ultra and said "Should look more like this", so it is matched to that: three black lenses on one raised pill, two smaller ones beside it with the flash between, tight corners, a slim crisp frame and the pen (`phone.pen.visible = true`, `PEN=1`, or `pen: 1` in `list.js`). Their name was on the back for one round and taken off on request: never on the phone.

    PHONE=samsung node tools/iphone/shot.js screen.png out "4,-28,0" "4,152,0"      # a still at each angle, front and back

The ads, 1080 x 1920, off the real app:

    node tools/samsung/bar.js work/raw                                                   # the Samsung's own top line
    SAFE=50,20 OUT=work/raw node tools/appstore/screens.js freeze,rest,cardio,class,goals,share  # the screens, laid out for it
    DIR=work PHONE=samsung node tools/stories/stills.js samsung                          # quick drafts, in work/out/samsung
    node tools/samsung/dump.js work/phone.json; DIR=work PHONE=samsung node tools/samsung/words.js   # the phone and the words, for the real ones
    DIR=work python tools/samsung/render.py; DIR=work python tools/samsung/comp.py 1-freeze 2-reel 3-count 4-target 5-post   # 2160 x 3840, ray traced in Blender; SCALE=.5 to look first

- The drafts were "make the quality better". The real ones are ray traced: soft lamps, a lit frame, a polished black floor, the lens glass catching the light. The app's screens and the words go on afterwards, so they stay sharp.
- Black with the Ember behind the phones, never a page of orange.

- `list.js` is every line and screen. The letters are the website's, as the stories' are.
- "Coming soon" is a plain grey line under the headline, never a tag. Each ad stands alone, so each has it, and the name at its foot.
- Nothing about the iPhone in them, and no download line: there is no Android app yet.
- Two of the five are a pain and its answer, and three are not ("I don't want every single one to be a pain point"). For those two, on request ("make the pain point shine a lot more and where we solve that issue"): the pain is the biggest thing on the page (`say.css`), the answer is in Ember, and the part of the app that answers it comes forward off the phone, lit, with the rest of the screen turned down (`f` in `list.js`, `forward` in `comp.py`).
- "Don't re use what we've already used": the five lines and screens are in no other ad, story, store photo or the site. The first five (Solva on Samsung, Know what to train, Describe your split, Pick a plan, See which lifts) were lines from the stories and were replaced for it.
- "Show different features than what we're showing here": the ones shown are streak freezes, the rest timer, cardio and classes, muscle targets and photos to share. A machine that is taken, 20 minutes, the easier week, your max and the superset were made first and set aside; pasting a coach's message was "boring"; their screens are still in `tools/appstore/screens.js` (`swap,day,easy,max,pair,paste`).
