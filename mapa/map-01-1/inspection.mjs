// Visual ground and optional inspection-only navigation. Never mutates MAP-00 cells.
import {T} from '../map-00/model.mjs';
import {tile,canStand,route,PORTALS,START,FARM_START} from '../map-00-2-1/regions.mjs';
export function groundTile(t,x,y){
 if(t===T.tree)return (x-87)**2+(y-74)**2<=9?T.plaza:T.grass;
 if(t===T.building)return x>=79&&x<81&&y>=78&&y<80?T.plaza:T.grass;
 return t;
}
export function groundRegions(original){
 const result={};
 for(const [id,m] of Object.entries(original)){
  const cells=m.cells.slice();
  for(let y=m.y;y<m.y+m.h;y++)for(let x=m.x;x<m.x+m.w;x++)if(m.owns(x,y)){
   const i=(y-m.y)*m.w+x-m.x;cells[i]=groundTile(cells[i],x,y);
  }
  result[id]={...m,cells,edgeTile(x,y){return groundTile(m.edgeTile(x,y),x,y);}};
 }
 return result;
}
export function navigationRegions(original,ground,volumes,collision){return volumes||collision?original:ground;}
export function restoreSafe(regions,state){
 const map=regions[state.region],anchor=state.region==='farm'?FARM_START:state.region==='forest'?PORTALS.find(p=>p.id==='forest-south'):START;
 const safe=(x,y)=>canStand(map,x,y)&&Boolean(route(map,{x,y},anchor));
 if(safe(state.x,state.y))return {...state};
 const candidates=[];
 for(let y=map.y;y<map.y+map.h;y++)for(let x=map.x;x<map.x+map.w;x++)if(canStand(map,x+.5,y+.5))candidates.push({region:state.region,x:x+.5,y:y+.5,d:(x+.5-state.x)**2+(y+.5-state.y)**2});
 candidates.sort((a,b)=>a.d-b.d||a.y-b.y||a.x-b.x);
 for(const p of candidates)if(safe(p.x,p.y))return {region:p.region,x:p.x,y:p.y};
 throw Error('no safe position in region');
}
export function visibleLayers(layers,volumes){return volumes?layers:[];}
