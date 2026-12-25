// Distanza di sicurezza di una barriera fotoelettrica: S = K·T + 8·(d − 14). Millimetri e secondi.
import { DATI as D } from '../missioni/sicurezza-dati.js';
import { fabbrica } from './kit.js';
export const FRE = Object.keys(D.freni), CEN = Object.keys(D.centraline), distanza = (T, d) => D.K * T + 8 * (d - 14);
export const F = fabbrica({
  campi: () => ({ freno: FRE, cen: CEN, d: D.passi }), durata: 6, lenti: ['caro', 'lontana'], quando: { lenta: .6, maglie: .6, vicina: .6 }, troppi: .5,
  genera: r => ({ Dm: r.intero(26, 48) * 10, m: r.scegli([0, 5, 10, 15]), bud: 1e9 }),
  calcola(i, c) { const t1 = (D.centraline[c.cen].ms + i.m) / 1000, t2 = D.freni[c.freno].ms / 1000, T = t1 + t2, C = 8 * (c.d - 14), KT = D.K * T; return { t1, t2, T, C, KT, S: KT + C, costo: D.freni[c.freno].eur + D.centraline[c.cen].eur + D.prezzi[c.d], peso: 18 + (40 - c.d) * .2 + D.freni[c.freno].eur * .012 }; },
  esami: [['lenta', (v, i) => v.KT <= i.Dm - 15], ['maglie', (v, i) => v.S <= i.Dm - 12], ['caro', (v, i) => v.costo <= i.bud]],
  rifinisci(i, s, r) { i.bud = Math.ceil(Math.min(...s.map(x => x.costo)) * (1.12 + r.n() * .15) / 10) * 10; },
  guasti: { lenta: () => ({ freno: 'vecchio', cen: 'lenta', d: 30 }), maglie: (i, b) => ({ ...b, d: 40 }) },
  banco: [{ id: 'posto', inizio: (i, n) => n % 2 ? 690 : 90, buono: (i, c, v) => [Math.min(v.S, i.Dm), Math.max(i.Dm, v.S)], basso: 'vicina', alto: 'lontana' }],
  limiti: { S: v => v.S }, vincoli: (i, v, c, s) => { const m = Math.ceil(Math.min(...s.map(x => x.v.S)) / 10) * 10; return [{ tipo: 'S', max: m, testo: `Serve più posto per lavorare: distanza al massimo ${m} mm.` }]; },
  riassunto: i => `Pressa con barriera a raggi: distanza massima ${i.Dm} mm, spesa massima ${i.bud} €.`
});
export function passi(i, c) {
  const v = F.verifica(i, c);
  return [
    { id: 'T', nome: 'Tempo totale di arresto', serve: 'Dal raggio interrotto alla slitta ferma.', un: ['s', 'ms'], sim: 'T', formule: [{ t: 'T = t₁ + t₂', ok: 1 }, { t: 'T = t₂', no: 'Anche la centralina ci mette del tempo.' }, { t: 'T = t₂ − t₁', no: 'I due tempi vengono uno dopo l’altro: si sommano.' }], slot: [['t₁', 't1', 't₁ è il tempo di reazione.'], ['t₂', 't2', 't₂ è il tempo di frenata.']], val: () => v.T, alt: () => [[v.t2, 'Manca il tempo della centralina.']] },
    { id: 'C', nome: 'Penetrazione fra i raggi', serve: 'Quanto entra la punta prima di essere sentita.', un: ['mm'], sim: 'C', formule: [{ t: 'C = 8 · (d − 14)', ok: 1 }, { t: 'C = 8 · d', no: 'Fino a 14 mm la barriera sente un dito: si toglie.' }, { t: 'C = d − 14', no: 'Manca il fattore 8.' }], slot: [['d', 'cd', 'd è la risoluzione scelta.']], ass: .6, val: () => v.C, alt: () => [[8 * c.d, 'Prima si toglie 14.']] },
    { id: 'S', nome: 'Distanza di sicurezza', serve: 'La mano avanza a 2000 mm/s.', un: ['mm', 'm'], sim: 'S', formule: [{ t: 'S = K · T + C', ok: 1 }, { t: 'S = K · T', no: 'Manca la penetrazione fra i raggi.' }, { t: 'S = K / T + C', no: 'Spazio = velocità per tempo.' }], slot: [['K', 'K', 'K è la velocità della mano.'], ['T', 'T', 'Serve il tempo totale, in secondi.'], ['C', 'C', 'Serve la penetrazione.']], val: () => v.S / (1), alt: () => [[v.KT, 'Manca la penetrazione.'], [D.K * v.t2 + v.C, 'Manca il tempo della centralina.']], poi: ['Vai a controllare le scelte', 'S deve stare dentro lo spazio disponibile.'] }
  ].map(p => ({ ...p, val: p.id === 'T' ? () => v.T : () => p.val() / 1000, alt: p.id === 'T' ? p.alt : () => p.alt().map(([a, t]) => [a / 1000, t]), ass: p.ass ? p.ass / 1000 : undefined })).map(p => i.livello === 'libero' ? { ...p, formule: [], slot: [] } : p);
}
