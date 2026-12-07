import assert from 'node:assert/strict';
import {SIZE,paintWarehouse,drawWarehouse,paintApron,LOAD_ZONE} from '../mapa/arm-01a/warehouse.mjs';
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
