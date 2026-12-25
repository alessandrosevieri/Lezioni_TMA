// Fisica della pressa idraulica. kN, mm, mm/s, bar, L/min, kW.
import { DATI as D, LAVORI } from '../missioni/oleodinamica-dati.js';
import { dado } from './casuale.js';
export const area = d => Math.PI * d * d / 4, tubo = (Q, d) => Q / 60000 / (area(d) * 1e-6);
export function verifica(inc, c) {
  const A = area(c.D), p = inc.F * 1000 / A * 10, Q = c.V * D.n * D.etaV / 1000, v = Q / 60000 / (A * 1e-6) * 1000, vt = tubo(Q, c.d), P = p * Q / 600 / D.eta, o = { A, p, Q, v, vt, P, A0: inc.F * 10000 / inc.pp, Q0: A * inc.v * 60 / 1e6, dp: Math.max(0, Math.min(inc.pmax - p, 14 * (vt / D.vTubo) ** 2 * 10 / c.d * 1.2)), tMin: p * D.margine, giriOk: true, perche: '' };
  o.D0 = Math.sqrt(4 * o.A0 / Math.PI); o.V0 = 1000 * o.Q0 / (D.n * D.etaV); o.d0 = Math.sqrt(4 * Q / 60000 / Math.PI / D.vTubo) * 1000; if (c.D > inc.Dm) o.perche = `Nel telaio ci sta un cilindro fino a ${inc.Dm} mm.`;
  o.forza = p * D.margine <= inc.pmax * 1.0001; o.svelta = v >= inc.v * .99; o.fresca = vt <= D.vTubo * 1.01; o.motore = P <= c.P * 1.005; o.peso = +(c.D ** 2 * .0019 + c.V * .12 + c.P * 5 + c.d * .08 + 3).toFixed(1); o.costo = Math.round(60 + c.D * 2.1 + c.V * 4 + c.P * 38 + c.d * 2.2); o.ok = !o.perche && o.forza && o.svelta && o.fresca && o.motore; return o;
}
export function soluzioni(inc) { const o = []; for (const d1 of D.alesaggi) for (const V of D.pompe) for (const d of D.tubi) for (const P of D.motori) { const c = { D: d1, V, d, P }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, vel: v.v }); } return o; }
export function incarico(numero, livello = 'guidato') {
  const g = dado(numero * 7919 + (livello === 'libero' ? 5 : 3)).n() < .5 ? 'debole' : 'scalda';
  for (let k = 0; k < 4000; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 131 : 89)), pp = r.scegli([100, 120, 150, 180, 200]), inc = { numero, livello, F: r.intero(4, 40) * 5, v: r.scegli([5, 8, 10, 15, 20, 25, 30, 40]), pp, pmax: Math.round(pp * 1.25), Dm: r.scegli([100, 125, 160]), lavoro: r.intero(0, 3) }, /* fra taratura minima e limite dei tubi resta sempre almeno il 7% */ stretta = D.alesaggi.some(d => { const q = inc.F * 1e4 / area(d); return q * D.margine <= inc.pmax * 1.0001 && q * 1.13 > inc.pmax; }); if (stretta) continue; const s = soluzioni(inc); if (s.length < 8) continue;
    const u = g === 'debole' ? s : s.filter(x => verifica(inc, x.cfg).p <= inc.pp * 1.005); if (!u.length) continue; const b = u.reduce((x, y) => y.costo < x.costo ? y : x).cfg; let v = null; if (g === 'debole') { const j = D.alesaggi.indexOf(b.D) - 1; if (j < 0) continue; const c = { ...b, D: D.alesaggi[j] }, w = verifica(inc, c); if (w.p > inc.pmax * 1.08 && w.fresca) v = c; } else for (let j = D.tubi.indexOf(b.d) - 1; j >= 0 && !v; j--) { const c = { ...b, d: D.tubi[j] }; const w = verifica(inc, c); if (w.vt > D.vTubo * 1.35 && w.dp > inc.pmax * .14) v = c; } if (!v) continue;
    inc.vecchio = v; inc.guasto = g; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v) => !x || (x.tipo === 'vel' ? v.v >= x.max - 1e-6 : x.tipo === 'peso' ? v.peso <= x.max : v.costo <= x.max);
