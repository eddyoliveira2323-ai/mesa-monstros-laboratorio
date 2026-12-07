import assert from 'node:assert/strict';
import * as old from '../mapa/hyb-02-4b/training.mjs';
import * as next from '../mapa/vis-10-6/training.mjs';
import {prepareTown,TRAINING} from '../mapa/vis-09-2e-1/urban.mjs';
import {buildRegions,tile,canStand,route} from '../mapa/map-01-5-1/regions.mjs';
import {T,TILE} from '../mapa/map-01-5-1/model.mjs';
assert.equal(next.YARD,TRAINING);assert.equal(next.trainingNavigation,old.trainingNavigation);
const layers=next.trainingLayers();
assert.equal(layers.length,3);assert.deepEqual(layers.map(a=>a.exercise),['dummy','archery','archery']);
assert.deepEqual(layers.map(({exercise,...a})=>a),old.trainingLayers());
assert.deepEqual(next.trainingLayers('prior'),old.trainingLayers());
const raw=prepareTown(buildRegions()),nav=next.trainingNavigation(raw,true),m=nav.village;
assert.deepEqual(nav.village.cells,old.trainingNavigation(raw,true).village.cells);
let free=0;for(let y=TRAINING.y;y<TRAINING.y+TRAINING.h;y++)for(let x=TRAINING.x;x<TRAINING.x+TRAINING.w;x++){
 if(tile(m,x,y)===T.path)free++;else assert.ok(layers.some(a=>a.cellX===x&&a.cellY===y));
}
assert.equal(free,97);
for(const p of [{x:107.5,y:94.5},{x:107.5,y:85.5},{x:107.5,y:92.5},{x:119.5,y:95.5}])assert.ok(canStand(m,p.x,p.y));
assert.ok(route(m,{x:107.5,y:85.5},{x:107.5,y:94.5}));assert.ok(route(m,{x:107.5,y:94.5},{x:119.5,y:95.5}));
const rec=fn=>{const out=[];fn({fillStyle:'',fillRect(x,y,w,h){out.push([x,y,w,h,this.fillStyle]);}});return out;};
for(const s of ['spring','summer','autumn','winter']){
 const g=rec(c=>assert.equal(next.paintTraining(c,s),100));
 assert.deepEqual(g,rec(c=>next.paintTraining(c,s)));
 assert.notDeepEqual(g,rec(c=>old.paintTraining(c,s)));
 for(const [x,y,w,h] of g)assert.ok(x>=TRAINING.x*TILE&&y>=TRAINING.y*TILE&&x+w<=(TRAINING.x+TRAINING.w)*TILE&&y+h<=(TRAINING.y+TRAINING.h)*TILE);
 assert.deepEqual(rec(c=>next.paintTraining(c,s,'prior')),rec(c=>old.paintTraining(c,s)));
 for(const a of layers){
  const p=rec(c=>next.paintTarget(c,a,s));
  assert.ok(p.length>10);assert.deepEqual(p,rec(c=>next.paintTarget(c,a,s)));
  for(const [x,y,w,h] of p)assert.ok(x>=a.x-4&&x+w<=a.x+4&&y>=a.y-20&&y+h<=a.y,JSON.stringify([x,y,w,h]));
  assert.deepEqual(rec(c=>next.paintTarget(c,a,s,'prior')),rec(c=>old.paintTarget(c,a,s)));
 }
}
console.log('VIS-10.6: 97 free cells, exact original collision map, routes, three fixed stations, four seasons, historical comparison.');
