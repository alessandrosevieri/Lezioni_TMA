// Gantt, cammino critico (CPM) e tempi incerti (PERT). Ore dal momento in cui la macchina si ferma.
import { DATI as D, MACCHINE } from '../missioni/gantt-dati.js';
import { dado } from './casuale.js';
import { area } from './statistica.js';
export const LET = [...'ABCDEFGH'], AIUTI = LET.filter(k => !D.soli.includes(k));
export const lavoro = (inc, k) => MACCHINE[inc.mac].lavori[k], prima = (inc, k) => [...lavoro(inc, k)[2]], dopo = (inc, k) => LET.filter(q => prima(inc, q).includes(k));
export const atteso = e => (e.a + 4 * e.m + e.b) / 6, sigma = e => (e.b - e.a) / 6, fi = z => .5 + area(z), max = (l, v = 0) => Math.max(v, ...l);
// Durate con le scelte fatte: gruppo già pronto al posto della revisione, seconda persona su un lavoro
export function durate(inc, c) { const o = {}; for (const k of LET) { const e = k === 'C' && c.rid === 'scorta' ? D.scorta : inc.st[k], q = c.rin === k ? .5 : 1; o[k] = { t: atteso(e) * q, s: sigma(e) * q }; } return o; }
export function cammini(inc) { const o = [], va = (k, l) => { const n = dopo(inc, k); if (!n.length) o.push(l); for (const q of n) va(q, [...l, q]); }; for (const k of LET) if (!prima(inc, k).length) va(k, [k]); return o; }
const somma = (l, d) => l.reduce((x, k) => x + d[k].t, 0), radice = (l, d) => Math.sqrt(l.reduce((x, k) => x + d[k].s ** 2, 0));
// Andata: date al più presto. Ritorno: date al più tardi. L'ordine alfabetico rispetta già le precedenze
export function rete(inc, d) {
  const n = {}; for (const k of LET) { const ES = max(prima(inc, k).map(q => n[q].EF)); n[k] = { ES, EF: ES + d[k].t }; } const Te = max(LET.map(k => n[k].EF));
  for (const k of [...LET].reverse()) { const LF = Math.min(Te, ...dopo(inc, k).map(q => n[q].LS)); n[k].LF = LF; n[k].LS = LF - d[k].t; n[k].sl = n[k].LS - n[k].ES; }
  const cam = cammini(inc).map(l => ({ l, t: somma(l, d), s: radice(l, d) })).sort((a, b) => b.t - a.t || b.s - a.s); return { n, Te, cam, crit: cam[0].l, sc: cam[0].s };
}
export function verifica(inc, c) {
  const d = durate(inc, c), r = rete(inc, d), T = inc.T + c.ini, P = Math.min(...r.cam.map(q => fi((T - q.t) / q.s))) * 100;
  const costo = Math.round(LET.reduce((x, k) => x + atteso(inc.st[k]), 0) * D.paga + (c.rin === 'no' ? 0 : D.chiamata + d[c.rin].t * D.paga) + (c.rid === 'scorta' ? inc.eurS : 0) + c.ini * inc.perd);
  const o = { d, ...r, T, P, costo, peso: r.Te, perche: '' }; o.tempo = P >= inc.pm - .2; o.dentro = r.Te <= T + 1e-9; o.economico = costo <= inc.bud; o.ok = o.tempo && o.economico; return o;
}
export function soluzioni(inc) { const o = []; for (const rin of ['no', ...AIUTI]) for (const rid of ['revisione', 'scorta']) for (const ini of D.anticipi) { const cfg = { rin, rid, ini }, v = verifica(inc, cfg); if (v.ok) o.push({ cfg, costo: v.costo, peso: v.Te, P: v.P }); } return o; }
function stima(r, t) { if (t <= 2) return { a: t - .5, m: t, b: t + .5 }; const s = [[1, 1], ...(t > 3 ? [[2, 2], [1, 7]] : []), ...(t > 4 ? [[2, 8]] : [])], [g, h] = r.scegli(s), m = t - (h - g) / 6; return { a: m - g, m, b: m + h }; }
export function incarico(numero, livello = 'guidato') {
  for (let k = 0; k < 40000; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 173 : 131)), inc = { numero, livello, mac: numero % 3, st: {} }; for (const q of LET) inc.st[q] = stima(r, r.intero(...D.ore[q]));
    const w = { rin: 'no', rid: 'revisione', ini: 0 }, d = durate(inc, w), R = rete(inc, d); if (R.cam[0].t - R.cam[1].t < 1) continue;
    const X = R.crit.filter(q => inc.st[q].m !== d[q].t), Y = LET.filter(q => R.n[q].sl >= 3 && !D.soli.includes(q)); if (!X.length || !Y.length) continue;
    Object.assign(inc, { X: r.scegli(X), Y: r.scegli(Y), pm: r.scegli([84, 90, 95]), eurS: 50 * r.intero(4, 16), perd: 20 * r.intero(6, 15), T: Math.round(R.Te) + r.intero(-4, 1), bud: 1e9 });
    let s = soluzioni(inc); if (!s.length || verifica(inc, w).tempo) continue; const m = Math.min(...s.map(q => q.costo)); inc.bud = Math.ceil(m * (1.05 + r.n() * .07) / 50) * 50; s = soluzioni(inc); if (s.length < 2 || s.length > 25) continue;
    // Com'è andata l'ultima volta: un ritardo piccolo su un lavoro critico, uno più grande dove c'era margine
    const g = r.scegli(R.crit.filter(q => !D.soli.includes(q))), d1 = r.intero(1, 2), d2 = Math.min(R.n[inc.Y].sl, d1 + r.intero(1, 3)); if (d2 <= d1 || dopo(inc, inc.Y).some(q => q !== 'H' && prima(inc, q).includes(g)) || R.Te + d1 <= inc.T) continue;
    const vero = {}; for (const q of LET) vero[q] = { t: d[q].t + (q === g ? d1 : q === inc.Y ? d2 : 0), s: 0 }; const V = rete(inc, vero); if (Math.abs(V.Te - R.Te - d1) > 1e-6) continue;
    Object.assign(inc, { vecchio: w, guasto: g, d1, d2, vero, reale: V.n, fineReale: V.Te, minimi: { costo: m, peso: Math.min(...s.map(q => q.peso)) } }); return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v, c) => !x || (x.tipo === 'p' ? v.P >= x.min - .2 : x.tipo === 'ini' ? c.ini <= x.max : v.costo <= x.max);
