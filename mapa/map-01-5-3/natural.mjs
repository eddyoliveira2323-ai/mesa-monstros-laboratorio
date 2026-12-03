// MAP-01 — deterministic visual-only terrain. Coordinates remain in MAP-00 world pixels.
import {TILE,T} from '../map-01-5-1/model.mjs';
import {tile,walkable} from '../map-01-5-1/regions.mjs';
import {drawSurfaceCell} from '../map-01-2/surface.mjs';
import {drawRiverCell,drawRiverBank,riverMotion} from '../map-01-4-1/banks.mjs';
import {drawCoastCell,drawCoastEdge,coastMotion} from '../map-01-5-2/coast.mjs';
import {drawMouthCell,coastMotion as mouthCoastMotion,riverMotion as mouthRiverMotion} from './mouth.mjs';
import {drawCoastCell as expandedCell,drawCoastEdge as expandedEdge,coastMotion as expandedMotion} from '../map-01-5-1/coast.mjs';
export const RASTER_SCALE=2;
const grass=t=>[T.grass,T.tree,T.building,T.reserve].includes(t);
const wet=t=>t===T.river||t===T.sea;
const dirt=t=>t===T.path||t===T.plaza;
export const seed=(x,y,k=0)=>{let n=Math.imul(x+371,374761393)^Math.imul(y+719,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
const rect=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
const pick=(a,n)=>a[Math.min(a.length-1,Math.floor(n*a.length))];
const palettes={farm:['#89a45e','#8da762','#90aa65','#86a05a'],village:['#8ba363','#8ea667','#91a86a','#87a05f'],forest:['#71934f','#779854','#7a9a56','#759451'],coast:['#99ac69','#96a967','#9aaf6c','#94a564']};
export function biome(x,y){return y<39?'forest':y>=119?'coast':x<44&&y<96?'farm':'village';}
export function terrainColor(x,y){const n=seed(Math.floor(x/5),Math.floor(y/5),4),m=seed(x,y,5);return pick(palettes[biome(x,y)],n*.8+m*.2);}
const sides=[[0,-1],[1,0],[0,1],[-1,0]];
function strip(c,color,px,py,side,depth,offset=0){
 if(side===0)rect(c,color,px,py+offset,8,depth);
 if(side===1)rect(c,color,px+8-depth-offset,py,depth,8);
 if(side===2)rect(c,color,px,py+8-depth-offset,8,depth);
 if(side===3)rect(c,color,px+offset,py,depth,8);
}
function tuft(c,x,y,n){
 rect(c,'#5d8147',x,y+1,3,.5);rect(c,'#648a48',x+.5,y-1,.5,2.5);rect(c,'#6c914b',x+2,y-1.5,.5,3);rect(c,'#b2c779',x+1,y-.5,.5,1.5);
 if(n<.22){rect(c,n<.1?'#e8db91':'#eee1c2',x+2,y-2,1,1);rect(c,'#d7a960',x+2.5,y-2,.5,.5);}
}
export function drawNaturalGround(c,map,collision=false,low=false,obstacles=map,mode='combined',sample=(x,y)=>map.edgeTile(x,y),hydro='refined',coast='refined',mouth=true){
 let count=0;
 for(let y=map.y;y<map.y+map.h;y++)for(let x=map.x;x<map.x+map.w;x++){if(!map.owns(x,y))continue;count++;
 const t=tile(map,x,y),px=x*TILE,py=y*TILE,n=seed(x,y),m=seed(x,y,1),a=sides.map(([dx,dy])=>map.edgeTile(x+dx,y+dy));
 if(coast==='refined'&&t===T.path&&y>=126&&mode!=='grass'&&mode!=='previous'){
  drawCoastCell(c,sample,x,y,t,low);
 }else if(mode!=='previous'&&(grass(t)||t===T.path)){
  drawSurfaceCell(c,sample,x,y,mode);
  if(grass(t)&&low&&n<(biome(x,y)==='forest'?.55:.29))tuft(c,px+1+Math.floor(m*3),py+4,n);
  if(grass(t)&&low&&n>.91){rect(c,'#687d5755',px+3,py+5,3,1);rect(c,'#a8ae90',px+3.5,py+4.5,2,1);rect(c,'#c4c7a9',px+4,py+4.5,1,.5);}
  if(grass(t))a.forEach((v,i)=>{if(wet(v)){if(hydro==='previous'||v!==T.river)strip(c,'#758e51',px,py,i,1);if(low&&m<.58){const u=i===1?px+6:i===3?px+1:px+3,v=i===0?py+2:i===2?py+7:py+5;tuft(c,u,v,n);}}});
 }else if(grass(t)){
  rect(c,terrainColor(x,y),px,py,8,8);
  for(let i=0;i<3;i++){const u=seed(x,y,10+i),v=seed(x,y,20+i);rect(c,i===0?'#78944f35':'#b3c77a40',px+Math.floor(u*14)*.5,py+Math.floor(v*14)*.5,i===1?1.5:1,.5);}
  if(low&&n<(biome(x,y)==='forest'?.55:.29))tuft(c,px+1+Math.floor(m*3),py+4,n);
  if(low&&n>.91){rect(c,'#687d5755',px+3,py+5,3,1);rect(c,'#a8ae90',px+3.5,py+4.5,2,1);rect(c,'#c4c7a9',px+4,py+4.5,1,.5);}
  a.forEach((v,i)=>{if(wet(v)){if(hydro==='previous'||v!==T.river)strip(c,'#758e51',px,py,i,1);if(low&&m<.58){const u=i===1?px+6:i===3?px+1:px+3, v=i===0?py+2:i===2?py+7:py+5;tuft(c,u,v,n);}}});
 }else if(dirt(t)){
  const plaza=t===T.plaza;
  rect(c,plaza?'#c3b18c':pick(['#c3ad7d','#c5b080','#c8b383'],m),px,py,8,8);
  if(plaza){rect(c,'#b4a17d',px,py+7.5,8,.5);rect(c,'#b4a17d',px+(y%2?4:0),py,.5,7.5);rect(c,'#d0be99',px+.5,py+.5,3,.5);}
  else{a.forEach((v,i)=>{if(grass(v)){strip(c,'#b4a06c',px,py,i,.5);for(let j=0;j<4;j++){const d=seed(x,y,i*9+j);if(d<.65){const u=j*2,depth=d<.3?1.5:.5; if(i===0)rect(c,terrainColor(x,y-1),px+u,py,2,depth);if(i===1)rect(c,terrainColor(x+1,y),px+8-depth,py+u,depth,2);if(i===2)rect(c,terrainColor(x,y+1),px+u,py+8-depth,2,depth);if(i===3)rect(c,terrainColor(x-1,y),px,py+u,depth,2);}}}});}
  if(n<.7){rect(c,'#a9946955',px+1+Math.floor(m*4),py+3,1.5,.5);rect(c,'#ded0a755',px+5,py+5,1,.5);}
 }else if(t===T.river&&hydro==='refined'){
  drawRiverCell(c,sample,x,y);
 }else if(coast!=='previous'&&(t===T.sea||t===T.sand)){
  (coast==='refined'?drawCoastCell:expandedCell)(c,sample,x,y,t,low);
 }else if(wet(t)){
  rect(c,t===T.sea?pick(['#4a819c','#4c849e','#4e859f'],m):pick(['#568c9d','#598fa0','#5b91a1'],m),px,py,8,8);
  a.forEach((v,i)=>{if(!wet(v)&&v!==T.bridge&&v!==T.pier){strip(c,t===T.sea?'#7aa7b4':'#83b0b0',px,py,i,1.5);strip(c,v===T.sand?'#b1cdc3':'#aac3a1',px,py,i,.5);}});
  if(n<.32){rect(c,'#a3cbd044',px+1,py+2,3,.5);rect(c,'#315e7555',px+4,py+5,2,.5);}
 }else if(t===T.sand){
  rect(c,pick(['#ddc897','#e0cc9a','#dfca96'],m),px,py,8,8);
  if(n<.65){rect(c,'#c4af7c77',px+1,py+4,1,.5);rect(c,'#f1deb0',px+5,py+2,1,.5);}
  if(low&&n>.975){rect(c,'#ae8b6f',px+3,py+4,2,1);rect(c,'#f2e1c0',px+3,py+3.5,1.5,1);}
  a.forEach((v,i)=>{if(wet(v))strip(c,'#c2b58c',px,py,i,1);});
 }else if(t===T.field){
  rect(c,'#96714a',px,py,8,8);rect(c,'#735438',px,py+6,8,1.5);rect(c,'#b18a5b',px,py+.5,8,1);
  if(low&&n<.82){rect(c,'#4f773d',px+2.5,py+2,3,3);rect(c,'#85a851',px+2,py+2,2,1.5);rect(c,'#9fba63',px+4,py+1.5,1.5,1.5);}
 }else if(t===T.bridge||t===T.pier){
  rect(c,pick(['#aa8156','#b08a5e','#b38b5b'],m),px,py,8,8);rect(c,'#6d4e35',px,py+7.5,8,.5);rect(c,'#d3ab76',px,py+.5,8,.5);rect(c,'#77583d',px+1,py+2,.5,.5);rect(c,'#77583d',px+6.5,py+2,.5,.5);
 }else rect(c,'#8ba363',px,py,8,8);
 if(coast!=='previous'&&grass(t))(coast==='refined'?drawCoastEdge:expandedEdge)(c,sample,x,y,t);
 if(hydro==='refined'&&(grass(t)||t===T.path))drawRiverBank(c,sample,x,y);
 if(mouth&&hydro==='refined'&&coast==='refined')drawMouthCell(c,sample,x,y,t,mode);
 if(collision&&!walkable(obstacles,x,y))rect(c,'#a94a47',px+3,py+3,2,2);
 }
 return count;
}
// Draw only water tiles intersecting the viewport; phase uses world coordinates.
export function drawWater(c,map,view,w,h,time,animate=true,hydro='refined',sample=(x,y)=>map.edgeTile(x,y),coast='refined',mouth=true){
 const {x,y,z}=view,phase=animate?Math.floor(time/180)%16:0;
 const left=Math.max(map.x,Math.floor(-x/(TILE*z))),right=Math.min(map.x+map.w,Math.ceil((w-x)/(TILE*z))),top=Math.max(map.y,Math.floor(-y/(TILE*z))),bottom=Math.min(map.y+map.h,Math.ceil((h-y)/(TILE*z)));
 let count=0,freshwater=0,seaTiles=0,surfDraws=0;const riverPhase=animate?Math.floor(time/120)%24:0;c.save();c.translate(x,y);c.scale(z,z);
 for(let j=top;j<bottom;j++)for(let i=left;i<right;i++){if(!map.owns(i,j))continue;const kind=tile(map,i,j);if(coast!=='previous'&&kind===T.sand){surfDraws+=(coast==='refined'?(mouth&&hydro==='refined'?mouthCoastMotion:coastMotion):expandedMotion)(c,sample,i,j,kind,riverPhase);continue;}if(!wet(kind))continue;count++;if(kind===T.sea){seaTiles++;if(coast!=='previous'){surfDraws+=(coast==='refined'?(mouth&&hydro==='refined'?mouthCoastMotion:coastMotion):expandedMotion)(c,sample,i,j,kind,riverPhase);continue;}}if(tile(map,i,j)===T.river){freshwater++;if(hydro==='refined'){(mouth&&coast==='refined'?mouthRiverMotion:riverMotion)(c,i,j,riverPhase,sample);continue;}}const n=seed(i,j,3),p=(phase+Math.floor(n*16))%16,px=i*TILE,py=j*TILE,sea=tile(map,i,j)===T.sea;
 if(n<.55){const a=1+(p%5)*.5,b=2+Math.floor(seed(i,j,7)*4),len=sea?3:2.5;rect(c,sea?'#a6d0da88':'#a8d0d088',px+a,py+b,len,.5);if(p<8)rect(c,'#e2eee988',px+a+.5,py+b-.5,1,.5);}
 if(sea&&p<5&&map.edgeTile(i,j-1)===T.sand)rect(c,'#e1eee0aa',px+1,py+1+p*.5,5,.5);
 }
 c.restore();return {count,phase:hydro==='refined'||coast!=='previous'?riverPhase:phase,freshwater,seaTiles,surfDraws};
}
