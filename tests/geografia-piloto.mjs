import test from 'node:test';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const load=p=>import(pathToFileURL(resolve(process.argv[2]??'.',p)));
const {createTerrain,position,route,tile,LOTS}=await load('mapa/geografia-rp0/modelo.mjs');
const {PILOT_POINTS,pilotPoint,buildFarmPilot,paintFall}=await load('mapa/geografia-rp0/piloto.mjs');
const {T}=await load('mapa/map-01-5-1/model.mjs');
const map=createTerrain();
test('porta, margem e cruzamento mantêm caminhos de ida e volta',()=>{
 const points=[...PILOT_POINTS.map(x=>pilotPoint(map,x.id)),position('oeste')];
 for(const a of points)for(const b of points){assert(a&&b);assert(route(map,a,b));}
 assert.deepEqual(LOTS.filter(l=>l.zone==='jogador').map(x=>x.id),['casa']);
});
test('a pintura do piloto não muda colisões nem geografia',()=>{
 const before=map.cells.slice();
 let drawn=0;const ctx={save(){},restore(){},beginPath(){},rect(){},clip(){},translate(){},scale(){},fillRect(){drawn++;}};
 buildFarmPilot(ctx,map);
 assert(drawn>1000);
 assert.deepEqual(map.cells,before);
});
test('a queda está conectada ao rio e ao lago e varia com o tempo',()=>{
 assert([60,61,62,63,64,65].some(x=>[43,44,45,46].every(y=>tile(map,x,y)===T.river)));
 const capture=ms=>{const out=[];paintFall({fillRect(...a){out.push(a);}},map,ms);return out;};
 assert(capture(0).length>0);
 assert.notDeepEqual(capture(0),capture(145));
});
