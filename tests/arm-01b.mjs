import assert from 'node:assert/strict';
import {SIZE,paintWarehouse,drawWarehouse,paintApron,LOAD_ZONE,paintRoof,ROOF} from '../mapa/arm-01b/warehouse.mjs';
import {BUILDINGS} from '../mapa/vis-09-2e-1/urban.mjs';
import {TILE} from '../mapa/map-01-5-1/model.mjs';
const lot=BUILDINGS.find(l=>l.id==='warehouse');
assert.equal(lot.w*TILE,SIZE.w);assert.equal(lot.h*TILE,SIZE.h);
assert.equal((lot.ex-lot.x+.5)*TILE,SIZE.door);
const frame=(season,options)=>{const records=[],c={fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite));assert.ok(w>0&&h>0);assert.ok(x>=0&&y>=0&&x+w<=SIZE.w&&y+h<=SIZE.h,`outside: ${[x,y,w,h]}`);records.push([this.fillStyle,x,y,w,h]);}};paintWarehouse(c,season,options);return records;};
const spring=frame('spring',{});assert.ok(spring.length>1000);assert.deepEqual(spring,frame('spring',{}));assert.notDeepEqual(spring,frame('winter',{}));assert.notDeepEqual(spring,frame('spring',{night:true}));assert.ok(frame('spring',{decor:false}).length<spring.length);
let count=0;assert.equal(drawWarehouse({fillRect(){count++;}},lot),true);assert.ok(count>1000);
console.log('ARM-01: geometria, determinismo, neve, luz, decoração e renderizador verificados.');

assert.ok(LOAD_ZONE.left[1]<LOAD_ZONE.entrance[0]&&LOAD_ZONE.right[0]>LOAD_ZONE.entrance[1]);
let apron=0;paintApron({fillRect(x,y,w,h){assert.ok(x>=lot.x*TILE+25&&x+w<=lot.x*TILE+63);assert.ok(y>=(lot.y+lot.h)*TILE&&y+h<=(lot.y+lot.h)*TILE+15);apron++;}},lot);assert.ok(apron>0);
console.log('ARM-01A: zonas de carga e piso de acesso sem extrapolação.');

for(const season of ['spring','summer','autumn','winter']){
 const mask=new Uint8Array(176*144);
 paintRoof({fillRect(x,y,w,h){
  assert.ok(x>=0&&x+w<=88&&y>=ROOF.top&&y+h<=ROOF.eave);
  for(let j=y*2;j<(y+h)*2;j++)for(let i=x*2;i<(x+w)*2;i++)mask[j*176+i]=1;
 }},season);
 // No detached top bar; each occupied row is a single uninterrupted silhouette.
 for(let j=0;j<144;j++){let first=-1,last=-1,count=0;for(let i=0;i<176;i++)if(mask[j*176+i]){if(first<0)first=i;last=i;count++;}if(count)assert.equal(count,last-first+1);}
 assert.equal(mask.slice(0,ROOF.top*2*176).some(Boolean),false);
 for(let j=ROOF.top*2;j<ROOF.eave*2;j++)assert.ok(mask.slice(j*176,(j+1)*176).some(Boolean));
}
console.log('ARM-01B: cobertura contínua, sem saliências no topo, quatro estações.');
