// node test/tornitura.test.mjs
import { F, passi, freccia, inerzia } from '../js/fisica/tornitura.js'; import { collauda } from './kit.mjs'; import { vicino, fine } from './prove.mjs';
vicino('inerzia Ø40', inerzia(40), 125664, .001); vicino('mensola: 1000 N, 200 mm, Ø40', freccia(1000, 200, 3, 40), .1030, .002); vicino('la contropunta riduce 110/3 volte', freccia(1000, 200, 3, 40) / freccia(1000, 200, 110, 40), 36.67, .001); collauda(F, passi); fine();
