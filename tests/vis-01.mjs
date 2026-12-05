import assert from 'node:assert/strict';
import {paintRuralSquare,paintRuralBed,BED} from '../mapa/vis-01/plaza.mjs';
import {T,TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,tile,canStand,route,START} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,buildingsFor} from '../mapa/map-03-1d-1/urban.mjs';
import {plantRegions} from '../mapa/map-03-3/vegetation.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {treeNavigation} from '../mapa/map-01-9e/trees-drawn.mjs';
import {plazaNavigation,FAIR,OAK,elevation} from '../mapa/map-02-10-1/decor.mjs';
import {landscapeNavigation} from '../mapa/map-03-1d-1/landscape.mjs';
const o=plantRegions(prepareTown(buildRegions())),g=groundRegions(o);
const original=o.village.cells.slice(),ground=g.village.cells.slice();
function snap(fn){const ops=[];const n=fn({fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);assert.ok(x>=73*TILE&&x+w<=103*TILE&&y>=68*TILE&&y+h<=93*TILE);ops.push([this.fillStyle,x,y,w,h]);}});return {n,ops};}
for(const s of ['spring','summer','autumn','winter']){
 const a=snap(c=>paintRuralSquare(c,g.village,s)),b=snap(c=>paintRuralBed(c,s));
 assert.ok(a.n>10000&&b.n>1000);assert.deepEqual(a,snap(c=>paintRuralSquare(c,g.village,s)));assert.deepEqual(b,snap(c=>paintRuralBed(c,s)));
}
assert.notDeepEqual(snap(c=>paintRuralBed(c,'spring')),snap(c=>paintRuralBed(c,'winter')));
assert.equal(BED.x,OAK.x);assert.equal(FAIR.w*FAIR.h,91);
assert.deepEqual(o.village.cells,original);assert.deepEqual(g.village.cells,ground);
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const a=plantRegions(prepareTown(buildRegions({east,forest}))),b=groundRegions(a);
 const n=landscapeNavigation(plazaNavigation(treeNavigation(a,b,true,true,false,new Map(),0),a,true,false,true),a,true);
 for(const l of buildingsFor(a.village)){assert.ok(canStand(n.village,l.ex+.5,l.ey+.5));assert.ok(route(n.village,START,{x:l.ex+.5,y:l.ey+.5}),l.id);}
 for(let y=FAIR.y;y<FAIR.y+FAIR.h;y++)for(let x=FAIR.x;x<FAIR.x+FAIR.w;x++)assert.ok(canStand(n.village,x+.5,y+.5),'fair '+x+','+y);
 assert.equal(elevation({region:'village',x:87.5,y:71.5},false),0);
}
console.log('VIS-01: four seasons, unchanged ground, 13 entrances and 91 event cells verified');
