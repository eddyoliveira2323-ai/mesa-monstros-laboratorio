import assert from 'node:assert/strict';
import {T,TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,tile,route,canStand,START} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,buildingsFor,squareContains,TRAINING} from '../mapa/vis-09-2d/urban.mjs';
import {prepareTown as oldTown,buildingsFor as oldLots} from '../mapa/hyb-02-4b/urban.mjs';
import {plantRegions} from '../mapa/vis-09-2d/vegetation.mjs';
import {landscapePlan} from '../mapa/vis-09-2d/landscape.mjs';
import {ruralNavigation} from '../mapa/vis-03-1/furniture.mjs';
import {trainingNavigation} from '../mapa/hyb-02-4b/training.mjs';
import {SPEC,VOLUMES,GABLE,gableFaces,occupied,paintSmithy,keepDecoration,smithyNavigation} from '../mapa/vis-09-2d/smithy.mjs';
const old=oldTown(buildRegions()),next=prepareTown(buildRegions()),m=next.village,lots=buildingsFor(m),l=lots.find(x=>x.id==='toren');
assert.deepEqual([l.x,l.y,l.w,l.h,l.ex,l.ey],[94,96,13,11,100,108]);
assert.deepEqual(lots.filter(x=>x.id!=='toren'),oldLots(old.village).filter(x=>x.id!=='toren'));
assert.equal(l.w*TILE,SPEC.width);assert.equal(l.h*TILE,SPEC.depth);assert.equal((l.ex-l.x+.5)*TILE,SPEC.doorX);
for(const a of lots.filter(x=>x.id!=='toren'))assert.ok(a.x+a.w<=l.x||l.x+l.w<=a.x||a.y+a.h<=l.y||l.y+l.h<=a.y);
for(let y=m.y;y<m.y+m.h;y++)for(let x=m.x;x<m.x+m.w;x++)if(m.owns(x,y)&&squareContains(x,y))assert.equal(tile(m,x,y),tile(old.village,x,y));
for(let y=TRAINING.y;y<TRAINING.y+TRAINING.h;y++)for(let x=TRAINING.x;x<TRAINING.x+TRAINING.w;x++)assert.equal(tile(m,x,y),T.path);
const planted=plantRegions(next,true),decor=landscapePlan(planted.village).filter(keepDecoration);
assert.ok(decor.every(a=>a.owner!=='toren'));assert.ok(!keepDecoration({owner:'public',cellX:107,cellY:106}));
const raw=ruralNavigation(planted,planted),vm=raw.village,cells=vm.cells.slice();
for(const a of decor)if(a.solid)cells[(a.cellY-vm.y)*vm.w+a.cellX-vm.x]=T.building;
const nav=smithyNavigation(trainingNavigation({...raw,village:{...vm,cells}},true),planted,'f',true);
let count=0;for(let y=0;y<l.h;y++)for(let x=0;x<l.w;x++){const t=tile(nav.village,l.x+x,l.y+y);assert.equal(t,occupied(x,y)?T.building:T.grass);if(t===T.grass)count++;}
assert.equal(count,30);for(const a of lots){assert.ok(canStand(nav.village,a.ex+.5,a.ey+.5),'blocked '+a.id);assert.ok(route(nav.village,START,{x:a.ex+.5,y:a.ey+.5}),'unreachable '+a.id);}
assert.deepEqual(gableFaces()[0].points[0],GABLE.ridgeRear);assert.deepEqual(gableFaces()[1].points[0],GABLE.ridgeRear);
for(const season of ['spring','summer','autumn','winter']){
 const draws=[];paintSmithy({fillStyle:'',fillRect(x,y,w,h){draws.push({x,y,w,h});}},season);
 assert.ok(draws.length>1000);
 for(const d of draws)assert.ok(d.x>=0&&d.x+d.w<=104.001&&d.y>=-18&&d.y+d.h<=88.001,JSON.stringify(d));
}
console.log('VIS-09.2D: 13×11 lot, 30 open cells, access to all lots, 4 seasons, unchanged plaza/training.');
