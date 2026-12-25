// Bonifica di un acciaio: durezza Brinell, resistenza, resilienza, temprabilità.
import { DATI as D } from '../missioni/metalli-dati.js';
import { fabbrica } from './kit.js';
export const ACC = Object.keys(D.acciai), BAG = Object.keys(D.bagni), brinell = d => 6000 / (Math.PI * 10 * (10 - Math.sqrt(100 - d * d))), impronta = HB => { const x = 6000 / (Math.PI * 10 * HB); return Math.sqrt(100 - (10 - x) ** 2); };
export const F = fabbrica({
  campi: () => ({ acc: ACC, bagno: BAG, T: D.rinv }), durata: 6, lenti: ['caro'], quando: { cricca: .04, cuore: .6, piega: .55, spezza: .8, lento: .5 }, troppi: .4,
  genera: r => ({ d: r.scegli([18, 20, 25, 30, 40, 50, 60, 70, 80]), Rm: r.intero(17, 26) * 50, kv: r.scegli([25, 30, 35, 40]), kg: 0, bud: 1e9, l: r.scegli([300, 400, 500]) }),
  calcola(i, c) { const a = D.acciai[c.acc], b = D.bagni[c.bagno], k = (c.T - 200) / 100, HB = a.hb - a.cala * k, m = Math.PI * i.d * i.d / 4 * i.l * 7.85e-6; return { HB, Rm: 3.3 * HB, KV: a.kv + a.sale * k, fondo: a.fondo[b.i], cr: a.cricca && !b.i, costo: m * a.eur * 3 + b.eur + 6, peso: m }; },
  esami: [['cricca', v => !v.cr], ['cuore', (v, i) => i.d <= v.fondo], ['piega', (v, i) => v.Rm >= i.Rm], ['spezza', (v, i) => v.KV >= i.kv], ['caro', (v, i) => v.costo <= i.bud]],
  rifinisci(i, s, r) { const L = [...new Set(s.map(x => x.costo))].sort((a, b) => a - b); i.bud = r.n() < .5 || L.length < 2 ? L[0] + 1 : L[1] + 1; },
  guasti: { piega: (i, b) => ({ ...b, T: 650 }), spezza: (i, b) => ({ ...b, T: 200 }) },
  banco: [{ id: 'bagno', inizio: () => null, buono: () => [25, 500], basso: 'lento' }],
  limiti: { KV: v => v.KV }, vincoli: (i, v, c, s) => { const m = Math.floor(Math.max(...s.map(x => x.v.KV))); return [{ tipo: 'KV', min: m, testo: `Lavora al gelo: resilienza almeno ${m} J.` }]; },
  riassunto: i => `Albero Ø${i.d}: R_m almeno ${i.Rm} N/mm², resilienza almeno ${i.kv} J, al massimo ${i.bud} €.`
});
export function passi(i, c) {
  const v = F.verifica(i, c), d = Math.round(impronta(v.HB) * 100) / 100, HB = brinell(d), q = D.acciai[c.acc];
  return [
    { id: 'HB', nome: 'Durezza Brinell', serve: 'Dall’impronta sul provino. Sfera D = 10 mm, carico 3000 kg.', un: ['HB'], sim: 'HB', formule: [{ t: 'HB = 6000 / (π · D · (D − √(D² − d²)))', ok: 1 }, { t: 'HB = 3000 / d²', no: 'L’impronta è una calotta, non un quadrato.' }, { t: 'HB = 6000 · d / (π · D)', no: 'Impronta più grande vuol dire materiale più tenero.' }], slot: [['d', 'dd', 'd è il diametro dell’impronta.']], tol: .03, val: () => HB, alt: () => [[HB / 2, 'Manca il 2 della formula: 2 · 3000.']] },
    { id: 'Rm', nome: 'Resistenza che ottieni', serve: 'Stima dalla durezza.', un: ['N/mm²'], sim: 'R_m', formule: [{ t: 'R_m = 3,3 · HB', ok: 1 }, { t: 'R_m = HB / 3,3', no: 'R_m è più grande di HB.' }, { t: 'R_m = 3,3 + HB', no: 'Si moltiplica.' }], slot: [['HB', 'HB', 'Serve la durezza.']], tol: .03, val: () => 3.3 * HB, alt: () => [] },
    { id: 'KV', nome: 'Resilienza che ottieni', serve: `Parte da ${q.kv} J a 200 °C e sale di ${q.sale} J ogni 100 °C.`, un: ['J'], sim: 'KV', formule: [{ t: 'KV = KV₀ + c · (T − 200) / 100', ok: 1 }, { t: 'KV = KV₀ − c · (T − 200) / 100', no: 'Il rinvenimento rende più tenace.' }, { t: 'KV = c · T / 100', no: 'Si parte dal valore a 200 °C.' }], slot: [['T', 'cT', 'T è la temperatura di rinvenimento.']], tol: .03, val: () => v.KV / 1000, alt: () => [], poi: ['Vai a controllare le scelte', ''] }
  ].map(p => i.livello === 'libero' ? { ...p, formule: [], slot: [] } : p);
}
