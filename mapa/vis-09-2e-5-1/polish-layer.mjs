// VIS-09.2E.5.1 — controlled static finish, based on E.4, not the noisy E.5 pass.
import {approvedPixels} from '../vis-09-2e-5/materials-layer.mjs';
import {HEARTH} from '../vis-09-2e-4/workshop-layer.mjs';
import {SPEC,APRON} from '../vis-09-2e-1/smithy.mjs';
import {TILE} from '../map-01-5-1/model.mjs';
const r=(c,col,x,y,w,h)=>{if(w>0&&h>0){c.fillStyle=col;c.fillRect(x,y,w,h);}};
const hash=(x,y,s=0)=>((Math.imul(x+71,73856093)^Math.imul(y+37,19349663)^Math.imul(s+1,83492791))>>>0)%101;
const WOOD=new Set(['#79563c','#74563e','#77563d','#8d6847','#523b2b']);
const STONE=new Set(['#887e70','#938574','#a59782','#8e8170','#b0a18c','#978873','#877a68','#9f907a','#b1a089','#968875']);
const SLATE=new Set(['#354d5d','#476373','#58778a','#6e8999','#293d4c','#354b5b','#415b6c','#526f81','#4b6374','#607d8d','#8099a5']);
const shade=(col,n)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,parseInt(col.slice(i,i+2),16)+n)).toString(16).padStart(2,'0')).join('');
export function finishColor(p,col,x,y,id){
 const X=x/2,Y=y/2,at=(a,b)=>p.get(a+','+b);
 if(id==='forge'&&X>=HEARTH.openingLeft&&X<HEARTH.openingRight&&Y>=HEARTH.openingTop&&Y<HEARTH.openingBottom)return col;
 if(col==='#baa58b'){
  // Broad, almost untextured plaster with contact shading alongside framing.
  if(at(x-2,y)==='#403229'||at(x,y-2)==='#403229')return '#a99379';
  if(id==='shop'&&Y>=44&&Y<48)return '#ae987f';
  return col;
 }
 if(WOOD.has(col)){
  // Continuous grain strokes, aligned with the long dimension of the beam.
  const vertical=at(x,y-4)===col&&at(x,y+4)===col;
  if(vertical&&x%5===0&&hash(Math.floor(x/5),Math.floor(y/14),3)<45)return shade(col,-9);
  if(!vertical&&y%5===0&&at(x-4,y)===col&&at(x+4,y)===col&&hash(Math.floor(x/16),Math.floor(y/5),3)<45)return shade(col,-8);
 }
 if(STONE.has(col)){
  // Beveled masonry edges, coherent with the existing joints.
  const seam=new Set(['#63594e','#62594e','#372d28','#403229','#51483d','#514b45']);
  if(seam.has(at(x,y-1)))return shade(col,7);
  if(seam.has(at(x,y+1)))return shade(col,-9);
 }
 if(SLATE.has(col)){
  // One edge highlight, no random speckling on tile faces.
  if(at(x,y-1)==='#273a46'||at(x,y-1)==='#202e39')return shade(col,5);
 }
 return col;
}
function log(c,x,y,rx,ry,i){
 const col=['#bc925d','#cda46f','#a87e4f','#b68b56'][i%4];
 for(let j=-ry;j<ry;j+=.5){const q=Math.floor(rx*Math.sqrt(Math.max(0,1-((j+.25)/ry)**2))*2)/2;
 r(c,'#50372a',x-q,y+j,2*q+.5,.5);
 if(q>=1&&j>=-ry+.5&&j<ry-.5)r(c,col,x-q+.5,y+j,2*q-.5,.5);}
 if(rx>=2){r(c,'#90613b',x-.5,y-.5,1,1);r(c,'#e1b77e',x-rx+.75,y-.5,.5,1);r(c,'#a67545',x+.5,y+1,1,.5);}
}
export function paintStock(c){
 r(c,'#30251e',4,20,16,16);r(c,'#4b3628',4,22,1.5,13);
 const logs=[[6,33,2,2],[10,33,2.5,2.5],[15,33,2.5,2],[18.5,32.5,1.5,2],[5.5,29,1.5,1.5],[9,28.5,2,2],[13,28.5,2,2],[17,28.5,2.5,2],[7,25,2,1.5],[11.5,24.5,2.5,2],[16,24.5,2,1.5],[9,21.5,1.5,1.5]];
 for(const [i,a] of logs.entries())log(c,...a,i);
 r(c,'#674a34',4,35,16,1);r(c,'#96704a',4,35,16,.5);
}
export function paintTools(c){
 // Recessed rack and a real bench top with visible legs and shelf.
 r(c,'#302923',4,27,16,9);r(c,'#76563c',4.5,27.5,15,1.5);r(c,'#a17a50',4.5,27.5,15,.5);
 r(c,'#986d46',7,30,1,5);r(c,'#424d53',5.5,29,4.5,2);r(c,'#9ba7a8',5.5,29,4.5,.5);
 r(c,'#829092',11.5,29.5,1,5);r(c,'#829092',14,29.5,1,5);r(c,'#b1b9b8',12,32,2.5,.5);
 r(c,'#a5adab',17,29,1,4);r(c,'#956b43',16.5,33,2,2);
 r(c,'#4b372a',4,37,16,3);r(c,'#a37b50',4.5,37,15,.75);r(c,'#705038',5,38,14,1);
 r(c,'#51402e',5,40,2,8);r(c,'#8f6945',5.5,40,1,7);r(c,'#51402e',17,40,2,8);
 r(c,'#674b35',7,45,10,2);r(c,'#95704b',7,45,10,.5);
 r(c,'#354045',7,36,5,1);r(c,'#a5b0af',7,36,4,.5);
 r(c,'#6d5942',15,36,3,1);
}
export function paintAnvil(c){
 // Bigger reading without changing its one-cell collision: overhang stays within x0..8.
 r(c,'#594331',1.5,4.5,5,3.5);r(c,'#9c744a',2,5,3.5,2.5);
 r(c,'#704e34',5.5,5,1,3);r(c,'#30363a',1,4,6,1);
 r(c,'#39454a',2.5,1.5,3,3);r(c,'#697a7f',3,2.5,1,1.5);
 r(c,'#303a40',0,0,8,1);r(c,'#8e9fa4',.5,0,7,.5);
 r(c,'#53636a',.5,1,7,1);r(c,'#303a40',1,2,6,.5);
}
export function paintFinish(c,id,w,h,season='spring'){
 if(id==='anvil'){paintAnvil(c);return;}
 const p=approvedPixels(id,w,h,season);
 for(const [key,col] of p){const [x,y]=key.split(',').map(Number),next=finishColor(p,col,x,y,id);if(next!==col)r(c,next,x/2,y/2,.5,.5);}
 if(id==='wood')paintStock(c);
 if(id==='forge'){
  paintTools(c);
  // Two stepped floor planes and a continuous sill, outside the mouth.
  r(c,'#766c5e',3,52,50,1);r(c,'#9d907b',3,53,50,2);
  for(let x=5;x<53;x+=8)r(c,'#807460',x,53,.5,2);
  r(c,'#b1a18a',3,53,50,.5);
 }
}
export function paintPolishedApron(c,season='spring'){
 const x=(SPEC.x+APRON.x)*TILE,y=(SPEC.y+APRON.y)*TILE,w=APRON.w*TILE,h=APRON.h*TILE;
 const winter=season==='winter',base=winter?'#aba99a':'#b39f7d';
 r(c,base,x,y,w,h);
 // Compacted earth, subdued staggered stone threshold and work wear; no new obstacle.
 r(c,winter?'#8f9086':'#8f8068',x,y,w,2);
 for(let k=0;k<w;k+=7){const n=Math.min(7,w-k);r(c,winter?'#b9b9ac':'#b6a58c',x+k+.5,y+.5,n-1,1); }
 for(let j=3;j<h-1;j+=3.5)for(let k=1;k<w-3;k+=5.5){
  if(hash(k,j,13)<42)r(c,winter?'#b4b1a1':'#aa9675',x+k,y+j,Math.min(4,w-k),.5);
 }
 // Local contact shadow beneath the anvil, grounded in the same existing work area.
 r(c,winter?'#96968a':'#988465',x+17,y+6,7,2);
 r(c,winter?'#a2a195':'#a38f6d',x+16,y+7,9,1);
}
