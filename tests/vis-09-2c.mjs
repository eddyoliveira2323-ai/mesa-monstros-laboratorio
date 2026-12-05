import assert from 'node:assert/strict';
import {roofGeometry,paintRoof,paintFlashing,MATERIALS} from '../mapa/vis-09-2c/roofs.mjs';
import {ROOFS,SPEC,paintSmithy,smithyNavigation} from '../mapa/vis-09-2c/smithy.mjs';
import {smithyNavigation as oldNav} from '../mapa/vis-09-2b/smithy.mjs';
import {buildRegions} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown} from '../mapa/hyb-02-4b/urban.mjs';
const recording=()=>{const draws=[];return {draws,c:{fillStyle:'',fillRect(x,y,w,h){draws.push({x,y,w,h,col:this.fillStyle});}}};};
const {main,wood,workshop}=ROOFS;
for(const type of ['gable','hip','shed'])for(const material of Object.keys(MATERIALS))for(const season of ['spring','summer','autumn','winter']){
 const spec={...main,type,material},g=roofGeometry(spec),a=recording(),b=recording();
 paintRoof(a.c,spec,season);paintRoof(b.c,spec,season);assert.deepEqual(a.draws,b.draws);
 assert.ok(a.draws.length>100);assert.equal(g.L,14);assert.equal(g.R,59);assert.equal(g.F,37);
 const seen=new Set();for(const d of a.draws){assert.ok(d.x>=g.L&&d.x+d.w<=g.R&&d.y>=g.top&&d.y+d.h<=g.F+3);if(d.w===.5&&d.h===.5){const key=d.x+':'+d.y;assert.ok(!seen.has(key),'duplicate roof pixel');seen.add(key);}}
}
assert.equal(roofGeometry(main).top,-7);assert.equal(roofGeometry(wood).top,40);assert.equal(roofGeometry(workshop).top,14);
assert.equal(roofGeometry(main).faces.length,3);assert.equal(roofGeometry({...main,type:'gable'}).faces.length,1);assert.equal(roofGeometry(wood).faces.length,1);
const a=recording();paintFlashing(a.c,roofGeometry(workshop),{x:76,y:18,width:14,height:5});assert.ok(a.draws.length>0);assert.ok(a.draws.every(d=>d.x>=69&&d.x+d.w<=83));
assert.throws(()=>roofGeometry({...main,type:'unknown'}));assert.throws(()=>roofGeometry({...main,width:0}));
for(const mode of ['d','e'])for(const season of ['spring','summer','autumn','winter']){
 const a=recording();paintSmithy(a.c,season,mode);assert.ok(a.draws.length>1000);
 for(const d of a.draws){assert.ok(d.x>=0&&d.x+d.w<=88.001&&d.y>=-18&&d.y+d.h<=80.001,JSON.stringify(d));}
}
assert.equal(SPEC.doorX,44);assert.equal(SPEC.hearthX,76);
const map=prepareTown(buildRegions());for(const mode of ['d','e'])assert.deepEqual(smithyNavigation(map,map,mode).village.cells,oldNav(map,map,'c').village.cells);
console.log('VIS-09.2C: geometry, 36 material/season/model combinations, deterministic pixels, bounds, flashing and navigation.');
