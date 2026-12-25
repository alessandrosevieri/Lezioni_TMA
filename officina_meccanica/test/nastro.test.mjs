// node test/nastro.test.mjs
import { F, passi, forza, aderenza, velocita } from '../js/fisica/nastro.js'; import { collauda } from './kit.mjs'; import { vicino, fine } from './prove.mjs';
vicino('100 kg in piano, μ 0,03', forza(100, .03, 0), 29.43); vicino('100 kg a 10°, μ 0,03', forza(100, .03, Math.PI / 18), 199.3, .002); vicino('aderenza, 200 N e μ 0,35', aderenza(200, .35), 400.5, .002); vicino('velocità con i = 20', velocita(20), .5864, .001); collauda(F, passi); fine();
