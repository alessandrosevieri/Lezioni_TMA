// Fisica della catena a rulli. kW, giri/min, mm, N.
import { DATI as D, MACCHINE } from '../missioni/catena-dati.js';
import { dado } from './casuale.js';
export const PASSI = Object.keys(D.passi), DENTI2 = Array.from({ length: 121 }, (_, i) => 15 + i).filter(z => z <= D.zMax);
export function verifica(inc, c) {
  const p = +c.p, [Cr, kg] = D.passi[c.p], i0 = inc.n1 / inc.n2, i = c.z2 / c.z1, Pc = inc.kW * inc.Cs, v = c.z1 * p * inc.n1 / 60000, F = 1000 * Pc / v, C = Cr * D.file[c.file], cp = inc.I / p, L = (c.z1 + c.z2) / 2 + 2 * cp + ((c.z2 - c.z1) / 2 / Math.PI) ** 2 / cp, D1 = p / Math.sin(Math.PI / c.z1), D2 = p / Math.sin(Math.PI / c.z2);
  const o = { i0, i, Pc, v, F, C, C0: D.sicurezza * F, K: C / F, cp, L, maglie: Math.ceil(L / 2 - 1e-6) * 2, D1, D2, n2: inc.n1 / i, perche: D2 > inc.Dmax ? `La corona viene Ø${Math.round(D2)} mm, ma nel carter ce ne stanno ${inc.Dmax}.` : (D1 + D2) / 2 > inc.I * .92 ? 'Pignone e corona si toccano: servono ruote più piccole.' : '' };
  o.giriOk = Math.abs(o.n2 / inc.n2 - 1) <= D.tolleranza; o.regge = o.K >= D.sicurezza * .985; o.denti = c.z1 >= D.zMin; o.peso = +(o.L * p / 1000 * kg * c.file + (D1 * D1 + D2 * D2 * .45) * p * c.file * 1.9e-6).toFixed(1); o.costo = Math.round(16 + o.L * p / 1000 * kg * c.file * 9 + (c.z1 + c.z2) * p * c.file * .016); o.ok = !o.perche && o.giriOk && o.regge && o.denti; return o;
}
export function soluzioni(inc) { const o = []; for (const p of PASSI) for (const z1 of D.denti1) { const a = z1 * inc.n1 / inc.n2; for (const z2 of DENTI2) if (Math.abs(z2 / a - 1) < .04) for (const file of [1, 2, 3]) { const c = { p, z1, z2, file }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, D2: v.D2, v: v.v }); } } return o; }
export function incarico(numero, livello = 'guidato') {
  const g = dado(numero * 7919 + (livello === 'libero' ? 5 : 3)).n() < .5 ? 'strappa' : 'allunga';
  for (let k = 0; k < 4000; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 103 : 67)), n1 = r.scegli([90, 120, 180, 240, 300, 480]), i = r.intero(16, 42) / 10, mac = r.intero(0, 3), inc = { numero, livello, kW: r.scegli([1.1, 1.5, 2.2, 3, 4, 5.5, 7.5]), n1, n2: Math.round(n1 / i), Cs: MACCHINE[mac][1], I: r.intero(12, 24) * 25, Dmax: r.scegli([260, 320, 400, 480]), mac }; inc.Dmax = Math.min(inc.Dmax, Math.floor(inc.I * .088) * 10); const s = soluzioni(inc); if (s.length < 6 || s.length > 160) continue;
    const b = s.reduce((x, y) => y.costo < x.costo ? y : x).cfg, ip = PASSI.indexOf(b.p); let v = null; if (g === 'strappa') { for (const c of [{ ...b, p: PASSI[ip - 1] }, { ...b, file: b.file - 1 }]) if (c.p && c.file >= 1 && !v) { const w = verifica(inc, c); if (w.K < 8.5 && w.K > 3 && !w.perche) v = c; } } else { const z1 = r.scegli([13, 15]), c = { ...b, z1, z2: Math.round(z1 * n1 / inc.n2) }, w = verifica(inc, c); if (w.giriOk && w.regge && !w.perche) v = c; else { const c2 = { ...c, file: 3 }, w2 = verifica(inc, c2); if (w2.giriOk && w2.regge && !w2.perche) v = c2; } } if (!v || v.z2 < 15 || v.z2 > D.zMax) continue;
    inc.vecchio = v; inc.guasto = g; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v) => !x || (x.tipo === 'peso' ? v.peso <= x.max : x.tipo === 'D' ? v.D2 <= x.max : v.costo <= x.max);
