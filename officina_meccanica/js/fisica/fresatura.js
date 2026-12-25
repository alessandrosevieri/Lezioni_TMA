// Fisica della fresatura. mm, m/min, giri/min, mm/min, kW.
import { DATI as D, MATERIALI, PEZZI } from '../missioni/fresatura-dati.js';
import { dado } from './casuale.js';
export const FRESE = Object.keys(D.denti).map(Number), UT = Object.keys(D.utensili), taglio = (d, n) => Math.PI * d * n / 1000;
export function verifica(inc, c) {
  const U = D.utensili[c.ut], z = D.denti[c.d], vt = taglio(c.d, c.n), vm = U.vt[inc.mat], az = c.f / z / c.n, i = Math.max(1, Math.ceil(inc.s / c.a - 1e-9)), a = inc.s / i, P = D.sigma[inc.mat] * a * inc.b * c.f / 6e7 / D.eta, t = i * inc.L / c.f + i * D.corsaVuoto * .1, o = { z, vt, vm, n0: 1000 * vm / Math.PI / c.d, az, f0: D.az[1] * z * c.n, i, a, P, t, Q: a * inc.b * c.f / 1000, giriOk: true, perche: c.d < inc.b * 1.05 ? `La fresa è stretta: il pezzo è largo ${inc.b} mm.` : '' };
  o.fredda = vt <= vm * 1.02; o.fine = az <= D.az[1] * 1.02; o.taglia = az >= D.az[0] * .98; o.forza = P <= inc.P * 1.005; o.svelto = t <= inc.tm * 1.002; o.peso = +(c.d ** 2 * 2.6e-4 + .15).toFixed(2); o.costo = Math.round(U.eur * (c.d / 50) + 12 + t * 4); o.ok = !o.perche && o.fredda && o.fine && o.taglia && o.forza && o.svelto; return o;
}
export function soluzioni(inc) { const o = []; for (const ut of UT) for (const d of FRESE) for (const n of D.giri) { if (taglio(d, n) > D.utensili[ut].vt[inc.mat] * 1.02) continue; for (const f of D.tavole) for (const a of D.passate) { const c = { ut, d, n, f, a }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, t: v.t }); } } return o; }
export function incarico(numero, livello = 'guidato') {
  const g = dado(numero * 7919 + (livello === 'libero' ? 5 : 3)).n() < .5 ? 'bruciata' : 'scheggiata';
  for (let k = 0; k < 4000; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 109 : 73)), inc = { numero, livello, mat: r.scegli(['C40', 'C40', 'ghisa', 'alluminio']), b: r.scegli([30, 38, 45, 60, 75]), L: r.intero(8, 24) * 20, s: r.scegli([2, 3, 4, 5, 6]), P: r.scegli([1.5, 2.2, 3, 4, 5.5]), tm: r.scegli([1.5, 2, 3, 4, 6, 8, 12]), pezzo: r.intero(0, 3) }, s = soluzioni(inc); if (s.length < 6 || s.length > 90) continue;
    const b = s.reduce((x, y) => y.costo < x.costo ? y : x).cfg, G = D.giri, T = D.tavole; let v = null; if (g === 'bruciata') for (let j = G.indexOf(b.n) + 1; j < G.length && !v; j++) for (const f of T) { const c = { ...b, n: G[j], f }, w = verifica(inc, c); if (w.vt > w.vm * 1.3 && w.vt < w.vm * 3 && w.fine && w.taglia && w.forza) v = c; } else for (let j = T.indexOf(b.f) + 1; j < T.length && !v; j++) { const c = { ...b, f: T[j], a: D.passate[0] }, w = verifica(inc, c); if (w.az > D.az[1] * 1.35 && w.az < .4 && w.forza && w.fredda) v = c; } if (!v) continue;
    inc.vecchio = v; inc.guasto = g; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v) => !x || (x.tipo === 'tempo' ? v.t <= x.max + 1e-6 : v.costo <= x.max);
export function vincoloPer(inc, v) { const s = soluzioni(inc), t = Math.ceil(Math.min(...s.map(x => x.t)) * 105) / 100, q = Math.ceil(inc.minimi.costo * 1.03), L = [{ tipo: 'tempo', max: t, testo: `Consegna urgente: al massimo ${String(t).replace('.', ',')} minuti a pezzo.` }, { tipo: 'costo', max: q, testo: `Il preventivo è stretto: al massimo ${q} €.` }]; return L.map((x, i) => L[(i + inc.numero) % 2]).find(x => !rispetta(x, v) && s.some(w => rispetta(x, w))) || null; }
export const PASSO = 1 / 120;
export class Prova {
  // err: errore sulla profondità di passata, mm
  constructor(inc, cfg, err = 0) { const v = this.v = verifica(inc, cfg), N = D.pezzi, vita = []; Object.assign(this, { inc, cfg, err }); this.t = 0; this.a = 0; this.x = 0; this.giri = 0; this.prog = 0; this.lt = 0; this.usura = 0; this.cede = 0; this.esito = null; this.eventi = ['avvio']; this.subito = !v.forza ? 'ferma' : null; if (!v.fine) vita.push([Math.max(1, .6 * N * (D.az[1] / v.az) ** 4), 'scheggiata']); if (!v.fredda) vita.push([Math.max(1, .7 * N * (v.vm / v.vt) ** 4), 'bruciata']); if (!v.taglia) vita.push([Math.max(3, .7 * N * (v.az / D.az[0])), 'striscia']); this.vita = vita.sort((a, b) => a[0] - b[0])[0] || null; this.fuori = Math.abs(err) > D.tolleranza; }
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const e = this.esito, morto = e && !['ok', 'lento', 'quota'].includes(e); if (this.subito) { this.giri = this.t < 1.2 ? Math.min(1, this.t * 2) : Math.max(0, 1 - (this.t - 1.2) * 1.4); this.x = Math.min(.22, Math.max(0, this.t - .5) * .22); this.a += this.giri * dt * 9; if (this.t > 2.3 && !e) { this.esito = 'ferma'; this.eventi.push('stop'); } return; }
    this.giri += ((morto ? 0 : 1) - this.giri) * Math.min(1, dt * 3); this.a += this.giri * dt * 9; if (morto) { this.cede = Math.min(1, this.cede + dt * 2.4); return; } if (e) return; if (cmd.durata && this.giri > .8) { this.x += dt * .7; if (this.x >= 1) { this.x -= 1; } this.lt += dt; this.prog = Math.min(D.pezzi, 10 ** (Math.log10(D.pezzi) * this.lt / 5)); this.usura = this.vita ? Math.min(1, this.prog / this.vita[0]) : 0; if (this.vita && this.prog >= this.vita[0]) { this.prog = this.vita[0]; this.esito = this.vita[1]; this.eventi.push('schianto'); } else if (this.prog >= D.pezzi) this.esito = this.fuori ? 'quota' : this.v.svelto ? 'ok' : 'lento'; }
  }
  risultato() { return { n: this.prog, err: this.err }; }
}
export const riassunto = i => `Fresare ${PEZZI[i.pezzo]} in ${MATERIALI[i.mat]}: largo ${i.b} mm, lungo ${i.L} mm, sovrametallo ${i.s} mm, fresatrice da ${String(i.P).replace('.', ',')} kW, al massimo ${String(i.tm).replace('.', ',')} min a pezzo.`;
