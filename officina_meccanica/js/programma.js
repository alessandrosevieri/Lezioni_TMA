// Il programma: moduli e unità del libro, e dove stanno le missioni. Si corregge qui, senza toccare altro.
// Gruppi mostrati a studenti e docente. Ogni missione sta in un gruppo solo.
export const GRUPPI = [
  { t: 'Statica', dove: 'Modulo E, unità E1', l: ['gru'] },
  { t: 'Trasmissione del moto', dove: 'Modulo F, unità F1', l: ['ingranaggi', 'frizione', 'cinghie'] },
  { t: 'Resistenza dei materiali', dove: 'Fuori dall’indice', l: ['trazione', 'flessione', 'albero'] },
  { t: 'Supporti e cuscinetti', dove: 'Fuori dall’indice', l: ['cuscinetti'] }
];
// p: [codice, argomento, missioni che lo usano]. testo: true se la lezione scritta c'è già.
export const PROGRAMMA = [
  { m: 'A', t: 'Sicurezza', u: [
    { u: 'A1', t: 'Antinfortunistica', p: [['A1.1', 'Rischi e segnaletica'], ['A1.2', 'Elettricità e incendio'], ['A1.3', 'Rischio chimico'], ['A1.4', 'Protezione individuale'], ['A1.5', 'Rischi alle macchine utensili'], ['A1.6', 'Direttiva macchine']] },
    { u: 'A2', t: 'Sicurezza e salute', p: [['A2.1', 'Fattori di rischio'], ['A2.2', 'Valutazione dei rischi'], ['A2.3', 'Stress da lavoro'], ['A2.4', 'Rischi di macchine e attrezzature'], ['A2.5', 'Gestione della sicurezza'], ['A2.6', 'Leggi'], ['A2.7', 'Enti di controllo'], ['A2.8', 'Testo unico 81/2008'], ['A2.9', 'Titoli del testo unico'], ['A2.10', 'Emissioni e rifiuti']] }] },
  { m: 'B', t: 'Finitura e tolleranze', u: [
    { u: 'B1', t: 'Finitura superficiale', p: [['B1.1', 'Rugosità'], ['B1.2', 'Zigrinature']] },
    { u: 'B2', t: 'Tolleranze', p: [['B2.1', 'Tolleranze dimensionali'], ['B2.2', 'Sistema di tolleranze'], ['B2.3', 'Calcolo delle quote'], ['B2.4', 'Accoppiamenti'], ['B2.5', 'Elementi conici'], ['B2.6', 'Tolleranze geometriche'], ['B2.7', 'Tolleranze generali']] }] },
  { m: 'C', t: 'Collegamenti', u: [
    { u: 'C1', t: 'Collegamenti amovibili', p: [['C1.1', 'Viti e bulloni'], ['C1.2', 'Chiavette e linguette'], ['C1.3', 'Profili scanalati'], ['C1.4', 'Perni e spine', ['trazione']], ['C1.5', 'Giunti'], ['C1.6', 'Innesti e frizioni', , true], ['C1.7', 'Freni'], ['C1.8', 'Calettatori e limitatori di coppia']] },
    { u: 'C2', t: 'Collegamenti fissi', p: [['C2.1', 'Saldature'], ['C2.2', 'Chiodature'], ['C2.3', 'Incollaggio']] }] },
  { m: 'D', t: 'Materiali', u: [
    { u: 'D1', t: 'Materiali metallici', p: [['D1.1', 'Acciai'], ['D1.2', 'Ghise'], ['D1.3', 'Alluminio'], ['D1.4', 'Magnesio'], ['D1.5', 'Rame'], ['D1.6', 'Titanio'], ['D1.7', 'Nichel'], ['D1.8', 'Zinco'], ['D1.9', 'Sinterizzati']] },
    { u: 'D2', t: 'Materiali non metallici', p: [['D2.1', 'Legno'], ['D2.2', 'Plastiche e gomme'], ['D2.3', 'Compositi e refrattari'], ['D2.4', 'Carbonio']] }] },
  { m: 'E', t: 'Forze e moti', u: [
    { u: 'E1', t: 'Statica', p: [['E1.1', 'La forza'], ['E1.2', 'Forze concorrenti', ['albero']], ['E1.3', 'Forze parallele'], ['E1.4', 'Scomporre una forza', ['albero']], ['E1.5', 'Scomporre in forze parallele'], ['E1.6', 'Momento', ['gru', 'flessione']], ['E1.7', 'Teorema di Varignon'], ['E1.8', 'Coppia'], ['E1.9', 'Equilibrio', ['gru']], ['E1.10', 'Vincoli e reazioni', ['cuscinetti']]] },
    { u: 'E2', t: 'Cinematica', p: [['E2.1', 'Spazio, velocità, accelerazione'], ['E2.2', 'Moto rettilineo'], ['E2.3', 'Moto circolare', ['frizione', 'cinghie']], ['E2.4', 'Composizione dei moti']] },
    { u: 'E3', t: 'Dinamica', p: [['E3.1', 'Le tre leggi'], ['E3.2', 'Principio di d’Alembert'], ['E3.3', 'Forza centripeta e centrifuga'], ['E3.4', 'Lavoro ed energia'], ['E3.5', 'Energia nei moti rotanti'], ['E3.6', 'Potenza di una forza', ['frizione']], ['E3.7', 'Potenza nei moti rotatori', ['ingranaggi', 'albero']], ['E3.8', 'Attrito e resistenze', ['frizione']]] }] },
  { m: 'F', t: 'Lavorazioni', u: [
    { u: 'F1', t: 'Lavorazioni e macchine utensili', p: [['F1.1', 'Tipi di lavorazione'], ['F1.2', 'Il truciolo'], ['F1.3', 'Materiali per utensili'], ['F1.4', 'Struttura delle macchine'], ['F1.5', 'Trasmissione e regolazione del moto', ['ingranaggi', 'frizione', 'cinghie'], true]] },
    { u: 'F2', t: 'Foratura e tornitura', p: [['F2.1', 'Trapani'], ['F2.2', 'Punte, alesatori, maschi'], ['F2.3', 'Parametri di foratura'], ['F2.4', 'Tornio'], ['F2.5', 'Montaggio del pezzo'], ['F2.6', 'Lavorazioni al tornio'], ['F2.7', 'Utensili da tornio'], ['F2.8', 'Parametri di tornitura']] }] },
  { m: 'G', t: 'Comandi automatici', u: [
    { u: 'G1', t: 'Pneumatica', p: [['G1.1', 'Aria e gas', , true], ['G1.2', 'Produzione dell’aria compressa', , true], ['G1.3', 'Valvole', , true], ['G1.4', 'Attuatori', , true], ['G1.5', 'Circuiti', , true]] }] }
];
// Gruppi con le loro lezioni; una missione dimenticata finisce in «Altre», così non sparisce mai.
export function perGruppo(lezioni) { const g = GRUPPI.map(x => ({ ...x, lez: x.l.map(id => lezioni.find(l => l.id === id)).filter(Boolean) })), r = lezioni.filter(l => !GRUPPI.some(x => x.l.includes(l.id))); if (r.length) g.push({ t: 'Altre', dove: '', lez: r }); return g.filter(x => x.lez.length); }
