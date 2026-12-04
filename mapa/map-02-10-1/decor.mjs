// MAP-02.10.1 — hand-authored pixel furniture; no new gameplay or footprint.
import {TILE} from '../map-01-5-1/model.mjs';
import {drawGardenGround as previousGarden,drawPlazaObject as previousObject,HEIGHT,REFINED_TYPES} from '../map-02-10/decor.mjs';
import {gardenCells,wall,gate,FLOWERS,BOUNDS} from '../map-02-3/garden.mjs';
export {plazaLayers,plazaNavigation,OAK,FAIR,drawHistoricShadow,createOcclusion,occlusionTargets,HEIGHT,SAMPLES,elevation,reservePlaza,TEST_POSITIONS,EVENT_SAMPLE,drawRoadTrim,DECOR,drawPlazaGround,REFINED_TYPES} from '../map-02-10/decor.mjs';
export const FRUIT_PRESENTATION=Object.freeze({kind:'generic-visual',harvestable:false,inventory:false,persistence:false});
const r=(c,col,x,y,w=1,h=1)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);};
function hash(x,y,k=0){let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
const rock=['#6c6a60','#8c8778','#a5a08f','#beb4a0','#d8cdb3','#e7dbc0'];
const timber=['#49382c','#624a35','#805d40','#aa8052','#c99d66','#dfbb85'];
const iron=['#373c39','#50554e','#70766a','#a6aa93'];
const greens={spring:['#294936','#3c633a','#537e43','#78a052','#a6be72'],summer:['#294735','#365a37','#4d753b','#6e9446','#97b35b'],autumn:['#454d32','#626a36','#858b42','#aaa350','#c8b96a'],winter:['#455e50','#647b69','#8b9f8a','#b6c6b2','#e1e8db']};
function ellipse(c,col,x,y,rx,ry){for(let j=-ry;j<=ry;j++){const k=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/ry)**2)));r(c,col,x-k,y+j,2*k+1,1);}}
function poly(c,col,pts){const lo=Math.floor(Math.min(...pts.map(p=>p[1]))),hi=Math.ceil(Math.max(...pts.map(p=>p[1])));for(let y=lo;y<hi;y++){const xs=[];for(let i=0;i<pts.length;i++){const [a,b]=pts[i],[d,e]=pts[(i+1)%pts.length];if((b<=y+.5&&e>y+.5)||(e<=y+.5&&b>y+.5))xs.push(a+(d-a)*(y+.5-b)/(e-b));}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){const l=Math.ceil(xs[i]),rr=Math.ceil(xs[i+1]);if(rr>l)r(c,col,l,y,rr-l,1);}}}
function plank(c,x,y,w,h,seed=0){r(c,timber[0],x,y,w,h);r(c,timber[3],x+1,y+1,w-2,h-2);r(c,timber[4],x+1,y+1,w-2,1);if(h>3)r(c,timber[2],x+1,y+h-2,w-2,1);for(let i=2;i<w-3;i+=4){const k=Math.floor(hash(x+i,y,seed)*2);r(c,timber[2],x+i,y+Math.min(h-2,2+k),2,1);} }
function masonry(c,x,y,w,h,seed=0){r(c,rock[0],x,y,w,h);const tone=2+Math.floor(hash(x,y,seed)*2);r(c,rock[tone],x+1,y+1,w-2,h-2);r(c,rock[4],x+1,y+1,w-2,1);if(h>=5)r(c,rock[1],x+1,y+h-2,w-2,1);if(w>=6&&h>=5){r(c,rock[tone-1],x+2,y+3,2,1);if(hash(x,y,seed+2)>.55)r(c,rock[4],x+w-3,y+2,1,1);}}
function petals(c,x,y,seed,season){if(season==='winter')return;const p=season==='autumn'?['#ddb16c','#b87e55','#e3c390']:['#f2dcc5','#d998b2','#b3a0d4','#e8c76b'];const color=p[Math.floor(hash(x,y,seed)*p.length)];r(c,'#3c643c',x,y,1,3);r(c,'#73984c',x-1,y+1,3,1);r(c,color,x-1,y-1,3,1);r(c,color,x,y-2,1,3);r(c,'#f0d793',x,y-1);}
function tuft(c,x,y,rx,ry,season,seed){
 const p=greens[season]||greens.spring;
 // A unified dark silhouette with small directional leaf pairs, rather than circular noisy blobs.
 for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++){
  const d=Math.hypot(i/rx,j/ry),n=hash(i,j,seed);
  if(d>1+(n-.5)*.22)continue;
  let tone=d>.87?0:j>ry*.3?1:2;if(j<0&&n>.64&&d<.82)tone=3;r(c,p[tone],x+i,y+j);
 }
 for(let j=-ry+1;j<ry;j+=2)for(let i=-rx+1;i<rx;i+=2){
  if(Math.hypot(i/rx,j/ry)>.78||hash(i,j,seed+8)<.27)continue;
  const tone=j<0?3:2;r(c,p[tone],x+i,y+j,2,1);r(c,p[Math.min(4,tone+1)],x+i,y+j-1,1,1);
 }
}
export function drawGardenGround(c,season,refined=true){
 const count=previousGarden(c,season,true);if(!refined)return count;
 for(const [x,y] of gardenCells())if(wall(x,y)){
  const px=x*TILE,py=y*TILE-HEIGHT;
  masonry(c,px,py,8,8,9);
  // Continuous cap course; individual staggered joints and small chips.
  r(c,rock[4],px,py+1,8,1);r(c,rock[2],px,py+2,8,1);
  const split=2+Math.floor(hash(x,y,41)*4);r(c,rock[0],px+split,py+3,1,4);r(c,rock[3],px+split+1,py+3,1,3);
  if(y===BOUNDS.bottom){r(c,rock[0],px,py+7,8,4);r(c,rock[2],px+1,py+8,6,2);r(c,rock[4],px+1,py+8,6,1);}
  if(season==='winter')r(c,'#e4e9dd',px+1,py,6,2);
  else if(hash(x,y,55)>.76){r(c,'#788651',px+1,py+6,3,1);r(c,'#9aa36b',px+2,py+5,1,1);}
 }
 for(const [x,y] of gardenCells())if(gate(x,y)){
  const px=x*TILE,py=y*TILE;
  for(let k=0;k<4;k++){
   const hi=y===BOUNDS.top?Math.round(k*HEIGHT/3):Math.round((3-k)*HEIGHT/3),yy=py+k*2-hi;
   r(c,rock[0],px,yy,8,4);r(c,rock[3],px,yy,8,2);r(c,rock[4],px,yy,8,1);
   if((x+k)%2===0)r(c,rock[2],px+4,yy+1,1,1);
  }
 }
 for(const {x,y} of FLOWERS){const px=x*TILE,py=y*TILE-HEIGHT,seed=x*17+y;
  if(season==='winter'){r(c,'#e1e8dc',px+2,py+3,4,2);continue;}
  tuft(c,px+4,py+5,3,2,season,seed);
  const n=2+Math.floor(hash(x,y,61)*2);
  for(let i=0;i<n;i++)petals(c,px+2+i*2,py+2+(hash(x,y,i)>.5?1:0),seed+i,season);
 }
 return count;
}
function bench(c,x,y,season){
 ellipse(c,'#39463232',x+1,y,9,2);
 for(const s of [-1,1]){const u=x+s*6;r(c,iron[0],u-1,y-10,3,10);r(c,iron[2],u-1,y-9,1,7);r(c,iron[0],u-2,y-1,4,2);}
 plank(c,x-8,y-12,16,4,1);plank(c,x-8,y-8,16,4,2);
 poly(c,timber[0],[[x-9,y-5],[x+8,y-5],[x+10,y-2],[x-8,y-2]]);
 r(c,timber[4],x-8,y-5,16,1);r(c,timber[3],x-8,y-4,17,2);r(c,timber[2],x-8,y-2,17,1);
 for(const s of [-1,1]){const u=x+s*7;r(c,iron[0],u-1,y-7,3,7);r(c,iron[2],u-1,y-7,2,1);r(c,iron[0],u-2,y-8,4,2);r(c,iron[3],u,y-10);}
 if(season==='winter')r(c,'#e0e7da',x-7,y-12,14,1);
}
function lantern(c,x,y){
 ellipse(c,'#3d473438',x+1,y,5,2);masonry(c,x-4,y-4,8,4,2);r(c,iron[0],x-2,y-6,5,3);
 r(c,iron[0],x-1,y-29,3,23);r(c,iron[2],x-1,y-27,1,20);r(c,'#b59b65',x-2,y-12,5,2);r(c,iron[1],x-2,y-26,5,2);
 poly(c,iron[0],[[x-4,y-37],[x+4,y-37],[x+5,y-28],[x-5,y-28]]);
 for(let j=0;j<7;j++){r(c,['#c28a46','#e7b359','#f6cf78','#ffe7a3','#f6cf78','#dfab56','#bc8443'][j],x-3,y-35+j,7,1);}
 r(c,iron[0],x,y-36,1,8);r(c,'#fff1bd',x-2,y-33,1,3);r(c,iron[2],x-4,y-28,9,1);
 poly(c,iron[0],[[x-6,y-37],[x-2,y-41],[x+2,y-41],[x+6,y-37]]);r(c,iron[2],x-3,y-39,5,1);r(c,'#c9ab70',x,y-43,1,2);
}
function banner(c,x,y){
 ellipse(c,'#3d473438',x,y,4,2);masonry(c,x-3,y-3,6,3,3);r(c,timber[0],x-1,y-29,3,26);r(c,timber[4],x-1,y-28,1,24);
 r(c,iron[0],x-7,y-28,14,2);r(c,'#c5a267',x-6,y-29,12,1);
 poly(c,'#263b50',[[x-5,y-25],[x+5,y-25],[x+5,y-11],[x,y-7],[x-5,y-11]]);
 for(let i=-4;i<=4;i++){const h=14-Math.abs(i);r(c,i<0?'#416787':i===1?'#274762':'#345a78',x+i,y-24,1,h);}
 r(c,'#c1a16a',x-5,y-25,1,14);r(c,'#c1a16a',x+4,y-25,1,14);
 // provisional oak-leaf emblem, not a finalized heraldic asset
 r(c,'#eed18a',x,y-22,1,10);for(let k=0;k<3;k++)for(const s of [-1,1]){r(c,'#d8b673',x+s*(k+1),y-21+k*2,1,2);r(c,'#f0d99a',x+s*(k+1),y-22+k*2);}
}
function planter(c,x,y,season){
 ellipse(c,'#39463236',x+1,y,6,2);plank(c,x-6,y-5,12,5,7);r(c,iron[1],x-5,y-4,1,4);r(c,iron[1],x+4,y-4,1,4);
 tuft(c,x-3,y-7,3,3,season,7);tuft(c,x+2,y-8,4,3,season,13);
 for(let i=0;i<4;i++)petals(c,x-4+i*3,y-10+(i%2),i+5,season);
}
function shrub(c,a,season){
 const x=a.x,y=a.y-HEIGHT,seed=a.cellX*17+a.cellY;
 ellipse(c,'#3e4c343c',x,y,6,2);
 r(c,timber[1],x-1,y-4,2,4);
 // Distinct, low, irregular masses within the inherited shrub footprint.
 tuft(c,x-3,y-4,4,3,season,seed);tuft(c,x+3,y-5,4,4,season,seed+8);tuft(c,x-1,y-8,5,4,season,seed+21);tuft(c,x+2,y-4,4,3,season,seed+43);
 if(season==='spring')for(let i=0;i<3;i++)petals(c,x-4+i*3,y-9+(i%2)*2,seed+i,season);
 if(season==='summer'||season==='autumn'){
  const p=a.fruit==='red'?['#863c45','#bc5358','#ef9b82']:['#444b79','#667cba','#b3c0e0'];
  for(const [dx,dy] of [[-4,-5],[-2,-8],[2,-7],[4,-4],[-1,-3]]){
   if(hash(dx,dy,seed)<.12)continue;r(c,p[0],x+dx,y+dy,2,2);r(c,p[1],x+dx,y+dy,1,2);r(c,p[2],x+dx,y+dy);
  }
 }
 if(season==='winter')for(const [dx,dy] of [[-3,-7],[0,-11],[3,-8]])r(c,'#e1e9de',x+dx,y+dy,2,1);
}
function well(c,x,y,season){
 ellipse(c,'#38463139',x+1,y,9,3);
 // Rounded stone cylinder, offset mortar joints and recessed water.
 for(let j=0;j<10;j++){const half=j<8?8:7;r(c,rock[0],x-half,y-10+j,half*2+1,1);if(j%4!==3)for(let i=-half+1;i<half;i++){const k=(i+Math.floor(j/4)*3+12)%5===0;const tone=k?1:i<-3?3:i>3?1:2;r(c,rock[tone],x+i,y-10+j);}}
 ellipse(c,rock[0],x,y-10,9,4);ellipse(c,rock[4],x,y-11,8,3);ellipse(c,'#253f4d',x,y-11,6,2);r(c,'#568c9a',x-4,y-12,6,1);r(c,'#a4c8c6',x-3,y-12,2,1);
 for(const s of [-1,1]){const u=x+s*7;r(c,timber[0],u-1,y-27,3,17);r(c,timber[4],u-1,y-26,1,15);}
 r(c,timber[0],x-7,y-24,14,3);r(c,timber[4],x-6,y-24,12,1);
 r(c,'#ad9771',x,y-22,1,10);r(c,iron[0],x-2,y-14,5,4);r(c,timber[3],x-1,y-13,3,2);
 // Roof has two distinct slopes, tile courses, ridge cap, and visible underside.
 poly(c,timber[0],[[x-12,y-25],[x-5,y-37],[x+4,y-37],[x+12,y-25]]);
 poly(c,'#795044',[[x-11,y-26],[x-4,y-36],[x,y-36],[x,y-26]]);
 poly(c,'#a06a53',[[x,y-36],[x+4,y-36],[x+11,y-26],[x,y-26]]);
 for(let j=0;j<9;j++){const k=5+Math.floor(j*.65);if(j%3===2)r(c,'#63443b',x-k+1,y-35+j,2*k-1,1);else for(let i=-k+2;i<k-1;i+=4)r(c,i<0?'#a6755d':'#c28d68',x+i,y-35+j,2,1);}
 r(c,'#b98b68',x-4,y-37,9,1);r(c,timber[0],x-12,y-25,25,2);r(c,timber[4],x-11,y-25,23,1);
 if(season==='winter')r(c,'#e3e9df',x-4,y-37,9,2);
}
function board(c,x,y){
 ellipse(c,'#39463238',x,y,6,2);for(const s of [-1,1]){const u=x+s*5;r(c,timber[0],u-1,y-17,3,17);r(c,timber[3],u-1,y-16,1,15);}
 plank(c,x-8,y-23,16,15,6);r(c,timber[1],x-6,y-21,12,11);
 for(const [dx,dy,w,h] of [[-5,-20,5,8],[1,-19,5,7],[-1,-15,4,5]]){r(c,'#b39b71',x+dx+1,y+dy+1,w,h);r(c,'#ebd9b2',x+dx,y+dy,w,h);r(c,'#a69170',x+dx+1,y+dy+3,w-2,1);r(c,'#a69170',x+dx+1,y+dy+5,Math.max(1,w-3),1);r(c,iron[0],x+dx+Math.floor(w/2),y+dy);}
 poly(c,timber[0],[[x-10,y-23],[x-3,y-29],[x+3,y-29],[x+10,y-23]]);
 poly(c,'#98674d',[[x-8,y-24],[x-2,y-28],[x+2,y-28],[x+8,y-24]]);
 r(c,timber[4],x-8,y-24,17,1);r(c,timber[0],x-10,y-23,21,2);
}
// Cache the 18 small objects by season and identity, not per animation frame. Relative origin is (24,46).
const cache=new Map();
export function decorCacheStats(){return {sprites:cache.size,maxBytes:cache.size*48*52*4};}
export function paintFurniture(c,a,season){
 const {x,y}=a;
 switch(a.type){
 case 'bench':bench(c,x,y,season);break;
 case 'lantern':lantern(c,x,y);break;
 case 'banner':banner(c,x,y);break;
 case 'planter':planter(c,x,y,season);break;
 case 'shrub':shrub(c,a,season);break;
 case 'well':well(c,x,y,season);break;
 case 'board':board(c,x,y);break;
 default:return false;
 }return true;
}
export function drawPlazaObject(c,a,season,alpha,raised=true,oakArt='refined',refined=true){
 if(!refined||!REFINED_TYPES.includes(a.type)||a.type==='shrub'&&!raised)return previousObject(c,a,season,alpha,raised,oakArt,true);
 if(typeof document==='undefined'||!c.drawImage)return paintFurniture(c,a,season);
 const key=season+':'+a.id;let img=cache.get(key);
 if(!img){img=document.createElement('canvas');img.width=48;img.height=52;const g=img.getContext('2d');paintFurniture(g,{...a,x:24,y:46},season);cache.set(key,img);}
 c.drawImage(img,a.x-24,a.y-46);return true;
}
