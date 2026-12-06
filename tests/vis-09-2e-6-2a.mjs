import assert from 'node:assert/strict';
import {smokePuffs,smokeRects,paintSmoke,WIND,LIFE_MS,STEP_MS} from '../mapa/vis-09-2e-6-2a/smoke-layer.mjs';
import {smokePuffs as oldPuffs,smokeRects as oldRects} from '../mapa/vis-09-2e-6-2/smoke-layer.mjs';
import {FLUE} from '../mapa/vis-09-2e-2/roof-layer.mjs';
import * as old from '../mapa/vis-09-2e-6-2/smithy.mjs';
import * as next from '../mapa/vis-09-2e-6-2a/smithy.mjs';
const rec=fn=>{const a=[];fn({fillStyle:'',fillRect(x,y,w,h){a.push([x,y,w,h,this.fillStyle]);}});return a;};
for(const k of ['SPEC','MODULES','WORK','APRON','smithyNavigation','keepDecoration','smithyLayers'])assert.equal(old[k],next[k]);
for(const c of Object.keys(WIND))for(let t=0;t<LIFE_MS;t+=STEP_MS){
 const p=smokePuffs(t,true,true,c),r=smokeRects(t,true,true,c);
 assert.ok(p.length>0&&p.length<=6&&r.length>0);
 assert.deepEqual(r,smokeRects(t+LIFE_MS,true,true,c));assert.deepEqual(smokeRects(t,false,true,c),[]);assert.deepEqual(smokeRects(t,true,false,c),[]);
 for(const [x,y,w,h,col] of r){assert.ok(x>=FLUE.axis-6&&x+w<=FLUE.axis+25&&y>=FLUE.top-32&&y+h<=FLUE.top);assert.match(col,/^#(?:909894|d6d8d1|c4c8c2)[0-9a-f]{2}$/);}
 for(let j=1;j<p.length;j++)assert.ok(p[j].age<p[j-1].age&&p[j].alpha>=p[j-1].alpha&&p[j].y>=p[j-1].y);
 const young=p.at(-1);assert.ok(young.radius>=2&&young.alpha>=175);
}
assert.ok(smokePuffs(0).at(-1).alpha>oldPuffs(0).at(-1).alpha);
assert.ok(smokePuffs(0).length>oldPuffs(0).length);
assert.ok(smokePuffs(400,true,true,'wind')[0].x>smokePuffs(400,true,true,'fog')[0].x);
assert.notDeepEqual(smokeRects(0),smokeRects(100));
for(const season of ['spring','summer','autumn','winter'])for(const m of old.MODULES){
 const a={module:m.id,x:0,y:0,w:m.w*8,h:m.h*8};
 const r=rec(c=>old.paintModule(c,a,'r',season,true,500));
 assert.deepEqual(rec(c=>next.paintModule(c,a,'t',season,true,500,true,null,'normal',false)),r);
 assert.deepEqual(rec(c=>next.paintModule(c,a,'t',season,false,500)),rec(c=>old.paintModule(c,a,'r',season,false,500)));
 assert.deepEqual(rec(c=>next.paintModule(c,a,'t',season,true,500)),m.id==='forge'?[...r,...rec(c=>paintSmoke(c,0,0,500))]:r);
 for(const mode of ['s','r','q','p','o','n','m','l','k','j','i','h','plan'])assert.deepEqual(rec(c=>next.paintModule(c,a,mode,season,true,500)),rec(c=>old.paintModule(c,a,mode,season,true,500)));
}
console.log('VIS-09.2E.6.2A: 270 phases, bounded layered puffs, stronger young smoke, exact previous modes.');
