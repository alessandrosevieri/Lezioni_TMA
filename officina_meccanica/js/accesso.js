// Quali lezioni vedono gli studenti. L'elenco aperto sta in /lezioni-visibili.json e si cambia dalla pagina docente.
export const LEZIONI = [
  { id: 'gru', titolo: 'La gru da officina', sotto: 'Estrai il motore senza ribaltare la gru e senza piegare il braccio.', temi: 'Baricentro, momenti, flessione', url: 'officina_meccanica/index.html', dati: './missioni/gru-dati.js' },
  { id: 'albero', titolo: 'L’albero con puleggia', sotto: 'Scopri perché si spezza e costruiscine uno che duri.', temi: 'Flessione e torsione insieme, fatica', url: 'officina_meccanica/albero.html', dati: './missioni/albero-dati.js' }
];
const Q = new URLSearchParams(location.search), buoni = v => (Array.isArray(v) ? v : []).filter(x => LEZIONI.some(l => l.id === x));
export const daLink = () => Q.has('lezioni') ? buoni(Q.get('lezioni').split('-')) : null;
export async function daFile() {
  try { const r = await fetch(new URL('../../lezioni-visibili.json', import.meta.url).href + '?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw 0; const v = buoni((await r.json()).visibili); try { localStorage.setItem('off.visibili', JSON.stringify(v)); } catch { /* niente memoria */ } return v; }
  catch { try { return buoni(JSON.parse(localStorage.getItem('off.visibili'))); } catch { return []; } }
}
export const visibili = async () => daLink() ?? await daFile();
// Una missione si apre se è fra quelle visibili, oppure da un link del docente o di una sfida.
export async function consenti(id) {
  if (Q.has('incarico') || Q.has('sfida') || Q.has('docente')) return true; if ((await visibili()).includes(id)) return true;
  document.body.innerHTML = '<main style="max-width:460px;margin:18vh auto;padding:0 20px"><h1 style="font-size:23px;margin:0 0 8px">Questa lezione non è ancora aperta</h1><p style="color:#b3babc">La apre il docente quando è il momento.</p><p><a style="color:#f29a2e" href="../">Vai alle lezioni aperte</a></p></main>'; return false;
}
