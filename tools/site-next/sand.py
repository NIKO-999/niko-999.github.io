"""Copies the app's sand (`lfSand` in lift/index.html) into site/sand.js, so the site draws the very same grains.
Run it again when that painter changes:  python3 tools/site-next/sand.py"""
import os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
s = open(os.path.join(R, 'lift', 'index.html'), encoding='utf8').read()
a = s.index('var lfSand = {'); b = s.index('\n};\n', a) + 4
body = s[a:b]
rand = re.search(r'\n  rand: (function \(s\) \{.*?\}; \}),\n', s[s.index('var lfAsh = {'):]).group(1)
fing = re.search(r'\nfunction lfSandFinger\(cv\) \{.*\n', s).group(0).strip()
body = re.sub(r'\n?[ ]*/\*.*?\*/', '', body, flags=re.S).replace("className = 'lf-agl'", "className = 'agl'")
out = ("/* THE APP'S OWN SAND, copied by tools/site-next/sand.py out of lift/index.html: do not edit it here */\n"
       "window.SAND = (function () {\n"
       "function lfReduced() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }\n"
       "var lfAsh = { rand: " + rand + ", col: function () { return [255, 107, 53]; } };\n"
       + body + fing + "\n"
       "document.addEventListener('visibilitychange', function () { if (!document.hidden && lfSand.gl) lfSand.drop(); });\n"
       "lfSand.finger = lfSandFinger; return lfSand;\n})();\n")
open(os.path.join(R, 'tools', 'site-next', 'site', 'sand.js'), 'w', encoding='utf8').write(out)
print(len(out))
