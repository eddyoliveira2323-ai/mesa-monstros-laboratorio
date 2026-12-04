// MAP-02.3 — low raised public garden, experimental geometry and visual height.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {OAK,FAIR,plazaLayers as oldLayers,plazaNavigation as oldNav,drawPlazaObject as oldDraw,footprint as oldFootprint} from '../map-02-2/plaza.mjs';
export {OAK,FAIR,reshapeGround,drawPlazaGround,drawHistoricShadow,createOcclusion,occlusionTargets} from '../map-02-2/plaza.mjs';
export const HEIGHT=5;
export const BOUNDS=Object.freeze({left:82,right:92,top:70,bottom:79});
const {left:L,right:R,top:N,bottom:S}=BOUNDS;
export const GATES=Object.freeze([{id:'north',x:87.5,y:70.5},{id:'south',x:87.5,y:79.5}]);
export const SAMPLES=Object.freeze({north:{region:'village',x:87.5,y:69.5},upper:{region:'village',x:87.5,y:71.5},lower:{region:'village',x:87.5,y:80.5},south:{region:'village',x:87.5,y:78.5}});
export function inside(x,y){return x>=L&&x<=R&&y>=N&&y<=S&&!((x===L||x===R)&&(y===N||y===S));}
export function gate(x,y){return inside(x,y)&&x>=86&&x<=88&&(y===N||y===S);}
export function wall(x,y){return inside(x,y)&&!gate(x,y)&&[[0,-1],[1,0],[0,1],[-1,0]].some(([dx,dy])=>!inside(x+dx,y+dy));}
export const SHRUBS=Object.freeze([{x:84,y:72,fruit:'red'},{x:90,y:72,fruit:'blue'},{x:84,y:78,fruit:'blue'},{x:90,y:78,fruit:'red'}].map((a,i)=>Object.freeze({...a,id:'garden-shrub-'+i,kind:'plaza',type:'shrub',cellX:a.x,cellY:a.y,x:(a.x+.5)*TILE,y:(a.y+1)*TILE,base:(a.y+1)*TILE,w:13})));
export const FLOWERS=Object.freeze([{x:84,y:71},{x:85,y:71},{x:89,y:71},{x:90,y:71},{x:83,y:74},{x:91,y:74},{x:83,y:77},{x:91,y:77},{x:85,y:78},{x:89,y:78}]);
export function elevation(pos,enabled=true){
 if(!enabled||pos.region!=='village')return 0;
 const x=Math.floor(pos.x),y=Math.floor(pos.y);if(!inside(x,y)||wall(x,y))return 0;
 if(gate(x,y))return HEIGHT*Math.max(0,Math.min(1,y===N?pos.y-N:S+1-pos.y));
 return HEIGHT;
}
export function gardenCells(){const out=[];for(let y=N;y<=S;y++)for(let x=L;x<=R;x++)if(inside(x,y))out.push([x,y]);return out;}
export function gardenBlocked(){return [...gardenCells().filter(([x,y])=>wall(x,y)),...SHRUBS.map(a=>[a.cellX,a.cellY])];}
export function footprint(enabled=true){return enabled?[...oldFootprint(),...gardenBlocked()]:oldFootprint();}
export function plazaNavigation(nav,original,enabled=true,raised=true){
 const b=oldNav(nav,original,enabled);if(!enabled||!raised)return b;const m=b.village,cells=m.cells.slice();
 for(const [x,y] of gardenBlocked())cells[(y-m.y)*m.w+x-m.x]=T.building;
 return {...b,village:{...m,cells}};
}
export function plazaLayers(raised=true){return raised?[...oldLayers(),...SHRUBS]:oldLayers();}
const r=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
const hash=(x,y,k=0)=>{let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
const grass={spring:['#849b59','#79904e','#a3b36d'],summer:['#738d4b','#667e42','#92a85d'],autumn:['#98934e','#85813e','#b2a65d'],winter:['#cdd9cd','#b4c4b6','#e6eee3']};
function stone(c,x,y,w,h,seed){r(c,'#77776a',x,y,w,h);r(c,seed>.5?'#b5ae97':'#a59f8d',x+1,y+1,w-2,Math.max(1,h-2));r(c,'#d1c6aa',x+1,y+1,w-2,1);if(h>3)r(c,'#8d8979',x+1,y+h-2,w-2,1);}
function drawGate(c,x,y,north){
 // Three treads; each strip reaches the next elevation, aligned with the navigable ramp.
 const px=x*TILE,py=y*TILE;
 for(let k=0;k<4;k++){const hi=north?Math.round(k*HEIGHT/3):Math.round((3-k)*HEIGHT/3);
  r(c,'#706e60',px,py+k*2-hi,8,4);r(c,k%2?'#b9ae94':'#c3b79d',px,py+k*2-hi,8,2);r(c,'#ded0b3',px,py+k*2-hi,8,1);}
}
export function drawGardenGround(c,season){
 const pal=grass[season]||grass.spring;
 // Low raised retaining edge; all depth is local, the surrounding map is unchanged.
 for(const [x,y] of gardenCells()){const px=x*TILE,py=y*TILE;if(gate(x,y))continue;
  if(!inside(x,y+1)||gate(x,y+1)){r(c,'#5c5c50',px,py+8-HEIGHT,8,HEIGHT+2);r(c,'#878477',px,py+8-HEIGHT+1,7,HEIGHT);r(c,'#a6a18e',px+1,py+8-HEIGHT+1,5,1);}
 }
 for(const [x,y] of gardenCells()){const px=x*TILE,py=y*TILE-HEIGHT,n=hash(x,y,12);if(gate(x,y))continue;
  r(c,pal[0],px,py,8,8);if(n>.28){r(c,pal[1],px+2,py+5,3,1);r(c,pal[2],px+4,py+2,2,1);}
  if(wall(x,y)){stone(c,px,py,8,8,n);if(y===S||!inside(x,y+1)){r(c,'#777469',px,py+7,8,4);r(c,'#a29c89',px+1,py+8,6,2);}if(season==='winter')r(c,'#e2e9df',px+1,py+1,6,2);}
 }
 for(const [x,y] of gardenCells())if(gate(x,y))drawGate(c,x,y,y===N);
 for(const {x,y} of FLOWERS){const px=x*TILE,py=y*TILE-HEIGHT;if(season==='winter'){r(c,'#e9eee3',px+2,py+3,4,2);continue;}
  for(let i=0;i<3;i++){const dx=1+Math.floor(hash(x,y,90+i)*6),dy=2+Math.floor(hash(x,y,100+i)*5),col=(season==='autumn'?['#d9a34e','#dfb875','#9b6e8c']:['#f0d8a5','#e4a3b3','#b4a1d8'])[(x+y+i)%3];r(c,'#496a3b',px+dx,py+dy,1,3);r(c,col,px+dx-1,py+dy-1,3,1);r(c,col,px+dx,py+dy-2,1,3);r(c,'#e6b954',px+dx,py+dy-1,1,1);}
 }
 return gardenCells().length;
}
function shrub(c,a,season){
 const x=a.x,y=a.y-HEIGHT;
 r(c,'#40513942',x-6,y,12,2);r(c,'#695239',x-1,y-6,2,6);
 const p=season==='winter'?['#54614d','#71816a','#c5d2bd']:season==='autumn'?['#5b6437','#828b42','#b0aa60']:['#355b37','#568445','#8ca95b'];
 for(let dy=-10;dy<=0;dy++)for(let dx=-7;dx<=7;dx++){
  const d=Math.hypot(dx/7,(dy+5)/6);if(d>1+(hash(dx,dy,a.cellX)-.5)*.25)continue;
  const q=hash(dx,dy,a.cellY);r(c,dy<-5&&q>.4?p[2]:q>.25?p[1]:p[0],x+dx,y+dy,1,1);
 }
 if(season==='summer'||season==='autumn')for(const [dx,dy] of [[-4,-6],[2,-7],[5,-4],[-1,-3]]){const berry=a.fruit==='red'?['#a83f48','#e07875']:['#485a9d','#9caedb'];r(c,berry[0],x+dx,y+dy,2,2);r(c,berry[1],x+dx,y+dy,1,1);}
 if(season==='spring')for(const [dx,dy] of [[-3,-7],[4,-5]])r(c,'#e8d9b7',x+dx,y+dy,2,2);
}
export function drawPlazaObject(c,a,season,alpha,raised=true){
 if(raised&&a.type==='shrub'){shrub(c,a,season);return true;}
 if(raised&&a.type==='oak')return oldDraw(c,{...a,y:a.y-HEIGHT},season,alpha);
 return oldDraw(c,a,season,alpha);
}
