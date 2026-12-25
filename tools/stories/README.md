# The Instagram stories

Two packages, on request: **Solva** and **Solva Food**, which ends on **Coming soon** because it is not out yet. Each is six pictures and a 14 second silent film, 1080 x 1920, in Ember. The owner sent another company's ad (two phones standing on a studio floor, a big line over them, a button under) and said to "use it as inspiration, not completely copy it", with the gold standard iPhone and "our language". So the floor and the pair are the idea taken; the black page, the light, the letters, the words and the phone are Solva's.

    DIR=work node tools/stories/food.js                 # Solva Food's screens, off the real app
    OUT=work/raw node tools/appstore/screens.js home,coach,split,plans,trend
    # and into work/raw: bar-dark.png (tools/ads/bar.js), watch-front.png and watch-back.png (tools/watch/watch.py)
    DIR=work node tools/stories/stills.js               # the twelve pictures, in work/out
    DIR=work node tools/stories/film.js food            # the frames, in work/film
    ffmpeg -framerate 30 -i work/film/food/%04d.png -vf tpad=stop_mode=clone:stop_duration=1 -c:v libx264 -crf 15 -preset slow -pix_fmt yuv420p -movflags +faststart food.mp4

**The cycle film** is one of its own, on request, "to get to understand how it works". It was made three times. The first lifted a few flat cards off the phone: "surely there's better animation we can do", "the accent colour a little bit more", "there's more we can add". The second built the days and bars as solid blocks and stopped looking like Solva: "make sure it's still looking like the app ... we just really want to showcase all of the features". So in the third everything that moves is a piece of the real app: the ring, the press on Log period, the icons, the coach, the next 7 days, patterns, when you lift most, the month, every cycle, adding past periods and the recap, one after another. The page stays black with an orange glow behind the phone, on request; flooding it Ember was tried and turned down ("I don't like that orange background. It's terrible"). No Download today in it, on request: it ends on the name.

Nothing in it is redrawn by hand. `cycle-app.js` films the app being used and `cycle-pages.js` photographs the other pages; both write down where each card is, and `cycle-scene.js` cuts them out from that. The person is invented.

    DIR=work node tools/stories/cycle-pages.js         the other pages, and where each card on them is
    DIR=work node tools/stories/cycle-app.js            # the app, filmed
    DIR=work node tools/stories/cycle.js 4 0            # a quarter of the frames, in work/film/cycle

`list.js` is every line and screen. `stage.html` is the studio: `pose` stands the phones up and draws them again upside down for the floor.

- Nothing that matters is above 250 or below 1680, where Instagram puts its own things. The button is where a link sticker goes over it.
- The name comes out to the right from behind its icon, as everywhere.
- The screens change while a phone has its back to you.
- The type is the website's to the letter, on request ("That's the text I want", of its last screen): Inter at 700, flat colour, one grey line under it. The first set had a heavy gradient with a glow, an outlined Coming soon tag, orange pills and a thick button: "it looks cheap and tacky". A step lighter was tried after that, and this was asked for.
- Download today is only on the last one, under the name, on request.
- "Coming soon" is only on the last one, under the headline, on request, and never on the way through.
- It ends on a headline, its grey line, and the icon with the name coming out from behind it, on plain black. The website's ring of light was tried there and taken out: "it doesn't need to be in the eclipse, I just like that text".
- What may be said: free, for iPhone. Not "No ads", which was taken off the website on request. Nothing about accounts. The Ember look needs the update after 1.21 to be out.
