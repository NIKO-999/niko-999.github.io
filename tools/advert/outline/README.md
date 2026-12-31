# Drawn, then real

A cinematic film for Solva by Part 1 of the "Solva ad rules": 15.7 seconds, no voice, one shot, one thing shown. Asked for on 31 December 2026 ("using the solva ad rules, show me a cinematic one").

1. **0 to 2.7** Grains of sand so close you cannot say what they are, one light passing behind them. No orange yet.
2. **2.7 to 3.1** The light has gone. Black.
3. **3.1 to 6** Two ends of one line of sand run round the edge of a phone and meet; more of it settles as the app's own words.
4. **6 to 6.5** Nearly black.
5. **6.5** The hit: it is real, and the colour is let in.
6. **6.5 to 9.5** The phone hardly moves, the light goes across it, and one set is ticked. It is a PR.
7. **9.5 to 10.9** What the app shows lifts off as sand, and it is black again.
8. **10.95** The biggest hit: the sand is the icon. A last light goes once round its edge, Solva slides out, one line under it.
9. **15.2** The first close-up comes up under the name, so the last frame runs into the first.

`times.py` holds every moment and the drawing, the ending and the music all read it. `screens.js` films the real app (made-up record), `draw.py` draws, `cut.py` finishes, `sound.m4a` is its music, made by `score.py` out of an organ and choir score that is in commit 867f02d2 and has since been turned down ("those musics sound bad"). To draw it sharp: put `outline` in `../draw.json` and push.
