import {paintModule as previous,paintApron as oldGround} from '../vis-09-2e-6-1/smithy.mjs';
import {fireFrame,paintFire} from '../vis-09-2e-6/fire-layer.mjs';
import {paintInterior} from './lighting.mjs';
export {SPEC,MODULES,WORK,APRON,smithyNavigation,keepDecoration,smithyLayers} from '../vis-09-2e-6-1/smithy.mjs';
export function paintApron(c,mode='r',season='spring'){return oldGround(c,mode==='r'?'q':mode,season);}
export function paintModule(c,a,mode='r',season='spring',lit=true,time=0,enabled=true,ambient=null,level='normal'){
 if(mode!=='r')return previous(c,a,mode,season,lit,time,enabled);
 const ok=previous(c,a,'o',season,false,time,false);
 if(ok&&a.module==='forge'&&lit){const f=fireFrame(time);if(enabled)paintInterior(c,a.x,a.y,f,ambient,level);paintFire(c,a.x,a.y,f);}
 return ok;
}
