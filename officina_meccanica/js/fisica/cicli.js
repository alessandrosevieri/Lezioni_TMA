// Logica e tempi del ciclo automatico. mm, m/s, s.
import { DATI as D, CICLI } from '../missioni/cicli-dati.js';
import { dado } from './casuale.js';
export const TEC = Object.keys(D.tecniche), cilindri = s => [...new Set(s.map(x => x[0]))], sensore = f => f[0].toLowerCase() + (f[1] === '+' ? '1' : '0');
// Gruppi della cascata: si spezza quando un cilindro ricomparirebbe
export function gruppi(s) { const g = [[]]; for (const f of s) { if (g.at(-1).some(x => x[0] === f[0])) g.push([]); g.at(-1).push(f); } return g; }
// La sequenza è ciclica: se l'ultimo gruppo può unirsi al primo, i gruppi sono uno in meno
export function nGruppi(s) { const g = gruppi(s); if (g.length > 1 && !g.at(-1).some(x => g[0].some(y => y[0] === x[0]))) return g.length - 1; return g.length; }
// Simulazione vera con finecorsa e valvole bistabili. linee: 1 = rete diretta. Ritorna la fase in cui si blocca, o -1
export function blocca(s, linee) {
  const N = s.length, G = gruppi(s), di = []; G.forEach((g, i) => g.forEach(() => di.push(i))); const ng = nGruppi(s), linea = di.map(x => x % ng); if (linee >= ng && ng > 1) return -1; const st = Object.fromEntries(cilindri(s).map(c => [c, s.find(f => f[0] === c)[1] === '+' ? 0 : 1]));
  // comando di ogni fase: il finecorsa della fase precedente; con una sola linea resta attivo finché quel cilindro non si muove
  for (let giro = 0; giro < 2; giro++) for (let k = 0; k < N; k++) { const f = s[k], opp = s.findIndex(x => x[0] === f[0] && x[1] !== f[1]), pre = s[(opp - 1 + N) % N], attivo = st[pre[0]] === (pre[1] === '+' ? 1 : 0), stessa = linee === 1 || linea[opp] % linee === linea[k] % linee; if (attivo && stessa) return k; st[f[0]] = f[1] === '+' ? 1 : 0; } return -1;
}
export function verifica(inc, c) {
  const C = CICLI[inc.ciclo], T = D.tecniche[c.tec], ng = nGruppi(C.s), S = 2 * cilindri(C.s).reduce((a, k) => a + inc.corse[k], 0) / 1000, t = S / c.v + inc.ts, o = { s: C.s, ng, sel: ng - 1, S, t, ora: 3600 / t, t0: 3600 / inc.ora, v0: S / (3600 / inc.ora - inc.ts), giriOk: true, perche: '' };
  o.bl = c.tec === 'plc' ? -1 : blocca(C.s, T.linee); o.libero = o.bl < 0; o.svelto = o.ora >= inc.ora * .995; o.dolce = c.v <= D.vSbatte; o.peso = +(3 + cilindri(C.s).length * 2.1 + (c.tec === 'plc' ? 1.2 : (T.linee - 1) * .7)).toFixed(1); o.costo = Math.round(60 + cilindri(C.s).length * 45 + T.eur + c.v * 30); o.ok = o.libero && o.svelto && o.dolce; return o;
}
export function soluzioni(inc) { const o = []; for (const tec of TEC) for (const v of D.velocita) { const c = { tec, v }, w = verifica(inc, c); if (w.ok) o.push({ cfg: c, costo: w.costo, peso: w.peso, ora: w.ora }); } return o; }
export function incarico(numero, livello = 'guidato') {
  const g = dado(numero * 7919 + (livello === 'libero' ? 5 : 3)).n() < .5 ? 'bloccato' : 'muto';
  for (let k = 0; k < 4000; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 127 : 83)), ciclo = r.intero(0, CICLI.length - 1), C = CICLI[ciclo], corse = Object.fromEntries(cilindri(C.s).map(c => [c, r.scegli([50, 80, 100, 125, 160, 200, 250])])), inc = { numero, livello, ciclo, corse, ts: r.scegli([1, 1.5, 2, 3, 4]), ora: r.intero(12, 80) * 10 }, s = soluzioni(inc); if (s.length < 3 || s.length > 14) continue; const v0 = verifica(inc, { tec: 'plc', v: .5 }).v0; if (!(v0 > .06)) continue; if (g === 'bloccato' && nGruppi(C.s) < 2) continue;
    const b = s.reduce((x, y) => y.costo < x.costo ? y : x).cfg; inc.vecchio = g === 'bloccato' ? { tec: nGruppi(C.s) === 3 && r.n() < .5 ? 'cascata2' : 'diretto', v: b.v } : { ...b }; if (g === 'bloccato' && verifica(inc, inc.vecchio).libero) continue; inc.guasto = g; const f = cilindri(C.s); inc.sordo = f[r.intero(0, f.length - 1)] + '+'; inc.sfas = (r.n() < .5 ? -1 : 1) * (.18 + .12 * r.n()); inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v) => !x || (x.tipo === 'ora' ? v.ora >= x.max * .999 : v.costo <= x.max);
