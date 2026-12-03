import assert from 'node:assert/strict';
import {T,TILE,W,H,POINTS} from '../mapa/map-00/model.mjs';
import {buildRegions,regionAt,tile,walk,PORTALS,camera,canStand} from '../mapa/map-01-3/regions.mjs';
import {groundRegions} from '../mapa/map-01-3/inspection.mjs';
import {sampler} from '../mapa/map-01-3/sampler.mjs';
import {drySquares,shoreDistance,depthBand,drawRiverCell,drawRiverBank,basin,flow,riverMotion} from '../mapa/map-01-4/hydro.mjs';
import {drawNaturalGround,drawWater} from '../mapa/map-01-4/natural.mjs';
import {drawNaturalGround as oldGround} from '../mapa/map-01-2/natural.mjs';
let cells=0,river=0,depths=0,seams=0,draws=0,frames=0,portals=0,oldMatches=0;
const ctx=()=>({fillStyle:'',calls:0,hash:0,fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);assert.ok(/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(this.fillStyle));this.calls++;this.hash=(Math.imul(this.hash,31)+Math.round(x*100)+Math.round(y*100)*7+Math.round(w*2)*13+Math.round(h*2)*17+parseInt(this.fillStyle.slice(1,7),16))|0;},save(){},restore(){},translate(){},scale(){}});
assert.equal(basin(29,68),'farm-lake');assert.equal(basin(116,16),'mine-lake');assert.equal(basin(132,90),'river');assert.equal(flow(60,30).dx,1);assert.equal(flow(132,90).dy,1);assert.equal(flow(29,68).dy,0);
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const rs=buildRegions({east,forest}),gs=groundRegions(rs),get=sampler(gs);
 for(const m of Object.values(gs)){const before=m.cells.slice();
 for(let y=m.y;y<m.y+m.h;y++)for(let x=m.x;x<m.x+m.w;x++)if(m.owns(x,y)){cells++;const t=tile(m,x,y);if(t!==T.river)continue;river++;const dry=drySquares(get,x,y);
 for(const [u,v] of [[.0625,.0625],[.5,.5],[.9375,.9375]]){const d=shoreDistance(dry,x+u,y+v),b=depthBand(dry,x+u,y+v);assert.ok(d>=0&&d<=2.5&&b>=0&&b<=5);depths++;}
 for(const [dx,dy] of [[1,0],[0,1]])if(regionAt(x+dx,y+dy)!==m.id&&get(x+dx,y+dy)===T.river){const xx=x+.5+dx*.5,yy=y+.5+dy*.5,d2=drySquares(get,x+dx,y+dy);assert.ok(Math.abs(shoreDistance(dry,xx,yy)-shoreDistance(d2,xx,yy))<1e-8);assert.equal(depthBand(dry,xx,yy),depthBand(d2,xx,yy));seams++;}
 if((x+y)%7===0){const c=ctx(),d=ctx();assert.equal(drawRiverCell(c,get,x,y),drawRiverCell(d,get,x,y));assert.equal(c.hash,d.hash);draws+=c.calls;const f=ctx();for(let p=0;p<24;p++)riverMotion(f,x,y,p);draws+=f.calls;}
 }
 const c=ctx(),d=ctx();assert.equal(drawNaturalGround(c,m,false,false,rs[m.id],'previous',get,'previous'),oldGround(d,m,false,false,rs[m.id],'previous',get));assert.equal(c.calls,d.calls);assert.equal(c.hash,d.hash);oldMatches++;
 if(!east&&forest==='improvised'){const q=ctx();assert.ok(drawNaturalGround(q,m,false,false,rs[m.id],'combined',get,'refined')>0);draws+=q.calls;}
 for(const p of POINTS.filter(p=>regionAt(p.x,p.y)===m.id&&['farmpond','forestlake','forestbridge','westbridge','pier'].includes(p.id))){for(const [w,h] of [[390,550],[1366,650],[1920,900]])for(const z of [.75,2,2.5]){const v=camera(w,h,m,{x:p.x+.5,y:p.y+.5},z),a=ctx(),b=ctx(),f=ctx();const one=drawWater(a,m,v,w,h,0,true,'refined'),two=drawWater(b,m,v,w,h,720,true,'refined'),off=drawWater(f,m,v,w,h,720,false,'refined');assert.equal(one.count,two.count);assert.equal(one.freshwater,two.freshwater);assert.equal(one.phase,0);assert.equal(two.phase,6);assert.equal(off.phase,0);assert.equal(a.hash,f.hash);assert.ok(one.freshwater<=one.count);frames++;}}
 assert.deepEqual(m.cells,before);
 }
 for(const p of PORTALS){const q=walk(gs,{region:p.from,x:p.x,y:p.y},p.dx*.35,p.dy*.35);assert.equal(q.region,p.to);assert.ok(canStand(gs[q.region],q.x,q.y));portals++;}
}
assert.equal(cells,108000);assert.ok(seams>0&&river>0&&draws>0);console.log(JSON.stringify({cells,river,depths,seams,draws,frames,portals,oldMatches}));
