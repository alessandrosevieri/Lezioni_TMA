// Costo del ciclo di vita di una macchina: euro, kWh, kg di CO₂ in un anno.
import { DATI as D } from '../missioni/ciclovita-dati.js';
import { fabbrica } from './kit.js';
export const MAC = Object.keys(D.macchine), CURE = Object.keys(D.cure), ricambi = (N, m0, g) => N * m0 + g * N * (N - 1) / 2;
export const F = fabbrica({
  campi: () => ({ mac: MAC, anni: D.anni, cura: CURE }), durata: 7, lenti: ['consuma', 'caro', 'misto'], quando: { vecchia: .7 }, troppi: .3,
  genera: r => ({ h: r.scegli([1200, 1600, 2000, 2400, 3200]), lim: 0, bud: 1e9 }),
  calcola(i, c) { const m = D.macchine[c.mac], q = D.cure[c.cura], E = m.kw * i.h, g = m.g * q.k, m0 = m.m0 + q.piu, M = ricambi(c.anni, m0, g), en = E * D.kwh, cap = (m.eur - m.res) / c.anni; return { E, en, co2: E * D.co2, g, m0, M, cap, man: M / c.anni, vita: m.vita + q.v, costo: cap + en + M / c.anni, peso: m.kg }; },
  esami: [['vecchia', (v, i, c) => c.anni <= v.vita], ['consuma', (v, i) => !i.lim || v.co2 <= i.lim], ['caro', (v, i) => v.costo <= i.bud]],
  rifinisci(i, s, r) { const m = r.scegli(['base', 'servo', 'servo', 'elettrica']); i.lim = Math.ceil(D.macchine[m].kw * i.h * D.co2 / 100 + .5) * 100; const k = s.filter(x => x.v.co2 <= i.lim); if (!k.length) return false; i.bud = Math.ceil(Math.min(...k.map(x => x.costo)) * (1.04 + r.n() * .08) / 50) * 50; },
  guasti: { vecchia: (i, b, r) => ({ mac: 'base', anni: r.scegli([12, 14]), cura: 'guasto' }), consuma: (i, b, r) => ({ mac: 'usata', anni: r.scegli([4, 5, 6]), cura: 'guasto' }) },
  banco: [{ id: 'rifiuti', inizio: () => null, buono: () => [0, 0], alto: 'misto' }],
  limiti: { co2: v => v.co2, anni: (v, c) => c.anni }, vincoli: (i, v, c, s) => { const m = Math.min(...s.map(x => x.v.co2)), a = Math.min(...s.map(x => x.cfg.anni)); return [{ tipo: 'anni', max: a, testo: `Il modello uscirà di produzione: da cambiare entro ${a} anni.` }, { tipo: 'co2', max: Math.ceil(m), testo: `Certificazione ambientale: al massimo ${Math.ceil(m)} kg di CO₂ all’anno.` }]; },
  riassunto: i => `Pressa che lavora ${i.h} ore all’anno: al massimo ${i.bud} € e ${i.lim} kg di CO₂ in un anno.`
});
export function passi(i, c) {
  const v = F.verifica(i, c), m = D.macchine[c.mac], q = D.cure[c.cura];
  return [
    { id: 'E', nome: 'Energia di un anno', serve: 'Potenza media della macchina scelta, per le ore di lavoro.', un: ['kWh'], sim: 'E', formule: [{ t: 'E = P · h', ok: 1 }, { t: 'E = P / h', no: 'L’energia cresce con le ore.' }, { t: 'E = P · h / 1000', no: 'P è già in kW.' }], slot: [['P', 'kw', 'P è la potenza media.'], ['h', 'h', 'h sono le ore in un anno.']], val: () => v.E, alt: () => [] },
    { id: 'C2', nome: 'CO₂ di un anno', serve: 'Ogni kWh ne produce 0,3 kg.', un: ['kg'], sim: 'CO₂', formule: [{ t: 'CO₂ = 0,3 · E', ok: 1 }, { t: 'CO₂ = E / 0,3', no: '0,3 sono i kg di ogni kWh: si moltiplica.' }, { t: 'CO₂ = 0,22 · E', no: '0,22 è il prezzo, non la CO₂.' }], slot: [['E', 'E', 'Serve l’energia appena calcolata.']], val: () => v.co2, alt: () => [[v.en, 'Questo è il costo in euro.']] },
    { id: 'M', nome: 'Ricambi in tutti gli anni', serve: `Il primo anno ${it(v.m0)} €, poi ${it(v.g)} € in più ogni anno.`, un: ['€'], sim: 'M', formule: [{ t: 'M = N · m₀ + g · N · (N − 1) / 2', ok: 1 }, { t: 'M = N · m₀', no: 'I ricambi crescono ogni anno.' }, { t: 'M = N · (m₀ + g · N)', no: 'Così conti ogni anno come fosse l’ultimo.' }], slot: [['m₀', 'm0', 'm₀ è la spesa del primo anno.'], ['g', 'g', 'g è l’aumento di ogni anno.'], ['N', 'cN', 'N sono gli anni di uso.']], val: () => v.M, alt: () => [[c.anni * v.m0, 'Manca l’aumento.']] },
    { id: 'C', nome: 'Costo medio di un anno', serve: 'Prezzo meno valore finale, ricambi ed energia (0,22 € al kWh).', un: ['€'], sim: 'C', formule: [{ t: 'C = (A − R + M) / N + 0,22 · E', ok: 1 }, { t: 'C = A − R + M + 0,22 · E', no: 'Serve il costo di un anno solo.' }, { t: 'C = (A + R + M) / N + 0,22 · E', no: 'Il valore finale si recupera: si toglie.' }], slot: [['A', 'A', 'A è il prezzo di acquisto.'], ['R', 'R', 'R è il valore finale.'], ['M', 'M', 'Servono i ricambi totali.'], ['N', 'cN', 'N sono gli anni di uso.'], ['E', 'E', 'Serve l’energia di un anno.']], tol: .015, val: () => v.cap + v.en + v.man, alt: () => [[(m.eur + v.M) / c.anni + v.en, 'Manca il valore finale: si toglie.'], [v.cap + v.man, 'Manca l’energia.']], poi: ['Vai a controllare la scelta', ''] }
  ].map(p => i.livello === 'libero' ? { ...p, formule: [], slot: [] } : p); void q;
}
const it = x => String(Math.round(x));
