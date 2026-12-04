// MAP-01.9F: provisional, deterministic vegetation; previous maps remain unchanged.
import {T,POINTS} from '../map-01-5-1/model.mjs';
import {tile,PORTALS,START,FARM_START} from '../map-01-5-1/regions.mjs';
import {treeLayers as baseLayers} from '../map-01-9e/trees-drawn.mjs';
import {FRUIT_SPECIES} from '../map-01-9e/orchard.mjs';
export function hash(x,y,s=0){let n=Math.imul(x+41,374761393)^Math.imul(y+71,668265263)^Math.imul(s+1,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
const LIMITS={farm:14,rural:18,village:28};
const reserved=[...POINTS,...PORTALS,START,FARM_START];
export function eligible(m,x,y){
 if(!m.owns(x,y)||m.id==='forest'||m.id==='beach'||Math.hypot(x-87,y-77)<14)return false;
 if(reserved.some(p=>Math.hypot(x+.5-p.x,y+.5-p.y)<4))return false;
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(tile(m,x+dx,y+dy)!==T.grass)return false;
 return true;
}
export function plantRegions(original){
 const result={...original};
 for(const [id,limit] of Object.entries(LIMITS)){
  const m=original[id],candidates=[],placed=[],cells=m.cells.slice();
  for(let y=m.y+2;y<m.y+m.h-2;y++)for(let x=m.x+2;x<m.x+m.w-2;x++)if(eligible(m,x,y))candidates.push({x,y,n:hash(x,y,19)});
  candidates.sort((a,b)=>a.n-b.n||a.y-b.y||a.x-b.x);
  for(const p of candidates){if(placed.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<5))continue;placed.push(p);cells[(p.y-m.y)*m.w+p.x-m.x]=T.tree;if(placed.length===limit)break;}
  result[id]={...m,cells};
 }
 return result;
}
export function nearWater(m,x,y,r=5){
 for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(dx*dx+dy*dy<=r*r&&m.owns(x+dx,y+dy)&&tile(m,x+dx,y+dy)===T.river)return true;
 return false;
}
export function treeLayers(layers,m){
 const base=baseLayers(layers,m);
 const dry=base.filter(a=>!nearWater(m,a.cellX,a.cellY)).sort((a,b)=>hash(a.cellX,a.cellY,8)-hash(b.cellX,b.cellY,8)||a.id.localeCompare(b.id));
 const orchard=new Map();
 if(m.id==='farm'||m.id==='rural')for(let i=0;i<dry.length&&i<(m.id==='farm'?8:12);i++)orchard.set(dry[i].id,FRUIT_SPECIES[i%FRUIT_SPECIES.length]);
 return base.map(a=>{const n=hash(a.cellX,a.cellY,23),wet=nearWater(m,a.cellX,a.cellY);let species;
  if(orchard.has(a.id))species=orchard.get(a.id);
  else if(wet&&n<.74)species='willow';
  else if(m.id==='forest')species=n<.39?'pine':n<.72?'oak':n<.94?'birch':'cherry-ornamental';
  else if(m.id==='village')species=n<.48?'oak':n<.85?'cherry-ornamental':'birch';
  else species=n<.63?'oak':n<.86?'birch':'cherry-ornamental';
  return {...a,species};
 });
}
export function speciesCounts(trees){return Object.fromEntries([...new Set(trees.map(a=>a.species))].sort().map(s=>[s,trees.filter(a=>a.species===s).length]));}
