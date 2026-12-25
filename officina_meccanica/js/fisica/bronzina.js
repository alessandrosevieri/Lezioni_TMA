// Fisica della bronzina: pressione specifica e riscaldamento. N, mm, m/s.
import { DATI as D, MACCHINE } from '../missioni/bronzina-dati.js';
import { dado } from './casuale.js';
export const MAT = Object.keys(D.materiali), velocita = (d, n) => Math.PI * d * n / 60000;
export function verifica(inc, c) {
  const M = D.materiali[c.mat], v = velocita(c.d, inc.n), p = inc.P / (c.d * c.l), pv = p * v, r = c.l / c.d, o = { v, p, pv, pa: M.p, pva: M.pv, A0: inc.P / M.p, A: c.d * c.l, giriOk: true, l0: inc.P / M.p / c.d, l1: inc.P * v / M.pv / c.d, perche: c.d < inc.dmin ? `Il disegno chiede un perno di almeno ${inc.dmin} mm.` : r > 1.6 ? 'Troppo lunga: il perno toccherebbe solo ai bordi. Al massimo 1,6 volte il diametro.' : r < .5 ? 'Troppo corta: almeno mezzo diametro.' : '' };
  o.regge = p <= M.p * 1.015; o.fresca = pv <= M.pv * 1.015; o.temp = 25 + 45 * pv / M.pv; o.peso = +(.12 + c.d * c.l * 2.4e-4 + (c.d / 10) ** 2 * .012).toFixed(2); o.costo = Math.round(12 + c.d * .28 + c.d * c.l * .0085 * M.eur); o.ok = !o.perche && o.regge && o.fresca; return o;
}
export function soluzioni(inc) { const o = []; for (const mat of MAT) for (const d of D.diametri) for (const l of D.lunghezze) { const c = { mat, d, l }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, l }); } return o; }
export function incarico(numero, livello = 'guidato') {
  const g = dado(numero * 7919 + (livello === 'libero' ? 5 : 3)).n() < .5 ? 'schiaccia' : 'scalda';
  for (let k = 0; k < 4000; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 97 : 59)), inc = { numero, livello, P: r.intero(4, 48) * 250, n: r.scegli([50, 80, 120, 200, 300, 450, 700]), dmin: r.scegli([30, 35, 40, 50]), mac: r.intero(0, 3) }, s = soluzioni(inc); if (s.length < 4 || s.length > 60) continue;
    const t = []; for (const mat of MAT) for (const l of D.lunghezze) { const c = { mat, d: inc.dmin, l }, v = verifica(inc, c); if (!v.perche && (g === 'schiaccia' ? v.p > v.pa * 1.2 && v.p < v.pa * 2.5 && v.pv < v.pva * .95 : v.pv > v.pva * 1.3 && v.pv < v.pva * 5 && v.p < v.pa * .95)) t.push(c); } if (!t.length) continue;
    inc.vecchio = r.scegli(t); inc.guasto = g; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v, c) => !x || (x.tipo === 'peso' ? v.peso <= x.max : x.tipo === 'l' ? c.l <= x.max : v.costo <= x.max);
export function vincoloPer(inc, v, c) { const s = soluzioni(inc), p = Math.ceil(inc.minimi.peso * 103) / 100, l = Math.min(...s.map(x => x.l)), q = Math.ceil(inc.minimi.costo * 1.03); return [{ tipo: 'l', max: l, testo: `Il supporto è stretto: bronzina lunga al massimo ${l} mm.` }, { tipo: 'costo', max: q, testo: `Il preventivo è stretto: al massimo ${q} €.` }, { tipo: 'peso', max: p, testo: `Perno leggero: al massimo ${String(p).replace('.', ',')} kg.` }].map((x, i, a) => a[(i + inc.numero) % 3]).find(x => !rispetta(x, v, c) && s.some(w => rispetta(x, w, w.cfg))) || null; }
// Raschiatura: macchie blu da togliere a ogni giro di prova; il contatto cresce
export const GIRI = [[.18, .5, .82], [.12, .37, .63, .88]], contatto = fatti => Math.min(.92, .32 + .085 * fatti);
export const PASSO = 1 / 120;
export class Prova {
  constructor(inc, cfg, co = .92) { const v = this.v = verifica(inc, cfg), N = D.ore, vita = []; Object.assign(this, { inc, cfg, co }); this.t = 0; this.giri = 0; this.a = 0; this.prog = 0; this.lt = 0; this.caldo = 22; this.fumo = 0; this.cede = 0; this.esito = null; this.eventi = ['avvio']; if (!v.regge) vita.push([Math.max(3, .7 * N * (v.pa / v.p) ** 4), 'schiaccia']); if (!v.fresca) vita.push([Math.max(3, .7 * N * (v.pva / v.pv) ** 3), 'scalda']); if (co < D.contatto) vita.push([Math.max(2, 200 * co ** 3), 'grippa']); this.vita = vita.sort((x, y) => x[0] - y[0])[0] || null; }
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const e = this.esito, morto = e && e !== 'ok'; this.giri += ((morto ? 0 : 1) - this.giri) * Math.min(1, dt * (e === 'grippa' ? 20 : 2.4)); this.a += this.giri * dt * 5; if (morto) this.cede = Math.min(1, this.cede + dt * 2); const u = this.vita ? Math.min(1, this.prog / this.vita[0]) : 0, tm = this.vita && this.vita[1] !== 'schiaccia' ? this.v.temp + (190 - this.v.temp) * u ** .5 : this.v.temp; this.caldo += ((this.giri > .3 ? tm : 40) - this.caldo) * Math.min(1, dt * 1.6); this.fumo = Math.max(0, Math.min(1, (this.caldo - 105) / 60));
    if (cmd.durata && !e && this.giri > .9) { this.lt += dt; this.prog = Math.min(D.ore, 10 ** (Math.log10(D.ore) * this.lt / 4.6)); if (this.vita && this.prog >= this.vita[0]) { this.prog = this.vita[0]; this.esito = this.vita[1]; this.eventi.push('schianto'); } else if (this.prog >= D.ore) this.esito = 'ok'; }
  }
  risultato() { return { n: this.prog, caldo: this.caldo, co: this.co }; }
}
export const riassunto = i => `Supporto per ${MACCHINE[i.mac]}: carico ${i.P} N, ${i.n} giri/min, perno da almeno ${i.dmin} mm.`;
