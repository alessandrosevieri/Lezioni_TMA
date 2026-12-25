// Tornitura di un pezzo snello: forza, freccia, potenza, tempo. N, mm, min, kW.
import { DATI as D } from '../missioni/tornitura-dati.js';
import { fabbrica } from './kit.js';
export const TIE = Object.keys(D.tieni), inerzia = d => Math.PI * d ** 4 / 64, freccia = (F, L, k, d) => F * L ** 3 / (k * D.E * inerzia(d));
export const F = fabbrica({
  campi: () => ({ a: D.passate, f: D.avanza, tie: TIE }), durata: 6, lenti: ['lento', 'sopra', 'sotto'], quando: { vibra: .5, ferma: .1 }, troppi: .3,
  genera: r => { const d = r.scegli([16, 20, 25, 30, 40, 50]); return { d, L: Math.round(d * r.scegli([2, 2.5, 4, 6, 8, 10, 13]) / 5) * 5, mat: r.scegli(Object.keys(D.mat)), P: r.scegli([1.5, 2.2, 3, 4]), so: r.scegli([1.5, 2, 3]), tM: 1e9 }; },
  calcola(i, c) { const m = D.mat[i.mat], t = D.tieni[c.tie], Fc = m.kc * c.a * c.f, y = freccia(Fc, i.L, t.k, i.d), n = 1000 * m.v / Math.PI / i.d, np = Math.ceil(i.so / c.a - 1e-9), tp = i.L / (n * c.f); return { Fc, I: inerzia(i.d), k: t.k, y, P: Fc * m.v / 60000 / D.eta, n, np, tp, t: np * (tp + .3) + t.piu, L: 2 * c.a, costo: 12 + t.eur + (np * (tp + .3) + t.piu) * 3, peso: Math.PI * i.d ** 2 / 4 * i.L * 7.85e-6 }; },
  esami: [['ferma', (v, i) => v.P <= i.P], ['vibra', v => v.y <= D.freccia], ['lento', (v, i) => v.t <= i.tM]],
  rifinisci(i, s, r) { i.tM = Math.ceil(Math.min(...s.map(x => x.v.t)) * (1.25 + r.n() * .4) * 10) / 10; },
  guasti: { vibra: (i, b, r) => b.tie === 'sbalzo' ? null : { ...b, tie: b.tie === 'lunetta' ? 'punta' : 'sbalzo', a: b.a }, ferma: (i, b) => ({ a: 3, f: .4, tie: 'lunetta' }) },
  banco: [{ id: 'nonio', inizio: (i, n, c) => 0, buono: (i, c) => [2 * c.a - .04, 2 * c.a + .02], basso: 'sopra', alto: 'sotto' }],
  limiti: { y: v => v.y }, vincoli: (i, v, c, s) => { const m = Math.ceil(Math.min(...s.map(x => x.v.y)) * 1100) / 1000; return m < .045 ? [{ tipo: 'y', max: m, testo: `Pezzo di precisione: freccia al massimo ${String(m).replace('.', ',')} mm.` }] : []; },
  riassunto: i => `Cilindro Ø${i.d} lungo ${i.L} mm in ${D.mat[i.mat].nome}: togliere ${String(i.so).replace('.', ',')} mm di raggio in ${String(i.tM).replace('.', ',')} min. Motore da ${String(i.P).replace('.', ',')} kW.`
});
export function passi(i, c) {
  const v = F.verifica(i, c), m = D.mat[i.mat];
  return [
    { id: 'F', nome: 'Forza di taglio', serve: 'Con passata e avanzamento scelti.', un: ['N', 'kN'], sim: 'F', formule: [{ t: 'F = k_c · a · f', ok: 1 }, { t: 'F = k_c / (a · f)', no: 'Truciolo più grosso, più forza.' }, { t: 'F = k_c · (a + f)', no: 'La sezione del truciolo è a per f.' }], slot: [['k_c', 'kc', 'k_c è nella tabella.'], ['a', 'ca', 'a è la profondità di passata.'], ['f', 'cf', 'f è l’avanzamento.']], val: () => v.Fc, alt: () => [] },
    { id: 'I', nome: 'Momento d’inerzia', serve: 'Della sezione del pezzo.', un: ['mm⁴'], sim: 'I', formule: [{ t: 'I = π · d⁴ / 64', ok: 1 }, { t: 'I = π · d³ / 32', no: 'Questo è il modulo di resistenza.' }, { t: 'I = π · d² / 4', no: 'Questa è l’area.' }], slot: [['d', 'd', 'd è il diametro del pezzo.']], val: () => v.I, alt: () => [[Math.PI * i.d ** 3 / 32, 'Questo è il modulo di resistenza.']] },
    { id: 'y', nome: 'Freccia del pezzo', serve: `E = 206 000 N/mm². Con il sostegno scelto k = ${v.k}. Massima 0,05 mm.`, un: ['mm'], sim: 'y', formule: [{ t: 'y = F · L³ / (k · E · I)', ok: 1 }, { t: 'y = F · L² / (k · E · I)', no: 'La lunghezza conta al cubo.' }, { t: 'y = F · L³ · I / (k · E)', no: 'Un pezzo più grosso si piega meno.' }], slot: [['F', 'F', 'Serve la forza di taglio.'], ['L', 'L', 'L è la lunghezza che sporge.'], ['k', 'k', 'k dipende dal sostegno.'], ['I', 'I', 'Serve il momento d’inerzia.']], ass: Math.max(5.1e-7, .04 * v.y / 1000), val: () => v.y / 1000, alt: () => [] },
    { id: 'P', nome: 'Potenza che serve', serve: `V_t = ${m.v} m/min, rendimento 0,8.`, un: ['kW', 'W'], sim: 'P', formule: [{ t: 'P = F · V_t / (60 000 · 0,8)', ok: 1 }, { t: 'P = F · V_t / 60 000', no: 'Manca il rendimento.' }, { t: 'P = F · V_t · 0,8 / 60 000', no: 'Con le perdite serve più potenza, non meno.' }], slot: [['F', 'F', 'Serve la forza di taglio.'], ['V_t', 'vt', 'V_t è nella tabella.']], val: () => v.P, alt: () => [[v.P * D.eta, 'Manca il rendimento.']] },
    { id: 'Ln', nome: 'Lettura del nonio', serve: 'Il nonio di questo tornio segna sul diametro.', un: ['mm'], sim: 'N', formule: [{ t: 'N = 2 · a', ok: 1 }, { t: 'N = a', no: 'a è sul raggio: il diametro cala del doppio.' }, { t: 'N = a / 2', no: 'Il diametro cala del doppio, non della metà.' }], slot: [['a', 'ca', 'a è la profondità di passata.']], val: () => 2 * c.a / 1000, alt: () => [[c.a / 1000, 'a è sul raggio: il diametro cala del doppio.']], poi: ['Vai a controllare le scelte', ''] }
  ].map(p => i.livello === 'libero' ? { ...p, formule: [], slot: [] } : p);
}
