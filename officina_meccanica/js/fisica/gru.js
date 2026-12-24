// Fisica della gru: nessuna grafica qui dentro. Lunghezze m, forze N, momenti N·m, tensioni N/mm².
import { DATI as D } from '../missioni/gru-dati.js';
import { dado } from './casuale.js';
export const FONDO = .50;                       // altezza del fondo del motore quando è sugli appoggi
const G = D.g, C = D.gru, RAD = Math.PI / 180;
export const braccioDi = id => D.bracci.find(b => b.id === id);
export const sigmaAm = D.acciaio.Rm / D.gradoSicurezza;

// ---- Formule di base ------------------------------------------------------
export const baricentro = (m1, m2, d) => m2 * d / (m1 + m2);
export const inclinazione = (xG, xh) => Math.atan((xG - xh) / D.altezzaGancio);          // rad, + = scende il cambio
export function momentoStabilizzante(gambe, dischi) {
  return G * (C.massa * (gambe - C.baricentro) + dischi * C.massaDisco * (gambe + C.zavorra));
}
export const freccia = (F, a, k, E, I) => F * a * a * (k + a) / (3 * E * I);              // trave con sbalzo a oltre l'appoggio k (N, mm)
export function forzaCilindro(F, e, alfa) {                                               // equilibrio attorno al perno
  const [px, py] = C.piedeCilindro, k = C.attaccoCilindro;
  const ax = k * Math.cos(alfa), ay = C.perno + k * Math.sin(alfa), dx = ax - px, dy = ay - py, L = Math.hypot(dx, dy);
  const braccio = Math.abs((px) * dy - (py - C.perno) * dx) / L;
  return { forza: F * e * Math.cos(alfa) / braccio, braccio, L };
}
export const pressione = F => F / (Math.PI * C.diametroStelo ** 2 / 4) * 10;               // bar

// ---- Incarico: dati realistici, sempre risolvibili ------------------------
export function incarico(numero, livello = 'guidato') {
  for (let k = 0; k < 400; k++) {
    const r = dado(numero * 7919 + k * 104729 + (livello === 'libero' ? 5 : 0));
    const grosso = r.n() < .35;
    const d = r.intero(60, 78) / 100, M = r.intero(155, 250);
    const q = grosso ? .56 + r.n() * .10 : .27 + r.n() * .13;
    const m2 = Math.round(M * q), m1 = M - m2;
    const inc = {
      numero, livello, grosso, d, m1, m2, massa: m1 + m2,
      xA: r.intero(18, 26) / 100,                    // traversa → appoggio anteriore
      ostacolo: r.intero(14, 34) / 100,              // traversa → cavalletto
      alfa0: livello === 'libero' ? r.scegli([15, 20, 25]) * RAD : 0,
      cliente: r.intero(0, 3), tinta: r.intero(0, 3)
    };
    inc.xG = baricentro(m1, m2, d);
    if (Math.abs(inc.xG - d / 2) < .06) continue;     // il «metà e metà» non deve bastare
    const s = soluzioni(inc); if (s.length < 6 || s.length > 400) continue;
    const min = Math.min(...s.map(x => x.cfg.dischi)); if (min < 1 || min > 5) continue;
    inc.minimi = { dischi: min, costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) };
    return inc;
  }
  throw new Error('incarico impossibile ' + numero);
}
export const fori = inc => Array.from({ length: Math.floor(inc.d / D.passoFori + 1e-6) + 1 }, (_, i) => +(i * D.passoFori).toFixed(3));

