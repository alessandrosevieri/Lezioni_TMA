// DATI E TESTI DELLA MISSIONE «LA CATENA CHE SALTA». Si può correggere senza toccare il resto.
export const DATI = {
  ore: 4000, montaggiMax: 4, sicurezza: 10, tolleranza: .03, zMin: 17, zMax: 120,
  // passo mm → carico di rottura di una fila, N (valori tipici ISO 606), massa kg/m, diametro del rullo mm
  passi: { '9.525': [8900, .41, 6.35], '12.7': [17800, .70, 8.51], '15.875': [22200, .95, 10.16], '19.05': [28900, 1.25, 12.07], '25.4': [60000, 2.7, 15.88] },
  file: { 1: 1, 2: 1.7, 3: 2.5 }, denti1: [13, 15, 17, 19, 21, 23, 25],
  riparazione: { strappa: 140, allunga: 110, lunga: 60, dispari: 70, corta: 20, giri: 30 }
};
export const MACCHINE = [['il nastro dei rottami', 1.3], ['il miscelatore', 1.2], ['l’elevatore a tazze', 1.4], ['il trasportatore a rulli', 1.1]];
export const SCOPO = { breve: 'Scopo: scegliere una catena, tagliarla alla lunghezza giusta e montarla.', saprai: ['calcolare rapporto e denti di una trasmissione a catena;', 'passare da potenza e velocità alla forza nella catena;', 'scegliere passo e numero di file;', 'calcolare il numero di maglie, sempre pari.'], argomenti: 'Organi flessibili: catene a rulli, pignoni.', prima: 'Potenza, velocità periferica, rapporto di trasmissione.' };
export const TESTI = {
  obiettivo: 'Scopri che cosa l’ha rovinata, poi monta una catena che duri 4.000 ore.', domanda: 'La catena nuova durerà 4.000 ore?', pulsante: 'Fai girare', finisciProva: 'Finisci la prova di durata.',
  adesso: {
    avvia: 'Tieni premuto «Avvia» e guarda la catena.', tira: 'Trascina la catena in fuori dalla corona: quanto si stacca?', accusa: 'Che cosa ha rovinato la catena?', smonta: 'Leggi che cosa non va, poi premi «Rifai la trasmissione».',
    str: { motore: 'Premi «Targhetta del motore»: potenza e giri.', macchina: 'Premi «Targhetta della macchina»: giri e tipo di carico.', metro: 'Premi «Metro»: quanto distano gli alberi?', tabella: 'Premi «Tabella delle catene».' },
    scommetti: 'Prima di provare, scegli che cosa succederà.', taglia: 'Trascina lo smagliacatena fino alla maglia giusta.', premi: 'Premi «Taglia qui».', chiudi: 'La catena è tagliata. Premi «Chiudi con il giunto».', avvia2: 'La catena è chiusa. Avvia la macchina.', durata: 'Tieni premuto «Fai girare»: le ore scorrono veloci.', vaiCollauda: 'La catena è scelta. Apri Collauda.'
  },
  esiti: {
    ok: { t: 'Catena promossa', d: '4.000 ore, silenziosa e ben tesa.' }, strappa: { t: 'La catena si è strappata', d: 'La forza era troppa per una catena così piccola.' }, allunga: { t: 'La catena si è allungata', d: 'Con pochi denti ogni maglia si piega di più: i perni si consumano, il passo cresce e la catena sale sui denti.' }, lunga: { t: 'La catena salta', d: 'Ci sono troppe maglie: il ramo lento penzola e scavalca i denti.' },
    dispari: { t: 'La falsa maglia ha ceduto', d: 'Con maglie dispari serve una maglia storta, molto più debole.' }, corta: { t: 'La catena non si chiude', d: 'È stata tagliata troppo corta.' }, giri: { t: 'I giri sono sbagliati', d: 'La macchina gira, ma non alla velocità richiesta.' }
  },
  rimedi: { strappa: 'Prendi un passo più grande, oppure più file.', allunga: 'Il pignone deve avere almeno 17 denti.', lunga: 'Togli maglie: arrotonda al numero pari appena sopra il calcolo.', dispari: 'Il numero di maglie deve essere pari.', corta: 'Lascia più maglie: si arrotonda per eccesso.', giri: 'Rifai il conto dei denti della corona.' },
  aiuti: { inizio: ['Guarda se la catena è rotta o se si stacca dai denti.', 'Rotta di netto: troppa forza. Si stacca dai denti: è allungata.', 'Principio: i perni si consumano ogni volta che la maglia si piega.'], scelta: ['Un pignone con più denti fa correre di più la catena, quindi tira meno.', 'Due file portano 1,7 volte, non 2.', 'Principio: F = P / v.'], montaggio: ['Le maglie si contano dal primo perno.', 'Il numero deve essere pari.', 'Principio: si arrotonda sempre per eccesso.'] }
};
export const SCHEDE = [
  { t: 'Catena a rulli', d: 'Maglie di piastre unite da perni. Sui perni girano i rulli, che appoggiano sui denti. Il passo è la distanza fra due perni.', f: '' }, { t: 'Rapporto', d: 'La catena non slitta: contano solo i denti.', f: 'i = n₁ / n₂ = z₂ / z₁' }, { t: 'Velocità e forza', d: 'A pari potenza, una catena più veloce tira meno.', f: 'v = z₁ · p · n₁ / 60 000     F = 1000 · P_c / v' },
  { t: 'Quanti denti', d: 'Pignone con almeno 17 denti. Corona con al massimo 120. Rapporto fino a 7.', f: '' }, { t: 'Più file', d: 'Due file portano 1,7 volte una fila. Tre file 2,5 volte.', f: '' }, { t: 'Numero di maglie', d: 'C_p è l’interasse in passi, meglio fra 30 e 50. Si arrotonda per eccesso al numero pari.', f: 'L = (z₁ + z₂) / 2 + 2 · C_p + ((z₂ − z₁) / 6,28)² / C_p' },
  { t: 'Che cosa abbiamo semplificato', d: 'La catena si sceglie con la forza e un grado di sicurezza 10. I carichi di rottura sono valori tipici. Un costruttore usa grafici di potenza, che contano anche usura e lubrificazione. Le ore prima del guasto sono approssimate.', f: '' }
];
