// MAP-03.2.3A — move only trees that overlap the foreground of the two finished buildings.
// Relocation changes the actual terrain cell and preserves the original species and variant.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {tile,route,START} from '../map-01-5-1/regions.mjs';
import {plantRegions as originalPlant,treeLayers as originalLayers,eligible} from '../map-01-9f/distribution.mjs';
import {buildingsFor,CORE,closedRuralEdge,PORTALS} from './urban.mjs';
import {landscapePlan as authored} from './landscape.mjs';
import {landscapePlan as prior} from '../map-02-10-2/landscape.mjs';
import {plazaLayers,FAIR} from '../map-02-10-1/decor.mjs';
const tracked=new WeakMap();
const key=(x,y)=>x+','+y;
const targets=new Set(['cora','nilo','aldren','helena','toren','torenhome']);
const inside=(x,y,l)=>x>=l.x&&x<l.x+l.w&&y>=l.y&&y<l.y+l.h;
// Conservative projected bounds in cells; depth order means a tree behind a building
// cannot hide its facade. Use a larger margin at the destination than at detection.
export function hidesFacade(x,y,l,padding=5,height=8){
 const base=y+1,end=l.y+l.h;
 return base>=end&&base-height<end&&x+.5+padding>l.x&&x+.5-padding<l.x+l.w;
}
function allTrees(m){
 const out=[];
 for(let y=m.y;y<m.y+m.h;y++)for(let x=m.x;x<m.x+m.w;x++)
  if(m.owns(x,y)&&tile(m,x,y)===T.tree)out.push({x,y});
 return out;
}
function rawLayer(x,y){return {kind:'tree',id:'tree-'+x+'-'+y,x:(x+.5)*TILE,y:(y+1)*TILE,base:(y+1)*TILE,variant:0};}
export function relocateVillage(original,enabled=true){
 if(!enabled)return original;
 const before=original.village,lots=buildingsFor(before),cells=before.cells.slice();
 const m={...before,cells,edgeTile(x,y){return m.owns(x,y)?tile(m,x,y):before.edgeTile(x,y);}};
 const all=allTrees(before),protectedLots=lots.filter(l=>targets.has(l.id));
 const oldPriority=p=>protectedLots.some(l=>l.id!=='aldren'&&hidesFacade(p.x,p.y,l))?0:1;
 const moving=all.filter(p=>protectedLots.some(l=>hidesFacade(p.x,p.y,l))&&Math.hypot(p.x-87,p.y-74)>3.1).sort((a,b)=>oldPriority(a)-oldPriority(b));
 const reserved=new Set([...authored(before),...prior(before),...plazaLayers(true,true).filter(a=>a.type!=='oak')].map(a=>key(a.cellX,a.cellY)));
 const occupied=new Set(all.map(p=>key(p.x,p.y))),moves=[],identity=new Map();
 const set=(x,y,t)=>{cells[(y-m.y)*m.w+x-m.x]=t;};
 // Clear all source cells first, so the final placements are deterministic.
 for(const p of moving){occupied.delete(key(p.x,p.y));set(p.x,p.y,T.grass);}
 for(const p of moving){
  const candidates=[];
  for(let y=m.y+3;y<m.y+m.h-3;y++)for(let x=m.x+3;x<m.x+m.w-3;x++){
   if(!eligible(m,x,y)||closedRuralEdge(x,y)||inside(x,y,FAIR)||reserved.has(key(x,y)))continue;
   if(Math.hypot(x-87,y-74)<14||lots.some(l=>inside(x,y,l)||hidesFacade(x,y,l,6.5,10)||Math.max(Math.abs(x-l.ex),Math.abs(y-l.ey))<4))continue;
   if(moving.some(q=>q.x===x&&q.y===y)||PORTALS.some(q=>q.from==='village'&&Math.hypot(x+.5-q.x,y+.5-q.y)<5))continue;
   if(all.some(q=>occupied.has(key(q.x,q.y))&&Math.hypot(x-q.x,y-q.y)<4.5)||moves.some(q=>Math.hypot(x-q.to.x,y-q.to.y)<4.5))continue;
   // Favor green side/back pockets close to the original tree; reserve outer fringe as fallback.
   const outside=inside(x,y,CORE)?0:12;
   candidates.push({x,y,score:Math.hypot(x-p.x,y-p.y)+outside});
  }
  candidates.sort((a,b)=>a.score-b.score||a.y-b.y||a.x-b.x);
  let chosen=null;
  for(const q of candidates){
   set(q.x,q.y,T.tree);
   if(lots.every(l=>route(m,START,{x:l.ex+.5,y:l.ey+.5}))){chosen=q;break;}
   set(q.x,q.y,T.grass);
  }
  if(!chosen)throw Error('No safe facade tree relocation: '+key(p.x,p.y));
  const to={x:chosen.x,y:chosen.y};
  occupied.add(key(to.x,to.y));moves.push({from:{...p},to});
  const old=originalLayers([rawLayer(p.x,p.y)],before)[0];
  identity.set(key(to.x,to.y),{species:old.species,variant:old.variant,pose:old.pose});
 }
 tracked.set(m,{moves,identity});
 return {...original,village:m};
}
export function plantRegions(raw,enabled=true){return relocateVillage(originalPlant(raw),enabled);}
export function treeLayers(layers,m){return originalLayers(layers,m).map(a=>({...a,...(tracked.get(m)?.identity.get(key(a.cellX,a.cellY))||{})}));}
export function relocationReport(m){return tracked.get(m)?.moves||[];}
