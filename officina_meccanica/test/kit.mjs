// Prove comuni alle missioni costruite con js/fisica/kit.js: incarichi, soluzioni, collaudo, conti e gesti al banco.
import { controlla, FATT } from '../js/blocco.js'; import { vero, gira, conta } from './prove.mjs';
export function collauda(F, passi, quanti = 120) {
  const g = {}, es = {}, vin = {}, dis = []; let ns = [1e9, 0], np = 0;
  for (let n = 1; n <= quanti; n++) for (const l of ['guidato', 'libero']) {
    const i = F.incarico(n, l), s = F.soluzioni(i), w = gira(new F.Prova(i, i.vecchio)).esito; conta(g, i.guasto); ns = [Math.min(ns[0], s.length), Math.max(ns[1], s.length)]; if (w !== i.guasto) dis.push([n, 'racconto', w, i.guasto]);
    const T = F.tutte(i), pz = Math.max(1, Math.floor(T.length / 60)); for (let k = n % pz; k < T.length; k += pz) { const c = T[k], v = F.verifica(i, c); if (v.perche) continue; const e = gira(new F.Prova(i, c)).esito; conta(es, e); if ((e === 'ok') !== v.ok) dis.push([n, c, e]); for (const x of [v.costo, v.peso]) if (!Number.isFinite(x)) dis.push([n, 'costo']); }
    const b = s.reduce((a, x) => x.costo < a.costo ? x : a), c = b.cfg, v = F.verifica(i, c), x = F.vincoloPer(i, v, c); conta(vin, x ? x.tipo : '-');
    for (const q of F.banco) { const [a, z] = q.buono(i, c, v); if (!(a <= z)) dis.push([n, q.id, a, z]); for (const [k, e] of [[(a + z) / 2, 'ok'], [a - 1e6, q.basso], [z + 1e6, q.alto]]) { if (!e) continue; const r = gira(new F.Prova(i, c, { [q.id]: k })).esito; conta(es, r); if (r !== e) dis.push([n, q.id, k, r, e]); } for (const k of [0, 1]) { const y = q.inizio(i, k, c, v); if (y != null && !q.libero && y >= a && y <= z) dis.push([n, q.id, 'parte già giusto', y, a, z]); } }
    for (const cf of [c, i.vecchio]) for (const p of passi(i, cf)) { np++; const y = p.val(i, cf), u = p.un[0], t = (y / (FATT[u] ?? NaN)); if (!Number.isFinite(t) || l === 'guidato' && p.formule.filter(f => f.ok).length !== 1) { dis.push([n, p.id, y, u]); continue; } const r = controlla(p, i, cf, String(+t.toPrecision(5)).replace('.', ','), u); if (r.tipo !== 'ok') dis.push([n, p.id, t, r]); for (const [a] of p.alt(i, cf)) if (!Number.isFinite(a)) dis.push([n, p.id, 'alternativa']); }
  }
  vero(`${quanti * 2} incarichi, ${np} conti, soluzioni ${ns}, guasti ${JSON.stringify(g)}, vincoli ${JSON.stringify(vin)}, esiti ${JSON.stringify(es)}, discordanze ${dis.length} ${JSON.stringify(dis.slice(0, 4))}`, !dis.length); for (const n of [1, 2, 3]) { const i = F.incarico(n); console.log('  ', F.riassunto(i), JSON.stringify(i.vecchio), JSON.stringify(F.soluzioni(i).sort((a, b) => a.costo - b.costo)[0].cfg)); } return { g, es };
}
