// T adds more legible smoke; S is retained exactly for comparison.
import {paintModule as prior,paintApron as ground} from '../vis-09-2e-6-2/smithy.mjs';
import {paintSmoke} from './smoke-layer.mjs';
export {SPEC,MODULES,WORK,APRON,smithyNavigation,keepDecoration,smithyLayers} from '../vis-09-2e-6-2/smithy.mjs';
export function paintApron(c,mode='t',season='spring'){return ground(c,mode==='t'?'r':mode,season);}
export function paintModule(c,a,mode='t',season='spring',lit=true,time=0,enabled=true,ambient=null,level='normal',smoke=true,weather='sun',onSmoke=null){
 const ok=prior(c,a,mode==='t'?'r':mode,season,lit,time,enabled,ambient,level,smoke,weather,onSmoke);
 if(ok&&mode==='t'&&a.module==='forge'){
  const count=paintSmoke(c,a.x,a.y,time,lit,smoke,weather);
  if(onSmoke)onSmoke(count);
 }
 return ok;
}
