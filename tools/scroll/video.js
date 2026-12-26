/* A SCROLL PAGE AS A VIDEO. Every frame is asked for by its own time, so nothing depends on how fast the machine is.
     python3 -m http.server 8964 &        # from the page's folder
     node video.js track out/ 0 2 & node video.js track out/ 1 2 & wait      # two at once, sharing the frames
     node video.js track test 0 1 1,4.8,10          # stills at those seconds, to look at first
     ffmpeg -framerate 30 -i out/%04d.jpg -c:v libx264 -crf 17 -pix_fmt yuv420p -movflags +faststart track.mp4
   keys.js says where the scroll is at each second: slow while words are up, quicker between. */
const {chromium}=require('playwright');const[,,pg,out,A,B,ST]=process.argv,K=require('./keys.js')[pg],FPS=30;
const at=t=>{let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const h=K.map((k,j)=>j<K.length-1?K[j+1][0]-k[0]:1),d=K.map((k,j)=>j<K.length-1?(K[j+1][1]-k[1])/h[j]:0),m=K.map((k,j)=>{if(!j||j>=K.length-1)return 0;return d[j-1]*d[j]<=0?0:3*(h[j-1]+h[j])/((2*h[j]+h[j-1])/d[j-1]+(h[j]+2*h[j-1])/d[j])});const u=Math.min(1,Math.max(0,(t-K[i][0])/h[i])),q=u*u,c=q*u;return(2*c-3*q+1)*K[i][1]+(c-2*q+u)*h[i]*m[i]+(-2*c+3*q)*K[i+1][1]+(c-q)*h[i]*m[i+1]};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:540,height:960},deviceScaleFactor:2});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://127.0.0.1:'+(process.env.PORT||8964)+'/'+pg+'.html');await p.waitForFunction('window.RIDEto',null,{timeout:60000});await p.waitForTimeout(6000);
const T=K[K.length-1][0],N=Math.round(T*FPS);const L=ST?ST.split(',').map(Number).map(s=>Math.round(s*FPS)):Array.from({length:N},(_,i)=>i).filter(i=>i%+B===+A);const T0=Date.now();
for(const i of L){const f=out+String(i).padStart(4,'0')+'.jpg';if(!ST&&require('fs').existsSync(f))continue;const t=i/FPS;await p.evaluate(async([x,t])=>{window.RV={x,t,n:0};await new Promise(r=>{const g=()=>RV.n>=2?r():requestAnimationFrame(g);g()})},[at(t),t]);await p.screenshot({path:f,type:'jpeg',quality:95})}
console.log('done',L.length,((Date.now()-T0)/L.length/1000).toFixed(2)+'s a frame');await b.close()})()
