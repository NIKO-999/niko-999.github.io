/* THE CAMERA. Opens the website's own page (solva/colour.html, or site.html for Solvas) and shows one scene of it at a chosen moment.
   Nothing is redrawn: the words, pictures, colours and movement are the site's. Only where things sit is changed, to suit the shape. */
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const ROOT=path.join(__dirname,'..','..');
const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};

/* the site tightens itself on a very short window. A post is short but seen as big as a phone, so those rules are left out here */
function strip(t){let i;while((i=t.search(/@media\(max-height:\d+px\)\{/))>=0){let d=0,j=t.indexOf('{',i);for(;j<t.length;j++){if(t[j]=='{')d++;else if(t[j]=='}'&&!--d)break}t=t.slice(0,i)+t.slice(j+1)}return t.replace(/and \(min-height:621px\)/g,'')}
/* the same icons at 1024, as the iPhone app has them, so the last scene is sharp */
const big=k=>path.join(ROOT,'ios-wrapper','assets',k=='violet'?'icon-only.png':'icons/AppIcon-'+k[0].toUpperCase()+k.slice(1)+'.png');
const serve=()=>new Promise(ok=>{const s=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));const m=f.match(/solva\/img\/icon-(\w+)\.webp$/);if(m&&fs.existsSync(big(m[1])))f=big(m[1]);
 fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}
 if(/solva\/(colour|site)\.html$|scenes\.css$/.test(f))b=strip(b.toString()).replace('Math.min(2,devicePixelRatio||1)','devicePixelRatio');
 if(/solva\/story\.js$/.test(f))b=b.toString().replace('K=.85,','K=window.KK||.85,');
 r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream','cache-control':'max-age=600'});r.end(b)})});s.listen(0,()=>ok(s))});

/* one scene fills the frame, laid over the others as the site lays them */
const BASE=`.pin,.more,.vine{position:fixed!important;inset:0!important;height:100svh!important;margin:0!important;padding:0!important;display:none}.pin.on{display:block}.more.on,.vine.on{display:grid;align-content:start}.stick{position:absolute!important;inset:0}nav{display:none!important}html,body{overflow:hidden!important}
#igb{position:fixed;z-index:60;display:flex;align-items:center;font-weight:650;line-height:1.3;color:#fff;letter-spacing:-.01em}#igb img{border-radius:23%}
.crd{position:absolute;z-index:12;left:8px;right:8px;text-align:center;font-size:10px;line-height:1.4;color:#8b8b93;white-space:nowrap}.xs4 li>div>p{text-wrap:balance}
.typing .mkb{display:none}.typing .mk .ask{flex:none}
.bio{position:absolute;left:0;right:0;z-index:6;text-align:center;font-size:15px;color:#fff;display:none}
.fin footer{display:none!important}*:focus,*:focus-visible{outline:none!important}`;
/* all seven days in the picture: the rows close up by a few pixels */
const SPLIT=`.mk .dy{line-height:1.22!important;padding-block:3px!important}.dw{margin-top:5px!important}.dw:first-child{margin-top:0!important}#sp .mk{padding:14px 16px!important}#sp .mk b{margin-bottom:8px}#sp .gq b{margin:0!important}.sg{margin-bottom:10px!important}.sg span{padding:7px 0!important}.bt{padding:12px!important;margin-top:12px!important}`;
/* the site's own look picker (index.html). Its rules are read out of that file rather than copied */
const IDX=fs.readFileSync(ROOT+'/solva/index.html','utf8'),UP=IDX.slice(IDX.indexOf('#up { position'),IDX.indexOf('@media (min-width: 700px)')).replace(/var\(--(card|line|dim)\)/g,'var(--$1x)');
const SHEET=`body{--on:#fff;--cardx:#17171a;--linex:#2c2c32;--dimx:#a3a3ab}body.is-solvas{--on:#2b3a22;--cardx:#fffcf4;--linex:#e3dac3;--dimx:#5f654c}${UP}
#up{z-index:70;font:500 16px/1.3 Inter,system-ui,sans-serif;color:var(--on)}#up button{font:inherit;color:inherit;border:0;background:none}#up #all button{color:var(--dimx);font-size:14px}#up #all [aria-checked=true]{color:var(--on);font-weight:650}
#up .sheet,#up #all img{transition:none}#up h2{font-size:28px;letter-spacing:-.035em;font-weight:700;line-height:1.25}#up p{font-size:16.5px;margin-bottom:18px}#done{display:none}`;

