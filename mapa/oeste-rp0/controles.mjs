import {TILE} from '../map-01-5-1/model.mjs';

// Exact manual zoom. On a small region expose a little backdrop instead of clamping the zoom.
export function manualCamera(width,height,map,pos,zoom){
 const z=2.5*zoom,k=TILE*z;
 function axis(screen,origin,size,focus){
  const span=screen/k;
  if(span>=size)return (screen-size*k)/2-origin*k;
  return -Math.max(origin,Math.min(origin+size-span,focus-span/2))*k;
 }
 return {z,requested:z,x:axis(width,map.x,map.w,pos.x),y:axis(height,map.y,map.h,pos.y)};
}
export const STEP_TILE=.55;
export function advanceStride(carry,previous,next){
 if(previous.region!==next.region)return {moving:false,carry:0,frame:0,direction:null};
 const x=next.x-previous.x,y=next.y-previous.y,ds=Math.hypot(x,y);
 if(ds<1e-4)return {moving:false,carry:0,frame:0,direction:null};
 const stride=(carry+ds)%(STEP_TILE*4);
 return {moving:true,carry:stride,frame:Math.floor(stride/STEP_TILE),direction:Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up')};
}
