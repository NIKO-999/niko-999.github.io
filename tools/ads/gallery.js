/* The page a package is opened from, one for each app: node tools/ads/gallery.js <dir>
   Writes <dir>/out/<app>/index.html beside the pictures. */
const fs = require('fs'), path = require('path');
const { LOOKS } = require('./looks.js'), A = require('./ads.js'), { C, txt } = require('./copy.js');
const DIR = process.argv[2], esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
for (const app of ['lift', 'food']) {
  const c = C[app], src = path.join(DIR, 'out', app), out = path.join(DIR, 'pub', app), looks = LOOKS[app].filter((l) => l.mode === 'dark');
  const data = { app, name: c.title.replace(/: /, '-').replace(/ /g, '-'), tags: c.tags, posts: c.posts, stories: A.STORIES[app], looks: looks.map((l) => ({ k: l.key, n: l.name, a: A.pal(app, l).a })), pal: Object.fromEntries(LOOKS[app].map((l) => { const p = A.pal(app, l); return [l.id, [p.bg, p.ink, p.dim, p.a, p.onA, p.t]]; })), text: txt(app), first: app === 'lift' ? 'violet-dark' : 'cream-light' };
  fs.mkdirSync(out, { recursive: true });
  /* a look is one file, its pictures inside it: hundreds of loose ones would be a request each */
  for (const l of LOOKS[app]) {
    const o = {}; for (const f of fs.readdirSync(path.join(src, l.id)).filter((f) => f.endsWith('.jpg'))) o[f] = fs.readFileSync(path.join(src, l.id, f)).toString('base64');
    o['profile.jpg'] = fs.readFileSync(path.join(src, 'profile', l.key + '.jpg')).toString('base64'); fs.writeFileSync(path.join(out, l.id + '.json'), JSON.stringify(o));
    const v = path.join(src, l.id, 'reel.mp4'); if (fs.existsSync(v)) fs.copyFileSync(v, path.join(out, l.id + '.mp4'));
  }
  fs.copyFileSync(path.join(__dirname, '..', '..', 'arc', 'fonts', 'Inter.woff2'), path.join(out, 'inter.woff2')); fs.writeFileSync(path.join(out, 'captions.txt'), txt(app));
  fs.writeFileSync(path.join(out, 'index.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>${c.title} Instagram package</title>
<meta name="claude:search" content="An Instagram launch package for ${c.title}, an iPhone app: nine feed posts, five stories, a Reel and a profile picture in every colour of the app, light and dark. Pick a colour, tap a picture to save it or copy its caption, or save everything as a zip. A social media ad kit, a gallery of creatives.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
@font-face{font-family:Inter;src:url(inter.woff2);font-weight:100 900}
*{box-sizing:border-box;min-width:0;margin:0}
body{background:var(--bg);color:var(--ink);font:16px/1.5 Inter,system-ui,sans-serif;overflow-x:clip;transition:background .3s,color .3s}
main{max-width:1160px;margin:auto;padding:26px 16px 80px}
h1{font-size:clamp(32px,7vw,48px);line-height:1.02;letter-spacing:-.045em;font-weight:800}
h2{font-size:26px;letter-spacing:-.035em;font-weight:750;line-height:1.1;margin:46px 0 4px}
p{color:var(--dim);max-width:66ch}
button{font:600 16px/1 Inter,system-ui,sans-serif;min-height:46px;padding:0 20px;border:0;border-radius:23px;background:color-mix(in srgb,var(--ink) 11%,transparent);color:var(--ink);cursor:pointer}
button.go{background:var(--a);color:var(--on)}button:disabled{opacity:.55}
:focus-visible{outline:3px solid var(--t);outline-offset:3px}
.bar{position:sticky;top:0;z-index:5;background:var(--bg);margin:18px -16px 0;padding:10px 16px 12px}
.sw{display:grid;grid-template-columns:repeat(8,minmax(0,44px));justify-content:space-between}.sw button{height:44px;min-height:44px;padding:6px 0;aspect-ratio:auto;border-radius:50%;background:none}.sw i{display:block;width:32px;height:32px;margin:auto;border-radius:50%;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 22%,transparent)}.sw button[aria-checked=true] i{outline:2.5px solid var(--ink);outline-offset:3px}
.row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.sw+.row{margin-top:8px;justify-content:space-between}
.md{display:flex;gap:4px}.md button{min-height:44px;padding:0 16px;background:none;color:var(--dim)}.md button[aria-pressed=true]{background:color-mix(in srgb,var(--ink) 12%,transparent);color:var(--ink)}
.g{display:grid;gap:8px;margin-top:16px}.po{grid-template-columns:repeat(3,minmax(0,1fr))}.so{grid-template-columns:repeat(3,minmax(0,1fr))}
.g button{padding:0;min-height:0;height:auto;border-radius:10px;overflow:hidden;background:color-mix(in srgb,var(--ink) 7%,transparent)}.po button{aspect-ratio:4/5}.so button{aspect-ratio:9/16}
.g img{display:block;width:100%;height:100%;object-fit:cover}
.two{display:grid;gap:24px;grid-template-columns:minmax(0,1fr)}video{display:block;width:100%;max-width:300px;aspect-ratio:9/16;border-radius:16px;background:#000;margin:16px 0 12px}
.pp{width:180px;height:180px;border-radius:50%;margin:16px 0 14px;display:block}
.ad{border-top:1px solid color-mix(in srgb,var(--ink) 16%,transparent);padding:18px 0;display:grid;gap:4px}.ad b{font-size:19px;letter-spacing:-.02em}.ad p{color:var(--ink)}.ad small{font-size:14px;color:var(--dim)}.ad button{justify-self:start;margin-top:10px}
dialog{margin:auto;border:0;padding:0;width:min(100vw,900px);max-width:100vw;max-height:100dvh;background:var(--bg);color:var(--ink);border-radius:0}dialog::backdrop{background:rgba(0,0,0,.8)}
.v{padding:14px 16px 26px;display:grid;gap:14px}.v img{display:block;margin:auto;max-width:100%;max-height:62dvh;border-radius:12px}.v .row{justify-content:center}.v pre{white-space:pre-wrap;font:16px/1.5 Inter,system-ui,sans-serif;max-width:60ch;margin:auto}
#say{position:fixed;left:50%;bottom:24px;translate:-50% 0;background:var(--ink);color:var(--bg);font-weight:600;padding:13px 20px;border-radius:24px;opacity:0;pointer-events:none;transition:opacity .2s;z-index:9;max-width:92vw;text-align:center}#say.on{opacity:1}
@media(min-width:760px){.so{grid-template-columns:repeat(5,minmax(0,1fr))}.two{grid-template-columns:1fr 1fr}.g{gap:12px}dialog{border-radius:22px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style></head><body><main>
<h1>${c.title}</h1>
<p style="margin-top:10px">Nine posts, five stories, a Reel and a profile picture in ${looks.length} colours, dark and light. Pick a look, then tap a picture to save it or copy its caption.</p>
<div class="bar"><div class="sw" id="sw" role="radiogroup" aria-label="Colour"></div><div class="row"><b id="nm"></b><div class="md" id="md"><button data-m="dark">Dark</button><button data-m="light">Light</button></div></div></div>
<h2>Posts</h2><p>1080 by 1350. Post number 9 first and number 1 last, and your profile grid reads like this. For one carousel, use ${c.carousel}.</p><div class="g po" id="po"></div>
<h2>Stories</h2><p>1080 by 1920, with room at the foot for a link sticker.</p><div class="g so" id="so"></div>
<div class="two"><section><h2>Reel</h2><p>${app === 'lift' ? 'Thirty seconds of the app in use, silent. Cuts land on half seconds, so add any track at 120 beats a minute.' : '12 seconds, silent. Add music in Instagram.'}</p><video id="vd" controls playsinline muted loop preload="metadata"></video><button id="vs">Save the Reel</button></section>
<section><h2>Profile picture</h2><p>1080 square, in this colour.</p><img class="pp" id="pp" data-p="profile.jpg" alt="Profile picture"><button id="ps">Save the picture</button><h2>Bio</h2><p style="white-space:pre-line;color:var(--ink);margin:10px 0 14px" id="bio">${esc(c.bio)}</p><button id="bs">Copy the bio</button></section></div>
<h2>Paid ads</h2><p style="margin-bottom:16px">Paste these into Ads Manager.</p>${c.ads.map((a, i) => `<div class="ad"><b>${esc(a[0])}</b><p>${esc(a[1])}</p><small>Description: ${esc(a[2])}</small><small>Use with ${esc(a[3])}</small><button data-ad="${i}">Copy the text</button></div>`).join('')}
<h2>Save it all</h2><p>A zip opens in the Files app with one tap.</p><div class="row" style="margin-top:16px"><button class="go" id="z1">This look</button><button id="z2">Every look</button><button id="cs">Copy all captions</button></div>
</main><dialog id="dg" aria-label="Picture"><div class="v"><img id="di" alt=""><div class="row"><button class="go" id="ds">Save</button><button id="dc">Copy caption</button><button id="dx">Close</button></div><pre id="dp"></pre></div></dialog><div id="say" role="status"></div>
<script>{
const D=${JSON.stringify(data).replace(/</g, '\\u003c')},ADS=${JSON.stringify(c.ads).replace(/</g, '\\u003c')},$=i=>document.getElementById(i);
let look=D.first,cur=null,dl=null,busy=0;
const ids=Object.keys(D.posts),key=()=>look.replace(/-(dark|light)$/,''),mode=()=>look.endsWith('dark')?'dark':'light';
const say=(t,stay)=>{$('say').textContent=t;$('say').classList.add('on');clearTimeout(say.t);if(!stay)say.t=setTimeout(()=>$('say').classList.remove('on'),2400)};
const copy=t=>navigator.clipboard.writeText(t).then(()=>say('Copied'),()=>say('Could not copy here'));
const get=async u=>{const r=await fetch(u);if(!r.ok)throw 0;return r.arrayBuffer()};
const nice=e=>e&&e.code==='declined'?'Not saved':'Saving is not available here. Hold the picture and choose Save to Photos';
const cache={};
const pics=l=>cache[l]||(cache[l]=fetch(l+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(o=>{const m={};for(const f in o){const s=atob(o[f]),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);m[f]={b,u:URL.createObjectURL(new Blob([b],{type:'image/jpeg'}))}}return m}).catch(e=>{delete cache[l];throw e}));
async function save(url,name){if(busy)return;busy=1;try{if(!dl)throw 0;await dl.save({filename:name,data:new Blob([await get(url)])});say('Ready')}catch(e){say(nice(e))}busy=0}

/* a zip with nothing squeezed: pictures and film are squeezed already */
const T=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n});
const crc=b=>{let c=-1;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return(c^-1)>>>0};
async function zip(looks,name){if(busy)return;if(!dl)return say('Saving is not available here');busy=1;try{
const parts=[],dir=[];let off=0,n=0,q=looks.slice(),got={'captions.txt':new TextEncoder().encode(D.text)};
await Promise.all([0,1,2].map(async()=>{let l;while(l=q.shift()){const p=await pics(l);for(const f in p)got[l+'/'+f]=p[f].b;got[l+'/reel.mp4']=new Uint8Array(await get(l+'.mp4'));say('Packing '+(++n)+' of '+looks.length,1)}}));const list=Object.keys(got).sort();
for(const u of list){const b=got[u],nm=new TextEncoder().encode(u),c=crc(b),h=new DataView(new ArrayBuffer(30)),d=new DataView(new ArrayBuffer(46));
h.setUint32(0,0x04034b50,1);h.setUint16(4,20,1);h.setUint16(6,2048,1);h.setUint16(12,0x5d98,1);h.setUint32(14,c,1);h.setUint32(18,b.length,1);h.setUint32(22,b.length,1);h.setUint16(26,nm.length,1);
d.setUint32(0,0x02014b50,1);d.setUint16(4,20,1);d.setUint16(6,20,1);d.setUint16(8,2048,1);d.setUint16(14,0x5d98,1);d.setUint32(16,c,1);d.setUint32(20,b.length,1);d.setUint32(24,b.length,1);d.setUint16(28,nm.length,1);d.setUint32(42,off,1);
parts.push(h,nm,b);dir.push(d,nm);off+=30+nm.length+b.length}
const ds=dir.reduce((a,x)=>a+x.byteLength,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,1);e.setUint16(8,list.length,1);e.setUint16(10,list.length,1);e.setUint32(12,ds,1);e.setUint32(16,off,1);
await dl.save({filename:name+'.zip',data:new Blob([...parts,...dir,e])});say('Ready')}catch(x){say(x&&x.code==='declined'?'Not saved':'Could not save the zip')}busy=0}
const tile=(kind,i,n)=>'<button data-f="'+kind+'-'+i+'" data-i="'+i+'"><img data-p="'+kind+'-'+i+'.jpg" alt="'+kind+' '+(n+1)+': '+D.posts[i][0]+'"></button>';
function draw(){const p=D.pal[look],r=document.documentElement.style;['--bg','--ink','--dim','--a','--on','--t'].forEach((k,i)=>r.setProperty(k,p[i]));r.colorScheme=mode();
$('sw').querySelectorAll('button').forEach(b=>b.setAttribute('aria-checked',b.dataset.k===key()));$('md').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===mode()));
$('nm').textContent=D.looks.find(l=>l.k===key()).n+', '+mode();$('po').innerHTML=ids.map((i,n)=>tile('post',i,n)).join('');$('so').innerHTML=D.stories.map((i,n)=>tile('story',i,n)).join('');
$('vd').removeAttribute('poster');$('vd').src=look+'.mp4';const l=look;
pics(l).then(m=>{if(l!==look)return;document.querySelectorAll('[data-p]').forEach(e=>e.src=m[e.dataset.p].u);$('vd').poster=m['story-'+D.stories[0]+'.jpg'].u},()=>{if(l===look)say('Could not load the pictures. Check your signal and pick the colour again')})}
const go=l=>{look=l;draw();try{history.replaceState(null,'','#'+l)}catch(e){}};
$('sw').innerHTML=D.looks.map(l=>'<button role="radio" data-k="'+l.k+'" aria-label="'+l.n+'" title="'+l.n+'"><i style="background:'+(l.k==='solvas'?'linear-gradient(#f3e3c3 38%,#9bb966 38% 62%,#4c7430 62%)':l.a)+'"></i></button>').join('');
$('sw').onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.k+'-'+mode())};
$('sw').onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const n=D.looks.length,i=(D.looks.findIndex(l=>l.k===key())+d+n)%n;go(D.looks[i].k+'-'+mode());$('sw').children[i].focus()}};
$('md').onclick=e=>{const b=e.target.closest('button');if(b)go(key()+'-'+b.dataset.m)};
for(const g of['po','so'])$(g).onclick=e=>{const b=e.target.closest('button');if(!b||!b.firstChild.src)return;const p=D.posts[b.dataset.i];cur={u:b.firstChild.src,n:D.name+'-'+look+'-'+b.dataset.f+'.jpg',c:p[1]+'\\n\\n'+D.tags};$('di').src=cur.u;$('di').alt=p[2];$('dp').textContent=cur.c;$('dg').showModal();$('dg').scrollTop=0};
$('dx').onclick=()=>$('dg').close();$('dg').onclick=e=>{if(e.target===$('dg'))$('dg').close()};
/* the message has to sit in the open dialog, or it is drawn behind it */
$('dg').addEventListener('close',()=>document.body.append($('say')));new MutationObserver(()=>{if($('dg').open)$('dg').append($('say'))}).observe($('dg'),{attributes:true,attributeFilter:['open']});
$('ds').onclick=()=>save(cur.u,cur.n);$('dc').onclick=()=>copy(cur.c);$('vs').onclick=()=>save(look+'.mp4',D.name+'-'+look+'-reel.mp4');$('ps').onclick=()=>save($('pp').src,D.name+'-'+key()+'-profile.jpg');
$('bs').onclick=()=>copy($('bio').textContent);$('cs').onclick=()=>copy(D.text);
document.querySelectorAll('[data-ad]').forEach(b=>b.onclick=()=>copy(ADS[b.dataset.ad].slice(0,3).join('\\n\\n')));
$('z1').onclick=()=>zip([look],D.name+'-'+look);$('z2').onclick=()=>zip(Object.keys(D.pal),D.name+'-everything');
const hash=()=>{const h=location.hash.slice(1);if(D.pal[h]&&h!==look){look=h;draw()}};addEventListener('hashchange',hash);const h0=location.hash.slice(1);if(D.pal[h0])look=h0;draw();
if(self.claude&&claude.use)claude.use('downloads').then(d=>dl=d,()=>{});
}</script></body></html>`);
}
