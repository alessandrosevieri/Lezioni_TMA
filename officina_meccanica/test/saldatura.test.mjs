// node test/saldatura.test.mjs
import { F, passi, golaMin } from '../js/fisica/saldatura.js'; import { collauda } from './kit.mjs'; import { vicino, fine } from './prove.mjs';
vicino('60 kN su due cordoni da 100 mm', golaMin(60000, 100, 2), 3); { const v = F.verifica({ s: 10, l: 100, F: 60000, bud: 1e9 }, { a: 4, lati: 'due', el: 3.25, I: 120 }); vicino('tensione', v.tau, 75); vicino('gola massima', v.aM, 7); vicino('corrente per 3,25', v.I0, 112.5); } collauda(F, passi); fine();
