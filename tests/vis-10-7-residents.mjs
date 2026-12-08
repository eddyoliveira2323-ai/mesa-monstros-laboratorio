import assert from 'node:assert/strict';
import {placeResidents,residents} from '../mapa/arte-rp0/moradores.mjs';
import {prepareTown,buildingsFor} from '../mapa/vis-09-2e-1/urban.mjs';
import {trainingNavigation} from '../mapa/vis-10-6/training.mjs';
import {buildRegions,canStand,route} from '../mapa/map-01-5-1/regions.mjs';
import {TILE} from '../mapa/map-01-5-1/model.mjs';
const maps=trainingNavigation(prepareTown(buildRegions()),true);
const snapshot=maps.village.cells.slice();
const placed=placeResidents(maps.village,buildingsFor(maps.village));
assert.deepEqual(placed.map(x=>x.key),residents.map(x=>x.key));
assert.equal(new Set(placed.map(({x,y})=>x+','+y)).size,5);
for(const npc of placed){
 const {visit,x,y,key}=npc;
 assert.ok(canStand(maps.village,visit.x,visit.y));
 assert.ok(canStand(maps.village,x/TILE,y/TILE));
 assert.ok(route(maps.village,visit,{x:x/TILE,y:y/TILE}).length<=8);
 console.log(key,visit.x,visit.y,'→',x/TILE,y/TILE);
}
assert.deepEqual(maps.village.cells,snapshot);
for(const map of Object.values(maps).filter(x=>x.id!=='village'))assert.deepEqual(placeResidents(map,buildingsFor(map)),[]);
