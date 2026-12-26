// Interfaccia della missione: collega fisica, scena, calcolo e sfida.
import { consenti } from './accesso.js';
import { DATI as D, CLIENTI, TESTI, SCHEDE, SCOPO } from './missioni/gru-dati.js';
import * as F from './fisica/gru.js';
import { Scena, forzeStatiche } from './grafica/scena.js';
import { PASSI, controlla, num } from './blocco.js';
import { nuove, sbaglio, persi, indice, elenco, regole, esitoVerifica, REGOLE } from './penalita.js';
import { S as Su, suono, sveglia } from './suono.js';
import { decodifica, confronta, linkSfida, pulisci } from './sfida.js';
import { riprendibile } from './comune.js';
import { ritmo } from './ritmo.js';
import { percorso } from './percorso.js';

const $ = s => document.querySelector(s), C = D.gru, GR = 180 / Math.PI, Q = new URLSearchParams(location.search);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const memo = { leggi(k, d) { try { return JSON.parse(localStorage.getItem('off.' + k)) ?? d; } catch { return d; } }, scrivi(k, v) { try { localStorage.setItem('off.' + k, JSON.stringify(v)); } catch { /* memoria non disponibile */ } } };
const LIVELLI = { osservazione: 'Osservazione', guidato: 'Calcolo guidato', libero: 'Calcolo libero' };
let S, inc, sc, col = null, film = null, sfida = null, docente = false, tenuti = {}, avT, preseEl = {}, ultimaVista = '', veloce = 1;

// ---------- Avvio ----------------------------------------------------------
function nuovo(n, liv, extra = {}) {
  S = { n, liv, cfg: { foro: 0, sfilo: 1.0, gambe: .5, dischi: 0, braccio: 'q50' }, previsto: null, mis: {}, calc: {}, passo: 0, scheda: 'inizio', prove: 0, rotture: 0, aiuti: {}, pen: nuove(), ver: null, tempo: 0, vincolo: null, fatto: null, prev: null, azzeccate: 0, provMax: D.collaudiMax, ...(S?.n === n && S.liv === liv && !extra.ver ? { sto: S.sto, letto: S.letto } : {}), ...extra };
  prepara();
}
function prepara() { inc = F.incarico(S.n, S.liv); col = null; film = null; sc.incarico(inc); sc.monta(S.cfg); sc.motore.pallino.visible = false; sc.vista(S.scheda === 'inizio' ? 'vicino' : 'insieme', true); salva(); disegna(); }
const salva = () => memo.scrivi(S.ver ? 'ver.' + S.ver : 'ripresa', { ...S, sfida, docente });
const dito = () => matchMedia('(pointer:coarse)').matches;

function avvisa(t, ms = 3600) { const a = $('#avviso'); a.textContent = t; a.classList.add('su'); clearTimeout(avT); avT = setTimeout(() => a.classList.remove('su'), ms); }
function foglio(h) { const f = $('#foglio'); $('#foglioC').innerHTML = h; if (!f.open) f.showModal(); f.scrollTop = 0; }

// ---------- Misure ---------------------------------------------------------
const chiave = (a, b) => [a, b].sort().join('-');
function distanza(a, b) {                                          // mm; null se i punti non si possono unire col metro
  const br = 'CKH'; const s = { K: C.attaccoCilindro, H: S.cfg.sfilo, C: 0 }, t = { C: 0, W: S.cfg.gambe, G: C.baricentro, Z: -C.zavorra };
  if (br.includes(a) && br.includes(b)) return Math.abs(s[a] - s[b]) * 1000; if (a in t && b in t) return Math.abs(t[a] - t[b]) * 1000;
  if ('AB'.includes(a) && 'AB'.includes(b)) return inc.d * 1000; return null;
}
const attuale = k => k === 'm1' ? inc.m1 : k === 'm2' ? inc.m2 : k === 'mg' ? C.massa : k === 'alfa' ? Math.round(inc.alfa0 * GR) : k === 'Rm' ? D.acciaio.Rm : k === 'gR' ? D.gradoSicurezza : k.includes('-') ? Math.round(distanza(...k.split('-'))) : null;
const NOMI = { m1: ['m₁', 'kg'], m2: ['m₂', 'kg'], mg: ['m_gru', 'kg'], alfa: ['α', '°'], Rm: ['R_m', 'N/mm²'], gR: ['g_R', ''], 'C-H': ['CH'], 'C-W': ['CW'], 'G-W': ['WG'], 'W-Z': ['WZ'], 'H-K': ['KH'], 'A-B': ['d (AB)'] };
const nomeDi = k => (NOMI[k] || [k.replace('-', '')])[0], unitaDi = k => k.includes('-') ? 'mm' : NOMI[k][1];
function annota(k) { const nuovoV = !(k in S.mis) || S.mis[k] !== attuale(k); S.mis[k] = attuale(k); if (nuovoV) k.includes('-') ? Su.metro() : Su.bip(); salva(); }
const valido = k => k in S.mis && S.mis[k] === attuale(k);
// un calcolo vale finché non cambi le cose da cui dipende
const firma = id => ['P', 'x'].includes(id) ? '' : id === 'Mg' ? S.cfg.gambe + '' : ['Mf', 'Wf'].includes(id) ? S.cfg.sfilo + '' : [S.cfg.sfilo, S.cfg.gambe, S.cfg.foro].join();
const fatto = id => S.calc[id]?.ok && S.calc[id].firma === firma(id);
const gettoni = (tag, conCalc) => Object.keys(S.mis).map(k => `<${tag} class="get ${valido(k) ? '' : 'vecchia'}" data-dato="${k}"><i>${nomeDi(k)}</i> ${num(S.mis[k])} ${unitaDi(k)}</${tag}>`).join('') + (S.liv === 'osservazione' && 'm1' in S.mis ? `<span class="get"><i>motore</i> ${inc.massa} kg</span>` : '') + (conCalc ? PASSI.filter(p => fatto(p.id)).map(p => `<${tag} class="get" data-dato="${p.id}"><i>${p.sim}</i> ${S.calc[p.id].txt}</${tag}>`).join('') : '');

