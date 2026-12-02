import {drawIndividual as previous} from '../mesa-m1-2-4-1/scene.mjs';
import {initialAppearance} from './profile.mjs';
// Only override the narrator's appearance; furniture and other actors unchanged.
export function drawIndividual(c,scratch,config={}){
 return previous(c,scratch,{...config,appearances:{gm:initialAppearance(),...config.appearances}});
}
