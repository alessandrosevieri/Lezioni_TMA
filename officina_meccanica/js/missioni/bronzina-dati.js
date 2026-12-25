// DATI E TESTI DELLA MISSIONE «LA BRONZINA CHE FUMA». Si può correggere senza toccare il resto.
export const DATI = {
  ore: 3000, montaggiMax: 4, contatto: .8,                                                   // contatto minimo fra perno e bronzina
  // p: pressione ammissibile N/mm²; pv: limite di riscaldamento N/mm²·m/s; valori tipici, da confrontare con il manuale
  materiali: { bronzo: { nome: 'Bronzo', p: 10, pv: 1.8, eur: 1.0, col: 0xb98343 }, bianco: { nome: 'Metallo bianco', p: 6, pv: 3, eur: 1.35, col: 0xc9ccca }, sinterizzato: { nome: 'Sinterizzato', p: 8, pv: 1.4, eur: .7, col: 0x9a7650 }, nylon: { nome: 'Nylon', p: 5, pv: .15, eur: .45, col: 0xe6e2d4 } },
  diametri: [30, 35, 40, 50, 60, 70], lunghezze: [20, 25, 30, 40, 50, 60, 70, 80, 100],
  riparazione: { schiaccia: 90, scalda: 110, grippa: 160 }
};
export const MACCHINE = ['il ventilatore del forno', 'il rullo della calandra', 'la puleggia della mola', 'il tamburo della betoniera'];
export const SCOPO = { breve: 'Scopo: scegliere una bronzina e adattarla al perno perché non scaldi.', saprai: ['calcolare la pressione specifica su un perno;', 'controllare il riscaldamento con il prodotto p · v;', 'scegliere il materiale della bronzina;', 'capire perché si raschia finché il contatto è uniforme.'], argomenti: 'Perni, bronzine, pressione specifica, riscaldamento.', prima: 'Pressione, velocità periferica, attrito.' };
export const TESTI = {
  obiettivo: 'Scopri che cosa l’ha rovinata, poi monta una bronzina che duri 3.000 ore.', domanda: 'La bronzina nuova durerà 3.000 ore?', pulsante: 'Fai girare', finisciProva: 'Finisci la prova di durata.',
  adesso: {
    gira: 'Tieni premuto «Avvia» e guarda il termometro.', apri: 'Ferma tutto: trascina verso l’alto il cappello del supporto.', accusa: 'Guarda la bronzina: che cosa l’ha rovinata?', smonta: 'Leggi che cosa non va, poi premi «Rifai la bronzina».',
    str: { carico: 'Premi «Carico sul perno»: quanta forza porta?', giri: 'Premi «Contagiri»: quanto gira?', perno: 'Premi «Disegno dell’albero»: quanto deve essere grosso il perno?', tabella: 'Premi «Tabella dei materiali»: pressione e riscaldamento ammessi.' },
    scommetti: 'Prima di provare, scegli che cosa succederà.', blu: 'Premi «Prova il contatto»: il blu segna i punti alti.', raschia: 'Passa il raschietto sulle macchie blu.', avvia: 'Il contatto è uniforme. Chiudi e avvia.', durata: 'Tieni premuto «Fai girare»: le ore scorrono veloci.', vaiCollauda: 'La bronzina è scelta. Apri Collauda.'
  },
  esiti: { ok: { t: 'Bronzina promossa', d: '3.000 ore, tiepida e senza gioco.' }, schiaccia: { t: 'La bronzina si è schiacciata', d: 'La pressione era troppa: il materiale è colato ai lati e il perno balla.' }, scalda: { t: 'La bronzina è bruciata', d: 'Pressione per velocità: più calore di quanto ne riesce a smaltire.' }, grippa: { t: 'Il perno ha grippato', d: 'Toccava solo in pochi punti: lì il velo d’olio si è rotto e i metalli si sono saldati.' } },
  rimedi: { schiaccia: 'Allunga la bronzina, oppure scegli un materiale che regge più pressione.', scalda: 'Allunga la bronzina, oppure scegli un materiale con un limite p · v più alto.', grippa: 'Raschia finché il contatto supera l’80%.' },
  aiuti: { inizio: ['Guarda il colore e i bordi della bronzina.', 'Scura e bruciata: ha scaldato. Allargata ai lati: è stata schiacciata.', 'Principio: due limiti diversi, p e p · v.'], scelta: ['Allungare la bronzina abbassa sia p sia p · v.', 'Un perno più grosso abbassa p, ma alza v: p · v resta uguale.', 'Principio: p = P / (d · l).'], montaggio: ['Il blu resta sui punti alti.', 'Dopo aver raschiato, riprova il contatto.', 'Principio: più superficie tocca, meno pressione c’è.'] }
};
export const SCHEDE = [
  { t: 'Pressione specifica', d: 'Il carico si divide per l’area del perno vista di lato, non per tutta la superficie curva.', f: 'p = P / (d · l) ≤ p_ams' }, { t: 'Riscaldamento', d: 'L’attrito scalda in proporzione a pressione e velocità.', f: 'p · v ≤ (p · v)_ams     v = π · d · n / 60' },
  { t: 'Materiali', d: Object.values(DATI.materiali).map(m => `${m.nome}: p ${m.p} N/mm², p·v ${String(m.pv).replace('.', ',')}`).join('. ') + '.', f: '' }, { t: 'Perché la bronzina', d: 'Si consuma lei e non l’albero. È più tenera, costa poco e si cambia.', f: '' }, { t: 'Lubrificazione', d: 'Girando, il perno trascina l’olio e si solleva. All’avviamento invece tocca: è lì che ci si consuma di più.', f: '' },
  { t: 'Raschiatura', d: 'Si colora il perno di blu, si gira e si raschiano i punti segnati. Si ripete finché le macchie sono tante e ben distribuite.', f: '' }, { t: 'Che cosa abbiamo semplificato', d: 'I limiti dei materiali sono valori tipici. La raschiatura vera richiede molti più passaggi. La temperatura e le ore prima del guasto sono approssimate.', f: '' }
];
