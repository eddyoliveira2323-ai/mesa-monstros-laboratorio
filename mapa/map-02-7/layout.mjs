// MAP-02.7 — first pass towards the approved village concept. No new region transitions.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {tile} from '../map-01-5-1/regions.mjs';
import {plazaLayers as baseLayers,plazaNavigation as baseNav,drawPlazaGround as baseGround,drawPlazaObject as baseDraw,FAIR} from '../map-02-4/layout.mjs';
export {OAK,FAIR,HEIGHT,SAMPLES,elevation,drawGardenGround,reservePlaza,reshapeGround,TEST_POSITIONS,EVENT_SAMPLE,drawHistoricShadow,createOcclusion,occlusionTargets} from '../map-02-4/layout.mjs';
const item=(id,type,x,y)=>Object.freeze({id,kind:'plaza',type,cellX:x,cellY:y,x:(x+.5)*TILE,y:(y+1)*TILE,base:(y+1)*TILE,w:12});
export const DECOR=Object.freeze([
 item('lantern-nw','lantern',79,70),item('lantern-ne','lantern',95,70),
 item('lantern-sw','lantern',79,90),item('lantern-se','lantern',95,90),
 item('planter-w','planter',78,86),item('planter-e','planter',96,86),
 item('banner-w','banner',78,83),item('banner-e','banner',96,83)
]);
export function plazaLayers(raised=true,decor=true){return [...baseLayers(raised),...(decor?DECOR:[])];}
export function plazaNavigation(nav,original,enabled=true,raised=true,decor=true){
 const n=baseNav(nav,original,enabled,raised);if(!enabled||!decor)return n;
 const m=n.village,cells=m.cells.slice();for(const a of DECOR)cells[(a.cellY-m.y)*m.w+a.cellX-m.x]=T.building;
 return {...n,village:{...m,cells}};
}
const r=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
function diamond(c,x,y,size,col){for(let dy=-size;dy<=size;dy++){const k=size-Math.abs(dy);r(c,col,x-k,y+dy,k*2+1,1);}}
export function drawPlazaObject(c,a,season,alpha,raised=true){
 const x=a.x,y=a.y;
 if(a.type==='lantern'){
  r(c,'#4b51443d',x-4,y-1,10,3);r(c,'#777466',x-4,y-4,8,4);r(c,'#b0a58b',x-3,y-5,6,2);
  r(c,'#514637',x-1,y-26,2,21);r(c,'#94734b',x,y-25,1,19);
  r(c,'#4d4233',x-4,y-31,8,10);r(c,'#e7ab4d',x-3,y-29,6,7);r(c,'#ffe7a0',x-2,y-28,3,5);r(c,'#544638',x-5,y-32,10,2);r(c,'#716044',x-3,y-34,6,2);return true;
 }
 if(a.type==='banner'){
  r(c,'#4b51443d',x-3,y-1,9,3);r(c,'#8c7655',x-1,y-27,2,27);r(c,'#514337',x-6,y-26,12,2);
  r(c,'#23495e',x-4,y-24,8,13);r(c,'#b59b62',x-4,y-24,1,13);r(c,'#b59b62',x+3,y-24,1,13);
  diamond(c,x,y-18,2,'#d9be80');r(c,'#d9be80',x,y-17,1,4);return true;
 }
 if(a.type==='planter'){
  r(c,'#514635',x-6,y-5,12,5);r(c,'#a58353',x-5,y-4,10,3);r(c,'#c0a06e',x-5,y-5,10,1);r(c,'#446b3f',x-5,y-9,10,4);
  if(season!=='winter')for(let i=0;i<5;i++){const u=x-4+i*2,v=y-10+(i%2);r(c,i%2?'#e2a4b1':'#f2dfb1',u,v,2,2);}
  else r(c,'#dce7db',x-5,y-9,10,2);return true;
 }
 return baseDraw(c,a,season,alpha,raised);
}
export function drawPlazaGround(c,map,season,style,decor=true){
 const count=baseGround(c,map,season,style);if(map.id!=='village'||!decor)return count;
 // Flush stone mosaic, walkable and unobstructed during festivities.
 const cx=(FAIR.x+FAIR.w/2)*TILE,cy=(FAIR.y+FAIR.h/2)*TILE,ink=season==='winter'?'#b0ae9b':'#a68f66';
 for(let y=-16;y<=16;y++)for(let x=-20;x<=20;x++){const d=Math.hypot(x/20,y/16);if(d>.86&&d<1||d>.65&&d<.73)r(c,ink,Math.round(cx+x),Math.round(cy+y),1,1);}
 for(const [x,y] of [[-24,0],[24,0],[0,-20],[0,20]])diamond(c,Math.round(cx+x),Math.round(cy+y),2,ink);
 r(c,ink,cx,cy-9,1,19);
 for(const sign of [-1,1])for(let i=0;i<3;i++){const x=cx+sign*(2+i*2),y=cy-7+i*4;diamond(c,x,y,3,ink);}
 return count;
}
export function drawRoadTrim(c,map,season){
 if(map.id!=='village')return 0;let count=0;
 for(let y=39;y<127;y++)for(let x=44;x<125;x++){
  if(tile(map,x,y)!==T.path)continue;
  for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){
   if(tile(map,x+dx,y+dy)!==T.grass||(x*13+y*7+dx+dy)%5===0)continue;
   const px=x*TILE+(dx===1?6:dx===-1?0:2),py=y*TILE+(dy===1?6:dy===-1?0:2);
   r(c,season==='winter'?'#b2b7a7':'#aaa083',px,py,dx?2:4,dy?2:4);
   r(c,'#d0c3a4',px,py,dx?1:3,1);count++;
  }
 }return count;
}
