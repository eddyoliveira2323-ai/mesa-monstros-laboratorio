// VIS-09.2E.6.1 — light before flames, ground light before depth sorting.
import {paintModule as previous,paintApron as oldGround} from '../vis-09-2e-6/smithy.mjs';
import {fireFrame,paintFire} from '../vis-09-2e-6/fire-layer.mjs';
import {lightFrame,paintInteriorLight} from './light-layer.mjs';
export {SPEC,MODULES,WORK,APRON,smithyNavigation,keepDecoration,smithyLayers} from '../vis-09-2e-6/smithy.mjs';
export function paintApron(c,mode='q',season='spring'){return oldGround(c,mode==='q'?'p':mode,season);}
export function paintModule(c,a,mode='q',season='spring',lit=true,time=0,enabled=true){
 if(mode!=='q')return previous(c,a,mode,season,lit,time);
 if(a.module!=='forge'||!lit||!enabled)return previous(c,a,'p',season,lit,time);
 const ok=previous(c,a,'p',season,false,time);
 if(ok){paintInteriorLight(c,a.x,a.y,lightFrame(time,lit,enabled));paintFire(c,a.x,a.y,fireFrame(time,lit));}
 return ok;
}
