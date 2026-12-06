// VIS-09.2E.5.1 — static polish with exact previous modes retained.
import {paintModule as previous,paintApron as oldApron} from '../vis-09-2e-5/smithy.mjs';
import {paintFinish,paintPolishedApron} from './polish-layer.mjs';
export {SPEC,MODULES,WORK,APRON,smithyNavigation,keepDecoration,smithyLayers} from '../vis-09-2e-5/smithy.mjs';
const cache=new Map();
export function paintApron(c,mode='n',season='spring'){if(mode==='n')return paintPolishedApron(c,season);return oldApron(c,mode,season);}
export function paintModule(c,a,mode='n',season='spring'){
 if(mode!=='n')return previous(c,a,mode,season);
 if(a.module!=='anvil'&&!previous(c,a,'l',season))return false;
 if(!['wood','shop','forge','anvil'].includes(a.module))return false;
 const top=16;
 if(typeof document==='undefined'||!c.drawImage){
  paintFinish({set fillStyle(v){c.fillStyle=v;},fillRect(x,y,w,h){c.fillRect(a.x+x,a.y+y,w,h);}},a.module,a.w,a.h,season);return true;
 }
 const key=a.module+':'+season+':'+a.w+':'+a.h;let img=cache.get(key);
 if(!img){img=document.createElement('canvas');img.width=a.w*2;img.height=(a.h+top)*2;const g=img.getContext('2d');g.scale(2,2);g.translate(0,top);paintFinish(g,a.module,a.w,a.h,season);cache.set(key,img);}
 c.save();c.imageSmoothingEnabled=false;c.drawImage(img,a.x,a.y-top,a.w,a.h+top);c.restore();return true;
}
