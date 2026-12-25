// Geometria e tempi del contorno fresato a CNC. mm, giri/min, mm/min, min.
import { DATI as D, PEZZI } from '../missioni/cncfresa-dati.js';
import { dado } from './casuale.js';
export const FRESE = Object.keys(D.frese).map(Number), denti = d => D.frese[d][0], contorno = i => 2 * (i.L + i.W) - 8 * i.R + 2 * Math.PI * i.R;
export function verifica(inc, c) {
  const M = D.materiali[inc.mat], z = denti(c.d), vt = Math.PI * c.d * c.S / 1000, az = c.F / z / c.S, i = Math.ceil(inc.p / c.a - 1e-9), Lt = contorno(inc) + 2 * c.d, t = i * Lt / c.F + D.posiz, or = inc.verso === 'orario', o = { z, vt, vm: M.vt, S0: 1000 * M.vt / Math.PI / c.d, az, azm: M.az, F0: M.az * z * c.S, i, Lc: contorno(inc), Lt, t, dY: inc.y3 - inc.y2, r: c.d / 2, giriOk: true, perche: '' };
  o.alto = c.zs >= inc.hs + D.margineZ; o.arcoOk = c.arco === (or ? 'G2' : 'G3'); o.latoOk = c.comp === (or ? 'G41' : 'G42'); o.strada = o.arcoOk && o.latoOk; o.registro = Math.abs(c.reg - c.d / 2) < .01; o.fresca = vt <= M.vt * 1.01; o.leggera = az <= M.az * 1.01; o.bassa = c.a <= c.d / 2; o.intera = o.fresca && o.leggera && o.bassa; o.svelto = t <= inc.tm * 1.002; o.peso = +(1.1 + c.d ** 2 * .0032).toFixed(2); o.costo = Math.round(D.frese[c.d][1] + 18 + t * 9); o.ok = o.alto && o.strada && o.registro && o.intera && o.svelto; return o;
}
export function soluzioni(inc) { const o = [], or = inc.verso === 'orario', zs = D.piani.filter(z => z >= inc.hs + D.margineZ); for (const d of FRESE) for (const S of D.giri) { if (Math.PI * d * S / 1000 > D.materiali[inc.mat].vt * 1.01) continue; for (const F of D.tavole) for (const a of D.passate) for (const z of zs) { const c = { d, reg: d / 2, S, F, a, zs: z, arco: or ? 'G2' : 'G3', comp: or ? 'G41' : 'G42' }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, t: v.t }); } } return o; }
export function incarico(numero, livello = 'guidato') {
  const g = dado(numero * 7919 + (livello === 'libero' ? 5 : 3)).n() < .5 ? 'urta' : 'scava';
  for (let k = 0; k < 4000; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 163 : 113)), inc = { numero, livello, mat: r.scegli(['alluminio', 'C40', 'C40', 'inox']), L: r.intero(12, 22) * 10, W: r.intero(8, 14) * 10, R: r.scegli([10, 12, 15, 20, 25]), p: r.scegli([4, 5, 6, 8, 10, 12]), hs: r.scegli([12, 15, 18, 22, 26, 34]), verso: r.scegli(['orario', 'antiorario']), tm: r.scegli([1, 1.5, 2, 3, 4, 5, 6, 8]), pezzo: r.intero(0, 3), x0: r.intero(-20, 20) / 10, y0: r.intero(-20, 20) / 10 }; if (inc.W < 2 * inc.R + 30) continue; inc.y2 = inc.R; inc.y3 = inc.W - inc.R; const s = soluzioni(inc); if (s.length < 8 || s.length > 400) continue;
    const b = s.reduce((x, y) => y.costo < x.costo || (y.costo === x.costo && y.cfg.zs < x.cfg.zs) ? y : x).cfg, altro = b.arco === 'G2' ? 'G3' : 'G2'; inc.vecchio = g === 'urta' ? { ...b, zs: D.piani.filter(z => z < inc.hs - 1).at(-1) } : { ...b, arco: altro }; inc.guasto = g; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v) => !x || (x.tipo === 'tempo' ? v.t <= x.max + 1e-6 : v.costo <= x.max);
