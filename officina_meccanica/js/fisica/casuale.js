// Numeri casuali ripetibili: stesso incarico, stessi dati, su qualunque telefono.
export function dado(seme) {
  let a = (seme >>> 0) || 1;
  const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f(); f();
  return { n: f, intero: (x, y) => x + Math.floor(f() * (y - x + 1)), scegli: v => v[Math.floor(f() * v.length)] };
}
