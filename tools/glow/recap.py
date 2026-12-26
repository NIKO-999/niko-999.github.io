"""THE APP'S OWN MONTH RECAP FOR THE PAGE: its code is taken from the live site's copy, which tools/site/recap.py takes from the app, and never edited here. Only what is under the second line is this page's: the month, and a clock.
     python recap.py            writes site/month.js"""
import subprocess, re, os
H = os.path.dirname(os.path.abspath(__file__)); t = open(os.path.join(H, '../../solva/recap.js')).read()
a = t.index("/* ───────── the app's ───────── */"); b = t.index("/* ───────── the site's ───────── */")
head = '''/* THE MONTH, PLAYED BACK. Between the two lines is Solva's own code, copied by recap.py and never edited: this is the recap the app plays. Under them, an invented September off the same log as the rest of this page.
   monthPlay(icon, ready) gives back { total, pages, draw(ms, canvas) }. */
function monthPlay(icon,ready){
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'],S={unit:'kg',goal:5},LF_LIT={},LF_IN=0,LF_DELTA_MIN=4,lfBali={on:false},LF_APPI={x:{}},art=new Image();
const today=()=>new Date(2026,9,1),lfMonths3=()=>true,toDisp=k=>k,lfSknKey=()=>'x',lfAppIcon=()=>art.complete&&art.naturalWidth?art:null,lfIconTint=()=>null;let PAL;const lfShPal=()=>PAL;
'''
tail = '''/* ───────── this page's ───────── */
const plan=[['open',2990],['track',3380],['tm',2730],['pr',3000]].map(([k,dur])=>({k,dur}));let s0=0;plan.forEach(q=>{q.s=s0;s0+=q.dur});
const M={name:'September',year:2026,nDays:30,plan,total:s0,pvMin:1500,tm:{mn:1060,name:'Night owl',note:'You trained when the day was done.',at:'5:40 pm'},d:{st:{wo:24,sets:303,vol:202800},pv:{wo:23,sets:287,vol:190400},mins:1580,f:new Date(2026,8,1),top:'Quads',mu:{Quads:58},weeks:[]},
prv:[['Romanian deadlift','145','140','+5 kg'],['Barbell bench press','137.5','132.5','+5 kg'],['Hack squat','132.5','130','+2.5 kg'],['Lat pulldowns','85','82.5','+2.5 kg']].map(([n,a,b,up])=>({n,a,b,up}))};
PAL={dark:true,page:'#0c0c0e',ink:'#f5f5f7',dim:'#a1a1a8',line:'#2b2b2f',tone:'#ff6b35',soft:'#331a10'};PAL.hot=lfShHot(PAL,true);
const wipe=()=>{Object.keys(LF_LIT).forEach(k=>delete LF_LIT[k]);if(ready)ready()};art.onload=wipe;art.src=icon;if(document.fonts)Promise.all([200,300,400,500,600,700].map(w=>document.fonts.load(w+' 40px Inter'))).then(wipe,()=>{});
return{total:s0,pages:plan,draw:(ms,cv)=>lfWrapDraw(M,ms,cv,false,'dark')}}
'''
open(os.path.join(H, 'site/month.js'), 'w').write(head + t[a:b] + tail)
