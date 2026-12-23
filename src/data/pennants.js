// One felt pennant for every school in universities/. [name, words on the felt, felt color, letter color]
import { UNIVERSITIES } from './universities.js';
export const PENNANTS = UNIVERSITIES.map(u => [u.name, u.short, u.colors.felt, u.colors.letters]);