export function vincoloPer(inc, v) { const s = soluzioni(inc), p = Math.ceil(inc.minimi.peso * 10.3) / 10, d = Math.ceil(Math.min(...s.map(x => x.D2)) * 1.02), q = Math.ceil(inc.minimi.costo * 1.03); return [{ tipo: 'peso', max: p, testo: `Trasmissione leggera: al massimo ${String(p).replace('.', ',')} kg.` }, { tipo: 'D', max: d, testo: `C’è poco posto: corona al massimo Ø${d} mm.` }, { tipo: 'costo', max: q, testo: `Il preventivo è stretto: al massimo ${q} €.` }].map((x, i, a) => a[(i + inc.numero) % 3]).find(x => !rispetta(x, v) && s.some(w => rispetta(x, w))) || null; }
// Che cosa succede con m maglie
export const taglio = (v, m) => m < v.L - 1e-6 ? 'corta' : m % 2 ? 'dispari' : m > v.maglie ? 'lunga' : 'ok';
export const PASSO = 1 / 120;
export class Prova {
  constructor(inc, cfg, m) { const v = this.v = verifica(inc, cfg), N = D.ore, vita = [], tg = taglio(v, m); Object.assign(this, { inc, cfg, m }); this.t = 0; this.giri = 0; this.a = 0; this.prog = 0; this.lt = 0; this.cede = 0; this.usura = 0; this.esito = null; this.eventi = ['avvio']; this.subito = tg === 'corta' ? 'corta' : null; if (!v.regge) vita.push([Math.max(3, .7 * N * (v.K / 10) ** 4), 'strappa']); if (!v.denti) vita.push([.12 * N * (cfg.z1 / 17) ** 6, 'allunga']); if (tg === 'dispari') vita.push([260, 'dispari']); if (tg === 'lunga') vita.push([Math.max(4, 90 / (m - v.maglie)), 'lunga']); this.vita = vita.sort((a, b) => a[0] - b[0])[0] || null; }
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const e = this.esito; if (this.subito) { if (this.t > .5 && !e) { this.esito = this.subito; this.eventi.push('stop'); } return; } const morto = e && !['ok', 'giri'].includes(e); this.giri += ((morto ? 0 : 1) - this.giri) * Math.min(1, dt * (morto ? 5 : 2.4)); this.a += this.giri * dt * 1.1; if (morto) { this.cede = Math.min(1, this.cede + dt * 2.2); return; }
    if (cmd.durata && !e && this.giri > .9) { this.lt += dt; this.prog = Math.min(D.ore, 10 ** (Math.log10(D.ore) * this.lt / 4.6)); this.usura = this.vita && ['allunga', 'lunga'].includes(this.vita[1]) ? Math.min(1, this.prog / this.vita[0]) : 0; if (this.vita && this.prog >= this.vita[0]) { this.prog = this.vita[0]; this.esito = this.vita[1]; this.eventi.push('schianto'); } else if (this.prog >= D.ore) this.esito = this.v.giriOk ? 'ok' : 'giri'; }
  }
  risultato() { return { n: this.prog, m: this.m }; }
}
export const riassunto = i => `Catena per ${MACCHINE[i.mac][0]}: ${String(i.kW).replace('.', ',')} kW a ${i.n1} giri/min, macchina a ${i.n2} giri/min, coefficiente ${String(i.Cs).replace('.', ',')}, interasse ${i.I} mm, corona fino a Ø${i.Dmax} mm.`;
