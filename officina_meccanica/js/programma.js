// Gruppi di lezioni mostrati a studenti e docente. Ogni missione sta in un gruppo solo.
export const GRUPPI = [
  { t: 'Statica', l: ['gru'] },
  { t: 'Macchine semplici', l: ['paranco', 'martinetto'] },
  { t: 'Trasmissione del moto', l: ['ingranaggi', 'riduttore', 'frizione', 'cinghie', 'catena'] },
  { t: 'Resistenza dei materiali', l: ['trazione', 'flessione', 'albero', 'puntone'] },
  { t: 'Supporti, cuscinetti e tenute', l: ['bronzina', 'cuscinetti', 'guarnizioni'] },
  { t: 'Lavorazioni alle macchine utensili', l: ['fresatura', 'rettifica', 'cncfresa', 'cnctornio'] },
  { t: 'Pneumatica, oleodinamica e comandi', l: ['pneumatica', 'cicli', 'oleodinamica'] },
  { t: 'Calore e macchine termiche', l: ['calore', 'combustione', 'gas', 'motori', 'vapore'] },
  { t: 'Qualità e organizzazione', l: ['statistica', 'gantt'] }
];
// Gruppi con le loro lezioni; una missione dimenticata finisce in «Altre», così non sparisce mai.
export function perGruppo(lezioni) { const g = GRUPPI.map(x => ({ ...x, lez: x.l.map(id => lezioni.find(l => l.id === id)).filter(Boolean) })), r = lezioni.filter(l => !GRUPPI.some(x => x.l.includes(l.id))); if (r.length) g.push({ t: 'Altre', lez: r }); return g.filter(x => x.lez.length); }