export function vincoloPer(inc, v) { const s = soluzioni(inc), w = Math.floor(inc.v * 1.4), q = Math.ceil(inc.minimi.costo * 1.02), p = Math.ceil(inc.minimi.peso * 10.2) / 10; return [{ tipo: 'vel', max: w, testo: `Produzione aumentata: almeno ${w} mm/s.` }, { tipo: 'costo', max: q, testo: `Il preventivo è stretto: al massimo ${q} €.` }, { tipo: 'peso', max: p, testo: `Pressa da spostare: impianto al massimo da ${String(p).replace('.', ',')} kg.` }].map((x, i, a) => a[(i + inc.numero) % 3]).find(x => !rispetta(x, v) && s.some(y => rispetta(x, verifica(inc, y.cfg)))) || null; }
export const PASSO = 1 / 120;
export class Prova {
  // m: { tar: taratura della valvola di massima in bar, aria: 0..1 }
  constructor(inc, cfg, m = {}) { const v = this.v = verifica(inc, cfg); m = { tar: Math.min(inc.pmax, v.p * 1.12), aria: 0, ...m }; Object.assign(this, { inc, cfg, m }); this.t = 0; this.x = 0; this.fase = 1; this.prog = 0; this.lt = 0; this.cede = 0; this.pc = 0; this.pp = 0; this.scar = 0; this.temp = 25; this.esito = null; this.eventi = ['avvio']; this.subito = m.aria > .1 ? 'scatti' : v.p * D.margine > m.tar * 1.0001 ? 'debole' : !v.motore ? 'ferma' : m.tar > inc.pmax * 1.01 ? 'scoppia' : null; this.vita = v.fresca ? null : [Math.max(4, D.cicli * .6 * (D.vTubo / v.vt) ** 5), 'scalda']; }
  // La pressione sale quando il pistone tocca il pezzo (x = 0,6) e va al massimo a fine corsa
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const e = this.esito, v = this.v, s = this.subito, rotto = e && !['ok', 'lenta'].includes(e); if (rotto) { this.cede = Math.min(1, this.cede + dt * 1.8); if (e === 'scoppia') { this.pc *= 1 - 3 * dt; this.pp *= 1 - 3 * dt; } return; } if (e) return;
    if (s) { const vel = s === 'scatti' ? .30 * (1 + 1.4 * Math.sin(this.t * 13)) : .42; if (s === 'debole' || s === 'ferma') { this.x = Math.min(.66, this.x + vel * dt); const q = Math.max(0, (this.x - .6) / .06); this.pc = q * Math.min(m0(this), s === 'ferma' ? v.p * .7 : 1e9); this.scar = s === 'debole' && q >= 1 ? 1 : 0; if (q >= 1 && (this.att = (this.att || 0) + dt) > 1.3) this.fine(s); } else if (s === 'scatti') { this.x = Math.max(0, Math.min(1, this.x + vel * dt)); this.pc = v.p * (.3 + .3 * Math.sin(this.t * 13)); if (this.t > 2.6) this.fine(s); } else { this.x = Math.min(1, this.x + vel * dt); this.pc = this.x < .6 ? 5 : this.x < 1 ? v.p : Math.min(this.m.tar, this.pc + dt * 90); if (this.x >= 1 && this.pc >= Math.min(this.m.tar, this.inc.pmax * 1.12) - .5) this.fine(s); } this.pp = this.pc + (this.x < 1 ? v.dp : 0); return; }
    if (cmd.durata) { this.x += this.fase * dt * .9; if (this.x >= 1) { this.x = 1; this.fase = -1; this.eventi.push('fine'); } if (this.x <= 0) { this.x = 0; this.fase = 1; } this.pc = this.fase > 0 ? (this.x > .6 ? v.p : 6) : 12; this.pp = this.pc + v.dp; this.lt += dt; this.prog = Math.min(D.cicli, 10 ** (Math.log10(D.cicli) * this.lt / 5)); this.temp = v.fresca ? 25 + 27 * Math.min(1, this.lt / 4) : 25 + 65 * Math.min(1, this.prog / this.vita[0]) ** .5; if (this.vita && this.prog >= this.vita[0]) { this.prog = this.vita[0]; this.fine('scalda'); } else if (this.prog >= D.cicli) this.esito = v.svelta ? 'ok' : 'lenta'; }
  }
  fine(e) { this.esito = e; this.eventi.push(e === 'scoppia' ? 'schianto' : 'stop'); }
  risultato() { return { n: this.prog, m: { ...this.m }, x: this.x }; }
}
const m0 = p => Math.min(p.m.tar, p.v.p);
export const riassunto = i => `La pressa ${LAVORI[i.lavoro]}: ${i.F} kN, ${i.v} mm/s, pressione di progetto ${i.pp} bar, limite dei tubi ${i.pmax} bar, cilindro fino a Ø${i.Dm}.`;
