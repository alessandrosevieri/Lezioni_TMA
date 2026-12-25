// Attrezzo comune alle missioni più recenti: da campi, calcolo ed esami costruisce incarichi, soluzioni, vincoli e collaudo. Senza grafica.
import { dado } from './casuale.js';
export const PASSO = 1 / 120;
// S: { campi(inc) → {k: [valori]}, genera(r, n, livello) → dati | null, calcola(inc, c) → v con costo e peso, esami: [[esito, v => ok]] in ordine di accadimento,
//   guasti: { nome(inc, soluzione, r) → configurazione sbagliata }, rifinisci(inc, soluzioni, r), banco: [{ id, inizio(inc, n), buono(inc, c, v) → [min, max], basso, alto }],
//   quando: { esito: frazione della prova }, durata: secondi, lenti: esiti senza rottura, troppi: frazione massima di soluzioni, limiti: { tipo: v => valore }, vincoli(inc, v, c, soluzioni), riassunto(inc) }
export function fabbrica(S) {
  const memo = new WeakMap(), banco = S.banco || [], lenti = S.lenti || [];
  function tutte(inc) { const q = S.campi(inc), K = Object.keys(q); let L = [{}]; for (const k of K) L = L.flatMap(c => q[k].map(x => ({ ...c, [k]: x }))); return L; }
  const primo = (inc, c, v) => S.esami.find(([, f]) => !f(v, inc, c))?.[0] || null;
  function verifica(inc, c) { const v = S.calcola(inc, c); v.perche ||= ''; v.costo = Math.round(v.costo); v.fine = primo(inc, c, v); v.ok = !v.perche && !v.fine; v.esami = Object.fromEntries(S.esami.map(([k, f]) => [k, !!f(v, inc, c)])); return v; }
  const cerca = inc => { const o = []; for (const c of tutte(inc)) { const v = verifica(inc, c); if (v.ok) o.push({ cfg: c, costo: v.costo, peso: v.peso, v }); } return o; };
  function soluzioni(inc) { if (!memo.has(inc)) memo.set(inc, cerca(inc)); return memo.get(inc).map(s => ({ ...s })); }
  function incarico(numero, livello = 'guidato') {
    const G = Object.keys(S.guasti), lib = livello === 'libero', g = G[Math.floor(dado(numero * 7919 + (lib ? 5 : 3)).n() * G.length)];
    for (let k = 0; k < 20000; k++) {
      const r = dado(numero * 10007 + k * 50021 + (lib ? 173 : 131)), d = S.genera(r, numero, livello, g); if (!d) continue; const inc = { numero, livello, ...d }; let s = cerca(inc); if (!s.length) continue;
      if (S.rifinisci) { if (S.rifinisci(inc, s, r) === false) continue; s = cerca(inc); } if (s.length < 2 || s.length > tutte(inc).length * (S.troppi || .4)) continue;
      const b = s.reduce((x, y) => y.costo < x.costo ? y : x).cfg, w = S.guasti[g](inc, b, r); if (!w) continue; const v = verifica(inc, w); if (v.perche || v.fine !== g) continue;
      inc.vecchio = w; inc.guasto = g; inc.minimi = { costo: Math.min(...s.map(x => x.costo)), peso: Math.min(...s.map(x => x.peso)) }; memo.set(inc, s); return inc;
    } throw new Error('incarico impossibile ' + numero);
  }
  const lim = { costo: v => v.costo, peso: v => v.peso, ...(S.limiti || {}) };
  const rispetta = (x, v, c) => !x || (x.max == null || lim[x.tipo](v, c) <= x.max + 1e-9) && (x.min == null || lim[x.tipo](v, c) >= x.min - 1e-9);
  function vincoloPer(inc, v, c) {
    const s = soluzioni(inc), q = Math.ceil(inc.minimi.costo * 1.01), L = [...(S.vincoli?.(inc, v, c, s) || []), { tipo: 'costo', max: q, testo: `Il preventivo è stretto: al massimo ${q} €.` }].filter(x => x && !rispetta(x, v, c) && s.some(w => rispetta(x, w.v, w.cfg))); return L.length ? L[inc.numero % L.length] : null;
  }
  class Prova {
    // m: valori ottenuti al banco, per esempio { coppia: 48 }. Un valore mancante vale come eseguito bene
    constructor(inc, cfg, m = {}) {
      const v = this.v = verifica(inc, cfg); Object.assign(this, { inc, cfg, m: { ...m } }); this.t = this.lt = this.prog = this.cede = 0; this.esito = this.subito = null; this.eventi = ['avvio']; this.male = null;
      for (const b of banco) { const x = m[b.id]; if (x == null || this.male) continue; const [a, z] = b.buono(inc, cfg, v); if (x < a - 1e-6) this.male = [b.id, b.basso]; else if (x > z + 1e-6) this.male = [b.id, b.alto]; }
      this.fine = this.male?.[1] || v.fine || 'ok'; this.u = this.fine === 'ok' || lenti.includes(this.fine) ? 100 : 100 * (S.quando?.[this.fine] ?? .55);
    }
    passo(cmd = {}, dt = PASSO) {
      this.t += dt; if (this.esito) return; if (this.subito) { this.cede += dt / (S.crollo || 1.1); if (this.cede >= 1) { this.cede = 1; this.esito = this.subito; } return; } if (!cmd.durata) return;
      this.lt += dt; this.prog = Math.min(100, this.lt / (S.durata || 6) * 100); if (this.prog >= this.u) { this.prog = this.u; if (this.u === 100) { this.esito = this.fine; this.eventi.push('stop'); } else { this.subito = this.fine; this.eventi.push('rompe'); } }
    }
    risultato() { return { n: this.prog, m: { ...this.m }, male: this.male }; }
  }
  return { verifica, soluzioni, incarico, rispetta, vincoloPer, Prova, PASSO, riassunto: S.riassunto, tutte, banco, lenti, esami: S.esami.map(e => e[0]), guasti: Object.keys(S.guasti), campi: S.campi };
}
export const freddo = (l, x) => l.find(y => y >= x - 1e-9);   // primo valore di serie che basta
