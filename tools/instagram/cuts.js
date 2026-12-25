/* THE TIMING. Each scene of the site is a function of how far you have scrolled, 0 to 1. A cut says which scene is up and how far through it is at each second, so the film is the site being scrolled by a steady hand.
   q: [seconds into the scene, how far through]; the scenes dissolve into each other as they do on the page. */
const BASE=process.env.LOOK||'violet',LOOKS=[BASE,...['violet','gold','graphite','ember','green','teal','pink','solvas'].filter(k=>k!=BASE)];
/* smooth through every point and never past one */
function curve(k){const n=k.length,x=k.map(a=>a[0]),y=k.map(a=>a[1]);if(n<2)return()=>y[0];const d=[],m=[];for(let i=0;i<n-1;i++)d[i]=(y[i+1]-y[i])/(x[i+1]-x[i]);m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
 return t=>{if(t<=x[0])return y[0];if(t>=x[n-1])return y[n-1];let i=0;while(t>x[i+1])i++;const h=x[i+1]-x[i],s=(t-x[i])/h,a=s*s,b=a*s;return (2*b-3*a+1)*y[i]+(b-2*a+s)*h*m[i]+(-2*b+3*a)*y[i+1]+(b-a)*h*m[i+1]}}
const D=.7;/* one dissolve: the old scene is almost gone before the new one's words arrive, so two headlines are never read at once */
const GW=[[0,.052],[1.35,.2],[2.5,.3],[3.05,.4],[4.7,.6],[5.35,.71],[7.6,.94]];
const PH=[[0,0],[1.75,.075],[2.4,.2125],[3.95,.325],[4.55,.4625],[6.6,.572]];
const SP=[[0,0],[1.45,.212],[1.75,.255],[2.05,.285],[3.1,.46],[3.55,.538],[5,.574]];
const picks=(list,step,at)=>t=>{let i=Math.min(list.length-1,Math.max(0,Math.floor((t-at)/step)+1));if(t<at)i=0;return {k:list[i],from:list[Math.max(0,i-1)],turn:i?Math.min(1,(t-at-(i-1)*step)/.34):1}};
const seq=[...LOOKS,BASE];
/* Solvas is the one light look, so it is given twice as long as the rest or it reads as a blink */
const reelPick=t=>{const T=[.95,1.3,1.65,2,2.35,2.7,3.05,3.9];let i=0;while(i<T.length&&t>=T[i])i++;return {k:seq[i],from:seq[Math.max(0,i-1)],turn:i?Math.min(1,(t-T[i-1])/.34):1}};
const film=(name,parts)=>{let t=0;const c=parts.map(p=>{const o={...p,at:t,to:t+p.len};o.f=curve(p.q||[[0,0]]);t+=p.len-(p.last?0:D);return o});return {name,cuts:c,len:c[c.length-1].to}};
const REEL=film('reel',[
 {id:'gw',len:7.4,q:GW,first:1},
 {id:'p',len:6.9,q:PH},
 {id:'sp',len:5.5,q:SP.map(([a,b])=>[a+.25,b])},
 {id:'pl',len:4.2,q:[[.5,0],[2.95,.9]]},
 {id:'wr',len:5.1,q:[[.1,0],[4.8,.94]]},
 {id:'ev',len:4.8,q:[[.05,0],[1.1,.26],[2,.47],[2.75,.69],[3.05,.75],[3.4,.81],[4.8,1]]},
 {id:'looks',len:5.1,up:.45,down:4.4,pick:reelPick},
 {id:'rise',len:3.7,fly:.85,q:[[0,0],[.85,.7],[1.0,.7],[1.75,.97],[2.05,1]],last:1}]);
const STORIES=[
 film('1-184-million',[{id:'gw',len:9,first:1,last:1,q:[[0,.052],[1.5,.2],[3,.3],[3.6,.4],[5.6,.6],[6.3,.71],[9,.96]]}]),
 film('2-beat-last-time',[{id:'p',len:9,first:1,last:1,q:[[0,0],[2.1,.075],[2.75,.2125],[4.9,.325],[5.5,.4625],[8.4,.594],[9,.596]]}]),
 film('3-guesswork-gone',[{id:'sp',len:9.5,first:1,last:1,q:[[0,0],[.35,.012],[2.1,.212],[2.45,.255],[2.8,.285],[4,.46],[4.5,.538],[5.7,.575],[6.4,.65],[6.9,.7],[9.5,.8]]}]),
 film('4-got-you',[{id:'pl',len:8,first:1,last:1,q:[[.2,0],[3,.9],[8,.92]],press:3.7,card:3}]),
 film('5-month-wrapped',[{id:'wr',len:8.5,first:1,last:1,q:[[0,0],[7.4,.94]]}]),
 film('6-from-your-wrist',[{id:'ev',len:8,first:1,last:1,q:[[0,0],[1.4,.26],[3.1,.47],[4,.69],[4.6,.74],[5.1,.81],[8,1]]}]),
 film('7-pick-your-look',[{id:'looks',len:7.5,first:1,last:1,up:.5,down:9,pick:picks(LOOKS,.72,1.1)}]),
 film('8-starts-here',[{id:'rise',len:5.5,first:1,last:1,q:[[0,.27],[1.3,.7],[2.1,.97],[2.5,1]]}])];
/* what is on show at a moment, and how far through each thing is */
function at(F,t){const s={set:[],amb:.18+.5*t/36,look:BASE};for(const c of F.cuts){if(t<c.at||t>=c.to+(c.last?1:0))continue;const u=t-c.at,lim=x=>Math.max(0,Math.min(1,x)),i=c.first?1:lim((u/D-.2)/.8),o=c.last?0:lim((1-(c.to-t)/D)/.8),v=o>0?1+o:i;
 if(c.id=='looks'){const p=c.pick(u),ease=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);s.pick={...p,rise:Math.min(ease((u-.3)/c.up),1-ease((u-c.down)/.4))};s.look=p.turn<.3?p.from:p.k;s.set.push(['p',0,v]);continue}
 if(c.press!=null){const z=Math.max(0,Math.min(1,(u-c.press+.35)/.22))*(1-Math.max(0,Math.min(1,(u-c.press-.06)/.2)));s.press=[c.card,z];if(u>=c.press)s.turned=c.card}
 if(c.fly)s.fly=u/c.fly;s.set.push([c.id,c.f(u),v])}return s}
module.exports={REEL,STORIES,at,BASE};
