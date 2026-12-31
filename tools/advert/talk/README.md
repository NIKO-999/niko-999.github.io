# The talking adverts: ten seconds and a voice

Asked for on 31 December 2026: "Just make me a quick advert. Doesn't need to be crazy. Just make it like 10 seconds", with somebody talking over it. One idea, one shot: what you lifted last time, and what you are going for today.

The figures are sand and stand up off the phone. Each is whole as the voice says it. The phone is the gold standard one, the screens are the real app, and it ends on the icon.

1. The voice is `take.py`, the whole of the words in one go. It was `say.py` a line at a time ("the note, it just doesn't change"), then `act.py`, a melody drawn for each line ("it changes the tonality, but it doesn't make sense"); both were turned down, and `say.py` now only makes the few seconds `take.py` copies its sound from. **The words run on the way people talk.** Six tiny sentences sounded like a robot whoever said them.
   Now: "You can't even remember what you lifted last week, can you? Well, Solva can. You did eighty, so today you're going for eighty two and a half."
   `python retime.py take_13.wav` listens for when each word is said and sets the film's seconds and its captions by it.
2. `node app.js scr 46` films the app.
3. The film's own seconds are `K` and the words are `CAP`, at the top and the foot of `scene.js`. Both come off `t.json`: a figure starts about 0.2 s before its line. Keep `K` in `k.json` as well, for the music.
4. `node film.js fr 0-321`, or four at a time with a share each. `node film.js st still 0,5.2,9.7` is for looking.
5. `python music.py` makes the music, turns it down under the voice, and writes `mix.wav`. Then ffmpeg joins them at -15 LUFS.

What cost a retake: grains left behind on the glass once a figure had gone (`da` is held to 1), the icon washed out while the sand turned smooth (it is drawn whole first, then faded), and "Tick it", which a machine listening heard as "Take it". Have the words read back before drawing anything.
