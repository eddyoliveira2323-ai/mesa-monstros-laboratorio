import assert from 'node:assert/strict';
import * as prev from '../mapa/vis-09-2e-5/smithy.mjs';
import * as next from '../mapa/vis-09-2e-5-1/smithy.mjs';
import {paintFinish,paintPolishedApron,finishColor} from '../mapa/vis-09-2e-5-1/polish-layer.mjs';
import {approvedPixels} from '../mapa/vis-09-2e-5/materials-layer.mjs';
import {TILE} from '../mapa/map-01-5-1/model.mjs';
const record=fn=>{const d=[];fn({fillStyle:'',fillRect(x,y,w,h){d.push([x,y,w,h,this.fillStyle]);}});return d;};
for(const k of ['SPEC','MODULES','WORK','APRON','smithyNavigation','keepDecoration','smithyLayers'])assert.equal(next[k],prev[k]);
for(const season of ['spring','summer','autumn','winter']){
 for(const m of prev.MODULES){
  const a={module:m.id,x:0,y:0,w:m.w*TILE,h:m.h*TILE};
  const src=approvedPixels(m.id,a.w,a.h,season);
  const d=record(c=>paintFinish(c,m.id,a.w,a.h,season));
  assert.deepEqual(d,record(c=>paintFinish(c,m.id,a.w,a.h,season)));
  assert.ok(d.length>0);
  for(const [x,y,w,h,col] of d){
   assert.ok(w>0&&h>0&&x>=0&&x+w<=a.w+.001&&y>=-16&&y+h<=a.h+.001,JSON.stringify([m.id,x,y,w,h]));
   if(m.id==='forge')for(let yy=Math.ceil(y*2-.5);yy<(y+h)*2-.5;yy++)for(let xx=Math.ceil(x*2-.5);xx<(x+w)*2-.5;xx++)if(xx>=54&&xx<90&&yy>=66&&yy<98)assert.equal(col,src.get(xx+','+yy),'cold opening modified');
  }
  const before=record(c=>prev.paintModule(c,a,'l',season));
  assert.deepEqual(record(c=>next.paintModule(c,a,'n',season)),m.id==='anvil'?d:[...before,...d]);
  for(const mode of ['m','l','k','j','i','h','plan'])assert.deepEqual(record(c=>next.paintModule(c,a,mode,season)),record(c=>prev.paintModule(c,a,mode,season)));
 }
 const d=record(c=>paintPolishedApron(c,season)),{SPEC,APRON}=prev;
 const X=(SPEC.x+APRON.x)*TILE,Y=(SPEC.y+APRON.y)*TILE;
 for(const [x,y,w,h] of d)assert.ok(x>=X&&y>=Y&&x+w<=X+APRON.w*TILE&&y+h<=Y+APRON.h*TILE);
 for(const mode of ['m','l','plan'])assert.deepEqual(record(c=>next.paintApron(c,mode,season)),record(c=>prev.paintApron(c,mode,season)));
}
assert.equal(finishColor(new Map(),'#baa58b',40,110,'shop'),'#baa58b');
console.log('VIS-09.2E.5.1: deterministic polish, bounds, cold hearth, unchanged navigation, earlier modes and apron.');
