// Fisica del puntone: metodo ω. N, mm, N/mm².
import { DATI as D, COSE } from '../missioni/puntone-dati.js';
import { dado } from './casuale.js';
export const SEZ = Object.keys(D.sezioni), VIN = Object.keys(D.vincoli);
export const geo = k => { const [De, s] = D.sezioni[k], di = s ? De - 2 * s : 0; return { De, di, S: Math.PI / 4 * (De * De - di * di), r: Math.sqrt(De * De + di * di) / 4 }; };
export const omega = l => { const i = Math.min(249, Math.floor(l)); return l >= 250 ? D.omega[250] * (l / 250) ** 2 : D.omega[i] + (D.omega[i + 1] - D.omega[i]) * (l - i); };
export function verifica(inc, c) {
  const P = inc.m * D.g, g = geo(c.sez), k = D.vincoli[c.vin][0], l0 = k * inc.l, la = l0 / g.r, w = omega(la), s = w * P / g.S, o = { P, ...g, k, l0, la, w, s, s1: P / g.S, giriOk: true, K: D.collaudo * D.sigma / s, perche: la > 250 ? 'Snellezza oltre 250: un’asta così non è ammessa.' : '' };
  o.regge = s <= D.sigma * 1.015; o.peso = +(g.S * inc.l * 7.85e-6).toFixed(1); o.costo = Math.round(14 + o.peso * 2.6 + D.vincoli[c.vin][1]); o.ok = !o.perche && o.regge; return o;
}
export function soluzioni(inc) { const o = []; for (const sez of SEZ) for (const vin of VIN) { const c = { sez, vin }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, De: v.De }); } return o; }
export function incarico(numero, livello = 'guidato') {
  for (let k = 0; k < 900; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 89 : 53)), inc = { numero, livello, m: r.intero(10, 80) * 100, l: r.intero(12, 30) * 100, cosa: r.intero(0, 3) }, s = soluzioni(inc); if (s.length < 4 || s.length > 17) continue;
    const g = r.scegli(['sbanda', 'storto']), tutte = SEZ.flatMap(sez => VIN.map(vin => ({ sez, vin }))), scarse = tutte.filter(c => { const v = verifica(inc, c); return !v.perche && v.K < 140 && v.K > 55 && v.la > 90; }); let v; if (g === 'sbanda') { if (!scarse.length) continue; v = r.scegli(scarse); } else v = r.scegli(s.filter(x => x.costo < Math.min(...s.map(y => y.costo)) * 1.35)).cfg;
    inc.vecchio = { ...v }; inc.guasto = g; inc.inclina = (g === 'storto' ? 2.6 : .1) * (r.n() < .5 ? -1 : 1); inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v) => !x || (x.tipo === 'peso' ? v.peso <= x.max : x.tipo === 'De' ? v.De <= x.max : v.costo <= x.max);
export function vincoloPer(inc, v) { const s = soluzioni(inc), p = Math.ceil(inc.minimi.peso * 10.3) / 10, d = Math.min(...s.map(x => x.De)), c = Math.ceil(inc.minimi.costo * 1.03); return [{ tipo: 'De', max: d, testo: `C’è poco posto: diametro al massimo ${String(d).replace('.', ',')} mm.` }, { tipo: 'peso', max: p, testo: `Puntone leggero: al massimo ${String(p).replace('.', ',')} kg.` }, { tipo: 'costo', max: c, testo: `Il preventivo è stretto: al massimo ${c} €.` }].map((x, i, a) => a[(i + inc.numero) % 3]).find(x => !rispetta(x, v) && s.some(w => rispetta(x, w))) || null; }
export const PASSO = 1 / 120;
export class Prova {
  constructor(inc, cfg, incl = 0) { const v = this.v = verifica(inc, cfg); Object.assign(this, { inc, cfg, incl }); this.t = 0; this.prog = 0; this.esito = null; this.cede = 0; this.eventi = []; const st = Math.abs(incl) > D.piombo; this.limite = st ? Math.min(v.K, 150) * Math.max(.35, .85 - .12 * Math.abs(incl)) : v.K; this.modo = st && v.K >= 147 ? 'storto' : st && v.K * .8 > this.limite ? 'storto' : 'sbanda'; this.verso = incl < 0 ? -1 : 1; }
  passo(cmd = {}, dt = PASSO) { this.t += dt; if (this.esito) { if (this.esito !== 'ok') this.cede = Math.min(1, this.cede + dt * 3.2); return; } if (cmd.durata) this.prog = Math.min(D.collaudo, this.prog + dt * 32); if (this.prog >= this.limite && this.limite < D.collaudo * .985) { this.prog = this.limite; this.esito = this.modo; this.eventi.push('schianto'); } else if (this.prog >= D.collaudo) this.esito = 'ok'; }
  risultato() { return { n: this.prog, incl: this.incl }; }
}
export const riassunto = i => `Reggere ${COSE[i.cosa]}: ${i.m} kg con un puntone lungo ${i.l} mm, acciaio S235.`;
