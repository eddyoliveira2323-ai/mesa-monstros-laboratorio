import assert from 'node:assert/strict';
import * as prev from '../mapa/vis-09-2e-6/smithy.mjs';
import * as next from '../mapa/vis-09-2e-6-1/smithy.mjs';
import {lightFrame,lightRuns,paintInteriorLight,paintGroundLight,GROUND,ORIGIN} from '../mapa/vis-09-2e-6-1/light-layer.mjs';
import {paintFire,insideMouth,FRAME_MS} from '../mapa/vis-09-2e-6/fire-layer.mjs';
import {TILE} from '../mapa/map-01-5-1/model.mjs';
const rec=fn=>{const d=[];fn({fillStyle:'',fillRect(x,y,w,h){d.push([x,y,w,h,this.fillStyle]);}});return d;};
for(const k of ['SPEC','MODULES','WORK','APRON','smithyNavigation','keepDecoration','smithyLayers'])assert.equal(next[k],prev[k]);
assert.equal(ORIGIN.y+56,GROUND.y);
assert.equal(lightFrame(0,false),-1);assert.equal(lightFrame(0,true,false),-1);
assert.deepEqual(rec(c=>paintGroundLight(c,-1)),[]);assert.deepEqual(rec(c=>paintInteriorLight(c,0,0,-1)),[]);
const sig=new Set();
for(let f=0;f<5;f++){
 assert.equal(lightFrame(f*FRAME_MS,true),f);
 const a=lightRuns(f,'interior'),g=lightRuns(f,'ground');assert.ok(a.length>0&&g.length>0);sig.add(JSON.stringify([a,g]));
 for(const [x,y,w,h,col] of a){assert.ok(x>=4&&x+w<=53&&y>=27&&y+h<=56);assert.match(col,/^#ffad59[0-9a-f]{2}$/);for(let xx=x;xx<x+w;xx++)assert.ok(!insideMouth(xx+.5,y+.5));}
 for(const [x,y,w,h,col] of g){assert.ok(x>=0&&x+w<=GROUND.w&&y>=0&&y+h<=GROUND.h);}
 assert.deepEqual(rec(c=>paintGroundLight(c,f)),g.map(([x,y,w,h,col])=>[GROUND.x+x,GROUND.y+y,w,h,col]));
}
assert.equal(sig.size,5);
for(const season of ['spring','summer','autumn','winter']){
 for(const m of prev.MODULES){
  const a={module:m.id,x:0,y:0,w:m.w*TILE,h:m.h*TILE};
  for(let f=0;f<5;f++){const t=f*FRAME_MS;
   assert.deepEqual(rec(c=>next.paintModule(c,a,'q',season,false,t)),rec(c=>prev.paintModule(c,a,'o',season)));
   assert.deepEqual(rec(c=>next.paintModule(c,a,'q',season,true,t,false)),rec(c=>prev.paintModule(c,a,'p',season,true,t)));
   const expected=m.id==='forge'?[...rec(c=>prev.paintModule(c,a,'p',season,false,t)),...rec(c=>paintInteriorLight(c,0,0,f)),...rec(c=>paintFire(c,0,0,f))]:rec(c=>prev.paintModule(c,a,'p',season,true,t));
   assert.deepEqual(rec(c=>next.paintModule(c,a,'q',season,true,t)),expected);
  }
  for(const mode of ['p','o','n','m','l','k','j','i','h','plan'])assert.deepEqual(rec(c=>next.paintModule(c,a,mode,season,true,100)),rec(c=>prev.paintModule(c,a,mode,season,true,100)));
 }
 assert.deepEqual(rec(c=>next.paintApron(c,'q',season)),rec(c=>prev.paintApron(c,'p',season)));
}
console.log('VIS-09.2E.6.1: bounded precomputed light, five intensities, exact off and comparison states, prior geometry and seasons.');
