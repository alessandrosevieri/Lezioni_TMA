// DATI E TESTI DELLA MISSIONE «LA MACCHINA CHE SCENDE». Si può correggere senza toccare il resto.
export const DATI = {
  alzate: 1000, montaggiMax: 4, g: 9.81, f: .12, sigma: 40, alza: 60,                       // attrito della vite, tensione ammissibile N/mm², corsa mm
  leva: 1500, luce: 12, mano: 500,                                                          // palanchino: lunghezza, sollevamento che serve, corsa della mano, mm
  diametri: [16, 20, 24, 28, 32, 36, 40], passi: [2, 3, 4, 5, 6, 8, 10], bracci: [30, 40, 50, 60, 80, 100, 120],
  riparazione: { scende: 120, duro: 20, schiaccia: 150, lento: 20 }
};
export const MACCHINE = ['il tornio', 'la fresatrice', 'la pressa', 'la rettificatrice'];
export const SCOPO = { breve: 'Scopo: alzare una macchina con una leva e tenerla su con una vite.', saprai: ['usare l’equilibrio dei momenti in una leva;', 'vedere la vite come un piano inclinato arrotolato;', 'capire quando una vite non torna indietro da sola;', 'scegliere diametro, passo e braccio di un martinetto.'], argomenti: 'Macchine semplici: leva, piano inclinato, vite.', prima: 'Peso, momento di una forza, attrito, tangente di un angolo.' };
export const TESTI = {
  obiettivo: 'Scopri che cosa non va, poi monta un martinetto che faccia 1.000 alzate.', domanda: 'Il martinetto nuovo farà 1.000 alzate?', pulsante: 'Alza e abbassa', finisciProva: 'Finisci la prova delle alzate.',
  adesso: {
    gira: 'Tieni premuto «Gira la vite»: la macchina deve salire.', lascia: 'La macchina è su: tocca di nuovo per lasciare la barra, poi guarda.', accusa: 'Che cosa non va in questa vite?', smonta: 'Leggi che cosa non va, poi premi «Rifai il martinetto».',
    str: { targa: 'Premi «Bilancia sotto il piede»: quanto pesa da questa parte?', mano: 'Premi «Dinamometro»: quanta forza fa la tua mano?', palanchino: 'Premi «Palanchino»: quanto è lungo?', orologio: 'Premi «Tempo di lavoro»: quanti giri puoi fare?' },
    scommetti: 'Prima di provare, scegli che cosa succederà.', fulcro: 'Trascina il cuneo lungo la leva, poi premi sul manico.', premi: 'Tieni premuto «Fai leva» e guarda se la macchina si alza.', avvicina: 'Pesa troppo: porta il cuneo più vicino alla macchina.', allontana: 'Si alza poco: allontana un poco il cuneo dalla macchina.', avvia: 'Il martinetto è sotto. Avvia la prova.', durata: 'Tieni premuto «Alza e abbassa»: le alzate scorrono veloci.', vaiCollauda: 'Il martinetto è scelto. Apri Collauda.'
  },
  esiti: { ok: { t: 'Martinetto promosso', d: '1.000 alzate, e la macchina resta su da sola.' }, scende: { t: 'La vite gira al contrario', d: 'Il filetto è troppo inclinato: il peso vince l’attrito e la macchina scende.' }, duro: { t: 'La vite non gira', d: 'La mano non arriva al momento che serve.' }, schiaccia: { t: 'La vite si è schiacciata', d: 'Il nocciolo è troppo sottile per questo peso.' }, lento: { t: 'Troppo lento', d: 'Con un passo così fine servono troppi giri.' } },
  rimedi: { scende: 'Riduci il passo, oppure aumenta il diametro: il filetto diventa meno inclinato.', duro: 'Allunga il braccio della barra.', schiaccia: 'Aumenta il diametro della vite.', lento: 'Aumenta il passo, ma controlla che la vite non torni indietro.' },
  aiuti: { inizio: ['Guarda se la vite si ferma mentre sali o se scende quando lasci.', 'Se scende da sola, il filetto è troppo inclinato.', 'Principio: la vite è un piano inclinato arrotolato.'], scelta: ['L’angolo del filetto deve restare sotto l’angolo di attrito.', 'Passo grande: pochi giri, ma filetto ripido.', 'Principio: tan α = p / (π · d_m).'], montaggio: ['Il peso ha un braccio corto, la mano un braccio lungo.', 'Troppo vicino: la macchina si alza poco. Troppo lontano: pesa troppo.', 'Principio: Q · a = F · b.'] }
};
export const SCHEDE = [
  { t: 'Leva', d: 'È in equilibrio quando i due momenti rispetto al cuneo sono uguali.', f: 'Q · a = F · (L − a)' }, { t: 'La vite è un piano inclinato', d: 'Srotola un giro di filetto: sali di un passo mentre percorri una circonferenza.', f: 'tan α = p / (π · d_m)     d_m = d − p/2' },
  { t: 'Forza sul filetto', d: 'Per salire vinci la pendenza e l’attrito. L’attrito vale come un angolo φ in più.', f: 'F_t = Q · tan(α + φ)     tan φ = f' }, { t: 'Vite irreversibile', d: 'Se il filetto è meno inclinato dell’angolo di attrito, il carico non scende da solo.', f: 'α < φ' },
  { t: 'Barra', d: 'Il momento della mano vince quello del filetto.', f: 'F · L = F_t · d_m / 2' }, { t: 'Cuneo', d: 'È un piano inclinato che si muove: spinge di lato con una forza molto più grande. Anche il cuneo resta al suo posto solo se è poco inclinato.', f: '' },
  { t: 'Che cosa abbiamo semplificato', d: 'Il fianco del filetto è considerato piatto. L’attrito sotto la testa della vite è trascurato. L’attrito è sempre 0,12. Una vite lunga può anche piegarsi: qui è corta. Le alzate prima del guasto sono approssimate. In officina non si lavora sotto una macchina tenuta solo da un martinetto: servono i cavalletti.', f: '' }
];
