"""The screens the scroll page (solva/cycle) needs, out of the takes of cycle-takes.js: the moment before and after each press and nothing else.
   python3 tools/stories/cycle-web.py <raw/cy> ; writes solva/cycle/shots/*.webp and solva/cycle/data.js"""
import json, sys, os
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
RAW, OUT = sys.argv[1], 'solva/cycle/'
S = {'ring': [183], 'start': [58, 141], 'log': [159], 'feel': [34, 70, 94, 124, 213], 'coach': [73, 154, 249], 'hold': [153], 'rest': [73, 171], 'end': [46, 159], 'soon': [141], 'next': [159], 'pattern': [189],
     'month': [147], 'week': [46, 97, 165], 'strong': [159], 'graph': [82, 136, 207], 'list': [88, 177], 'recap': [159], 'past': [40, 85, 124, 183], 'yours': [28, 76, 124, 207]}
r = lambda v: [round(x, 1) for x in v] if v else None
D, jobs = {}, []
for n, l in S.items():
    j = json.load(open(f'{RAW}/{n}.json')); L = []
    for k, i in enumerate(l):
        f = f'{n}{k}.webp'; jobs.append((f'{RAW}/{n}/{j["map"][i]:03d}.jpg', OUT + 'shots/' + f)); L.append({'f': f, 'r': r(j['rect'][i]), 'p': [r(p) for p in (j['parts'][i] or [])] if j['parts'] else []})
    D[n] = {'s': L, 'taps': [r((t.get('r0') or t['r'])) for t in j['taps']], 'info': j.get('info')}
    if n == 'coach': D[n]['says'] = [x['w'] for x in j['says']]
D['days'] = json.loads(os.popen("node -e \"console.log(JSON.stringify(require('./tools/stories/cycle-takes.js').DAYS()))\"").read())
def go(q): Image.open(q[0]).convert('RGB').save(q[1], quality=80, method=5)
with ThreadPoolExecutor(4) as p: list(p.map(go, jobs))
b = Image.open(RAW + '/../bar-dark.png').crop((0, 0, 1206, 192)); b.save(OUT + 'shots/bar.webp', quality=90)
open(OUT + 'data.js', 'w').write('window.CYCLE=' + json.dumps(D, separators=(',', ':'), ensure_ascii=False) + ';')
print(len(jobs), 'screens', sum(os.path.getsize(q[1]) for q in jobs) // 1024, 'KB', {k: v['taps'] for k, v in D.items() if k != 'days' and v['taps']})
