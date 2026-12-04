import assert from 'node:assert/strict';
import {T} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,tile,route,canStand,START} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,buildingsFor,PORTALS,closedRuralEdge} from '../mapa/map-02-10/urban.mjs';
import {plantRegions} from '../mapa/map-01-9f/distribution.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {treeNavigation} from '../mapa/map-01-9e/trees-drawn.mjs';
import {FAIR,plazaNavigation,TEST_POSITIONS,SAMPLES} from '../mapa/map-02-10-1/decor.mjs';
import {landscapePlan,landscapeNavigation,drawLandscapeGround,drawLandscapeObject,COMPOSITION,PUBLIC_GROUPS} from '../mapa/map-02-10-3/landscape.mjs';
let checks=0,draws=0;const check=(v,m)=>{assert.ok(v,m);checks++};const summary=[];
for(const opts of [{},{east:true,forest:'restored'}]){
 const o=plantRegions(prepareTown(buildRegions(opts))),g=groundRegions(o),base=plazaNavigation(treeNavigation(o,g,true,true,false,new Map(),0),o,true,true,true);
 const items=landscapePlan(o.village),n=landscapeNavigation(base,o,true),disabled=landscapeNavigation(base,o,false);
 assert.deepEqual(items,landscapePlan(plantRegions(prepareTown(buildRegions(opts))).village));checks++;
 assert.equal(disabled,base);checks++;
 const keys=new Set(),owners=new Set(),types={};
 for(const a of items){
  check(!keys.has(a.id));keys.add(a.id);check(tile(o.village,a.cellX,a.cellY)===T.grass);check(tile(base.village,a.cellX,a.cellY)!==T.building);check(!closedRuralEdge(a.cellX,a.cellY));
  check(!(a.cellX>=FAIR.x&&a.cellX<FAIR.x+FAIR.w&&a.cellY>=FAIR.y&&a.cellY<FAIR.y+FAIR.h));
  check(tile(n.village,a.cellX,a.cellY)===(a.solid?T.building:tile(base.village,a.cellX,a.cellY)));owners.add(a.owner);types[a.type]=(types[a.type]||0)+1;
 }
 for(const l of buildingsFor(o.village)){check(owners.has(l.id),l.id);check(canStand(n.village,l.ex+.5,l.ey+.5));check(route(n.village,START,{x:l.ex+.5,y:l.ey+.5}),l.id);}
 for(const p of [...Object.values(TEST_POSITIONS),...Object.values(SAMPLES),...PORTALS.filter(p=>p.from==='village')])check(route(n.village,START,p));
 for(let y=FAIR.y;y<FAIR.y+FAIR.h;y++)for(let x=FAIR.x;x<FAIR.x+FAIR.w;x++)check(canStand(n.village,x+.5,y+.5));
 for(const id of ['farm','rural','forest','beach']){check(n[id]===base[id]);check(landscapePlan(o[id]).length===0);}
 const c={fillStyle:'',fillRect(x,y,w,h){check([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);draws++;}};
 for(const s of ['spring','summer','autumn','winter']){
  check(drawLandscapeGround(c,items,s)===items.filter(a=>!a.solid).length);
  for(const a of items.filter(a=>a.solid))check(drawLandscapeObject(c,a,s));
 }
 check(types.sign===4);check(types.fence>=3);check(types.ornamental>=1);check(items.length>40);for(const a of items.filter(a=>a.owner!=='public')){const l=buildingsFor(o.village).find(b=>b.id===a.owner);check(COMPOSITION[a.owner].some(([type,dx,dy])=>type===a.type&&l.x+(typeof dx==='number'?dx:l.w+Number(dx.slice(1)||0))===a.cellX&&l.y+(typeof dy==='number'?dy:l.h+Number(dy.slice(1)||0))===a.cellY),'authored anchor '+a.id);}check(items.some(a=>a.type==='flowers'&&items.some(b=>b.type==='flowers'&&b.owner===a.owner&&b.cellY===a.cellY&&b.cellX===a.cellX+1)),'flower strip');
 summary.push({count:items.length,solid:items.filter(a=>a.solid).length,types,owners:owners.size});
}
console.log(JSON.stringify({checks,draws,summary}));
