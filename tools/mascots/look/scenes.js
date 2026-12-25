const {lift,food,wo,iso,day,NOW}=require('./look.js');const {dress}=require('./mock.js');const fs=require('fs');const td=iso(NOW);
const act=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const L=(m,o,x)=>Object.assign({'lift.mode.v1':m,'lift.skin.v1':'violet','lift.v1':lift(o)},x);const F=(m,o,x)=>Object.assign({'fuel2.mode.v1':m,'fuel2.asked.v1':'1','fuel2.v1':Object.assign({},food,o)},x);
const pic=(n,x='')=>`<img class="sk-pic" alt="" src="/__m/art/${n}.webp" style="${x}">`;
const css=`
/* ── welcome: the card over a blurred app becomes the whole first screen ── */
.lf-gq.lf-su{padding:0!important;background:var(--bg)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;display:block!important}
.lf-su .lf-gq-c{max-width:none!important;height:100%;min-height:0!important;border-radius:0!important;background:none!important;padding:0 0 calc(var(--safe-b) + 6px)!important;display:flex;flex-direction:column}
.sk-hero{flex:1 1 0;min-height:120px;position:relative;overflow:hidden;background:#ebe2ef}
.sk-hero img{position:absolute;left:0;right:0;top:0;width:100%;height:100%;object-fit:cover;object-position:50% 78%}
.lf-su .lf-su-w{flex:none!important;position:relative;margin-top:-30px;padding-top:28px;border-radius:32px 32px 0 0;background:var(--bg)}
.lf-su .lf-su-p{padding:0 8px}.lf-su h2{font-size:32px!important;font-weight:680!important;letter-spacing:-.02em!important;margin:0 0 6px!important}
.lf-su .lf-su-p p{min-height:0!important;margin:0 0 14px!important;font-size:16px!important}
.lf-su .lf-su-l{border-top:0!important;flex:none!important;margin:0 12px;border-radius:24px;background:var(--card);box-shadow:var(--card-shadow)}
.lf-su .lf-su-r{min-height:52px!important;font-size:15.5px!important}.lf-su .lf-su-r:last-child{border-bottom:0!important}
.lf-su .lf-su-go{min-height:54px!important;width:calc(100% - 24px)!important;margin:16px 12px 0!important;font-size:17px!important}
.lf-su .lf-cya-bk{top:calc(var(--safe-t) + 2px)!important}
/* ── Today: the figure stands on the button ── */
.sk-stand{position:absolute;right:10px;bottom:100%;pointer-events:none;height:var(--h);transform-origin:50% 100%}
.sk-stand img{height:100%;display:block}
.sk-stand::before{content:'';position:absolute;left:12%;right:12%;bottom:-5px;height:11px;border-radius:50%;background:radial-gradient(closest-side,rgba(44,30,52,.34),rgba(44,30,52,0));}
html:root[data-mode] #lfHome .lf-today.sk-on{background:var(--field)!important;box-shadow:none!important}
.sk-on .lf-chips{margin-bottom:30px!important}
.sk-on .lf-go{position:relative;background:var(--perch)!important}
.sk-on .lf-title-box{font-size:31px!important;font-weight:680!important;line-height:1.02!important;padding-right:0;max-width:calc(100% - 116px);white-space:normal!important;text-align:left}
.sk-on .lf-sub,.sk-on .lf-chips{max-width:calc(100% - 120px)}
.sk-on .lf-chips>*{background:color-mix(in srgb,var(--card) 62%,transparent)!important}
.sk-on .lf-cdq{color:var(--today-ink)!important}
/* ── a rest day, and a finished one ── */
html:root[data-mode] #lfHome #lfRestDay.sk-rest{background:var(--field)!important;box-shadow:none!important;padding-top:8px!important}
.sk-sit{position:relative;width:max-content;margin:0 auto 6px}.sk-sit img{display:block;position:relative}.sk-sit::before{content:'';position:absolute;left:2%;right:-6%;bottom:-6px;height:26px;border-radius:50%;background:radial-gradient(closest-side,rgba(44,30,52,.30),rgba(44,30,52,0))}
.sk-rest .lf-go{background:var(--perch)!important}.sk-rest .lf-title-box{font-size:31px!important;font-weight:680!important}
.sk-fin{margin:-8px -20px 18px;height:250px;background:var(--field);border-radius:0 0 30px 30px;position:relative;overflow:hidden;display:flex;justify-content:center;align-items:flex-end}
.sk-fin img{height:232px;position:relative}.sk-fin::before{content:'';position:absolute;left:50%;width:210px;margin-left:-96px;bottom:12px;height:26px;border-radius:50%;background:radial-gradient(closest-side,rgba(44,30,52,.30),rgba(44,30,52,0))}.lf-cv,.lf-ul{display:none!important}
.sk-fsheet{background:var(--sheet)!important;overflow:hidden}.sk-fsheet>.lf-sh-bd{padding-top:0!important}.sk-fsheet>.lf-sh-hd,.sk-fsheet>.lf-grab,.sk-fsheet>.lf-sh-grab{background:var(--field)!important}
.sk-table{position:fixed;left:0;right:0;top:0;height:400px;z-index:50;background:#f4e6d8;overflow:hidden}.sk-table img{width:100%;display:block}
.fu-rcnone{padding-top:26px!important}.fu-rcnone b{font-family:Soft,Inter,sans-serif;font-size:23px!important;font-weight:680!important;letter-spacing:-.012em;margin-top:6px!important}
`;
const home=(n,h)=>`(()=>{const c=document.querySelector('.lf-today');c.classList.add('sk-on');const g=c.querySelector('.lf-go');const d=document.createElement('div');d.className='sk-stand';d.style.setProperty('--h','${h}px');d.innerHTML=${JSON.stringify(pic(n))};g.appendChild(d)})()`;
const S={};
for(const m of ['light','dark']){const k=m==='dark'?'-dark':'';
 S['welcome'+k]={app:'lift',mode:m,store:{'lift.mode.v1':m,'lift.skin.v1':'violet'},steps:[dress('lift',css),async p=>{await p.waitForSelector('.lf-su');await p.evaluate(h=>{const c=document.querySelector('.lf-su .lf-gq-c'),d=document.createElement('div');d.className='sk-hero';d.innerHTML=h;c.insertBefore(d,c.querySelector('.lf-su-w'))},`<img alt="" src="/__m/art/${m==='dark'?'hero_solva_dark':'hero_solva'}.webp">`)}],wait:900};
 S['home'+k]={app:'lift',mode:m,store:L(m),steps:[dress('lift',css),home('oat-clean',134)]};
 S['live'+k]={app:'lift',mode:m,store:L(m,{},{'lift.active.v1':act('act-mid.json')}),steps:[dress('lift',css),"document.getElementById('lfLive').click()"],wait:900};
 S['done'+k]={app:'lift',mode:m,store:L(m,{},{'lift.active.v1':act('act-done.json')}),steps:[dress('lift',css),"document.getElementById('lfLive').click()",async p=>{await p.waitForTimeout(500);await p.evaluate(()=>{const b=document.querySelector('#lfFinHd');(b&&b.offsetParent?b:document.querySelector('#lfFinishBar')).click()});await p.waitForTimeout(600);await p.evaluate(()=>{const s=[...document.querySelectorAll('.lf-sheet')].pop();[...s.querySelectorAll('button')].filter(b=>/^Finish$/.test(b.textContent.trim())).pop().click()});await p.waitForSelector('#lfFin');await p.evaluate(h=>{const o=document.querySelector('.lf-fin-ok'),d=document.createElement('div');d.className='sk-fin';d.innerHTML=h;o.replaceWith(d);d.closest('.lf-sheet').classList.add('sk-fsheet')},pic(require('fs').existsSync(__dirname+'/art/oat_five-clean.webp')?'oat_five-clean':'oat_lift-clean'))}],wait:2600};
 S['rest'+k]={app:'lift',mode:m,store:L(m,{rd:{[td]:1}}),steps:[dress('lift',css),`(()=>{const c=document.getElementById('lfRestDay');c.classList.add('sk-rest');const o=c.querySelector('.lf-rd-moon');const t=document.createElement('div');t.className='sk-sit';t.innerHTML=${JSON.stringify(pic('oat_rest-clean','height:186px'))};o.replaceWith(t)})()`]};
 for(const v of ['cal','lib','you'])S[v+k]={app:'lift',mode:m,store:L(m),steps:[dress('lift',css),`document.querySelector('.lf-bar [data-v="${v}"]').click()`]};
 S['food'+k]={app:'fuel2',mode:m,store:F(m),steps:[dress('fuel2',css)]};
 S['target'+k]={app:'fuel2',mode:m,store:{'fuel2.mode.v1':m},steps:[dress('fuel2',css),async p=>{await p.waitForSelector('#fuAskBody');await p.evaluate(h=>{const d=document.createElement('div');d.className='sk-table';d.innerHTML=h;document.body.appendChild(d)},`<img alt="" src="/__m/art/${m==='dark'?'hero_food_dark':'hero_food'}.webp">`)}],wait:900};
 S['recipes'+k]={app:'fuel2',mode:m,store:F(m),steps:[dress('fuel2',css),"document.querySelector('.fu-fab:not(#fuBarSay)').click()","document.getElementById('fuTabR').click()",`(()=>{const e=document.getElementById('fuRcEmpty');const t=document.createElement('div');t.innerHTML=${JSON.stringify(pic('oat_wait','height:230px;display:block;margin:0 auto'))};e.querySelector('svg').replaceWith(t.firstChild)})()`]};
}
module.exports=S;
