import assert from 'node:assert/strict';
import * as old from '../mapa/vis-10-2/guard.mjs';
import * as next from '../mapa/vis-10-3/guard.mjs';
const {DESIGN}=next;
for(const k of ['SPEC','YARD','MASS'])assert.equal(next[k],old[k]);
assert.equal(DESIGN.door,old.MASS.door);assert.equal(DESIGN.center.x+DESIGN.center.w/2,52);
assert.equal(DESIGN.top,-28);assert.ok(DESIGN.top<old.MASS.roofTop);
const rec=fn=>{const out=[];fn({fillStyle:'',fillRect(x,y,w,h){out.push([x,y,w,h,this.fillStyle]);}});return out;};
const a={id:'helena',x:904,y:680,w:96,h:72};
const all=new Map();
for(const season of ['spring','summer','autumn','winter']){
 const d=rec(c=>next.paintLocal(c,season));assert.ok(d.length>200);assert.deepEqual(d,rec(c=>next.paintLocal(c,season)));
 const p=new Map();
 for(const [x,y,w,h,col] of d){
  assert.ok(x>=0&&x+w<=96&&y>=-28&&y+h<=72&&w>0&&h>0,JSON.stringify([x,y,w,h]));
  for(let yy=Math.ceil(y*2-.5);yy<(y+h)*2-.5;yy++)for(let xx=Math.ceil(x*2-.5);xx<(x+w)*2-.5;xx++)p.set(xx+','+yy,col);
 }
 // Actual silhouette: higher centre, clear lower wings, continuous stone body.
 for(const x of [40,52,64])assert.ok(p.has(x*2+',-54'));
 for(const x of [12,84])assert.ok(!p.has(x*2+',-54')&&p.has(x*2+',4'));
 for(let y=7;y<68;y++)assert.ok(p.has('104,'+y*2));
 for(let x=44;x<60;x++)assert.ok(p.has(x*2+',143'));
 assert.equal(p.get('98,56'),'#405e76'); // crest field, away from sword
 assert.deepEqual(rec(c=>next.paintGuard(c,a,'d',season)),d.map(([x,y,w,h,col])=>[x+a.x,y+a.y,w,h,col]));
 for(const mode of ['a','b','prior'])assert.deepEqual(rec(c=>next.paintGuard(c,a,mode,season)),rec(c=>old.paintGuard(c,a,mode,season)));
 assert.deepEqual(rec(c=>assert.equal(next.paintGuard(c,{...a,id:'toren'},'d',season),false)),[]);
 all.set(season,d);
}
assert.notDeepEqual(all.get('spring'),all.get('winter'));
console.log('VIS-10.3: raised central roof, lower wings, continuous walls, aligned door, bounded geometry, seasonal variant and historical modes.');
