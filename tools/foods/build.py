"""Two plain text lists for the app: places-and-plain-food (official tables, AUSNUT) and shop (Open Food Facts, ODbL).
A line is name, brand, unit, kJ, protein, carbs, fat, servings, barcode, other names; unit g or m is per 100, sN is one serve of N g (0 unknown)"""
import json, re, csv, collections, statistics, sys, os
D = os.path.dirname(os.path.abspath(__file__)) + '/'; RAW = sys.argv[1].rstrip('/') + '/'; OUT = sys.argv[2].rstrip('/') + '/' if len(sys.argv) > 2 else D + '../../fuel2/'
def nf(x, d=1):
    s = ('%.*f' % (d, x)).rstrip('0').rstrip('.') if d else str(round(x)); return s or '0'
def tidy(s): return re.sub(r'[\t\n\r|=]', ' ', re.sub(r'\s+', ' ', s)).strip()
eat = []
exec(open(D + 'picks.py').read()); exec(open(D + 'aka.py').read()); print('names with no row', set(A) - {x[0] for x in P})
F, M, cl = json.load(open(RAW + 'aus.json'))
CUP3 = '1 regular=350|1 small=240|1 large=470'
used = set()
for nm, aka, src, sv in P:
    parts = [(src, 100)] if isinstance(src, str) else src; W = sum(w for _, w in parts); v = [sum(float(F[i][k] or 0) * w for i, w in parts) / W for k in 'epcf']
    if isinstance(src, str): used.add(src)
    i0 = parts[0][0]; ml = i0[:2] in ('11', '29', '21') or i0[:3] in ('198', '201', '202', '203', '204', '205'); d = 1
    if ml: d = next((float(m[-2]) for m in M.get(i0, []) if m[1] == 'density'), 1); v = [x * d for x in v]
    sv = CUP3 if sv == 'cup' else sv; u = ' ml' if ml else ' g'
    t = '|'.join('%s \u00b7 %s%s=%s' % (a.split('=')[0], a.split('=')[1], u, a.split('=')[1]) for a in sv.split('|'))
    aka = A.get(nm, '')
    eat.append([nm, '', 'm' if ml else 'g', nf(v[0], 0), nf(v[1]), nf(v[2]), nf(v[3]), t, '', aka])
npick = len(eat)
def eats(rows):
    for x in rows:
        g = x['g']; sv = x['s']
        if g: s = '|'.join('%s%s=%s' % (l if '\u00b7' in l else l, '' if '\u00b7' in l else ' \u00b7 %d g' % round(g * m), nf(g * m, 0)) for l, m in sv)
        else: s = '|'.join('%s=%s' % (l, m) for l, m in sv)
        eat.append([tidy(x['n']), x['b'], 's%d' % g, str(x['k']), nf(x['p']), nf(x['c']), nf(x['f']), s, '', x.get('a', '')])
# McDonald's and KFC from their own pages' figures; KFC prints kilojoules and nothing else, and its rows say so
for fn, b in (('mcd.txt', 'McDonald\u2019s'), ('kfc.txt', 'KFC')):
    for l in open(D + fn, encoding='utf-8'):
        a = (l.rstrip('\n').replace('\\u00e9', '\u00e9') + '|||||||').split('|'); n = tidy(a[0]).replace(" 'n' ", ' \u2019n\u2019 ')
        if b == 'KFC': g, ml, kj, p, f, c, sv, aka = 0, False, float(a[1]), 0, 0, 0, a[2], a[3]; n += ' (calories only)'
        else: ml = a[1][0] == 'v'; g = int(a[1].lstrip('v')); kj = float(a[2]) * 4.184; p, f, c = map(float, a[3:6]); sv, aka = a[6], a[7]; assert abs(17 * p + 17 * c + 37 * f - kj) < max(30, .09 * kj), n
        u = ' ml' if ml else ' g'; sv = [x.split('=') for x in sv.split(';')] if sv else [['1 serve', '1']]
        t = '|'.join('%s%s=%s' % (q, ' \u00b7 %d%s' % (round(g * float(m)), u) if g else '', nf(g * float(m), 1) if g else m) for q, m in sv)
        eat.append([n, b, ('v' if ml else 's') + str(g), nf(kj, 0), nf(p), nf(c), nf(f), t, '', aka])
