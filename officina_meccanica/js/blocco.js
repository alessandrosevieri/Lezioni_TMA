// Il «blocco da officina»: passi del calcolo, controllo e diagnosi dell'errore. Non dà mai il risultato.
import { DATI as D } from './missioni/gru-dati.js';
import { verifica, momentoStabilizzante } from './fisica/gru.js';
const g = D.g, C = D.gru;
export const FATT = { N: 1, daN: 10, kN: 1000, m: 1, mm: .001, cm: .01, 'N·m': 1, 'N·mm': .001, 'kN·m': 1000, kg: 1, 'mm³': 1, 'cm³': 1000, 'N/mm²': 1, 'milioni di giri': 1, '': 1, kW: 1, W: .001, 'giri/min': 1, '°': 1, 'm/s': 1, cinghie: 1, denti: 1, 'mm²': 1, 'cm²': 100, bar: 1, 'Nl/min': 1, tiri: 1, giri: 1, 'N/mm²·m/s': 1, MPa: 1, 'µm': 1, 'mm/s': 1, maglie: 1, 'mm/min': 1, passate: 1, corse: 1, gruppi: 1, selettori: 1, min: 1, s: 1, 'L/min': 1, 'cm³ ': 1, kJ: 1, J: .001, MJ: 1000, 'kg/h': 1, 'm³/h': 1, 'Nm³/h': 1, '€/h': 1, K: 1, h: 1, 'kJ/kg': 1, '%': .01, 'mm/giro': 1, 'guasti ogni 1000 h': 1, kWh: 1, '€': 1, HB: 1, 'mm⁴': 1, 'm/s²': 1, viti: 1, ruote: 1, A: 1, confezioni: 1, dB: 1, ms: .001, 'centesimi': 1, 'centesimi in più': 1, 'centesimi in meno': -1 };
export const leggi = s => { s = String(s).trim().replace(/\s/g, '').replace(',', '.'); return /^-?\d*\.?\d+$/.test(s) ? +s : NaN; };
export const num = (x, d = 0) => (Math.abs(x) < .5 * 10 ** -d ? 0 : +x).toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: Math.abs(x) >= 10000 });

