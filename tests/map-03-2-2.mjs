import {paintTavern,TAVERN_SIZE} from '../mapa/map-03-2-2/tavern.mjs';
import {paintTavern as oldTavern} from '../mapa/map-03-1d-2/tavern.mjs';
import {paintMarket as priorPaint,drawMarket as priorDraw} from '../mapa/map-03-2-1/market.mjs';
import {prepareTown as oldTown,buildingsFor as oldBuildings} from '../mapa/map-02-10/urban.mjs';
import assert from 'node:assert/strict';
import {paintMarket,drawMarket,MARKET_SIZE,RASTER} from '../mapa/map-03-2-2/market.mjs';
import {T,TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,canStand,route,START,tile} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,buildingsFor} from '../mapa/map-03-1d-1/urban.mjs';
import {plantRegions} from '../mapa/map-01-9f/distribution.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {treeNavigation} from '../mapa/map-01-9e/trees-drawn.mjs';
import {plazaNavigation} from '../mapa/map-02-10-1/decor.mjs';
import {landscapeNavigation} from '../mapa/map-03-1d-1/landscape.mjs';
const seasons=['spring','summer','autumn','winter'];let draws=0;
function capture(fn,s){const out=[];fn({fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);assert.ok(x>=0&&y>=MARKET_SIZE.top&&x+w<=MARKET_SIZE.w&&y+h<=MARKET_SIZE.base,JSON.stringify({s,x,y,w,h}));out.push([this.fillStyle,x,y,w,h]);draws++;}},s);return out;}
const images=seasons.map(s=>{const a=capture(paintMarket,s);assert.deepEqual(a,capture(paintMarket,s));assert.ok(a.length>8000);assert.notDeepEqual(a,capture(priorPaint,s));return a;});assert.notDeepEqual(images[0],images[3]);assert.equal(RASTER,2);
for(const opts of [{},{east:true,forest:'restored'}]){
 const o=plantRegions(prepareTown(buildRegions(opts))),g=groundRegions(o),n=landscapeNavigation(plazaNavigation(treeNavigation(o,g,true,true,false,new Map(),0),o,true,true,true),o,true);
 const l=buildingsFor(o.village).find(a=>a.id==='nilo');assert.equal(l.w*TILE,MARKET_SIZE.w);assert.equal(l.h*TILE,MARKET_SIZE.base);assert.equal((l.ex-l.x)*TILE+4,MARKET_SIZE.door);assert.ok(canStand(n.village,l.ex+.5,l.ey+.5));
 for(const p of buildingsFor(o.village))assert.ok(route(n.village,START,{x:p.ex+.5,y:p.ey+.5}),p.id);
 const snapshot=(fn,mode)=>{const a=[];fn({fillStyle:'',fillRect(x,y,w,h){a.push([this.fillStyle,x,y,w,h]);}},l,'spring',mode);return a;};assert.deepEqual(snapshot(drawMarket,'roof-prior'),snapshot(priorDraw));
 assert.ok(drawMarket({fillRect(x,y,w,h){assert.ok(x>=l.x*TILE&&x+w<=(l.x+l.w)*TILE&&y>=l.y*TILE+MARKET_SIZE.top&&y+h<=(l.y+l.h)*TILE);}},l,'spring'));
}
console.log(JSON.stringify({draws,seasons:4,raster:[208,176],lot:MARKET_SIZE}));

for(const season of seasons){const cap=(fn)=>{const rows=[];fn({fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&x>=0&&x+w<=TAVERN_SIZE.w&&y>=TAVERN_SIZE.top&&y+h<=TAVERN_SIZE.base&&w>0&&h>0);rows.push([this.fillStyle,x,y,w,h]);}},season);return rows;};const a=cap(paintTavern);assert.deepEqual(a,cap(paintTavern));assert.notDeepEqual(a,cap(oldTavern));}
