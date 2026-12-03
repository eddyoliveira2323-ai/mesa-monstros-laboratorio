import assert from 'node:assert/strict';
import {W,H,T,TILE,BEACH_Y,SHORE_Y,EVENT_ZONE,POINTS,makeMap,tile as worldTile,eventContains} from '../mapa/map-01-5-1/model.mjs';
import {makeMap as oldMap,tile as oldTile} from '../mapa/map-00/model.mjs';
import {REGIONS,PORTALS,buildRegions,regionAt,tile,canStand,route,walk,cameraRects} from '../mapa/map-01-5-1/regions.mjs';
import {groundRegions,restoreSafe} from '../mapa/map-01-5-1/inspection.mjs';
import {sampler} from '../mapa/map-01-5-1/sampler.mjs';
import {camera} from '../mapa/map-01-4-1/camera.mjs';
import {coastHeight,sandStart,coastalPixel,drawCoastCell,coastMotion} from '../mapa/map-01-5-1/coast.mjs';
let preserved=0,cells=0,event=0,views=0,portals=0,paths=0,coastSamples=0,river=0;
assert.equal(W,180);assert.equal(H,182);assert.equal(REGIONS.beach.h,55);assert.equal(SHORE_Y,168);assert.equal(EVENT_ZONE.w*EVENT_ZONE.h,768);
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const prior=oldMap({east,forest}),source=makeMap({east,forest}),rs=buildRegions({east,forest}),gs=groundRegions(rs),get=sampler(gs);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=worldTile(source,x,y),id=regionAt(x,y);assert.equal(tile(rs[id],x,y),t);assert.equal(Object.values(rs).filter(m=>m.owns(x,y)).length,1);cells++;
 if(y<BEACH_Y){assert.equal(t,oldTile(prior,x,y));preserved++;}
 if(eventContains(x,y)){assert.equal(t,T.sand);assert.ok(canStand(rs.beach,x+.5,y+.5));event++;}
 if(y>=136&&y<SHORE_Y&&t===T.river)river++;
 if(y>=BEACH_Y&&(t===T.sand||t===T.sea)&&(x+y)%7===0){assert.ok(/^#[0-9a-f]{6}$/.test(coastalPixel(get,x+.5,y+.5,t)));coastSamples++;}
 }
 const points=Object.fromEntries(POINTS.map(p=>[p.id,p]));
 const entry={x:87.5,y:128.5};
 for(const p of [points.beach,points.beachevent,points.beachshore,points.pier]){assert.equal(regionAt(p.x,p.y),'beach');assert.ok(canStand(rs.beach,p.x+.5,p.y+.5));assert.ok(route(rs.beach,entry,p));paths++;}
 assert.ok(route(rs.beach,points.beachevent,points.pier));paths++;
 assert.equal(worldTile(source,87,175),T.pier);assert.equal(worldTile(source,87,143),T.path);
 for(const p of PORTALS){const q=walk(gs,{region:p.from,x:p.x,y:p.y},p.dx*.35,p.dy*.35);assert.equal(q.region,p.to);portals++;}
 for(let y=127;y<182;y+=2)for(let x=0;x<180;x+=3){const pos={x:x+.5,y:y+.5};if(!canStand(gs.beach,pos.x,pos.y))continue;for(const [w,h] of [[320,350],[390,550],[1366,650],[1920,850],[2560,1300]])for(const z of [.75,1,1.5,2,2.5]){const v=camera(w,h,gs.beach,pos,z),l=-v.x/(TILE*v.z),t=-v.y/(TILE*v.z);assert.ok(l>=-1e-7&&t>=127-1e-7&&l+w/(TILE*v.z)<=180+1e-7&&t+h/(TILE*v.z)<=182+1e-7);views++;}}
 for(let x=0;x<W;x+=.25){assert.ok(coastHeight(x)>167.5&&coastHeight(x)<168.5);assert.ok(sandStart(x)>125.5&&sandStart(x)<126.5);}
}
assert.equal(preserved,91440);assert.equal(cells,131040);assert.equal(event,3072);assert.ok(river>0);console.log(JSON.stringify({preserved,cells,event,views,portals,paths,coastSamples,river}));
