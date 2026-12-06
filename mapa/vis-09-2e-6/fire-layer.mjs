// VIS-09.2E.6 — independent, deterministic fire overlay. No new image assets.
import {HEARTH} from '../vis-09-2e-4/workshop-layer.mjs';
export const FRAME_MS=120;
export const FRAMES=Object.freeze([
 [5,9,6,11,7,5,3],[6,7,12,8,10,6,4],[4,10,8,13,6,8,3],
 [5,7,11,9,12,5,4],[3,9,7,10,8,7,5]
].map(Object.freeze));
export function fireFrame(time,lit=true){
 if(!lit)return -1;
 return Math.floor(Math.max(0,Number.isFinite(time)?time:0)/FRAME_MS)%FRAMES.length;
}
const r=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
export function insideMouth(x,y){
 return y>=HEARTH.openingTop&&y<HEARTH.openingBottom&&Math.hypot(x-HEARTH.axis,Math.min(0,y-HEARTH.centerY))<7.5;
}
function build(frame){
 const p=new Map(),heights=FRAMES[frame],put=(x,y,color)=>{
  if(insideMouth(x+.25,y+.25))p.set(x+','+y,Object.freeze([x,y,color]));
 };
 // Ember bed, warm firebox and shaped interlocking tongues, all inside the aperture.
 for(let x=29;x<43;x+=.5)for(let y=45;y<48;y+=.5){
  const d=Math.abs(x+.25-36);put(x,y,y<46?'#65321f':d>5?'#913c23':y<47?'#c85b28':'#e98a3a');
 }
 for(let k=0;k<heights.length;k++){
  const cx=30+k*2,height=heights[k],lean=[-.75,.5,1,-.5,0][(frame+k)%5];
  for(let y=47-height;y<47;y+=.5){
   const t=(47-y-.25)/height,mid=cx+lean*t,width=1.7*(1-t)+.35;
   for(let x=28.5;x<43.5;x+=.5){
    const d=Math.abs(x+.25-mid);if(d>width)continue;
    put(x,y,t>.78?'#df692c':d>width*.68?'#e8752e':t>.4?'#f8ac47':'#ffd06b');
   }
  }
 }
 for(let k=0;k<3;k++){
  const cx=33+k*3,hh=[4,5,3,5,4][(k+frame)%5];
  for(let y=47-hh;y<47;y+=.5)for(let x=cx-.5;x<cx+.5;x+=.5)put(x,y,y>45?'#fff0aa':'#ffd77a');
 }
 for(const [x,y] of [[30.5,47],[34,47.5],[38,47],[41,47.5]])put(x,y,frame%2?'#ed9a48':'#ffcb68');
 // Short lived sparks, never outside the mouth.
 put(34.5+(frame%3)*.5,35+frame*.5,'#ef9c4b');
 return Object.freeze([...p.values()]);
}
const PIXELS=Object.freeze(FRAMES.map((_,i)=>build(i)));
export function firePixels(frame){return PIXELS[frame]||Object.freeze([]);}
export function paintFire(c,x,y,frame){
 for(const [px,py,col] of firePixels(frame))r(c,col,x+px,y+py,.5,.5);
 return frame>=0&&frame<FRAMES.length;
}
