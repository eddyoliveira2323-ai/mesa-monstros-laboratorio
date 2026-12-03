import assert from 'node:assert/strict';
import {W,H,TILE,T,makeMap,tile as baseTile,POINTS} from '../mapa/map-00/model.mjs';
import {buildRegions,regionAt,PORTALS,REGIONS,tile,canStand,route,walk,camera,START,FARM_START} from '../mapa/map-00-2/regions.mjs';
let tiles=0,portals=0,views=0,routes=0,blocked=0,halos=0;
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const original=makeMap({east,forest}),rs=buildRegions({east,forest});
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const id=regionAt(x,y),m=rs[id];assert.equal(Object.values(rs).filter(q=>q.owns(x,y)).length,1);assert.equal(tile(m,x,y),baseTile(original,x,y));tiles++;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(regionAt(x+dx,y+dy)!==id){assert.equal(m.edgeTile(x+dx,y+dy),baseTile(original,x+dx,y+dy));halos++;}}
 for(const p of PORTALS){const m=rs[p.from],q=rs[p.to],rev=PORTALS.find(r=>r.from===p.to&&r.to===p.from);assert.equal(rev.x,p.tx);assert.equal(rev.y,p.ty);assert.ok(canStand(m,p.x,p.y)&&canStand(q,p.tx,p.ty));
 const result=walk(rs,{region:p.from,x:p.x,y:p.y},p.dx*.35,p.dy*.35);assert.equal(result.region,p.to);assert.equal(result.x,p.tx);assert.equal(result.y,p.ty);assert.equal(result.transition,p.id);
 const onward=walk(rs,result,p.dx*.5,p.dy*.5);assert.equal(onward.region,p.to);assert.equal(onward.transition,null);assert.ok(canStand(q,onward.x,onward.y));assert.equal(walk(rs,result,-p.dx*.35,-p.dy*.35).region,p.from);portals++;
 for(const [w,h] of [[320,350],[390,550],[740,200],[1366,550],[1920,850]])for(const zoom of [.75,1,1.5,2,2.5]){const v=camera(w,h,m,p,zoom),x=v.x+p.x*TILE*v.z,y=v.y+p.y*TILE*v.z;assert.ok(x>=0&&x<=w&&y>=0&&y<=h);assert.equal(v.z,2.5*zoom);views++;}
 }
 for(const [id,a,b] of [['farm',FARM_START,PORTALS[0]],['village',START,PORTALS[1]],['village',START,PORTALS[2]],['forest',PORTALS[3],POINTS.find(p=>p.id==='mine')],['village',START,POINTS.find(p=>p.id==='pier')]]){const path=route(rs[id],a,b);assert.ok(path,id);for(const p of path)assert.ok(canStand(rs[id],p.x,p.y));routes++;}
 assert.equal(Boolean(route(rs.village,START,POINTS.find(p=>p.id==='east'))),east);
 for(const [state,dx,dy] of [[{region:'farm',x:43.5,y:80.5},1,0],[{region:'village',x:80.5,y:39.5},0,-1],[{region:'forest',x:75.5,y:38.5},0,1]]){const a=walk(rs,state,dx,dy);assert.equal(a.region,state.region);assert.ok(canStand(rs[a.region],a.x,a.y));blocked++;}
}
console.log(JSON.stringify({tiles,portals,views,routes,blocked,halos}));
