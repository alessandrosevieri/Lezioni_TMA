// Schede di lavoro compilate dalle lezioni. Restano sul dispositivo; con un link lo studente le manda al docente.
import { esc, memoria } from './comune.js';
import { LEZIONI } from './accesso.js';
import { GUIDE } from './guide.js';
import { impacca } from './segnala.js';
const mem = memoria(''), RADICE = new URL('../../', import.meta.url).href;
const LIV = { osservazione: 'Osservazione', guidato: 'Calcolo guidato', libero: 'Calcolo libero' };
export const mie = () => mem.leggi('schede', []), scriviMie = v => mem.scrivi('schede', v), ricevute = () => mem.leggi('schedeArrivate', []), scriviRicevute = v => mem.scrivi('schedeArrivate', v);
export const titolo = x => LEZIONI.find(l => l.id === x.i)?.titolo || 'Lezione', quando = x => new Date(x.d * 6e4).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export const linkScheda = x => RADICE + 'scheda.html#d=' + impacca(x);
const T = v => esc(v ?? ''), coppie = L => (L || []).map(x => `${T(x[0])}: <b>${T(x[1])}</b>`).join('<br>');
export const valida = x => !!x && typeof x.k === 'string' && LEZIONI.some(l => l.id === x.i) && Array.isArray(x.p) && Array.isArray(x.g);
export const riuscita = x => x.p.some(q => q.o), errori = x => (x.q || []).reduce((a, q) => a + (+q[3] || 0), 0);
// Conserva l'ultima versione di ogni scheda ricevuta
export function ricevi(x) { const L = ricevute(), v = L.find(y => y.k === x.k && y.z === x.z), n = L.filter(y => y !== v); n.unshift({ ...x }); scriviRicevute(n.slice(0, 200)); return !v; }
export function disegnaScheda(x) {
  const G = GUIDE[x.i], righe = x.p.flatMap(q => (q.r || []).map(r => r[0])), nomi = [...new Set(righe)], min = Math.max(1, Math.round((x.t || 0) / 60));
  const prove = x.p.length ? `<div class="scorri"><table><tr><th></th>${x.p.map((_, i) => `<th>Prova ${i + 1}</th>`).join('')}</tr><tr><td>Ha scelto</td>${x.p.map(q => `<td>${coppie(q.s) || '–'}</td>`).join('')}</tr><tr><td>Previsione.${x.dom ? `<small>${T(x.dom)}</small>` : ''}</td>${x.p.map(q => `<td>${T(q.p) || '–'}</td>`).join('')}</tr><tr><td>È finita</td>${x.p.map(q => `<td class="${q.o ? 'v' : 'r'}"><b>${T(q.e)}</b></td>`).join('')}</tr>${nomi.map(n => `<tr><td>${T(n)}</td>${x.p.map(q => { const r = (q.r || []).find(y => y[0] === n); return `<td>${r ? `${T(r[2])}${r[1] ? `<small>serve ${T(r[1])}</small>` : ''}` : '–'}</td>`; }).join('')}</tr>`).join('')}</table></div>` : '<p>Nessuna prova finita.</p>';
  return `<header><h1>${T(titolo(x))}</h1><p>Incarico ${T(x.n)}, ${T(LIV[x.l] || '')}${x.v ? ', verifica' : ''}. ${quando(x)}, ${min} min. ${x.so ? `Soprannome <b>${T(x.so)}</b>, ` : ''}codice <b>${T(x.z)}</b>.</p><p class="penna">Nome <i></i> Classe <i class="c"></i></p></header>
  <section><h2>1. Osserva</h2>${x.acc ? `<p>Causa indicata: <b>${T(x.acc)}</b></p>` : ''}<p>Causa vera: <b>${T(x.vera) || 'non ancora vista'}</b></p></section>
  <section><h2>2. Misura</h2><p>${(x.m || []).map(m => `<span class="dato">${T(m[0])} <b>${T(m[1])}</b></span>`).join(' ') || 'Nessuna misura.'}</p></section>
  ${x.g.length ? `<section><h2>3. Scelte confrontate</h2><div class="scorri"><table><tr><th>N.</th><th>Scelta</th><th>Che cosa ha letto</th></tr>${x.g.map((q, i) => `<tr><td>${i + 1}</td><td>${coppie(q.s)}</td><td>${(q.t || []).map(T).join('<br>')}</td></tr>`).join('')}</table></div></section>` : ''}
  ${(x.q || []).length ? `<section><h2>${x.g.length ? 4 : 3}. Conti</h2><table><tr><th>Conto</th><th>Risultato</th><th>Tentativi sbagliati</th></tr>${x.q.map(q => `<tr><td>${T(q[0])}</td><td><b>${T(q[1])}</b></td><td>${T(q[3] || 0)}</td></tr>`).join('')}</table></section>` : ''}
  <section><h2>Prove</h2>${prove}<p>Ripensamenti: <b>${T(x.f || 0)}</b>. Aiuti chiesti: <b>${T(x.a || 0)}</b>.${x.ind != null ? ` Indice tecnico: <b>${T(x.ind)}</b> su 100.` : ''}</p></section>
  <section class="tue"><h2>Con parole tue</h2><h3>${T(G.c)}</h3>${testo(x, 'w')}<h3>Un pericolo di questo lavoro e come lo eviti</h3>${testo(x, 'w2')}</section>`;
}
const testo = (x, k) => x.mia ? `<textarea data-w="${k}" rows="3" maxlength="400" aria-label="Risposta">${T(x[k])}</textarea><div class="stampa">${T(x[k]) || '<br><br>'}</div>` : `<div class="risposta">${T(x[k]) || 'Non ha ancora risposto.'}</div>`;
