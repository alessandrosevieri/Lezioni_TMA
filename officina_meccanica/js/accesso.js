// Quali lezioni vedono gli studenti: lo decide il link preparato nella pagina docente.
export const LEZIONI = [
  { id: 'gru', titolo: 'La gru da officina', sotto: 'Estrai il motore senza ribaltare la gru e senza piegare il braccio.', temi: 'Baricentro, momenti, flessione', url: 'officina_meccanica/index.html', dati: './missioni/gru-dati.js' },
  { id: 'albero', titolo: 'L’albero con puleggia', sotto: 'Scopri perché si spezza e costruiscine uno che duri.', temi: 'Flessione e torsione insieme, fatica', url: 'officina_meccanica/albero.html', dati: './missioni/albero-dati.js' },
  { id: 'cuscinetti', titolo: 'Il cuscinetto che canta', sotto: 'Ascolta la macchina, trova il guasto e scegli i cuscinetti giusti.', temi: 'Cuscinetti, reazioni, durata, montaggio', url: 'officina_meccanica/cuscinetti.html', dati: './missioni/cuscinetti-dati.js' },
  { id: 'cinghie', titolo: 'La cinghia che fischia', sotto: 'Scegli pulegge e cinghie, montale e tendile alla forza giusta.', temi: 'Rapporto, lunghezza, avvolgimento, numero di cinghie, tensione', url: 'officina_meccanica/cinghie.html', dati: './missioni/cinghie-dati.js' },
  { id: 'ingranaggi', titolo: 'Il riduttore che perde un dente', sotto: 'Trova la ruota rotta e monta un ingranaggio che regga.', temi: 'Modulo, numero di denti, interasse, forza sul dente, gioco', url: 'officina_meccanica/ingranaggi.html', dati: './missioni/ingranaggi-dati.js' },
  { id: 'frizione', titolo: 'La ruota che scivola', sotto: 'Premi, misura e regola due ruote di frizione finché tengono.', temi: 'Aderenza, forza premente, effetto cuneo, velocità periferica', url: 'officina_meccanica/frizione.html', dati: './missioni/frizione-dati.js' },
  { id: 'trazione', titolo: 'Il pezzo che cede', sotto: 'Spezza una provetta, poi scegli tirante, perno e colonnine.', temi: 'Trazione, compressione, taglio, prova di trazione', url: 'officina_meccanica/trazione.html', dati: './missioni/trazione-dati.js' },
  { id: 'flessione', titolo: 'La chiave che si torce', sotto: 'Costruisci una chiave che stringa senza piegarsi e senza torcersi.', temi: 'Momento, flessione, torsione, moduli di resistenza', url: 'officina_meccanica/flessione.html', dati: './missioni/flessione-dati.js' },
  { id: 'pneumatica', titolo: 'Il cilindro che si ferma', sotto: 'Collega i tubi, dai aria e regola uno spintore che lavori davvero.', temi: 'Pressione, forza dei cilindri, valvole, velocità, consumo d’aria', url: 'officina_meccanica/pneumatica.html', dati: './missioni/pneumatica-dati.js' },
  { id: 'paranco', titolo: 'Il carico che non sale', sotto: 'Passa la fune fra le carrucole e solleva un motore con una mano.', temi: 'Leva, carrucole, paranco, verricello, funi', url: 'officina_meccanica/paranco.html', dati: './missioni/paranco-dati.js' },
  { id: 'martinetto', titolo: 'La macchina che scende', sotto: 'Alza una macchina con la leva e tienila su con una vite.', temi: 'Leva, piano inclinato, vite, attrito', url: 'officina_meccanica/martinetto.html', dati: './missioni/martinetto-dati.js' },
  { id: 'puntone', titolo: 'Il puntone che si piega', sotto: 'Scegli un puntone, mettilo a piombo e caricalo.', temi: 'Carico di punta, snellezza, metodo ω', url: 'officina_meccanica/puntone.html', dati: './missioni/puntone-dati.js' },
  { id: 'bronzina', titolo: 'La bronzina che fuma', sotto: 'Scegli la bronzina e raschiala finché il perno appoggia bene.', temi: 'Perni, pressione specifica, riscaldamento', url: 'officina_meccanica/bronzina.html', dati: './missioni/bronzina-dati.js' },
  { id: 'guarnizioni', titolo: 'Il cilindro che perde olio', sotto: 'Scegli la guarnizione e infilala senza tagliarla.', temi: 'Guarnizioni, estrusione, materiali, rugosità', url: 'officina_meccanica/guarnizioni.html', dati: './missioni/guarnizioni-dati.js' },
  { id: 'catena', titolo: 'La catena che salta', sotto: 'Scegli la catena, tagliala alla maglia giusta e falla girare.', temi: 'Catene a rulli, pignoni, numero di maglie', url: 'officina_meccanica/catena.html', dati: './missioni/catena-dati.js' },
  { id: 'riduttore', titolo: 'Il carico che torna giù', sotto: 'Scegli il riduttore, metti l’olio e tieni su il carico.', temi: 'Rotismi, riduttori, vite senza fine, rendimento', url: 'officina_meccanica/riduttore.html', dati: './missioni/riduttore-dati.js' },
  { id: 'fresatura', titolo: 'La fresa che si rovina', sotto: 'Scegli fresa, giri e avanzamento, poi azzerala sul pezzo.', temi: 'Velocità di taglio, avanzamento, potenza, usura', url: 'officina_meccanica/fresatura.html', dati: './missioni/fresatura-dati.js' },
  { id: 'rettifica', titolo: 'La mola che brucia', sotto: 'Scegli la mola, provala dal suono e ravvivala.', temi: 'Mole, grana, velocità periferica, sicurezza', url: 'officina_meccanica/rettifica.html', dati: './missioni/rettifica-dati.js' },
  { id: 'cicli', titolo: 'Il ciclo che si blocca', sotto: 'Trova il guasto e insegna di nuovo il ciclo alla macchina.', temi: 'Cicli pneumatici, segnali bloccanti, cascata, PLC', url: 'officina_meccanica/cicli.html', dati: './missioni/cicli-dati.js' },
  { id: 'oleodinamica', titolo: 'La pressa senza forza', sotto: 'Scegli cilindro e pompa, togli l’aria e tara la valvola.', temi: 'Pressione, portata, pompe, perdite, valvola di massima', url: 'officina_meccanica/oleodinamica.html', dati: './missioni/oleodinamica-dati.js' },
  { id: 'calore', titolo: 'La vasca che non scalda', sotto: 'Cerca con la termocamera dove scappa il calore.', temi: 'Calore specifico, conduzione, convezione, irraggiamento', url: 'officina_meccanica/calore.html', dati: './missioni/calore-dati.js' },
  { id: 'combustione', titolo: 'La caldaia che fuma', sotto: 'Scegli il bruciatore e regola l’aria guardando la fiamma.', temi: 'Potere calorifico, aria teorica, fumi, rendimento', url: 'officina_meccanica/combustione.html', dati: './missioni/combustione-dati.js' },
  { id: 'gas', titolo: 'Il banco ad aria che affonda', sotto: 'Prevedi che cosa fa l’aria chiusa: peso, sole, colpi.', temi: 'Isoterma, isobara, isocora, adiabatica, primo principio', url: 'officina_meccanica/gas.html', dati: './missioni/gas-dati.js' },
  { id: 'motori', titolo: 'Il motore che batte', sotto: 'Scegli la compressione e metti in fase con la lampada.', temi: 'Cicli Otto e Diesel, rendimento, detonazione, anticipo', url: 'officina_meccanica/motori.html', dati: './missioni/motori-dati.js' },
  { id: 'vapore', titolo: 'La turbina che si rovina', sotto: 'Regola l’impianto e avvia la linea senza colpi d’ariete.', temi: 'Vapore, calore latente, ciclo Rankine, condensatore', url: 'officina_meccanica/vapore.html', dati: './missioni/vapore-dati.js' },
  { id: 'cncfresa', titolo: 'Il programma che sbaglia strada', sotto: 'Correggi un programma ISO e azzera la macchina con il tastatore.', temi: 'CNC, linguaggio ISO, zeri, compensazione, parametri di taglio', url: 'officina_meccanica/cncfresa.html', dati: './missioni/cncfresa-dati.js' },
  { id: 'cnctornio', titolo: 'Il tornio che accelera', sotto: 'Metti un limite ai giri, poi misura e correggi la quota.', temi: 'Tornio CNC, G96, rugosità, potenza, correttori', url: 'officina_meccanica/cnctornio.html', dati: './missioni/cnctornio-dati.js' },
  { id: 'statistica', titolo: 'Le spine che non entrano', sotto: 'Misura un campione, leggi la forma e registra la macchina.', temi: 'Istogramma, media, scarto quadratico, Gauss, scarti', url: 'officina_meccanica/statistica.html', dati: './missioni/statistica-dati.js' }
];
const Q = new URLSearchParams(location.search), noto = id => LEZIONI.some(l => l.id === id);
// La scelta del docente viaggia nel link: «gru-albero_20270120» = gru subito, albero dal 20 gennaio 2027.
export const oggi = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
export const scrivi = v => v.map(x => x.dal ? x.id + '_' + x.dal : x.id).join('-');
export const leggi = t => String(t || '').split('-').map(x => { const [id, dal] = x.split('_'); return { id, dal: /^\d{8}$/.test(dal || '') ? +dal : 0 }; }).filter(x => noto(x.id));
export const aperte = t => leggi(t).filter(x => x.dal <= oggi()).map(x => x.id);
const ricorda = { leggi() { try { return localStorage.getItem('off.scelta'); } catch { return null; } }, scrivi(t) { try { localStorage.setItem('off.scelta', t); } catch { /* niente memoria: resta il link */ } } };
// Testo della scelta: dal link, altrimenti dall'ultimo link aperto su questo dispositivo.
export const scelta = () => { if (Q.has('lezioni')) { const t = scrivi(leggi(Q.get('lezioni'))); if (t && !Q.has('anteprima')) ricorda.scrivi(t); return t; } return ricorda.leggi(); };
// Regola fissa: senza link si vedono tutte le lezioni, anche quelle aggiunte in futuro a LEZIONI. Con un link, solo quelle scelte e già aperte.
export async function visibili() { const t = scelta(); return t === null ? LEZIONI.map(l => l.id) : aperte(t); }
// Una missione si apre se è fra quelle visibili, oppure da un link del docente o di una sfida.
export async function consenti(id) {
  import('./segnala.js').then(m => m.pulsanteSegnala(id));                                       // «Segnala» c'è sempre, anche in verifica
  if (Q.has('incarico') || Q.has('sfida') || Q.has('docente')) return true; if ((await visibili()).includes(id)) return true;
  document.body.innerHTML = '<main style="max-width:460px;margin:18vh auto;padding:0 20px"><h1 style="font-size:23px;margin:0 0 8px">Questa lezione non è ancora aperta</h1><p style="color:#b3babc">Usa l’ultimo link che ti ha mandato il docente.</p><p><a style="color:#f29a2e" href="../">Vai alle lezioni aperte</a></p></main>'; return false;
}
