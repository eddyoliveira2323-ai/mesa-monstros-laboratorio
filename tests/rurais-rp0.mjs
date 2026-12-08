import assert from 'node:assert/strict';
import {RURAL_BUILDINGS,RURAL_SPECS} from '../mapa/construcoes-rp0/rurais.mjs';
import {pathToFileURL} from 'node:url';
const {BUILDINGS}=await import(process.env.RURAL_BASE?pathToFileURL(process.env.RURAL_BASE):'../mapa/vis-09-2e-1/urban.mjs');
import {createHash} from 'node:crypto';

const baseline={}, seasons=['spring','summer','autumn','winter'], keys=['id','x','y','w','h','ex','ey'];
let cases=0, checks=0;
for(const [id,draw] of Object.entries(RURAL_BUILDINGS)){
 const l=BUILDINGS.find(x=>x.id===id), spec=RURAL_SPECS[id], records=new Map();
 assert.ok(l);for(const p of keys)assert.equal(spec[p],l[p]);
 const lx=l.x*8,ly=l.y*8, x2=lx+l.w*8, y2=ly+l.h*8;
 for(const s of seasons)for(const night of [false,true])for(const decor of [false,true]){
  const h=createHash('sha256'),edge={east:0,south:0};
  const ctx={fillStyle:null,fillRect(x,y,w,hg){
   assert.ok(x>=lx && x+w<=x2 && y>=ly && y+hg<=y2,JSON.stringify({id,x,y,w,hg,lx,ly,x2,y2}));
   assert.ok([x,y,w,hg].every(i=>Number.isInteger(i*2)));
   assert.match(this.fillStyle,/^#[\da-f]{6}$/);
   h.update(JSON.stringify([x,y,w,hg,this.fillStyle]));
   if(x+w===x2&&y<=(l.ey+.5)*8&&y+hg>=(l.ey+.5)*8)edge.east++;
   if(y+hg===y2&&x<=(l.ex+.5)*8&&x+w>=(l.ex+.5)*8)edge.south++;
   checks++;
  }};
  assert.equal(draw(ctx,l,s,{night,decor}),true);
  assert.ok(edge[spec.approach==='east'?'east':'south']>0,'forecourt reaches original external route: '+id);
  records.set([s,night,decor].join(),h.digest('hex'));
  cases++;
 }
 assert.notEqual(records.get('spring,false,false'),records.get('winter,false,false'));
 assert.notEqual(records.get('spring,false,false'),records.get('spring,true,false'));
 assert.notEqual(records.get('spring,false,false'),records.get('spring,false,true'));
 const rejected={fillRect(){assert.fail('invalid lots must not draw');}};
 assert.equal(draw(rejected,{...l,ey:l.ey+1}),false);
 assert.equal(draw(rejected,{...l,ex:l.ex-1}),false);
 assert.equal(draw(rejected,{...l,x:l.x+1}),false);
 baseline[id]=records.get('spring,false,false');
}
assert.equal(new Set(Object.values(baseline)).size,3);
console.log(`Rural RP-0: ${cases} combinações de prédio, estação, luz e decoração; ${checks} primitivas contidas; três eixos de acesso preservados.`);
