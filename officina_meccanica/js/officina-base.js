// Base comune delle missioni nuove: incarico, taccuino, calcoli, collaudo, punteggio, verifica, sfida.
// Ogni missione passa un oggetto M con i suoi dati, la sua fisica, la sua scena e i suoi gesti.
import { consenti } from './accesso.js';
import { Palco } from './grafica/palco.js';
import { THREE } from './grafica/utili.js';
import { officina } from './grafica/officina3d.js';
import { controlla, num } from './blocco.js';
import { nuove, sbaglio, persi, indice, elenco, regole, esitoVerifica, REGOLE } from './penalita.js';
import { S as Su, suono, sveglia, motore } from './suono.js';
import { decodifica, confronta, linkSfida, pulisci } from './sfida.js';
import { ritmo } from './ritmo.js';
import { percorso } from './percorso.js';
import { $, esc, memoria, dito, avvisa, foglio, riprendibile } from './comune.js';
export { THREE, num, Su, $, esc, dito, avvisa, foglio, motore, sbaglio };
export const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const LIVELLI = { osservazione: 'Osservazione', guidato: 'Calcolo guidato', libero: 'Calcolo libero' };
const TAB = [['misura', 'Misura'], ['monta', 'Scegli'], ['calcola', 'Calcola'], ['collauda', 'Collauda']];

