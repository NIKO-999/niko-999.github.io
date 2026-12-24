/* Each .pin is a tall track with a sticky screen in it. scene(el, draw) calls draw(p) with p from 0 to 1
   as that track goes past. Movement eases towards the finger so it feels heavy, not twitchy. */
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,scenes=[];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mixn=(a,b,t)=>a+(b-a)*t;
const seg=(p,a,b)=>{const t=clamp((p-a)/(b-a));return t*t*(3-2*t)};
/* whole steps with a rest on each: 0..n-1, moving only in the last 45% of a step */
const steps=(p,n)=>{const x=p*(n-1)*1.0001,i=Math.min(n-2,Math.floor(x));return i+seg(x-i,.3,.85)};
/* top is a speed limit: the most of itself a scene plays in a second, however hard the page is flicked */
function scene(el,draw,enter,top){scenes.push({el,draw,enter,top,v:null})}
let run=0,was=0;
function frame(now){let busy=0;const vh=innerHeight,dt=run&&was?Math.min(50,Math.max(4,now-was))/1000:.016;was=now;for(const s of scenes){const r=s.el.getBoundingClientRect();
 const t=typeof s.enter=='function'?s.enter(r,vh):s.enter?clamp((vh-r.top)/(vh+r.height)):clamp(-r.top/Math.max(1,r.height-vh));
 if(s.v===null||calm||r.bottom<-vh||r.top>2*vh)s.v===t||(s.v=t,s.draw(t));else{const d=t-s.v;if(Math.abs(d)>.0004){const g=d*.2,c=s.top?s.top*dt:1;s.v+=Math.min(c,Math.max(-c,g));busy=1}else if(d)s.v=t;else continue;s.draw(s.v)}}
 run=busy?requestAnimationFrame(frame):(was=0)}
const kick=()=>{run||(run=requestAnimationFrame(frame))};
addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick);addEventListener('load',kick);kick();
