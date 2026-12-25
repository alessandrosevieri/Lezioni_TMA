// Fisica dello spintore pneumatico. mm, N, bar, Nl/min, m/s.
import { DATI as D, PEZZI } from '../missioni/pneumatica-dati.js';
import { dado } from './casuale.js';
export const ALESAGGI = Object.keys(D.steli).map(Number), piena = d => Math.PI * d * d / 4, corona = d => piena(d) - piena(D.steli[d]);
export function verifica(inc, c) {
  const p = inc.p / 10, A1 = piena(c.D), A2 = corona(c.D), Fa = inc.m * inc.v ** 2 / (2 * inc.s / 1000), F = inc.mu * inc.m * D.g + Fa, reale = p * A1 * D.rendimento, de = c.tipo === 'DE', perche = c.corsa < inc.s ? `Il carrello deve fare ${inc.s} mm: questa corsa è corta.` : '';
  const o = { A1, A2, Fa, F, reale, teorica: p * A1, tira: p * A2 * D.rendimento, uso: F / reale, A0: F / (D.carico * D.rendimento * p), pass: inc.p + 1, perche, giriOk: true, molla: de ? 0 : D.molla * c.D, Fr: inc.mu * inc.m * .4 * D.g };
  o.d0 = Math.sqrt(4 * o.A0 / Math.PI); o.Q = (de ? A1 + A2 : A1) * c.corsa / 1e6 * o.pass * D.K * inc.n; o.rientra = de ? c.valv === '5/2' && o.tira >= o.Fr : o.molla >= o.Fr; o.forza = o.uso <= D.carico * 1.015; o.ariaOk = o.Q <= inc.Q * 1.005;
  o.peso = +(.25 + (c.D / 100) ** 2 * (1.6 + c.corsa * .0085) + (c.valv === '5/2' ? .32 : .22)).toFixed(2); o.costo = Math.round(16 + c.D * .55 + c.corsa * .05 + (de ? 9 : 0) + (c.valv === '5/2' ? 32 : 22)); o.ok = !perche && o.forza && o.rientra && o.ariaOk; return o;
}
export function soluzioni(inc) { const o = []; for (const d of ALESAGGI) for (const corsa of D.corse) for (const tipo of ['SE', 'DE']) for (const valv of ['3/2', '5/2']) { const c = { D: d, corsa, tipo, valv }, v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, Q: v.Q }); } return o; }
export function incarico(numero, livello = 'guidato') {
  for (let k = 0; k < 900; k++) {
    const r = dado(numero * 10007 + k * 50021 + (livello === 'libero' ? 61 : 37)), inc = { numero, livello, m: r.intero(6, 40) * 20, mu: r.scegli([.15, .2, .25, .3]), s: r.scegli([100, 160, 200, 250, 320]), v: r.scegli([.2, .3, .4, .5]), n: r.scegli([6, 8, 10, 12]), p: r.scegli([5, 6, 7]), Q: 1e9, posto: r.intero(0, 3) }, base = { corsa: inc.s, tipo: 'DE', valv: '5/2' }, i = ALESAGGI.findIndex(d => verifica(inc, { ...base, D: d }).ok); if (i < 2) continue;
    if (D.molla * 100 >= inc.mu * inc.m * .4 * D.g) continue; const q0 = verifica(inc, { ...base, D: ALESAGGI[i] }).Q, largo = r.scegli([1.1, 1.25, 1.75]); inc.Q = Math.ceil(q0 * largo / 5) * 5; const g = r.scegli(['debole', 'norientro']); let v;
    if (g === 'debole') { const j = [i - 1, i - 2].find(j => verifica(inc, { ...base, D: ALESAGGI[j] }).uso > 1.05); if (j == null) continue; v = { D: ALESAGGI[j], ...base }; } else v = { D: ALESAGGI[i], corsa: inc.s, tipo: 'SE', valv: '3/2' };
    const s = soluzioni(inc); inc.vecchio = v; inc.guasto = g; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; return inc;
  } throw new Error('incarico impossibile ' + numero);
}
export const rispetta = (x, v) => !x || (x.tipo === 'aria' ? v.Q <= x.max : v.costo <= x.max);
export function vincoloPer(inc, v) { const s = soluzioni(inc), a = Math.ceil(Math.min(...s.map(x => x.Q)) * 1.03), c = Math.ceil(inc.minimi.costo * 1.03), L = [{ tipo: 'aria', max: a, testo: `Compressore condiviso: al massimo ${a} Nl/min.` }, { tipo: 'costo', max: c, testo: `Il preventivo è stretto: al massimo ${c} €.` }]; return L.map((x, i) => L[(i + inc.numero) % 2]).find(x => !rispetta(x, v) && s.some(w => rispetta(x, w))) || null; }
// Tubi: { rete, dietro, davanti } = numero dell'attacco. A riposo 1→2, con la leva 1→4 (3/2: con la leva 1→2).
export const collegati = (c, t) => t.rete != null && t.dietro != null && (c.tipo === 'SE' || c.valv === '3/2' || t.davanti != null);
export const giusti = (c, t) => t.rete === 1 && t.dietro === (c.valv === '5/2' ? 4 : 2) && (c.tipo === 'SE' || c.valv === '3/2' || t.davanti === 2);
export const daSolo = (c, t) => t.rete === 1 && c.valv === '5/2' && t.dietro === 2;       // fuori già a riposo
export const velocita = (inc, ap) => inc.v * D.vMax * ap;
// Fin dove arriva il pistone, 0..1, con la leva premuta
export const arriva = (inc, c, v = verifica(inc, c)) => v.uso > 1 ? Math.max(.12, .55 / v.uso) : 1;
export const PASSO = 1 / 120;
export class Prova {
  constructor(inc, cfg, tubi, ap) {
    const v = this.v = verifica(inc, cfg), N = D.cicli, r = ap * D.vMax; Object.assign(this, { inc, cfg, tubi, ap }); this.t = 0; this.x = daSolo(cfg, tubi) ? 1 : 0; this.fase = 0; this.prog = 0; this.lt = 0; this.p = inc.p; this.esito = null; this.eventi = []; this.rotto = 0;
    this.subito = !giusti(cfg, tubi) ? 'tubi' : v.uso > 1 ? 'debole' : !v.rientra ? 'norientro' : null; this.max = v.uso > 1 ? arriva(inc, cfg, v) : 1;
    const vita = []; if (!v.forza) vita.push([Math.max(20, .6 * N * (1 / v.uso - 1) / .43), 'debole']); if (!v.ariaOk) vita.push([Math.max(15, 900 * inc.Q / v.Q), 'aria']); if (r > 1.25) vita.push([Math.max(30, .7 * N / r ** 4), 'sbatte']); this.vita = vita.sort((a, b) => a[0] - b[0])[0] || null; this.lento = r < .8;
  }
  passo(cmd = {}, dt = PASSO) {
    this.t += dt; const f = this.esito; if (this.subito) { const t = this.t, s = this.subito; if (s === 'debole') this.x = Math.min(this.max, t * .9); else if (s === 'norientro') this.x = t < 1.2 ? Math.min(1, t) : Math.max(.86, 1 - (t - 1.2) * .3); else if (daSolo(this.cfg, this.tubi)) this.x = t < .8 ? 1 : Math.max(0, 1 - (t - .8) * 1.6); this.premuta = s === 'norientro' ? t < 1.2 : t > .7; if (t > 2.4 && !f) this.esito = s; return; }
    if (f && f !== 'ok') { this.rotto = f === 'sbatte' ? Math.min(1, this.rotto + dt * 3) : 0; if (f === 'aria') this.p = Math.max(1.4, this.p - dt * 2); return; }
    const q = cmd.durata && !f; if (q || this.fase % 1 > .02) this.fase += dt * 1.5; const u = this.fase % 1; this.premuta = u > .02 && u < .5; this.x = u < .4 ? u / .4 : u < .5 ? 1 : u < .85 ? 1 - (u - .5) / .35 : 0; if (this.x >= 1 && !this.bat) { this.bat = 1; this.eventi.push('fine'); } if (this.x < .5) this.bat = 0;
    if (q) { this.lt += dt; this.prog = Math.min(D.cicli, 10 ** (Math.log10(D.cicli) * this.lt / 5)); if (!this.v.ariaOk) this.p = this.inc.p * (1 - .55 * Math.min(1, this.prog / (this.vita?.[0] || D.cicli))); if (this.vita && this.prog >= this.vita[0]) { this.prog = this.vita[0]; this.esito = this.vita[1]; if (this.esito === 'debole') this.x = .6; if (this.esito === 'sbatte') this.x = 1; this.eventi.push(this.esito === 'sbatte' ? 'schianto' : 'stop'); } else if (this.prog >= D.cicli) this.esito = this.lento ? 'lento' : 'ok'; }
  }
  risultato() { return { n: this.prog, ap: this.ap, tubi: { ...this.tubi }, x: this.x }; }
}
export const riassunto = i => `Spintore per ${PEZZI[i.posto]}: ${i.m} kg, attrito ${String(i.mu).replace('.', ',')}, corsa ${i.s} mm, velocità ${String(i.v).replace('.', ',')} m/s, ${i.n} cicli al minuto, rete a ${i.p} bar, compressore da ${i.Q} Nl/min.`;
