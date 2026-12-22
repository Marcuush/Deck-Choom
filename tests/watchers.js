// Move-by-move rule watchers and the no-peeking test, run by tests/ci.js.
// watch: wraps the engine (attacks, fights, plays, Calls, Breach, turns) and records any move the rules don't allow.
// peek: at random moments the bot's choice is worked out twice, once with the rival's real hand, deck and face-down
// Legends and once with random ones. The choices must be the same: bots never use hidden information.
module.exports = { watch: (N)=>{const g=window.__T.g;const V={};const bad=(k,m)=>{V[k]=V[k]||{n:0,ex:[]};V[k].n++;if(V[k].ex.length<4)V[k].ex.push(m)};window.__bad=bad;
 const cn=u=>u&&u.c?u.c.n:'?';
 // attack legality
 const dA=g('doAtk');window.__dA=dA;
 g(`doAtk=function(p,o,u,ap,t,X){const B=window.__bad,cn=x=>x&&x.c?x.c.n:'?';if(!p.sim){
   if(!p.field.includes(u))B('atk-not-on-field',cn(u));
   if(u.spent)B('atk-already-spent',cn(u));
   if(u.lag)B('atk-with-lag',cn(u));
   if(u.f.noatk)B('atk-cant-attack',cn(u));
   if(u.frz&&u.spent)B('atk-frozen',cn(u));
   if(u.natNow)B('atk-chrome-reverie',cn(u));
   if(u.f.vb&&!p.progP)B('atk-voodoo-no-program',cn(u));
   if(u.ent&&o.field.some(x=>x.f.mst))B('atk-maxtac-turn-played',cn(u));
   if(t==='gig'){if(!o.gigs)B('atk-empty-gig-area',cn(u));if(u.f.onlyU)B('atk-gig-onlyU',cn(u));if(u.gigNo)B('atk-gig-not-allowed',cn(u))}
   else{if(!o.field.includes(t))B('atk-target-gone',cn(t));if(!t.spent&&!canHit(p,o,u,t))B('atk-ready-unit',cn(u)+'->'+cn(t));if(u.unitNo&&u.ent)B('atk-unit-not-allowed',cn(u))}
   window.__atk={p,o,u,t,g0:o.gigs,pg:p.gigs,ap,blocked:0}}
  const r=window.__dA(p,o,u,ap,t,X);
  if(!p.sim){const A=window.__atk;if(t==='gig'&&!A.blocked){const lost=A.g0-o.gigs,ns=nsOf(p,u,ap);const extra=(u.f.st?1:0)+1;if(lost>ns+extra)B('steal-too-many',cn(u)+' power '+ap+' took '+lost);if(ap<=0&&lost>0)B('steal-with-0-power',cn(u))}window.__atk=null}
  return r}`);
 // fights
 const fi=g('fight');window.__fi=fi;
 g(`fight=function(p,o,u,t,ap,blocked){const B=window.__bad,cn=x=>x&&x.c?x.c.n:'?';if(!p.sim){if(window.__atk&&blocked)window.__atk.blocked=1;
   if(blocked&&!t.f.blk&&!(t.dx>0))B('block-without-blocker',cn(t));
   if(blocked&&!t.spent)B('blocker-not-spent',cn(t))}
   const inU=p.field.includes(u),inT=o.field.includes(t);
   const a=Math.max(0,ap+(u.fpw||0)+(u.f.msl&&t.leg?2:0)),d=Math.max(0,eff(t)+(t.fpw||0)+(t.f.msl&&u.leg?2:0));const tG=t.gl?t.gl.length:0,uG=u.gl?u.gl.length:0;
   const special0=u.f.jc||t.f.jc||u.f.mz||t.f.mz||p.so||o.so||u.f.prot||t.f.prot||t.inv||u.inv||p.field.some(x=>x.f.jmf)||o.field.some(x=>x.f.jmf)||(o.hand||[]).some(c=>fx(c).ro)||(p.hand||[]).some(c=>fx(c).ro);
   const jg=()=>[p,o].reduce((n,q)=>n+q.L.filter(l=>l.gone&&l.f&&l.f.jmf).length,0),jg0=jg();
   const r=window.__fi(p,o,u,t,ap,blocked);
   const jUsed=jg()!==jg0;
   if(!p.sim){const tOut=!o.field.includes(t),uOut=!p.field.includes(u);
    const special=special0||jUsed||u.f.jc||t.f.jc||u.f.mz||t.f.mz||p.so||o.so||u.f.prot||t.f.prot||t.inv||u.inv||p.field.some(x=>x.f.jmf)||o.field.some(x=>x.f.jmf);
    if(!special){if(a===0&&tOut&&!t.f.mz)B('zero-power-defeats',cn(u)+'->'+cn(t));if(d===0&&uOut)B('zero-power-defeats-attacker',cn(t)+'->'+cn(u));
     if(a>d&&uOut)B('winner-defeated',cn(u)+' '+a+' vs '+cn(t)+' '+d);if(d>a&&tOut)B('winner-defeated',cn(t)+' '+d+' vs '+a);
     if(a>d&&a>0&&!tOut&&o.hand)B('loser-survived',cn(t)+' '+d+' vs '+cn(u)+' '+a)}}
  return r}`);
 // plays: affordable, Gear goes on a friendly Unit or face-up Legend
 const dp=g('doPlay');window.__dp=dp;
 g(`doPlay=function(p,o,x,X,r){const B=window.__bad;if(!p.sim){if(x.solo){const l=x.solo;if(!l.up||l.gone)B('solo-not-face-up',l.c.n);if(soloCost(p,o,l)>X.money)B('solo-unaffordable',l.c.n)}else{const c=x.c,k=pCost(p,c,o)+(c.type==='Program'&&pdA(p)?1:0);if(k>X.money)B('play-unaffordable',c.n+' cost '+k+' money '+X.money);if(!p.hand.includes(c))B('play-not-in-hand',c.n);if(c.type==='Legend')B('play-legend',c.n)}}
   return window.__dp(p,o,x,X,r)}`);
 // Calls: face-down only, once per turn
 const dc=g('doCall');window.__dc=dc;
 g(`doCall=function(p,o,l,rx,ch){const B=window.__bad;if(!p.sim){if(l.up)B('call-face-up',l.c.n);if(l.gone)B('call-removed',l.c.n);if(p.callT)B('call-twice',l.c.n)}return window.__dc(p,o,l,rx,ch)}`);
 // Breach: Spend ability, no Lag
 const br=g('breach');window.__br=br;
 g(`breach=function(p,o,u){const B=window.__bad;if(!p.sim){if(u.lag)B('spend-with-lag','breach '+(u.c&&u.c.n));if(u.spent)B('spend-already-spent','breach')}return window.__br(p,o,u)}`);
 // per-turn: hidden info and card states
 const tu=g('turn');window.__tu=tu;
 g(`turn=function(p,o,r,f){const B=window.__bad;if(p.sim)return window.__tu(p,o,r,f);
   const gone0=p.L.filter(l=>l.gone).length;const res=window.__tu(p,o,r,f);
   for(const q of [p,o]){for(const l of q.L){if(l.gone&&!l.up)B('removed-face-down',l.c.n)}if(q.L.filter(l=>l.gone).length<(q===p?gone0:0))B('legend-came-back','');
    for(const u of q.field){if(u.leg&&!q.L.some(l=>l.c===u.c&&l.gone))B('solo-unit-without-legend',cn(u));if(u.gear!==(u.gl||[]).length&&!u.leg)B('gear-count',cn(u)+' '+u.gear+' vs '+(u.gl||[]).length)}
    for(const c of q.hand)if(c.type==='Legend')B('legend-in-hand',c.n);
    if(q.g.length!==q.gigs)B('gig-count','')}
   if(p.gigs>12||o.gigs>12||p.gigs+o.gigs+p.fixer.length+o.fixer.length!==12)B('gigs>12','');
   return res}`);
 const gm=g('game');const T=g('tournOpps()');const W={...g("WD")};let n=0,draws=0,why={},tb=0;const t0=Date.now();
 g('LOG=[]');
 for(let k=0;k<N&&Date.now()-t0<(N>1000?1500000:240000);k++){g('LOG.length=0');const r=gm(T[k%T.length],T[(k*13+5)%T.length],7000+k,k%2==0,W,W);n++;if(r===.5)draws++;const L=g('LOG');const e=L.find(x=>x.end!==undefined);if(e)why[e.why]=(why[e.why]||0)+1;
   // 7-Gig win: winner had 7 at the start of its turn (checked by game)
 }
 g('LOG=null');
 return {n,draws,why,V}}, peek: (N)=>{const g=window.__T.g;const out={checked:0,diff:[]};window.__pr=g('rng')(4242);window.__out=out;
 const T=g('tournOpps()');g('CARDPOOL.length||(CARDPOOL=[...new Set(tournOpps().flatMap(d=>d.list))])');
 const legs=[...new Set(T.flatMap(d=>d.L))];window.__legs=legs;
 const mp=g('mainPhase');window.__mp=mp;
 g(`mainPhase=function(p,o,r,X){if(!p.sim&&!p.human&&window.__pr()<.35){const out=window.__out;
   const mk=(alt)=>{const P=cloneSide(p),Q=cloneSide(o);P.opp=Q;Q.opp=P;P.X=null;Q.X=null;if(alt){const pool=CARDPOOL;const rr=window.__pr;Q.hand=Q.hand.map(()=>pool[rr()*pool.length|0]);Q.lib=Q.lib.map(()=>pool[rr()*pool.length|0]);Q.L=Q.L.map(l=>{if(l.up||l.gone)return l;const c=window.__legs[rr()*window.__legs.length|0];return {...l,c,f:fx(c)}})}return [P,Q]};
   const dec=(P,Q)=>{const Y={...X};const op=options(P,Q,Y);const x=P.W.look&&op.length>1?lookFirst(P,Q,Y,op):op[0];const a=[];for(const u of atkList(P,Q)){const pk=atkPick(P,Q,u,{...X});a.push(pk?(pk.t==='gig'?'g':Q.field.indexOf(pk.t)):'h')}return optKey(x)+'|'+a.join(',')};
   const [A1,B1]=mk(0),[A2,B2]=mk(1);const d1=dec(A1,B1),d2=dec(A2,B2);out.checked++;if(d1!==d2&&out.diff.length<8)out.diff.push(d1+' vs '+d2+' turn '+p.tn)}
  return window.__mp(p,o,r,X)}`);
 const W={...g('WD')};W.look=2;
 const gm=g('game');const t0=Date.now();let n=0;
 for(let k=0;k<N&&Date.now()-t0<(N>1000?1500000:240000);k++){gm(T[k%T.length],T[(k*17+3)%T.length],9100+k,k%2==0,W,W);n++}
 out.games=n;out.look=W.look;out.lkA=W.lkA;return out}, own: (N)=>{const g=window.__T.g;const out={checked:0,calls:0,diff:[]};window.__pr=g('rng')(777);window.__out=out;
 // own face-down Legends: the bot doesn't know them either. Shuffle which hidden Legend sits where (keeping the ones it has looked at)
 // and the Call choice (Call or not, which spot) must stay the same.
 const cs=g('callStep');window.__cs=cs;
 g(`callStep=function(p,o,r,X,W){if(!p.sim&&!p.human&&window.__pr()<.5&&p.L.filter(l=>!l.up&&!l.gone&&!l.seen).length>=2){const out=window.__out;
   const run=(alt)=>{const P=cloneSide(p),Q=cloneSide(o);P.opp=Q;Q.opp=P;P.X=null;Q.X=null;if(alt){const u=P.L.filter(l=>!l.up&&!l.gone&&!l.seen);const cs=u.map(l=>[l.c,l.f]);cs.push(cs.shift());u.forEach((l,i)=>{l.c=cs[i][0];l.f=cs[i][1]})}
     const d0=P.L.map(l=>l.up);const Y={...X};const sd=(p.tn||0)*97+p.ed;window.__cs(P,Q,rng(sd),Y,W);return P.L.map((l,i)=>l.up&&!d0[i]?i:-1).filter(i=>i>=0).join(',')+'|'+Y.paidCalls};
   const a=run(0),b=run(1);out.checked++;if(a.split('|')[0])out.calls++;if(a!==b&&out.diff.length<8)out.diff.push(a+' vs '+b+' turn '+p.tn)}
  return window.__cs(p,o,r,X,W)}`);
 const T=g('tournOpps()');const W={...g('WD')};const gm=g('game');const t0=Date.now();let n=0;
 for(let k=0;k<N&&Date.now()-t0<(N>1000?1500000:240000);k++){gm(T[k%T.length],T[(k*11+2)%T.length],5100+k,k%2==0,W,W);n++}
 out.games=n;return out} };
