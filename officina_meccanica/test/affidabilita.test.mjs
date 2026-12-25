// node test/affidabilita.test.mjs
import { F, passi, aff, parallelo, goccePer, gocce } from '../js/fisica/affidabilita.js'; import { collauda } from './kit.mjs'; import { vicino, fine } from './prove.mjs';
vicino('R a t = MTBF', aff(1000, 1000), .3679, .001); vicino('R a un decimo del MTBF', aff(100, 1000), .9048, .001); vicino('due da 0,9 in parallelo', parallelo(.9, 2), .99); vicino('tre da 0,8 in parallelo', parallelo(.8, 3), .992); vicino('gocce, andata e ritorno', goccePer(gocce(30)), 30); collauda(F, passi); fine();
