// Canonical appearance for this candidate; previous versions remain independent.
import {PARTICIPANTS as PREVIOUS} from '../mesa-m1-2/scene.mjs';
import {options} from '../mesa-m1/scene.mjs';
export const MESTRA=Object.freeze({...PREVIOUS[0],race:'elf',body:'female',hair:'short',hairStyle:'short',hairColor:2,beard:'none'});
export const PARTICIPANTS=Object.freeze([MESTRA,PREVIOUS[1]]);
export function initialAppearance(){return options(MESTRA);}
