// Foratura con punta elicoidale: giri, avanzamento, torsione, tempo. mm, min, N·m.
import { DATI as D } from '../missioni/foratura-dati.js';
import { fabbrica } from './kit.js';
export const SCA = Object.keys(D.scarichi), vt = (d, n) => Math.PI * d * n / 1000, coppia = (kc, f, d) => kc * f * d * d / 8000;
const LIM = { no: 3, si: 8 };
export const F = fabbrica({
  campi: () => ({ n: D.giri, f: D.avanza, sca: SCA }), durata: 6, lenti: ['lento'], quando: { brucia: .7, spezza: .3, intasa: .5, strappa: .1, striscia: .6 }, troppi: .25,
  genera: r => { const d = r.scegli([4, 5, 6, 8, 10, 12, 16]); return { d, mat: r.scegli(Object.keys(D.mat)), h: Math.round(d * r.scegli([1.5, 2, 2.5, 4, 5, 6])), nf: r.scegli([20, 40, 60, 100]), tM: 1e9 }; },
  calcola(i, c) { const m = D.mat[i.mat], V = vt(i.d, c.n), M = coppia(m.kc, c.f, i.d), t1 = (i.h + .3 * i.d) / (c.n * c.f) * (1 + D.scarichi[c.sca].piu); return { V, Vm: m.v, n0: 1000 * m.v / Math.PI / i.d, M, tau: M * 1000 / (.1 * i.d ** 3), vf: c.n * c.f, t1, t: i.nf * (t1 + .15), rap: i.h / i.d, lim: LIM[c.sca], costo: 15 + i.nf * (t1 + .15) * .7 + c.n * .002, peso: i.d * i.d * .0006 }; },
  esami: [['spezza', v => v.tau <= D.tau], ['intasa', v => v.rap <= v.lim + 1e-9], ['brucia', v => v.V <= v.Vm * 1.05], ['lento', (v, i) => v.t <= i.tM]],
  rifinisci(i, s, r) { i.tM = Math.ceil(Math.min(...s.map(x => x.v.t)) * (1.25 + r.n() * .6)); },
  guasti: { brucia: (i, b, r) => ({ ...b, n: D.giri[Math.min(6, D.giri.indexOf(b.n) + r.intero(1, 3))] }), spezza: (i, b) => ({ ...b, f: .35 }) },
  banco: [{ id: 'leva', inizio: () => null, buono: (i, c, v) => [.55, 1.35], basso: 'striscia', alto: 'strappa' }],
  limiti: { V: v => v.V }, vincoli: (i, v, c, s) => { const m = Math.ceil(Math.min(...s.map(x => x.v.V)) * 10) / 10; return [{ tipo: 'V', max: m, testo: `Punta da far durare: velocità di taglio al massimo ${String(m).replace('.', ',')} m/min.` }]; },
  riassunto: i => `${i.nf} fori Ø${i.d} profondi ${i.h} mm in ${D.mat[i.mat].nome}, in ${i.tM} minuti.`
});
export function passi(i, c) {
  const v = F.verifica(i, c), m = D.mat[i.mat];
  return [
    { id: 'n0', nome: 'Giri massimi', serve: 'Dalla velocità di taglio del materiale.', un: ['giri/min'], sim: 'n', formule: [{ t: 'n = 1000 · V_t / (π · d)', ok: 1 }, { t: 'n = V_t / (π · d)', no: 'V_t è in metri, d in millimetri: serve 1000.' }, { t: 'n = 1000 · V_t · π · d', no: 'Una punta più grossa deve girare più piano.' }], slot: [['V_t', 'vt', 'V_t è nella tabella.'], ['d', 'd', 'd è il diametro della punta.']], val: () => v.n0, alt: () => [[1000 * m.v / i.d, 'Manca π.']] },
    { id: 'vf', nome: 'Avanzamento al minuto', serve: 'Con giri e avanzamento scelti: è il ritmo della leva.', un: ['mm/min'], sim: 'v_f', formule: [{ t: 'v_f = n · f', ok: 1 }, { t: 'v_f = n / f', no: 'Più avanzamento al giro, più svelto.' }, { t: 'v_f = V_t · f', no: 'Contano i giri, non la velocità di taglio.' }], slot: [['n', 'cn', 'n sono i giri scelti.'], ['f', 'cf', 'f è l’avanzamento scelto.']], val: () => v.vf, alt: () => [] },
    { id: 'M', nome: 'Momento sulla punta', serve: 'Quanto la torce il truciolo.', un: ['N·m', 'N·mm'], sim: 'M', formule: [{ t: 'M = k_c · f · d² / 8', ok: 1 }, { t: 'M = k_c · f · d / 8', no: 'Il diametro conta due volte: area del truciolo e braccio.' }, { t: 'M = k_c · d² / (8 · f)', no: 'Truciolo più grosso, più sforzo.' }], slot: [['k_c', 'kc', 'k_c è nella tabella.'], ['f', 'cf', 'f è l’avanzamento scelto.'], ['d', 'd', 'd è il diametro della punta.']], val: () => v.M, alt: () => [] },
    { id: 'ta', nome: 'Torsione della punta', serve: `Ammessa ${D.tau} N/mm².`, un: ['N/mm²'], sim: 'τ', formule: [{ t: 'τ = M / (0,1 · d³)', ok: 1 }, { t: 'τ = M / (0,1 · d²)', no: 'Per la torsione serve il cubo.' }, { t: 'τ = M · 0,1 · d³', no: 'Tensione = momento diviso modulo.' }], slot: [['M', 'M', 'Serve il momento, in N·mm.'], ['d', 'd', 'd è il diametro della punta.']], tol: .03, val: () => v.tau, alt: () => [[v.tau / 1000, 'M va in N·mm.']], poi: ['Vai a controllare le scelte', ''] }
  ].map(p => i.livello === 'libero' ? { ...p, formule: [], slot: [] } : p);
}
