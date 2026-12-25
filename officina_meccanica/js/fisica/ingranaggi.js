// Fisica dell'ingranaggio cilindrico a denti diritti: nessuna grafica. mm, N, N·m, kW.
import { DATI as D, CLIENTI } from '../missioni/ingranaggi-dati.js';
import { dado } from './casuale.js';
export const MODULI = [1.5, 2, 2.5, 3, 4, 5], TG = Math.tan(D.alfa * Math.PI / 180), DENTI1 = Array.from({ length: 29 }, (_, i) => 12 + i), DENTI2 = Array.from({ length: 141 }, (_, i) => 20 + i);
export const momento = (kW, n) => 9550 * kW / n, giocoDi = (A, a0) => 2 * (A - a0) * TG, distanzaPer = (j, a0) => a0 + j / 2 / TG;
const massa = (m, z, f) => Math.PI / 4 * (m * z) ** 2 * 10 * m * 7.85e-6 * f;
export const mcd = (a, b) => b ? mcd(b, a % b) : a;
export function verifica(inc, c) {
  const { m, z1, z2 } = c, a0 = m * (z1 + z2) / 2, i = z2 / z1, M1 = momento(inc.kW, inc.n1), d1 = m * z1, d2 = m * z2, Ft = 2000 * M1 / d1, Fr = Ft * TG, C0 = D.C[m], C = C0, K = C / Ft, n2 = inc.n1 / i, giriOk = Math.abs(n2 / inc.n2 - 1) <= D.tolleranzaGiri, s = a0 - inc.a;
  const perche = Math.abs(s) > D.corsa + 1e-9 ? `L’interasse viene ${String(+a0.toFixed(2)).replace('.', ',')} mm, ma la scatola è fatta per ${inc.a} mm.` : '';
  const o = { a0, i, M1, d1, d2, da1: m * (z1 + 2), da2: m * (z2 + 2), Ft, Fr, C, C0, K, n2, M2: M1 * i, giriOk, perche, entra: !perche, regge: K >= D.sicurezza * .985, sotto: z1 < D.zMin, gioco: D.gioco(m) };
  o.peso = +(massa(m, z1, 1) + massa(m, z2, .6)).toFixed(2); o.costo = Math.round(9 + (z1 + z2) * .22 + (d1 + d2) * m * .035); o.ok = o.entra && o.regge && !o.sotto && giriOk; return o;
}
export function soluzioni(inc) { const o = []; for (const m of MODULI) for (const z1 of DENTI1) { if (Math.abs(z1 * (1 + inc.n1 / inc.n2) * m / 2 - inc.a) > 4 * m + 4) continue; for (const z2 of DENTI2) { if (Math.abs(m * (z1 + z2) / 2 - inc.a) > D.corsa) continue; const c = { m, z1, z2 }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, primo: mcd(z1, z2) === 1 }); } } return o; }
export function incarico(numero, livello = 'guidato') {
  for (let k = 0; k < 2000; k++) {
    const r = dado(numero * 7013 + k * 90001 + (livello === 'libero' ? 29 : 13)), n1 = r.scegli([960, 1450, 1450]), m = r.scegli([2, 2.5, 3, 4]), z1 = r.intero(18, 25), z2 = Math.round(z1 * (2 + r.n() * 2.4)), a = m * (z1 + z2) / 2; if (a !== Math.round(a) || a < 80 || a > 190 || m * z2 > 300) continue;
    const kWs = [1.1, 1.5, 2.2, 3, 4, 5.5, 7.5, 11, 15, 18.5, 22].filter(p => { const K = D.C[m] / (2000 * momento(p, n1) / (m * z1)); return K >= 3.05 && K < 4.4; }); if (!kWs.length) continue;
    const inc = { numero, livello, kW: r.scegli(kWs), n1, n2: Math.round(n1 * z1 / z2), a, cliente: r.intero(0, 2), guasto: r.n() < .5 ? 'P' : 'R' }, s = soluzioni(inc); if (s.length < 2) continue;
    // il vecchio ingranaggio: entrava nella scatola, ma con denti troppo piccoli
    const vm = MODULI.filter(x => x < m).reverse(); let v = null; for (const x of vm) { const b = Math.round(2 * a / x / (1 + z2 / z1)), c = { m: x, z1: b, z2: Math.round(2 * a / x) - b }; if (DENTI1.includes(b) && DENTI2.includes(c.z2)) { const w = verifica(inc, c); if (w.entra && w.K < 2.8) { v = c; break; } } } if (!v) continue;
    inc.vecchio = v; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v, c) => !x || (x.tipo === 'peso' ? v.peso <= x.max : x.tipo === 'primo' ? mcd(c.z1, c.z2) === 1 : v.costo <= x.max);
export function vincoloPer(inc, v, c) { const s = soluzioni(inc), p = Math.ceil(inc.minimi.peso * 10.3) / 10, q = Math.ceil(inc.minimi.costo * 1.03), y = x => verifica(inc, x.cfg); return [{ tipo: 'primo', testo: 'Usura uniforme: z₁ e z₂ senza divisori comuni.' }, { tipo: 'peso', max: p, testo: `Scatola leggera: ruote per al massimo ${String(p).replace('.', ',')} kg.` }, { tipo: 'costo', max: q, testo: `Il preventivo è stretto: al massimo ${q} €.` }].map((x, i, l) => l[(i + inc.numero) % 3]).find(x => !rispetta(x, v, c) && s.some(w => rispetta(x, y(w), w.cfg))) || null; }
export const PASSO = 1 / 120;
// Prova: il motore solleva il carico. Tenendo premuto i sollevamenti scorrono veloci
export class Prova {
  constructor(inc, cfg, j) { const v = this.v = verifica(inc, cfg), [a, b] = v.gioco; Object.assign(this, { inc, cfg, j }); this.t = 0; this.a1 = 0; this.giri = 0; this.prog = 0; this.lt = 0; this.alto = 0; this.caldo = 25; this.esito = null; this.rotto = 0; this.cade = 0; this.eventi = ['avvio'];
    const N = D.cicli, vita = []; if (!v.regge) vita.push([Math.max(2, .9 * N * Math.min(1, v.K / 3) ** 7), 'rotto']); if (v.sotto) vita.push([N * .3, 'sottotaglio']); if (j < a * .9) vita.push([N * (j <= 0 ? .0008 : .02), 'stretto']); if (j > b * 1.1) vita.push([N * .12 * Math.min(1, b / j), 'largo']); this.vita = vita.sort((x, y) => x[0] - y[0])[0] || null; }
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const vivo = !this.esito || ['ok', 'giri'].includes(this.esito); this.giri += ((vivo ? 1 : 0) - this.giri) * Math.min(1, dt * (vivo ? 2.4 : 14)); this.a1 += 5 * this.giri * dt; const v = this.v, stretto = this.j < v.gioco[0] * .9; this.caldo += ((stretto ? 150 : 48) * this.giri + 25 * (1 - this.giri) - this.caldo) * Math.min(1, dt * .7); if (this.rotto) this.cade = Math.min(1, this.cade + dt * 1.8);
    if (vivo) this.alto = .5 - .5 * Math.cos(this.a1 * .16); if (cmd.durata && !this.esito && this.giri > .9) { this.lt += dt; this.prog = Math.min(D.cicli, 10 ** (Math.log10(D.cicli) * this.lt / 5)); if (this.vita && this.prog >= this.vita[0]) { this.prog = this.vita[0]; this.esito = this.vita[1]; this.rotto = this.esito === 'stretto' ? 0 : 1; this.eventi.push('schianto'); } else if (this.prog >= D.cicli) this.esito = v.giriOk ? 'ok' : 'giri'; }
  }
  risultato() { return { cicli: this.prog, j: this.j }; }
}
export const riassunto = i => `${CLIENTI[i.cliente]}: motore da ${String(i.kW).replace('.', ',')} kW a ${i.n1} giri/min, tamburo a ${i.n2} giri/min, interasse ${i.a} mm.`;
