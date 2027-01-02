# The Instagram stories

Two packages, on request: **Solva** and **Solva Food**, which ends on **Coming soon** because it is not out yet. Each is six pictures and a 14 second silent film, 1080 x 1920, in Ember. The owner sent another company's ad (two phones standing on a studio floor, a big line over them, a button under) and said to "use it as inspiration, not completely copy it", with the gold standard iPhone and "our language". So the floor and the pair are the idea taken; the black page, the light, the letters, the words and the phone are Solva's.

    DIR=work node tools/stories/food.js                 # Solva Food's screens, off the real app
    OUT=work/raw node tools/appstore/screens.js home,coach,split,plans,trend
    # and into work/raw: bar-dark.png (tools/ads/bar.js), watch-front.png and watch-back.png (tools/watch/watch.py)
    DIR=work node tools/stories/stills.js               # the twelve pictures, in work/out
    DIR=work node tools/stories/film.js food            # the frames, in work/film
    ffmpeg -framerate 30 -i work/film/food/%04d.png -vf tpad=stop_mode=clone:stop_duration=1 -c:v libx264 -crf 15 -preset slow -pix_fmt yuv420p -movflags +faststart food.mp4

**The film of the whole app** is every feature in one minute, on request, and calm. Of the cycle film with everything flying: "there's just too much animations going on. I liked that first one ... where it was really just showcasing everything, but I want to showcase more ... every single feature that we have on this app". So one phone stays where it is, one screen fades into the next and one card eases forward to be read; nothing spins, bursts or springs. 23 features, under 60 seconds because that is what one story holds. The screens are the real app over an invented record. The page is black with the orange glow behind, and there is no Download today.

    DIR=work node tools/stories/all-app.js             the screens, and where the card on each one is
    for i in 0 1 2 3; do DIR=work node tools/stories/all.js 4 $i & done; wait

**The cycle film** is one of its own, on request, and is every cycle feature: 19 of them, in two stories of just under a minute, and the two joined for a Reel. It was made six times. A few flat cards off the phone were "pretty boring". Pieces flying and the phone spinning was "too much animations going on". One card zooming forward for every feature was all the same: "I want all of its own animations". All 19 in one minute was "going through all of the things so fast ... you can't even see the features". So each feature now has five to eight seconds and an animation of its own (the list is at the top of `cycle-scene.js`), and it opens on the ring by itself. Clean means one thing moving at a time, eased, nothing bouncing or spinning. **It moves from one to the next as the website does**, on request ("the transition need to look clean and smooth ... use the website for inspo"): a headline goes up and is gone before the next comes up from under it, a screen goes to a glow before the next is lit while the phone turns to its other side, a card is solid all the way out and back and leaves a gap where it was, and where words or figures stand on their own the phone has gone down out of the frame with a camera's blur on it. Two screens faded over each other "looks so bad": never do that here. The page stays black with an orange glow; flooding it Ember was "terrible". No Download today: it ends on the name.

`cycle-takes.js` films a short take a feature, with the app's clock held and moved a frame at a time. `cycle-scene.js` is the words, the order and the animations. The ring, dots, bars and graph that leave the phone are drawn from what the app itself drew there: its days, colours and figures. The person is invented. `cycle-app.js` is an older take the film of the whole app still uses.

    DIR=work node tools/stories/cycle-takes.js          every take, or name the ones to film again; LOOK=12 keeps one frame in twelve
    for P in 1 2; do for i in 0 1; do PART=$P DIR=work node tools/stories/cycle.js 2 $i & done; done; wait     # work/film/cycle1 and cycle2
    # one long film: PART=3 is all 19 in a row; only the second and a half where the two stories meet has to be drawn from it

`list.js` is every line and screen. `stage.html` is the studio: `pose` stands the phones up and draws them again upside down for the floor.

- Nothing that matters is above 250 or below 1680, where Instagram puts its own things. The button is where a link sticker goes over it.
- The name comes out to the right from behind its icon, as everywhere.
- The screens change while a phone has its back to you.
- The type is the website's to the letter, on request ("That's the text I want", of its last screen): Inter at 700, flat colour, one grey line under it. The first set had a heavy gradient with a glow, an outlined Coming soon tag, orange pills and a thick button: "it looks cheap and tacky". A step lighter was tried after that, and this was asked for.
- Download today is only on the last one, under the name, on request.
- "Coming soon" is only on the last one, under the headline, on request, and never on the way through.
- It ends on a headline, its grey line, and the icon with the name coming out from behind it, on plain black. The website's ring of light was tried there and taken out: "it doesn't need to be in the eclipse, I just like that text".
- What may be said: free, for iPhone. Not "No ads", which was taken off the website on request. Nothing about accounts. The Ember look needs the update after 1.21 to be out.

