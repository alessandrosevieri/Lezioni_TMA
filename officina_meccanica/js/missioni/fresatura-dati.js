// DATI E TESTI DELLA MISSIONE «LA FRESA CHE SI ROVINA». Si può correggere senza toccare il resto.
export const DATI = {
  pezzi: 60, montaggiMax: 4, eta: .8, corsaVuoto: 1.0, carta: .10, tolleranza: .12,          // rendimento, foglietto e tolleranza sulla profondità, mm
  az: [.04, .10], sigma: { C40: 2200, ghisa: 1300, alluminio: 700 },                          // avanzamento per dente ammesso mm; pressione di taglio N/mm²
  // velocità di taglio massima m/min
  utensili: { HSS: { nome: 'Acciaio rapido', vt: { C40: 28, ghisa: 22, alluminio: 120 }, eur: 34 }, HM: { nome: 'Metallo duro', vt: { C40: 140, ghisa: 100, alluminio: 500 }, eur: 92 } },
  denti: { 40: 6, 50: 6, 63: 8, 80: 8, 100: 10 }, giri: [45, 63, 90, 125, 180, 250, 355, 500, 710, 1000, 1400, 2000], tavole: [16, 25, 40, 63, 100, 160, 250, 400, 630, 1000, 1600], passate: [.5, 1, 1.5, 2, 3, 4, 5],
  riparazione: { bruciata: 110, scheggiata: 140, striscia: 70, ferma: 60, lento: 20, quota: 50 }
};
export const MATERIALI = { C40: 'acciaio C40', ghisa: 'ghisa grigia', alluminio: 'alluminio' };
export const PEZZI = ['le basi dei supporti', 'le staffe del riduttore', 'i coperchi della pompa', 'le slitte della pressa'];
export const SCOPO = { breve: 'Scopo: scegliere fresa, giri e avanzamento, e azzerarla sul pezzo.', saprai: ['calcolare i giri dalla velocità di taglio;', 'calcolare l’avanzamento della tavola dai denti della fresa;', 'controllare la potenza della fresatrice;', 'azzerare la fresa con un foglietto di carta;', 'riconoscere dal tagliente che cosa non andava.'], argomenti: 'Fresatura, parametri di taglio, usura degli utensili.', prima: 'Velocità periferica, potenza, letture sul nonio.' };
export const TESTI = {
  obiettivo: 'Scopri perché la fresa si rovina, poi regola la macchina per 60 pezzi.', domanda: 'La fresa farà 60 pezzi buoni?', pulsante: 'Fresa i pezzi', finisciProva: 'Finisci la serie di pezzi.',
  adesso: {
    fresa: 'Tieni premuto «Fresa» e guarda i denti e i trucioli.', accusa: 'Guarda il tagliente: che cosa l’ha rovinato?', smonta: 'Leggi che cosa non va, poi premi «Regola la macchina».',
    str: { disegno: 'Premi «Disegno del pezzo»: quanto va tolto?', materiale: 'Premi «Sigla del materiale».', targa: 'Premi «Targhetta della fresatrice»: quanta potenza ha?', tabella: 'Premi «Tabella di taglio».' },
    scommetti: 'Prima di provare, scegli che cosa succederà.', sali: 'Alza la mensola finché la fresa pizzica il foglietto.', piano: 'Quasi: ora vai piano.', scendi: 'Hai schiacciato: abbassa un poco la mensola.', azzera: 'Il foglietto si ferma. Premi «Azzera il nonio».', passata: 'Alza la mensola fino alla profondità di passata.', avvia: 'La passata è regolata. Avvia la serie.', durata: 'Tieni premuto «Fresa i pezzi»: i pezzi scorrono veloci.', vaiCollauda: 'I parametri sono scelti. Apri Collauda.'
  },
  esiti: {
    ok: { t: 'Serie promossa', d: '60 pezzi in quota e la fresa taglia ancora.' }, bruciata: { t: 'I taglienti si sono bruciati', d: 'Velocità di taglio troppo alta: il calore ha addolcito il filo.' }, scheggiata: { t: 'I denti si sono scheggiati', d: 'Ogni dente prendeva un truciolo troppo spesso.' }, striscia: { t: 'La fresa striscia', d: 'Truciolo troppo sottile: il dente sfrega, scalda e si consuma senza tagliare.' },
    ferma: { t: 'La fresatrice si è fermata', d: 'Il taglio chiedeva più potenza di quella che c’è.' }, lento: { t: 'La consegna è in ritardo', d: 'I pezzi sono buoni, ma ogni pezzo richiede troppo tempo.' }, quota: { t: 'I pezzi sono fuori quota', d: 'L’azzeramento o la profondità erano sbagliati: tutta la serie è uguale, e tutta da scartare.' }
  },
  rimedi: { bruciata: 'Riduci i giri, oppure usa il metallo duro.', scheggiata: 'Riduci l’avanzamento della tavola, oppure aumenta i giri.', striscia: 'Aumenta l’avanzamento della tavola.', ferma: 'Riduci la profondità di passata.', lento: 'Fai meno passate, oppure sali con giri e avanzamento insieme.', quota: 'Azzera quando il foglietto si ferma, poi alza della profondità giusta.' },
  aiuti: { inizio: ['Guarda il filo dei denti.', 'Blu e arrotondato: troppo calore. Con pezzi mancanti: truciolo troppo spesso.', 'Principio: i giri fanno calore, l’avanzamento fa forza.'], scelta: ['Una fresa più grande vuole meno giri.', 'Se cambi i giri devi cambiare anche l’avanzamento.', 'Principio: F = a_z · z · n.'], montaggio: ['Il foglietto si muove libero finché la fresa non lo tocca.', 'Quando si ferma, azzera subito.', 'Principio: lo zero è il pezzo, non la macchina.'] }
};
export const SCHEDE = [
  { t: 'Velocità di taglio', d: 'È la velocità con cui il dente corre sul pezzo. Dipende da materiale e fresa.', f: 'n = 1000 · V_t / (π · D)' }, { t: 'Avanzamento', d: 'Ogni dente prende una fetta. In sgrossatura fra 0,06 e 0,10 mm. Sotto 0,04 il dente striscia.', f: 'F = a_z · z · n' }, { t: 'Potenza', d: 'Cresce con il volume di truciolo. σ_s dipende dal materiale.', f: 'P = σ_s · a · b · F / (60 000 000 · η)' },
  { t: 'Passate e tempo', d: 'Il sovrametallo si toglie in più passate uguali.', f: 'i = s / a     t = i · L / F' }, { t: 'Usura', d: 'Filo blu e arrotondato: velocità troppo alta. Scheggiature: avanzamento troppo alto o urti. Filo lucido: il dente sfregava.', f: '' }, { t: 'Azzeramento', d: 'A fresa ferma si alza la mensola finché un foglietto da 0,1 mm resta pizzicato. Lì si azzera il nonio.', f: '' },
  { t: 'Sicurezza', d: 'Si azzera a mandrino fermo. Durante il taglio: riparo chiuso, occhiali, niente guanti. I trucioli si tolgono con il gancio, mai con le mani.', f: '' }, { t: 'Che cosa abbiamo semplificato', d: 'Le velocità e σ_s sono valori tipici, da confrontare con il manuale. Il refrigerante non è considerato. La lunghezza d’ingresso della fresa è trascurata. Il numero di pezzi prima dell’usura è approssimato. Nella scena la distanza del foglietto è ingrandita.', f: '' }
];
