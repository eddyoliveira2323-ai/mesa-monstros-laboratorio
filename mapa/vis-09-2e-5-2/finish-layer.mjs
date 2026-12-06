// VIS-09.2E.5.2 — cohesive architectural finish, static, no image assets.
// The approved N layer defines the silhouette and all structural positions.
import {paintModule as prior,paintApron as priorGround} from '../vis-09-2e-5-1/smithy.mjs';
import {SPEC,APRON,MODULES} from '../vis-09-2e-1/smithy.mjs';
import {HEARTH} from '../vis-09-2e-4/workshop-layer.mjs';
import {ROOF_SPECS,gableBounds} from '../vis-09-2e-2/roof-layer.mjs';
import {TILE} from '../map-01-5-1/model.mjs';
const r=(c,col,x,y,w,h)=>{if(w>0&&h>0){c.fillStyle=col;c.fillRect(x,y,w,h);}};
const key=(x,y)=>x+','+y;
function raster(x,y,w,h,fn){
 for(let yy=Math.ceil(y*2-.5);yy<(y+h)*2-.5;yy++)
 for(let xx=Math.ceil(x*2-.5);xx<(x+w)*2-.5;xx++)fn(xx,yy);
}
export function priorPixels(id,w,h,season='spring'){
 const p=new Map(),c={fillStyle:'',fillRect(x,y,ww,hh){raster(x,y,ww,hh,(xx,yy)=>{
  if(xx>=0&&xx<w*2&&yy>=-32&&yy<h*2)p.set(key(xx,yy),this.fillStyle);
 });}};
 prior(c,{module:id,x:0,y:0,w,h},'n',season);return p;
}
const roofTones=new Map([
 ['#273a46','#304553'],['#202e39','#293b48'],['#6e8999','#627f90'],
 ['#526f81','#4e6879'],['#58778a','#567383'],['#263a47','#354b59'],
 ['#7894a1','#708c9b'],['#405d6d','#446272']
]);
function roofPixel(id,x,y){
 if(id==='wood'||id==='shop'){const [a,b]=gableBounds(ROOF_SPECS[id],x);return y>=a&&y<b-1.5&&x>=.75&&x<ROOF_SPECS[id].w-.75;}
 return id==='forge'&&y<18;
}
export function isColdCore(x,y){
 // Shared future flame-safe centre; local logical coordinates.
 return y>=36&&y<47&&Math.hypot(x-HEARTH.axis,Math.min(0,y-HEARTH.centerY))<5.5;
}
function surface(c,p,id){
 for(const [k,col] of p){const [xx,yy]=k.split(',').map(Number),x=(xx+.5)/2,y=(yy+.5)/2;
  if(roofPixel(id,x,y)&&roofTones.has(col))r(c,roofTones.get(col),xx/2,yy/2,.5,.5);
 }
}
function shop(c){
 // Deep lintel shadows and window recesses, not additional architectural elements.
 r(c,'#745a43',3.5,44,22,1);r(c,'#745a43',29,44,15,1);
 r(c,'#523b2b',5.5,51,19,1);r(c,'#5b412d',6.5,52,1,12);
 r(c,'#d7b06b',8,53,6,.5);r(c,'#e3bd77',8,54,.5,3.5);
 r(c,'#d7b06b',17,53,5,.5);r(c,'#986d3f',8,63,14,.5);
 r(c,'#59412e',5,66.5,20,1);r(c,'#92704b',5.5,66,19,.5);
 r(c,'#49352a',19.5,32,9,1);r(c,'#d5ad65',21.5,33.5,2,.5);
 r(c,'#4c3629',29.5,57.5,13,1);r(c,'#38291f',30,59,1,18);
 r(c,'#c19a68',31.5,59.5,.5,17);r(c,'#655c51',32,61.5,9,.5);
 r(c,'#655c51',32,74.5,9,.5);r(c,'#47362b',43,56,1,24);
 // The east post acts as the visual transition to the attached workshop.
 r(c,'#4e392c',47,45,1,29);r(c,'#9c744e',44.5,45,.5,28);
 r(c,'#5c5144',0,79.5,29,.5);r(c,'#5c5144',43,79.5,5,.5);
}
function wood(c){
 // Same timber palette and foundation language as the central store.
 r(c,'#36291f',4,20,16,1);r(c,'#735339',1.5,19,1,18);
 r(c,'#4a3628',22,19,.5,18);r(c,'#9b744d',2,19,.5,17);
 r(c,'#55483a',1,37,22,3);
 for(const [x,w,col] of [[1.5,6,'#8a8070'],[8,6.5,'#9d8e79'],[15,7.5,'#887b6b']]){
  r(c,col,x,37.5,w,2);r(c,'#b0a18a',x,37.5,w,.5);
 }
 // A darker ledge separates the log pile from the base.
 r(c,'#513928',4,35.5,16,.5);
}
function forge(c,p){
 // Roof-to-wall contact, and narrower metal flashing following the existing mask.
 r(c,'#43372e',0,22,56,1);r(c,'#b18a60',.5,23,55,.5);
 r(c,'#543e2e',.5,25,1,27);r(c,'#92704b',1.5,25,.5,26);
 r(c,'#262c2e',27,12,18,1.5);r(c,'#626d72',27.5,12,17,.5);
 r(c,'#4a3b2d',3,25,1,25);r(c,'#2d2723',20,29,1,21);
 // Retain the arch shape; apply stone-by-stone lighting and soot only on the inner rim.
 for(let y=28.5;y<49;y+=.5)for(let x=22.5;x<49.5;x+=.5){
  const X=x+.25,Y=y+.25,dx=X-HEARTH.axis,dy=Y-HEARTH.centerY,d=Math.hypot(dx,Math.min(0,dy));
  const old=p.get(key(x*2,y*2));if(!old||isColdCore(X,Y))continue;
  if(d>=9&&d<13&&old!=='#63594e'){
   if(d<9.6)r(c,'#6b6054',x,y,.5,.5);
   else if(d>=10.5&&d<11.5&&Y<42&&X<36)r(c,'#b5a590',x,y,.5,.5);
  }else if(d>=7&&d<9&&Y>=33&&['#372d28','#302922','#241e1c'].includes(old)){
   r(c,d>=8?'#453a32':'#332a25',x,y,.5,.5);
  }
 }
 // Cold ash shelf and worn sill, with no ember or glow.
 r(c,'#4e443c',28,48,16,1);r(c,'#82786a',30,48,11,.5);
 r(c,'#5b5147',22,51.5,28,.5);
 r(c,'#9d8b73',23,50.5,26,.5);
 // Tool silhouettes and workbench get material-specific bevels, not speckles.
 r(c,'#b7c1bf',5.5,29,4.5,.5);r(c,'#5b3929',7,31,.5,4);
 r(c,'#a8b7b7',11.5,30,.5,3);r(c,'#5d6e73',14,30,.5,3);
 r(c,'#c4ceca',17,29,.5,3);r(c,'#483327',4.5,39,15,.5);
 r(c,'#bc9262',5,37,14,.5);r(c,'#382c23',7,47,10,.5);
 // Small dark billet and tool handle on the existing bench surface.
 r(c,'#56666d',8,36,4,.5);r(c,'#9ba9aa',8,36,3,.5);
 r(c,'#a57c51',15,36,3,.5);
}
export function paintDetail(c,id,w,h,season='spring'){
 const p=priorPixels(id,w,h,season),changed=new Map();
 // Clip every detail to actual painted pixels; never extend a building silhouette.
 const masked={fillStyle:'',fillRect(x,y,ww,hh){raster(x,y,ww,hh,(xx,yy)=>{
  const k=key(xx,yy);if(p.has(k)&&!(id==='forge'&&isColdCore((xx+.5)/2,(yy+.5)/2)))changed.set(k,this.fillStyle);
 });}};
 surface(masked,p,id);
 if(id==='shop')shop(masked);else if(id==='wood')wood(masked);else if(id==='forge')forge(masked,p);
 for(const [k,col] of changed)if(col!==p.get(k)){const [x,y]=k.split(',').map(Number);r(c,col,x/2,y/2,.5,.5);}
}
export function paintAnvil(c){
 // Distinct horn, face, waist, foot and timber stump. Same 8x8 cell.
 r(c,'#4a3528',1,4.5,6,3.5);r(c,'#88623e',1.5,5,4.5,2.5);
 r(c,'#aa8152',2,5,.5,2.5);r(c,'#67452e',5.5,5,1,2.5);
 r(c,'#3c4447',1.5,4,5,1);r(c,'#657379',2,4,4,.5);
 r(c,'#37454b',3,2,2,2);r(c,'#819194',3,2.5,.5,1);
 r(c,'#323e45',1,1,7,1.5);r(c,'#45575e',0,1.5,2,1);
 r(c,'#82959b',.5,1,2,.5);r(c,'#afbbb9',2, .5,5.5,.5);
 r(c,'#596b72',2,1,5.5,1);r(c,'#303a40',7,1.5,1,1);
}
export function paintGround(c,season='spring'){
 priorGround(c,'n',season);
 const X=SPEC.x*TILE,Y=SPEC.y*TILE,ax=X+APRON.x*TILE,ay=Y+APRON.y*TILE;
 // Translucent contact shadows in the existing corridor and courtyard only.
 // Leave the walkable strip unchanged in the navigation model.
 r(c,'#302a2322',X+30,Y+42,2,38);r(c,'#302a2312',X+28.5,Y+43,1.5,37);
 r(c,'#302a231c',X+24,Y+59,1.5,21);
 r(c,'#392f2526',ax,ay,56,2.5);r(c,'#392f2512',ax,ay+2.5,56,1);
 const winter=season==='winter';
 // Rounded stepped wear zone at the work station, no solid prop.
 for(const [j,lo,hi] of [[5,15,27],[6,13,30],[7,12,31],[8,12,31],[9,13,30],[10,15,28]]){
  r(c,winter?'#9d9d90':'#a18c6c',ax+lo,ay+j,hi-lo,1);
 }
 r(c,'#392e2638',ax+16,ay+6.5,8,1.5);r(c,'#392e261c',ax+15,ay+8,10,.5);
 // Quiet edge transition at the front of the apron; keep the path and terrain outside untouched.
 r(c,'#63583c18',ax+1,ay+15,54,1);
}
