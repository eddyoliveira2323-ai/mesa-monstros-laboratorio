import assert from 'node:assert/strict';
import {T,W,H,POINTS} from '../mapa/map-00/model.mjs';
import {buildRegions,regionAt,tile,canStand,route,PORTALS,START,FARM_START,walk,camera} from '../mapa/map-00-2-1/regions.mjs';
import {groundTile,groundRegions,navigationRegions,restoreSafe,visibleLayers} from '../mapa/map-01-1/inspection.mjs';
import {drawNaturalGround,drawWater} from '../mapa/map-01-1/natural.mjs';
let cells=0,hidden=0,passes=0,relocations=0,draws=0,portals=0,views=0;
const mock=()=>({fillStyle:'',calls:0,fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);this.calls++;},save(){},restore(){},translate(){},scale(){}});
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const original=buildRegions({east,forest}),ground=groundRegions(original);
 for(const m of Object.values(original)){
  const g=ground[m.id],before=m.cells.slice(),hiddenCells=[];
  assert.notEqual(m.cells,g.cells);
  for(let y=m.y;y<m.y+m.h;y++)for(let x=m.x;x<m.x+m.w;x++)if(m.owns(x,y)){
   const t=tile(m,x,y),v=tile(g,x,y);assert.equal(v,groundTile(t,x,y));if(t===T.tree||t===T.building){assert.ok(v===T.grass||v===T.plaza);hidden++;if(canStand(g,x+.5,y+.5)&&!canStand(m,x+.5,y+.5))hiddenCells.push({region:m.id,x:x+.5,y:y+.5});}else assert.equal(v,t);cells++;
  }
  for(const pos of hiddenCells.filter((p,i)=>i%Math.max(1,Math.floor(hiddenCells.length/10))===0)){
   const safe=restoreSafe(original,pos);assert.equal(safe.region,m.id);assert.ok(canStand(m,safe.x,safe.y));assert.ok(route(m,safe,m.id==='farm'?FARM_START:m.id==='forest'?PORTALS[3]:START));relocations++;
  }
  for(const low of [false,true])for(const collision of [false,true]){const c=mock(),n=drawNaturalGround(c,g,collision,low,m);assert.ok(n>0&&c.calls>=n);draws+=c.calls;passes++;}
  assert.deepEqual(m.cells,before);
 }
 for(const p of PORTALS)for(const maps of [original,ground]){
  const pos={region:p.from,x:p.x,y:p.y},q=walk(maps,pos,p.dx*.35,p.dy*.35);assert.equal(q.region,p.to);assert.ok(canStand(maps[q.region],q.x,q.y));portals++;
  for(const [w,h] of [[320,350],[1366,650],[1920,850]])for(const z of [.75,1,1.5,2,2.5]){const v=camera(w,h,maps[p.from],pos,z);assert.ok(v.z>=2.5*z-1e-8);const c=mock();drawWater(c,maps[p.from],v,w,h,720,true);views++;}
 }
 assert.equal(navigationRegions(original,ground,false,false),ground);assert.equal(navigationRegions(original,ground,true,false),original);assert.equal(navigationRegions(original,ground,false,true),original);
 assert.deepEqual(visibleLayers([{id:'oak'}],false),[]);assert.deepEqual(visibleLayers([{id:'oak'}],true),[{id:'oak'}]);
}
assert.equal(cells,108000);assert.ok(hidden>0&&relocations>0);console.log(JSON.stringify({cells,hidden,passes,relocations,draws,portals,views}));
