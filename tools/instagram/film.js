/* node film.js <reel|1 to 8> [fps] [sharpness] [folder] [from] [to]: writes a picture for every frame, between two times in seconds if they are given. LOOK=ember picks another colour. */
const {serve,open,launch,STORY}=require('./cam'),{REEL,STORIES,at,BASE}=require('./cuts'),fs=require('fs');
const [,,which,fps=30,dpr=8/3,dir='out/f-'+which,from=0,to=1e9]=process.argv,F=which=='reel'?REEL:STORIES[which-1];
(async()=>{fs.mkdirSync(dir,{recursive:true});const s=await serve(),b=await launch(STORY,+dpr),port=s.address().port,P={};
const page=async k=>P[k]||(P[k]=(async()=>{const p=await open(b,port,{...STORY,dpr:+dpr,look:k});p.cdp=await p.context().newCDPSession(p);return p})());
const N=Math.round(F.len*fps),a=Math.max(0,Math.round(from*fps)),z=Math.min(N,Math.round(to*fps));let last='',t0=Date.now();
for(let n=a;n<z;n++){const st=at(F,n/fps),solvas=st.look=='solvas',p=await page(solvas?'solvas':BASE),lk=(solvas?'solvas':st.look);
 await p.evaluate(([st,first,ticks])=>{if(!S.solvas&&location.hash!='#'+st.look)location.hash=st.look;const ids=st.set.map(x=>x[0]);S.on(ids);if(!S.solvas)S.amb(st.amb);st.set.forEach(([id,q,v])=>{S.fade(id,v);S.set(id,q)});
  if(st.pick)S.pick(st.pick.k,st.pick.turn,st.pick.from,st.pick.rise);else S.pick(0);S.fly(st.fly);if(st.press)S.press(...st.press);if(st.turned!=null&&!window.TD){window.TD=1;S.turn(st.turned)}
  TICK(first?90:ticks)},[st,n==a,60/fps]);
 if(lk!=last){await p.waitForTimeout(260);last=lk}
 const r=await p.cdp.send('Page.captureScreenshot',{format:'jpeg',quality:+dpr>1?98:92,optimizeForSpeed:true});fs.writeFileSync(dir+'/'+String(n).padStart(5,'0')+'.jpg',Buffer.from(r.data,'base64'))}
console.log(which,'frames',z-a,'of',N,((Date.now()-t0)/(z-a)).toFixed(0)+' ms each');await b.close();s.close()})();
