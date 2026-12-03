import assert from 'node:assert/strict';
import {T,TILE,W,H,makeMap,tile as baseTile,POINTS} from '../mapa/map-00/model.mjs';
import {buildRegions,regionAt,tile,canStand,route,PORTALS,walk} from '../mapa/map-01-3/regions.mjs';
import {groundRegions} from '../mapa/map-01-3/inspection.mjs';
import {sampler} from '../mapa/map-01-3/sampler.mjs';
import {weight,coastHeight,sandStart,coastalPixel,drawCoastCell,drawCoastEdge,coastMotion} from '../mapa/map-01-5/coast.mjs';
let cells=0,sand=0,sea=0,shoreSamples=0,draws=0,frames=0,portals=0,coastChecks=0;
const ctx=()=>({fillStyle:'',calls:0,hash:0,fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);assert.ok(/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(this.fillStyle));this.calls++;this.hash=(Math.imul(this.hash,31)+Math.round(x*2)+Math.round(y*2)*7+Math.round(w*2)*13+Math.round(h*2)*17+parseInt(this.fillStyle.slice(1,7),16))|0;}});
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const original=makeMap({east,forest}),rs=buildRegions({east,forest}),gs=groundRegions(rs),get=sampler(gs);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const id=regionAt(x,y),t=get(x,y);assert.equal(tile(rs[id],x,y),baseTile(original,x,y));cells++;
 if(t===T.sand||t===T.sea){if(t===T.sand)sand++;else sea++;
 for(const [u,v] of [[.03125,.03125],[.5,.5],[.96875,.96875]]){const c=coastalPixel(get,x+u,y+v,t);assert.ok(/^#[0-9a-f]{6}$/.test(c));assert.equal(c,coastalPixel(get,x+u,y+v,t));shoreSamples++;}
 if((x+y)%11===0){const c=ctx(),d=ctx();assert.equal(drawCoastCell(c,get,x,y,t),drawCoastCell(d,get,x,y,t));assert.equal(c.hash,d.hash);assert.ok(c.calls>=16);draws+=c.calls;
 const f=ctx(),g=ctx();for(let p=0;p<24;p++){coastMotion(f,get,x,y,t,p);coastMotion(g,get,x,y,t,p);frames++;}assert.equal(f.hash,g.hash);draws+=f.calls;}
 }else if(t===T.river||t===T.pier||t===T.bridge){assert.equal(coastalPixel(get,x+.5,y+.5,t),null);const c=ctx();assert.equal(coastMotion(c,get,x,y,t,4),0);coastChecks++;}
 }
 for(let x=0;x<W;x+=.125){assert.ok(coastHeight(x)>135.5&&coastHeight(x)<136.5);assert.ok(sandStart(x)>125.5&&sandStart(x)<126.5);assert.ok(Math.abs(coastHeight(x+.001)-coastHeight(x))<.001);assert.ok(Math.abs(sandStart(x+.001)-sandStart(x))<.001);coastChecks++;}
 for(const p of PORTALS){const q=walk(gs,{region:p.from,x:p.x,y:p.y},p.dx*.35,p.dy*.35);assert.equal(q.region,p.to);assert.ok(canStand(gs[q.region],q.x,q.y));portals++;}
 const p=POINTS.find(p=>p.id==='pier'),b=POINTS.find(p=>p.id==='beach');assert.ok(route(gs.beach,b,p));
}
assert.equal(cells,108000);assert.ok(sand>0&&sea>0&&frames>0);console.log(JSON.stringify({cells,sand,sea,shoreSamples,draws,frames,portals,coastChecks}));
