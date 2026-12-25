// Fisica delle ruote di frizione: nessuna grafica. mm, N, m/s, kW.
import { DATI as D, MACCHINE } from '../missioni/frizione-dati.js';
import { dado } from './casuale.js';
export const velocita = (d, n) => Math.PI * d * n / 60000, FORME = ['liscia', 'gola'], MAT = Object.keys(D.materiali);
const massa = (d, b) => Math.PI / 4 * d * d * b * 7.2e-6 * .45;
export function verifica(inc, c) {
  const { d1, D2, mat, forma, b } = c, M = D.materiali[mat], i = D2 / d1, v = velocita(d1, inc.n1), T = 1000 * inc.kW / v, f = forma === 'gola' ? M.f / D.seno : M.f, R = D.sicurezza * T / f, bMin = R / M.q, n2 = inc.n1 / i, s = (d1 + D2) / 2 - inc.a, giriOk = Math.abs(n2 / inc.n2 - 1) <= D.tolleranzaGiri;
  const perche = Math.abs(s) > D.corsa + 1e-9 ? `Le ruote chiedono un interasse di ${String((d1 + D2) / 2).replace('.', ',')} mm, ma gli assi distano ${inc.a} mm.` : '';
  const o = { i, v, T, f, f0: M.f, q: M.q, R, bMin, n2, giriOk, perche, entra: !perche, x: R / D.molla, Rmax: inc.Rmax, larga: b >= bMin * .985, permessa: R <= inc.Rmax * 1.001 };
  o.peso = +(massa(d1, b) + massa(D2, b)).toFixed(1); o.costo = Math.round(8 + (d1 + D2) * b * .0011 + M.eur * b / 30 + (forma === 'gola' ? 20 : 0)); o.ok = o.entra && giriOk && o.larga && o.permessa; return o;
}
export function soluzioni(inc) { const o = []; for (const d1 of D.diametri) for (const D2 of D.diametri) { if (Math.abs((d1 + D2) / 2 - inc.a) > D.corsa || Math.abs(inc.n1 * d1 / D2 / inc.n2 - 1) > D.tolleranzaGiri) continue; for (const mat of MAT) for (const forma of FORME) for (const b of D.larghezze) { const c = { d1, D2, mat, forma, b }, v = verifica(inc, c); if (v.ok) { o.push({ cfg: c, costo: v.costo, peso: v.peso, R: v.R }); break; } } } return o; }
export function incarico(numero, livello = 'guidato') {
  for (let k = 0; k < 2000; k++) {
    const r = dado(numero * 8017 + k * 70001 + (livello === 'libero' ? 31 : 17)), n1 = r.scegli([460, 700, 960]), d1 = r.scegli([80, 100, 120, 140, 150, 160, 200]), D2 = r.scegli(D.diametri.filter(x => x >= d1 * 1.6 && x <= d1 * 3.5)), a = (d1 + D2) / 2; if (!D2 || a > 260) continue;
    const kW = r.scegli([.37, .55, .75, 1.1, 1.5]), Rmax = r.scegli([800, 1200, 1600, 2000, 2500]), inc = { numero, livello, n1, n2: Math.round(n1 * d1 / D2), a, kW, Rmax, mac: r.intero(0, 1), guasto: r.n() < .5 ? 'unta' : 'molla' }, s = soluzioni(inc), t = new Set(s.map(x => x.cfg.mat + x.cfg.forma)); if (t.size < 2 || t.size > 5) continue;
    // la vecchia ruota: giusta di diametro, ma stretta o con troppo poca aderenza
    const c = { d1, D2, mat: 'ghisa', forma: 'liscia', b: 20 }, v = verifica(inc, c); if (v.ok) continue; inc.vecchio = c; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v, c) => !x || (x.tipo === 'peso' ? v.peso <= x.max : x.tipo === 'costo' ? v.costo <= x.max : v.R <= x.max);
export function vincoloPer(inc, v, c) { const s = soluzioni(inc), Rm = Math.min(...s.map(x => x.R)), p = Math.ceil(inc.minimi.peso * 10.3) / 10, q = Math.ceil(inc.minimi.costo * 1.03), R = Math.ceil(Rm * 1.1 / 10) * 10; return [{ tipo: 'R', max: R, testo: `Supporti nuovi, più piccoli: forza premente al massimo ${R} N.` }, { tipo: 'costo', max: q, testo: `Il preventivo è stretto: al massimo ${q} €.` }, { tipo: 'peso', max: p, testo: `Ruote leggere: al massimo ${String(p).replace('.', ',')} kg.` }].map((x, i, l) => l[(i + inc.numero) % 3]).find(x => !rispetta(x, v, c) && s.some(w => rispetta(x, verifica(inc, w.cfg), w.cfg))) || null; }
// Quanto trascina la ruota: scorrimento 0..1 per una data forza premente e un dato carico (0..1)
export function scorre(v, R, carico = 1, unto = 1) { const tiene = v.f * unto * R / v.T; return carico <= tiene ? .004 * carico : Math.min(1, .12 + 1.4 * (carico - tiene)); }
export const PASSO = 1 / 120;
export class Prova {
  constructor(inc, cfg, R) { const v = this.v = verifica(inc, cfg); Object.assign(this, { inc, cfg, R }); this.t = 0; this.a1 = 0; this.a2 = 0; this.giri = 0; this.g2 = 0; this.carico = 0; this.prog = 0; this.lt = 0; this.sc = 0; this.caldo = 22; this.cusc = 25; this.fumo = 0; this.usura = 0; this.esito = null; this.eventi = ['avvio'];
    const N = D.ore, vita = [], q = R / cfg.b / v.q; if (q > 1.05) vita.push([Math.max(3, .8 * N / q ** 5), 'consuma']); if (R > inc.Rmax * 1.03) vita.push([Math.max(3, .8 * N * (inc.Rmax / R) ** 3), 'perni']); this.vita = vita.sort((x, y) => x[0] - y[0])[0] || null; this.tiene = R >= v.T / v.f * 1.12; }
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const v = this.v, fermo = this.esito === 'perni'; this.giri += ((fermo ? 0 : 1) - this.giri) * Math.min(1, dt * 2.4); const w = cmd.durata && this.giri > .9 ? 1 : this.prog > 0 ? this.carico : 0; this.carico += (w - this.carico) * Math.min(1, dt * 2.4); const picco = this.carico * (1.06 + .05 * Math.sin(this.t * 7)), s = this.tiene ? scorre(v, this.R, Math.min(this.carico, .99)) : scorre(v, this.R, picco); this.sc += (s - this.sc) * Math.min(1, dt * 7); this.g2 = this.giri * (1 - this.sc); this.a1 += 7 * this.giri * dt; this.a2 += 7 * this.g2 * dt / v.i;
    const forte = this.sc > .05; this.caldo += ((forte ? 170 : 38) * this.giri + 22 * (1 - this.giri) - this.caldo) * Math.min(1, dt * .6); this.fumo = forte ? Math.min(1, Math.max(0, (this.caldo - 70) / 60)) : Math.max(0, this.fumo - dt * .6); this.cusc += ((this.R > this.inc.Rmax * 1.03 ? 95 : 42) * this.giri + 22 * (1 - this.giri) - this.cusc) * Math.min(1, dt * .8); this.usura = this.vita?.[1] === 'consuma' ? Math.min(1, this.prog / this.vita[0]) : 0;
    if (forte && this.carico > .5) { this.ko = (this.ko || 0) + dt; if (this.ko > 2.4 && !this.esito) this.esito = 'slitta'; return; }
    if (cmd.durata && !this.esito && this.carico > .93) { this.lt += dt; this.prog = Math.min(D.ore, 10 ** (Math.log10(D.ore) * this.lt / 4.6)); if (this.vita && this.prog >= this.vita[0]) { this.prog = this.vita[0]; this.esito = this.vita[1]; this.eventi.push('schianto'); } else if (this.prog >= D.ore) this.esito = v.giriOk ? 'ok' : 'giri'; }
  }
  risultato() { return { ore: this.prog, R: this.R }; }
}
export const riassunto = i => `${MACCHINE[i.mac].t}: motore da ${String(i.kW).replace('.', ',')} kW a ${i.n1} giri/min, tamburo a ${i.n2} giri/min, interasse ${i.a} mm, supporti fino a ${i.Rmax} N.`;
