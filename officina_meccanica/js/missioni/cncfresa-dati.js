// DATI E TESTI DELLA MISSIONE «IL PROGRAMMA CHE SBAGLIA STRADA». Si può correggere senza toccare il resto.
export const DATI = {
  pezzi: 80, montaggiMax: 4, sonda: 5, tolZero: .06, margineZ: 2, posiz: .3,                    // raggio del tastatore mm, errore di zero ammesso mm, margine sopra le staffe mm, minuti di posizionamento
  frese: { 8: [3, 28], 10: [4, 34], 12: [4, 41], 16: [4, 62], 20: [5, 88] },                    // Ø → denti, €
  materiali: { alluminio: { nome: 'alluminio', vt: 250, az: .1 }, C40: { nome: 'acciaio C40', vt: 120, az: .08 }, inox: { nome: 'acciaio inox', vt: 80, az: .05 } },
  giri: [800, 1000, 1200, 1600, 2000, 2500, 3200, 4000, 5000, 6300, 8000], tavole: [100, 160, 250, 400, 630, 1000, 1600, 2500], passate: [1, 2, 3, 4, 5, 6, 8, 10], piani: [2, 5, 10, 20, 30, 50], registri: [4, 4.2, 5, 5.2, 6, 6.2, 8, 8.2, 10, 10.2],
  riparazione: { urta: 380, scava: 90, quota: 60, rompe: 70, lento: 20 }
};
export const PEZZI = ['una flangia', 'una piastra di attacco', 'un coperchio', 'una staffa'];
export const SCOPO = { breve: 'Scopo: correggere un programma ISO e azzerare la macchina.', saprai: ['calcolare S e F da scrivere nel programma;', 'scegliere G2 o G3, G41 o G42 dal verso del percorso;', 'scrivere il raggio giusto nel registro utensile;', 'scegliere un piano di sicurezza sopra le staffe;', 'trovare lo zero pezzo con il tastatore.'], argomenti: 'Linguaggio ISO, zeri, compensazione, parametri di taglio.', prima: 'Assi cartesiani, velocità di taglio.' };
export const TESTI = {
  obiettivo: 'Trova la riga sbagliata, poi correggi il programma per 80 pezzi.', domanda: 'Il programma farà 80 pezzi buoni?', pulsante: 'Fai lavorare il centro', finisciProva: 'Finisci la serie di pezzi.',
  adesso: {
    avvia: 'Trova la riga sbagliata: toccale per capirle, poi eseguile una alla volta.', riga: 'Tocca la riga dopo e leggila: che cosa succederà? Poi eseguila.', accusa: 'Quale riga ha causato il danno? Toccala nel programma.', smonta: 'Leggi che cosa non va, poi premi «Correggi il programma».',
    str: { disegno: 'Premi «Disegno del pezzo»: quote, raggio e profondità.', staffe: 'Premi «Misura le staffe»: quanto sono alte?', tabella: 'Premi «Tabella di taglio».' },
    scommetti: 'Prima di provare, scegli che cosa succederà.', vicino: 'Gira il volantino verso il pezzo. Lontano usa ×100.', piano: 'Sei vicino: passa a ×1 e vai piano.', tocca: 'La spia è accesa: premi «Memorizza lo zero».', indietro: 'Troppo avanti: il tastatore si piega. Torna indietro.', avvia2: 'Zeri memorizzati. Avvia il ciclo.', durata: 'Tieni premuto «Fai lavorare il centro». Se lasci, si ferma e puoi guardare.', vaiCollauda: 'Il programma è pronto. Apri Collauda.'
  },
  esiti: {
    ok: { t: 'Serie promossa', d: '80 pezzi in quota, senza un urto.' }, urta: { t: 'La fresa ha urtato la staffa', d: 'Lo spostamento rapido G0 passava più basso della staffa.' }, scava: { t: 'Il profilo è rovinato', d: 'La fresa è passata dalla parte sbagliata, o ha girato l’arco al contrario.' }, quota: { t: 'I pezzi sono fuori quota', d: 'Lo zero, o il raggio scritto nel registro, non era quello vero.' }, rompe: { t: 'La fresa si è rotta', d: 'Troppo materiale per ogni dente, o troppa velocità.' }, lento: { t: 'La consegna è in ritardo', d: 'I pezzi sono buoni, ma ogni ciclo dura troppo.' }
  },
  rimedi: { urta: 'Alza il piano di sicurezza sopra le staffe.', scava: 'Controlla il verso del percorso: decide sia G2 o G3 sia G41 o G42.', quota: 'Nel registro va il raggio vero della fresa. Rifai anche gli zeri.', rompe: 'Riduci F, i giri o la passata.', lento: 'Aumenta F insieme ai giri, oppure fai meno passate.' },
  aiuti: { inizio: ['Prima di ogni riga chiediti dove andrà la fresa.', 'Nel rapido guarda le staffe. Negli archi guarda il verso del percorso.', 'Principio: la macchina fa quello che c’è scritto, non quello che volevi.'], scelta: ['Immagina di camminare sul percorso.', 'Fresa alla tua sinistra: G41. Alla tua destra: G42.', 'Principio: G2 è orario, G3 antiorario.'], montaggio: ['Il volantino ha tre passi: ×100, ×10, ×1.', 'La spia si accende quando la sfera tocca il pezzo.', 'Principio: lo zero pezzo è lo spigolo, non il centro della sfera.'] }
};
export const SCHEDE = [
  { t: 'Il blocco', d: 'Ogni riga è un’istruzione. G dice il movimento, X Y Z dove, F l’avanzamento, S i giri, M le funzioni ausiliarie.', f: 'N30 G1 X120 Y40 F400' }, { t: 'Movimenti', d: 'G0 è rapido e non taglia mai. G1 è una retta in lavoro. G2 è un arco orario, G3 antiorario.', f: '' }, { t: 'Compensazione', d: 'Si programma il profilo del pezzo. G41 mette la fresa a sinistra del percorso, G42 a destra. Il controllo legge il raggio nel registro.', f: 'registro del raggio di Ti: H2i' }, { t: 'Assolute e incrementali', d: 'G90: quote dallo zero pezzo. G91: spostamento dal punto precedente.', f: 'ΔY = Y arrivo − Y partenza' },
  { t: 'Giri e avanzamento', d: 'V_t e a_z dipendono dal materiale.', f: 'S = 1000 · V_t / (π · D)     F = a_z · z · S' }, { t: 'Passate e tempo', d: 'La passata non deve superare metà del diametro della fresa.', f: 't = i · L / F' }, { t: 'Sicurezza', d: 'Il primo pezzo si prova in blocco singolo, con override basso e mano sull’arresto. Porta sempre chiusa.', f: '' },
  { t: 'Che cosa abbiamo semplificato', d: 'Un solo utensile e un contorno esterno. Velocità e avanzamenti sono valori tipici. Il tempo usa la lunghezza del profilo più un tratto di ingresso. La profondità sullo schermo è solo accennata.', f: '' }
];
