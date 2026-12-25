// DATI E TESTI DELLA MISSIONE «IL BANCO AD ARIA CHE AFFONDA». Si può correggere senza toccare il resto.
export const DATI = {
  giorni: 30, montaggiMax: 4, g: 9.81, p0: 1.013, gamma: 1.4, tolleranza: 3,                  // pressione atmosferica bar, esponente dell'adiabatica dell'aria, errore di livello ammesso mm
  alesaggi: [80, 100, 125, 160, 200, 250], altezze: [50, 80, 100, 150, 200, 250, 300, 400, 500], classi: { 4: 0, 6: 18, 10: 45, 16: 95 },   // classe del cilindro: bar relativi → €
  riparazione: { affonda: 40, sale: 30, sfiata: 90, dura: 60, storta: 20 }
};
export const PEZZI = ['un blocco motore', 'uno stampo', 'un cambio completo', 'un basamento'];
export const SCOPO = { breve: 'Scopo: scegliere e livellare un banco che sta su un cuscino d’aria chiusa.', saprai: ['passare da pressione relativa ad assoluta, e da °C a kelvin;', 'usare la legge di Boyle quando la temperatura non cambia;', 'prevedere quanto si espande l’aria scaldata a pressione costante;', 'prevedere quanto sale la pressione a volume bloccato;', 'capire perché l’aria compressa in fretta si scalda.'], argomenti: 'Isoterma, isobara, isocora, adiabatica, primo principio.', prima: 'Pressione, peso, area del cerchio, kelvin.' };
export const TESTI = {
  obiettivo: 'Scopri che cosa non va, poi rifai il cuscino d’aria per 30 giorni.', domanda: 'Il banco resterà a posto per 30 giorni?', pulsante: 'Fai passare i giorni', finisciProva: 'Finisci la prova del banco.',
  adesso: {
    posa: 'Tieni premuto «Cala il pezzo» e guarda banco, manometro e termometro.', aspetta: 'Guarda che cosa fa il banco.', accusa: 'Che cosa è successo all’aria?', smonta: 'Leggi che cosa non va, poi premi «Rifai il cuscino».',
    str: { bilancia: 'Premi «Bilancia»: quanto pesano banco e pezzo?', scheda: 'Premi «Scheda del banco»: quanto può muoversi?', termometro: 'Premi «Termometro»: quanto cambia l’officina?' },
    scommetti: 'Prima di provare, scegli che cosa succederà.', pompa: 'Pompa: trascina la maniglia su e giù finché il banco entra nel verde.', caldo: 'L’aria pompata è calda: aspetta che si raffreddi.', ancora: 'Raffreddandosi è scesa: pompa ancora un poco.', sfoga: 'Troppo alto: fai uscire un poco d’aria.', avvia: 'Banco a livello e aria fredda. Cala il pezzo.', durata: 'Tieni premuto «Fai passare i giorni».', vaiCollauda: 'Il cuscino è scelto. Apri Collauda.'
  },
  esiti: {
    ok: { t: 'Banco promosso', d: '30 giorni: cede quanto basta e resta a livello.' }, affonda: { t: 'Il banco è affondato', d: 'L’aria si è schiacciata troppo: a temperatura uguale, più pressione vuol dire meno volume.' }, sale: { t: 'Al sole il banco si è alzato', d: 'A peso uguale la pressione non cambia: scaldandosi, l’aria si espande.' }, sfiata: { t: 'La valvola di sicurezza ha sfiatato', d: 'Banco bloccato, volume fisso: scaldandosi, l’aria ha superato la pressione del cilindro.' },
    dura: { t: 'Il pezzo ha preso un colpo', d: 'Il cuscino è troppo corto: cede pochissimo e non frena il pezzo.' }, storta: { t: 'Il banco non era a livello', d: 'La quota di partenza era sbagliata, o l’aria era ancora calda.' }
  },
  rimedi: { affonda: 'Cuscino più basso, oppure cilindro più largo.', sale: 'Meno aria: cuscino più basso.', sfiata: 'Cilindro più largo, oppure classe di pressione più alta.', dura: 'Serve un cuscino più alto.', storta: 'Pompa, aspetta che l’aria si raffreddi, poi correggi.' },
  aiuti: { inizio: ['Guarda la quota e la valvola.', 'Banco basso: volume piccolo. Valvola che soffia: pressione alta.', 'Principio: per l’aria chiusa contano pressione, volume e temperatura.'], scelta: ['Più area, meno pressione.', 'Un cuscino alto si muove di più in tutti i casi.', 'Principio: p · V / T resta uguale. T in kelvin, p assoluta.'], montaggio: ['Pompare in fretta scalda l’aria.', 'Quando si raffredda, il banco scende da solo.', 'Principio: il lavoro della pompa diventa energia interna.'] }
};
export const SCHEDE = [
  { t: 'Pressione assoluta', d: 'Il manometro segna quella relativa. Per i gas serve l’assoluta: si aggiunge 1,013 bar.', f: 'p = 1,013 + 10 · m · g / A' }, { t: 'Kelvin', d: 'Nelle leggi dei gas la temperatura parte dallo zero assoluto.', f: 'T = t + 273,15' }, { t: 'Isoterma', d: 'Temperatura costante: compressione lenta, l’aria ha tempo di cedere calore.', f: 'p₁ · V₁ = p₂ · V₂' }, { t: 'Isobara', d: 'Pressione costante: il peso sul pistone non cambia e il volume è libero.', f: 'V₂ = V₁ · T₂ / T₁' }, { t: 'Isocora', d: 'Volume costante: il banco è bloccato e l’aria non può espandersi.', f: 'p₂ = p₁ · T₂ / T₁' },
  { t: 'Adiabatica', d: 'Compressione rapida: il calore non fa in tempo a uscire e l’aria si scalda.', f: 'p · V^1,4 = costante' }, { t: 'Primo principio', d: 'Il lavoro che fai sull’aria diventa energia interna: la temperatura sale. Poi quell’energia esce come calore.', f: 'ΔQ = ΔL + ΔU' }, { t: 'Sicurezza', d: 'Un cilindro in pressione è una molla carica: non smontarlo mai pieno. Non mettere le mani sotto un banco tenuto solo dall’aria.', f: '' },
  { t: 'Che cosa abbiamo semplificato', d: 'Aria come gas ideale, senza perdite né attriti. Il volume dei tubi è trascurato. Il tempo di raffreddamento è accorciato. L’oscillazione dopo la posa è solo accennata.', f: '' }
];
