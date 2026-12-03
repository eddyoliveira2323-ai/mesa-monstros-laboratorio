import assert from 'node:assert/strict';
import {T,TILE,W,H} from '../mapa/map-00/model.mjs';
import {buildRegions,regionAt,tile,PORTALS,walk,canStand} from '../mapa/map-00-2-1/regions.mjs';
import {groundRegions} from '../mapa/map-01-1/inspection.mjs';
import {MODES,sampler,noise,grassColor,trailWeight,surfaceColor,drawSurfaceCell,isGrass} from '../mapa/map-01-2/surface.mjs';
import {drawNaturalGround} from '../mapa/map-01-2/natural.mjs';
import {drawNaturalGround as previousGround} from '../mapa/map-01-1/natural.mjs';
let cells=0,samples=0,edges=0,passes=0,draws=0,portals=0,oldMatches=0;
const ctx=()=>({fillStyle:'',calls:0,hash:0,fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);assert.ok(/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(this.fillStyle));this.calls++;this.hash=(Math.imul(this.hash,31)+Math.round(x*2)+Math.round(y*2)*7+Math.round(w*2)*13+Math.round(h*2)*17+parseInt(this.fillStyle.slice(1,7),16))|0;}});
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const original=buildRegions({east,forest}),maps=groundRegions(original),get=sampler(maps);
 for(const m of Object.values(maps)){const before=m.cells.slice();for(let y=m.y;y<m.y+m.h;y++)for(let x=m.x;x<m.x+m.w;x++)if(m.owns(x,y)){
  const t=tile(m,x,y);assert.equal(get(x,y),t);cells++;
  for(const [dx,dy] of [[1,0],[0,1]])if(regionAt(x+dx,y+dy)&&regionAt(x+dx,y+dy)!==m.id){const a=trailWeight(get,x+.5+dx*.5-1e-5,y+.5+dy*.5-1e-5),b=trailWeight(get,x+.5+dx*.5+1e-5,y+.5+dy*.5+1e-5);assert.ok(Math.abs(a-b)<.001);edges++;}
  if((isGrass(t)||t===T.path)&&(x+y)%11===0){for(const mode of MODES.slice(0,3)){const a=surfaceColor(get,x+.5,y+.5,mode);assert.equal(a,surfaceColor(get,x+.5,y+.5,mode));assert.ok(/^#[0-9a-f]{6}$/.test(a));samples++;}
   if(t===T.path){assert.ok(trailWeight(get,x+.5,y+.5)>.8);assert.equal(surfaceColor(get,x+.5,y+.5,'grass'),grassColor(x+.5,y+.5));}
  }
 }
 // Full refined passes on one map state, previous parity for every state.
 if(!east&&forest==='improvised')for(const mode of MODES){const c=ctx(),n=drawNaturalGround(c,m,false,false,original[m.id],mode,get);assert.ok(n>0&&c.calls>=n);draws+=c.calls;passes++;}
 const c=ctx(),d=ctx();assert.equal(drawNaturalGround(c,m,false,false,original[m.id],'previous',get),previousGround(d,m,false,false,original[m.id]));assert.equal(c.calls,d.calls);assert.equal(c.hash,d.hash);oldMatches++;
 assert.deepEqual(m.cells,before);
 }
 for(const p of PORTALS){const q=walk(maps,{region:p.from,x:p.x,y:p.y},p.dx*.35,p.dy*.35);assert.equal(q.region,p.to);assert.ok(canStand(maps[q.region],q.x,q.y));portals++;}
}
assert.equal(cells,108000);assert.ok(edges>0&&samples>0);console.log(JSON.stringify({cells,samples,edges,passes,draws,portals,oldMatches}));
