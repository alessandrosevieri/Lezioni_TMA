// Rumore di un reparto: decibel, esposizione su 8 ore, livello all'orecchio.
import { DATI as D } from '../missioni/rumore-dati.js';
import { fabbrica } from './kit.js';
export const PAN = Object.keys(D.pannelli), DPI = Object.keys(D.dpi), somma = (...l) => 10 * Math.log10(l.reduce((s, x) => s + 10 ** (x / 10), 0)), turno = (L, T) => L + 10 * Math.log10(T / 8);
export const F = fabbrica({
  campi: () => ({ pan: PAN, T: D.ore, dpi: DPI }), durata: 6, lenti: ['forte', 'orecchio', 'caro', 'starato'], quando: { isolato: .6 }, troppi: .4,
  genera: r => ({ L1: r.intero(93, 101), L2: r.intero(80, 88), bud: 1e9, tar: r.scegli([-1, 1]) * r.intero(15, 32) / 10 }),
  calcola(i, c) { const p = D.pannelli[c.pan], q = D.dpi[c.dpi], La = i.L1 - p.r, L = somma(La, i.L2), Lx = turno(L, c.T); return { La, L, Lx, Lo: L - q.r, costo: p.eur + q.eur + D.turno * 40 * (8 / c.T - 1), peso: p.kg + 1 }; },
  esami: [['forte', v => v.Lx <= D.azione + .05], ['orecchio', v => v.Lo <= D.orecchio[1] + .05], ['isolato', v => v.Lo >= D.orecchio[0] - .05], ['caro', (v, i) => v.costo <= i.bud]],
  rifinisci(i, s, r) { i.bud = Math.ceil(Math.min(...s.map(x => x.costo)) * (1.1 + r.n() * .3) / 10) * 10 + 20; },
  guasti: { forte: () => ({ pan: 'niente', T: 8, dpi: 'cuffia' }), isolato: (i, b) => ({ ...b, dpi: 'doppia' }) },
  banco: [{ id: 'taratura', inizio: (i, n) => 94 + (n % 2 ? -1 : 1) * i.tar, buono: () => [93.75, 94.25], basso: 'starato', alto: 'starato' }],
  limiti: { Lx: v => v.Lx }, vincoli: (i, v, c, s) => { const m = Math.ceil(Math.min(...s.map(x => x.v.Lx))); return [{ tipo: 'Lx', max: Math.max(80, m), testo: `L’azienda vuole di più: esposizione al massimo ${Math.max(80, m)} dB(A).` }]; },
  riassunto: i => `Reparto con due macchine da ${i.L1} e ${i.L2} dB(A). Spesa massima ${i.bud} €.`
});
export function passi(i, c) {
  const v = F.verifica(i, c);
  return [
    { id: 'La', nome: 'Pressa dietro la protezione', serve: 'Il pannello toglie decibel solo alla pressa.', un: ['dB'], sim: 'L_p', formule: [{ t: 'L_p = L₁ − R', ok: 1 }, { t: 'L_p = L₁ + R', no: 'Il pannello riduce.' }, { t: 'L_p = L₁ / R', no: 'La riduzione in decibel si sottrae.' }], slot: [['L₁', 'L1', 'L₁ è il rumore della pressa.'], ['R', 'cR', 'R è la riduzione del pannello.']], ass: .06, val: () => v.La, alt: () => [] },
    { id: 'L', nome: 'Rumore delle due macchine insieme', serve: 'Somma le energie, non i decibel.', un: ['dB'], sim: 'L', formule: [{ t: 'L = 10 · log(10^(L_p/10) + 10^(L₂/10))', ok: 1 }, { t: 'L = L_p + L₂', no: 'I decibel non si sommano così.' }, { t: 'L = (L_p + L₂) / 2', no: 'Due rumori insieme fanno più di ognuno dei due.' }], slot: [['L_p', 'La', 'Serve la pressa con il pannello.'], ['L₂', 'L2', 'L₂ è il rumore del compressore.']], ass: .25, val: () => v.L, alt: () => [[v.La + i.L2, 'I decibel non si sommano così.'], [Math.max(v.La, i.L2) + 3, 'Più 3 vale solo se i due rumori sono uguali.']] },
    { id: 'Lx', nome: 'Esposizione del turno', serve: 'Riportata a 8 ore.', un: ['dB'], sim: 'L_EX', formule: [{ t: 'L_EX = L + 10 · log(T / 8)', ok: 1 }, { t: 'L_EX = L · T / 8', no: 'Le ore entrano con il logaritmo.' }, { t: 'L_EX = L + 10 · log(8 / T)', no: 'Meno ore, meno esposizione.' }], slot: [['L', 'L', 'Serve il rumore delle due macchine.'], ['T', 'cT', 'T sono le ore nel reparto.']], ass: .25, val: () => v.Lx, alt: () => c.T < 8 ? [[v.L - 10 * Math.log10(c.T / 8), 'Con meno ore l’esposizione cala.']] : [] },
    { id: 'Lo', nome: 'Rumore all’orecchio', serve: 'Mentre lavora, con la protezione indossata.', un: ['dB'], sim: 'L_o', formule: [{ t: 'L_o = L − r', ok: 1 }, { t: 'L_o = L_EX − r − 8', no: 'Serve il rumore del momento, meno la riduzione.' }, { t: 'L_o = r', no: 'r è solo quanto toglie la protezione.' }], slot: [['L', 'L', 'Serve il rumore delle due macchine.'], ['r', 'r', 'r è sull’etichetta della protezione.']], ass: .25, val: () => v.Lo, alt: () => [], poi: ['Vai a controllare le scelte', 'Deve stare fra 65 e 80.'] }
  ].map(p => i.livello === 'libero' ? { ...p, formule: [], slot: [] } : p);
}