export function vincoloPer(inc, v, c) {
  const s = soluzioni(inc).map(x => ({ c: x.cfg, v: verifica(inc, x.cfg) })), p = [90, 95, 98].find(q => q > inc.pm && q > v.P + .2), q = inc.minimi.costo + 5;
  return [p && { tipo: 'p', min: p, testo: `Cliente importante: in tempo almeno ${p} volte su 100.` }, { tipo: 'costo', max: q, testo: `Il capo taglia le spese: al massimo ${q} €.` }, { tipo: 'ini', max: 0, testo: 'La produzione non si può fermare prima: nessun anticipo.' }].map((x, i, l) => l[(i + inc.numero) % 3]).find(x => x && !rispetta(x, v, c) && s.some(w => rispetta(x, w.v, w.c))) || null;
}
// Un piano è l'ora di inizio di ogni lavoro. Controlla vuoti e lavori messi troppo presto
// Un lavoro messo più tardi del possibile fissa da solo l'inizio di quelli dopo
export function piano(inc, c, pos) {
  const v = verifica(inc, c), T = v.T, p = {}; let presto = null; for (const k of LET) { p[k] = pos?.[k] ?? v.n[k].ES; const f = max(prima(inc, k).map(q => p[q] + v.d[q].t)); if (p[k] < f - .01 && (!presto || p[k] < p[presto])) presto = k; }
  const fine = max(LET.map(k => p[k] + v.d[k].t)); let P = v.P, C = v.Te, s = v.sc; for (const q of v.cam) for (let i = 0; i < q.l.length; i++) { if (i && p[q.l[i]] < max(prima(inc, q.l[i]).map(k => p[k] + v.d[k].t)) + .01) continue; const l = q.l.slice(i), t = p[l[0]] + somma(l, v.d), g = radice(l, v.d), x = fi((T - t) / g) * 100; if (x <= P + 1e-9) { P = x; C = t; s = g; } } if (P === v.P) { const q = v.cam.reduce((a, b) => (T - b.t) / b.s < (T - a.t) / a.s ? b : a); C = q.t; s = q.s; }
  return { p, presto, fine, P, C, s };
}
export const zeta = p => { let a = -4, b = 4; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (fi(m) < p) a = m; else b = m; } return a; };
export const PASSO = 1 / 120; const VEL = 2.6;   // ore di fermo al secondo
export class Prova {
  // m.pos: ora di inizio di ogni striscia sulla lavagna
  constructor(inc, cfg, m = {}) {
    const v = this.v = verifica(inc, cfg); Object.assign(this, { inc, cfg, m }); const q = this.q = piano(inc, cfg, m.pos); this.t = 0; this.h = 0; this.prog = 0; this.nf = 0; this.fr = {}; this.dentro = 0; this.esito = null; this.eventi = ['avvio']; this.subito = null;
    this.fine = q.presto ? 'attesa' : q.P >= inc.pm - .2 ? v.economico ? 'ok' : 'caro' : v.tempo ? 'buco' : v.dentro ? 'rischio' : 'tardi'; this.stop = q.presto ? q.p[q.presto] : q.fine; this.tot = this.stop / VEL + (q.presto ? .3 : 4);
    const r = dado(inc.numero * 977 + 5), z = Array.from({ length: D.prove }, (_, i) => q.C + q.s * zeta((i + .5) / D.prove)); for (let i = z.length - 1; i > 0; i--) { const j = r.intero(0, i);[z[i], z[j]] = [z[j], z[i]]; } this.z = z;
  }
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; if (this.esito || !cmd.durata) return; this.lt = (this.lt || 0) + dt; this.prog = Math.min(100, this.lt / this.tot * 100);
    if (this.h < this.stop) { this.h = Math.min(this.stop, this.h + VEL * dt); if (this.h >= this.stop && !this.q.presto) this.eventi.push(this.stop <= this.v.T + 1e-9 ? 'riparte' : 'tardi'); return; }
    if (this.q.presto) { this.esito = 'attesa'; this.eventi.push('stop'); this.prog = 100; return; }
    const n = Math.min(D.prove, Math.floor((this.lt - this.stop / VEL) / 3.6 * D.prove)); while (this.nf < n) { const x = this.z[this.nf++], k = Math.ceil(x * 2 - 1e-9) / 2; this.fr[k] = (this.fr[k] || 0) + 1; if (x <= this.v.T + 1e-9) this.dentro++; } if (this.nf >= D.prove) { this.esito = this.fine; this.prog = 100; this.eventi.push('stop'); }
  }
  risultato() { return { n: this.nf, h: this.h, fine: this.q.fine, P: this.q.P, presto: this.q.presto, pos: this.q.p, fr: this.fr, dentro: this.dentro }; }
}
export const riassunto = i => `Fermo de${MACCHINE[i.mac].nome.replace(/^la /, 'lla ').replace(/^il /, 'l ')}: entro ${i.T} ore, almeno ${i.pm} volte su 100, al massimo ${i.bud} €.`;
