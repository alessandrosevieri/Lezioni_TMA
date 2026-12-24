// Fisica dei cuscinetti: nessuna grafica. Forze in N, C in kN, durate in ore.
import { DATI as D } from '../missioni/cuscinetti-dati.js';
import { torcente, flettente } from './albero.js';
import { dado } from './casuale.js';
export const sigla = (serie, foro) => `${serie}${String(foro).padStart(2, '0')}`, foroDi = codice => codice * 5, voce = s => D.catalogo[s];
export function fattori(Fa, C0kN) { const q = 14 * Fa / (C0kN * 1000), t = D.fattori; if (q <= t[0][0]) return { e: t[0][1], Y: t[0][2] }; for (let i = 1; i < t.length; i++) if (q <= t[i][0]) { const f = (q - t[i - 1][0]) / (t[i][0] - t[i - 1][0]), z = k => +(t[i - 1][k] + (t[i][k] - t[i - 1][k]) * f).toFixed(2); return { e: z(1), Y: z(2) }; } return { e: .44, Y: 1 }; }
export const reazioniDi = inc => { const AB = inc.B - inc.A; return { A: Math.abs(inc.Q * (inc.B - inc.xP) / AB), B: Math.abs(inc.Q * (inc.xP - inc.A) / AB) }; };
export const equivalente = (Fr, Fa, e, Y) => Fa / Fr <= e ? Fr : Math.max(Fr, D.X * Fr + Y * Fa);
export const L10 = (C, P) => (C * 1000 / P) ** 3, inOre = (L, n) => L * 1e6 / (60 * n), milioni = (ore, n) => 60 * n * ore / 1e6;
// c = { A: serie, B: serie, foro: codice, prot: '', '2Z', '2RS', vinc: 'A' | 'B' }, mont = { A: 'interno', B: ... }
export function verifica(inc, c, mont = {}, ore = D.ore) {
  const R = reazioniDi(inc), amb = D.ambienti[inc.amb][c.prot], L = milioni(ore, inc.n), out = { montabile: foroDi(c.foro) === inc.d, L, R, ore };
  for (const s of ['A', 'B']) { const b = voce(sigla(c[s], c.foro)), Fr = R[s], Fa = c.vinc === s ? inc.Fa : 0, P = equivalente(Fr, Fa, inc.e, inc.Y), base = inOre(L10(b.C, P), inc.n), male = mont[s] && mont[s] !== 'interno', vita = base * amb * (male ? D.montaggioSbagliato : 1); out[s] = { b, sigla: sigla(c[s], c.foro), Fr, Fa, P, Creq: P * Math.cbrt(L) / 1000, base, vita, s0: b.C0 * 1000 / Math.max(Fr, .6 * Fr + .5 * Fa), causa: base < ore ? 'fatica' : male && base * D.montaggioSbagliato < ore ? 'montaggio' : 'sporco' }; }
  const pr = D.protezioni.find(p => p.id === c.prot).eur; out.costo = +(out.A.b.eur + out.B.b.eur + 2 * pr).toFixed(1); out.peso = +(out.A.b.m + out.B.b.m).toFixed(3); out.debole = out.A.vita <= out.B.vita ? 'A' : 'B'; out.ok = out.montabile && out.A.vita >= ore - 1e-6 && out.B.vita >= ore - 1e-6; out.okCarico = out.A.base >= ore && out.B.base >= ore; out.sede = Math.max(out.A.b.D, out.B.b.D); return out;
}
export function soluzioni(inc, ore = D.ore) { const o = []; for (const A of [60, 62, 63]) for (const B of [60, 62, 63]) for (const p of D.protezioni) for (const vinc of ['A', 'B']) { const c = { A, B, foro: inc.d / 5, prot: p.id, vinc }, v = verifica(inc, c, {}, ore); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, sede: v.sede }); } return o; }
export function incarico(numero, livello = 'guidato') {
  for (let k = 0; k < 500; k++) {
    const r = dado(numero * 5003 + k * 70001 + (livello === 'libero' ? 17 : 9)), d = r.scegli([25, 30, 35, 40]), n = r.intero(24, 145) * 10, xP = r.scegli([.15, .20, .25]), mezzo = r.n() < .25, A = mezzo ? .05 : +(xP + r.scegli([.10, .15, .20])).toFixed(3), B = r.scegli([.60, .65, .70]);
    const Dp = r.scegli([200, 250, 315]), kW = r.scegli([2.2, 3, 4, 5.5, 7.5, 11]), Mt = torcente(kW, n), lib = livello === 'libero', Q = lib ? D.fattoreCinghia * 2 * Mt / (Dp / 1000) : r.intero(60, 420) * 10, Fa = r.intero(30, 160) * 10;
    if (Q < 600 || Q > 4500) continue; const inc = { numero, livello, d, n, xP, A, B, Dp, kW, Mt, Q, Fa, amb: r.scegli(['pulito', 'polvere', 'acqua']), cliente: 0, mezzo }; Object.assign(inc, fattori(Fa, voce(sigla(62, d / 5)).C0)); inc.cliente = inc.amb === 'polvere' ? 1 : inc.amb === 'acqua' ? 2 : r.scegli([0, 3]);
    const s = soluzioni(inc); if (s.length < 3) continue; const facile = verifica(inc, { A: 60, B: 60, foro: d / 5, prot: '2RS', vinc: 'A' }); if (facile.okCarico) continue;
    inc.vecchio = { A: 60, B: 60, foro: d / 5, prot: inc.amb === 'pulito' ? '2Z' : '', vinc: r.n() < .85 ? 'B' : 'A' }; const v = verifica(inc, inc.vecchio); if (v.A.base >= D.ore && v.B.base >= D.ore) continue; inc.guasto = v.debole; if (Math.max(v.A.vita, v.B.vita) < Math.min(v.A.vita, v.B.vita) * 1.4) continue;
    inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)), sede: Math.min(...s.map(x => x.sede)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v) => !x || (x.tipo === 'costo' ? v.costo <= x.max : x.tipo === 'sede' ? v.sede <= x.max : v.peso <= x.max);
