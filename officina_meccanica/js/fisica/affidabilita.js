// Affidabilità di un impianto con pompe in parallelo. Ore, guasti ogni 1000 ore, probabilità da 0 a 1.
import { DATI as D } from '../missioni/affidabilita-dati.js';
import { fabbrica } from './kit.js';
export const POMPE = Object.keys(D.pompe), aff = (t, m) => Math.exp(-t / m), parallelo = (R, n) => 1 - (1 - R) ** n;
export const F = fabbrica({
  campi: () => ({ pompa: POMPE, n: D.quante, ogni: D.intervalli }), durata: 6, lenti: ['caro'], troppi: .5, quando: { guasto: .5, usura: .75, perde: .25, brucia: .3 },
  genera: r => { const g = r.intero(4, 9), mt = r.scegli([1200, 1500, 1800, 2000, 2400, 3000]); return { g, H: Math.round(mt * g / 50) * 50, Rm: r.scegli([.9, .95, .98]), goc: r.intero(22, 34), bud: 1e9 }; },
  calcola(i, c) { const p = D.pompe[c.pompa], m = i.H / i.g * p.k, R = aff(c.ogni, m), Rs = parallelo(R, c.n); return { mtbf: m, la: 1000 / m, R, Rs, vita: p.vita, costo: c.n * (p.eur + D.anno / c.ogni * D.intervento), peso: p.kg * c.n }; },
  esami: [['usura', (v, i, c) => c.ogni <= v.vita], ['guasto', (v, i) => v.Rs >= i.Rm - .002], ['caro', (v, i) => v.costo <= i.bud]],
  rifinisci(i, s, r) { i.bud = Math.ceil(Math.min(...s.map(x => x.costo)) * (1.12 + r.n() * .25) / 50) * 50; },
  guasti: { guasto: (i, b, r) => ({ pompa: 'base', n: 1, ogni: r.scegli([500, 750, 1000]) }), usura: (i, b, r) => ({ pompa: 'base', n: 2, ogni: 1500 }) },
  // giri del dado del premistoppa: 0 lento, 3 bloccato
  banco: [{ id: 'dado', inizio: (i, n) => n % 2 ? 2.7 : .3, buono: i => { const g = gocce; return [g(40), g(20)]; }, basso: 'perde', alto: 'brucia' }],
  limiti: { Rs: v => v.Rs }, vincoli: (i, v) => { const q = [.95, .98, .99].find(x => x > i.Rm && x > v.Rs); return [q && { tipo: 'Rs', min: q, testo: `Reparto delicato: affidabilità almeno ${Math.round(q * 100)}%.` }]; },
  riassunto: i => `Impianto di raffreddamento: ${i.g} guasti in ${i.H} ore. Serve un’affidabilità del ${Math.round(i.Rm * 100)}%, con al massimo ${i.bud} € all’anno.`
});
export const goccePer = x => Math.max(0, 90 * (1 - x / 2.4) ** 1.6 || 0), gocce = g => 2.4 * (1 - (g / 90) ** (1 / 1.6));
export function passi(i, c) {
  const v = F.verifica(i, c), m0 = i.H / i.g, k = D.pompe[c.pompa].k;
  return [
    { id: 'mt', nome: 'Tempo medio fra due guasti, pompa di oggi', serve: 'Dal registro: ore di lavoro e guasti.', un: ['h'], sim: 'MTBF', formule: [{ t: 'MTBF = H / N', ok: 1 }, { t: 'MTBF = N / H', no: 'Così trovi quanti guasti in un’ora.' }, { t: 'MTBF = H · N', no: 'Con più guasti il tempo medio deve scendere.' }], slot: [['H', 'H', 'H sono le ore di lavoro.'], ['N', 'N', 'N è il numero di guasti.']], val: () => m0, alt: () => [[1 / m0, 'Hai diviso al contrario.']] },
    { id: 'la', nome: 'Tasso di guasto della pompa scelta', serve: `Il catalogo dice quante volte dura di più: ${String(k).replace('.', ',')}.`, un: ['guasti ogni 1000 h'], sim: 'λ', formule: [{ t: 'λ = 1000 / (k · MTBF)', ok: 1 }, { t: 'λ = 1000 · k / MTBF', no: 'Una pompa migliore si guasta meno, non di più.' }, { t: 'λ = MTBF / 1000', no: 'Il tasso è l’inverso del tempo medio.' }], slot: [['k', 'k', 'k è nel catalogo.'], ['MTBF', 'mt', 'Serve il tempo medio appena calcolato.']], tol: .03, val: () => v.la, alt: () => [[1000 / m0, 'Manca il fattore k della pompa scelta.'], [v.la / 1000, 'Questi sono i guasti in 1 ora: qui servono in 1000.']] },
    { id: 'R', nome: 'Affidabilità di una pompa', serve: 'Probabilità di arrivare alla manutenzione, in percento.', un: ['%'], sim: 'R', formule: [{ t: 'R = e^(−λ · t / 1000)', ok: 1 }, { t: 'R = e^(λ · t / 1000)', no: 'Verrebbe più di 100%: serve il segno meno.' }, { t: 'R = 1 − e^(−λ · t / 1000)', no: 'Questa è la probabilità che si guasti.' }], slot: [['λ', 'la', 'Serve il tasso di guasto.'], ['t', 'ct', 't sono le ore fra due manutenzioni.']], ass: .012, val: () => v.R, alt: () => [[1 - v.R, 'Questa è la probabilità che si guasti.']] },
    { id: 'Rs', nome: 'Affidabilità dell’impianto', serve: 'Basta che lavori una pompa.', un: ['%'], sim: 'R_s', formule: [{ t: 'R_s = 1 − (1 − R)ⁿ', ok: 1 }, { t: 'R_s = Rⁿ', no: 'Così servirebbero tutte insieme: sono in parallelo, ne basta una.' }, { t: 'R_s = n · R', no: 'Una probabilità non può superare il 100%.' }], slot: [['R', 'R', 'Serve l’affidabilità di una pompa.'], ['n', 'cn', 'n è il numero di pompe.']], ass: .012, val: () => v.Rs, alt: () => c.n > 1 ? [[v.R ** c.n, 'Così servirebbero tutte insieme.'], [1 - v.Rs, 'Questa è la probabilità di fermarsi.']] : [], poi: ['Vai a controllare le scelte', ''] }
  ].map(p => i.livello === 'libero' ? { ...p, formule: [], slot: [] } : p);
}
