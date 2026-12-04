// MAP-02.9 — urban ground layer. One source of truth for lot geometry and reservations.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {tile} from '../map-01-5-1/regions.mjs';
import {prepareTown as previousTown,buildingsFor,STREETS,SHORT} from '../map-02-7/town.mjs';
import {plazaNavigation,plazaLayers,FAIR,HEIGHT} from '../map-02-8-3/layout.mjs';
import {FLOWERS,gardenCells} from '../map-02-3/garden.mjs';
export {buildingsFor,SHORT,POINTS,pointsFor,coastalGround} from '../map-02-7/town.mjs';
const inside=(x,y,b)=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h;
export const CORE=Object.freeze({x:44,y:39,w:82,h:88});
export const AXES=Object.freeze(STREETS.slice(0,4));
export function prepareTown(raw){
 const p=previousTown(raw),m=p.village,cells=m.cells.slice(),v={...m,cells},out={...p,village:v};
 const obstacles=plazaNavigation(p,p,true,true,true).village;
 const put=(x,y,t)=>{
  if(!m.owns(x,y)||![T.grass,T.path,T.plaza].includes(tile(m,x,y))||tile(obstacles,x,y)===T.building)return;
  const i=(y-m.y)*m.w+x-m.x;if(cells[i]===T.plaza&&t===T.path)return;cells[i]=t;
 };
 // Broader civic square, rounded corners. Existing plaza retained and no new obstacle introduced.
 for(let y=69;y<=92;y++)for(let x=73;x<=102;x++){
  const dx=Math.max(0,77-x,x-98),dy=Math.max(0,73-y,y-88);
  if(dx*dx+dy*dy<=16)put(x,y,T.plaza);
 }
 // Five-cell main streets where terrain/plots allow; secondary streets are unchanged.
 for(const pts of AXES)for(let k=1;k<pts.length;k++){
  const [a,b]=pts[k-1],[x,y]=pts[k],n=Math.max(Math.abs(x-a),Math.abs(y-b));
  for(let i=0;i<=n;i++){const u=Math.round(a+(x-a)*i/Math.max(1,n)),v=Math.round(b+(y-b)*i/Math.max(1,n));for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)if(dx*dx+dy*dy<=5)put(u+dx,v+dy,T.path);}
 }
 // Distinct walkable aprons at the actual entrances. Never invade a footprint.
 for(const l of buildingsFor(m))for(let x=l.ex-1;x<=l.ex+1;x++)put(x,l.ey,T.path);
 return out;
}
const key=(x,y)=>x+','+y;
export function urbanPlan(map,original,raised=true,decor=true){
 if(map.id!=='village')return {lots:[],yards:[],fixtures:[],trees:[],flowers:[],roads:0,square:0};
 const lots=buildingsFor(original),occupied=new Set(),yards=[],trees=[],claimed=new Set(),flowers=raised?FLOWERS:[],garden=new Set(gardenCells().map(([x,y])=>key(x,y)));
 for(const l of lots)for(let y=l.y;y<l.y+l.h;y++)for(let x=l.x;x<l.x+l.w;x++)occupied.add(key(x,y));
 const fixtures=plazaLayers(raised,decor).filter(a=>a.type!=='oak').map(a=>({...a,width:a.cells||1,height:a.type==='well'?2:1,top:a.cellY-(a.type==='well'?1:0)}));
 let roads=0,square=0;
 for(let y=CORE.y;y<CORE.y+CORE.h;y++)for(let x=CORE.x;x<CORE.x+CORE.w;x++){
  const t=tile(map,x,y);if(t===T.path)roads++;if(t===T.plaza)square++;
  if(tile(original,x,y)===T.tree&&Math.hypot(x-87,y-74)>3.1)trees.push({x,y});
 }
 // One-cell garden/yard reservation only on free grass. The reservations are not fences or collision.
 for(const l of lots)for(let y=l.y-1;y<=l.y+l.h;y++)for(let x=l.x-1;x<=l.x+l.w;x++){
  const k=key(x,y);if(!map.owns(x,y)||occupied.has(k)||claimed.has(k)||garden.has(k)||tile(original,x,y)!==T.grass||fixtures.some(a=>inside(x,y,{x:a.cellX,y:a.top,w:a.width,h:a.height})))continue;
  claimed.add(k);yards.push({x,y,id:l.id});
 }
 return {lots,yards,fixtures,trees,flowers,roads,square};
}
const r=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
const noise=(x,y)=>((Math.imul(x+13,73856093)^Math.imul(y+31,19349663))>>>0)%7;
const palettes={
 earth:{path:['#c3a878','#c9ae7e','#cfb68a'],plaza:['#cbb58d','#d0ba93','#d5bf98'],edge:'#a99977',light:'#e2cca4',seam:'#bca47d'},
 stone:{path:['#b2a797','#b9ae9c','#c0b5a5'],plaza:['#bcb4a1','#c3baa8','#c9c0af'],edge:'#908b7d',light:'#d9d0bc',seam:'#aaa08f'},
 winter:{path:['#c5c2b2','#ceccbd','#d5d2c4'],plaza:['#d0cdbd','#d8d5c6','#dcd9ce'],edge:'#a6aba0',light:'#e4e6d9',seam:'#bdbdb0'}
};
export function drawUrbanFloor(c,map,season,style='earth'){
 if(map.id!=='village')return 0;const p=season==='winter'?palettes.winter:palettes[style]||palettes.earth;let count=0;
 const isFloor=(x,y)=>[T.path,T.plaza].includes(tile(map,x,y));
 for(let y=CORE.y;y<CORE.y+CORE.h;y++)for(let x=CORE.x;x<CORE.x+CORE.w;x++){
  const t=tile(map,x,y);if(!isFloor(x,y))continue;
  const px=x*TILE,py=y*TILE,pal=t===T.plaza?p.plaza:p.path,n=noise(x,y);
  r(c,pal[n%3],px,py,8,8);
  // Low-contrast paving rhythm; continuous bands across the grid, with no dark tile outline.
  r(c,p.seam,px,py+3,8,1);r(c,p.light,px+((y%2)*3),py+4,4,1);
  r(c,p.seam,px+(x+y)%2*4+1,py,1,3);r(c,p.seam,px+(x+y+1)%2*4+1,py+4,1,3);
  for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]]){
   if(isFloor(x+dx,y+dy)||!map.owns(x+dx,y+dy))continue;
   const ex=px+(dx===1?6:0),ey=py+(dy===1?6:0),ew=dx?2:8,eh=dy?2:8;
   r(c,p.edge,ex,ey,ew,eh);r(c,p.light,ex,ey,dx?1:ew,1);
  }count++;
 }return count;
}
function border(c,col,x,y,w,h){r(c,col,x,y,w,1);r(c,col,x,y+h-1,w,1);r(c,col,x,y,1,h);r(c,col,x+w-1,y,1,h);}
function marker(c,a,raised){
 const x=a.cellX*TILE,y=a.top*TILE-(raised&&a.type==='shrub'?HEIGHT:0),w=a.width*TILE,h=a.height*TILE;
 const palette={bench:'#836b47',well:'#567b86',board:'#876747',lantern:'#9a783d',banner:'#4a657a',planter:'#597847',shrub:'#597847'};
 const color=palette[a.type]||'#8a7655';
 r(c,'#e8d6a955',x+1,y+1,w-2,h-2);border(c,color,x,y,w,h);
 const mx=x+Math.floor(w/2),my=y+Math.floor(h/2);r(c,color,mx-2,my,5,1);r(c,color,mx,my-2,1,5);
}
export function drawPlan(c,plan,raised=true){
 for(const a of plan.yards){const x=a.x*TILE,y=a.y*TILE;r(c,'#78945a33',x,y,8,8);r(c,'#697e4e88',x+2,y+2,1,1);r(c,'#697e4e88',x+6,y+6,1,1);}
 for(const l of plan.lots){
  const x=l.x*TILE,y=l.y*TILE,w=l.w*TILE,h=l.h*TILE;
  r(c,'#bda887',x,y,w,h);r(c,'#cbb99b',x+2,y+2,w-4,h-4);border(c,'#8d7d61',x,y,w,h);border(c,'#e1d0aa',x+2,y+2,w-4,h-4);
  for(let yy=y+6;yy<y+h-3;yy+=8)for(let xx=x+5;xx<x+w-3;xx+=8)r(c,'#ab997a',xx,yy,2,1);
  // Door threshold and a small arrow on the actual entrance tile, facing the building.
  const ex=l.ex*TILE,ey=l.ey*TILE;r(c,'#dfcb9f',ex+1,ey+1,6,6);r(c,'#806f50',ex+3,ey+2,2,4);r(c,'#806f50',ex+2,ey+2,4,1);
 }
 for(const t of plan.trees){const x=t.x*TILE,y=t.y*TILE;border(c,'#597647',x+1,y+1,6,6);r(c,'#597647',x+3,y+3,2,2);}
 for(const a of plan.fixtures)marker(c,a,raised);
 for(const a of plan.flowers){const x=a.x*TILE,y=a.y*TILE-HEIGHT;border(c,'#9b8d61',x+2,y+2,4,4);}
 return plan.lots.length+plan.fixtures.length+plan.trees.length+plan.yards.length;
}
