// node test/rumore.test.mjs
import { F, passi, somma, turno } from '../js/fisica/rumore.js'; import { collauda } from './kit.mjs'; import { vicino, fine } from './prove.mjs';
vicino('due rumori uguali da 80', somma(80, 80), 83.01, .001); vicino('90 e 80', somma(90, 80), 90.41, .001); vicino('88 dB per 4 ore', turno(88, 4), 84.99, .001); collauda(F, passi); fine();
