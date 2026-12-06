// VIS-09.2E.6 — reuse static O and add only the fire to the forge's own depth layer.
import {paintModule as previous,paintApron as oldGround} from '../vis-09-2e-5-2/smithy.mjs';
import {fireFrame,paintFire} from './fire-layer.mjs';
export {SPEC,MODULES,WORK,APRON,smithyNavigation,keepDecoration,smithyLayers} from '../vis-09-2e-5-2/smithy.mjs';
export function paintApron(c,mode='p',season='spring'){return oldGround(c,mode==='p'?'o':mode,season);}
export function paintModule(c,a,mode='p',season='spring',lit=true,time=0){
 const ok=previous(c,a,mode==='p'?'o':mode,season);
 if(ok&&mode==='p'&&a.module==='forge'&&lit)paintFire(c,a.x,a.y,fireFrame(time,lit));
 return ok;
}
