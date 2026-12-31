# For safe-check.sh. Two paths: the app that gets forty workouts, and the one whose page is only questions for the plugin. One path: what the plugin answered, read and held to what it has to be.
import json, sys, glob
if len(sys.argv) == 2:
    r = json.load(open(sys.argv[1]))['res']
    want = [('a new copy is not written over forty workouts nobody has brought back, and it says so', r[0].get('ok') and r[0].get('left') is True),
            ('the forty are handed over whole', r[1] == 40),
            ('and are still not written over once they have been', r[2].get('left') is True),
            ('told that they are in, it writes over them', r[3].get('ok') and r[3].get('left') is False),
            ('and from then on it writes as it likes', r[4].get('left') is False and r[5] == 'next'),
            ('read again, it waits to be told again', r[6].get('left') is True and r[7] == 'next'),
            ('emptied, there is nothing there', r[8].get('ok') is True and r[9].get('ok') is False and r[9].get('why') == 'none')]
    for t, y in want: print(('✓ ' if y else '✗ ') + t)
    if not all(y for _, y in want): print(json.dumps(r)); sys.exit(1)
    sys.exit(0)
page = lambda app: [f for f in glob.glob(app + '/public/lift/index.html')][0]
f = page(sys.argv[1]); s = open(f, encoding='utf8').read(); i = s.index('<head>') + 6
seed = """<script>if(!localStorage.getItem('lift.v1')){var W=[];for(var i=0;i<40;i++){var t=Date.now()-(82-i*2)*864e5,d=new Date(t).toISOString().slice(0,10);W.push({id:'w'+i,d:d,s:t,e:t+36e5,n:'Push',rt:null,x:[{id:'bench',n:'Bench press',sets:[{w:60+i,r:8},{w:60+i,r:8}]}]})}
localStorage.setItem('lift.v1',JSON.stringify({unit:'kg',goal:4,tour:true,setup:true,sex:'m',cyQ:2,cyAsk:1,prog:'ul',wkSum:'9999-12-31',wkDone:'9999-12-31',moSum:'9999-12',wo:W}));localStorage.setItem('lift.skin.v1','teal')}</script>"""
open(f, 'w', encoding='utf8').write(s[:i] + seed + s[i:])
f = page(sys.argv[2])
open(f, 'w', encoding='utf8').write("""<!doctype html><html><head><meta charset="utf-8"></head><body style="background:#000;color:#8af;font:20px sans-serif;padding:80px 20px"><p id="t">asking</p><script>
(async function(){var P=Capacitor.Plugins.LiftWidgets,q=[],put=function(w,take){return P.sparePut({json:JSON.stringify({v:1,w:w}),take:!!take})},w=async function(){var r=await P.spareGet({i:3});try{var o=JSON.parse(r.json);return o.w||o.n}catch(e){return r}};
try{q.push(await put('small'));q.push(await w());q.push(await put('small'));q.push(await put('mine',true));q.push(await put('next'));q.push(await w());q.push(await put('after'));q.push(await w());q.push(await P.spareDrop({}));q.push(await P.spareGet({i:3}))}catch(e){q.push(String(e))}
document.getElementById('t').textContent=JSON.stringify(q);await P.sparePut({json:JSON.stringify({res:q})})})();</script></body></html>""")
