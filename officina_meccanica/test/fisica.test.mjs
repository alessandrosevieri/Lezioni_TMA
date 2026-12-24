// Prove numeriche della fisica:  node test/fisica.test.mjs
import { DATI as D } from '../js/missioni/gru-dati.js';
import * as F from '../js/fisica/gru.js';
let ok = 0, ko = 0; const C = D.gru;
const vicino = (n, a, b, tol = 1e-3) => { const s = Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)); s ? ok++ : ko++; console.log(`${s ? ' ok ' : 'KO  '} ${n}: ${(+a).toFixed(3)} (atteso ${(+b).toFixed(3)})`); };
const vero = (n, c) => { c ? ok++ : ko++; if (!c || n[0] !== '·') console.log(`${c ? ' ok ' : 'KO  '} ${n}`); };

console.log('\n1. Moduli di resistenza della tabella, contro la formula (B·H³ − b·h³)/(6·H)');
for (const b of D.bracci) { const h = b.H - 2 * b.s, l = b.B - 2 * b.s; vicino(b.nome + ' Wf', b.Wf, (b.B * b.H ** 3 - l * h ** 3) / (6 * b.H));
  vicino(b.nome + ' massa (1,4 m)', b.massa, (b.B * b.H - l * h) * 1e-6 * 7850 * 1.4, .015); }

console.log('\n2. Baricentro ed equilibrio del motore: calcolo a mano 120 kg + 80 kg, d = 700 mm');
vicino('x_G (m)', F.baricentro(120, 80, .7), .28);
vicino('inclinazione con gancio 50 mm fuori (°)', F.inclinazione(.28, .23) * 180 / Math.PI, Math.atan(50 / 380) * 180 / Math.PI);

console.log('\n3. Ribaltamento a mano: 200 kg, gancio a 1,0 m, ruota a 0,65 m, 4 dischi');
const inc = { massa: 200, m1: 120, m2: 80, d: .7, xG: .28, xA: .25, ostacolo: .9, alfa0: 0, minimi: { costo: 1, peso: 1 } };
let v = F.verifica(inc, { foro: .3, sfilo: 1, gambe: .65, dischi: 4, braccio: 'q60' });
vicino('M ribaltante', v.Mr, 200 * 9.81 * .35); vicino('M stabilizzante', v.Ms, 9.81 * (95 * .5 + 80 * 1.15)); vicino('K', v.K, (47.5 + 92) / 70);
vicino('M_f', v.Mf, 1962 * .65); vicino('σ', v.sigma, 1962 * 650 / 15689);

console.log('\n4. Freccia: formula contro integrazione numerica della linea elastica');
{ const P = 1962, k = 350, a = 650, E = 206000, I = 15689 * 30, N = 20000, L = k + a, dx = L / N; const M = x => x < k ? P * a / k * x : P * (L - x);
  let th = 0, y = 0, yk = 0; for (let i = 0; i < N; i++) { const x = (i + .5) * dx; th += M(x) / (E * I) * dx; y += th * dx; if (Math.abs((i + 1) * dx - k) < dx / 2) yk = y; }
  vicino('freccia (mm)', F.freccia(P, a, k, E, I), y - yk / k * L, .002); }

console.log('\n5. Cilindro: equilibrio del braccio con le forze scomposte');
for (const al of [0, .35, .6]) { const c = F.forzaCilindro(1962, 1.1, al), [px, py] = C.piedeCilindro, k = C.attaccoCilindro, ax = k * Math.cos(al), ay = C.perno + k * Math.sin(al), L = Math.hypot(ax - px, ay - py);
  const Fx = c.forza * (ax - px) / L, Fy = c.forza * (ay - py) / L; vicino(`momento del cilindro, α=${al}`, ax * Fy - (ay - C.perno) * Fx, 1962 * 1.1 * Math.cos(al)); }