// ---------- Prese arancioni e punti ---------------------------------------
const LISTE = { foro: () => F.fori(inc), sfilo: () => C.sfili, gambe: () => C.gambe, dischi: () => Array.from({ length: C.dischiMax + 1 }, (_, i) => i) };
function imposta(campo, v, muto) {
  if (campo === 'braccio') { if (S.cfg.braccio === v) return; S.cfg.braccio = v; } else { const l = LISTE[campo](), x = l.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a); if (S.cfg[campo] === x) return; S.cfg[campo] = x; }
  (S.mossi ||= {})[campo] = 1; S.rimedia = null; Su.scatto(); S.prev = null; sc.monta(S.cfg); salva(); if (!muto) disegnaCorpo(); else { aggiornaValori(); adesso(); } segni(); guida();
}
const sposta1 = (campo, d) => { const l = LISTE[campo](), i = l.indexOf(S.cfg[campo]); imposta(campo, l[Math.max(0, Math.min(l.length - 1, i + d))]); };
function guida() {
  const v = F.verifica(inc, S.cfg); if (S.scheda === 'inizio' || col) return;
  if (sc.mancaMm > 12) avvisa(sc.colonna > -C.distanzaMinima - .001 ? `Il gancio non arriva: mancano ${num(sc.mancaMm)} mm. La colonna tocca già la traversa.` : `La gamba tocca il cavalletto rosso: il gancio resta corto di ${num(sc.mancaMm)} mm.`);
  else if (v.montabile) $('#avviso').classList.remove('su');
}
const PRESE = [['foro', 'x', '↔', 'Gancio'], ['sfilo', 'x', '↔', 'Braccio'], ['gambe', 'x', '↔', 'Gambe'], ['dischi', 'y', '↕', 'Zavorra']];
function creaPrese() {
  const box = $('#segni');
  for (const [id, asse, ic, nome] of PRESE) {
    const b = document.createElement('button'); b.className = 'presa'; b.dataset.presa = id; b.innerHTML = `<span>${ic}</span><em></em>`; b.setAttribute('aria-label', nome + ': trascina o usa le frecce'); box.append(b); preseEl[id] = b;
    let da = null;
    b.addEventListener('pointerdown', e => { sveglia(); e.preventDefault(); b.focus({ preventScroll: true }); b.setPointerCapture(e.pointerId); da = { x: e.clientX, y: e.clientY, v: S.cfg[id], s: scalaPx() }; });
    b.addEventListener('pointermove', e => { if (!da) return; if (Math.hypot(e.clientX - da.x, e.clientY - da.y) > 4) { b.dataset.mossa = 1; } imposta(id, asse === 'x' ? da.v + (e.clientX - da.x) / da.s : Math.round(da.v + (da.y - e.clientY) / 16), true); });
    const su = () => { if (da) { da = null; disegnaCorpo(); segni(); } }; b.addEventListener('pointerup', su); b.addEventListener('pointercancel', su);
    b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); b.dataset.mossa = 1; sposta1(id, d); b.focus({ preventScroll: true }); } });
  }
  for (const l of 'CKHWGZAB') { const b = document.createElement('button'); b.className = 'punto'; b.dataset.punto = l; b.innerHTML = `<span>${l}</span>`; b.setAttribute('aria-label', 'Punto di misura ' + l); b.addEventListener('click', () => toccaPunto(l)); box.append(b); }
  sc.etic = document.createElement('div'); box.append(sc.etic);
}
function scalaPx() { const a = sc.schermo(sc.occhio), q = sc.occhio.clone(); q.x += .2; const b = sc.schermo(q), k = (b[0] - a[0]) / .2; return Math.abs(k) < 60 ? 60 * Math.sign(k || 1) : k; }
let primo = null, nastro = null, strumento = null;
function toccaPunto(l) {
  sveglia(); if (!primo) { primo = l; Su.bip(); avvisa(`Da ${l} a…? Tocca il secondo punto.`); } else if (primo === l) primo = null;
  else { const m = distanza(primo, l); if (m === null) { Su.no(); avvisa('AB'.includes(l) !== 'AB'.includes(primo) ? 'Questi due punti non servono insieme: uno è sull’auto, l’altro sulla gru.' : `${primo} e ${l} sono ad altezze diverse: il metro non resta orizzontale. Passa dalla colonna C.`, 5200); sc.tendiNastro(); nastro = null; } else { const k = chiave(primo, l); annota(k); nastro = [primo, l, m]; sc.tendiNastro(primo, l); } primo = null; if (m !== null) $('#avviso').classList.remove('su'); }
  disegnaCorpo(); segni();
}
function metti(el, p, vis = true) { el.hidden = !vis; if (!vis) return; const [x, y] = sc.schermo(p); el.style.transform = `translate(${Math.max(22, Math.min(sc.w - 22, x)).toFixed(1)}px,${Math.max(24, Math.min(sc.h - 22, y)).toFixed(1)}px)`; }
function segni() {
  if (!S) return; const o = sc.occhio, monta = S.scheda === 'monta' && !col && !film, ini = S.scheda === 'inizio', P = sc.punti(), g = S.cfg;
  metti(preseEl.foro, sc.gancioP.clone().set(o.x, o.y + .02, .02), monta || ini); metti(preseEl.sfilo, P.H.clone().add({ x: .09, y: .02, z: 0 }), monta); metti(preseEl.gambe, P.W.clone().add({ x: .02, y: .04, z: .02 }), monta); metti(preseEl.dischi, P.Z.clone().add({ x: 0, y: .12 + g.dischi * .055, z: 0 }), monta);
  for (const [k, b] of Object.entries(preseEl)) { const v = k === 'dischi' ? `${g.dischi} dischi` : k === 'foro' && ini && !b.dataset.mossa ? 'Trascina il gancio' : `${num(g[k] * 1000)} mm`, nome = PRESE.find(q => q[0] === k)[3], testo = ini || document.activeElement === b ? v : nome; const e = b.lastElementChild; if (e.textContent !== testo) e.textContent = testo; }
  const m = S.scheda === 'misura' && strumento === 'metro' && !col && !film; for (const b of document.querySelectorAll('.punto')) { const l = b.dataset.punto; metti(b, P[l], m); b.classList.toggle('presa1', primo === l); }
  let h = ''; const et = (p, t, c = '') => { const [x, y] = sc.schermo(p); h += `<div class="eti ${c}" style="transform:translate(${x.toFixed(0)}px,${y.toFixed(0)}px) translate(-50%,-50%)">${t}</div>`; };
  if (nastro && m) et(sc.mezzo.clone().add({ x: 0, y: -.07, z: 0 }), num(nastro[2]) + ' mm');
  if (S.scheda === 'misura' && !col && !film) for (const [k, l] of [['m1', 'A'], ['m2', 'B']]) if (k in S.mis) et(P[l].clone().add({ x: 0, y: m ? -.13 : 0, z: 0 }), `${S.mis[k]} kg`);
  if (sc.voci?.length) { const messi = [], st = sc.w < 560; for (const f of sc.voci) { let [x, y] = sc.schermo(f.testo3); const t = `${st ? f.t.replace('ruote anteriori', 'ruote ant.').replace('ruote posteriori', 'ruote post.') : f.t} ${num(f.n)} N`, w = t.length * 7.9 + 16; x = Math.max(w / 2 + 4, Math.min(sc.w - w / 2 - 4, x)); for (let k = 0; k < 6; k++) { const o = messi.find(m => Math.abs(m[0] - x) < (m[2] + w) / 2 && Math.abs(m[1] - y) < 25); if (!o) break; y = o[1] + 26; } y = Math.min(sc.h - 14, y); messi.push([x, y, w]); h += `<div class="eti f" style="transform:translate(${x.toFixed(0)}px,${y.toFixed(0)}px) translate(-50%,-50%)">${t}</div>`; } }
  if (sc.motore.pallino.visible) et(sc.motore.pallino.getWorldPosition(o.clone()).add({ x: 0, y: -.09, z: 0 }), 'baricentro');
  if (sc.etic.innerHTML !== h) sc.etic.innerHTML = h;
}

// ---------- Pannello -------------------------------------------------------
const TAB = [['misura', 'Misura'], ['monta', 'Scegli'], ['calcola', 'Calcola'], ['collauda', 'Collauda']];
function disegna() {
  $('#sotto').textContent = `Incarico ${S.n} · ${LIVELLI[S.liv]}${S.ver ? ' · verifica' : docente ? ' · incarico assegnato' : ''}${persi(S) ? ` · penalità −${persi(S)}` : ''}`;
  const n = $('#schede'), ini = S.scheda === 'inizio'; n.hidden = ini || ['capisci', 'consegna'].includes(S.scheda);
  n.innerHTML = TAB.filter(t => t[0] !== 'calcola' || S.liv !== 'osservazione').map(([id, t]) => `<button role="tab" data-scheda="${id}" aria-selected="${S.scheda === id}">${t}</button>`).join('');
  const f = $('#fascia'), r = []; if (sfida) r.push(`Da battere: ${esc(sfida.nome)}, indice ${sfida.ind} (${num(sfida.kg)} kg, ${num(sfida.eur)} €)`); if (S.vincolo) r.push(S.vincolo.testo); f.hidden = !r.length; f.textContent = r.join(' · ');
  disegnaCorpo(); segni(); sc.sporca();
}
function vai(id) { if (col && !col.esito && col.t > 0 && id !== 'collauda') { Pz.cambio(); return; } if (id !== 'collauda') col = null; if (S.inCorso && S.prev && !col) { S.prev = null; S.inCorso = 0; if (S.aCaso) { S.pen.caso--; S.aCaso = 0; } } film = null; S.scheda = id; if (id === 'calcola' && S.liv === 'guidato') { const q = PASSI.findIndex(p => !fatto(p.id)); if (q >= 0) S.passo = q; } primo = null; nastro = null; sc.tendiNastro(); sc.forze(); $('#bForze').setAttribute('aria-pressed', false); sc.gru.sforzi = false; sc.monta(S.cfg); sc.motore.pallino.visible = false; if (id === 'misura') strumento = 'm1' in S.mis && S.liv !== 'osservazione' ? 'metro' : null; sc.vista(id === 'monta' || id === 'misura' ? 'lato' : 'insieme'); salva(); disegna(); $('#corpo').scrollTop = 0; }
const passo = (campo, nome, nota, val) => { const l = LISTE[campo](), i = l.indexOf(S.cfg[campo]); return `<div class="riga"><div><b>${nome}</b><small>${nota}</small></div><div class="passo"><button data-meno="${campo}" aria-label="${nome}: meno" ${i <= 0 ? 'disabled' : ''}>−</button><output data-val="${campo}">${val}</output><button data-piu="${campo}" aria-label="${nome}: più" ${i >= l.length - 1 ? 'disabled' : ''}>+</button></div></div>`; };
const scritto = { foro: () => num(S.cfg.foro * 1000) + ' mm', sfilo: () => num(S.cfg.sfilo * 1000) + ' mm', gambe: () => num(S.cfg.gambe * 1000) + ' mm', dischi: () => S.cfg.dischi + ' × 20 kg' };
function aggiornaValori() { for (const o of document.querySelectorAll('[data-val]')) o.textContent = scritto[o.dataset.val](); }
const sezione = b => { const k = .42; return `<svg viewBox="-20 -18 40 36" aria-hidden="true"><path fill-rule="evenodd" fill="#b9c0c4" d="M${-b.B * k / 2} ${-b.H * k / 2}h${b.B * k}v${b.H * k}h${-b.B * k}zM${-(b.B / 2 - b.s) * k} ${-(b.H / 2 - b.s) * k}v${(b.H - 2 * b.s) * k}h${(b.B - 2 * b.s) * k}v${-(b.H - 2 * b.s) * k}z"/></svg>`; };

