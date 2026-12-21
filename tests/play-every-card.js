// Play check: every card, through the same buttons you use in Play.
// For each card it sets up a board, then plays it from your hand, Calls it / Goes Solo (Legends),
// and uses every Spend or Quick ability it gives you (face-up Legend, Unit on your field, Unit holding it as Gear).
// Every action must: ask you to pay its known cost FIRST (before any other choice or effect),
// finish without a page error, trip no rule check, never leave your money below 0, and leave
// exactly as many Eddies and Legends ready as you have money left.
// Plus Alt Cunningham (Soulkiller Architect) cases: both abilities can be used, the first only when you choose it.
module.exports=async()=>{const g=window.__T.g,S=window.__T.S;localStorage.setItem('dcShowOff','1');location.hash='#practice';
 g('pxStart')(0,-1,'normal',1,0,'daemon');const PX=g('PX'),C=n=>S.cards[n],mk=g('mkUnit'),fx=g('fx');
 const all=Object.values(S.cards),U=all.filter(c=>c.type==='Unit'&&c.pow!=null),P=all.filter(c=>c.type==='Program'),plain=U.filter(c=>!(c.t||'').trim()).concat(U).slice(0,4);
 const fail=[];let acts=0,paid=0;const counts={};
 const reset=()=>{const H=PX.H,D=PX.D;H.hand=[];H.field=plain.slice(0,2).map(c=>{const u=mk(c);u.lag=false;u.ent=0;return u});H.L=[];H.ed=12;H.edc=Array.from({length:12},()=>({c:null,sp:0}));
  H.g=[{s:4,v:1,id:901},{s:6,v:3,id:902}];H.gigs=2;H.trash=P.slice(0,3).concat(U.slice(0,2));H.lib=all.filter(c=>c.type!=='Legend').slice(0,12);H.fixer=[8,10,12,20];
  D.field=plain.slice(0,2).map((c,i)=>{const u=mk(c);u.lag=false;u.ent=0;u.spent=i===1;return u});D.g=[{s:8,v:5,id:903},{s:10,v:6,id:904}];D.gigs=2;D.hand=[];D.L=[];D.lib=all.filter(c=>c.type!=='Legend').slice(20,32);D.trash=[];D.ed=2;
  H.pdOn=0;H.pdUsed=0;H.callT=0;H.progP=0;H.cyb=0;PX.cur=0;PX.t=4;PX.ph='main';PX.sold=1;PX.pq=null;PX.sel=null;PX.undo=[];PX.rec=[];g('RKLOG').length=0;g('pxMoney')()};
 const ready=()=>{const H=PX.H;return H.edc.filter(e=>!e.sp).length+H.L.filter(l=>!l.spent&&!l.gone&&(!l.up||l.c.sell!==false)).length};
 // do one action, answer every question with its default, and check it
 const act=(name,fn,want)=>{acts++;const qs=[];let err=null;
  try{fn();for(let k=0;k<40;k++){const ph=PX.ph;
    if(ph==='pick'&&PX.pq&&PX.pq.need){const n=PX.pq.need;qs.push(n.q);PX.pq.ans.push(n.di>=0?n.di:(n.none?-1:0));g('pxPQ')()}
    else if(ph==='reveal')g('pxReveal')(true);else if(ph==='callfx')g('pxCfxPick')(0);else break}}catch(e){err=e.message}
  const X=PX.X,pay=qs.findIndex(q=>/^Pay \d+/.test(q)),n=pay>=0?+qs[pay].match(/^Pay (\d+)/)[1]:0,bad=[];
  if(err)bad.push('error: '+err);
  if(g('RKLOG').length)bad.push('rule check: '+g('RKLOG').join('; '));
  if(!X||X.money<0)bad.push('money below 0');
  if(PX.ph!=='main'&&PX.ph!=='attack'&&PX.ph!=='over')bad.push('stuck in '+PX.ph);
  if(want>0){paid++;if(pay!==0)bad.push(pay<0?`never asked to pay ${want}`:`asked "${qs[0]}" before paying`);else if(n!==want)bad.push(`asked to pay ${n}, cost is ${want}`)}
  try{g('pxTapSync')()}catch(e){}if(X&&ready()!==Math.max(0,X.money))bad.push(`${ready()} ready to tap but ${X.money} money left`);
  if(bad.length)fail.push(name+': '+bad.join(', '));return qs};
 try{
 for(const c of all){counts[c.type]=(counts[c.type]||0)+1;const H=()=>PX.H;
  if(c.type==='Legend'){
   // Call it from face down (pays 1 first unless Panam makes it free)
   reset();H().L=[{c,f:fx(c),up:false,spent:false,gone:false}];g('pxMoney')();act(`${c.n}: Call`,()=>g('pxCall')(0),H().field.some(u=>u.f.pfc)?0:1);
   // face up: Go Solo and every ability
   reset();H().L=[{c,f:fx(c),up:true,spent:false,gone:false}];g('pxMoney')();const l=H().L[0];
   if(g('pxSoloOK')(l)){const sc=g('soloCost')(H(),PX.D,l)-1;act(`${c.n}: Go Solo`,()=>g('pxAct')(()=>g('doPlay')(H(),PX.D,{solo:l},PX.X,PX.r),null,sc,l),sc)}
   reset();H().L=[{c,f:fx(c),up:true,spent:false,gone:false}];g('pxMoney')();const ab=g('pxAbils')().filter(a=>a.key==='l:0');
   for(let j=0;j<ab.length;j++){reset();H().L=[{c,f:fx(c),up:true,spent:false,gone:false}];g('pxMoney')();const A=g('pxAbils')(),i=A.findIndex(a=>a.key==='l:0'&&a.txt===ab[j].txt);if(i<0){fail.push(`${c.n}: ability "${ab[j].txt}" vanished`);continue}PX.abl=A;act(`${c.n}: ${ab[j].txt}`,()=>g('pxAbRun')(i),ab[j].cost-1)}
   continue}
  // from your hand
  reset();H().hand=[c];const can=g('pxCanPlay')(c);if(can&&!/^quick:/i.test(c.t||'')){const k=g('pCost')(H(),c,PX.D);act(`${c.n}: play`,()=>{PX.sel='h:0';g('pxRender')();const b=document.querySelector('[data-pxp="0"]');if(!b)throw new Error('no Play button');b.click()},k)}
  // its abilities on your field: as a Unit, or as Gear on a Unit
  const put=()=>{reset();if(c.type==='Unit'){const u=mk(c);u.lag=false;u.ent=0;H().field.unshift(u)}else if(c.type==='Gear'){const u=H().field[0];u.gl.push(c);u.gear++;u.p+=Math.max(0,c.pow??1);const gf=fx(c);for(const q in gf)u.f[q]=(u.f[q]||0)+gf[q]}g('pxMoney')()};
  if(c.type==='Unit'||c.type==='Gear'){put();const ab=g('pxAbils')().filter(a=>a.key==='f:0');
   for(const a0 of ab){put();const A=g('pxAbils')(),i=A.findIndex(a=>a.key==='f:0'&&a.txt===a0.txt);if(i<0){fail.push(`${c.n}: ability "${a0.txt}" vanished`);continue}PX.abl=A;act(`${c.n}: ${a0.txt}`,()=>g('pxAbRun')(i),a0.cost)}}
 }
 // Alt Cunningham, Soulkiller Architect
 const alt=C('alt cunningham: soulkiller architect'),alt0=()=>{reset();PX.H.L=[{c:alt,f:fx(alt),up:true,spent:false,gone:false}];PX.H.hand=[P.find(x=>(x.cost??0)>=3)];g('pxMoney')()};
 const r={};alt0();const pr=PX.H.hand[0],m0=PX.X.money;r.both=g('pxAbils')().filter(a=>a.key==='l:0').length>=2;
 // playing a Program does NOT spend Alt by itself any more
 PX.sel='h:0';g('pxRender')();document.querySelector('[data-pxp="0"]').click();for(let k=0;k<10&&PX.ph==='pick';k++){PX.pq.ans.push(PX.pq.need.di);g('pxPQ')()}
 r.notAuto=!PX.H.L[0].spent&&m0-PX.X.money===(pr.cost??0);r.replayAfter=g('pxAbils')().some(a=>a.key==='l:0'&&/from the trash/.test(a.txt));
 // first ability, then the Program costs 1 less (one min Gig)
 alt0();const A=g('pxAbils')(),i=A.findIndex(a=>a.key==='l:0'&&/next Program/.test(a.txt));PX.abl=A;g('pxAbRun')(i);const m1=PX.X.money;
 PX.sel='h:0';g('pxRender')();document.querySelector('[data-pxp="0"]').click();for(let k=0;k<10&&PX.ph==='pick';k++){PX.pq.ans.push(PX.pq.need.di);g('pxPQ')()}
 r.discount=PX.H.L[0].spent&&m1-PX.X.money===Math.max(1,(pr.cost??0)-1)&&PX.H.pdUsed===1;
 r.fail=fail.slice(0,40);r.nFail=fail.length;r.acts=acts;r.paid=paid;r.counts=counts;return r
 }finally{localStorage.removeItem('dcShowOff');try{g('pxPeekHide')()}catch(e){}}};
