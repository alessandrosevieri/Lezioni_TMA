// DATI E TESTI DELLA MISSIONE «LA GRU DA OFFICINA».
// Questo file si può correggere senza toccare il resto. Lunghezze in metri, masse in kg.

export const DATI = {
  g: 9.81,

  // Margini richiesti
  sicurezzaRibaltamento: 1.5,   // K = momento stabilizzante / momento ribaltante
  gradoSicurezza: 3,            // g_R sul carico di rottura: σ_am = R_m / g_R
  inclinazioneMax: 5,           // gradi: oltre, il motore urta uscendo
  colpoDinamico: 1.5,           // quanto cresce il carico passando sul giunto del pavimento

  // Materiale dei bracci
  acciaio: { nome: 'S235', Rm: 360, ReL: 235, E: 206000 },

  // La gru
  gru: {
    massa: 95,                  // senza zavorra
    baricentro: 0.15,           // distanza orizzontale dalla colonna, verso il carico
    altezzaBaricentro: 0.55,
    zavorra: 0.50,              // distanza del portazavorra dalla colonna, dietro
    ruotaDietro: 0.45,
    perno: 1.60,                // altezza del perno del braccio
    attaccoCilindro: 0.35,      // distanza lungo il braccio dal perno all'attacco del cilindro
    piedeCilindro: [0.09, 0.72],
    diametroStelo: 36,          // mm, pistone del cilindro (serve al manometro)
    sfili: [0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3],     // perno → gancio, lungo il braccio
    gambe: [0.50, 0.65, 0.80, 0.95, 1.10],          // colonna → ruota anteriore
    massaDisco: 20, dischiMax: 8, costoDisco: 6,
    distanzaMinima: 0.12,       // la colonna non si avvicina di più alla traversa
    ingombroRuota: 0.07
  },

  // Magazzino bracci. Wf in mm³ (dal catalogo), massa del braccio completo in kg, costo in euro.
  // H = altezza, B = base, s = spessore, in mm.
  bracci: [
    { id: 'q40', nome: '40×40×4', H: 40, B: 40, s: 4, Wf: 6298,  massa: 6.3,  costo: 28 },
    { id: 'q50', nome: '50×50×3', H: 50, B: 50, s: 3, Wf: 8340,  massa: 6.2,  costo: 30 },
    { id: 'q54', nome: '50×50×4', H: 50, B: 50, s: 4, Wf: 10461, massa: 8.1,  costo: 36 },
    { id: 'r80', nome: '80×40×3', H: 80, B: 40, s: 3, Wf: 13963, massa: 7.5,  costo: 44 },
    { id: 'q60', nome: '60×60×4', H: 60, B: 60, s: 4, Wf: 15689, massa: 9.8,  costo: 48 },
    { id: 'q70', nome: '70×70×4', H: 70, B: 70, s: 4, Wf: 21990, massa: 11.6, costo: 62 }
  ],

  // Distanza verticale fra i fori del bilancino e il baricentro del motore
  altezzaGancio: 0.38,
  passoFori: 0.05,

  // Prove
  collaudiMax: 4,
  riparazione: { ribaltata: 180, piegato: 90, inclinato: 40 }
};

// Clienti possibili: il testo dell'incarico (massimo 25 parole).
export const CLIENTI = [
  { veicolo: 'furgone',    testo: 'Un cliente dice che il furgone consuma olio e fuma. Bisogna estrarre motore e cambio, tutti insieme, e portarli fuori dal vano.' },
  { veicolo: 'fuoristrada', testo: 'Il fuoristrada batte in testa e perde colpi. Il motore va revisionato: estrailo con il cambio, senza danneggiare il vano.' },
  { veicolo: 'pick-up',    testo: 'Un pick-up da cantiere ha una biella rumorosa. Il cliente lo rivuole venerdì: motore e cambio devono uscire oggi.' },
  { veicolo: 'furgone',    testo: 'Il furgone del corriere ha la frizione bruciata e perde olio. Per lavorarci, motore e cambio vanno estratti.' }
];

// Testi brevi mostrati durante la missione.
export const TESTI = {
  titolo: 'La gru da officina',
  inizio: 'Trascina il gancio arancione lungo il bilancino: dove lo metteresti per tenere il motore in piano?',
  esiti: {
    ok:        { t: 'Lavoro fatto', d: 'Il motore è uscito in piano, con i margini richiesti.' },
    margine:   { t: 'È uscito, ma il capofficina ferma tutto', d: 'La gru ha retto per poco. Con i margini sotto il minimo non si lavora.' },
    ribaltata: { t: 'La gru si ribalta', d: 'Il momento del carico ha superato quello che tiene giù la gru.' },
    piegato:   { t: 'Il braccio resta piegato', d: 'La tensione ha superato lo snervamento: la deformazione non torna indietro.' },
    inclinato: { t: 'Il motore ruota e si incastra', d: 'Il gancio non è sopra il baricentro: il motore gira finché il baricentro finisce sotto il gancio.' }
  },
  aiuti: {
    foro: ['Guarda le due bilance: da che parte pesa di più?', 'Misura la distanza fra i due appoggi e leggi le bilance.', 'Principio: il baricentro è più vicino all’appoggio che porta di più. m₂·d = (m₁+m₂)·x'],
    ribalta: ['Guarda le ruote posteriori mentre pompi.', 'Misura quanto sporge il gancio oltre la ruota anteriore.', 'Principio: la gru gira attorno alla ruota anteriore. Confronta i due momenti rispetto a quel punto.'],
    braccio: ['Guarda dove il braccio si colora per primo.', 'Misura la distanza fra attacco del cilindro e gancio.', 'Principio: σ = M_f / W_f. Conta la forma della sezione, non solo il peso.'],
    pronto: ['Confronta i numeri con i minimi richiesti.', 'Ricontrolla le misure se hai cambiato sfilo o gambe.', 'Principio: un margine in più costa, uno in meno è pericoloso.']
  }
};

// Schede: si aprono solo a richiesta.
export const SCHEDE = [
  { t: 'Baricentro', d: 'È il punto in cui puoi immaginare concentrato tutto il peso. Un corpo appeso ruota finché il baricentro è sotto il gancio.', f: 'x_G = m₂ · d / (m₁ + m₂)' },
  { t: 'Momento', d: 'È la tendenza di una forza a far ruotare: forza per braccio. Il braccio è la distanza, misurata ad angolo retto, fra la forza e il punto di rotazione.', f: 'M = F · b     [N·m]' },
  { t: 'Ribaltamento', d: 'La gru, se cade, ruota attorno alle ruote anteriori. Il carico oltre le ruote la ribalta; gru e zavorra la tengono giù.', f: 'K = M_stabilizzante / M_ribaltante ≥ 1,5' },
  { t: 'Flessione', d: 'Il braccio è più sollecitato all’attacco del cilindro. A parità di peso, una sezione alta ha un modulo W_f maggiore.', f: 'σ = M_f / W_f ≤ σ_am = R_m / g_R' },
  { t: 'Che cosa abbiamo semplificato', d: 'Trascuriamo il peso del braccio nei calcoli, il gioco dei perni e lo sbandamento laterale. Il colpo sul giunto è un aumento breve del carico. In officina vera si usano solo gru marcate CE, nei limiti del manuale.', f: '' }
];
