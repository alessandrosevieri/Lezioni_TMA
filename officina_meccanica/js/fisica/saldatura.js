// Cordone d'angolo: gola, corrente, velocità. N, mm, A.
import { DATI as D } from '../missioni/saldatura-dati.js';
import { fabbrica } from './kit.js';
export const ELE = Object.keys(D.elettrodi).map(Number).sort((a, b) => a - b), LATI = Object.keys(D.lati), golaMin = (F, l, k) => F / (D.tam * k * l);
export const F = fabbrica({
  campi: () => ({ a: D.gole, lati: LATI, el: ELE, I: D.correnti }), durata: 6, lenti: ['caro'], quando: { strappa: .7, fora: .15, incolla: .3, scava: .5, buca: .2, magro: .6 }, troppi: .2,
  genera: r => ({ s: r.scegli([5, 6, 8, 10, 12]), l: r.intero(8, 20) * 10, F: r.intero(20, 180) * 1000, bud: 1e9 }),
  calcola(i, c) { const k = D.lati[c.lati].k, [I1, I2] = D.elettrodi[c.el], pas = Math.max(1, Math.ceil(c.a * c.a / (c.el * c.el * .9))); return { k, am: golaMin(i.F, i.l, k), aM: .7 * i.s, tau: i.F / (c.a * k * i.l), I1, I2, I0: 50 * (c.el - 1), pas, costo: k * i.l / 100 * (3 + c.a * c.a * .55 + pas * 1.6), peso: k * i.l * c.a * c.a * 7.85e-6 }; },
  esami: [['fora', (v, i, c) => c.a <= v.aM + 1e-9 && c.el <= i.s * .7], ['incolla', (v, i, c) => c.I >= v.I1], ['scava', (v, i, c) => c.I <= v.I2], ['strappa', (v, i, c) => c.a >= v.am - 1e-9], ['caro', (v, i) => v.costo <= i.bud]],
  rifinisci(i, s, r) { i.bud = Math.ceil(Math.min(...s.map(x => x.costo)) * (1.15 + r.n() * .25)) + 1; },
  guasti: { strappa: (i, b) => b.a > 3 ? { ...b, a: 3, lati: 'uno' } : null, incolla: (i, b, r) => { const k = ELE.indexOf(b.el); return k > 0 ? { ...b, I: D.correnti[k - 1] } : null; } },
  banco: [{ id: 'torcia', inizio: () => null, buono: () => [130, 230], basso: 'buca', alto: 'magro' }],
  vincoli: (i, v, c, s) => { const m = Math.min(...s.map(x => x.v.pas)); return [{ tipo: 'pas', max: m, testo: `Poco tempo: al massimo ${m} ${m > 1 ? 'passate' : 'passata'} per cordone.` }]; }, limiti: { pas: v => v.pas },
  riassunto: i => `Staffa da ${i.s} mm saldata per ${i.l} mm, forza ${i.F / 1000} kN. Al massimo ${i.bud} €.`
});
export function passi(i, c) {
  const v = F.verifica(i, c);
  return [
    { id: 'am', nome: 'Gola che serve', serve: 'La forza si divide sull’area dei cordoni. Tensione ammessa 100 N/mm².', un: ['mm'], sim: 'a', formule: [{ t: 'a = F / (τ_am · k · l)', ok: 1 }, { t: 'a = F · k / (τ_am · l)', no: 'Con due cordoni serve meno gola.' }, { t: 'a = F / (τ_am · l²)', no: 'L’area è gola per lunghezza.' }], slot: [['F', 'F', 'F è la forza sulla staffa.'], ['k', 'k', 'k è il numero di cordoni.'], ['l', 'l', 'l è la lunghezza del cordone.']], tol: .03, val: () => v.am / 1000, alt: () => v.k > 1 ? [[v.am / 1000 * 2, 'I cordoni sono due.']] : [] },
    { id: 'aM', nome: 'Gola massima', serve: 'Per non forare la lamiera.', un: ['mm'], sim: 'a_max', formule: [{ t: 'a_max = 0,7 · s', ok: 1 }, { t: 'a_max = s', no: 'Così entra troppo calore.' }, { t: 'a_max = s / 0,7', no: 'La gola è minore dello spessore.' }], slot: [['s', 's', 's è lo spessore più sottile.']], val: () => v.aM / 1000, alt: () => [[i.s / 1000, 'Manca lo 0,7.']] },
    { id: 'I0', nome: 'Corrente per l’elettrodo', serve: 'Regola pratica, con d in mm.', un: ['A'], sim: 'I', formule: [{ t: 'I = 50 · (d − 1)', ok: 1 }, { t: 'I = 50 · d', no: 'Verrebbe troppa: si toglie 1.' }, { t: 'I = 50 / d', no: 'Un elettrodo più grosso vuole più corrente.' }], slot: [['d', 'cd', 'd è il diametro dell’elettrodo.']], val: () => v.I0, alt: () => [[50 * c.el, 'Prima si toglie 1.']], poi: ['Vai a controllare le scelte', `La scatola dice da ${v.I1} a ${v.I2} A.`] }
  ].map(p => i.livello === 'libero' ? { ...p, formule: [], slot: [] } : p);
}
