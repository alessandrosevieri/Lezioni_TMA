// Mensola con tirante: equilibrio rispetto alla cerniera. N, m.
import { DATI as D } from '../missioni/forze-dati.js';
import { fabbrica } from './kit.js';
export const TAS = Object.keys(D.tasselli), tiro = (P, L, c, h) => P * L / (c * Math.sin(Math.atan2(h, c)));
export const F = fabbrica({
  campi: () => ({ h: D.alte, q: D.dove, d: D.tiranti, tas: TAS }), durata: 6, lenti: ['caro'], quando: { strappa: .6, sfila: .65, storta: .4 }, troppi: .25,
  genera: r => ({ m: r.intero(4, 40) * 10, L: r.intero(8, 16) / 10, hM: r.scegli([.6, .8, 1]), bud: 1e9 }),
  calcola(i, k) { const P = i.m * D.g, c = i.L * k.q, a = Math.atan2(k.h, c), T = tiro(P, i.L, c, k.h), To = T * Math.cos(a), A = Math.PI * k.d ** 2 / 4, l = Math.hypot(k.h, c), v = { P, c, a, al: a * 180 / Math.PI, T, To, Tv: T * Math.sin(a), Rv: P - T * Math.sin(a), A, sig: T / A, Nt: D.tasselli[k.tas].N, costo: 6 + D.tasselli[k.tas].eur + l * k.d * k.d * .11, peso: l * A * .00785 }; if (k.h > i.hM) v.perche = `Il muro buono arriva a ${Math.round(i.hM * 100)} cm sopra il braccio: più su non tiene.`; return v; },
  esami: [['strappa', v => v.sig <= D.sam], ['sfila', v => v.To <= v.Nt], ['caro', (v, i) => v.costo <= i.bud]],
  rifinisci(i, s, r) { i.bud = Math.ceil(Math.min(...s.map(x => x.costo)) * (1.15 + r.n() * .3)) + 1; },
  guasti: { strappa: (i, b) => ({ ...b, d: 6, h: .3 }), sfila: (i, b) => ({ h: .3, q: b.q, d: 16, tas: 'nylon' }) },
  banco: [{ id: 'bolla', inizio: (i, n) => (n % 2 ? -1 : 1) * (3 + i.numero % 3), buono: () => [-.4, .4], basso: 'storta', alto: 'storta' }],
  limiti: { h: (v, c) => c.h }, vincoli: (i, v, c, s) => { const m = Math.min(...s.map(x => x.cfg.h)); return [{ tipo: 'h', max: m, testo: `C’è un tubo sul muro: attacco al massimo a ${Math.round(m * 100)} cm.` }]; },
  riassunto: i => `Mensola lunga ${String(i.L).replace('.', ',')} m con ${i.m} kg in punta. Muro buono fino a ${Math.round(i.hM * 100)} cm sopra il braccio. Al massimo ${i.bud} €.`
});
export function passi(i, k) {
  const v = F.verifica(i, k), R = Math.PI / 180;
  return [
    { id: 'P', nome: 'Peso del carico', serve: 'Forza appesa in punta.', un: ['N', 'kN'], sim: 'P', formule: [{ t: 'P = m · g', ok: 1 }, { t: 'P = m / g', no: 'Il peso è massa per gravità.' }, { t: 'P = m', no: 'I chili sono una massa, non una forza.' }], slot: [['m', 'm', 'm è la massa appesa.']], val: () => v.P, alt: () => [[i.m, 'Manca g.']] },
    { id: 'al', nome: 'Angolo del tirante', serve: 'Rispetto al braccio.', un: ['°'], sim: 'α', formule: [{ t: 'α = arctan(h / c)', ok: 1 }, { t: 'α = arctan(c / h)', no: 'Questo è l’angolo con il muro.' }, { t: 'α = arcsen(h / c)', no: 'c non è il tirante, è il braccio: serve la tangente.' }], slot: [['h', 'ch', 'h è l’altezza dell’attacco.'], ['c', 'cc', 'c è la distanza dell’attacco dal muro.']], val: () => v.al, alt: () => [[90 - v.al, 'Questo è l’angolo con il muro.']] },
    { id: 'T', nome: 'Forza nel tirante', serve: 'Momenti rispetto alla cerniera.', un: ['N', 'kN'], sim: 'T', formule: [{ t: 'T = P · L / (c · sen α)', ok: 1 }, { t: 'T = P · L / c', no: 'Solo la parte verticale del tirante fa momento: serve il seno.' }, { t: 'T = P / sen α', no: 'Il peso è più lontano dell’attacco: contano i bracci.' }], slot: [['P', 'P', 'Serve il peso.'], ['L', 'L', 'L è la lunghezza del braccio.'], ['c', 'cc', 'c è la distanza dell’attacco dal muro.'], ['α', 'al', 'Serve l’angolo.']], val: () => v.T, alt: () => [[v.T * Math.sin(v.a), 'Manca il seno.'], [v.P * i.L / v.c / Math.cos(v.a), 'Hai usato il coseno: la parte verticale vuole il seno.']] },
    { id: 'To', nome: 'Tiro sul tassello', serve: 'La parte orizzontale vuole sfilarlo dal muro.', un: ['N', 'kN'], sim: 'T_o', formule: [{ t: 'T_o = T · cos α', ok: 1 }, { t: 'T_o = T · sen α', no: 'Questa è la parte verticale.' }, { t: 'T_o = T / cos α', no: 'Una parte è più piccola del tutto.' }], slot: [['T', 'T', 'Serve la forza nel tirante.'], ['α', 'al', 'Serve l’angolo.']], val: () => v.To, alt: () => [[v.Tv, 'Questa è la parte verticale.']] },
    { id: 'sg', nome: 'Tensione nel tirante', serve: 'Ammessa 90 N/mm².', un: ['N/mm²'], sim: 'σ', formule: [{ t: 'σ = T / (π · d² / 4)', ok: 1 }, { t: 'σ = T / (π · d)', no: 'Serve l’area della sezione.' }, { t: 'σ = P / (π · d² / 4)', no: 'Nel tirante c’è T, non il peso.' }], slot: [['T', 'T', 'Serve la forza nel tirante.'], ['d', 'cd', 'd è il diametro del tirante.']], tol: .03, val: () => v.sig, alt: () => [[v.P / v.A, 'Nel tirante c’è T, non il peso.']], poi: ['Vai a controllare le scelte', ''] }
  ].map(p => i.livello === 'libero' ? { ...p, formule: [], slot: [] } : p); void R;
}
