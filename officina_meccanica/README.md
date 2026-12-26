# Officina meccanica

Simulazioni di officina per la classe terza. Missioni:

- **La gru da officina**: baricentro, momenti, ribaltamento, flessione del braccio
- **L’albero con puleggia**: flesso-torsione, momento ideale, fatica, freccia
- **Il cuscinetto che canta**: reazioni, carico equivalente, durata, vincolato e libero, montaggio
- **La cinghia che fischia**: rapporto, lunghezza, avvolgimento, numero di cinghie, montaggio e tensione
- **Il riduttore che perde un dente**: rapporto, modulo, numero di denti, forza sul dente, gioco
- **La ruota che scivola**: aderenza, forza premente, rivestimenti, larghezza, molla
- **Il pezzo che cede**: prova di trazione, tirante, perno a taglio, colonnine compresse
- **La chiave che si torce**: braccio a flessione, gambo a torsione, moduli di resistenza
- **Il cilindro che si ferma**: forza del cilindro, valvole 3/2 e 5/2, collegamenti, velocità, consumo d’aria
- **Il carico che non sale**: tiri di fune, manovella, rendimento, fune con sicurezza 5
- **La macchina che scende**: leva con cuneo, angolo del filetto, attrito, vite irreversibile
- **Il puntone che si piega**: snellezza, vincoli, coefficiente ω, montaggio a piombo
- **La bronzina che fuma**: pressione specifica, prodotto p · v, materiali, raschiatura
- **Il cilindro che perde olio**: fluido, temperatura, estrusione, velocità, rugosità, montaggio del labbro
- **La catena che salta**: rapporto, forza nella catena, passo, file, numero pari di maglie
- **Il carico che torna giù**: tipi di riduttore, rendimento, irreversibilità, freno, livello dell’olio
- **La fresa che si rovina**: velocità di taglio, avanzamento per dente, passate, potenza, azzeramento sul pezzo
- **La mola che brucia**: abrasivo, grana, durezza, velocità periferica, prova del suono, ravvivatura
- **Il ciclo che si blocca**: segnali bloccanti, gruppi, selettori, PLC, tempo di ciclo, finecorsa
- **La pressa senza forza**: area, portata, cilindrata, tubo, potenza, spurgo, valvola di massima
- **La vasca che non scalda**: calore specifico, potenza, isolamento, coperchio, ponte termico
- **La caldaia che fuma**: potere calorifico, portata, aria teorica e reale, lettura della fiamma e dei fumi
- **Il banco ad aria che affonda**: pressione assoluta, isoterma, isobara, isocora, adiabatica, primo principio
- **Il motore che batte**: cilindrata, compressione, cicli Otto e Diesel, rendimento, anticipo
- **La turbina che si rovina**: vapore, ciclo Rankine, titolo, vuoto, avviamento della linea
- **Il programma che sbaglia strada**: fresatrice CNC, programma ISO, G41 e G42, zero pezzo
- **Il tornio che accelera**: tornio CNC, G96 e limite dei giri, rugosità, potenza, correttore
- **Le spine che non entrano**: istogramma, media, scarto quadratico, Gauss, registrazione della macchina
- **Il fermo che non finisce**: diagramma di Gantt, precedenze, cammino critico, margine, PERT
- **La pompa che si ferma sempre**: affidabilità, MTBF, parallelo, manutenzione
- **La pressa che mangia soldi**: ciclo di vita, costi, energia, rifiuti
- **Il carrello senza ruote**: distinta base, livelli, scorte, lotti
- **La barriera troppo vicina**: sicurezza, tempo di arresto, ripari
- **Il reparto che assorda**: rumore, decibel, esposizione, protezioni
- **Il perno troppo liscio**: rugosità, finitura, lubrificazione
- **Il perno che non entra**: tolleranze ISO, gioco, interferenza, micrometro
- **Il bullone che si allenta**: bulloni, attrito, serraggio, antisvitamento
- **La linguetta tranciata**: linguette, taglio, pressione, scanalati
- **Il giunto che si strappa**: giunti, fattore di servizio, allineamento
- **Il freno che non tiene**: freni e innesti, attrito, pressione, traferro
- **Il cordone che si apre**: saldatura, gola, corrente, velocità
- **La lamiera che si strappa**: rivetti, incollaggi, taglio, sezione netta
- **L’albero che si piega**: acciai, durezza, tempra, rinvenimento
- **La boccola che stringe**: plastiche, densità, dilatazione, scelta
- **La mensola che cede**: forze, vincoli, equilibrio, scomposizione
- **Il carrello che perde il carico**: moto, frenata, inerzia, attrito
- **La punta che si spezza**: foratura, velocità di taglio, avanzamento, trucioli
- **Il pezzo che vibra**: tornitura, forza di taglio, freccia, contropunta
- **Il compressore che non si ferma mai**: aria compressa, compressori, perdite, essiccatori
- **Il nastro fermo**: prova finale: forza, potenza, riduttore, aderenza, sicurezza

