// Carrello che trasporta un carico: moto, frenata, inerzia. m, s, kg, N.
import { DATI as D } from '../missioni/moto-dati.js';
import { fabbrica } from './kit.js';
export const PIA = Object.keys(D.piani), frenata = (v, s) => v * v / 2 / s;
export const F = fabbrica({
  campi: () => ({ v: D.velocita, s: D.spazi, pia: PIA }), durata: 6, lenti: ['tardi', 'caro'], quando: { scivola: .86, urta: .92, lungo: .92, scatto: .86 }, troppi: .3,
  genera: r => ({ mc: r.intero(6, 20) * 10, m: r.intero(4, 40) * 10, L: r.intero(6, 30), sM: r.scegli([.5, .7, .9, 1.2, 1.8, 2.6]), tM: 1e9, bud: 1e9 }),
  calcola(i, c) { const M = i.m + i.mc, a = frenata(c.v, c.s), p = D.piani[c.pia]; return { M, a, F: M * a, am: p.mu * D.g / D.margine, mu: p.mu, tf: c.v / a, t: (i.L - 2 * c.s) / c.v + 2 * (2 * c.s / c.v), costo: 40 + p.eur + c.v * 30 + M * a * .06, peso: i.mc / 10 }; },
  esami: [['urta', (v, i, c) => c.s <= i.sM + 1e-9], ['scivola', v => v.a <= v.am + 1e-9], ['tardi', (v, i) => v.t <= i.tM], ['caro', (v, i) => v.costo <= i.bud]],
  rifinisci(i, s, r) { const L = s.map(x => x.v.t).sort((a, b) => a - b); i.tM = Math.ceil(L[Math.floor(L.length * (.2 + .3 * r.n()))]); const k = s.filter(x => x.v.t <= i.tM); i.bud = Math.ceil(Math.min(...k.map(x => x.costo)) * (1.2 + r.n() * .3)); if (i.L < 4 * i.sM) return false; },
  guasti: { scivola: (i, b, r) => ({ v: r.scegli([1.25, 1.5, 2]), s: D.spazi.filter(x => x <= i.sM).at(r.intero(0, 1) ? 0 : -1), pia: 'liscio' }), urta: (i, b, r) => ({ v: b.v, s: D.spazi.find(x => x > i.sM), pia: b.pia }) },
  banco: [{ id: 'freno', inizio: (i, n, c, v) => v.F * .25, buono: (i, c, v) => [.92 * v.F, Math.max(v.F * 1.06, Math.min(v.F * 1.12, v.am * v.M * 1.02))], basso: 'lungo', alto: 'scatto' }],
  limiti: { v: (v, c) => c.v }, vincoli: (i, v, c, s) => { const m = Math.min(...s.map(x => x.cfg.v)); return [{ tipo: 'v', max: m, testo: `Passaggio di persone: velocità al massimo ${String(m).replace('.', ',')} m/s.` }]; },
  riassunto: i => `Carrello da ${i.mc} kg con ${i.m} kg di carico. Percorso di ${i.L} m in ${i.tM} s, si ferma in ${String(i.sM).replace('.', ',')} m. Al massimo ${i.bud} €.`
});
export function passi(i, c) {
  const v = F.verifica(i, c);
  return [
    { id: 'a', nome: 'Decelerazione', serve: 'Dalla velocità e dallo spazio di frenata scelti.', un: ['m/s²'], sim: 'a', formule: [{ t: 'a = v² / (2 · s)', ok: 1 }, { t: 'a = v / s', no: 'Le unità non tornano: serve il quadrato della velocità.' }, { t: 'a = v² / s', no: 'Durante la frenata la velocità media è metà: serve il 2.' }], slot: [['v', 'cv', 'v è la velocità.'], ['s', 'cs', 's è lo spazio di frenata.']], val: () => v.a, alt: () => [[2 * v.a, 'Manca il 2 sotto.']] },
    { id: 'am', nome: 'Decelerazione che il carico sopporta', serve: 'Lo frena solo l’attrito. Margine 1,3.', un: ['m/s²'], sim: 'a_max', formule: [{ t: 'a_max = μ · g / 1,3', ok: 1 }, { t: 'a_max = μ · m · g / 1,3', no: 'Questa è una forza: la massa si semplifica.' }, { t: 'a_max = g / μ', no: 'Più attrito, più decelerazione possibile.' }], slot: [['μ', 'mu', 'μ dipende dal piano.']], val: () => v.am, alt: () => [[v.am * 1.3, 'Manca il margine.']] },
    { id: 'F', nome: 'Forza di frenata', serve: 'Per tutta la massa.', un: ['N', 'kN'], sim: 'F', formule: [{ t: 'F = (m_c + m) · a', ok: 1 }, { t: 'F = m · a', no: 'Il freno ferma anche il carrello.' }, { t: 'F = (m_c + m) · g', no: 'Questo è il peso.' }], slot: [['m_c', 'mc', 'm_c è la massa del carrello.'], ['m', 'm', 'm è la massa del carico.'], ['a', 'a', 'Serve la decelerazione.']], val: () => v.F, alt: () => [[i.m * v.a, 'Il freno ferma anche il carrello.']] },
    { id: 't', nome: 'Tempo del percorso', serve: 'Partenza e frenata usano lo stesso spazio s, a velocità media v / 2.', un: ['s'], sim: 't', formule: [{ t: 't = (L − 2 · s) / v + 4 · s / v', ok: 1 }, { t: 't = L / v', no: 'In partenza e in frenata va più piano.' }, { t: 't = L · v', no: 'Tempo = spazio diviso velocità.' }], slot: [['L', 'L', 'L è la lunghezza del percorso.'], ['s', 'cs', 's è lo spazio di frenata.'], ['v', 'cv', 'v è la velocità.']], val: () => v.t, alt: () => [[i.L / c.v, 'In partenza e in frenata va più piano.']], poi: ['Vai a controllare le scelte', 'a deve restare sotto a_max.'] }
  ].map(p => i.livello === 'libero' ? { ...p, formule: [], slot: [] } : p);
}
