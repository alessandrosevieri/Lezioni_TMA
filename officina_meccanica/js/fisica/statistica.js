// Statistica di un processo di tornitura. Tutto in centesimi di mm rispetto al diametro nominale.
import { DATI as D, USI } from '../missioni/statistica-dati.js';
import { dado } from './casuale.js';
export const MAC = Object.keys(D.macchine);
// Area della curva normale fra la media e z
export const area = z => { const x = Math.abs(z), t = 1 / (1 + .2316419 * x), q = .3989422804 * Math.exp(-x * x / 2) * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return (z < 0 ? -1 : 1) * (.5 - q); };
export const oltre = z => .5 - area(z);
export const gauss = r => { const u = Math.max(1e-9, r.n()), v = r.n(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
// Processo: media a utensile nuovo, dispersione, deriva fra due cambi. La media parte dal centro se il registro compensa lo spostamento
export function verifica(inc, c) {
  const M = D.macchine[c.mac], dr = M.u * c.N / 100, m0 = inc.sp + c.reg, m = m0 + dr / 2, tl = inc.T, parti = 16; let su = 0, giu = 0; for (let i = 0; i < parti; i++) { const x = m0 + dr * (i + .5) / parti; su += oltre((tl - x) / M.s) / parti; giu += oltre((x + tl) / M.s) / parti; }
  const o = { s: M.s, dr, m0, m, su: su * 100, giu: giu * 100, sc: (su + giu) * 100, st: Math.sqrt(M.s ** 2 + dr ** 2 / 12), tp: M.t + D.fermo / c.N, giriOk: true, perche: '' }; o.t = o.tp * D.lotto / 3600; o.buono = o.sc <= inc.pm * 1.002; o.svelta = o.t <= inc.tm * 1.002; const cen = { ...o }; void cen;
  // sola macchina, centrata e con utensile nuovo: serve per dire se la colpa è della dispersione
  o.sola = 200 * oltre(tl / M.s); o.deriva = scarti(M.s, -dr / 2, dr, tl); o.peso = +(40 + { vecchio: 60, cnc: 75, preciso: 90, rettifica: 120 }[c.mac] * .4).toFixed(0) * 1; o.costo = Math.round(120 + M.eur + 26 * D.lotto / c.N / 10 + o.t * 6); o.ok = o.buono && o.svelta; return o;
}
function scarti(s, a, dr, tl) { let q = 0; for (let i = 0; i < 16; i++) { const x = a + dr * (i + .5) / 16; q += (oltre((tl - x) / s) + oltre((x + tl) / s)) / 16; } return q * 100; }
export function soluzioni(inc) { const o = []; for (const mac of MAC) for (const N of D.cambi) for (const reg of D.registri) { if (Math.abs(inc.sp + reg + D.macchine[mac].u * N / 200) > inc.T * .8) continue; const c = { mac, N, reg }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, sc: v.sc }); } return o; }
// Campione di n spine a metà vita utensile; restituisce scarti arrotondati al centesimo
export function campione(inc, c, n, seme = 1, err = 0) { const v = verifica(inc, c), r = dado(inc.numero * 131 + seme * 7907 + 17), o = []; for (let i = 0; i < n; i++) o.push(Math.round(v.m + err + v.st * gauss(r))); return o; }
export const conta = a => { const f = {}; for (const x of a) f[x] = (f[x] || 0) + 1; return f; };
export const somme = a => ({ N: a.length, s1: a.reduce((x, y) => x + y, 0), s2: a.reduce((x, y) => x + y * y, 0) });
export const parametri = a => { const { N, s1, s2 } = somme(a), x = s1 / N; return { x, s: Math.sqrt(Math.max(0, s2 / N - x * x)) }; };
export function incarico(numero, livello = 'guidato') {
  const g = dado(numero * 7919 + (livello === 'libero' ? 5 : 3)).n() < .5 ? 'spostata' : 'larga';
  for (let k = 0; k < 20000; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 173 : 131)), inc = { numero, livello, dn: r.scegli([8, 10, 12, 15, 16, 20]), T: r.scegli([4, 5, 6, 8, 10]), sp: r.scegli([-1, 1]) * r.intero(3, 8), pm: r.scegli([.3, .5, 1, 2]), tm: r.scegli([28, 34, 40, 48, 60, 72]), uso: r.intero(0, 3) }, s = soluzioni(inc); if (s.length < 3 || s.length > 260) continue; const b = s.reduce((x, y) => y.costo < x.costo ? y : x).cfg; let v;
    if (g === 'spostata') { v = { ...b, reg: 0 }; const w = verifica(inc, v); if (w.sc < 12 || b.mac === 'vecchio' && inc.T < 6) continue; } else { const i = MAC.indexOf(b.mac) - 1; if (i < 0) continue; v = { ...b, mac: MAC[i] }; v.reg = Math.round(-inc.sp - D.macchine[v.mac].u * v.N / 200); const w = verifica(inc, v); if (w.sola < Math.max(inc.pm * 2.5, 4) || !w.svelta) continue; }
    inc.vecchio = v; inc.guasto = g; const p = parametri(campione(inc, v, D.campione)); if (g === 'larga' ? Math.abs(p.x) > 1.5 || p.s < inc.T * .34 : Math.abs(p.x) < inc.T * .4 || inc.T - Math.abs(p.x) < p.s * .15 || p.s > inc.T * .8) continue; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v) => !x || (x.tipo === 'sc' ? v.sc <= x.max * 1.002 : x.tipo === 't' ? v.t <= x.max : v.costo <= x.max);