/* THE TWO SHAPES. A post is 1080x1440, the shape of a profile grid. A story or Reel is 1080x1920, with its words below the account name and above the reply bar. */
const POST={w:432,h:576,dpr:2.5,wr:258,css:BASE+SPLIT+SHEET+`#igb{left:18px;top:15px;gap:8px;font-size:15.5px}#igb img{width:29px}
#caps .cap,#gw .cap{top:62px!important}.ph{top:208px;width:234px;min-width:0;margin-left:-117px}
.tm{padding:90px 26px 30px}
#gc{height:480px;top:160px;bottom:auto;-webkit-mask-image:linear-gradient(transparent,#000 15%,#000 56%,transparent 86%);mask-image:linear-gradient(transparent,#000 15%,#000 56%,transparent 86%)}#gw small{bottom:15px}
.sc{align-content:start;padding-top:62px;gap:18px}#sp .sc{gap:14px!important}#sp .gs h2+p{margin-top:8px}#sp .gq{margin-top:11px}
.plw{width:242px;height:392px}#pl .sc{gap:14px}#pl h2{font-size:40px}#pl h2+p{margin-top:6px}.fr ol{bottom:96px;font-size:11px}.plk .fr button{display:none}
.wr{width:258px}
.more.on,.vine.on{padding-top:62px!important}.xs4{margin:14px 0 0!important}.xs4 li{min-height:0;height:104px;margin-top:8px;padding:10px 14px 10px 20px}.xv{zoom:.86}
.fin .tx{top:62px}.fin img{top:252px;width:176px;margin-left:-88px}.crd{bottom:13px}.bio{display:block;bottom:29px}
#up .sheet{padding-bottom:15px}#up #big{width:112px;margin-top:-56px;margin-bottom:10px}#up p{margin-bottom:12px}#up #all img{width:55px}#up #all button{padding:7px 0 5px}`};
const STORY={w:405,h:720,dpr:8/3,wr:276,css:BASE+SPLIT+SHEET+`#igb{display:none}
#caps .cap,#gw .cap{top:108px!important}.ph{top:262px;width:226px;min-width:0;margin-left:-113px}
.tm{padding:90px 26px 118px}
#gc{height:500px;top:208px;bottom:auto;-webkit-mask-image:linear-gradient(transparent,#000 15%,#000 54%,transparent 82%);mask-image:linear-gradient(transparent,#000 15%,#000 54%,transparent 82%)}#gw small{bottom:98px}
.sc{align-content:start;padding-top:108px;gap:18px}
.plw{width:248px;height:384px}#pl .sc{gap:14px}
.wr{width:276px}
.more.on,.vine.on{padding-top:108px!important}.xs4{margin-top:18px!important}.xs4 li{min-height:0;height:112px;margin-top:8px;padding:12px 14px 12px 20px}.xv{zoom:.9}
.fin .tx{top:118px}.fin img{top:276px}.crd{bottom:24px}
#up .sheet{padding-bottom:86px}#up #big{width:124px;margin-top:-62px}#up #all img{width:62px}`};