PL = json.load(open(D + 'places.json', encoding='utf-8')); eats(PL['first'])
# the second lot of places. What Costco sells under a maker's own name is a packet and goes with the packets
PLACES = {'Starbucks', 'Boost Juice', 'Crust', 'Bakers Delight', 'Sushi Hub', 'Schnitz', '7-Eleven', 'Yo-Chi', 'Red Rooster', 'Roll\u2019d', 'Krispy Kreme', 'Kirkland Signature'}
MORE = PL['second']; FIRST = ('Original Glazed Doughnut', 'Mango Magic, original', 'Roast chicken, whole')
for x in MORE:
    # Yo-Chi's toppings are toppings, and nobody saying strawberries means theirs
    if x['b'] == 'Yo-Chi' and not re.search('soft serve|take home', x['n']): x['n'] = re.sub(r'^Fresh ', '', x['n']) + ' topping'
    if x['b'] == '7-Eleven' and x['n'].startswith('Cola Slurpee'): x['a'] = 'slurpee;coke slurpee;coca cola slurpee'
eats(sorted((x for x in MORE if x['b'] in PLACES), key=lambda x: x['n'] not in FIRST))
COSTCO = [x for x in MORE if x['b'] not in PLACES and x['g']]
nchain = len(eat)
# AUSNUT 2023 (FSANZ, CC BY 4.0)
CUP = '1 regular \u00b7 350 ml=350|1 small \u00b7 240 ml=240|1 large \u00b7 470 ml=470'
MILK = [("regular fat cow", 'full cream milk', ''), ("reduced fat cow", 'light milk', 'hilo reduced fat'), ("skim cow", 'skim milk', 'skinny'), ('legume based milk', 'soy milk', 'soya'), ('cereal based milk', 'oat milk', 'rice milk'), ('nut based milk', 'almond milk', 'nut milk')]
cafe = 0; CAFE = []
for k, v in F.items():
    n = v['n']
    if not n.startswith('Coffee, flat white/cappuccino/latte, single shot') or 'decaf' in n: continue
    m = next((q for q in MILK if q[0] in n), None)
    if not m: continue
    d = 1.02
    for dr in ('Latte', 'Flat white', 'Cappuccino'):
        CAFE.append([MILK.index(m), dr + (', ' + m[1]), '', 'm', nf(v['e'] * d, 0), nf(v['p'] * d), nf(v['c'] * d), nf(v['f'] * d), CUP, '', ('coffee ' + m[2] + ' milk coffee').strip()]); cafe += 1
CAFE.sort(key=lambda x: x[0]); eat += [x[1:] for x in CAFE]; eat = eat[npick + 0:] + [] if False else eat
DROP = re.compile(r'(?i)^snake,|infant|toddler formula|breast milk|human milk|baby|supplement|\bfor making\b|uncooked, dry|dry mix|, dry powder|medical|enteral|thicken|unprepared|formula|^Coffee, flat white|as purchased')
def grams(k, v):
    out, liq, dens, first = [], False, 0, False   # the ordinary size goes first: a bagel was the mini one
    for m in M.get(k, []):
        q, words, g, vol = m[0], [str(w) for w in m[1:-2]], m[-2], m[-1]
        try: g = float(g)
        except (TypeError, ValueError): continue
        if words and words[0] == 'density':
            dens = dens or g; continue
        if not words or g <= 0 or g > 1500: continue
        w = [x for x in words if x.lower() not in ('none', 'mcdonalds', 'no nuts')]
        ord_ = any(re.match(r'(?i)(regular|medium)\b', x) for x in w)
        lab = w[0].replace(' or ', '/').split('/')[0].strip() + (', ' + ', '.join(w[1:]) if w[1:] else ''); lab = re.sub(r'\bsmall/mini\b', 'small', lab); lab = re.sub(r', not further defined|, single serve|, regular$', '', lab); lab = re.sub(r'(?i),? ?(McDonalds|Hungry Jacks?).*$', '', lab)
        out.insert(0 if ord_ and not first else len(out), ('%s %s' % (nf(float(q), 2) if float(q) != 1 else '1', lab), g)); first = first or ord_
    liq = bool(re.match(r'11|29|20[1-5]|21|198|191', k)) and dens > .85 and not re.search(r'(?i)powder|dry mix|condensed|base\b', v['n'])
    return out, liq, dens
