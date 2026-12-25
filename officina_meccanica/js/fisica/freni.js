// Freno a disco a molle per un argano. N, m, N/mm².
import { DATI as D } from '../missioni/freni-dati.js';
import { fabbrica } from './kit.js';
export const MAT = Object.keys(D.mat), frenante = (mu, F, Rm, n) => mu * F * Rm * n;
export const F = fabbrica({
  campi: () => ({ mat: MAT, mol: D.molle, n: D.facce }), durata: 6, lenti: ['caro'], quando: { slitta: .5, brucia: .7, brusco: .5, striscia: .75, inceppa: .05 }, troppi: .4,
  genera: r => ({ m: r.intero(4, 30) * 10, R: r.scegli([.06, .08, .1, .12]), Rm: r.scegli([50, 60, 70, 80, 90]), b: r.scegli([14, 18, 22, 26]), bud: 1e9 }),
  calcola(i, c) { const q = D.mat[c.mat], Mc = i.m * D.g * i.R, A = 2 * Math.PI * i.Rm * i.b, Mf = frenante(q.mu, c.mol, i.Rm / 1000, c.n); return { Mc, Mn: Mc * D.sicurezza, Mf, A, p: c.mol / A, pa: q.p, mu: q.mu, costo: q.eur * (c.n / 2) + 20 + c.mol * .02, peso: .8 + c.n * .25 + c.mol * .0008 }; },
  esami: [['slitta', v => v.Mf >= v.Mn], ['brucia', v => v.p <= v.pa], ['brusco', v => v.Mf <= v.Mc * D.brusco], ['caro', (v, i) => v.costo <= i.bud]],
  rifinisci(i, s, r) { i.bud = Math.ceil(Math.min(...s.map(x => x.costo)) * (1.25 + r.n() * .3)); },
  guasti: { slitta: (i, b) => ({ ...b, mat: 'ghisa', mol: D.molle[Math.max(0, D.molle.indexOf(b.mol) - 1)] }), brucia: (i, b, r) => ({ mat: 'organico', mol: r.scegli([1000, 1600, 2500]), n: 2 }) },
  banco: [{ id: 'aria', inizio: (i, n) => n % 2 ? .08 : .8, buono: () => [.2, .4], basso: 'striscia', alto: 'inceppa' }],
  vincoli: (i, v, c, s) => { const m = Math.ceil(Math.min(...s.map(x => x.peso)) * 10) / 10; return [{ tipo: 'peso', max: m, testo: `Argano sospeso: freno al massimo ${String(m).replace('.', ',')} kg.` }]; },
  riassunto: i => `Argano con ${i.m} kg appesi, tamburo di raggio ${i.R * 1000} mm. Freno al massimo ${i.bud} €.`
});
export function passi(i, c) {
  const v = F.verifica(i, c), q = D.mat[c.mat];
  return [
    { id: 'Mc', nome: 'Momento del carico', serve: 'Quello che vuole far scendere il peso.', un: ['N·m', 'N·mm'], sim: 'M_c', formule: [{ t: 'M_c = m · g · R', ok: 1 }, { t: 'M_c = m · R', no: 'La massa non è una forza: manca g.' }, { t: 'M_c = m · g / R', no: 'Momento = forza per braccio.' }], slot: [['m', 'm', 'm è la massa appesa.'], ['R', 'R', 'R è il raggio del tamburo.']], val: () => v.Mc, alt: () => [[i.m * i.R, 'Manca g.']] },
    { id: 'Mn', nome: 'Momento che il freno deve dare', serve: 'Con margine 1,5.', un: ['N·m', 'N·mm'], sim: 'M_n', formule: [{ t: 'M_n = 1,5 · M_c', ok: 1 }, { t: 'M_n = M_c', no: 'Così il carico resta in bilico.' }, { t: 'M_n = M_c / 1,5', no: 'Il margine aumenta il momento.' }], slot: [['M_c', 'Mc', 'Serve il momento del carico.']], val: () => v.Mn, alt: () => [[v.Mc, 'Manca il margine.']] },
    { id: 'Mf', nome: 'Momento frenante', serve: 'Con le scelte fatte.', un: ['N·m', 'N·mm'], sim: 'M_f', formule: [{ t: 'M_f = μ · F · R_m · n', ok: 1 }, { t: 'M_f = F · R_m · n', no: 'Le molle premono: chi frena è l’attrito. Manca μ.' }, { t: 'M_f = μ · F · n / R_m', no: 'Momento = forza per braccio.' }], slot: [['μ', 'mu', 'μ dipende dal materiale.'], ['F', 'cF', 'F è la spinta delle molle.'], ['R_m', 'Rm', 'R_m è il raggio medio.'], ['n', 'cn', 'n sono le facce che strisciano.']], val: () => v.Mf, alt: () => [[v.Mf / c.n, 'Le facce sono più di una.'], [v.Mf / q.mu, 'Manca μ.']] },
    { id: 'p', nome: 'Pressione sulla guarnizione', serve: `L’area di una faccia è ${Math.round(v.A)} mm².`, un: ['N/mm²'], sim: 'p', formule: [{ t: 'p = F / A', ok: 1 }, { t: 'p = F · A', no: 'La pressione è forza su area.' }, { t: 'p = μ · F / A', no: 'Preme la spinta, non l’attrito.' }], slot: [['F', 'cF', 'F è la spinta delle molle.']], tol: .03, val: () => v.p, alt: () => [[v.p * q.mu, 'Preme la spinta intera.']], poi: ['Vai a controllare le scelte', `Il materiale regge ${String(q.p).replace('.', ',')} N/mm².`] }
  ].map(p => i.livello === 'libero' ? { ...p, formule: [], slot: [] } : p);
}
