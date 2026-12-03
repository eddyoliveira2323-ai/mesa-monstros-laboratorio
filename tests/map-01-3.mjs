import assert from 'node:assert/strict';
import {W,H,T,TILE,LOTS,POINTS,makeMap,tile as baseTile} from '../mapa/map-00/model.mjs';
import {REGIONS,PORTALS,buildRegions,regionAt,tile,canStand,route,walk,camera,cameraRects,bounds,START,FARM_START} from '../mapa/map-01-3/regions.mjs';
import {groundRegions,restoreSafe,navigationRegions} from '../mapa/map-01-3/inspection.mjs';
import {sampler} from '../mapa/map-01-3/sampler.mjs';
let cells=0,footprints=0,portals=0,routes=0,views=0,seams=0,safeChecks=0;
const point=id=>POINTS.find(p=>p.id===id);
assert.equal(Object.keys(REGIONS).length,5);assert.equal(PORTALS.length,8);
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const original=makeMap({east,forest}),rs=buildRegions({east,forest}),gs=groundRegions(rs),sample=sampler(gs);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const id=regionAt(x,y),m=rs[id];assert.equal(Object.values(rs).filter(q=>q.owns(x,y)).length,1);assert.equal(tile(m,x,y),baseTile(original,x,y));assert.equal(sample(x,y),tile(gs[id],x,y));assert.equal(bounds(m).filter(([a,b,c,d])=>x>=a&&x<a+c&&y>=b&&y<b+d).length,1);cells++;
  for(const [dx,dy] of [[1,0],[0,1]])if(regionAt(x+dx,y+dy)!==id){assert.equal(m.edgeTile(x+dx,y+dy),baseTile(original,x+dx,y+dy));seams++;}
 }
 for(const l of LOTS){const id=regionAt(l.x,l.y);for(let y=l.y;y<l.y+l.h;y++)for(let x=l.x;x<l.x+l.w;x++){assert.equal(regionAt(x,y),id);footprints++;}assert.equal(regionAt(l.ex,l.ey),id);}
 assert.equal(regionAt(point('farm').x,point('farm').y),'farm');for(const id of ['bento','marta'])assert.equal(regionAt(point(id).x,point(id).y),'rural');for(const id of ['beach','pier'])assert.equal(regionAt(point(id).x,point(id).y),'beach');assert.equal(regionAt(point('lidia').x,point('lidia').y),'village');assert.equal(regionAt(point('marina').x,point('marina').y),'village');
 for(const maps of [rs,gs]){
 for(const p of PORTALS){const m=maps[p.from],q=maps[p.to];assert.ok(canStand(m,p.x,p.y)&&canStand(q,p.tx,p.ty),p.id);
 const result=walk(maps,{region:p.from,x:p.x-p.dx*.8,y:p.y-p.dy*.8},p.dx*.2,p.dy*.2);assert.equal(result.region,p.to,p.id);assert.ok(canStand(q,result.x,result.y));assert.equal(walk(maps,result,p.dx*.35,p.dy*.35).region,p.to);assert.equal(walk(maps,result,-p.dx*.5,-p.dy*.5).region,p.from);portals++;
 const anchor=p.from==='village'?START:p.from==='farm'?FARM_START:p.from==='rural'?point('bento'):p.from==='beach'?point('pier'):point('mine');
 assert.ok(route(m,anchor,p),p.id);routes++;
 }
 assert.ok(route(maps.rural,point('bento'),point('marta')));assert.ok(route(maps.beach,point('beach'),point('pier')));routes+=2;
 for(const m of Object.values(maps))for(let y=m.y;y<m.y+m.h;y+=4)for(let x=m.x;x<m.x+m.w;x+=4){if(!canStand(m,x+.5,y+.5))continue;const pos={x:x+.5,y:y+.5};
 for(const [w,h] of [[320,350],[740,200],[1366,650],[1920,850],[2560,1300]])for(const z of [.75,1,1.5,2,2.5]){const v=camera(w,h,m,pos,z),l=-v.x/(TILE*v.z),t=-v.y/(TILE*v.z),rr=l+w/(TILE*v.z),bb=t+h/(TILE*v.z),e=1e-7;assert.ok(cameraRects(m).some(([a,b,c,d])=>l>=a-e&&t>=b-e&&rr<=a+c+e&&bb<=b+d+e));assert.ok(pos.x>=l-e&&pos.x<=rr+e&&pos.y>=t-e&&pos.y<=bb+e);views++;}
 }
 }
 for(const [id,x,y] of [['rural',16.5,105.5],['rural',38.5,114.5],['beach',87.5,143.5],['farm',12.5,60.5]]){const q=restoreSafe(rs,{region:id,x,y});assert.equal(q.region,id);assert.ok(canStand(rs[id],q.x,q.y));safeChecks++;}
 assert.equal(navigationRegions(rs,gs,false,false),gs);assert.equal(navigationRegions(rs,gs,true,false),rs);
}
assert.equal(cells,108000);console.log(JSON.stringify({cells,footprints,portals,routes,views,seams,safeChecks}));
