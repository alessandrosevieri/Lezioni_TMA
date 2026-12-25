// Linguetta: forza, taglio, pressione sui fianchi. Newton e millimetri.
import { DATI as D } from '../missioni/linguette-dati.js';
import { fabbrica } from './kit.js';
export const MAT = Object.keys(D.mat), TIPI = Object.keys(D.tipi), sez = d => { const [, b, h, t1] = D.sezioni.find(s => d <= s[0]); return { b, h, t1, s: h - t1 }; };
export const F = fabbrica({
  campi: () => ({ mat: MAT, l: D.lunghe, tipo: TIPI }), durata: 6, lenti: ['caro'], quando: { trancia: .5, schiaccia: .65, balla: .7, forza: .02 }, troppi: .3,
  genera: r => { const d = r.scegli([25, 28, 32, 35, 40, 42, 45, 48, 55]); return { d, M: Math.round(d ** 3 * (.0025 + r.n() * .0065) / 5) * 5, moz: r.scegli(['ghisa', 'ghisa', 'acciaio']), Lm: r.scegli([1.2, 1.4, 1.6]) * d | 0, bud: 1e9 }; },
  calcola(i, c) { const s = sez(i.d), T = D.tipi[c.tipo], m = D.mat[c.mat], N = 2000 * i.M / i.d, l = c.tipo === 'scan' ? Math.min(c.l, i.Lm) : c.l, v = { ...s, N, tau: N / (s.b * l * T.k), ta: m.t, p: N / (l * s.s * T.k), pa: Math.min(D.mozzi[i.moz].p, c.mat === 'ottone' ? 40 : 1e9), costo: 12 + m.eur * (1 + l / 40) * (c.tipo === 'due' ? 2 : 1) + T.eur, peso: s.b * s.h * l * 7.85e-6 * (c.tipo === 'due' ? 2 : 1) }; if (c.l > i.Lm) v.perche = `Il mozzo è lungo ${i.Lm} mm: la linguetta sporgerebbe.`; return v; },
  esami: [['trancia', v => v.tau <= v.ta], ['schiaccia', v => v.p <= v.pa], ['caro', (v, i) => v.costo <= i.bud]],
  rifinisci(i, s, r) { i.bud = Math.ceil(Math.min(...s.map(x => x.costo)) * (1.1 + r.n() * .2)) + 1; },
  guasti: { trancia: (i, b) => ({ mat: 'ottone', l: b.l, tipo: 'una' }), schiaccia: (i, b, r) => ({ mat: 'C40', l: D.lunghe[Math.max(0, D.lunghe.indexOf(b.l) - r.intero(1, 3))], tipo: 'una' }) },
  banco: [{ id: 'lima', inizio: i => 18 + i.numero % 9, buono: () => [-1.5, 3], basso: 'balla', alto: 'forza' }],
  limiti: { l: (v, c) => c.l }, vincoli: (i, v, c, s) => { const m = Math.min(...s.map(x => x.cfg.l)); return [{ tipo: 'l', max: m, testo: `Mozzo nuovo più corto: linguetta lunga al massimo ${m} mm.` }]; },
  riassunto: i => `Albero Ø${i.d}, mozzo in ${D.mozzi[i.moz].nome} lungo ${i.Lm} mm, momento ${i.M} N·m. Al massimo ${i.bud} €.`
});
export function passi(i, c) {
  const v = F.verifica(i, c), k = D.tipi[c.tipo].k;
  return [
    { id: 'F', nome: 'Forza sulla linguetta', serve: 'Agisce al raggio dell’albero.', un: ['N', 'kN'], sim: 'F', formule: [{ t: 'F = 2 · M / d', ok: 1 }, { t: 'F = M / d', no: 'Il braccio è il raggio, cioè d / 2.' }, { t: 'F = M · d / 2', no: 'Forza = momento diviso braccio.' }], slot: [['M', 'M', 'M è il momento.'], ['d', 'd', 'd è il diametro dell’albero.']], val: () => v.N, alt: () => [[v.N / 2, 'Il braccio è il raggio, non il diametro.']] },
    { id: 'ta', nome: 'Tensione di taglio', serve: 'Con la linguetta scelta. k conta quante lavorano.', un: ['N/mm²'], sim: 'τ', formule: [{ t: 'τ = F / (k · b · l)', ok: 1 }, { t: 'τ = F / (k · h · l)', no: 'Il taglio avviene a filo dell’albero: la sezione è b · l.' }, { t: 'τ = F · b · l / k', no: 'Tensione = forza diviso area.' }], slot: [['F', 'F', 'Serve la forza.'], ['k', 'k', 'k dipende dal tipo di collegamento.'], ['b', 'b', 'b è la larghezza.'], ['l', 'cl', 'l è la lunghezza scelta.']], tol: .03, val: () => v.tau, alt: () => [[v.N / (k * v.h * c.l), 'La sezione tagliata è b · l.'], ...(k > 1 ? [[v.tau * k, 'Manca k.']] : [])] },
    { id: 'p', nome: 'Pressione sui fianchi', serve: 'Sulla parte che sta nel mozzo, alta s.', un: ['N/mm²'], sim: 'p', formule: [{ t: 'p = F / (k · s · l)', ok: 1 }, { t: 'p = F / (k · b · l)', no: 'Questo è il taglio: qui preme il fianco.' }, { t: 'p = F / (k · h · l)', no: 'Solo la parte che sporge dall’albero tocca il mozzo.' }], slot: [['F', 'F', 'Serve la forza.'], ['k', 'k', 'k dipende dal tipo di collegamento.'], ['s', 's', 's = h − t₁, la parte nel mozzo.'], ['l', 'cl', 'l è la lunghezza scelta.']], tol: .03, val: () => v.p, alt: () => [[v.tau, 'Questo è il taglio.'], [v.N / (k * v.h * c.l), 'Conta solo la parte nel mozzo.'], ...(k > 1 ? [[v.p * k, 'Manca k.']] : [])], poi: ['Vai a controllare le scelte', `Ammessi: τ ${v.ta}, p ${v.pa} N/mm².`] }
  ].map(p => i.livello === 'libero' ? { ...p, formule: [], slot: [] } : p);
}
