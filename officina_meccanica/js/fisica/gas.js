// Fisica del cuscino d'aria. mm, kg, bar assoluti (rel = relativi), K.
import { DATI as D, PEZZI } from '../missioni/gas-dati.js';
import { dado } from './casuale.js';
export const CLASSI = Object.keys(D.classi).map(Number), K = t => t + 273.15, area = d => Math.PI * d * d / 4, pAss = (m, d) => D.p0 + 10 * m * D.g / area(d);
export function verifica(inc, c) {
  const p1 = pAss(inc.m1, c.D), p2 = pAss(inc.m1 + inc.m2, c.D), k = K(inc.Tc) / K(inc.Ta), h2 = c.h * p1 / p2, had = c.h * (p1 / p2) ** (1 / D.gamma), o = { A: area(c.D), p1, p2, k, h2, had, h3: c.h * k, p4: p2 * k, giu: c.h - h2, su: c.h * (k - 1), colpo: c.h - had, Tad: K(inc.Ta) * (p2 / p1) ** (1 - 1 / D.gamma) - 273.15, giriOk: true, perche: c.D > inc.Dm ? `Sotto il banco ci sta un cilindro fino a Ø${inc.Dm}.` : '' };
  o.p4r = o.p4 - D.p0; o.regge = o.giu <= inc.smax * 1.005; o.fermo = o.su <= inc.smax * 1.005; o.tiene = o.p4r <= c.pn * 1.002; o.morbido = o.colpo >= inc.smin * .995; o.peso = +(c.D ** 2 * .00022 * (1 + c.pn / 20) + c.h * c.D * 1.1e-4 * (1 + c.pn / 12) + 2).toFixed(1); o.costo = Math.round(30 + c.D * .9 + c.h * c.D * 6e-4 + D.classi[c.pn]); o.ok = !o.perche && o.regge && o.fermo && o.tiene && o.morbido; return o;
}
export function soluzioni(inc) { const o = []; for (const d of D.alesaggi) for (const h of D.altezze) for (const pn of CLASSI) { const c = { D: d, h, pn }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso }); } return o; }
export function incarico(numero, livello = 'guidato') {
  const g = dado(numero * 7919 + (livello === 'libero' ? 5 : 3)).n() < .5 ? 'affonda' : 'sfiata';
  for (let k = 0; k < 6000; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 149 : 103)), inc = { numero, livello, m1: r.intero(4, 24) * 25, m2: r.intero(4, 30) * 25, Ta: r.scegli([5, 10, 15, 20]), Tc: r.scegli([35, 40, 45, 50]), smax: r.scegli([25, 30, 40, 50, 60, 80]), smin: r.scegli([5, 8, 10, 15, 20]), Dm: r.scegli([125, 160, 200, 250]), pezzo: r.intero(0, 3) }; if (inc.smin > inc.smax * .55) continue; const s = soluzioni(inc); if (s.length < 3 || s.length > 40) continue;
    const b = s.reduce((x, y) => y.costo < x.costo ? y : x).cfg; let v = null; if (g === 'affonda') for (const h of D.altezze) { const c = { ...b, h }, w = verifica(inc, c); if (h > b.h && w.giu > inc.smax * 1.35 && w.tiene && !v) v = c; } if (g === 'sfiata') for (const d of [...D.alesaggi].reverse()) for (const pn of [...CLASSI].reverse()) { const c = { ...b, D: d, pn }, w = verifica(inc, c); if (!v && d <= b.D && pn <= b.pn && w.p4r > pn * 1.12 && w.p2 - D.p0 < pn * .99 && w.regge && w.morbido) v = c; } if (!v) continue;
    inc.vecchio = v; inc.guasto = g; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v) => !x || (x.tipo === 'giu' ? v.giu <= x.max : x.tipo === 'peso' ? v.peso <= x.max : v.costo <= x.max);