# The survey's first measure is whatever it lists first: a cup of sugar, one pea. What goes on or in something is a
# spoon, and a small vegetable a half cup; its own measures stay behind that
SPOON = re.compile(r'(?i)^(sugar(?! snap)|syrup|honey|cream,|sauce,|dressing|mayonnaise|chutney|relish|jam|marmalade|spread|dip,|tahini|butter|margarine|oil,|dripping|ghee|lard|mustard|vinegar|paste|topping|molasses|curry paste|stock|lemon butter|custard powder|wasabi|horseradish)')
TSP = re.compile(r'(?i)^(sugar(?! snap)|spice|herb|salt|pepper,|cinnamon|yeast extract|wasabi|mustard|vinegar|extract)|dried, ground')
def usual(k, n, sv, liq):
    if liq: return sv
    if SPOON.search(n) or TSP.search(n):
        own = [x for x in sv if 'spoon' in x[0].lower()]; rest = [x for x in sv if 'spoon' not in x[0].lower()]
        su = n.lower().startswith('sugar'); add = [('1 tablespoon', 15 if su else 20), ('1 teaspoon', 4 if su else 5)]
        add = [x for x in add if not any(x[0].split(' ')[1] in y[0].lower() for y in own)]
        return sorted(own + add, key=lambda x: x[1], reverse=not TSP.search(n)) + rest
    if k[:2] in ('24', '25') and sv and sv[0][1] < 12 and not re.search('(?i)chip|crisp|gem', n): return [('1/2 cup', 75)] + sv
    if re.match(r'(?i)seed,|nut, ', n) and not any(re.search('(?i)handful|spoon|cup', l) for l, g in sv): return [('1 tablespoon', 12)] + sv
    return sv
base = 0; seen = set()
for k, v in F.items():
    n = tidy(v['n'])
    if k in used or DROP.search(n) or v['e'] in (None, '') : continue
    e, p, c, f = float(v['e']), float(v['p'] or 0), float(v['c'] or 0), float(v['f'] or 0)
    if e < 1 and p + c + f < .1: continue
    n = re.sub(r', not further defined$', '', n); n = re.sub(r'(?i), (commercial|ready to eat|regular|all types)$', '', n)
    sv, liq, dens = grams(k, v); sv = usual(k, n, sv, liq)
    if n.lower() in seen: continue
    seen.add(n.lower())
    if liq:
        d = dens or 1; e, p, c, f = e * d, p * d, c * d, f * d
        s = [(l, g / d) for l, g in sv] or []
        if not s: s = [('1 cup', 250), ('1 glass', 200)] if not re.search(r'(?i)sauce|oil|syrup|cream|dressing|spirit|liqueur|wine|vinegar|extract', n) else [('1 tablespoon', 20)]
        if re.search(r'(?i)^wine|sherry|port', n): s = [('1 glass', 150)] if re.search('(?i)^wine', n) else [('1 glass', 60)]
        elif re.search(r'(?i)^beer', n): s = [('1 schooner', 425), ('1 stubby', 375), ('1 pint', 570)]
        elif re.search(r'(?i)spirit|liqueur|rum|vodka|gin|whisk', n): s = [('1 shot', 30)]
        elif re.search(r'(?i)^(coffee|tea|hot chocolate|chai)', n): s = [('1 small', 240), ('1 regular', 350), ('1 large', 470)]
        t = '|'.join('%s \u00b7 %s ml=%s' % (l, nf(g, 0), nf(g, 0)) for l, g in s[:5]); u = 'm'
    elif not sv and .3 < dens < 1.3 and re.match(r'12|13|15|18|24|25', k) and re.search(r'(?i)dish|casserole|curry|stir-fry|salad|rice|pasta|noodle|risotto|cous|cereal|muesli|porridge|gnocchi|cannelloni|mashed|beans|lentil|soup|stew|quinoa', n): sv = [('1 cup', 250 * dens)]; t = '1 cup \u00b7 %s g=%s' % (nf(250 * dens, 0), nf(250 * dens, 0)); u = 'g'
    else: t = '|'.join('%s \u00b7 %s g=%s' % (l, nf(g, 0 if g >= 10 else 1), nf(g, 0 if g >= 10 else 1)) for l, g in sv[:6]); u = 'g'
    eat.append([n, '', u, nf(e, 0), nf(p), nf(c), nf(f), t, '', '']); base += 1
