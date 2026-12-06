import assert from 'node:assert/strict';
import * as old from '../mapa/vis-10-3/guard.mjs';
import * as next from '../mapa/vis-10-4/guard.mjs';
import {sourcePixels,materialAt,materialOverlay,WIDTH,HEIGHT,TOP} from '../mapa/vis-10-4/materials.mjs';
for(const k of ['SPEC','YARD','MASS','DESIGN'])assert.equal(next[k],old[k]);
const rec=fn=>{const out=[];fn({fillStyle:'',fillRect(x,y,w,h){out.push([x,y,w,h,this.fillStyle]);}});return out;};
const a={id:'helena',x:904,y:680,w:96,h:72};
const all=new Map();
for(const season of ['spring','summer','autumn','winter']){
 const p=sourcePixels(season),o=materialOverlay(season),counts={},q=p.slice();
 assert.equal(p.length,WIDTH*HEIGHT);assert.ok(o.length>100);assert.equal(o,materialOverlay(season));
 for(const [x,y,w,h,col] of o){
  assert.ok(x>=0&&x+w<=96&&y>=-28&&y+h<=72&&w>0&&h===.5);
  assert.match(col,/^#[0-9a-f]{6}$/);
  for(let xx=x*2;xx<(x+w)*2;xx++){
   const index=(y*2-TOP)*WIDTH+xx,original=p[index],m=materialAt((xx+.5)/2,y+.25,original);
   assert.ok(original&&original!==col);assert.ok(['stone','slate','wood','metal','window'].includes(m));counts[m]=(counts[m]||0)+1;q[index]=col;
  }
 }
 for(const m of ['stone','slate','wood','metal','window'])assert.ok(counts[m]>0,m);
 for(let j=0;j<p.length;j++){
  assert.equal(Boolean(p[j]),Boolean(q[j]));
  if(materialAt((j%WIDTH+.5)/2,(Math.floor(j/WIDTH)+TOP+.5)/2,p[j])==='crest')assert.equal(q[j],p[j]);
 }
 const d=rec(c=>old.paintLocal(c,season));
 assert.deepEqual(rec(c=>next.paintLocal(c,season)),[...d,...o]);
 assert.deepEqual(rec(c=>next.paintGuard(c,a,'e',season)),[...d,...o].map(([x,y,w,h,col])=>[x+a.x,y+a.y,w,h,col]));
 for(const mode of ['d','b','a','prior'])assert.deepEqual(rec(c=>next.paintGuard(c,a,mode,season)),rec(c=>old.paintGuard(c,a,mode,season)));
 assert.deepEqual(rec(c=>assert.equal(next.paintGuard(c,{...a,id:'toren'},'e',season),false)),[]);
 all.set(season,o);console.log(season,counts);
}
assert.notDeepEqual(all.get('spring'),all.get('winter'));
console.log('VIS-10.4: five material masks, exact silhouette and crest, deterministic finish, preserved historic modes.');
