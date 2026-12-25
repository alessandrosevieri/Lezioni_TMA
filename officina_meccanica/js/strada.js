// Guida alle scelte: cerca la soluzione più vicina a quello che lo studente ha già scelto e dice quale voce cambiare per prima.
// Restituisce { k, sel } oppure null se la configurazione è già valida.
export function verso(C, chiavi) {
  const c = C.S.cfg, L = C.F.soluzioni(C.inc).map(s => s.cfg), uguali = s => chiavi.reduce((n, k) => n + (s[k] === c[k]), 0), mx = Math.max(...L.map(uguali)); if (mx === chiavi.length) return null;
  const V = L.filter(s => uguali(s) === mx), conta = k => V.filter(s => s[k] !== c[k]).length, k = chiavi.reduce((a, b) => conta(b) > conta(a) ? b : a), altri = V.filter(s => s[k] !== c[k] && chiavi.every(x => x === k || s[x] === c[x])), M = altri.length ? altri : V.filter(s => s[k] !== c[k]);
  return { k, sel: [...new Set(M.map(s => s[k]))].map(x => `[data-set=${k}][data-v="${x}"]`) };
}
