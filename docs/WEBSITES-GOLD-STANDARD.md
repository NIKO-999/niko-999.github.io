# The gold standard for websites and videos

Read this before making or changing a Solva or Solva Food website, scroll page, ad or video.

**What to show comes first:** the five features in [BEST-FEATURES.md](BEST-FEATURES.md) are prioritised over everything else. This file is how to show them.

The owner asked for it on 25 December 2026, for the live site and the running track mock-up: "create a golden standard for the websites and the frameworks you use, and I also want that to be applied to videos as well."

![Top: the live site. Bottom: the running track.](website-standard.webp)

- **The live site** is `solva/world.html`: black, one phone, the Earth at night. It stays live. Do not replace it unless the owner says so in plain words.
- **The track** is `tools/scroll/track`: a real scene, rendered in Blender, that becomes the ring in the app. It is a mock-up, and is not on the site.

They look different on purpose. What they share is below, and that is the standard.

## The rules

1. **One big thing.** Each site is built round one object anybody knows at once: the Earth, a running track. Everything comes out of it.
2. **One pain, said early.** The first headline is something a lifter has said or thought. Solva answers it by the middle.
3. **One thing becomes the next.** Nothing slides in from nowhere and nothing is just cut. The phone turns into a shooting star. The track, seen from above, already is the ring in the app. A page folds into a phone. If a scene needs the phone, find what turns into it.
   Into the app it has to be **the cleanest change there can be, "like it's Nike"**: the world goes to pure black, only the shape the two share stays lit and does not move, there is one beat of nothing else, and then the app comes in round it in a single pull back. No wipe, no glow, no app text showing through the picture before it.
4. **Real, not cartoon.** Real light, real materials, real shadows, a lens with some blur. The first track had shiny toy balls and flat grass and was turned down as "so animated and fake looking". It was made again in Blender with bumper plates on rubber.
5. **Leave room.** The camera stays back. "Too zoomed in" has been said of the phone and of the track.
6. **The app is the app.** Screens are filmed from the real app, never redrawn. Colours, order and amounts match it: the track's lanes are the ring's own.
7. **Say it once.** Friends' names do not stand on the track; they arrive with the app. No label for what the picture already says.
8. **The end is always the same.** The icon, and Solva sliding out from behind it with a soft glow.

## Words

- Inter, 680 to 700, tight (-.045em), two short lines: the first plain, the second in the app's colour. One small grey line under it, or none.
- **Read down the page, the headlines are one short story**: the excuse, the pain, the turn, the push, the app, the reason to stay. The track's, chosen by the owner:

  > "I'll go tomorrow."  
  > Easy to skip on your own.  
  > Then your friends showed up.  
  > They just trained. Your move.  
  > Don't be the one in last.  
  > Miss a day? They'll notice.  

  Each line says what is happening in the picture at that moment. "So give your friends a lane" was turned down: it explained the picture instead of telling the story.
- At the top, centred, with nothing busy behind. Dark words on a light picture, white on black.
- Written "Solva" and "Solvas got you", with no apostrophe.
- Download stands in the bar and nowhere else on the page.
- Never: boxed tags, tick boxes, thick buttons, letters with a heavy gradient, "No ads", or anything about accounts. No figure without a source.

## The framework

Plain files: no build, no library but three.js r128 (`lift/three.min.js`), nothing loaded from another site.

| What | Where |
|---|---|
| The live site's scroll, colours and pictures | `solva/kit.js`, `solva/stage.js`, `solva/world.html` |
| The engine for a new page | `tools/scroll/ride.js`, `tools/scroll/ride.css` |
| The phone, the only one | `tools/iphone/phone3d.js`, `docs/IPHONE-GOLD-STANDARD.md` |
| The realistic scene | `tools/scroll/track/scene.py` |
| A page into a video | `tools/scroll/video.js`, `tools/scroll/keys.js` |

**Everything is worked out from one number.** `X` is where you are, one whole number a scene. The picture is a function of `X` and nothing else, so scrolling back runs it backwards, a photo can be taken of any moment, and a video is the same page asked for one moment at a time.

    RIDE({ scenes: 7, pace: 145, screens: ['friends'],
      words: [{ at: [0, .7], html: '<h1>“I’ll go <em>tomorrow.”</em></h1>' }],
      build(E) { /* make it once */ return (X, seconds) => { /* place everything */ } } });

- **Length.** The live site gives a scene 2.3 to 3.5 screens. The newer pages give about 1.5, because they have fewer things in each. Either way, words are fully up for more than half of their scene.
- **Smoothness.** The picture eases towards the scroll and never jumps to it. On a phone the live site has a top speed, 2.5 screens a second (`CAP`), on request.
- **Weight.** One canvas, pixel ratio no higher than 2, only the pictures in use.
- **Reduced motion.** It still scrolls; nothing drifts or bobs by itself.

### When it has to look real

Render it. Three.js is for the phone, points of light and simple shapes; rubber, grass and sky are Blender's.

1. Make stills first, four or five moments, and look at them.
2. Film it upright (576 x 1248) and wide (1040 x 616). Do not crop one into the other.
3. Grade the frames: deep blacks, rich colour, hard shadows, never chalky. The owner loves the contrast in the track, so the figures in `film.py` stay as they are.
4. The page holds the frames as numbered pictures and shows the nearest one that has arrived, coarse first, so it never waits.
5. Leave clear sky for the words, in both shapes, for as long as they are up. Keep the lens soft behind them until they have gone.
6. Where film meets phone, line them up by arithmetic, not by eye. The last frame looks straight down, and the phone lies under it with its ring exactly under the track's.

## Videos

A video is the page, filmed. It is never drawn again.

- 1080 x 1920, 30 frames a second, no sound.
- Every rule above holds: the same words, the same end.
- **Slow enough to read.** About two seconds on each headline. Nineteen features in a minute was "so fast you can't even see the features".
- **As smooth as the website.** One screen fading over another was turned down; they want the site's kind of change.
- Calm. Pieces flying and the phone spinning was "too much animations".
- Keep words out of the top 200 and the bottom 300, where Reels and stories put their own buttons.
- "Coming soon" or "Download today" only at the very end, if at all.

## Before it is shown

- Photograph it at 390, 320 and 1280 wide, at every scene and halfway through every change. The faults are in the changes.
- Look for: words over something busy, the phone poking through, a black gap behind, shimmer, a cut edge, colours gone pale.
- Scroll it for real, down and back up.
- It has only been tried in a browser until somebody holds it on an iPhone. Say so.
- Mock-ups live apart from `solva/`. Pictures first, and nothing goes live without a yes.

## Turned down, so do not bring it back

A dragon, solid blocks, liquid, one drawn line, sand and holograms, a flat Apple Watch, a mountain, a stadium and a mirror (dark and moody), columns of light, tapping instead of scrolling, the phone sliding in, everything zooming in, a page filled with orange.
