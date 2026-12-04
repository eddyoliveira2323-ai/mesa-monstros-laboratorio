import assert from 'node:assert/strict';
import {T} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,tile,canStand,route,START} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown as prior} from '../mapa/map-02-9-1/urban.mjs';
import {plantRegions} from '../mapa/map-01-9f/distribution.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {treeNavigation} from '../mapa/map-01-9e/trees-drawn.mjs';
import {FAIR,plazaNavigation,TEST_POSITIONS,plazaLayers} from '../mapa/map-02-8-3/layout.mjs';
import {prepareTown,urbanPlan,drawUrbanFloor,drawPlan,buildingsFor,CORE,PORTALS,walk,pointsFor,squareContains,closedRuralEdge,neutralGround,planCamera,PLAN_FRAME,GREEN_POCKETS,STREETS,smoothRoad} from '../mapa/map-02-10/urban.mjs';
import {layersFor} from '../mapa/map-02-10/world-view.mjs';
import {drawGardenGround,drawPlazaObject,REFINED_TYPES,FRUIT_PRESENTATION,paintFurniture} from '../mapa/map-02-10-1/decor.mjs';
import {plazaLayers as originalLayers,plazaNavigation as originalNav} from '../mapa/map-02-8-3/layout.mjs';
import {OPAQUE} from '../mapa/map-02-2/occlusion.mjs';
let checks=0,draws=0;const check=(v,m)=>{assert.ok(v,m);checks++};let summary=[];
for(const opts of [{},{east:true,forest:'restored'}]){
 const raw=buildRegions(opts),old=prior(raw),p=prepareTown(raw),original=plantRegions(p),g=groundRegions(original),m=p.village;
 assert.deepEqual(prepareTown(raw).village.cells,m.cells);checks++;
 for(const id of ['farm','rural','forest','beach']){assert.deepEqual(old[id].cells,p[id].cells);checks++;}
 const plan=urbanPlan(g.village,original.village);
 check(plan.lots.length===13);check(layersFor(original.village).filter(a=>a.kind==='building').length===13);check(plan.fixtures.length===plazaLayers(true,true).length-1);
 check(plan.square>350&&plan.square<550,plan.square);for(const pocket of GREEN_POCKETS){let green=0;for(let y=pocket.y;y<pocket.y+pocket.h;y++)for(let x=pocket.x;x<pocket.x+pocket.w;x++)if([T.grass,T.tree].includes(tile(m,x,y)))green++;check(green>=pocket.w*pocket.h*.75,'green pocket');}check(plan.roads>0);check(PORTALS.length===6);
 check(!pointsFor('village').some(p=>p.id==='village-rural'));check(!pointsFor('rural').some(p=>p.id==='rural-east'));
 const n=plazaNavigation(treeNavigation(original,g,true,true,false,new Map(),0),original,true,true,true).village;
 check(walk({...original,village:n},{region:'village',x:50.5,y:104.5},-1,0).region==='village');check(walk(original,{region:'rural',x:49.5,y:104.5},1,0).region==='rural');
 for(const l of plan.lots){check(canStand(n,l.ex+.5,l.ey+.5),l.id);check(route(n,START,{x:l.ex+.5,y:l.ey+.5}),l.id);check(tile(m,l.ex,l.ey)===T.path);check(pointsFor('village').some(p=>p.id===l.id&&p.x===l.ex&&p.y===l.ey));for(let y=l.y;y<l.y+l.h;y++)for(let x=l.x;x<l.x+l.w;x++)check(tile(n,x,y)===T.building);}
 for(const a of plan.fixtures)for(let y=a.top;y<a.top+a.height;y++)for(let x=a.cellX;x<a.cellX+a.width;x++){check(!canStand(n,x+.5,y+.5));check(!(x>=FAIR.x&&x<FAIR.x+FAIR.w&&y>=FAIR.y&&y<FAIR.y+FAIR.h));}
 for(let y=FAIR.y;y<FAIR.y+FAIR.h;y++)for(let x=FAIR.x;x<FAIR.x+FAIR.w;x++)check(tile(m,x,y)===T.plaza&&canStand(n,x+.5,y+.5));
 for(const pos of [...Object.values(TEST_POSITIONS),...PORTALS.filter(p=>p.from==='village')])check(route(n,START,pos));
 for(let y=96;y<=108;y++)for(let x=44;x<=52;x++)if(m.owns(x,y)&&closedRuralEdge(x,y))check(tile(m,x,y)!==T.path);
 // Pavement network itself (not merely the walkable grass) connects all entrances to the civic court.
 const paved={...n,cells:n.cells.slice()};
 for(let y=m.y;y<m.y+m.h;y++)for(let x=m.x;x<m.x+m.w;x++)if(m.owns(x,y)&&![T.path,T.plaza,T.bridge].includes(tile(m,x,y)))paved.cells[(y-m.y)*m.w+x-m.x]=T.building;
 for(const l of plan.lots)check(route(paved,START,{x:l.ex+.5,y:l.ey+.5}),'paved connection '+l.id);
 for(const y of plan.yards)check(tile(original.village,y.x,y.y)===T.grass);
 const neutral=neutralGround(g);for(let y=CORE.y;y<CORE.y+CORE.h;y++)for(let x=CORE.x;x<CORE.x+CORE.w;x++)if([T.path,T.plaza].includes(tile(g.village,x,y)))check(tile(neutral.village,x,y)===T.grass);
 const c={fillStyle:'',fillRect(x,y,w,h){check([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);draws++;}};
 for(const s of ['spring','summer','autumn','winter'])for(const style of ['earth','stone'])check(drawUrbanFloor(c,g.village,s,style)===plan.roads+plan.square);
 assert.deepEqual(plazaLayers(true,true),originalLayers(true,true));checks++;
 const types=new Set();for(const season of ['spring','summer','autumn','winter']){
  check(drawGardenGround(c,season,true)===drawGardenGround(c,season,false));
  for(const a of plazaLayers(true,true).filter(a=>a.type!=='oak')){
   check(drawPlazaObject(c,a,season,OPAQUE,true,'refined',true));types.add(a.type);
  }
 }assert.deepEqual([...types].sort(),[...REFINED_TYPES].sort());checks++;
 check(drawPlan(c,plan)>13);check(drawUrbanFloor(c,g.beach,'spring')===0);
 summary.push({roads:plan.roads,square:plan.square,lots:plan.lots.length,yards:plan.yards.length,fixtures:plan.fixtures.length});
}
for(const s of STREETS){const p=smoothRoad(s.p);assert.deepEqual(p[0],s.p[0]);assert.deepEqual(p.at(-1),s.p.at(-1));checks+=2;}
for(const [w,h] of [[1920,1080],[1366,768],[740,360],[390,780],[320,640]]){
 const v=planCamera(w,h),p=PLAN_FRAME;check(v.z>0);check(v.x+p.left*8*v.z>=-1e-7);check(v.x+p.right*8*v.z<=w+1e-7);check(v.y+p.top*8*v.z>=-1e-7);check(v.y+p.bottom*8*v.z<=h+1e-7);
}
assert.deepEqual(FRUIT_PRESENTATION,{kind:'generic-visual',harvestable:false,inventory:false,persistence:false});checks++;
const evidence=[];
for(const a of plazaLayers(true,true).filter(a=>a.type!=='oak'))for(const s of ['spring','summer','autumn','winter']){
 const capture=()=>{const rows=[];paintFurniture({fillStyle:'',fillRect(x,y,w,h){check([x,y,w,h].every(Number.isInteger)&&w>0&&h>0);check(x>=0&&y>=0&&x+w<=48&&y+h<=52,'sprite clipped '+a.id);rows.push([this.fillStyle,x,y,w,h]);}},{...a,x:24,y:46},s);return rows;};
 const first=capture(),second=capture();assert.deepEqual(first,second);checks++;check(first.length>20);
 evidence.push({id:a.id,season:s,operations:first.length});
}
console.log(JSON.stringify({checks,draws,summary,sprites:evidence.length}));
