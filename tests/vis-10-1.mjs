import assert from 'node:assert/strict';
import {SPEC,YARD,MASS,paintLocal,paintGuard} from '../mapa/vis-10-1/guard.mjs';
import {BUILDINGS,TRAINING} from '../mapa/vis-09-2e-1/urban.mjs';
import {TILE} from '../mapa/map-01-5-1/model.mjs';
import {trainingLayers} from '../mapa/hyb-02-4b/training.mjs';
const lot=BUILDINGS.find(a=>a.id==='helena');
for(const k of ['x','y','w','h','ex','ey'])assert.equal(SPEC[k],lot[k]);
assert.equal(YARD,TRAINING);assert.equal(YARD.w*YARD.h,100);assert.equal(trainingLayers().length,3);
assert.equal(SPEC.x,113);assert.equal(SPEC.y,85);assert.equal(SPEC.w,12);assert.equal(SPEC.h,9);
assert.equal(MASS.width,SPEC.w*TILE);assert.equal(MASS.height,SPEC.h*TILE);
assert.equal(MASS.door.x+MASS.door.w/2,(SPEC.ex-SPEC.x+.5)*TILE);
assert.ok(YARD.x+YARD.w<SPEC.x);
const rec=fn=>{const out=[];fn({fillStyle:'',fillRect(x,y,w,h){out.push([x,y,w,h,this.fillStyle]);}});return out;};
const a={id:'helena',x:SPEC.x*TILE,y:SPEC.y*TILE,w:MASS.width,h:MASS.height};
for(const season of ['spring','summer','autumn','winter']){
 const p=rec(c=>paintLocal(c,season));assert.ok(p.length>50);assert.deepEqual(p,rec(c=>paintLocal(c,season)));
 for(const [x,y,w,h] of p)assert.ok(x>=0&&x+w<=MASS.width&&y>=MASS.roofTop&&y+h<=MASS.height&&w>0&&h>0,JSON.stringify([x,y,w,h]));
 assert.deepEqual(rec(c=>paintGuard(c,a,'a',season)),p.map(([x,y,w,h,col])=>[x+a.x,y+a.y,w,h,col]));
 assert.deepEqual(rec(c=>assert.equal(paintGuard(c,a,'prior',season),false)),[]);
 assert.deepEqual(rec(c=>assert.equal(paintGuard(c,{...a,id:'toren'},'a',season),false)),[]);
}
assert.notDeepEqual(rec(c=>paintLocal(c,'winter')),rec(c=>paintLocal(c,'spring')));
console.log('VIS-10.1: original lot, aligned threshold, 100 training cells, bounded deterministic masses and four seasons.');
