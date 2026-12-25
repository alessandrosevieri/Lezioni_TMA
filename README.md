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
- [Il programma che sbaglia strada](officina_meccanica/cncfresa.html): CNC, linguaggio ISO, zeri, compensazione
- [Il tornio che accelera](officina_meccanica/cnctornio.html): tornio CNC, G96, rugosità, correttori
- [Le spine che non entrano](officina_meccanica/statistica.html): istogramma, media, scarto quadratico, Gauss
- [Il fermo che non finisce](officina_meccanica/gantt.html): Gantt, precedenze, cammino critico, PERT

## Che cosa vede chi apre il sito
- Senza link: tutte le lezioni. Una lezione nuova compare da sola appena è aggiunta all’elenco in `officina_meccanica/js/accesso.js`.
- Con un link `?lezioni=...`: solo le lezioni scelte lì, dalla data di apertura indicata. Il dispositivo ricorda l’ultimo link.
- I link `?incarico=` e `?sfida=` aprono direttamente quella prova.

Regola fissa, da rispettare in ogni modifica: le pagine degli studenti e questo README non contengono rimandi ad altre viste.

## Segnalare un problema
Il pulsante ⚑ è sempre presente, anche durante un compito. La segnalazione allega da sola lezione, dati e conti, senza nomi, e resta sul dispositivo finché non viene consegnata con un QR o un link. Quelle fatte durante un compito restano separate dalle altre. Nessun dato passa da un server.

Per pubblicare: *Settings → Pages → Deploy from a branch*, ramo `main`, cartella `/ (root)`.
