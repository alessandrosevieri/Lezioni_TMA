// node test/aria.test.mjs
import { F, passi, avvii } from '../js/fisica/aria.js'; import { collauda } from './kit.mjs'; import { vicino, fine } from './prove.mjs';
// 200 Nl/min da un serbatoio di 100 l, 2 bar: si svuota in 1 min, si riempie in 200/(400-200)=1 min
vicino('ciclo di 2 minuti: 30 avviamenti', avvii(200, 400, 100, 2), 30); { const v = F.verifica({ Q: 200, V0: 200, dp: 1, t0: 4, Tm: 5, bud: 1e9 }, { Qc: 500, V: 270, asc: 'frigo' }); vicino('perdite', v.Qp, 50); vicino('portata', v.serve, 400); } collauda(F, passi); fine();
