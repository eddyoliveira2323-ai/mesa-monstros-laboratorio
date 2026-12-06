// VIS-09.2E.4 — workshop and anvil overlays; earlier layers remain authoritative.
import {paintModule as previous} from '../vis-09-2e-3-1/smithy.mjs';
import {paintWorkshop,paintAnvil} from './workshop-layer.mjs';
export {SPEC,MODULES,WORK,APRON,smithyNavigation,keepDecoration,smithyLayers,paintApron} from '../vis-09-2e-3-1/smithy.mjs';
const cache=new Map();
export function paintModule(c,a,mode='l',season='spring'){
 if(mode!=='l')return previous(c,a,mode,season);
 if(a.module!=='forge'&&a.module!=='anvil')return previous(c,a,'k',season);
 const forge=a.module==='forge',paint=forge?paintWorkshop:paintAnvil;
 // Replace anvil completely; the workshop overlay leaves the exact roof/stack pixels intact.
 if(forge)previous(c,a,'k',season);
 if(typeof document==='undefined'||!c.drawImage){paint({set fillStyle(v){c.fillStyle=v;},fillRect(x,y,w,h){c.fillRect(a.x+x,a.y+y,w,h);}});return true;}
 let img=cache.get(a.module);
 if(!img){img=document.createElement('canvas');img.width=a.w*2;img.height=a.h*2;const g=img.getContext('2d');g.scale(2,2);paint(g);cache.set(a.module,img);}
 c.save();c.imageSmoothingEnabled=false;c.drawImage(img,a.x,a.y,a.w,a.h);c.restore();return true;
}
