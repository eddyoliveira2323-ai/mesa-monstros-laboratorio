import assert from 'node:assert/strict';
import {SPEC,paintSmithy,smithyNavigation} from '../mapa/vis-09-2b/smithy.mjs';
import {T,TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,tile,route,START} from '../mapa/map-01-5-1/regions.mjs';
import {BUILDINGS,prepareTown} from '../mapa/hyb-02-4b/urban.mjs';
const lot=BUILDINGS.find(a=>a.id==='toren');
assert.equal(lot.w*TILE,SPEC.width);assert.equal(lot.h*TILE,SPEC.depth);assert.equal((lot.ex-lot.x+.5)*TILE,SPEC.doorX);
for(const season of ['spring','summer','autumn','winter']){
const draws=[];paintSmithy({fillStyle:'',fillRect(x,y,w,h){draws.push({x,y,w,h});}},season);
assert.ok(draws.length>1000);
for(const d of draws){assert.ok(d.w>0&&d.h>0);assert.ok(d.x>=0&&d.x+d.w<=88.001,JSON.stringify(d));assert.ok(d.y>=-18&&d.y+d.h<=80.001,JSON.stringify(d));}
}
const old=prepareTown(buildRegions()),n=smithyNavigation(old,old,'c'),m=n.village;
let changed=0;for(let y=m.y;y<m.y+m.h;y++)for(let x=m.x;x<m.x+m.w;x++)if(m.owns(x,y)&&tile(m,x,y)!==tile(old.village,x,y)){changed++;assert.ok(x>=lot.x&&x<lot.x+2&&y>=lot.y&&y<lot.y+5);assert.equal(tile(m,x,y),T.grass);}
assert.equal(changed,10);assert.ok(route(m,START,{x:lot.ex+.5,y:lot.ey+.5}));assert.equal(smithyNavigation(old,old,'a'),old);
console.log('VIS-09.2B: four seasons, envelope, door, 10 released rear cells and route.');
