import assert from 'node:assert/strict';
import {buildRegions,route,PORTALS,START,canStand,tile,walk} from '../mapa/map-01-5-1/regions.mjs';
import {T,TILE,POINTS} from '../mapa/map-01-5-1/model.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {plantRegions} from '../mapa/map-01-9f/distribution.mjs';
import {treeNavigation} from '../mapa/map-01-9e/trees-drawn.mjs';
import {OAK as OLD_OAK,FAIR as OLD_FAIR,FURNITURE as OLD_FURNITURE,drawPlazaObject as oldDraw} from '../mapa/map-02-2/plaza.mjs';
import {OAK,FAIR,HEIGHT,BOUNDS,GATES,SAMPLES,FURNITURE,TEST_POSITIONS,EVENT_SAMPLE,footprint,plazaLayers,plazaNavigation,reservePlaza,reshapeGround,elevation,drawPlazaGround,drawPlazaObject} from '../mapa/map-02-4/layout.mjs';
let checks=0,draws=0;const check=(v,m)=>{assert.ok(v,m);checks++};
check(OAK.x/TILE===(BOUNDS.left+BOUNDS.right+1)/2);check(OAK.y/TILE===(BOUNDS.top+BOUNDS.bottom+1)/2);check(OLD_OAK.y-OAK.y===2*TILE);
check(FAIR.w*FAIR.h>OLD_FAIR.w*OLD_FAIR.h);check(FURNITURE.filter(x=>x.type==='bench').length===4);
const left=FURNITURE.find(x=>x.id==='bench-stair-left'),right=FURNITURE.find(x=>x.id==='bench-stair-right'),well=FURNITURE.find(x=>x.type==='well');
check(left.cellY===right.cellY);check(left.cellX+left.cells<=86&&right.cellX>=89);check(Math.hypot(well.x-OAK.x,well.y-OAK.y)>Math.hypot(OLD_FURNITURE.find(x=>x.type==='well').x-OLD_OAK.x,OLD_FURNITURE.find(x=>x.type==='well').y-OLD_OAK.y));
const counts=[];
for(const options of [{},{east:true,forest:'restored'}]){
 const raw=buildRegions(options),reserved=reservePlaza(raw),original=plantRegions(reserved),g=groundRegions(original);
 const old=plantRegions(raw);
 const count=m=>m.cells.filter(t=>t===T.plaza).length;
 check(count(reserved.village)>count(raw.village));
 counts.push({old:count(raw.village),new:count(reserved.village)});
 for(const id of ['farm','forest','rural','beach']){check(reserved[id]===raw[id]);assert.deepEqual(original[id].cells,old[id].cells);checks++;}
 for(let y=raw.village.y;y<raw.village.y+raw.village.h;y++)for(let x=raw.village.x;x<raw.village.x+raw.village.w;x++){
  if(!raw.village.owns(x,y))continue;const a=tile(raw.village,x,y),b=tile(reserved.village,x,y);if(a!==b){check([T.grass,T.path,T.plaza].includes(a)||a===T.building&&[79,80].includes(x)&&[78,79].includes(y));check(b===T.plaza);}
 }
 for(const active of [false,true])for(const volumes of [false,true])for(const collision of [false,true]){
 const base=treeNavigation(original,g,active,volumes,collision,new Map(),0),n=plazaNavigation(base,original,true,true),m=n.village;
 for(const [x,y] of footprint()){check(tile(m,x,y)===T.building);check(!canStand(m,x+.5,y+.5));}
 for(const pos of [...Object.values(SAMPLES),...Object.values(TEST_POSITIONS),EVENT_SAMPLE,START]){check(canStand(m,pos.x,pos.y),JSON.stringify(pos));check(route(m,START,pos),JSON.stringify(pos));}
 for(let y=FAIR.y;y<FAIR.y+FAIR.h;y++)for(let x=FAIR.x;x<FAIR.x+FAIR.w;x++){check(canStand(m,x+.5,y+.5),'event '+x+','+y);check(tile(original.village,x,y)===T.plaza);}
 for(const p of PORTALS.filter(p=>p.from==='village'))check(route(m,START,p),p.id);
 for(const id of ['cora','aldren','elysia','helena','nilo','westbridge'])check(route(m,START,POINTS.find(p=>p.id===id)),id);
 for(const [start,end,dy] of [[SAMPLES.north,SAMPLES.upper,.1],[SAMPLES.lower,SAMPLES.south,-.1]]){
  let pos={...start};for(let i=0;i<20;i++)pos=walk(n,pos,0,dy,false);check(Math.abs(pos.y-end.y)<.001);check(elevation(pos)===HEIGHT);
 }
 }
}
const c={fillStyle:'',save(){},restore(){},translate(){},fillRect(x,y,w,h){check([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);draws++;}};
const base=reservePlaza(buildRegions()),g=reshapeGround(groundRegions(base),base).village;
for(const s of ['spring','summer','autumn','winter'])for(const style of ['earth','stone'])check(drawPlazaGround(c,g,s,style)>300);
check(plazaLayers().length===11);check(plazaLayers(false).length===7);
console.log(JSON.stringify({checks,draws,counts,eventCells:FAIR.w*FAIR.h,oldEventCells:OLD_FAIR.w*OLD_FAIR.h,banks:4,oakShiftCells:2}));
