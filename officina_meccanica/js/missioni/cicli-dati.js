// DATI E TESTI DELLA MISSIONE «IL CICLO CHE SI BLOCCA». Si può correggere senza toccare il resto.
export const DATI = {
  cicli: 2000, montaggiMax: 4, tolSensore: .06, vSbatte: .55,                                  // tolleranza del finecorsa (frazione della corsa), velocità oltre la quale batte m/s
  velocita: [.05, .08, .1, .15, .2, .3, .4, .5, .7, 1],
  tecniche: { diretto: { nome: 'Diretto', linee: 1, eur: 0, sotto: 'finecorsa sulla rete' }, cascata2: { nome: 'Cascata, 1 selettore', linee: 2, eur: 55, sotto: '2 linee di gruppo' }, cascata3: { nome: 'Cascata, 2 selettori', linee: 3, eur: 105, sotto: '3 linee di gruppo' }, plc: { nome: 'PLC', linee: 9, eur: 240, sotto: 'programma a passi' } },
  riparazione: { bloccato: 40, urto: 160, sbatte: 90, lento: 20, muto: 30 }
};
// ciclo: cilindro e verso, 1 = esce, 0 = rientra
export const CICLI = [
  { t: 'La piegatrice di staffe', d: 'A blocca il pezzo, B lo piega, B torna su, A lo libera.', nomi: { A: 'blocca', B: 'piega' }, s: ['A+', 'B+', 'B-', 'A-'] }, { t: 'Il manipolatore', d: 'A avanza, B scende, A torna, B risale.', nomi: { A: 'sposta', B: 'scende' }, s: ['A+', 'B+', 'A-', 'B-'] },
  { t: 'La foratrice', d: 'A blocca, B fora e risale, C espelle e torna, A riapre.', nomi: { A: 'blocca', B: 'fora', C: 'espelle' }, s: ['A+', 'B+', 'B-', 'C+', 'C-', 'A-'] }, { t: 'La timbratrice', d: 'A spinge il pezzo e torna, B timbra e risale.', nomi: { A: 'spinge', B: 'timbra' }, s: ['A+', 'A-', 'B+', 'B-'] },
  { t: 'La pressa con espulsore', d: 'A blocca, B pressa, C sfila il perno, A riapre, C e B tornano.', nomi: { A: 'blocca', B: 'pressa', C: 'sfila' }, s: ['A+', 'B+', 'C+', 'A-', 'C-', 'B-'] }
];
export const SCOPO = { breve: 'Scopo: far ripartire un ciclo automatico e insegnarglielo di nuovo.', saprai: ['leggere un ciclo scritto con A+, B−;', 'trovare un segnale bloccante;', 'dividere il ciclo in gruppi e contare i selettori;', 'calcolare tempo di ciclo e pezzi all’ora;', 'regolare un finecorsa.'], argomenti: 'Cicli pneumatici, segnali bloccanti, cascata, PLC.', prima: 'Cilindri a doppio effetto, valvole 5/2, finecorsa.' };
export const TESTI = {
  obiettivo: 'Scopri perché si ferma, poi rifai il comando per 2.000 cicli.', domanda: 'La macchina farà 2.000 cicli?', pulsante: 'Ripeti il ciclo', finisciProva: 'Finisci la prova dei cicli.',
  adesso: {
    start: 'Premi «START» e guarda dove si ferma.', aspetta: 'Guarda i cilindri e le spie.', accusa: 'Guarda le spie: perché non riparte?', smonta: 'Leggi che cosa non va, poi premi «Rifai il comando».',
    str: { scheda: 'Premi «Scheda del ciclo»: in che ordine si muovono?', corse: 'Premi «Metro»: quanto sono lunghe le corse?', produzione: 'Premi «Ordine di lavoro»: quanti pezzi all’ora?' },
    scommetti: 'Prima di provare, scegli che cosa succederà.', sensore: 'Trascina il finecorsa finché la sua spia si accende.', insegna: 'Muovi i cilindri nell’ordine del ciclo: il comando impara.', sbagliato: 'L’ordine non è quello della scheda: cancella e ripeti.', avvia: 'Il ciclo è registrato. Avvia.', durata: 'Tieni premuto «Ripeti il ciclo»: i cicli scorrono veloci.', vaiCollauda: 'Il comando è scelto. Apri Collauda.'
  },
  esiti: {
    ok: { t: 'Macchina promossa', d: '2.000 cicli senza fermarsi.' }, bloccato: { t: 'Il ciclo si è bloccato', d: 'Una valvola riceve due comandi opposti: un finecorsa è rimasto premuto nel momento sbagliato.' }, muto: { t: 'Il ciclo aspetta un segnale', d: 'Lo stelo è arrivato, ma il finecorsa non lo sente.' }, urto: { t: 'Un cilindro ha urtato il pezzo', d: 'È partito prima del suo turno: l’ordine dei movimenti era sbagliato.' }, sbatte: { t: 'Le testate si sono rotte', d: 'Gli steli arrivavano troppo veloci a fine corsa.' }, lento: { t: 'La produzione non basta', d: 'Il ciclo è giusto, ma troppo lento.' }
  },
  rimedi: { bloccato: 'Dividi il ciclo in gruppi: servono più linee, oppure un PLC.', muto: 'Sposta il finecorsa finché sente lo stelo.', urto: 'Registra i movimenti nell’ordine della scheda.', sbatte: 'Riduci la velocità sotto 0,5 m/s.', lento: 'Aumenta la velocità, ma resta sotto 0,5 m/s.' },
  aiuti: { inizio: ['Guarda se la spia del finecorsa è accesa.', 'Spia spenta con lo stelo arrivato: è il sensore. Due spie rosse sulla valvola: due comandi insieme.', 'Principio: la valvola bistabile non si muove se riceve due comandi opposti.'], scelta: ['In un gruppo ogni cilindro compare una volta sola.', 'Selettori = gruppi meno uno.', 'Principio: un finecorsa riceve aria solo quando serve.'], montaggio: ['Prima i finecorsa, poi il ciclo.', 'Tocca un cilindro per farlo uscire o rientrare.', 'Principio: ogni fase parte solo quando la precedente è finita.'] }
};
export const SCHEDE = [
  { t: 'Scrivere un ciclo', d: 'La lettera è il cilindro. + vuol dire che lo stelo esce, − che rientra. a1 sente A uscito, a0 lo sente rientrato.', f: '' }, { t: 'Segnale bloccante', d: 'Un finecorsa resta premuto mentre il cilindro che comanda deve tornare. La valvola riceve due comandi opposti e non si muove.', f: '' }, { t: 'Cascata', d: 'Si divide il ciclo in gruppi: in un gruppo ogni cilindro compare una volta sola. I gruppi devono essere il meno possibile.', f: 'selettori = gruppi − 1' },
  { t: 'PLC', d: 'Il programma attiva una fase alla volta e ascolta solo il finecorsa di quella fase. Nessun segnale può bloccare. È anche facile da cambiare.', f: '' }, { t: 'Tempo di ciclo', d: 'Si sommano le corse, più la sosta per caricare il pezzo.', f: 't = S / v + t_s     pezzi all’ora = 3600 / t' }, { t: 'Sicurezza', d: 'Prima di mettere le mani: scarica l’aria e blocca la valvola. Un cilindro fermo a metà può ripartire da solo.', f: '' },
  { t: 'Che cosa abbiamo semplificato', d: 'La velocità è uguale in tutte le corse. Le fasi contemporanee non ci sono. Il PLC è mostrato come sequenza di passi, senza scrivere il programma ladder. I cicli prima del guasto sono approssimati.', f: '' }
];
