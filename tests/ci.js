// Deck Choom automatic check: run with `node tests/ci.js` (needs Playwright with Chromium).
// 1) smoke test: the app loads, a bot game plays out, a deck is built and checked, with no errors
// 2) rule cases: plain-English rules confirmed by Marco, each checked against the game engine
const fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'index.html'), 'utf8');
const i = src.lastIndexOf('renderAll();\n}');
if (i < 0) { console.log('FAIL: could not find the app start-up code'); process.exit(1) }
const test = src.slice(0, i) + 'renderAll();\nwindow.__T={S,g:(n)=>eval(n)};\n}' + src.slice(i + 'renderAll();\n}'.length);
const file = path.join(os.tmpdir(), 'deck-choom-test.html'); fs.writeFileSync(file, test);
const RULES = require('./rules.json');
const CARDS = require('./card-cases.js');
const CARDS2 = require('./card-cases2.js');
const CARDS3 = require('./card-cases3.js');
const PLAYCH = require('./play-choices.js');
const PLAYGORO = require('./play-goro.js');
const PLAYALL = require('./play-every-card.js');
const WATCH = require('./watchers.js');
const BWSYNC = require('./blackwall-sync.js');
const CDATA = require('./card-data.js');
// more games on the nightly run (set by .github/workflows/checks.yml)
const WN = +process.env.DC_WATCH_GAMES || 400, PN = +process.env.DC_PEEK_GAMES || 150;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('dcAuto', '0') });
  await p.goto('file://' + file); await p.waitForTimeout(3000);
  const R = await p.evaluate(() => {
    const g = window.__T.g, out = {};
    const T = g('tournOpps()'), WD = g('WD'), W = { ...WD, look: 0 };
    // instrument turns: card counts, one die per turn, d20 last
    const D = { turns: 0, money: 0, calls: 0, sell: 0, gigs: 0, dice: 0, solo: 0, phase: 0, cards: 0, fix2: 0, d20: 0, win7: 0, games: 0 };
    const cnt = q => q.lib.length + q.hand.length + q.trash.length + q.ed + q.field.reduce((a, u) => a + (u.leg ? 0 : 1) + (u.gl || []).length, 0) + q.L.reduce((a, l) => a + 1 + (l.gl || []).length, 0) + (q.fxa || []).length;
    window.__t0 = g('turn'); window.__cnt = cnt; window.__D = D;
    g('turn=function(p,o,r,f){const t0=window.__t0,D=window.__D;if(p.sim)return t0(p,o,r,f);if(p.__c==null){p.__c=window.__cnt(p);o.__c=o.__c??window.__cnt(o)}const fx=p.fixer.slice();const res=t0(p,o,r,f);for(const q of [p,o]){const c=window.__cnt(q);if(c!==q.__c){D.cards++;q.__c=c}}if(fx.length-p.fixer.length>1)D.fix2++;if(fx.includes(20)&&fx.length>1&&!p.fixer.includes(20))D.d20++;return res}');
    g('DBG=window.__D');
    for (let k = 0; k < 120; k++) { const r = g('game')(T[k % T.length], T[(k * 7 + 3) % T.length], 900 + k, k % 2 == 0, W, W); D.games++ }
    g('DBG=null');
    out.D = D;
    // steal table
    const ns = g('nsOf'); out.steal = [0, 1, 9, 10, 19, 20, 29].map(v => ns(null, null, v));
    // deck building
    const cd = g("checkDeck"), S = window.__T.S, td = T[0].d || T[0];
    const toMap = d => { const m = {}; d.list.forEach(c => m[c.k] = (m[c.k] || 0) + 1); return { L: d.L.map(c => c.k), list: m } };
    const ok = toMap(td); out.deckOk = cd(ok).issues;
    const big = JSON.parse(JSON.stringify(ok)); const k0 = Object.keys(big.list)[0]; big.list[k0] = 4; out.deck4 = cd(big).issues.some(x => /More than 3 copies/.test(x));
    const small = JSON.parse(JSON.stringify(ok)); let n = 0; for (const k of Object.keys(small.list)) { if (n > 12) break; n += small.list[k]; delete small.list[k] } out.deck39 = cd(small).issues.some(x => /40 to 50/.test(x));
    const leg2 = JSON.parse(JSON.stringify(ok)); leg2.L = leg2.L.slice(0, 2); out.deckL = cd(leg2).issues.some(x => /3 Legends/.test(x));
    // smoke: start a game against DAEMON and render the main pages
    try { location.hash = '#practice'; g('pxStart')(0, -1, 'normal', 1, 0, 'daemon'); out.play = !!g('PX') } catch (e) { out.play = 'error: ' + e.message }
    try { for (const v of ['home', 'owned', 'build', 'decks', 'lab', 'rules']) { location.hash = '#' + v } out.pages = true } catch (e) { out.pages = 'error: ' + e.message }
    return out
  });
  let CD; try { CD = await p.evaluate(CDATA.page) } catch (e) { CD = { error: e.message } }
  let CR; try { CR = await p.evaluate(CARDS) } catch (e) { CR = { error: e.message } }
  try { Object.assign(CR, await p.evaluate(CARDS2)) } catch (e) { CR.cases2 = 'error: ' + e.message }
  try { Object.assign(CR, await p.evaluate(CARDS3)) } catch (e) { CR.cases3 = 'error: ' + e.message }
  // on DAEMON's turn in Play, a card that lets you (the rival) choose stops and asks you; the turn then runs again with your answer
  let RC; try { RC = await p.evaluate(async () => { const g = window.__T.g, S = window.__T.S; localStorage.setItem('dcShowOff', '1'); location.hash = '#practice';
    g('pxStart')(0, -1, 'normal', 1, 0, 'daemon'); const PX = g('PX'), D = PX.D, H = PX.H, c = S.cards['fool on the hill']; D.hand = [c, c, c]; D.ed = 6; H.left = 0; PX.cur = 1; PX.t = 2; PX.ph = 'x';
    const wait = async f => { for (let k = 0; k < 200 && !f(); k++) await new Promise(r => setTimeout(r, 100)) };
    // DAEMON's main phase is pinned to playing one Fool on the Hill, so the test doesn't depend on its choice of plays
    window.__mp = g('mainPhase'); g('mainPhase=function(p,o,r,X){if(p===window.__T.g("PX").D&&!p.__fool){p.__fool=1;const c=p.hand.find(x=>x.n==="Fool on the Hill");if(c){p.hand.splice(p.hand.indexOf(c),1);p.trash.push(c);play(p,o,c,r)}}}');
    let asked = false, done = false;
    try {
    g('pxNext')(); await wait(() => PX.ph === 'pick' || PX.cur !== 1); asked = PX.ph === 'pick' && /Fool on the Hill/.test(PX.pq.need.q);
    if (!asked) return { asked, ph: PX.ph }; for (let k = 0; k < 10 && PX.cur === 1; k++) { if (PX.ph === 'pick') { const n = PX.pq.need; document.querySelector(`[data-pxq="${/Fool on the Hill/.test(n.q) ? 1 : Math.max(0, n.di)}"]`).click() } await wait(() => PX.cur !== 1 || PX.ph === 'pick') }
    done = PX.cur === 0 && PX.log.some(e => /2 cards go to the trash/.test(e.t || '')); localStorage.removeItem('dcShowOff'); } finally { g('mainPhase=window.__mp') } return { asked, done, cur: PX.cur, ph: PX.ph, log: PX.log.slice(-6).map(e => e.t) } }) } catch (e) { RC = { error: e.message } }
  let GB; try { GB = await p.evaluate(PLAYGORO) } catch (e) { GB = { error: e.message } }
  let PC; try { PC = await p.evaluate(PLAYCH) } catch (e) { PC = { error: e.message } }
  // every card and every ability you can use in Play, through Play's own buttons, on a fresh page
  let PA; try { const q = await b.newPage(); q.on('pageerror', e => errs.push(e.message)); await q.addInitScript(() => { localStorage.setItem('dcAuto', '0') }); await q.goto('file://' + file); await q.waitForTimeout(2500); PA = await q.evaluate(PLAYALL); await q.close() } catch (e) { PA = { error: e.message } }
  // the watchers patch the engine, so they run on a fresh page each
  const fresh = async () => { const q = await b.newPage(); q.on('pageerror', e => errs.push(e.message)); await q.addInitScript(() => { localStorage.setItem('dcAuto', '0') }); await q.goto('file://' + file); await q.waitForTimeout(2500); return q };
  let WR, PK; try { WR = await (await fresh()).evaluate(WATCH.watch, WN) } catch (e) { WR = { error: e.message } }
  try { PK = await (await fresh()).evaluate(WATCH.peek, PN) } catch (e) { PK = { error: e.message } }
  let OL; try { OL = await (await fresh()).evaluate(WATCH.own, PN) } catch (e) { OL = { error: e.message } }
  // every page: open it on a phone-sized screen (owner tools unlocked) and fail on any page error or console error
  let AP; try { const q = await b.newPage({ viewport: { width: 390, height: 844 } }), ce = [];
    q.on('pageerror', e => ce.push('page error: ' + e.message));
    q.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load resource|URL scheme "file" is not supported/.test(t)) ce.push(t) });
    await q.addInitScript(() => { localStorage.setItem('dcAuto', '0'); localStorage.setItem('dcOwner', '1') });
    await q.goto('file://' + file); await q.waitForTimeout(2500);
    const V = await q.evaluate(() => window.__T.g('VIEWS')), bad = [];
    for (const v of V) { const n0 = ce.length; await q.evaluate(v => { location.hash = '#' + v }, v); await q.waitForTimeout(200);
      const r = await q.evaluate(v => { const s = document.getElementById(v); return { on: !!s && s.classList.contains('on'), len: s ? s.innerText.trim().length : 0 } }, v);
      if (!r.on || r.len < 20) bad.push(v + ' did not show'); for (const e of ce.slice(n0)) bad.push(v + ': ' + e) }
    AP = { n: V.length, bad }; await q.close() } catch (e) { AP = { error: e.message } }
  let BS; try { BS = await BWSYNC(b, 'file://' + file) } catch (e) { BS = { error: { ok: false, msg: e.message } } }
  await p.waitForTimeout(1500); await b.close();
  const D = R.D, res = [];
  const chk = (id, pass, extra) => res.push({ id, pass: !!pass, extra });
  chk('smoke-load', true); chk('smoke-play', R.play === true, R.play); chk('smoke-pages', R.pages === true, R.pages);
  chk('all-pages', AP && AP.n > 25 && AP.bad && !AP.bad.length, JSON.stringify(AP).slice(0, 300));
  chk('smoke-games', D.games === 120 && D.turns > 1000, D.turns + ' turns');
  for (const r of RULES) {
    const v = r.check;
    let pass;
    if (v === 'steal') pass = JSON.stringify(R.steal) === '[0,1,1,2,2,3,3]';
    else if (v === 'deck') pass = R.deckOk.length === 0 && R.deck4 && R.deck39 && R.deckL;
    else pass = D[v] === 0;
    chk(r.id, pass, v in D ? D[v] + ' problems in ' + D.turns + ' turns' : '');
  }
  chk('card-stats-as-printed', CD.facts && CDATA.hash(CD.facts) === CDATA.FACTS, 'a stat, tag, colour or rarity changed: check it against the real card, then update FACTS in tests/card-data.js to ' + (CD.facts ? CDATA.hash(CD.facts) : CD.error));
  chk('card-printings', CD.noPrint && !CD.noPrint.length && !CD.noSet.length, JSON.stringify([CD.noPrint, CD.noSet]));
  chk('card-fixes-reach-saved-data', CD.saved); chk('card-previews-kept-from-bots', CD.preview);
  for (const k in CR) chk('card-' + k, CR[k] === true, String(CR[k]));
  chk('play-every-card', PA && !PA.error && PA.nFail === 0 && PA.acts > 150, JSON.stringify(PA && { acts: PA.acts, paid: PA.paid, nFail: PA.nFail, fail: PA.fail, error: PA.error }));
  chk('alt-cunningham-in-play', PA && PA.both && PA.notAuto && PA.replayAfter && PA.discount, JSON.stringify(PA && { both: PA.both, notAuto: PA.notAuto, replayAfter: PA.replayAfter, discount: PA.discount }));
  for (const k in BS) chk('blackwall-sync-' + k, BS[k].ok, JSON.stringify(BS[k]));
  chk('goro-block-in-play', GB && GB.def && GB.asked && GB.done, JSON.stringify(GB));
  for (const k of ['screwAsked', 'screwDone', 'aftAsked', 'aftDone', 'tyger', 'rkSplit', 'rkKept']) chk('play-choice-' + k, PC && PC[k] === true, JSON.stringify(PC));
  chk('rival-chooses-in-play', RC && RC.asked && RC.done, JSON.stringify(RC));
  chk('live-rule-checker', !D.rk, (D.rk || 0) + ' problems in ' + D.turns + ' turns');
  chk('watch-moves', WR && WR.n >= Math.min(WN, 400) && WR.V && !Object.keys(WR.V).length, JSON.stringify(WR && (WR.V || WR.error)).slice(0, 300));
  chk('no-peeking-own-legends', OL && OL.checked > 50 && OL.calls > 5 && OL.diff && !OL.diff.length, JSON.stringify(OL).slice(0, 300));
  chk('no-peeking', PK && PK.checked > 50 && PK.diff && !PK.diff.length, JSON.stringify(PK).slice(0, 300));
  if (errs.length) chk('no-page-errors', false, errs.slice(0, 3).join(' | ')); else chk('no-page-errors', true);
  for (const r of res) console.log((r.pass ? 'PASS ' : 'FAIL ') + r.id + (r.extra && !r.pass ? '  (' + r.extra + ')' : ''));
  const bad = res.filter(r => !r.pass).length;
  console.log(bad ? `\n${bad} check(s) failed.` : `\nAll ${res.length} checks passed.`);
  process.exit(bad ? 1 : 0)
})().catch(e => { console.log('FAIL: ' + e.message); process.exit(1) });
