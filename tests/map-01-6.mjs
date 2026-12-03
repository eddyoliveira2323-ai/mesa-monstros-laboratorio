import assert from 'node:assert/strict';
import {W,H,T,TILE,POINTS,EVENT_ZONE,eventContains,makeMap,tile as worldTile} from '../mapa/map-01-5-1/model.mjs';
import {REGIONS,PORTALS,buildRegions,regionAt,tile,walk,canStand} from '../mapa/map-01-5-1/regions.mjs';
import {sampler} from '../mapa/map-01-5-1/sampler.mjs';
import {MODES,eligible,decoration,drawDecoration,drawVegetation} from '../mapa/map-01-6/vegetation.mjs';
let cells=0,event=0,protectedTiles=0,decorations=0,draws=0,portals=0;
const totals={},kinds={};
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const rs=buildRegions({east,forest}),get=sampler(rs),source=makeMap({east,forest});
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const id=regionAt(x,y),t=get(x,y);assert.equal(t,worldTile(source,x,y));cells++;
  const d=decoration(get,x,y),light=decoration(get,x,y,'light'),dense=decoration(get,x,y,'dense');
  assert.equal(decoration(get,x,y,'off'),null);assert.deepEqual(d,decoration(get,x,y));
  if(light)assert.deepEqual(light,d);if(d)assert.deepEqual(d,dense);
  if(eventContains(x,y)){assert.equal(dense,null);event++;}
  if(![T.grass,T.sand].includes(t)){assert.equal(dense,null);protectedTiles++;}
  if(!dense)continue;
  assert.ok(eligible(get,x,y));assert.ok(canStand(rs[id],x+.5,y+.5));decorations++;kinds[dense.kind]=(kinds[dense.kind]||0)+1;
  const c={fillStyle:'',fillRect(px,py,w,h){assert.ok(px>=x*TILE&&py>=y*TILE&&px+w<=(x+1)*TILE&&py+h<=(y+1)*TILE);assert.ok(/^#[0-9a-f]{6}([0-9a-f]{2})?$/.test(this.fillStyle));draws++;}};
  drawDecoration(c,dense);
 }
 for(const m of Object.values(rs)){
  const before=m.cells.slice(),mock={fillStyle:'',fillRect(){}};
  const results=MODES.map(mode=>drawVegetation(mock,m,get,mode));
  assert.equal(results[0].total,0);assert.ok(results[1].total<=results[2].total&&results[2].total<=results[3].total);
  assert.ok(results[2].total>0);assert.deepEqual(before,m.cells);
  if(!east&&forest==='improvised')totals[m.id]=results.map(q=>q.total);
 }
 for(const p of PORTALS){const q=walk(rs,{region:p.from,x:p.x,y:p.y},p.dx*.35,p.dy*.35);assert.equal(q.region,p.to);portals++;}
}
assert.equal(cells,131040);assert.equal(event,3072);assert.ok(Object.keys(kinds).length===7);console.log(JSON.stringify({cells,event,protectedTiles,decorations,draws,portals,totals,kinds}));
