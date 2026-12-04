import assert from 'node:assert/strict';
import {paintGardenDetail,paintMedallion,GARDEN_ART} from '../mapa/map-03-1a/civic.mjs';
import {gardenCells,wall,gate,FLOWERS,BOUNDS,HEIGHT} from '../mapa/map-02-3/garden.mjs';
import {FAIR} from '../mapa/map-02-10-1/decor.mjs';
import {TILE} from '../mapa/map-01-5-1/model.mjs';
const seasons=['spring','summer','autumn','winter'];
assert.equal(FAIR.w*FAIR.h,91);
assert.equal(GARDEN_ART.gateCells,6);
assert.equal(GARDEN_ART.flowerCells,FLOWERS.length);
assert.equal(GARDEN_ART.wallCells,gardenCells().filter(([x,y])=>wall(x,y)).length);
function capture(fn,s,bounds){const rows=[];const c={fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);assert.ok(x>=bounds[0]&&y>=bounds[1]&&x+w<=bounds[2]&&y+h<=bounds[3],String([x,y,w,h]));rows.push([this.fillStyle,x,y,w,h]);}};fn(c,s);return rows;}
const garden=[BOUNDS.left*TILE,BOUNDS.top*TILE-HEIGHT,(BOUNDS.right+1)*TILE,(BOUNDS.bottom+1)*TILE+4];
const fair=[FAIR.x*TILE,FAIR.y*TILE,(FAIR.x+FAIR.w)*TILE,(FAIR.y+FAIR.h)*TILE];
const captures=[];
for(const s of seasons){
 const a=capture(paintGardenDetail,s,garden),b=capture(paintMedallion,s,fair);
 assert.deepEqual(a,capture(paintGardenDetail,s,garden));assert.deepEqual(b,capture(paintMedallion,s,fair));assert.ok(a.length>1000&&b.length>500);
 captures.push([a,b]);console.log(s,a.length,b.length);
}
assert.notDeepEqual(captures[0],captures[3]);console.log('Civic art: deterministic, bounded, four seasons; no new navigation state.');
