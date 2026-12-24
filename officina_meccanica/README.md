# Officina meccanica

Simulazioni di officina per la classe terza. Missioni:

- **La gru da officina**: baricentro, momenti, ribaltamento, flessione del braccio
- **L’albero con puleggia**: flesso-torsione, momento ideale, fatica, freccia

- `index.html`: la gru
- `albero.html`: l’albero con puleggia
- `../docente.html`: lezioni visibili e prove

## Pubblicare con GitHub Pages
Le istruzioni sono nel README principale del repository.

Aprire `index.html` con un doppio clic non basta: i moduli JavaScript funzionano solo da un indirizzo web.

## Correggere testi e valori
Tutto è in `js/missioni/` (`gru-dati.js` e `albero-dati.js`): testi, aiuti, margini richiesti, costi, materiali. Dopo una modifica: `node test/fisica.test.mjs` e `node test/albero.test.mjs`.

| Cartella | Contenuto |
|---|---|
| `js/fisica` | equazioni e generatore degli incarichi, senza grafica |
| `js/grafica` | officina, veicolo, gru e motore |
| `js/missioni` | testi e dati correggibili |
| `js/blocco.js` | passi del calcolo e riconoscimento degli errori |
| `js/sfida.js` | link della sfida |
| `test` | prove numeriche della fisica |

## Semplificazioni dichiarate
**Albero:** si trascurano il peso dell’albero, il taglio e, nel calcolo guidato, il peso della puleggia. Cave e spigoli sono compresi in un limite di fatica ridotto (un quarto di R_m). La curva di fatica è semplificata.

**Gru:**
- Nei calcoli si trascurano il peso del braccio, i giochi e lo sbandamento laterale.
- I tubi hanno spigoli vivi: i valori di catalogo sono un po’ più bassi.
- Il colpo sul giunto del pavimento è un aumento breve del carico fino a 1,5 volte.
- Lo snervamento forma una cerniera all’attacco del cilindro.
- In officina si usano solo gru marcate CE, entro i limiti del manuale. La zavorra aggiunta serve a studiare i momenti, non è una procedura di lavoro.

## Dati e privacy
Nessun server e nessun account. Sul dispositivo restano solo livello, lavori fatti e soprannome facoltativo. Il punteggio nel link di una sfida si può falsificare: va bene per giocare, non per i voti.

Grafica: [Three.js](https://threejs.org), licenza MIT, in `js/vendor`.
