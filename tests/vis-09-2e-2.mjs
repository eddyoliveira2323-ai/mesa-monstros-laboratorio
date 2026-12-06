import assert from 'node:assert/strict';
import * as base from '../mapa/vis-09-2e-1/smithy.mjs';
import * as next from '../mapa/vis-09-2e-2/smithy.mjs';
import {ROOF_SPECS,FLUE,gableBounds,paintCover} from '../mapa/vis-09-2e-2/roof-layer.mjs';
for(const key of ['SPEC','MODULES','WORK','APRON','smithyNavigation','keepDecoration','smithyLayers','paintApron'])assert.equal(next[key],base[key],key);
assert.equal((base.SPEC.hearthAxis+.5-(base.SPEC.x+10))*8,FLUE.axis);
for(const id of ['wood','shop']){const s=ROOF_SPECS[id];assert.deepEqual(gableBounds(s,s.w/2),[s.rear,s.peak]);assert.deepEqual(gableBounds(s,0),[s.backEave,s.front]);assert.deepEqual(gableBounds(s,s.w),[s.backEave,s.front]);}
const record=fn=>{const d=[];fn({fillStyle:'',fillRect(x,y,w,h){d.push([x,y,w,h,this.fillStyle]);}});return d;};
for(const season of ['spring','summer','autumn','winter'])for(const m of base.MODULES){
 const a={module:m.id,x:0,y:0,w:m.w*8,h:m.h*8};
 const d=record(c=>next.paintModule(c,a,'i',season));assert.deepEqual(d,record(c=>next.paintModule(c,a,'i',season)));
 for(const [x,y,w,h] of d)assert.ok(w>0&&h>0&&x>=0&&x+w<=a.w+.001&&y>=-16&&y+h<=a.h+.001,JSON.stringify([m.id,x,y,w,h]));
 for(const mode of ['h','plan'])assert.deepEqual(record(c=>next.paintModule(c,a,mode,season)),record(c=>base.paintModule(c,a,mode)));
 if(m.id!=='anvil'){const roof=record(c=>paintCover(c,m.id,season));assert.ok(roof.length>100);assert.ok(new Set(roof.map(q=>q[4])).size>=5);}
}
console.log('VIS-09.2E.2: identical implantation/navigation, aligned flue, three roof modules, four seasons, bounds and exact H/plan comparisons.');
