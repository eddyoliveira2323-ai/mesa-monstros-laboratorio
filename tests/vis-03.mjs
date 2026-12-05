import assert from 'node:assert/strict';
import {ruralLayers,ruralNavigation,paintRuralFurniture,ruralLandscape,ruralLandscapeNav,drawRuralLandscapeGround} from '../mapa/vis-03/furniture.mjs';
import {T,TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,tile,canStand,route,START} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,buildingsFor} from '../mapa/map-03-1d-1/urban.mjs';
import {plantRegions} from '../mapa/map-03-3/vegetation.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {treeNavigation} from '../mapa/map-01-9e/trees-drawn.mjs';
import {plazaLayers,plazaNavigation,FAIR,OAK} from '../mapa/map-02-10-1/decor.mjs';
import {landscapePlan as oldPlan} from '../mapa/map-03-1d-1/landscape.mjs';
const f=ruralLayers();assert.equal(f.length,7);assert.equal(ruralLayers(false).length,5);assert.equal(f.find(a=>a.type==='oak'),OAK);
assert.deepEqual(f.filter(a=>a.type!=='oak').map(a=>a.type).sort(),['bench','bench','board','lantern','lantern','well']);
let draws=0;
for(const s of ['spring','summer','autumn','winter'])for(const a of f.filter(a=>a.type!=='oak')){
 const capture=()=>{const out=[];assert.ok(paintRuralFurniture({fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0&&x>=-16&&x+w<=16&&y>=-36&&y+h<=4);out.push([this.fillStyle,x,y,w,h]);draws++;}},{...a,x:0,y:0},s));return out;};assert.deepEqual(capture(),capture());
}
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const o=plantRegions(prepareTown(buildRegions({east,forest}))),g=groundRegions(o),b=treeNavigation(o,g,true,true,false,new Map(),0);
 const orig=o.village.cells.slice(),before=b.village.cells.slice(),p=oldPlan(o.village),q=ruralLandscape(o.village);
 assert.ok(q.length<p.length);assert.ok(q.every(a=>p.includes(a)&&a.type!=='ornamental'));assert.deepEqual(q,ruralLandscape(o.village));
 const nav=ruralNavigation(b,o,true,true);assert.deepEqual(b.village.cells,before);
 for(const a of f.filter(a=>a.type!=='oak'))for(let i=0;i<(a.cells||1);i++)assert.equal(tile(nav.village,a.cellX+i,a.cellY),T.building);
 for(const a of plazaLayers(false,true).filter(a=>a.type!=='oak'&&!f.includes(a)))for(let i=0;i<(a.cells||1);i++)assert.equal(tile(nav.village,a.cellX+i,a.cellY),tile(b.village,a.cellX+i,a.cellY));
 for(const layout of ['authored','prior']){
  const n=ruralLandscapeNav(nav,o,true,layout),items=ruralLandscape(o.village,layout);
  for(const l of buildingsFor(o.village)){assert.ok(canStand(n.village,l.ex+.5,l.ey+.5));assert.ok(route(n.village,START,{x:l.ex+.5,y:l.ey+.5}),l.id);}
  for(let y=FAIR.y;y<FAIR.y+FAIR.h;y++)for(let x=FAIR.x;x<FAIR.x+FAIR.w;x++)assert.ok(canStand(n.village,x+.5,y+.5),'event '+x+','+y);
  for(const s of ['spring','summer','autumn','winter'])drawRuralLandscapeGround({fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);}},items,s,layout);
 }
 assert.deepEqual(o.village.cells,orig);console.log(JSON.stringify({east,forest,prior:p.length,rural:q.length,publicFixtures:6}));
}
console.log({draws});
