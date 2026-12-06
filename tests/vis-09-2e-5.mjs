import assert from 'node:assert/strict';
import * as base from '../mapa/vis-09-2e-4/smithy.mjs';
import * as next from '../mapa/vis-09-2e-5/smithy.mjs';
import {approvedPixels,paintMaterials,LOGS,materialColor} from '../mapa/vis-09-2e-5/materials-layer.mjs';
const record=fn=>{const d=[];fn({fillStyle:'',fillRect(x,y,w,h){d.push([x,y,w,h,this.fillStyle]);}});return d;};
for(const k of ['SPEC','MODULES','WORK','APRON','smithyNavigation','keepDecoration','smithyLayers','paintApron'])assert.equal(next[k],base[k]);
for(const season of ['spring','summer','autumn','winter'])for(const m of base.MODULES){
 const a={module:m.id,x:0,y:0,w:m.w*8,h:m.h*8};
 const src=approvedPixels(m.id,a.w,a.h,season),d=record(c=>paintMaterials(c,m.id,a.w,a.h,season));
 assert.deepEqual(d,record(c=>paintMaterials(c,m.id,a.w,a.h,season)));
 for(const [x,y,w,h,col] of d){
  assert.ok(w>0&&h>0&&x>=0&&x+w<=a.w+.001&&y>=-16&&y+h<=a.h+.001,JSON.stringify([m.id,x,y,w,h]));
  for(let yy=Math.ceil(y*2-.5);yy<(y+h)*2-.5;yy++)for(let xx=Math.ceil(x*2-.5);xx<(x+w)*2-.5;xx++){
   assert.ok(src.has(xx+','+yy),'new silhouette pixel '+m.id+' '+xx+','+yy);
   if(m.id==='forge'&&xx>=54&&xx<90&&yy>=66&&yy<98)assert.equal(col,src.get(xx+','+yy),'cold hearth changed');
  }
 }
 const old=record(c=>base.paintModule(c,a,'l',season));assert.deepEqual(record(c=>next.paintModule(c,a,'m',season)),[...old,...d]);
 for(const mode of ['l','k','j','i','h','plan'])assert.deepEqual(record(c=>next.paintModule(c,a,mode,season)),record(c=>base.paintModule(c,a,mode,season)));
}
assert.ok(LOGS.length===11&&new Set(LOGS.map(a=>a[2])).size>=3);
assert.equal(materialColor('#c2d0d1',10,10,'shop'),'#c2d0d1');
console.log('VIS-09.2E.5: material determinism, four seasons, no silhouette growth, cold hearth and exact earlier modes.');
