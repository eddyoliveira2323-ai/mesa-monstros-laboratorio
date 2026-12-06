import {paintGuard as previous,MASS} from '../vis-10-2/guard.mjs';
import {paintLocal,DESIGN} from './stepped.mjs';
export {SPEC,YARD,MASS} from '../vis-10-2/guard.mjs';
export {paintLocal,DESIGN} from './stepped.mjs';
const cache=new Map();
export function paintGuard(c,a,mode='d',season='spring'){
 if(mode!=='d')return previous(c,a,mode,season);
 if(a.id!=='helena'||a.w!==MASS.width||a.h!==MASS.height)return false;
 if(typeof document==='undefined'||!c.drawImage){paintLocal({set fillStyle(v){c.fillStyle=v;},fillRect(x,y,w,h){c.fillRect(a.x+x,a.y+y,w,h);}},season);return true;}
 let img=cache.get(season);
 if(!img){img=document.createElement('canvas');img.width=DESIGN.width*2;img.height=(DESIGN.height-DESIGN.top)*2;const g=img.getContext('2d');g.scale(2,2);g.translate(0,-DESIGN.top);paintLocal(g,season);cache.set(season,img);}
 c.save();c.imageSmoothingEnabled=false;c.drawImage(img,a.x,a.y+DESIGN.top,DESIGN.width,DESIGN.height-DESIGN.top);c.restore();return true;
}
