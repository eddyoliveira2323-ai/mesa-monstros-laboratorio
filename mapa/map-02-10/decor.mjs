// MAP-02.10 — layered civic furniture, exact footprints inherited from approved plant.
import {TILE} from '../map-01-5-1/model.mjs';
import {drawGardenGround as oldGarden,drawPlazaObject as oldObject,HEIGHT} from '../map-02-8-3/layout.mjs';
import {gardenCells,wall,gate,FLOWERS,BOUNDS} from '../map-02-3/garden.mjs';
export {plazaLayers,plazaNavigation,OAK,FAIR,drawHistoricShadow,createOcclusion,occlusionTargets,HEIGHT,SAMPLES,elevation,reservePlaza,TEST_POSITIONS,EVENT_SAMPLE,drawRoadTrim,DECOR,drawPlazaGround} from '../map-02-8-3/layout.mjs';
const r=(c,col,x,y,w=1,h=1)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);};
const hash=(x,y,k=0)=>((Math.imul(x+37,73856093)^Math.imul(y+91,19349663)^Math.imul(k+17,83492791))>>>0)/4294967296;
const stone=['#777368','#9e9786','#b8b09b','#d0c4a9','#e0d4bb'];
const wood=['#4d382b','#745137','#9e7247','#c49b65','#dfb77a'];
const green={spring:['#345b39','#4f793e','#729948','#a4b968'],summer:['#305439','#426b39','#669144','#94ae5b'],autumn:['#565f35','#77813e','#a3a34d','#c3b965'],winter:['#526453','#6f836b','#a0af9a','#dce5d8']};
function oval(c,col,x,y,rx,ry){for(let j=-ry;j<=ry;j++){const k=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/ry)**2)));r(c,col,x-k,y+j,k*2+1,1);}}
function block(c,x,y,w,h,seed=0){
 r(c,stone[0],x,y,w,h);r(c,stone[1+seed%2],x+1,y+1,w-2,h-2);
 r(c,stone[3],x+1,y+1,w-2,1);r(c,stone[0],x+1,y+h-2,w-2,1);
 if(w>5)r(c,stone[2],x+2,y+2,2,1);
}
function flower(c,x,y,i,season){
 if(season==='winter'){r(c,'#e5e8dc',x-1,y,3,1);return;}
 const col=(season==='autumn'?['#d39a4e','#e5bd72','#ad7d95']:['#f2dbc0','#dc8fae','#bd9cdb','#faf0cf'])[i%(season==='autumn'?3:4)];
 r(c,'#426b3c',x,y,1,4);r(c,'#75994c',x-1,y+2,3,1);r(c,col,x-1,y-1,3,1);r(c,col,x,y-2,1,3);r(c,'#ebbd60',x,y-1,1,1);
}
function leaves(c,x,y,rx,ry,season,seed){
 const p=green[season]||green.spring;
 for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++){
  const d=Math.hypot(i/rx,j/ry),n=hash(i,j,seed);
  if(d>1+(n-.5)*.2)continue;
  let t=j<0?2:1;if(d>.86)t=0;else if(j<0&&n>.62)t=3;else if(n<.2)t=0;
  r(c,p[t],x+i,y+j);
 }
}
export function drawGardenGround(c,season,refined=true){
 const count=oldGarden(c,season);if(!refined)return count;
 // Courses follow the existing wall cells; never cover either navigable staircase.
 for(const [x,y] of gardenCells())if(wall(x,y)){
  const px=x*TILE,py=y*TILE-HEIGHT;
  block(c,px,py,8,8,(x+y)%2);
  if((x+y)%2===0){r(c,stone[0],px+4,py+2,1,3);r(c,stone[3],px+5,py+2,1,3);}
  else{r(c,stone[0],px+1,py+4,6,1);r(c,stone[3],px+1,py+5,6,1);}
  if(season==='winter')r(c,'#e2e9dd',px+1,py+1,6,2);
  if(y===BOUNDS.bottom){r(c,stone[0],px,py+7,8,4);r(c,stone[1],px+1,py+8,6,2);r(c,stone[3],px+1,py+8,6,1);}
 }
 for(const [x,y] of gardenCells())if(gate(x,y)){
  const px=x*TILE,py=y*TILE;
  for(let k=0;k<4;k++){const hi=y===BOUNDS.top?Math.round(k*HEIGHT/3):Math.round((3-k)*HEIGHT/3);
   r(c,stone[0],px,py+k*2-hi,8,4);r(c,stone[2],px,py+k*2-hi,8,2);r(c,stone[4],px,py+k*2-hi,8,1);
  }
 }
 // More dense flowerbeds only at the already approved flower positions.
 for(const {x,y} of FLOWERS){const px=x*TILE,py=y*TILE-HEIGHT;
  if(season!=='winter'){leaves(c,px+4,py+5,3,2,season,x+y);for(let i=0;i<3;i++)flower(c,px+2+i*2,py+2+(i%2),x+y+i,season);}
 }
 return count;
}
function bench(c,x,y,season){
 oval(c,'#414a3538',x,y,9,2);
 for(const s of [-1,1]){r(c,wood[0],x+s*7-1,y-11,3,11);r(c,wood[2],x+s*7-1,y-10,1,9);}
 r(c,wood[0],x-8,y-12,16,7);
 for(let k=0;k<2;k++){r(c,wood[2],x-7,y-11+k*3,14,2);r(c,wood[3],x-7,y-11+k*3,14,1);}
 r(c,wood[0],x-9,y-5,18,4);r(c,wood[3],x-8,y-5,16,2);r(c,wood[1],x-8,y-3,16,1);
 for(const s of [-1,1]){r(c,wood[0],x+s*7-1,y-6,3,6);r(c,wood[3],x+s*7-1,y-7,4,1);}
 if(season==='winter')r(c,'#e2e9dd',x-7,y-12,14,1);
}
function lantern(c,x,y){
 oval(c,'#46503936',x,y,5,2);block(c,x-4,y-4,8,4,1);
 r(c,'#483e32',x-1,y-27,3,23);r(c,'#b09561',x-1,y-26,1,20);
 r(c,'#65503a',x-3,y-25,7,2);r(c,'#423b32',x-5,y-35,10,11);
 r(c,'#be8340',x-4,y-33,8,8);r(c,'#f2bc61',x-3,y-32,6,6);r(c,'#ffdf8b',x-2,y-31,4,4);
 r(c,'#fff0bc',x-2,y-30,2,3);r(c,'#72543a',x,y-33,1,8);
 r(c,'#4b4133',x-6,y-36,12,2);r(c,'#846548',x-4,y-38,8,2);r(c,'#b39a65',x-1,y-40,2,2);
}
function banner(c,x,y){
 oval(c,'#404a3433',x,y,4,2);block(c,x-3,y-3,6,3,1);
 r(c,wood[0],x-1,y-29,3,26);r(c,wood[3],x-1,y-28,1,24);r(c,wood[0],x-7,y-28,14,2);r(c,'#b79a61',x-6,y-29,12,1);
 r(c,'#243b50',x-5,y-25,10,14);r(c,'#315675',x-4,y-24,8,12);r(c,'#ba9d59',x-5,y-25,1,14);r(c,'#ba9d59',x+4,y-25,1,14);
 for(let j=0;j<4;j++)r(c,'#243b50',x-4+j,y-11+j,9-j*2,1);
 r(c,'#e4c47c',x,y-22,1,9);
 for(let i=0;i<3;i++)for(const s of [-1,1]){r(c,'#d9b66e',x+s*(i+1),y-21+i*2,1,2);r(c,'#e8cd8c',x+s*(i+1),y-22+i*2,1,1);}
}
function planter(c,x,y,season){
 oval(c,'#43503b38',x,y,6,2);r(c,wood[0],x-6,y-5,12,5);r(c,wood[2],x-5,y-4,10,3);r(c,wood[3],x-6,y-5,12,1);
 r(c,wood[1],x-5,y-1,2,2);r(c,wood[1],x+3,y-1,2,2);
 leaves(c,x,y-7,6,3,season,13);for(let i=0;i<4;i++)flower(c,x-4+i*3,y-10+(i%2),i,season);
}
function shrub(c,a,season){
 const x=a.x,y=a.y-HEIGHT;oval(c,'#40513940',x,y,6,2);
 leaves(c,x-3,y-5,4,4,season,a.cellX);leaves(c,x+3,y-5,4,5,season,a.cellY);leaves(c,x,y-8,5,4,season,a.cellX+a.cellY);
 if(season==='summer'||season==='autumn')for(const [dx,dy] of [[-4,-6],[2,-8],[4,-4],[-1,-3]]){const p=a.fruit==='red'?['#9d3c46','#e38883']:['#4e5c98','#a5b5dc'];r(c,p[0],x+dx,y+dy,2,2);r(c,p[1],x+dx,y+dy);}
 if(season==='spring')for(let i=0;i<4;i++)flower(c,x-4+i*3,y-9+(i%2)*2,i,season);
}
function well(c,x,y,season){
 oval(c,'#3f49383a',x,y,9,3);
 r(c,stone[0],x-8,y-10,16,10);r(c,stone[1],x-7,y-9,14,8);
 for(let i=0;i<2;i++){r(c,stone[2],x-6,y-8+i*4,12,3);r(c,stone[0],x-7,y-5+i*4,14,1);r(c,stone[0],x-2+i*4,y-8+i*4,1,3);}
 oval(c,stone[0],x,y-10,9,4);oval(c,stone[3],x,y-11,8,3);oval(c,'#355662',x,y-11,6,2);r(c,'#83b5bc',x-4,y-12,5,1);
 for(const s of [-1,1]){r(c,wood[0],x+s*7-1,y-27,3,17);r(c,wood[3],x+s*7-1,y-26,1,16);}
 r(c,wood[1],x-1,y-26,2,12);r(c,'#6f6958',x-2,y-14,4,3);
 for(let j=0;j<11;j++){const k=j+1;r(c,wood[0],x-k,y-36+j,k*2+1,1);if(j>1&&j<10)r(c,j%3===0?wood[3]:wood[2],x-k+1,y-36+j,k*2-1,1);}
 r(c,wood[0],x-11,y-25,23,2);r(c,wood[3],x-10,y-25,21,1);
 if(season==='winter')r(c,'#dfe6dc',x-2,y-35,5,1);
}
function board(c,x,y){
 oval(c,'#414a3538',x,y,6,2);for(const s of [-1,1]){r(c,wood[0],x+s*5-1,y-17,3,17);r(c,wood[2],x+s*5-1,y-16,1,15);}
 r(c,wood[0],x-8,y-23,16,15);r(c,wood[2],x-7,y-22,14,13);r(c,wood[3],x-6,y-21,12,11);
 for(const s of [-1,1]){r(c,'#ead8ae',x+s*3-2,y-20,5,8);r(c,'#a68f68',x+s*3-1,y-17,3,1);r(c,'#a68f68',x+s*3-1,y-15,2,1);r(c,wood[0],x+s*3,y-20);}
 for(let i=0;i<5;i++)r(c,i%2?wood[2]:wood[0],x-i-3,y-28+i,7+i*2,1);
 r(c,wood[0],x-9,y-23,18,2);r(c,wood[3],x-8,y-23,16,1);
}
export const REFINED_TYPES=Object.freeze(['bench','lantern','banner','planter','shrub','well','board']);
export function drawPlazaObject(c,a,season,alpha,raised=true,oakArt='refined',refined=true){
 if(!refined||!REFINED_TYPES.includes(a.type))return oldObject(c,a,season,alpha,raised,oakArt);
 const x=a.x,y=a.y;
 if(a.type==='bench')bench(c,x,y,season);
 else if(a.type==='lantern')lantern(c,x,y);
 else if(a.type==='banner')banner(c,x,y);
 else if(a.type==='planter')planter(c,x,y,season);
 else if(a.type==='shrub'&&raised)shrub(c,a,season);
 else if(a.type==='well')well(c,x,y,season);
 else if(a.type==='board')board(c,x,y);
 else return oldObject(c,a,season,alpha,raised,oakArt);
 return true;
}
