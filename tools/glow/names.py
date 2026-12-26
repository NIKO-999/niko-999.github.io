"""ONE NAME, ONE MEANING. A class that a script puts on and takes off, and that the sheet also dresses entirely on its own (".still{display:none}", ".in{opacity:0}"), reaches every other thing wearing it: the calendar went invisible that way, and the friends' ring. Such a name may be worn by one kind of thing only.   python3 names.py [folder]"""
import collections
import os
import re
import sys
D = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'site')
css = re.sub(r'/\*.*?\*/', '', open(D + '/site.css').read(), flags=re.S)
js = open(D + '/site.js').read()
html = open(D + '/index.html').read()
alone = collections.defaultdict(list)
for sel, body in re.findall(r'([^{}]+)\{([^{}]*)\}', css):
    for one in sel.split(','):
        m = re.fullmatch(r'\s*(?:\.js |html |body |main )?\.([\w-]+)(::?[\w-]+)?\s*', one)
        if m:
            alone[m[1]].append(body[:70])
made = set(re.findall(r"classList\.(?:add|toggle|remove)\('([\w-]+)'", js))
written = collections.Counter()
for q in re.findall(r'class="([^"$]*)', html + js):
    for c in q.split():
        written[c] += 1
bad = 0
for c in sorted(made):
    if c in alone and c != 'up':   # .js .up is how words wait to come in: that is all it is put on for
        bad += 1
        print('FAIL', '.' + c, 'is put on by the script and dressed on its own:', alone[c][0], '| written in', written[c], 'places')
print('FAIL' if bad else 'all right', len(made), 'names put on by the script,', len(alone), 'dressed on their own')
sys.exit(1 if bad else 0)