export function vincoloPer(inc, v) { const s = soluzioni(inc), t = Math.ceil(Math.min(...s.map(x => x.t)) * 105) / 100, q = Math.ceil(inc.minimi.costo * 1.02), L = [{ tipo: 'tempo', max: t, testo: `Consegna urgente: al massimo ${String(t).replace('.', ',')} minuti a pezzo.` }, { tipo: 'costo', max: q, testo: `Il preventivo è stretto: al massimo ${q} €.` }]; return L.map((x, i) => L[(i + inc.numero) % 2]).find(x => !rispetta(x, v) && s.some(w => rispetta(x, w))) || null; }
// Percorso del centro fresa attorno al pezzo, zero nello spigolo in basso a sinistra. Ritorna punti [x, y] con la lunghezza progressiva
export function percorso(inc, c) {
  const or = inc.verso === 'orario', { L, W, R } = inc, fuori = (c.comp === 'G41') === or ? 1 : -1, e = fuori * c.reg, rov = (c.arco === 'G2') !== or, P = [], A = (cx, cy, r, a, b) => { for (let i = 0; i <= 10; i++) { const t = a + (b - a) * i / 10; P.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } }, q = Math.PI / 2;
  // Quattro raccordi in giro antiorario; il percorso parte dal primo lato scritto nel programma. Arco al contrario: il centro va nello spigolo e il raccordo rientra
  const an = (cx, cy, sx, sy, a) => { P.length = 0; rov ? A(sx, sy, Math.max(.5, R - e), a - Math.PI + q, a - Math.PI) : A(cx, cy, Math.max(.5, R + e), a, a + q); return [...P]; }, bd = an(L - R, R, L, 0, -q), ad = an(L - R, W - R, L, W, 0), as = an(R, W - R, 0, W, q), bs = an(R, R, 0, 0, 2 * q), giro = or ? [as, ad, bd, bs].map(x => [...x].reverse()) : [bd, ad, as, bs]; P.length = 0; P.push([...giro[3].at(-1)], ...giro.flat()); let l = 0; return P.map((p, i) => { if (i) l += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); return [p[0], p[1], l]; });
}
export function lungo(P, u) { const l = u * P.at(-1)[2]; let i = 1; while (i < P.length - 1 && P[i][2] < l) i++; const a = P[i - 1], b = P[i], k = (l - a[2]) / Math.max(1e-6, b[2] - a[2]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
export const PASSO = 1 / 120;
export class Prova {
  // m: { ex, ey: errore dello zero in X e Y, mm }
  constructor(inc, cfg, m = {}) { const v = this.v = verifica(inc, cfg); m = { ex: 0, ey: 0, ...m }; Object.assign(this, { inc, cfg, m }); this.P = percorso(inc, cfg); this.t = 0; this.u = 0; this.giri = 0; this.prog = 0; this.lt = 0; this.cede = 0; this.esito = null; this.eventi = ['avvio']; this.err = Math.max(Math.abs(m.ex), Math.abs(m.ey)); this.subito = !v.alto ? 'urta' : !v.intera ? 'rompe' : !v.strada ? 'scava' : null; this.fine = !v.registro || this.err > D.tolZero ? 'quota' : !v.svelto ? 'lento' : 'ok'; }
  // u: 0..1 avvicinamento in rapido, 1..2 contorno, 2..3 ritorno
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const e = this.esito, s = this.subito; this.giri += ((e && !['ok', 'lento', 'quota'].includes(e) ? 0 : 1) - this.giri) * Math.min(1, dt * 4); if (e) { this.cede = Math.min(1, this.cede + dt * 2.4); return; } const vel = this.u < 1 ? .9 : this.u < 2 ? s ? .34 : .5 : 1.2;
    if (s) { this.u += dt * vel; const stop = s === 'urta' ? .62 : s === 'rompe' ? 1.16 : 1.98; if (this.u >= stop) { this.u = stop; this.esito = s; this.eventi.push(s === 'scava' ? 'stop' : 'schianto'); } return; }
    if (cmd.durata) { this.u += dt * vel; if (this.u >= 3) this.u = 0; this.lt += dt; this.prog = Math.min(D.pezzi, 10 ** (Math.log10(D.pezzi) * this.lt / 5)); if (this.prog >= D.pezzi) this.esito = this.fine; }
  }
  risultato() { return { n: this.prog, m: { ...this.m }, err: this.err, u: this.u }; }
}
export const riassunto = i => `Contornare ${PEZZI[i.pezzo]} in ${D.materiali[i.mat].nome}: ${i.L} × ${i.W} mm, raccordi R${i.R}, profondo ${i.p} mm, percorso ${i.verso}, staffe alte ${i.hs} mm, al massimo ${String(i.tm).replace('.', ',')} min.`;
// Righe del programma con la configurazione scelta
export function programma(inc, c) { const or = inc.verso === 'orario', q = or ? [`X0 Y${inc.W - inc.R}`, `X${inc.R} Y${inc.W} R${inc.R}`, `X${inc.L - inc.R}`] : [`X${inc.L - inc.R} Y0`, `X${inc.L} Y${inc.R} R${inc.R}`, `Y${inc.W - inc.R}`]; return ['G54 G90', `T1 M6 (fresa Ø${c.d})`, `G97 S${c.S} M3`, `G0 Z${c.zs}`, or ? `G0 X-${c.d / 2} Y${inc.R}` : `G0 X${inc.R} Y-${c.d / 2}`, `G1 Z-${c.a} F${c.F}`, `${c.comp} H2 (raggio ${String(c.reg).replace('.', ',')})`, `G1 ${q[0]}`, `${c.arco} ${q[1]}`, `G1 ${q[2]} …`, `G40 G0 Z${c.zs}`, 'M30'].map((r, i) => `N${(i + 1) * 5} ${r}`); }

// Avanzamento u alla fine di ogni riga del programma: le prime tre preparano, poi la macchina si muove
export function fineRighe(P) { const t = P.at(-1)[2]; return [0, 0, 0, .3, .86, 1, 1, 1 + P[1][2] / t, 1 + P[11][2] / t, 2, 2.3, 3]; }
export const rigaDi = (U, u) => { const k = U.findIndex((x, i) => i > 2 && u < x - 1e-6); return k < 0 ? 11 : u <= 0 ? 0 : k; };
// Che cosa fa ogni riga, in parole semplici
export function spiegaRiga(inc, c, k) { const F = String(c.d); return ['Prepara: usa lo zero del pezzo e conta tutte le quote da lì.', `Monta la fresa da ${F} mm.`, `Fa girare la fresa a ${c.S} giri al minuto, in senso orario.`, `Rapido, senza tagliare: la punta scende a ${c.zs} mm sopra il pezzo.`, `Rapido in orizzontale, sempre a ${c.zs} mm di altezza, fino all’inizio del profilo. Che cosa c’è per strada?`, `Entra nel materiale di ${c.a} mm, avanzando a ${c.F} mm al minuto.`, `Sposta la fresa a ${c.comp === 'G41' ? 'sinistra' : 'destra'} del percorso di ${String(c.reg).replace('.', ',')} mm.`, 'Taglia diritto lungo il primo lato.', `Gira sullo spigolo con un arco ${c.arco === 'G2' ? 'orario' : 'antiorario'}.`, 'Taglia il secondo lato. Poi ripete lati e spigoli fino alla partenza.', 'Finito il profilo: alza la fresa in rapido.', 'Fine del programma.'][k]; }
