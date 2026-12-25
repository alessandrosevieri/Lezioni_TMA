// node test/chiodi.test.mjs
import { F, passi, taglio, netta } from '../js/fisica/chiodi.js'; import { collauda } from './kit.mjs'; import { vicino, fine } from './prove.mjs';
vicino('4 rivetti da 5 mm, 6000 N', taglio(6000, 4, 5), 76.39, .001); vicino('lamiera 100 × 2 con 4 fori da 5', netta(6000, 100, 4, 5, 2), 37.5); collauda(F, passi); fine();
