// Il filo della lezione, uguale per tutte: istruzioni all'inizio, fasi, pulsanti che restano accesi, ripensamenti, spiegazione finale e scheda che si compila da sola.
import { $, esc, memoria } from './comune.js';
import { GUIDE } from './guide.js';
import { codice, collega } from './segnala.js';
import { S as Su } from './suono.js';
import { nuove, indice, esitoVerifica } from './penalita.js';
import { apri, metti, carica } from './risultato.js';
const mem = memoria(''), RADICE = new URL('../../', import.meta.url).href, nudo = t => String(t).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const NOMI = { osserva: 'Osserva', misura: 'Misura', scegli: 'Scegli', calcola: 'Calcola', monta: 'Monta', prova: 'Prova', capisci: 'Capisci' };
const DICE = { osserva: 'guarda soltanto. Premi dove lampeggia.', domanda: 'hai visto: ora di’ che cosa non va.', causa: 'leggi la causa del guasto.', misura: 'raccogli i dati. La macchina non cambia.', scegli: 'ora decidi tu. Tocca e cambia i pezzi.', calcola: 'controlla con i numeri quello che hai scelto.', previsione: 'di’ che cosa ti aspetti.', monta: 'metti insieme i pezzi che hai scelto.', prova: 'la macchina lavora. Guarda se regge.', capisci: 'leggi che cosa è successo e perché.' };
const CAMBIO = { misura: 'Hai finito di osservare. Ora raccogli i dati.', scegli: 'Da qui decidi tu: puoi cambiare tutto.', calcola: 'Ora i conti: dicono se la scelta va bene.', monta: 'Scelte fatte. Ora monti i pezzi.', prova: 'Ora la macchina lavora. Guarda.', capisci: 'La prova è finita. Leggi che cosa è successo.' };
const FARE = { osserva: ['Osserva', 'Premi solo il pulsante che lampeggia e guarda. Non puoi sbagliare. Poi di’ che cosa non va.'], misura: ['Misura', 'Tocca gli strumenti. I dati finiscono da soli nel taccuino.'], scegli: ['Scegli', 'Qui cominci a decidere tu: cambi i pezzi e vedi subito l’effetto.'], calcola: ['Calcola', 'Controlli la scelta con i conti.'], monta: ['Monta', 'Dici che cosa ti aspetti, poi monti i pezzi scelti.'], prova: ['Prova', 'Avvii la macchina e guardi se regge.'], capisci: ['Capisci', 'Leggi che cosa è successo, perché, e i pericoli veri.'] };

