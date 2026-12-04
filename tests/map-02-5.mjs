import assert from 'node:assert/strict';
import {buildRegions,route,PORTALS,START,canStand,tile} from '../mapa/map-01-5-1/regions.mjs';
import {T,LOTS} from '../mapa/map-01-5-1/model.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {plantRegions} from '../mapa/map-01-9f/distribution.mjs';
import {treeNavigation} from '../mapa/map-01-9e/trees-drawn.mjs';
import {FAIR,reservePlaza,plazaNavigation,TEST_POSITIONS} from '../mapa/map-02-4/layout.mjs';
import {prepareTown,BUILDINGS,HOMES,buildingsFor,SHORT} from '../mapa/map-02-5/town.mjs';
import {layersFor,orderedLayers} from '../mapa/map-02-5/world-view.mjs';
let checks=0;const check=(x,m)=>{assert.ok(x,m);checks++};let census;
for(const options of [{},{east:true,forest:'restored'}]){
 const raw=buildRegions(options),prior=reservePlaza(raw),town=prepareTown(raw),original=plantRegions(town),g=groundRegions(original);
 assert.deepEqual(prepareTown(raw).village.cells,town.village.cells);checks++;
 const lots=buildingsFor(town.village);census=lots.map(l=>({id:l.id,w:l.w,h:l.h}));
 for(const id of ['farm','forest','rural','beach'])check(town[id]===prior[id]);
 check(BUILDINGS.length===LOTS.length+1);check(HOMES.length===2);
 const m=plazaNavigation(treeNavigation(original,g,true,true,false,new Map(),0),original,true,true).village;
 for(const l of lots){
  check(SHORT[l.id]);check(canStand(m,l.ex+.5,l.ey+.5),l.id);check(route(m,START,{x:l.ex+.5,y:l.ey+.5}),l.id);
  for(let y=l.y;y<l.y+l.h;y++)for(let x=l.x;x<l.x+l.w;x++)if(m.owns(x,y)){check(tile(m,x,y)===T.building,l.id);check(!canStand(m,x+.5,y+.5));}
 }
 for(let y=FAIR.y;y<FAIR.y+FAIR.h;y++)for(let x=FAIR.x;x<FAIR.x+FAIR.w;x++){check(tile(town.village,x,y)===T.plaza);check(canStand(m,x+.5,y+.5));}
 for(const p of PORTALS.filter(p=>p.from==='village'))check(route(m,START,p));
 for(const pos of Object.values(TEST_POSITIONS))check(route(m,START,pos));
 const layers=layersFor(original.village).filter(a=>a.kind==='building');check(layers.length===lots.length);check(new Set(layers.map(a=>a.id)).size===lots.length);
 check(orderedLayers(layers,START).length===lots.length+1);
}
console.log(JSON.stringify({checks,census,total:BUILDINGS.length}));
