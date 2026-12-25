# The Instagram stories

Two packages, on request: **Solva** and **Solva Food**, which says **Coming soon** on every one because it is not out yet. Each is six pictures and a 14 second silent film, 1080 x 1920, in Ember. The owner sent another company's ad (two phones standing on a studio floor, a big line over them, a button under) and said to "use it as inspiration, not completely copy it", with the gold standard iPhone and "our language". So the floor and the pair are the idea taken; the black page, the light, the letters, the words and the phone are Solva's.

    DIR=work node tools/stories/food.js                 # Solva Food's screens, off the real app
    OUT=work/raw node tools/appstore/screens.js home,coach,split,plans,trend
    # and into work/raw: bar-dark.png (tools/ads/bar.js), watch-front.png and watch-back.png (tools/watch/watch.py)
    DIR=work node tools/stories/stills.js               # the twelve pictures, in work/out
    DIR=work node tools/stories/film.js food            # the frames, in work/film
    ffmpeg -framerate 30 -i work/film/food/%04d.png -vf tpad=stop_mode=clone:stop_duration=1 -c:v libx264 -crf 15 -preset slow -pix_fmt yuv420p -movflags +faststart food.mp4

`list.js` is every line, screen and pill. `stage.html` is the studio: `pose` stands the phones up and draws them again upside down for the floor.

- Nothing that matters is above 250 or below 1680, where Instagram puts its own things. The button is where a link sticker goes over it.
- The name comes out to the right from behind its icon, as everywhere.
- The screens change while a phone has its back to you.
- A pill never covers words.
- What may be said: free, only for iPhone, no ads. Nothing about accounts. The Ember look needs the update after 1.21 to be out.
