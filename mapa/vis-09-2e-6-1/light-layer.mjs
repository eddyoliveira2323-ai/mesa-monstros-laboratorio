// VIS-09.2E.6.1 — bounded warm reflected light. No gradients, assets, timers or terrain mutations.
import {fireFrame,insideMouth} from '../vis-09-2e-6/fire-layer.mjs';
import {SPEC,MODULES,APRON} from '../vis-09-2e-1/smithy.mjs';
import {TILE} from '../map-01-5-1/model.mjs';
const forge=MODULES.find(m=>m.id==='forge');
export const ORIGIN=Object.freeze({x:(SPEC.x+forge.x)*TILE,y:(SPEC.y+forge.y)*TILE});
export const GROUND=Object.freeze({x:(SPEC.x+APRON.x)*TILE,y:(SPEC.y+APRON.y)*TILE,w:APRON.w*TILE,h:APRON.h*TILE});
export const INTENSITY=Object.freeze([.89,.96,1,.93,.86]);
export function lightFrame(time,lit,enabled=true){return fireFrame(time,lit&&enabled);}
const clamp=v=>Math.max(0,Math.min(1,v));
const color=a=>'#ffad59'+Math.round(clamp(a)*255).toString(16).padStart(2,'0');
function runs(x0,y0,w,h,alpha,scale){
 const result=[];
 for(let y=y0;y<y0+h;y++){
  let start=x0,prior=null;
  for(let x=x0;x<=x0+w;x++){
   const a=x===x0+w?0:Math.round(clamp(alpha(x+.5,y+.5)*scale)*32)/32;
   if(a!==prior){if(prior>0)result.push(Object.freeze([start,y,x-start,1,color(prior)]));start=x;prior=a;}
  }
 }
 return Object.freeze(result);
}
function interior(x,y){
 if(insideMouth(x,y))return 0;
 // A local light source at the hearth sill; preserve the roof, front posts and far wall.
 if(x<4||x>=53||y<27||y>=56)return 0;
 const d=Math.hypot((x-36)/24,(y-43)/19);
 const rim=x>=22&&x<50&&y>=29&&y<51;
 return Math.pow(clamp(1-d),1.25)*(rim?.36:.20);
}
function courtyard(x,y){
 // A short widening pool of reflected light in the existing apron only.
 const source=ORIGIN.x+36-GROUND.x;
 const d=Math.hypot((x-source)/22,(y+2)/18);
 return Math.pow(clamp(1-d),1.4)*.24;
}
const masks=INTENSITY.map(s=>Object.freeze({interior:runs(0,0,56,56,interior,s),ground:runs(0,0,GROUND.w,GROUND.h,courtyard,s)}));
export function lightRuns(frame,kind){return masks[frame]?.[kind]||[];}
function paint(c,x,y,frame,kind){
 for(const [px,py,w,h,col] of lightRuns(frame,kind)){c.fillStyle=col;c.fillRect(x+px,y+py,w,h);}
}
export function paintInteriorLight(c,x,y,frame){paint(c,x,y,frame,'interior');}
export function paintGroundLight(c,frame){paint(c,GROUND.x,GROUND.y,frame,'ground');}