export function percorso(H) {
  const G = GUIDE[H.id], corpo = $('#corpo'), S = () => H.S(); let acceso = null, giu = null, ultima = null, mosso = Date.now(), detto = 0, oraPrima = '', bn = 0;
  const FASI = () => ['osserva', 'misura', 'scegli', ...(S().liv === 'osservazione' ? [] : ['calcola']), ...(H.banco === false ? [] : ['monta']), 'prova', 'capisci'];
  // Istruzioni sempre raggiungibili: stanno nel pannello, così la macchina resta visibile
  const leggo = () => S()?.scheda === 'inizio' && !S().letto;
  const sto = () => S().sto ||= { k: Math.random().toString(36).slice(2, 9), i: H.id, n: S().n, l: S().liv, ...(S().ver ? { v: 1 } : {}), d: Math.floor(Date.now() / 6e4), p: [], g: [], x: {}, f: 0, c: 0 };
  const corpoGuida = () => `<h3>Che cosa vedi</h3><p>${G.v}</p><h3>Che cosa devi capire</h3><p><b>${G.c}</b></p><h3>Che cosa devi fare</h3><ol class="passi">${FASI().map(f => `<li><b>${FARE[f][0]}.</b> ${FARE[f][1]}</li>`).join('')}</ol><h3>A che cosa ti serve</h3><p>${G.s}</p><h3>Se sembra tutto fermo</h3><p>Leggi il riquadro <b>«Adesso»</b>: dice che cosa aspetta la lezione. Puoi sempre tornare indietro e cambiare scelta.</p><h3>Se qualcosa non torna</h3><p>Un dato, una frase o un pulsante ti sembrano sbagliati? Premi <b class="arancio">⚑ Segnala</b>, in basso a sinistra sulla scena. Parte da sola e non perdi punti.</p><p class="tenue">Le tue scelte finiscono da sole nella tua scheda: alla fine la rileggi, la stampi o la mandi al docente.</p>`;
  const apertura = () => `<div class="guida"><h2>Prima di cominciare</h2>${corpoGuida()}<div class="incolla"><button class="primario" data-pz="comincia">Ho letto, comincio</button></div></div>`;

  // ---------- In che fase sei
  function stato() { const s = S(), t = s.scheda; if (t === 'inizio' || t === 'rompi') return ['osserva', corpo.querySelector('[data-acc]') ? 'domanda' : 'osserva']; if (t === 'indagine') return ['osserva', 'causa']; if (t === 'misura') return ['misura']; if (t === 'monta') return ['scegli']; if (t === 'calcola') return ['calcola']; if (t === 'capisci' || t === 'consegna') return ['capisci']; return H.inProva() || H.banco === false && H.inBanco() ? ['prova'] : H.banco === false ? ['prova', 'previsione'] : ['monta', H.inBanco() ? 'monta' : 'previsione']; }
  const fascia = document.createElement('div'); fascia.id = 'fasi'; $('.pannello header').after(fascia); const cambio = document.createElement('div'); cambio.id = 'cambio'; cambio.setAttribute('role', 'status'); cambio.hidden = true; $('.scena').append(cambio); let cT;
  function fasi() {
    if (leggo()) { fascia.innerHTML = ''; ultima = null; return; }
    const F = FASI(), [f, d] = stato(), i = F.indexOf(f), h = `<ol aria-hidden="true">${F.map((x, j) => `<li class="${j < i ? 'f' : j === i ? 'q' : ''}"></li>`).join('')}</ol><p><b>Fase ${i + 1} di ${F.length}, ${NOMI[f]}:</b> ${DICE[d || f]}</p>`; if (fascia.innerHTML !== h) fascia.innerHTML = h;
    if (ultima && ultima !== f && CAMBIO[f]) { cambio.innerHTML = `<b>${NOMI[f]}</b>${CAMBIO[f]}`; cambio.hidden = false; clearTimeout(cT); cT = setTimeout(() => { cambio.hidden = true; }, 2200); } ultima = f;
  }

  // ---------- Pulsanti che restano accesi: un tocco avvia, un altro ferma. Tenerli premuti funziona come prima
  const fisso = k => H.fisso(k), spegni = () => { if (!acceso) return; acceso = null; H.molla(); }, dentro = e => { const b = e.target.closest?.('[data-tieni]'); return b && !b.disabled && fisso(b.dataset.tieni) ? b : null; };
  document.addEventListener('pointerdown', e => { mosso = Date.now(); const b = dentro(e); if (!b) return; const k = b.dataset.tieni; if (acceso === k) { e.preventDefault(); e.stopImmediatePropagation(); spegni(); giu = null; return; } giu = { k, t: e.timeStamp }; }, true);
  addEventListener('pointerup', e => { if (giu && e.timeStamp - giu.t < 350 && dentro(e)?.dataset.tieni === giu.k) acceso = giu.k; giu = null; }, true); addEventListener('pointercancel', () => { giu = null; }, true);
  document.addEventListener('click', e => { if (e.detail !== 0) return; const b = dentro(e); if (!b) return; e.stopImmediatePropagation(); const k = b.dataset.tieni; if (acceso === k) spegni(); else { acceso = k; H.premi(k); } }, true);
  for (const ev of ['keydown', 'input', 'wheel']) addEventListener(ev, () => { mosso = Date.now(); }, { capture: true, passive: true });
  addEventListener('blur', () => { acceso = null; });
  function pulsanti() {
    const T = H.tenuti(); if (acceso && !T[acceso]) acceso = null; for (const b of document.querySelectorAll('[data-tieni]')) { const k = b.dataset.tieni; if (!fisso(k)) continue; const p = H.quanto(k), on = !!T[k]; let q = b.querySelector('small'); if (!q) { q = document.createElement('small'); b.append(q); } const n = p == null ? null : Math.max(0, Math.min(100, Math.round(p))), t = on ? `In corso${n == null ? '' : ` ${n}%`}: tocca per fermare` : n > 0 && n < 100 ? `Fermo al ${n}%: tocca per continuare` : 'tocca per avviare'; if (q.textContent !== t) q.textContent = t; b.classList.toggle('va', on); b.style.setProperty('--q', (n ?? 0) + '%'); }
    if (acceso && (!document.querySelector(`[data-tieni="${acceso}"]`) || acceso !== 'durata' && H.finito?.(acceso) && H.quanto(acceso) >= 100)) spegni(); const pa = $('#pausa'); if (pa && !pa.dataset.ok) { pa.dataset.ok = 1; pa.textContent = 'In pausa: tocca il pulsante per continuare.'; }
  }
  // Se la lezione aspetta e nessuno tocca nulla, lo dice
  setInterval(() => {
    if (!S() || document.hidden) return; pulsanti(); const T = H.tenuti(), o = $('#ora'), ora = o.hidden ? '' : o.textContent.replace(/^Adesso/, ''), tiene = Object.values(T).some(Boolean); if (tiene) mosso = Date.now();
    if (H.inBanco() && tiene && !acceso && oraPrima && ora !== oraPrima && !H.inProva()) { o.classList.remove('nuovo'); void o.offsetWidth; o.classList.add('nuovo'); Su.ok(); navigator.vibrate?.(30); } oraPrima = ora;
    const f = stato()[0], q = ['osserva', 'monta', 'prova'].includes(f) ? 15e3 : 45e3; if (ora && !leggo() && !tiene && !document.querySelector('dialog[open]') && f !== 'capisci' && Date.now() - Math.max(mosso, detto) > q && !(document.activeElement?.matches('input,textarea'))) { detto = Date.now(); H.avvisa('La lezione aspetta te. ' + ora, 6000); o.classList.remove('nuovo'); void o.offsetWidth; o.classList.add('nuovo'); }
  }, 150);
  // «Tieni premuto» diventa «Premi» quando il pulsante resta acceso da solo
  const adesso = r => { if (leggo()) return ['Leggi le istruzioni, poi premi «Ho letto, comincio».', ['[data-pz=comincia]']]; if (finita()) return ['Consegna il risultato al docente, qui sotto.', []]; if (!r) return S().scheda === 'capisci' ? ['Leggi la spiegazione, poi rispondi alla domanda con parole tue.', []] : r; const k = r[1].some(q => { const m = q.match(/data-tieni="?([a-z]+)/); return q === '#bDurata' || q === '#bPompa' || m && fisso(m[1]); }); return k ? [r[0].replace(/Tieni premut[oa](?= «Premi)/, 'Tocca').replace(/Tieni premut[oa]/, 'Premi').replace(/tieni premut[oa]/, 'premi'), r[1]] : r; };

  // ---------- Verifica: consegna alla fine, oppure prima se lo studente si ferma
  const finita = () => !!S()?.ver && !!corpo.querySelector('[data-consegna-qui]'), aperta = () => !!S()?.ver && !finita(), CONSEGNA = '<button class="secondario" data-pz="consegna">Consegna adesso</button>';
  function consegna() { H.foglio('<h2>Consegni adesso?</h2><p>La verifica si chiude e non puoi più riprenderla. Contano solo i calcoli già finiti.</p><button class="primario" data-pz="consegnaSi">Sì, chiudi la verifica</button>'); }
  function consegnaSi() { $('#foglio').close(); if (!aperta()) return; const s = { ...S() }; if (s.inCorso) s.prove++; Object.assign(s, { inCorso: 0, prev: null, banco: null, tend: null, prov: null, scheda: 'consegna' }); s.consegnata = indice({ ...s, pen: s.pen || nuove() }, { ok: false, costo: 0, peso: 0, frazione: H.nec(), giusta: false }).parziale; acceso = null; H.molla(); H.rientra(s); H.salva(); H.avvisa('Verifica chiusa. Ora consegna il risultato.', 4000); corpo.scrollTop = 0; }
  const consegnata = () => '<h2 class="esito r">Consegnata prima della fine</h2><p>Hai chiuso la verifica senza arrivare a un collaudo riuscito.</p>' + esitoVerifica(S(), false, { parziale: S().consegnata }, H.id);
  if (new URLSearchParams(location.search).get('verifica')) carica().catch(() => {});             // subito, così alla fine il pannello è già pronto anche senza rete

  // ---------- Tornare indietro
  function torna() { if (S().scheda !== 'collauda' || !(H.inBanco() || H.inProva())) return; const d = document.createElement('div'); d.className = 'torna'; d.innerHTML = `<button data-pz="cambia">↩ Cambia scelta</button>${H.rimonta && !H.inProva() ? '<button data-pz="rimonta">⟲ Rimonta da capo</button>' : ''}`; corpo.append(d); }
  function chiediCambio() {
    if (!H.inProva()) { fai(); return; } const s = S(), ult = s.ver && s.prove + 1 >= s.provMax; H.foglio(ult ? '<h2>È l’ultima prova</h2><p>In verifica non puoi più fermarla: portala fino in fondo.</p>' : `<h2>Fermi la prova?</h2><p>Torni in Scegli e cambi i pezzi. Questa prova conta come fatta, ma non rompi niente.</p><button class="primario" data-pz="ferma">Ferma e cambia scelta</button>`);
  }
  function fai() { const in_ = H.inProva(); sto().f++; if (in_) { const s = S(); s.prove++; sto().p.push({ s: H.scelte(s.cfg), p: sto().prevT || '', e: 'Fermata da te prima della fine', o: 0, r: [] }); sto().c = s.prove; if (!s.ver && s.prove >= s.provMax) s.provMax = s.prove + 1; } acceso = null; H.cambia(in_); H.avvisa(in_ ? 'Prova fermata. Cambia quello che vuoi, poi riprova.' : 'Puoi cambiare le scelte. Non hai perso niente.', 4500); }

  // Le quattro lezioni più vecchie non hanno un elenco delle scelte: si legge dal pannello
  function leggiPannello() { const k = sto(); if (S().scheda === 'monta') { const L = []; for (const r of corpo.querySelectorAll('.riga')) { const o = r.querySelector('output'), b = r.querySelector('b'); if (o && b) L.push([nudo(b.textContent), nudo(o.textContent)]); } for (const q of corpo.querySelectorAll('.scelta,.bracci')) { const t = q.previousElementSibling, b = q.querySelector('[aria-pressed=true] b'); if (b) L.push([t?.matches('.tit') ? nudo(t.textContent) : 'Scelta', nudo(b.textContent)]); } k.sc = L; } if (S().scheda === 'misura') k.mi = [...corpo.querySelectorAll('.taccuino .get:not(.vecchia)')].map(e => { const i = e.querySelector('i')?.textContent || ''; return [nudo(i), nudo(e.textContent.replace(i, ''))]; }); }
  H.scelte ||= () => sto().sc || []; H.misure ||= () => sto().mi || [];
  collega({ S, fase: () => leggo() ? 'istruzioni' : stato()[0], scelte: () => H.scelte(S().cfg), misure: () => H.misure() });   // per «Segnala»
  // ---------- Spiegazione finale
  const el = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
  function mosse() { const s = S(), k = sto(), L = [], m = H.misure(), q = k.p.at(-1); if (k.vera) L.push(k.acc ? `Hai osservato e hai detto: «${esc(k.acc)}». La causa vera: ${esc(k.vera)}.` : `Hai osservato il guasto: ${esc(k.vera)}.`); if (m.length) L.push(`Hai misurato: ${m.map(x => esc(x[0])).join(', ')}.`); if (q?.s.length) L.push(`Hai scelto: ${q.s.map(x => `${esc(x[0])} <b>${esc(x[1])}</b>`).join(', ')}.`); const c = H.conti(); if (c.length) L.push(`Hai finito ${c.length === 1 ? 'un conto' : c.length + ' conti'}${Object.keys(k.x).length ? `, correggendo ${Object.values(k.x).reduce((a, b) => a + b, 0)} errori` : ' senza errori'}.`.replace('correggendo 1 errori', 'correggendo un errore')); if (q?.p) L.push(`Avevi previsto: ${esc(q.p.toLowerCase())}. È finita così: ${esc(q.e.toLowerCase())}.`); if (s.prove > 1) L.push(`È la tua prova numero ${s.prove}.`); return L; }
  function spiega() {
    const s = S(), ok = corpo.querySelector('.esito')?.classList.contains('v'), finita = s.ver && (ok || s.prove >= s.provMax), dove = [...corpo.children].find(e => e.matches('.indice,button,.resp.bene') || e.querySelector?.('button')) || null, d = document.createElement('div'); d.className = 'fine';
    const scheda = `<button class="secondario" data-pz="scheda">Apri la mia scheda compilata</button>`; if (s.ver) { if (finita) { d.innerHTML = scheda; corpo.append(d); } return; }
    d.innerHTML = `<h3>Che cosa hai fatto</h3><ol class="passi">${mosse().map(x => `<li>${x}</li>`).join('')}</ol>${ok ? `<h3>La domanda era: ${G.c}</h3><p>${G.p}</p><h3>In officina si fa così</h3><ol class="passi">${G.f.map(x => `<li>${x}</li>`).join('')}</ol><h3 class="r">Pericoli veri</h3>${el(G.r)}<h3>Dove si sbaglia più spesso</h3>${el(G.k)}` : `<h3 class="r">In officina vera rischiavi</h3>${el(G.r)}<details><summary>Dove si sbaglia più spesso</summary>${el(G.k)}</details>`}`; corpo.insertBefore(d, dove);
    if (ok) { const f = document.createElement('div'); f.className = 'fine'; f.innerHTML = `<h3>Ora scrivilo tu</h3><label>${G.c}<textarea class="campo" data-w="w" rows="3" maxlength="400">${esc(sto().w || '')}</textarea></label><label>Un pericolo di questo lavoro e come lo eviti<textarea class="campo" data-w="w2" rows="2" maxlength="300">${esc(sto().w2 || '')}</textarea></label>`; corpo.insertBefore(f, dove); }
    const b = document.createElement('div'); b.innerHTML = scheda; corpo.append(b);
  }
  // ---------- Scheda che si compila da sola
  function raccogli() {
    const s = S(), k = sto(); if (s.scheda === 'indagine' && !k.vera) k.vera = nudo(corpo.querySelector('.esito')?.textContent || ''); if (s.scheda !== 'capisci') { if (s.prove < k.c) k.c = s.prove; return; }
    if (s.prove !== k.c && corpo.querySelector('.esito') && !s.ultimo?.interrotta) { k.c = s.prove; const e = corpo.querySelector('.esito'), t = corpo.querySelector('table'); k.p.push({ s: H.scelte(s.ultimo?.cfg || s.cfg), p: k.prevT || '', e: nudo(e.textContent), o: e.classList.contains('v') ? 1 : 0, r: t ? [...t.querySelectorAll('tr')].slice(1).map(r => [...r.children].map(c => nudo(c.textContent)).slice(0, 3)) : [] }); k.p = k.p.slice(-12); H.salva(); }
    archivia();
  }
  function archivia() { const s = S(), k = sto(), v = { ...k, m: H.misure(), q: H.conti().map(x => [...x, k.x[x[2]] || 0]), a: Object.values(s.aiuti || {}).reduce((a, b) => a + (+b || 0), 0), t: Math.round(s.tempo || 0), ind: s.fatto?.ind ?? null, z: codice(), so: mem.leggi('soprannome', '') }; delete v.x; delete v.c; delete v.sc; delete v.mi; delete v.prevT; const L = mem.leggi('schede', []).filter(x => x.k !== k.k); L.unshift(v); mem.scrivi('schede', L.slice(0, 40)); return v; }
  function segna() { const k = sto(), t = [...corpo.querySelectorAll('.resp')].map(e => nudo(e.textContent)).filter(Boolean).slice(0, 6), o = [...(corpo.querySelector('.somma')?.children || [])].map(e => nudo(e.textContent)).join(', '); k.g.push({ s: H.scelte(S().cfg), t: [...t, ...(o ? [o] : [])] }); k.g = k.g.slice(-12); H.salva(); archivia(); H.avvisa(`Scritto nella scheda: riga ${k.g.length}.`); Su.bip(); }
  document.addEventListener('click', e => {
    const a = e.target.closest?.('[data-acc]'), p = e.target.closest?.('[data-prev]'); if (a && !leggo()) sto().acc = nudo(a.getAttribute('aria-label') || a.textContent); if (p) { sto().prevT = nudo(p.textContent); sto().dom = nudo(corpo.querySelector('.dice')?.textContent || ''); }
    const b = e.target.closest?.('[data-pz]'); if (!b) return; e.stopPropagation(); ({
      comincia() { S().letto = 1; mosso = Date.now(); Su.scatto(); H.salva(); H.ridisegna(); corpo.scrollTop = 0; }, istruzioni() { H.foglio('<h2>Istruzioni della lezione</h2>' + corpoGuida()); }, cambia: chiediCambio, consegna, consegnaSi, ferma() { $('#foglio').close(); fai(); }, rimonta() { acceso = null; H.rimonta(); H.avvisa('Rimonti da capo. Non hai perso niente.'); }, segna, scheda() { archivia(); window.open(RADICE + 'scheda.html#k=' + sto().k, '_blank'); }, schede() { window.open(RADICE + 'scheda.html', '_blank'); }
    })[b.dataset.pz]?.();
  }, true);
  document.addEventListener('submit', e => { const id = e.target.closest?.('[data-conto]')?.dataset.conto; if (id) setTimeout(() => { const c = S().calc[id]; if (c && !c.ok && c.msg && c.scr) { sto().x[id] = (sto().x[id] || 0) + 1; H.salva(); } }, 0); }, true);
  document.addEventListener('input', e => { const w = e.target.dataset?.w; if (w) { sto()[w] = e.target.value; clearTimeout(bn); bn = setTimeout(() => { H.salva(); archivia(); }, 400); } });
  // Da chiamare ogni volta che il pannello è ridisegnato
  function dopo() {
    if (S().ver) apri(S(), H.id); document.body.classList.toggle('leggo', leggo()); if (leggo()) { fasi(); return; } leggiPannello(); raccogli(); const s = S(); if (s.scheda === 'capisci') spiega(); torna(); if (s.scheda === 'monta') { const b = document.createElement('button'); b.className = 'secondario'; b.dataset.pz = 'segna'; b.textContent = `Scrivi questa scelta nella scheda${sto().g.length ? ` (${sto().g.length})` : ''}`; corpo.append(b); } const v = corpo.querySelector('.scopo'); if (v) { v.dataset.pz = 'istruzioni'; delete v.dataset.az; v.innerHTML = '<u>Rileggi le istruzioni</u>'; } if (aperta() && !H.inBanco() && !H.inProva()) corpo.insertAdjacentHTML('beforeend', CONSEGNA); fasi(); pulsanti(); metti();
  }
  return { leggo, apertura, dopo, adesso, fasi, tiene: () => !!acceso, spegni, sto, cambio: chiediCambio, consegnata, menu: () => (aperta() ? CONSEGNA : '') + '<button class="secondario" data-pz="istruzioni">Istruzioni della lezione</button><button class="secondario" data-pz="schede">Le mie schede</button>' };
}
