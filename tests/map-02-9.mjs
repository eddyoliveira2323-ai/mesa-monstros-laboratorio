import assert from 'node:assert/strict';
import {T} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,tile,canStand,route,START,PORTALS} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown as prior} from '../mapa/map-02-7/town.mjs';
import {plantRegions} from '../mapa/map-01-9f/distribution.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {treeNavigation} from '../mapa/map-01-9e/trees-drawn.mjs';
import {FAIR,plazaNavigation,TEST_POSITIONS,plazaLayers,reshapeGround} from '../mapa/map-02-8-3/layout.mjs';
import {prepareTown,urbanPlan,drawUrbanFloor,drawPlan,buildingsFor,CORE} from '../mapa/map-02-9/urban.mjs';
let checks=0,draws=0;const check=(v,m)=>{assert.ok(v,m);checks++};let summary=[];
for(const opts of [{},{east:true,forest:'restored'}]){
 const raw=buildRegions(opts),old=prior(raw),p=prepareTown(raw),original=plantRegions(p),g=reshapeGround(groundRegions(original),original,true),m=p.village;
 assert.deepEqual(prepareTown(raw).village.cells,m.cells);checks++;
 for(const id of ['farm','rural','forest','beach']){assert.deepEqual(old[id].cells,p[id].cells);checks++;}
 let changed=0;for(let y=m.y;y<m.y+m.h;y++)for(let x=m.x;x<m.x+m.w;x++)if(m.owns(x,y)){
  const a=tile(old.village,x,y),b=tile(m,x,y);if(a!==b){changed++;check([T.grass,T.path,T.plaza].includes(a));check([T.path,T.plaza].includes(b));}
 }
 const plan=urbanPlan(g.village,original.village),previous=urbanPlan(reshapeGround(groundRegions(old),old).village,old.village);
 check(plan.lots.length===13);check(plan.fixtures.length===plazaLayers(true,true).length-1);check(plan.square>previous.square);check(plan.roads>previous.roads);check(changed>0);
 const n=plazaNavigation(treeNavigation(original,g,true,true,false,new Map(),0),original,true,true,true).village;
 for(const l of plan.lots){check(canStand(n,l.ex+.5,l.ey+.5));check(route(n,START,{x:l.ex+.5,y:l.ey+.5}),l.id);for(let y=l.y;y<l.y+l.h;y++)for(let x=l.x;x<l.x+l.w;x++)check(tile(n,x,y)===T.building);}
 for(const y of plan.yards)check(tile(original.village,y.x,y.y)===T.grass);
 check(new Set(plan.yards.map(a=>a.x+','+a.y)).size===plan.yards.length);
 for(const a of plan.fixtures)for(let y=a.top;y<a.top+a.height;y++)for(let x=a.cellX;x<a.cellX+a.width;x++){check(!canStand(n,x+.5,y+.5));check(!(x>=FAIR.x&&x<FAIR.x+FAIR.w&&y>=FAIR.y&&y<FAIR.y+FAIR.h));}
 for(let y=FAIR.y;y<FAIR.y+FAIR.h;y++)for(let x=FAIR.x;x<FAIR.x+FAIR.w;x++)check(tile(p.village,x,y)===T.plaza&&canStand(n,x+.5,y+.5));
 for(const pos of [...Object.values(TEST_POSITIONS),...PORTALS.filter(p=>p.from==='village')])check(route(n,START,pos));
 const c={fillStyle:'',fillRect(x,y,w,h){check([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);draws++;}};
 for(const s of ['spring','summer','autumn','winter'])for(const style of ['earth','stone'])check(drawUrbanFloor(c,g.village,s,style)===plan.roads+plan.square);
 check(drawPlan(c,plan)>13);check(drawUrbanFloor(c,g.beach,'spring')===0);check(urbanPlan(g.beach,original.beach).lots.length===0);
 summary.push({changed,roads:plan.roads,previousRoads:previous.roads,square:plan.square,previousSquare:previous.square,lots:plan.lots.length,yards:plan.yards.length,fixtures:plan.fixtures.length,trees:plan.trees.length});
}
console.log(JSON.stringify({checks,draws,summary}));
