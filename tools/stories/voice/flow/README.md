# A voice that flows like somebody's reel

Asked for on 2 January 2027, with a screen recording of another maker's talking reel: "analyze this video exactly. The voice, his tonality, the way that it flows ... it's not just one straight tone", "copy that exact flow to a T". What is copied is **how he talks**: when each phrase starts, how long it lasts, the pause after it, and the line his pitch draws. **Not his voice.** He is a real person; the sound is our own made voice (`tools/advert/talk/ref.flac`), and `who.py` is there to show it stayed ours. His recording is not kept here, only `flow-sheet.json`: times, pitch and loudness, a phrase a row.

What the reel measured: short phrases, one to a picture, each on a different note and moving a different way. The first line almost an octave up and level, list items flat and low with one that climbs, a question that shoots up, answers that fall. About 0.7 s between the first lines, 0.26 s as the list speeds up, one hold of 3.2 s for the picture.

Our words are written to the same beat, a phrase for a phrase (`lines.txt`).

1. `python sep.py reel.wav his.wav` lifts his voice off the music (an open separation model, Kim_Vocal_2.onnx, in `sep/voc.onnx`). `python flow.py his.wav` prints the flow.
2. `python turbo2.py k "$(cat lines.txt)" his-first-13s.wav ref.flac 1,2,3` says our words many times (Chatterbox Turbo, run here: its files in `tb/`). His clip only leads the manner of the writing; the decoder draws our voice. "!" and "?" in the words matter: they are what made a take start high or climb.
3. `python seg.py lines.txt k_1.wav ...` finds each phrase in each take and has its words read back.
4. `python fit.py flow-sheet.json out.wav k_*.wav ...` picks, for each phrase, the take that says it most like him, then sets it in his time and moves its pitch onto his line (Praat, overlap-add, so the sound of the voice is not changed). `EXCL=1:d_44` leaves a take out of a phrase: squeezed to fit, one "Get" was heard as "Can't". Have the result read back every time.
5. `python cmpflow.py his.wav out.wav` puts the two side by side. The first one came out 2 ms apart on starts, 14 ms on lengths and about a semitone apart on pitch. A second agent then measured it again with its own code, on request.

A pitch reader can be fooled: a blip of 170 to 310 Hz on an "s", or a creak at 70 Hz at the end of a line, is not the voice going there.