## Notes or Solva

    DIR=work node tools/stories/versus.js              # one picture, work/out/versus

Two phones turned in to each other, on request, laid out like an ad the owner sent: a squat looked up in Notes, and the same squat on Solva's Progress page. The notes are drawn and invented; Solva's side is the real app. The line under the phones ends above where a Reel puts its own name and caption.

**The video of it**, on request ("make a video out of this and show the history, like previous workout"), is 25 seconds. A calm cut of the two phones being used came first, then "let's make it more animated". So the squat is typed into Notes, eight of the notes lift off and scatter, fly into Solva and land as rows of its own Previous workouts; one is opened with how it felt already on it (Strong and Easy: pressing them in the video was wrong, since "that was a previous history"), then the squat in it is pressed, and the weights leave that page as a line that climbs, which answers the question the video opened with. Every move is one thing becoming the next. It ends on the name and Download now, on request: "Only for iPhone" and then "Completely free." were taken off. The notes are the same workouts on the same days as Solva's record. Solva is filmed at the iPhone's larger display size, because its sets were too small to read in a Reel.

    for i in 0 1 2 3; do DIR=work node tools/stories/versus-film.js app 4 $i & done; DIR=work node tools/stories/versus-film.js notes & wait
    for i in 0 1 2 3; do DIR=work node tools/stories/versus-film.js 4 $i & done; wait        # work/film/vs

**The one with a voice, in the newest app**, on request ("Do Solva vs notes again but with our new version and also with voice"), is `versus-voice.js`, 24 seconds. The same story told by the talking adverts' own made voice: "Your workouts are in Notes, so is your squat even going up?" at the start and "your squat is going up" at the end. Every move waits for its word. The line is drawn as the app draws one now, and at the end it breaks into Solva's sand and is the icon. Run it from a checkout that has the new app in it and `tools/advert` (the voice and the sounds come from there): copy `versus.js`, `versus-voice.js`, `cycle-takes.js`, `open.js` and `voice/` in beside each other.

1. `voice/words.txt` is what is said, in one go (`tools/advert/talk/take.py`, seed 32, with its limit raised to 620 or the end is cut off). `voice/take.flac` is the take that was kept. Have the words read back: one take said "Solve the" for Solva.
2. `python breathe.py take.wav` puts a short breath in before each thing that has to be seen, and writes when each word is said (`t.json`). The film's seconds at the top of `versus-voice.js` and of `voice/music.py` are read off it.
3. Film it as the one above, with `versus-voice.js`. Then `python music.py WORK`: a tick a key, a step higher for each note that lands, a bell as high as each weight, sand, the icon. Join at -15 LUFS.

**The one on a reel's beat**, on request, is `versus-flow.js`, 25 seconds. The voice above "sounds fake", and then, with a talking reel by another maker: "copy that exact flow to a T". So the voice says twelve short phrases in that reel's time and on its melody (how, and what is and is not copied, is in `voice/flow/README.md`; `voice/flow/take.flac` is the take that was kept), and the film is a phrase to a picture, with the words being said on the screen one phrase at a time: "Get it out of your Notes. Your workouts. Your weights. Your reps. Your sets. Your squat. Going up? Tap it once in Solva. Every single set." then three seconds for the line to climb, "Up twenty kilos. And you never opened your Notes. Download Solva." Film it as the others, with `versus-flow.js`; the sound is `python voice/flow/music.py WORK` (the bed is louder than before, steps back while the name is said, and no effect lands on the name).

## Train with your cycle, as a page that is scrolled

`solva/cycle/` is a test page, on request ("instead of creating it in video form, create it in a website form"). Nothing links to it and it is not on the live site. Its screens are cut from the same takes: `cycle-takes.js`, then

    python3 tools/stories/cycle-web.py work/raw/cy

What the website's own chat passed on, and it follows: about a screen and a half of scrolling a feature, a top speed on a phone, one thing becoming the next. The ring is the thing it all comes out of. Not wanted: a phone that slides in from nowhere or drops out of the frame, an orange page, one zoom for everything.
