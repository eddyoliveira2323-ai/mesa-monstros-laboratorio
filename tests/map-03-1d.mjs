import assert from 'node:assert/strict';
import {paintTavern,drawTavern,TAVERN_SIZE,RASTER} from '../mapa/map-03-1d/tavern.mjs';
import {paintTavern as old} from '../mapa/map-03-1/tavern.mjs';
import {TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,canStand,route,START} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,buildingsFor} from '../mapa/map-02-10/urban.mjs';
import {plantRegions} from '../mapa/map-01-9f/distribution.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {treeNavigation} from '../mapa/map-01-9e/trees-drawn.mjs';
import {plazaNavigation} from '../mapa/map-02-10-1/decor.mjs';
import {landscapeNavigation} from '../mapa/map-02-10-3/landscape.mjs';
const seasons=['spring','summer','autumn','winter'];let draws=0;
function capture(fn,s){const out=[];fn({fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);assert.ok(x>=0&&y>=TAVERN_SIZE.top&&x+w<=TAVERN_SIZE.w&&y+h<=TAVERN_SIZE.base,JSON.stringify({s,x,y,w,h}));out.push([this.fillStyle,x,y,w,h]);draws++;}},s);return out;}
const images=seasons.map(s=>{const a=capture(paintTavern,s);assert.deepEqual(a,capture(paintTavern,s));assert.notDeepEqual(a,capture(old,s));assert.ok(a.length>10000);return a;});assert.notDeepEqual(images[0],images[3]);assert.equal(RASTER,2);
for(const opts of [{},{east:true,forest:'restored'}]){
 const o=plantRegions(prepareTown(buildRegions(opts))),g=groundRegions(o),n=landscapeNavigation(plazaNavigation(treeNavigation(o,g,true,true,false,new Map(),0),o,true,true,true),o,true);
 const l=buildingsFor(o.village).find(a=>a.id==='cora');assert.equal(l.w*TILE,TAVERN_SIZE.w);assert.equal(l.h*TILE,TAVERN_SIZE.base);assert.equal((l.ex-l.x)*TILE+4,TAVERN_SIZE.door);assert.ok(canStand(n.village,l.ex+.5,l.ey+.5));assert.ok(route(n.village,START,{x:l.ex+.5,y:l.ey+.5}));
 assert.ok(drawTavern({fillRect(x,y,w,h){assert.ok(x>=l.x*TILE&&x+w<=(l.x+l.w)*TILE&&y>=l.y*TILE+TAVERN_SIZE.top&&y+h<=(l.y+l.h)*TILE);}},l,'spring'));
}
console.log(JSON.stringify({draws,seasons:4,raster:[224,192],lot:TAVERN_SIZE}));
