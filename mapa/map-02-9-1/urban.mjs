// MAP-02.9.1 — urban ground layer. One source of truth for lot geometry and reservations.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {tile,canStand,PORTALS as BASE_PORTALS} from '../map-01-5-1/regions.mjs';
import {prepareTown as previousTown,buildingsFor,STREETS,SHORT,pointsFor as previousPointsFor} from '../map-02-7/town.mjs';
import {plazaNavigation,plazaLayers,FAIR,HEIGHT} from '../map-02-8-3/layout.mjs';
import {FLOWERS,gardenCells} from '../map-02-3/garden.mjs';
export {buildingsFor,SHORT,POINTS,coastalGround} from '../map-02-7/town.mjs';
const inside=(x,y,b)=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h;
export const CORE=Object.freeze({x:44,y:39,w:82,h:88});
// This version deliberately closes the old direct rural crossing in both directions.
// The future west-road junction is deferred; rural sites can still be visited using test samples.
export const PORTALS=Object.freeze(BASE_PORTALS.filter(p=>!['village-rural','rural-east'].includes(p.id)));
export const pointsFor=id=>previousPointsFor(id).filter(p=>!['village-rural','rural-east'].includes(p.id));
export function walk(regions,state,dx,dy,allowTransition=true,portals=PORTALS){let {region,x,y}=state;const m=regions[region],steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.12));for(let i=0;i<steps;i++){
 const nx=x+dx/steps,ny=y+dy/steps;
 for(const p of portals){if(!allowTransition||p.from!==region||dx*p.dx+dy*p.dy<=0)continue;
 const aligned=p.dx?Math.abs(y-p.y)<=.7:Math.abs(x-p.x)<=.7;
 const before=p.dx?(x-p.x)*p.dx:(y-p.y)*p.dy,after=p.dx?(nx-p.x)*p.dx:(ny-p.y)*p.dy;
 if(aligned&&before>=-1.2&&after>=-.65&&canStand(regions[p.to],p.tx,p.ty))return {region:p.to,x:p.tx,y:p.ty,transition:p.id};}
 if(canStand(m,nx,y))x=nx;if(canStand(m,x,ny))y=ny;
 }return {region,x,y,transition:null};}

