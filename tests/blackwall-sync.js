// DAEMON follows BLACKWALL on the owner's account. Each case opens the app with a fake account where BLACKWALL (V61) is checking in,
// and an older DAEMON (V17) on this device that is already training. The app's 5-minute check is sped up to every 3 seconds.
module.exports = async (b, url) => {
  const run = async o => {
    const q = await b.newPage(), errs = []; q.on('pageerror', e => errs.push(e.message));
    await q.addInitScript(o => {
      const ai = (kept, tried, games) => ({ W: { hold: kept / 100 }, kept, tried, games, log: [], vsBase: .6, bv: 6 }), old = ai(16, 3000, 2e7), top = ai(60, o.tried, 166e6);
      localStorage.setItem('dcAuto', '1'); localStorage.setItem('cpdo', JSON.stringify({ ai: o.ahead ? ai(70, 3000, 2e7) : old })); window.FBCONF = { projectId: '', apiKey: '' };
      const A = 'data/users/u1/ai', D = window.__D = { [A]: { json: JSON.stringify(old) }, 'data/users/u1/trainer': { at: Date.now(), on: true, g: 166e6, k: 60, t: 30000 } };
      const W = {}; for (const k of ['rd', 'rCall', 'legPick', 'callL', 'sellL', 'mulQ', 'edCap', 'callMin', 'vTempo', 'fightT', 'risk', 'progW', 'unitW', 'gearW', 'soloW']) W[k] = 1;
      if (o.published) D['blackwall/brain'] = { W: JSON.stringify({ ...W, hold: .6 }), kept: 60, games: 166e6, at: Date.now(), v: 1 };
      const si = window.setInterval; window.setInterval = (f, t, ...a) => si(f, t === 3e5 ? 3000 : t, ...a);
      const doc = k => ({ id: k, get: async () => { const v = D[k]; return { exists: !!v, data: () => v } }, set: async v => { D[k] = v } });
      const col = k => ({ doc: x => doc(k + '/' + x), get: async () => ({ docs: [], forEach() { } }) });
      window.claude = { use: async n => n === 'db' ? { collection: col } : n === 'user' ? { id: async () => 'u1', profiles: async () => ({}) } : null };
      // BLACKWALL's computer saves its progress only once this device is already training
      window.__late = () => { if (!o.published) D[A] = { json: JSON.stringify(top) } };
    }, o);
    await q.goto(url); await q.waitForFunction(() => window.__T && window.__T.g('TR').on, null, { timeout: 30000 });
    await q.evaluate(() => window.__late());
    const want = o.ahead ? 70 : 60;
    await q.waitForFunction(w => window.__T.S.ai.kept >= w && window.__T.g('TR').on, want, { timeout: 25000 }).catch(() => { });
    if (o.ahead) await q.waitForTimeout(5000);
    const r = await q.evaluate(() => { const T = window.__T; T.g('saveAI')(); return { kept: T.S.ai.kept, hold: T.S.ai.W.hold, on: T.g('TR').on, doc: JSON.parse(window.__D['data/users/u1/ai'].json).kept } });
    await q.close(); return { ...r, errs, ok: !errs.length && r.on && r.kept >= want && (o.ahead || r.hold === .6) && r.doc === (o.published ? 16 : 60) };
  };
  const [follows, lowTried, published, ahead] = await Promise.all([run({ tried: 30000 }), run({ tried: 0 }), run({ published: true, tried: 0 }), run({ ahead: true, tried: 30000 })]);
  return { follows, lowTried, published, ahead };
};
