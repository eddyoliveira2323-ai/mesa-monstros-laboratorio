import assert from 'node:assert/strict';
import {buildRegions,route,PORTALS,START,canStand,tile} from '../mapa/map-01-5-1/regions.mjs';
import {T,POINTS} from '../mapa/map-01-5-1/model.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {plantRegions} from '../mapa/map-01-9f/distribution.mjs';
import {treeNavigation} from '../mapa/map-01-9e/trees-drawn.mjs';
import {OAK,FURNITURE,FAIR,footprint,plazaLayers,plazaNavigation,paintHistoricOak,drawPlazaGround,drawPlazaObject,reshapeGround,plazaShape} from '../mapa/map-02-2/plaza.mjs';
import {createOcclusion,targetsFor,actorRect,maskOverlap,TEST_POSITIONS,PARTS} from '../mapa/map-02-2/occlusion.mjs';
let checks=0;
const dummy=new Uint8ClampedArray(152*150*4);dummy.fill(255);
const masks=Object.fromEntries(PARTS.map(k=>[k,dummy]));
assert.ok(Object.values(targetsFor(TEST_POSITIONS.crown,masks)).every(a=>a<1));
assert.ok(Object.values(targetsFor(TEST_POSITIONS.front,masks)).every(a=>a===1));
assert.ok(Object.values(targetsFor(TEST_POSITIONS.crown,masks,false)).every(a=>a===1));
assert.ok(Object.values(targetsFor({...TEST_POSITIONS.crown,region:'farm'},masks)).every(a=>a===1));
assert.equal(maskOverlap(new Uint8ClampedArray(dummy.length),actorRect(TEST_POSITIONS.crown)),false);
const oc=createOcclusion(),t=targetsFor(TEST_POSITIONS.crown,masks);oc.update(t,0);const mid=oc.update(t,50);assert.ok(mid.wood>t.wood&&mid.wood<1);oc.update(t,100);assert.equal(oc.update(t,150).wood,t.wood);assert.equal(oc.update({wood:1,back:1,front:1},151,true).wood,1);checks+=8;
for(const options of [{},{east:true,forest:'restored'}]){
 const original=plantRegions(buildRegions(options)),g=groundRegions(original);
 for(const active of [false,true])for(const volumes of [false,true])for(const collision of [false,true]){
 const base=treeNavigation(original,g,active,volumes,collision,new Map(),0),n=plazaNavigation(base,original,true),m=n.village;
 for(const pos of Object.values(TEST_POSITIONS)){assert.ok(canStand(m,pos.x,pos.y),'sample '+pos.x+','+pos.y);assert.ok(route(m,START,pos));checks+=2;}
 assert.equal(plazaNavigation(base,original,false),base);assert.ok(canStand(m,START.x,START.y));checks+=2;
 for(const [x,y] of footprint()){assert.equal(tile(m,x,y),T.building);assert.equal(canStand(m,x+.5,y+.5),false);checks+=2;}
 for(const p of PORTALS.filter(p=>p.from==='village')){assert.ok(route(m,START,p));checks++;}
 for(const id of ['cora','aldren','elysia','helena','nilo','westbridge']){const p=POINTS.find(p=>p.id===id);assert.ok(route(m,START,p),id);checks++;}
 for(let y=FAIR.y;y<FAIR.y+FAIR.h;y++)for(let x=FAIR.x;x<FAIR.x+FAIR.w;x++){assert.ok(canStand(m,x+.5,y+.5),'fair '+x+','+y);checks++;}
 for(const id of ['farm','forest','rural','beach'])assert.equal(n[id],base[id]);
 }
}
assert.equal(plazaLayers().length,6);assert.ok(plazaLayers().every(a=>a.kind==='plaza'&&!a.id.startsWith('tree-')));checks+=2;
let draws=0,ops=[];const c={fillStyle:'',save(){},restore(){},translate(){},fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);draws++;ops.push([this.fillStyle,x,y,w,h]);}};
const original=plantRegions(buildRegions()),baseGround=groundRegions(original),shaped=reshapeGround(baseGround,original);assert.equal(reshapeGround(baseGround,original,false),baseGround);assert.deepEqual(shaped.village.cells,reshapeGround(baseGround,original).village.cells);assert.ok(plazaShape(87.5,77.5));checks+=3;const ground=shaped.village;
for(const s of ['spring','summer','autumn','winter']){ops=[];paintHistoricOak(c,s);assert.ok(ops.length>500);const min=Math.min(...ops.map(x=>x[2]));assert.ok(min< -85);const a=JSON.stringify(ops);ops=[];paintHistoricOak(c,s);assert.equal(JSON.stringify(ops),a);checks+=3;for(const item of FURNITURE)assert.ok(drawPlazaObject(c,item,s));for(const style of ['earth','stone'])assert.ok(drawPlazaGround(c,ground,s,style)>100);}
console.log(JSON.stringify({checks,draws,objects:plazaLayers().length,blockedCells:footprint().length}));
