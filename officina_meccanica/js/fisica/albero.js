// Fisica dell'albero con puleggia: nessuna grafica. x in m dal bordo sinistro, momenti N·m, tensioni N/mm², freccia mm.
import { DATI as D } from '../missioni/albero-dati.js';
import { dado } from './casuale.js';
const RAD = Math.PI / 180;
export const acciaioDi = id => D.acciai.find(a => a.id === id), puleggiaDi = d => D.pulegge.find(p => p.D === d);
export const sigmaAmf = a => a.Rm / D.gradoSicurezza / D.riduzioneFatica;
export const torcente = (kW, n) => 60 * kW * 1000 / (2 * Math.PI * n);
export const ideale = (Mf, Mt) => Math.sqrt(Mf * Mf + .75 * Mt * Mt);
export const Wf = (d, cavo) => { const i = cavo ? d * D.cavo : 0; return Math.PI * (d ** 4 - i ** 4) / (32 * d); };
export const Iz = (d, cavo) => Wf(d, cavo) * d / 2;
export const diametroMin = (Mfid, sigma) => Math.cbrt(32 * Mfid * 1000 / (Math.PI * sigma));
export const posti = () => Array.from({ length: 14 }, (_, i) => +(.05 + i * D.passo).toFixed(3));

// Carico sull'albero: tiro della cinghia ed eventuale volano, composti
export function carico(inc, Dp) {
  const Mt = torcente(inc.kW, inc.n), F = 2 * Mt / (Dp / 1000), Q = D.fattoreCinghia * F, Gp = inc.volano * D.g, b = inc.beta;
  return { Mt, F, Q, G: Gp, R: Math.hypot(Q * Math.cos(b), Q * Math.sin(b) + Gp) };
}
// Reazioni e momento flettente nel punto x per una forza R in xP (trave su A e B)
export const reazioni = (R, xP, A, B) => { const RB = R * (xP - A) / (B - A); return [R - RB, RB]; };
export function flettente(x, R, xP, A, B) { const [RA, RB] = reazioni(R, xP, A, B); return -R * Math.max(0, x - xP) + RA * Math.max(0, x - A) + RB * Math.max(0, x - B); }
export function frecciaPuleggia(R, xP, A, B, EI) {                          // N, m, N·mm²  →  mm
  const L = (B - A) * 1000, a = (xP - A) * 1000, b = (B - xP) * 1000;
  if (a > 0 && b > 0) return R * a * a * b * b / (3 * EI * L); const s = a <= 0 ? -a : -b; return R * s * s * (L + s) / (3 * EI);
}
// Linea elastica completa (mm, + nel verso della forza), per il disegno
export function lineaElastica(R, xP, A, B, EI, N = 80) {
  const L = D.lunghezza, dx = L / N, y = [0]; let t = 0, v = 0; for (let i = 0; i < N; i++) { t += flettente((i + .5) * dx, R, xP, A, B) * 1000 / EI * dx * 1000; v += t * dx * 1000; y.push(v); }
  const a = x => { const q = x / dx, i = Math.min(N - 1, Math.floor(q)); return y[i] + (y[i + 1] - y[i]) * (q - i); }, yA = a(A), yB = a(B);
  return y.map((q, i) => -(q - yA - (yB - yA) * (i * dx - A) / (B - A)));
}
export function verifica(inc, c) {
  const k = carico(inc, c.D), a = acciaioDi(c.acc), p = puleggiaDi(c.D), W = Wf(c.d, c.cavo), EI = D.E * Iz(c.d, c.cavo), mezzo = c.A < inc.xP;
  const libero = x => !inc.occupati.some(o => Math.abs(o - x) < .001), montabile = libero(c.A) && libero(c.B) && c.B - c.A >= D.appoggiMin - 1e-6 && Math.abs(c.A - inc.xP) >= D.distanzaMin - 1e-6 && Math.abs(c.B - inc.xP) >= D.distanzaMin - 1e-6 && c.B > inc.xP;
  const xc = mezzo ? inc.xP : c.A, Mf = Math.abs(flettente(xc, k.R, inc.xP, c.A, c.B)), Mfid = ideale(Mf, k.Mt), sigma = Mfid * 1000 / W, am = sigmaAmf(a), gR = a.Rm / D.riduzioneFatica / sigma;
  const freccia = frecciaPuleggia(k.R, inc.xP, c.A, c.B, EI), area = Math.PI * c.d ** 2 / 4 * (c.cavo ? 1 - D.cavo ** 2 : 1), massa = area * D.lunghezza * 1000 * 7.85e-6, barra = Math.PI * c.d ** 2 / 4 * D.lunghezza * 1000 * 7.85e-6;
  const peso = massa + p.massa, costo = Math.round(barra * a.euro + (c.cavo ? D.costoCavo : 0) + 2 * D.costoSupporto[c.d] + p.costo + (mezzo ? D.costoInMezzo : 0));
  return { ...k, montabile, mezzo, xc, Mf, Mfid, sigma, sigmaF: Mf * 1000 / W, tau: k.Mt * 1000 / (2 * W), am, gR, freccia, W, EI, peso, costo, dmin: diametroMin(Mfid, am), okS: sigma <= am + 1e-9, okF: freccia <= D.frecciaMax + 1e-9, get ok() { return this.montabile && this.okS && this.okF; } };
}
// Lettura del sensore nel punto x, con una frazione q del carico
export function sensore(inc, c, x, q = 1) { const k = carico(inc, c.D), W = Wf(c.d, c.cavo), Mf = Math.abs(flettente(x, k.R, inc.xP, c.A, c.B)) * q, Mt = x > inc.xP ? k.Mt * q : 0; return { Mf, Mt, sigma: ideale(Mf, Mt) * 1000 / W }; }

