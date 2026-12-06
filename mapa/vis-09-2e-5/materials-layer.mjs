// VIS-09.2E.5 — material pass over authoritative E.4 pixels; no external bitmap assets.
import {paintModule as approved} from '../vis-09-2e-4/smithy.mjs';
import {ROOF_SPECS,gableBounds} from '../vis-09-2e-2/roof-layer.mjs';
import {HEARTH} from '../vis-09-2e-4/workshop-layer.mjs';
const hash=(x,y,s=0)=>((Math.imul(x+71,73856093)^Math.imul(y+37,19349663)^Math.imul(s+1,83492791))>>>0)%101;
const r=(c,col,x,y,w,h)=>{if(w>0&&h>0){c.fillStyle=col;c.fillRect(x,y,w,h);}};
const WOOD=new Set(['#79563c','#ad8052','#74563e','#77563d','#a77e53','#8d6847','#523b2b']);
const PLASTER=new Set(['#baa58b','#9b856d']);
const STONE=new Set(['#887e70','#938574','#a59782','#8e8170','#b0a18c','#978873','#877a68','#9f907a','#b1a089','#968875']);
const SLATE=new Set(['#354d5d','#476373','#58778a','#6e8999','#293d4c','#354b5b','#415b6c','#526f81','#4b6374','#607d8d','#8099a5']);
const METAL=new Set(['#49575d','#65747a','#a6b0ad','#344047']);
const TOP=16;
// Convert approved painter to its 2x logical grid. No browser readback or random state.
export function approvedPixels(id,w,h,season='spring'){
 const pixels=new Map(),c={fillStyle:'',fillRect(x,y,ww,hh){
  for(let yy=Math.ceil(y*2-.5);yy<(y+hh)*2-.5;yy++)for(let xx=Math.ceil(x*2-.5);xx<(x+ww)*2-.5;xx++)
   if(xx>=0&&xx<w*2&&yy>=-TOP*2&&yy<h*2)pixels.set(xx+','+yy,this.fillStyle);
 }};
 approved(c,{module:id,x:0,y:0,w,h},'l',season);return pixels;
}
export function materialColor(col,x,y,id){
 const n=hash(x,y,7),xx=x/2,yy=y/2;
 // Never tint the black mouth/ash bed, structural outlines, window glass or snow.
 if(id==='forge'&&xx>=HEARTH.openingLeft&&xx<HEARTH.openingRight&&yy>=HEARTH.openingTop&&yy<HEARTH.openingBottom)return col;
 if(WOOD.has(col)){
  if(n<4&&y%3!==0)return '#624732';
  if(n>96)return '#b18a60';
 }
 if(PLASTER.has(col)&&n<7)return n<3?'#a38e74':'#c4af94';
 if(STONE.has(col)&&n<9)return n<4?'#786c60':'#b3a48e';
 if(SLATE.has(col)&&n<5)return n<2?'#3b5262':'#698594';
 if(METAL.has(col)&&n>94)return '#b5c0bd';
 return col;
}
// Log end silhouettes with irregular diameters, bark, end grain and subdued rings.
export const LOGS=Object.freeze([[6,32,2.5],[11,32,2.5],[16,32,2.5],[19,32,1.5],[4.5,27,1.5],[8.5,27.5,2.5],[14,27,2],[18,27.5,2],[7,23.5,1.5],[12,23.5,2],[17,23.5,1.5]].map(Object.freeze));
function log(c,x,y,rad,i){
 const n=hash(i,13,4),wood=['#ba8d55','#c6a06b','#a97c4a','#d0a36c'][n%4];
 for(let yy=-rad;yy<=rad;yy+=.5){const q=Math.floor(Math.sqrt(Math.max(0,rad*rad-yy*yy))*2)/2;
  r(c,'#4b3528',x-q,y+yy,2*q+.5,.5);
  if(q>.75&&Math.abs(yy)<rad-.25)r(c,wood,x-q+.5,y+yy,2*q-.5,.5);
 }
 if(rad>=2){r(c,'#87613e',x-.5,y-.5,1,1);r(c,'#dfb780',x-rad+.75,y-.5,.5,1);r(c,'#986b43',x+.5,y+1,.5,.5);}
}
export function paintStock(c){
 // Stock only in the existing recess; keep the posts, eaves and floor.
 r(c,'#403026',4,21,16,15);
 r(c,'#604632',4,34.5,16,1.5);
 for(const [i,[x,y,rad]] of LOGS.entries())log(c,x,y,rad,i);
}
export function paintTools(c){
 // Replace simple rack markers with readable hammer, tongs and rasp. All remain inside existing bay.
 r(c,'#403831',5,29,14,6);
 r(c,'#956b43',7.5,30,1,4.5);r(c,'#9ca9aa',5.5,29,5,1.5);r(c,'#56676c',5.5,30,5,.5);
 r(c,'#9ba8a7',12,29,1,5);r(c,'#9ba8a7',14,29,1,5);r(c,'#64757b',12.5,32.5,2,1);r(c,'#b3bcb9',12,29,.5,1);
 r(c,'#718287',17,29,1.5,4);r(c,'#b1b9b5',17,29,.5,4);r(c,'#936b44',17,33,1.5,1.5);
 // Only objects atop the existing workbench. No new external collision footprint.
 r(c,'#323b3e',7,36,5,1);r(c,'#a1adab',7,36,4,.5);
 r(c,'#4b3b30',15,35.5,3,1.5);r(c,'#a48a67',15.5,35.5,2,.5);
}
export function paintMaterials(c,id,w,h,season='spring'){
 const pixels=approvedPixels(id,w,h,season);
 for(const [key,col] of pixels){const [x,y]=key.split(',').map(Number);const next=materialColor(col,x,y,id);if(next!==col)r(c,next,x/2,y/2,.5,.5);}
 if(id==='wood')paintStock(c);
 if(id==='forge')paintTools(c);
}
