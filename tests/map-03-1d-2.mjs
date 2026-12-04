import {prepareTown as oldTown,buildingsFor as oldBuildings} from '../mapa/map-02-10/urban.mjs';
import assert from 'node:assert/strict';
import {paintTavern,drawTavern,TAVERN_SIZE,RASTER} from '../mapa/map-03-1d-2/tavern.mjs';
import {paintTavern as old} from '../mapa/map-03-1d-1/tavern.mjs';
import {T,TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,canStand,route,START,tile} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,buildingsFor} from '../mapa/map-03-1d-1/urban.mjs';
import {plantRegions} from '../mapa/map-01-9f/distribution.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {treeNavigation} from '../mapa/map-01-9e/trees-drawn.mjs';
import {plazaNavigation} from '../mapa/map-02-10-1/decor.mjs';
import {landscapeNavigation} from '../mapa/map-03-1d-1/landscape.mjs';
const seasons=['spring','summer','autumn','winter'];let draws=0;
function capture(fn,s){const out=[];fn({fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);assert.ok(x>=0&&y>=TAVERN_SIZE.top&&x+w<=TAVERN_SIZE.w&&y+h<=TAVERN_SIZE.base,JSON.stringify({s,x,y,w,h}));out.push([this.fillStyle,x,y,w,h]);draws++;}},s);return out;}
const images=seasons.map(s=>{const a=capture(paintTavern,s);assert.deepEqual(a,capture(paintTavern,s));assert.notDeepEqual(a,capture(old,s));assert.ok(a.length>10000);return a;});assert.notDeepEqual(images[0],images[3]);assert.equal(RASTER,2);
for(const opts of [{},{east:true,forest:'restored'}]){
 const o=plantRegions(prepareTown(buildRegions(opts))),g=groundRegions(o),n=landscapeNavigation(plazaNavigation(treeNavigation(o,g,true,true,false,new Map(),0),o,true,true,true),o,true);
 const before=oldTown(buildRegions(opts)).village,after=prepareTown(buildRegions(opts)).village;const l=buildingsFor(o.village).find(a=>a.id==='cora');assert.equal(l.x,56);assert.equal(l.w,16);assert.deepEqual(buildingsFor(after).filter(a=>a.id!=='cora'),oldBuildings(before).filter(a=>a.id!=='cora'));for(let y=63;y<73;y++)for(let x=56;x<58;x++){assert.ok([T.grass,T.tree].includes(tile(before,x,y)), 'extension conflicts '+x+','+y);assert.equal(tile(after,x,y),T.building);}for(let y=before.y;y<before.y+before.h;y++)for(let x=before.x;x<before.x+before.w;x++){if(x>=56&&x<58&&y>=63&&y<73)continue;assert.equal(tile(after,x,y),tile(before,x,y), 'unexpected changed cell '+x+','+y);}for(const p of buildingsFor(o.village))assert.ok(route(n.village,START,{x:p.ex+.5,y:p.ey+.5}),p.id);assert.equal(l.w*TILE,TAVERN_SIZE.w);assert.equal(l.h*TILE,TAVERN_SIZE.base);assert.equal((l.ex-l.x)*TILE+4,TAVERN_SIZE.door);assert.ok(canStand(n.village,l.ex+.5,l.ey+.5));assert.ok(route(n.village,START,{x:l.ex+.5,y:l.ey+.5}));
 assert.ok(drawTavern({fillRect(x,y,w,h){assert.ok(x>=l.x*TILE&&x+w<=(l.x+l.w)*TILE&&y>=l.y*TILE+TAVERN_SIZE.top&&y+h<=(l.y+l.h)*TILE);}},l,'spring'));
}
console.log(JSON.stringify({draws,seasons:4,raster:[256,192],lot:TAVERN_SIZE}));
