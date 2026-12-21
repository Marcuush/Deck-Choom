#!/usr/bin/env node
/* BLACKWALL runner: trains BLACKWALL on this computer without a browser window.

   It opens the Deck Choom app in a hidden (headless) Chromium, trains only BLACKWALL there on every core,
   and does what the "This computer is BLACKWALL" window does: saves its progress, publishes each improvement
   for every DAEMON to learn from, and sends the heartbeat other devices show ("BLACKWALL is training now").

   Setup and everyday use: tools/BLACKWALL-RUNNER.md

   node blackwall-runner.js              train and publish (asks for the runner key the first time)
   node blackwall-runner.js --offline    train and save here only, no account and no publishing
   Other options: --page <file>  use this copy of the app instead of the latest one from GitHub
                  --minutes <n>  stop after n minutes        --force  start even if another BLACKWALL seems to be running
                  --dir <folder> where to keep the key, progress and lessons (default: the folder you run it from)
                  --blackwall-only  train only BLACKWALL, not CHROMESMITH and GONK */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), readline = require('readline');

const args = process.argv.slice(2), flag = n => args.includes('--' + n), opt = n => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : null };
const DIR = path.resolve(opt('dir') || process.cwd());
const F = { key: path.join(DIR, 'blackwall-key.txt'), state: path.join(DIR, 'blackwall-state.json'), app: path.join(DIR, 'blackwall-app.html'), lessons: path.join(DIR, 'lessons') };
const APP_URL = 'https://raw.githubusercontent.com/marcuush/deck-choom/main/src/index.html';
// the API key may only work from the site's address, so every Google call says it comes from there
const REFERER = 'https://marcuush.github.io/';
// this runner's id, kept in its folder, so a restart here is not mistaken for a second BLACKWALL
const RID = (() => { const f = path.join(DIR, 'blackwall-id.txt'); try { const t = fs.readFileSync(f, 'utf8').trim(); if (t) return t } catch (e) { } const t = require('crypto').randomBytes(8).toString('hex'); try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(f, t) } catch (e) { } return t })();
const OFFLINE = flag('offline'), MINUTES = +opt('minutes') || 0, BOTS = !flag('blackwall-only');
const log = (...a) => console.log(new Date().toLocaleTimeString(), ...a);
const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(Math.round(n));

let chromium;
try { ({ chromium } = require('playwright')) } catch (e) {
  console.log('Playwright is missing. In this folder, run:\n  npm install playwright\n  npx playwright install chromium\nthen start the runner again.'); process.exit(1)
}

