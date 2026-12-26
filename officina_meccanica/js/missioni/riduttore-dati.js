// DATI E TESTI DELLA MISSIONE «IL CARICO CHE TORNA GIÙ». Si può correggere senza toccare il resto.
export const DATI = {
  salite: 3000, montaggiMax: 4, g: 9.81, tolleranza: .06, etaCoppia: .98,                    // rendimento di una coppia di ruote
  // assi: disposizione degli alberi; max: rapporto massimo per stadio
  tipi: { cilindrico: { nome: 'Ruote cilindriche', assi: 'paralleli', eur: 60, stadio: 8 }, epicicloidale: { nome: 'Epicicloidale', assi: 'in linea', eur: 105, stadio: 9 }, conico: { nome: 'Coniche e cilindriche', assi: 'ad angolo', eur: 95, stadio: 7 }, vite: { nome: 'Vite senza fine', assi: 'ad angolo', eur: 55, stadio: 100 } },
  rapporti: [8, 10, 12.5, 16, 20, 25, 31.5, 40, 50, 63], etaVite: { 8: .80, 10: .78, 12.5: .75, 16: .72, 20: .68, 25: .63, 31.5: .57, 40: .48, 50: .44, 63: .40 },
  motori: [.18, .25, .37, .55, .75, 1.1, 1.5, 2.2, 3, 4], olio: [.42, .62],                  // livello giusto dell'olio, frazione della spia
  riparazione: { cade: 180, debole: 90, giri: 30, secco: 160, schiuma: 70 }
};
export const CARICHI = ['la cassa degli stampi', 'il motore di scorta', 'il fascio di tubi', 'la vasca dei trucioli'];
export const SCOPO = { breve: 'Scopo: scegliere un riduttore che solleva il carico e non lo lascia cadere.', saprai: ['calcolare rapporto totale e rendimento totale;', 'trovare coppia e potenza che servono al motore;', 'scegliere fra ruote cilindriche, coniche, vite senza fine ed epicicloidale;', 'capire quando un riduttore è irreversibile;', 'riempire l’olio al livello giusto.'], argomenti: 'Rotismi, riduttori, vite senza fine, rendimento, lubrificazione.', prima: 'Momento, potenza, rapporto di trasmissione.' };
export const TESTI = {
  obiettivo: 'Scopri che cosa non va, poi monta un argano che faccia 3.000 salite.', domanda: 'L’argano nuovo farà 3.000 salite?', pulsante: 'Sali e scendi', finisciProva: 'Finisci la prova delle salite.',
  adesso: {
    sali: 'Tieni premuto «Sali» e guarda il carico.', lascia: 'Il carico è su: tocca di nuovo il pulsante per fermare.', accusa: 'Che cosa non va in questo argano?', smonta: 'Leggi che cosa non va, poi premi «Rifai l’argano».',
    str: { bilancia: 'Premi «Targhetta del carico»: quanto pesa?', tamburo: 'Premi «Calibro sul tamburo»: che raggio ha?', velocita: 'Premi «Scheda di lavoro»: a che velocità deve salire?', motore: 'Premi «Contagiri del motore»: quanto gira?' },
    scommetti: 'Prima di provare, scegli che cosa succederà.', olio: 'Tieni premuto «Versa olio» fino a metà della spia.', scarica: 'Troppo olio: apri il tappo e fanne uscire un poco.', avvia: 'L’olio è a livello. Avvia l’argano.', durata: 'Tieni premuto «Sali e scendi»: le salite scorrono veloci.', vaiCollauda: 'L’argano è scelto. Apri Collauda.'
  },
  esiti: {
    ok: { t: 'Argano promosso', d: '3.000 salite, e il carico resta dove lo lasci.' }, cade: { t: 'Il carico è caduto', d: 'Senza corrente il peso ha fatto girare il riduttore al contrario.' }, debole: { t: 'Il motore non ce la fa', d: 'La potenza che arriva al tamburo non basta: il resto si perde in attriti.' }, giri: { t: 'La velocità è sbagliata', d: 'Il carico sale, ma non alla velocità richiesta.' }, secco: { t: 'Il riduttore ha grippato', d: 'Olio troppo basso: i denti non pescavano e hanno lavorato a secco.' }, schiuma: { t: 'Il riduttore ha bollito', d: 'Olio troppo alto: le ruote lo sbattevano, ha fatto schiuma e si è scaldato.' }
  },
  rimedi: { cade: 'Monta il freno, oppure una vite senza fine con rendimento sotto 0,5.', debole: 'Prendi un motore più potente, oppure un riduttore che perde meno.', giri: 'Rifai il conto del rapporto.', secco: 'Porta l’olio a metà della spia.', schiuma: 'Porta l’olio a metà della spia.' },
  aiuti: { inizio: ['Guarda se il carico si ferma mentre sale o quando lasci.', 'Se scende da solo, il riduttore è reversibile e manca il freno.', 'Principio: se il rendimento è sotto 0,5 il carico non riesce a far girare la vite.'], scelta: ['Guarda come sono messi gli alberi: decide il tipo.', 'La vite tiene da sola solo con rapporti alti, ma spreca metà della potenza.', 'Principio: P motore = P utile / η.'], montaggio: ['L’olio va a metà della spia.', 'Poco: lavora a secco. Troppo: sbatte e scalda.', 'Principio: le ruote pescano e spruzzano.'] }
};
export const SCHEDE = [
  { t: 'Rapporto e coppia', d: 'Il riduttore toglie giri e aggiunge coppia.', f: 'i = n_m / n_u     M_u = M_m · i · η' }, { t: 'Più stadi', d: 'I rapporti si moltiplicano, e anche i rendimenti.', f: 'i = i₁ · i₂     η = η₁ · η₂' }, { t: 'Ruote cilindriche', d: 'Alberi paralleli. A denti diritti sono semplici ma rumorose. A denti elicoidali sono silenziose, ma spingono gli alberi di lato.', f: '' },
  { t: 'Ruote coniche', d: 'Per alberi che si incrociano ad angolo.', f: '' }, { t: 'Vite senza fine', d: 'Forti riduzioni in un solo stadio, ma rendimento basso. Sotto 0,5 è irreversibile: il carico non la fa girare.', f: '' }, { t: 'Epicicloidale', d: 'Solare, satelliti e corona. Compatto, con alberi in linea. Con la corona ferma:', f: 'i = 1 + z_corona / z_solare' },
  { t: 'Olio', d: 'Le ruote pescano nell’olio e lo spruzzano sui denti. Porta via anche il calore.', f: '' }, { t: 'Che cosa abbiamo semplificato', d: 'Ogni coppia di ruote rende 0,98. I rendimenti della vite sono valori tipici. Una vite irreversibile da ferma può comunque muoversi con le vibrazioni: su un argano vero il freno c’è sempre, ed è obbligatorio. I carichi sui denti non sono calcolati.', f: '' }
];
