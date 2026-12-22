// Card cases, part 2 (2026-12-20, fourth check): cards that had no case yet, checked against the card fronts.
// Run by tests/ci.js; a key that is false fails the check.
module.exports = ()=>{const g=window.__T.g,S=window.__T.S,t={};
 const C=n=>{const c=S.cards[n.toLowerCase()];if(!c)throw new Error('no card '+n);return c};
 const filler=()=>Array.from({length:20},()=>C('Secondhand Bombus'));
 const P=()=>({W:{...g('WD'),look:0,lkA:0,ev:0},Wb:null,lib:filler(),hand:[],trash:[],ed:0,L:[],field:[],gigs:0,g:[],fixer:[],tn:1});
 const link=(a,b)=>{a.opp=b;b.opp=a};const G=(q,arr)=>{q.g=arr.map(([s,v])=>({s,v}));q.gigs=q.g.length};
 const U=(q,n,o={})=>{const u=g('mkUnit')(C(n));Object.assign(u,{lag:false},o);q.field.push(u);return u};
 const L=(q,n,o={})=>{const c=C(n);const l={c,f:g('fx')(c),up:true,spent:false,gone:false,...o};q.L.push(l);return l};
 const R=()=>g('rng')(7);const DP=(a,o,n,money=20)=>{const c=C(n);a.hand.push(c);const X={money};a.X=X;g('doPlay')(a,o,{c},X,R());return X};
 const T=(k,f)=>{try{const v=f();t[k]=v===true||v==='true'?true:v||false}catch(e){t[k]='error: '+e.message}};
 // Industrial Assembly: increase a Gig by up to 4; draw 1 if you control an 8+ Gig
 T('iaNoDraw',()=>{const a=P(),o=P();link(a,o);G(a,[[10,2]]);DP(a,o,'Industrial Assembly');return a.g[0].v===6&&a.hand.length===0});
 T('iaDraw',()=>{const a=P(),o=P();link(a,o);G(a,[[10,5]]);DP(a,o,'Industrial Assembly');return a.g[0].v===9&&a.hand.length===1});
 // Carnage at the Colosseum: -1 per friendly 8+ Gig (min 1); defeat a rival Unit with less power than a friendly Unit
 T('carnCost',()=>{const a=P(),o=P();link(a,o);const c=C('Carnage at the Colosseum');G(a,[[10,8],[12,9]]);const c2=g('pCost')(a,c,o);G(a,[[10,8],[12,9],[12,10],[12,11],[12,12],[20,20]]);return c2===Math.max(1,(c.cost)-2)&&g('pCost')(a,c,o)===1});
 T('carnKill',()=>{const a=P(),o=P();link(a,o);U(a,'Animals Wrecker');const big=U(o,'MaxTac AV',{p:12}),sm=U(o,'Swordwise Huscle');const m=g('eff')(a.field[0]);g('play')(a,o,C('Carnage at the Colosseum'),R());const eb=g('eff')(big),es=g('eff')(sm);return eb>=m&&es<m&&o.field.includes(big)&&!o.field.includes(sm)&&o.field.length===1});
 // Octant: -1 per friendly 8+ Gig, min 1
 T('octant',()=>{const a=P(),o=P();link(a,o);const c=C('Octant');G(a,[[10,8]]);return g('pCost')(a,c,o)===c.cost-1});
 // Adrenaline Converter: Adrenaline only if a rival has 2+ more Gigs
 T('adrcOn',()=>{const a=P(),o=P();link(a,o);G(a,[[6,1]]);G(o,[[6,1],[6,2],[6,3]]);const u=U(a,'Swordwise Huscle',{lag:true});DP(a,o,'Adrenaline Converter');return u.gl.length===1&&!u.lag});
 T('adrcOff',()=>{const a=P(),o=P();link(a,o);G(a,[[6,1],[6,2]]);G(o,[[6,1],[6,2],[6,3]]);const u=U(a,'Swordwise Huscle',{lag:true});DP(a,o,'Adrenaline Converter');return u.gl.length===1&&u.lag});
 // Zetatech Faceplate: when spent, adjust a Gig by up to 1, then draw 1 with 3+ different Gig values
 T('zfDraw',()=>{const a=P(),o=P();link(a,o);G(a,[[6,1],[6,2],[6,4]]);G(o,[[6,5]]);const u=U(a,'Swordwise Huscle');DP(a,o,'Zetatech Faceplate');u.spent=true;g('onSpent')(a,o,u);const vs=new Set(a.g.map(x=>x.v));return a.hand.length===(vs.size>=3?1:0)&&(a.g.map(x=>x.v).join()!=='1,2,4'||o.g[0].v!==5)});
 // Chrome Reverie: a rival Unit can't attack until your next turn
 T('crNoAtk',()=>{const a=P(),o=P();link(a,o);const v=U(o,'Animals Wrecker');g('play')(a,o,C('Chrome Reverie'),R());return !!(v.nat||v.natNow||v.frz||v.noAtkT)});
 // Lizzy Wizzy: play a Program cost 3 or less from the trash for free, then bottom-deck it
 T('lizzyTrash',()=>{const a=P(),o=P();link(a,o);G(a,[[10,2]]);const pr=C('Industrial Assembly');a.trash=[pr];const X=DP(a,o,'Lizzy Wizzy: Delicate Weapon',5);const liz=C('Lizzy Wizzy: Delicate Weapon');return a.g[0].v===6&&a.lib[0]===pr&&!a.trash.includes(pr)&&X.money===5-liz.cost});
 // Maman Brigitte: discard 2 Programs to bottom-deck a rival UNEQUIPPED Unit
 T('mamanUneq',()=>{const a=P(),o=P();link(a,o);a.hand=[C('Floor It'),C('Industrial Assembly')];const eq=U(o,'Pepe Najarro: Working Doubles');eq.gl=[C('Mantis Blades')];eq.gear=1;const ne=U(o,'Swordwise Huscle');g('play')(a,o,C('Maman Brigitte: Spirit of Death'),R());return o.field.includes(eq)&&(!o.field.includes(ne)?a.hand.length===0:a.hand.length===2)});
 // Dexter DeShawn (One Last Chance): defeated with Street Cred 10+ apart: draw 2
 T('dolc',()=>{const a=P(),o=P();link(a,o);G(a,[[20,15]]);G(o,[[6,1]]);const d=U(a,'Dexter DeShawn: One Last Chance');g('kill')(a,d,o);return a.hand.length===2});
 T('dolcNo',()=>{const a=P(),o=P();link(a,o);G(a,[[20,10]]);G(o,[[6,1]]);const d=U(a,'Dexter DeShawn: One Last Chance');g('kill')(a,d,o);return a.hand.length===0});
 // Meredith Stout: +2 power fighting a Legend
 T('msl',()=>{const a=P(),o=P();link(a,o);const m=U(a,'Meredith Stout: Stone Cold Corpo',{spent:true});const v={c:C('V: Corporate Exile'),p:6,f:{},leg:1,gl:[],gear:0,lag:false,spent:false};o.field.push(v);g('fight')(o,a,v,m,6);return a.field.includes(m)&&!o.field.includes(v)});
 // Johnny Silverhand (Never Stop Fighting): wins all fights vs CORPO, readies the first time it wins
 T('jnsf',()=>{const a=P(),o=P();link(a,o);const j=U(a,'Johnny Silverhand: Never Stop Fighting',{spent:true});const cs=U(o,'Corpo Security',{spent:true,p:99});g('fight')(a,o,j,cs,g('eff')(j));return a.field.includes(j)&&!o.field.includes(cs)&&j.spent===false});
 // Satori: winning a fight against a rival Unit draws 1
 T('satori',()=>{const a=P(),o=P();link(a,o);const u=U(a,'Animals Wrecker');DP(a,o,'Satori: Sword of Saburo');u.spent=true;const y=U(o,'Secondhand Bombus',{spent:true});const h0=a.hand.length;g('fight')(a,o,u,y,g('eff')(u));return u.gl.length===1&&!o.field.includes(y)&&a.hand.length===h0+1});
 // Sandevistan: ready at the end of your turn
 T('sande',()=>{const a=P(),o=P();link(a,o);const u=U(a,'Animals Wrecker');DP(a,o,'Sandevistan');u.spent=true;g('endPhase')(a,o,a.X);return u.spent===false});
 // Afterparty at Lizzie's: adjust a Gig by up to 1; draw with 2+ different values
 T('after',()=>{const a=P(),o=P();link(a,o);G(a,[[6,3],[6,3]]);G(o,[[6,6]]);DP(a,o,"Afterparty at Lizzie's");const vs=new Set(a.g.map(x=>x.v));return a.hand.length===(vs.size>=2?1:0)});
 // The Heist: trash 4, take a Gear; free if its cost equals a friendly Gig
 T('heist',()=>{const a=P(),o=P();link(a,o);const gear=C('Mantis Blades');a.lib=[...filler(),gear,C('Floor It'),C('Floor It'),C('Floor It')];g('play')(a,o,C('The Heist'),R());return (a.hand.includes(gear)||a.field.some(u=>u.gl&&u.gl.includes(gear)))&&a.trash.length===4||JSON.stringify([a.hand.map(c=>c.n),a.trash.map(c=>c.n),a.lib.length,gear.type])});
 // All Is Lost: trash 3, take a Unit
 T('ail',()=>{const a=P(),o=P();link(a,o);const un=C('Animals Wrecker');a.lib=[...filler(),un,C('Floor It'),C('Floor It')];g('play')(a,o,C('All Is Lost'),R());return a.hand.includes(un)&&a.trash.length===3||JSON.stringify([a.hand.map(c=>c.n),a.trash.map(c=>c.n),a.lib.length])});
 // MaxTac Suppression Team: rival Units can't attack the turn they're played, even with Adrenaline
 T('mst',()=>{const a=P(),o=P();link(a,o);U(a,'MaxTac Suppression Team');const r=g('mkUnit')(C('Riding Nomad'));r.ent=1;o.field.push(r);G(a,[[6,2]]);return !g('atkList')(o,a).includes(r)});
 // Valentino Street Racer: another friendly Unit with cost 5 or less gets Adrenaline
 T('vsr',()=>{const a=P(),o=P();link(a,o);const u=U(a,'Swordwise Huscle',{lag:true});DP(a,o,'Valentino Street Racer');return !u.lag});
 // Dying Night: at end of turn, if this Unit is named "V", ready 2 Eddies
 T('dnV',()=>{const a=P(),o=P();link(a,o);const v={c:C('V: Corporate Exile'),p:6,f:{},leg:1,gl:[],gear:0,lag:false,spent:false};a.field.push(v);const X={money:9};a.X=X;const c=C("Dying Night: V's Pistol");a.hand.push(c);g('doPlay')(a,o,{c},X,R());a.ed=20;const m0=X.money;g('endPhase')(a,o,X);return v.gl.includes(c)&&a.left>=m0+2});
 // Peace Offering: set a Gig to the value of another; draw with a pair
 T('peace',()=>{const a=P(),o=P();link(a,o);G(a,[[10,3],[10,8]]);g('play')(a,o,C('Peace Offering'),R());return a.g[0].v===a.g[1].v&&a.hand.length===1});
 // Memory Relapse: spend a rival Unit, it can't ready next turn; draw if Street Cred is even
 T('memRel',()=>{const a=P(),o=P();link(a,o);G(a,[[6,2]]);const v=U(o,'Animals Wrecker');g('play')(a,o,C('Memory Relapse'),R());return v.spent&&v.frz&&a.hand.length===1});
 T('memRelOdd',()=>{const a=P(),o=P();link(a,o);G(a,[[6,3]]);const v=U(o,'Animals Wrecker');g('play')(a,o,C('Memory Relapse'),R());return v.spent&&a.hand.length===0});
 // (Don't Fear) The Reaper: spend all rival Units, then defeat a spent Unit
 T('reaper',()=>{const a=P(),o=P();link(a,o);U(o,'Animals Wrecker');U(o,'Swordwise Huscle');g('play')(a,o,C("(Don't Fear) The Reaper"),R());return o.field.length===1&&o.field[0].spent});
 // MaxTac AV: swap a friendly Gig with a rival Gig
 T('avSwap',()=>{const a=P(),o=P();link(a,o);G(a,[[6,2]]);G(o,[[12,11]]);DP(a,o,'MaxTac AV');return a.g[0].v===11&&o.g[0].v===2});
 // Trust No One: lower a Gig by up to 3; draw if you control a min Gig
 T('tnoDraw',()=>{const a=P(),o=P();link(a,o);G(a,[[6,1]]);G(o,[[12,9]]);g('play')(a,o,C('Trust No One'),R());return o.g[0].v===6&&a.hand.length===1});
 T('tnoNo',()=>{const a=P(),o=P();link(a,o);G(a,[[6,4]]);G(o,[[12,9]]);g('play')(a,o,C('Trust No One'),R());return a.hand.length===0});
 // ...on your own turn you may lower your own Gig instead (to make a min Gig and draw)
 T('tnoOwn',()=>{const a=P(),o=P();link(a,o);a.human=1;G(a,[[6,4]]);G(o,[[12,9]]);g('PQ={ans:[0],i:0,need:null}');try{g('play')(a,o,C('Trust No One'),R())}finally{g('PQ=null')}return a.g[0].v===1&&o.g[0].v===9&&a.hand.length===1});
 // Three Mouths, One Desire: take 1 of the top 3, +1 per friendly min Gig, rest to the bottom
 T('tm0',()=>{const a=P(),o=P();link(a,o);G(a,[[6,3]]);const l0=a.lib.length;g('play')(a,o,C('Three Mouths, One Desire'),R());return a.hand.length===1&&a.lib.length===l0-1});
 T('tm1',()=>{const a=P(),o=P();link(a,o);G(a,[[6,1]]);const l0=a.lib.length;g('play')(a,o,C('Three Mouths, One Desire'),R());return a.hand.length===2&&a.lib.length===l0-2});
 // Nocturne: 1 Eddie with an empty Fixer area
 T('nocCost',()=>{const a=P(),o=P();link(a,o);const c=C('Nocturne OP55 N1');const e=g('pCost')(a,c,o);a.fixer=[6];return e===1&&g('pCost')(a,c,o)===c.cost});
 // Pyramid Song: both effects with a friendly d4 min Gig (-4, then the 0-power Unit is bottom-decked)
 T('pyrBoth',()=>{const a=P(),o=P();link(a,o);G(a,[[4,1]]);const v=U(o,'Swordwise Huscle');g('play')(a,o,C('Pyramid Song'),R());return !o.field.includes(v)&&o.lib[0]&&o.lib[0].n===v.c.n});
 T('pyrOne',()=>{const a=P(),o=P();link(a,o);G(a,[[6,1]]);const v=U(o,'Swordwise Huscle');g('play')(a,o,C('Pyramid Song'),R());return o.field.includes(v)});
 // Towerfall: both effects when behind on Street Cred: -5 to all, then bottom-deck all at 0
 T('towerBoth',()=>{const a=P(),o=P();link(a,o);G(a,[[6,1]]);G(o,[[6,5]]);const v=U(o,'Swordwise Huscle'),w=U(o,'Pepe Najarro: Working Doubles');g('play')(a,o,C('Towerfall'),R());return !o.field.includes(v)&&(g('eff')(w)>0?o.field.includes(w):!o.field.includes(w))});
 // Jacked-In Voodoo Boy: can't attack unless you played a Program this turn
 T('vb',()=>{const a=P(),o=P();link(a,o);const v=U(a,'Jacked-In Voodoo Boy');G(o,[[6,2]]);const no=!g('atkList')(a,o).includes(v);a.progP=1;return no&&g('atkList')(a,o).includes(v)});
 // NetWatch Netdriver: draw 1 when the equipped Unit is spent
 T('nd',()=>{const a=P(),o=P();link(a,o);const u=U(a,'Animals Wrecker');DP(a,o,'NetWatch Netdriver');u.spent=true;g('onSpent')(a,o,u);return u.gl.length===1&&a.hand.length===1});
 // Panam Palmer (Strength Through Family): on attack discard 1, then draw 1 per face-up Legend
 T('pstf',()=>{const a=P(),o=P();link(a,o);L(a,'Viktor Vektor: Sit Down and Relax');L(a,'Goro Takemura: Hands Unclean');const u=U(a,'Panam Palmer: Strength Through Family');a.hand=[C('Secondhand Bombus')];g('atkTrig')(a,o,u,6,{money:0});return a.trash.length===1&&a.hand.length===2});
 // We Gotta Live Together: costs 3 if a rival has 2+ more Gigs; plays up to 2 Units cost 3 or less from the trash
 T('wgltCost',()=>{const a=P(),o=P();link(a,o);const c=C('We Gotta Live Together');G(o,[[6,1],[6,2]]);return g('pCost')(a,c,o)===3});
 T('wglt',()=>{const a=P(),o=P();link(a,o);a.trash=[C('Swordwise Huscle'),C('Swordwise Huscle'),C('Swordwise Huscle')];g('play')(a,o,C('We Gotta Live Together'),R());return a.field.length===2&&a.trash.filter(c=>c.type==='Unit').length===1});
 // Royce (Don't Call Me Simon): defeat a rival Unit power 2 or less; power 3 or less with more Street Cred
 T('royce2',()=>{const a=P(),o=P();link(a,o);const v=U(o,'Swordwise Huscle');const p3=g('eff')(v)===3;g('play')(a,o,C("Royce: Don't Call Me Simon"),R());return p3&&o.field.includes(v)});
 T('royce3',()=>{const a=P(),o=P();link(a,o);G(a,[[12,9]]);const v=U(o,'Swordwise Huscle');g('play')(a,o,C("Royce: Don't Call Me Simon"),R());return !o.field.includes(v)});
 // Heywood Ripperdoc: may defeat a Gear; draw if its cost equals a friendly Gig
 T('heywood',()=>{const a=P(),o=P();link(a,o);const gear=C('Mantis Blades');G(a,[[12,gear.cost]]);const v=U(o,'Animals Wrecker');v.gl=[gear];v.gear=1;v.p+=gear.pow??0;v.f={...v.f,...g('fx')(gear)};g('play')(a,o,C('Heywood Ripperdoc'),R());return v.gl.length===0&&a.hand.length===1});
 // Sketchy Ripper: on attack, take a Gear from the top 3, bottom-deck the rest
 T('sketchy',()=>{const a=P(),o=P();link(a,o);const gear=C('Mantis Blades');a.lib=[...filler(),gear,C('Floor It'),C('Floor It')];const u=U(a,'Sketchy Ripper');g('atkTrig')(a,o,u,0,{money:0});return a.hand.includes(gear)&&a.lib.length===22&&a.lib[0].n==='Floor It'&&a.trash.length===0});
 // Ruthless Lowlife: can only attack rival Units
 T('lowlife',()=>{const a=P(),o=P();link(a,o);const u=U(a,'Ruthless Lowlife');G(o,[[6,5]]);const r=g('atkPick')(a,o,u,{money:0});return !r||r.t!=='gig'});
 // Adam Smasher (Ender of Legends): Go Solo, then defeat a rival Unit
 T('smasher',()=>{const a=P(),o=P();link(a,o);const l=L(a,'Adam Smasher: Ender of Legends',{up:false});const v=U(o,'Animals Wrecker');const X={money:20};a.X=X;g('doPlay')(a,o,{solo:l,c:l.c},X,R());return l.gone&&a.field.some(u=>u.c===l.c)&&!o.field.includes(v)});
 // Viktor Vektor (Sit Down and Relax): Call: up to 2 Gears cost 2 or less from the top 5, rest to the bottom
 T('vvsd',()=>{const a=P(),o=P();link(a,o);const g1=C('Mandibular Upgrade'),g2=C('Adrenaline Converter');a.lib=[...filler(),g1,C('Floor It'),g2,C('Floor It'),C('Floor It')];const l=L(a,'Viktor Vektor: Sit Down and Relax',{up:false});g('doCall')(a,o,l);return a.hand.includes(g1)&&a.hand.includes(g2)&&a.lib.length===23&&a.trash.length===0});
 // Dexter DeShawn (Off the Grid) Spend: increase a Gig by up to 2
 // Dum Dum: Call: may defeat a friendly Gear to draw 2, otherwise draw 1
 T('dumdum',()=>{const a=P(),o=P();link(a,o);const l=L(a,'Dum Dum: Maelstrom Triggerman',{up:false});g('doCall')(a,o,l);return a.hand.length>=1});
 // Kerry Eurodyne (Axe, Attitude, Audience): a min roll draws 1 even when it is then rerolled
 T('kerryMin',()=>{const a=P(),o=P();link(a,o);L(a,'Kerry Eurodyne: Axe, Attitude, Audience');a.g=[{s:12,v:1}];a.gigs=1;g('kerryRoll')(a,()=>0.5,true);return a.hand.length===1&&a.g[0].v===7});
 T('kerryD20',()=>{const a=P(),o=P();link(a,o);L(a,'Kerry Eurodyne: Axe, Attitude, Audience');a.g=[{s:20,v:20}];a.gigs=1;g('kerryRoll')(a,()=>0.5,true);return a.hand.length===3&&a.g[0].v===20});
 // Royce (Psycho on the Edge): +2 power per Gear when attacking on your turn, not when defending
 T('royceTurn',()=>{const a=P(),o=P();link(a,o);const l=L(a,'Royce: Psycho on the Edge');const u={c:l.c,p:l.c.pow+2,f:{...l.f},leg:1,gl:[C('Mantis Blades')],gear:1,lag:false,spent:false};a.field.push(u);return g('atkPow')(a,u)===u.p+2&&g('eff')(u)===u.p});
 // Maelstrom Goons: stealing a Gig while equipped makes the rival discard 1
 T('goons',()=>{const a=P(),o=P();link(a,o);const u=U(a,'Maelstrom Goons');u.gl=[C('Mantis Blades')];u.gear=1;G(o,[[6,3]]);o.hand=[C('Floor It')];g('stealHit')(a,o,u,g('eff')(u),1,{money:0});return o.hand.length===0&&a.g.length===1});
 // Viktor Vektor (Drop Your Illusions): first CYBERWARE Gear each turn costs 3 less, min 1
 T('vvd',()=>{const a=P(),o=P();link(a,o);U(a,'Viktor Vektor: Drop Your Illusions');const c=C('Mantis Blades');return g('pCost')(a,c,o)===Math.max(1,c.cost-3)});
 // Viktor Vektor (You Might Feel a Little Pinch): CYBERWARE Gear cost 2 or less from the trash, on another friendly Unit
 T('vvp',()=>{const a=P(),o=P();link(a,o);const u=U(a,'Animals Wrecker');const gr=C('Mandibular Upgrade');a.trash=[gr];DP(a,o,'Viktor Vektor: You Might Feel a Little Pinch');return u.gl.includes(gr)&&!a.trash.includes(gr)});
 // Gilded Maton: defeat a friendly Gear to defeat a rival Unit cost 3 or less
 T('gm',()=>{const a=P(),o=P();link(a,o);const u=U(a,'Animals Wrecker');u.gl=[C('Mandibular Upgrade')];u.gear=1;u.f={...u.f,blk:1};const v=U(o,'Swordwise Huscle');DP(a,o,'Gilded Matón');return u.gl.length===0&&!o.field.includes(v)});
 // Adam Smasher (Metal Over Meat): defeat all other Units, friendly ones too
 T('mom',()=>{const a=P(),o=P();link(a,o);const f1=U(a,'Swordwise Huscle');const v=U(o,'Animals Wrecker');DP(a,o,'Adam Smasher: Metal Over Meat');return !a.field.includes(f1)&&!o.field.includes(v)&&a.field.length===1});
 // Misty: can't attack
 T('misty',()=>{const a=P(),o=P();link(a,o);const u=U(a,'Misty Olszewski: Mender of Broken Spirits');G(o,[[6,2]]);return !g('atkList')(a,o).includes(u)});
 // Kerry Eurodyne (The Last Rockerboy): Spend: with an 8+ Gig, draw 2
 T('sp8',()=>{const a=P(),o=P();link(a,o);G(a,[[12,9]]);const u=U(a,'Kerry Eurodyne: The Last Rockerboy');a.ed=5;g('endPhase')(a,o,{money:0});return u.spent&&a.hand.length===2});
 // MaxTac Heavy: -1 per rival Unit, min 1; Zetatech Berserk: -1 per friendly face-up Legend, min 1
 T('mtHeavy',()=>{const a=P(),o=P();link(a,o);const c=C('MaxTac Heavy');U(o,'Swordwise Huscle');U(o,'Swordwise Huscle');return g('pCost')(a,c,o)===c.cost-2});
 T('berserk',()=>{const a=P(),o=P();link(a,o);const c=C('Zetatech Berserk');L(a,'Viktor Vektor: Sit Down and Relax');return g('pCost')(a,c,o)===c.cost-1});
 // Hacked Corpo: trash 3, take a Program
 T('hacked',()=>{const a=P(),o=P();link(a,o);const pr=C('Floor It');a.lib=[...filler(),C('Swordwise Huscle'),pr,C('Swordwise Huscle')];DP(a,o,'Hacked Corpo');return a.hand.includes(pr)&&a.trash.length===2});
 // Unlikely Bond: bottom-deck a ready friendly Unit, then a spent rival Unit
 T('ubond',()=>{const a=P(),o=P();link(a,o);const f1=U(a,'Secondhand Bombus');const v=U(o,'Animals Wrecker',{spent:true});g('play')(a,o,C('Unlikely Bond'),R());return !a.field.includes(f1)&&!o.field.includes(v)});
 T('ubondNo',()=>{const a=P(),o=P();link(a,o);const f1=U(a,'Secondhand Bombus',{spent:true});const v=U(o,'Animals Wrecker',{spent:true});g('play')(a,o,C('Unlikely Bond'),R());return a.field.includes(f1)&&o.field.includes(v)});
 // Saburo Arasaka: friendly ARASAKA Units +1 power while attacking
 T('saburo',()=>{const a=P(),o=P();link(a,o);const u=U(a,'Augmented Negotiators');const p0=g('atkPow')(a,u);L(a,'Saburo Arasaka: Stubborn Patriarch');return g('atkPow')(a,u)===p0+1&&g('eff')(u)===u.p});
 // Westbrook Netrunner: rival Legends can't steal friendly Gigs with value less than their power
 // Sasha Yakovleva: defeated -> a rival discards 1
 T('sashaDef',()=>{const a=P(),o=P();link(a,o);const l=L(a,"Sasha Yakovleva: Won't Let You Down");const u={c:l.c,p:0,f:{...l.f},leg:1,gl:[],gear:0,lag:false,spent:false};a.field.push(u);o.hand=[C('Floor It')];g('kill')(a,u,o);return o.hand.length===0});
 // Goro Takemura (Vengeful Bodyguard): when a friendly Unit uses Blocker, you may discard 1 to draw 1
 T('gvbBlk',()=>{const a=P(),o=P();link(a,o);o.human=1;L(o,'Goro Takemura: Vengeful Bodyguard');const junk=C('Secondhand Bombus');o.hand=[junk];g('PQ={ans:[0],i:0,need:null}');try{g('gvbBlk')(o,a)}finally{g('PQ=null')}return o.trash.includes(junk)&&o.hand.length===1});
 T('gvbNo',()=>{const a=P(),o=P();link(a,o);o.human=1;L(o,'Goro Takemura: Vengeful Bodyguard');const junk=C('Secondhand Bombus');o.hand=[junk];g('PQ={ans:[-1],i:0,need:null}');try{g('gvbBlk')(o,a)}finally{g('PQ=null')}return o.hand[0]===junk&&o.trash.length===0});
 // Tyger's Whisper: Call a Legend for free when played
 T('tyger',()=>{const a=P(),o=P();link(a,o);const l=L(a,'Viktor Vektor: Sit Down and Relax',{up:false});DP(a,o,"Tyger's Whisper",2);return l.up});
 // Westbrook Netrunner: until your next turn, rival Legends can't steal friendly Gigs below their power
 T('westbrook',()=>{const a=P(),o=P();link(a,o);DP(a,o,'Westbrook Netrunner');G(a,[[6,3],[12,9]]);const v={c:C('V: Corporate Exile'),p:6,f:{},leg:1,gl:[],gear:0};o.field.push(v);g('stealGigs')(o,a,2,v,6);return o.g.length===1&&o.g[0].v===9});
 // 2026-12-22 (seventh check): your own face-down Legends are hidden from you too (official guide: "flip one face-up at random")
 // T-Bug Amateur Philosopher: Defeated: look at all friendly face-down Legends, then you MAY Call one for free
 T('tbugBot',()=>{const a=P(),o=P();link(a,o);const l1=L(a,'Viktor Vektor: Sit Down and Relax',{up:false}),l2=L(a,'Goro Takemura: Hands Unclean',{up:false});const u=U(a,'T-Bug: Amateur Philosopher');g('kill')(a,u,o);return l1.seen&&l2.seen&&(l1.up?1:0)+(l2.up?1:0)===1});
 T('tbugNo',()=>{const a=P(),o=P();link(a,o);a.human=1;const l1=L(a,'Viktor Vektor: Sit Down and Relax',{up:false}),l2=L(a,'Goro Takemura: Hands Unclean',{up:false});const u=U(a,'T-Bug: Amateur Philosopher');g('PQ={ans:[-1],i:0,need:null}');try{g('kill')(a,u,o)}finally{g('PQ=null')}return l1.seen&&l2.seen&&!l1.up&&!l2.up});
 T('tbugOnce',()=>{const a=P(),o=P();link(a,o);a.callT=1;const l1=L(a,'Viktor Vektor: Sit Down and Relax',{up:false});const u=U(a,'T-Bug: Amateur Philosopher');g('kill')(a,u,o);return l1.seen&&!l1.up});
 // Kiroshi Optics: Attack: look at a friendly face-down Legend (bots remember it too)
 T('kiroBot',()=>{const a=P(),o=P();link(a,o);const l1=L(a,'Viktor Vektor: Sit Down and Relax',{up:false});const u=U(a,'Swordwise Huscle');u.f.kir=1;g('atkTrig')(a,o,u,3,{money:0});return !!l1.seen&&!l1.up});
 // which Legend a bot Calls: never by what an unseen one is; a seen good one is picked
 T('lgPkHidden',()=>{const a=P(),o=P();link(a,o);const l1=L(a,'Viktor Vektor: Sit Down and Relax',{up:false}),l2=L(a,'Goro Takemura: Hands Unclean',{up:false});const x=g('lgPk')(a,o,[l1,l2],0),y0=[l1.c,l1.f];l1.c=l2.c;l1.f=l2.f;l2.c=y0[0];l2.f=y0[1];const y=g('lgPk')(a,o,[l1,l2],0);return x===y});
 T('lgPkSeen',()=>{const a=P(),o=P();link(a,o);const l1=L(a,'Viktor Vektor: Sit Down and Relax',{up:false}),l2=L(a,'Goro Takemura: Hands Unclean',{up:false,seen:1});const lv=g('legVal');return g('lgPk')(a,o,[l1,l2],0)===(lv(a,o,l2)>=lv(a,o,l1)?l2:l1)});
 // Johnny Silverhand Rocking Renegade: costs 2, 1 less per friendly 8+ Gig
 T('jrrCost',()=>{const a=P();G(a,[[10,8],[6,3]]);const c1=g('jrrC')(a);G(a,[[10,8],[12,9],[6,3]]);return c1===1&&g('jrrC')(a)===0});
 // Alt Cunningham Soulkiller Architect: next Program -1 per friendly min Gig, to a minimum of 1
 T('altPd',()=>{const a=P(),o=P();link(a,o);const l=L(a,'Alt Cunningham: Soulkiller Architect');G(a,[[6,1],[6,1],[6,4]]);const c=C('Industrial Assembly');return g('pCost')(a,c,o)===Math.max(Math.min(1,c.cost),c.cost-2)});
 return t};
