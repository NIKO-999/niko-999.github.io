const src=require('fs').readFileSync(process.argv[2]+'/logic.js','utf8');const {Component}=new Function('DCLogic',src+';return {Component}')(class{constructor(p){this.props=p}setState(o){Object.assign(this.state,o)}});
let c;const mk=s=>{c=new Component({start:s})},R=()=>c.renderVals(),P=f=>{f({target:{value:'x'}});clearTimeout(c.tm)},ok=(n,b)=>console.log(b?'ok ':'FAIL',n);
mk('notifs');const n0=R().nt.n;ok('new ones '+n0,n0===4);P(R().nt.g[0].l[2].go);ok('no food opens Tom food',R().v.client&&R().cl.name==='Tom'&&R().onFood);P(R().goList);ok('one fewer',R().nt.n===3);
P(R().nt.open);P(R().nt.g[0].l[0].go);ok('message opens Maya',R().v.thread&&R().th.name==='Maya');P(R().th.back);ok('and back to notifications',R().v.notifs);ok('two left',R().nt.n===2);P(R().nt.all);ok('all read',R().nt.n===0&&!R().nt.any);
P(R().nt.g[1].l[0].go);ok('missed opens the day',R().dayOpen&&R().dy.miss);mk('notifs');P(R().nt.g[2].l[1].go);ok('check-in opens Elle',R().v.review&&R().ci.name==='Elle');P(R().ci.back);ok('back again',R().v.notifs);
P(R().nt.set);P(R().nt.tell[3].go);ok('turned off',!R().nt.tell[3].on);P(R().nt.back);ok('back to list',R().v.notifs);mk('biz');P(R().biz.a[5].go);ok('from Business',R().v.notset);P(R().nt.back);ok('back to Business',R().v.biz);
mk('food'in{}?'':'foodtab');P(R().swap);P(R().faces.find(f=>f.name==='Ben').go);ok('switch keeps the tab',R().cl.name==='Ben'&&R().onFood&&!R().swapOpen);
mk('lock');P(R().nt.lock[0].go);ok('lock screen opens the message',R().v.thread);mk('home');ok('home: two to look at',R().lookC.length===2);
