import assert from 'node:assert/strict';
import {T} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,canStand,route,tile} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,buildingsFor} from '../mapa/map-03-1d-1/urban.mjs';
import {fit,SCALES,footprintCells,smithyNavigation,correctChimney} from '../mapa/hyb-02-4a/new-smithy.mjs';
const o=prepareTown(buildRegions()),lot=buildingsFor(o.village).find(a=>a.id==='toren');
for(const p of SCALES){
 const f=fit(lot,p),b=footprintCells(lot,p),n=smithyNavigation(o,o,lot,p,true);
 assert.ok(b.length>0&&b.length<110);assert.equal(tile(n.village,104,85),T.grass);
 for(const {x,y} of b)assert.ok(!canStand(n.village,x+.5,y+.5));
 assert.ok(canStand(n.village,109.5,96.5));assert.ok(canStand(n.village,109.5,86.5));
 assert.ok(route(n.village,{x:109.5,y:86.5},{x:109.5,y:96.5}));
 assert.equal(tile(n.village,117,85),T.building);assert.equal(tile(n.village,94,96),T.building);
 assert.equal(tile(o.village,104,85),T.building);
 console.log(JSON.stringify({scale:p,blocked:b.length,old:110,oldRearReleased:true}));
}
assert.equal(smithyNavigation(o,o,lot,145,false),o);
const a=new Uint8ClampedArray(176*105*4);for(let y=0;y<105;y++)for(let x=0;x<176;x++)a.set([x,y,120,255],(y*176+x)*4);
const b=correctChimney(a,176,105);assert.equal(b[(24*176+108)*4+3],255);assert.equal(b[(0*176+105)*4+3],0);for(let y=45;y<105;y++)for(let x=0;x<176;x++){const k=(y*176+x)*4;assert.deepEqual(b.slice(k,k+4),a.slice(k,k+4));}
console.log('roof hip restored, facade preserved, real footprint and access checked');
