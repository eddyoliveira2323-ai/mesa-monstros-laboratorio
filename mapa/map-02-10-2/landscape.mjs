// MAP-02.10.2 — lightweight landscape layer. Existing town geometry is read-only.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {tile,START} from '../map-01-5-1/regions.mjs';
import {buildingsFor,CORE,GREEN_POCKETS,PORTALS,roadDistance,closedRuralEdge} from '../map-02-10/urban.mjs';
import {FAIR,plazaLayers,TEST_POSITIONS,SAMPLES} from '../map-02-10-1/decor.mjs';
import {gardenCells} from '../map-02-3/garden.mjs';
const profiles=Object.freeze({
 lia:['logs','crate','bed'], 'home-a':['flowers','pot','bed'], elian:['pot','flowers','bench-small'],
 aldren:['flowers','pot','bench-small'],warehouse:['crate','barrel','crate'],
 cora:['barrel','barrel','flowers'],nilo:['crate','basket','barrel'],
 lidia:['bed','bed','pot'],elysia:['herbs','flowers','pot'],
 helena:['crate','barrel','bench-small'],toren:['logs','crate','barrel'],
 torenhome:['flowers','pot','bed'],'home-b':['flowers','pot','bed']
});
const k=(x,y)=>x+','+y;
const inside=(x,y,b)=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h;
const groundTypes=new Set(['bed','flowers','herbs','edge']);
const cache=new WeakMap();
const reserved=new Set(gardenCells().map(([x,y])=>k(x,y)));
for(const a of plazaLayers(true,true)){
 if(a.type==='oak')continue;
 for(let dx=0;dx<(a.cells||1);dx++){reserved.add(k(a.cellX+dx,a.cellY));if(a.type==='well')reserved.add(k(a.cellX+dx,a.cellY-1));}
}
for(const p of [START,...Object.values(TEST_POSITIONS),...Object.values(SAMPLES),...PORTALS.filter(p=>p.from==='village')]){
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)reserved.add(k(Math.floor(p.x)+i,Math.floor(p.y)+j));
}
export function landscapePlan(map){
 if(map.id!=='village')return [];
 if(cache.has(map))return cache.get(map);
 const used=new Set(),out=[],lots=buildingsFor(map);
 const free=(x,y)=>inside(x,y,CORE)&&map.owns(x,y)&&tile(map,x,y)===T.grass&&!reserved.has(k(x,y))&&!used.has(k(x,y))&&!inside(x,y,FAIR)&&!closedRuralEdge(x,y)&&!lots.some(l=>Math.max(Math.abs(x-l.ex),Math.abs(y-l.ey))<=1);
 function add(type,x,y,owner,variant=0){
  if(!free(x,y))return false;used.add(k(x,y));
  out.push(Object.freeze({id:'land-'+type+'-'+x+'-'+y,kind:'plaza',landscape:true,type,owner,variant,solid:!groundTypes.has(type),cellX:x,cellY:y,x:(x+.5)*TILE,y:(y+1)*TILE,base:(y+1)*TILE,w:TILE}));return true;
 }
 function near(type,tx,ty,owner,allowed,radius=3,variant=0){
  const cells=[];for(let y=ty-radius;y<=ty+radius;y++)for(let x=tx-radius;x<=tx+radius;x++)if(free(x,y)&&allowed(x,y))cells.push([x,y]);
  cells.sort((a,b)=>Math.hypot(a[0]-tx,a[1]-ty)-Math.hypot(b[0]-tx,b[1]-ty)||a[1]-b[1]||a[0]-b[0]);
  return cells.length?add(type,...cells[0],owner,variant):false;
 }
 for(const l of lots){
  const allowed=(x,y)=>x>=l.x-2&&x<=l.x+l.w+1&&y>=l.y-2&&y<=l.y+l.h+2;
  const types=profiles[l.id]||['flowers','pot','bed'];
  // Different activity-specific accents, placed outside the future building footprint.
  near(types[0],l.x-1,l.y+l.h-2,l.id,allowed,4,0);
  near(types[1],l.x+l.w,l.y+l.h-2,l.id,allowed,4,1);
  near(types[2],l.x+Math.floor(l.w/2),l.y-1,l.id,allowed,4,2);
  // Short open fence sections behind selected gardens/residences; never close a yard.
  if(['home-a','home-b','lidia','elysia','torenhome'].includes(l.id)){
   let best=[];
   for(const y of [l.y-2,l.y-1])for(let x=l.x;x<=l.x+l.w-3;x++){
    const run=[];for(let i=0;i<4;i++){if(x+i>=l.x+l.w||!free(x+i,y))break;run.push([x+i,y]);}
    if(run.length>best.length)best=run;
   }
   if(best.length>=3)for(const [x,y] of best)add('fence',x,y,l.id);
  }
 }
 // Four directional markers next to the actual routes; east is a future crossing, not a portal.
 for(const [x,y,dir] of [[48,74,0],[83,43,1],[89,122,2],[121,79,3]])near('sign',x,y,'public',(u,v)=>roadDistance(u+.5,v+.5)<2.5,4,dir);
 // Small green pockets behind the oak: ornamental non-fruiting shrubs and flower groups.
 for(const p of GREEN_POCKETS){
  const allow=(x,y)=>inside(x,y,p);
  near('ornamental',p.x+2,p.y+2,'public',allow,3,0);
  near('flowers',p.x+4,p.y+3,'public',allow,3,1);
  near('bed',p.x+1,p.y+3,'public',allow,3,2);
 }
 // Sparse flat stones and tufts on the grass side of the roads. No new path paving.
 for(let y=CORE.y+1;y<CORE.y+CORE.h-1;y++)for(let x=CORE.x+1;x<CORE.x+CORE.w-1;x++){
  if((Math.imul(x,19)^Math.imul(y,31))%17!==0||!free(x,y)||![[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>tile(map,x+dx,y+dy)===T.path))continue;
  add('edge',x,y,'public',(x+y)%3);
 }
 const result=Object.freeze(out);cache.set(map,result);return result;
}
export function landscapeNavigation(nav,original,enabled=true){
 if(!enabled)return nav;
 const m=nav.village,cells=m.cells.slice();
 for(const a of landscapePlan(original.village))if(a.solid)cells[(a.cellY-m.y)*m.w+a.cellX-m.x]=T.building;
 return {...nav,village:{...m,cells}};
}
const r=(c,col,x,y,w=1,h=1)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);};
const plants={spring:['#3e663b','#6d9650','#a2b96b','#eac0c9','#efdbaf'],summer:['#375f35','#5c8844','#91ab58','#e8b5b4','#e6cb7b'],autumn:['#536137','#8b8c49','#b6ad66','#dba06e','#e6c381'],winter:['#637763','#93a78d','#cfdbcd','#e2e9df','#e8ede5']};
function blossom(c,x,y,p,i){r(c,p[0],x,y,1,3);r(c,p[1],x-1,y+1,3,1);r(c,p[3+i%2],x-1,y-1,3,1);r(c,p[3+i%2],x,y-2,1,3);r(c,'#d9b66b',x,y-1);}
export function drawLandscapeGround(c,items,season){
 const p=plants[season]||plants.spring;let count=0;
 for(const a of items)if(!a.solid){
  const x=a.cellX*TILE,y=a.cellY*TILE;
  if(a.type==='edge'){if(a.variant===0){r(c,'#7f8067',x+2,y+4,4,2);r(c,'#b0ab90',x+3,y+3,3,1);}else{r(c,p[0],x+3,y+4,1,2);r(c,p[1],x+4,y+3,1,3);r(c,p[2],x+5,y+4,1,1);}}
  else{
   if(a.type==='bed'||a.type==='herbs'){r(c,'#66553c',x+1,y+1,6,6);r(c,'#927449',x+2,y+2,4,4);r(c,'#b09a65',x+1,y+1,6,1);}
   if(season==='winter'){r(c,p[3],x+2,y+2,4,3);}
   else if(a.type==='herbs'){for(const [dx,dy] of [[2,3],[5,3],[3,5]]){r(c,p[0],x+dx,y+dy,2,2);r(c,p[2],x+dx,y+dy-1,1,2);}}
   else for(const [i,[dx,dy]] of [[2,3],[5,4],[3,6]].entries())blossom(c,x+dx,y+dy,p,i+a.variant);
  }count++;
 }return count;
}
export function drawLandscapeObject(c,a,season){
 const x=a.x,y=a.y,p=plants[season]||plants.spring;
 if(!a.solid)return false;
 r(c,'#36463038',x-3,y-1,7,2);
 const wood=['#4e3a2c','#80603d','#ad8451','#d1aa71'];
 switch(a.type){
 case 'fence':
  r(c,wood[0],x-4,y-8,8,2);r(c,wood[2],x-4,y-8,8,1);r(c,wood[0],x-4,y-4,8,2);r(c,wood[2],x-4,y-4,8,1);
  r(c,wood[0],x-1,y-11,3,11);r(c,wood[3],x-1,y-10,1,9);r(c,wood[3],x-1,y-11,3,1);break;
 case 'crate':
  r(c,wood[0],x-4,y-8,8,8);r(c,wood[2],x-3,y-7,6,6);r(c,wood[3],x-3,y-7,6,1);
  for(let i=0;i<5;i++)r(c,wood[1],x-3+i,y-6+i,1,2);
  r(c,wood[1],x-3,y-3,6,1);break;
 case 'barrel':
  r(c,wood[0],x-3,y-10,7,9);r(c,wood[2],x-2,y-9,5,7);r(c,wood[3],x-2,y-10,5,1);r(c,wood[1],x,y-8,1,6);
  for(const j of [-8,-3]){r(c,'#4c5049',x-3,y+j,7,1);r(c,'#a29d84',x-2,y+j,2,1);}break;
 case 'basket':
  r(c,wood[0],x-4,y-6,8,6);r(c,wood[2],x-3,y-5,6,4);for(let i=0;i<3;i++)r(c,wood[3],x-3,y-5+i*2,6,1);
  r(c,p[0],x-3,y-7,6,2);r(c,p[2],x-2,y-8,2,2);r(c,'#c4a45d',x+1,y-7,2,2);break;
 case 'logs':
  for(const [dx,dy] of [[-3,-4],[0,-7],[1,-3]]){r(c,wood[0],x+dx,y+dy,3,4);r(c,wood[2],x+dx,y+dy,3,2);r(c,wood[3],x+dx,y+dy,2,1);r(c,wood[1],x+dx+1,y+dy+1);}break;
 case 'pot':
  r(c,'#774c37',x-3,y-5,6,5);r(c,'#b77b53',x-2,y-4,4,4);r(c,'#d39668',x-3,y-6,6,2);
  r(c,p[0],x-3,y-9,6,4);r(c,p[1],x-2,y-11,4,5);r(c,p[2],x-1,y-10,2,2);if(season!=='winter')r(c,p[3],x+1,y-10,2,2);break;
 case 'bench-small':
  r(c,wood[0],x-3,y-6,2,6);r(c,wood[0],x+2,y-6,2,6);r(c,wood[2],x-4,y-7,8,2);r(c,wood[3],x-4,y-7,8,1);r(c,wood[0],x-4,y-3,8,2);break;
 case 'ornamental':
  r(c,wood[1],x-1,y-4,2,4);for(let j=-9;j<=-1;j++)for(let i=-3;i<=3;i++)if(Math.hypot(i/3,(j+5)/4)<1.15)r(c,j<-6?p[2]:j<-3?p[1]:p[0],x+i,y+j);break;
 case 'sign':{
  r(c,wood[0],x-1,y-16,3,16);r(c,wood[3],x-1,y-15,1,13);
  r(c,wood[0],x-4,y-15,8,6);r(c,wood[2],x-3,y-14,6,4);r(c,wood[3],x-3,y-14,6,1);
  const glyphs=[[[0,0],[-1,0],[-2,0],[1,0],[-1,-1],[-1,1]],[[0,-2],[0,-1],[0,0],[0,1],[-1,-1],[1,-1]],[[0,-2],[0,-1],[0,0],[0,1],[-1,0],[1,0]],[[0,0],[-1,0],[1,0],[2,0],[1,-1],[1,1]]];
  for(const [dx,dy] of glyphs[a.variant])r(c,'#f0dbac',x+dx,y-12+dy);
  if(a.variant===3)r(c,'#ab7246',x+2,y-10,1,1);break;
 }
 }
 if(season==='winter'&&['crate','barrel','fence','sign'].includes(a.type))r(c,'#dce6d9',x-2,y-2-(a.type==='sign'?13:a.type==='fence'?9:a.type==='crate'?6:8),4,1);
 return true;
}
