import assert from 'node:assert/strict';
import {ruralLayers,ruralNavigation,POSITIONS,ruralLandscape,ruralLandscapeNav} from '../mapa/vis-03-1/furniture.mjs';
import {ruralLayers as previousLayers,ruralNavigation as previousNav} from '../mapa/vis-03/furniture.mjs';
import {T,TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,tile,canStand,route,START} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,buildingsFor} from '../mapa/map-03-1d-1/urban.mjs';
import {plantRegions} from '../mapa/map-03-3/vegetation.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {treeNavigation} from '../mapa/map-01-9e/trees-drawn.mjs';
import {FAIR,OAK} from '../mapa/map-02-10-1/decor.mjs';
const f=ruralLayers(),old=previousLayers();
assert.equal(f.length,7);assert.equal(f.find(a=>a.type==='oak'),OAK);
for(const a of f){if(!POSITIONS[a.id])assert.equal(a,old.find(b=>a.id===b.id));else{assert.deepEqual([a.cellX,a.cellY],POSITIONS[a.id]);assert.equal(a.x,(a.cellX+a.cells/2)*TILE);assert.equal(a.y,(a.cellY+1)*TILE);assert.equal(a.y,a.base);}}
const fp=a=>Array.from({length:a.cells||1},(_,i)=>[a.cellX+i,a.cellY]).concat(a.type==='well'?Array.from({length:a.cells||1},(_,i)=>[a.cellX+i,a.cellY-1]):[]);
const fixtures=f.filter(a=>a.type!=='oak'),dest=new Set(fixtures.flatMap(fp).map(p=>p.join(','))),sources=old.filter(a=>POSITIONS[a.id]).flatMap(fp);
assert.equal(dest.size,fixtures.flatMap(fp).length);
for(const [x,y] of fixtures.flatMap(fp))assert.ok(!(x>=FAIR.x&&x<FAIR.x+FAIR.w&&y>=FAIR.y&&y<FAIR.y+FAIR.h));
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const o=plantRegions(prepareTown(buildRegions({east,forest}))),g=groundRegions(o),b=treeNavigation(o,g,true,true,false,new Map(),0);
 const original=o.village.cells.slice(),before=b.village.cells.slice(),p=previousNav(b,o,true,true),n=ruralNavigation(b,o,true,true);
 assert.deepEqual(b.village.cells,before);assert.deepEqual(o.village.cells,original);
 for(const a of fixtures)for(const [x,y] of fp(a)){
  assert.equal(tile(n.village,x,y),T.building);
  if(POSITIONS[a.id])assert.ok([T.grass,T.path,T.plaza].includes(tile(b.village,x,y)),'destination blocked '+a.id+' '+x+','+y);
 }
 for(const [x,y] of sources)if(!dest.has([x,y].join(',')))assert.equal(tile(n.village,x,y),tile(b.village,x,y));
 const allowed=new Set([...sources.map(p=>p.join(',')),...dest]);
 for(let y=n.village.y;y<n.village.y+n.village.h;y++)for(let x=n.village.x;x<n.village.x+n.village.w;x++)if(n.village.owns(x,y)&&!allowed.has(x+','+y))assert.equal(tile(n.village,x,y),tile(p.village,x,y));
 for(const layout of ['authored','prior']){
  const a=ruralLandscapeNav(n,o,true,layout);
  assert.ok(ruralLandscape(o.village,layout).every(a=>!a.solid||!dest.has(a.cellX+','+a.cellY)),'landscape conflict');
  for(const l of buildingsFor(o.village))assert.ok(route(a.village,START,{x:l.ex+.5,y:l.ey+.5}),l.id);
  for(let y=FAIR.y;y<FAIR.y+FAIR.h;y++)for(let x=FAIR.x;x<FAIR.x+FAIR.w;x++)assert.ok(canStand(a.village,x+.5,y+.5),'fair '+x+','+y);
  for(const q of fixtures.filter(a=>POSITIONS[a.id]))assert.ok([q.cellX-1,q.cellX+(q.cells||1)].some(x=>canStand(a.village,x+.5,q.cellY+.5))||canStand(a.village,q.cellX+.5,q.cellY+1.5),q.id+' access');
 }
}
console.log(JSON.stringify({positions:POSITIONS,fixtures:6,eventCells:91,configurations:4}));
