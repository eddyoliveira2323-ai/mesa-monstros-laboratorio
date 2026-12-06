import assert from 'node:assert/strict';
import * as base from '../mapa/vis-09-2e-2/smithy.mjs';
import * as next from '../mapa/vis-09-2e-3/smithy.mjs';
import {FACADE,paintFacade} from '../mapa/vis-09-2e-3/facade-layer.mjs';
import {ROOF_SPECS,gableBounds} from '../mapa/vis-09-2e-2/roof-layer.mjs';
const record=fn=>{const d=[];fn({fillStyle:'',fillRect(x,y,w,h){d.push([x,y,w,h,this.fillStyle]);}});return d;};
for(const k of ['SPEC','MODULES','WORK','APRON','smithyNavigation','keepDecoration','smithyLayers','paintApron'])assert.equal(next[k],base[k]);
assert.equal(FACADE.door.axis,(base.SPEC.door[0]+.5-(base.SPEC.x+4))*8);
const facade=record(paintFacade);assert.deepEqual(facade,record(paintFacade));assert.ok(facade.length>100);
for(const [x,y,w,h] of facade){assert.ok(w>0&&h>0&&x>=0&&x+w<=48.001&&y>=0&&y+h<=80.001,JSON.stringify([x,y,w,h]));
 if(y<41){for(let xx=x+.25;xx<x+w;xx+=.5){const [,edge]=gableBounds(ROOF_SPECS.shop,xx);assert.ok(y>=edge-.001,'roof overwritten '+JSON.stringify([x,y,w,h,edge]));}}}
for(const season of ['spring','summer','autumn','winter'])for(const m of base.MODULES){
 const a={module:m.id,x:0,y:0,w:m.w*8,h:m.h*8};
 const old=record(c=>base.paintModule(c,a,'i',season)),nu=record(c=>next.paintModule(c,a,'j',season));
 if(m.id==='shop')assert.deepEqual(nu,[...old,...facade]);else assert.deepEqual(nu,old);
 for(const mode of ['i','h','plan'])assert.deepEqual(record(c=>next.paintModule(c,a,mode,season)),record(c=>base.paintModule(c,a,mode,season)));
}
console.log('VIS-09.2E.3: facade envelope, protected roof, door alignment, exact prior layers and four seasons.');
