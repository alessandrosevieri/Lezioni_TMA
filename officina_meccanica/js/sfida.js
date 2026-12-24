// Sfida a distanza: tutto è scritto nel link. Nessun server, nessun dato personale oltre al soprannome.
export const pulisci = s => String(s || '').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 14);
const LIV = ['osservazione', 'guidato', 'libero'];
export function codifica(o) { const j = JSON.stringify([1, o.n, LIV.indexOf(o.liv), o.ind, o.kg, o.eur, o.prove, o.t, Math.round(o.K * 100), pulisci(o.nome)]); return btoa(unescape(encodeURIComponent(j))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
export function decodifica(s) {
  try { const a = JSON.parse(decodeURIComponent(escape(atob(String(s).replace(/-/g, '+').replace(/_/g, '/'))))); const N = (x, lo, hi) => { x = +x; if (!Number.isFinite(x) || x < lo || x > hi) throw 0; return x; };
    if (a[0] !== 1) return null; return { n: Math.floor(N(a[1], 1, 99999)), liv: LIV[N(a[2], 0, 2)] || 'guidato', ind: N(a[3], 0, 100), kg: N(a[4], 0, 999), eur: N(a[5], 0, 9999), prove: N(a[6], 1, 99), t: N(a[7], 0, 1e6), K: N(a[8], 0, 1e5) / 100, nome: pulisci(a[9]) || 'Un compagno' }; } catch { return null; }
}
export function confronta(mio, suo) { if (mio.ind !== suo.ind) return mio.ind > suo.ind ? 1 : -1; if (mio.t !== suo.t) return mio.t < suo.t ? 1 : -1; return 0; }
export const linkSfida = o => location.origin + location.pathname + '?sfida=' + codifica(o);
