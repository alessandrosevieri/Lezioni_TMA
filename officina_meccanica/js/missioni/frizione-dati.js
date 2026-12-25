// DATI E TESTI DELLA MISSIONE «LA RUOTA CHE SCIVOLA». Si può correggere senza toccare il resto.
export const DATI = {
  ore: 2000, montaggiMax: 4, sicurezza: 1.3, tolleranzaGiri: .03, corsa: 1.5, seno: .342,   // gola con semiapertura 20°
  // Rivestimento della ruota motrice contro ghisa: aderenza f, pressione ammessa q (N per mm di larghezza), costo. Valori tipici
  materiali: { ghisa: { nome: 'Ghisa', f: .12, q: 90, eur: 6 }, cuoio: { nome: 'Cuoio', f: .25, q: 30, eur: 14 }, gomma: { nome: 'Gomma', f: .45, q: 14, eur: 11 } },
  larghezze: [20, 30, 40, 50, 60, 80], diametri: [80, 100, 120, 140, 150, 160, 180, 200, 220, 240, 250, 280, 300, 320, 350, 360, 400],
  molla: 40,                                                        // rigidezza della molla, N/mm
  riparazione: { slitta: 70, consuma: 90, perni: 140, giri: 40 }
};
export const MACCHINE = [{ id: 'betoniera', t: 'La betoniera del cantiere', nome: 'betoniera' }, { id: 'burattatrice', t: 'La burattatrice dei pezzi stampati', nome: 'burattatrice' }];
export const SCOPO = { breve: 'Scopo: far trasmettere potenza a due ruote premute una contro l’altra.', saprai: ['calcolare velocità periferica e forza tangenziale;', 'trovare la forza premente con il coefficiente di aderenza;', 'scegliere rivestimento, gola e larghezza;', 'regolare la molla alla forza calcolata.'], argomenti: 'Ruote di frizione, aderenza, effetto cuneo.', prima: 'Potenza, giri al minuto, rapporto fra due diametri.' };
export const TESTI = {
  obiettivo: 'Trova perché scivola, rifai le ruote e falle lavorare 2.000 ore.', domanda: 'Con la molla regolata bene, lavorerà 2.000 ore?', pulsante: 'Fai lavorare la macchina', finisciProva: 'Finisci la prova di lavoro.',
  adesso: {
    premi: 'Trascina la leva verso destra: premi la ruota contro il tamburo e guarda se lo trascina.', strofina: 'Lascia la leva. Strofina il dito sulla ruota ferma: è asciutta o unta?', accusa: 'Perché scivola?', smonta: 'Guarda la ruota vecchia, poi premi «Rifai le ruote».',
    str: { targa: 'Premi «Targhetta motore»: potenza e giri.', macchina: 'Premi «Targhetta macchina»: a che velocità deve girare?', interasse: 'Premi «Metro fra gli assi»: quanto distano?', perni: 'Premi «Targhetta supporti»: quanta forza reggono?', tabella: 'Premi «Tabella rivestimenti»: aderenza e pressione ammessa.' },
    scommetti: 'Prima di montare, scegli che cosa succederà.', stringi: 'Stringi la molla: gira il volantino finché la forza è quella calcolata.', allenta: 'Molla troppo stretta: allenta un poco.', avvia: 'La molla è regolata. Avvia la macchina.', durata: 'Tieni premuto «Fai lavorare la macchina»: le ore scorrono veloci.', vaiCollauda: 'Le ruote sono scelte. Apri Collauda.'
  },
  esiti: { ok: { t: 'Lavoro fatto', d: '2.000 ore senza slittare, alla velocità giusta.' }, slitta: { t: 'La ruota slitta', d: 'La molla premeva poco: la forza di aderenza f·R era più piccola della forza da trasmettere.' }, consuma: { t: 'Rivestimento consumato', d: 'La forza premente era concentrata su poca larghezza: il rivestimento si è schiacciato e strappato.' }, perni: { t: 'Supporti rovinati', d: 'La forza premente carica gli alberi: era più di quella che i supporti reggono.' }, giri: { t: 'Velocità sbagliata', d: 'Le ruote tengono, ma la macchina non gira alla velocità richiesta.' } },
  rimedi: { slitta: 'Stringi di più la molla: serve R = 1,3 · T/f.', consuma: 'Prendi ruote più larghe, oppure un rivestimento che regge più pressione.', perni: 'Serve meno forza premente: più aderenza, una gola o una ruota motrice più grande.', giri: 'Controlla il rapporto i = D₂/D₁.' },
  aiuti: { inizio: ['Una ruota unta scivola anche se premi forte.', 'Se premendo di più trascina, il problema era la molla.', 'Principio: la forza trasmessa non supera mai f · R.'], scelta: ['Ruota più grande: corre di più e serve meno forza.', 'La gola a cuneo moltiplica l’aderenza per circa 3.', 'Principio: P = T · v, poi R = T / f.'], montaggio: ['Leggi la forza sulla scala della molla.', 'Poca forza: slitta. Troppa: soffrono supporti e rivestimento.', 'Principio: la molla spinge in proporzione a quanto è schiacciata.'] }
};
export const SCHEDE = [
  { t: 'Come trasmettono il moto', d: 'Due ruote premute si trascinano per aderenza. Girano in verso opposto, con la stessa velocità periferica.', f: 'i = n₁/n₂ = D₂/D₁     v = π·D₁·n₁/60' }, { t: 'Forza da trasmettere', d: 'La potenza è forza per velocità. Più la ruota corre, meno forza serve.', f: 'T = P / v' }, { t: 'Forza premente', d: 'Il contatto trasmette al massimo f · R. Si prende un margine di 1,3.', f: 'R = 1,3 · T / f' },
  { t: 'Effetto cuneo', d: 'Nella ruota scanalata premono i fianchi della gola: con α = 20° l’aderenza conta circa 3 volte tanto.', f: 'f* = f / sen α' }, { t: 'Larghezza', d: 'La forza premente si distribuisce sulla larghezza. Ogni rivestimento regge una pressione q.', f: 'b = R / q' },
  { t: 'Che cosa abbiamo semplificato', d: 'Aderenza costante e ruote asciutte. Con la gola abbiamo usato la stessa pressione ammessa delle ruote lisce. I valori di f e q sono tipici: per un lavoro vero si usano quelli del fornitore. Le ore di durata con carichi sbagliati sono approssimate.', f: '' }
];
