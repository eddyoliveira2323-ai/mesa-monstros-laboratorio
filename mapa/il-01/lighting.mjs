// IL-03 prototype — mask-based ambient shading. No global readback or extra timer.
import {reliefAt,warmOpacity} from './ambient.mjs';
import {ORIGIN,GROUND,lightRuns,INTENSITY} from '../vis-09-2e-6-1/light-layer.mjs';
import {insideMouth} from '../vis-09-2e-6/fire-layer.mjs';
export const FORGE_SOURCE=Object.freeze({id:'toren-forge',x:ORIGIN.x+36,y:ORIGIN.y+43,rx:27,ry:29,bounds:Object.freeze({x:ORIGIN.x+4,y:ORIGIN.y+27,w:49,h:45}),strength:.94});
const cache=new Map();
export function maskRuns(frame,reflections=true,visibility=1){
 if(frame<0||frame>=INTENSITY.length)return [];
 const k=[frame,reflections,visibility].join(':');if(cache.has(k))return cache.get(k);
 const s=FORGE_SOURCE,b=s.bounds,out=[];
 for(let y=b.y;y<b.y+b.h;y++){
  let start=b.x,old=0;
  for(let x=b.x;x<=b.x+b.w;x++){
   let a=0;
   if(x<b.x+b.w){
    const px=x+.5,py=y+.5;
    if(reflections)a=reliefAt({...s,rx:s.rx*visibility,ry:s.ry*visibility,strength:s.strength*INTENSITY[frame]},px,py);
    if(insideMouth(px-ORIGIN.x,py-ORIGIN.y))a=Math.max(a,.97);
    a=Math.round(a*32)/32;
   }
   if(a!==old){if(old>0)out.push(Object.freeze([start,y,x-start,1,old]));start=x;old=a;}
  }
 }
 const result=Object.freeze(out);cache.set(k,result);return result;
}
const warmCache=new Map();
export function warmRuns(frame,kind,ambient,level){
 const band=Math.round((ambient?.opacity??0)*4),k=[frame,kind,band,level].join(':');
 if(warmCache.has(k))return warmCache.get(k);
 const out=Object.freeze(lightRuns(frame,kind).map(([x,y,w,h,col])=>Object.freeze([x,y,w,h,col.slice(0,7)+Math.round(warmOpacity(parseInt(col.slice(7),16)/255,{opacity:band/4},level)*255).toString(16).padStart(2,'0')])));
 warmCache.set(k,out);return out;
}
function paintWarm(c,x,y,f,kind,ambient,level){
 for(const [a,b,w,h,col] of warmRuns(f,kind,ambient,level)){c.fillStyle=col;c.fillRect(x+a,y+b,w,h);}
}
export function paintInterior(c,x,y,f,ambient,level){paintWarm(c,x,y,f,'interior',ambient,level);}
export function paintGround(c,f,ambient,level){paintWarm(c,GROUND.x,GROUND.y,f,'ground',ambient,level);}
let layer;
export function paintAmbient(c,w,h,v,ambient,{frame=-1,reflections=false,enabled=true}={}){
 if(!enabled||(!ambient.opacity&&!ambient.haze))return false;
 if(!layer)layer=document.createElement('canvas');
 if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;}
 const g=layer.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,w,h);
 g.globalAlpha=ambient.opacity;g.fillStyle=ambient.tint;g.fillRect(0,0,w,h);
 if(ambient.haze){g.globalAlpha=ambient.haze;g.fillStyle='#b8c1c8';g.fillRect(0,0,w,h);}
 // Cut light relief from the overlay, not from world pixels. Existing depth and occlusion stay intact.
 if(frame>=0){
  g.globalCompositeOperation='destination-out';g.setTransform(v.z,0,0,v.z,v.x,v.y);
  g.fillStyle='#000';for(const [x,y,ww,hh,a] of maskRuns(frame,reflections,ambient.visibility)){g.globalAlpha=a;g.fillRect(x,y,ww,hh);}
 }
 g.globalAlpha=1;g.globalCompositeOperation='source-over';g.setTransform(1,0,0,1,0,0);
 c.save();c.globalAlpha=1;c.drawImage(layer,0,0);c.restore();return true;
}
