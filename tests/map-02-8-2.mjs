import assert from 'node:assert/strict';
import {PARTS,OPAQUE} from '../mapa/map-02-2/occlusion.mjs';
import {OAK,FAIR,TEST_POSITIONS,plazaLayers,plazaNavigation} from '../mapa/map-02-8-2/layout.mjs';
import * as old from '../mapa/map-02-7/layout.mjs';
import {SIZE,SEASONS,paintPart,targetsFor} from '../mapa/map-02-8-2/oak-art.mjs';
import {buildRegions,route,START,canStand} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown} from '../mapa/map-02-7/town.mjs';
let checks=0,ops=0;const check=(v,m)=>{assert.ok(v,m);checks++;};
const {w,h,ox,oy}=SIZE;
function raster(season,part){
 const data=new Uint8ClampedArray(w*h*4),colors=new Set();
 const c={fillStyle:'',fillRect(x,y,ww,hh){check([x,y,ww,hh].every(Number.isInteger)&&ww>0&&hh>0);check(x+ox>=0&&y+oy>=0&&x+ox+ww<=w&&y+oy+hh<=h,'clipped '+part+' '+[x,y,ww,hh]);ops++;colors.add(this.fillStyle);const col=this.fillStyle.slice(1);for(let j=y+oy;j<y+oy+hh;j++)for(let i=x+ox;i<x+ox+ww;i++){const k=(j*w+i)*4;data[k]=parseInt(col.slice(0,2),16);data[k+1]=parseInt(col.slice(2,4),16);data[k+2]=parseInt(col.slice(4,6),16);data[k+3]=col.length===8?parseInt(col.slice(6,8),16):255;}}};
 paintPart(c,season,part);let count=0;for(let i=3;i<data.length;i+=4)if(data[i])count++;
 return {data,count,colors:colors.size};
}
const evidence={};
for(const s of SEASONS){
 const masks={},parts={};
 for(const part of ['shadow',...PARTS]){
  const a=raster(s,part),b=raster(s,part);assert.deepEqual(a.data,b.data);checks++;
  parts[part]={pixels:a.count,colors:a.colors};if(part!=='shadow')masks[part]=a.data;
  if(s==='winter'&&['back','front'].includes(part))check(a.count===0);else check(a.count>100);
 }
 check(targetsFor(TEST_POSITIONS.front,masks).wood===1);
 check(Object.values(targetsFor(TEST_POSITIONS.side,masks)).every(x=>x===1));
 check(targetsFor(TEST_POSITIONS.trunk,masks).wood===.24);
 if(s!=='winter'){
  check(Object.values(targetsFor(TEST_POSITIONS.crown,masks)).some(x=>x<1));
  // Actual transparent openings in both foliage layers.
  for(const [x,y] of [[-40,-58],[-14,-48],[5,-53],[37,-77]]){const k=((y+oy)*w+x+ox)*4+3;check(masks.back[k]===0&&masks.front[k]===0,'foliage gap '+x+','+y);}
 }
 assert.deepEqual(targetsFor({...TEST_POSITIONS.crown,region:'farm'},masks),OPAQUE);checks++;
 evidence[s]=parts;
}
check(OAK===old.OAK&&FAIR===old.FAIR);assert.deepEqual(plazaLayers(),old.plazaLayers());checks++;
for(const options of [{},{east:true,forest:'restored'}]){
 const raw=prepareTown(buildRegions(options)),n=plazaNavigation(raw,raw,true,true,true),prior=old.plazaNavigation(raw,raw,true,true,true);
 assert.deepEqual(n.village.cells,prior.village.cells);checks++;
 for(const p of Object.values(TEST_POSITIONS))check(route(n.village,START,p));
 for(let y=FAIR.y;y<FAIR.y+FAIR.h;y++)for(let x=FAIR.x;x<FAIR.x+FAIR.w;x++)check(canStand(n.village,x+.5,y+.5));
}
console.log(JSON.stringify({checks,ops,evidence}));
