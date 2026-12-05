import assert from 'node:assert/strict';
import {T,TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,tile,route,START,canStand} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,buildingsFor} from '../mapa/map-03-1d-1/urban.mjs';
import {layersFor} from '../mapa/map-03-1d-1/world-view.mjs';
import {plantRegions as baseline,treeLayers as originalLayers,speciesCounts} from '../mapa/map-01-9f/distribution.mjs';
import {plantRegions,relocationReport,treeLayers,hidesFacade} from '../mapa/map-03-3/vegetation.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {treeNavigation} from '../mapa/map-01-9e/trees-drawn.mjs';
import {plazaNavigation} from '../mapa/map-02-10-1/decor.mjs';
import {landscapeNavigation} from '../mapa/map-03-1d-1/landscape.mjs';
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const raw=prepareTown(buildRegions({east,forest})),old=baseline(raw),now=plantRegions(raw),m=now.village,b=old.village,moves=relocationReport(m);
 assert.ok(moves.length>=2,'expected foreground trees for both buildings');
 assert.deepEqual(moves,relocationReport(plantRegions(raw).village));
 assert.deepEqual(plantRegions(raw,false).village.cells,b.cells);
 for(const id of ['farm','forest','beach','rural'])assert.deepEqual(now[id].cells,old[id].cells);
 const diff=new Set(moves.flatMap(q=>[q.from.x+','+q.from.y,q.to.x+','+q.to.y]));
 assert.equal(diff.size,moves.length*2);
 for(let y=m.y;y<m.y+m.h;y++)for(let x=m.x;x<m.x+m.w;x++)if(m.owns(x,y)&&!diff.has(x+','+y))assert.equal(tile(m,x,y),tile(b,x,y));
 const lots=buildingsFor(m);assert.deepEqual(lots,buildingsFor(b));
 for(const {from,to} of moves){
  assert.equal(tile(b,from.x,from.y),T.tree);assert.equal(tile(m,from.x,from.y),T.grass);
  assert.equal(tile(b,to.x,to.y),T.grass);assert.equal(tile(m,to.x,to.y),T.tree);
  assert.ok(!lots.some(l=>hidesFacade(to.x,to.y,l,6.5,10)));
 }
 for(const l of lots.filter(l=>['cora','nilo','aldren'].includes(l.id))) {
  assert.ok(!layersFor(m).some(a=>a.kind==='tree'&&hidesFacade(Math.floor(a.x/TILE),Math.ceil(a.y/TILE)-1,l)),l.id);
 }
 const oldTrees=originalLayers(layersFor(b),b),newTrees=treeLayers(layersFor(m),m);
 assert.equal(oldTrees.length,newTrees.length);assert.deepEqual(speciesCounts(oldTrees),speciesCounts(newTrees));
 const g=groundRegions(now),n=landscapeNavigation(plazaNavigation(treeNavigation(now,g,true,true,false,new Map(),0),now,true,true,true),now,true);
 for(const l of lots){assert.ok(canStand(n.village,l.ex+.5,l.ey+.5));assert.ok(route(n.village,START,{x:l.ex+.5,y:l.ey+.5}),l.id);}
 console.log(JSON.stringify({east,forest,moves,trees:newTrees.length}));
}
