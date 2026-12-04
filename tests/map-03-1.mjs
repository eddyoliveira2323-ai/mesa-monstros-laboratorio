import assert from 'node:assert/strict';
import {T,TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,tile,route,canStand,START} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,buildingsFor} from '../mapa/map-02-10/urban.mjs';
import {plantRegions} from '../mapa/map-01-9f/distribution.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {treeNavigation} from '../mapa/map-01-9e/trees-drawn.mjs';
import {plazaNavigation} from '../mapa/map-02-10-1/decor.mjs';
import {landscapeNavigation} from '../mapa/map-02-10-3/landscape.mjs';
import {paintTavern,drawTavern,TAVERN_SIZE} from '../mapa/map-03-1/tavern.mjs';
import {layersFor} from '../mapa/map-03-1/world-view.mjs';
let checks=0,draws=0;const check=(v,m)=>{assert.ok(v,m);checks++};
const seasons=['spring','summer','autumn','winter'],images=[];
for(const s of seasons){
 const capture=()=>{const rows=[];paintTavern({fillStyle:'',fillRect(x,y,w,h){check([x,y,w,h].every(Number.isInteger)&&w>0&&h>0);check(x>=0&&x+w<=TAVERN_SIZE.w&&y>=TAVERN_SIZE.top&&y+h<=TAVERN_SIZE.base,'clipped '+[x,y,w,h]);rows.push([this.fillStyle,x,y,w,h]);draws++;}},s);return rows;};
 const a=capture();assert.deepEqual(a,capture());checks++;check(a.length>1000);images.push(a);
}
check(JSON.stringify(images[0])!==JSON.stringify(images[3]),'winter snow');
for(const opts of [{},{east:true,forest:'restored'}]){
 const o=plantRegions(prepareTown(buildRegions(opts))),g=groundRegions(o),n=landscapeNavigation(plazaNavigation(treeNavigation(o,g,true,true,false,new Map(),0),o,true,true,true),o,true);
 const l=buildingsFor(o.village).find(a=>a.id==='cora');check(l.w*TILE===TAVERN_SIZE.w&&l.h*TILE===TAVERN_SIZE.base);check((l.ex-l.x)*TILE+4===TAVERN_SIZE.door);
 check(canStand(n.village,l.ex+.5,l.ey+.5));check(route(n.village,START,{x:l.ex+.5,y:l.ey+.5}));
 for(let y=l.y;y<l.y+l.h;y++)for(let x=l.x;x<l.x+l.w;x++)check(tile(n.village,x,y)===T.building);
 check(layersFor(o.village).filter(a=>a.kind==='building').length===13);
 const c={fillStyle:'',fillRect(x,y,w,h){check(x>=l.x*TILE&&x+w<=(l.x+l.w)*TILE&&y>=l.y*TILE+TAVERN_SIZE.top&&y+h<=(l.y+l.h)*TILE);draws++;}};
 check(drawTavern(c,l,'spring'));
}
console.log(JSON.stringify({checks,draws,seasons:seasons.length,size:TAVERN_SIZE}));
