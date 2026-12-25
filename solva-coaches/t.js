const fs=require('fs'),d=process.argv[2];const src=fs.readFileSync(d+'/logic.js','utf8'),html=fs.readFileSync(d+'/canvas/project/Main.dc.html','utf8');
const {Component,STARTS}=new Function('DCLogic',src+';return {Component,STARTS}')(class{constructor(p){this.props=p}setState(o){Object.assign(this.state,o)}});
let n=0;const walk=(v,f,p='')=>{if(typeof v==='function')f(p,v);else if(v&&typeof v==='object')for(const k in v)walk(v[k],f,p+'.'+k)};
const dis=(v,p)=>/pick\b/.test(p)&&false||p==='.nextM'&&v.noNext||p==='.prevM'&&v.noPrev||p==='.nextW'&&v.noNextW||p==='.prevW'&&v.noPrevW||(p==='.dayNext'&&(v.dy.last||!v.dayOpen))||(p==='.dayPrev'&&!v.dayOpen)||/cells|wk/.test(p)&&at(v,p.replace(/\.go$/,'')).off;
const at=(v,p)=>p.split('.').slice(1).reduce((a,k)=>a&&a[k],v);
const SH=+process.argv[3];let si=0;for(const st in STARTS){if(si++%(+process.argv[4]||4)!==SH)continue;const paths=[];let c=new Component({start:st});const v0=c.renderVals();walk(v0,p=>paths.push(p));
 for(const p of paths){c.state={};if(dis(v0,p))continue;at(v0,p)({target:{value:'K7PQ2M4X'}});clearTimeout(c.tm);const v=c.renderVals();n++;{const j=JSON.stringify(v);if(/NaN|undefined|Infinity/.test(j)||!Object.values(v.v).some(Boolean))throw Error('bad1 '+st+p+j.match(/.{60}(NaN|undefined|Infinity).{20}/));}
  const two=[];walk(v,q=>two.push(q)); const keep=c.state;if(n%1201==0)for(const q of two){const e=c;c.state={...keep};if(dis(v,q))continue;at(v,q)({target:{value:'hi'}});clearTimeout(e.tm);const x=e.renderVals();n++;if(!Object.values(x.v).some(Boolean))throw Error('blank '+st+p+q);if(/NaN|undefined/.test(JSON.stringify(x)))throw Error('bad '+st+p+q)}}}
/* top-level holes exist */
const v=new Component({}).renderVals();const loops=new Set([...html.matchAll(/ as="(\w+)"/g)].map(m=>m[1]));
const miss=[...html.matchAll(/\{\{ ([\w.]+) \}\}/g)].map(m=>m[1]).filter(h=>!loops.has(h.split('.')[0])&&!(h.split('.')[0] in v));
console.log(n,'presses ok; missing holes',[...new Set(miss)]);process.exit(0);