- `index.html`: la gru
- `albero.html`: l’albero con puleggia
- `cuscinetti.html`: i cuscinetti
- `cinghie.html`: le cinghie
- `ingranaggi.html`, `frizione.html`, `trazione.html`, `flessione.html`, `pneumatica.html`, `paranco.html`, `martinetto.html`, `puntone.html`, `bronzina.html`, `guarnizioni.html`, `catena.html`, `riduttore.html`, `fresatura.html`, `rettifica.html`, `cicli.html`, `oleodinamica.html`, `calore.html`, `combustione.html`, `gas.html`, `motori.html`, `vapore.html`, `cncfresa.html`, `cnctornio.html`, `statistica.html`, `gantt.html`, `affidabilita.html`, `ciclovita.html`, `distinta.html`, `sicurezza.html`, `rumore.html`, `rugosita.html`, `tolleranze.html`, `viti.html`, `linguette.html`, `giunti.html`, `freni.html`, `saldatura.html`, `chiodi.html`, `metalli.html`, `plastica.html`, `forze.html`, `moto.html`, `foratura.html`, `tornitura.html`, `aria.html`, `nastro.html`: le altre

## Pubblicare con GitHub Pages
Le istruzioni sono nel README principale del repository.

Aprire `index.html` con un doppio clic non basta: i moduli JavaScript funzionano solo da un indirizzo web.

## Correggere testi e valori
Tutto è in `js/missioni/` (`gru-dati.js`, `albero-dati.js`, `cuscinetti-dati.js`, `cinghie-dati.js`, `ingranaggi-dati.js`, `frizione-dati.js`, `trazione-dati.js`, `flessione-dati.js`): testi, aiuti, margini richiesti, costi, materiali. Dopo una modifica: `node test/fisica.test.mjs`, `node test/albero.test.mjs`, `node test/cuscinetti.test.mjs` e così via, un file per ogni missione.

| Cartella | Contenuto |
|---|---|
| `js/fisica` | equazioni e generatore degli incarichi, senza grafica |
| `js/grafica` | officina, veicolo, gru e motore |
| `js/missioni` | testi e dati correggibili |
| `js/officina-base.js` | motore comune delle missioni più recenti |
| `js/programma.js` | gruppi delle lezioni |
| `js/blocco.js` | passi del calcolo e riconoscimento degli errori |
| `js/sfida.js` | link della sfida |
| `test` | prove numeriche della fisica |

## Semplificazioni dichiarate
**Albero:** si trascurano il peso dell’albero, il taglio e, nel calcolo guidato, il peso della puleggia. Cave e spigoli sono compresi in un limite di fatica ridotto (un quarto di R_m). La curva di fatica è semplificata.

**Cinghie:** una sola sezione, SPZ. Portate e fattori C_γ e C_L sono valori tipici: per un lavoro vero si usa il catalogo del costruttore. La tensione segue il metodo dei cataloghi; le ore di durata con carichi sbagliati sono approssimate. Non c'è l'assestamento dopo la prima mezz'ora.

**Ruote dentate:** denti diritti, angolo di pressione 20°. Il carico di rottura per modulo è un valore tipico. Sotto 17 denti il pignone è sempre considerato sottotagliato. Usura e durata con gioco sbagliato sono approssimate.

**Ruote di frizione:** aderenza e carico per millimetro dei rivestimenti sono valori tipici. Non si calcola il riscaldamento.

**Trazione, compressione, taglio:** colonnine corte, senza carico di punta. Fori e filetti non indeboliscono il pezzo. La durata con grado di sicurezza basso è approssimata.

**Flessione e torsione:** braccio e gambo sono calcolati separati. Le deformazioni sullo schermo sono ingrandite. La durata con grado di sicurezza basso è approssimata.

**Pneumatica:** al ritorno il carrello è vuoto. La velocità cresce in proporzione all’apertura della vite. La molla del semplice effetto ha una forza tipica. I cicli prima del guasto sono approssimati.

**Paranco:** rendimento 0,95 per ogni tiro. Peso della fune e del bozzello trascurati. I carichi di rottura delle funi sono valori tipici. La corsa sullo schermo è in scala.