export function vincoloPer(inc, v) { const s = soluzioni(inc), m = inc.minimi, kg = Math.ceil(m.peso * 105) / 100; return [{ tipo: 'costo', max: Math.ceil(m.costo), testo: `Il preventivo è stretto: al massimo ${Math.ceil(m.costo)} €.` }, { tipo: 'sede', max: m.sede, testo: `La sede è piccola: diametro esterno al massimo ${m.sede} mm.` }, { tipo: 'peso', max: kg, testo: `Macchina portatile: i due cuscinetti insieme al massimo ${String(kg).replace('.', ',')} kg.` }].map((x, i, l) => l[(i + (inc.seme ?? Math.round(inc.Q))) % 3]).find(x => !rispetta(x, v) && s.some(y => rispetta(x, y))) || null; }
// Rumore letto dallo stetoscopio nel punto x (mm/s): due sorgenti più il fondo della macchina
export function rumore(inc, x, danni) { let s = .6; for (const k of ['A', 'B']) s += danni[k] * 9 * Math.exp(-(((x - inc[k]) / .07) ** 2)); return s + .5 * Math.exp(-(((x - inc.xP) / .06) ** 2)); }
// Carico sulle singole sfere (quota del radiale), angolo misurato dalla direzione del carico
export const quotaSfera = fi => Math.max(0, Math.cos(fi)) ** 1.5;

export const PASSO = 1 / 240;
export class Prova {
  constructor(inc, cfg, mont, ore = D.ore) { Object.assign(this, { inc, cfg, mont, target: ore, vc: verifica(inc, cfg, mont, ore) }); this.v = { Mt: inc.Mt, Q: inc.Q, G: 0, R: inc.Q }; this.acc = { limite: 90 }; this.t = 0; this.ang = 0; this.giri = 0; this.q = 1; this.ore = 0; this.lt = 0; this.danno = { A: 0, B: 0 }; this.temp = { A: 22, B: 22 }; this.fase = 'gira'; this.esito = null; this.eventi = ['avvio']; this.perm = 0; this.sbatte = 0; this.cade = 0; this.incl = 0; }
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const nom = this.inc.n / 60 * 2 * Math.PI, vis = Math.min(1, 20 / nom), gira = !this.esito; this.giri += ((gira ? 1 : 0) - this.giri) * Math.min(1, dt * (gira ? 1.6 : 5)); this.ang += nom * vis * this.giri * dt;
    if (cmd.durata && !this.esito && this.giri > .9) { this.lt += dt; this.ore = Math.min(this.target, 10 ** (Math.log10(this.target) * this.lt / 5.5)); for (const s of ['A', 'B']) { this.danno[s] = Math.min(1, this.ore / this.vc[s].vita); if (this.danno[s] >= 1 && !this.esito) { this.esito = this.vc[s].causa; this.guasto = s; this.ore = this.vc[s].vita; this.eventi.push('grippa'); } } if (!this.esito && this.ore >= this.target) { this.esito = 'ok'; this.eventi.push('ok'); } }
    for (const s of ['A', 'B']) { const x = this.danno[s], obiettivo = 22 + this.giri * (18 + 14 * Math.min(1, this.vc[s].P / (this.vc[s].b.C * 160))) + (x > .5 ? (x - .5) * 2 * 60 : 0) + (this.guasto === s ? 45 : 0); this.temp[s] += (obiettivo - this.temp[s]) * Math.min(1, dt * 1.6); }
  }
}

export const riassunto = i => `Albero da ${i.d} mm a ${i.n} giri/min, ${i.livello === 'libero' ? `motore da ${String(i.kW).replace('.', ',')} kW con puleggia da ${i.Dp} mm` : `cinghia che tira ${Math.round(i.Q)} N`}, spinta assiale ${i.Fa} N, ${D.ambienti[i.amb].nome}.`;
