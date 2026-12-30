// Card data: stats stay as printed (checked against the card fronts and the official card pages on 2026-12-30),
// corrections reach people with a saved copy, and preview cards the engine can't play stay out of the bots' pools.
const crypto = require('crypto');
const FACTS = "3693f13e210a";
exports.page = () => {
  const g = window.__T.g, S = window.__T.S, out = {}, C = Object.values(S.cards), PR = g('PR');
  out.facts = C.map(c => [c.k, c.type, c.col.join('/'), c.cost, c.pow, c.ram, c.tags.slice().sort().join('/'), c.rar, c.sell == null ? '' : c.sell].join('|')).sort().join('\n');
  out.noPrint = C.filter(c => !PR[c.k] || !PR[c.k].slug || !PR[c.k].p.length).map(c => c.k);
  out.noSet = C.filter(c => g('prints')(c).some(p => p.g < 0)).map(c => c.k);
  const k = 'padre: man of the cross', good = S.cards[k].t; S.cards[k] = { ...S.cards[k], t: 'old text', cost: 9 }; g('builtin()');
  out.saved = S.cards[k].t === good && S.cards[k].cost == null;
  const nofx = [...g('NOFX')]; out.preview = nofx.every(k => S.cards[k] && g('banned')(S.cards[k]) && !g('EFX')[k]) && g('checkDeck')({ L: [], list: { 'found family': 1 } }).issues.some(x => /preview/.test(x));
  return out
};
exports.hash = t => crypto.createHash('sha1').update(t).digest('hex').slice(0, 12);
exports.FACTS = FACTS;
