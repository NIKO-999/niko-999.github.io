/* THE SWIPE POST (01 to 10) and the single posts after it. node posts.js [look] [sharpness] [folder] */
const {serve,open,launch,still,POST}=require('./cam'),fs=require('fs');
const look=process.argv[2]||'violet',dpr=+(process.argv[3]||2.5),dir=process.argv[4]||'out/posts';
const SWIPE=[['184-million','gw',.29],['2-in-5','gw',.6],['solva-solves-that','gw',.95],['beat-last-time','p',0],['beside-every-set','p',.25],['rest-begins','p',.53],['describe-it','sp',.215],['guesswork-gone','sp',.55],['month-wrapped','wr',.4],['starts-here','rise',1]];
const MORE=[['lifts-growing','p',.76,.3],['got-you','pl',0,.62],['at-a-glance','ev',.44,.3],['from-your-wrist','ev',.7,.45],['all-in-one','more',1,.12],['pick-your-look','pick',0,.3],['tomorrow-is-ready','p',1,.7]];
(async()=>{fs.mkdirSync(dir,{recursive:true});const s=await serve(),b=await launch(POST,dpr),port=s.address().port;
const job=async(list,from,strip)=>{const p=await open(b,port,{...POST,dpr,look});for(let k=0;k<list.length;k++){const [name,id,q,am]=list[k];
 await p.evaluate(([id,q,k,n,strip,am,look])=>{document.body.classList.toggle('typing',id=='sp'&&q<.3);S.pick(0);if(strip)S.strip(k,n);else S.amb(am);const real=id=='pick'?'p':id;S.on([real]);S.fade(real,1);S.set(real,q);if(id=='pick')S.pick(look);document.getElementById('igb').style.display=id=='rise'?'none':'';TICK(90)},[id,q,k,list.length,strip,am,look]);
 await still(p,dir+'/'+String(from+k).padStart(2,'0')+'-'+name+'.png')}};
await Promise.all([job(SWIPE.slice(0),1,1),job(MORE,11,0)]);await b.close();s.close()})();