// ---- Verifica statica di una configurazione -------------------------------
// cfg = { foro (m da A), sfilo, gambe, dischi, braccio }
export function verifica(inc, cfg) {
  const P = inc.massa * G, b = braccioDi(cfg.braccio), ca = Math.cos(inc.alfa0);
  const r = cfg.sfilo * ca, xGancio = inc.xA + cfg.foro, colonna = xGancio - r;             // posizione della colonna rispetto alla traversa
  const arriva = colonna <= -C.distanzaMinima + 1e-9;
  const passa = colonna + cfg.gambe + C.ingombroRuota <= inc.ostacolo + 1e-9;
  const Mr = P * (r - cfg.gambe), Ms = momentoStabilizzante(cfg.gambe, cfg.dischi);
  const K = Mr > 0 ? Ms / Mr : Infinity;
  const a = cfg.sfilo - C.attaccoCilindro, Mf = P * ca * a, sigma = Mf * 1000 / b.Wf;
  const teta = inclinazione(inc.xG, cfg.foro) / RAD;
  const cil = forzaCilindro(P, cfg.sfilo, inc.alfa0);
  const costo = b.costo + cfg.dischi * C.costoDisco, peso = b.massa + cfg.dischi * C.massaDisco;
  const okK = K >= D.sicurezzaRibaltamento - 1e-9, okS = sigma <= sigmaAm + 1e-9, okT = Math.abs(teta) <= D.inclinazioneMax;
  return { P, r, colonna, arriva, passa, montabile: arriva && passa, Mr, Ms, K, a, Mf, sigma, gR: D.acciaio.Rm / sigma, teta,
    freccia: freccia(P * ca, a * 1000, C.attaccoCilindro * 1000, D.acciaio.E, b.Wf * b.H / 2), bar: pressione(cil.forza), Fcil: cil.forza,
    costo, peso, okK, okS, okT, ok: arriva && passa && okK && okS && okT };
}
export function soluzioni(inc) {
  const out = [];
  for (const foro of fori(inc)) { if (Math.abs(inclinazione(inc.xG, foro) / RAD) > D.inclinazioneMax) continue;
    for (const sfilo of C.sfili) for (const gambe of C.gambe) for (let dischi = 0; dischi <= C.dischiMax; dischi++) for (const b of D.bracci) {
      const cfg = { foro, sfilo, gambe, dischi, braccio: b.id }, v = verifica(inc, cfg);
      if (v.ok) out.push({ cfg, costo: v.costo, peso: v.peso, K: v.K, gR: v.gR });
    } }
  return out;
}
// Secondo tentativo: il primo vincolo che la tua soluzione non rispetta ancora.
export function vincoloPer(inc, v, cfg) {
  const s = soluzioni(inc), m = inc.minimi, tutti = [
    { tipo: 'dischi', max: m.dischi, testo: `I dischi servono altrove: al massimo ${m.dischi} di zavorra.` },
    { tipo: 'costo', max: Math.ceil(m.costo * 1.08), testo: `Il preventivo è stretto: al massimo ${Math.ceil(m.costo * 1.08)} €.` },
    { tipo: 'peso', max: Math.ceil(m.peso * 1.08), testo: `Va caricato a mano: braccio e zavorra, al massimo ${Math.ceil(m.peso * 1.08)} kg.` },
    { tipo: 'sicurezza', min: 2, testo: 'Pavimento sconnesso: il margine al ribaltamento deve essere almeno 2.' }];
  return tutti.find(x => !rispetta(x, v, cfg) && s.some(y => rispetta(x, { ...y }, y.cfg))) || null;
}
export function rispetta(x, v, cfg) {
  if (!x) return true;
  return x.tipo === 'dischi' ? cfg.dischi <= x.max : x.tipo === 'costo' ? v.costo <= x.max : x.tipo === 'peso' ? v.peso <= x.max : v.K >= x.min;
}

// Indice tecnico, massimo 100: cinque voci da 20.
export function indice(inc, v, { rotture = 0, misure = 0, previste = 0, prove = 1 } = {}) {
  const voci = {
    sicurezza: v.ok ? 20 : 0,
    costo: Math.round(20 * Math.min(1, inc.minimi.costo / v.costo)),
    peso: Math.round(20 * Math.min(1, inc.minimi.peso / v.peso)),
    prove: Math.max(0, 20 - 8 * rotture - 3 * Math.max(0, prove - 1 - rotture)),
    ragionamento: Math.round(10 * Math.min(1, misure) + 10 * Math.min(1, previste))
  };
  return { voci, totale: v.ok ? Object.values(voci).reduce((a, b) => a + b, 0) : 0 };
}