open(OUT + 'foods-eat.txt', 'w', encoding='utf-8').write('\n'.join('\t'.join(r).rstrip('\t') for r in eat))
# the shops
csv.field_size_limit(10 ** 9)
R = [l.rstrip('\n').split('\t') for l in open(RAW + 'off.tsv', encoding='utf-8')]; H = R[0]; ix = {c: i for i, c in enumerate(H)}
def g_(r, c): return r[ix[c]].strip() if len(r) > ix[c] else ''
def fl(r, c):
    try: return float(g_(r, c))
    except ValueError: return None
def titled(s):
    if len(s) > 3 and s.upper() == s and re.search('[A-Z]', s): s = s[:1] + s[1:].lower()
    return s[:1].upper() + s[1:]
S, why = [], collections.Counter()
# a listing with no maker very often has it in its name ("Helga's Soy and Linseed Bread"): the longest maker its name starts with
def flat(t): return re.sub(r'[^a-z0-9 ]', '', t.lower().replace('&', 'and')).strip()
MK = collections.Counter(); MKN = {}
for r in R[1:]:
    b = titled(tidy(g_(r, 'brands').split(',')[0]))[:32]
    if len(flat(b)) > 3: MK[flat(b)] += 1; MKN.setdefault(flat(b), collections.Counter())[b] += 1
WORD = {w for x in eat if not x[1] for w in flat(x[0]).split()}   # a food's own word is no maker found this way
MAKERS = {k: MKN[k].most_common(1)[0][0] for k, n in MK.items() if n >= 8 and not all(w in WORD for w in k.split())}
def maker(n):
    w = flat(n).split()
    for z in range(min(4, len(w) - 1), 0, -1):
        k = ' '.join(w[:z])
        if k in MAKERS: return MAKERS[k], ' '.join(n.split()[z:])
    return '', n
for r in R[1:]:
    n = tidy(g_(r, 'product_name')); b = tidy(g_(r, 'brands').split(',')[0]); code = g_(r, 'code').lstrip('0')
    if re.search('[\u0400-\u04ff\u0600-\u06ff\u0e00-\u0e7f\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]', n + b): why['not in our letters'] += 1; continue
    if not n: why['no name'] += 1; continue
    if not b:
        b, n = maker(n); why['no maker, found in its name' if b else 'no maker, kept without'] += 1
    if not re.match(r'^\d{8,14}$', code) or code[:1] == '2' and len(code) == 13: why['not a shop barcode'] += 1; continue
    p, c, f = (fl(r, k) for k in ('proteins_100g', 'carbohydrates_100g', 'fat_100g')); kj, kc = fl(r, 'energy-kj_100g'), fl(r, 'energy-kcal_100g')
    if None in (p, c, f): why['no macros'] += 1; continue
    if kj is None: kj = kc * 4.184 if kc is not None else fl(r, 'energy_100g')
    if kj is None: why['no energy'] += 1; continue
    al = fl(r, 'alcohol_100g') or 0; al = al if al <= 75 else 0   # printed by volume, and 29 kJ a gram
    fb = min(fl(r, 'fiber_100g') or 0, 50); m = 17 * p + 17 * c + 37 * f + 8 * fb + 23 * al
    if kc is not None and abs(m - kj) > max(45, .12 * kj) and abs(m - kc * 4.184) <= max(45, .12 * kc * 4.184): kj = kc * 4.184; why['its kJ wrong and its kcal right'] += 1
    if min(p, c, f) < 0 or p + c + f > 103 or kj > 3800 or m + kj < 20: why['impossible or nought'] += 1; continue
    if abs(m - kj) > max(45, .12 * kj): why['energy off its macros'] += 1; continue
    if len(n) < 3 or len(re.findall('[A-Za-z]', n)) < 3: why['no real name'] += 1; continue
    sq = fl(r, 'serving_quantity') or 0; ss = g_(r, 'serving_size').lower(); q = g_(r, 'quantity').lower()
    ml = bool(re.search(r'\d\s*(ml|l|litre)\b', ss)) or (not re.search(r'\d\s*(g|kg)\b', ss) and bool(re.search(r'\d\s*(ml|l|litre)\b', q)))
    n = titled(n)
    if n.lower().startswith(b.lower() + ' ') and len(n) - len(b) > 4: n = titled(n[len(b) + 1:])
    S.append(dict(n=n[:70], b=titled(b)[:32] if b else '', au='en:australia' in g_(r, 'countries_tags'), kj=kj, p=p, c=c, f=f, sq=sq if 1 < sq < 800 else 0, ml=ml, bc=code, cat=(g_(r, 'categories_en').split(',') or [''])[-1], sc=fl(r, 'unique_scans_n') or 0, ph=bool(g_(r, 'image_nutrition_url'))))
