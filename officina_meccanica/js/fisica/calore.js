// Fisica della vasca riscaldata. L, °C, min, kW, W, kJ, m².
import { DATI as D, USI } from '../missioni/calore-dati.js';
import { dado } from './casuale.js';
export const ISO = Object.keys(D.isolanti);
export const misure = L => { const w = Math.sqrt(L / 1000 / D.alto / D.forma), l = w * D.forma; return { w, l, Ap: +(2 * (w + l) * D.alto + w * l).toFixed(2), As: +(w * l).toFixed(2) }; };
export function verifica(inc, c, ponte = false) {
  const q = D.liquidi[inc.liq], I = D.isolanti[c.iso], g = misure(inc.L), m = Math.round(inc.L * q.ro), dT = inc.T - inc.Ta, kp = (I.la ? I.la / (c.sp / 1000) : D.nuda) * g.Ap * (ponte ? D.fessura : 1), ks = D.sopra[c.cop] * g.As, K = kp + ks, mc = m * q.c, R = c.R * 1000, o = { m, c: q.c, dT, Ap: g.Ap, As: g.As, Q: mc * dT / 1000, qp: kp * dT, qs: ks * dT, K, mc, T8: inc.Ta + R / K, giriOk: true, perche: '' };
  o.P1 = o.Q / (inc.t * 60); o.q = o.qp + o.qs; o.P0 = o.P1 + o.q / 1000; o.min = o.T8 > inc.T + .01 ? -mc / K * Math.log(1 - dT / (R / K)) / 60 : Infinity;
  o.svelta = o.min <= inc.t * 1.002; o.parca = o.q <= inc.qm * 1.005; o.regge = I.t >= inc.T; o.rete = c.R <= inc.Pm; o.peso = +(g.Ap * (I.la ? c.sp * ({ polistirene: .03, sughero: .15, lana: .08, legno: .6 })[c.iso] : 0) + (c.cop === 'si' ? g.As * 14 : 0) + c.R * .4 + 4).toFixed(1); o.costo = Math.round(20 + g.Ap * I.eur * (I.la ? .5 + c.sp / 50 : 0) + (c.cop === 'si' ? 25 + g.As * 40 : 0) + c.R * 14); o.ok = o.svelta && o.parca && o.regge && o.rete; return o;
}
export function soluzioni(inc) { const o = []; for (const iso of ISO) for (const sp of D.spessori) for (const cop of ['no', 'si']) for (const R of D.resistenze) { const c = { iso, sp, cop, R }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, q: v.q }); } return o; }
export function incarico(numero, livello = 'guidato') {
  const g = dado(numero * 7919 + (livello === 'libero' ? 5 : 3)).n() < .5 ? 'pareti' : 'aperta';
  for (let k = 0; k < 4000; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 137 : 97)), liq = r.scegli(['acqua', 'acqua', 'olio']), inc = { numero, livello, liq, L: r.scegli([80, 100, 120, 150, 200, 250, 300, 400]), Ta: r.scegli([10, 15, 20]), T: liq === 'acqua' ? r.scegli([50, 60, 70, 80, 85]) : r.scegli([70, 90, 100, 120]), t: r.scegli([45, 60, 90, 120, 150, 180]), Pm: r.scegli([3, 4.5, 6, 9, 12, 15, 20]), qm: r.intero(2, 14) * 50, uso: r.intero(0, 3), fess: r.intero(0, 1) }, s = soluzioni(inc); if (s.length < 5 || s.length > 80) continue;
    if (!s.some(x => verifica(inc, x.cfg).P0 <= x.cfg.R)) continue; const b = s.reduce((x, y) => y.costo < x.costo ? y : x).cfg, v = g === 'pareti' ? { ...b, iso: 'niente', cop: 'si' } : { ...b, cop: 'no' }, w = verifica(inc, v); if (b.cop !== 'si' || b.iso === 'niente' || w.q < inc.qm * 1.3 || w.min > inc.t * 4 || (g === 'pareti' ? w.qp < w.qs * 2.2 : w.qs < w.qp * 2.2)) continue;
    inc.vecchio = v; inc.guasto = g; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v) => !x || (x.tipo === 'disp' ? v.q <= x.max : x.tipo === 'min' ? v.min <= x.max : v.costo <= x.max);
export function vincoloPer(inc, v) { const s = soluzioni(inc).map(x => verifica(inc, x.cfg)), a = Math.ceil(Math.min(...s.map(x => x.q)) * 1.15 / 10) * 10, b = Math.ceil(Math.min(...s.map(x => x.min)) * 1.05), q = Math.ceil(inc.minimi.costo * 1.02); return [{ tipo: 'disp', max: a, testo: `Bolletta alta: disperdi al massimo ${a} W.` }, { tipo: 'costo', max: q, testo: `Il preventivo è stretto: al massimo ${q} €.` }, { tipo: 'min', max: b, testo: `Turno anticipato: in temperatura in ${b} minuti.` }].map((x, i, l) => l[(i + inc.numero) % 3]).find(x => !rispetta(x, v) && s.some(w => rispetta(x, w))) || null; }
export const PASSO = 1 / 120;
export class Prova {
  // m: { ponte: 1 se un pannello è rimasto staccato }
  constructor(inc, cfg, m = {}) { const v = this.v = verifica(inc, cfg), w = this.w = verifica(inc, cfg, !!m.ponte && cfg.iso !== 'niente'); Object.assign(this, { inc, cfg, m }); this.t = 0; this.T = inc.Ta; this.prog = 0; this.cede = 0; this.esito = null; this.eventi = ['avvio']; this.subito = v.rete ? null : 'scatta'; this.vel = Math.min(inc.t, v.min) / 6; }
  // prog: minuti trascorsi. Un secondo di pulsante vale un sesto del riscaldamento
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const e = this.esito, w = this.w, i = this.inc; if (e) { if (!['ok', 'lento', 'disperde'].includes(e)) this.cede = Math.min(1, this.cede + dt * 1.4); return; } if (this.subito) { if (this.t > 1.2) { this.esito = 'scatta'; this.eventi.push('stop'); } return; } if (!cmd.durata) return;
    this.prog = Math.min(i.t, this.prog + dt * this.vel); this.T = i.Ta + (w.T8 - i.Ta) * (1 - Math.exp(-w.K * this.prog * 60 / w.mc)); if (!this.v.regge && this.T >= D.isolanti[this.cfg.iso].t) { this.esito = 'scioglie'; this.eventi.push('stop'); } else if (this.T >= i.T - .02 || (this.prog >= i.t && this.v.svelta && !this.m.ponte)) { this.T = i.T; this.esito = !this.v.parca ? 'disperde' : this.m.ponte && this.cfg.iso !== 'niente' ? 'ponte' : 'ok'; } else if (this.prog >= i.t) this.esito = this.v.svelta && this.m.ponte ? 'ponte' : 'lento';
  }
  risultato() { return { n: this.prog, T: this.T, m: { ...this.m } }; }
}
export const riassunto = i => `Vasca da ${i.L} L di ${D.liquidi[i.liq].nome} per ${USI[i.uso]}: da ${i.Ta} a ${i.T} °C in ${i.t} min, al massimo ${String(i.Pm).replace('.', ',')} kW e ${i.qm} W dispersi.`;
