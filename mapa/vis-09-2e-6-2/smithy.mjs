// S adds only chimney smoke to the approved adaptive lighting R.
import {paintModule as prior,paintApron as ground} from '../il-01/smithy.mjs';
import {paintSmoke} from './smoke-layer.mjs';
export {SPEC,MODULES,WORK,APRON,smithyNavigation,keepDecoration,smithyLayers} from '../il-01/smithy.mjs';
export function paintApron(c,mode='s',season='spring'){return ground(c,mode==='s'?'r':mode,season);}
export function paintModule(c,a,mode='s',season='spring',lit=true,time=0,enabled=true,ambient=null,level='normal',smoke=true,weather='sun',onSmoke=null){
 const ok=prior(c,a,mode==='s'?'r':mode,season,lit,time,enabled,ambient,level);
 if(ok&&mode==='s'&&a.module==='forge'){
  const count=paintSmoke(c,a.x,a.y,time,lit,smoke,weather);
  if(onSmoke)onSmoke(count);
 }
 return ok;
}
