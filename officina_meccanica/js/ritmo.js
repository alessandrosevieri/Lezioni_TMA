// Velocità della scena: ¼, ½ o normale. Ogni fase ricorda la scelta fatta finché la pagina resta aperta.
const VOCI = [[.25, '¼', 'un quarto'], [.5, '½', 'metà'], [1, '1×', 'normale']], scelte = {}; let box = null, fase = null, segno = '';
function crea() {
  box = document.createElement('div'); box.className = 'ritmo'; box.hidden = true; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Velocità della scena');
  box.innerHTML = '<span>Velocità</span>' + VOCI.map(([v, t, n]) => `<button type="button" data-ritmo="${v}" aria-label="Velocità ${n}">${t}</button>`).join(''); document.querySelector('.scena').append(box);
  box.addEventListener('click', e => { const b = e.target.closest('[data-ritmo]'); if (b && fase) { e.stopPropagation(); scelte[fase] = +b.dataset.ritmo; segno = ''; } });
}
// Da chiamare a ogni fotogramma. f: 'inizio', 'prova', 'rivedi' oppure null per nascondere i pulsanti
export function ritmo(f, base = 1) {
  if (!box) crea(); fase = f; const v = f ? scelte[f] ?? base : 1, s = f + '|' + v; if (s !== segno) { segno = s; box.hidden = !f; for (const b of box.querySelectorAll('button')) b.setAttribute('aria-pressed', +b.dataset.ritmo === v); } return v;
}
