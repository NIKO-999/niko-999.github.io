# The scores

Asked for on 31 December 2026: "We need to create more cinematic sounds because we keep using the same one in every single video." Every film before it had a low D, deep hits a few seconds apart and one big one.

    apt-get install fluidsynth musescore-general-soundfont-lossless
    python scores.py NAME ../widgets/cues.json out.wav

| NAME | What it is |
|---|---|
| `piano` | First Light. A piano alone, then a cello, then everybody. E flat. No drum until the icon |
| `clock` | Running Out. A clock and strings that never stop, a row of the orchestra more at each cue. C minor, home in C major |
| `drums` | The Pack. Hand drums in a big room and low brass. E minor, the heaviest |
| `choir` | Cathedral. An organ going round in threes, voices, one bell on each cue. G minor, up into B flat |
| `night` | Night Drive. No orchestra: synth bass, a plucked line, a kick. F sharp minor, up into A |

- **For another film** write its `cues.json`: how long it is (`T`), five moments (`hits`), the icon (`big`), the fade (`out`) and what the film itself makes a noise with (`sfx`: flame, tap, air, sand). The music is laid round those, bars counted back from the icon, and bent by a few per cent at most so every moment falls on a beat.
- **A new film does not take the last one's score.**
- `band.py` is the instruments. The recorded ones are the MuseScore General sounds, whose licence (MIT, some of it public domain) lets a recording made with them go in an advert. Nobody here can hear it, so each instrument is set to a measured loudness.
