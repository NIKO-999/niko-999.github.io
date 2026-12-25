/* A picture of each story, for anyone who would rather post a still, and the Reel's cover. node stills.js [look] [scale] [dir] */
const {serve,open,launch,still,STORY}=require('./cam'),fs=require('fs');const look=process.argv[2]||'violet',dpr=+(process.argv[3]||16/3),dir=process.argv[4]||'out/stills2';
const L=[['1-184-million','gw',.29,.3],['2-beat-last-time','p',0,.3],['3-guesswork-gone','sp',.55,.55],['4-got-you','pl',0,.62],['5-month-wrapped','wr',.4,.4],['6-from-your-wrist','ev',.7,.45],['7-pick-your-look','pick',0,.3],['8-starts-here','rise',1,.3]];
(async()=>{fs.mkdirSync(dir,{recursive:true});const s=await serve(),b=await launch(STORY,dpr),p=await open(b,s.address().port,{...STORY,dpr,look});
for(const [name,id,q,am] of L){await p.evaluate(([id,q,am,look])=>{S.pick(0);S.amb(am);const r=id=='pick'?'p':id;S.on([r]);S.fade(r,1);S.set(r,q);if(id=='pick')S.pick(look);TICK(90)},[id,q,am,look]);await still(p,dir+'/'+name+'.png')}
await b.close();s.close()})();
