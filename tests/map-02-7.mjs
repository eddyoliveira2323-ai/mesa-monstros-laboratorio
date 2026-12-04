import assert from 'node:assert/strict';
import {buildRegions,route,PORTALS,START,FARM_START,regionAt,canStand,tile} from '../mapa/map-01-5-1/regions.mjs';
import {T,LOTS,EVENT_ZONE} from '../mapa/map-01-5-1/model.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {plantRegions} from '../mapa/map-01-9f/distribution.mjs';
import {treeNavigation} from '../mapa/map-01-9e/trees-drawn.mjs';
import {FAIR,plazaNavigation,TEST_POSITIONS,DECOR,drawPlazaGround,drawRoadTrim} from '../mapa/map-02-7/layout.mjs';
import {prepareTown,BUILDINGS,MOVED,buildingsFor,POINTS,pointsFor,coastalGround} from '../mapa/map-02-7/town.mjs';
import {layersFor} from '../mapa/map-02-7/world-view.mjs';
let checks=0;const check=(v,m)=>{assert.ok(v,m);checks++};let census={};
for(const opts of [{},{east:true,forest:'restored'}]){
 const raw=buildRegions(opts),prepared=prepareTown(raw),original=plantRegions(prepared),g=coastalGround(groundRegions(original),original);
 assert.deepEqual(prepareTown(raw).village.cells,prepared.village.cells);checks++;
 for(const id of ['farm','rural','forest'])check(prepared[id]===raw[id]);
 const n=plazaNavigation(treeNavigation(original,g,true,true,false,new Map(),0),original,true,true);
 for(const [id,m] of Object.entries(n)){
  const lots=buildingsFor(m);census[id]=lots.map(l=>l.id);
  const anchor=id==='village'?START:id==='farm'?FARM_START:PORTALS.find(p=>p.from===id);
  check(layersFor(original[id]).filter(x=>x.kind==='building').length===lots.length);
  for(const l of lots){check(regionAt(l.ex,l.ey)===id,l.id);check(pointsFor(id).some(p=>p.id===l.id&&p.x===l.ex&&p.y===l.ey));check(canStand(m,l.ex+.5,l.ey+.5),l.id);check(route(m,anchor,{x:l.ex+.5,y:l.ey+.5}),l.id);
   for(let y=l.y;y<l.y+l.h;y++)for(let x=l.x;x<l.x+l.w;x++){check(regionAt(x,y)===id);check(tile(m,x,y)===T.building,l.id+' '+x+','+y);check(!canStand(m,x+.5,y+.5));}
  }
  for(const p of PORTALS.filter(p=>p.from===id))check(route(m,anchor,p),p.id);
 }
 check(census.village.length===13);check(census.beach.join(',')==='marina');check(census.rural.includes('bento')&&census.rural.includes('marta'));check(census.forest.includes('kael')&&census.forest.includes('mine'));
 check(BUILDINGS.find(l=>l.id==='home-a').name==='Residência de Elian');check(BUILDINGS.find(l=>l.id==='home-b').name==='Residência de Helena');
 for(const a of DECOR){check(!canStand(n.village,a.cellX+.5,a.cellY+.5));check(!(a.cellX>=FAIR.x&&a.cellX<FAIR.x+FAIR.w&&a.cellY>=FAIR.y&&a.cellY<FAIR.y+FAIR.h));}
 const old=LOTS.find(l=>l.id==='marina'),marina=BUILDINGS.find(l=>l.id==='marina');
 for(let y=old.y;y<old.y+old.h;y++)for(let x=old.x;x<old.x+old.w;x++)check(tile(prepared.village,x,y)!==T.building);
 for(let y=marina.y;y<marina.y+marina.h;y++)for(let x=marina.x;x<marina.x+marina.w;x++)check(tile(g.beach,x,y)===T.sand);
 for(let y=FAIR.y;y<FAIR.y+FAIR.h;y++)for(let x=FAIR.x;x<FAIR.x+FAIR.w;x++)check(tile(prepared.village,x,y)===T.plaza&&canStand(n.village,x+.5,y+.5));
 for(let y=EVENT_ZONE.y;y<EVENT_ZONE.y+EVENT_ZONE.h;y++)for(let x=EVENT_ZONE.x;x<EVENT_ZONE.x+EVENT_ZONE.w;x++)check(tile(prepared.beach,x,y)===tile(raw.beach,x,y));
 for(const pos of Object.values(TEST_POSITIONS))check(route(n.village,START,pos));
}
const ctx={fillStyle:'',fillRect(x,y,w,h){check([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);}};
const ground=groundRegions(prepareTown(buildRegions())).village;
for(const season of ['spring','summer','autumn','winter']){check(drawPlazaGround(ctx,ground,season,'earth',true)>100);check(drawRoadTrim(ctx,ground,season)>0);}
console.log(JSON.stringify({checks,census,moved:MOVED,decor:DECOR.length}));
