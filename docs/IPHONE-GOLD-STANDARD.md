# The gold standard iPhone

Read this before showing an iPhone in any video, ad, website, mock-up or App Store picture for Solva or Solva Food.

The owner saw it on 25 December 2026 and said:

> "When you finish creating that iPhone, make this the golden standard. If we need to use any videos, we'll go to that file."

![The phone at six angles](iphone-standard.webp)

**Use this phone. Do not draw another one**, in CSS, SVG or a new 3D model. Flat grey slabs, a bare see-through body and a thin phone were each turned down as looking fake.

## The file

`tools/iphone/phone3d.js` is the whole phone: metal, buttons, cameras, port and the light on it. It needs `lift/three.min.js` (three.js r128) and nothing else. No logo and no brand text, on purpose.

    const phone = PHONE3D(renderer);         // { group, screen, island, glass, setAccent, dispose }
    phone.screen.material.map = texture;     // the app's screen
    phone.setAccent('#a35aed');              // the app colour: one soft reflection, low on the left edge
    scene.add(phone.group);

- The lit screen is exactly 1 wide by 2.163 tall, at z = 0, so a live web page can be laid over it to the pixel.
- Renderer: `sRGBEncoding`, `ACESFilmicToneMapping`, exposure 1.12. Brighter than that turns the graphite silver.
- Add no lights of your own to its scene: it brings its light with it, and another one washes out the back.
- Turn the phone, not the camera. That is what makes the light slide along the metal.
- Hide `island` if the screen draws its own, and `glass` while a live page sits on top.
- The screen picture must not be see-through, or stray colour shows in its clear parts.

## Pictures and videos

    node tools/iphone/shot.js screen.png out "6,-28,2" "42,0,-28"        # a still at each angle
    TURN=90 node tools/iphone/shot.js screen.png out "7,28,-2"           # 90 frames of one full turn
    ffmpeg -framerate 30 -i out/turn-%04d.png -pix_fmt yuv420p turn.mp4  # with BG=#000 set on the line above

The options are at the top of `shot.js`: size, how big the phone is, ground, app colour.

## How the owner likes it shown

- On an angle, not face on: turned 20 to 30 degrees, or tipped right back with the app's cards lifting off the glass. Face on is fine now and then.
- Not zoomed in. Leave room round it.
- Thick on purpose: .17 of its width, where a real one is about .12. Keep it.
- No fake shine: no moving glint, no sparkle.
