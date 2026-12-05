import assert from 'node:assert/strict';
import {paintTerrain} from '../mapa/vis-02/terrain.mjs';
import {T,TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,tile} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,CORE,reshapeGround} from '../mapa/map-03-1d-1/urban.mjs';
import {plantRegions} from '../mapa/map-03-3/vegetation.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {FAIR} from '../mapa/map-02-10-1/decor.mjs';
import {drawUrbanFloor} from '../mapa/map-03-1c/paving.mjs';
const original=plantRegions(prepareTown(buildRegions())),ground=reshapeGround(groundRegions(original),original,true),m=ground.village,copy=m.cells.slice();
function snap(season){
 let draws=0,hash=2166136261;const centers=new Set();
 const stats=paintTerrain({fillStyle:'',fillRect(x,y,w,h){
  assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0&&x>=CORE.x*TILE&&x+w<=(CORE.x+CORE.w)*TILE&&y>=CORE.y*TILE&&y+h<=(CORE.y+CORE.h)*TILE);
  for(let i=x;i<x+w;i++){const t=tile(m,(i+.5)/TILE,(y+.5)/TILE);assert.ok([T.path,T.plaza,T.grass].includes(t),'paint over protected terrain '+i+','+y);if(i%TILE===4&&y%TILE===4)centers.add(Math.floor(i/TILE)+','+Math.floor(y/TILE));}
  for(const ch of this.fillStyle)hash=Math.imul(hash^ch.charCodeAt(0),16777619);
  hash=Math.imul(hash^x^y^w^h,16777619);draws++;
 }},m,season);
 for(let y=CORE.y;y<CORE.y+CORE.h;y++)for(let x=CORE.x;x<CORE.x+CORE.w;x++)if([T.path,T.plaza].includes(tile(m,x,y)))assert.ok(centers.has(x+','+y),'missing road center '+x+','+y);
 for(let y=FAIR.y;y<FAIR.y+FAIR.h;y++)for(let x=FAIR.x;x<FAIR.x+FAIR.w;x++)assert.ok(centers.has(x+','+y));
 assert.equal(stats.cells,drawUrbanFloor({fillRect(){}},m,season,'earth',false,true));
 assert.ok(stats.roadPixels>10000&&stats.squarePixels>10000&&stats.edgePixels>100&&stats.details>0);
 return {stats,draws,hash};
}
const seasons=['spring','summer','autumn','winter'].map(s=>{const a=snap(s);assert.deepEqual(a,snap(s));return {season:s,...a};});
assert.equal(new Set(seasons.map(s=>s.hash)).size,4);assert.deepEqual(m.cells,copy);
assert.deepEqual(paintTerrain({fillRect(){throw Error('nonvillage painting');}},{id:'farm'}),{cells:0,roadPixels:0,squarePixels:0,edgePixels:0,details:0});
console.log(JSON.stringify(seasons));
