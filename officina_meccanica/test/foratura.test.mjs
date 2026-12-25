// node test/foratura.test.mjs
import { F, passi, vt, coppia } from '../js/fisica/foratura.js'; import { collauda } from './kit.mjs'; import { vicino, fine } from './prove.mjs';
vicino('Ø10 a 891 giri/min', vt(10, 891), 28, .001); vicino('momento Ø10, f 0,2, k_c 2000', coppia(2000, .2, 10), 5); collauda(F, passi); fine();