/* A SCREEN THAT IS REALLY THIS SHARP. Asked to imitate one, the browser draws everything tilted in 3D (the month, the plans, the watch) at a third of the size and stretches it */
const launch=(o,dpr=o.dpr)=>chromium.launch({args:['--force-device-scale-factor='+dpr,'--window-size='+o.w+','+o.h,'--hide-scrollbars',/* each layer in one piece: cut into squares, a wide soft shadow shows the joins */'--default-tile-width=4096','--default-tile-height=4096','--max-untiled-layer-width=4096','--max-untiled-layer-height=4096',/* and drawn completely before it is photographed: short of memory or in a hurry, it left out the front phone about one time in eight */'--force-gpu-mem-available-mb=4096','--run-all-compositor-stages-before-draw','--disable-checker-imaging']});
async function open(b,port,o){const {dpr=1,look='violet',css='',wr=0}=o,c=await b.newContext({viewport:null,reducedMotion:'no-preference'}),p=await c.newPage();
 p.on('pageerror',e=>console.log('PAGE ERROR',e.message));p.on('response',r=>{if(r.status()>399)console.log('MISSING',r.url())});
 /* the page's clock is taken in hand: a frame happens when it is asked for */
 if(wr)await p.addInitScript(k=>{window.KK=k},wr*dpr/1080);
 await p.addInitScript(()=>{const q=[];let n=0,t=0;window.requestAnimationFrame=f=>{q.push([++n,f]);return n};window.cancelAnimationFrame=i=>{const k=q.findIndex(x=>x[0]==i);if(k>=0)q.splice(k,1)};window.TICK=(k=1)=>{for(;k--;){t+=1000/60;q.splice(0).forEach(x=>x[1](t))}}});
 await p.goto('http://localhost:'+port+'/solva/'+(look==='solvas'?'site.html':'colour.html#'+look),{waitUntil:'load'});
 await p.addStyleTag({content:css});
 await p.evaluate(async look=>{
  const by={},solvas=look==='solvas',$=i=>document.getElementById(i),lim=x=>Math.max(0,Math.min(1,x));
  scenes.forEach(s=>{const id=s.el.id||(s.el===document.body?'amb':s.el.tagName=='LI'?'li':'h2');(by[id]=by[id]||[]).push(s)});
  const S=window.S={by,solvas,
   on(ids){document.querySelectorAll('.pin,.more,.vine').forEach(e=>e.classList.toggle('on',ids.includes(e.id||'more')))},
   /* 0 to 1 comes in and 1 to 2 goes out, by the site's own dissolve. The first scene has no way in of its own, so it is given the others' */
   fade(id,v){const e=id=='more'?document.querySelector('.more,.vine'):$(id),k=id=='more'?e:e.firstElementChild,own=!solvas&&by[id]&&by[id].length>1;
    if(own&&id!='p'&&!(id=='ev'&&v>1)){[...k.children].forEach(c=>c.style.translate='');return by[id][0].draw(v)}const a=v<1?seg(v,.14,.66):1,b=seg(v,1.06,1.6),o=a*(1-b);if(id=='p')$('caps').style.transform='';k.style.opacity=o;k.style.visibility=o?'visible':'hidden';[...k.children].forEach(c=>{if(!/lt|crd/.test(c.className))c.style.translate='0 '+((1-a)*90-b*150)+'px'})},
   set(id,q){if(id=='more'){(by.h2||[]).forEach(s=>s.draw(1));by.li.forEach((s,i)=>s.draw(lim(Array.isArray(q)?q[i]:q)))}else by[id][by[id].length-1].draw(q);
    /* once the name is out from behind the icon, nothing cuts its light */if(id=='rise'&&q>.97)document.querySelector('.wd').style.clipPath='inset(-1.2em -1.2em -1.2em '+(-9-90*Math.min(1,(q-.97)/.03))+'px)'},
   amb(q){if(by.amb)by.amb[0].draw(q)}};
  const td=document.createElement('b');td.style.cssText='position:absolute;left:50%;bottom:16px;width:44px;height:44px;margin:0 0 0 -22px;border-radius:50%;background:rgba(120,120,130,.55);opacity:0;pointer-events:none;z-index:9';
  S.press=(i,v)=>{const f=document.querySelectorAll('.plk .fr')[i];if(!f)return;if(td.parentNode!==f)f.append(td);td.style.opacity=v;td.style.transform='scale('+(1.5-.5*v)+')'};
  S.turn=(i,back)=>document.querySelectorAll('.plk')[i].querySelectorAll('button')[back?1:0].click();
  const LOOKS=['Violet','Gold','Graphite','Ember','Green','Teal','Pink','Solvas'],GLOW={solvas:'#e08a4e',violet:'#a35aed',gold:'#d3a566',graphite:'#b3b7c1',ember:'#ff6b35',green:'#4fd06b',teal:'#36c5b8',pink:'#ff7eb6'};
  /* the picker over the page with look k picked. turn, 0 to 1, is its icon going over from the last one */
  S.pick=(k,turn=1,from=k,rise=1)=>{let o=$('up');if(!k){if(o)o.remove();return}
   if(!o){o=document.createElement('div');o.id='up';o.innerHTML='<div class="veil"></div><div class="sheet"><img id="big" alt=""><h2 id="ttl">Pick your look</h2><p>The app changes with it.</p><div id="all">'+LOOKS.map(n=>'<button data-k="'+n.toLowerCase()+'" style="--g:'+GLOW[n.toLowerCase()]+'"><img alt="" src="img/icon-'+n.toLowerCase()+'.webp">'+n+'</button>').join('')+'</div></div>';document.body.append(o)}
   const show=turn<.3?from:k,B=$('big'),e=t=>1+2.7*Math.pow(t-1,3)+1.7*Math.pow(t-1,2);
   /* the panel, its glow and the page all change as the icon is edge on */document.body.classList.toggle('is-solvas',show==='solvas');o.style.setProperty('--g',GLOW[show]);if(B.dataset.k!==show){B.dataset.k=show;B.src='img/icon-'+show+'.webp'}
   o.querySelectorAll('#all button').forEach(b=>b.setAttribute('aria-checked',b.dataset.k===k));
   B.style.transform=turn>=1?'':turn<.3?'rotateY('+90*(turn/.3)*(turn/.3)+'deg) scale('+(1+.08*turn/.3)+')':'rotateY('+-90*(1-e((turn-.3)/.7))+'deg) scale('+(1.08-.08*(turn-.3)/.7)+')';
   o.querySelector('.veil').style.opacity=rise;o.querySelector('.sheet').style.transform='translateY(calc('+(1-rise)*100+'% + '+(1-rise)*90+'px))'};
  /* the picker's icon flies on into the last scene and becomes the icon there: x is 0 on the sheet, 1 in its place */
  S.fly=x=>{let i=$('flyi');const B=$('big'),I=$('ic');if(x==null||x>=1){if(i)i.remove();I.style.visibility='';return}
   if(!i){const r=B?B.getBoundingClientRect():{left:0,top:0,width:1};i=document.createElement('img');i.id='flyi';i.src=B?B.src:'img/icon-violet.webp';i.F=[r.left+r.width/2,r.top+r.width/2,r.width];i.style.cssText='position:fixed;z-index:80;left:0;top:0;max-width:none;border-radius:23%;box-shadow:0 0 0 1px rgba(255,255,255,.14),0 30px 80px -10px #000';document.body.append(i)}
   const e=x*x*(3-2*x),w=I.offsetWidth,T=[innerWidth/2,I.offsetTop+w/2,w],p=i.F.map((v,k)=>v+(T[k]-v)*e),up=Math.sin(Math.PI*e)*-26;i.style.width=w+'px';i.style.transform='translate3d('+(p[0]-w/2)+'px,'+(p[1]-w/2+up)+'px,0) scale('+p[2]/w+')';I.style.visibility='hidden';if(B)B.style.visibility='hidden'};
  S.strip=(k,n)=>{let o=$('stp');if(!o){o=document.createElement('div');o.id='stp';o.style.cssText='position:fixed;inset:0;z-index:-1;overflow:hidden;background:#000';document.body.append(o);const st=document.createElement('style');st.textContent='.amb,.lt{display:none!important}#stp i{position:absolute;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--a) var(--p),transparent),color-mix(in srgb,var(--a) calc(var(--p)*.38),transparent) 50%,transparent)}';document.head.append(st)}
   const W=innerWidth,H=innerHeight,L=[[-.1,.08,30],[.95,.96,28],[1.8,.04,28],[2.75,.95,30],[3.02,.74,62],[4,.62,66],[5,.66,66],[5.95,.6,52],[6.6,.04,30],[7.3,.95,30],[8.2,.04,30],[8.85,.8,46],[9.55,.76,74],[10.2,.7,40]];
   o.innerHTML=L.map(([x,y,p],i)=>{const w=p>40?1.9:2.2,h=p>40?.8:1.05;return '<i style="--p:'+p+'%;width:'+W*w+'px;height:'+H*h+'px;left:'+((x-k)*W-W*w/2)+'px;top:'+(y*H-H*h/2)+'px;transform:rotate('+(i%2?-14:12)+'deg)"></i>'}).join('')};
  /* the credit the anatomy pictures ask for, in the same small print as the globe's */
  const cr=document.createElement('small');cr.className='crd';cr.textContent='BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 JP';document.querySelector('#pl .stick').append(cr);
  const bio=document.createElement('div');bio.className='bio';bio.textContent='Link in bio';document.querySelector('#rise .stick').append(bio);
  const bar=document.createElement('div');bar.id='igb';bar.innerHTML='<img alt="" src="img/icon-'+look+'.webp"><span>Solva</span>';document.body.append(bar);
  await document.fonts.ready;await Promise.all([200,300,400,500,600,650,700,800].map(x=>document.fonts.load(x+' 40px '+(solvas?'Lexend':'Inter'))));
  /* every look's pictures are fetched now, so none is missing the moment it is picked */
  await Promise.all(LOOKS.flatMap(n=>{n=n.toLowerCase();return ['img/icon-'+n+'.webp',...(n=='solvas'?[]:['home','session','rest','trend'].map(s=>'img/'+n+'-'+s+'.webp'))]}).map(u=>{const i=new Image;i.src=u;(window.KEEP=window.KEEP||[]).push(i);return i.decode().catch(()=>{})}));
  await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));
 },look);
 await p.evaluate(()=>{const e=[...document.querySelectorAll('.pin,.more,.vine')];e.forEach(x=>x.classList.add('on'));dispatchEvent(new Event('resize'));TICK(80);e.forEach(x=>x.classList.remove('on'))});await p.waitForTimeout(400);await p.evaluate(()=>TICK(20));return p}
/* a still is taken until two in a row are the same */
const still=async(p,f)=>{let was,now=await p.screenshot(),n=0;do{was=now;await p.waitForTimeout(90);now=await p.screenshot()}while(!now.equals(was)&&++n<20);if(n>=20)console.log('NEVER SETTLED',f);fs.writeFileSync(f,now)};
module.exports={serve,open,launch,still,POST,STORY,ROOT};
