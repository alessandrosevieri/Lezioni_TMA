// Flangia bullonata che trasmette un momento per attrito. Newton, millimetri.
import { DATI as D } from '../missioni/viti-dati.js';
import { fabbrica } from './kit.js';
export const DIA = Object.keys(D.viti).map(Number), CLA = Object.keys(D.classi), BLO = Object.keys(D.blocco), serra = (d, F) => D.k * d / 1000 * F;
export const F = fabbrica({
  campi: () => ({ d: DIA, cl: CLA, z: D.numero, blo: BLO }), durata: 7, lenti: ['caro'], quando: { scivola: .35, svita: .7, lenta: .35, strappa: .03 }, troppi: .3,
  genera: r => { const R = r.intero(9, 16) * 5; return { R, M: r.intero(6, 40) * 25, vi: r.intero(0, 2), bud: 1e9 }; },
  calcola(i, c) { const A = D.viti[c.d], Rs = D.classi[c.cl], Fn = D.residuo * i.M * 1000 / (D.mu * c.z * i.R), F0 = D.tiro * Rs * A, passo = 2 * Math.PI * i.R / c.z, v = { A, Rs, Fn, F0, Ms: serra(c.d, F0), Mn: serra(c.d, Fn), Mv: serra(c.d, Rs * A), costo: c.z * ((c.d / 8) ** 2 * .45 * D.prezzo[c.cl] + D.blocco[c.blo].eur) * 4, peso: c.z * (c.d / 10) ** 3 * .07 }; if (passo < 2.6 * c.d) v.perche = `${c.z} bulloni M${c.d} sono troppo vicini: la chiave non entra.`; return v; },
  esami: [['scivola', v => v.F0 >= v.Fn], ['svita', (v, i, c) => D.blocco[c.blo].tiene >= i.vi], ['caro', (v, i) => v.costo <= i.bud]],
  rifinisci(i, s, r) { i.bud = Math.ceil(Math.min(...s.map(x => x.costo)) * (1.2 + r.n() * .2)) + 1; },
  guasti: { scivola: (i, b, r) => ({ ...b, cl: '4.6', d: DIA[Math.max(0, DIA.indexOf(b.d) - r.intero(0, 1))] }), svita: (i, b) => i.vi ? { ...b, blo: 'niente' } : null },
  banco: [{ id: 'chiave', inizio: (i, n, c, v) => v.Mn * .15, buono: (i, c, v) => [v.Mn > v.Ms ? .86 * v.Ms : Math.max(v.Mn, .86 * v.Ms), 1.12 * v.Ms], basso: 'lenta', alto: 'strappa' }],
  vincoli: (i, v, c, s) => { const m = Math.min(...s.map(x => x.peso)); return [{ tipo: 'peso', max: Math.ceil(m * 1000) / 1000, testo: `Macchina leggera: bulloni al massimo ${Math.ceil(m * 1000)} g in tutto.` }]; },
  riassunto: i => `Flangia che trasmette ${i.M} N·m, bulloni a ${i.R} mm dal centro, macchina ${D.vibra[i.vi]}. Al massimo ${i.bud} €.`
});
export function passi(i, c) {
  const v = F.verifica(i, c);
  return [
    { id: 'Fn', nome: 'Forza che serve in ogni bullone', serve: 'Perché l’attrito porti il momento, con margine 1,3.', un: ['N', 'kN'], sim: 'F', formule: [{ t: 'F = 1,3 · M / (μ · z · R)', ok: 1 }, { t: 'F = 1,3 · M / (z · R)', no: 'I bulloni premono: la forza che trascina è l’attrito. Manca μ.' }, { t: 'F = 1,3 · M · μ / (z · R)', no: 'Meno attrito, più forza: μ va sotto.' }], slot: [['M', 'M', 'M è il momento da trasmettere.'], ['μ', 'mu', 'μ è l’attrito fra le flange.'], ['z', 'cz', 'z è il numero di bulloni.'], ['R', 'R', 'R è la distanza dal centro.']], val: () => v.Fn, alt: () => [[v.Fn / 1.3, 'Manca il margine 1,3.'], [v.Fn * D.mu, 'Manca l’attrito.']] },
    { id: 'Rs', nome: 'Snervamento della vite', serve: `Dalla classe ${c.cl}, scritta sulla testa.`, un: ['N/mm²'], sim: 'R_s', formule: [{ t: 'R_s = primo · secondo · 10', ok: 1 }, { t: 'R_s = primo · 100', no: 'Questo è il carico di rottura R_m.' }, { t: 'R_s = primo + secondo', no: 'I due numeri si moltiplicano.' }], slot: [], val: () => v.Rs, alt: () => [[+c.cl.split('.')[0] * 100, 'Questo è il carico di rottura.']] },
    { id: 'F0', nome: 'Forza che una vite può dare', serve: 'Si usa il 70% dello snervamento.', un: ['N', 'kN'], sim: 'F_0', formule: [{ t: 'F_0 = 0,7 · R_s · A_r', ok: 1 }, { t: 'F_0 = R_s · A_r', no: 'Così la vite è al limite: si usa il 70%.' }, { t: 'F_0 = 0,7 · R_s / A_r', no: 'Forza = tensione per area.' }], slot: [['R_s', 'Rs', 'Serve lo snervamento.'], ['A_r', 'cA', 'A_r è l’area resistente della vite.']], val: () => v.F0, alt: () => [[v.F0 / .7, 'Manca lo 0,7.']] },
    { id: 'Ms', nome: 'Momento di serraggio', serve: 'Da leggere sulla chiave.', un: ['N·m', 'N·mm'], sim: 'M_s', formule: [{ t: 'M_s = 0,2 · d · F_0', ok: 1 }, { t: 'M_s = d · F_0', no: 'Il filetto è un piano inclinato: basta circa un quinto.' }, { t: 'M_s = 0,2 · F_0 / d', no: 'Momento = forza per braccio.' }], slot: [['d', 'cd', 'd è il diametro della vite.'], ['F_0', 'F0', 'Serve la forza che la vite può dare.']], val: () => v.Ms, alt: () => [[v.Mn, 'Questo è il minimo: usa la forza che la vite può dare.']], poi: ['Vai a controllare le scelte', 'F₀ deve superare F.'] }
  ].map(p => i.livello === 'libero' ? { ...p, formule: [], slot: [] } : p);
}