export const PASSI = [
  { id: 'P', nome: 'Peso del motore', serve: 'Non è scritto: si ricava dalle due bilance.', un: ['N', 'daN'], sim: 'P',
    formule: [{ t: 'P = (m₁ + m₂) · g', ok: 1 }, { t: 'P = m₁ · g', no: 'Una sola bilancia sente solo una parte del motore.' }, { t: 'P = (m₁ + m₂) / g', no: 'Il peso è massa per accelerazione di gravità, non diviso.' }],
    slot: [['m₁', 'm1', 'Qui serve la lettura di una bilancia.'], ['m₂', 'm2', 'Qui serve la lettura dell’altra bilancia.']],
    val: (i) => i.massa * g, alt: i => [[i.massa, 'Questa è la massa in kg: per avere una forza manca g.'], [i.m1 * g, 'Hai usato una sola bilancia.'], [i.m2 * g, 'Hai usato una sola bilancia.']] },
  { id: 'x', nome: 'Baricentro: distanza da A', serve: 'Sopra quale foro va il gancio?', un: ['mm', 'm'], sim: 'x',
    formule: [{ t: 'x = m₂ · d / (m₁ + m₂)', ok: 1 }, { t: 'x = m₁ · d / (m₁ + m₂)', no: 'Rispetto ad A fa momento solo l’appoggio B, che porta m₂.' }, { t: 'x = d / 2', no: 'Varrebbe solo se le due bilance segnassero lo stesso.' }],
    slot: [['m₁', 'm1', 'm₁ è la bilancia in A.'], ['m₂', 'm2', 'm₂ è la bilancia in B.'], ['d', 'A-B', 'd è la distanza fra i due appoggi.']],
    val: i => i.xG, alt: i => [[i.m1 * i.d / i.massa, 'Hai misurato da B, non da A.'], [i.d / 2, 'La metà vale solo con bilance uguali.'], [i.m2 * i.d / i.m1, 'Sotto va la massa totale.']] },
  { id: 'Mr', nome: 'Momento che ribalta', serve: 'Quanto spinge il carico a far cadere la gru?', un: ['N·m', 'N·mm', 'kN·m'], sim: 'M_r',
    formule: [{ t: 'M_r = P · (CH − CW)', ok: 1 }, { t: 'M_r = P · CH', no: 'La gru non gira attorno alla colonna: gira attorno alla ruota anteriore W.' }, { t: 'M_r = P · CW', no: 'Conta solo il tratto di braccio oltre la ruota.' }],
    slot: [['P', 'P', 'Serve una forza: il peso già calcolato.'], ['CH', 'C-H', 'CH va dalla colonna al gancio.'], ['CW', 'C-W', 'CW va dalla colonna alla ruota anteriore.']],
    val: (i, c) => verifica(i, c).Mr, alt: (i, c) => { const v = verifica(i, c); return [[v.P * v.r, 'Hai preso i momenti rispetto alla colonna: il punto di rotazione è la ruota W.'], [v.P * (c.sfilo - c.gambe), 'Il braccio è inclinato: di CH serve la parte orizzontale, con il coseno.'], [v.P * (c.sfilo * Math.sin(i.alfa0) - c.gambe), 'Hai usato il seno: la parte orizzontale vuole il coseno.'], [i.massa * (v.r - c.gambe), 'Hai usato la massa: manca g.']]; } },
  { id: 'Mg', nome: 'Momento della gru', serve: 'Quanto tiene giù la gru da sola?', un: ['N·m', 'N·mm', 'kN·m'], sim: 'M_g',
    formule: [{ t: 'M_g = m_gru · g · WG', ok: 1 }, { t: 'M_g = m_gru · g · CG', no: 'La distanza va presa dalla ruota W, il punto di rotazione.' }, { t: 'M_g = P · WG', no: 'Qui conta il peso della gru, non quello del motore.' }],
    slot: [['m_gru', 'mg', 'La massa della gru è sulla targhetta.'], ['WG', 'G-W', 'WG va dalla ruota anteriore al baricentro della gru.']],
    val: (i, c) => momentoStabilizzante(c.gambe, 0), alt: (i, c) => [[C.massa * g * C.baricentro, 'La distanza va presa dalla ruota W.'], [C.massa * (c.gambe - C.baricentro), 'Hai usato la massa: manca g.']] },
  { id: 'mz', nome: 'Zavorra necessaria', serve: 'Quanti kg servono per avere K = 1,5?', un: ['kg'], sim: 'm_z',
    formule: [{ t: 'm_z = (1,5 · M_r − M_g) / (g · WZ)', ok: 1 }, { t: 'm_z = (M_r − M_g) / (g · WZ)', no: 'Così la gru starebbe in bilico, senza margine.' }, { t: 'm_z = 1,5 · M_r / (g · WZ)', no: 'Dimentichi che anche la gru aiuta a tenere giù.' }],
    slot: [['M_r', 'Mr', 'Serve il momento che ribalta.'], ['M_g', 'Mg', 'Serve il momento della gru.'], ['WZ', 'W-Z', 'WZ va dalla ruota anteriore alla zavorra.']],
    val: (i, c) => (D.sicurezzaRibaltamento * verifica(i, c).Mr - momentoStabilizzante(c.gambe, 0)) / (g * (c.gambe + C.zavorra)),
    alt: (i, c) => { const m = verifica(i, c).Mr, q = momentoStabilizzante(c.gambe, 0), b = c.gambe + C.zavorra; return [[(m - q) / g / b, 'Manca il margine 1,5.'], [1.5 * m / g / b, 'Hai dimenticato il momento della gru.'], [(1.5 * m - q) / b, 'Hai trovato un peso in N: per i kg dividi per g.']]; } },
  { id: 'Mf', nome: 'Momento flettente', serve: 'Quanto si flette il braccio all’attacco K?', un: ['N·m', 'N·mm', 'kN·m'], sim: 'M_f',
    formule: [{ t: 'M_f = P · KH', ok: 1 }, { t: 'M_f = P · CH', no: 'Il cilindro sostiene il braccio in K: a sbalzo resta solo KH.' }, { t: 'M_f = P / KH', no: 'Il momento è forza per braccio.' }],
    slot: [['P', 'P', 'Serve una forza: il peso già calcolato.'], ['KH', 'H-K', 'KH va dall’attacco del cilindro al gancio.']],
    val: (i, c) => verifica(i, c).Mf, alt: (i, c) => { const v = verifica(i, c); return [[v.P * v.r, 'Lo sbalzo parte da K, dove il cilindro sostiene il braccio.'], [v.P * c.sfilo, 'Lo sbalzo parte da K, dove il cilindro sostiene il braccio.'], [v.P * v.a, 'Il braccio è inclinato: serve la parte di forza perpendicolare, con il coseno.'], [i.massa * v.a, 'Hai usato la massa: manca g.']]; } },
  { id: 'Wf', nome: 'Modulo di resistenza', serve: 'Quale braccio basta?', un: ['mm³', 'cm³'], sim: 'W_f',
    formule: [{ t: 'W_f = M_f · g_R / R_m', ok: 1 }, { t: 'W_f = M_f / R_m', no: 'Così il braccio lavora al limite di rottura. Manca il grado di sicurezza.' }, { t: 'W_f = R_m / M_f', no: 'Parti da σ = M_f / W_f e ricava W_f.' }],
    slot: [['M_f', 'Mf', 'Serve il momento flettente.'], ['R_m', 'Rm', 'R_m è il carico di rottura dell’acciaio.'], ['g_R', 'gR', 'g_R è il grado di sicurezza richiesto.']],
    val: (i, c) => verifica(i, c).Mf * 1000 * D.gradoSicurezza / D.acciaio.Rm, alt: (i, c) => { const m = verifica(i, c).Mf * 1000; return [[m / D.acciaio.Rm, 'Manca il grado di sicurezza g_R.'], [m / 1000 * D.gradoSicurezza / D.acciaio.Rm, 'M_f va in N·mm, perché R_m è in N/mm².']]; } }
];
const vicino = (a, b, t = .02) => Math.abs(a - b) <= t * Math.abs(b) + 1e-9;
// tipo: ok | vuoto | unita | impostazione | conto
export function controlla(p, inc, cfg, testo, unita, libero) {
  const x = leggi(testo); if (Number.isNaN(x)) return { tipo: 'vuoto', msg: 'Scrivi un numero, con la virgola per i decimali.' };
  const v = p.val(inc, cfg), u = x * FATT[unita]; if (p.id === 'x' ? Math.abs(u - v) <= .006 : Math.abs(u - v) <= (p.ass ?? Math.max((p.tol || .02) * Math.abs(v), p.id === 'mz' ? 1 : 0))) return { tipo: 'ok' };
  for (const [a, msg] of p.alt(inc, cfg)) if (vicino(u, a) && !vicino(a, v)) return { tipo: 'impostazione', msg };
  for (const k of [10, 100, 1000, 1e4, 1e6]) if (vicino(u, v * k) || vicino(u, v / k)) return { tipo: 'unita', msg: 'Le cifre sono giuste, l’unità no. Controlla mm e m, N e daN, W e kW.' };
  if (vicino(u, -v)) return { tipo: 'conto', msg: 'Il valore c’è, il segno no.' };
  return libero ? { tipo: 'conto', msg: PASSI.some(q => q.nome === p.nome) ? 'Non torna. Rivedi il punto di rotazione, le distanze e l’inclinazione, poi il conto.' : 'Non torna. Rivedi formula, dati e unità, poi rifai il conto.' } : { tipo: 'conto', msg: 'Formula e dati sono giusti: rifai il conto.' };
}
