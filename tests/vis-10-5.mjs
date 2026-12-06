import assert from 'node:assert/strict';
import * as old from '../mapa/vis-10-4/guard.mjs';
import * as next from '../mapa/vis-10-5/guard.mjs';
import {paintEquipment,PROPS} from '../mapa/vis-10-5/equipment.mjs';
import {sourcePixels,WIDTH,TOP} from '../mapa/vis-10-4/materials.mjs';
for(const k of ['SPEC','YARD','MASS','DESIGN'])assert.equal(next[k],old[k]);
const rec=fn=>{const out=[];fn({fillStyle:'',fillRect(x,y,w,h){out.push([x,y,w,h,this.fillStyle]);}});return out;};
const a={id:'helena',x:904,y:680,w:96,h:72};
const prop=rec(paintEquipment);assert.ok(prop.length>80);assert.deepEqual(prop,rec(paintEquipment));
const names=new Set();
const forbidden=[{x:14,y:43,w:12,h:15},{x:76,y:43,w:12,h:15},{x:45,y:8,w:14,h:13},{x:46,y:22,w:12,h:15},{x:41,y:45,w:22,h:27}];
for(const [x,y,w,h,col] of prop){
 assert.ok(w>0&&h>0);assert.match(col,/^#[0-9a-f]{6}$/);
 const bounds=PROPS.filter(p=>x>=p.x&&y>=p.y&&x+w<=p.x+p.w&&y+h<=p.y+p.h);
 assert.ok(bounds.length,JSON.stringify([x,y,w,h,col]));for(const p of bounds)names.add(p.id);
 for(const p of forbidden)assert.ok(x+w<=p.x||x>=p.x+p.w||y+h<=p.y||y>=p.y+p.h,JSON.stringify([x,y,w,h,p]));
}
assert.equal(names.size,PROPS.length);
for(const season of ['spring','summer','autumn','winter']){
 const p=sourcePixels(season);
 for(const [x,y,w,h] of prop)for(let yy=Math.ceil(y*2-.5);yy<(y+h)*2-.5;yy++)for(let xx=Math.ceil(x*2-.5);xx<(x+w)*2-.5;xx++)assert.ok(p[(yy-TOP)*WIDTH+xx],'only opaque facade pixels');
 const d=rec(c=>old.paintLocal(c,season));
 assert.deepEqual(rec(c=>next.paintLocal(c,season)),[...d,...prop]);
 assert.deepEqual(rec(c=>next.paintGuard(c,a,'f',season)),[...d,...prop].map(([x,y,w,h,col])=>[x+a.x,y+a.y,w,h,col]));
 for(const mode of ['e','d','b','a','prior'])assert.deepEqual(rec(c=>next.paintGuard(c,a,mode,season)),rec(c=>old.paintGuard(c,a,mode,season)));
 assert.deepEqual(rec(c=>assert.equal(next.paintGuard(c,{...a,id:'toren'},'f',season),false)),[]);
}
console.log('VIS-10.5: five wall props, exact historical modes, no changes to silhouette, no overlaps with access, windows or crest, four seasons.');
