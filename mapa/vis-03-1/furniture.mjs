// VIS-03.1 — reposition only the four requested public fixtures.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {ruralLayers as previousLayers,ruralNavigation as previousNav} from '../vis-03/furniture.mjs';
export {drawRuralFurniture,paintRuralFurniture,ruralLandscape,ruralLandscapeNav,drawRuralLandscapeGround} from '../vis-03/furniture.mjs';
// The event court is x81..93, y83..89. The well sits immediately left of it,
// close to the player's position in the reference, and the board mirrors it.
export const POSITIONS=Object.freeze({'bench-west':[83,80],'bench-east':[90,80],'community-well':[79,85],'notice-board':[95,85]});
const footprint=a=>Array.from({length:a.cells||1},(_,i)=>[a.cellX+i,a.cellY]).concat(a.type==='well'?Array.from({length:a.cells||1},(_,i)=>[a.cellX+i,a.cellY-1]):[]);
export function ruralLayers(decor=true){
 return previousLayers(decor).map(a=>{
  const p=POSITIONS[a.id];if(!p)return a;
  const [cellX,cellY]=p,x=(cellX+(a.cells||1)/2)*TILE,y=(cellY+1)*TILE;
  return {...a,cellX,cellY,x,y,base:y};
 });
}
export function ruralNavigation(nav,original,enabled=true,decor=true){
 if(!enabled)return nav;
 const n=previousNav(nav,original,true,decor),m=n.village,before=nav.village,cells=m.cells.slice();
 const set=(x,y,t)=>{if(m.owns(x,y))cells[(y-m.y)*m.w+x-m.x]=t;};
 const active=ruralLayers(decor).filter(a=>a.type!=='oak'),occupied=new Set(active.flatMap(footprint).map(a=>a.join(',')));
 for(const a of previousLayers(decor))if(POSITIONS[a.id])for(const [x,y] of footprint(a))if(!occupied.has([x,y].join(','))&&before.owns(x,y))set(x,y,before.cells[(y-before.y)*before.w+x-before.x]);
 for(const a of active)if(POSITIONS[a.id])for(const [x,y] of footprint(a))set(x,y,T.building);
 return {...n,village:{...m,cells}};
}
