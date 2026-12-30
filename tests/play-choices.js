// Play check: choices your own cards give you are asked, also when they come up during DAEMON's attack or at the end of a turn,
// and a problem the live rule checker sees in Play is counted once, for Play only. DAEMON's plays are pinned.
module.exports=async()=>{const g=window.__T.g,S=window.__T.S;localStorage.setItem('dcShowOff','1');location.hash='#practice';const r={},C=n=>S.cards[n];
 const wait=async f=>{for(let k=0;k<100&&!f();k++)await new Promise(r=>setTimeout(r,50))};
 const mk=(n,o={})=>Object.assign(g('mkUnit')(C(n)),{lag:false},o);
 const start=()=>{g('pxStart')(0,-1,'normal',1,0,'daemon');const PX=g('PX');for(const q of [PX.H,PX.D]){q.field=[];q.hand=[];q.L=[];q.g=[];q.gigs=0;q.trash=[]}PX.H.left=0;PX.cur=1;PX.t=2;PX.ph='x';return PX};
 window.__mp=g('mainPhase');window.__ap=g('atkPick');g('mainPhase=function(){}');
 try{
  // DAEMON's attack defeats your Screw: you pick which Unit comes back
  let PX=start(),H=PX.H;H.field=[mk('screw: lovelorn fool',{spent:true,frz:true,p:1})];H.trash=[C('minotaur'),C('corpo security')];PX.D.field=[mk('animals wrecker')];
  g('atkPick=function(p,o,u,X){return p===window.__T.g("PX").D&&!u.__a?(u.__a=1,{t:o.field[0],ap:atkPow(p,u)}):null}');
  g('pxNext')();await wait(()=>PX.ph==='pick'||PX.cur!==1);r.screwAsked=PX.ph==='pick'&&/Return which Unit/.test(PX.pq.need.q);
  if(r.screwAsked){const i=PX.pq.need.labs.indexOf('Corpo Security');document.querySelector(`[data-pxq="${i}"]`).click();await wait(()=>PX.cur!==1);r.screwDone=PX.cur===0&&PX.H.hand.some(c=>c.n==='Corpo Security')&&PX.H.trash.some(c=>c.n==='Minotaur')&&PX.H.trash.some(c=>c.n==='Screw: Lovelorn Fool')&&PX.log.filter(e=>/Screw: Lovelorn Fool is defeated/.test(e.t||'')).length===1}
  // Live with the Aftermath played by DAEMON: you pick which of your Units is defeated
  PX=start();H=PX.H;H.field=[mk('animals wrecker'),mk('swordwise huscle')];g('atkPick=function(){return null}');
  g('mainPhase=function(p,o,r,X){if(p===window.__T.g("PX").D&&!p.__l){p.__l=1;play(p,o,window.__T.S.cards["live with the aftermath"],r)}}');
  g('pxNext')();await wait(()=>PX.ph==='pick'||PX.cur!==1);r.aftAsked=PX.ph==='pick'&&/Aftermath/.test(PX.pq.need.q);
  if(r.aftAsked){document.querySelector('[data-pxq="1"]').click();await wait(()=>PX.cur!==1);r.aftDone=PX.H.field.length===1}
  // Tyger's Whisper: you may say no, and you choose the Legend's Call effect
  PX=start();H=PX.H;PX.cur=0;PX.ph='main';const dx=C('dexter deshawn: off the grid');H.L=[{c:dx,f:g('fx')(dx),up:false,spent:false,gone:false}];H.field=[mk('swordwise huscle')];H.ed=9;H.hand=[C("tyger's whisper")];g('pxMoney')();PX.sel='h:0';g('pxRender')();document.querySelector('[data-pxp="0"]').click();
  const qs=[];for(let k=0;k<20&&PX.ph==='pick';k++){const n=PX.pq.need;qs.push(n.q+'|'+n.none);PX.pq.ans.push(n.di>=0?n.di:0);g('pxPQ')()}
  r.tyger=qs.some(q=>/Call which/.test(q)&&/Don't Call/.test(q))&&qs.some(q=>/choose the Call effect/.test(q));
  // the rule checker: a Play problem is not a training problem
  g('RKLOG=[]');g('DBG={turns:0}');g('RK')(PX.H,'test');r.rkSplit=g('RKLOG').length===1&&!g('DBG').rk;g('DBG=null');g('rkKeep')();r.rkKept=/: test$/.test(g('rkTxt')())&&g('RKLOG').length===0;localStorage.removeItem('dcRkLog');
 }finally{g('mainPhase=window.__mp');g('atkPick=window.__ap');localStorage.removeItem('dcShowOff')}
 return r};
