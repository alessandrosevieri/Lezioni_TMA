// DATI E TESTI DELLA MISSIONE «LA CALDAIA CHE FUMA». Si può correggere senza toccare il resto.
export const DATI = {
  ore: 1000, montaggiMax: 4, eta: .9, eccesso: 1.2, lambda: [1.1, 1.4], troppa: 1.25,         // rendimento per il calcolo, aria reale/teorica consigliata, limiti accettati, potenza massima rispetto alla richiesta
  // potere calorifico inferiore MJ per unità, aria teorica Nm³ per unità, prezzo € per unità, coefficienti dei fumi
  combustibili: { gasolio: { nome: 'Gasolio', un: 'kg/h', u: 'kg', pci: 42.7, aria: 11.2, eur: 1.55, A: .68, B: .007 }, metano: { nome: 'Metano', un: 'm³/h', u: 'm³', pci: 35, aria: 9.5, eur: .95, A: .66, B: .009 }, gpl: { nome: 'GPL', un: 'kg/h', u: 'kg', pci: 46, aria: 12.1, eur: 2.1, A: .63, B: .008 } },
  ugelli: [4, 5, 6, 8, 10, 12, 15, 18, 22, 27, 33, 40, 48], ventilatori: [60, 90, 120, 160, 220, 300, 400, 520, 700],
  riparazione: { fuma: 110, fredda: 40, debole: 30, blocco: 60, botto: 350, cara: 20 }
};
export const POSTI = ['l’officina e gli spogliatoi', 'il lavaggio dei pezzi', 'la cabina di verniciatura', 'il magazzino'];
export const SCOPO = { breve: 'Scopo: scegliere il bruciatore e regolare l’aria guardando la fiamma.', saprai: ['calcolare la potenza bruciata e la portata di combustibile;', 'calcolare l’aria teorica e quella reale;', 'riconoscere dalla fiamma se l’aria è poca o troppa;', 'leggere ossigeno e monossido nei fumi;', 'accendere un bruciatore in sicurezza.'], argomenti: 'Combustione, potere calorifico, eccesso d’aria, rendimento.', prima: 'Calore, potenza, rendimento.' };
export const TESTI = {
  obiettivo: 'Scopri perché scalda male, poi regola il bruciatore per 1.000 ore.', domanda: 'La caldaia lavorerà bene per 1.000 ore?', pulsante: 'Fai lavorare la caldaia', finisciProva: 'Finisci la prova della caldaia.',
  adesso: {
    accendi: 'Tieni premuto «Accendi» e guarda fiamma, camino e termometro.', accusa: 'Guarda la fiamma: che cosa manca?', smonta: 'Leggi che cosa non va, poi premi «Rifai il bruciatore».',
    str: { targa: 'Premi «Targhetta della caldaia»: quanta potenza serve?', locale: 'Premi «Che cosa c’è in officina»: quali combustibili?', tabella: 'Premi «Tabella dei combustibili».' },
    scommetti: 'Prima di provare, scegli che cosa succederà.', lava: 'Prima l’aria: tieni premuto «Ventila» e svuota la camera.', fiamma: 'La camera è pulita. Accendi la fiamma.', apri: 'Fiamma gialla e fumo: apri la serranda.', chiudi: 'Troppa aria: chiudi un poco la serranda.', avvia: 'La fiamma è giusta. Metti in servizio.', durata: 'Tieni premuto «Fai lavorare la caldaia»: le ore scorrono veloci.', vaiCollauda: 'Il bruciatore è scelto. Apri Collauda.'
  },
  esiti: {
    ok: { t: 'Caldaia promossa', d: 'Fiamma pulita e acqua calda per 1.000 ore.' }, fuma: { t: 'La caldaia si è riempita di fuliggine', d: 'Poca aria: il carbonio non brucia tutto, e si forma monossido, che è velenoso.' }, fredda: { t: 'Il calore è uscito dal camino', d: 'Troppa aria: raffredda la fiamma e porta via il calore con i fumi.' }, debole: { t: 'L’acqua resta tiepida', d: 'La fiamma è pulita, ma il bruciatore è piccolo per questa richiesta.' },
    blocco: { t: 'È scattato il termostato di sicurezza', d: 'Il bruciatore è troppo grande: l’acqua supera il limite e la caldaia si blocca.' }, botto: { t: 'Accensione con scoppio', d: 'In camera era rimasto combustibile: si è acceso tutto insieme e ha aperto lo sportello.' }, cara: { t: 'Funziona, ma costa troppo', d: 'La spesa oraria supera il limite.' }
  },
  rimedi: { fuma: 'Apri la serranda. Se è già tutta aperta, serve un ventilatore più grande.', fredda: 'Chiudi la serranda finché l’ossigeno scende fra 2 e 6%.', debole: 'Prendi un ugello più grande.', blocco: 'Prendi un ugello più piccolo.', botto: 'Ventila sempre la camera prima di accendere.', cara: 'Confronta quanto costa un kWh con ogni combustibile.' },
  aiuti: { inizio: ['Guarda il colore della fiamma e il camino.', 'Gialla con fumo: manca aria. Azzurra ma acqua fredda: manca combustibile.', 'Principio: combustibile + ossigeno = fumi + calore.'], scelta: ['L’ugello decide la potenza, il ventilatore l’aria.', 'Se cambi combustibile, cambiano tutti i conti.', 'Principio: G = P / PCI.'], montaggio: ['Prima si ventila, poi si accende.', 'L’ossigeno nei fumi giusto è fra 2 e 6%.', 'Principio: un poco d’aria in più, mai in meno.'] }
};
export const SCHEDE = [
  { t: 'Combustione', d: 'Carbonio e idrogeno si uniscono all’ossigeno. Danno anidride carbonica, vapore acqueo e calore.', f: '' }, { t: 'Potere calorifico inferiore', d: 'È il calore di 1 kg o 1 m³ bruciato tutto, senza recuperare il vapore dei fumi. 1 kWh = 3,6 MJ.', f: 'G = 3,6 · P_b / PCI' }, { t: 'Rendimento', d: 'Una parte del calore esce dal camino. Per il calcolo usa 0,9.', f: 'P_b = P_u / η' },
  { t: 'Aria', d: 'Aria e combustibile non si mescolano mai alla perfezione: si dà circa il 20% in più della teorica.', f: 'L = 1,2 · L₀     L₀ = G · aria teorica' }, { t: 'Fiamma e fumi', d: 'Poca aria: fiamma gialla, fumo, monossido. Troppa aria: fiamma corta e staccata, molto ossigeno, fumi che portano via calore.', f: '' },
  { t: 'Sicurezza', d: 'Il monossido non ha odore e uccide: rilevatore e aerazione. Odore di gas: chiudi, apri le finestre, niente interruttori. Le caldaie vere le regola solo un tecnico abilitato.', f: '' }, { t: 'Che cosa abbiamo semplificato', d: 'Poteri calorifici, aria teorica e prezzi sono valori tipici. L’aria è a 0 °C e 1 bar. Il rendimento è stimato da ossigeno e temperatura dei fumi. Le ore prima del guasto sono approssimate. I colori della fiamma sono accentuati.', f: '' }
];
