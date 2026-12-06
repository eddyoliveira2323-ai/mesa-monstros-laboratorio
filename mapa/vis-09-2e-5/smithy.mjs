// VIS-09.2E.5 — independently cached material and stock overlays.
import {paintModule as previous} from '../vis-09-2e-4/smithy.mjs';
import {paintMaterials} from './materials-layer.mjs';
export {SPEC,MODULES,WORK,APRON,smithyNavigation,keepDecoration,smithyLayers,paintApron} from '../vis-09-2e-4/smithy.mjs';
const cache=new Map();
export function paintModule(c,a,mode='m',season='spring'){
 if(mode!=='m')return previous(c,a,mode,season);
 const ok=previous(c,a,'l',season);
 if(!ok)return false;
 const top=16;
 if(typeof document==='undefined'||!c.drawImage){
  paintMaterials({set fillStyle(v){c.fillStyle=v;},fillRect(x,y,w,h){c.fillRect(a.x+x,a.y+y,w,h);}},a.module,a.w,a.h,season);return true;
 }
 const key=a.module+':'+season+':'+a.w+':'+a.h;let img=cache.get(key);
 if(!img){img=document.createElement('canvas');img.width=a.w*2;img.height=(a.h+top)*2;const g=img.getContext('2d');g.scale(2,2);g.translate(0,top);paintMaterials(g,a.module,a.w,a.h,season);cache.set(key,img);}
 c.save();c.imageSmoothingEnabled=false;c.drawImage(img,a.x,a.y-top,a.w,a.h+top);c.restore();return true;
}
