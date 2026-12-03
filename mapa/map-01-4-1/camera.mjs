// Continuous camera inside the union of the two approved rectangles.
// Both arms connect via their common rectangle; zoom is constant throughout a region.
import {TILE} from '../map-00/model.mjs';
import {cameraRects} from '../map-01-3/regions.mjs';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
const intersect=(a,b)=>{const x=Math.max(a[0],b[0]),y=Math.max(a[1],b[1]);return [x,y,Math.min(a[0]+a[2],b[0]+b[2])-x,Math.min(a[1]+a[3],b[1]+b[3])-y];};
export function camera(width,height,map,pos,zoom=1){
 const rects=cameraRects(map),shared=rects.length===1?rects[0]:intersect(...rects);
 const requested=2.5*zoom,z=Math.max(requested,width/(TILE*shared[2]),height/(TILE*shared[3]));
 const vw=width/(TILE*z),vh=height/(TILE*z);
 const fit=([x,y,w,h])=>({l:clamp(pos.x-vw/2,x,x+w-vw),t:clamp(pos.y-vh/2,y,y+h-vh)});
 const center=fit(shared);let l=center.l,t=center.t;
 if(rects.length===2){
  // Select by x, not frame-by-frame centering score. At the split both arms
  // converge to the same shared view (adjusted only to retain actor visibility).
  const split=map.id==='village'?50:44,blendWidth=Math.max(4,vw*.65);
  const arm=pos.x<split?rects[0]:rects[1],desired=fit(arm);
  const [ax,ay,aw,ah]=arm;
  const pivotL=clamp(center.l,Math.max(ax,pos.x-vw),Math.min(ax+aw-vw,pos.x));
  const pivotT=clamp(center.t,Math.max(ay,pos.y-vh),Math.min(ay+ah-vh,pos.y));
  const weight=smooth(clamp(Math.abs(pos.x-split)/blendWidth,0,1));
  l=mix(pivotL,desired.l,weight);t=mix(pivotT,desired.t,weight);
 }
 return {z,requested,x:-l*TILE*z,y:-t*TILE*z};
}
