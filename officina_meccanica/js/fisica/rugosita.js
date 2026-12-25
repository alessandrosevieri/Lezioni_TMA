// Rugosità: micrometri. Il profilo ha 8 letture con media zero e R_a pari a quella della lavorazione.
import { DATI as D } from '../missioni/rugosita-dati.js';
import { fabbrica } from './kit.js'; import { dado } from './casuale.js';
export const LAV = Object.keys(D.lav), ra = c => D.lav[c.lav].ra[c.fin - 1], cent = x => x >= 1 ? 10 : 100;
export function profilo(i, c) { const R = ra(c), r = dado(i.numero * 31 + c.fin * 7 + LAV.indexOf(c.lav) * 131), k = R >= .4 ? 100 : 1000, a = [1.5, -.7, .6, -1.2, 1.1, -1.6, .8, -.5].map(x => x * (.8 + .4 * r.n())), p = a.filter(x => x > 0).reduce((s, x) => s + x, 0), n = -a.filter(x => x < 0).reduce((s, x) => s + x, 0); return a.map(x => Math.round((x > 0 ? x / p : x / n) * 4 * R * k) / k); }
export const Ra = y => y.reduce((s, x) => s + Math.abs(x), 0) / y.length, Rt = y => Math.max(...y) - Math.min(...y);
export const F = fabbrica({
  campi: () => ({ lav: LAV, fin: D.gradi }), durata: 6, lenti: ['caro', 'salta'], quando: { ruvido: .55, grippa: .6 }, troppi: .5,
  genera: r => { const uso = r.intero(0, 2), u = D.usi[uso]; return { uso, max: u.max, min: u.min, d: r.scegli([20, 25, 30, 40]), pez: r.scegli([20, 40, 60]), bud: 1e9 }; },
  calcola(i, c) { const l = D.lav[c.lav], y = profilo(i, c); return { y, Ra: ra(c), Rt: Rt(y), costo: i.pez * l.eur * l.k ** (c.fin - 1), peso: i.d * i.d * .0006 }; },
  esami: [['ruvido', (v, i) => v.Ra <= i.max + 1e-9], ['grippa', (v, i) => v.Ra >= i.min - 1e-9], ['caro', (v, i) => v.costo <= i.bud]],
  rifinisci(i, s) { const L = s.map(x => x.costo).sort((a, b) => a - b); if (L.length < 3) return false; i.bud = Math.ceil((L[1] + 1) / 10) * 10; },
  guasti: { ruvido: () => ({ lav: 'tornio', fin: 2 }), grippa: (i, b, r) => ({ lav: 'lappatura', fin: r.intero(3, 5) }) },
  banco: [{ id: 'punta', inizio: () => null, buono: () => [0, 1.2], alto: 'salta' }],
  riassunto: i => `${i.pez} pezzi Ø${i.d}: ${D.usi[i.uso].nome}. R_a da ${String(i.min).replace('.', ',')} a ${String(i.max).replace('.', ',')} µm, al massimo ${i.bud} €.`
});
export function passi(i, c) {
  const v = F.verifica(i, c), y = v.y, s = y.reduce((a, x) => a + Math.abs(x), 0);
  return [
    { id: 'l', nome: 'Lunghezza di misura', serve: 'Quanto deve scorrere la punta.', un: ['mm'], sim: 'l', formule: [{ t: 'l = 5 · λ', ok: 1 }, { t: 'l = λ', no: 'Una lunghezza sola non basta per fare la media.' }, { t: 'l = λ / 5', no: 'Servono 5 lunghezze di base.' }], slot: [['λ', 'cl', 'λ è la lunghezza di base.']], val: () => .004, alt: () => [[.0008, 'Servono 5 lunghezze di base.']] },
    { id: 'Ra', nome: 'Rugosità media', serve: 'Dalle 8 letture del profilo, senza segno.', un: ['µm'], sim: 'R_a', formule: [{ t: 'R_a = Σ|y| / n', ok: 1 }, { t: 'R_a = Σy / n', no: 'Con i segni la somma fa zero: si prendono i valori assoluti.' }, { t: 'R_a = Σ|y|', no: 'È una media: si divide per n.' }], slot: [['n', 'n', 'n sono le letture.']], tol: .03, val: () => Ra(y), alt: () => [[s, 'Dividi per il numero di letture.']] },
    { id: 'Rt', nome: 'Rugosità totale', serve: 'Dalla cresta più alta alla valle più bassa.', un: ['µm'], sim: 'R_t', formule: [{ t: 'R_t = y_max − y_min', ok: 1 }, { t: 'R_t = y_max', no: 'Manca la profondità della valle.' }, { t: 'R_t = (y_max − y_min) / 2', no: 'Si prende tutta l’altezza.' }], slot: [['y_max', 'yM', 'La cresta più alta.'], ['y_min', 'ym', 'La valle più bassa, con il segno meno.']], tol: .03, val: () => v.Rt, alt: () => [[Math.max(...y), 'Manca la valle.'], [Math.max(...y) + Math.min(...y), 'Meno per meno fa più.']], poi: ['Vai a scegliere la finitura', ''] }
  ].map(p => i.livello === 'libero' ? { ...p, formule: [], slot: [] } : p);
}
