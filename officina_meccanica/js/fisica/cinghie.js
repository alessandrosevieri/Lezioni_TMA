// Fisica della trasmissione a cinghie trapezoidali: nessuna grafica. Lunghezze in mm, forze in N, potenze in kW.
import { DATI as D, MACCHINE } from '../missioni/cinghie-dati.js';
import { dado } from './casuale.js';
export const velocita = (d, n) => Math.PI * d * n / 60000, lunghezza = (I, d, Dg) => 2 * I + 1.57 * (Dg + d) + (Dg - d) ** 2 / (4 * I), avvolgimento = (I, d, Dg) => 180 - 57 * (Dg - d) / I;
export const effettivo = (I, Lu, L) => I + (Lu - L) / 2, tratto = (I, d, Dg) => Math.sqrt(I * I - ((Dg - d) / 2) ** 2), frecciaGiusta = t => D.freccia * t / 100;
// interasse in cui la cinghia è appena tesa: qui la formula della lezione si risolve esattamente
export function interasseDi(Lu, d, Dg) { const b = Lu - 1.57 * (Dg + d); return (b + Math.sqrt(Math.max(0, b * b - 2 * (Dg - d) ** 2))) / 4; }
export function Cgamma(a) { const t = D.Cg; if (a <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (a <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (a - t[i - 1][0]) / 10; return 1; }
export const pesoPuleggia = (d, z) => +((d / 100) ** 2 * (.55 + .32 * z)).toFixed(2), costoPuleggia = (d, z) => Math.round(7 + d * .075 + z * d * .035), costoCinghia = L => Math.round(3 + L / 220);
// c = { d: puleggia motore, D: puleggia macchina, L: cinghia di catalogo, z: numero di cinghie }
export function verifica(inc, c, T0 = null, leva = false) {
  const { n1, I } = inc, L = lunghezza(I, c.d, c.D), Ie = effettivo(I, c.L, L), I0 = interasseDi(c.L, c.d, c.D), al = avvolgimento(Ie, c.d, c.D), v = velocita(c.d, n1), Cg = Cgamma(al), CL = D.CL[c.L], Pb = D.Pb[n1][c.d], Pd = c.D / c.d > 1.2 ? D.Pd[n1] : 0, Pa = (Pb + Pd) * Cg * CL, Pc = inc.kW * inc.Fs, nz = Pc / Pa, n2 = n1 * c.d / c.D, t = tratto(I0, c.d, c.D), fr = frecciaGiusta(t);
  // tensione statica di un ramo secondo il metodo dei cataloghi: serve per non slittare
  const cent = D.massaMetro * v * v, T0r = 500 * (2.5 - Cg) / Cg * Pc / (c.z * v) + cent, fMin = forzaA(T0r, fr, t), fMax = fMin * 1.5;
  const Imin = I - D.corsa, Imax = I + D.corsa, Im = I0 - .0075 * c.L, tocca = (c.d + c.D) / 2 + 12 > Imin, entra = Im >= Imin && I0 + .006 * c.L <= Imax && !tocca && c.D <= inc.Dmax, giriOk = Math.abs(n2 / inc.n2 - 1) <= D.tolleranzaGiri;
  const o = { L, Ie, I0, Im, al, v, Cg, CL, Pb, Pd, Pa, Pc, nz, serve: Math.ceil(nz - 1e-9), i: c.D / c.d, n2, t, fr, T0r, cent, fMin, fMax, entra, tocca, giriOk, F: 1000 * Pc / v, Fu: 1000 * inc.kW / v };
  o.costo = costoPuleggia(c.d, c.z) + costoPuleggia(c.D, c.z) + c.z * costoCinghia(c.L); o.peso = +(pesoPuleggia(c.d, c.z) + pesoPuleggia(c.D, c.z) + c.z * c.L / 1000 * D.massaMetro).toFixed(2); o.sovraC = c.z < nz * .985; o.ok = entra && giriOk && c.z >= nz * .985;
  if (T0 != null) { const u = (T0 - cent) / (T0r - cent); o.T0 = T0; o.aderenza = u; o.slitta = u < .9; o.tiro = 2 * T0 * c.z * Math.sin(al * Math.PI / 360); const tir = T0 / T0r; o.vitaCinghia = leva ? 260 : 2 * D.ore * (c.z / nz / .985) ** 7 / 2 * 1.02 * (tir > 1.75 ? 1.75 / tir : 1); o.vitaCusc = 2.2 * D.ore * Math.min(1, (1.7 / tir) ** 3) * (tir > 1.75 ? .44 : 1); o.sovra = c.z < nz * .985; o.troppa = tir > 1.75; o.strappo = leva; }
  return o;
}
// spinta a metà del tratto libero t con freccia y: due rami di fune con tensione T
export const forzaA = (T, y, t) => 4 * T * y / Math.hypot(t, 2 * y);
export const frecciaDa = (T, f, t) => { let y = 0; for (let i = 0; i < 12; i++) y = f * Math.hypot(t, 2 * y) / (4 * Math.max(1, T)); return y; };
// tensione data dalla posizione del motore: la cinghia si allunga pochissimo
export function tensione(c, I) { const e = (lunghezza(I, c.d, c.D) - c.L) / c.L; return e > 0 ? D.rigidezza * e : 0; }
export function interassePer(c, T) { const L = c.L * (1 + T / D.rigidezza); return interasseDi(L, c.d, c.D); }
export const lasco = (c, I) => Math.max(0, c.L - lunghezza(I, c.d, c.D));

export function soluzioni(inc) { const o = []; for (const d of D.motrici) for (const G of D.pulegge) { if (G < d || G > inc.Dmax || Math.abs(inc.n1 * d / G / inc.n2 - 1) > D.tolleranzaGiri) continue; for (const L of D.lunghezze) for (const z of D.numeri) { const c = { d, D: G, L, z }, v = verifica(inc, c); if (v.ok) { o.push({ cfg: c, costo: v.costo, peso: v.peso, z, Dg: G }); break; } } } return o; }
export function incarico(numero, livello = 'guidato') {
  for (let k = 0; k < 800; k++) {
    const r = dado(numero * 6007 + k * 80021 + (livello === 'libero' ? 23 : 11)), n1 = r.scegli([960, 1450, 1450, 2900]), kW = r.scegli([2.2, 3, 4, 5.5, 7.5]), mac = r.intero(0, 3), turno = r.intero(0, 2), Fs = D.Fs[MACCHINE[mac].classe].v[turno], d0 = r.scegli([80, 90, 100, 112, 125]), G0 = r.scegli(D.pulegge.filter(x => x >= d0 * 1.4 && x <= d0 * 3.2 && x <= 280));
    const n2 = Math.round(n1 * d0 / G0 / 5) * 5, I = Math.max(Math.round((G0 + 3 * d0) / 2 / 10) * 10 + 10 * r.intero(0, 14), Math.ceil((d0 + G0) / 20) * 10 + 70); if (I > 560) continue;
    const inc = { numero, livello, n1, kW, mac, turno, Fs, n2, I, Dmax: Math.max(G0, r.scegli([224, 250, 280, 315])) }, s = soluzioni(inc); if (s.length < 4) continue; const min = s.reduce((a, b) => b.costo < a.costo ? b : a); if (min.z < 2) continue;
    const vic = D.lunghezze.reduce((a, b) => Math.abs(b - lunghezza(I, d0, G0)) < Math.abs(a - lunghezza(I, d0, G0)) ? b : a), base = { d: d0, D: G0, L: vic, z: 1 }, vb = verifica(inc, base); if (!vb.entra || vb.nz > 4.6) continue;
    // la vecchia trasmissione: una cinghia in meno del necessario, e tesa male in uno dei due modi
    const z = Math.max(1, Math.ceil(vb.nz) - 1); if (z >= vb.nz * .94) continue; inc.vecchio = { ...base, z }; inc.guasto = r.n() < .55 ? 'lenta' : 'tesa'; const w = verifica(inc, inc.vecchio); inc.Tv = w.T0r * (inc.guasto === 'lenta' ? .38 : 2.3); inc.cliente = mac;
    inc.minimi = { costo: min.costo, peso: Math.min(...s.map(x => x.peso)), z: Math.min(...s.map(x => x.z)), Dg: Math.min(...s.map(x => x.Dg)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v, c) => !x || (x.tipo === 'costo' ? v.costo <= x.max : x.tipo === 'z' ? c.z <= x.max : c.D <= x.max);
export function vincoloPer(inc, v, c) { const s = soluzioni(inc), m = inc.minimi, q = Math.ceil(m.costo * 1.04); return [{ tipo: 'costo', max: q, testo: `Il preventivo è stretto: al massimo ${q} €.` }, { tipo: 'z', max: Math.max(m.z, c.z - 1), testo: `Il mozzo è corto: al massimo ${Math.max(m.z, c.z - 1)} ${Math.max(m.z, c.z - 1) === 1 ? 'cinghia' : 'cinghie'}.` }, { tipo: 'D', max: m.Dg, testo: `Il carter è basso: puleggia grande al massimo ${m.Dg} mm.` }].map((x, i, l) => l[(i + inc.numero) % 3]).find(x => !rispetta(x, v, c) && s.some(y => rispetta(x, y, y.cfg))) || null; }

export const PASSO = 1 / 240;
// Prova sotto carico. Il carico sale, poi le ore scorrono veloci finché si tiene premuto
export class Prova {
  constructor(inc, cfg, T0, leva = false) { Object.assign(this, { inc, cfg, T0, leva, vc: verifica(inc, cfg, T0, leva) }); this.t = 0; this.a1 = 0; this.a2 = 0; this.giri = 0; this.g2 = 0; this.carico = 0; this.ore = 0; this.lt = 0; this.slitt = 0; this.caldo = 22; this.cusc = 22; this.fumo = 0; this.rotta = 0; this.esito = null; this.eventi = ['avvio']; }
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const { inc, cfg, vc } = this, n = inc.n1 / 60 * 2 * Math.PI, vis = Math.min(1, 24 / n), gira = !this.esito || this.esito === 'ok' || this.esito === 'giri'; this.giri += ((gira ? 1 : 0) - this.giri) * Math.min(1, dt * (gira ? 2 : 4)); if (this.giri > .999) this.giri = 1;
    const vuole = this.demo ? 1 : cmd.durata && this.giri > .9 ? 1 : this.ore > 0 ? this.carico : 0; this.carico += (vuole - this.carico) * Math.min(1, dt * 2.2);
    // quanta parte della potenza passa: oltre l'aderenza la cinghia slitta sulla puleggia piccola
    const chiede = this.carico * (inc.Fs > 1.25 ? 1 + .06 * Math.sin(this.t * 19) : 1), s = this.rotta ? 1 : this.demo && inc.guasto === 'tesa' ? D.scorrimento : chiede > vc.aderenza / .9 ? Math.min(.55, .06 + (chiede - vc.aderenza / .9) * .8) : D.scorrimento * this.carico; this.slitt += (s - this.slitt) * Math.min(1, dt * 9); this.g2 = this.giri * (1 - this.slitt);
    this.a1 += n * vis * this.giri * dt; this.a2 += n * vis * this.g2 * cfg.d / cfg.D * dt; const forte = this.slitt > .04 && !this.rotta;
    this.caldo += ((forte ? 150 : 34) * this.giri + 22 * (1 - this.giri) - this.caldo) * Math.min(1, dt * (forte ? .55 : .8)); this.fumo = forte ? Math.min(1, Math.max(0, (this.caldo - 70) / 50)) : Math.max(0, this.fumo - dt * .5);
    const dc = this.demo ? (inc.guasto === 'tesa' ? .9 : 0) : Math.min(1, this.ore / vc.vitaCusc); this.cusc += ((this.giri * (vc.troppa ? 62 : 38) + (1 - this.giri) * 22 + (dc > .5 && (vc.troppa || this.demo) ? (dc - .5) * 90 : 0)) - this.cusc) * Math.min(1, dt * 1.3); if (this.demo) return;
    if (forte && this.carico > .5) { this.ko = (this.ko || 0) + dt; if (this.ko > 2.6 && !this.esito) { this.esito = 'slitta'; this.eventi.push('fuma'); } return; }
    if (cmd.durata && !this.esito && this.carico > .93) { this.lt += dt; this.ore = Math.min(D.ore, 10 ** (Math.log10(D.ore) * this.lt / 5)); const c = vc.vitaCinghia, b = vc.vitaCusc, m = Math.min(c, b); if (m < D.ore && this.ore >= m) { this.ore = m; if (c <= b) { this.esito = this.leva ? 'strappata' : 'sovraccarico'; this.rotta = 1; this.eventi.push('strappo'); } else { this.esito = 'tesa'; this.eventi.push('grippa'); } } else if (this.ore >= D.ore) { this.esito = vc.giriOk ? 'ok' : 'giri'; this.eventi.push('ok'); } }
    if (this.rotta) this.cade = Math.min(1, (this.cade || 0) + dt * 1.6);
  }
}
export const riassunto = i => `Motore da ${String(i.kW).replace('.', ',')} kW a ${i.n1} giri/min, ${MACCHINE[i.mac].nome} a ${i.n2} giri/min, ${D.turni[i.turno]} al giorno (F_s ${String(i.Fs.toFixed(1)).replace('.', ',')}), interasse ${i.I} mm, puleggia grande fino a ${i.Dmax} mm.`;