function disegnaCorpo() { const c = $('#corpo'), h = Pz.leggo() ? Pz.apertura() : S.scheda === 'consegna' ? Pz.consegnata() : CORPI[S.scheda](); c.innerHTML = h; if (S.scheda === 'collauda') quadri(); Pz.dopo(); adesso(); }
// ---------- «Adesso»: il prossimo passo, sempre visibile, con il comando che lampeggia ----------
function prossimo() {
  const A = TESTI.adesso, c = S.cfg, v = F.verifica(inc, c), t = S.scheda, tab = x => `[role=tab][data-scheda=${x}]`, gui = S.liv === 'guidato' && !S.ver, lib = S.liv === 'libero' || (!!S.ver && S.liv !== 'osservazione'), vaiA = (x, testo) => [testo, [tab(x)]];
  if (t === 'inizio') return preseEl.foro?.dataset.mossa ? [A.prevedi, ['[data-az=prevedo]']] : [A.trascina, ['[data-presa=foro]']];
  if (t === 'capisci') return null;
  if (t === 'collauda') return !S.prev && !col ? [A.scommetti, []] : col?.fase === 'sposta' ? [A.sposta, ['#bSposta']] : [A.pompa, ['#bPompa']];
  if (S.rimedia && TESTI.rimedi[S.rimedia] && t === 'monta') return [TESTI.rimedi[S.rimedia].replace(', il punto verde acqua', ''), { ribaltata: ['dischi', 'gambe', 'sfilo'], piegato: ['sfilo'], inclinato: ['foro'] }[S.rimedia]?.map(x => `[data-presa=${x}]`) || []];
  if (!('m1' in S.mis)) return t === 'misura' ? [A.bilance, ['[data-str=bilance]']] : vaiA('misura', A.manca + 'leggi le bilance.');
  if (lib) return t === 'misura' ? [A.libMisura, []] : t === 'calcola' ? [A.libCalcola, []] : [A.libMonta, []];
  const monta = (testo, sel) => t === 'monta' ? [testo, sel] : vaiA('monta', A.vaiMonta), corto = () => { const urta = sc.colonna < -C.distanzaMinima - .001; return monta(urta ? A.accorcia : A.allunga, urta ? ['[data-presa=gambe]', '[data-meno=gambe]'] : ['[data-presa=sfilo]', '[data-piu=sfilo]']); };
  if (!gui) {
    if (!S.mossi?.foro) return monta(A.gancio, ['[data-presa=foro]']); if (!v.montabile) return corto();
    if (!c.dischi) return monta(A.zavorra, ['[data-presa=dischi]', '[data-piu=dischi]']); if (!S.mossi?.braccio) return monta(A.tubo, []); return vaiA('collauda', A.vaiCollauda);
  }
  // guidato: i conti portano avanti la missione
  const val = id => PASSI.find(p => p.id === id).val(inc, c);
  if (fatto('x')) { const vicino = F.fori(inc).reduce((a, b) => Math.abs(b - inc.xG) < Math.abs(a - inc.xG) ? b : a); if (Math.abs(c.foro - vicino) > .001 && !v.okT) return monta(A.gancioX + S.calc.x.txt + '.', ['[data-presa=foro]']); if (!v.montabile) return corto(); }
  if (fatto('mz') && c.dischi * C.massaDisco < val('mz') - .01) return monta(A.dischi.replace('{n}', num(val('mz'), 1)), ['[data-presa=dischi]', '[data-piu=dischi]']);
  if (fatto('Wf') && F.braccioDi(c.braccio).Wf < val('Wf') - 1) return monta(A.tuboW.replace('{n}', num(val('Wf') / 1000, 2)), []);
  const i = PASSI.findIndex(p => !fatto(p.id)); if (i < 0) return vaiA('collauda', A.vaiCollauda);
  const p = PASSI[i], st = S.calc[p.id] || {}, okF = p.formule[st.f]?.ok, mancano = p.slot.map(s => s[1]).filter(k => !(k in S.mis ? valido(k) : fatto(k)) && !PASSI.some(q => q.id === k));
  if (okF && mancano.length) { const k = mancano[0], punti = k.split('-'); const come = k.includes('-') ? A.misura + punti.join(' e ') + '.' : ['m1', 'm2'].includes(k) ? A.bilance : A.targa; return t === 'misura' ? [come, k.includes('-') ? (strumento === 'metro' ? punti.filter(l => l !== primo).flatMap(l => [`[data-lett=${l}]`]) : ['[data-str=metro]']) : [['m1', 'm2'].includes(k) ? '[data-str=bilance]' : '[data-str=targa]']] : vaiA('misura', come); }
  if (t !== 'calcola') return vaiA('calcola', A.vaiCalcola.replace('{n}', p.nome));
  if (S.passo !== i) return S.passo === i - 1 && fatto(PASSI[S.passo].id) ? [A.avanti, ['[data-az=avanti]']] : [`Manca il conto ${i + 1}: ${p.nome}.`, [`[data-passo="${i}"]`]];
  if (!okF) return [A.formula, []]; const libero = p.slot.find(s => !st.posti?.[s[0]]); return libero ? [A.dato + (S.posto || libero[0]) + '.', []] : [A.conto, []];
}
function adesso() {
  const o = $('#ora'), r = Pz.adesso(Pz.leggo() || S.scheda === 'consegna' ? null : prossimo()); for (const e of document.querySelectorAll('.lampeggia')) e.classList.remove('lampeggia'); o.hidden = !r; if (!r) return;
  o.dataset.sel = r[1].join('|'); const h = `<b>Adesso</b>${esc(r[0])}`; if (o.innerHTML !== h) o.innerHTML = h; for (const q of r[1]) document.querySelectorAll(q).forEach(e => { if (!e.disabled) e.classList.add('lampeggia'); });
}
const CORPI = {
  inizio() { return `<p class="dice">${CLIENTI[inc.cliente].testo}<br><b>${TESTI.obiettivo}</b></p><button class="scopo" data-az="scopo">${SCOPO.breve} <u>Leggi</u></button><button class="primario" data-az="prevedo" ${preseEl.foro?.dataset.mossa ? '' : 'disabled'}>${preseEl.foro?.dataset.mossa ? 'È la mia previsione' : 'Prima sposta il gancio'}</button>`; },
  misura() {
    const lib = S.liv === 'libero';
    return `<div class="strumenti"><button data-str="metro" aria-pressed="${strumento === 'metro'}">Metro</button><button data-str="bilance">Leggi le bilance</button><button data-str="targa">Targhetta gru</button>${lib ? '<button data-str="livella">Goniometro</button>' : ''}</div>
    ${strumento === 'metro' ? `<p class="tenue" style="margin:9px 0 0">Tocca due punti nella scena, oppure qui:</p><div class="lettere">${[...'CKHWGZAB'].map(l => `<button data-lett="${l}" class="${primo === l ? 'presa1' : ''}" aria-label="punto ${l}">${l}</button>`).join('')}</div>` : ''}
    <div class="taccuino"><h2>Taccuino</h2><div class="gett">${gettoni('span') || '<span class="tenue">Ancora vuoto.</span>'}</div>${Object.keys(S.mis).some(k => !valido(k)) ? '<p class="tenue" style="margin-top:8px">Le misure barrate vanno rifatte: hai spostato qualcosa.</p>' : ''}</div>
    <button class="secondario" data-az="dati">Dati dell’incarico</button><button class="secondario" data-az="legenda">Che cosa sono i punti?</button>`;
  },
  monta() {
    const v = F.verifica(inc, S.cfg), b = F.braccioDi(S.cfg.braccio);
    return passo('foro', 'Gancio', 'foro, da A', scritto.foro()) + passo('sfilo', 'Braccio', 'dal perno al gancio', scritto.sfilo()) + passo('gambe', 'Gambe', 'colonna–ruota', scritto.gambe()) + passo('dischi', 'Zavorra', '6 € al disco', scritto.dischi())
      + `<div class="tit" style="margin-top:12px">Tubo del braccio (acciaio S235)</div><div class="bracci">${D.bracci.map(x => `<button data-braccio="${x.id}" aria-pressed="${x.id === b.id}">${sezione(x)}<b>${x.nome}</b><span class="wf">W ${num(x.Wf / 1000, 1)} cm³</span><br>${num(x.massa, 1)} kg · ${x.costo} €</button>`).join('')}</div>
      <div class="somma"><div><span>Aggiunti</span> ${num(v.peso, 1)} kg</div><div><span>Costo</span> ${v.costo} €</div></div><button class="secondario" data-scheda="${S.liv === 'osservazione' ? 'collauda' : 'calcola'}">${S.liv === 'osservazione' ? 'Vai al collaudo' : 'Fai i conti'}</button>`;
  },
  calcola() { return S.liv === 'libero' ? calcoloLibero() : calcoloGuidato(); },
  collauda() {
    const mk = mancanti(); if (S.ver && mk && !col) return `<p class="dice">Il collaudo si apre quando i calcoli sono finiti.</p><p>${mk === 1 ? 'Manca un conto.' : `Mancano ${mk} conti.`}</p><button class="primario" data-scheda="calcola">Vai ai calcoli</button>`;
    if (!S.prev && !col) return `${mk ? `<div class="resp">${mk === 1 ? 'Ti manca un conto.' : `Ti mancano ${mk} conti.`} Provare adesso, a caso, costa <b>${REGOLE.caso} punti</b>.</div>` : ''}<p class="dice">Che cosa succederà con la gru montata così?</p><div class="prev">${[['ok', 'Regge'], ['ribaltata', 'Si ribalta'], ['piegato', 'Il braccio si piega'], ['inclinato', 'Il motore ruota']].map(([k, t]) => `<button data-prev="${k}">${t}</button>`).join('')}</div><p class="tenue" style="margin-top:12px">Collaudi rimasti: ${S.provMax - S.prove}. Ogni rottura si paga.</p>`;
    const f = col?.fase || 'tiro'; return `<div class="quadri"><div class="quadro"><svg id="q1" viewBox="0 0 160 92"></svg>Pressione del cilindro</div><div class="quadro"><div class="digit" id="q2"></div>Bilance A e B<div class="digit" id="q3" style="padding-top:6px"></div>Inclinazione</div></div>
    <div class="leve"><button id="bPompa" data-tieni="pompa" ${f === 'sposta' ? 'disabled' : ''}>Pompa<small>${dito() ? 'tieni premuto' : 'tieni premuto o Spazio'}</small></button>${f === 'sposta' ? `<button data-tieni="sposta" id="bSposta">Sposta<small>${dito() ? 'tieni premuto' : 'tieni premuto o ←'}</small></button>` : `<button class="giu" data-tieni="scarica" id="bScarica">Scarica<small>${dito() ? 'tieni premuto' : 'tieni premuto o S'}</small></button>`}</div>
`;
  },
  capisci: () => capisci()
};
function calcoloGuidato() {
  const p = PASSI[S.passo], st = S.calc[p.id] || {}, ok = fatto(p.id), fi = p.formule.findIndex(f => f.ok), fok = st.f === fi, posti = st.posti || {}, pronti = fok && p.slot.every(s => posti[s[0]]);
  let h = `<div class="elenco">${PASSI.map((q, i) => `<button data-passo="${i}" class="${fatto(q.id) ? 'f' : ''}" aria-current="${i === S.passo}" aria-label="${q.nome}">${q.sim.replace('_', '')}</button>`).join('')}</div><p class="dice"><b>${p.nome}.</b> ${p.serve}</p>`;
  if (ok) return h + `<div class="resp bene">${p.sim} = ${st.txt}</div>${dopo(p)}${S.passo < PASSI.length - 1 ? '<button class="primario" data-az="avanti">Prossimo conto</button>' : '<button class="primario" data-scheda="collauda">Vai al collaudo</button>'}`;
  if (st.ok) h += '<p class="tenue">Hai cambiato la gru: questo conto va rifatto.</p>';
  h += `<div class="formule">${p.formule.map((f, i) => ({ f, i, k: (i * 7 + S.n + S.passo) % 3 })).sort((a, b) => a.k - b.k).map(({ f, i }) => `<button data-form="${i}" aria-pressed="${st.f === i}" class="${st.f === i && !f.ok ? 'no' : ''}">${f.t}</button>`).join('')}</div>`;
  if (st.f != null && !fok) h += `<div class="resp">${p.formule[st.f].no}</div>`;
  if (fok) { h += `<div class="posti">${p.slot.map(([s]) => `<button class="posto ${posti[s] ? 'bene' : ''} ${S.posto === s ? 'scelto' : ''}" data-posto="${s}">${s}<b>${posti[s] ? datoTxt(posti[s]) : 'scegli'}</b></button>`).join('')}</div>`;
    if (!pronti) h += `<div class="tit">Tocca il dato giusto nel taccuino</div><div class="gett">${gettoni('button', true) || '<span class="tenue">Taccuino vuoto: vai a misurare.</span>'}</div><button class="secondario" data-scheda="misura">Mi manca una misura</button>`;
    else h += inserisci(p); }
  if (st.msg) h += `<div class="resp" role="alert">${st.msg}</div>`; return h + '<button class="secondario" data-az="dati">Dati dell’incarico</button>';
}
const datoTxt = k => k in S.mis ? `${num(S.mis[k])} ${unitaDi(k)}` : S.calc[k]?.txt || '';
const inserisci = p => `<form class="conto" data-conto="${p.id}"><label for="i_${p.id}">${p.sim} =</label><input id="i_${p.id}" inputmode="decimal" autocomplete="off" value="${esc(S.calc[p.id]?.scr || '')}">${p.un.length > 1 ? `<select aria-label="unità" id="u_${p.id}">${p.un.map(u => `<option ${S.calc[p.id]?.u === u ? 'selected' : ''}>${u}</option>`).join('')}</select>` : `<span id="u_${p.id}">${p.un[0]}</span>`}<button>OK</button></form>`;
function calcoloLibero() { return `<p class="tenue">g = 9,81 m/s² · R_m = 360 N/mm² · g_R = 3 · K ≥ 1,5</p><button class="secondario" data-az="dati" style="margin:0 0 10px">Dati dell’incarico</button><div class="gett">${gettoni('span')}</div>` + PASSI.map(p => `<div class="libero"><div><b>${p.nome}</b> <span class="tenue">${p.serve}</span></div>${fatto(p.id) ? `<div class="fatto">${p.sim} = ${S.calc[p.id].txt}</div>${dopo(p)}` : inserisci(p) + (S.calc[p.id]?.msg ? `<div class="resp" role="alert">${S.calc[p.id].msg}</div>` : '')}</div>`).join('') + '<button class="primario" data-scheda="collauda">Vai al collaudo</button>'; }
const dopo = p => ({ x: '<p class="tenue">Scegli il foro più vicino a questa distanza.</p>', mz: '<p class="tenue">Un disco pesa 20 kg: arrotonda per eccesso.</p>', Wf: '<p class="tenue">Scegli il tubo con un W uguale o maggiore.</p>' }[p.id] ? { x: '<p class="tenue">Scegli il foro più vicino a questa distanza.</p>', mz: '<p class="tenue">Un disco pesa 20 kg: arrotonda per eccesso.</p>', Wf: '<p class="tenue">Scegli il tubo con un W uguale o maggiore (1 cm³ = 1000 mm³).</p>' }[p.id] + '<button class="secondario" data-scheda="monta">Vai a montare</button>' : '');
function conto(id, testo, u) {
  const p = PASSI.find(x => x.id === id), st = S.calc[id] ||= {}, r = controlla(p, inc, S.cfg, testo, u, S.liv === 'libero'); st.scr = testo; st.u = u;
  if (r.tipo === 'ok') { Object.assign(st, { ok: 1, firma: firma(id), txt: testo.trim().replace('.', ',') + ' ' + u, msg: '' }); Su.ok(); } else { st.msg = (r.tipo === 'unita' ? 'Unità. ' : r.tipo === 'impostazione' ? 'Impostazione. ' : '') + r.msg; if (r.tipo !== 'vuoto') { const q = sbaglio(S, 'conto', id); if (q) st.msg += ` <b>−${q}</b>`; } Su.no(); }
  salva(); disegna();
}
function scegliDato(k) {
  const p = PASSI[S.passo], st = S.calc[p.id], lib = p.slot.map(s => s[0]).filter(s => !st.posti?.[s]), nome = S.posto && lib.includes(S.posto) ? S.posto : lib[0], q = p.slot.find(s => s[0] === nome); if (!q) return;
  if (!(k in S.mis ? valido(k) : fatto(k))) { st.msg = 'Questo dato è vecchio: hai cambiato la gru. Rifallo.'; Su.no(); } else if (k === q[1]) { (st.posti ||= {})[nome] = k; st.msg = ''; S.posto = null; Su.bip(); } else { st.msg = q[2]; Su.no(); }
  salva(); disegnaCorpo();
}

