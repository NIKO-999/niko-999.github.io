# The newest simulated iPhone Pro this Mac has: its ID on the way out, its name in the log. xcrun simctl list devices available -j | python3 newest-iphone.py
# IOS=26: the newest of that one.
# By the first two numbers after iOS- and nothing past them: Xcode 27 also writes which phones a system is for after its number.
import json, os, re, sys
d = json.load(sys.stdin)['devices']
k = {r: tuple(int(n) for n in m.groups()) for r in d for m in [re.search(r'iOS-(\d+)-(\d+)', r)] if m}
l = [(k[r], x['udid'], x['name'], r) for r in sorted(k, key=k.get) if not os.environ.get('IOS') or k[r][0] == int(os.environ['IOS']) for x in d[r] if x['name'].startswith('iPhone') and 'Pro' in x['name'] and 'Max' not in x['name']]
if not l: sys.exit('no iPhone here: ' + ', '.join(d))
print(l[-1][1]); print('on', l[-1][2], l[-1][3], file=sys.stderr)
