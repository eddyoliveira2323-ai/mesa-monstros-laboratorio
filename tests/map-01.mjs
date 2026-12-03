import assert from 'node:assert/strict';
import {T,TILE} from '../mapa/map-00/model.mjs';
import {buildRegions,camera,PORTALS,canStand} from '../mapa/map-00-2-1/regions.mjs';
import {drawNaturalGround,drawWater,seed,terrainColor,biome,RASTER_SCALE} from '../mapa/map-01/natural.mjs';
import {layersFor,drawDepth} from '../mapa/map-01/world-view.mjs';
let cells=0,frames=0,waterTiles=0,draws=0,deterministic=0,treeCount=0;const context=()=>{const stats={calls:0,hash:0};const c={stats,fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite));assert.ok(w>0&&h>0);assert.ok(/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(this.fillStyle));stats.calls++;stats.hash=(Math.imul(stats.hash,31)+Math.round(x*2)+Math.round(y*2)*7+Math.round(w*2)*13+Math.round(h*2)*17+parseInt(this.fillStyle.slice(1,7),16))|0;},save(){},restore(){},translate(){},scale(){},beginPath(){},ellipse(){},fill(){},moveTo(){},lineTo(){},closePath(){},drawImage(){}};return c;};
assert.equal(RASTER_SCALE,2);
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const maps=buildRegions({east,forest});
 for(const m of Object.values(maps)){const before=m.cells.slice(),a=context(),b=context();const n=drawNaturalGround(a,m);assert.equal(n,drawNaturalGround(b,m));assert.deepEqual(a.stats,b.stats);assert.deepEqual(m.cells,before);cells+=n;draws+=a.stats.calls;deterministic++;
 const layers=layersFor(m);treeCount+=layers.filter(x=>x.kind==='tree').length;
 for(const pos of [{x:84.5,y:30.5},{x:36.5,y:68.5},{x:87.5,y:143.5},{x:109.5,y:23.5},{x:123.5,y:80.5},...PORTALS.filter(p=>p.from===m.id)]){if(!canStand(m,pos.x,pos.y))continue;
 for(const [w,h] of [[390,550],[1366,650],[1920,900]])for(const zoom of [.75,2,2.5]){
 const v=camera(w,h,m,pos,zoom),c=context(),d=context(),e=context();
 const one=drawWater(c,m,v,w,h,0,true),two=drawWater(d,m,v,w,h,720,true),off=drawWater(e,m,v,w,h,720,false);
 assert.equal(one.count,two.count);assert.equal(one.phase,0);assert.equal(two.phase,4);assert.equal(off.phase,0);assert.deepEqual(c.stats,e.stats);
 assert.ok(one.count<=Math.ceil(w/(TILE*v.z)+2)*Math.ceil(h/(TILE*v.z)+2));assert.ok(drawDepth(context(),layers,pos,{},v,w,h)>0);frames++;waterTiles+=one.count;}
 }
 assert.deepEqual(m.cells,before);
 }}
assert.equal(cells,108000);assert.ok(waterTiles>0);assert.ok(treeCount>0);assert.equal(seed(4,5),seed(4,5));assert.equal(biome(4,40),'farm');assert.equal(biome(84,30),'forest');assert.equal(biome(85,130),'coast');assert.equal(terrainColor(44,75),terrainColor(44,75));console.log(JSON.stringify({cells,frames,waterTiles,draws,deterministic,treeCount}));
