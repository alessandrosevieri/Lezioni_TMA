// Fisica della tornitura a CNC. mm, mm/giro, m/min, giri/min, µm, kW.
import { DATI as D, PEZZI } from '../missioni/cnctornio-dati.js';
import { dado } from './casuale.js';
export const INS = Object.keys(D.inserti).map(Number).sort((a, b) => a - b), giri = (v, d) => 1000 * v / Math.PI / d, rug = (f, r) => 1000 * f * f / 8 / r;
export function verifica(inc, c) {
  const M = D.materiali[inc.mat], n0 = giri(c.vt, inc.d), n = Math.min(n0, c.lim), Rt = rug(c.f, c.r), P = M.ss * inc.a * c.f * c.vt / 60000 / D.eta, dl = 1000 * c.vt / Math.PI / c.lim, tc = inc.L / c.f / n, o = { n0, n, Rt, f0: Math.sqrt(8 * c.r * inc.Rt / 1000), P, dl, tc, t: tc + D.montaggio, vm: M.vt, giriOk: true, perche: '' };
  o.liscia = Rt <= inc.Rt * 1.01; o.forza = P <= inc.P * 1.005; o.sicuro = c.lim <= inc.nmax; o.fresco = c.vt <= M.vt; o.svelto = o.t <= inc.tm * 1.002; o.peso = +(.35 + c.r * .06 + c.lim / 1e5).toFixed(2); o.costo = Math.round((D.inserti[c.r] * (1 + (c.vt / M.vt) ** 3) + o.t * 6 + 6) * 10) / 10; o.ok = o.liscia && o.forza && o.sicuro && o.fresco && o.svelto; return o;
}
export function soluzioni(inc) { const o = []; for (const r of INS) for (const f of D.avanzamenti) for (const vt of D.velocita) for (const lim of D.limiti) { const c = { r, f, vt, lim }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, t: v.t }); } return o; }
export function incarico(numero, livello = 'guidato') {
  const g = dado(numero * 7919 + (livello === 'libero' ? 5 : 3)).n() < .5 ? 'ruvida' : 'vola';
  for (let k = 0; k < 4000; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 167 : 127)), inc = { numero, livello, mat: r.scegli(['C40', 'C40', 'ghisa', 'ottone']), d: r.intero(10, 24) * 4, a: r.scegli([1, 1.5, 2, 2.5, 3]), L: r.intero(4, 14) * 10, Rt: r.scegli([4, 6.3, 10, 16]), P: r.scegli([4, 5.5, 7.5, 11, 15]), nmax: r.scegli([1800, 2200, 2800, 3500]), tm: r.scegli([.5, .6, .8, 1, 1.25, 1.6, 2]), pezzo: r.intero(0, 3), usura: r.scegli([-1, 1]) * r.intero(4, 14) / 100 }; inc.D0 = inc.d + 2 * inc.a; const s = soluzioni(inc); if (s.length < 6 || s.length > 120) continue;
    const b = s.reduce((x, y) => y.costo < x.costo ? y : x).cfg; let v = null; if (g === 'ruvida') { for (const f of D.avanzamenti) { const c = { ...b, f }, w = verifica(inc, c); if (!v && w.Rt > inc.Rt * 1.8 && w.forza) v = c; } } else v = { ...b, lim: D.limiti.find(l => l > inc.nmax * 1.35) || 6000 }; if (!v) continue; inc.vecchio = v; inc.guasto = g; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v) => !x || (x.tipo === 'tempo' ? v.t <= x.max + 1e-6 : v.costo <= x.max);
