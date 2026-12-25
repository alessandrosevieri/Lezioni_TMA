// DATI E TESTI DELLA MISSIONE «IL CARICO CHE NON SALE». Si può correggere senza toccare il resto.
export const DATI = {
  sollevamenti: 2000, sicurezza: 5, montaggiMax: 4, g: 9.81, raggio: 40,                    // raggio del tamburo, mm
  // rendimento del paranco: 0,95 per ogni tiro
  tiri: { 1: .95, 2: .90, 3: .86, 4: .81, 5: .77, 6: .74 }, manovelle: [200, 250, 300, 350, 400],
  // fune d'acciaio: diametro mm → carico di rottura N (valori tipici, da confrontare con il catalogo)
  funi: { 3: 5000, 4: 9000, 5: 14000, 6: 20000, 8: 35000 },
  riparazione: { pesante: 20, fune: 150, corta: 30 }
};
export const CARICHI = ['un cambio', 'un motore', 'un tornio da banco', 'una pressa'];
export const SCOPO = { breve: 'Scopo: sollevare un carico pesante con la forza di una mano.', saprai: ['contare i tiri di fune che portano il carico;', 'calcolare il vantaggio di verricello e paranco;', 'scegliere una fune con grado di sicurezza 5;', 'capire perché quello che si risparmia in forza si paga in fune.'], argomenti: 'Macchine semplici: leva, carrucola, paranco, verricello. Funi metalliche.', prima: 'Peso, momento di una forza, lavoro.' };
export const TESTI = {
  obiettivo: 'Scopri perché non sale, poi monta un paranco che faccia 2.000 sollevamenti.', domanda: 'Il paranco nuovo farà 2.000 sollevamenti?', pulsante: 'Solleva e riabbassa', finisciProva: 'Finisci la prova dei sollevamenti.',
  adesso: {
    gira: 'Gira la manovella in senso orario, o tieni premuto «Gira», e guarda il carico.', accusa: 'Che cosa ha fermato il carico?', smonta: 'Leggi che cosa non va, poi premi «Rifai il paranco».',
    str: { bilancia: 'Premi «Targhetta del carico»: quanta massa solleva?', mano: 'Premi «Dinamometro sulla manovella»: quanta forza fai?', metro: 'Premi «Metro»: quanto deve salire?', tamburo: 'Premi «Tamburo del verricello»: raggio e fune che contiene.' },
    scommetti: 'Prima di provare, scegli che cosa succederà.', su: 'Porta il capo della fune sulla carrucola accesa, in alto.', giu: 'Ora porta la fune sotto la carrucola accesa, in basso.', fissa: 'Ultimo tiro: aggancia il capo della fune al gancio acceso.', avvia: 'La fune è passata. Prova a sollevare.', durata: 'Tieni premuto «Solleva e riabbassa»: i sollevamenti scorrono veloci.', vaiCollauda: 'Il paranco è scelto. Apri Collauda.'
  },
  esiti: { ok: { t: 'Paranco promosso', d: '2.000 sollevamenti, con la forza di una mano.' }, pesante: { t: 'Il carico non si stacca', d: 'La manovella è ferma: su ogni tiro di fune resta troppo peso.' }, fune: { t: 'La fune si è rotta', d: 'Ogni sollevamento piega i fili sulle carrucole. Con poco margine si spezzano uno alla volta.' }, corta: { t: 'Il tamburo è pieno', d: 'Più tiri, più fune da avvolgere: il tamburo si è riempito prima dell’arrivo.' } },
  rimedi: { pesante: 'Aumenta i tiri di fune, oppure allunga la manovella.', fune: 'Prendi una fune più grossa, oppure dividi il carico su più tiri.', corta: 'Riduci i tiri e allunga la manovella.' },
  aiuti: { inizio: ['Guarda se si ferma la manovella o se cede la fune.', 'Manovella ferma: manca forza. Fili spezzati: manca resistenza.', 'Principio: il carico si divide fra i tiri di fune.'], scelta: ['Conta solo i tratti di fune che reggono il carico.', 'La manovella è una leva: braccio lungo, più tiro.', 'Principio: T = Q / (n · η).'], montaggio: ['La fune passa in alto, poi in basso, poi di nuovo in alto.', 'Se i tiri sono pari il capo si fissa in alto, se sono dispari in basso.', 'Principio: ogni passaggio aggiunge un tiro.'] }
};
export const SCHEDE = [
  { t: 'Carrucola fissa', d: 'Cambia solo il verso della forza. Il tiro resta uguale al peso.', f: 'T = Q' }, { t: 'Carrucola mobile e paranco', d: 'Il carico è appeso a più tratti di fune: ognuno ne porta una parte. Gli attriti tolgono qualcosa.', f: 'T = Q / (n · η)' },
  { t: 'Verricello', d: 'La manovella è una leva. La mano ha il braccio b, la fune ha il raggio r del tamburo.', f: 'F · b = T · r' }, { t: 'La regola d’oro', d: 'Se la forza diventa quattro volte più piccola, la fune da tirare diventa quattro volte più lunga. Il lavoro non si risparmia.', f: 's = n · h' },
  { t: 'Fune metallica', d: 'È fatta di fili riuniti in trefoli. Per i sollevamenti qui si usa un grado di sicurezza 5.', f: 'C = 5 · T' }, { t: 'Che cosa abbiamo semplificato', d: 'Il rendimento è 0,95 per ogni tiro. Si trascurano il peso della fune e del bozzello. I carichi di rottura delle funi sono valori tipici. Il numero di sollevamenti prima della rottura è approssimato. Un paranco vero ha un freno e una targa: si usa solo entro la portata.', f: '' }
];