console.log('\n6. Collaudo dinamico');
const prova = (inc, cfg, dt) => { const c = new F.Collaudo(inc, cfg); let k = 0; while ((!c.esito || (c.cadendo && !c.fermo)) && k++ < 60000) c.passo({ pompa: c.fase !== 'sposta', sposta: c.fase === 'sposta' }, dt); return c; };
const base = { foro: .3, sfilo: 1, gambe: .65, dischi: 4, braccio: 'q60' };
vero('soluzione buona → ok', prova(inc, base).esito === 'ok');
vero('zavorra 0, K<1 → ribaltata senza alzare', (() => { const c = prova(inc, { ...base, dischi: 0 }); return c.esito === 'ribaltata' && c.fase === 'tiro'; })());
let soglia = null; for (let m = 200; m < 460; m += 2) { const i2 = { ...inc, massa: m, m1: m * .6, m2: m * .4 }, c = prova(i2, { ...base, braccio: 'q70' }); if (c.esito === 'ribaltata' && c.fase !== 'tiro') { soglia = [c.v.K, c.fi]; break; } }
console.log('     la gru cade sul giunto quando K scende a', soglia && soglia[0].toFixed(3), '· rotazione finale', soglia && (soglia[1] * 57.3).toFixed(1) + '°');
vero('esiste una fascia 1<K<1,3 in cui cade in movimento', soglia && soglia[0] > 1 && soglia[0] < 1.3);
vero('braccio 40×40×4 snerva → piegato', prova({ ...inc, massa: 240, m1: 144, m2: 96 }, { ...base, dischi: 8, braccio: 'q40' }).esito === 'piegato');
vero('gancio al centro sbagliato di 100 mm → inclinato', prova(inc, { ...base, foro: .4 }).esito === 'inclinato' && prova(inc, { ...base, foro: .15 }).esito === 'inclinato');
{ const a = prova(inc, base), b = prova(inc, base, 1 / 480); vicino('stesso risultato con passo dimezzato (picco σ)', a.picco, b.picco, .01); }
{ const c = new F.Collaudo(inc, base); let e = 0; while (c.fase === 'tiro') { c.passo({ pompa: true }); const [A, B] = c.bilance(); e = Math.max(e, Math.abs(A + B + c.lambda * 200 - 200)); } vero('bilance + gancio = peso, sempre (errore ' + e.toExponential(1) + ')', e < .5); }
vero('la gru scarica non cade all’indietro con tutta la zavorra', C.massa * (C.baricentro + C.ruotaDietro) > C.dischiMax * C.massaDisco * (C.zavorra - C.ruotaDietro));

console.log('\n7. Mille incarichi: tutti risolvibili, il «metà e metà» fallisce, il collaudo conferma la statica');
let nmin = 1e9, nmax = 0, disc = 0, provati = 0;
for (let n = 1; n <= 500; n++) for (const liv of ['guidato', 'libero']) {
  const i = F.incarico(n, liv), s = F.soluzioni(i); nmin = Math.min(nmin, s.length); nmax = Math.max(nmax, s.length);
  if (!s.length || i.minimi.dischi < 1) disc++; const mezzo = Math.round(i.d / 2 / .05) * .05; if (Math.abs(F.inclinazione(i.xG, i.d / 2)) * 57.3 < 5) disc++;
  if (n % 20 === 0) for (const x of [s[0], s[s.length - 1]]) { provati++; if (prova(i, x.cfg).esito !== 'ok') { disc++; console.log('discorde', n, liv, x.cfg, prova(i, x.cfg).esito); } }
  if (n % 25 === 0) for (const x of [s[0], s[s.length >> 1]]) { const w = F.verifica(i, x.cfg), q = F.vincoloPer(i, w, x.cfg); if (q && !s.some(y => F.rispetta(q, y, y.cfg))) disc++; }
}
vero(`soluzioni per incarico da ${nmin} a ${nmax}; ${provati} soluzioni collaudate; discordanze ${disc}`, disc === 0);
console.log(`\n${ok} prove superate, ${ko} fallite`); process.exit(ko ? 1 : 0);
