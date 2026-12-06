import assert from 'node:assert/strict';
import {paintSmithy,paintGable,tileSample,LOGS,SPEC,smithyNavigation,keepDecoration} from '../mapa/vis-09-2d-1/smithy.mjs';
import {SPEC as oldSpec,smithyNavigation as oldNav,keepDecoration as oldKeep} from '../mapa/vis-09-2d/smithy.mjs';
assert.equal(SPEC,oldSpec);assert.equal(smithyNavigation,oldNav);assert.equal(keepDecoration,oldKeep);
const record=fn=>{const draws=[];fn({fillStyle:'',fillRect(x,y,w,h){draws.push([x,y,w,h,this.fillStyle]);}});return draws;};
for(const season of ['spring','summer','autumn','winter']){
 const a=record(c=>paintSmithy(c,season)),b=record(c=>paintSmithy(c,season));assert.deepEqual(a,b);
 assert.ok(a.length>3000);
 for(const [x,y,w,h] of a){assert.ok([x,y,w,h].every(Number.isFinite));assert.ok(x>=0&&x+w<=104.001&&y>=-18&&y+h<=88.001,JSON.stringify([x,y,w,h]));}
 const roof=record(c=>paintGable(c,season));assert.ok(roof.length>1000);
 for(const side of [0,1]){const x=side===0?36.25:59.75;const colors=new Set();for(let y=7.25;y<30;y+=.5)colors.add(tileSample(x,y,side,season));assert.ok(colors.size>=3,'no distinct tile breaks');}
}
assert.equal(LOGS.length,13);assert.ok(new Set(LOGS.map(a=>a[2])).size>=3);
console.log('VIS-09.2D.1: material determinism, four seasons, raster envelope, tile seams, unchanged navigation.');
