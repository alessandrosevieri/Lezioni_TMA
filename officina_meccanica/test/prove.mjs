// Attrezzi comuni alle prove numeriche delle missioni.
let ok = 0, ko = 0;
export const vicino = (n, a, b, t = 1e-3) => { const s = Math.abs(a - b) <= t * Math.max(1e-9, Math.abs(b)); s ? ok++ : ko++; console.log(`${s ? ' ok ' : 'KO  '} ${n}: ${(+a).toFixed(3)} (atteso ${(+b).toFixed(3)})`); };
export const vero = (n, c) => { c ? ok++ : ko++; console.log(`${c ? ' ok ' : 'KO  '} ${n}`); };
export const fine = () => { console.log(`\n${ok} prove superate, ${ko} fallite`); process.exit(ko ? 1 : 0); };
export const gira = p => { let k = 0; while (!p.esito && k++ < 20000) p.passo({ durata: true }); return p; };
export const conta = (o, k) => { o[k] = (o[k] || 0) + 1; };
