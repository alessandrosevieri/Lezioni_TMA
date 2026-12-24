// DATI E TESTI DELLA MISSIONE «LA CINGHIA CHE FISCHIA». Si può correggere senza toccare il resto.
export const DATI = {
  ore: 5000, tolleranzaGiri: .04, scorrimento: .01, rigidezza: 55000, massaMetro: .074, montaggiMax: 4, corsa: 50,
  sezione: 'SPZ', passoGole: 12, freccia: 1.5,                      // freccia: mm ogni 100 mm di tratto libero
  pulegge: [63, 71, 80, 90, 100, 112, 125, 140, 160, 180, 200, 224, 250, 280, 315], motrici: [63, 71, 80, 90, 100, 112, 125, 140, 160],
  lunghezze: [800, 900, 1000, 1120, 1250, 1400, 1600, 1800], numeri: [1, 2, 3, 4, 5],
  // Valori tipici di catalogo per una cinghia SPZ: kW trasmessi con avvolgimento 180° e lunghezza 1600 mm
  Pb: {
    960: { 63: .68, 71: .90, 80: 1.16, 90: 1.44, 100: 1.70, 112: 2.02, 125: 2.35, 140: 2.73, 160: 3.23 },
    1450: { 63: .93, 71: 1.25, 80: 1.62, 90: 2.02, 100: 2.40, 112: 2.86, 125: 3.35, 140: 3.90, 160: 4.60 },
    2900: { 63: 1.45, 71: 2.03, 80: 2.70, 90: 3.42, 100: 4.05, 112: 4.80, 125: 5.55, 140: 6.35, 160: 7.25 }
  },
  Pd: { 960: .15, 1450: .22, 2900: .45 },                           // kW in più quando il rapporto supera 1,2 circa
  Cg: [[90, .68], [100, .73], [110, .78], [120, .82], [130, .86], [140, .89], [150, .92], [160, .95], [170, .98], [180, 1]],
  CL: { 800: .86, 900: .88, 1000: .90, 1120: .93, 1250: .94, 1400: .96, 1600: 1, 1800: 1.01 },
  // Fattore di servizio con motore elettrico: fino a 10 ore, da 10 a 16, oltre 16 ore al giorno
  Fs: { leggero: { nome: 'Leggero: ventilatori, pompe', v: [1.0, 1.1, 1.2] }, medio: { nome: 'Medio: nastri, seghe', v: [1.1, 1.2, 1.3] }, pesante: { nome: 'Pesante: compressori a pistoni', v: [1.2, 1.3, 1.4] }, urti: { nome: 'Con urti: frantoi, mulini', v: [1.3, 1.4, 1.5] } },
  turni: ['fino a 10 h', '10–16 h', 'oltre 16 h'],
  riparazione: { slitta: 60, sovraccarico: 90, tesa: 140, strappata: 90, giri: 40 }
};
export const MACCHINE = [
  { id: 'ventilatore', nome: 'ventilatore', classe: 'leggero', t: 'Il ventilatore dell’essiccatoio' }, { id: 'nastro', nome: 'sega a nastro', classe: 'medio', t: 'La sega a nastro' },
  { id: 'compressore', nome: 'compressore', classe: 'pesante', t: 'Il compressore dell’officina' }, { id: 'frantoio', nome: 'frantoio', classe: 'urti', t: 'Il frantoio della cava' }
];
export const SCOPO = {
  breve: 'Scopo: scegliere, montare e tendere una trasmissione a cinghie trapezoidali.',
  saprai: ['calcolare rapporto, lunghezza della cinghia, interasse e angolo di avvolgimento;', 'trovare quante cinghie servono con il fattore di servizio;', 'montare le cinghie senza rovinarle;', 'tenderle con la regola della freccia.'],
  argomenti: 'Trasmissioni flessibili, cinghie trapezoidali, tensionamento.', prima: 'Potenza, giri al minuto, rapporto fra due diametri.'
};
export const TESTI = {
  obiettivo: 'Trova il difetto, rifai la trasmissione e falla durare 5.000 ore.',
  adesso: {
    ferma: 'Ascolta, poi premi il fungo rosso: prima di toccare la cinghia la macchina va fermata.', premi: 'Trascina il dito verso il basso sulla cinghia: quanto cede?', accusa: 'La regola è 1,5 mm ogni 100 mm di tratto. Che difetto ha?', smonta: 'Guarda la cinghia vecchia, poi premi «Rifai la trasmissione».',
    targa: 'Premi «Targhetta motore»: potenza e giri.', macchina: 'Premi «Targhetta macchina»: a che velocità deve girare?', slitta: 'Premi «Metro sulla slitta»: quanto distano i due alberi?', servizio: 'Premi «Tabella F_s» e scegli la casella giusta.', libero: 'Premi «Tratto libero» per misurarlo.', catalogo: 'Premi «Catalogo» per leggere i valori della cinghia.',
    vaiMisura: 'Apri Misura: ', vaiCalcola: 'Apri Calcola: tocca al conto «{n}».', formula: 'Scegli la formula giusta.', dato: 'Tocca nel taccuino il dato che corrisponde a ', conto: 'Fai il conto con la calcolatrice, scrivi il risultato e scegli l’unità.', avanti: 'Conto giusto. Premi «Prossimo conto».',
    vaiMonta: 'Apri Scegli: ', piccola: 'prendi la puleggia del motore. Più grande: meno cinghie, ma più ingombro.', grande: 'prendi la puleggia della macchina più vicina a {n} mm.', lunga: 'prendi la cinghia più vicina a {n} mm.', quante: 'servono {n} cinghie: arrotonda sempre in su.', giri: 'Con queste pulegge la macchina gira a {n} giri/min. Ne servono {m}: cambia diametri.', corta: 'Con questa lunghezza la slitta non ci arriva. Cambia cinghia.', cambia: 'Le cinghie vecchie erano poche. Cambia numero o pulegge.',
    vaiCollauda: 'La trasmissione è scelta. Apri Collauda.', scommetti: 'Prima di montare, scegli che cosa succederà.', avvicina: 'Avvicina il motore alla macchina: le cinghie devono entrare senza sforzo.', infila: 'Ora entrano. Premi «Infila le cinghie».', allontana: 'Allontana il motore finché la cinghia si tende.', prova: 'Ora il motore sta fermo. Trascina «Spingi» verso il basso fino a {n} mm e leggi la forza.', avvia: 'La forza è nel campo del catalogo. Avvia la macchina.', durata: 'Tieni premuto «Prova sotto carico»: le ore scorrono veloci.',
    libMisura: 'Raccogli i dati che ti servono, poi apri Calcola.', libCalcola: 'Completa i conti. Se cambi pulegge o cinghia, alcuni vanno rifatti.', libMonta: 'Scegli la trasmissione secondo i tuoi conti, poi apri Collauda.'
  },
  esiti: {
    ok: { t: 'Lavoro fatto', d: '5.000 ore senza fischi, alla velocità giusta.' },
    slitta: { t: 'La cinghia slitta', d: 'Era poco tesa: i fianchi non premono abbastanza sulla gola. Slittando fischia, scalda e si vetrifica.' },
    sovraccarico: { t: 'Le cinghie si strappano', d: 'Ogni cinghia portava più potenza di quella ammessa dal catalogo: le corde interne si sono rotte per fatica.' },
    tesa: { t: 'Cuscinetti rovinati', d: 'Cinghia troppo tesa: i due rami tirano gli alberi e i cuscinetti lavorano oltre il loro carico.' },
    strappata: { t: 'Corde rotte dal cacciavite', d: 'Forzata sul bordo della puleggia, la cinghia ha rotto le corde interne. Da fuori non si vedeva.' },
    giri: { t: 'Velocità sbagliata', d: 'La trasmissione regge, ma la macchina non gira alla velocità richiesta.' }
  },
  rimedi: { slitta: 'Allontana il motore finché la forza alla freccia giusta rientra nel campo.', sovraccarico: 'Non toccare la tensione: servono più cinghie, oppure una puleggia del motore più grande.', tesa: 'Avvicina un poco il motore: la forza alla freccia giusta era troppo alta.', strappata: 'Avvicina il motore prima di infilare le cinghie: devono entrare a mano.', giri: 'Controlla il rapporto i = D/d.' },
  aiuti: {
    ascolta: ['Un fischio e un cuscinetto che scotta hanno cause opposte.', 'Confronta la freccia con la regola: 1,5 mm ogni 100 mm.', 'Principio: poca tensione fa slittare, troppa carica i cuscinetti.'],
    scelta: ['Il rapporto fra i diametri decide i giri della macchina.', 'Se una cinghia porta poca potenza, quante ne servono per portarla tutta?', 'Principio: una puleggia più grande fa correre di più la cinghia, che trasmette più potenza.'],
    tensione: ['La forza va letta quando la freccia è quella giusta, non prima.', 'Se allontani il motore di 1 mm, la forza cambia molto.', 'Principio: nella gola la cinghia si incunea. Premono i fianchi, non il fondo.']
  }
};
export const SCHEDE = [
  { t: 'Rapporto e velocità', d: 'La cinghia ha la stessa velocità su tutte e due le pulegge: la piccola gira più in fretta.', f: 'i = n₁/n₂ = D/d     v = π·d·n/60 000' },
  { t: 'Lunghezza e interasse', d: 'Si calcola L con l’interasse di partenza, si prende la lunghezza di catalogo L_u e si corregge l’interasse.', f: 'L = 2·I + 1,57·(D+d) + (D−d)²/(4·I)     I_e = I + (L_u−L)/2' },
  { t: 'Avvolgimento', d: 'Sulla puleggia piccola la cinghia abbraccia un angolo minore: lì slitta prima.', f: 'α = 180° − 57·(D−d)/I_e' },
  { t: 'Quante cinghie', d: 'La potenza si aumenta con il fattore di servizio e si divide per quella che porta una cinghia.', f: 'P_c = P·F_s     P_a = (P_b+P_d)·C_γ·C_L     Q = P_c/P_a, arrotondato in su' },
  { t: 'Tensione', d: 'Si spinge la cinghia a metà del tratto libero fino alla freccia di 1,5 mm ogni 100 mm. La forza deve stare nel campo del catalogo.', f: 'freccia = 1,5 · tratto / 100' },
  { t: 'Effetto cuneo', d: 'La cinghia non tocca il fondo della gola: lavora sui fianchi, che premono molto più forte.', f: '' },
  { t: 'Che cosa abbiamo semplificato', d: 'Una sola sezione, SPZ. Le portate sono valori tipici: per un lavoro vero si usa il catalogo del costruttore. Nella realtà la cinghia si assesta e va ritesa dopo la prima mezz’ora. Le ore di durata con carichi sbagliati sono approssimate.', f: '' }
];