# one far from its own kind was typed wrong: a serve put in as 100 g still adds up
by = collections.defaultdict(list)
for x in S: by[x['cat']].append(x['kj'])
med = {k: statistics.median(v) for k, v in by.items() if k and len(v) >= 12}
def odd(x):
    m = med.get(x['cat'])
    return m and m > 400 and (x['kj'] < m * .38 or x['kj'] > m * 2.6) and not re.search(r'(?i)light|lite|zero|diet|sugar free|no sugar|low|skim|konjac', x['n'])
w = [x for x in S if odd(x)]; why['far from its own kind'] = len(w); S = [x for x in S if not odd(x)]
S.sort(key=lambda x: (not x['au'], not x['b'], -min(x['sc'], 50), not x['ph'], x['b'].lower(), x['n'].lower())); seen = set(); L = []
for x in S:
    if x['bc'] in seen: continue
    seen.add(x['bc']); u = 'm' if x['ml'] else 'g'
    L.append('\t'.join([x['n'], x['b'], u, nf(x['kj'], 0), nf(x['p']), nf(x['c']), nf(x['f']), nf(x['sq'], 0 if x['sq'] >= 10 else 1) if x['sq'] and abs(x['sq'] - 100) > .5 else '', x['bc']]))
for x in COSTCO:
    q = 100 / x['g']; L.append('\t'.join([tidy(x['n']), x['b'], 'g', nf(x['k'] * q, 0), nf(x['p'] * q), nf(x['c'] * q), nf(x['f'] * q), nf(x['g'], 0), '', 'costco']))
open(OUT + 'foods-shop.txt', 'w', encoding='utf-8').write('\n'.join(L))
print('eat', len(eat), 'chains', nchain, 'cafe', cafe, 'plain', base, '| shop', len(L), dict(why)); print('odd', [(x['b'], x['n'], round(x['kj']), x['cat']) for x in w[:10]])
# the app asks for each file by what is in it, so a new list is never an old one out of a cache
import hashlib
A_ = D + '../../fuel2/index.html'; h = {k: hashlib.sha1(open(OUT + 'foods-%s.txt' % k, 'rb').read()).hexdigest()[:8] for k in ('eat', 'shop')}
a_ = open(A_, encoding='utf-8').read(); n_ = re.sub(r"var BKV = \{ eat: '\w+', shop: '\w+' \}", "var BKV = { eat: '%s', shop: '%s' }" % (h['eat'], h['shop']), a_); assert n_.count("eat: '%s'" % h['eat']) == 1
if len(sys.argv) < 3: open(A_, 'w', encoding='utf-8').write(n_)
print(h)