// ---- Collaudo: la gru lavora davvero, passo per passo --------------------
export const PASSO = 1 / 240;
export class Collaudo {
  constructor(inc, cfg) {
    Object.assign(this, { inc, cfg, v: verifica(inc, cfg), b: braccioDi(cfg.braccio) });
    this.t = 0; this.lambda = 0; this.alfa = inc.alfa0; this.corsa = 0; this.vel = 0; this.fi = 0; this.fiV = 0; this.teta = 0; this.tetaV = 0; this.psi = 0;
    this.n = 1; this.alzata = 0; this.esito = null; this.fase = 'tiro'; this.eventi = []; this.sigma = 0; this.picco = 0;
    this.tetaEq = inclinazione(inc.xG, cfg.foro); this.stacco = this.primoStacco(); this.giunto = -1;
    this.y0 = C.perno + cfg.sfilo * Math.sin(inc.alfa0);          // altezza del gancio all'inizio
    this.alzataMax = .36; this.corsaMax = 2.2; this.posGiunto = 1.35;
  }
  get P() { return this.v.P; }
  primoStacco() {                                                  // frazione di carico a cui si stacca il primo appoggio
    const { xG, d } = this.inc, h = this.cfg.foro;
    const A = h < d ? ((d - xG) / (d - h)) : 9, B = h > 0 ? xG / h : 9; return Math.min(1, A, B);
  }
  // Reazioni sugli appoggi durante il tiro (kg): quello che leggono le bilance.
  bilance() {
    if (this.fase !== 'tiro') return [0, 0];
    const { massa, xG, d } = this.inc, l = this.lambda, h = this.cfg.foro;
    let B = massa * (xG - l * h) / d, A = massa * (1 - l) - B;
    if (A < 0) { B = Math.max(0, massa * (1 - l)); A = 0; } if (B < 0) { A = Math.max(0, massa * (1 - l)); B = 0; }
    return [A, B];
  }
  gancio(alfa = this.alfa, fi = this.fi, psi = this.psi) {         // posizione del gancio rispetto alla ruota anteriore
    const k = C.attaccoCilindro, a = this.cfg.sfilo - k;
    const x = k * Math.cos(alfa) + a * Math.cos(alfa - psi) - this.cfg.gambe, y = C.perno + k * Math.sin(alfa) + a * Math.sin(alfa - psi);
    return [x * Math.cos(fi) + y * Math.sin(fi), y * Math.cos(fi) - x * Math.sin(fi)];
  }
  alfaPer(y) {                                                     // angolo del braccio che tiene il gancio all'altezza y
    let lo = -1, hi = 1.45; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; this.gancio(m)[1] < y ? lo = m : hi = m; } return (lo + hi) / 2;
  }
  coppia(fi, carico) {                                             // momento attorno alla ruota anteriore (+ = ribalta)
    const g = this.cfg.gambe, R = (x, y) => x * Math.cos(fi) + y * Math.sin(fi);
    return carico * this.gancio(this.alfa, fi)[0] + G * (C.massa * R(C.baricentro - g, C.altezzaBaricentro) + this.cfg.dischi * C.massaDisco * R(-C.zavorra - g, .3));
  }
  inerzia() {
    const g = this.cfg.gambe, q = (x, y) => x * x + y * y, h = this.gancio(this.alfa, 0);
    return this.inc.massa * q(h[0], h[1]) + C.massa * (q(C.baricentro - g, C.altezzaBaricentro) + .35) + this.cfg.dischi * C.massaDisco * q(C.zavorra + g, .3);
  }
  tensione() { const c = Math.cos(this.alfa - this.psi + this.fi * -1); return this.lambda * this.n * this.P * c * this.v.a * 1000 / this.b.Wf; }
  fine(e) { if (!this.esito) { this.esito = e; this.eventi.push(e); } }
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const { ReL } = D.acciaio, H = this;
    if (this.esito === 'ribaltata' && this.cadendo) return this.cadi(dt);
    if (this.esito) { this.assesta(dt); return; }
    this.sigma = this.tensione(); this.picco = Math.max(this.picco, this.sigma);
    // Snervamento: si forma una cerniera plastica all'attacco del cilindro
    if (this.sigma > ReL) { if (!this.snervo) { this.snervo = 1; this.eventi.push('snervo'); } this.psi += dt * .8 * Math.min(1, (this.sigma / ReL - 1) * 3 + (cmd.pompa ? .06 : 0)); if (this.psi > .30) return this.fine('piegato'); }
    if (this.fase === 'tiro') {
      const lCrit = this.v.Mr > 0 ? this.v.K : 9, lPl = 1.15 * ReL / (this.v.sigma), lim = Math.min(lCrit, lPl);
      if (cmd.pompa) {
        if (this.lambda < Math.min(1, lim)) this.lambda = Math.min(1, lim, this.lambda + dt * .26);
        else if (lCrit <= lPl && lCrit < 1) { if (!this.solleva) { this.solleva = 1; this.eventi.push('ruote'); } this.fi += dt * .028; if (this.fi > .1) { this.fine('ribaltata'); } }
      }
      if (cmd.scarica) { if (this.fi > 0) this.fi = Math.max(0, this.fi - dt * .06); else this.lambda = Math.max(0, this.lambda - dt * .5); }
      const q = this.lambda <= this.stacco ? 0 : (this.lambda - this.stacco) / (1 - this.stacco + 1e-9);
      this.ruota(this.tetaEq * q, dt, 5);
      this.alfa = this.alfaPer(this.y0 + this.sollievo());
      if (this.lambda >= 1 && !this.esito) { this.fase = 'alza'; this.alza0 = this.gancio()[1]; this.eventi.push('stacco'); }
    } else if (this.fase === 'alza') {
      if (cmd.pompa) this.alzata = Math.min(this.alzataMax, this.alzata + dt * .085);
      if (cmd.scarica) this.alzata = Math.max(0, this.alzata - dt * .1);
      this.alfa = this.alfaPer(this.alza0 + this.alzata); this.ruota(this.tetaEq, dt, .9);
      if (this.alzata > .05 && Math.abs(this.tetaEq) / RAD > D.inclinazioneMax) return this.fine('inclinato');
      if (this.alzata >= this.alzataMax) { this.fase = 'sposta'; this.eventi.push('alto'); }
    } else if (this.fase === 'sposta') {
      const vt = cmd.sposta && this.corsa < this.corsaMax ? .42 : 0; const v0 = this.vel; this.vel += Math.max(-1.2 * dt, Math.min(.6 * dt, vt - this.vel)); const acc = (this.vel - v0) / dt;
      const prima = this.corsa; this.corsa += this.vel * dt; this.ruota(this.tetaEq, dt, .9);
      if (prima < this.posGiunto && this.corsa >= this.posGiunto) { this.giunto = 0; this.eventi.push('giunto'); this.tetaV += .12; }
      if (this.giunto >= 0) { this.giunto += dt; const T = .34; this.n = this.giunto < T ? 1 + (D.colpoDinamico - 1) * Math.sin(Math.PI * this.giunto / T) : 1; if (this.giunto > T) this.giunto = -1; }
      // Rotazione attorno alla ruota anteriore: equazione del moto, non animazione
      // (la gru parte all'indietro: l'inerzia del carico, in alto, tira in avanti)
      const M = this.coppia(this.fi, this.n * this.P) + acc * (this.inc.massa * this.gancio()[1] + C.massa * C.altezzaBaricentro + this.cfg.dischi * C.massaDisco * .3);
      if (this.fi > 0 || M > 0) { this.fiV += M / this.inerzia() * dt; this.fi += this.fiV * dt; if (this.fi <= 0) { if (this.fiV < -.05) this.eventi.push('ricade'); this.fi = 0; this.fiV = 0; } }
      if (this.fi > .16) { this.fine('ribaltata'); this.cadendo = true; this.vel = 0; return; }
      if (this.corsa >= this.corsaMax && this.vel < .01) {
        this.fine(this.psi > .004 ? 'piegato' : this.v.okK && this.v.okS ? 'ok' : 'margine');
      } else if (this.corsa >= this.corsaMax) this.vel = Math.max(0, this.vel - 2 * dt);
    }
  }
  sollievo() {                                                     // quanto sale il foro mentre il motore ruota sull'appoggio rimasto
    const { d } = this.inc, h = this.cfg.foro, s = Math.sin(Math.abs(this.teta)); return this.tetaEq > 0 ? (d - h) * s : h * s;
  }
  ruota(obiettivo, dt, smorza) {                                   // pendolo composto smorzato
    const h = D.altezzaGancio, w2 = G * h / (h * h + .055); this.tetaV += (-w2 * Math.sin(this.teta - obiettivo) - smorza * this.tetaV) * dt; this.teta += this.tetaV * dt;
  }
  cadi(dt) {
    // Se il motore è ancora sopra il vano cade sugli appoggi (0,50 m), altrimenti sul pavimento.
    const sopraVano = this.inc.xA + this.inc.d + .1 - this.corsa > -.15;
    const suolo = this.fermoY ?? (this.fermoY = this.gancio(this.alfa, 0)[1] - this.alzata - (sopraVano ? 0 : FONDO));
    this.fiV += this.coppia(this.fi, this.P) / this.inerzia() * dt; this.fi += this.fiV * dt;
    let y = this.gancio()[1]; if (y < suolo) { if (Math.abs(this.fiV) > .15) this.eventi.push('schianto'); this.fi -= this.fiV * dt; this.fiV *= -.18; if (Math.abs(this.fiV) < .05) { this.fiV = 0; this.fermo = 1; } }
    this.ruota(this.tetaEq, dt, this.fermo ? 6 : .9);
  }
  // Le ruote sono libere: mentre la gru cade il baricentro dell'insieme non si sposta di lato, quindi scivola indietro il telaio.
  scivolo() {
    const g = this.cfg.gambe, m = this.inc.massa, z = this.cfg.dischi * C.massaDisco, x = fi => { const R = (a, b) => a * Math.cos(fi) + b * Math.sin(fi);
      return (m * this.gancio(this.alfa, fi)[0] + C.massa * R(C.baricentro - g, C.altezzaBaricentro) + z * R(-C.zavorra - g, .3)) / (m + C.massa + z); };
    return this.cadendo ? x(this.fi) - x(this.fiCaduta ?? (this.fiCaduta = this.fi)) : 0;
  }
  assesta(dt) { if (this.vel > 0) this.vel = 0; if (this.esito !== 'ribaltata') this.ruota(this.fase === 'tiro' ? this.teta : this.tetaEq, dt, 2.5); }
}