export function soluzioni(inc) {
  const o = [], ps = posti().filter(x => !inc.occupati.some(q => Math.abs(q - x) < .001));
  for (const A of ps) for (const B of ps) if (B > A) for (const p of D.pulegge) for (const a of D.acciai) for (const d of D.diametri) for (const cavo of [false, true]) { const c = { A, B, D: p.D, d, acc: a.id, cavo }, v = verifica(inc, c); if (!v.montabile) { if (a.id === 's' && d === 20) break; continue; } if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, gR: v.gR, mezzo: v.mezzo }); }
  return o;
}
export function incarico(numero, livello = 'guidato') {
  for (let k = 0; k < 300; k++) {
    const r = dado(numero * 6007 + k * 90001 + (livello === 'libero' ? 11 : 3)), lib = livello === 'libero';
    const inc = { numero, livello, kW: r.scegli([5.5, 7.5, 9, 11, 15]), n: r.intero(24, 66) * 10, xP: r.scegli([.15, .20, .25]), beta: (lib ? r.scegli([15, 20, 25]) : 90) * RAD, volano: lib ? r.intero(35, 60) : 0, cliente: r.intero(0, 3), occupati: [] };
    const q = r.scegli([0, 0, 1, 1, 2]); for (let i = 0; i < q; i++) inc.occupati.push(+(inc.xP + .10 + i * .05).toFixed(3)); if (r.n() < .5) inc.occupati.push(.10); if (r.n() < .3) inc.occupati.push(.70);
    const Mt = torcente(inc.kW, inc.n); if (Mt < 130 || Mt > 420) continue;
    const libPosti = posti().filter(x => !inc.occupati.includes(x)), A = libPosti.find(x => x >= inc.xP + .10 + .001) + (q < 2 ? .05 : 0), A2 = +A.toFixed(3); if (!libPosti.includes(A2)) continue; const B = libPosti.filter(x => x >= A2 + .2).pop(); if (!B) continue;
    // l'albero del cliente si spezza a fatica, senza snervarsi
    const vecchi = D.diametri.map(d => ({ A: A2, B, D: 200, d, acc: 's', cavo: false })).filter(c => { const v = verifica(inc, c); return v.montabile && v.sigma > 100 && v.sigma < 205; }); if (!vecchi.length) continue; inc.vecchio = vecchi[vecchi.length - 1];
    const s = soluzioni(inc).filter(x => x.gR >= D.gradoSicurezza); if (s.length < 40) continue;
    inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  }
  throw new Error('incarico impossibile ' + numero);
}
export function vincoloPer(inc, v, cfg) {
  const s = soluzioni(inc), eur = Math.ceil(inc.minimi.costo * 1.08), kg = Math.ceil(inc.minimi.peso * 1.12), sb = s.filter(x => !x.mezzo).map(x => x.costo);
  return [{ tipo: 'costo', max: eur, testo: `Il preventivo è stretto: al massimo ${eur} €.` }, { tipo: 'peso', max: kg, testo: `Macchina portatile: albero e puleggia, al massimo ${kg} kg.` }, ...(sb.length ? [{ tipo: 'sbalzo', testo: 'La cinghia si cambia spesso: la puleggia deve stare fuori dai supporti.' }] : []), { tipo: 'sicurezza', min: 4, testo: 'Lavora con urti: il grado di sicurezza deve essere almeno 4.' }]
    .find(x => !rispetta(x, v) && s.some(y => rispetta(x, y))) || null;
}
export const rispetta = (x, v) => !x || (x.tipo === 'costo' ? v.costo <= x.max : x.tipo === 'peso' ? v.peso <= x.max : x.tipo === 'sbalzo' ? !v.mezzo : v.gR >= x.min);
export function indice(inc, v, { rotture = 0, misure = 0, previste = 0, prove = 1 } = {}) {
  const voci = { sicurezza: v.ok ? 20 : 0, costo: Math.round(20 * Math.min(1, inc.minimi.costo / v.costo)), peso: Math.round(20 * Math.min(1, inc.minimi.peso / v.peso)), prove: Math.max(0, 20 - 8 * rotture - 4 * Math.max(0, prove - 1 - rotture)), ragionamento: Math.round(10 * Math.min(1, misure) + 10 * Math.min(1, previste)) };
  return { voci, totale: v.ok ? Object.values(voci).reduce((a, b) => a + b, 0) : 0 };
}
// Fatica: curva semplificata. Sotto il limite la durata è infinita.
export const cicli = (sigma, lim) => sigma <= lim ? Infinity : 2e6 * (lim / sigma) ** 5;

