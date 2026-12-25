// Scelta e allineamento di un giunto fra motore e macchina. N·m e mm.
import { DATI as D } from '../missioni/giunti-dati.js';
import { fabbrica, freddo } from './kit.js';
export const TAG = Object.keys(D.taglie).map(Number), TIPI = Object.keys(D.tipi), momento = (P, n) => 9550 * P / n; void freddo;
const MOT = [[1.5, 24], [2.2, 28], [3, 28], [4, 28], [5.5, 38], [7.5, 38], [11, 42], [15, 42], [18.5, 48]];
export const F = fabbrica({
  campi: () => ({ tag: TAG, tipo: TIPI }), durata: 6, lenti: ['caro'], quando: { strappa: .3, flette: .75, storto: .7 }, troppi: .5,
  genera: r => { const [P, d] = r.scegli(MOT); return { P, d, n: r.scegli([950, 1430, 1450]), car: r.intero(0, 2), ce: r.intero(0, 2), bud: 1e9 }; },
  calcola(i, c) { const t = D.taglie[c.tag], q = D.tipi[c.tipo], M = momento(i.P, i.n), v = { M, Mc: M * D.carichi[i.car].ks, Tk: t.T * q.k, amm: q.storto, ced: D.cede[i.ce], costo: t.eur + q.eur, peso: t.kg }; if (i.d > t.foro) v.perche = `Nella taglia ${c.tag} entrano alberi fino a Ø${t.foro}: il tuo è Ø${i.d}.`; return v; },
  esami: [['strappa', v => v.Tk >= v.Mc], ['flette', v => v.amm >= v.ced], ['caro', (v, i) => v.costo <= i.bud]],
  rifinisci(i, s, r) { i.bud = Math.ceil(Math.min(...s.map(x => x.costo)) * (1.25 + r.n() * .5)) + 2; },
  guasti: { strappa: (i, b) => { const t = TAG.find(t => D.taglie[t].foro >= i.d && D.taglie[t].T >= momento(i.P, i.n) * .75); return t ? { tag: t, tipo: 'morbido' } : null; }, flette: (i, b) => i.ce ? { tag: b.tag, tipo: 'rigido' } : null },
  banco: [{ id: 'linea', inizio: (i, n) => (n % 2 ? -1 : 1) * (1.1 + (i.numero % 5) * .2), buono: (i, c) => [-Math.max(.02, D.tipi[c.tipo].storto - D.cede[i.ce] * .5) * .6, Math.max(.02, D.tipi[c.tipo].storto - D.cede[i.ce] * .5) * .6], basso: 'storto', alto: 'storto' }],
  limiti: { kg: v => v.peso }, vincoli: (i, v, c, s) => { const m = Math.min(...s.map(x => x.peso)); return [{ tipo: 'peso', max: m, testo: `Avviamenti continui: giunto leggero, al massimo ${String(m).replace('.', ',')} kg.` }]; },
  riassunto: i => `Motore da ${String(i.P).replace('.', ',')} kW a ${i.n} giri/min, albero Ø${i.d}, che muove un ${D.carichi[i.car].nome}. Al massimo ${i.bud} €.`
});
export function passi(i, c) {
  const v = F.verifica(i, c), l = 2 * Math.max(.02, D.tipi[c.tipo].storto - D.cede[i.ce] * .5) * .6;
  return [
    { id: 'M', nome: 'Momento del motore', serve: 'Dalla targa.', un: ['N·m'], sim: 'M', formule: [{ t: 'M = 9550 · P / n', ok: 1 }, { t: 'M = 9550 · n / P', no: 'A pari potenza, più giri vuol dire meno momento.' }, { t: 'M = P · n / 9550', no: 'Così trovi la potenza dal momento.' }], slot: [['P', 'P', 'P è la potenza in kW.'], ['n', 'n', 'n sono i giri al minuto.']], val: () => v.M, alt: () => [[v.M / 1000, 'Con P in kW il numero è 9550.']] },
    { id: 'Mc', nome: 'Momento da reggere agli spunti', serve: 'Con il fattore di servizio della macchina.', un: ['N·m'], sim: 'M_c', formule: [{ t: 'M_c = k_s · M', ok: 1 }, { t: 'M_c = M / k_s', no: 'Gli spunti aumentano il momento.' }, { t: 'M_c = M', no: 'Agli avviamenti il momento sale.' }], slot: [['k_s', 'ks', 'k_s dipende dalla macchina.'], ['M', 'M', 'Serve il momento del motore.']], val: () => v.Mc, alt: () => [[v.M, 'Manca il fattore di servizio.']] },
    { id: 'L', nome: 'Lettura massima del comparatore', serve: `L’errore ammesso fra gli alberi è ${it(l / 2)} mm.`, un: ['mm'], sim: 'L', formule: [{ t: 'L = 2 · e', ok: 1 }, { t: 'L = e / 2', no: 'In mezzo giro l’errore si vede due volte.' }, { t: 'L = e', no: 'Il comparatore passa da un lato all’altro: segna il doppio.' }], slot: [['e', 'ea', 'e è l’errore ammesso.']], ass: .00002, val: () => +it(l / 2).replace(',', '.') * 2 / 1000, alt: () => [[l / 4000, 'Si vede il doppio, non la metà.']], poi: ['Vai a controllare la scelta', 'Il giunto deve reggere M_c.'] }
  ].map(p => i.livello === 'libero' ? { ...p, formule: [], slot: [] } : p);
}
const it = x => x.toFixed(2).replace('.', ',');
