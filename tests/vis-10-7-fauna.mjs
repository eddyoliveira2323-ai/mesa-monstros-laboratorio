import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const root=resolve(process.argv[2]??'.');
const load=(path)=>import(pathToFileURL(resolve(root,path)));
const {fauna,placeFauna,paintFauna}=await load('mapa/arte-rp0/fauna.mjs');
const {buildRegions,canStand,route,tile}=await load('mapa/map-01-5-1/regions.mjs');
const {TILE,T}=await load('mapa/map-01-5-1/model.mjs');
const {prepareTown}=await load('mapa/vis-09-2e-1/urban.mjs');
const {villageFauna}=await load('personagens/v1.0/data/animals/village-fauna.mjs');
test('exactly five gallery subjects and no combat or spawn contract',()=>{
 assert.deepEqual(fauna.map(a=>a.key),villageFauna.map(a=>a.id));
 assert.equal(fauna[0].region,'rural');
 assert(fauna.slice(1).every(a=>a.region==='forest'));
});
for(const mapOptions of [{},{forest:'improvised',east:false},{forest:'restored',east:true}])test('visual-only reachable placement '+JSON.stringify(mapOptions),()=>{
 const regions=prepareTown(buildRegions(mapOptions));
 for(const map of Object.values(regions)){
  const before=map.cells.slice();
  const placements=placeFauna(map);
  assert.equal(placements.length,map.id==='forest'?4:map.id==='rural'?1:0);
  for(const a of placements){
   const px=a.x/TILE,py=a.y/TILE;
   assert([T.grass,T.path].includes(tile(map,px,py)));
   assert(canStand(map,px,py)&&canStand(map,a.visit.x,a.visit.y));
   assert(route(map,a.visit,{x:px,y:py})?.length<=4);
  }
  assert.deepEqual(map.cells,before);
 }
});
test('all masks paint native pixels in bounded reusable frames',()=>{
 let fills=0,draws=0,allocation=0;
 const ctx={save(){},restore(){},beginPath(){},ellipse(){},fill(){},fillRect(){fills++},drawImage(){draws++},globalAlpha:1};
 globalThis.document={createElement(){allocation++;return {getContext(){return ctx}}}};
 try{
  const r=prepareTown(buildRegions());
  for(const a of [...placeFauna(r.rural),...placeFauna(r.forest)]){
   paintFauna(ctx,a,0);paintFauna(ctx,a,720);paintFauna(ctx,a,1440);
  }
  assert.equal(allocation,10);assert.equal(draws,15);assert(fills>500);
 }finally{delete globalThis.document;}
});
test('VIS-10.7 selects the versioned module and starts with fauna off',async()=>{
 const html=await readFile(resolve(root,'mapa/vis-10-7.html'),'utf8');
 assert.match(html,/vis-10-6\/lab\.mjs\?v=10/);
 assert.match(html,/<input id="rp0Fauna" type="checkbox">/);
});