**Martinetto:** fianco del filetto piatto, attrito sempre 0,12, attrito sotto la testa trascurato. Bracci corti e sollevamenti ingranditi sullo schermo.

**Puntone:** acciaio S235, σ ammissibile 150 N/mm², incastri perfetti. Il carico di cedimento è legato alla verifica ω, non alla formula di Eulero. Piega e inclinazione ingrandite.

**Bronzina:** limiti p e p · v tipici. Temperatura e ore prima del guasto approssimate. Raschiatura abbreviata.

**Guarnizioni:** pressioni massime con e senza anello e limite di R_t sono valori tipici. Il gioco è sempre quello consigliato.

**Catena:** scelta con la forza e grado di sicurezza 10, non con i grafici di potenza del costruttore. Carichi di rottura tipici.

**Riduttore:** 0,98 per ogni coppia di ruote, rendimenti tipici per la vite. I denti nella scena mostrano il tipo di riduttore, non il numero vero. Su un argano vero il freno c’è sempre.

**Fresatura:** velocità di taglio e pressione di taglio sono valori tipici. Refrigerante e lunghezza d’ingresso della fresa trascurati. Pezzi prima dell’usura approssimati. Distanza del foglietto ingrandita.

**Rettifica:** abrasivo, grana e durezza consigliati sono valori tipici. Refrigerante, struttura e legante non considerati. Pezzi prima del difetto approssimati.

**Cicli:** una sola velocità per tutte le corse, nessuna fase contemporanea. Il PLC è mostrato come sequenza di passi, senza programma ladder.

**Oleodinamica:** attriti del cilindro e perdite nelle valvole trascurati, viscosità costante. Temperatura dell’olio e pressate prima del guasto approssimate.

**Calore:** liquido tutto alla stessa temperatura; lamiera e pezzi trascurati. I coefficienti di scambio con l’aria sono valori tipici. Il calcolo usa le dispersioni massime, quindi è prudente.

**Combustione:** poteri calorifici, aria teorica e prezzi tipici. Rendimento stimato da ossigeno e temperatura dei fumi. Monossido e ore prima del guasto approssimati.

**Gas:** aria come gas ideale, senza perdite né attriti. Il raffreddamento è accelerato.

**Motori:** aria come gas ideale. Limiti di compressione, calore per ciclo e quota reale del rendimento (0,6) sono valori tipici. Rapporto d’iniezione del Diesel fisso a 2.

**Vapore:** valori da tabella con errore sotto l’1%. Rendimento della turbina fisso a 0,80, lavoro della pompa trascurato.

**Velocità della scena:** ¼, ½ e normale cambiano solo la velocità con cui si guarda, non i risultati. La prima scena parte a metà.

**CNC fresatrice:** un solo utensile e un contorno esterno. Il tempo usa il profilo più un tratto di ingresso. La profondità disegnata è solo accennata.

**CNC tornio:** una passata di finitura e la sfacciatura. La rugosità è quella teorica, le righe disegnate sono ingrandite. Pressione di taglio e velocità sono valori tipici.

**Statistica:** dispersione gaussiana e usura regolare, con valori tipici. Al banco le 12 spine sono scelte in modo equilibrato, così la loro media è vicina a quella vera.

**Cuscinetti:** solo radiali rigidi a sfere. I fattori e e Y sono fissi per ogni incarico. I coefficienti C sono valori tipici: per un lavoro vero si usa il catalogo del costruttore. Lo sporco, l’acqua e un montaggio sbagliato riducono la durata con un fattore scelto per la simulazione.

**Gru:**
- Nei calcoli si trascurano il peso del braccio, i giochi e lo sbandamento laterale.
- I tubi hanno spigoli vivi: i valori di catalogo sono un po’ più bassi.
- Il colpo sul giunto del pavimento è un aumento breve del carico fino a 1,5 volte.
- Lo snervamento forma una cerniera all’attacco del cilindro.
- In officina si usano solo gru marcate CE, entro i limiti del manuale. La zavorra aggiunta serve a studiare i momenti, non è una procedura di lavoro.

## Dati e privacy
Nessun account. L’unica cosa che esce dal dispositivo è il testo di «Segnala», senza nomi. Sul dispositivo restano solo livello, lavori fatti e soprannome facoltativo. Il punteggio nel link di una sfida si può falsificare: va bene per giocare, non per i voti.

Grafica: [Three.js](https://threejs.org), licenza MIT, in `js/vendor`.
