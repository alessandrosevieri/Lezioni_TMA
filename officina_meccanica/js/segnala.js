// Pulsante «Segnala»: sempre presente, per tutti, anche in verifica. Non toglie punti e non ferma il lavoro.
// Ogni segnalazione parte da sola verso il foglio Google di chi cura il sito. Senza rete resta sul dispositivo e riparte dopo. Nessun nome e nessun dato personale.
// L'indirizzo serve solo ad aggiungere righe: da qui il foglio non si può leggere. Fuori dal sito pubblicato si usa un indirizzo finto, così le prove non lo toccano mai.
import { esc, memoria } from './comune.js';
const FOGLIO = globalThis.location?.hostname?.endsWith('.github.io') ? 'https://script.google.com/macros/s/AKfycbywj-0bAv1bkmwq5JZtDtT0tZVrvGzwZ2np4oOqvSCTf8hiU3hD1LXSbIc_MlDPXNSZlQ/exec' : '/foglio-prova';
export const VERSIONE = '2026-12-26.3';                                                            // da cambiare a ogni pubblicazione
const Q = new URLSearchParams(globalThis.location?.search || ''), mem = memoria(''), RADICE = new URL('../../', import.meta.url).href, MAX = 400;
export const TIPI = { dato: 'Un dato è sbagliato', risultato: 'Il risultato atteso è sbagliato', testo: 'Una frase non è chiara', guasto: 'Qualcosa non funziona', idea: 'Ho un’idea' }, CARTELLE = { uso: 'Durante l’uso', compito: 'Durante i compiti' };
// ---------- Archivio di quelle consegnate a mano, con QR o link, prima del foglio ----------
export const arrivi = () => mem.leggi('arrivi', []), salvaArrivi = v => mem.scrivi('arrivi', v);
export function riceviTutte(v) { const a = arrivi(); let n = 0; for (const x of v) if (x?.r && x.x != null && CARTELLE[x.m] && !a.some(y => y.r === x.r)) { a.unshift({ ...x, stato: x.stato || 'nuova', nota: x.nota || '' }); n++; } salvaArrivi(a); return n; }
// Codice casuale del dispositivo: distingue le schede dei compagni, senza nomi. Non parte con le segnalazioni
export function codice() { let c = mem.leggi('codice', null); if (!c) { const L = 'ACDEFGHJKLMNPQRTUVWXYZ2346789'; c = Array.from(crypto.getRandomValues(new Uint8Array(4)), n => L[n % L.length]).join(''); mem.scrivi('codice', c); } return c; }
export const impacca = v => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(v)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function spacca(t) { try { const s = String(t).trim().replace(/^.*#s=/, '').replace(/-/g, '+').replace(/_/g, '/'), v = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)))); return Array.isArray(v) ? v : [v]; } catch { return null; } }

// ---------- Quelle da mandare ----------
let copia = null;                                                                                  // se il browser non conserva niente, valgono finché la pagina è aperta
const leggi = () => copia || mem.leggi('invii', []), scrivi = v => { v = v.slice(0, 200); mem.scrivi('invii', v); copia = JSON.stringify(mem.leggi('invii', null)) === JSON.stringify(v) ? null : v; };
export const ferme = () => leggi().filter(x => !x.ok);
const due = n => String(n).padStart(2, '0'), quando = d => `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())} ${due(d.getHours())}:${due(d.getMinutes())}`;
// Codice del caso: uguale per tutte le segnalazioni nate nello stesso punto. FRENI-03-GUIDATO-SCEGLI
export const caso = (id, n, liv, fase) => [id || 'sito', n ? due(n) : '', n ? liv : '', fase].filter(Boolean).join('-').normalize('NFD').replace(/[^\w-]+/g, '').toUpperCase();
// Le segnalazioni salvate con la versione precedente e mai consegnate partono anche loro
{ const v = mem.leggi('segnala', null); if (Array.isArray(v)) { const n = v.filter(x => !x.ok && x.r && x.x && TIPI[x.t]).map(x => ({ id: ('000000' + x.r).slice(-7), tipo: x.t, testo: x.x, chi: x.w === 'docente' ? 'docente' : 'studente', quando: quando(new Date(x.d * 6e4)), caso: caso(x.i, x.n, x.l, x.s), verifica: x.m === 'compito', valori: Object.entries(x.k || {}).map(([c, y]) => `${c} = ${y[0]} ${y[1]}`).join('; '), altro: 'Scritta con la versione precedente. Parametri: ' + JSON.stringify(x.c || {}), schermo: x.g, versione: 'precedente' })); if (n.length) scrivi([...n, ...leggi()]); mem.scrivi('segnala', []); } }

// Manda quelle ferme. Il foglio scarta i doppioni: riprovare non fa danni. «Arrivata» solo se il foglio risponde con il suo numero.
let corsa = null;
export const spedisci = () => corsa ||= (async () => {
  try { for (let g = 0; g < 10; g++) { const v = ferme().slice(-20); if (!v.length) break; const r = await fetch(FOGLIO, { method: 'POST', body: JSON.stringify({ app: 'officina-tma', segnalazioni: v.map(({ ok, tk, ...x }) => x) }), signal: AbortSignal.timeout?.(25000) }), s = new Set((await r.json()).ricevute || []); if (!s.size) break; scrivi(leggi().map(x => s.has(x.id) ? { id: x.id, ok: 1, verifica: x.verifica, tk: x.tk } : x)); } } catch { /* senza rete restano ferme: si riprova dopo */ }
  corsa = null; aggiornaFinale();
})();
const riprova = () => { if (ferme().length && navigator.onLine !== false) spedisci(); };

// ---------- Il punto in cui ci si trova ----------
let fonte = null, pagina = {}; const azioni = [];
export const collega = f => { fonte = f; };                                                         // il percorso della lezione dice fase, scelte e misure con parole leggibili
const corto = t => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 45), prova = f => { try { return f(); } catch { return null; } };
const segna = t => { if (t && !(azioni.at(-1) === t)) { azioni.push(t); if (azioni.length > 12) azioni.shift(); } };
if (globalThis.addEventListener) {
  addEventListener('click', e => { const b = e.target.closest?.('button,[role=tab],[data-presa],summary'); if (b && b.id !== 'bSegnala' && !b.closest('#segnala,[data-consegna-qui]')) segna(corto(b.getAttribute('aria-label') || b.innerText || b.textContent || b.dataset.presa)); }, true);
  addEventListener('change', e => { const c = e.target.closest?.('[data-conto]'); if (c && e.target.matches('input,select')) segna(`${c.dataset.conto}: ${corto(e.target.value)}`); }, true);   // solo i conti: i testi liberi e il soprannome non si leggono
}
function contesto(id) {
  const schermo = `${innerWidth} x ${innerHeight}`, chi = pagina.chi || (Q.has('docente') || mem.leggi('docente', null) ? 'docente' : 'studente'), base = { chi, quando: quando(new Date()), azioni: azioni.join(' > '), schermo, versione: VERSIONE };
  if (!id) return { ...base, caso: caso('', 0, '', pagina.nome || 'elenco'), verifica: false, riapri: RADICE };
  const pre = id === 'gru' ? '' : id + '.', n0 = parseInt(Q.get('incarico')), tk = String(Q.get('verifica') || '').replace(/\W/g, '').slice(0, 12), l0 = ['osservazione', 'guidato', 'libero'].includes(Q.get('livello')) ? Q.get('livello') : 'guidato', compito = !!tk && n0 > 0;
  const S = prova(() => fonte?.S()) || mem.leggi(compito ? pre + 'ver.' + [tk, n0, l0].join('.') : pre + 'ripresa', null) || {}, n = S.n || n0 || 0, l = S.liv || l0, fase = prova(() => fonte?.fase()) || S.scheda || '', coppie = v => (v || []).map(x => `${x[0]}: ${x[1]}`).join('; ');
  const k = {}; for (const [c, v] of Object.entries(S.calc || {})) if (v?.scr) k[c] = [v.scr, v.u || '', v.ok ? 'accettato' : 'non accettato']; for (const f of document.querySelectorAll('[data-conto]')) { const i = f.querySelector('input'), u = f.querySelector('select'); if (i?.value && k[f.dataset.conto]?.[2] !== 'accettato') k[f.dataset.conto] = [i.value, u ? u.value : '', k[f.dataset.conto]?.[0] === i.value ? 'non accettato' : 'non ancora controllato']; }
  const mis = coppie(prova(() => fonte?.misure())), conti = Object.entries(k).map(([c, v]) => `${c} = ${v[0]} ${v[1]} (${v[2]})`).join('; ');
  return { ...base, caso: caso(id, n, l, fase), verifica: compito, ...(compito ? { tk } : {}), scelte: coppie(prova(() => fonte?.scelte())), valori: [mis && 'Misure: ' + mis, conti && 'Conti: ' + conti].filter(Boolean).join('. '), altro: [`Parametri: ${JSON.stringify(S.cfg || {})}`, `prove fatte: ${S.prove || 0}`, S.ultimo?.esito && `ultimo esito: ${S.ultimo.esito}`, S.passo != null && `passo del conto: ${S.passo + 1}`].filter(Boolean).join('; '), riapri: n ? `${RADICE}officina_meccanica/${id === 'gru' ? 'index' : id}.html?incarico=${n}&livello=${l}` : '' };
}
const NOMI = { caso: 'Punto', scelte: 'Scelte', valori: 'Valori', azioni: 'Ultime azioni', altro: 'Altri dati', schermo: 'Schermo', versione: 'Versione' };

// ---------- Finestra ----------
let dlg, bozza = { t: '', x: '' }, attuale = '';
function finestra(h, vista = '') {
  if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'segnala'; dlg.setAttribute('aria-labelledby', 'sgH'); for (const ev of ['click', 'keydown', 'keyup', 'pointerdown', 'submit', 'change', 'input']) dlg.addEventListener(ev, e => e.stopPropagation()); document.body.append(dlg); }
  attuale = vista; dlg.innerHTML = h + `<button class="${vista === 'fatta' ? 'primario' : 'chiudi'}" type="button" data-sg="chiudi">${vista === 'fatta' ? 'Riprendi il lavoro' : 'Chiudi'}</button>`; dlg.querySelector('[data-sg=chiudi]').onclick = () => dlg.close(); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; if (vista) dlg.querySelector('button').focus(); return dlg;
}
const invio = () => finestra('<h2 id="sgH">Invio in corso…</h2><p role="status">Bastano pochi secondi. Se chiudi, parte lo stesso.</p>', 'invio'), arrivata = () => finestra('<h2 id="sgH">Segnalazione arrivata</h2><p role="status">Grazie. Verrà letta prima di correggere.</p>', 'fatta');
function attesa() { const n = ferme().length, d = finestra(`<h2 id="sgH">Salvata, non ancora arrivata</h2><p role="status">Manca la rete, o il foglio non risponde. ${copia ? 'Tieni aperta questa pagina: riparte da sola.' : 'Non devi fare altro: riparte da sola, anche se chiudi.'}</p>${n > 1 ? `<p class="tenue">In attesa su questo dispositivo: ${n}.</p>` : ''}<button class="secondario" type="button" id="sgR">Riprova adesso</button>`, 'attesa'); d.querySelector('#sgR').onclick = async () => { invio(); await spedisci(); if (dlg.open && attuale === 'invio') ferme().length ? attesa() : arrivata(); }; }
function modulo(id) {
  const c = contesto(id), f = ferme().length, d = finestra(`<h2 id="sgH">Segnala un problema</h2><p class="tenue">${c.verifica ? 'Non toglie punti e il compito resta com’è.' : 'Parte da sola. Il lavoro resta com’è: dopo riprendi da qui.'}</p><div class="scelta" id="sgT" role="group" aria-label="Tipo di problema">${Object.entries(TIPI).filter(([k]) => id || !['dato', 'risultato'].includes(k)).map(([k, t]) => `<button type="button" data-t="${k}" aria-pressed="${bozza.t === k}">${t}</button>`).join('')}</div><label>Che cosa vedi e che cosa ti aspettavi?<textarea class="campo" id="sgX" maxlength="${MAX}" rows="4" placeholder="Esempio: con questi dati la forza mi viene 480 N, la app dice che è sbagliato.">${esc(bozza.x)}</textarea></label><p class="tenue">Non scrivere nomi, né il tuo né di altri.</p><details><summary>Che cosa parte insieme al testo</summary><p class="tenue dati">${Object.entries(NOMI).filter(([k]) => c[k]).map(([k, t]) => `<b>${t}:</b> ${esc(c[k])}`).join('<br>')}</p></details><p class="r" id="sgE" role="alert"></p><button class="primario" type="button" id="sgOk">Invia la segnalazione</button>${f ? `<p class="tenue">Non ancora arrivate: ${f}. Ripartono da sole.</p>` : ''}`);
  d.querySelector('#sgT').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; bozza.t = b.dataset.t; d.querySelector('#sgE').textContent = ''; for (const x of d.querySelectorAll('[data-t]')) x.setAttribute('aria-pressed', x === b); }; d.querySelector('#sgX').oninput = e => { bozza.x = e.target.value; };
  d.querySelector('#sgOk').onclick = async () => {
    const x = d.querySelector('#sgX').value.trim(), t = d.querySelector('[data-t][aria-pressed=true]')?.dataset.t; if (!t || x.length < 5) { d.querySelector('#sgE').textContent = !t ? 'Scegli prima che tipo di problema è.' : 'Scrivi in poche parole che cosa non torna.'; (t ? d.querySelector('#sgX') : d.querySelector('[data-t]')).focus(); return; }
    const r = { id: Array.from(crypto.getRandomValues(new Uint8Array(10)), y => (y % 36).toString(36)).join(''), tipo: t, testo: x, ...c }; scrivi([r, ...leggi()]); bozza = { t: '', x: '' }; aggiornaFinale(); invio(); if (corsa) await corsa; await spedisci();
    if (dlg.open && attuale === 'invio') leggi().find(y => y.id === r.id)?.ok ? arrivata() : attesa();
  };
}
// Riga nella schermata finale del compito
const testoFinale = () => { const tk = String(Q.get('verifica') || '').replace(/\W/g, '').slice(0, 12), v = leggi().filter(x => x.verifica && x.tk === tk), f = v.filter(x => !x.ok).length; return v.length ? `<b>${v.length === 1 ? 'Hai fatto una segnalazione.' : `Hai fatto ${v.length} segnalazioni.`}</b> ${f ? 'Parte da sola appena c’è rete.' : v.length === 1 ? 'È arrivata.' : 'Sono arrivate.'}`.replace('Parte da sola', f > 1 ? 'Partono da sole' : v.length > 1 ? 'Una parte da sola' : 'Parte da sola') : ''; };
export const riquadroFinale = () => { const t = testoFinale(); return t ? `<div class="resp" data-sg="finale">${t}</div>` : ''; };
function aggiornaFinale() { const e = globalThis.document?.querySelector('[data-sg=finale]'); if (e) e.innerHTML = testoFinale(); }
// id: missione, oppure vuoto nelle pagine senza missione. p: nome della pagina per il codice del caso
export function pulsanteSegnala(id = '', p = {}) {
  pagina = p; if (document.querySelector('#bSegnala')) return; const b = document.createElement('button'); b.id = 'bSegnala'; b.type = 'button'; b.setAttribute('aria-label', 'Segnala un problema'); b.title = 'Segnala un problema'; const h = id && document.querySelector('.scena'); b.innerHTML = '⚑ Segnala'; b.addEventListener('click', e => { e.stopPropagation(); modulo(id); }); if (h) h.append(b); else { b.className = 'fisso'; document.body.append(b); }
  setTimeout(riprova, 2500); addEventListener('online', riprova); setInterval(riprova, 60e3);
}
