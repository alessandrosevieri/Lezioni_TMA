// Fisica dell'argano con riduttore. N, mm, m/min, giri/min, kW.
import { DATI as D, CARICHI } from '../missioni/riduttore-dati.js';
import { dado } from './casuale.js';
export const TIPI = Object.keys(D.tipi), stadi = (t, i) => t === 'vite' ? 1 : i <= D.tipi[t].stadio ? 1 : 2, eta = (t, i) => t === 'vite' ? D.etaVite[i] : D.etaCoppia ** stadi(t, i);
export function verifica(inc, c) {
  const T = D.tipi[c.tipo], Q = inc.m * D.g, nu = inc.v * 1000 / (2 * Math.PI * inc.r), i0 = inc.nm / nu, Mu = Q * inc.r / 1000, Pu = Q * inc.v / 60000, st = stadi(c.tipo, c.i), e = eta(c.tipo, c.i), nv = inc.nm / c.i, vv = nv * 2 * Math.PI * inc.r / 1000;
  const o = { Q, nu, i0, Mu, Pu, st, eta: e, Pm: Pu / e, nv, vv, Mm: 9550 * c.P / inc.nm, perche: T.assi !== inc.assi ? `Qui gli alberi sono ${inc.assi}: questo riduttore li vuole ${T.assi}.` : '' }; o.Pv = Q * vv / 60000 / e; o.Mt = o.Mm * c.i * e;
  o.giriOk = Math.abs(c.i / i0 - 1) <= D.tolleranza; o.forza = c.P >= o.Pv * .995; o.irrev = e < .5; o.tiene = o.irrev || c.freno === 'si'; o.peso = +(4 + c.P ** .75 * 9 + Math.sqrt(o.Mu) * (c.tipo === 'epicicloidale' ? .45 : c.tipo === 'vite' ? .7 : .85) + (c.freno === 'si' ? 2.5 : 0)).toFixed(1); o.costo = Math.round(T.eur + st * 25 + c.P ** .7 * 85 + Math.sqrt(o.Mu) * 3 + (c.freno === 'si' ? 48 : 0)); o.ok = !o.perche && o.giriOk && o.forza && o.tiene; return o;
}
export function soluzioni(inc) { const o = []; for (const tipo of TIPI) for (const i of D.rapporti) for (const P of D.motori) for (const freno of ['no', 'si']) { const c = { tipo, i, P, freno }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, P }); } return o; }
export function incarico(numero, livello = 'guidato') {
  const g = dado(numero * 7919 + (livello === 'libero' ? 5 : 3)).n() < .5 ? 'cade' : 'debole';
  for (let k = 0; k < 6000; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 107 : 71)), i = r.scegli(D.rapporti), nm = r.scegli([930, 1400]), rr = r.scegli([60, 80, 100, 125, 160]), v = Math.round(nm / i * 2 * Math.PI * rr / 1000 * (.96 + .08 * r.n()) * 2) / 2, inc = { numero, livello, m: r.intero(5, 60) * 10, r: rr, v, nm, assi: r.scegli(['paralleli', 'ad angolo', 'ad angolo', 'in linea']), carico: r.intero(0, 3) }; if (v < 3 || v > 25) continue; const s = soluzioni(inc); if (s.length < 3) continue;
    const b = s.reduce((x, y) => y.costo < x.costo ? y : x).cfg; let w = null; if (g === 'cade') { const tipo = inc.assi === 'ad angolo' ? (D.etaVite[b.i] >= .5 && r.n() < .5 ? 'vite' : 'conico') : b.tipo, c = { ...b, tipo, freno: 'no' }; c.P = D.motori.find(P => verifica(inc, { ...c, P }).forza); if (c.P && !verifica(inc, c).tiene) w = c; } else { const j = D.motori.indexOf(b.P), c = { ...b, P: D.motori[j - 1] }; if (c.P && verifica(inc, c).Pv > c.P * 1.08) w = c; } if (!w || verifica(inc, w).perche || !verifica(inc, w).giriOk) continue;
    inc.vecchio = w; inc.guasto = g; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v, c) => !x || (x.tipo === 'peso' ? v.peso <= x.max : x.tipo === 'P' ? c.P <= x.max : v.costo <= x.max);
export function vincoloPer(inc, v, c) { const s = soluzioni(inc), p = Math.ceil(inc.minimi.peso * 10.3) / 10, P = Math.min(...s.map(x => x.P)), q = Math.ceil(inc.minimi.costo * 1.03); return [{ tipo: 'P', max: P, testo: `La linea elettrica è debole: motore al massimo da ${String(P).replace('.', ',')} kW.` }, { tipo: 'peso', max: p, testo: `Argano leggero: al massimo ${String(p).replace('.', ',')} kg.` }, { tipo: 'costo', max: q, testo: `Il preventivo è stretto: al massimo ${q} €.` }].map((x, i, a) => a[(i + inc.numero) % 3]).find(x => !rispetta(x, v, c) && s.some(w => rispetta(x, w, w.cfg))) || null; }
export const livello = o => o < D.olio[0] ? 'secco' : o > D.olio[1] ? 'schiuma' : 'ok';
export const PASSO = 1 / 120;
export class Prova {
  constructor(inc, cfg, olio = .5) { const v = this.v = verifica(inc, cfg), l = livello(olio); Object.assign(this, { inc, cfg, olio }); this.t = 0; this.y = 0; this.a = 0; this.fase = 0; this.prog = 0; this.lt = 0; this.caldo = 22; this.cede = 0; this.esito = null; this.eventi = []; this.subito = !v.forza ? 'debole' : !v.tiene ? 'cade' : null; this.vita = l === 'secco' ? [Math.max(8, 500 * (olio / D.olio[0]) ** 3), l] : l === 'schiuma' ? [420, l] : null; }
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const e = this.esito, y0 = this.y, t = this.t; if (this.subito) { if (this.subito === 'debole') { this.y = Math.min(.12, t * .16); this.caldo = Math.min(140, this.caldo + dt * 50); } else this.y = t < 1.5 ? t / 1.5 : Math.max(0, 1 - (t - 1.7) ** 2 * 2.2 * (t > 1.7)); this.a += (this.y - y0); if (t > 2.6 && !e) { this.esito = this.subito; this.eventi.push(this.subito === 'cade' ? 'schianto' : 'stop'); } return; } if (e && !['ok', 'giri'].includes(e)) { this.cede = Math.min(1, this.cede + dt * 2); return; }
    const q = cmd.durata && !e; if (q || (!e && this.fase % 1 > .01)) this.fase += dt * .6; const u = this.fase % 1; if (!e) this.y = u < .5 ? u * 2 : 2 - u * 2; this.a += this.y - y0; const z = this.vita ? Math.min(1, this.prog / this.vita[0]) : 0; this.caldo += ((this.vita ? 60 + 110 * z : 58) - this.caldo) * Math.min(1, dt * .8);
    if (q) { this.lt += dt; this.prog = Math.min(D.salite, 10 ** (Math.log10(D.salite) * this.lt / 4.8)); if (this.vita && this.prog >= this.vita[0]) { this.prog = this.vita[0]; this.esito = this.vita[1]; this.eventi.push('schianto'); } else if (this.prog >= D.salite) this.esito = this.v.giriOk ? 'ok' : 'giri'; }
  }
  risultato() { return { n: this.prog, olio: this.olio }; }
}
export const riassunto = i => `Sollevare ${CARICHI[i.carico]} da ${i.m} kg a ${String(i.v).replace('.', ',')} m/min, tamburo di raggio ${i.r} mm, motore a ${i.nm} giri/min, alberi ${i.assi}.`;
