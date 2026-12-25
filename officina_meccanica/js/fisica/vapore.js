// Fisica dell'impianto a vapore (ciclo Rankine). bar, °C, kJ/kg, kg/h, kW.
import { DATI as D, POSTI } from '../missioni/vapore-dati.js';
import { dado } from './casuale.js';
export const PRESS = Object.keys(D.caldaia).map(Number).sort((a, b) => a - b), VUOTI = Object.keys(D.condensatore).map(Number).sort((a, b) => a - b), TUBI = Object.keys(D.tubi);
// Vapore surriscaldato: h ed s dalla tabella del saturo più il tratto a calore specifico medio
export function vapore(p, T) { const [Ts, hg, sg, c1, c2] = D.caldaia[p], dT = T - Ts, cp = c1 + (c2 - c1) * Math.max(-.4, Math.min(1.4, (dT - 100) / 120)); return { Ts, h: hg + cp * dT, s: sg + cp * Math.log((T + 273.15) / (Ts + 273.15)) }; }
export function scarico(a, pc) { const [Tc, hf, hg, sf, sg] = D.condensatore[pc], xi = (a.s - sf) / (sg - sf), hi = xi < 1 ? hf + xi * (hg - hf) : hg + (Tc + 273.15) * (a.s - sg), h2 = a.h - D.etaT * (a.h - hi); return { Tc, h3: hf, h2, x: Math.min(1, (h2 - hf) / (hg - hf)), secco: h2 >= hg }; }
export function verifica(inc, c) {
  const a = vapore(c.p, c.T), b = scarico(a, c.pc), l = a.h - b.h2, o = { Ts: a.Ts, dT: c.T - a.Ts, h1: a.h, h2: b.h2, h3: b.h3, x: b.x, Tc: b.Tc, l, P: c.m * l * D.etaG / 3600, m0: 3600 * inc.P / (l * D.etaG), Q: c.m * (a.h - b.h3) / 3600, eta: l * D.etaG / (a.h - b.h3), giriOk: true, perche: c.T < a.Ts + 10 ? `A ${c.p} bar l’acqua bolle a ${Math.round(a.Ts)} °C: a ${c.T} non è surriscaldato.` : c.p > inc.pm ? `La caldaia regge al massimo ${inc.pm} bar.` : c.pc < inc.pcm ? `Con quest’acqua il condensatore non scende sotto ${String(inc.pcm).replace('.', ',')} bar.` : '' };
  o.asciutto = o.x >= D.xMin - .0005; o.forte = o.P >= inc.P * .998; o.regge = c.T <= D.tubi[c.mat].t; o.basta = o.Q <= inc.Qm * 1.003; o.peso = +(80 + c.p * 3.2 + c.m * .035 + (1 - c.pc) * 60 + (c.mat === 'lega' ? 12 : 0)).toFixed(0) * 1; o.costo = Math.round(600 + c.p * 16 + (c.T - 200) * .9 + c.m * .22 + { .05: 420, .1: 300, .2: 200, .5: 90, 1: 0 }[c.pc] + D.tubi[c.mat].eur); o.ok = !o.perche && o.asciutto && o.forte && o.regge && o.basta; return o;
}
export function soluzioni(inc) { const o = []; for (const p of PRESS) for (const T of D.temperature) for (const pc of VUOTI) for (const mat of TUBI) for (const m of D.portate) { const c = { p, T, pc, mat, m }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, Q: v.Q }); } return o; }
export function incarico(numero, livello = 'guidato') {
  const g = dado(numero * 7919 + (livello === 'libero' ? 5 : 3)).n() < .5 ? 'gocce' : 'fiacca';
  for (let k = 0; k < 6000; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 157 : 109)), inc = { numero, livello, P: r.intero(5, 50) * 10, pm: r.scegli([16, 25, 40]), pcm: r.scegli([.05, .1, .1, .2]), posto: r.intero(0, 3) }; inc.Qm = Math.round(inc.P / r.scegli([.17, .19, .21, .23]) / 10) * 10; const s = soluzioni(inc); if (s.length < 4 || s.length > 120) continue;
    const b = s.reduce((x, y) => y.costo < x.costo ? y : x).cfg; let v = null; if (g === 'gocce') { for (const T of D.temperature) { const c = { ...b, T }, w = verifica(inc, c); if (T < b.T && !w.perche && w.x < D.xMin - .012) v = c; } } else { const c = { ...b, pc: 1 }, w = verifica(inc, c); if (b.pc < .4 && w.asciutto && w.regge && w.P < inc.P * .85) v = c; } if (!v) continue;
    inc.vecchio = v; inc.guasto = g; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v) => !x || (x.tipo === 'Q' ? v.Q <= x.max : v.costo <= x.max);
