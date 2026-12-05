import assert from 'node:assert/strict';
import {manifest} from '../mapa/vis-00/manifest.mjs';
import {BUILDINGS,CORE,PLAN_FRAME,STREETS,PORTALS} from '../mapa/map-03-1d-1/urban.mjs';
import {TILE,W,H} from '../mapa/map-01-5-1/model.mjs';
import {REGIONS} from '../mapa/map-01-5-1/regions.mjs';
import {FAIR} from '../mapa/map-02-10-1/decor.mjs';
const g=manifest.geometry;
assert.equal(g.tile,TILE);assert.deepEqual(g.world,{w:W,h:H});assert.deepEqual(g.core,CORE);assert.deepEqual(g.frame,PLAN_FRAME);
const {x,y,w,h}=REGIONS.village;assert.deepEqual(g.village,{x,y,w,h});
assert.equal(g.lots.length,13);
for(const l of g.lots){const b=BUILDINGS.find(b=>b.id===l.id);assert.ok(b,l.id);for(const k of ['x','y','w','h','ex','ey'])assert.equal(l[k],b[k],l.id+' '+k);}
assert.deepEqual(g.roads,STREETS);assert.equal(g.fairCells,FAIR.w*FAIR.h);
assert.deepEqual(g.portals.map(p=>p.id).sort(),PORTALS.filter(p=>p.from==='village').map(p=>p.id).sort());
assert.equal(manifest.stages.length,17);assert.equal(manifest.stages[1].id,'VIS-01');
console.log(JSON.stringify({lots:g.lots.length,roads:g.roads.length,stages:manifest.stages.length,fair:g.fairCells,geometry:'exact'}));