export function vincoloPer(inc, v) { const s = soluzioni(inc).map(x => verifica(inc, x.cfg)), a = Math.max(.1, Math.ceil(Math.min(...s.map(x => x.sc)) * 15) / 10), q = Math.ceil(inc.minimi.costo * 1.01), t = Math.ceil(Math.min(...s.map(x => x.t)) * 1.02); return [{ tipo: 'sc', max: a, testo: `Cliente esigente: al massimo ${String(a).replace('.', ',')}% di scarti.` }, { tipo: 'costo', max: q, testo: `Il preventivo è stretto: al massimo ${q} €.` }, { tipo: 't', max: t, testo: `Turno ridotto: il lotto in ${t} ore.` }].map((x, i, l) => l[(i + inc.numero) % 3]).find(x => !rispetta(x, v) && s.some(w => rispetta(x, w))) || null; }
export const PASSO = 1 / 120;
export class Prova {
  // m: { err: errore di registrazione rimasto, centesimi }
  constructor(inc, cfg, m = {}) { const v = this.v = verifica(inc, cfg); m = { err: 0, ...m }; Object.assign(this, { inc, cfg, m }); const w = this.w = Math.abs(m.err) > D.tolReg ? verifica(inc, { ...cfg, reg: cfg.reg + m.err }) : v; this.r = dado(inc.numero * 977 + 5); this.t = 0; this.prog = 0; this.lt = 0; this.fr = {}; this.nf = 0; this.fuori = 0; this.esito = null; this.eventi = ['avvio']; this.subito = null; const cen = Math.abs(w.m) > Math.max(1, w.s * .45); this.fine = !w.buono ? cen && w.sola <= inc.pm * 3 + 1.5 && Math.abs(w.m) > w.dr * .3 ? 'spostata' : w.deriva - w.sola > w.sola && w.sola <= inc.pm ? 'usura' : cen && w.sola <= inc.pm ? 'spostata' : 'larga' : !w.svelta ? 'lenta' : 'ok'; this.quota = this.fine === 'lenta' ? D.lotto * inc.tm / w.t : D.lotto; }
  // Le spine del lotto cadono nell'istogramma: ne campioniamo circa 400
  passo(cmd = {}, dt = PASSO) { this.t += dt; if (this.esito || !cmd.durata) return; this.lt += dt; this.prog = Math.min(this.quota, 10 ** (Math.log10(D.lotto) * this.lt / 5)); const goal = Math.min(400, 80 * this.lt), M = D.macchine[this.cfg.mac]; while (this.nf < goal) { const x = Math.round(this.w.m0 + this.w.dr * this.r.n() + M.s * gauss(this.r)); this.fr[x] = (this.fr[x] || 0) + 1; this.nf++; if (Math.abs(x) > this.inc.T) this.fuori++; } if (this.prog >= this.quota) { this.esito = this.fine; this.eventi.push('stop'); } }
  risultato() { return { n: this.prog, m: { ...this.m }, sc: this.w.sc, x: this.w.m, fr: this.fr, nf: this.nf }; }
}
export const riassunto = i => `Spine Ø${i.dn} ± ${(i.T / 100).toFixed(2).replace('.', ',')} mm per ${USI[i.uso]}: 10.000 pezzi, al massimo ${String(i.pm).replace('.', ',')}% di scarti, in ${i.tm} ore.`;