// ---------- Collaudo -------------------------------------------------------
const mancanti = () => S.liv === 'osservazione' ? 0 : PASSI.filter(p => !fatto(p.id)).length;
function inizia(prev) {
  const v = F.verifica(inc, S.cfg); if (!v.montabile) { guida(); avvisa('Così non si monta. ' + $('#avviso').textContent, 5000); return; }
  if (mancanti()) { if (S.ver) return; S.pen.caso++; S.aCaso = 1; } else S.aCaso = 0; S.inCorso = 1; S.prev = prev; col = new F.Collaudo(inc, S.cfg); col.film = []; col.vero = 0; sc.monta(S.cfg); sc.posa(col); sc.vista('insieme'); disegna(); salva();
}
function quadri() {
  if (!col || !$('#q1')) return; const P = col.lambda * col.n * col.P, cil = P > 1 ? F.pressione(F.forzaCilindro(P, S.cfg.sfilo, col.alfa).forza) : 0, a = Math.min(1, cil / 160) * 220 - 110, r = a / GR; const [A, B] = col.bilance();
  const p = (g, l) => [80 + l * Math.sin(g / GR), 62 - l * Math.cos(g / GR)]; let t = ''; for (let i = 0; i <= 8; i++) { const g = i * 27.5 - 110, [x1, y1] = p(g, 46), [x2, y2] = p(g, i % 2 ? 41 : 37); t += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#b3babc" stroke-width="2"/>`; if (!(i % 2)) { const [x, y] = p(g, 27); t += `<text x="${x}" y="${y + 3}" font-size="9" fill="#b3babc" text-anchor="middle">${i * 20}</text>`; } }
  $('#q1').innerHTML = t + `<path d="M80 62L${80 + 42 * Math.sin(r)} ${62 - 42 * Math.cos(r)}" stroke="#ff7d6b" stroke-width="3" stroke-linecap="round"/><circle cx="80" cy="62" r="5" fill="#f0f1ef"/><text x="80" y="87" font-size="12" fill="#f0f1ef" text-anchor="middle">${num(cil)} bar</text>`;
  $('#q2').textContent = `${num(A)} · ${num(B)} kg`; $('#q3').textContent = num(col.teta * GR, 1) + '°'; $('#q3').style.color = Math.abs(col.teta * GR) > D.inclinazioneMax ? 'var(--male)' : ''; sc.gru.ago.rotation.z = -r;
}
const istantanea = c => ({ t: c.t, fase: c.fase, lambda: c.lambda, alfa: c.alfa, corsa: c.corsa, fi: c.fi, teta: c.teta, psi: c.psi, alzata: c.alzata, n: c.n, sigma: c.sigma, _dx: c._dx, _L: c._L, sl: c.scivolo(), scivolo() { return this.sl; } });
let accum = 0, poi = 0, pompaT = 0;
function passaTempo(dt) {
  if (!col) return; const c = col, attivo = !c.esito || (c.cadendo && !c.fermo) || poi > 0; if (!attivo) return; sc.muove = true;
  const lento = c.cadendo ? .32 : c.esito ? .5 : c.snervo && c.sigma > D.acciaio.ReL ? .5 : 1; accum += Math.min(dt, .05) * lento * veloce * rit; let i = 0;
  while (accum >= F.PASSO && i++ < 40 * veloce) { c.passo(tenuti); accum -= F.PASSO; }
  if (c.esito && !(c.cadendo && !c.fermo)) { if (!poi) poi = 1.1; else { poi -= dt * veloce; if (poi <= 0) { poi = 0; finito(); return; } } }
  if (c.cadendo && !c.vista) { c.vista = 1; sc.vista(c.corsa > .6 ? 'fuori' : 'caduta'); } if (c.corsa > .5 && !c.cadendo && !c.vista) { c.vista = 1; sc.vista('fuori'); }
  sc.posa(c); if (!c.film.length || c.t - c.film[c.film.length - 1].t > 1 / 40) if (tenuti.pompa || tenuti.sposta || c.esito || c.cadendo || c.fi > 0 || c.vel > 0) c.film.push(istantanea(c));
  if (tenuti.pompa && c.fase !== 'sposta' && !c.esito) { pompaT += dt; sc.gru.leva.rotation.z = .25 + .33 * Math.sin(c.t * 9); if (pompaT > .55) { pompaT = 0; Su.pompa(c.lambda); if (c.sigma > 170) Su.cigolio(c.sigma / 235); } }
  if (c.vel > .05) { pompaT += dt; if (pompaT > .1) { pompaT = 0; Su.rotola(c.vel * 2); } }
  for (const e of c.eventi.splice(0)) { ({ stacco: Su.stacco, giunto: Su.colpo, ruote: () => { Su.cigolio(1); avvisa('Le ruote posteriori si staccano: scarica!'); }, snervo: () => { Su.cigolio(1); }, schianto: Su.schianto, inclinato: Su.colpo, piegato: Su.colpo, ribaltata: () => Su.cigolio(1), alto: () => { disegnaCorpo();  }, ricade: Su.colpo }[e] || (() => 0))(); }
  sc.gru.colora(c.sigma / D.acciaio.ReL); if ($('#bForze').getAttribute('aria-pressed') === 'true') sc.forze(forzeStatiche(sc, inc, S.cfg, c)); quadri();
}
function finito() {
  const c = col, v = c.v, vinc = F.rispetta(S.vincolo, v, S.cfg), ok = c.esito === 'ok' && vinc; S.prove++; if (!['ok', 'margine'].includes(c.esito)) S.rotture++;
  const giusta = S.prev === c.esito || (S.prev === 'ok' && c.esito === 'margine'); S.azzeccate += giusta ? 1 : 0;
  const nec = S.liv === 'osservazione' ? ['m1', 'm2', 'A-B'].filter(k => k in S.mis).length / 3 : PASSI.filter(p => fatto(p.id)).length / PASSI.length;
  const ind = indice(S, { ok: v.ok && vinc, costo: inc.minimi.costo / v.costo, peso: inc.minimi.peso / v.peso, frazione: nec, giusta }); S.inCorso = 0;
  S.ultimo = { esito: c.esito, giusta, prev: S.prev, ind: ok ? ind : { ...ind, totale: 0 }, vinc, v: { K: v.K, gR: v.gR, teta: v.teta, peso: v.peso, costo: v.costo, sigma: v.sigma, Mr: v.Mr, Ms: v.Ms, freccia: v.freccia, ok: v.ok }, cfg: { ...S.cfg } };
  S.costoRotture = (S.costoRotture || 0) + (D.riparazione[c.esito] || 0);
  if (ok) { const m = { n: S.n, liv: S.liv, ind: ind.totale, kg: Math.round(v.peso * 10) / 10, eur: v.costo, prove: S.prove, t: Math.round(S.tempo), K: Math.min(99, v.K) }; if (!S.fatto || confronta(m, S.fatto) > 0) S.fatto = m; const reg = memo.leggi('registro', []); reg.unshift({ ...m, v: inc.cliente }); memo.scrivi('registro', reg.slice(0, 30)); Su.ok(); if (!docente && !sfida) promuovi(ind.totale); }
  // moviola: gli ultimi secondi della prova
  film = { q: c.film, i: 0, va: false }; S.scheda = 'capisci'; let k = film.q.length - 1; if (c.esito === 'ribaltata') { const pr = film.q.findIndex(f => f.fi > .06); if (pr > 0) k = pr; } film.i = Math.max(0, k); sc.gru.sforzi = true; $('#bForze').setAttribute('aria-pressed', true); sc.motore.pallino.visible = true; mostraFilm(); salva(); disegna(); $('#corpo').scrollTop = 0;
}
function promuovi(i) { const o = Object.keys(LIVELLI), k = o.indexOf(S.liv); if (i >= 60 && k < 2) { const m = memo.leggi('livello', 'osservazione'); if (o.indexOf(m) <= k) { memo.scrivi('livello', o[k + 1]); S.salito = o[k + 1]; } } }
function mostraFilm() { const f = film.q[Math.min(film.q.length - 1, Math.floor(film.i))]; if (!f) return; sc.posa(f); sc.gru.colora(f.sigma / D.acciaio.ReL); sc.forze($('#bForze').getAttribute('aria-pressed') === 'true' ? forzeStatiche(sc, inc, S.cfg, f) : []); const r = $('#moviola'); if (r) r.value = film.i; }
const barra = (n, v, max, col, t) => `<div class="barra"><span>${n}</span><i style="width:${Math.min(100, v / max * 100).toFixed(1)}%;background:${col}"></i><b>${t}</b></div>`;
function capisci() {
  if (S.ultimo.interrotta) return `<h2 class="esito r">Collaudo interrotto</h2><p>Hai fermato la prova o chiuso la pagina: il collaudo è contato.</p>${S.prove >= S.provMax ? esitoVerifica(S, false, S.ultimo.ind, 'gru') : '<button class="primario" data-az="ripara">Continua</button>'}`;
  const u = S.ultimo, v = u.v, e = u.vinc ? TESTI.esiti[u.esito] : { t: 'Regge, ma il vincolo non è rispettato', d: S.vincolo.testo }, mx = Math.max(v.Ms, v.Mr * 1.5, 1), buono = u.ind.totale > 0, fine = S.prove >= S.provMax && !buono, N = { ok: 'regge', ribaltata: 'si ribalta', piegato: 'si piega', inclinato: 'ruota' };
  const riga = (n, val, min, ok) => `<tr><td>${n}</td><td class="n ${ok ? 'v' : 'r'}">${val} ${ok ? '✓' : '✗'}</td><td class="n">${min}</td></tr>`;
  let h = `<h2 class="esito ${buono ? 'v' : 'r'}">${e.t}</h2><p>${e.d}</p>${!buono && !S.ver && u.vinc && TESTI.rimedi[u.esito] ? `<div class="resp"><b>Come rimediare.</b> ${TESTI.rimedi[u.esito]}</div>` : ''}${film?.q.length > 5 ? `<label class="tit" for="moviola">Moviola: trascina, oppure rivedi al rallentatore</label><input type="range" id="moviola" min="0" max="${film.q.length - 1}" value="${film.i}"><button class="secondario" data-az="rivedi">Rivedi al rallentatore</button>` : ''}
  <div class="barre" style="margin-top:14px">${barra('Ribalta', v.Mr, mx, 'var(--male)', num(v.Mr) + ' N·m')}${barra('Tiene giù', v.Ms, mx, 'var(--bene)', num(v.Ms) + ' N·m')}</div>
  <table><tr><th>Margini</th><th style="text-align:right">La tua gru</th><th style="text-align:right">Richiesto</th></tr>${riga('Ribaltamento K', v.K > 99 || v.K == null ? '∞' : num(v.K, 2), '≥ 1,50', v.K >= 1.5 - 1e-9 || v.K == null)}${riga('Sicurezza del braccio', num(v.gR, 2), '≥ 3,00', v.gR >= 3 - 1e-9)}${riga('Inclinazione motore', num(Math.abs(v.teta), 1) + '°', '≤ 5,0°', Math.abs(v.teta) <= 5)}<tr><td>Tensione · freccia</td><td class="n" colspan="2">${num(v.sigma)} N/mm² · ${num(v.freccia, 1)} mm</td></tr></table>
  <p class="tenue">Avevi previsto: ${N[u.prev]}. ${u.giusta ? 'Previsione giusta.' : 'È andata diversamente.'}${S.previsto != null ? ` Il tuo primo gancio era a ${num(Math.abs(S.previsto - inc.xG) * 1000)} mm dal baricentro.` : ''}</p>`;
  if (S.ver && (buono || S.prove >= S.provMax)) return h + esitoVerifica(S, buono, u.ind, 'gru');
  if (buono) {
    const p = u.ind.voci; h += `<div class="indice"><b>${u.ind.totale}</b><span class="tenue">indice tecnico su 100</span></div><p class="tenue">${elenco(p)}</p>`;
    if (sfida) { const k = confronta(S.fatto, sfida); h += `<div class="resp ${k > 0 ? 'bene' : ''}">${k > 0 ? `Hai battuto ${esc(sfida.nome)}: ${S.fatto.ind} a ${sfida.ind}.` : k === 0 ? 'Pari esatto.' : `${esc(sfida.nome)} resta davanti: ${sfida.ind} a ${S.fatto.ind}.`}</div>`; }
    if (S.salito) h += `<div class="resp bene">Dal prossimo incarico passi a: ${LIVELLI[S.salito]}.</div>`;
    const vinc = !S.vincolo && F.vincoloPer(inc, F.verifica(inc, u.cfg), u.cfg); if (vinc) h += `<button class="primario" data-az="migliora">Migliora: nuovo vincolo</button>`;
    h += `<button class="${vinc ? 'secondario' : 'primario'}" data-az="sfida">Sfida un compagno</button><button class="secondario" data-az="ritenta">Cerca un indice più alto</button>${docente ? '' : '<button class="secondario" data-az="altro">Nuovo incarico</button>'}`;
  } else h += `${S.costoRotture ? `<p class="tenue">Riparazioni finora: ${S.costoRotture} €.</p>` : ''}${fine ? '<p>I collaudi sono finiti. Riparti con lo stesso motore: le misure restano sul taccuino.</p><button class="primario" data-az="daccapo">Ricomincia l’incarico</button>' : `<button class="primario" data-az="ripara">${u.esito === 'margine' || u.esito === 'ok' ? 'Modifica la gru' : 'Ripara e riprova'}</button><button class="secondario" data-az="aiuto">Dammi un aiuto</button>`}`;
  return h;
}

// ---------- Azioni ---------------------------------------------------------
function aiuto() {
  const u = S.ultimo, v = F.verifica(inc, S.cfg); let k = u && u.esito === 'inclinato' ? 'foro' : u && u.esito === 'ribaltata' ? 'ribalta' : u && u.esito === 'piegato' ? 'braccio' : S.scheda === 'inizio' || !v.okT ? 'foro' : !v.okK ? 'ribalta' : !v.okS ? 'braccio' : 'pronto';
  const l = S.aiuti[k] = Math.min(3, (S.aiuti[k] || 0) + 1); const q = sbaglio(S, 'aiuto'); foglio(`<h2>Aiuto ${l} di 3</h2><p>${TESTI.aiuti[k][l - 1]}</p>${q ? `<p class="r">Costa ${q} punti.</p>` : ''}`); salva(); disegna();
}
function apriSfida() {
  foglio(`<h2>Sfida un compagno</h2><p>Stesso motore, stessi dati. Nel link c’è il tuo risultato: indice ${S.fatto.ind}, ${num(S.fatto.kg, 1)} kg, ${S.fatto.eur} €.</p><label>Soprannome (facoltativo, non il tuo nome)<input class="campo" id="sopra" maxlength="14" autocomplete="off" value="${esc(memo.leggi('soprannome', ''))}"></label><button class="primario" id="copia">Copia il link</button><input class="campo" id="link" readonly aria-label="link della sfida"><p class="tenue">Il punteggio in un link si può falsificare: va bene per giocare, non per i voti.</p>`);
  const f = () => { const n = pulisci($('#sopra').value); memo.scrivi('soprannome', n); $('#link').value = linkSfida({ ...S.fatto, nome: n }); }; f(); $('#sopra').oninput = f;
  $('#copia').onclick = async () => { f(); const l = $('#link').value; if (dito() && navigator.share) { try { await navigator.share({ title: 'Sfida in officina', text: 'Stesso motore: fai meglio di me?', url: l }); return; } catch { /* si passa alla copia */ } } try { await navigator.clipboard.writeText(l); $('#copia').textContent = 'Link copiato'; } catch { $('#link').select(); $('#copia').textContent = 'Seleziona e copia qui sotto'; } };
}
function menu() {
  const reg = memo.leggi('registro', []);
  foglio(`<h2>Officina</h2>${Pz.menu()}<button class="secondario" data-az="altro" ${docente ? 'disabled' : ''}>Nuovo incarico</button>${S.ver ? '' : '<button class="secondario" data-az="daccapo">Ricomincia questo incarico</button>'}<button class="secondario" data-az="punti">Come si fanno i punti</button><button class="secondario" data-az="dati">Dati dell’incarico</button><button class="secondario" data-az="casa">Tutte le lezioni aperte</button><button class="secondario" data-az="schede">Schede tecniche</button>${docente ? '' : `<h3>Livello dei calcoli</h3><select class="campo" id="mLiv">${Object.entries(LIVELLI).map(([k, t]) => `<option value="${k}" ${S.liv === k ? 'selected' : ''}>${t}</option>`).join('')}</select>`}<label class="riga"><span>Suoni</span><input type="checkbox" id="mSuono" style="width:26px;height:26px" ${suono.attivo ? 'checked' : ''}></label><h3>Registro dei lavori</h3>${reg.length ? `<table>${reg.slice(0, 6).map(r => `<tr><td>N. ${r.n}, ${CLIENTI[r.v].veicolo}</td><td class="n">${num(r.kg, 1)} kg · ${r.eur} €</td><td class="n">${r.ind}</td></tr>`).join('')}</table>` : '<p class="tenue">Ancora nessun lavoro finito.</p>'}`);
  if ($('#mLiv')) $('#mLiv').onchange = e => { memo.scrivi('livello', e.target.value); $('#foglio').close(); sfida = null; delete preseEl.foro.dataset.mossa; nuovo(S.n, e.target.value); }; $('#mSuono').onchange = e => { suono.attivo = e.target.checked; memo.scrivi('suono', suono.attivo); };
}
function dati() {
  const r = (a, b) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`, T = (k, t) => k in S.mis ? num(S.mis[k]) + ' ' + unitaDi(k) : `<span class="tenue">${t}</span>`, lib = S.liv === 'libero', due = 'm1' in S.mis;
  foglio(`<h2>Dati dell’incarico</h2><h3>Li conosci già</h3><table>${r('Accelerazione di gravità g', '9,81 m/s²')}${r('Massa della gru, senza zavorra', C.massa + ' kg')}${r('Un disco di zavorra', C.massaDisco + ' kg')}${r('Acciaio S235: rottura R_m', D.acciaio.Rm + ' N/mm²')}${r('Acciaio S235: snervamento R_eL', D.acciaio.ReL + ' N/mm²')}</table>
  <h3>Li ricavi tu</h3><table>${r('Massa del motore: somma delle bilance', due ? (S.liv === 'osservazione' ? num(inc.massa) + ' kg' : `${inc.m1} + ${inc.m2} kg`) : '<span class="tenue">leggi le bilance</span>')}${r('Distanza fra gli appoggi A e B', T('A-B', 'metro'))}${lib ? r('Inclinazione del braccio', T('alfa', 'goniometro')) : ''}${r('Distanze sulla gru', '<span class="tenue">metro</span>')}</table>
  <h3>Devi ottenere</h3><table>${r('Margine al ribaltamento K', '≥ ' + num(D.sicurezzaRibaltamento, 1))}${r('Grado di sicurezza del braccio g_R', '≥ ' + D.gradoSicurezza)}${r('Inclinazione del motore', '≤ ' + D.inclinazioneMax + '°')}</table>`);
}
const azioni = {
  punti() { foglio(regole(S.ver)); }, dati, casa() { location.href = '../'; },
  scopo() { foglio(`<h2>Scopo dell’esercitazione</h2><p>Alla fine saprai:</p><ul>${SCOPO.saprai.map(x => `<li>${x}</li>`).join('')}</ul><h3>Argomenti</h3><p>${SCOPO.argomenti}</p><h3>Che cosa serve sapere prima</h3><p>${SCOPO.prima}</p>`); },
  prevedo() { S.previsto = S.cfg.foro; Su.bip(); S.mossi = {}; vai('misura'); }, avanti() { S.passo++; S.posto = null; disegnaCorpo(); $('#corpo').scrollTop = 0; },
  legenda() { foglio('<h2>Punti di misura</h2><p><b>C</b> colonna e perno del braccio<br><b>K</b> attacco del cilindro sul braccio<br><b>H</b> gancio<br><b>W</b> ruota anteriore: qui la gru ruota se si ribalta<br><b>G</b> baricentro della gru<br><b>Z</b> zavorra<br><b>A</b>, <b>B</b> appoggi del motore, con le bilance</p>'); },
  rivedi() { film.i = Math.max(0, film.q.length - (S.ultimo.esito === 'ribaltata' ? 260 : 200)); film.va = true; }, ripara() { S.rimedia = S.ultimo.esito === 'ok' ? null : S.ultimo.esito; col = null; S.prev = null; vai('monta'); }, aiuto,
  migliora() { S.rimedia = null; S.vincolo = F.vincoloPer(inc, F.verifica(inc, S.ultimo.cfg), S.ultimo.cfg); S.prove = 0; S.rotture = 0; S.pen = nuove(); S.prev = null; S.costoRotture = 0; vai('monta'); avvisa(S.vincolo.testo, 6000); }, ritenta() { S.prove = 0; S.rotture = 0; S.pen = nuove(); S.costoRotture = 0; S.prev = null; vai('monta'); }, sfida: apriSfida,
  altro() { $('#foglio').close(); if (docente) return; sfida = null; history.replaceState(null, '', location.pathname); delete preseEl.foro.dataset.mossa; nuovo(1 + Math.floor(Math.random() * 9999), memo.leggi('livello', 'osservazione')); },
  daccapo() { $('#foglio').close(); const m = S.mis, p = S.previsto, mx = S.provMax; delete preseEl.foro.dataset.mossa; nuovo(S.n, S.liv, { mis: m, previsto: p, provMax: mx }); }, schede() { foglio('<h2>Schede tecniche</h2>' + SCHEDE.map(s => `<h3>${s.t}</h3><p>${s.d}</p>${s.f ? `<p class="formula">${s.f}</p>` : ''}`).join('')); }
};
function clic(e) {
  const b = e.target.closest('button'); if (!b || b.disabled) return; sveglia(); const d = b.dataset;
  if (d.az) azioni[d.az](); else if (d.scheda) vai(d.scheda); else if (d.vista) sc.vista(d.vista); else if (d.meno) { sposta1(d.meno, -1); } else if (d.piu) sposta1(d.piu, 1); else if (d.braccio) imposta('braccio', d.braccio); else if (d.lett) toccaPunto(d.lett);
  else if (d.str) { if (d.str === 'metro') { strumento = strumento === 'metro' ? null : 'metro'; primo = null; } else if (d.str === 'bilance') { annota('m1'); annota('m2'); if (S.liv !== 'osservazione') strumento = 'metro'; avvisa(S.liv === 'osservazione' ? `Massa del motore: ${inc.m1} + ${inc.m2} = ${inc.massa} kg.` : 'm₁ è la bilancia in A, m₂ quella in B. Insieme danno la massa del motore.', 5000); } else if (d.str === 'targa') { annota('mg'); annota('Rm'); annota('gR'); avvisa('Massa della gru e dati dell’acciaio sono sul taccuino.'); } else { annota('alfa'); avvisa(`Il braccio è inclinato di ${S.mis.alfa}° sull’orizzontale.`); } disegnaCorpo(); segni(); }
  else if (d.passo) { S.passo = +d.passo; S.posto = null; disegnaCorpo(); } else if (d.form) { const p = PASSI[S.passo], st = S.calc[p.id] ||= {}; st.f = +d.form; st.msg = ''; if (p.formule[st.f].ok) Su.bip(); else { sbaglio(S, 'formula', p.id); Su.no(); } salva(); disegna(); } else if (d.posto) { const st = S.calc[PASSI[S.passo].id]; if (st.posti) delete st.posti[d.posto]; S.posto = d.posto; disegnaCorpo(); } else if (d.dato) scegliDato(d.dato); else if (d.prev) inizia(d.prev);
}
function tieni(k, v) { if (v) sveglia(); if (tenuti[k] !== v) { tenuti[k] = v; if (v) pompaT = .5; } }

const Pz = percorso({ rientra: v => riprendiVerifica(v), nec: () => S.liv === 'osservazione' ? ['m1', 'm2', 'A-B'].filter(k => k in S.mis).length / 3 : PASSI.filter(q => fatto(q.id)).length / PASSI.length, id: 'gru', banco: false, S: () => S, inBanco: () => !!col && !(col.t > 0) && S.scheda === 'collauda', inProva: () => !!col && col.t > 0 && S.scheda === 'collauda', fisso: k => k !== 'scarica', quanto: k => k === 'pompa' && col && col.lambda < 1 ? col.lambda * 100 : null, premi: k => tieni(k, true),
  conti: () => PASSI.filter(p => S.calc[p.id]?.ok).map(p => [p.nome, S.calc[p.id].txt, p.id]),
  cambia: inProva => { if (S.aCaso && !inProva) S.pen.caso--; S.aCaso = 0; S.inCorso = 0; S.prev = null; col = null; tenuti = {}; vai('monta'); }, tenuti: () => tenuti, molla: () => { tenuti = {}; disegnaCorpo(); segni(); }, salva, ridisegna: disegna, avvisa, foglio });
let rit = 1;   // velocità scelta dallo studente
function ciclo(t) {
  rit = ritmo(S && col && S.scheda !== 'capisci' ? 'prova' : null, 1);
  const dt = Math.min(.1, (t - (ciclo.t || t)) / 1000); ciclo.t = t; if (!document.hidden && S && !S.fatto) S.tempo += dt; sc.muove = false; passaTempo(dt);
  if (film?.va && S.scheda === 'capisci') { film.i += dt * 40 * .3 * veloce; if (film.i >= film.q.length - 1) { film.i = film.q.length - 1; film.va = false; } mostraFilm(); }
  if (sc.disegna(dt)) segni(); requestAnimationFrame(ciclo);
}
function riprendiVerifica(v) {
  S = v; delete S.sfida; delete S.docente; S.extra = 0; if (S.inCorso) { S.inCorso = 0; S.prove++; S.prev = null; S.ultimo = { interrotta: 1, ind: { parziale: indice(S, { ok: false, costo: 0, peso: 0, frazione: 1 - 0, giusta: false }).parziale } }; S.scheda = 'capisci'; }
  if (S.scheda === 'collauda') { S.scheda = 'monta'; S.prev = null; } if (S.scheda === 'rompi') S.scheda = 'indagine'; strumento = 'metro'; if (S.scheda !== 'inizio') preseEl.foro.dataset.mossa = 1; prepara(); avvisa('Verifica ripresa da dove eri rimasto.');
}
function avvia() {
  addEventListener('pagehide', () => S && salva()); document.addEventListener('visibilitychange', () => { if (document.hidden && S) { tenuti = {}; salva(); } });
  try { sc = new Scena($('#tela'), $('#segni')); } catch (e) { $('#caricamento').textContent = 'Questo dispositivo non riesce ad aprire la grafica 3D. Prova con un browser aggiornato.'; console.warn(e); return; }
  suono.attivo = memo.leggi('suono', true); creaPrese(); document.addEventListener('click', clic);
  const giu = e => { const b = e.target.closest('[data-tieni]'); if (b && !b.disabled) { e.preventDefault(); tieni(b.dataset.tieni, true); } }; document.addEventListener('pointerdown', giu); for (const ev of ['pointerup', 'pointercancel', 'blur']) addEventListener(ev, () => { if (!Pz.tiene()) tenuti = {}; }); document.addEventListener('contextmenu', e => { if (e.target.closest('[data-tieni],.presa')) e.preventDefault(); });
  const tasti = { ' ': 'pompa', s: 'scarica', S: 'scarica', ArrowLeft: 'sposta' }; addEventListener('keydown', e => { if (!col || S.scheda !== 'collauda' || e.target.matches('input,select')) return; const k = tasti[e.key]; if (k) { e.preventDefault(); tieni(k, true); } }); addEventListener('keyup', e => { const k = tasti[e.key]; if (k) tieni(k, false); });
  document.addEventListener('submit', e => { const f = e.target.closest('[data-conto]'); if (!f) return; e.preventDefault(); const id = f.dataset.conto, u = $('#u_' + id); conto(id, $('#i_' + id).value, u.value || u.textContent); });
  document.addEventListener('input', e => { if (e.target.id === 'moviola') { film.va = false; film.i = +e.target.value; mostraFilm(); } });
  $('#bForze').onclick = () => { const b = $('#bForze'), on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); sc.gru.sforzi = on; if (film) mostraFilm(); else { sc.gru.colora(col ? col.sigma / D.acciaio.ReL : 0); sc.forze(on ? forzeStatiche(sc, inc, S.cfg, col || { lambda: 1, n: 1 }) : []); if (on && !col) { sc.gru.colora(F.verifica(inc, S.cfg).sigma / D.acciaio.ReL); if (S.liv === 'libero') { sc.forze(); sc.gru.colora(0); b.setAttribute('aria-pressed', false); avvisa('Nel calcolo libero le forze si vedono solo dopo il collaudo.'); } } } };
  $('#bAiuto').onclick = aiuto; $('#ora').onclick = () => { const q = $('#ora').dataset.sel.split('|')[0], e = q && document.querySelector(q); if (e?.matches('[role=tab]')) e.click(); else e?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }; $('#bMenu').onclick = menu; $('#bChiudi').onclick = () => $('#foglio').close();
  const sf = Q.get('sfida') && decodifica(Q.get('sfida')), n = parseInt(Q.get('incarico')), liv = LIVELLI[Q.get('livello')] ? Q.get('livello') : null, rip = memo.leggi('ripresa', null);
  if (riprendibile(rip, sf, n, liv, Q.get('verifica'))) { S = rip; sfida = sf || null; docente = !sf && n > 0; delete S.sfida; delete S.docente; S.inCorso = 0; S.extra = 0; S.prev = null; if (S.scheda === 'collauda') S.scheda = 'monta'; strumento = 'metro'; preseEl.foro.dataset.mossa = 1; prepara(); avvisa('Riprendi da dove eri rimasto.'); }
  else if (sf) { sfida = sf; nuovo(sf.n, sf.liv); } else if (Q.get('sfida')) { nuovo(1, 'osservazione'); avvisa('Il link della sfida è incompleto. Fattelo rimandare.', 6000); }
  else if (n > 0 && n < 100000) { docente = true; const tk = String(Q.get('verifica') || '').replace(/\W/g, '').slice(0, 12), chi = tk && [tk, n, liv || 'guidato'].join('.'), sal = chi && memo.leggi('ver.' + chi, null); if (sal?.n === n) riprendiVerifica(sal); else nuovo(n, liv || 'guidato', { ver: chi || null, provMax: Math.min(9, Math.max(1, parseInt(Q.get('prove')) || D.collaudiMax)) }); } else nuovo(rip?.n && rip.scheda === 'capisci' ? 1 + Math.floor(Math.random() * 9999) : 1, memo.leggi('livello', 'osservazione'));
  $('#caricamento').remove(); requestAnimationFrame(ciclo);
  if (Q.has('collaudo')) window.officina = { get S() { return S; }, get inc() { return inc; }, get col() { return col; }, get film() { return film; }, sc, F, set veloce(v) { veloce = v; }, mostraFilm };
}
if (await consenti('gru')) avvia();
