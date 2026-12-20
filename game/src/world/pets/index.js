// Pet behaviour registry. Each pet kind has init(opts), update(p, w, dt) and react(p, w, power, pig).
import { tikva } from './tikva.js';
import { pulla } from './pulla.js';
import { taika, nose } from './taika.js';
import { pilli } from './pilli.js';

export const PETS = { tikva, pulla, taika, pilli, nose };
