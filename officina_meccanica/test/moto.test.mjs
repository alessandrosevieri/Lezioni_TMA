// node test/moto.test.mjs
import { F, passi, frenata } from '../js/fisica/moto.js'; import { collauda } from './kit.mjs'; import { vicino, fine } from './prove.mjs';
vicino('da 2 m/s in 1 m', frenata(2, 1), 2); vicino('velocità doppia, spazio quadruplo', frenata(2, 4), frenata(1, 1)); { const v = F.verifica({ m: 100, mc: 100, L: 10, sM: 2, tM: 99, bud: 1e9 }, { v: 1, s: 1, pia: 'legno' }); vicino('tempo: 8 s a regime più 2 e 2', v.t, 12); vicino('forza', v.F, 100); } collauda(F, passi); fine();
