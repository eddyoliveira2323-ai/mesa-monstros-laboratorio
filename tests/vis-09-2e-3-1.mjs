import assert from 'node:assert/strict';
import * as base from '../mapa/vis-09-2e-2/smithy.mjs';
import * as next from '../mapa/vis-09-2e-3-1/smithy.mjs';
import * as originalFacade from '../mapa/vis-09-2e-3/smithy.mjs';
import {FACADE,JOINTS,paintFacade} from '../mapa/vis-09-2e-3-1/facade-layer.mjs';
import {ROOF_SPECS,gableBounds} from '../mapa/vis-09-2e-2/roof-layer.mjs';
const record=fn=>{const d=[];fn({fillStyle:'',fillRect(x,y,w,h){d.push([x,y,w,h,this.fillStyle]);}});return d;};
for(const k of ['SPEC','MODULES','WORK','APRON','smithyNavigation','keepDecoration','smithyLayers','paintApron'])assert.equal(next[k],base[k]);
assert.equal(FACADE.door.axis,(base.SPEC.door[0]+.5-(base.SPEC.x+4))*8);
const facade=record(paintFacade);assert.deepEqual(facade,record(paintFacade));assert.ok(facade.length>100);
for(const [x,y,w,h] of facade){assert.ok(w>0&&h>0&&x>=0&&x+w<=48.001&&y>=0&&y+h<=80.001,JSON.stringify([x,y,w,h]));
 if(y<41){for(let xx=x+.25;xx<x+w;xx+=.5){const [,edge]=gableBounds(ROOF_SPECS.shop,xx);assert.ok(y>=edge-.001,'roof overwritten '+JSON.stringify([x,y,w,h,edge]));}}}
for(const season of ['spring','summer','autumn','winter'])for(const m of base.MODULES){
 const a={module:m.id,x:0,y:0,w:m.w*8,h:m.h*8};
 const old=record(c=>base.paintModule(c,a,'i',season)),nu=record(c=>next.paintModule(c,a,'k',season));
 if(m.id==='shop')assert.deepEqual(nu,[...old,...facade]);else assert.deepEqual(nu,old);
 for(const mode of ['j','i','h','plan'])assert.deepEqual(record(c=>next.paintModule(c,a,mode,season)),record(c=>originalFacade.paintModule(c,a,mode,season)));
}
console.log('VIS-09.2E.3.1: facade envelope, protected roof, door alignment, exact prior layers and four seasons.');

// Check actual final painted half-pixels, not only the declared anchor coordinates.
const pix=new Map();for(const [x,y,w,h,col] of facade)for(let yy=y;yy<y+h;yy+=.5)for(let xx=x;xx<x+w;xx+=.5)pix.set(xx+','+yy,col);
const wood=new Set(['#403229','#523b2b','#79563c','#ad8052']);
function linked(a,b){
 const q=[a],seen=new Set([a.join(',')]);for(let n=0;n<q.length;n++){const [x,y]=q[n];if(x===b[0]&&y===b[1])return true;for(const [dx,dy] of [[.5,0],[-.5,0],[0,.5],[0,-.5]]){const p=[x+dx,y+dy],k=p.join(',');if(!seen.has(k)&&wood.has(pix.get(k))){seen.add(k);q.push(p);}}}return false;
}
for(const [a,b] of Object.values(JOINTS)){assert.ok(wood.has(pix.get(a.join(','))),'missing joint start '+a);assert.ok(wood.has(pix.get(b.join(','))),'missing joint end '+b);assert.ok(linked(a,b),'disconnected brace '+a);}
for(let y=45;y<73;y+=.5)assert.ok(wood.has(pix.get('45,'+y)),'right post discontinuous');
