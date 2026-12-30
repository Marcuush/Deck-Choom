// Card cases: each card below is set up on a tiny board and checked against its printed text
// (read from the official card fronts and card pages on 2026-12-20). Run by tests/ci.js; a key that is false fails the check.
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
 {const a=P(),o=P();link(a,o);a.ed=4;U(a,'Rogue Amendiares: Queen of the Afterlife');const th=U(a,'Swordwise Huscle');G(o,[[6,2]]);const X={money:0};g('stealHit')(a,o,th,3,1,X);t.rqa=X.money===2;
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
 t2={};
 // Gorilla Arms: extra Gig of a value you don't have, first steal only
 {const a=P(),o=P();link(a,o);const u=U(a,'Swordwise Huscle');u.f.st=1;G(a,[[6,4]]);G(o,[[6,4],[8,7],[4,2]]);g('stealHit')(a,o,u,3,1,{money:0});t2.gorilla=a.g.length===3&&!a.g.slice(1).some(x=>x.v===4)}
 // Chrome Fang: rival Units can't steal Gigs above their power
 {const a=P(),o=P();link(a,o);o.cfT=1;const u=U(a,'Swordwise Huscle');G(o,[[12,9],[6,2]]);g('stealHit')(a,o,u,3,1,{money:0});t2.cfang=a.g.length===1&&a.g[0].v===2}
 // Westbrook: rival Legends can't steal Gigs below their power
 {const a=P(),o=P();link(a,o);o.wbT=1;const u={c:C('V: Corporate Exile'),p:8,f:{},leg:1,gl:[],gear:0};a.field.push(u);G(o,[[12,9],[6,2]]);g('stealHit')(a,o,u,8,1,{money:0});t2.westbrook=a.g.length===1&&a.g[0].v===9}
 // Alt Cunningham (Mother of Daemons): discard a card costing the Gig's value, the Gig isn't stolen
 {const a=P(),o=P();link(a,o);U(o,'Alt Cunningham: Mother of Daemons');o.hand=[C('Floor It')];const u=U(a,'Swordwise Huscle');G(o,[[6,1]]);g('stealHit')(a,o,u,3,1,{money:0});t2.altMod=o.g.length===1&&o.hand.length===0}
 // Deadman Transmitter: the Gear is defeated instead
 {const a=P(),o=P();link(a,o);const u=U(a,'Swordwise Huscle');a.hand=[];g('equip')(a,C('Deadman Transmitter'),o);g('kill')(a,u,o);t2.deadman=a.field.includes(u)&&u.gl.length===0}
 // Over the Edge: defeat a Unit up to your d20's value
 {const a=P(),o=P();link(a,o);G(a,[[20,7]]);const x=U(o,'Animals Wrecker'),y=U(o,'Swordwise Huscle');g('play')(a,o,C('Over the Edge'),g('rng')(1));t2.ote=o.field.includes(x)&&!o.field.includes(y)}
 // Wild in the Streets: only spent Units
 {const a=P(),o=P();link(a,o);const x=U(o,'Animals Wrecker'),y=U(o,'Swordwise Huscle',{spent:true});g('play')(a,o,C('Wild in the Streets'),g('rng')(1));t2.wild=o.field.includes(x)&&!o.field.includes(y)}
 // Corporate Surveillance: cost 4 or less, ready Unit
 {const a=P(),o=P();link(a,o);const x=U(o,'Animals Wrecker'),y=U(o,'Swordwise Huscle');g('play')(a,o,C('Corporate Surveillance'),g('rng')(1));t2.surv=!x.spent&&y.spent}
 // Cyberpsychosis: Unit that fought is defeated at end of turn
 {const a=P(),o=P();link(a,o);const u=U(a,'Swordwise Huscle');g('equip')(a,C('Mantis Blades'),o);g('play')(a,o,C('Cyberpsychosis'),g('rng')(1));const y=U(o,'Secondhand Bombus',{spent:true});g('fight')(a,o,u,y,g('atkPow')(a,u));g('endPhase')(a,o,{money:0});t2.cpsy=!a.field.includes(u)}
 // Modded Kusanagi returns to hand at end of turn
 {const a=P(),o=P();link(a,o);const u=U(a,'Modded Kusanagi');g('endPhase')(a,o,{money:0});t2.kusanagi=!a.field.includes(u)&&a.hand.some(c=>c.n==='Modded Kusanagi')}
 // Saul Bright readies up to 3 Units at end of turn
 {const a=P(),o=P();link(a,o);U(a,'Saul Bright: Stormrider',{spent:true});for(let k=0;k<3;k++)U(a,'Swordwise Huscle',{spent:true});g('endPhase')(a,o,{money:0});t2.saul=a.field.filter(u=>!u.spent).length===3}
 // MaxTac Squadron: spent at end of turn readies a face-up Legend
 {const a=P(),o=P();link(a,o);U(a,'MaxTac Squadron',{spent:true});const l=L(a,'Padre: Man of the Cross',{spent:true});g('endPhase')(a,o,{money:0});t2.mtsq=!l.spent}
 // Saul aura: +2 to other attackers only
 {const a=P(),o=P();link(a,o);const s0=U(a,'Saul Bright: Stormrider');const u=U(a,'Swordwise Huscle');t2.aura=g('atkPow')(a,u)===5&&g('atkPow')(a,s0)===14}
 // Sandayu Oda: spend a rival Unit per value-pair
 {const a=P(),o=P();link(a,o);G(a,[[6,3],[8,3],[10,5],[12,5]]);U(o,'Animals Wrecker');U(o,'Swordwise Huscle');U(o,'Japantown Jonin');g('play')(a,o,C("Sandayu Oda: Hanako's Guardian"),g('rng')(1));t2.sandayu=o.field.filter(u=>u.spent).length===2}
 // Caliber: Defeated, rival discards 1 (+1 if its cost matches a friendly Gig)
 {const a=P(),o=P();link(a,o);G(a,[[6,1]]);o.hand=[C('Floor It'),C('Floor It'),C('Floor It')];const u=U(a,"Caliber: Totentanz's Top Dog");g('kill')(a,u,o);t2.caliber=o.hand.length===1}
 // Screw: Defeated, another Unit from trash to hand
 {const a=P(),o=P();link(a,o);a.trash=[C('Animals Wrecker')];const u=U(a,'Screw: Lovelorn Fool');g('kill')(a,u,o);t2.screw=a.hand.some(c=>c.n==='Animals Wrecker')&&a.trash.some(c=>c.n.startsWith('Screw'))}
 // Jackie Welles (Ride or Die): Attack +2 per even Gig, Defeated draw per odd Gig
 {const a=P(),o=P();link(a,o);G(a,[[6,2],[8,4],[10,3]]);const u=U(a,'Jackie Welles: Ride or Die Choom');const ap=g('atkPow')(a,u);g('kill')(a,u,o);t2.jackie=ap===12&&a.hand.length===1}
 // Hanako (Daughter): draw per value-pair at start of turn
 {const a=P();L(a,'Hanako Arasaka: Daughter of the Emperor');G(a,[[6,3],[8,3],[10,5],[12,5]]);g('hanStart')(a);t2.hanako=a.hand.length===2}
 // Minotaur needs more Street Cred
 {const a=P(),o=P();link(a,o);G(a,[[6,2]]);G(o,[[6,5]]);const y=U(o,'Swordwise Huscle');g('play')(a,o,C('Minotaur'),g('rng')(1));const a2=P(),o2=P();link(a2,o2);G(a2,[[6,6]]);G(o2,[[6,5]]);const y2=U(o2,'Swordwise Huscle');g('play')(a2,o2,C('Minotaur'),g('rng')(1));t2.minotaur=o.field.includes(y)&&!o2.field.includes(y2)}
 // Wraith Marauders: ready a Unit with power equal to the stolen Gig
 {const a=P(),o=P();link(a,o);const w=U(a,'Wraith Marauders',{spent:true});const h=U(a,'Swordwise Huscle',{spent:true});G(o,[[6,3]]);g('stealHit')(a,o,w,4,1,{money:0});t2.wraith=!h.spent}
 // The Relic: equipped Unit defeated, play a Unit from trash, bottom-deck the defeated one
 {const a=P(),o=P();link(a,o);a.trash=[C('Animals Wrecker')];const u=U(a,'Swordwise Huscle');g('equip')(a,C('The Relic: Experimental Biochip'),o);g('kill')(a,u,o);t2.relic=a.field.some(x=>x.c.n==='Animals Wrecker')&&a.lib[0].n==='Swordwise Huscle'}
 // Live with the Aftermath: each player defeats one own Unit
 {const a=P(),o=P();link(a,o);U(a,'Swordwise Huscle');U(o,'Animals Wrecker');U(o,'Japantown Jonin');g('play')(a,o,C('Live with the Aftermath'),g('rng')(1));t2.aftermath=a.field.length===0&&o.field.length===1}
 // Towerfall with less Street Cred: both effects
 {const a=P(),o=P();link(a,o);G(a,[[6,1]]);G(o,[[6,5]]);const z=U(o,'Secondhand Bombus'),y=U(o,'Animals Wrecker');g('play')(a,o,C('Towerfall'),g('rng')(1));t2.towerfall=!o.field.includes(z)&&g('eff')(y)===5}
 // Wired Reaver Breach: steals a Gig equal to its power, rival discards
 {const a=P(),o=P();link(a,o);const u=U(a,'Wired Reaver');G(o,[[6,5],[8,7]]);o.hand=[C('Floor It'),C('Floor It')];const ok=g('breach')(a,o,u);t2.breach=ok&&a.g.length===1&&a.g[0].v===5&&u.spent&&o.hand.length<=1}
 // Breach not allowed with Lag
 {const a=P(),o=P();link(a,o);const u=U(a,'Wired Reaver',{lag:true});G(o,[[6,5]]);t2.breachLag=!g('breach')(a,o,u)}
 // MT0D12 Flathead: can't be blocked with less Street Cred
 {const a=P(),o=P();link(a,o);G(a,[[6,1]]);G(o,[[6,5],[8,2]]);const u=U(a,'MT0D12 Flathead');const b=U(o,'Secondhand Bombus');o.W.lkA=0;g('doAtk')(a,o,u,7,'gig',{money:0});t2.mt0=!b.spent&&a.g.length===2}
 // a ready Blocker blocks a Gig attack: no Gig stolen
 {const a=P(),o=P();link(a,o);o.W.lkA=0;G(o,[[6,5],[8,2]]);const u=U(a,'Swordwise Huscle');const b=U(o,'La Llorona: Ghost of the Past');g('doAtk')(a,o,u,3,'gig',{money:0});t2.block=b.spent&&o.g.length===2}
 // Valentino Guerrera can hit a ready Blocker with more Street Cred, not otherwise
 {const a=P(),o=P();link(a,o);G(a,[[6,6]]);G(o,[[6,1]]);const u=U(a,'Valentino Guerrera');const b=U(o,'Corpo Security'),c=U(o,'Swordwise Huscle');t2.vg=g('canHit')(a,o,u,b)&&!g('canHit')(a,o,u,c)}
 // Nadia: Gig attack the turn it is played only when behind
 {const a=P(),o=P();link(a,o);G(o,[[6,2]]);g('play')(a,o,C('Nadia: Fighting Through Grief'),g('rng')(1));const n=a.field[0];const a2=P(),o2=P();link(a2,o2);g('play')(a2,o2,C('Nadia: Fighting Through Grief'),g('rng')(1));t2.nadia=!n.lag&&n.unitNo&&a2.field[0].lag}
 // Take Control: one fewer Gig, draw vs a Vehicle
 {const a=P(),o=P();link(a,o);o.hand=[C('Take Control')];o.left=2;const u=U(a,'Delamain Cab');const r=g('react')(o,a,1,u);t2.takeControl=r===1&&o.hand.length===1&&o.hand[0].n!=='Take Control'}
 // Bonnie and Clyde: second Unit only when 2+ Gigs behind
 {const a=P(),o=P();link(a,o);G(o,[[6,1],[8,1]]);U(o,'Swordwise Huscle');U(o,'Japantown Jonin');g('play')(a,o,C('Bonnie and Clyde'),g('rng')(1));const a2=P(),o2=P();link(a2,o2);G(o2,[[6,1]]);U(o2,'Swordwise Huscle');U(o2,'Japantown Jonin');g('play')(a2,o2,C('Bonnie and Clyde'),g('rng')(1));t2.bonnie=o.field.length===0&&o2.field.length===1}
 // Bootleg Black Sapphire Show: sell the top card, draw 2 with even and odd Gigs
 {const a=P(),o=P();link(a,o);G(a,[[6,2],[8,3]]);const l0=a.lib.length;g('play')(a,o,C('Bootleg Black Sapphire Show'),g('rng')(1));t2.bootleg=a.ed===1&&a.hand.length===2&&a.lib.length===l0-3}
 // Shattered Memories: both discard, draw 5; total discarded matches a Gig: +2
 {const a=P(),o=P();link(a,o);G(a,[[6,3]]);a.hand=[C('Floor It')];o.hand=[C('Floor It'),C('Floor It')];g('play')(a,o,C('Shattered Memories'),g('rng')(1));t2.shattered=a.hand.length===7&&o.hand.length===5}
 // Gunpoint Diplomacy with less Street Cred: only one effect
 {const a=P(),o=P();link(a,o);G(a,[[6,1]]);G(o,[[6,5]]);const u=U(a,'Swordwise Huscle');g('play')(a,o,C('Gunpoint Diplomacy'),g('rng')(1));const both=(u.pump||0)===3&&u.rdyA===1;const a2=P(),o2=P();link(a2,o2);G(a2,[[6,5]]);G(o2,[[6,1]]);const u2=U(a2,'Swordwise Huscle');g('play')(a2,o2,C('Gunpoint Diplomacy'),g('rng')(1));t2.gunpoint=!both&&u2.pump===3&&u2.rdyA===1}
 // Evelyn Parker (Scheming Siren): Attack draw 1, discard 1 with more Street Cred
 {const a=P(),o=P();link(a,o);G(a,[[6,5]]);G(o,[[6,1]]);const u=U(a,'Evelyn Parker: Scheming Siren');g('atkTrig')(a,o,u,0,{money:0});t2.evelyn=a.hand.length===0&&a.trash.length===1}
 // Pepe Najarro: with a value-pair, ready up to 2 spent MERC Legends
 {const a=P(),o=P();link(a,o);G(a,[[6,3],[8,3]]);const l1=L(a,'Rogue Amendiares: Preem Solo',{spent:true}),l2=L(a,'V: Corporate Exile',{spent:true}),l3=L(a,'Padre: Man of the Cross',{spent:true});const X={money:0};g('atkTrig')(a,o,U(a,'Pepe Najarro: Working Doubles'),6,X);t2.pepe=!l1.spent&&!l2.spent&&l3.spent&&X.money===2}
 // Riot Shield: rivals pay 2 more to Go Solo
 {const a=P(),o=P();link(a,o);const l=L(a,'V: Corporate Exile');const c0=g('soloCost')(a,o,l);U(o,'Swordwise Huscle');g('equip')(o,C('Riot Shield'),a);t2.riot=g('soloCost')(a,o,l)===c0+2}
 // Trauma Team Operatives costs 1 less per Unit in your trash, min 1
 {const a=P(),o=P();link(a,o);a.trash=Array.from({length:9},()=>C('Swordwise Huscle'));t2.tto=g('pCost')(a,C('Trauma Team Operatives'),o)===1}
 // the live rule checker catches an illegal attack (a Unit with Lag) and logs it
 {const a=P(),o=P();link(a,o);const u=U(a,'Swordwise Huscle',{lag:true});G(o,[[6,2]]);a.human=1;g('RKLOG=[]');g('doAtk')(a,o,u,3,'gig',{money:0});t2.rkCatch=g('RKLOG').length===1&&/Lag/.test(g('RKLOG')[0]);g('RKLOG=[]')}
 // Jackie Welles (Mama's Favorite) as a face-up Legend: pay 1, the Legend is defeated instead and leaves the game
 {const a=P(),o=P();link(a,o);const j=L(a,"Jackie Welles: Mama's Favorite");const u=U(a,'Animals Wrecker');a.left=1;g('kill')(a,u,o);t2.jmfLeg=a.field.includes(u)&&j.gone===true&&a.left===0}
 // ...and not when it is face down
 {const a=P(),o=P();link(a,o);const j=L(a,"Jackie Welles: Mama's Favorite",{up:false});const u=U(a,'Animals Wrecker');a.left=1;g('kill')(a,u,o);t2.jmfDown=!a.field.includes(u)&&!j.gone}
 // Overtime: the first player to hold more Gigs wins at that moment, even if the rival catches up later in the turn
 {const a=P(),o=P();link(a,o);a.ot=o.ot=1;G(a,[[6,3],[6,4]]);G(o,[[6,2],[6,5],[6,6]]);const u=U(a,'Animals Wrecker');g('stealGigs')(a,o,1,u,9);const w1=a.otW===1;o.g.push(a.g.pop());g('gigSet')(o,a);t2.otNow=w1&&!o.otW}
 // ...also when the Gig comes from a roll
 {const a=P(),o=P();link(a,o);a.ot=o.ot=1;G(a,[[6,3],[6,4]]);G(o,[[6,2],[6,5]]);g('gainGig')(a,6,g('rng')(3));t2.otRoll=a.otW===1&&a.gigs===3}
 // outside Overtime nothing is decided mid-turn
 {const a=P(),o=P();link(a,o);G(a,[[6,3],[6,4]]);G(o,[[6,2],[6,5],[6,6]]);const u=U(a,'Animals Wrecker');g('stealGigs')(a,o,1,u,9);g('stealGigs')(a,o,1,u,9);t2.otOff=!a.otW&&a.gigs===4}
 return Object.assign(t,t2)};