export function vincoloPer(inc, v) { const s = soluzioni(inc), a = Math.ceil(Math.min(...s.map(x => x.Q)) * 1.01), q = Math.ceil(inc.minimi.costo * 1.01), L = [{ tipo: 'Q', max: a, testo: `Combustibile caro: la caldaia può dare al massimo ${a} kW.` }, { tipo: 'costo', max: q, testo: `Il preventivo è stretto: al massimo ${q} €.` }]; return L.map((x, i) => L[(i + inc.numero) % 2]).find(x => !rispetta(x, v) && s.some(w => rispetta(x, w))) || null; }
export const PASSO = 1 / 120;
export class Prova {
  // m: { acqua: condensa rimasta nella linea 0..1, ap: apertura della valvola 0..1 }
  constructor(inc, cfg, m = {}) { const v = this.v = verifica(inc, cfg); m = { acqua: 0, ap: 1, ...m }; Object.assign(this, { inc, cfg, m }); this.t = 0; this.a = 0; this.giri = 0; this.prog = 0; this.lt = 0; this.dif = 0; this.cede = 0; this.esito = null; this.eventi = ['avvio']; this.subito = m.acqua > .08 ? 'colpo' : null; const vita = []; if (!v.regge) vita.push([Math.max(6, 260 - (cfg.T - D.tubi[cfg.mat].t) * 2.2), 'cola']); if (!v.asciutto) vita.push([Math.max(20, 900 * Math.exp((v.x - D.xMin) * 45)), 'gocce']); if (!v.basta) vita.push([14, 'cala']); this.vita = vita.sort((a, b) => a[0] - b[0])[0] || null; this.Pv = v.P * Math.min(1, m.ap * 1.05); this.fine = this.Pv < inc.P * .998 ? 'fiacca' : 'ok'; }
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const e = this.esito, rotto = e && !['ok', 'fiacca'].includes(e); if (this.subito) { if (!e && this.t > .9) { this.esito = 'colpo'; this.eventi.push('schianto'); } if (e) this.cede = Math.min(1, this.cede + dt * 2); return; }
    this.giri += ((rotto ? (e === 'cala' ? .3 : 0) : 1) - this.giri) * Math.min(1, dt * 1.6); this.a += this.giri * dt * 20; if (rotto) { this.cede = Math.min(1, this.cede + dt * 1.6); return; } if (e) return; if (cmd.durata && this.giri > .75) { this.lt += dt; this.prog = Math.min(D.ore, 10 ** (Math.log10(D.ore) * this.lt / 5)); this.dif = this.vita ? Math.min(1, this.prog / this.vita[0]) : 0; if (this.vita && this.prog >= this.vita[0]) { this.prog = this.vita[0]; this.esito = this.vita[1]; this.eventi.push(this.esito === 'cala' ? 'stop' : 'schianto'); } else if (this.prog >= D.ore) this.esito = this.fine; }
  }
  risultato() { return { n: this.prog, m: { ...this.m }, Pv: this.Pv }; }
}
export const riassunto = i => `Impianto a vapore per ${POSTI[i.posto]}: ${i.P} kW elettrici, caldaia fino a ${i.pm} bar e ${i.Qm} kW, condensatore fino a ${String(i.pcm).replace('.', ',')} bar.`;
