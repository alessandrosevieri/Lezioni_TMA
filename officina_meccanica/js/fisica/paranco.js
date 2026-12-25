// Fisica del paranco con verricello a mano. N, mm, m.
import { DATI as D, CARICHI } from '../missioni/paranco-dati.js';
import { dado } from './casuale.js';
export const TIRI = Object.keys(D.tiri).map(Number), FUNI = Object.keys(D.funi).map(Number);
export function verifica(inc, c) {
  const Q = inc.m * D.g, eta = D.tiri[c.n], T = Q / (c.n * eta), tiro = inc.Fmano * c.b / D.raggio, F = T * D.raggio / c.b, C = D.funi[c.d], s = c.n * inc.h;
  const o = { Q, eta, T, tiro, F, C, C0: D.sicurezza * T, K: C / T, s, giri: s * 1000 / (2 * Math.PI * D.raggio), n0: Q / tiro, perche: '', giriOk: true, L: Q * inc.h, Ls: T * s }; o.forza = F <= inc.Fmano * 1.005; o.lunga = s <= inc.Smax + 1e-9; o.regge = o.K >= D.sicurezza * .985;
  o.peso = +(2.2 + c.n * .55 + s * c.d ** 2 * .0042 + c.b * .0016).toFixed(2); o.costo = Math.round(24 + c.n * 7 + s * c.d ** 2 * .035 + c.b * .02); o.ok = o.forza && o.lunga && o.regge; return o;
}
export function soluzioni(inc) { const o = []; for (const n of TIRI) for (const b of D.manovelle) for (const d of FUNI) { const c = { n, b, d }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, giri: v.giri }); } return o; }
export function incarico(numero, livello = 'guidato') {
  for (let k = 0; k < 900; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 71 : 43)), inc = { numero, livello, m: r.intero(8, 45) * 20, Fmano: r.scegli([120, 150, 180, 200]), h: r.scegli([1, 1.2, 1.5, 1.8, 2, 2.5]), Smax: r.scegli([5, 6, 8, 10]) }, s = soluzioni(inc); if (s.length < 4) continue; inc.carico = inc.m < 280 ? 0 : inc.m < 480 ? 1 : inc.m < 700 ? 2 : 3;
    const g = r.scegli(['pesante', 'fune']), q = s.reduce((a, b) => b.costo < a.costo ? b : a).cfg; let v = null; if (q.n < 3) continue; if (g === 'pesante') v = { ...q, n: q.n - 2 }; else { const d = FUNI.filter(d => d < q.d).pop(); if (d) v = { ...q, d }; } if (!v) continue; const w = verifica(inc, v); if (g === 'pesante' ? w.F < inc.Fmano * 1.12 : !w.forza || !w.lunga || w.regge) continue;
    inc.vecchio = v; inc.guasto = g; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v) => !x || (x.tipo === 'peso' ? v.peso <= x.max : x.tipo === 'giri' ? v.giri <= x.max : v.F <= x.max);
export function vincoloPer(inc, v) { const s = soluzioni(inc), p = Math.ceil(inc.minimi.peso * 10.3) / 10, g = Math.ceil(Math.min(...s.map(x => x.giri)) * 1.02), f = Math.round(inc.Fmano * .8 / 10) * 10; return [{ tipo: 'giri', max: g, testo: `Lavoro veloce: al massimo ${g} giri di manovella.` }, { tipo: 'peso', max: p, testo: `Paranco da portare a mano: al massimo ${String(p).replace('.', ',')} kg.` }, { tipo: 'F', max: f, testo: `Lo userà un altro operatore: forza al massimo ${f} N.` }].map((x, i, a) => a[(i + inc.numero) % 3]).find(x => !rispetta(x, v) && s.some(w => rispetta(x, verifica(inc, w.cfg)))) || null; }
// Passaggi della fune: alto 0, basso 0, alto 1, basso 1… poi il capo fisso
export const passaggi = n => [...Array.from({ length: n }, (_, i) => ({ su: i % 2 === 0, i: Math.floor(i / 2) })), { capo: 1, su: n % 2 === 0 }];
export const PASSO = 1 / 120;
export class Prova {
  constructor(inc, cfg) { const v = this.v = verifica(inc, cfg), N = D.sollevamenti; Object.assign(this, { inc, cfg }); this.t = 0; this.y = 0; this.giro = 0; this.fase = 0; this.prog = 0; this.lt = 0; this.cede = 0; this.esito = null; this.eventi = []; this.max = v.lunga ? 1 : inc.Smax / v.s; this.vita = v.regge ? null : Math.max(2, .85 * N * (v.K / D.sicurezza) ** 5); }
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const e = this.esito; if (e === 'fune') { this.cede = Math.min(1, this.cede + dt * 2.6); return; } if (!this.v.forza) { this.giro = Math.min(.12, this.t * .2); if (this.t > 1.8 && !e) { this.esito = 'pesante'; } return; }
    const q = cmd.durata && !e, da = this.y; if (!this.v.lunga) { if (q) this.y = Math.min(this.max, this.y + dt * .45); if (this.y >= this.max && !e) { this.esito = 'corta'; this.eventi.push('stop'); } } else { if (q || (!e && this.fase % 1 > .01)) this.fase += dt * .8; const u = this.fase % 1; if (!e) this.y = u < .5 ? u * 2 : 2 - u * 2; }
    this.giro += (this.y - da) * this.v.giri; if (q && this.v.lunga) { this.lt += dt; this.prog = Math.min(D.sollevamenti, 10 ** (Math.log10(D.sollevamenti) * this.lt / 5)); if (this.vita && this.prog >= this.vita) { this.prog = this.vita; this.esito = 'fune'; this.eventi.push('schianto'); } else if (this.prog >= D.sollevamenti) this.esito = 'ok'; }
  }
  risultato() { return { n: this.prog, y: this.y }; }
}
export const riassunto = i => `Sollevare ${CARICHI[i.carico]} da ${i.m} kg per ${String(i.h).replace('.', ',')} m, forza della mano ${i.Fmano} N, tamburo da ${D.raggio} mm di raggio che contiene ${i.Smax} m di fune.`;