export async function missione(M) {
  if (!await consenti(M.id)) return;
  const { DATI: D, TESTI, SCHEDE, SCOPO, F } = M, Q = new URLSearchParams(location.search), memo = memoria(M.id + '.'), prese = {}, tenuti = {};
  let S, inc, sc, pr = null, rv = null, film = null, sfida = null, docente = false, veloce = 1;
  const ver = () => F.verifica(inc, S.cfg), P = () => M.passi(inc, S.cfg);
  // Una missione può misurare altro al posto del peso, per esempio le ore
  const UP = M.peso?.un || 'kg', pe = t => M.peso ? t.replace(/peso/g, M.peso.nome.toLowerCase()) : t;
  const dida = document.createElement('div'); dida.className = 'dida'; dida.hidden = true; $('.scena').append(dida);
  const C = { get S() { return S; }, get inc() { return inc; }, get sc() { return sc; }, get pr() { return rv || pr; }, get film() { return film; }, get v() { return ver(); }, D, F, tenuti, oss: () => S.liv === 'osservazione', lib: () => S.liv === 'libero' || (!!S.ver && S.liv !== 'osservazione') };

  // ---------- Stato ----------
  const salva = C.salva = () => memo.scrivi(S.ver ? 'ver.' + S.ver : 'ripresa', { ...S, sfida, docente });
  function nuovo(n, liv, extra = {}) { inc = F.incarico(n, liv); S = { n, liv, cfg: { ...inc.vecchio }, ini: {}, accusa: null, mis: {}, calc: {}, passo: 0, scheda: 'inizio', prove: 0, rotture: 0, aiuti: {}, pen: nuove(), ver: null, tempo: 0, vincolo: null, fatto: null, prev: null, banco: null, visti: {}, mossi: {}, provMax: D.montaggiMax || 4, ...(S?.n === n && S.liv === liv && !extra.ver ? { sto: S.sto, letto: S.letto } : {}), ...extra }; prepara(); }
  function monta3d() { M.monta(C); $('[data-vista=vicino]') && ($('[data-vista=vicino]').hidden = !['indagine', 'capisci'].includes(S.scheda)); posa(); }
  const posa = C.posa = () => { M.posa(C, rv || pr || film); sc?.sporca(); };
  function prepara() { basta(); inc = F.incarico(S.n, S.liv); pr = null; film = null; S.forze = 0; M.incarico?.(C); monta3d(); sc.forze(); sc.vista(S.scheda === 'inizio' ? M.vistaInizio || 'insieme' : 'insieme', true); if (S.scheda === 'indagine') sc.vista('vicino', true); if (S.inCorso && S.scheda === 'collauda') { riprendi(); return; } if (S.scheda === 'capisci') mostraFine(); salva(); disegna(); }

  // ---------- Taccuino ----------
  const MIS = M.misure, FIS = M.fissi || {}, attuale = k => (MIS[k] || FIS[k]).val(inc, S.cfg, S), haDato = C.haDato = k => k in FIS || (k in S.mis && S.mis[k] === attuale(k));
  const testoDato = C.testoDato = k => k in FIS || k in S.mis ? `${num(k in FIS ? attuale(k) : S.mis[k], (MIS[k] || FIS[k]).dec || 0)} ${(MIS[k] || FIS[k]).un || ''}`.trim() : S.calc[k]?.txt || '';
  C.annota = k => { S.mis[k] = attuale(k); Su.bip(); salva(); };
  const firma = id => (M.dip[id] || []).map(k => S.cfg[k]).join('.'), fatto = C.fatto = id => !!S.calc[id]?.ok && S.calc[id].firma === firma(id);
  const gettoni = (tag, conti) => [...Object.keys(S.mis).filter(k => MIS[k] && (!conti || !MIS[k].nascosto)), ...(S.liv === 'osservazione' ? [] : Object.keys(FIS))].map(k => `<${tag} class="get ${haDato(k) ? '' : 'vecchia'}" data-dato="${k}"><i>${(MIS[k] || FIS[k]).nome}</i> ${testoDato(k)}</${tag}>`).join('') + (conti ? P().filter(p => fatto(p.id)).map(p => `<${tag} class="get" data-dato="${p.id}"><i>${p.sim}</i> ${S.calc[p.id].txt}</${tag}>`).join('') : '');
  const mancanti = C.mancanti = () => S.liv === 'osservazione' ? 0 : P().filter(p => !fatto(p.id)).length;

  // ---------- Scelte ----------
  function imposta(k, v) { S.mossi[k] = 1; S.ult = k; S.rimedia = null; if (S.cfg[k] !== v) { S.cfg[k] = v; S.prev = null; Su.scatto(); monta3d(); } salva(); disegnaCorpo(); segni(); }
  function sceltaHtml(q) {
    const voci = q.voci(inc), v = S.cfg[q.k]; if (q.passo) { const b = (n, t) => `<button data-sposta="${q.k}" data-d="${n}" ${(n < 0 ? v <= voci[0] : v >= voci.at(-1)) ? 'disabled' : ''} aria-label="${n > 0 ? 'più' : 'meno'} ${Math.abs(n)}, ${q.tit}">${t}</button>`, g = voci.length > 40; return `<div class="riga"><span><b>${q.tit}</b>${q.nota ? `<small>${q.nota}</small>` : ''}</span><div class="passo">${g ? b(-10, '−10') : ''}${b(-1, '−')}<output data-out="${q.k}">${v}</output>${b(1, '+')}${g ? b(10, '+10') : ''}</div></div>`; }
    return `<div class="tit">${q.tit}</div><div class="scelta">${voci.map(x => `<button data-set="${q.k}" data-v="${x}" aria-pressed="${v === x}"><b>${q.nome ? q.nome(x) : String(x).replace('.', ',')}</b>${q.sotto ? q.sotto(x, inc) : ''}</button>`).join('')}</div>`;
  }

  // ---------- Prese nella scena ----------
  function metti(el, p, vis) { el.hidden = !vis; if (!vis) return; const [x, y] = sc.schermo(p); el.style.transform = `translate(${Math.max(26, Math.min(sc.w - 26, x)).toFixed(1)}px,${Math.max(26, Math.min(sc.h - 26, y)).toFixed(1)}px)`; }
  function creaPrese() {
    const box = $('#segni'); for (const p of M.prese) {
      const b = document.createElement('button'); b.className = 'presa'; b.dataset.presa = p.id; b.innerHTML = `<span>${p.sim}</span><em>${p.nome}</em>`; b.setAttribute('aria-label', p.aria || p.nome); b.hidden = true; box.append(b); prese[p.id] = b; let d = null;
      const ang = e => { const [x, y] = sc.schermo(p.centro(C)), r = $('#tela').getBoundingClientRect(); return Math.atan2(e.clientY - r.top - y, e.clientX - r.left - x); }, dopo = () => { posa(); segni(); aggiorna(); adesso(); };
      if (p.tocca) { b.addEventListener('click', () => { p.tocca(C); }); continue; }
      b.addEventListener('pointerdown', e => { sveglia(); e.preventDefault(); b.focus({ preventScroll: true }); b.setPointerCapture(e.pointerId); d = { x: e.clientX, y: e.clientY, a: p.centro ? ang(e) : 0, m: 0 }; p.giu?.(C); });
      b.addEventListener('pointermove', e => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!dx && !dy) return; d.m += Math.abs(dx) + Math.abs(dy); let da = 0; if (p.centro) { const a = ang(e); da = a - d.a; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; d.a = a; } d.x = e.clientX; d.y = e.clientY; p.muovi(C, dx, dy, da); dopo(); });
      const su = () => { if (!d) return; if (d.m < 3 && p.spiega) avvisa(p.spiega, 4000); d = null; p.su?.(C); posa(); salva(); disegnaCorpo(); segni(); }; b.addEventListener('pointerup', su); b.addEventListener('pointercancel', su);
      b.addEventListener('keydown', e => { const f = p.tasti?.[e.key]; if (f) { e.preventDefault(); e.stopPropagation(); f(C); salva(); dopo(); } }); b.addEventListener('blur', () => { if (!d && p.lascia) { p.lascia(C); disegnaCorpo(); dopo(); } });
    } sc.etic = document.createElement('div'); box.append(sc.etic);
  }
  function segni() {
    if (!S || !sc?.etic) return; for (const p of M.prese) { const vis = !!p.vis(C); metti(prese[p.id], vis ? p.pos(C) : null, vis); }
    let h = ''; const messi = [], et = (p, t, k = 'f') => { let [x, y] = sc.schermo(p); const w = t.length * 7.9 + 16; x = Math.max(w / 2 + 4, Math.min(sc.w - w / 2 - 4, x)); for (let i = 0; i < 6; i++) { const o = messi.find(m => Math.abs(m[0] - x) < (m[2] + w) / 2 && Math.abs(m[1] - y) < 25); if (!o) break; y = o[1] + 26; } y = Math.max(16, Math.min(sc.h - 14, y)); messi.push([x, y, w]); h += `<div class="eti ${k}" style="transform:translate(${x.toFixed(0)}px,${y.toFixed(0)}px) translate(-50%,-50%)">${t}</div>`; };
    if (!sc.volo) M.etichette?.(C, et); if (sc.etic.innerHTML !== h) sc.etic.innerHTML = h;
  }
  C.segni = segni;

  // ---------- Pannello ----------
  function disegna() {
    $('#sotto').textContent = `Incarico ${S.n} · ${LIVELLI[S.liv]}${S.ver ? ' · verifica' : docente ? ' · incarico assegnato' : ''}${persi(S) ? ` · penalità −${persi(S)}` : ''}`; const n = $('#schede'); n.hidden = ['inizio', 'indagine', 'capisci', 'consegna'].includes(S.scheda); n.innerHTML = TAB.filter(t => t[0] !== 'calcola' || S.liv !== 'osservazione').map(([id, t]) => `<button role="tab" data-scheda="${id}" aria-selected="${S.scheda === id}">${t}</button>`).join('');
    const f = $('#fascia'), r = []; if (sfida) r.push(`Da battere: ${esc(sfida.nome)}, indice ${sfida.ind} (${num(sfida.kg, 1)} ${UP}, ${num(sfida.eur)} €)`); if (S.vincolo) r.push(S.vincolo.testo); f.hidden = !r.length; f.textContent = r.join(' · '); disegnaCorpo(); segni(); sc.sporca();
  }
  C.disegna = disegna; const disegnaCorpo = C.corpo = () => { $('#corpo').innerHTML = Pz.leggo() ? Pz.apertura() : S.scheda === 'consegna' ? Pz.consegnata() : CORPI[S.scheda](); aggiorna(); Pz.dopo(); adesso(); };
  const scrivi = (q, t, c) => { const e = $(q); if (e) { if (e.textContent !== t) e.textContent = t; if (c !== undefined) e.className = c; } }, aggiorna = C.aggiorna = () => { M.letture?.(C, scrivi); const di = M.didascalia?.(C) || ''; if (dida.innerHTML !== di) dida.innerHTML = di; dida.hidden = !di; const pa = $('#pausa'); if (pa && pr) pa.hidden = !!tenuti.durata || !(pr.prog > 0) || !!pr.esito; };
  function forzeSu(si) { $('#bForze').setAttribute('aria-pressed', !!si); S.forze = si ? 1 : 0; posa(); segni(); }
  function vai(id) {
    basta(); if (S.inCorso && S.prev) { if (id !== 'collauda') Pz.cambio(); else if (S.scheda !== 'collauda' || (!pr && !S.banco)) riprendi(); return; }
    if (id !== 'collauda') { pr = null; S.banco = null; } film = null; S.scheda = id; if (id === 'calcola' && S.liv === 'guidato') { const q = P().findIndex(p => !fatto(p.id)); if (q >= 0) S.passo = q; } S.passo = Math.min(S.passo, P().length - 1); forzeSu(false); monta3d(); sc.vista('insieme'); salva(); disegna(); $('#corpo').scrollTop = 0;
  }
  C.vai = vai; const riquadro = () => S.ver ? '' : M.riquadro?.(C) || '';
  // La prima scena finisce quando compare la domanda: da lì si può rivedere tutto da capo
  const iniHtml = () => { const h = M.inizio(C); return h + (M.rivedi !== false && (M.visto ? M.visto(C) : h.includes('data-acc')) ? '<button class="secondario" data-az="riguarda">Rivedi la scena da capo</button>' : M.ritmo === false ? '' : '<p class="tenue" style="margin-top:10px">Vuoi più tempo? Rallenta la scena con i pulsanti «Velocità».</p>'); }, iniFinito = () => M.visto ? M.visto(C) : !!$('#corpo [data-acc]');
  const CORPI = {
    inizio: () => `${iniHtml()}<button class="scopo" data-az="scopo">${SCOPO.breve} <u>Leggi</u></button>`, indagine: () => M.indagine(C),
    misura: () => `<div class="strumenti">${M.strumenti.filter(s => !s.se || s.se(C)).map(s => `<button data-str="${s.id}">${s.t}</button>`).join('')}</div><div class="taccuino"><h2>Taccuino</h2><div class="gett">${gettoni('span') || '<span class="tenue">Ancora vuoto.</span>'}</div></div>${M.sottoMisura?.(C) || ''}<button class="secondario" data-az="dati">Dati dell’incarico</button>`,
    monta() { const v = ver(), m = v.perche, os = C.oss(); return `${riquadro()}${M.sopraScelte?.(C) || ''}${M.scelte.filter(q => !q.se || q.se(C)).map(sceltaHtml).join('')}${m ? `<div class="resp">${m}</div>` : ''}${os ? M.osserva?.(C, v) || '' : ''}<div class="somma"><div><span>${M.peso?.nome || 'Peso'}</span> ${num(v.peso, v.peso < 10 && !M.peso ? 2 : 1)} ${UP}</div><div><span>Costo</span> ${num(v.costo)} €</div></div><button class="secondario" data-scheda="${os ? 'collauda' : 'calcola'}">${os ? 'Vai al collaudo' : 'Fai i conti'}</button>`; },
    calcola: () => S.liv === 'libero' ? calcoloLibero() : calcoloGuidato(),
    collauda() {
      const mk = mancanti(); if (S.ver && mk && !pr && !S.banco) return `<p class="dice">Il collaudo si apre quando i calcoli sono finiti.</p><p>${mk === 1 ? 'Manca un conto.' : `Mancano ${mk} conti.`}</p><button class="primario" data-scheda="calcola">Vai ai calcoli</button>`;
      if (!S.prev) return `${mk ? `<div class="resp">${mk === 1 ? 'Ti manca un conto.' : `Ti mancano ${mk} conti.`} Provare adesso, a caso, costa <b>${REGOLE.caso} punti</b>.</div>` : ''}${riquadro()}<p class="dice">${TESTI.domanda}</p><div class="prev">${M.previsioni.map(([k, t]) => `<button data-prev="${k}">${t}</button>`).join('')}</div><p class="tenue" style="margin-top:12px">Montaggi rimasti: ${S.provMax - S.prove}. Ogni rottura si paga.</p>`;
      if (!pr) return M.banco.html(C); return `${M.provaHtml(C)}<div class="leve" style="grid-template-columns:1fr"><button data-tieni="durata" id="bDurata">${TESTI.pulsante}<small>${dito() ? 'tieni premuto' : 'tieni premuto o Spazio'}</small></button></div><p class="tenue" id="pausa" hidden>In pausa: tieni premuto per continuare.</p>`;
    }, capisci
  };

  // ---------- Calcoli ----------
  const inserisci = p => `<form class="conto" data-conto="${p.id}"><label for="i_${p.id}">${p.sim} =</label><input id="i_${p.id}" inputmode="decimal" autocomplete="off" value="${esc(S.calc[p.id]?.scr || '')}">${p.un.length > 1 ? `<select aria-label="unità" id="u_${p.id}">${p.un.map(u => `<option ${S.calc[p.id]?.u === u ? 'selected' : ''}>${u}</option>`).join('')}</select>` : `<span id="u_${p.id}">${p.un[0]}</span>`}<button>OK</button></form>`;
  const dopo = p => p.poi ? `${p.poi[1] ? `<p class="tenue">${p.poi[1]}</p>` : ''}<button class="secondario" data-scheda="monta">${p.poi[0]}</button>` : '';
  function calcoloGuidato() {
    const L = P(), p = L[S.passo], st = S.calc[p.id] || {}, ok = fatto(p.id), fok = p.formule[st.f]?.ok, posti = st.posti || {}, pronti = fok && p.slot.every(s => posti[s[0]] && (haDato(posti[s[0]]) || fatto(posti[s[0]])));
    let h = `<div class="elenco">${L.map((q, i) => `<button data-passo="${i}" class="${fatto(q.id) ? 'f' : ''}" aria-current="${i === S.passo}" aria-label="${q.nome}">${q.sim.replace('_', '')}</button>`).join('')}</div><p class="dice"><b>${p.nome}.</b> ${p.serve}</p>`; if (ok) return h + `<div class="resp bene">${p.sim} = ${st.txt}</div>${dopo(p)}${S.passo < L.length - 1 ? '<button class="primario" data-az="avanti">Prossimo conto</button>' : '<button class="primario" data-scheda="collauda">Vai al collaudo</button>'}`; if (st.ok) h += '<p class="tenue">Hai cambiato una scelta: questo conto va rifatto.</p>';
    h += `<div class="formule">${p.formule.map((f, i) => ({ f, i, k: (i * 7 + S.n + S.passo) % 3 })).sort((a, b) => a.k - b.k).map(({ f, i }) => `<button data-form="${i}" aria-pressed="${st.f === i}" class="${st.f === i && !f.ok ? 'no' : ''}">${f.t}</button>`).join('')}</div>`; if (st.f != null && !fok) h += `<div class="resp">${p.formule[st.f].no}</div>`;
    if (fok) { h += `<div class="posti">${p.slot.map(([s]) => `<button class="posto ${posti[s] ? 'bene' : ''} ${S.posto === s ? 'scelto' : ''}" data-posto="${s}">${s}<b>${posti[s] ? testoDato(posti[s]) : 'scegli'}</b></button>`).join('')}</div>`; h += pronti ? inserisci(p) : `<div class="tit">Tocca il dato giusto nel taccuino</div><div class="gett">${gettoni('button', true)}</div><button class="secondario" data-scheda="misura">Mi manca una misura</button>`; } if (st.msg) h += `<div class="resp" role="alert">${st.msg}</div>`; return h + '<button class="secondario" data-az="dati">Dati dell’incarico</button>';
  }
  const calcoloLibero = () => `<button class="secondario" data-az="dati" style="margin:0 0 10px">Dati dell’incarico</button><div class="gett">${gettoni('span')}</div>` + P().map(p => `<div class="libero"><div><b>${p.nome}</b> <span class="tenue">${p.serve}</span></div>${fatto(p.id) ? `<div class="fatto">${p.sim} = ${S.calc[p.id].txt}</div>${dopo(p)}` : inserisci(p) + (S.calc[p.id]?.msg ? `<div class="resp" role="alert">${S.calc[p.id].msg}</div>` : '')}</div>`).join('') + '<button class="primario" data-scheda="collauda">Vai al collaudo</button>';
  function verificaConto(id, testo, u) { const p = P().find(x => x.id === id), st = S.calc[id] ||= {}, r = controlla(p, inc, S.cfg, testo, u, S.liv === 'libero'); st.scr = testo; st.u = u; if (r.tipo === 'ok') { Object.assign(st, { ok: 1, firma: firma(id), txt: (testo.trim().replace('.', ',') + ' ' + u).trim(), msg: '' }); Su.ok(); } else { st.msg = (r.tipo === 'unita' ? 'Unità. ' : r.tipo === 'impostazione' ? 'Impostazione. ' : '') + r.msg; if (r.tipo !== 'vuoto') { const q = sbaglio(S, 'conto', id); if (q) st.msg += ` <b>−${q}</b>`; } Su.no(); } salva(); disegna(); }
  function scegliDato(k) { const p = P()[S.passo], st = S.calc[p.id], lib = p.slot.map(s => s[0]).filter(s => !(st.posti?.[s] && (haDato(st.posti[s]) || fatto(st.posti[s])))), n = lib.includes(S.posto) ? S.posto : lib[0], q = p.slot.find(s => s[0] === n); if (!q) return; if (!(haDato(k) || fatto(k))) { st.msg = 'Questo dato è vecchio: hai cambiato una scelta. Rifallo.'; Su.no(); } else if (k === q[1]) { (st.posti ||= {})[n] = k; st.msg = ''; S.posto = null; Su.bip(); } else { st.msg = q[2]; Su.no(); } salva(); disegnaCorpo(); }

  // ---------- «Adesso» ----------
  function prossimo() {
    const A = TESTI.adesso, t = S.scheda, gui = S.liv === 'guidato' && !S.ver, tab = (x, testo) => [testo, [`[role=tab][data-scheda=${x}]`]], monta = (testo, sel) => t === 'monta' ? [testo[0].toUpperCase() + testo.slice(1), sel] : tab('monta', 'Apri Scegli: ' + testo[0].toLowerCase() + testo.slice(1)), mis = id => (t === 'misura' && M.guidaStr?.(C, id)) || t === 'misura' ? M.guidaStr?.(C, id) || [A.str[id], [`[data-str=${id}]`]] : tab('misura', 'Apri Misura: ' + A.str[id][0].toLowerCase() + A.str[id].slice(1));
    if (t === 'inizio') return M.guidaInizio(C); if (t === 'indagine') return [A.smonta, ['[data-az=ricostruisci]']]; if (t === 'capisci') return null;
    if (t === 'collauda') return !S.prev ? [A.scommetti, []] : pr ? [A.durata, ['#bDurata']] : M.banco.prossimo(C);
    const vis = !S.ver && M.guidaVisti?.(C, monta); if (vis) return vis; if (S.rimedia && t === 'monta' && !S.ver && TESTI.rimedi[S.rimedia]) return [TESTI.rimedi[S.rimedia], M.rimedioSel?.[S.rimedia] || ['[role=tab][data-scheda=collauda]']];
    if (C.lib()) return [t === 'misura' ? 'Raccogli i dati che ti servono, poi apri Calcola.' : t === 'calcola' ? 'Completa i conti. Se cambi una scelta, alcuni vanno rifatti.' : 'Scegli secondo i tuoi conti, poi apri Collauda.', []];
    if (!gui) return M.guidaOss(C, { monta, mis }) || tab('collauda', A.vaiCollauda);
    const L = P(), i = L.findIndex(p => !fatto(p.id)), dopoDi = x => i < 0 || L.findIndex(p => p.id === x) < i, g = M.guidaScelte(C, { dopoDi, monta, mis }); if (g) return g; if (i < 0) return tab('collauda', A.vaiCollauda);
    const p = L[i], st = S.calc[p.id] || {}, okF = p.formule[st.f]?.ok, calc = L.map(q => q.id), manca = p.slot.map(s => s[1]).find(k => !calc.includes(k) && !haDato(k)); if (okF && manca) return mis(MIS[manca].str);
    if (t !== 'calcola') return tab('calcola', `Apri Calcola: tocca al conto «${p.nome}».`); if (S.passo !== i) return S.passo === i - 1 && fatto(L[S.passo].id) ? ['Conto giusto. Premi «Prossimo conto».', ['[data-az=avanti]']] : [`Manca il conto ${i + 1}: ${p.nome}.`, [`[data-passo="${i}"]`]]; if (!okF) return ['Scegli la formula giusta.', []];
    const lb = p.slot.find(s => !(st.posti?.[s[0]] && (haDato(st.posti[s[0]]) || fatto(st.posti[s[0]])))); return lb ? [`Tocca nel taccuino il dato che corrisponde a ${S.posto || lb[0]}.`, []] : ['Fai il conto con la calcolatrice, scrivi il risultato e scegli l’unità.', []];
  }
  function adesso() { const o = $('#ora'), r = Pz.adesso(Pz.leggo() || S.scheda === 'consegna' ? null : prossimo()); for (const e of document.querySelectorAll('.lampeggia')) e.classList.remove('lampeggia'); o.hidden = !r; if (!r) return; o.dataset.sel = r[1].join('|'); const h = `<b>Adesso</b>${esc(r[0])}`; if (o.innerHTML !== h) o.innerHTML = h; for (const q of r[1]) document.querySelectorAll(q).forEach(e => { if (!e.disabled) e.classList.add('lampeggia'); }); }
  C.adesso = adesso;

  // ---------- Banco e collaudo ----------
  let accum = 0, poi = 0, ripeti = 0, resto = 0;
  // Rivedere la rottura: gli ultimi due secondi della stessa prova, al rallentatore. Non conta come montaggio
  const basta = () => { if (rv) { rv = null; S.banco = null; motore(0, 0); } };
  function rivedi() { basta(); film = null; S.banco = { ...S.ultimo.banco }; const a = M.prova(C); let n = 0; while (!a.esito && n < 60000) { a.passo({ durata: true }); n++; } const b = M.prova(C); for (let i = 0; i < n - 240; i++) b.passo({ durata: true }); if (b.eventi) b.eventi.length = 0; rv = b; accum = poi = 0; forzeSu(false); monta3d(); sc.vista(M.vistaProva || 'insieme'); aggiorna(); }
  function passaRivedi(dt) { const p = rv, r = ritmo('rivedi', .25); sc.muove = true; accum += Math.min(dt, .05) * veloce * r; let i = 0; while (accum >= F.PASSO && i++ < 60 * veloce) { p.passo({ durata: true }); accum -= F.PASSO; } posa(); M.suona?.(C, p, dt * r); if (p.esito && (poi += dt * veloce * r) > Math.min(1, M.attesa?.[p.esito] ?? 1.6)) { poi = 0; basta(); mostraFine(); sc.vista(M.vistaFine || 'insieme'); aggiorna(); } }
  C.accusa = l => { S.accusa = l; pr = null; motore(0, 0); S.scheda = 'indagine'; monta3d(); sc.vista('vicino'); Su.scatto(); salva(); disegna(); $('#corpo').scrollTop = 0; };
  function inizia(prev) { const m = ver().perche; if (m) { avvisa('Così non si monta. ' + m, 5000); return; } if (mancanti()) { if (S.ver) return; S.pen.caso++; S.aCaso = 1; } else S.aCaso = 0; S.inCorso = 1; S.prev = prev; S.prog = 0; S.partita = 0; pr = null; S.banco = M.banco.nuovo(C); monta3d(); sc.vista('banco'); salva(); disegna(); }
  // Ripensarci: dal montaggio non costa nulla, dalla prova conta come una prova
  function cambia(inProva) { if (S.aCaso && !inProva) S.pen.caso--; Object.assign(S, { aCaso: 0, banco: null, inCorso: 0, partita: 0, prog: 0, prev: null }); lascia(); pr = null; motore(0, 0); vai('monta'); }
  // Dopo un'uscita o una pagina ricaricata: stesso punto del montaggio e della prova. L'esito non cambia, quindi non si paga nulla
  function riprendi() { S.scheda = 'collauda'; if (!S.banco) { S.inCorso = 0; S.prev = null; } else if (S.partita) allaProva(S.prog || 0); else { monta3d(); sc.vista('banco'); } salva(); disegna(); }
  function allaProva(prog) { pr = M.prova(C); if (prog > 0) { for (let i = 0; i < 12000 && !pr.esito && pr.prog < prog; i++) pr.passo({ durata: true }); if (pr.eventi) pr.eventi.length = 0; } pr.via = prog > 0; monta3d(); sc.vista(M.vistaProva || 'insieme'); }
  C.parti = () => { S.partita = 1; allaProva(0); salva(); disegna(); };
  function passaTempo(dt) {
    const t = M.tieni || {}, prima = !pr && S.scheda === 'inizio' && M.ritmo !== false && !iniFinito(), rI = pr ? 1 : ritmo(prima ? 'inizio' : null, .5); for (const k in t) if (tenuti[k] && !pr && (ripeti += dt * rI) > .35) { for (let i = 0; ripeti > .35 && tenuti[k] && i < 8; i++) { ripeti -= t[k].ogni || .06; t[k].fa(C); } posa(); aggiorna(); segni(); adesso(); }
    if (!pr) { // il ritmo vale solo per la prima scena: al banco le mani restano veloci. Passi mai più lunghi del solito
      if (!prima) { M.battito?.(C, dt * veloce); return; } resto += dt * veloce * rI; if (resto >= 1 / 120) { const q = resto; resto = 0; M.battito?.(C, q); } return; }
    const p = pr; if (p.finita) { ritmo(null); motore(0, 0); return; } const rit = ritmo('prova', M.ritmoProva || 1); if (!p.via) { if (!tenuti.durata) { motore(0, 0); return; } p.via = true; accum = 0; } sc.muove = true; if (p.prog > (S.prog || 0) * 1.15 + 1e-3) { S.prog = p.prog; salva(); } accum += Math.min(dt, .05) * veloce * rit; let i = 0; while (accum >= F.PASSO && i++ < 60 * veloce) { p.passo({ durata: !!tenuti.durata }); accum -= F.PASSO; }
    if (p.esito) { poi += dt * veloce * rit; if (poi > (M.attesa?.[p.esito] ?? 1.6)) { poi = 0; p.finita = true; fine(); return; } } posa(); M.suona?.(C, p, dt * rit); aggiorna();
  }
  function fine() {
    const p = pr, v = F.verifica(inc, S.cfg), u0 = p.risultato(), vinc = F.rispetta(S.vincolo, v, S.cfg), ok = p.esito === 'ok' && vinc; S.prove++; if (!['ok', 'giri', ...(M.nonRotti || [])].includes(p.esito)) S.rotture++; S.visti[p.esito] = 1; const giusta = S.prev === p.esito, L = P(), nec = S.liv === 'osservazione' ? M.oss.filter(k => k in S.mis).length / M.oss.length : L.filter(q => fatto(q.id)).length / L.length, ind = indice(S, { ok, costo: inc.minimi.costo / v.costo, peso: inc.minimi.peso / v.peso, frazione: nec, giusta }); S.inCorso = 0; S.partita = 0;
    S.ultimo = { ...u0, esito: p.esito, giusta, prev: S.prev, vinc, ind: ok ? ind : { ...ind, totale: 0 }, cfg: { ...S.cfg }, banco: { ...S.banco } }; S.costoRotture = (S.costoRotture || 0) + (D.riparazione[p.esito] || 0); S.banco = null;
    if (ok) { const m = { n: S.n, liv: S.liv, ind: ind.totale, kg: Math.round(v.peso * 100) / 100, eur: Math.round(v.costo), prove: S.prove, t: Math.round(S.tempo), K: 1 }; if (!S.fatto || confronta(m, S.fatto) > 0) S.fatto = m; const r = memo.leggi('registro', []); r.unshift(m); memo.scrivi('registro', r.slice(0, 30)); Su.ok(); if (!docente && !sfida && ind.totale >= 60) { const o = Object.keys(LIVELLI), k = o.indexOf(S.liv); if (k < 2 && o.indexOf(memo.leggi('livello', o[0])) <= k) { memo.scrivi('livello', o[k + 1]); S.salito = o[k + 1]; } } }
    S.scheda = 'capisci'; pr = null; motore(0, 0); mostraFine(); sc.vista(M.vistaFine || 'insieme'); salva(); disegna(); $('#corpo').scrollTop = 0;
  }
  function mostraFine() { if (!S.ultimo) return; film = M.film(C, S.ultimo); monta3d(); forzeSu(true); }
  function capisci() {
    const u = S.ultimo, v = F.verifica(inc, u.cfg), e = u.vinc || u.esito !== 'ok' ? TESTI.esiti[u.esito] : { t: 'Regge, ma il vincolo non è rispettato', d: S.vincolo.testo }, buono = u.ind.totale > 0, finiti = S.prove >= S.provMax && !buono, r = M.risultato(C, u, v), N = Object.fromEntries(M.previsioni.map(([k, t]) => [k, t.toLowerCase()]));
    let h = `<h2 class="esito ${buono ? 'v' : 'r'}">${e.t}</h2><p>${e.d}</p>${!buono && !S.ver && TESTI.rimedi[u.esito] ? `<div class="resp"><b>Come rimediare.</b> ${TESTI.rimedi[u.esito]}</div>` : ''}${!buono && !S.ver && r.causa ? `<p>${r.causa}</p>` : ''}<table><tr><th></th><th style="text-align:right">Serve</th><th style="text-align:right">Hai</th></tr>${r.righe.map(([a, b, c, o]) => `<tr><td>${a}</td><td class="n">${b}</td><td class="n ${o ? '' : 'r'}">${c}</td></tr>`).join('')}</table>${r.nota ? `<p class="tenue">${r.nota}</p>` : ''}<p class="tenue">Avevi previsto: ${N[u.prev]}. ${u.giusta ? 'Previsione giusta.' : 'È andata diversamente.'}</p>`;
    if (S.ver && (buono || S.prove >= S.provMax)) return h + pe(esitoVerifica(S, buono, u.ind, M.id));
    if (buono) { h += `<div class="indice"><b>${u.ind.totale}</b><span class="tenue">indice tecnico su 100</span></div><p class="tenue">${pe(elenco(u.ind.voci))}</p>`; if (sfida) { const k = confronta(S.fatto, sfida); h += `<div class="resp ${k > 0 ? 'bene' : ''}">${k > 0 ? `Hai battuto ${esc(sfida.nome)}: ${S.fatto.ind} a ${sfida.ind}.` : k === 0 ? 'Pari esatto.' : `${esc(sfida.nome)} resta davanti: ${sfida.ind} a ${S.fatto.ind}.`}</div>`; } if (S.salito) h += `<div class="resp bene">Dal prossimo incarico passi a: ${LIVELLI[S.salito]}.</div>`; const vc = !S.vincolo && F.vincoloPer(inc, v, u.cfg); if (vc) h += '<button class="primario" data-az="migliora">Migliora: nuovo vincolo</button>'; h += `<button class="${vc ? 'secondario' : 'primario'}" data-az="sfida">Sfida un compagno</button><button class="secondario" data-az="ritenta">Cerca un indice più alto</button>${docente ? '' : '<button class="secondario" data-az="altro">Nuovo incarico</button>'}`; }
    else h += `${S.costoRotture ? `<p class="tenue">Riparazioni finora: ${S.costoRotture} €.</p>` : ''}${(M.nonRotti || []).includes(u.esito) || u.esito === 'ok' ? '' : '<button class="secondario" data-az="rivedi">Rivedi al rallentatore</button>'}${finiti ? '<p>I montaggi sono finiti. Riparti con la stessa macchina.</p><button class="primario" data-az="daccapo">Ricomincia l’incarico</button>' : '<button class="primario" data-az="ripara">Rifai il montaggio</button><button class="secondario" data-az="aiuto">Dammi un aiuto</button>'}`; return h;
  }

  // ---------- Fogli ----------
  const riga = (a, b) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`;
  function dati() { const d = M.dati(C), T = k => k in S.mis ? testoDato(k) : `<span class="tenue">${M.strumenti.find(s => s.id === MIS[k].str).t.toLowerCase()}</span>`; foglio(`<h2>Dati dell’incarico</h2><h3>Li conosci già</h3><table>${d.noti.map(x => riga(...x)).join('')}</table><h3>Li ricavi tu</h3><table>${d.cerca.map(([a, k]) => riga(a, T(k))).join('')}</table><h3>Devi ottenere</h3><table>${d.devi.map(x => riga(...x)).join('')}</table>`); }
  function aiuto() { const k = M.chiaveAiuto(C), l = S.aiuti[k] = Math.min(3, (S.aiuti[k] || 0) + 1), q = sbaglio(S, 'aiuto'); foglio(`<h2>Aiuto ${l} di 3</h2><p>${TESTI.aiuti[k][l - 1]}</p>${q ? `<p class="r">Costa ${q} punti.</p>` : ''}`); salva(); disegna(); }
  function apriSfida() {
    foglio(`<h2>Sfida un compagno</h2><p>Stessa macchina, stessi dati. Nel link c’è il tuo risultato: indice ${S.fatto.ind}, ${num(S.fatto.kg, 1)} ${UP}, ${num(S.fatto.eur)} €.</p><label>Soprannome (facoltativo, non il tuo nome)<input class="campo" id="sopra" maxlength="14" autocomplete="off" value="${esc(memoria('').leggi('soprannome', ''))}"></label><button class="primario" id="copia">Copia il link</button><input class="campo" id="link" readonly aria-label="link della sfida"><p class="tenue">Il punteggio in un link si può falsificare: va bene per giocare, non per i voti.</p>`); const f = () => { const n = pulisci($('#sopra').value); memoria('').scrivi('soprannome', n); $('#link').value = linkSfida({ ...S.fatto, nome: n }); }; f(); $('#sopra').oninput = f;
    $('#copia').onclick = async () => { f(); const l = $('#link').value; if (dito() && navigator.share) { try { await navigator.share({ title: 'Sfida in officina', text: 'Stessa macchina: fai meglio di me?', url: l }); return; } catch { /* si passa alla copia */ } } try { await navigator.clipboard.writeText(l); $('#copia').textContent = 'Link copiato'; } catch { $('#link').select(); $('#copia').textContent = 'Seleziona e copia qui sotto'; } };
  }
  function menu() {
    const r = memo.leggi('registro', []); foglio(`<h2>Officina</h2>${Pz.menu()}<button class="secondario" data-az="altro" ${docente ? 'disabled' : ''}>Nuovo incarico</button>${S.ver ? '' : '<button class="secondario" data-az="daccapo">Ricomincia questo incarico</button>'}<button class="secondario" data-az="punti">Come si fanno i punti</button><button class="secondario" data-az="dati">Dati dell’incarico</button><button class="secondario" data-az="schede">Schede tecniche</button><button class="secondario" data-az="casa">Tutte le lezioni aperte</button>${docente ? '' : `<h3>Livello dei calcoli</h3><select class="campo" id="mLiv">${Object.entries(LIVELLI).map(([k, t]) => `<option value="${k}" ${S.liv === k ? 'selected' : ''}>${t}</option>`).join('')}</select>`}<label class="riga"><span>Suoni</span><input type="checkbox" id="mSuono" style="width:26px;height:26px" ${suono.attivo ? 'checked' : ''}></label><h3>Registro dei lavori</h3>${r.length ? `<table>${r.slice(0, 6).map(x => `<tr><td>N. ${x.n}</td><td class="n">${num(x.kg, 1)} ${UP} · ${num(x.eur)} €</td><td class="n">${x.ind}</td></tr>`).join('')}</table>` : '<p class="tenue">Ancora nessun lavoro finito.</p>'}`);
    if ($('#mLiv')) $('#mLiv').onchange = e => { memo.scrivi('livello', e.target.value); $('#foglio').close(); sfida = null; nuovo(S.n, e.target.value); }; $('#mSuono').onchange = e => { suono.attivo = e.target.checked; memoria('').scrivi('suono', suono.attivo); };
  }
  const pulito = () => Object.assign(S, { prove: 0, rotture: 0, pen: nuove(), prev: null, costoRotture: 0 });
  const azioni = {
    riguarda() { S.ini = {}; M.incarico?.(C); monta3d(); sc.vista(M.vistaInizio || 'insieme'); salva(); disegna(); $('#corpo').scrollTop = 0; }, rivedi,
    punti() { foglio(pe(regole(S.ver))); }, dati, aiuto, sfida: apriSfida, scopo() { foglio(`<h2>Scopo dell’esercitazione</h2><p>Alla fine saprai:</p><ul>${SCOPO.saprai.map(x => `<li>${x}</li>`).join('')}</ul><h3>Argomenti</h3><p>${SCOPO.argomenti}</p><h3>Che cosa serve sapere prima</h3><p>${SCOPO.prima}</p>`); }, schede() { foglio('<h2>Schede tecniche</h2>' + SCHEDE.map(s => `<h3>${s.t}</h3><p>${s.d}</p>${s.f ? `<p class="formula">${s.f}</p>` : ''}`).join('')); }, casa() { location.href = '../'; },
    ricostruisci() { S.mossi = {}; vai('misura'); }, avanti() { S.passo++; S.posto = null; disegnaCorpo(); $('#corpo').scrollTop = 0; }, ripara() { S.rimedia = S.ultimo.esito === 'ok' ? null : S.ultimo.esito; S.prev = null; vai('monta'); },
    migliora() { S.rimedia = null; S.vincolo = F.vincoloPer(inc, F.verifica(inc, S.ultimo.cfg), S.ultimo.cfg); pulito(); vai('monta'); avvisa(S.vincolo.testo, 6000); }, ritenta() { pulito(); vai('monta'); },
    altro() { $('#foglio').close(); if (docente) return; sfida = null; history.replaceState(null, '', location.pathname + (Q.has('lezioni') ? '?lezioni=' + Q.get('lezioni') : '')); nuovo(1 + Math.floor(Math.random() * 9999), memo.leggi('livello', 'osservazione')); }, daccapo() { $('#foglio').close(); nuovo(S.n, S.liv, { mis: { ...S.mis }, visti: { ...S.visti }, provMax: S.provMax }); }
  };
  function clic(e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return; sveglia(); const d = b.dataset;
    if (d.az) (azioni[d.az] || (() => M.azioni[d.az](C)))(); else if (d.scheda) vai(d.scheda); else if (d.vista) sc.vista(d.vista); else if (d.set) imposta(d.set, M.scelte.find(x => x.k === d.set).voci(inc).find(x => String(x) === d.v)); else if (d.sposta) { const q = M.scelte.find(x => x.k === d.sposta), L = q.voci(inc), i = Math.max(0, Math.min(L.length - 1, L.indexOf(S.cfg[q.k]) + +d.d)); if (L[i] !== undefined) imposta(q.k, L[i]); } else if (d.acc) C.accusa(d.acc);
    else if (d.str) { const s = M.strumenti.find(x => x.id === d.str); if (s.fa) s.fa(C); else { for (const k of s.k) C.annota(k); avvisa(s.msg(inc, C), 4500); } disegnaCorpo(); segni(); }
    else if (d.passo) { S.passo = +d.passo; S.posto = null; disegnaCorpo(); } else if (d.form) { const p = P()[S.passo], st = S.calc[p.id] ||= {}; st.f = +d.form; st.msg = ''; st.posti = {}; if (p.formule[st.f].ok) Su.bip(); else { sbaglio(S, 'formula', p.id); Su.no(); } salva(); disegna(); } else if (d.posto) { const st = S.calc[P()[S.passo].id]; if (st.posti) delete st.posti[d.posto]; S.posto = d.posto; disegnaCorpo(); } else if (d.dato) scegliDato(d.dato); else if (d.prev) inizia(d.prev); else M.clic?.(C, d);
  }
  function ciclo(t) {
    const dt = Math.min(.1, (t - (ciclo.t || t)) / 1000); ciclo.t = t; if (!document.hidden && S && !S.fatto) S.tempo += dt; if (document.hidden) motore(0, 0); sc.muove = false; if (!['indagine', 'capisci'].includes(S.scheda)) passaTempo(dt); else if (rv) passaRivedi(dt); else { ritmo(null); motore(0, 0); if (film?.passo) { film.passo(dt); posa(); } }
    if (sc.disegna(dt)) segni(); requestAnimationFrame(ciclo);
  }
  const lascia = () => { let q = false; for (const k in tenuti) { q ||= tenuti[k] && k !== 'durata'; delete tenuti[k]; } if (q) { salva(); M.lascia?.(C); } }, via = () => { lascia(); if (!S) return; if (pr && !pr.finita && S.inCorso) S.prog = pr.prog; salva(); };
  const senza = t => String(t).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const Pz = percorso({ rientra: v => riprendiS(v), nec: () => S.liv === 'osservazione' ? M.oss.filter(k => k in S.mis).length / M.oss.length : P().filter(q => fatto(q.id)).length / P().length, id: M.id, S: () => S, inBanco: () => !!S.banco && !pr, inProva: () => !!pr && S.scheda === 'collauda', tenuti: () => tenuti, fisso: k => k === 'durata' || S?.scheda === 'inizio' || !!((S?.banco || S?.prov) && !pr && M.lunghi?.[k]), quanto: k => k === 'durata' ? pr?.prog ?? null : S.scheda === 'inizio' ? M.avanza?.(C) ?? null : M.lunghi?.[k]?.(C) ?? null, finito: k => S.scheda === 'inizio' || !!M.lunghi?.[k], molla: () => { lascia(); posa(); disegnaCorpo(); segni(); }, premi: k => { tenuti[k] = true; passoTieni(k); },
    scelte: c => M.scelte.filter(q => !q.se || q.se(C)).map(q => [senza(q.tit), senza(q.nome ? q.nome(c[q.k]) : String(c[q.k]).replace('.', ','))]), misure: () => Object.keys(S.mis).filter(k => MIS[k] && !MIS[k].nascosto).map(k => [senza(MIS[k].nome), senza(testoDato(k))]), conti: () => P().filter(p => S.calc[p.id]?.ok).map(p => [senza(p.nome), S.calc[p.id].txt, p.id]),
    cambia, rimonta: () => { S.banco = M.banco.nuovo(C); monta3d(); sc.vista('banco'); salva(); disegna(); }, salva, ridisegna: disegna, avvisa, foglio });
  // ---------- Avvio ----------
  addEventListener('pagehide', via); document.addEventListener('visibilitychange', () => { if (document.hidden) via(); });
  try { sc = new Palco($('#tela'), M.viste(C)); } catch (e) { $('#caricamento').textContent = 'Questo dispositivo non riesce ad aprire la grafica 3D. Prova con un browser aggiornato.'; console.warn(e); return; }
  officina(sc.s); M.crea(sc.s, C); suono.attivo = memoria('').leggi('suono', true); creaPrese(); document.addEventListener('click', clic);
  const passoTieni = k => { const t = M.tieni?.[k]; if (t && !pr) { ripeti = 0; t.fa(C); posa(); aggiorna(); segni(); adesso(); } };
  document.addEventListener('pointerdown', e => { const b = e.target.closest('[data-tieni]'); if (b && !b.disabled) { e.preventDefault(); sveglia(); tenuti[b.dataset.tieni] = true; passoTieni(b.dataset.tieni); } }); document.addEventListener('click', e => { const k = e.detail === 0 && e.target.closest('[data-tieni]')?.dataset.tieni; if (k && k !== 'durata') { passoTieni(k); salva(); M.lascia?.(C); } }); for (const ev of ['pointerup', 'pointercancel', 'blur']) addEventListener(ev, () => { if (!Pz.tiene()) lascia(); }); document.addEventListener('contextmenu', e => { if (e.target.closest('[data-tieni],.presa')) e.preventDefault(); });
  addEventListener('keydown', e => { if (S.scheda !== 'collauda' || !pr || e.key !== ' ' || e.target.closest('[data-az],[data-prev],[role=tab],input')) return; e.preventDefault(); tenuti.durata = true; }); addEventListener('keyup', e => { if (e.key === ' ') lascia(); });
  document.addEventListener('submit', e => { const f = e.target.closest('[data-conto]'); if (!f) return; e.preventDefault(); const id = f.dataset.conto, u = $('#u_' + id); verificaConto(id, $('#i_' + id).value, u.value || u.textContent); });
  $('#bForze').onclick = () => { const on = !S.forze; if (on && !film && !pr) { avvisa('Le forze si vedono durante la prova e nel risultato.'); return; } forzeSu(on); }; $('#bAiuto').onclick = aiuto; $('#bMenu').onclick = menu; $('#bChiudi').onclick = () => $('#foglio').close(); $('#ora').onclick = () => { const q = $('#ora').dataset.sel.split('|')[0], e = q && document.querySelector(q); if (e?.matches('[role=tab]')) e.click(); else e?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  const riprendiS = (v, msg) => { S = v; delete S.sfida; delete S.docente; if (S.scheda !== 'collauda') { S.inCorso = 0; S.prev = null; } prepara(); avvisa(msg); };
  const sf = Q.get('sfida') && decodifica(Q.get('sfida')), n = parseInt(Q.get('incarico')), liv = LIVELLI[Q.get('livello')] ? Q.get('livello') : null, rip = memo.leggi('ripresa', null);
  if (riprendibile(rip, sf, n, liv, Q.get('verifica'))) { sfida = sf || null; docente = !sf && n > 0; riprendiS(rip, 'Riprendi da dove eri rimasto.'); }
  else if (sf) { sfida = sf; nuovo(sf.n, sf.liv); } else if (Q.get('sfida')) { nuovo(1, 'osservazione'); avvisa('Il link della sfida è incompleto. Fattelo rimandare.', 6000); } else if (n > 0 && n < 100000) { docente = true; const tk = String(Q.get('verifica') || '').replace(/\W/g, '').slice(0, 12), chi = tk && [tk, n, liv || 'guidato'].join('.'), sal = chi && memo.leggi('ver.' + chi, null); if (sal?.n === n) riprendiS(sal, 'Verifica ripresa da dove eri rimasto.'); else nuovo(n, liv || 'guidato', { ver: chi || null, provMax: Math.min(9, Math.max(1, parseInt(Q.get('prove')) || D.montaggiMax || 4)) }); } else nuovo(rip?.scheda === 'capisci' ? 1 + Math.floor(Math.random() * 9999) : 1, memo.leggi('livello', 'osservazione'));
  $('#caricamento').remove(); requestAnimationFrame(ciclo); if (Q.has('collaudo')) window.officina = { C, get S() { return S; }, get inc() { return inc; }, get pr() { return pr; }, sc, F, P, set veloce(v) { veloce = v; }, batti: passaTempo, get rv() { return rv; } };
}