export function vincoloPer(inc, v) { const s = soluzioni(inc), o = Math.floor(Math.max(...s.map(x => x.ora)) * .99 / 10) * 10, q = Math.ceil(inc.minimi.costo * 1.02), L = [{ tipo: 'ora', max: o, testo: `Ordine urgente: almeno ${o} pezzi all’ora.` }, { tipo: 'costo', max: q, testo: `Il preventivo è stretto: al massimo ${q} €.` }]; return L.map((x, i) => L[(i + inc.numero) % 2]).find(x => !rispetta(x, v) && s.some(w => rispetta(x, w))) || null; }
// Posizioni 0..1 dei cilindri lungo il ciclo: u = fasi percorse (anche con decimali)
export function posizioni(s, u) { const p = Object.fromEntries(cilindri(s).map(c => [c, s.find(f => f[0] === c)[1] === '+' ? 0 : 1])), N = s.length, k = Math.floor(u); for (let i = 0; i <= k; i++) { const f = s[i % N], q = i < k ? 1 : u - k, a = f[1] === '+' ? 1 : 0; p[f[0]] = i < k ? a : a * q + (1 - a) * (1 - q); } return p; }
export const giusta = (s, reg) => reg.length === s.length && reg.every((x, i) => x === s[i]);
export const PASSO = 1 / 120;
export class Prova {
  // m: { reg: sequenza registrata, sensori: errore massimo dei finecorsa, sordo: fase che non si sente }
  constructor(inc, cfg, m = {}) { const v = this.v = verifica(inc, cfg); Object.assign(this, { inc, cfg, m }); this.reg = m.reg || v.s; this.t = 0; this.u = 0; this.prog = 0; this.lt = 0; this.cede = 0; this.esito = null; this.eventi = ['avvio']; const err = !giusta(v.s, this.reg), k = this.reg.findIndex((f, i) => f !== v.s[i]); this.stop = err ? [Math.max(0, k) + .7, 'urto'] : null; const so = m.sordo ? v.s.indexOf(m.sordo) + 1 : -1; if (!this.stop) { const l = []; if (so > 0) l.push([so, 'muto']); if (!v.libero) l.push([v.bl, 'bloccato']); this.stop = l.sort((a, b) => a[0] - b[0])[0] || null; } this.subito = this.stop?.[1] || null; this.vita = v.dolce ? null : [Math.max(8, 400 * (D.vSbatte / cfg.v) ** 4), 'sbatte']; }
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const N = this.reg.length, e = this.esito; if (this.subito) { this.u = Math.min(this.stop[0], this.u + dt * 1.5); if (this.u >= this.stop[0]) { this.fermo = (this.fermo || 0) + dt; if (this.fermo > (this.subito === 'urto' ? .05 : 1.2) && !e) { this.esito = this.subito; this.eventi.push(this.subito === 'urto' ? 'schianto' : 'stop'); } } if (e) this.cede = Math.min(1, this.cede + dt * 2); return; }
    if (e && e !== 'ok' && e !== 'lento') { this.cede = Math.min(1, this.cede + dt * 2); return; } if (e) return; if (cmd.durata || this.u % N > .02) { const a = Math.floor(this.u); this.u += dt * (1.6 + 2.2 * Math.min(1, this.lt)); if (Math.floor(this.u) !== a) this.eventi.push('fine'); } if (cmd.durata) { this.lt += dt; this.prog = Math.min(D.cicli, 10 ** (Math.log10(D.cicli) * this.lt / 5)); if (this.vita && this.prog >= this.vita[0]) { this.prog = this.vita[0]; this.esito = 'sbatte'; this.eventi.push('schianto'); } else if (this.prog >= D.cicli) this.esito = this.v.svelto ? 'ok' : 'lento'; }
  }
  risultato() { return { n: this.prog, u: this.u, reg: [...this.reg], sordo: this.m.sordo || null }; }
}
export const testoCiclo = s => s.map(f => f.replace('-', '−')).join(' ');
export const riassunto = i => `${CICLI[i.ciclo].t}: ciclo ${testoCiclo(CICLI[i.ciclo].s)}, corse ${Object.entries(i.corse).map(([k, c]) => `${k} ${c} mm`).join(', ')}, sosta ${String(i.ts).replace('.', ',')} s, almeno ${i.ora} pezzi all’ora.`;
