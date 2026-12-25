// DATI E TESTI DELLA MISSIONE «LA PRESSA SENZA FORZA». Si può correggere senza toccare il resto.
export const DATI = {
  cicli: 500, montaggiMax: 4, n: 1450, etaV: .9, eta: .8, vTubo: 5, margine: 1.05,             // giri della pompa, rendimenti, velocità massima in mandata m/s, taratura minima rispetto al lavoro
  alesaggi: [40, 50, 63, 80, 100, 125, 160], pompe: [4, 6, 8, 11, 16, 20, 25, 32, 40], tubi: [6, 8, 10, 12, 16, 20, 25], motori: [1.1, 1.5, 2.2, 3, 4, 5.5, 7.5, 11, 15],
  riparazione: { debole: 40, scoppia: 260, ferma: 60, scalda: 150, scatti: 90, lenta: 20 }
};
export const LAVORI = ['pianta le boccole nei mozzi', 'raddrizza gli alberi', 'piega le staffe', 'estrae i cuscinetti'];
export const SCOPO = { breve: 'Scopo: scegliere cilindro, pompa, motore e tubo, poi mettere in servizio la pressa.', saprai: ['ricavare il cilindro da forza e pressione;', 'ricavare la portata dalla velocità, e la pompa dalla portata;', 'controllare la velocità dell’olio nel tubo;', 'spurgare l’aria dal circuito;', 'tarare la valvola di massima pressione.'], argomenti: 'Pascal, portata, pompe, perdite, valvola di massima.', prima: 'Area del cerchio, pressione, unità di misura.' };
export const TESTI = {
  obiettivo: 'Scopri che cosa non va, poi rifai l’impianto per 500 pressate.', domanda: 'La pressa farà 500 pressate?', pulsante: 'Fai lavorare la pressa', finisciProva: 'Finisci la prova della pressa.',
  adesso: {
    premi: 'Tieni premuto «Premi» e guarda i due manometri.', accusa: 'Confronta i manometri: dove si perde?', smonta: 'Leggi che cosa non va, poi premi «Rifai l’impianto».',
    str: { targa: 'Premi «Scheda della pressa»: forza e velocità.', valvola: 'Premi «Targhetta delle valvole»: a che pressione lavora?', pompa: 'Premi «Targhetta della pompa»: giri e rendimenti.' },
    scommetti: 'Prima di provare, scegli che cosa succederà.', spurga: 'Nel tubo ci sono bolle. Tieni premuto «Spurga».', tara: 'Gira la vite finché il manometro entra nella fascia verde.', troppo: 'Troppa pressione: svita un poco.', avvia: 'La valvola è tarata. Avvia la pressa.', durata: 'Tieni premuto «Fai lavorare la pressa».', vaiCollauda: 'L’impianto è scelto. Apri Collauda.'
  },
  esiti: {
    ok: { t: 'Pressa promossa', d: '500 pressate, olio pulito e temperatura giusta.' }, debole: { t: 'La pressa si è fermata prima', d: 'La valvola di massima si apre prima della pressione che serve: l’olio torna al serbatoio.' }, scoppia: { t: 'Il tubo ha ceduto', d: 'A fine corsa la pressione è salita oltre il limite: la valvola di massima era tarata troppo alta.' },
    ferma: { t: 'Il motore si è bloccato', d: 'Pressione per portata chiedeva più potenza di quella del motore.' }, scalda: { t: 'L’olio si è surriscaldato', d: 'Tubo troppo stretto: l’olio corre, perde pressione e quell’energia diventa calore.' }, scatti: { t: 'La pressa va a scatti', d: 'Nell’olio c’è aria: si comprime come una molla e il pistone salta.' }, lenta: { t: 'La pressa è troppo lenta', d: 'La forza c’è, ma la pompa manda poca portata.' }
  },
  rimedi: { debole: 'Alza la taratura fin dove le valvole lo permettono, o prendi un cilindro più grande.', scoppia: 'Tara la valvola appena sopra la pressione di lavoro.', ferma: 'Prendi un motore più potente.', scalda: 'Prendi un tubo più grande.', scatti: 'Spurga finché non escono più bolle.', lenta: 'Prendi una pompa con cilindrata più grande.' },
  aiuti: { inizio: ['Leggi il manometro alla pompa e quello al cilindro.', 'Uguali e alti: la valvola scarica. Molto diversi: si perde nel tubo.', 'Principio: la forza dipende dalla pressione, la velocità dalla portata.'], scelta: ['Prima il cilindro, poi la pompa, poi il tubo, poi il motore.', 'Se cambi il cilindro cambia anche la portata.', 'Principio: F = p · A e Q = A · v.'], montaggio: ['Prima via l’aria, poi la taratura.', 'La taratura sta poco sopra la pressione di lavoro e sotto il limite dei tubi.', 'Principio: una pompa volumetrica non si ferma da sola.'] }
};
export const SCHEDE = [
  { t: 'Forza e pressione', d: 'La pressione è uguale in tutto l’olio fermo. 1 bar vale 0,1 N/mm².', f: 'A = F / p     D = √(4 · A / π)' }, { t: 'Portata', d: 'La velocità del pistone dipende dalla portata, non dalla pressione. 1 L/min = 1/60 000 m³/s.', f: 'Q = A · v' }, { t: 'Pompa', d: 'È volumetrica: a ogni giro sposta sempre lo stesso volume V. Con rendimento volumetrico η_v.', f: 'Q = V · n · η_v / 1000' },
  { t: 'Tubo di mandata', d: 'L’olio non deve superare 5 m/s. Le perdite crescono con il quadrato della velocità.', f: 'd = √(4 · Q / (π · v))' }, { t: 'Potenza', d: 'Con p in bar e Q in L/min la potenza viene in kW.', f: 'P = p · Q / (600 · η)' }, { t: 'Valvola di massima', d: 'Si apre quando la pressione supera la molla e manda l’olio al serbatoio. Si tara poco sopra la pressione di lavoro.', f: '' },
  { t: 'Sicurezza', d: 'Un getto d’olio in pressione entra nella pelle: non cercare mai una perdita con le mani. Prima di smontare, spegni e scarica la pressione. Mani fuori dalla pressa.', f: '' }, { t: 'Che cosa abbiamo semplificato', d: 'Attriti del cilindro e perdite nelle valvole trascurati. Olio sempre alla stessa viscosità. Temperatura e pressate prima del guasto approssimate. Le velocità sullo schermo non sono in scala.', f: '' }
];
