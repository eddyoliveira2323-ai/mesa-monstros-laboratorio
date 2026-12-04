import assert from 'node:assert/strict';
import {paintFurniture,TYPES,SIZE} from '../mapa/map-03-1b/furniture.mjs';
import {plazaLayers} from '../mapa/map-02-10-1/decor.mjs';
const fixtures=plazaLayers(true,true).filter(a=>TYPES.includes(a.type));
assert.equal(fixtures.length,14);assert.equal(new Set(fixtures.map(a=>a.type)).size,6);
let draws=0;
for(const type of TYPES)for(const season of ['spring','summer','autumn','winter']){
 const capture=()=>{const rows=[];assert.ok(paintFurniture({fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);assert.ok(x>=0&&x+w<=SIZE.w&&y>=0&&y+h<=SIZE.h,JSON.stringify({type,season,x,y,w,h}));rows.push([this.fillStyle,x,y,w,h]);draws++;}},{type,x:SIZE.ox,y:SIZE.oy},season));return rows;};
 const a=capture();assert.deepEqual(a,capture());assert.ok(a.length>20);
}
assert.equal(paintFurniture({}, {type:'oak'},'spring'),false);
assert.equal(paintFurniture({}, {type:'shrub'},'spring'),false);
console.log(JSON.stringify({types:TYPES.length,fixtures:fixtures.length,seasons:4,draws,cacheMax:24,raster:[96,104]}));
