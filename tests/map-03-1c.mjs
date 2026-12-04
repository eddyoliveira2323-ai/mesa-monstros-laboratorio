import assert from 'node:assert/strict';
import {T,TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,tile} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,CORE,drawUrbanFloor as prior} from '../mapa/map-02-10/urban.mjs';
import {drawUrbanFloor} from '../mapa/map-03-1c/paving.mjs';
const w=CORE.w*TILE,h=CORE.h*TILE,x0=CORE.x*TILE,y0=CORE.y*TILE;
const capture=(fn,m,season,style,enabled=true)=>{
 const mask=new Uint8Array(w*h),colors=new Set();let calls=0,checksum=0;
 const count=fn({fillStyle:'',fillRect(x,y,ww,hh){assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&ww>0&&hh===1);assert.ok(x>=x0&&y>=y0&&x+ww<=x0+w&&y+hh<=y0+h);colors.add(this.fillStyle);calls++;for(let j=0;j<ww;j++){const i=(y-y0)*w+x-x0+j;assert.equal(mask[i],0);mask[i]=1;assert.ok([T.grass,T.path,T.plaza].includes(tile(m,(x+j+.5)/TILE,(y+.5)/TILE)));}for(const ch of this.fillStyle)checksum=(Math.imul(checksum,31)+ch.charCodeAt(0))|0;checksum=(Math.imul(checksum,31)+x+y+ww)|0;}},m,season,style,false,enabled);
 return {mask,colors:[...colors].sort(),calls,checksum,count};
};
for(const opts of [{},{east:true,forest:'restored'}]){
 const m=prepareTown(buildRegions(opts)).village;
 const old=capture(prior,m,'spring','earth');
 for(const season of ['spring','summer','autumn','winter'])for(const style of ['earth','stone']){
  const a=capture(drawUrbanFloor,m,season,style);
  assert.deepEqual(a.mask,old.mask);assert.equal(a.count,old.count);assert.ok(a.colors.length>=10);
  const previous=capture(prior,m,season,style),off=capture(drawUrbanFloor,m,season,style,false);assert.deepEqual(previous,off);assert.notEqual(a.checksum,previous.checksum);
  if(season==='spring'&&style==='earth')assert.deepEqual(a,capture(drawUrbanFloor,m,season,style));
  console.log(JSON.stringify({season,style,opts,cells:a.count,pixels:a.mask.reduce((x,y)=>x+y,0),colors:a.colors.length,calls:a.calls}));
 }
}
assert.equal(drawUrbanFloor({}, {id:'forest'},'spring'),0);
