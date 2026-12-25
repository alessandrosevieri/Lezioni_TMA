// DATI E TESTI DELLA MISSIONE «IL PEZZO CHE CEDE». Si può correggere senza toccare il resto.
export const DATI = {
  g: 9.81, sicurezza: 3, montaggiMax: 4, E: 210000, lungoTirante: 220, provetta: 10,
  diametri: [6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 27, 30],
  tubi: { '20x2': [20, 2], '25x2': [25, 2], '25x3': [25, 3], '30x3': [30, 3], '35x3': [35, 3], '40x4': [40, 4], '50x4': [50, 4], '50x5': [50, 5] },   // diametro esterno × spessore, mm
  riparazione: { trazione: 80, taglio: 60, compressione: 110 }
};
export const CARICHI = ['lo stampo della pressa', 'il motore del camion', 'la vasca della zincatura', 'il blocco di marmo'];
export const SCOPO = { breve: 'Scopo: dimensionare pezzi tirati, compressi e tagliati partendo da una prova sul materiale.', saprai: ['riconoscere trazione, compressione e taglio da come si rompe un pezzo;', 'leggere il carico massimo in una prova di trazione;', 'ricavare la tensione ammissibile con il grado di sicurezza;', 'scegliere la sezione di tirante, perno e colonnine.'], argomenti: 'Sollecitazioni semplici: trazione, compressione, taglio. Prova di trazione.', prima: 'Peso e massa, area del cerchio.' };
export const TESTI = {
  obiettivo: 'Scopri quale pezzo cede, poi rifai il telaio: deve reggere 3 volte il carico.', domanda: 'Il telaio nuovo reggerà 3 volte il carico?', pulsante: 'Aumenta il carico', finisciProva: 'Finisci la prova di carico.',
  adesso: {
    carica: 'Tira la leva della pressa verso il basso, o tieni premuto «Carica», finché qualcosa cede.', accusa: 'Guarda la rottura. Come lavorava il pezzo che ha ceduto?', smonta: 'Guarda il pezzo rotto, poi premi «Rifai il telaio».',
    str: { peso: 'Premi «Targhetta del carico»: quanto pesa?', calibro: 'Premi «Calibro sulla provetta»: che diametro ha?', prova: 'Premi «Prova di trazione»: il materiale non ha cartellino, va provato.' },
    tira: 'Gira il volantino, o tieni premuto «Tira», finché la provetta si spezza.', segna: 'Trascina il cursore sul punto più alto del diagramma, poi premi «Segna».',
    scommetti: 'Prima di montare, scegli che cosa succederà.', allinea: 'Il foro non è in linea: alza o abbassa l’occhiello.', infila: 'I fori sono in linea. Spingi dentro il perno.', avvia: 'Il telaio è montato. Inizia la prova di carico.', durata: 'Tieni premuto «Aumenta il carico» fino a 3 volte.', vaiCollauda: 'I pezzi sono scelti. Apri Collauda.'
  },
  esiti: { ok: { t: 'Telaio promosso', d: 'Ha retto 3 volte il carico senza rompersi.' }, trazione: { t: 'Il tirante si è strappato', d: 'Le fibre erano tirate oltre il carico di rottura: prima la sezione si è ristretta, poi si è spezzata.' }, taglio: { t: 'Il perno è stato tranciato', d: 'La forza era parallela alla sezione: il perno si è tagliato in due punti, come con le cesoie.' }, compressione: { t: 'Una colonnina si è schiacciata', d: 'Il materiale era compresso oltre il limite: il tubo si è rigonfiato e ha ceduto.' } },
  rimedi: { trazione: 'Prendi un tirante di diametro maggiore.', taglio: 'Prendi un perno di diametro maggiore.', compressione: 'Prendi colonnine con sezione maggiore.' },
  aiuti: { inizio: ['Guarda la direzione della forza rispetto alla rottura.', 'Sezione ristretta: trazione. Taglio netto e scalino: taglio. Rigonfiamento: compressione.', 'Principio: σ è perpendicolare alla sezione, τ è parallela.'], scelta: ['Ogni pezzo ha la sua forza: non tutti portano l’intero carico.', 'Il perno si taglia in due sezioni, le colonnine sono due.', 'Principio: S = F / σ. Con metà forza basta metà sezione.'], montaggio: ['Il perno passa solo se i fori sono in linea.', 'Guarda i due cerchi: devono coincidere.', 'Principio: un perno forzato parte già danneggiato.'] }
};
export const SCHEDE = [
  { t: 'Trazione e compressione', d: 'La forza è perpendicolare alla sezione: tira o schiaccia le fibre.', f: 'σ = F / S' }, { t: 'Taglio', d: 'La forza è parallela alla sezione. In una sezione circolare piena la tensione massima è 4/3 della media.', f: 'τ = (4/3) · T / S' },
  { t: 'Prova di trazione', d: 'Si tira una provetta fino a romperla. Il punto più alto del diagramma dà il carico di rottura.', f: 'R_m = F_max / S₀' }, { t: 'Tensioni ammissibili', d: 'Il materiale deve lavorare lontano dalla rottura: qui il grado di sicurezza è 3.', f: 'σ_ams = R_m / 3     τ_ams = σ_ams / √3' },
  { t: 'Come si divide la forza', d: 'Il tirante porta tutto. Il perno ha due sezioni di taglio e le colonnine sono due: ognuna porta metà.', f: 'T = F / 2' }, { t: 'Allungamento elastico', d: 'Finché la tensione è bassa il tirante si allunga in proporzione e poi torna come prima.', f: 'ΔL = F · L / (S · E)' },
  { t: 'Che cosa abbiamo semplificato', d: 'Le colonnine sono corte: non si considera l’inflessione laterale. La rottura a compressione è presa uguale a quella a trazione. Nel diagramma la parte elastica è disegnata più larga del vero. Le deformazioni nella scena sono ingrandite.', f: '' }
];
