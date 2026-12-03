import assert from 'node:assert/strict';
import {W,H,T,TILE,SHORE_Y,makeMap,tile as worldTile,eventContains} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,regionAt,tile,PORTALS,walk,canStand} from '../mapa/map-01-5-1/regions.mjs';
import {sampler} from '../mapa/map-01-5-1/sampler.mjs';
import {riverCenter,riverHalfWidth,riverDepth,mouthDepth,affected,waterTone,mouthPixel,drawMouthCell,foamAllowed,coastMotion} from '../mapa/map-01-5-3/mouth.mjs';
let cells=0,contours=0,samples=0,draws=0,foamChecks=0,portals=0,event=0,protectedTiles=0,maxColorJump=0;
const ctx=()=>({fillStyle:'',calls:0,fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);assert.ok(/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(this.fillStyle));this.calls++;}});
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const rs=buildRegions({east,forest}),get=sampler(rs),source=makeMap({east,forest});
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=get(x,y);assert.equal(t,worldTile(source,x,y));cells++;
 if(eventContains(x,y)){assert.equal(mouthPixel(get,x+.5,y+.5,t),null);event++;}
 if(t===T.bridge||t===T.pier){assert.equal(mouthPixel(get,x+.5,y+.5,t),null);protectedTiles++;}
 if(affected(x,y,t)&&(x+y)%5===0){const c=ctx();drawMouthCell(c,get,x,y,t);draws+=c.calls;
 for(const [u,v] of [[.03125,.03125],[.5,.5],[.96875,.96875]]){const q=mouthPixel(get,x+u,y+v,t);if(q!==null)assert.ok(/^#[0-9a-f]{6}([0-9a-f]{2})?$/.test(q));assert.equal(q,mouthPixel(get,x+u,y+v,t));samples++;}}
 }
 for(let y=36;y<SHORE_Y+8;y+=.0625){const c=riverCenter(y),w=riverHalfWidth(y);assert.ok(Math.abs(c-riverCenter(y+.0625))<.02);assert.ok(Math.abs(w-riverHalfWidth(y+.0625))<.02);assert.ok(w>3.25&&w<4.1);assert.ok(Math.abs(riverDepth(c-w,y))<1e-8);contours++;}
 for(let y=SHORE_Y-8;y<SHORE_Y+7;y+=.0625){const x=riverCenter(y),a=waterTone(x,y),b=waterTone(x,y+.0625),delta=Math.max(...a.map((v,i)=>Math.abs(v-b[i])));maxColorJump=Math.max(maxColorJump,delta);assert.ok(delta<5);assert.ok(mouthDepth(x,y)>0);samples++;}
 assert.ok(!foamAllowed(riverCenter(SHORE_Y+1),SHORE_Y+1));assert.ok(foamAllowed(riverCenter(SHORE_Y+1)-8,SHORE_Y+1));foamChecks+=2;
 for(let y=SHORE_Y;y<SHORE_Y+4;y++)for(let x=124;x<141;x++){const t=get(x,y);if(t!==T.sea)continue;for(let p=0;p<24;p++){const c=ctx();c.fillRect=function(px,py,w,h){assert.ok(foamAllowed((px+w*.5)/TILE,(py+h*.5)/TILE));this.calls++;};coastMotion(c,get,x,y,t,p);foamChecks++;}}
 for(const p of PORTALS){const q=walk(rs,{region:p.from,x:p.x,y:p.y},p.dx*.35,p.dy*.35);assert.equal(q.region,p.to);portals++;}
 assert.ok(canStand(rs.beach,124.5,167.5));
}
assert.equal(cells,131040);assert.equal(event,3072);assert.ok(draws>0);console.log(JSON.stringify({cells,contours,samples,draws,foamChecks,portals,event,protectedTiles,maxColorJump}));