/* ---------- the account: runner key -> Firebase ID token (and App Check token if set) ---------- */
let KEY = null, idTok = null, idExp = 0, acTok = null, acExp = 0;
// a key pasted twice (or with spaces, quotes or a BOM around it) still works: take the first copy that decodes
function parseKey(s) { s = String(s || '').replace(/[\uFEFF"'\s]/g, ''); for (const part of [s, ...s.split(/(?=eyJ2Ijox)/)]) { const k = parseKey1(part); if (k) return k } return null }
function parseKey1(s) { try { const k = JSON.parse(Buffer.from(String(s).trim(), 'base64').toString('utf8')); return k && k.v === 1 && k.u && k.rt && k.k && k.p ? k : null } catch (e) { return null } }
async function ask(q) { const rl = readline.createInterface({ input: process.stdin, output: process.stdout }); return new Promise(r => rl.question(q, a => { rl.close(); r(a.trim()) })) }
async function loadKey() {
  if (fs.existsSync(F.key)) {
    const [k, ac] = fs.readFileSync(F.key, 'utf8').split(/\r?\n/); KEY = parseKey(k);
    if (!KEY) { console.log('blackwall-key.txt does not hold a valid runner key. Delete it and start again.'); process.exit(1) }
    KEY.ac = (ac || '').trim(); return
  }
  console.log('\nFirst start. In the Deck Choom phone app, signed in as the owner: More › Owner tools › section 4 › "Copy runner key".');
  for (;;) { const k = await ask('Paste the runner key here and press Enter: '); KEY = parseKey(k); if (KEY) break; console.log('That is not a runner key. Copy it again from the app.') }
  const ac = await ask('Only if you turned on App Check enforcement in Firebase: paste an App Check debug token (or just press Enter): ');
  KEY.ac = ac; fs.writeFileSync(F.key, Buffer.from(JSON.stringify({ v: 1, u: KEY.u, rt: KEY.rt, k: KEY.k, p: KEY.p, a: KEY.a || '' })).toString('base64') + '\n' + ac + '\n', { mode: 0o600 });
  console.log('Saved in blackwall-key.txt. Keep that file private: it lets the runner act as your account.\n')
}
async function gfetch(url, o = {}) { const r = await fetch(url, { ...o, headers: { Referer: REFERER, ...(o.headers || {}) } }); const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch (e) { } return { ok: r.ok, status: r.status, j, t } }
async function idToken() {
  if (idTok && Date.now() < idExp) return idTok;
  const r = await gfetch('https://securetoken.googleapis.com/v1/token?key=' + encodeURIComponent(KEY.k), { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(KEY.rt) });
  if (!r.ok || !r.j || !r.j.id_token) throw new Error('the runner key no longer works (' + ((r.j && r.j.error && r.j.error.message) || r.status) + '). Copy a new one from the app and replace blackwall-key.txt.');
  if (r.j.user_id && r.j.user_id !== KEY.u) throw new Error('the runner key belongs to another account');
  idTok = r.j.id_token; idExp = Date.now() + (Math.max(300, +r.j.expires_in || 3600) - 240) * 1000; return idTok
}
async function appCheck() {
  if (!KEY.ac || !KEY.a) return null; if (acTok && Date.now() < acExp) return acTok;
  const r = await gfetch(`https://firebaseappcheck.googleapis.com/v1/projects/${KEY.p}/apps/${KEY.a}:exchangeDebugToken?key=${encodeURIComponent(KEY.k)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ debugToken: KEY.ac }) });
  if (!r.ok || !r.j || !r.j.token) { log('App Check debug token was refused:', (r.j && r.j.error && r.j.error.message) || r.status); return null }
  acTok = r.j.token; acExp = Date.now() + 50 * 60e3; return acTok
}
const docUrl = p => `https://firestore.googleapis.com/v1/projects/${KEY.p}/databases/(default)/documents/${p}`;
async function hdrs(auth) { const h = { 'Content-Type': 'application/json' }; if (auth) h.Authorization = 'Bearer ' + await idToken(); const a = await appCheck(); if (a) h['X-Firebase-AppCheck'] = a; return h }
const enc = v => typeof v === 'string' ? { stringValue: v } : typeof v === 'boolean' ? { booleanValue: v } : Number.isSafeInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
const dec = x => !x ? null : 'stringValue' in x ? x.stringValue : 'integerValue' in x ? +x.integerValue : 'doubleValue' in x ? x.doubleValue : 'booleanValue' in x ? x.booleanValue
  : 'mapValue' in x ? Object.fromEntries(Object.entries(x.mapValue.fields || {}).map(([k, v]) => [k, dec(v)])) : null;
async function getDoc(p) { const r = await gfetch(docUrl(p) + '?key=' + encodeURIComponent(KEY.k), { headers: await hdrs(true) }); if (r.status === 404) return null; if (!r.ok) throw new Error(`reading ${p} failed: ${(r.j && r.j.error && r.j.error.message) || r.status}`); const o = {}; for (const [k, v] of Object.entries(r.j.fields || {})) o[k] = dec(v); return o }
// mask: write only these fields and keep the document's others (the account's 'ai' doc also holds the app's backup brain)
async function setDoc(p, obj, mask) {
  const fields = {}; for (const [k, v] of Object.entries(obj)) fields[k] = enc(v);
  const q = (mask ? Object.keys(obj).map(k => '&updateMask.fieldPaths=' + encodeURIComponent(k)).join('') : '');
  const r = await gfetch(docUrl(p) + '?key=' + encodeURIComponent(KEY.k) + q, { method: 'PATCH', headers: await hdrs(true), body: JSON.stringify({ fields }) });
  if (!r.ok) { const m = (r.j && r.j.error && r.j.error.message) || String(r.status); throw new Error(/app ?check/i.test(m) ? 'Firebase wants an App Check token: add a debug token as the second line of blackwall-key.txt (see BLACKWALL-RUNNER.md)' : /permission/i.test(m) ? 'Firebase refused (check the BLACKWALL rules from Owner tools section 4 are published)' : m) }
}

/* ---------- progress saved on this computer ---------- */
function readState() { for (const f of [F.state, F.state + '.bak']) { try { const s = JSON.parse(fs.readFileSync(f, 'utf8')); if (s && s.ai && s.ai.W) return s } catch (e) { } } return null }
function writeState(s) { const t = F.state + '.tmp'; fs.writeFileSync(t, JSON.stringify(s)); if (fs.existsSync(F.state)) fs.copyFileSync(F.state, F.state + '.bak'); fs.renameSync(t, F.state) }

// where to start: the furthest-trained of this computer's saved progress, the account's saved BLACKWALL, and the published brain
async function startState() {
  const C = []; const loc = readState(); if (loc) C.push({ from: 'this computer', s: loc });
  if (!OFFLINE) {
    try { const d = await getDoc(`data/users/${KEY.u}/ai`); const ai = d && d.json ? JSON.parse(d.json) : null; if (ai && ai.W) C.push({ from: 'your account', s: { v: 1, ai, pub: ai.bwPub | 0 } }) } catch (e) { log('Could not read your saved BLACKWALL:', e.message) }
    try { const b = await getDoc('blackwall/brain'); if (b && typeof b.W === 'string') C.push({ from: 'the published brain', s: { v: 1, ai: { W: JSON.parse(b.W), kept: b.kept | 0, games: b.games | 0, tried: 0, log: [] }, pub: b.kept | 0 } }) } catch (e) { log('Could not read the published brain:', e.message) }
  }
  if (!C.length) return { from: 'scratch (the built-in DAEMON)', s: { v: 1, ai: null, pub: 0 } };
  C.sort((a, b) => ((b.s.ai.kept | 0) - (a.s.ai.kept | 0)) || ((b.s.ai.tried | 0) - (a.s.ai.tried | 0)));
  return C[0]
}

/* ---------- CHROMESMITH and GONK: they need the account's cards, collection and decks, and continue from its saved copies ---------- */
const J = (d, f = 'json') => { try { return d && typeof d[f] === 'string' ? JSON.parse(d[f]) : null } catch (e) { return null } };
const tried = x => x && x.L ? x.tried | 0 : -1;
async function readAcct() {
  const g = p => getDoc(`data/users/${KEY.u}/${p}`).catch(e => { log(`Could not read your ${p}:`, e.message); return undefined });
  const [col, cards, meta, decks, tdecks, lab, gonk] = await Promise.all(['collection', 'cards', 'meta', 'decks', 'tdecks', 'lab', 'gonk'].map(g));
  if ([col, cards, lab, gonk].includes(undefined)) return null;
  return { ownP: col ? (col.ownP && Object.keys(col.ownP).length ? col.ownP : Object.fromEntries(Object.entries(col.own || {}).map(([k, v]) => [k + '|', v]))) : null,
    cards: J(cards), meta: J(meta), decks: J(decks), tdecks: J(tdecks), lab: J(lab), gonk: J(gonk) }
}

/* ---------- the app page ---------- */
async function appSource() {
  if (opt('page')) return fs.readFileSync(path.resolve(opt('page')), 'utf8');
  try { const r = await fetch(APP_URL, { cache: 'no-store' }); if (r.ok) { const t = await r.text(); if (t.includes('/*SIM-BEGIN*/')) return t } } catch (e) { }
  if (fs.existsSync(F.app)) { log('Could not download the latest app, using the saved copy.'); return fs.readFileSync(F.app, 'utf8') }
  throw new Error('could not download the app from GitHub, and there is no saved copy yet')
}
let browser = null, page = null, appText = '';
let ACCT = null; // the account data the page gets: cards, collection, decks, and the CHROMESMITH and GONK to continue
async function openPage(ai) {
  if (page) try { await page.close() } catch (e) { }
  if (!browser) browser = await chromium.launch({ headless: true });
  fs.writeFileSync(F.app, appText);
  page = await browser.newPage();
  page.on('pageerror', e => log('App error:', e.message));
  page.on('crash', () => { log('The app page crashed. Restarting it from the last saved progress.'); page = null });
  await page.addInitScript(() => { window.DC_RUNNER = 1; try { localStorage.setItem('dcAuto', '0') } catch (e) { } });
  await page.goto('file://' + F.app);
  await page.waitForFunction(() => window.dcRunner, null, { timeout: 120000 });
  if (BOTS && ACCT) await page.evaluate(([x]) => window.dcRunner.acct ? window.dcRunner.acct(x, true) : false, [ACCT]);
  await page.evaluate(a => window.dcRunner.start(a), ai);
  const st = await page.evaluate(() => window.dcRunner.get());
  log(`Training BLACKWALL V${st.kept + 1} on ${os.cpus().length} cores (app ${st.appv}).`)
}

/* ---------- main loop ---------- */
(async () => {
  fs.mkdirSync(F.lessons, { recursive: true });
  if (!OFFLINE) await loadKey(); else log('Offline: training and saving on this computer only. Nothing is published.');
  if (!OFFLINE) {
    await idToken();
    // only one BLACKWALL at a time: block on a fresh heartbeat from the app or from a runner in another folder (a restart in this folder is fine)
    const hb = await getDoc(`data/users/${KEY.u}/trainer`).catch(() => null);
    if (hb && hb.on && hb.id !== RID && Date.now() - (hb.at || 0) < 10 * 60e3 && !flag('force')) {
      console.log(hb.r ? '\nAnother BLACKWALL runner (in another folder or on another computer) checked in less than 10 minutes ago.\nStop that one first, so the two do not overwrite each other, then start this one again.\n(Or start with --force.)'
        : '\nAnother BLACKWALL (the app with "This computer is BLACKWALL" ticked) checked in less than 10 minutes ago.\nUntick that box in the app first, so the two do not overwrite each other, then start the runner again.\n(Or start with --force.)'); process.exit(1)
    }
  }
  const st0 = await startState(); log('Starting from ' + st0.from + (st0.s.ai ? ` (V${(st0.s.ai.kept | 0) + 1}, ${fmt(st0.s.ai.games | 0)} games)` : '') + '.');
  let pubWarn = -1, pub = st0.s.pub | 0, last = st0.s, lastSig = '';
  if (BOTS) {
    const loc = readState(), la = loc && loc.acct, ac = OFFLINE ? null : await readAcct();
    if (ac) { ACCT = ac; if (la) for (const k of ['lab', 'gonk']) if (tried(la[k]) > tried(ac[k])) ACCT[k] = la[k] }
    else ACCT = la || null;
    if (!ACCT) log('CHROMESMITH and GONK need your cards from your account, so only BLACKWALL trains for now.');
    else log(`Also training CHROMESMITH${ACCT.lab ? ` (${fmt(ACCT.lab.games | 0)} games)` : ''} and GONK${ACCT.gonk ? ` (${fmt(ACCT.gonk.games | 0)} games)` : ''}, as the app window did. Start with --blackwall-only to train BLACKWALL alone.`)
  }
  appText = await appSource(); await openPage(st0.s.ai);
  const tStart = Date.now(); let t0 = Date.now(), g0 = null, lastHB = 0, lastApp = Date.now(), stopping = false;
  const snap = async () => { if (!page) return null; try { return await page.evaluate(() => window.dcRunner.get()) } catch (e) { return null } };
  const beat = async (on, st) => { if (OFFLINE) return; try { await setDoc(`data/users/${KEY.u}/trainer`, { at: Date.now(), v: 1, g: st ? st.games : (last.ai && last.ai.games) | 0, k: st ? st.kept : (last.ai && last.ai.kept) | 0, t: st ? st.tried : (last.ai && last.ai.tried) | 0, on, r: 1, id: RID }) } catch (e) { log('Heartbeat failed:', e.message) } };
  const save = st => { if (ACCT && st.lab !== undefined) { if (st.lab) ACCT.lab = st.lab; if (st.gonk) ACCT.gonk = st.gonk } last = { v: 1, ai: st.ai, pub, at: Date.now(), acct: ACCT }; writeState(last) };
  // the account copy: the owner's phone and desktop app load DAEMON from it, so their game counter and version follow BLACKWALL
  // (as they did when an app window was BLACKWALL). Every 5 minutes at most, and only when something changed.
  let acctT = 0, acctSig = '', acctOk = false;
  const saveAcct = async (st, now) => {
    if (OFFLINE || !st || !st.ai) return; const sg = st.kept + '/' + st.tried + '/' + st.games;
    if (sg === acctSig || (!now && Date.now() - acctT < 5 * 60e3)) return; acctT = Date.now();
    try { await setDoc(`data/users/${KEY.u}/ai`, { json: JSON.stringify(st.ai) }, true); acctSig = sg; if (!acctOk) { acctOk = true; log('Saved BLACKWALL to your account, so the app shows its games and version.') } }
    catch (e) { log('Saving to your account failed:', e.message) }
    if (BOTS && ACCT && !now) await syncBots(st);
  };
  // CHROMESMITH and GONK: save them to the account, unless the app trained one further meanwhile (then continue from that copy).
  // A changed collection is picked up too. Both mean restarting the app page, which keeps every bot's progress.
  let botsOk = false;
  const syncBots = async st => {
    const ac = await readAcct(); if (!ac) return; let reopen = false; save(st);
    for (const [k, nm] of [['lab', 'CHROMESMITH'], ['gonk', 'GONK']]) {
      const mine = st[k] || null;
      if (tried(ac[k]) > tried(mine)) { log(`Your app trained ${nm} further (${tried(ac[k])} changes tested), so the runner continues from that copy.`); ACCT[k] = ac[k]; reopen = true }
      else if (mine && tried(mine) > tried(ac[k])) { try { await setDoc(`data/users/${KEY.u}/${k}`, { json: JSON.stringify(mine) }, true); ACCT[k] = mine } catch (e) { log(`Saving ${nm} to your account failed:`, e.message) } }
    }
    const sig = x => JSON.stringify(x || null);
    if (sig(ac.ownP) !== sig(ACCT.ownP) || Object.keys(ac.cards || {}).length !== Object.keys(ACCT.cards || {}).length || sig(ac.decks) !== sig(ACCT.decks)) {
      log('Your collection or decks changed, so the runner picks them up.'); Object.assign(ACCT, { ownP: ac.ownP, cards: ac.cards, meta: ac.meta, decks: ac.decks, tdecks: ac.tdecks }); reopen = true }
    if (!botsOk && (st.lab || st.gonk)) { botsOk = true; log('Saved CHROMESMITH and GONK to your account.') }
    if (reopen) { last.acct = ACCT; writeState(last); await openPage(st.ai); g0 = null }
  };
  const quit = async () => { if (stopping) return; stopping = true; const st = await snap(); if (st && st.ai) save(st); const a = last.ai; if (a) await saveAcct({ ai: a, kept: a.kept | 0, tried: a.tried | 0, games: a.games | 0 }, true); await beat(false, st); log('Progress saved. BLACKWALL stopped.'); try { await browser.close() } catch (e) { } process.exit(0) };
  process.on('SIGINT', quit); process.on('SIGTERM', quit);
  for (;;) {
    await new Promise(r => setTimeout(r, 30000));
    if (!page) { try { await openPage(last.ai) } catch (e) { log('Could not restart the app:', e.message); continue } }
    const st = await snap(); if (!st || !st.ai) continue;
    if (!st.on) { log('Training had stopped. Starting it again.'); await page.evaluate(() => window.dcRunner.start()).catch(() => { }) }
    if (g0 == null || st.games < g0) { g0 = st.games; t0 = Date.now() }
    const sig = st.kept + '/' + st.tried; if (sig !== lastSig) { lastSig = sig; save(st) }
    const rate = (st.games - g0) / Math.max(1, (Date.now() - t0) / 1000);
    const warm = st.games === g0 && st.tried === (st0.s.ai ? st0.s.ai.tried | 0 : 0) && Date.now() - tStart < 15 * 60e3;
    log(`V${st.kept + 1} · ${fmt(st.games)} games · ${Math.round(rate)} games/s · ${st.tried} changes tested · ${st.workers} workers` + (warm ? ' · warming up (first a check against the built-in DAEMON, a few minutes on a slower computer)' : '')
      + (BOTS && ACCT ? ` | CHROMESMITH ${st.labN ? fmt(st.labN.games) : '-'}${st.labOn ? '' : ' (idle)'} · GONK ${st.gonkN ? fmt(st.gonkN.games) : '-'}${st.gkOn ? '' : st.gkMsg === 'nocards' ? ' (needs more cards in your collection)' : ' (idle)'}` : ''));
    await saveAcct(st);
    if (!OFFLINE && st.kept > pub) {
      try { const W = await page.evaluate(() => window.dcRunner.brain()); if (!W || W.length >= 150000) { if (pubWarn !== st.kept) { pubWarn = st.kept; log(`Could not publish V${st.kept + 1}: the brain is ${W ? 'too big (' + W.length + ' characters, the limit is 150000)' : 'not valid'}.`) } } else { await setDoc('blackwall/brain', { W, kept: st.kept, games: Math.min(1e12, st.games), at: Date.now(), v: 1 }); pub = st.kept; save(st); log(`Published BLACKWALL V${st.kept + 1}.`) } }
      catch (e) { log('Publishing failed:', e.message) }
    }
    if (!OFFLINE && Date.now() - lastHB > 2 * 60e3) { lastHB = Date.now(); await beat(true, st) }
    // lessons: a Deck Choom sync file dropped into the lessons folder is tested, and adopted only if it clearly beats BLACKWALL
    for (const f of fs.readdirSync(F.lessons).filter(f => f.endsWith('.json'))) {
      const fp = path.join(F.lessons, f); let o = null; try { o = JSON.parse(fs.readFileSync(fp, 'utf8')) } catch (e) { }
      fs.mkdirSync(path.join(F.lessons, 'done'), { recursive: true }); fs.renameSync(fp, path.join(F.lessons, 'done', f));
      if (o && o.dc === 1 && o.ai && o.ai.W) { await page.evaluate(([W, l]) => window.dcRunner.lesson(W, l), [o.ai.W, `the imported DAEMON (V${(o.ai.kept | 0) + 1})`]); log(`Queued ${f} as a lesson.`) }
      else log(`${f} is not a Deck Choom sync file with a DAEMON in it. Moved to lessons/done.`)
    }
    // every 6 hours, pick up a new version of the app (rules fixes, faster engine) without losing progress
    if (!opt('page') && Date.now() - lastApp > 6 * 3600e3) {
      lastApp = Date.now(); try { const t = await appSource(); if (t !== appText) { log('New app version found. Restarting the app page with it.'); save(st); appText = t; await openPage(last.ai); g0 = null } } catch (e) { }
    }
    if (MINUTES && Date.now() - tStart > MINUTES * 60e3) await quit()
  }
})().catch(e => { console.log('BLACKWALL runner stopped: ' + (e && e.message || e)); process.exit(1) });
