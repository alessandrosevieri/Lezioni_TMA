// Fisica della tenuta sullo stelo. MPa, mm, m/s, µm, °C.
import { DATI as D, MACCHINE } from '../missioni/guarnizioni-dati.js';
import { dado } from './casuale.js';
export const MAT = Object.keys(D.materiali), RA = Object.keys(D.finiture), rt = ra => 7 * ra + .2, area = d => Math.PI * d * d / 4;
export function verifica(inc, c) {
  const M = D.materiali[c.mat], A = area(inc.D), p = inc.F / A, v = inc.s / inc.t / 1000, Rt = rt(+c.ra), pm = M.p[c.anello === 'si' ? 1 : 0], o = { A, p, bar: p * 10, v, Rt, pm, vm: M.v, tm: M.t, rtm: M.rt, giriOk: true, perche: '' };
  o.fluido = M.fl.includes(inc.fl); o.calda = inc.T <= M.t; o.adatta = o.fluido && o.calda; o.tiene = p <= pm * 1.01; o.liscio = Rt <= M.rt * 1.01; o.lenta = v <= M.v * 1.005; const d = D.stelo[inc.D]; o.d = d; o.peso = +(.04 + d * .0021 * (c.anello === 'si' ? 1.5 : 1) * (c.mat === 'PTFE' ? 1.6 : c.mat === 'FKM' ? 1.5 : 1)).toFixed(2); o.costo = Math.round(8 + M.eur * (d / 40) + (c.anello === 'si' ? 7 : 0) + D.finiture[c.ra][1]); o.ok = o.adatta && o.tiene && o.liscio && o.lenta; return o;
}
export function soluzioni(inc) { const o = []; for (const mat of MAT) for (const anello of ['no', 'si']) for (const ra of RA) { const c = { mat, anello, ra }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso }); } return o; }
export function incarico(numero, livello = 'guidato') {
  const q = dado(numero * 7919 + (livello === 'libero' ? 5 : 3)), g = q.n() < .5 ? 'estrusa' : 'sciolta';
  for (let k = 0; k < 4000; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 101 : 61)), De = r.scegli([40, 50, 63, 80, 100]), p = r.intero(8, 36), s = r.scegli([200, 300, 400, 500, 600]), t = r.scegli([.5, .8, 1, 2, 3, 4, 5]), inc = { numero, livello, D: De, F: Math.round(p * area(De) / 500) * 500, s, t, fl: r.scegli(['olio', 'olio', 'olio', 'freni', 'antigelo']), T: r.scegli([50, 70, 90, 120, 140, 170]), mac: r.intero(0, 3) }, S = soluzioni(inc), v0 = s / t / 1000; if (S.length < 2 || v0 < .06 || v0 > 1.1) continue;
    let v = null; if (g === 'estrusa') { const l = S.filter(x => x.cfg.anello === 'si' && !verifica(inc, { ...x.cfg, anello: 'no' }).tiene); if (l.length) v = { ...l[0].cfg, anello: 'no' }; } else { const b = S[0].cfg, l = MAT.filter(m => { const w = verifica(inc, { ...b, mat: m }); return !w.adatta && w.tiene; }); if (l.length) v = { ...b, mat: r.scegli(l) }; } if (!v || verifica(inc, v).ok) continue; if (g === 'sciolta' && !verifica(inc, v).tiene) continue; { const w = verifica(inc, v); if (!w.liscio || !w.lenta) continue; }
    inc.vecchio = v; inc.guasto = g; inc.minimi = { costo: Math.min(...S.map(x => x.costo)), peso: Math.min(...S.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v) => !x || v.costo <= x.max;
export function vincoloPer(inc, v) { const c = Math.ceil(inc.minimi.costo * 1.03), x = { tipo: 'costo', max: c, testo: `Il preventivo è stretto: al massimo ${c} €.` }; return rispetta(x, v) ? null : x; }
export const PASSO = 1 / 120;
export class Prova {
  // m: { tagliata, rovescia } dal montaggio
  constructor(inc, cfg, m = {}) { const v = this.v = verifica(inc, cfg), N = D.corse, vita = []; Object.assign(this, { inc, cfg, m }); this.t = 0; this.fase = 0; this.x = 0; this.prog = 0; this.lt = 0; this.perde = 0; this.esito = null; this.eventi = []; this.subito = m.rovescia ? 'rovescia' : m.tagliata ? 'tagliata' : null; if (!v.adatta) vita.push([v.fluido ? 700 : 160, 'sciolta']); if (!v.tiene) vita.push([Math.max(4, .4 * N * (v.pm / v.p) ** 4), 'estrusa']); if (!v.lenta) vita.push([60, 'trafila']); if (!v.liscio) vita.push([Math.max(30, .6 * N * (v.rtm / v.Rt) ** 2), 'consumata']); this.vita = vita.sort((a, b) => a[0] - b[0])[0] || null; }
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const e = this.esito, muovi = () => { this.fase += dt * .9; const u = this.fase % 1; this.x = u < .5 ? u * 2 : 2 - u * 2; }; if (this.subito) { if (this.t < 2.4) muovi(); this.perde = Math.min(1, this.t * .7); if (this.t > 2.4 && !e) { this.esito = this.subito; this.eventi.push('stop'); } return; } if (e && e !== 'ok') { this.perde = Math.min(1, this.perde + dt * 2); return; }
    if ((cmd.durata && !e) || this.fase % 1 > .02) muovi(); if (cmd.durata && !e) { this.lt += dt; this.prog = Math.min(D.corse, 10 ** (Math.log10(D.corse) * this.lt / 4.6)); if (this.vita) this.perde = .5 * Math.max(0, this.prog / this.vita[0] - .4); if (this.vita && this.prog >= this.vita[0]) { this.prog = this.vita[0]; this.esito = this.vita[1]; this.eventi.push('schianto'); } else if (this.prog >= D.corse) this.esito = 'ok'; }
  }
  risultato() { return { n: this.prog, m: { ...this.m } }; }
}
export const riassunto = i => `Cilindro per ${MACCHINE[i.mac]}: carico ${i.F} N, pistone ${i.D} mm, corsa ${i.s} mm in ${String(i.t).replace('.', ',')} s, ${D.fluidi[i.fl]} a ${i.T} °C.`;
