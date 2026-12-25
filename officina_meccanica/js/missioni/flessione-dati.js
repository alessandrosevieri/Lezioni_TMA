// DATI E TESTI DELLA MISSIONE «LA CHIAVE CHE SI TORCE». Si può correggere senza toccare il resto.
export const DATI = {
  serraggi: 5000, sicurezza: 3, montaggiMax: 4, G: 84000, gambo: 160,                      // gambo: lunghezza che si torce, mm
  lunghezze: [250, 300, 350, 400, 500, 600, 700, 800, 1000],
  // braccio: base × altezza, mm. L'altezza è nel verso della forza
  bracci: { '30x8': [30, 8], '8x30': [8, 30], '30x12': [30, 12], '12x30': [12, 30], '40x12': [40, 12], '12x40': [12, 40], '50x15': [50, 15], '15x50': [15, 50] },
  gambi: [12, 14, 16, 18, 20, 22, 25, 28, 32, 36], acciai: { C40: 650, '39NiCrMo3': 900 },
  riparazione: { piegata: 60, torta: 70, corta: 20 }
};
export const RUOTE = ['le ruote del furgone', 'le ruote del camion', 'i bulloni della gru', 'la flangia della pressa'];
export const SCOPO = { breve: 'Scopo: costruire una chiave che stringe senza piegarsi e senza torcersi.', saprai: ['distinguere momento flettente e momento torcente;', 'calcolare il modulo di resistenza di un braccio rettangolare;', 'capire perché di costa resiste più che di piatto;', 'dimensionare un gambo tondo a torsione.'], argomenti: 'Sollecitazioni semplici: flessione e torsione.', prima: 'Momento di una forza, tensione ammissibile.' };
export const TESTI = {
  obiettivo: 'Scopri che cosa cede, poi costruisci una chiave che faccia 5.000 serraggi.', domanda: 'La chiave nuova farà 5.000 serraggi?', pulsante: 'Ripeti i serraggi', finisciProva: 'Finisci la prova dei serraggi.',
  adesso: {
    tira: 'Trascina l’impugnatura in senso orario, o tieni premuto «Tira», finché la chiave cede.', accusa: 'Guarda la chiave da vicino: che cosa si è deformato?', smonta: 'Guarda il pezzo rovinato, poi premi «Costruisci la chiave».',
    str: { cartellino: 'Premi «Cartellino del dado»: a che momento va stretto?', mano: 'Premi «Dinamometro»: quanta forza fa la tua mano?', spazio: 'Premi «Metro»: quanto spazio c’è attorno al dado?', acciaio: 'Premi «Sigla dell’acciaio»: quanto resiste?' },
    scommetti: 'Prima di provare, scegli che cosa succederà.', stringi: 'Trascina l’impugnatura in senso orario, o tieni premuto «Tira», finché la chiave scatta.', avvia: 'Il dado è al momento giusto. Ora prova la durata.', durata: 'Tieni premuto «Ripeti i serraggi»: scorrono veloci.', vaiCollauda: 'La chiave è scelta. Apri Collauda.'
  },
  esiti: { ok: { t: 'Chiave promossa', d: '5.000 serraggi, sempre al momento giusto.' }, piegata: { t: 'Il braccio si è piegato', d: 'A flessione le fibre di un bordo si allungano e quelle dell’altro si accorciano: vicino al dado hanno ceduto.' }, torta: { t: 'Il gambo si è torto', d: 'A torsione ogni sezione ruota rispetto alla vicina: sulla superficie la tensione era troppa.' }, corta: { t: 'Il dado non si stringe', d: 'Con quel braccio la tua mano non arriva al momento richiesto.' } },
  rimedi: { piegata: 'Metti il braccio di costa, oppure prendi una sezione più alta.', torta: 'Prendi un gambo di diametro maggiore.', corta: 'Prendi un braccio più lungo: stesso sforzo, più momento.' },
  aiuti: { inizio: ['La riga gialla sul gambo era diritta.', 'Riga a elica: torsione. Braccio curvo: flessione.', 'Principio: la stessa forza piega il braccio e torce il gambo.'], scelta: ['Conta di più l’altezza della base: nella formula è al quadrato.', 'Nel gambo tondo il diametro conta al cubo.', 'Principio: σ = M_f / W_f e τ = M_t / W_t.'], montaggio: ['Tira finché senti lo scatto.', 'Se la forza richiesta supera la tua, il braccio è corto.', 'Principio: M = F · L.'] }
};
export const SCHEDE = [
  { t: 'Una forza, due effetti', d: 'La mano spinge in fondo al braccio. Il momento piega il braccio e torce il gambo.', f: 'M = F · L' }, { t: 'Flessione', d: 'Un bordo si allunga, l’altro si accorcia. Al centro, sull’asse neutro, le fibre non cambiano lunghezza.', f: 'σ = M_f / W_f     W_f = b · h² / 6' },
  { t: 'Di costa o di piatto', d: 'La stessa barra resiste molto di più se il lato lungo è nel verso della forza, perché l’altezza è al quadrato.', f: '' }, { t: 'Torsione', d: 'Le sezioni ruotano una rispetto all’altra. La tensione è massima sulla superficie e zero al centro.', f: 'τ = M_t / W_t     W_t = π · D³ / 16' },
  { t: 'Tensioni ammissibili', d: 'Qui il grado di sicurezza è 3.', f: 'σ_ams = R_m / 3     τ_ams = σ_ams / √3' }, { t: 'Che cosa abbiamo semplificato', d: 'Il gambo è guidato da un cavalletto, quindi si torce soltanto. Il momento flettente è preso all’attacco del braccio, sull’asse del dado. Il numero di serraggi prima della rottura è approssimato. Le deformazioni nella scena sono ingrandite.', f: '' }
];
