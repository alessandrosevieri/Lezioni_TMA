// DATI E TESTI DELLA MISSIONE «IL TORNIO CHE ACCELERA». Si può correggere senza toccare il resto.
export const DATI = {
  pezzi: 200, montaggiMax: 4, eta: .8, tol: .02, montaggio: .25,                               // rendimento, tolleranza sul diametro mm, minuti per caricare
  inserti: { .4: 9, .8: 10, 1.2: 12, 1.6: 15 }, materiali: { C40: { nome: 'acciaio C40', ss: 2200, vt: 220 }, ghisa: { nome: 'ghisa', ss: 1300, vt: 160 }, ottone: { nome: 'ottone', ss: 900, vt: 350 } },
  avanzamenti: [.05, .08, .1, .12, .16, .2, .25, .3, .4], velocita: [60, 80, 100, 130, 160, 200, 250, 320], limiti: [1000, 1500, 2000, 2500, 3000, 4000, 6000],
  riparazione: { ruvida: 50, ferma: 60, vola: 450, brucia: 80, lento: 20, quota: 60 }
};
export const PEZZI = ['una boccola', 'un perno flangiato', 'un distanziale', 'una puleggia grezza'];
export const SCOPO = { breve: 'Scopo: scegliere i parametri di un tornio CNC e correggere la quota.', saprai: ['prevedere la rugosità da avanzamento e raggio dell’inserto;', 'capire che cosa fa G96 mentre il diametro cala;', 'mettere un limite ai giri del mandrino;', 'controllare la potenza;', 'leggere il micrometro e scrivere il correttore.'], argomenti: 'Tornio CNC, G96, rugosità, potenza, correttori.', prima: 'Velocità di taglio, rugosità, micrometro.' };
export const TESTI = {
  obiettivo: 'Scopri che cosa non va, poi correggi il programma per 200 pezzi.', domanda: 'Il tornio farà 200 pezzi buoni?', pulsante: 'Fai lavorare il tornio', finisciProva: 'Finisci la serie di pezzi.',
  adesso: {
    avvia: 'Leggi il programma, poi tieni premuto «Avvia». Guarda superficie e contagiri.', accusa: 'Che cosa è andato storto?', smonta: 'Leggi che cosa non va, poi premi «Correggi il programma».',
    str: { disegno: 'Premi «Disegno del pezzo»: diametri e rugosità.', mandrino: 'Premi «Targhetta del tornio»: potenza e giri dell’autocentrante.', tabella: 'Premi «Tabella del materiale».' },
    scommetti: 'Prima di provare, scegli che cosa succederà.', chiudi: 'Chiudi il micrometro sul primo pezzo: gira il tamburo.', leggi: 'La frizione ha scattato: leggi il diametro e correggi.', correggi: 'Scrivi nel correttore la differenza con il segno giusto.', avvia2: 'Correttore scritto. Avvia la serie.', durata: 'Tieni premuto «Fai lavorare il tornio». Se lasci, si ferma e puoi guardare.', vaiCollauda: 'Il programma è pronto. Apri Collauda.'
  },
  esiti: {
    ok: { t: 'Serie promossa', d: '200 pezzi lisci e in quota.' }, ruvida: { t: 'La superficie è troppo ruvida', d: 'Avanzamento grande e punta piccola lasciano creste alte, come una filettatura.' }, ferma: { t: 'Il mandrino si è bloccato', d: 'Il taglio chiedeva più potenza di quella del motore.' }, vola: { t: 'Il pezzo è uscito dalle griffe', d: 'Vicino al centro G96 ha fatto salire troppo i giri: la forza centrifuga ha aperto le griffe. La porta ha fermato il pezzo.' },
    brucia: { t: 'L’inserto si è bruciato', d: 'Velocità di taglio oltre il limite per questo materiale.' }, lento: { t: 'La consegna è in ritardo', d: 'I pezzi sono buoni, ma ogni ciclo dura troppo.' }, quota: { t: 'I diametri sono fuori quota', d: 'Il correttore d’usura era sbagliato: tutta la serie ha lo stesso errore.' }
  },
  rimedi: { ruvida: 'Riduci l’avanzamento, oppure prendi un inserto con raggio più grande.', ferma: 'Riduci avanzamento o velocità.', vola: 'Metti un limite ai giri sotto quello dell’autocentrante.', brucia: 'Riduci la velocità di taglio.', lento: 'Aumenta l’avanzamento: con un raggio più grande la superficie resta liscia.', quota: 'Correzione = diametro voluto meno diametro misurato.' },
  aiuti: { inizio: ['Guarda le righe sul pezzo e il contagiri.', 'Righe larghe: avanzamento. Giri che salgono senza fermarsi: manca il limite.', 'Principio: con G96, se il diametro si dimezza, i giri raddoppiano.'], scelta: ['Prima la rugosità, poi la potenza, poi il tempo.', 'Un raggio di punta più grande permette di correre di più.', 'Principio: R_t = f² / (8 · r).'], montaggio: ['Gira finché la frizione scatta, non oltre.', 'Il correttore è diametrale, come X.', 'Principio: se il pezzo è grande, la correzione è negativa.'] }
};
export const SCHEDE = [
  { t: 'Rugosità teorica', d: 'La punta tonda lascia creste. Con f ed r in mm, R_t viene in µm.', f: 'R_t = 1000 · f² / (8 · r)' }, { t: 'G96 e G97', d: 'G96 tiene costante la velocità di taglio: se il diametro cala, i giri salgono. G97 tiene costanti i giri.', f: 'n = 1000 · V_t / (π · d)' }, { t: 'Limite dei giri', d: 'In sfacciatura il diametro va a zero e i giri salirebbero all’infinito. Il limite li ferma.', f: 'd limite = 1000 · V_t / (π · n_max)' }, { t: 'Potenza', d: 'q è la sezione del truciolo: profondità per avanzamento.', f: 'P = σ_s · a · f · V_t / (60 000 · η)' },
  { t: 'Quote diametrali', d: 'Nel tornio X40 vuol dire diametro 40. Anche il correttore d’usura è diametrale.', f: 'correzione = d voluto − d misurato' }, { t: 'Tempo', d: 'Con f in mm a giro.', f: 't = L / (f · n)' }, { t: 'Micrometro', d: 'Il cilindro fisso segna i mezzi millimetri, il tamburo i centesimi. Si stringe solo con la frizione.', f: '' }, { t: 'Sicurezza', d: 'Porta chiusa sempre. Chiave dell’autocentrante mai lasciata inserita. Pezzo corto e pesante: pochi giri.', f: '' },
  { t: 'Che cosa abbiamo semplificato', d: 'Una sola passata di finitura più la sfacciatura. σ_s e velocità sono valori tipici. La rugosità vera è un poco più alta di quella teorica. Le righe sullo schermo sono ingrandite.', f: '' }
];
