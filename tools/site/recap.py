# the month's recap for the site, made out of the app's own drawing code so the two are one drawing
import os,re
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..')
import subprocess
# the app's month is drawn another way since (lfMonthSheet), so the one the site copied is read from where it last was
L=subprocess.run(['git','-C',ROOT,'show','216081c5:lift/index.html'],capture_output=True,text=True,check=True).stdout.split('\n')
def fn(n):
    i=next(k for k,l in enumerate(L) if l.startswith('function %s('%n));o=[L[i]]
    if not(L[i].rstrip().endswith('}') and L[i].count('{')==L[i].count('}')):
        while not L[i].startswith('}') : i+=1;o.append(L[i])
    return '\n'.join(o)
def var(n):
    return next(l for l in L if re.match(r'(var|const|let) .*\b%s *='%n,l))
body='\n'.join(fn(n) for n in ('lfRgb','lfHex','lfLum','lfShMix','lfShHot','lfTkCh','lfSetsN','fmtBig','lfNameSet','lfNameW','lfName','lfShPen','lfWrapDraw'))
body=re.sub(r'^\s*/\*.*?\*/\n','',body,flags=re.M)
# on request the site's first card has the name in the corner from the start: the entrance is too small to see there
a="today().getFullYear() ? ' ' + w.year : ''), calm || i ? undefined : raw)";assert body.count(a)==1
body=body.replace(a,a.replace('calm || i ? undefined : raw','undefined'))
tkj=var('LF_TKJ')+'\n'+var('LF_NM')
out='''/* THE MONTH, WRAPPED. Everything between the two lines is Solva's own code (lift/index.html: lfShPen, lfWrapDraw and what they lean on), copied by a script and never edited here, so this is the recap the app plays today. Around it: an invented September, four of its pages as cards (the calendar and the strength graph are left out on request), and the scroll in place of the clock.
   storyDeck(box, look) gives back a function of the scroll, 0 to 1. */
function storyDeck(box,look){
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'],S={unit:'kg',goal:5},LF_LIT={},LF_IN=0,LF_DELTA_MIN=4,lfBali={on:false},LF_APPI={x:{}},art=new Image();
const today=()=>new Date(2026,9,1),lfMonths3=()=>true,toDisp=k=>k,lfSknKey=()=>'x',lfAppIcon=()=>art.complete&&art.naturalWidth?art:null,lfIconTint=()=>null;let PAL;const lfShPal=()=>PAL;
/* ───────── the app's ───────── */
'''+tkj+'\n'+body+'''
/* ───────── the site's ───────── */
const plan=[['open',2990],['track',3380],['tm',2730],['pr',2600]].map(([k,dur])=>({k,dur}));let s0=0;plan.forEach(q=>{q.s=s0;s0+=q.dur});
const M={name:'September',year:2026,nDays:30,plan,total:s0+4000,pvMin:780,tm:{mn:375,name:'Early bird',note:'You loved your sunrises.',at:'6:15 am'},d:{st:{wo:18,sets:286,vol:96400},pv:{wo:14,sets:221,vol:74200},mins:1020,f:new Date(2026,8,1),top:'Chest',mu:{Chest:42},weeks:[]},
prv:[['Barbell bench press','65','62.5','+2.5 kg'],['Romanian deadlift','110','102.5','+7.5 kg'],['Hack squat','120','115','+5 kg'],['Lat pulldowns','70','65','+5 kg'],['Dumbbell curls','16','14','+2 kg']].map(([n,a,b,up])=>({n,a,b,up}))};
const TOP=205,TALL=1500,K=.85,full=document.createElement('canvas');
const el=plan.map(q=>{const d=document.createElement('div'),c=document.createElement('canvas');d.className='wr-c';c.width=Math.round(1080*K);c.height=Math.round(TALL*K);d.appendChild(c);box.appendChild(d);return{q,d,c,x:c.getContext('2d'),t:-1}});
/* each card holds as many dots as the screen will show of it: more than that and its small words go jagged as they are shrunk */
const fit=()=>{const w=Math.min(1080,Math.round((box.offsetWidth||190)*Math.min(3,devicePixelRatio||1)*1.1));if(Math.abs(el[0].c.width-w)>w*.04)el.forEach(e=>{e.c.width=w;e.c.height=Math.round(w*TALL/1080);e.t=-1})};
const draw=(e,t)=>{const i=plan.indexOf(e.q);/* none runs into the dip the app puts between pages */
lfWrapDraw(M,e.q.s+260+t*(e.q.dur-540),full,false,'dark');e.x.imageSmoothingQuality='high';e.x.drawImage(full,0,TOP,1080,TALL,0,0,e.c.width,e.c.height)};
let last=0;const N=plan.length;
const go=p=>{last=p;fit();const x=clamp(p/.94)*N,b=Math.min(N-1,Math.floor(x)),pos=Math.min(N-1,b+seg(x-b,.7,1));el.forEach((e,i)=>{const k=i-pos,t=calm?1:clamp(i?(x-i+.28)/.86:.12+x*1.2),far=Math.abs(k)>1.6;
e.d.style.visibility=far?'hidden':'visible';e.d.style.zIndex=9-Math.round(Math.abs(k)*3);const m=Math.min(1,Math.abs(k));e.c.style.opacity=1-.55*m;e.d.style.transform='translate3d('+k*(calm?106:94)+'%,0,0)'+(calm?'':' rotateY('+-Math.max(-1,Math.min(1,k))*34+'deg) rotateZ('+Math.max(-1,Math.min(1,k))*2+'deg)')+' scale('+(1-.12*m)+')';
if(far||Math.abs(t-e.t)<.0005&&e.t>=0)return;e.t=t;draw(e,t)})};
const fresh=()=>{const q=look();PAL={dark:true,page:q.page,ink:q.ink,dim:q.dim,line:q.line,tone:q.tone,soft:q.soft};PAL.hot=lfShHot(PAL,true);Object.keys(LF_LIT).forEach(k=>delete LF_LIT[k]);el.forEach(e=>e.t=-1);go(last)};
const wearIc=()=>{art.src='img/icon-'+LOOK()+'.webp'};art.onload=fresh;wearIc();fresh();if(document.fonts)Promise.all([200,300,400,500,600,700].map(w=>document.fonts.load(w+' 40px Inter'))).then(fresh,()=>{});addEventListener('hashchange',()=>{wearIc();fresh()});return go}
'''
open(os.path.join(ROOT,'solva/recap.js'),'w').write(out)
