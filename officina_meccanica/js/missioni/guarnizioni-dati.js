// DATI E TESTI DELLA MISSIONE «IL CILINDRO CHE PERDE OLIO». Si può correggere senza toccare il resto.
export const DATI = {
  corse: 5000, montaggiMax: 4, vMin: .05,
  // tMax °C; fluidi compatibili; pressione massima in MPa senza e con anello antiestrusione; velocità massima m/s; Rt massima dello stelo µm
  materiali: {
    NBR: { nome: 'NBR', t: 135, fl: ['olio'], p: [16, 40], v: .5, rt: 3, eur: 6, col: 0x1c1f22 }, HNBR: { nome: 'HNBR', t: 150, fl: ['olio'], p: [16, 40], v: .5, rt: 3, eur: 12, col: 0x27331f },
    FKM: { nome: 'FKM', t: 200, fl: ['olio'], p: [16, 40], v: .5, rt: 3, eur: 22, col: 0x5a2f1c }, EPDM: { nome: 'EPDM', t: 130, fl: ['freni', 'antigelo'], p: [16, 40], v: .5, rt: 3, eur: 9, col: 0x23272e },
    PU: { nome: 'Poliuretano', t: 110, fl: ['olio'], p: [25, 45], v: .5, rt: 3, eur: 8, col: 0x2b5f8c }, PTFE: { nome: 'PTFE', t: 260, fl: ['olio', 'freni', 'antigelo'], p: [10, 40], v: 15, rt: 1.8, eur: 26, col: 0xd9dcd6 }
  },
  fluidi: { olio: 'olio minerale', freni: 'fluido freni', antigelo: 'acqua e antigelo' }, stelo: { 40: 22, 50: 28, 63: 36, 80: 45, 100: 56 },
  finiture: { '1.6': ['tornito', 0], '0.8': ['tornito fine', 6], '0.4': ['rettificato', 14], '0.2': ['lucidato', 24], '0.1': ['superfinito', 40] },
  riparazione: { estrusa: 90, sciolta: 90, consumata: 80, trafila: 40, tagliata: 30, rovescia: 40 }
};
export const MACCHINE = ['la pala dell’escavatore', 'la pressa piegatrice', 'il ponte sollevatore', 'il compattatore dei rifiuti'];
export const SCOPO = { breve: 'Scopo: scegliere e montare la guarnizione di uno stelo idraulico.', saprai: ['calcolare pressione e velocità di un cilindro;', 'scegliere il materiale secondo fluido e temperatura;', 'capire che cos’è l’estrusione e come si evita;', 'passare da R_a a R_t;', 'montare un labbro nel verso giusto senza tagliarlo.'], argomenti: 'Guarnizioni e tenute, tenuta dinamica sullo stelo, rugosità.', prima: 'Pressione, area del cerchio, velocità.' };
export const TESTI = {
  obiettivo: 'Scopri perché perde, poi monta una guarnizione che duri 5.000 corse.', domanda: 'La guarnizione nuova durerà 5.000 corse?', pulsante: 'Fai lavorare il cilindro', finisciProva: 'Finisci la prova delle corse.',
  adesso: {
    pompa: 'Tieni premuto «Pompa» e guarda dove esce l’olio.', sfila: 'Trascina la guarnizione fuori dalla testata.', accusa: 'Guarda il labbro: che cosa l’ha rovinata?', smonta: 'Leggi che cosa non va, poi premi «Scegli la guarnizione».',
    str: { targa: 'Premi «Targhetta del cilindro»: carico e diametro.', crono: 'Premi «Metro e cronometro»: quanto corre lo stelo?', fluido: 'Premi «Barattolo del fluido»: che fluido è e quanto scalda?', tabella: 'Premi «Tabella dei materiali».' },
    scommetti: 'Prima di provare, scegli che cosa succederà.', cono: 'La filettatura taglia: copri la punta con il cono.', verso: 'Il labbro deve guardare verso l’olio: gira la guarnizione.', infila: 'Trascina la guarnizione lungo lo stelo fino alla sua sede.', avvia: 'La guarnizione è in sede. Avvia il cilindro.', durata: 'Tieni premuto «Fai lavorare il cilindro»: le corse scorrono veloci.', vaiCollauda: 'La guarnizione è scelta. Apri Collauda.'
  },
  esiti: {
    ok: { t: 'Tenuta promossa', d: '5.000 corse e lo stelo è asciutto.' }, estrusa: { t: 'La guarnizione è stata estrusa', d: 'La pressione ha spinto la gomma nella fessura fra stelo e testata: il bordo si è strappato.' }, sciolta: { t: 'Il materiale non era adatto', d: 'Fluido o temperatura l’hanno gonfiata e rammollita.' }, consumata: { t: 'Il labbro si è consumato', d: 'Lo stelo era troppo ruvido: a ogni corsa raschiava il labbro.' },
    trafila: { t: 'L’olio passa sotto il labbro', d: 'A questa velocità l’olio solleva il labbro e trafila.' }, tagliata: { t: 'Il labbro è tagliato', d: 'È passata sulla filettatura scoperta: perde dalla prima corsa.' }, rovescia: { t: 'È montata al contrario', d: 'La pressione chiude il labbro invece di aprirlo: l’olio passa subito.' }
  },
  rimedi: { estrusa: 'Aggiungi l’anello antiestrusione, oppure usa un materiale più rigido.', sciolta: 'Scegli un materiale compatibile con quel fluido e quella temperatura.', consumata: 'Serve uno stelo più liscio.', trafila: 'Oltre 0,5 m/s serve il PTFE.', tagliata: 'Copri la filettatura con il cono prima di infilare.', rovescia: 'Gira la guarnizione: il labbro guarda verso l’olio.' },
  aiuti: { inizio: ['Guarda il bordo della guarnizione.', 'Bordo strappato in una linguetta sottile: estrusione. Gonfia e molle: materiale sbagliato.', 'Principio: pressione e gioco la strappano, fluido e calore la sciolgono.'], scelta: ['Parti dal fluido, poi guarda la temperatura.', 'Se la pressione è alta serve l’anello rigido.', 'Principio: il labbro lavora su un velo d’olio: né ruvido né troppo veloce.'], montaggio: ['Prima il cono sulla filettatura.', 'Il labbro aperto va verso la pressione.', 'Principio: è l’olio stesso che apre il labbro e lo spinge sullo stelo.'] }
};
export const SCHEDE = [
  { t: 'Come lavora il labbro', d: 'A riposo appoggia per elasticità. In pressione è l’olio a spingerlo contro lo stelo: più pressione, più tenuta.', f: '' }, { t: 'Pressione', d: '1 MPa vale 1 N/mm², cioè 10 bar.', f: 'p = F / A     A = π · D² / 4' }, { t: 'Estrusione', d: 'Ad alta pressione la gomma entra nella fessura fra stelo e testata e si strappa. Un anello rigido in POM chiude la fessura.', f: '' },
  { t: 'Velocità', d: 'Sotto 0,05 m/s il moto va a scatti. Gomme e poliuretano arrivano a 0,5 m/s. Il PTFE a 15 m/s.', f: 'v = corsa / tempo' }, { t: 'Rugosità', d: 'R_a è la media, R_t la distanza fra il picco più alto e la valle più profonda.', f: 'R_t = 7 · R_a + 0,2' }, { t: 'Montaggio', d: 'Niente spigoli vivi e niente utensili taglienti. Si unge con lo stesso fluido dell’impianto. Il labbro guarda la pressione.', f: '' },
  { t: 'Materiali', d: Object.values(DATI.materiali).map(m => `${m.nome}: fino a ${m.t} °C, ${m.fl.map(f => DATI.fluidi[f]).join(', ')}`).join('. ') + '.', f: '' }, { t: 'Che cosa abbiamo semplificato', d: 'Le pressioni massime con e senza anello e il limite di R_t sono valori tipici. Il gioco è sempre quello consigliato. Le corse prima del guasto sono approssimate.', f: '' }
];
