// Il risultato di una verifica torna al docente che ha creato il link. Pannello, posta e foglio sono nel modulo comune, uguale per tutte le app: qui lo si importa e basta.
import { LEZIONI } from './accesso.js';
import { esc, memoria } from './comune.js';
const MODULO = 'https://alessandrosevieri.github.io/consegna.js', mem = memoria('');
let chiesto = null, giri = 0;
export const carica = () => chiesto ||= Promise.race([import(MODULO + (giri ? '?r=' + Date.now() : '')), new Promise((_, no) => setTimeout(() => no(new Error('tempo')), 12e3))]).catch(e => { chiesto = null; giri++; throw e; });   // un modulo non caricato va richiesto con un indirizzo diverso
// Le consegne rimaste senza rete ripartono quando si riapre il sito: ci pensa il modulo, basta caricarlo
try { if (JSON.parse(localStorage.getItem('docente.inattesa') || '[]').length) carica().catch(() => {}); } catch { /* niente memoria */ }

// Quante volte lo stesso incarico è stato cominciato da capo come verifica, su questo dispositivo, nelle ultime tre ore. Ricaricare la pagina non conta: la verifica riprende da dove era.
export function apri(S, id) { if (!S.ver || S.aperta) return; const k = [id, S.n, S.liv].join('.'), ora = Date.now(), L = mem.leggi('aperte', []).filter(x => ora - x[2] < 108e5 && !(x[0] === k && x[1] === S.ver)); L.push([k, S.ver, ora]); mem.scrivi('aperte', L.slice(-40)); S.aperta = L.filter(x => x[0] === k).length; }

const LIV = { osservazione: 'osservazione', guidato: 'calcolo guidato', libero: 'calcolo libero' };
export function dati(S, id, fatto, ind, regole, p) {
  const v = ind?.voci, no = 'il lavoro non è riuscito', pt = fatto ? ind.totale : ind?.parziale ?? 0;
  return { app: 'Officina TMA', titolo: `${LEZIONI.find(l => l.id === id)?.titolo || id}, incarico ${S.n}, ${LIV[S.liv]}`, punti: pt, max: 100,
    righe: [...[['Sicurezza', 'sicurezza'], ['Costo', 'costo'], ['Peso', 'peso'], ['Prove', 'prove']].map(([t, k]) => fatto && v ? [t, v[k], regole[k]] : [t, 0, regole[k], S.consegnata != null ? 'consegnata prima della fine' : no]), ['Calcoli', fatto && v ? v.calcoli : pt, regole.calcoli], ['Collaudi usati', `${S.prove} su ${S.provMax}`], ['Rotture', String(S.rotture)], ['Risultati sbagliati', String(p.conti)], ['Formule sbagliate', String(p.formule)], ['Aiuti', String(p.aiuti)]],
    minuti: Math.max(1, Math.round(S.tempo / 60)), aperture: S.aperta || 1, prova: [id, S.ver].join('.') };
}
// Il pannello è uno solo: se la pagina si ridisegna viene rimesso al suo posto, con quello che lo studente ha già scritto
let posto = null, chiave = '', guarda = null;
export const segnaposto = r => { if (chiave !== r.prova) { chiave = r.prova; posto = null; } segnaposto.r = r; return '<div data-consegna-qui></div>'; };
export function metti() {
  const q = document.querySelector('[data-consegna-qui]'); if (!q || q.firstChild) return;
  if (!posto) { posto = document.createElement('div'); for (const e of ['click', 'keydown', 'keyup', 'pointerdown', 'submit', 'input', 'change']) posto.addEventListener(e, x => x.stopPropagation()); monta(posto, segnaposto.r); } q.append(posto);
}
async function monta(p, r) {
  p.innerHTML = '<p class="tenue" role="status">Preparo la consegna al docente…</p>';
  try { const m = await carica(); p.innerHTML = ''; m.mostra(p, r); }
  catch { p.innerHTML = '<div class="resp" role="alert"><b>La consegna non si è aperta.</b> Il punteggio è salvo. Controlla la rete e riprova, oppure mostra questa schermata al docente.</div><button class="primario" type="button">Riprova</button>'; p.querySelector('button').onclick = () => monta(p, r); }
}
