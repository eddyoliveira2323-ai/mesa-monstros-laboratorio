import assert from 'node:assert/strict';
import * as prev from '../mapa/vis-09-2e-5-2/smithy.mjs';
import * as next from '../mapa/vis-09-2e-6/smithy.mjs';
import {fireFrame,firePixels,paintFire,insideMouth,FRAME_MS,FRAMES} from '../mapa/vis-09-2e-6/fire-layer.mjs';
import {TILE} from '../mapa/map-01-5-1/model.mjs';
const rec=fn=>{const d=[];fn({fillStyle:'',fillRect(x,y,w,h){d.push([x,y,w,h,this.fillStyle]);}});return d;};
for(const k of ['SPEC','MODULES','WORK','APRON','smithyNavigation','keepDecoration','smithyLayers'])assert.equal(next[k],prev[k]);
assert.equal(FRAMES.length,5);assert.equal(FRAME_MS,120);
const sig=new Set();
for(let f=0;f<5;f++){
 assert.equal(fireFrame(f*FRAME_MS),f);assert.equal(fireFrame((f+5)*FRAME_MS),f);assert.equal(fireFrame(f*FRAME_MS,false),-1);
 const p=firePixels(f);assert.ok(p.length>60);sig.add(JSON.stringify(p));
 for(const [x,y,col] of p){assert.ok(insideMouth(x+.25,y+.25));assert.match(col,/^#[0-9a-f]{6}$/);}
 assert.deepEqual(rec(c=>paintFire(c,0,0,f)),rec(c=>paintFire(c,0,0,f)));
}
assert.equal(sig.size,5);assert.equal(fireFrame(0,false),-1);assert.deepEqual(rec(c=>paintFire(c,0,0,-1)),[]);
for(const season of ['spring','summer','autumn','winter']){
 for(const m of prev.MODULES){
  const a={module:m.id,x:0,y:0,w:m.w*TILE,h:m.h*TILE},d=rec(c=>prev.paintModule(c,a,'o',season));
  assert.deepEqual(rec(c=>next.paintModule(c,a,'p',season,false,0)),d);
  for(let f=0;f<5;f++)assert.deepEqual(rec(c=>next.paintModule(c,a,'p',season,true,f*FRAME_MS)),m.id==='forge'?[...d,...rec(c=>paintFire(c,0,0,f))]:d);
  for(const mode of ['o','n','m','l','k','j','i','h','plan'])assert.deepEqual(rec(c=>next.paintModule(c,a,mode,season,true,1000)),rec(c=>prev.paintModule(c,a,mode,season)));
 }
 assert.deepEqual(rec(c=>next.paintApron(c,'p',season)),rec(c=>prev.paintApron(c,'o',season)));
}
console.log('VIS-09.2E.6: five distinct frames, bounded mouth, exact cold restoration, four seasons and prior modes.');
