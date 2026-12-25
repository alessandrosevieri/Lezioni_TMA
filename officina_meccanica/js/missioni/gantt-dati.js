// DATI E TESTI DELLA MISSIONE «IL FERMO CHE NON FINISCE». Si può correggere senza toccare il resto.
export const DATI = {
  montaggiMax: 4, prove: 100, paga: 45,                       // fermi simulati nel collaudo, euro all'ora di una persona
  chiamata: 90, scorta: { a: 1, m: 2, b: 3 },                // euro per chiamare l'aiuto; ore per montare un gruppo già pronto
  anticipi: [0, 1, 2, 3, 4, 5, 6], gauss: { 84: 1, 90: 1.28, 95: 1.65, 98: 2.05 },
  // intervallo delle durate attese, in ore, di ogni lavoro
  ore: { A: [1, 2], B: [2, 4], C: [6, 12], D: [3, 9], E: [4, 11], F: [2, 5], G: [2, 8], H: [1, 3] },
  soli: ['A', 'H'],                                           // lavori che una seconda persona non accorcia
  riparazione: { tardi: 0, rischio: 0, caro: 0, attesa: 0, buco: 0 }
};
// Tre macchine. n: nome breve sulla lavagna, t: nome intero, p: lavori che devono finire prima
export const MACCHINE = [
  { nome: 'la pressa', gruppo: 'frizione', lavori: { A: ['Sicurezza', 'Togliere e bloccare l’energia', ''], B: ['Smontare', 'Smontare la frizione', 'A'], C: ['Revisione', 'Revisionare la frizione', 'B'], D: ['Cuscinetti', 'Cambiare i cuscinetti dell’albero', 'B'], E: ['Elettrico', 'Rifare il quadro elettrico', 'A'], F: ['Rimontare', 'Rimontare la frizione', 'CD'], G: ['Tubi aria', 'Cambiare i tubi dell’aria', 'A'], H: ['Collaudo', 'Provare la pressa', 'EFG'] } },
  { nome: 'il furgone', gruppo: 'cambio', lavori: { A: ['Sicurezza', 'Sollevare e bloccare il furgone', ''], B: ['Smontare', 'Smontare il cambio', 'A'], C: ['Revisione', 'Revisionare il cambio', 'B'], D: ['Frizione', 'Cambiare il disco della frizione', 'B'], E: ['Balestre', 'Cambiare le balestre', 'A'], F: ['Rimontare', 'Rimontare il cambio', 'CD'], G: ['Freni', 'Rifare i freni dietro', 'E'], H: ['Collaudo', 'Provare su strada', 'FG'] } },
  { nome: 'il compressore', gruppo: 'gruppo vite', lavori: { A: ['Sicurezza', 'Fermare e scaricare la pressione', ''], B: ['Smontare', 'Smontare il gruppo vite', 'A'], C: ['Revisione', 'Revisionare il gruppo vite', 'B'], D: ['Radiatore', 'Lavare il radiatore', 'A'], E: ['Ventola', 'Cambiare la ventola', 'D'], F: ['Rimontare', 'Rimontare il gruppo vite', 'C'], G: ['Elettrico', 'Rifare i collegamenti', 'D'], H: ['Collaudo', 'Provare a pieno carico', 'EFG'] } }
];
export const SCOPO = { breve: 'Scopo: organizzare un fermo macchina perché finisca in tempo.', saprai: ['leggere e costruire un diagramma di Gantt;', 'rispettare le precedenze fra i lavori;', 'trovare il cammino critico e il margine di un lavoro;', 'stimare una durata con tre tempi (PERT);', 'dire con quale probabilità finirai in tempo.'], argomenti: 'Gantt, reticolo, cammino critico, margine, PERT.', prima: 'Somme di ore, radice quadrata, percentuali.' };
export const TESTI = {
  obiettivo: 'Trova quale ritardo ha fatto finire tardi, poi organizza meglio il prossimo fermo.', domanda: 'La macchina ripartirà in tempo?', pulsante: 'Esegui il fermo', finisciProva: 'Finisci di eseguire il fermo.',
  adesso: {
    avvia: 'Tieni premuto «Fai passare le ore» e guarda le strisce.', segui: 'Il rosso è ritardo. Guarda se spinge avanti altri lavori.', accusa: 'Tocca il lavoro che ha fatto finire tardi il fermo.', smonta: 'Leggi che cosa è successo, poi premi «Organizza il nuovo fermo».',
    str: { tabella: 'Premi «Tabella dei lavori»: ore e precedenze.', ordine: 'Premi «Ordine di produzione»: entro quando?', gauss: 'Premi «Tabella di Gauss»: quale z serve?' },
    scommetti: 'Prima di provare, scegli che cosa succederà.', avvia2: 'Il piano è pronto. Avvia il fermo.', durata: 'Tieni premuto «Esegui il fermo»: le ore scorrono.', vaiCollauda: 'Il piano è deciso. Apri Collauda.'
  },
  esiti: {
    ok: { t: 'Fermo riuscito', d: 'La macchina riparte in tempo, anche con qualche imprevisto.' }, tardi: { t: 'La macchina riparte tardi', d: 'Il cammino critico è più lungo delle ore disponibili.' }, rischio: { t: 'Finisce giusto giusto', d: 'Se tutto va come previsto ci stai. Basta un piccolo imprevisto e sei in ritardo.' }, caro: { t: 'In tempo, ma troppo caro', d: 'La macchina riparte, ma il fermo costa più di quanto è permesso.' }, attesa: { t: 'La squadra aspetta', d: 'È arrivata per un lavoro che non poteva ancora cominciare.' }, buco: { t: 'Ore perse fra due lavori', d: 'Il piano aveva dei vuoti: un lavoro è partito più tardi del possibile.' }
  },
  rimedi: { tardi: 'Accorcia un lavoro del cammino critico. Gli altri non contano.', rischio: 'Serve più margine: accorcia il cammino critico o fermati prima.', caro: 'Togli una spesa che non accorcia il cammino critico.', attesa: 'Metti ogni striscia dopo la fine dei lavori che la precedono.', buco: 'Fai partire ogni lavoro appena finiscono quelli prima.' },
  aiuti: { inizio: ['Segui le strisce toccate dal rosso.', 'Un ritardo non fa danni se dopo c’è un vuoto.', 'Principio: solo i ritardi sul cammino critico spostano la fine.'], scelta: ['Trova la catena di lavori più lunga.', 'Dopo averla accorciata, ricontrolla: può diventarlo un’altra.', 'Principio: la durata del fermo è quella del cammino più lungo.'], montaggio: ['Guarda le frecce: dicono chi viene prima.', 'Se i lavori prima sono due, aspetta l’ultimo.', 'Principio: inizio al più presto = la più tarda fra le fini precedenti.'] }
};
export const SCHEDE = [
  { t: 'Gantt', d: 'Una striscia per ogni lavoro: è lunga quanto la sua durata. In orizzontale c’è il tempo.', f: '' }, { t: 'Precedenze', d: 'Un lavoro comincia quando sono finiti tutti quelli che lo precedono.', f: 'inizio = la più tarda fra le fini precedenti' }, { t: 'Cammino critico', d: 'È la catena di lavori più lunga: dà la durata minima di tutto il fermo.', f: 'T_e = somma dei t_e del cammino più lungo' }, { t: 'Margine (slack)', d: 'Quanto un lavoro può tardare senza spostare la fine. S è il margine. LS: inizio al più tardi. ES: inizio al più presto. Se è zero, il lavoro è critico.', f: 'S = LS − ES' },
  { t: 'Tre tempi (PERT)', d: 'a: se tutto va bene. m: il più probabile. b: se tutto va storto.', f: 't_e = (a + 4 · m + b) / 6     σ = (b − a) / 6' }, { t: 'Incertezza del cammino', d: 'Si sommano i quadrati, non i σ.', f: 'σ_c = √(Σ σ²)' }, { t: 'Probabilità', d: 'Finire nel tempo atteso riesce solo 1 volta su 2. z = 1 vuol dire 84%, z = 1,65 vuol dire 95%.', f: 'z = (T − T_e) / σ_c' },
  { t: 'Che cosa abbiamo semplificato', d: 'Ogni lavoro ha la sua squadra, quindi due lavori possono andare insieme. Una seconda persona dimezza le ore: vale solo se il lavoro si può dividere. La probabilità è quella del cammino più a rischio: con più cammini quasi uguali, nella realtà è più bassa, di solito di pochi punti. Ore e costi sono verosimili, non presi da un’officina precisa.', f: '' }
];
