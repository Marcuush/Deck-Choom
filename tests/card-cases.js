// Card cases: each card below is set up on a tiny board and checked against its printed text
// (read from the official card fronts on 2026-12-20). Run by tests/ci.js; a key that is false fails the check.
module.exports = ()=>{const g=window.__T.g,S=window.__T.S,out={};
 const C=n=>{const c=S.cards[n.toLowerCase()];if(!c)throw new Error('no card '+n);return c};
 const filler=()=>Array.from({length:20},()=>C('Secondhand Bombus'));
 const P=()=>{const q={W:{...g('WD'),look:0,lkA:0,ev:0},Wb:null,lib:filler(),hand:[],trash:[],ed:0,L:[],field:[],gigs:0,g:[],fixer:[],tn:1};return q};
 const link=(a,b)=>{a.opp=b;b.opp=a};const G=(q,arr)=>{q.g=arr.map(([s,v])=>({s,v}));q.gigs=q.g.length};
 const U=(q,n,o={})=>{const u=g('mkUnit')(C(n));Object.assign(u,{lag:false},o);q.field.push(u);return u};
 const L=(q,n,o={})=>{const c=C(n);const l={c,f:g('fx')(c),up:true,spent:false,gone:false,...o};q.L.push(l);return l};
 const t={};
 // 1 Jackie Welles POOFM lowers a friendly Gig, draws at min
 {const a=P(),o=P();link(a,o);G(a,[[6,3]]);G(o,[[8,5]]);L(a,'Jackie Welles: Pour One Out For Me');a.hand=[C('Delamain Cab')];const X={money:9};a.X=X;g('doPlay')(a,o,{c:a.hand[0]},X,g('rng')(1));t.jpo=a.g[0].v===1&&o.g[0].v===5&&a.hand.length===1}
 // 2 Placide: no Attack effect when it does not attack
 {const a=P(),o=P();link(a,o);U(a,'Placide: Voodoo Sentinel');a.hand=[C('Floor It')];U(o,'Animals Wrecker');const X={money:0};const r=g('atkPick')(a,o,a.field[0],X);t.placideHold=r===null&&a.hand.length===1&&o.field.length===1}
 // 2b El Sombreron pays only when it attacks
 {const a=P(),o=P();link(a,o);U(a,'El Sombrerón: La Venganza Lenta');G(a,[[6,6]]);const X={money:5};const r=g('atkPick')(a,o,a.field[0],X);t.sombHold=r===null&&X.money===5;G(o,[[4,2]]);const r2=g('atkPick')(a,o,a.field[0],X);t.sombGo=!!r2&&X.money===3&&r2.ap===10}
 // 3 must attack beats keeping a Blocker home
 {const a=P(),o=P();link(a,o);a.W.blkHold=1;const u=U(a,'Mox Inciters');u.mustT=a.tn;G(o,[[6,2]]);G(a,[[6,2],[6,3]]);U(o,'Animals Wrecker');const r=g('atkPick')(a,o,u,{money:0});t.must=!!r}
 // 4 Rogue Preem Solo face-up in the Legends area, each stolen Gig
 {const a=P(),o=P();link(a,o);L(a,'Rogue Amendiares: Preem Solo');o.hand=[C('Floor It'),C('Floor It')];G(o,[[6,4],[8,3]]);const u={c:C('V: Corporate Exile'),p:12,f:{},leg:1,gl:[],gear:0};a.field.push(u);const h0=a.hand.length;g('stealHit')(a,o,u,12,2,{money:0});t.rogue=a.hand.length===h0+1&&o.hand.length===1}
 // 5 Rogue Queen of the Afterlife: Gig lower than the thief's power
 {const a=P(),o=P();link(a,o);U(a,'Rogue Amendiares: Queen of the Afterlife');const th=U(a,'Swordwise Huscle');G(o,[[6,2]]);const X={money:0};g('stealHit')(a,o,th,3,1,X);t.rqa=X.money===2;
  const a2=P(),o2=P();link(a2,o2);U(a2,'Rogue Amendiares: Queen of the Afterlife');const th2=U(a2,'Japantown Jonin');G(o2,[[6,3]]);const X2={money:0};g('stealHit')(a2,o2,th2,2,1,X2);t.rqaNo=X2.money===0}
 // 6 Yorinobu Steel Dragon draws when a rival ARASAKA Unit is defeated
 {const a=P(),o=P();link(a,o);U(a,'Yorinobu Arasaka: Steel Dragon');const v=U(o,'Augmented Negotiators');const h0=a.hand.length;g('kill')(o,v,a);t.ysd=a.hand.length===h0+1}
 // 7 Les Elemens uses current power
 {const a=P(),o=P();link(a,o);const x=U(o,'Animals Wrecker',{debuff:9}),y=U(o,'Swordwise Huscle');g('play')(a,o,C('Les Élémens'),g('rng')(1));t.les=!o.field.includes(x)&&o.field.includes(y)}
 // 8 Field Operator: no Gigs means Street Cred is Null, not even
 {const a=P(),o=P();link(a,o);g('play')(a,o,C('Field Operator'),g('rng')(1));const n0=a.hand.length;G(a,[[6,2]]);g('play')(a,o,C('Field Operator'),g('rng')(1));t.nullSC=n0===0&&a.hand.length===1}
 // 9 Offduty Malfini spends a rival Rita Wheeler: her "first time spent" draw/discard happens
 {const a=P(),o=P();link(a,o);const r=U(o,'Rita Wheeler: No Stupid Questions');o.hand=[C('Floor It')];const l0=o.lib.length;g('play')(a,o,C('Offduty Malfini'),g('rng')(1));t.malfini=r.spent&&o.lib.length===l0-1&&o.trash.length===1}
 // 10 Maelstrom Zealots (0) vs a 0-power Unit: both lose, Zealots defeats it, nobody else is defeated
 {const a=P(),o=P();link(a,o);const z=U(a,'Maelstrom Zealots'),y=U(o,'Secondhand Bombus',{spent:true});g('fight')(a,o,z,y,0);t.zeal=!o.field.includes(y)&&a.field.includes(z)}
 // 10b two 0-power Units: nobody is defeated
 {const a=P(),o=P();link(a,o);const z=U(a,'Japantown Jonin'),y=U(o,'Secondhand Bombus',{spent:true});g('fight')(a,o,z,y,0);t.zero=o.field.includes(y)&&a.field.includes(z)}
 // 10c equal power: both defeated; higher wins
 {const a=P(),o=P();link(a,o);const z=U(a,'Swordwise Huscle'),y=U(o,'La Llorona: Ghost of the Past',{spent:true});g('fight')(a,o,z,y,3);t.tie=!o.field.includes(y)&&!a.field.includes(z)}
 // 11 Appetite for Destruction respects Chrome Fang
 {const a=P(),o=P();link(a,o);o.cfT=1;G(o,[[12,11]]);a.afd=1;const z=U(a,'Swordwise Huscle'),y=U(o,'Secondhand Bombus',{spent:true});g('fight')(a,o,z,y,3);t.afdCF=o.g.length===1}
 // 12 a Program played for free (Lizzy Wizzy) lets Jacked-In Voodoo Boy attack and triggers Judy Álvarez (Braindance Maestro)
 {const a=P(),o=P();link(a,o);L(a,'Judy Álvarez: Braindance Maestro');const vb=U(a,'Jacked-In Voodoo Boy');a.trash=[C('Trust No One')];G(o,[[6,4]]);g('play')(a,o,C('Lizzy Wizzy: Delicate Weapon'),g('rng')(1));t.freeProg=a.progP===1&&(vb.pump||0)+(a.field[1].pump||0)===1&&g('atkList')(a,o).includes(vb)}
 return t};
