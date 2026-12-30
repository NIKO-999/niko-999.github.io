#!/usr/bin/env python3
"""Solva Food's website is drawn by the app's own code: this cuts the ball of sand, the ring and the lines of light out of
fuel2/index.html into fuel2/about/app.js. Run it again whenever one of them changes in the app, and never edit app.js by hand.

    python3 tools/food-site/parts.py
"""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
s = open(os.path.join(R, 'fuel2/index.html')).read()

def fn(name):
    i = s.index('\nfunction ' + name + '(') + 1
    first = s[i:s.index('\n', i)]
    if first.rstrip().endswith('}') and first.count('{') == first.count('}'): return first
    return s[i:s.index('\n}\n', i) + 2]

def var(name):
    i = s.index('\nvar ' + name + ' = ') + 1
    return s[i:re.compile(r';\n(?=\S|\n)').search(s, i).end()].rstrip()

icons = []
for k in ['flame', 'target', 'bolt', 'dumb', 'scale', 'drop', 'bowl', 'camera', 'check', 'bell', 'copy', 'mic', 'scan', 'label', 'x']:
    icons.append(re.search(r"(?m)^  (" + k + r": '<svg.*?</svg>')", s).group(1))

out = """/* CUT OUT OF THE APP by tools/food-site/parts.py. Do not edit: change fuel2/index.html and run that again. */
/* the ball stands still while it is off the screen: its clock is the page's, which can be stopped */
window.FOOD = (function () {
  var rafs = [], on = true, real = window.requestAnimationFrame.bind(window);
  function requestAnimationFrame(f) { if (on) return real(f); rafs.push(f); return 0; }
  function run(v) { if (v === on) return; on = v; if (v) { var q = rafs; rafs = []; q.forEach(function (f) { real(f); }); } }
  function fuReduced() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
var fuRgbs = {}, fuAccN = null;
""" + '\n'.join([fn('fuRgb'), fn('fuRgbOf'), fn('fuAcc'), var('ORB_V'), fn('fuGrains'), fn('fuBallPts'), fn('fuOrbGl'), fn('fuRingDraw'), fn('fuChartDraw')]) + """
  var IC = {
""" + ',\n'.join('  ' + i for i in icons) + """
  };
  return { ball: fuOrbGl, ring: fuRingDraw, chart: fuChartDraw, run: run, ic: IC };
})();
"""
open(os.path.join(R, 'fuel2/about/app.js'), 'w').write(out)
print('fuel2/about/app.js', len(out))
