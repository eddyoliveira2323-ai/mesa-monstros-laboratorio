import assert from 'node:assert/strict';
import * as old from '../mapa/vis-10-1/guard.mjs';
import * as next from '../mapa/vis-10-2/guard.mjs';
import {basePixels,roofOverlay,regionAt,ROOF} from '../mapa/vis-10-2/roof-layer.mjs';
for(const k of ['SPEC','YARD','MASS'])assert.equal(next[k],old[k]);
const rec=fn=>{const out=[];fn({fillStyle:'',fillRect(x,y,w,h){out.push([x,y,w,h,this.fillStyle]);}});return out;};
const a={id:'helena',x:904,y:680,w:96,h:72};
const all=new Map();
for(const season of ['spring','summer','autumn','winter']){
 const p=basePixels(season),o=roofOverlay(season),counts={};
 assert.ok(o.length>150);assert.deepEqual(o,roofOverlay(season));
 for(const [x,y,w,h,col] of o){
  assert.ok(x>=0&&x+w<=96&&y>=-14&&y+h<=72&&w>0&&h===.5);
  for(let xx=x*2;xx<(x+w)*2;xx++){
   const before=p.get(xx+','+y*2),region=regionAt((xx+.5)/2,y+.25,before);
   assert.ok(before&&before!==col);assert.notEqual(region,'fixed');counts[region]=(counts[region]||0)+1;
  }
 }
 for(const k of ['main-roof','entrance-roof','eaves','pier'])assert.ok(counts[k]>0,k);
 const d=rec(c=>old.paintLocal(c,season));
 assert.deepEqual(rec(c=>next.paintLocal(c,season)),[...d,...o]);
 assert.deepEqual(rec(c=>next.paintGuard(c,a,'a',season)),rec(c=>old.paintGuard(c,a,'a',season)));
 assert.deepEqual(rec(c=>next.paintGuard(c,a,'b',season)),[...d,...o].map(([x,y,w,h,col])=>[x+a.x,y+a.y,w,h,col]));
 assert.deepEqual(rec(c=>assert.equal(next.paintGuard(c,a,'prior',season),false)),[]);
 assert.deepEqual(rec(c=>assert.equal(next.paintGuard(c,{...a,id:'toren'},'b',season),false)),[]);
 all.set(season,o);
}
assert.notDeepEqual(all.get('spring'),all.get('winter'));assert.equal(ROOF.entrance.x,old.MASS.door.x+old.MASS.door.w/2);
console.log('VIS-10.2: clipped tile courses, roof junction, eaves, pier courses, seasonal roof and exact A comparison.');
