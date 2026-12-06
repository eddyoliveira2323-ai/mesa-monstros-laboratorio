// B adds only roof and structural finishing. A remains the reference mass.
import {paintGuard as previous,paintLocal as base,MASS} from '../vis-10-1/guard.mjs';
import {paintRoof} from './roof-layer.mjs';
export {SPEC,YARD,MASS} from '../vis-10-1/guard.mjs';
export function paintLocal(c,season='spring'){base(c,season);paintRoof(c,season);}
const cache=new Map();
export function paintGuard(c,a,mode='b',season='spring'){
 if(mode!=='b')return previous(c,a,mode,season);
 if(a.id!=='helena'||a.w!==MASS.width||a.h!==MASS.height)return false;
 if(typeof document==='undefined'||!c.drawImage){paintLocal({set fillStyle(v){c.fillStyle=v;},fillRect(x,y,w,h){c.fillRect(a.x+x,a.y+y,w,h);}},season);return true;}
 let img=cache.get(season);
 if(!img){img=document.createElement('canvas');img.width=MASS.width*2;img.height=(MASS.height-MASS.roofTop)*2;const g=img.getContext('2d');g.scale(2,2);g.translate(0,-MASS.roofTop);paintLocal(g,season);cache.set(season,img);}
 c.save();c.imageSmoothingEnabled=false;c.drawImage(img,a.x,a.y+MASS.roofTop,MASS.width,MASS.height-MASS.roofTop);c.restore();return true;
}
