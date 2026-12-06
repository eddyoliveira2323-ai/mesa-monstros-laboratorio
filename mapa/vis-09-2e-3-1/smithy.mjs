// VIS-09.2E.3.1 — the shop front is a separate overlay on the approved roof layer.
import {paintModule as previous} from '../vis-09-2e-3/smithy.mjs';
import {paintFacade} from './facade-layer.mjs';
export {SPEC,MODULES,WORK,APRON,smithyNavigation,keepDecoration,smithyLayers,paintApron} from '../vis-09-2e-2/smithy.mjs';
let overlay;
export function paintModule(c,a,mode='k',season='spring'){
 const oldMode=mode==='k'?'i':mode;
 const ok=previous(c,a,oldMode,season);
 if(mode!=='k'||a.module!=='shop')return ok;
 if(typeof document==='undefined'||!c.drawImage){
  paintFacade({set fillStyle(v){c.fillStyle=v;},fillRect(x,y,w,h){c.fillRect(a.x+x,a.y+y,w,h);}});return true;
 }
 if(!overlay){overlay=document.createElement('canvas');overlay.width=96;overlay.height=160;
 const g=overlay.getContext('2d');g.scale(2,2);paintFacade(g);}
 c.save();c.imageSmoothingEnabled=false;c.drawImage(overlay,a.x,a.y,48,80);c.restore();return true;
}
