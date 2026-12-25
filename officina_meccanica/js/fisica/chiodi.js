// Giunzione a sovrapposizione: rivetti su una fila oppure colla. N, mm.
import { DATI as D } from '../missioni/chiodi-dati.js';
import { fabbrica } from './kit.js';
export const MODI = Object.keys(D.modi), taglio = (F, n, d) => F / (n * Math.PI * d * d / 4), netta = (F, b, n, d, s) => F / ((b - n * d) * s);
export const F = fabbrica({
  campi: () => ({ modo: MODI, n: D.quanti, d: D.diametri, u: D.sovr }), durata: 6, lenti: ['caro', 'tardi'], quando: { trancia: .55, rifolla: .6, strappa: .65, sporca: .4 }, troppi: .2,
  genera: r => ({ lam: r.scegli(['allu', 'ferro']), b: r.intero(6, 14) * 10, s: r.scegli([1.5, 2, 2.5, 3]), F: r.intero(20, 190) * 100, ore: r.scegli([4, 8, 48]), bud: 1e9 }),
  calcola(i, c) {
    const q = D.modi[c.modo], L = D.lamiera[i.lam].s, co = c.modo === 'colla', A = co ? i.b * c.u : c.n * Math.PI * c.d * c.d / 4, v = { A, L, tau: i.F / A, ta: q.t, sig: i.F / ((i.b - (co ? 0 : c.n * c.d)) * i.s), p: co ? 0 : i.F / (c.n * c.d * i.s), pa: 2 * L, att: q.ore, co, costo: co ? 6 + i.b * c.u * .0016 + c.u * .03 : 2 + c.n * (q.eur * c.d / 4 + .55) + c.u * .05, peso: (i.b * c.u * i.s * (i.lam === 'allu' ? 2.7e-6 : 7.85e-6)) };
    if (co && c.n) v.perche = 'Con la colla non servono rivetti: metti zero.'; else if (!co && !c.n) v.perche = 'Senza rivetti le lamiere non si uniscono.'; else if (!co && c.n * 2 * c.d + c.d > i.b) v.perche = `${c.n} rivetti da ${String(c.d).replace('.', ',')} mm sono troppo vicini su ${i.b} mm.`; else if (!co && c.u < 4 * c.d) v.perche = `Sovrapposizione corta: dal bordo servono almeno 2 diametri per parte.`; return v;
  },
  esami: [['tardi', (v, i) => v.att <= i.ore], ['trancia', v => v.tau <= v.ta], ['rifolla', v => v.p <= v.pa], ['strappa', v => v.sig <= v.L], ['caro', (v, i) => v.costo <= i.bud]],
  rifinisci(i, s, r) { i.bud = Math.ceil(Math.min(...s.map(x => x.costo)) * (1.15 + r.n() * .25) * 10) / 10 + .5; },
  guasti: { trancia: (i, b) => ({ modo: 'allu', n: 2, d: 4, u: b.u < 20 ? 20 : b.u }), strappa: (i, b, r) => { for (const n of [8, 6, 5]) for (const d of [6.4, 4.8]) if (n * 2 * d + d <= i.b) return { modo: 'acciaio', n, d, u: 30 }; return null; } },
  banco: [{ id: 'pulizia', inizio: () => 100, buono: () => [0, 10], alto: 'sporca' }],
  vincoli: (i, v, c, s) => { const m = Math.min(...s.map(x => x.cfg.u)); return [{ tipo: 'u', max: m, testo: `Poco posto: sovrapposizione al massimo ${m} mm.` }]; }, limiti: { u: (v, c) => c.u },
  riassunto: i => `Due lamiere in ${D.lamiera[i.lam].nome} da ${String(i.s).replace('.', ',')} mm, larghe ${i.b}. Tiro ${i.F} N, pronte in ${i.ore} ore, al massimo ${String(i.bud.toFixed(1)).replace('.', ',')} €.`
});
export function passi(i, c) {
  const co = c.modo === 'colla', v = F.verifica(i, c.n || co ? c : { ...c, n: 4 }), n = c.n || (co ? 0 : 4), d = c.d;
  return [
    { id: 'A', nome: co ? 'Area incollata' : 'Area dei rivetti', serve: co ? 'Tutta la sovrapposizione.' : 'La somma delle loro sezioni.', un: ['mm²'], sim: 'A', formule: co ? [{ t: 'A = b · u', ok: 1 }, { t: 'A = b · s', no: 'Questa è la sezione della lamiera.' }, { t: 'A = 2 · b · u', no: 'La colla è uno strato solo.' }] : [{ t: 'A = n · π · d² / 4', ok: 1 }, { t: 'A = π · d² / 4', no: 'I rivetti sono più di uno.' }, { t: 'A = n · π · d', no: 'Questa non è un’area.' }], slot: co ? [['b', 'b', 'b è la larghezza.'], ['u', 'cu', 'u è la sovrapposizione.']] : [['n', 'cn', 'n è il numero di rivetti.'], ['d', 'cd', 'd è il diametro del rivetto.']], val: () => v.A, alt: () => co ? [] : [[v.A / n, 'I rivetti sono più di uno.']] },
    { id: 'tau', nome: 'Tensione di taglio', serve: `Ammessa ${v.ta} N/mm².`, un: ['N/mm²'], sim: 'τ', formule: [{ t: 'τ = F / A', ok: 1 }, { t: 'τ = F · A', no: 'Tensione = forza su area.' }, { t: 'τ = A / F', no: 'La forza sta sopra.' }], slot: [['F', 'F', 'F è il tiro.'], ['A', 'A', 'Serve l’area che lavora a taglio.']], tol: .03, val: () => v.tau, alt: () => [] },
    { id: 'sg', nome: 'Trazione nella lamiera', serve: `Nel punto più debole. Ammessa ${v.L} N/mm².`, un: ['N/mm²'], sim: 'σ', formule: [{ t: 'σ = F / ((b − n · d) · s)', ok: 1 }, { t: 'σ = F / (b · s)', no: 'Dove ci sono i fori la lamiera è meno larga.' }, { t: 'σ = F / (n · d · s)', no: 'Questa è la pressione nei fori.' }], slot: [['F', 'F', 'F è il tiro.'], ['b', 'b', 'b è la larghezza.'], ['s', 's', 's è lo spessore.']], tol: .03, val: () => v.sig, alt: () => co ? [] : [[i.F / i.b / i.s, 'Togli i fori dalla larghezza.'], [v.p, 'Questa è la pressione nei fori.']], poi: ['Vai a controllare le scelte', ''] }
  ].map(p => i.livello === 'libero' ? { ...p, formule: [], slot: [] } : p);
}
