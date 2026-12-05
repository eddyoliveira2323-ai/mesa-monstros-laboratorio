import assert from 'node:assert/strict';
import {paintHall,drawHall,HALL_SIZE,RASTER} from '../mapa/map-03-3/hall.mjs';
import {TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,route,START,canStand} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,buildingsFor} from '../mapa/map-03-1d-1/urban.mjs';
import {plantRegions} from '../mapa/map-03-3/vegetation.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {treeNavigation} from '../mapa/map-01-9e/trees-drawn.mjs';
import {plazaNavigation} from '../mapa/map-02-10-1/decor.mjs';
import {landscapeNavigation} from '../mapa/map-03-1d-1/landscape.mjs';
let draws=0;
function capture(season){const a=[],pixels=new Set();paintHall({fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);assert.ok(x>=0&&x+w<=HALL_SIZE.w&&y>=HALL_SIZE.top&&y+h<=HALL_SIZE.base,JSON.stringify({x,y,w,h}));a.push([this.fillStyle,x,y,w,h]);draws++;for(let j=Math.ceil(y*2);j<(y+h)*2;j++)for(let i=Math.ceil(x*2);i<(x+w)*2;i++)pixels.add(i+','+j);}},season);
 // Both wings have continuous walls below their roofs. Steps connect the door to ground.
 for(let y=29;y<70;y++)for(let x=7;x<97;x++)assert.ok(pixels.has(x*2+','+y*2),'wall gap '+x+','+y);
 for(let y=73;y<80;y++)assert.ok(pixels.has(104+','+y*2),'threshold gap '+y);
 return a;}
for(const s of ['spring','summer','autumn','winter']){const a=capture(s);assert.deepEqual(a,capture(s));assert.ok(a.length>8000);}
assert.notDeepEqual(capture('spring'),capture('winter'));assert.equal(RASTER,2);
for(const opts of [{},{east:true,forest:'restored'}]){
 const o=plantRegions(prepareTown(buildRegions(opts))),g=groundRegions(o),n=landscapeNavigation(plazaNavigation(treeNavigation(o,g,true,true,false,new Map(),0),o,true,true,true),o,true);
 const l=buildingsFor(o.village).find(a=>a.id==='aldren');assert.equal(l.w*TILE,HALL_SIZE.w);assert.equal(l.h*TILE,HALL_SIZE.base);assert.equal((l.ex-l.x)*TILE+4,HALL_SIZE.door);assert.ok(canStand(n.village,l.ex+.5,l.ey+.5));
 for(const p of buildingsFor(o.village))assert.ok(route(n.village,START,{x:p.ex+.5,y:p.ey+.5}),p.id);
 assert.ok(drawHall({fillRect(x,y,w,h){assert.ok(x>=l.x*TILE&&x+w<=(l.x+l.w)*TILE&&y>=l.y*TILE+HALL_SIZE.top&&y+h<=(l.y+l.h)*TILE);}},l,'spring'));
}
console.log(JSON.stringify({draws,seasons:4,raster:[208,192],lot:HALL_SIZE}));