export const AXES=Object.freeze(STREETS.slice(0,4));
// Explicit civic contour relative to the unchanged 11-cell-wide elevated garden.
// Northern neck, side benches, well/notice-board wings, then a broad event court and a short southern neck.
export function squareContains(x,y){
 const band=y===69?[82,92]:y>=70&&y<=71?[79,95]:y>=72&&y<=75?[77,97]:y>=76&&y<=78?[75,99]:y>=79&&y<=82?[74,100]:y>=83&&y<=88?[78,96]:y>=89&&y<=90?[79,95]:y===91?[81,93]:null;
 return !!band&&x>=band[0]&&x<=band[1];
}
export function closedRuralEdge(x,y){return y>=96&&y<=102&&x>=44&&x<=46||y>=101&&y<=102&&x>=44&&x<=49||y>=103&&y<=108&&x>=50&&x<=52;}
export function prepareTown(raw){
 const p=previousTown(raw),m=p.village,cells=m.cells.slice(),v={...m,cells},out={...p,village:v};
 const set=(x,y,t)=>{if(v.owns(x,y))cells[(y-m.y)*m.w+x-m.x]=t;};
 const ground=(x,y)=>[T.grass,T.path,T.plaza].includes(tile(v,x,y));
 const obstacles=plazaNavigation(p,p,true,true,true).village;
 // Replace the oversized paved outline; preserve all real obstacles, lots and trees.
 for(let y=65;y<=92;y++)for(let x=71;x<=103;x++){
  if(!ground(x,y))continue;
  if(squareContains(x,y))set(x,y,T.plaza);
  else if(tile(v,x,y)===T.plaza)set(x,y,T.grass);
 }
 // Three-cell primary roads, not continuous broad stone pavement.
 const road=(x,y,r=1)=>{for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
  const u=x+dx,w=y+dy;if(!v.owns(u,w)||closedRuralEdge(u,w)||!ground(u,w)||tile(v,u,w)===T.plaza||tile(obstacles,u,w)===T.building)continue;
  set(u,w,T.path);
 }};
 const draw=(pts,r=1)=>{for(let k=1;k<pts.length;k++){const [a,b]=pts[k-1],[x,y]=pts[k],n=Math.max(Math.abs(x-a),Math.abs(y-b));for(let i=0;i<=n;i++)road(Math.round(a+(x-a)*i/Math.max(1,n)),Math.round(b+(y-b)*i/Math.max(1,n)),r);}};
 for(const pts of AXES)draw(pts);
 // Local loop around the nursery and healer, connecting west street to south street, never to rural boundary.
 draw([[48,76],[48,89],[48,94],[50,97],[54,101],[58,103],[64,111],[72,115],[87,115]]);
 for(let y=96;y<=108;y++)for(let x=44;x<=52;x++)if(v.owns(x,y)&&closedRuralEdge(x,y)&&tile(v,x,y)===T.path)set(x,y,T.grass);
 // keep the outer southern road and existing entrances; do not paint over lawns for a forced 3-wide apron.
 for(const l of buildingsFor(m))road(l.ex,l.ey,0);
 return out;
}
// Ground is already authored by prepareTown. Do not re-add the old plaza silhouette.
export function reshapeGround(ground,original,enabled=true){return ground;}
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
export function drawUrbanFloor(c,map,season,style='earth',mosaic=true){
 if(map.id!=='village')return 0;const p=season==='winter'?palettes.winter:palettes[style]||palettes.earth;let count=0;
 const floor=(x,y)=>[T.path,T.plaza].includes(tile(map,x,y));
 for(let y=CORE.y;y<CORE.y+CORE.h;y++)for(let x=CORE.x;x<CORE.x+CORE.w;x++){
  const t=tile(map,x,y);if(!floor(x,y))continue;count++;
  const px=x*TILE,py=y*TILE,n=noise(x,y);
  // Dirt roads retain the natural terrain renderer; subtle edge stones only, not a second paving pattern.
  if(t===T.path&&style==='earth'){
   for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]])if(map.owns(x+dx,y+dy)&&!floor(x+dx,y+dy)&&n%3!==0){
    const ex=px+(dx===1?6:dx===-1?0:2),ey=py+(dy===1?6:dy===-1?0:2);
    r(c,p.edge,ex,ey,dx?2:4,dy?2:4);r(c,p.light,ex,ey,dx?1:3,1);
   }continue;
  }
  const pal=t===T.plaza?p.plaza:p.path;r(c,pal[n%3],px,py,8,8);
  // restrained fine paving: offset joints and softly varied stone, without bright repeating grid.
  for(let row=0;row<2;row++){
   const yy=py+row*4,offset=((y*2+row)%2)*3;
   r(c,p.seam,px,yy+3,8,1);r(c,p.seam,px+offset+1,yy,1,3);
   if(n%3===0)r(c,p.light,px+offset+2,yy+1,2,1);
  }
  for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]]){
   if(floor(x+dx,y+dy)||!map.owns(x+dx,y+dy))continue;
   const ex=px+(dx===1?6:0),ey=py+(dy===1?6:0),ew=dx?2:8,eh=dy?2:8;
   r(c,p.edge,ex,ey,ew,eh);r(c,p.light,ex,ey,dx?1:ew,1);
  }
 }
 // A flush oak-leaf motif occupies the event court, never a collision or prop.
 if(mosaic){
  const cx=(FAIR.x+FAIR.w/2)*TILE,cy=(FAIR.y+FAIR.h/2)*TILE,col=season==='winter'?'#a5a99e':'#ad9671';
  for(let y=-16;y<=16;y++)for(let x=-20;x<=20;x++){const q=Math.hypot(x/20,y/16);if(q>=.86&&q<=1||q>=.72&&q<=.78)r(c,col,cx+x,cy+y,1,1);}
  r(c,col,cx,cy-11,1,22);
  for(let i=0;i<4;i++)for(const sign of [-1,1])for(let k=0;k<=5;k++){const x=cx+sign*(k+1),y=cy-8+i*5-k; r(c,col,x,y,1,1);if(k>1&&k<5)r(c,col,x,y+1,1,1);}
 }
 return count;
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
