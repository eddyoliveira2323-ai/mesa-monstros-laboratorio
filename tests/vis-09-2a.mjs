import assert from 'node:assert/strict';
import {ENVELOPE,OPTIONS,paintSilhouette,drawSmithy} from '../mapa/vis-09-2a/silhouette.mjs';
import {BUILDINGS} from '../mapa/hyb-02-4b/urban.mjs';
import {TILE} from '../mapa/map-01-5-1/model.mjs';
const lot=BUILDINGS.find(l=>l.id==='toren');
assert.equal(lot.w*TILE,ENVELOPE.width);assert.equal(lot.h*TILE,ENVELOPE.depth);
assert.equal((lot.ex-lot.x+.5)*TILE,ENVELOPE.doorX);
for(const mode of Object.keys(OPTIONS))for(const season of ['spring','summer','autumn','winter']){
 const draws=[];const c={fillStyle:'',fillRect(x,y,w,h){draws.push({x,y,w,h,color:this.fillStyle});}};
 paintSilhouette(c,mode,season);
 assert.ok(draws.length>100);
 for(const d of draws){assert.ok(d.w>0&&d.h>0);assert.ok(d.x>=0&&d.x+d.w<=88.0001);assert.ok(d.y>=-18&&d.y+d.h<=80.0001);}
 assert.ok(draws.some(d=>d.x<=44&&d.x+d.w>=44&&d.y>=51&&d.y+d.h>=76),'door anchor');
 assert.ok(draws.some(d=>d.x<=76&&d.x+d.w>=76&&d.y===OPTIONS[mode].chimneyTop),'chimney anchor');
 let saved=0,translated;const adapter={...c,save(){saved++;},restore(){saved--;},translate(x,y){translated=[x,y];}};
 assert.equal(drawSmithy(adapter,lot,season,mode),true);assert.equal(saved,0);assert.deepEqual(translated,[lot.x*TILE,lot.y*TILE]);
}
console.log('VIS-09.2A: 2 options × 4 seasons, bounds and anchors checked.');
