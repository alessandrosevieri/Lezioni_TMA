// node test/freni.test.mjs
import { F, passi, frenante } from '../js/fisica/freni.js'; import { collauda } from './kit.mjs'; import { vicino, fine } from './prove.mjs';
vicino('μ 0,35, 1000 N, 80 mm, 2 facce', frenante(.35, 1000, .08, 2), 56); collauda(F, passi); fine();
