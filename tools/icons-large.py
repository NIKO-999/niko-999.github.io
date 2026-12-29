"""The icon in each colour at 360 px, for where the app shows it large (the opening): cut down from the iPhone's own
1024s that `node tools/make-icons.js colours` makes. python3 tools/icons-large.py  (needs Pillow)"""
import pathlib
from PIL import Image
R = pathlib.Path(__file__).resolve().parent.parent
for f in sorted((R / 'ios-wrapper/assets/icons').glob('AppIcon-*.png')):
    Image.open(f).convert('RGB').resize((360, 360), Image.LANCZOS).save(R / 'lift/icons' / (f.stem[8:].lower() + '-l.webp'), quality=90, method=6)
