// Card cases, part 3 (2026-12-30, eighth check): mistakes found by comparing every card front and the published rules with the engine.
// Run by tests/ci.js; a key that is not true fails the check.
module.exports = ()=>{const g=window.__T.g,S=window.__T.S,t={};
 const C=n=>{const c=S.cards[n.toLowerCase()];if(!c)throw new Error('no card '+n);return c};
 const filler=()=>Array.from({length:20},()=>C('Secondhand Bombus'));
 const P=()=>({W:{...g('WD'),look:0,lkA:0,ev:0},Wb:null,lib:filler(),hand:[],trash:[],ed:0,L:[],field:[],gigs:0,g:[],fixer:[],tn:1,left:0});
 const link=(a,b)=>{a.opp=b;b.opp=a};const G=(q,arr)=>{q.g=arr.map(([s,v])=>({s,v}));q.gigs=q.g.length};
 const U=(q,n,o={})=>{const u=g('mkUnit')(C(n));Object.assign(u,{lag:false},o);q.field.push(u);return u};
 const L=(q,n,o={})=>{const c=C(n);const l={c,f:g('fx')(c),up:true,spent:false,gone:false,...o};q.L.push(l);return l};
 const eq=(u,n)=>{const c=C(n),f=g('fx')(c);u.gl.push(c);u.gear++;u.p+=Math.max(0,c.pow??1);for(const k in f)u.f[k]=(u.f[k]||0)+f[k];return c};
 const R=()=>g('rng')(7),two=()=>{const a=P(),o=P();link(a,o);return [a,o]};
 const T=(k,f)=>{try{const v=f();t[k]=v===true?true:JSON.stringify(v)||false}catch(e){t[k]='error: '+e.message}};
 const withRk=f=>{g('DBG={turns:0}');try{const v=f();return [v,g('DBG').rk||0]}finally{g('DBG=null')}};
 // Goro Takemura (Vengeful Bodyguard): discard 1 to draw 1 happens once per block
 T('goroOnce',()=>{const [a,o]=two();L(o,'Goro Takemura: Vengeful Bodyguard');const b=U(o,'Secondhand Bombus');G(o,[[6,3]]);o.hand=Array.from({length:4},()=>C('Reboot Optics'));const u=U(a,'Swordwise Huscle');g('doAtk')(a,o,u,3,'gig',{money:0});return b.spent&&o.trash.filter(c=>c.n==='Reboot Optics').length<=1&&o.lib.length>=19});
 // the Blocker he gives is a real Blocker (no false rule alarm), and lasts only this turn
 T('goroBlocker',()=>{const [r,n]=withRk(()=>{const [a,o]=two();const l=L(o,'Goro Takemura: Vengeful Bodyguard');const b=U(o,'Pacifica Netrunner');b.p=9;G(o,[[6,3]]);o.left=2;const u=U(a,'Swordwise Huscle');const X={money:0};g('doAtk')(a,o,u,3,'gig',X);const on=l.spent&&b.spent&&o.gigs===1&&o.left===0;g('endPhase')(a,o,X);return on&&!b.f.blk});return r&&n===0||[r,n]});
 // he isn't paid for a block DAEMON then decides against
 T('goroNoWaste',()=>{const [a,o]=two();const l=L(o,'Goro Takemura: Vengeful Bodyguard');U(o,'Pacifica Netrunner');G(o,[[6,3],[8,2]]);o.left=2;o.W.lkA=1;window.__bl=g('blkLook');g('blkLook=()=>false');try{g('doAtk')(a,o,U(a,'Swordwise Huscle'),3,'gig',{money:0})}finally{g('blkLook=window.__bl')}return !l.spent&&o.left===2});
 // rule 9.17.1: a Unit wins a fight when it is attacked too
 T('satoriDef',()=>{const [a,o]=two();const d=U(o,'Animals Wrecker',{spent:true});eq(d,'Satori: Sword of Saburo');const h=o.hand.length;g('fight')(a,o,U(a,'Swordwise Huscle'),d,3);return o.hand.length===h+1});
 T('johnnyDef',()=>{const [a,o]=two();const d=U(o,'Johnny Silverhand: Never Stop Fighting',{spent:true,won:false});g('fight')(a,o,U(a,'Swordwise Huscle'),d,3);const r1=!d.spent;d.spent=true;g('fight')(a,o,U(a,'Swordwise Huscle'),d,3);return r1&&d.spent});
 T('johnnyEachTurn',()=>{const [a,o]=two();const j=U(o,'Johnny Silverhand: Never Stop Fighting',{won:true});a.fixer=[4];g('turn')(a,o,R(),false);return j.won===false});
 // rule 11.3.2: at the end of each turn, all Units lose Lag
 T('lagEnds',()=>{const [a,o]=two();const u=U(a,'Swordwise Huscle',{lag:true});g('endPhase')(a,o,{money:0});return u.lag===false});
 // "ready an Eddie" can't give more money than you have cards to ready
 T('evelynCap',()=>{const [a,o]=two();a.ed=3;L(a,'Evelyn Parker: Beautiful Enigma',{spent:true});G(o,[[6,2]]);const X={money:3};g('stealHit')(a,o,U(a,'Ruthless Lowlife'),4,1,X);return X.money===3||X});
 T('evelynReady',()=>{const [a,o]=two();a.ed=3;L(a,'Evelyn Parker: Beautiful Enigma',{spent:true});G(o,[[6,2]]);const X={money:1};g('stealHit')(a,o,U(a,'Ruthless Lowlife'),4,1,X);return X.money===2||X});
 T('rogueCap',()=>{const [a,o]=two();a.ed=3;U(a,'Rogue Amendiares: Queen of the Afterlife');G(o,[[6,2]]);const X={money:2};g('stealHit')(a,o,U(a,'Swordwise Huscle'),3,1,X);return X.money===3||X});
 // a Gig stolen by Breach or Appetite for Destruction is stolen by the Unit, so steal effects happen
 T('breachTriggers',()=>{const [a,o]=two();const u=U(a,'Wired Reaver');U(a,'6th Street Recruits');G(a,[[20,5]]);G(o,[[6,5]]);g('breach')(a,o,u);return a.gigs===2&&a.g[0].v===11||a.g});
 T('afdTriggers',()=>{const [a,o]=two();U(a,'6th Street Recruits');G(a,[[20,5]]);G(o,[[6,6]]);a.afd=1;g('fight')(a,o,U(a,'Animals Wrecker'),U(o,'Swordwise Huscle',{spent:true}),10);return a.gigs===2&&a.g[0].v===11||a.g});
 // Meredith Stout answers adjusting or swapping, not stealing
 T('meredithBreach',()=>{const [a,o]=two();const u=U(a,'Wired Reaver');U(o,'Meredith Stout: Stone Cold Corpo');o.trash=[C('Minotaur')];o.hand=[C('Floor It'),C('Floor It'),C('Floor It')];G(o,[[6,5]]);g('breach')(a,o,u);return o.trash.includes(C('Minotaur'))});
 // Pacifica Netrunner, Memory Relapse: "can't ready until your next turn" also stops end-of-turn readying
 T('cantReady',()=>{const [a,o]=two();const u=U(o,'Swordwise Huscle',{spent:true,frz:true});eq(u,'Sandevistan');o.fixer=[4];o.lib=filler();g('mainPhase');g('turn')(o,a,R(),false);const held=u.spent;a.fixer=[4];g('turn')(a,o,R(),false);g('turn')(o,a,R(),false);return held&&!u.spent});
 // Pepe Najarro: a face-down Legend has no MERC tag
 T('pepeFaceDown',()=>{const [a,o]=two();G(a,[[6,3],[8,3]]);const l=L(a,'V: Corporate Exile',{spent:true,up:false});const X={money:0};g('atkTrig')(a,o,U(a,'Pepe Najarro: Working Doubles'),6,X);return l.spent&&X.money===0});
 // Nocturne: a friendly Legend (one) goes Solo for 2 less
 T('nocturneOne',()=>{const [a,o]=two();a.nocS=1;const l1=L(a,'V: Corporate Exile'),l2=L(a,'Rogue Amendiares: Preem Solo');const c=g('soloCost')(a,o,l1);g('doPlay')(a,o,{solo:l1},{money:20},R());return c===l1.c.cost-2&&g('soloCost')(a,o,l2)===l2.c.cost});
 // Screw: another copy of Screw in the trash is "another Unit"
 T('screwCopy',()=>{const [a,o]=two();a.trash=[C('Screw: Lovelorn Fool')];g('kill')(a,U(a,'Screw: Lovelorn Fool'),o);return a.hand.length===1&&a.trash.length===1});
 return t};
