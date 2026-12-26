// Lezioni per anno e per gruppo, mostrate a studenti e docente. Ogni missione sta in un gruppo solo.
export const ANNI = [
  { a: 3, t: 'Terza', g: [
    { t: 'Sicurezza e ambiente', l: ['sicurezza', 'rumore'] }, { t: 'Misure e tolleranze', l: ['rugosita', 'tolleranze'] }, { t: 'Collegamenti', l: ['viti', 'linguette', 'giunti', 'freni', 'saldatura', 'chiodi'] }, { t: 'Materiali', l: ['metalli', 'plastica'] },
    { t: 'Statica', l: ['gru', 'forze'] }, { t: 'Dinamica', l: ['moto'] }, { t: 'Foratura e tornitura', l: ['foratura', 'tornitura'] }, { t: 'Aria compressa e pneumatica', l: ['aria', 'pneumatica'] }] },
  { a: 4, t: 'Quarta', g: [
    { t: 'Macchine semplici', l: ['paranco', 'martinetto'] }, { t: 'Resistenza dei materiali', l: ['trazione', 'flessione', 'albero', 'puntone'] }, { t: 'Perni, cuscinetti e tenute', l: ['bronzina', 'cuscinetti', 'guarnizioni'] }, { t: 'Trasmissione del moto', l: ['cinghie', 'catena', 'frizione', 'ingranaggi', 'riduttore'] },
    { t: 'Fresatura e rettifica', l: ['fresatura', 'rettifica'] }, { t: 'Cicli automatici e oleodinamica', l: ['cicli', 'oleodinamica'] }, { t: 'Calore e macchine termiche', l: ['calore', 'combustione', 'gas', 'motori', 'vapore'] }] },
  { a: 5, t: 'Quinta', g: [
    { t: 'Controllo numerico', l: ['cncfresa', 'cnctornio'] }, { t: 'Statistica e progetti', l: ['statistica', 'gantt'] }, { t: 'Ciclo di vita e affidabilità', l: ['ciclovita', 'affidabilita'] }, { t: 'Distinta base', l: ['distinta'] }, { t: 'Prova finale', l: ['nastro'] }] }
];
export const GRUPPI = ANNI.flatMap(a => a.g);
// Anni con i loro gruppi e le loro lezioni; una missione dimenticata finisce in «Altre», così non sparisce mai.
export function perAnno(lezioni) {
  const o = ANNI.map(a => ({ a: a.a, t: a.t, gruppi: a.g.map(g => ({ t: g.t, lez: g.l.map(id => lezioni.find(l => l.id === id)).filter(Boolean) })).filter(g => g.lez.length) })), r = lezioni.filter(l => !GRUPPI.some(g => g.l.includes(l.id)));
  if (r.length) o.push({ a: 0, t: 'Altre', gruppi: [{ t: 'Nuove lezioni', lez: r }] }); return o.filter(a => a.gruppi.length);
}
export const perGruppo = lezioni => perAnno(lezioni).flatMap(a => a.gruppi);
