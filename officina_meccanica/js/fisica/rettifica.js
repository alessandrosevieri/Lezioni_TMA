// Fisica della rettifica in piano. mm, m/s, µm, min.
import { DATI as D, PEZZI } from '../missioni/rettifica-dati.js';
import { dado } from './casuale.js';
export const GRANE = Object.keys(D.grane).map(Number), AB = Object.keys(D.abrasivi), periferica = (d, n) => Math.PI * d * n / 60000;
export function verifica(inc, c) {
  const M = D.materiali[inc.mat], v = periferica(c.d, inc.n), ip = D.durezze.indexOf(c.dur), lo = D.durezze.indexOf(M.dur[0]), hi = D.durezze.indexOf(M.dur.at(-1)), i = Math.ceil(inc.s / c.a - 1e-9), corse = Math.ceil(inc.B / D.volta), t = i * corse * inc.L / inc.vt / 1000, o = { v, i, corse, t, Ra: D.grane[c.g], D0: 60000 * inc.vmax / Math.PI / inc.n, am: M.a, giriOk: true, perche: c.d > inc.dm ? `Sotto il riparo ci sta una mola fino a ${inc.dm} mm.` : '' };
  o.sicura = v <= inc.vmax * 1.001; o.taglia = v >= D.vMin * .995; o.giusta = c.ab === M.ab; o.tenera = ip <= hi; o.dura = ip >= lo; o.piano = c.a <= M.a * 1.01; o.liscia = o.Ra <= inc.Ra * 1.01; o.svelto = t <= inc.tm * 1.002; o.peso = +(c.d ** 2 * 9.2e-5 * .55 + .3).toFixed(1); o.costo = Math.round(10 + c.d * .13 * D.abrasivi[c.ab][1] + (120 - 60) * 0 + GRANE.indexOf(c.g) * 3 + t * 3); o.ok = !o.perche && o.sicura && o.taglia && o.giusta && o.tenera && o.dura && o.piano && o.liscia && o.svelto; return o;
}
export function soluzioni(inc) { const o = []; for (const ab of AB) for (const g of GRANE) for (const dur of D.durezze) for (const d of D.diametri) for (const a of D.passate) { const c = { ab, g, dur, d, a }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, t: v.t }); } return o; }
export function incarico(numero, livello = 'guidato') {
  const g = dado(numero * 7919 + (livello === 'libero' ? 5 : 3)).n() < .5 ? 'brucia' : 'ruvida';
  for (let k = 0; k < 4000; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 113 : 79)), inc = { numero, livello, mat: r.scegli(['temprato', 'temprato', 'dolce', 'ghisa', 'duro']), n: r.scegli([1450, 1900, 2400, 2850]), vmax: r.scegli([30, 35, 40]), dm: r.scegli([250, 300, 350, 400]), s: r.scegli([.1, .15, .2, .3]), B: r.scegli([30, 45, 60, 90]), L: r.intero(6, 16) * 25, vt: r.scegli([10, 12, 15]), Ra: r.scegli([.4, .8]), tm: r.scegli([1, 1.5, 2, 3, 4, 6]), pezzo: r.intero(0, 3), sana: r.intero(0, 2) }, s = soluzioni(inc); if (s.length < 3) continue;
    const b = s.reduce((x, y) => y.costo < x.costo ? y : x).cfg, M = D.materiali[inc.mat]; let v; if (g === 'brucia') { const j = D.durezze.indexOf(M.dur.at(-1)) + 1 + r.intero(0, 1); if (!D.durezze[j]) continue; v = { ...b, dur: D.durezze[j] }; } else { const j = GRANE.filter(x => D.grane[x] > inc.Ra * 1.5); if (!j.length) continue; v = { ...b, g: r.scegli(j) }; }
    inc.vecchio = v; inc.guasto = g; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v) => !x || (x.tipo === 'tempo' ? v.t <= x.max + 1e-6 : x.tipo === 'peso' ? v.peso <= x.max : v.costo <= x.max);
export function vincoloPer(inc, v) { const s = soluzioni(inc), t = Math.ceil(Math.min(...s.map(x => x.t)) * 103) / 100, q = Math.ceil(inc.minimi.costo * 1.03), p = Math.ceil(inc.minimi.peso * 10.2) / 10; return [{ tipo: 'tempo', max: t, testo: `Consegna urgente: al massimo ${String(t).replace('.', ',')} minuti a pezzo.` }, { tipo: 'costo', max: q, testo: `Il preventivo è stretto: al massimo ${q} €.` }, { tipo: 'peso', max: p, testo: `Mandrino delicato: mola al massimo da ${String(p).replace('.', ',')} kg.` }].map((x, i, a) => a[(i + inc.numero) % 3]).find(x => !rispetta(x, v) && s.some(w => rispetta(x, w))) || null; }
export const PASSO = 1 / 120;
export class Prova {
  // m: { crepa, rav 0..1 } dal montaggio
  constructor(inc, cfg, m = { rav: 1 }) { const v = this.v = verifica(inc, cfg), N = D.pezzi, vita = []; Object.assign(this, { inc, cfg, m }); this.t = 0; this.a = 0; this.x = 0; this.giri = 0; this.prog = 0; this.lt = 0; this.dif = 0; this.cede = 0; this.esito = null; this.eventi = ['avvio']; this.subito = m.crepa || !v.sicura ? 'scoppia' : null; if (!v.giusta) vita.push([6, 'impasta']); if (!v.tenera || !v.piano) vita.push([v.piano ? 14 : 9, 'brucia']); if (!v.dura) vita.push([22, 'consuma']); if (!v.taglia) vita.push([12, 'fiacca']); this.vita = vita.sort((a, b) => a[0] - b[0])[0] || null; this.fine = m.rav < .95 ? 'onde' : !v.liscia ? 'ruvida' : !v.svelto ? 'lento' : 'ok'; }
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const e = this.esito, morto = e && !['ok', 'lento', 'onde', 'ruvida'].includes(e); if (this.subito) { this.giri = e ? 0 : Math.min(1, this.t * .7); this.a += this.giri * dt * 14; if (this.t > 1.5 && !e) { this.esito = 'scoppia'; this.eventi.push('schianto'); } if (e) this.cede = Math.min(1, this.cede + dt * 2); return; }
    this.giri += ((morto ? 0 : 1) - this.giri) * Math.min(1, dt * 2.6); this.a += this.giri * dt * 14; if (morto) { this.cede = Math.min(1, this.cede + dt * 2); return; } if (e) return; if (cmd.durata && this.giri > .85) { this.x += dt * .55; this.lt += dt; this.prog = Math.min(D.pezzi, 10 ** (Math.log10(D.pezzi) * this.lt / 5)); this.dif = this.vita ? Math.min(1, this.prog / this.vita[0]) : 0; if (this.vita && this.prog >= this.vita[0]) { this.prog = this.vita[0]; this.esito = this.vita[1]; this.eventi.push('stop'); } else if (this.prog >= D.pezzi) this.esito = this.fine; }
  }
  risultato() { return { n: this.prog, m: { ...this.m } }; }
}
export const riassunto = i => `Rettificare ${PEZZI[i.pezzo]} in ${D.materiali[i.mat].nome}: ${i.L} × ${i.B} mm, sovrametallo ${String(i.s).replace('.', ',')} mm, R_a ${String(i.Ra).replace('.', ',')} µm, mandrino a ${i.n} giri/min, mole da ${i.vmax} m/s, al massimo ${String(i.tm).replace('.', ',')} min.`;
