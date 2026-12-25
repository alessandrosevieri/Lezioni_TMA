// node test/giunti.test.mjs
import { F, passi, momento } from '../js/fisica/giunti.js'; import { collauda } from './kit.mjs'; import { vicino, fine } from './prove.mjs';
vicino('4 kW a 1430 giri/min', momento(4, 1430), 26.71, .001); collauda(F, passi); fine();
