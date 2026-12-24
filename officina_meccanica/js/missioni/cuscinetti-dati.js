// DATI E TESTI DELLA MISSIONE «IL CUSCINETTO CHE CANTA». Si può correggere senza toccare il resto.
export const DATI = {
  ore: 10000, fattoreCinghia: 1.5, X: 0.56,
  // Valori tipici di catalogo dei radiali rigidi a sfere: foro d e diametro D in mm, larghezza B, carichi in kN, massa in kg
  serie: { 60: 'leggera', 62: 'media', 63: 'pesante' },
  catalogo: {
    6004: { d: 20, D: 42, B: 12, C: 9.95, C0: 5.0, m: .069, eur: 5 },  6204: { d: 20, D: 47, B: 14, C: 13.5, C0: 6.55, m: .11, eur: 6 },  6304: { d: 20, D: 52, B: 15, C: 16.8, C0: 7.8, m: .14, eur: 9 },
    6005: { d: 25, D: 47, B: 12, C: 11.9, C0: 6.55, m: .078, eur: 6 }, 6205: { d: 25, D: 52, B: 15, C: 14.8, C0: 7.8, m: .13, eur: 7 },   6305: { d: 25, D: 62, B: 17, C: 23.4, C0: 11.6, m: .23, eur: 12 },
    6006: { d: 30, D: 55, B: 13, C: 13.8, C0: 8.3, m: .12, eur: 8 },   6206: { d: 30, D: 62, B: 16, C: 20.3, C0: 11.2, m: .20, eur: 10 }, 6306: { d: 30, D: 72, B: 19, C: 29.6, C0: 16, m: .35, eur: 17 },
    6007: { d: 35, D: 62, B: 14, C: 16.8, C0: 10.2, m: .15, eur: 10 }, 6207: { d: 35, D: 72, B: 17, C: 27, C0: 15.3, m: .29, eur: 13 },   6307: { d: 35, D: 80, B: 21, C: 35.1, C0: 19, m: .46, eur: 22 },
    6008: { d: 40, D: 68, B: 15, C: 17.8, C0: 11, m: .19, eur: 12 },   6208: { d: 40, D: 80, B: 18, C: 32.5, C0: 19, m: .37, eur: 16 },   6308: { d: 40, D: 90, B: 23, C: 42.3, C0: 24, m: .64, eur: 28 },
    6009: { d: 45, D: 75, B: 16, C: 22.1, C0: 14.6, m: .24, eur: 15 }, 6209: { d: 45, D: 85, B: 19, C: 35.1, C0: 21.6, m: .42, eur: 19 }, 6309: { d: 45, D: 100, B: 25, C: 55.3, C0: 31.5, m: .84, eur: 36 }
  },
  // f0·Fa/C0, e, Y (gioco normale)
  fattori: [[.172, .19, 2.30], [.345, .22, 1.99], [.689, .26, 1.71], [1.03, .28, 1.55], [1.38, .30, 1.45], [2.07, .34, 1.31], [3.45, .38, 1.15], [5.17, .42, 1.04], [6.89, .44, 1.00]],
  // Quanto dura rispetto al calcolo: dipende da ambiente e protezione
  protezioni: [{ id: '', nome: 'Aperto', eur: 0 }, { id: '2Z', nome: '2Z, schermi', eur: 1.5 }, { id: '2RS', nome: '2RS, tenute', eur: 3 }],
  ambienti: { pulito: { nome: 'locale pulito e asciutto', '': 1, '2Z': 1, '2RS': 1 }, polvere: { nome: 'molta polvere', '': .08, '2Z': .35, '2RS': 1 }, acqua: { nome: 'spruzzi d’acqua', '': .05, '2Z': .15, '2RS': 1 } },
  montaggioSbagliato: .06, montaggiMax: 4, riparazione: { fatica: 120, sporco: 120, montaggio: 90 }
};
export const CLIENTI = [
  { t: 'Il ventilatore del forno fischia e scalda.' }, { t: 'L’aspiratore della segheria fa un rumore ritmico.' }, { t: 'La pompa del lavaggio vibra da una settimana.' }, { t: 'Il mescolatore gratta e il supporto scotta.' }
];
export const SCOPO = {
  breve: 'Scopo: scegliere e montare i cuscinetti di un albero perché durino.',
  saprai: ['trovare le reazioni sui due supporti;', 'leggere una sigla come 6206-2RS;', 'calcolare carico equivalente, durata L₁₀ e coefficiente C richiesto;', 'decidere quale cuscinetto vincolare e come montarlo senza rovinarlo.'],
  argomenti: 'Cuscinetti volventi, reazioni vincolari, durata a fatica, montaggio.', prima: 'Equilibrio di una trave su due appoggi, potenze e radice cubica.'
};
export const TESTI = {
  obiettivo: 'Trova il cuscinetto rovinato e scegli una coppia che duri 10.000 ore.',
  adesso: {
    ascolta: 'Trascina lo stetoscopio lungo la macchina: dove il rumore è più forte?', accusa: 'Hai trovato il punto? Tocca il supporto rovinato.', smonta: 'Guarda la pista rovinata, poi premi «Scegli i nuovi».',
    calibro: 'Premi «Calibro»: quanto misura l’albero?', giri: 'Premi «Contagiri»: a che velocità gira?', tiro: 'Premi «Tensiometro»: con che forza tira la cinghia?', targa: 'Premi «Targhetta motore» per leggere la potenza.', spinta: 'Premi «Cella di spinta»: la ventola spinge anche lungo l’asse.', ambiente: 'Premi «Guarda attorno»: polvere o acqua?',
    misura: 'Con il metro tocca i punti ', vaiMisura: 'Apri Misura: ', vaiCalcola: 'Apri Calcola: tocca al conto «{n}».', formula: 'Scegli la formula giusta.', dato: 'Tocca nel taccuino il dato che corrisponde a ', conto: 'Fai il conto con la calcolatrice, scrivi il risultato e scegli l’unità.', avanti: 'Conto giusto. Premi «Prossimo conto».',
    vaiMonta: 'Apri Scegli e prendi i cuscinetti dal magazzino.', foro: 'Il foro non è quello dell’albero: cambia le ultime due cifre della sigla.', cambia: 'Quelli vecchi non bastano. Cambia serie, protezione o vincolo.', serieA: 'Supporto A: serve C di almeno {n} kN. Cambia serie.', serieB: 'Supporto B: serve C di almeno {n} kN. Cambia serie.', tenute: 'Qui c’è {n}: scegli una protezione adatta.', nessuno: 'Nessuna serie basta per il supporto {n}. Prova a vincolare l’altro cuscinetto.',
    vaiCollauda: 'I cuscinetti sono scelti. Apri Collauda.', scommetti: 'Prima di montare, scegli che cosa succederà.', boccola: 'Su quale anello appoggi la boccola della pressa?', premi: 'Tieni premuto «Premi» finché il cuscinetto arriva allo spallamento.', durata: 'Tieni premuto «Prova di durata»: le ore scorrono veloci.',
    libMisura: 'Raccogli le misure che ti servono, poi apri Calcola.', libCalcola: 'Completa i conti. Se sposti il vincolo, alcuni vanno rifatti.', libMonta: 'Scegli i cuscinetti secondo i tuoi conti, poi apri Collauda.'
  },
  esiti: {
    ok: { t: 'Lavoro fatto', d: '10.000 ore: silenzioso, fresco e senza gioco.' },
    fatica: { t: 'Cede per fatica', d: 'A ogni giro le sfere premono sulla pista. Con troppo carico si stacca il metallo molto prima del previsto.' },
    sporco: { t: 'Rovinato dallo sporco', d: 'Il carico andava bene, ma sporco e acqua sono entrati fra le sfere e hanno consumato la pista.' },
    montaggio: { t: 'Rovinato alla pressa', d: 'La forza di montaggio è passata attraverso le sfere: le impronte sulla pista fanno un rumore ritmico.' }
  },
  rimedi: { fatica: 'Puoi scegliere una serie più robusta o vincolare l’altro cuscinetto.', sporco: 'Serve una protezione migliore. Una serie più grande non basta.', montaggio: 'La boccola deve spingere solo sull’anello che va forzato sull’albero.' },
  aiuti: {
    ascolta: ['Il rumore cresce avvicinandoti al guasto.', 'Confronta i due supporti: guarda il numero.', 'Principio: il cuscinetto più vicino al carico di solito lavora di più.'],
    carico: ['I due supporti non portano lo stesso carico.', 'La forza lungo l’asse va tutta su un solo cuscinetto: quello vincolato.', 'Principio: C = P · ∛L₁₀. Se P raddoppia, la durata diventa 8 volte più piccola.'],
    montaggio: ['Quale anello deve entrare a forza?', 'Segui con il dito la strada della forza: passa dalle sfere?', 'Principio: la forza della pressa non deve mai attraversare i corpi volventi.']
  }
};
export const SCHEDE = [
  { t: 'Leggere la sigla', d: '6206-2RS: 6 radiale rigido a sfere, 2 serie media, 06 foro (06 × 5 = 30 mm), 2RS due tenute in gomma. Da 04 in su il foro è codice × 5.', f: '' },
  { t: 'Reazioni sui supporti', d: 'Il supporto vicino al carico ne porta di più. Con il carico a sbalzo può portare più del carico stesso.', f: 'R_A = Q · PB / AB     R_B = Q · PA / AB' },
  { t: 'Carico equivalente', d: 'Unisce forza radiale e assiale. Se quella assiale è piccola, non conta.', f: 'F_a/F_r ≤ e → P = F_r     altrimenti P = 0,56·F_r + Y·F_a' },
  { t: 'Durata', d: 'L₁₀ sono i milioni di giri che almeno il 90% dei cuscinetti raggiunge.', f: 'L₁₀ = (C/P)³     L₁₀ = 60 · n · ore / 10⁶' },
  { t: 'Vincolato e libero', d: 'Uno solo tiene l’albero lungo l’asse e prende la spinta. L’altro può scorrere, così l’albero si dilata senza sforzare.', f: '' },
  { t: 'Che cosa abbiamo semplificato', d: 'e e Y sono fissi per ogni incarico, invece di cambiare con il cuscinetto. Ogni cuscinetto dura esattamente L₁₀ ore: in realtà è una durata statistica. L’effetto di polvere, acqua e montaggio sbagliato è un fattore approssimato.', f: '' }
];
