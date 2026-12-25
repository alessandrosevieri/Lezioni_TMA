// Fisica di tirante, perno e colonnine: nessuna grafica. mm, N, N/mm².
import { DATI as D, CARICHI } from '../missioni/trazione-dati.js';
import { dado } from './casuale.js';
export const cerchio = d => Math.PI * d * d / 4, corona = (D0, s) => Math.PI / 4 * (D0 ** 2 - (D0 - 2 * s) ** 2), TUBI = Object.keys(D.tubi), S0 = cerchio(D.provetta);
export function verifica(inc, c) {
  const F = inc.massa * D.g, T = F / 2, sa = inc.Rm / D.sicurezza, ta = sa / Math.sqrt(3), St = cerchio(c.dt), Sp = cerchio(c.dp), Sc = corona(...D.tubi[c.tubo]), st = F / St, tp = 4 / 3 * T / Sp, sc = T / Sc, tR = inc.Rm / Math.sqrt(3);
  const o = { F, T, sa, ta, St, Sp, Sc, st, tp, sc, Kt: inc.Rm / st, Kp: tR / tp, Kc: inc.Rm / sc, St0: F / sa, Sp0: 4 / 3 * T / ta, Sc0: T / sa, dL: F * D.lungoTirante / St / D.E, perche: '', giriOk: true };
  o.K = Math.min(o.Kt, o.Kp, o.Kc); o.primo = o.K === o.Kt ? 'trazione' : o.K === o.Kp ? 'taglio' : 'compressione'; const m = s => s * 7.85e-6; o.peso = +(m(St) * 260 + m(Sp) * 90 + 2 * m(Sc) * 460).toFixed(2); o.costo = Math.round(10 + (St * .05 + Sp * .06 + Sc * .09)); o.ok = o.K >= D.sicurezza * .985; return o;
}
export function soluzioni(inc) { const o = []; for (const dt of D.diametri) for (const dp of D.diametri) for (const tubo of TUBI) { const c = { dt, dp, tubo }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso }); } return o; }
export function incarico(numero, livello = 'guidato') {
  for (let k = 0; k < 900; k++) {
    const r = dado(numero * 9011 + k * 60013 + (livello === 'libero' ? 37 : 19)), massa = r.intero(8, 48) * 100, Rm = r.scegli([360, 420, 510, 600, 700]), inc = { numero, livello, massa, Rm, Re: Math.round(Rm * (.58 + .08 * r.n()) / 5) * 5, carico: r.intero(0, 3) }; const lim = (l, f) => l.findIndex(x => verifica(inc, f(x)).ok); const base = { dt: 30, dp: 30, tubo: '50x5' }, a = lim(D.diametri, x => ({ ...base, dt: x })), b = lim(D.diametri, x => ({ ...base, dp: x })), c = lim(TUBI, x => ({ ...base, tubo: x })); if (a < 2 || b < 2 || c < 2 || a > 10 || b > 10) continue;
    const g = r.scegli(['trazione', 'taglio', 'compressione']), v = { dt: D.diametri[a], dp: D.diametri[b], tubo: TUBI[c] }; if (g === 'trazione') v.dt = D.diametri[a - 2]; if (g === 'taglio') v.dp = D.diametri[b - 2]; if (g === 'compressione') v.tubo = TUBI[Math.max(0, c - 2)]; const w = verifica(inc, v); if (w.ok || w.primo !== g || w.K < 1.15) continue;
    // anche gli altri due pezzi sono un poco scarsi, così vanno ricalcolati tutti
    for (const [k2, L, i] of [['dt', D.diametri, a], ['dp', D.diametri, b], ['tubo', TUBI, c]]) if (r.n() < .5) { const q = { ...v, [k2]: L[i - 1] }, z = verifica(inc, q); if (z.primo === g) Object.assign(v, q); }
    inc.vecchio = v; inc.guasto = g; const s = soluzioni(inc); inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v, c) => !x || (x.tipo === 'peso' ? v.peso <= x.max : x.tipo === 'uguali' ? c.dt === c.dp : v.costo <= x.max);
export function vincoloPer(inc, v, c) { const s = soluzioni(inc), p = Math.ceil(inc.minimi.peso * 102) / 100, q = inc.minimi.costo + 1; return [{ tipo: 'uguali', testo: 'Magazzino vuoto: tirante e perno si ricavano dallo stesso tondo, stesso diametro.' }, { tipo: 'peso', max: p, testo: `Telaio leggero: al massimo ${String(p).replace('.', ',')} kg.` }, { tipo: 'costo', max: q, testo: `Il preventivo è stretto: al massimo ${q} €.` }].map((x, i, l) => l[(i + inc.numero) % 3]).find(x => !rispetta(x, v, c) && s.some(w => rispetta(x, w, w.cfg))) || null; }
// Diagramma carichi-allungamenti della provetta: x in mm (0..FINE), forza in N
export const FINE = 13, PICCO = 9; export function curva(inc, x) { const Fe = inc.Re * S0, Fm = inc.Rm * S0; if (x <= .6) return Fe * x / .6; if (x <= 1.6) return Fe * (1 - .015 * Math.sin((x - .6) * Math.PI)); if (x <= PICCO) { const q = (x - 1.6) / (PICCO - 1.6); return Fe + (Fm - Fe) * (1 - (1 - q) ** 2.4); } const q = (x - PICCO) / (FINE - PICCO); return Fm * (1 - .24 * q ** 1.7); }
export const PASSO = 1 / 120;
// Prova di carico: il coefficiente sale da 0 a 3 finché si tiene premuto
export class Prova {
  constructor(inc, cfg) { this.v = verifica(inc, cfg); Object.assign(this, { inc, cfg }); this.t = 0; this.prog = 0; this.k = 0; this.esito = null; this.cede = 0; this.eventi = []; }
  passo(cmd = {}, dt = PASSO) { this.t += dt; if (this.esito && this.esito !== 'ok') { this.cede = Math.min(1, this.cede + dt * 2.2); this.k *= 1 - dt * 6; return; } if (cmd.durata && !this.esito) { this.prog = Math.min(D.sicurezza, this.prog + dt * D.sicurezza / 5); const K = this.v.K * (this.v.ok ? 1.03 : 1); if (this.prog >= K && !this.v.ok) { this.prog = K; this.esito = this.v.primo; this.eventi.push('schianto'); } else if (this.prog >= D.sicurezza) this.esito = 'ok'; } this.k = this.prog; }
  risultato() { return { k: this.prog }; }
}
export const riassunto = i => `Carico: ${CARICHI[i.carico]}, ${i.massa} kg. Acciaio da provare: R_m = ${i.Rm} N/mm².`;
