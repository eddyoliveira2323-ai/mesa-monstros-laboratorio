// MAP-02.10.3 — reference-led authored landscape. Existing town geometry is read-only.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {tile,START} from '../map-01-5-1/regions.mjs';
import {buildingsFor,CORE,GREEN_POCKETS,PORTALS,roadDistance,closedRuralEdge} from '../map-02-10/urban.mjs';
import {FAIR,plazaLayers,TEST_POSITIONS,SAMPLES} from '../map-02-10-1/decor.mjs';
import {gardenCells} from '../map-02-3/garden.mjs';
import {landscapePlan as previousPlan} from '../map-02-10-2/landscape.mjs';
// Each position is authored relative to the named building, not selected by a search.
// Coordinates: left/top of lot + offset; F is the first row outside the front, R the first column to the right.
// Solid props are deliberately sparse. Beds form coherent groups around the future facades.
export const COMPOSITION=Object.freeze({
 lia:[['logs',-1,'F-3'],['logs',-1,'F-2'],['crate',-1,'F-1'],['flowers',1,'F'],['flowers',2,'F'],['flowers','R-2','F'],['fence',-2,'F+1'],['fence',-1,'F+1'],['fence',0,'F+1'],['fence',1,'F+1']],
 'home-a':[['flowers',0,'F'],['flowers',1,'F'],['flowers','R-2','F'],['flowers','R-1','F'],['pot',-1,'F-1'],['ornamental','R','F-2'],['flowers',-1,'F-2']],
 elian:[['flowers',0,'F'],['flowers',1,'F'],['flowers',2,'F'],['flowers','R-3','F'],['flowers','R-2','F'],['flowers','R-1','F'],['pot',-1,'F-1'],['pot','R','F-1']],
 aldren:[['flowers',0,'F'],['flowers',1,'F'],['flowers',2,'F'],['flowers','R-3','F'],['flowers','R-2','F'],['flowers','R-1','F'],['ornamental',-1,'F-2'],['ornamental','R','F-2']],
 warehouse:[['crate',0,'F'],['crate',1,'F'],['crate',2,'F'],['barrel','R-1','F'],['crate','R','F-1'],['crate',-1,'F-2']],
 cora:[['flowers',0,'F'],['flowers',1,'F'],['flowers',2,'F'],['flowers',3,'F'],['barrel','R','F-2'],['barrel','R','F-1'],['pot','R-2','F'],['flowers',-1,'F-2']],
 nilo:[['basket',0,'F'],['crate',1,'F'],['basket',2,'F'],['crate','R-3','F'],['barrel','R-2','F'],['basket','R-1','F'],['flowers',-1,'F-2'],['pot','R','F-1']],
 lidia:[['bed',1,'F'],['bed',2,'F'],['bed',3,'F'],['bed','R-4','F'],['bed','R-3','F'],['bed','R-2','F'],['bed','R','F-5'],['bed','R+1','F-5'],['bed','R','F-4'],['bed','R+1','F-4'],['pot',-1,'F-1'],['fence',0,'F+1'],['fence',1,'F+1'],['fence',2,'F+1'],['fence',3,'F+1'],['fence','R-4','F+1'],['fence','R-3','F+1'],['fence','R-2','F+1']],
 elysia:[['herbs',0,'F'],['herbs',1,'F'],['herbs',2,'F'],['flowers','R-3','F'],['flowers','R-2','F'],['flowers','R-1','F'],['pot',-1,'F-1'],['flowers',-1,'F-2']],
 helena:[['crate','R-2','F'],['crate','R-1','F'],['barrel','R','F-1'],['flowers',0,'F'],['flowers',1,'F'],['flowers',-1,'F-2']],
 toren:[['logs',-1,'F-3'],['logs',-1,'F-2'],['crate',-1,'F-1'],['barrel','R','F-2'],['crate','R','F-1'],['flowers',0,-1]],
 torenhome:[['flowers',0,'F'],['flowers',1,'F'],['flowers','R-2','F'],['flowers','R-1','F'],['pot',-1,'F-1'],['flowers',0,-1],['flowers',1,-1]],
 'home-b':[['flowers',0,'F'],['flowers',1,'F'],['flowers','R-2','F'],['flowers','R-1','F'],['pot',-1,'F-1'],['ornamental','R','F-2'],['flowers',-1,'F-2'],['fence',0,-1],['fence',1,-1],['fence',2,-1]]
});
// Public planting pockets and selected green margins; no decorative clutter on the event court.
export const PUBLIC_GROUPS=Object.freeze([
 ['ornamental',80,66],['flowers',79,67],['flowers',80,67],['flowers',81,67],
 ['ornamental',94,66],['flowers',93,67],['flowers',94,67],['flowers',95,67],
 ['flowers',81,92],['flowers',82,92],['flowers',83,92],['flowers',91,92],['flowers',92,92],['flowers',93,92],
 ['flowers',53,79],['flowers',54,79],['flowers',119,77],['flowers',120,77],
 ['flowers',53,99],['flowers',54,99],['flowers',55,99]
]);
const offset=(v,size,axis)=>typeof v==='number'?v:size+Number(v.slice(1)||0);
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
 // Keep the four existing sign anchors: already tested at the directional exits.
 // Unlike the previous layout, no nearest-free search is used for lot or public decorations.
 for(const a of previousPlan(map).filter(a=>a.type==='sign'))add('sign',a.cellX,a.cellY,'public',a.variant);
 for(const l of lots){
  const entries=COMPOSITION[l.id]||[];
  for(let i=0;i<entries.length;i++){const [type,dx,dy]=entries[i];add(type,l.x+offset(dx,l.w,'R'),l.y+offset(dy,l.h,'F'),l.id,i%3);}
 }
 for(let i=0;i<PUBLIC_GROUPS.length;i++){const [type,x,y]=PUBLIC_GROUPS[i];add(type,x,y,'public',i%3);}
 // Preserve only a restrained set of tiny natural details; main composition is entirely authored.
 for(const a of previousPlan(map).filter(a=>a.type==='edge'&&(a.cellX+a.cellY)%3===0))add('edge',a.cellX,a.cellY,'public',a.variant);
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
 const p=plants[season]||plants.spring;let count=0;const beds=new Map(items.filter(a=>['bed','herbs','flowers'].includes(a.type)).map(a=>[k(a.cellX,a.cellY),a]));
 for(const a of items)if(!a.solid){
  const x=a.cellX*TILE,y=a.cellY*TILE;
  if(a.type==='edge'){if(a.variant===0){r(c,'#7f8067',x+2,y+4,4,2);r(c,'#b0ab90',x+3,y+3,3,1);}else{r(c,p[0],x+3,y+4,1,2);r(c,p[1],x+4,y+3,1,3);r(c,p[2],x+5,y+4,1,1);}}
  else{
   if(a.type==='bed'||a.type==='herbs'||a.type==='flowers'){const same=(dx,dy)=>beds.get(k(a.cellX+dx,a.cellY+dy))?.type===a.type;const L=same(-1,0)?0:1,R=same(1,0)?0:1,N=same(0,-1)?0:1,S=same(0,1)?0:1;r(c,a.type==='flowers'?p[0]:'#66553c',x+L,y+N,8-L-R,8-N-S);r(c,a.type==='flowers'?p[1]:'#927449',x+L+1,y+N+1,6-L-R,6-N-S);if(N)r(c,a.type==='flowers'?p[2]:'#b09a65',x+L,y+N,8-L-R,1);}
   if(season==='winter'){r(c,p[3],x+2,y+2,4,3);}
   else if(a.type==='herbs'){for(const [dx,dy] of [[2,3],[5,3],[3,5]]){r(c,p[0],x+dx,y+dy,2,2);r(c,p[2],x+dx,y+dy-1,1,2);}}
   else for(const [i,[dx,dy]] of [[2,3],[5,3],[3,6],[6,6]].entries()){const v=(a.cellX*13+a.cellY*7+i)%5;blossom(c,x+dx,y+dy,p,i+a.variant+v);if(v===0)r(c,'#f1e5cb',x+dx,y+dy-2);}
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
  r(c,wood[1],x-1,y-4,2,4);for(const [dx,dy,rx,ry] of [[-2,-5,3,4],[2,-6,3,4],[0,-9,4,4]])for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++)if(Math.hypot(i/rx,j/ry)<1.05){const n=(Math.imul(i+19,31)^Math.imul(j+21,17)^a.cellX)%5;r(c,j<0&&n>0?p[2]:j<ry-1?p[1]:p[0],x+dx+i,y+dy+j);}break;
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
