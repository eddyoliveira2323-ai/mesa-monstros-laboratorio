import assert from 'node:assert/strict';
import * as base from '../mapa/vis-09-2e-3-1/smithy.mjs';
import * as next from '../mapa/vis-09-2e-4/smithy.mjs';
import {BAY,HEARTH,STATIONS,paintWorkshop,paintAnvil} from '../mapa/vis-09-2e-4/workshop-layer.mjs';
import {FLUE} from '../mapa/vis-09-2e-2/roof-layer.mjs';
const record=fn=>{const d=[];fn({fillStyle:'',fillRect(x,y,w,h){d.push([x,y,w,h,this.fillStyle]);}});return d;};
for(const key of ['SPEC','MODULES','WORK','APRON','smithyNavigation','keepDecoration','smithyLayers','paintApron'])assert.equal(next[key],base[key]);
assert.equal(HEARTH.axis,FLUE.axis);assert.equal((HEARTH.left+HEARTH.right)/2,FLUE.axis);
assert.ok(STATIONS.bench.x+STATIONS.bench.w<HEARTH.left);
const forge=record(paintWorkshop),anvil=record(paintAnvil);
assert.deepEqual(forge,record(paintWorkshop));assert.deepEqual(anvil,record(paintAnvil));
for(const [d,W,H,top] of [[forge,56,56,BAY.roofBottom],[anvil,8,8,0]])for(const [x,y,w,h] of d)assert.ok(w>0&&h>0&&x>=0&&x+w<=W+.001&&y>=top&&y+h<=H+.001,JSON.stringify([x,y,w,h]));
const pix=new Map();for(const [x,y,w,h,col] of forge)for(let yy=y;yy<y+h;yy+=.5)for(let xx=x;xx<x+w;xx+=.5)pix.set(xx+','+yy,col);
assert.equal(pix.get('36,40'),'#241e1c');assert.equal(pix.get('36,45'),'#241e1c');
assert.equal(pix.get('36,47'),'#241e1c');assert.equal(pix.get('36,51'),'#8e8170');
for(const x of [1,54])for(let y=25;y<53;y+=.5)assert.ok(['#372d28','#77563d','#a77e53','#4d382c'].includes(pix.get(x+','+y)),'post '+x+','+y);
assert.ok(!forge.some(d=>['#ffda82','#e38434','#ffd783'].includes(d[4])));
for(const season of ['spring','summer','autumn','winter'])for(const m of base.MODULES){
 const a={module:m.id,x:0,y:0,w:m.w*8,h:m.h*8};
 const prior=record(c=>base.paintModule(c,a,'k',season)),current=record(c=>next.paintModule(c,a,'l',season));
 if(m.id==='forge')assert.deepEqual(current,[...prior,...forge]);else if(m.id==='anvil')assert.deepEqual(current,anvil);else assert.deepEqual(current,prior);
 for(const mode of ['k','j','i','h','plan'])assert.deepEqual(record(c=>next.paintModule(c,a,mode,season)),record(c=>base.paintModule(c,a,mode,season)));
}
console.log('VIS-09.2E.4: cold hearth, aligned flue, connected supports, bounded overlays, identical navigation and prior modes.');
