// Play check: you block during DAEMON's attack with Goro Takemura (Vengeful Bodyguard) face up, and the game offers his discard-to-draw. DAEMON's plays are pinned so the check doesn't depend on its choices.
module.exports=async()=>{const g=window.__T.g,S=window.__T.S;localStorage.setItem('dcShowOff','1');location.hash='#practice';
 g('pxStart')(0,-1,'normal',1,0,'daemon');const PX=g('PX'),D=PX.D,H=PX.H,C=n=>S.cards[n];
 const wait=async f=>{for(let k=0;k<200&&!f();k++)await new Promise(r=>setTimeout(r,100))};
 window.__mp=g('mainPhase');window.__ap=g('atkPick');
 g('mainPhase=function(){}');g('atkPick=function(p,o,u,X){return p===window.__T.g("PX").D&&!u.__a?(u.__a=1,{t:"gig",ap:atkPow(p,u)}):null}');
 let r={};try{
 D.field=[g('mkUnit')(C('swordwise huscle'))];D.field[0].lag=false;D.hand=[];D.L=[];
 const b=g('mkUnit')(C('la llorona: ghost of the past'));b.lag=false;b.f.blk=1;H.field=[b];
 const gc=C('goro takemura: vengeful bodyguard');H.L[0]={c:gc,f:g('fx')(gc),up:true,spent:false,gone:false};
 const junk=C('secondhand bombus');H.hand=[junk];H.left=0;H.g=[{s:6,v:3}];H.gigs=1;PX.cur=1;PX.t=2;PX.ph='x';
 g('pxNext')();await wait(()=>PX.ph==='def'||PX.cur!==1);r.def=PX.ph==='def';if(!r.def){r.ph=PX.ph;r.cur=PX.cur;r.log=PX.log.slice(-5).map(e=>e.t)}
 if(r.def){document.querySelector('[data-pxdb="0"]').click();await wait(()=>PX.ph==='pick'||PX.cur!==1);r.asked=PX.ph==='pick'&&/Goro Takemura/.test(PX.pq.need.q);
  if(r.asked){document.querySelector('[data-pxq="0"]').click();await wait(()=>PX.cur!==1);r.done=PX.cur===0&&H.trash.includes(junk)}}
 }finally{g('mainPhase=window.__mp');g('atkPick=window.__ap');localStorage.removeItem('dcShowOff')}
 return r};
