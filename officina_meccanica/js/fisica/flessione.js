// Fisica della chiave a braccio: flessione del braccio, torsione del gambo. mm, N, N·m, N/mm².
import { DATI as D, RUOTE } from '../missioni/flessione-dati.js';
import { dado } from './casuale.js';
export const Wf = (b, h) => b * h * h / 6, Wt = d => Math.PI * d ** 3 / 16, BRACCI = Object.keys(D.bracci);
export function verifica(inc, c) {
  const [b, h] = D.bracci[c.br], M = inc.M, F = M * 1000 / c.L, sa = inc.Rm / D.sicurezza, ta = sa / Math.sqrt(3), W = Wf(b, h), Wp = Wt(c.d), s = M * 1000 / W, t = M * 1000 / Wp, perche = c.L > inc.Lmax ? `Non c’è spazio per ruotare: il braccio può essere lungo al massimo ${inc.Lmax} mm.` : '';
  const o = { b, h, M, F, sa, ta, W, Wp, s, t, Kf: inc.Rm / s, Kt: inc.Rm / Math.sqrt(3) / t, W0: M * 1000 / sa, Wp0: M * 1000 / ta, L0: M * 1000 / inc.Fmano, perche, giriOk: true, forza: F <= inc.Fmano * 1.01, gradi: M * 1000 * D.gambo / D.G / (Math.PI * c.d ** 4 / 32) * 180 / Math.PI };
  o.d0 = Math.cbrt(16 * o.Wp0 / Math.PI); o.K = Math.min(o.Kf, o.Kt); o.primo = o.Kf <= o.Kt ? 'piegata' : 'torta'; o.peso = +((b * h * c.L + Math.PI / 4 * c.d ** 2 * (D.gambo + 60)) * 7.85e-6).toFixed(2); o.costo = Math.round(8 + o.peso * 7 + c.L * .008); o.ok = !perche && o.forza && o.K >= D.sicurezza * .985; return o;
}
export function soluzioni(inc) { const o = []; for (const L of D.lunghezze) for (const br of BRACCI) for (const d of D.gambi) { const c = { L, br, d }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso }); } return o; }
export function incarico(numero, livello = 'guidato') {
  for (let k = 0; k < 900; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 41 : 23)), M = r.intero(8, 42) * 10, Fmano = r.scegli([200, 250, 300, 350, 400]), ac = r.scegli(Object.keys(D.acciai)), Lmax = r.scegli([600, 800, 1000]), inc = { numero, livello, M, Fmano, ac, Rm: D.acciai[ac], Lmax, posto: r.intero(0, 3) }, s = soluzioni(inc); if (s.length < 4) continue; const L0 = M * 1000 / Fmano; if (L0 < 280) continue;
    const g = r.scegli(['piegata', 'torta']), L = D.lunghezze.find(x => x >= L0), best = s.filter(x => x.cfg.L === L); if (!best.length) continue; const q = best.reduce((a, b) => b.costo < a.costo ? b : a).cfg; let v = null;
    if (g === 'piegata') { const p = D.bracci[q.br], piatto = `${Math.max(...p)}x${Math.min(...p)}`; if (piatto !== q.br) v = { L, br: piatto, d: q.d }; } else { const i = D.gambi.indexOf(q.d); if (i > 1) v = { L, br: q.br, d: D.gambi[i - 2] }; } if (!v) continue; const w = verifica(inc, v); if (w.primo !== g || w.K > 2.6) continue;
    inc.vecchio = v; inc.guasto = g; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v, c) => !x || (x.tipo === 'peso' ? v.peso <= x.max : x.tipo === 'L' ? c.L <= x.max : v.F <= x.max);
export function vincoloPer(inc, v, c) { const s = soluzioni(inc), p = Math.ceil(inc.minimi.peso * 104) / 100, l = Math.min(...s.map(x => x.cfg.L)), f = Math.round(inc.Fmano * .7 / 10) * 10; return [{ tipo: 'peso', max: p, testo: `Chiave leggera: al massimo ${String(p).replace('.', ',')} kg.` }, { tipo: 'L', max: l, testo: `Deve stare nella cassetta: braccio al massimo ${l} mm.` }, { tipo: 'F', max: f, testo: `La userà un altro operatore: forza al massimo ${f} N.` }].map((x, i, a) => a[(i + inc.numero) % 3]).find(x => !rispetta(x, v, c) && s.some(w => rispetta(x, verifica(inc, w.cfg), w.cfg))) || null; }
export const PASSO = 1 / 120;
export class Prova {
  constructor(inc, cfg) { this.v = verifica(inc, cfg); Object.assign(this, { inc, cfg }); this.t = 0; this.prog = 0; this.lt = 0; this.m = 0; this.esito = null; this.cede = 0; this.eventi = []; const K = this.v.K; this.vita = this.v.K < D.sicurezza * .985 ? Math.max(2, .85 * D.serraggi * (K / 3) ** 5) : null; }
  passo(cmd = {}, dt = PASSO) { this.t += dt; if (!this.v.forza) { this.esito = 'corta'; return; } const giu = this.esito && this.esito !== 'ok'; if (giu) { this.cede = Math.min(1, this.cede + dt * 2.4); this.m += (0 - this.m) * dt * 6; return; } const q = cmd.durata && !this.esito; this.fase = (this.fase || 0) + (q ? dt * 7 : 0); this.m = q ? Math.max(0, Math.sin(this.fase)) : this.m * (1 - dt * 5); if (q) { this.lt += dt; this.prog = Math.min(D.serraggi, 10 ** (Math.log10(D.serraggi) * this.lt / 4.6)); if (this.vita && this.prog >= this.vita) { this.prog = this.vita; this.esito = this.v.primo; this.eventi.push('schianto'); } else if (this.prog >= D.serraggi) this.esito = 'ok'; } }
  risultato() { return { n: this.prog }; }
}
export const riassunto = i => `Dado da stringere a ${i.M} N·m (${RUOTE[i.posto]}), forza della mano ${i.Fmano} N, spazio ${i.Lmax} mm, acciaio ${i.ac} con R_m = ${i.Rm} N/mm².`;
