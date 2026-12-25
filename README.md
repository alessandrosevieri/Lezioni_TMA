# Lezioni TMA

Simulazioni di officina per Tecnologie meccaniche e applicazioni.

- [La gru da officina](officina_meccanica/): baricentro, momenti, ribaltamento, flessione ([istruzioni](officina_meccanica/README.md))
- [L’albero con puleggia](officina_meccanica/albero.html): flessione e torsione insieme, fatica
- [Il cuscinetto che canta](officina_meccanica/cuscinetti.html): reazioni, durata, scelta e montaggio
- [La cinghia che fischia](officina_meccanica/cinghie.html): pulegge, cinghie trapezoidali e tensione
- [Il riduttore che perde un dente](officina_meccanica/ingranaggi.html): modulo, denti, forza sul dente, gioco
- [La ruota che scivola](officina_meccanica/frizione.html): aderenza, forza premente, pressione
- [Il pezzo che cede](officina_meccanica/trazione.html): prova di trazione, trazione, compressione, taglio
- [La chiave che si torce](officina_meccanica/flessione.html): momento, flessione, torsione
- [Il cilindro che si ferma](officina_meccanica/pneumatica.html): forza, valvole, velocità, consumo d’aria
- [Il carico che non sale](officina_meccanica/paranco.html): leva, carrucole, paranco, verricello, funi
- [La macchina che scende](officina_meccanica/martinetto.html): leva, piano inclinato, vite
- [Il puntone che si piega](officina_meccanica/puntone.html): carico di punta, metodo ω
- [La bronzina che fuma](officina_meccanica/bronzina.html): pressione specifica, riscaldamento
- [Il cilindro che perde olio](officina_meccanica/guarnizioni.html): guarnizioni, estrusione, materiali, rugosità
- [La catena che salta](officina_meccanica/catena.html): catene a rulli, pignoni, numero di maglie
- [Il carico che torna giù](officina_meccanica/riduttore.html): riduttori, rendimento, vite senza fine
- [La fresa che si rovina](officina_meccanica/fresatura.html): velocità di taglio, avanzamento, potenza, usura
- [La mola che brucia](officina_meccanica/rettifica.html): mole, velocità periferica, sicurezza
- [Il ciclo che si blocca](officina_meccanica/cicli.html): cicli pneumatici, segnali bloccanti, cascata, PLC
- [La pressa senza forza](officina_meccanica/oleodinamica.html): pressione, portata, pompe, valvola di massima
- [La vasca che non scalda](officina_meccanica/calore.html): calore specifico, isolamento, termocamera
- [La caldaia che fuma](officina_meccanica/combustione.html): combustibili, aria, fumi, rendimento
- [Il banco ad aria che affonda](officina_meccanica/gas.html): leggi dei gas, trasformazioni, primo principio
- [Il motore che batte](officina_meccanica/motori.html): cicli Otto e Diesel, compressione, anticipo
- [La turbina che si rovina](officina_meccanica/vapore.html): vapore, ciclo Rankine, condensatore

## Decidere che cosa vedono gli studenti
Tutto dalla pagina `docente.html?docente`: si spuntano le lezioni e si manda il link (o il QR). La scelta è scritta nel link, quindi non serve toccare GitHub. Chi apre il sito senza link vede l’elenco di `lezioni-visibili.json`, di solito vuoto.

## Vista studente e vista docente
**Regola fissa, da rispettare in ogni modifica:** l’area docente si apre solo se l’indirizzo contiene `?docente`.

- Indirizzo del docente: `https://alessandrosevieri.github.io/Lezioni_TMA/docente.html?docente`
- Il pulsante «Area docente» nella pagina iniziale compare solo con `?docente`.
- Senza `?docente`, `docente.html` porta alla vista studente, anche se il browser ricorda le classi del docente.
- I link per gli studenti (`?lezioni=`, `?incarico=`, `?sfida=`) non contengono mai `?docente`.

Non è una password: chi conosce l’indirizzo entra. I file con le soluzioni non sono nel sito.

Per pubblicare: *Settings → Pages → Deploy from a branch*, ramo `main`, cartella `/ (root)`.
