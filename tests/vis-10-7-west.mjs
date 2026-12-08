import test from 'node:test';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const load=(p)=>import(pathToFileURL(resolve(process.argv[2]??'.',p)));
const {withWestRoads,ROAD_PORTALS,CROSSING,POND_VIEW}=await load('mapa/oeste-rp0/tracado.mjs');
const {buildRegions,tile,route,canStand}=await load('mapa/map-01-5-1/regions.mjs');
const {T}=await load('mapa/map-01-5-1/model.mjs');
const {prepareTown,buildingsFor,PORTALS,walk}=await load('mapa/vis-09-2e-1/urban.mjs');
const modes=[{forest:'improvised',east:false},{forest:'restored',east:true}];
for(const mode of modes)test('traçado acessível e reversível '+JSON.stringify(mode),()=>{
 const base=prepareTown(buildRegions(mode));
 const before=Object.fromEntries(Object.entries(base).map(([id,m])=>[id,m.cells.slice()]));
 const west=withWestRoads(base),all=[...PORTALS,...ROAD_PORTALS];
 assert.deepEqual(buildingsFor(west.farm).map(x=>x.id),['farm']);
 assert.deepEqual(buildingsFor(west.rural).map(x=>x.id),['bento','marta']);
 assert(canStand(west.farm,POND_VIEW.x,POND_VIEW.y));
 assert.equal(tile(west.farm,30,62),T.river);
 assert.equal(tile(west.village,CROSSING.x,CROSSING.y),T.path);
 for(const p of all){
  const start={region:p.from,x:p.x-p.dx,y:p.y-p.dy};
  assert(canStand(west[p.from],start.x,start.y),p.id);
  assert(canStand(west[p.to],p.tx,p.ty),p.id);
  assert.equal(walk(west,start,p.dx*.9,p.dy*.9,true,all).transition,p.id);
  if(ROAD_PORTALS.includes(p))assert.equal(walk(base,start,p.dx*.9,p.dy*.9).transition,null,p.id);
 }
 for(const [id,m] of Object.entries(west)){
  const points=[...all.filter(p=>p.from===id),...buildingsFor(m).filter(b=>['farm','bento','marta','kael','mine'].includes(b.id)).map(b=>({x:b.ex+.5,y:b.ey+.5}))];
  for(const a of points)for(const b of points)assert(route(m,a,b),id);
  assert.deepEqual(base[id].cells,before[id]);
  for(let i=0;i<m.cells.length;i++)if(base[id].cells[i]!==m.cells[i]){
   assert([T.grass,T.path,T.sand,T.reserve].includes(base[id].cells[i]));
   assert.equal(m.cells[i],T.path);
  }
 }
});
