import assert from 'node:assert/strict';
import {W,H,T,TILE,SHORE_Y,EVENT_ZONE,eventContains,makeMap,tile as worldTile} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,regionAt,tile,PORTALS,walk,canStand} from '../mapa/map-01-5-1/regions.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {sampler} from '../mapa/map-01-5-1/sampler.mjs';
import {pathStrength,sandTone,coastalPixel,drawCoastCell,drawCoastEdge,coastMotion} from '../mapa/map-01-5-2/coast.mjs';
let cells=0,samples=0,event=0,draws=0,frames=0,protectedTiles=0,portals=0;
const mock=()=>({fillStyle:'',calls:0,hash:0,fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);assert.ok(/^#[0-9a-f]{6}([0-9a-f]{2})?$/.test(this.fillStyle));this.calls++;this.hash=(Math.imul(this.hash,31)+Math.round(x*100)+Math.round(y*100)*7+Math.round(w*2)*13+Math.round(h*2)*17+parseInt(this.fillStyle.slice(1,7),16))|0;}});
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const rs=buildRegions({east,forest}),gs=groundRegions(rs),get=sampler(gs),source=makeMap({east,forest});
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const m=rs[regionAt(x,y)],t=get(x,y);assert.equal(tile(m,x,y),worldTile(source,x,y));cells++;
 if(t===T.river||t===T.pier||t===T.bridge){assert.equal(coastalPixel(get,x+.5,y+.5,t),null);assert.equal(coastMotion(mock(),get,x,y,t,9),0);protectedTiles++;}
 if(y>=126&&[T.sand,T.sea,T.path].includes(t)){for(const [u,v] of [[.03125,.03125],[.5,.5],[.96875,.96875]]){const c=coastalPixel(get,x+u,y+v,t);assert.ok(/^#[0-9a-f]{6}$/.test(c));assert.equal(c,coastalPixel(get,x+u,y+v,t));samples++;}
 if((x+y)%17===0){const c=mock(),d=mock();drawCoastCell(c,get,x,y,t);drawCoastCell(d,get,x,y,t);assert.equal(c.hash,d.hash);assert.ok(c.calls>0);draws+=c.calls;
 const f=mock(),g=mock();for(let p=0;p<24;p++){coastMotion(f,get,x,y,t,p);coastMotion(g,get,x,y,t,p);frames++;}assert.equal(f.hash,g.hash);draws+=f.calls;}}
 if(eventContains(x,y)){assert.equal(t,T.sand);assert.ok(canStand(m,x+.5,y+.5));const c=mock(),d=mock();drawCoastCell(c,get,x,y,t,false);drawCoastCell(d,get,x,y,t,true);assert.equal(c.hash,d.hash);assert.equal(c.calls,d.calls);event++;}
 }
 assert.ok(pathStrength(get,87.5,140.5)>pathStrength(get,87.5,162.5));
 assert.ok(pathStrength(get,87.5,140.5)>pathStrength(get,83.5,140.5));
 for(let x=0;x<W;x+=.5){const a=sandTone(x,150),b=sandTone(x,167.8);assert.ok(parseInt(a.slice(1,3),16)>parseInt(b.slice(1,3),16));}
 for(const p of PORTALS){const q=walk(gs,{region:p.from,x:p.x,y:p.y},p.dx*.35,p.dy*.35);assert.equal(q.region,p.to);portals++;}
}
assert.equal(cells,131040);assert.equal(event,3072);assert.ok(samples>0&&frames>0);console.log(JSON.stringify({cells,samples,event,draws,frames,protectedTiles,portals}));
