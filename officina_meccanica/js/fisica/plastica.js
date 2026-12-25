// Boccola in plastica: gioco a caldo, pressione, temperatura. mm, °C, N/mm².
import { DATI as D } from '../missioni/plastica-dati.js';
import { fabbrica } from './kit.js'; import { dado } from './casuale.js';
export const MAT = D.ordine, calo = (s, al, dT) => 2 * s * al * 1e-6 * dT, gonfia = (s, w) => 2 * s * w / 100;
export const F = fabbrica({
  campi: () => ({ mat: MAT, g: D.giochi }), durata: 7, lenti: ['caro'], quando: { fonde: .7, spiana: .5, blocca: .65, balla: .8, scambio: .6 }, troppi: .4,
  genera: r => { const d = r.scegli([20, 25, 30, 40]); return { d, s: r.scegli([4, 5, 6, 8]), l: r.intero(2, 5) * 10, p: r.intero(3, 26) / 2, T: r.intero(5, 20) * 10, acqua: r.intero(0, 1), bud: 1e9 }; },
  calcola(i, c) { const m = D.mat[c.mat], c1 = calo(i.s, m.al, i.T - D.T0), c2 = i.acqua ? gonfia(i.s, m.w) : 0, vol = Math.PI * ((i.d / 2 + i.s) ** 2 - (i.d / 2) ** 2) * i.l / 1000; return { c1, c2, G: c.g - c1 - c2, Tm: m.T, pm: m.p, gM: .10 + i.d * .004, costo: 10 * (vol * m.ro * m.eur / 10 + 1.5), peso: vol * m.ro / 1000 }; },
  esami: [['fonde', (v, i) => i.T <= v.Tm], ['spiana', (v, i) => i.p <= v.pm], ['blocca', v => v.G >= D.minimo - 1e-9], ['balla', v => v.G <= v.gM], ['caro', (v, i) => v.costo <= i.bud]],
  rifinisci(i, s, r) { const L = [...new Set(s.map(x => x.costo))].sort((a, b) => a - b); i.bud = L[Math.min(L.length - 1, r.intero(0, 1))] + 2; },
  guasti: { blocca: (i, b, r) => ({ ...b, g: r.scegli([.05, .1]) }), spiana: (i, b) => i.p > 3 && i.T <= 250 ? { mat: 'PTFE', g: b.g } : null },
  banco: [{ id: 'barre', inizio: () => null, buono: () => [0, 0], alto: 'scambio' }],
  vincoli: (i, v, c, s) => { const m = Math.min(...s.map(x => x.v.G)); return [{ tipo: 'G', max: Math.ceil(m * 1000) / 1000, testo: `Montaggio preciso: a caldo al massimo ${String(Math.ceil(m * 1000) / 1000).replace('.', ',')} mm di gioco.` }]; }, limiti: { G: v => v.G },
  riassunto: i => `Boccola per perno Ø${i.d}, parete ${i.s} mm. Lavora a ${i.T} °C${i.acqua ? ', in acqua' : ''}, pressione ${String(i.p).replace('.', ',')} N/mm². Al massimo ${i.bud} € per 10 pezzi.`
});
// I quattro campioni al banco: massa e volume, in ordine mescolato
export function campioni(i) { const r = dado(i.numero * 613 + 11), L = [0, 1, 2, 3]; for (let k = 3; k > 0; k--) { const j = r.intero(0, k);[L[k], L[j]] = [L[j], L[k]]; } return L.map(a => { const V = r.intero(3, 9) * 5, ro = D.mat[MAT[a]].ro; return { a, V, m: Math.round(V * ro * 10) / 10 }; }); }
export function passi(i, c) {
  const v = F.verifica(i, c), m = D.mat[c.mat];
  return [
    { id: 'dT', nome: 'Salto di temperatura', serve: 'Si monta a 20 °C.', un: ['K'], sim: 'ΔT', formule: [{ t: 'ΔT = T − 20', ok: 1 }, { t: 'ΔT = T + 20', no: 'Conta la differenza.' }, { t: 'ΔT = T', no: 'Il pezzo parte già da 20 °C.' }], slot: [['T', 'T', 'T è la temperatura di lavoro.']], val: () => i.T - 20, alt: () => [[i.T, 'Togli la temperatura di montaggio.']] },
    { id: 'c1', nome: 'Gioco perso per il calore', serve: 'Le due pareti crescono verso il perno.', un: ['mm'], sim: 'c_1', formule: [{ t: 'c_1 = 2 · s · α · ΔT', ok: 1 }, { t: 'c_1 = s · α · ΔT', no: 'Le pareti sono due, una per lato.' }, { t: 'c_1 = 2 · s · α / ΔT', no: 'Più caldo, più dilatazione.' }], slot: [['s', 's', 's è lo spessore della parete.'], ['α', 'al', 'α è nella scheda, per 10⁻⁶.'], ['ΔT', 'dT', 'Serve il salto di temperatura.']], tol: .04, val: () => v.c1 / 1000, alt: () => [[v.c1 / 2000, 'Le pareti sono due.']] },
    { id: 'c2', nome: 'Gioco perso per l’acqua', serve: i.acqua ? 'La boccola lavora in acqua.' : 'La boccola lavora all’asciutto: w vale zero.', un: ['mm'], sim: 'c_2', formule: [{ t: 'c_2 = 2 · s · w / 100', ok: 1 }, { t: 'c_2 = 2 · s · w', no: 'w è una percentuale.' }, { t: 'c_2 = s / w', no: 'Più rigonfiamento, meno gioco.' }], slot: [['s', 's', 's è lo spessore della parete.'], ['w', 'w', 'w è il rigonfiamento nel tuo ambiente.']], ass: .000003, val: () => v.c2 / 1000, alt: () => v.c2 ? [[v.c2 / 10, 'w è una percentuale.']] : [] },
    { id: 'G', nome: 'Gioco che resta a caldo', serve: 'Deve restare almeno 0,03 mm. Se è negativo, stringe.', un: ['mm'], sim: 'G', formule: [{ t: 'G = G₀ − c_1 − c_2', ok: 1 }, { t: 'G = G₀ + c_1 + c_2', no: 'La plastica cresce verso il perno: il gioco cala.' }, { t: 'G = c_1 + c_2', no: 'Questo è il gioco perso.' }], slot: [['G₀', 'cg', 'G₀ è il gioco di montaggio.'], ['c_1', 'c1', 'Serve il gioco perso per il calore.'], ['c_2', 'c2', 'Serve il gioco perso per l’acqua.']], ass: .000006, val: () => v.G / 1000, alt: () => [], poi: ['Vai a controllare le scelte', ''] }
  ].map(p => i.livello === 'libero' ? { ...p, formule: [], slot: [] } : p); void m;
}
