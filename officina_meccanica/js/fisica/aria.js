// Impianto di aria compressa: portata, serbatoio, avviamenti, rugiada. Nl/min, litri, bar, °C.
import { DATI as D } from '../missioni/aria-dati.js';
import { fabbrica } from './kit.js'; import { dado } from './casuale.js';
export const POR = Object.keys(D.portate).map(Number), ASC = Object.keys(D.asciuga), avvii = (Q, Qc, V, dp) => Qc <= Q ? 0 : 60 * Q * (Qc - Q) / (Qc * V * dp);
export const F = fabbrica({
  campi: () => ({ Qc: POR, V: D.serbatoi, asc: ASC }), durata: 7, lenti: ['manca', 'avvii', 'caro', 'perde'], quando: { acqua: .65 }, troppi: .3,
  genera: r => { const Q = r.intero(7, 80) * 10, V0 = r.scegli([100, 200, 270]); return { Q, V0, dp: r.scegli([.5, 1, 1.5]), t0: r.scegli([2, 3, 4, 5]), Tm: r.scegli([-8, -3, 5, 8, 12]), bud: 1e9 }; },
  calcola(i, c) { const [kW, eur] = D.portate[c.Qc], a = D.asciuga[c.asc]; return { Qp: i.V0 * i.dp / i.t0, serve: i.Q / D.servizio, ser: i.Q / c.Qc, Z: avvii(i.Q, c.Qc, c.V, D.salto), rug: a.rug, kW, costo: eur + c.V * 1.5 + a.eur, peso: 30 + kW * 9 + c.V * .28 }; },
  esami: [['manca', v => v.ser <= D.servizio + 1e-9], ['avvii', v => v.Z <= D.avvii + 1e-9], ['acqua', (v, i) => v.rug < i.Tm], ['caro', (v, i) => v.costo <= i.bud]],
  rifinisci(i, s, r) { i.bud = Math.ceil(Math.min(...s.map(x => x.costo)) * (1.12 + r.n() * .3) / 10) * 10; },
  guasti: { manca: (i, b) => { const q = POR.filter(x => x <= i.Q).at(-1); return q ? { ...b, Qc: q } : null; }, acqua: (i, b) => i.Tm < 3 && b.asc === 'gel' ? { ...b, asc: 'frigo' } : { ...b, asc: 'niente' } },
  banco: [{ id: 'fasce', inizio: () => null, buono: () => [0, 0], alto: 'perde' }],
  vincoli: (i, v, c, s) => { const m = Math.ceil(Math.min(...s.map(x => x.peso))); return [{ tipo: 'peso', max: m, testo: `Impianto su furgone: al massimo ${m} kg.` }]; },
  riassunto: i => `Reparto che consuma ${i.Q} Nl/min, tubi fino a ${i.Tm} °C. Al massimo ${i.bud} €.`
});
// Tre giunti su sei perdono: sempre gli stessi per lo stesso incarico
export function giunti(i) { const r = dado(i.numero * 389 + 5), L = [0, 1, 2, 3, 4, 5]; for (let k = 5; k > 0; k--) { const j = r.intero(0, k);[L[k], L[j]] = [L[j], L[k]]; } return L.slice(0, 3).sort((a, b) => a - b); }
export function passi(i, c) {
  const v = F.verifica(i, c);
  return [
    { id: 'Qp', nome: 'Aria persa', serve: 'Prova fatta a utensili fermi e compressore spento.', un: ['Nl/min'], sim: 'Q_p', formule: [{ t: 'Q_p = V · Δp / t', ok: 1 }, { t: 'Q_p = V · t / Δp', no: 'Più tempo ci mette, meno perde.' }, { t: 'Q_p = Δp / t', no: 'Conta anche quanta aria c’era: il volume.' }], slot: [['V', 'V0', 'V è il serbatoio di oggi.'], ['Δp', 'dp', 'Δp è la caduta di pressione.'], ['t', 't0', 't è il tempo della prova.']], val: () => v.Qp, alt: () => [] },
    { id: 'Qs', nome: 'Portata del compressore', serve: 'Chiuse le perdite. Deve lavorare al massimo metà del tempo.', un: ['Nl/min'], sim: 'Q_c', formule: [{ t: 'Q_c = Q / 0,5', ok: 1 }, { t: 'Q_c = Q · 0,5', no: 'Deve dare più del consumo, non meno.' }, { t: 'Q_c = Q', no: 'Così lavorerebbe sempre, senza riposo.' }], slot: [['Q', 'Q', 'Q è il consumo degli utensili.']], val: () => v.serve, alt: () => [[i.Q, 'Così lavorerebbe sempre.']] },
    { id: 'Z', nome: 'Avviamenti in un’ora', serve: `Con compressore e serbatoio scelti. Se non basta mai, Z vale 0. Massimo ${D.avvii}.`, un: [''], sim: 'Z', formule: [{ t: 'Z = 60 · Q · (Q_c − Q) / (Q_c · V · 2)', ok: 1 }, { t: 'Z = 60 · Q / V', no: 'Mentre il serbatoio si riempie, gli utensili consumano.' }, { t: 'Z = 60 · V · 2 / Q', no: 'Un serbatoio più grande fa meno avviamenti.' }], slot: [['Q', 'Q', 'Q è il consumo.'], ['Q_c', 'cQ', 'Q_c è la portata scelta.'], ['V', 'cV', 'V è il serbatoio scelto.']], ass: Math.max(.05, .03 * v.Z), val: () => v.Z, alt: () => [], poi: ['Vai a controllare le scelte', ''] }
  ].map(p => i.livello === 'libero' ? { ...p, formule: [], slot: [] } : p);
}
