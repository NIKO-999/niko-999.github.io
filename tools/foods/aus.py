"""AUSNUT 2023 (Food Standards Australia New Zealand, CC BY 4.0): its nutrient profiles (aus9.xlsx) and its food measures (aus4.xlsx) to one aus.json"""
import openpyxl,re,json,collections
import sys
D=sys.argv[1].rstrip('/')+'/'
ws=openpyxl.load_workbook(D+'aus9.xlsx',read_only=True)['Food nutrient profiles']; it=ws.iter_rows(values_only=True); next(it); next(it); H=[str(x).replace('\n',' ').strip() if x else '' for x in next(it)]
print([h for h in H if re.search('Energy|carbo|fibre|Alcohol',h)])
col=lambda s:H.index(next(h for h in H if h.startswith(s)))
c={'id':0,'key':1,'n':3,'e':col('Energy with dietary'),'p':col('Protein'),'f':col('Total fat'),'c':col('Available carbohydrate, with sugar') if any(h.startswith('Available carbohydrate, with sugar') for h in H) else 10,'al':next((i for i,h in enumerate(H) if h.startswith('Alcohol')),None),'fb':next((i for i,h in enumerate(H) if 'fibre (g)' in h),None)}
F={}
for r in it:
    if r[0] and str(r[0]).isdigit(): F[str(r[0])]={k:r[i] if i is not None else None for k,i in c.items()}
ws=openpyxl.load_workbook(D+'aus4.xlsx',read_only=True)['AUSNUT 2023']; it=ws.iter_rows(values_only=True); next(it); next(it); H2=[str(x).replace('\n','').strip() for x in next(it)]
M=collections.defaultdict(list)
for r in it:
    if r[0]: M[str(r[0])].append([r[4]]+[str(x).strip() for x in r[5:9] if x not in (None,'')]+[r[9],r[10]])
cl={}
ws=openpyxl.load_workbook(D+'aus13.xlsx',read_only=True)['Classifications']
for r in ws.iter_rows(values_only=True):
    if r[0] and str(r[0]).isdigit(): cl[str(r[0])]=r[1]
json.dump([F,M,cl],open(D+'aus.json','w'))
print(len(F),len(M))