export function vincoloPer(inc, v) { const s = soluzioni(inc), t = Math.ceil(Math.min(...s.map(x => x.t)) * 104) / 100, q = Math.ceil(inc.minimi.costo * 1.02), L = [{ tipo: 'tempo', max: t, testo: `Consegna urgente: al massimo ${String(t).replace('.', ',')} minuti a pezzo.` }, { tipo: 'costo', max: q, testo: `Il preventivo è stretto: al massimo ${q} €.` }]; return L.map((x, i) => L[(i + inc.numero) % 2]).find(x => !rispetta(x, v) && s.some(w => rispetta(x, w))) || null; }
export const PASSO = 1 / 120;
export class Prova {
  // m: { corr: correttore scritto, mm sul diametro }
  constructor(inc, cfg, m = {}) { const v = this.v = verifica(inc, cfg); m = { corr: -inc.usura, ...m }; Object.assign(this, { inc, cfg, m }); this.err = inc.usura + m.corr; this.t = 0; this.a = 0; this.u = 0; this.n = 0; this.prog = 0; this.lt = 0; this.cede = 0; this.esito = null; this.eventi = ['avvio']; this.subito = !v.forza ? 'ferma' : !v.sicuro ? 'vola' : null; this.vita = v.fresco ? null : [Math.max(3, 60 * (v.vm / cfg.vt) ** 4), 'brucia']; this.fine = !v.liscia ? 'ruvida' : Math.abs(this.err) > D.tol + 1e-9 ? 'quota' : !v.svelto ? 'lento' : 'ok'; }
  // u: 0..1 tornitura del diametro, 1..2 sfacciatura verso il centro
  diam() { return this.u < 1 ? this.inc.d : Math.max(.6, this.inc.d * (2 - this.u)); }
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const e = this.esito, s = this.subito, rotto = e && ['ferma', 'vola', 'brucia'].includes(e), goal = rotto ? 0 : Math.min(this.cfg.lim, giri(this.cfg.vt, this.diam())); this.n += (goal - this.n) * Math.min(1, dt * (rotto ? 3 : 7)); this.a += Math.min(28, 6 + this.n / 130) * dt * (this.n > 5 ? 1 : 0); if (e) { this.cede = Math.min(1, this.cede + dt * 2.2); return; }
    if (s) { this.u += dt * (this.u < 1 ? .55 : .5); if (s === 'ferma' && this.u > .3) this.chiudi(s); else if (s === 'vola' && this.u >= 1 && goal > this.inc.nmax * 1.02 && this.n > this.inc.nmax * .98) this.chiudi(s); else if (this.u >= 1.98) this.chiudi(s); return; }
    if (cmd.durata) { this.u += dt * .8; if (this.u >= 2) this.u = 0; this.lt += dt; this.prog = Math.min(D.pezzi, 10 ** (Math.log10(D.pezzi) * this.lt / 5)); if (this.vita && this.prog >= this.vita[0]) { this.prog = this.vita[0]; this.chiudi(this.vita[1]); } else if (this.prog >= D.pezzi) this.esito = this.fine; }
  }
  chiudi(e) { this.esito = e; this.eventi.push(e === 'ferma' ? 'stop' : 'schianto'); }
  risultato() { return { n: this.prog, m: { ...this.m }, err: this.err, u: this.u }; }
}
export const riassunto = i => `Tornire ${PEZZI[i.pezzo]} in ${D.materiali[i.mat].nome}: da Ø${i.D0} a Ø${i.d}, lungo ${i.L} mm, R_t al massimo ${String(i.Rt).replace('.', ',')} µm, tornio da ${String(i.P).replace('.', ',')} kW, autocentrante fino a ${i.nmax} giri/min, al massimo ${String(i.tm).replace('.', ',')} min.`;

// Programma del tornio, la riga in esecuzione e il suo significato
export const programma = (inc, c) => [`G92 S${c.lim}`, `G96 S${c.vt} M3`, `G0 X${inc.d} Z2`, `G1 Z-${inc.L} F${String(c.f)}`, `G0 X${inc.d + 4} Z0`, `G1 X0 F${String(c.f)}`].map((r, i) => `N${(i + 1) * 10} ${r}`);
export const rigaDi = u => u <= 0 ? 0 : u < 1 ? 3 : 5;
export const spiegaRiga = (inc, c, k) => [`Limite: il mandrino non può superare ${c.lim} giri al minuto.`, `Tiene la velocità di taglio a ${c.vt} m/min: più il diametro è piccolo, più il pezzo gira.`, 'Rapido: si avvicina al pezzo senza tagliare.', `Tornisce il diametro ${inc.d}, avanzando di ${String(c.f).replace('.', ',')} mm a ogni giro.`, 'Rapido: si porta davanti alla faccia.', 'Spiana la faccia fino al centro. Il diametro cala: guarda i giri.'][k];
