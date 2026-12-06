// VIS-09.2E.5.2 — independent final static detail, previous modes intact.
import {paintModule as previous,paintApron as oldGround} from '../vis-09-2e-5-1/smithy.mjs';
import {paintDetail,paintAnvil,paintGround} from './finish-layer.mjs';
export {SPEC,MODULES,WORK,APRON,smithyNavigation,keepDecoration,smithyLayers} from '../vis-09-2e-5-1/smithy.mjs';
const cache=new Map();
export function paintApron(c,mode='o',season='spring'){if(mode==='o')return paintGround(c,season);return oldGround(c,mode,season);}
export function paintModule(c,a,mode='o',season='spring'){
 if(mode!=='o')return previous(c,a,mode,season);
 if(!['shop','wood','forge','anvil'].includes(a.module))return false;
 const anvil=a.module==='anvil',paint=c=>anvil?paintAnvil(c):paintDetail(c,a.module,a.w,a.h,season),top=16;
 if(!anvil&&!previous(c,a,'n',season))return false;
 if(typeof document==='undefined'||!c.drawImage){paint({set fillStyle(v){c.fillStyle=v;},fillRect(x,y,w,h){c.fillRect(a.x+x,a.y+y,w,h);}});return true;}
 const key=a.module+':'+season+':'+a.w+':'+a.h;let img=cache.get(key);
 if(!img){img=document.createElement('canvas');img.width=a.w*2;img.height=(a.h+top)*2;const g=img.getContext('2d');g.scale(2,2);g.translate(0,top);paint(g);cache.set(key,img);}
 c.save();c.imageSmoothingEnabled=false;c.drawImage(img,a.x,a.y-top,a.w,a.h+top);c.restore();return true;
}
