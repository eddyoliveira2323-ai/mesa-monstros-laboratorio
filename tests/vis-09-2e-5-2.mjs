import assert from 'node:assert/strict';
import * as prev from '../mapa/vis-09-2e-5-1/smithy.mjs';
import * as next from '../mapa/vis-09-2e-5-2/smithy.mjs';
import {priorPixels,paintDetail,paintAnvil,paintGround,isColdCore} from '../mapa/vis-09-2e-5-2/finish-layer.mjs';
import {TILE} from '../mapa/map-01-5-1/model.mjs';
const rec=fn=>{const d=[];fn({fillStyle:'',fillRect(x,y,w,h){d.push([x,y,w,h,this.fillStyle]);}});return d;};
for(const k of ['SPEC','MODULES','WORK','APRON','smithyNavigation','keepDecoration','smithyLayers'])assert.equal(next[k],prev[k]);
for(const season of ['spring','summer','autumn','winter']){
 for(const m of prev.MODULES){
  const a={module:m.id,x:0,y:0,w:m.w*TILE,h:m.h*TILE},an=m.id==='anvil';
  const p=priorPixels(m.id,a.w,a.h,season),paint=c=>an?paintAnvil(c):paintDetail(c,m.id,a.w,a.h,season);
  const d=rec(paint);assert.ok(d.length>0);assert.deepEqual(d,rec(paint));
  for(const [x,y,w,h,col] of d){
   assert.ok(w>0&&h>0&&x>=0&&x+w<=a.w+.001&&y>=-16&&y+h<=a.h+.001,JSON.stringify([m.id,x,y,w,h]));
   if(!an){assert.equal(w,.5);assert.equal(h,.5);assert.ok(p.has(x*2+','+y*2));assert.notEqual(p.get(x*2+','+y*2),col);
    if(m.id==='forge')assert.ok(!isColdCore(x+.25,y+.25),'cold core changed');
    assert.ok(!['#c2d0d1','#d0d9d3'].includes(p.get(x*2+','+y*2)),'snow changed');
   }
  }
  assert.deepEqual(rec(c=>next.paintModule(c,a,'o',season)),an?d:[...rec(c=>prev.paintModule(c,a,'n',season)),...d]);
  for(const mode of ['n','m','l','k','j','i','h','plan'])assert.deepEqual(rec(c=>next.paintModule(c,a,mode,season)),rec(c=>prev.paintModule(c,a,mode,season)));
 }
 const {SPEC}=prev,X=SPEC.x*TILE,Y=SPEC.y*TILE,ground=rec(c=>paintGround(c,season));
 assert.deepEqual(ground,rec(c=>paintGround(c,season)));
 for(const [x,y,w,h] of ground)assert.ok(x>=X&&y>=Y&&x+w<=X+SPEC.w*TILE&&y+h<=Y+SPEC.h*TILE);
 for(const mode of ['n','m','l','plan'])assert.deepEqual(rec(c=>next.paintApron(c,mode,season)),rec(c=>prev.paintApron(c,mode,season)));
}
assert.ok(isColdCore(36,40));assert.ok(!isColdCore(26,40));
console.log('VIS-09.2E.5.2: deterministic finish, actual silhouette, cold core, seasonal snow, bounded shadows and exact prior modes.');
