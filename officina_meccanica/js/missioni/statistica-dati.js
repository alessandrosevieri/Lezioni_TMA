// DATI E TESTI DELLA MISSIONE «LE SPINE CHE NON ENTRANO». Si può correggere senza toccare il resto.
export const DATI = {
  lotto: 10000, montaggiMax: 4, campione: 50, classe: 1, minimo: 12, tolReg: 1.2,               // pezzi del lotto, spine misurate, ampiezza della classe in centesimi, spine minime prima di partire, errore di registrazione ammesso (centesimi)
  // tutto in centesimi di mm. s: dispersione della macchina; u: deriva per usura ogni 100 pezzi; t: secondi a pezzo
  macchine: { vecchio: { nome: 'Tornio automatico', s: 3.8, u: .9, t: 9, eur: 0 }, cnc: { nome: 'Tornio CNC', s: 2.2, u: .6, t: 11, eur: 210 }, preciso: { nome: 'CNC di precisione', s: 1.4, u: .4, t: 15, eur: 480 }, rettifica: { nome: 'Rettifica senza centri', s: .7, u: .15, t: 24, eur: 950 } },
  cambi: [100, 200, 300, 500, 800, 1200], fermo: 180, registri: Array.from({ length: 25 }, (_, i) => i - 12),   // pezzi fra due cambi utensile, secondi per cambiarlo, correzioni possibili in centesimi
  riparazione: { spostata: 90, larga: 90, usura: 90, lenta: 30 }
};
export const USI = ['le cerniere', 'i riduttori', 'le pompe', 'i carrelli'];
export const SCOPO = { breve: 'Scopo: capire da un campione se la macchina lavora bene, e correggerla.', saprai: ['costruire un istogramma;', 'calcolare media e scarto quadratico medio;', 'prevedere la percentuale di scarti con la curva di Gauss;', 'distinguere una media spostata da troppa dispersione;', 'decidere ogni quanti pezzi cambiare l’utensile.'], argomenti: 'Campione, istogramma, media, σ, Gauss, controllo qualità.', prima: 'Tolleranze, percentuali, radice quadrata.' };
export const TESTI = {
  obiettivo: 'Scopri perché le spine non entrano, poi registra la macchina per 10.000 pezzi.', domanda: 'Il lotto da 10.000 avrà pochi scarti?', pulsante: 'Produci il lotto', finisciProva: 'Finisci di produrre il lotto.',
  adesso: {
    prendi: 'Trascina le spine nel comparatore: ognuna va nella sua colonna.', accusa: 'Guarda la forma: che cosa non va?', smonta: 'Leggi che cosa non va, poi premi «Registra la macchina».',
    str: { campione: 'Premi «Tabella delle 50 spine»: somme già fatte.', disegno: 'Premi «Disegno della spina»: quanto può variare?', turno: 'Premi «Scheda del turno»: quanto tempo c’è?' },
    scommetti: 'Prima di provare, scegli che cosa succederà.', prime: 'Prendi le prime spine: servono almeno 12 per giudicare.', registra: 'Le colonne sono spostate: gira la vite di registro.', ancora: 'Dopo la vite servono spine nuove: misurane altre 12.', avvia: 'Il gruppo è centrato. Avvia il lotto.', durata: 'Tieni premuto «Produci il lotto»: i pezzi scorrono veloci.', vaiCollauda: 'La macchina è scelta. Apri Collauda.'
  },
  esiti: {
    ok: { t: 'Lotto promosso', d: 'Quasi tutte le spine sono in tolleranza.' }, spostata: { t: 'Il lotto è spostato', d: 'La campana è stretta, ma il centro non è al posto giusto: gli scarti sono tutti da una parte.' }, larga: { t: 'Le spine sono troppo diverse', d: 'La campana è centrata ma larga: scarti da tutte e due le parti.' }, usura: { t: 'L’utensile si è consumato troppo', d: 'I primi pezzi erano buoni, poi il diametro è cresciuto fino a uscire.' }, lenta: { t: 'Il lotto non è finito', d: 'Le spine sono buone, ma la macchina è troppo lenta per il turno.' }
  },
  rimedi: { spostata: 'Correggi il registro: la media deve cadere al centro della tolleranza.', larga: 'Spostare la media non basta: serve una macchina più precisa.', usura: 'Cambia l’utensile più spesso.', lenta: 'Cambia l’utensile meno spesso, o prendi una macchina più veloce.' },
  aiuti: { inizio: ['Guarda dove sta il gruppo e quanto è largo.', 'Le righe rosse sono i limiti della tolleranza.', 'Principio: la media dice dove, σ dice quanto si sparpagliano.'], scelta: ['Se la media è spostata, basta il registro.', 'Se 3 σ non ci stanno, il registro non basta.', 'Principio: fra media −3σ e media +3σ cadono 99,73 pezzi su 100.'], montaggio: ['Una spina sola non dice niente.', 'Guarda la media di almeno 12.', 'Principio: più grande è il campione, più è sicura la media.'] }
};
export const SCHEDE = [
  { t: 'Istogramma', d: 'Ogni spina va nella colonna della sua classe. L’altezza è la frequenza.', f: '' }, { t: 'Media', d: 'Per far prima si contano gli scarti c dal nominale, in centesimi. f sono le spine di ogni colonna.', f: 'x̄ = Σ(f · c) / N' }, { t: 'Scarto quadratico medio', d: 'Dice quanto si sparpagliano.', f: 'σ = √(Σ(f · c²) / N − x̄²)' }, { t: 'Curva di Gauss', d: 'Entro ±1σ cade il 68,27%, entro ±2σ il 95,45%, entro ±3σ il 99,73%.', f: '' }, { t: 'Scarti', d: 'Si conta quanti σ ci sono fra media e limite, poi si legge la tabella.', f: 'z = (limite − x̄) / σ     scarti = 50% − tabella(z)' },
  { t: 'Forma', d: 'Due gobbe: due utensili registrati diversi. Piatta: usura. Storta: giochi nella macchina.', f: '' }, { t: 'Usura', d: 'L’utensile si consuma e il diametro cresce piano piano, finché non lo cambi.', f: '' }, { t: 'Che cosa abbiamo semplificato', d: 'La dispersione della macchina è una curva di Gauss, l’usura fa crescere il diametro in modo regolare. Dispersioni, derive e tempi sono valori tipici. Al banco le 12 spine sono scelte in modo equilibrato, così la media è vicina a quella vera.', f: '' }
];
