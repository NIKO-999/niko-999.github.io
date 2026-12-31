# The gold standard for coming soon videos

Read this before making any video that says something is coming soon.

The owner watched the finished film on 29 December 2026 and said:

> "That should be the golden standard for coming soon videos"

![Nine moments of the film](coming-soon-standard.webp)

It is 26.8 seconds, 1080 x 1920, 30 a second, with its own music. `tools/advert/make.sh <folder>` makes it again from nothing, and `tools/advert/README.md` says how each part is made. The film itself is not in here, because this repository is public: it is posted only when the owner posts it.

## What was asked for, in the owner's words

- "Cinematic feel"
- "Slow and clean"
- "The cinematic music"
- "It feels premium. Be creative with it and make our own thing."
- "I love it just want it sharp"
- "I don't want maya in it at all"

## The shape of it

1. **One small thing, close, in the dark.** A single grain of sand. You cannot tell what it is yet.
2. **It opens out.** The camera comes back slowly and there are hundreds.
3. **A few glimpses of the real thing**, two to three seconds each, half in shadow: the phone waking, a set ticked, the Friends ring. Never a tour of every feature.
4. **The app's own thing becomes the ending.** The kilos in sand lift off the glass, streams come out of the dark, and it is the icon. Nothing is cut to: one becomes the next.
5. **One big moment, on the biggest hit of the music.** It is the only sudden change in the film.
6. **The name, then two short lines.** Solva slides out from behind the icon, then what is coming ("The new look."), then "Coming soon." It holds for a second and a half and fades to black.

A new one keeps this shape, this pace and this ending, with its own idea for the small thing at the start and for what turns into the icon. It is not this film with other words on it.

## The rules

- **"Coming soon" is only at the very end**, under the name, in plain type in the app colour. Never on the way through, never in a box or a tag, no thick button, no gradient letters.
- **Black, with the app colour as light.** Never a page full of orange.
- **The name is drawn the one way**: Inter at 650, tight, with a soft light behind it, sliding out from behind the icon.
- **The phone is the gold standard one** (`docs/IPHONE-GOLD-STANDARD.md`), on an angle.
- **The screens are the real app** over a made-up record. The workout is Strength & Conditioning, written whole, and no friend is called Maya.
- **Words stay clear of a story's own buttons**: nothing that has to be read in the top 200 or the bottom 300.
- **The music is ours, and not the last film's**: "we keep using the same one in every single video" (31 December 2026). It stays in the first film's deep, dark sound (a piano, a choir, hand drums and a synth were turned down) but is not the same music with other notes ("They all sound the same"): `tools/advert/sound`. The first film's is: one low note, hits about five and a half seconds apart, a breath of quiet, then the biggest hit as the icon lands. About -17 LUFS, never over -1 dB.

## Sharp means

- Every part of the app is drawn at full size, never made small and blown up. Only loose sand in the dark may be smaller.
- What there is to read is in focus while it is there to be read. In the first sharp cut "kilos lifted, all time" was soft down one side and was drawn again.
- Very little film speckle (`.005` in `cut.py`): at `.013` it made small words look soft.

## Before it is sent

- Send a small rough cut first, and draw it at full size once the owner likes the movement. Full size is about four hours.
- Take the finished film apart and look at every second of it and at every change of shot.
- Look for doubled frames as well as jumps. A shot that started on half a frame showed every other frame twice, which reads as a stutter: `cut.py` counts frames with `floor` and never rounds.
- Nobody here can hear it. Say so, and ask for it to be played with the sound on.
