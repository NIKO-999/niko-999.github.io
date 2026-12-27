"""Open Food Facts' own export, read as it comes: only the products sold in Australia or
New Zealand, or whose barcode was given out there (93 and 94), are kept, and nothing else is written"""
import re, csv, sys, gzip, json, urllib.request, time
csv.field_size_limit(10**9)
U = 'https://static.openfoodfacts.org/data/en.openfoodfacts.org.products.csv.gz'
OUT = sys.argv[1].rstrip('/') + '/off.tsv'
WANT = ['code', 'product_name', 'generic_name', 'brands', 'quantity', 'stores', 'serving_size', 'serving_quantity', 'categories_en', 'pnns_groups_2', 'unique_scans_n', 'last_modified_t', 'image_nutrition_url', 'completeness',
        'energy-kj_100g', 'energy-kcal_100g', 'energy_100g', 'proteins_100g', 'carbohydrates_100g', 'fat_100g', 'fiber_100g', 'alcohol_100g', 'countries_tags', 'no_nutrition_data']
t0 = time.time(); n = k = 0
req = urllib.request.Request(U, headers={'User-Agent': 'SolvaFood-build/1.0'})
with urllib.request.urlopen(req, timeout=120) as r, gzip.open(r, 'rt', encoding='utf-8', errors='replace', newline='') as g, open(OUT, 'w', encoding='utf-8') as o:
    h = g.readline().rstrip('\n').split('\t'); ix = {c: i for i, c in enumerate(h)}
    miss = [w for w in WANT if w not in ix]; print('columns', len(h), 'missing', miss, flush=True)
    use = [w for w in WANT if w in ix]; o.write('\t'.join(use) + '\n'); ct = ix['countries_tags']; idx = [ix[w] for w in use]
    for line in g:
        n += 1
        if 'australia' not in line and 'new-zealand' not in line and not re.match(r'0?9[34]\d{11}\t', line): continue
        f = line.rstrip('\n').split('\t')
        if len(f) <= ct or not ('en:australia' in f[ct] or 'en:new-zealand' in f[ct] or re.match(r'0?9[34]\d{11}$', f[ix['code']])): continue
        k += 1; o.write('\t'.join((f[i] if i < len(f) else '') for i in idx) + '\n')
        if k % 5000 == 0: print(n, k, round(time.time() - t0), flush=True)
print('DONE', n, k, round(time.time() - t0), flush=True)
