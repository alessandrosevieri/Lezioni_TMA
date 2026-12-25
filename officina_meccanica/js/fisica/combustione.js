// Fisica del bruciatore. kW, MJ, kg/h o m³/h, Nm³/h, €/h.
import { DATI as D, POSTI } from '../missioni/combustione-dati.js';
import { dado } from './casuale.js';
export const COMB = Object.keys(D.combustibili);
// Fumi con rapporto d'aria l: ossigeno %, monossido ppm, temperatura °C, rendimento
export function fumi(comb, l) { const C = D.combustibili[comb], O2 = l > 1 ? 21 * (l - 1) / l : 0, Tf = 170 + 60 * Math.max(0, l - 1), perd = (Tf - 20) * (C.A / (21 - O2) + C.B) + 1.5, brucia = Math.min(1, l / 1.02); return { O2, Tf, CO: l >= 1.12 ? 25 : Math.min(9999, 25 + 60000 * (1.12 - l) ** 1.6), eta: Math.max(0, brucia * (1 - perd / 100)) }; }
export function verifica(inc, c) {
  const C = D.combustibili[c.comb], Pb = inc.Pu / D.eta, o = { Pb, G0: Pb * 3.6 / C.pci, L0: c.ug * C.aria, un: C.un, spesa: c.ug * C.eur, kwh: C.eur * 3.6 / C.pci, giriOk: true, perche: inc.disp.includes(c.comb) ? '' : `Qui il combustibile ${C.nome} non arriva.` }; o.L = o.L0 * D.eccesso; o.Pr = c.ug * C.pci / 3.6 * D.eta; o.ser = Math.min(1, o.L / c.ven); o.lmax = c.ven / o.L0;
  o.forza = o.Pr >= inc.Pu * .985; o.giusta = o.Pr <= inc.Pu * D.troppa * 1.005; o.aria = o.lmax >= D.lambda[0]; o.economica = o.spesa <= inc.sm * 1.005; o.peso = +(6 + c.ug * .25 + c.ven * .035 + { gasolio: 9, metano: 4, gpl: 6 }[c.comb]).toFixed(1); o.costo = Math.round(120 + c.ug * 6 + c.ven * .7 + { gasolio: 90, metano: 60, gpl: 40 }[c.comb]); o.ok = !o.perche && o.forza && o.giusta && o.aria && o.economica; return o;
}
export function soluzioni(inc) { const o = []; for (const comb of COMB) for (const ug of D.ugelli) for (const ven of D.ventilatori) { const c = { comb, ug, ven }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, spesa: v.spesa }); } return o; }
export function incarico(numero, livello = 'guidato') {
  const g = dado(numero * 7919 + (livello === 'libero' ? 5 : 3)).n() < .5 ? 'fuma' : 'debole';
  for (let k = 0; k < 4000; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 139 : 101)), no = r.scegli([null, 'metano', 'metano', 'gasolio']), inc = { numero, livello, Pu: r.intero(8, 50) * 5, disp: COMB.filter(x => x !== no), posto: r.intero(0, 3), sm: 1e9 }, m = Math.min(...inc.disp.map(x => inc.Pu / D.eta * 3.6 / D.combustibili[x].pci * D.combustibili[x].eur)); inc.sm = Math.ceil(m * r.scegli([1.15, 1.3, 1.5]) * 10) / 10; const s = soluzioni(inc); if (s.length < 3) continue;
    const b = s.reduce((x, y) => y.costo < x.costo ? y : x).cfg; let v = null; if (g === 'fuma') { const j = D.ventilatori.indexOf(b.ven); for (let i = j - 1; i >= 0 && !v; i--) { const c = { ...b, ven: D.ventilatori[i] }, l = verifica(inc, c).lmax; if (l < .98 && l > .5) v = c; } } else { const j = D.ugelli.indexOf(b.ug); for (let i = j - 1; i >= 0 && !v; i--) { const c = { ...b, ug: D.ugelli[i] }; if (verifica(inc, c).Pr < inc.Pu * .8) v = c; } } if (!v) continue;
    inc.vecchio = v; inc.guasto = g; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v) => !x || (x.tipo === 'spesa' ? v.spesa <= x.max : x.tipo === 'peso' ? v.peso <= x.max : v.costo <= x.max);
export function vincoloPer(inc, v) { const s = soluzioni(inc), a = Math.ceil(Math.min(...s.map(x => x.spesa)) * 10.05) / 10, q = Math.ceil(inc.minimi.costo * 1.02), p = Math.ceil(inc.minimi.peso * 10.2) / 10; return [{ tipo: 'spesa', max: a, testo: `Bolletta alta: al massimo ${String(a).replace('.', ',')} € all’ora.` }, { tipo: 'costo', max: q, testo: `Il preventivo è stretto: al massimo ${q} €.` }, { tipo: 'peso', max: p, testo: `Sportello delicato: bruciatore al massimo da ${String(p).replace('.', ',')} kg.` }].map((x, i, l) => l[(i + inc.numero) % 3]).find(x => !rispetta(x, v) && s.some(w => rispetta(x, w))) || null; }
export const PASSO = 1 / 120;
export class Prova {
  // m: { ser: apertura della serranda 0..1, lav: camera ventilata }
  constructor(inc, cfg, m = {}) { const v = this.v = verifica(inc, cfg); m = { ser: v.ser, lav: 1, ...m }; Object.assign(this, { inc, cfg, m }); this.l = v.lmax * m.ser; this.f = fumi(cfg.comb, this.l); this.Pv = cfg.ug * D.combustibili[cfg.comb].pci / 3.6 * this.f.eta; const [a, b] = D.lambda; this.t = 0; this.prog = 0; this.lt = 0; this.cede = 0; this.temp = 20; this.esito = null; this.eventi = ['avvio']; this.subito = m.lav < 1 ? 'botto' : null; this.arrivo = Math.min(95, 20 + 60 * this.Pv / inc.Pu); this.vita = this.l < a ? [Math.max(5, 300 * Math.max(.05, this.l - .55)), 'fuma'] : !v.giusta && this.Pv > inc.Pu * D.troppa ? [12, 'blocco'] : null; this.fine = this.l > b ? 'fredda' : !v.forza ? 'debole' : !v.economica ? 'cara' : 'ok'; }
  passo(cmd = {}, dt = PASSO) { this.t += dt; const e = this.esito; if (e) { if (['fuma', 'blocco', 'botto'].includes(e)) this.cede = Math.min(1, this.cede + dt * 2); return; } if (this.subito) { if (this.t > .7) { this.esito = 'botto'; this.eventi.push('schianto'); } return; } if (!cmd.durata) return; this.lt += dt; this.temp += (this.arrivo - this.temp) * Math.min(1, dt * 1.1); this.prog = Math.min(D.ore, 10 ** (Math.log10(D.ore) * this.lt / 5)); if (this.vita && this.prog >= this.vita[0]) { this.prog = this.vita[0]; this.esito = this.vita[1]; this.eventi.push('stop'); } else if (this.prog >= D.ore) this.esito = this.fine; }
  risultato() { return { n: this.prog, m: { ...this.m }, l: this.l, O2: this.f.O2, CO: this.f.CO, eta: this.f.eta, Pv: this.Pv }; }
}
export const riassunto = i => `Caldaia per ${POSTI[i.posto]}: ${i.Pu} kW, combustibili disponibili ${i.disp.map(x => D.combustibili[x].nome.toLowerCase()).join(' e ').replace(' e ', i.disp.length > 2 ? ', ' : ' e ')}, al massimo ${String(i.sm).replace('.', ',')} € all’ora.`;
