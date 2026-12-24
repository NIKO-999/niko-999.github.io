/* Each .pin is a tall track with a sticky screen in it. scene(el, draw) calls draw(p) with p from 0 to 1
   as that track goes past. Movement eases towards the finger so it feels heavy, not twitchy. */
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,scenes=[];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mixn=(a,b,t)=>a+(b-a)*t;
const seg=(p,a,b)=>{const t=clamp((p-a)/(b-a));return t*t*(3-2*t)};
/* whole steps with a rest on each: 0..n-1, moving only in the last 45% of a step */
const steps=(p,n)=>{const x=p*(n-1)*1.0001,i=Math.min(n-2,Math.floor(x));return i+seg(x-i,.3,.85)};
/* NOTHING HOLDS A SWIPE BACK, on request: a scene had a speed limit, so a flick left it playing behind the finger. It is wherever the page is now, a fifth of a second behind at most. */
function scene(el,draw,enter){scenes.push({el,draw,enter,v:null})}
let run=0;
function frame(){let busy=0;const vh=innerHeight;for(const s of scenes){const r=s.el.getBoundingClientRect();
 const t=typeof s.enter=='function'?s.enter(r,vh):s.enter?clamp((vh-r.top)/(vh+r.height)):clamp(-r.top/Math.max(1,r.height-vh));
 if(s.v===null||calm||r.bottom<-vh||r.top>2*vh)s.v===t||(s.v=t,s.draw(t));else{const d=t-s.v;if(Math.abs(d)>.0004){s.v+=d*.2;busy=1}else if(d)s.v=t;else continue;s.draw(s.v)}}
 run=busy?requestAnimationFrame(frame):0}
const kick=()=>{run||(run=requestAnimationFrame(frame))};
addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick);addEventListener('load',kick);kick();
/* inside index.html the bar above already says Solva, and the closing icon opens the looks the bar's icon does */
if(parent!==window){document.documentElement.classList.add('framed');addEventListener('DOMContentLoaded',()=>{/* the bar puts its own button away while this one is up */new IntersectionObserver(([e])=>parent.postMessage(e.isIntersecting?'foot':'body','*'),{threshold:.5}).observe(document.getElementById('go'));const i=document.getElementById('ic');i.setAttribute('role','button');i.tabIndex=0;i.alt='Change the look';const go=()=>parent.postMessage('looks','*');i.onclick=go;i.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();go()}}})}