export function vincoloPer(inc, v) { const s = soluzioni(inc), g = Math.ceil(Math.min(...s.map(x => verifica(inc, x.cfg).giu)) * 1.03), q = Math.ceil(inc.minimi.costo * 1.02), p = Math.ceil(inc.minimi.peso * 10.2) / 10; return [{ tipo: 'giu', max: g, testo: `Lavoro di precisione: sotto il pezzo può scendere al massimo ${g} mm.` }, { tipo: 'costo', max: q, testo: `Il preventivo è stretto: al massimo ${q} €.` }, { tipo: 'peso', max: p, testo: `Banco mobile: cilindro al massimo da ${String(p).replace('.', ',')} kg.` }].map((x, i, a) => a[(i + inc.numero) % 3]).find(x => !rispetta(x, v) && s.some(y => rispetta(x, verifica(inc, y.cfg)))) || null; }
export const PASSO = 1 / 120;
// Legge dei gas per il cuscino: altezza con pressione p (assoluta) e temperatura T (K), partendo da h1, p1, T1
export const altezza = (h1, p1, T1, p, T) => h1 * p1 / p * T / T1;
export class Prova {
  // m: { liv: errore di quota a banco vuoto, mm, ad aria fredda }
  constructor(inc, cfg, m = {}) { const v = this.v = verifica(inc, cfg); Object.assign(this, { inc, cfg, m: { liv: 0, ...m } }); this.t = 0; this.prog = 0; this.lt = 0; this.cede = 0; this.car = 0; this.T = K(inc.Ta); this.Te = K(inc.Ta); this.p = v.p1; this.h = cfg.h + this.m.liv; this.h1 = this.h; this.esito = null; this.eventi = ['avvio']; this.subito = Math.abs(this.m.liv) > D.tolleranza ? 'storta' : !v.morbido ? 'dura' : !v.regge ? 'affonda' : v.p2 - D.p0 > cfg.pn ? 'sfiata' : null; this.vita = !v.tiene ? [4, 'sfiata'] : !v.fermo ? [8, 'sale'] : null; }
  // Prima la posa del pezzo: rapida (adiabatica), poi l'aria cede calore (isoterma). Dopo passano i giorni: di giorno sole, di notte fresco
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const e = this.esito, v = this.v, i = this.inc; if (e) { if (e !== 'ok') this.cede = Math.min(1, this.cede + dt * 1.6); return; } const T0 = K(i.Ta);
    if (this.t < 3) { const c0 = this.car; this.car = Math.min(1, Math.max(0, (this.t - .4) / .28)); if (c0 === 0 && this.car > 0) this.eventi.push('posa'); const p = this.p, q = v.p1 + (v.p2 - v.p1) * this.car; this.T *= (q / p) ** (1 - 1 / D.gamma); this.p = q; this.T += (T0 - this.T) * dt * (this.car >= 1 && this.t > .9 ? 1.9 : 0); }
    else { if (this.subito) { this.fine(this.subito); return; } if (!cmd.durata) return; this.lt += dt; this.prog = Math.min(D.giorni, 10 ** (Math.log10(D.giorni) * this.lt / 5)); const sole = .5 - .5 * Math.cos(this.lt * 5), caldo = T0 + (K(i.Tc) - T0) * sole; this.sole = sole; this.T = caldo; this.blocco = Math.floor(this.lt * 5 / 6.2832) % 2; this.pv = v.p2 * caldo / T0; if (this.vita && this.prog >= this.vita[0] && sole > .97) { this.fine(this.vita[1]); return; } if (this.prog >= D.giorni && sole < .05 || this.lt > 7.5) this.esito = 'ok'; }
    this.h = altezza(this.h1, v.p1, T0, this.p, this.T);
  }
  fine(e) { this.esito = e; this.eventi.push(e === 'sfiata' ? 'sfiata' : e === 'dura' ? 'schianto' : 'stop'); }
  risultato() { return { n: this.prog, m: { ...this.m } }; }
}
export const riassunto = i => `Banco da ${i.m1} kg con ${PEZZI[i.pezzo]} da ${i.m2} kg: da ${i.Ta} a ${i.Tc} °C, si muove al massimo di ${i.smax} mm e cede almeno ${i.smin} mm, cilindro fino a Ø${i.Dm}.`;
