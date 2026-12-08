import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
const load=p=>import(pathToFileURL(resolve(process.argv[2]??'.',p)));
const {advanceStride,manualCamera}=await load('mapa/oeste-rp0/controles.mjs');
const {withWestRoads,openYards,ROAD_PORTALS}=await load('mapa/oeste-rp0/tracado.mjs');
const {buildRegions,route}=await load('mapa/map-01-5-1/regions.mjs');
const {prepareTown}=await load('mapa/vis-09-2e-1/urban.mjs');
const {plantRegions}=await load('mapa/vis-09-2e-1/vegetation.mjs');
const {T}=await load('mapa/map-01-5-1/model.mjs');
test('manual zoom remains exact at edges of every region',()=>{
 for(const m of Object.values(buildRegions()))for(const [w,h] of [[1363,722],[320,420],[740,255]])for(const zoom of [.75,1,1.5,2,2.5]){
  for(const p of [{x:m.x+.5,y:m.y+.5},{x:m.x+m.w-.5,y:m.y+m.h-.5}]){
   const c=manualCamera(w,h,m,p,zoom);assert.equal(c.z,2.5*zoom);
   const x=c.x+p.x*8*c.z,y=c.y+p.y*8*c.z;assert(x>0&&x<w&&y>0&&y<h);
  }
 }
});
test('walking shows all four frames over distance, never on a blocked move or transition',()=>{
 let state={region:'farm',x:4,y:5},carry=0;const seen=new Set();
 for(let i=0;i<35;i++){const next={...state,x:state.x+.08};const g=advanceStride(carry,state,next);assert.equal(g.direction,'right');seen.add(g.frame);carry=g.carry;state=next;}
 assert.equal(seen.size,4);assert.equal(advanceStride(carry,state,state).moving,false);
 assert.equal(advanceStride(carry,state,{...state,region:'forest',x:100}).carry,0);
 assert.equal(advanceStride(0,state,{...state,y:state.y-.15}).direction,'up');
});
test('all three properties gain room without losing buildings or water',()=>{
 const old=plantRegions(withWestRoads(prepareTown(buildRegions()))),next=openYards(old);
 for(const [id,min] of [['farm',320],['rural',220]]){
  let freed=0;const a=old[id].cells,b=next[id].cells;
  for(let i=0;i<a.length;i++)if(a[i]!==b[i]){
   assert([T.tree,T.field,T.reserve].includes(a[i]));assert.equal(b[i],T.grass);freed++;
  }
  assert(freed>=min);
 }
 for(const [x,y] of [[18.5,120.5],[38.5,122.5],[36.5,102.5]])assert(route(next.rural,{x:48.5,y:118.5},{x,y}));
});
test('the coast route is walkable and no longer jumps directly from Marta to the beach',()=>{
 const r=withWestRoads(prepareTown(buildRegions()));
 const p=ROAD_PORTALS.find(x=>x.id==='marta-coast');assert.equal(p.to,'village');
 assert(Math.abs(p.tx-p.x)<=2&&p.ty===p.y);
 const path=route(r.village,{x:p.tx,y:p.ty},{x:87.5,y:126.5});assert(path?.length>30);
});
