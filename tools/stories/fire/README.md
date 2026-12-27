# Solva Food, coming soon: light, then fire

17.5 seconds, 1080 x 1920, 30 a second, with sound. Asked for off another app's teaser as inspiration ("that cinematic feel"), with "no colors and then it goes into the colors", and the icon "animated like a real fire type thing". One take, no cuts.

- 0 to 9.8 s, no colour at all: white light runs along the edges of the real icon's flame, over both tips and into the barbell, then the camera draws back.
- 10 s: it catches from the bottom, and that is the first colour. The fire is a fluid simulation off the flame's own outline.
- 11.5 s: the icon forms round it. 13.2 s: the name comes out from behind it, as everywhere. 14.7 s: Coming soon, plain and grey, only here.
- The sound is made from nothing (`sound.py`), so there is no one else's music in it: a low D, a boom as the light flares at 2, 5 and 8 s, a swell, the fire at 10 s, a chord for the name.

Copy the folder somewhere to work in, then, in it (needs `bpy`, `opencv-python-headless`, `scipy`, `OpenEXR`, and playwright for the two .js files):

    node mark.js 1 && python3 outline.py && node name.js
    python3 edge.py full 1080 20 $(seq 0 296)     # the dark part, about an hour on four cores
    python3 fire.py fire.npy 7.6 && python3 sound.py s1.wav
    python3 join.py out 1080 all
    ffmpeg -framerate 30 -i out/%04d.png -i s1.wav -c:v libx264 -crf 15 -preset slow -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart out.mp4
