import assert from 'node:assert/strict';
import {buildRegions,route,PORTALS,START,canStand,tile,walk} from '../mapa/map-01-5-1/regions.mjs';
import {T,POINTS} from '../mapa/map-01-5-1/model.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {plantRegions} from '../mapa/map-01-9f/distribution.mjs';
import {treeNavigation} from '../mapa/map-01-9e/trees-drawn.mjs';
import {OAK,FAIR,HEIGHT,BOUNDS,GATES,SAMPLES,SHRUBS,FLOWERS,inside,gate,wall,gardenCells,gardenBlocked,plazaLayers,plazaNavigation,elevation,drawGardenGround,drawPlazaObject} from '../mapa/map-02-3/garden.mjs';
import {TEST_POSITIONS} from '../mapa/map-02-2/occlusion.mjs';
let checks=0,draws=0;const check=(v,m)=>{assert.ok(v,m);checks++};
for(const options of [{},{east:true,forest:'restored'}]){
 const original=plantRegions(buildRegions(options)),g=groundRegions(original);
 for(const active of [false,true])for(const volumes of [false,true])for(const collision of [false,true]){
  const base=treeNavigation(original,g,active,volumes,collision,new Map(),0),m=plazaNavigation(base,original,true,true),v=m.village;
  for(const id of ['farm','forest','rural','beach'])check(m[id]===base[id]);
  for(const [x,y] of gardenBlocked()){check(tile(v,x,y)===T.building);check(!canStand(v,x+.5,y+.5));}
  for(const pos of [...Object.values(SAMPLES),...Object.values(TEST_POSITIONS)]){check(canStand(v,pos.x,pos.y),JSON.stringify(pos));check(route(v,START,pos),JSON.stringify(pos));}
  for(const p of PORTALS.filter(p=>p.from==='village'))check(route(v,START,p),p.id);
  for(const id of ['cora','aldren','elysia','helena','nilo','westbridge'])check(route(v,START,POINTS.find(p=>p.id===id)),id);
  for(let y=FAIR.y;y<FAIR.y+FAIR.h;y++)for(let x=FAIR.x;x<FAIR.x+FAIR.w;x++)check(canStand(v,x+.5,y+.5),'fair '+x+','+y);
  // Navigate each staircase continuously in both directions, checking the visual elevation.
  for(const [start,end,dy] of [[SAMPLES.north,SAMPLES.upper,.1],[SAMPLES.lower,SAMPLES.south,-.1]]){
   let pos={...start},prev=0;for(let i=0;i<20;i++){pos=walk(m,pos,0,dy,false);const h=elevation(pos);check(h+1e-7>=prev);check(h>=0&&h<=HEIGHT);prev=h;}check(Math.abs(pos.y-end.y)<.001);check(prev===HEIGHT);
   for(let i=0;i<20;i++)pos=walk(m,pos,0,-dy,false);check(Math.abs(pos.y-start.y)<.001);check(elevation(pos)===0);
  }
  // East/west retaining walls cannot be crossed by walking.
  for(const [x,dx] of [[81.5,.1],[93.5,-.1]]){let pos={region:'village',x,y:73.5};for(let i=0;i<15;i++)pos=walk(m,pos,dx,0,false);check(elevation(pos)===0);check(!inside(Math.floor(pos.x),Math.floor(pos.y)));}
  const off=plazaNavigation(base,original,true,false);for(const [x,y] of gardenBlocked())if(tile(off.village,x,y)!==T.building)check(tile(v,x,y)===T.building);
 }
}
check(elevation(SAMPLES.upper,false)===0);check(elevation({...SAMPLES.upper,region:'farm'})===0);check(plazaLayers().length===10);check(plazaLayers(false).length===6);check(plazaLayers().every(a=>!a.id.startsWith('tree-')));
const c={fillStyle:'',save(){},restore(){},translate(){},fillRect(x,y,w,h){check([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);draws++;}};
for(const season of ['spring','summer','autumn','winter']){check(drawGardenGround(c,season)===gardenCells().length);for(const a of SHRUBS)check(drawPlazaObject(c,a,season,undefined,true));}
console.log(JSON.stringify({checks,draws,platformCells:gardenCells().length,blocked:gardenBlocked().length,stairs:GATES.length,shrubs:SHRUBS.length,flowerPatches:FLOWERS.length}));