// ---- Prova sul banco -------------------------------------------------------
export const PASSO = 1 / 240;
export class Prova {
  constructor(inc, cfg) {
    Object.assign(this, { inc, cfg, v: verifica(inc, cfg), acc: acciaioDi(cfg.acc) }); this.t = 0; this.giri = 0; this.ang = 0; this.q = 0; this.ore = 0; this.lt = 0; this.cricca = 0; this.fase = 'fermo'; this.esito = null; this.eventi = []; this.perm = 0; this.sbatte = 0;
    this.cade = 0; this.cadeV = 0; this.incl = 0; this.angP = 0; this.fermo = false; this.oltre = false; this.C = .60; const r1 = cfg.D / 2000, r2 = Math.max(.026, r1 * inc.n / 1450);
    // corsa della puleggia dopo la rottura: a sbalzo arriva sul motore, fra i supporti resta appesa al supporto
    this.corsa = this.v.mezzo ? (inc.xP - cfg.A) * .35 : inc.beta > 1.2 ? this.C - r1 - r2 - .012 : .40; this.xr = this.v.mezzo ? inc.xP + .034 : cfg.A - .038; this.oreRottura = cicli(this.v.sigma, this.acc.limite) / (60 * inc.n);
  }
  avvia() { if (this.fase === 'fermo') { this.fase = 'gira'; this.eventi.push('avvio'); } }
  get sigma() { return this.v.sigma * this.q; }
  fine(e) { if (!this.esito) { this.esito = e; this.eventi.push(e); this.fase = 'fine'; } }
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const nom = this.inc.n / 60 * 2 * Math.PI, vis = Math.min(1, 26 / nom);                           // sullo schermo l'albero gira al massimo a 4 giri/s
    const gira = this.fase === 'gira' || (this.esito === 'spezzato' && !this.fermo); this.giri += ((gira ? 1 : 0) - this.giri) * Math.min(1, dt * (gira ? 1.6 : 2.2)); const w = nom * vis * this.giri; this.ang += w * dt; this.angP += w * dt * (this.esito === 'spezzato' ? Math.max(0, 1 - this.cade / this.corsa) : 1);
    if (cmd.freno !== undefined) this.q += Math.max(-1.6 * dt, Math.min(1.6 * dt, Math.max(0, Math.min(this.oltre ? 6 : 1, cmd.freno)) - this.q));
    if (this.fase === 'gira' && !this.esito) {
      if (this.sigma >= this.acc.ReL) { this.perm = Math.min(1, this.perm + dt * 2.4); if (this.perm >= 1) this.fine('storto'); }
      this.sbatte = Math.max(0, Math.min(1, (this.v.freccia * this.q / D.frecciaMax - 1) * 2));
      if (cmd.durata && this.q > .98 && this.giri > .9 && !this.oltre) {
        this.lt += dt; this.ore = Math.min(D.durata, 10 ** (4 * this.lt / 5.5)); this.cricca = Math.min(1, this.ore / this.oreRottura);
        if (this.cricca >= 1) { this.ore = this.oreRottura; this.fine('spezzato'); } else if (this.v.freccia > D.frecciaMax && this.ore > 300) this.fine('vibra'); else if (this.ore >= D.durata) this.fine(this.v.okS ? 'ok' : 'margine');
      }
    } else if (this.esito === 'spezzato' && !this.fermo) {                                                       // il pezzo rotto cade, tirato dalla cinghia finché resta tesa
      const tira = Math.max(0, 1 - this.cade / .02) * this.v.R * .5 / 14; this.cadeV += (D.g + tira) * dt; this.cade += this.cadeV * dt; this.incl = Math.min(1, this.cade / this.corsa);
      if (this.cade >= this.corsa) { this.cade = this.corsa; if (this.cadeV > .5) this.eventi.push('schianto'); this.cadeV *= -.28; if (Math.abs(this.cadeV) < .08) { this.cadeV = 0; if (this.giri < .02 || (this.dopo = (this.dopo || 0) + dt) > .5) this.fermo = true; } }
    }
  }
}
