// Fisica: leva per infilare il martinetto, vite per sollevare. N, mm, gradi.
import { DATI as D, MACCHINE } from '../missioni/martinetto-dati.js';
import { dado } from './casuale.js';
const G = 180 / Math.PI; export const phi = Math.atan(D.f) * G;
export function verifica(inc, c) {
  const { d, p, L } = c, Q = inc.m * D.g, dm = d - p / 2, dn = d - p, al = Math.atan(p / (Math.PI * dm)) * G, Ft = Q * Math.tan((al + phi) / G), S = Math.PI * dn * dn / 4, F = Ft * dm / 2 / L;
  const o = { Q, dm, dn, al, Ft, S, F, s: Q / S, S0: Q / D.sigma, L0: Ft * dm / 2 / inc.Fmano, giri: D.alza / p, giriOk: true, perche: L > inc.Lmax ? `Sotto la macchina la barra può essere lunga al massimo ${inc.Lmax} mm.` : p > d * .45 ? 'Un filetto così grosso non sta su questa vite: aumenta il diametro.' : '' };
  o.tiene = al < phi * .99; o.forza = F <= inc.Fmano * 1.005; o.regge = o.s <= D.sigma * 1.015; o.svelto = o.giri <= inc.giri * 1.001; o.aMax = inc.Fmano * D.leva / (Q + inc.Fmano); o.aMin = D.leva * D.luce / (D.mano + D.luce);
  o.peso = +(.8 + (d / 10) ** 2 * .16 + L * .0022).toFixed(2); o.costo = Math.round(20 + d * .9 + L * .03 + (10 - p) * .8); o.ok = !o.perche && o.tiene && o.forza && o.regge && o.svelto; return o;
}
export function soluzioni(inc) { const o = []; for (const d of D.diametri) for (const p of D.passi) for (const L of D.bracci) { const c = { d, p, L }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, giri: v.giri, F: v.F }); } return o; }
export function incarico(numero, livello = 'guidato') {
  const g = dado(numero * 7919 + (livello === 'libero' ? 5 : 3)).n() < .5 ? 'scende' : 'duro';
  for (let k = 0; k < 4000; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 83 : 47)), inc = { numero, livello, m: r.intero(24, 60) * 20, Fmano: r.scegli([200, 250, 300, 350, 400]), Lmax: r.scegli([60, 80, 100]), giri: r.scegli([8, 10, 12, 15]), mac: r.intero(0, 3) }, s = soluzioni(inc); if (s.length < 4 || s.length > 40) continue;
    const q = s.reduce((a, b) => b.costo < a.costo ? b : a).cfg, z = verifica(inc, q); if (z.aMax < z.aMin * 1.3) continue; const prova = c => { const w = verifica(inc, c); return !w.perche && w; }; let v = null;
    if (g === 'scende') { for (const p of D.passi) for (const d of D.diametri) { const c = { d, p, L: q.L }, w = prova(c); if (!v && w && w.al > phi * 1.1 && w.forza && w.regge) v = c; } } else { for (const L of D.bracci) { const c = { ...q, L }, w = prova(c); if (w && w.F > inc.Fmano * 1.15) v = c; } } if (!v) continue;
    inc.vecchio = v; inc.guasto = g; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v) => !x || (x.tipo === 'peso' ? v.peso <= x.max : x.tipo === 'giri' ? v.giri <= x.max + .001 : v.F <= x.max);
export function vincoloPer(inc, v) { const s = soluzioni(inc), p = Math.ceil(inc.minimi.peso * 10.3) / 10, g = Math.ceil(Math.min(...s.map(x => x.giri)) * 10) / 10, f = Math.ceil(Math.min(...s.map(x => x.F)) * 1.05 / 10) * 10; return [{ tipo: 'giri', max: g, testo: `Lavoro veloce: al massimo ${String(g).replace('.', ',')} giri.` }, { tipo: 'peso', max: p, testo: `Da portare a mano: al massimo ${String(p).replace('.', ',')} kg.` }, { tipo: 'F', max: f, testo: `Lo userà un altro operatore: forza al massimo ${f} N.` }].map((x, i, a) => a[(i + inc.numero) % 3]).find(x => !rispetta(x, v) && s.some(w => rispetta(x, w))) || null; }
// Leva: quanto si alza la macchina con il cuneo alla distanza a, mm
export const alzaLeva = (inc, a, v) => a > v.aMax * 1.005 ? 0 : D.mano * a / (D.leva - a);
export const PASSO = 1 / 120;
export class Prova {
  constructor(inc, cfg) { const v = this.v = verifica(inc, cfg), N = D.alzate; Object.assign(this, { inc, cfg }); this.t = 0; this.y = 0; this.giro = 0; this.fase = 0; this.prog = 0; this.lt = 0; this.cede = 0; this.esito = null; this.eventi = []; this.vita = v.regge ? null : Math.max(1, .8 * N * (D.sigma / v.s) ** 5); this.subito = !v.forza ? 'duro' : !v.tiene ? 'scende' : null; }
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const e = this.esito, t = this.t; if (this.subito) { if (this.subito === 'duro') this.y = Math.min(.06, t * .1); else this.y = t < 1.3 ? t / 1.3 : Math.max(0, 1 - (t - 1.5) ** 2 * 1.5 * (t > 1.5)); this.giro = this.y * this.v.giri; if (t > 2.5 && !e) { this.esito = this.subito; this.eventi.push(this.subito === 'scende' ? 'schianto' : 'stop'); } return; }
    if (e === 'schiaccia') { this.cede = Math.min(1, this.cede + dt * 2.5); return; } const q = cmd.durata && !e; if (q || (!e && this.fase % 1 > .01)) this.fase += dt * .8; const u = this.fase % 1; if (!e) this.y = u < .5 ? u * 2 : 2 - u * 2; this.giro = this.y * this.v.giri;
    if (q) { this.lt += dt; this.prog = Math.min(D.alzate, 10 ** (Math.log10(D.alzate) * this.lt / 4.6)); if (this.vita && this.prog >= this.vita) { this.prog = this.vita; this.esito = 'schiaccia'; this.eventi.push('schianto'); } else if (this.prog >= D.alzate) this.esito = this.v.svelto ? 'ok' : 'lento'; }
  }
  risultato() { return { n: this.prog, y: this.y }; }
}
export const riassunto = i => `Alzare ${MACCHINE[i.mac]}: ${i.m} kg su un piede, forza della mano ${i.Fmano} N, barra fino a ${i.Lmax} mm, al massimo ${i.giri} giri per ${D.alza} mm.`;
