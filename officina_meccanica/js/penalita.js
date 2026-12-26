// Regole del punteggio, uguali per tutte le missioni. Si penalizza chi prova a caso, non chi sbaglia una volta.
import { num } from './blocco.js';
import { riquadroFinale } from './segnala.js';
import { segnaposto, dati } from './risultato.js';
export const REGOLE = {
  sicurezza: 20, costo: 15, peso: 15, prove: 20, calcoli: 30,      // punti massimi: fanno 100
  conto: 2,       // ogni risultato sbagliato dopo il primo nello stesso conto (in verifica anche il primo)
  formula: 1,     // come sopra, per la formula
  aiuto: 3,       // ogni aiuto aperto (il primo è gratis, tranne in verifica)
  caso: 6,        // collaudo senza avere finito i calcoli (in verifica non si può)
  rottura: 8, prova: 4
};
const R = REGOLE;
export const nuove = () => ({ conti: 0, formule: 0, aiuti: 0, caso: 0, visti: {} });
export function sbaglio(S, tipo, chiave = tipo) {                  // restituisce i punti persi
  const p = S.pen ||= nuove(), k = tipo + chiave; if (!S.ver && !p.visti[k]) { p.visti[k] = 1; return 0; } p[tipo === 'conto' ? 'conti' : tipo === 'formula' ? 'formule' : 'aiuti']++; return R[tipo];
}
export const persi = S => { const p = S.pen || nuove(); return p.conti * R.conto + p.formule * R.formula + p.aiuti * R.aiuto + p.caso * R.caso; };
export function indice(S, { ok, costo, peso, frazione, giusta }) { // costo e peso: rapporto fra il minimo possibile e il tuo
  const p = S.pen || nuove(), extra = Math.max(0, S.prove - 1 - S.rotture), voci = {
    sicurezza: ok ? R.sicurezza : 0, costo: Math.round(R.costo * Math.min(1, costo)), peso: Math.round(R.peso * Math.min(1, peso)), prove: Math.max(0, R.prove - R.rottura * S.rotture - R.prova * extra - R.caso * p.caso),
    calcoli: Math.max(0, Math.round((R.calcoli - 5) * Math.min(1, frazione) + (giusta ? 5 : 0)) - p.conti * R.conto - p.formule * R.formula - p.aiuti * R.aiuto) };
  return { voci, totale: ok ? Object.values(voci).reduce((a, b) => a + b, 0) : 0, parziale: voci.calcoli };
}
export const elenco = v => `Sicurezza ${v.sicurezza}/20 · costo ${v.costo}/15 · peso ${v.peso}/15 · prove ${v.prove}/20 · calcoli ${v.calcoli}/30`;
export function regole(ver) { return `<h2>Come si fanno i punti</h2><p>Il massimo è 100. Conta più il ragionamento della velocità.</p><table>${[['Lavoro fatto con i margini richiesti', '20'], ['Costo e peso vicini al minimo', '15 + 15'], ['Pochi collaudi e nessuna rottura', '20'], ['Calcoli completi e previsione giusta', '30']].map(([a, b]) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`).join('')}</table><h3>Che cosa toglie punti</h3><table>${[[ver ? 'Risultato sbagliato' : 'Risultato sbagliato, dal secondo nello stesso conto', R.conto], [ver ? 'Formula sbagliata' : 'Formula sbagliata, dalla seconda', R.formula], [ver ? 'Ogni aiuto' : 'Ogni aiuto, dal secondo', R.aiuto], ...(ver ? [] : [['Collaudo senza avere finito i calcoli', R.caso]]), ['Rottura', R.rottura], ['Collaudo in più', R.prova]].map(([a, b]) => `<tr><td>${a}</td><td class="n r">−${b}</td></tr>`).join('')}</table>${ver ? '<p>In verifica il collaudo si apre solo quando i calcoli sono finiti.</p>' : ''}`; }
// Schermata finale della verifica: punteggio e, sotto, la consegna al docente
export function esitoVerifica(S, fatto, ind, id) {
  const p = S.pen || nuove(), riga = (a, b) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`, pt = fatto ? ind.totale : ind?.parziale ?? 0;
  return `<div class="resp ${fatto ? 'bene' : ''}"><b>Verifica finita.</b> Ora consegna il risultato, qui sotto.</div>${riquadroFinale()}<div class="indice"><b>${pt}</b><span class="tenue">punti su 100</span></div>${ind?.voci ? (fatto ? `<p class="tenue">${elenco(ind.voci)}</p>` : '<p class="tenue">Il lavoro non è riuscito: contano solo i calcoli.</p>') : ''}${segnaposto(dati(S, id, fatto, ind, R, p))}<table>${riga('Incarico', S.n)}${riga('Collaudi usati', S.prove + ' su ' + S.provMax)}${riga('Rotture', S.rotture)}${riga('Risultati sbagliati', p.conti)}${riga('Formule sbagliate', p.formule)}${riga('Aiuti', p.aiuti)}${riga('Tempo', num(Math.max(1, S.tempo / 60)) + ' min')}</table>`;
}
