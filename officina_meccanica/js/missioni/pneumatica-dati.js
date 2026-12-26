// DATI E TESTI DELLA MISSIONE «IL CILINDRO CHE SI FERMA». Si può correggere senza toccare il resto.
export const DATI = {
  cicli: 10000, montaggiMax: 4, g: 9.81, rendimento: .85, carico: .7, K: 1.2,              // attriti 15%, rapporto di carico 70%, perdite d'aria
  // alesaggio: diametro dello stelo, mm
  steli: { 32: 12, 40: 16, 50: 20, 63: 20, 80: 25, 100: 25 }, corse: [100, 160, 200, 250, 320, 400],
  molla: 1.0,                                                                              // forza della molla del semplice effetto, N per mm di alesaggio
  vMax: 3,                                                                                 // regolatore tutto aperto: velocità rispetto a quella giusta
  riparazione: { debole: 40, norientro: 50, aria: 30, sbatte: 120, lento: 20, tubi: 40 }
};
export const PEZZI = ['le cassette di bulloni', 'i cerchi delle ruote', 'le pinze dei freni', 'i blocchi motore'];
export const SCOPO = { breve: 'Scopo: scegliere un cilindro, collegarlo alla valvola e regolarne la velocità.', saprai: ['calcolare la forza di un cilindro dalla pressione;', 'distinguere semplice e doppio effetto, valvola 3/2 e 5/2;', 'collegare alimentazione, utilizzi e scarichi;', 'regolare la velocità sullo scarico;', 'calcolare il consumo d’aria.'], argomenti: 'Pressione relativa e assoluta, attuatori, valvole distributrici, regolatori di flusso.', prima: 'Area del cerchio, attrito, forza e pressione.' };
export const TESTI = {
  obiettivo: 'Scopri perché si ferma, poi rifai il comando: 10.000 cicli.', domanda: 'Lo spintore nuovo farà 10.000 cicli?', pulsante: 'Fai lavorare lo spintore', finisciProva: 'Finisci la prova dei cicli.',
  adesso: {
    leva: 'Tieni premuta la leva della valvola e guarda il pistone.', rilascia: 'Il pistone è fuori: tocca di nuovo la leva per lasciarla.', aspetta: 'Guarda il pistone: che cosa fa?', accusa: 'Che cosa manca a questo cilindro?', smonta: 'Leggi che cosa non va, poi premi «Rifai il comando».',
    str: { targa: 'Premi «Targhetta dello spintore»: carico, corsa e velocità.', attrito: 'Premi «Tira il carrello»: quanto striscia?', manometro: 'Premi «Manometro»: a che pressione lavora la rete?', compressore: 'Premi «Targhetta del compressore»: quanta aria produce?' },
    scommetti: 'Prima di provare, scegli che cosa succederà.', tubo: 'Trascina il tubo acceso su un attacco della valvola.', apri: 'I tubi sono collegati. Apri l’aria.', corsa: 'Premi «Prova una corsa» e leggi la velocità.', stringi: 'Troppo veloce: stringi la vite, poi riprova.', allenta: 'Troppo lento: apri la vite, poi riprova.', avvia: 'La velocità è giusta. Avvia la produzione.', guasto: 'Così non lavora. Avvia e guarda che cosa succede.', durata: 'Tieni premuto «Fai lavorare lo spintore»: i cicli scorrono veloci.', vaiCollauda: 'Il cilindro è scelto. Apri Collauda.'
  },
  esiti: {
    ok: { t: 'Spintore promosso', d: '10.000 cicli, alla velocità giusta.' }, debole: { t: 'Il pistone si ferma a metà', d: 'La spinta è pressione per area. Quest’area non basta, o basta solo finché la rete è al massimo.' }, norientro: { t: 'Il pistone non torna indietro', d: 'Per tirare il carrello serve aria anche davanti al pistone.' },
    aria: { t: 'Il compressore non ce la fa', d: 'A ogni corsa il cilindro scarica l’aria. Ne consuma più di quanta ne arriva: la pressione cala.' }, sbatte: { t: 'La testata si è rotta', d: 'Il pistone arrivava troppo veloce a fine corsa e batteva.' }, lento: { t: 'La linea è in ritardo', d: 'Lo spintore è troppo lento: lo scarico è strozzato troppo.' }, tubi: { t: 'I tubi sono scambiati', d: 'L’aria entra dalla parte sbagliata: lo spintore si muove da solo o non si muove.' }
  },
  rimedi: { debole: 'Prendi un alesaggio maggiore.', norientro: 'Serve un doppio effetto con una valvola 5/2.', aria: 'Prendi un cilindro più piccolo o più corto, ma che basti.', sbatte: 'Stringi la vite del regolatore prima di avviare.', lento: 'Apri un poco la vite del regolatore.', tubi: '1 è l’alimentazione. 4 fa uscire lo stelo, 2 lo fa rientrare.' },
  aiuti: { inizio: ['Guarda se il pistone si ferma mentre esce o quando deve rientrare.', 'Se si ferma a metà uscita, spinge poco. Se resta fuori, nessuno lo tira indietro.', 'Principio: F = p · A, solo dove arriva aria.'], scelta: ['Il cilindro deve usare al massimo il 70% della sua forza.', '3/2 ha un solo utilizzo, 5/2 ne ha due.', 'Principio: più area dà più forza, ma consuma più aria.'], montaggio: ['L’alimentazione va sull’attacco 1.', '4 manda aria dietro il pistone, 2 davanti. 3 e 5 sono scarichi.', 'Principio: la velocità si regola sull’aria che esce.'] }
};
export const SCHEDE = [
  { t: 'Forza di un cilindro', d: 'La pressione spinge su tutta l’area del pistone. Al rientro lo stelo toglie area. Gli attriti tolgono il 15%.', f: 'F = p · A · 0,85     1 bar = 10 N/cm²' }, { t: 'Rapporto di carico', d: 'Il carico usa al massimo il 70% della forza vera. Il resto accelera e copre i cali di pressione.', f: 'A = F / (0,7 · 0,85 · p)' },
  { t: 'Semplice e doppio effetto', d: 'Semplice: l’aria spinge in un verso, una molla riporta indietro. Doppio: l’aria lavora nei due versi.', f: '' }, { t: 'Valvole: vie e posizioni', d: 'Il primo numero conta gli attacchi, il secondo le posizioni. La 3/2 ha un utilizzo, la 5/2 ne ha due.', f: '' },
  { t: 'Numeri degli attacchi', d: '1 alimentazione. 2 e 4 utilizzi. 3 e 5 scarichi. A riposo la 5/2 collega 1 con 2; con la leva premuta collega 1 con 4.', f: '' }, { t: 'Regolare la velocità', d: 'Si strozza l’aria che esce: fa da freno e il pistone va regolare. Strozzando l’entrata andrebbe a scatti.', f: '' },
  { t: 'Consumo d’aria', d: 'Si conta come aria libera, quindi con la pressione assoluta. Il fattore 1,2 copre le perdite. Ogni ciclo riempie le due camere.', f: 'Q = (A₁ + A₂) · C · p_ass · 1,2 · n' }, { t: 'Che cosa abbiamo semplificato', d: 'Al ritorno il carrello è vuoto. La velocità cresce in proporzione all’apertura della vite. Il numero di cicli prima del guasto è approssimato. La molla del semplice effetto ha una forza tipica.', f: '' }
];
