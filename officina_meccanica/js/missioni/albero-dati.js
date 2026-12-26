// DATI E TESTI DELLA MISSIONE «L'ALBERO CON PULEGGIA». Si può correggere senza toccare il resto.
// Lunghezze in metri dal bordo sinistro dell'albero, diametri in mm.
export const DATI = {
  g: 9.81,
  gradoSicurezza: 3,          // G_r sul carico di rottura: σ_ams = R_m / G_r
  riduzioneFatica: 3,         // flessione rotante: σ_amf = σ_ams / 3
  frecciaMax: 0.5,            // mm alla puleggia: oltre, la cinghia sbatte
  durata: 10000,              // ore richieste
  fattoreCinghia: 1.5,          // la cinghia trapezoidale tira sull'albero f volte la forza utile
  E: 206000, Gt: 80000,       // N/mm²
  lunghezza: 0.80, passo: 0.05, distanzaMin: 0.10, appoggiMin: 0.20,
  // Acciai: R_m rottura, ReL snervamento, limite = tensione che regge all'infinito nel pezzo reale (cave, spigoli)
  acciai: [
    { id: 's', nome: 'S235',    Rm: 360, ReL: 235, limite: 90,  euro: 4 },
    { id: 'c', nome: 'C40',     Rm: 650, ReL: 400, limite: 162, euro: 7 },
    { id: 'm', nome: '42CrMo4', Rm: 900, ReL: 650, limite: 225, euro: 13 }
  ],
  diametri: [20, 25, 30, 35, 40, 45, 50, 55, 60], cavo: 0.6, costoCavo: 15,      // cavo: d interno = 0,6 · d
  costoSupporto: { 20: 9, 25: 11, 30: 13, 35: 17, 40: 21, 45: 26, 50: 32, 55: 39, 60: 47 },
  pulegge: [{ D: 200, massa: 4.5, costo: 30 }, { D: 250, massa: 6.4, costo: 40 }, { D: 315, massa: 9.5, costo: 56 }, { D: 400, massa: 15, costo: 84 }],
  costoInMezzo: 35,           // puleggia fra i supporti: per cambiare la cinghia si smonta tutto
  montaggiMax: 4, riparazione: { spezzato: 160, storto: 120, vibra: 50 }
};
export const CLIENTI = [
  { t: 'Il ventilatore della cabina di verniciatura ha spezzato l’albero due volte.' },
  { t: 'La cippatrice del Comune è ferma: albero spezzato, di nuovo.' },
  { t: 'La pompa del cantiere rompe un albero ogni mese.' },
  { t: 'Il compressore si è fermato di colpo: l’albero è in due pezzi.' }
];
export const SCOPO = {
  breve: 'Scopo: dimensionare un albero che si piega e si torce insieme.',
  saprai: ['ricavare il momento torcente da potenza e giri;', 'trovare la sezione più sollecitata di un albero;', 'unire flessione e torsione nel momento ideale M_fid;', 'scegliere diametro, acciaio e posizione dei supporti con il giusto margine a fatica.'],
  argomenti: 'Sollecitazioni composte (flesso-torsione), assi e alberi, fatica.',
  prima: 'Flessione, torsione, reazioni di una trave su due appoggi. Per il calcolo libero anche seno e coseno.'
};
export const TESTI = {
  obiettivo: 'Scopri dove cede e costruisci un albero che duri 10 000 ore.',
  adesso: {
    segna: 'Trascina il cursore arancione dove, secondo te, l’albero si spezzerà.',
    prevedi: 'Premi «Avvia e guarda»: vedrai se hai ragione.',
    rompi: 'Guarda: il freno mette la macchina sotto carico.',
    indaga: 'Osserva la frattura, poi premi «Ricostruisci l’albero».',
    targa: 'Che potenza arriva? Premi «Targhetta motore».', giri: 'Premi «Contagiri» per leggere la velocità dell’albero.',
    angolo: 'Premi «Goniometro»: la cinghia tira inclinata.', volano: 'Premi «Bilancia» per pesare la puleggia-volano.',
    misura: 'Con il metro tocca i punti ', vaiMisura: 'Ti manca una misura. Apri Misura: ', vaiCalcola: 'Apri Calcola: tocca al conto «{n}».',
    formula: 'Scegli la formula giusta.', dato: 'Tocca nel taccuino il dato che corrisponde a ', conto: 'Fai il conto con la calcolatrice, scrivi il risultato e scegli l’unità.', avanti: 'Conto giusto. Premi «Prossimo conto».',
    vaiMonta: 'Apri Scegli e prepara il nuovo albero.', cambia: 'L’albero vecchio si rompe. Cambia qualcosa: diametro, supporti, puleggia o acciaio.',
    occupato: 'Un supporto è troppo vicino o in un punto occupato: spostalo.', diametro: 'Scegli un diametro di almeno {n} mm.',
    troppo: 'Servirebbero {n} mm: troppo. Scegli un acciaio migliore, una puleggia più grande o avvicina il supporto.',
    rigido: 'Dal manuale: freccia {n} mm, troppa. Serve un albero più rigido: diametro maggiore o sbalzo minore.',
    vaiCollauda: 'L’albero è pronto. Apri Collauda.', scommetti: 'Prima di provare, scegli che cosa succederà.',
    avvia: 'Premi «Avvia il motore».', freno: 'Gira il volantino del freno fino al 100% del carico.', sensore: 'Trascina il sensore lungo l’albero: dove lo sforzo è massimo?', durata: 'Tieni premuto «Prova di durata»: le ore scorrono veloci.',
    libMisura: 'Raccogli le misure che ti servono, poi apri Calcola.', libCalcola: 'Completa i conti. Se cambi l’albero, alcuni vanno rifatti.', libMonta: 'Monta l’albero secondo i tuoi conti, poi apri Collauda.'
  },
  esiti: {
    ok: { t: 'Lavoro fatto', d: '10 000 ore senza cedere, con i margini richiesti.' },
    margine: { t: 'Regge, ma il capofficina non firma', d: 'Lo sforzo supera quello ammesso: una cava più profonda o un colpo e si rompe.' },
    spezzato: { t: 'L’albero si spezza', d: 'Rottura per fatica: a ogni giro la stessa fibra è tirata e poi schiacciata, finché si apre una cricca.' },
    storto: { t: 'L’albero resta storto', d: 'Lo sforzo ha superato lo snervamento: la deformazione è permanente.' },
    vibra: { t: 'La cinghia salta', d: 'L’albero resiste ma si inflette troppo. Un acciaio più forte non lo rende più rigido.' }
  },
  rimedi: {
    spezzato: 'Puoi aumentare il diametro, avvicinare il supporto alla puleggia, scegliere una puleggia più grande o un acciaio migliore.',
    storto: 'Lo sforzo è molto alto: serve un diametro maggiore o un braccio più corto.',
    vibra: 'Serve rigidezza: diametro maggiore o supporto più vicino alla puleggia. L’acciaio non cambia nulla.',
    margine: 'Guarda la riga rossa: quel margine va aumentato.'
  },
  aiuti: {
    dove: ['Guarda dove il braccio della forza è più lungo.', 'Fai scorrere il sensore e segui il numero.', 'Principio: con la puleggia a sbalzo il momento flettente è massimo sul supporto vicino.'],
    forte: ['La cinghia tira più forte se la puleggia è piccola.', 'Confronta sforzo misurato e sforzo ammesso.', 'Principio: M_fid = √(M_f² + 0,75·M_t²), poi d = ∛(32·M_fid / (π·σ_amf)).'],
    rigido: ['Leggi la freccia sul comparatore.', 'Cambia una cosa sola e rileggi.', 'Principio: la freccia dipende da d⁴ e dal braccio, non dalla resistenza dell’acciaio.']
  }
};
export const SCHEDE = [
  { t: 'Momento torcente', d: 'È la coppia che l’albero trasmette. A parità di potenza, se gira piano è più grande.', f: 'M_t = 60 · P / (2π · n)     [P in W]' },
  { t: 'Tiro della cinghia', d: 'La forza utile è 2·M_t/D. La cinghia però è tesa anche sull’altro ramo: sull’albero tira circa 1,5 volte tanto.', f: 'Q = f · 2 · M_t / D' },
  { t: 'Momento ideale', d: 'Flessione e torsione lavorano insieme. M_fid è la sola flessione che affaticherebbe l’albero allo stesso modo.', f: 'M_fid = √(M_f² + 0,75 · M_t²)' },
  { t: 'Flessione rotante', d: 'Il carico è fermo ma l’albero gira: ogni fibra passa da tesa a compressa a ogni giro. Per questo la tensione ammissibile è un terzo.', f: 'σ_amf = σ_ams / 3 = R_m / (3 · G_r)' },
  { t: 'Freccia', d: 'È quanto si inflette l’albero alla puleggia. Il valore viene dalle formule del manuale. Tutti gli acciai hanno lo stesso modulo E.', f: 'f ≤ 0,5 mm' },
  { t: 'Che cosa abbiamo semplificato', d: 'Trascuriamo il peso dell’albero, il taglio e, nel calcolo guidato, il peso della puleggia. Cave e spigoli sono compresi in un limite di fatica ridotto. La prova di durata usa una curva di fatica semplificata.', f: '' }
];
