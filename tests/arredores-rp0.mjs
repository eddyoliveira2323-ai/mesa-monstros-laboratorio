import assert from 'node:assert/strict';
import * as A from '../mapa/construcoes-rp0/arredores.mjs';
import {BUILDINGS} from '../mapa/vis-09-2e-1/urban.mjs';
const cases=[[A.TOREN_HOME,A.drawTorenHome],[A.MARINA_HOME,A.drawMarinaHome],[A.KAEL_CABIN,A.drawKaelCabin],[A.MINE_ENTRANCE,A.drawMineEntrance]];
const seasons=['spring','summer','autumn','winter'];
let frames=0;
for(const [spec,draw] of cases){
 const lot=BUILDINGS.find(l=>l.id===spec.id);
 assert.deepEqual(Object.fromEntries(Object.keys(spec.lot).map(k=>[k,lot[k]])),spec.lot);
 assert.equal(draw({fillRect(){throw Error('Invalid lot was drawn');}},{...lot,ey:lot.ey+1}),false);
 const colors=[];
 for(const season of seasons)for(const night of [false,true])for(const decor of [false,true]){
  const values=[];
  const c={fillRect(x,y,w,h){
   assert.ok(x>=lot.x*8 && y>=lot.y*8 && x+w<=(lot.x+lot.w)*8 && y+h<=(lot.y+lot.h)*8,
    `${lot.id} outside lot: ${x},${y},${w},${h}`);
   values.push(this.fillStyle+'@'+[x,y,w,h]);
  }};
  assert.equal(draw(c,lot,season,{night,decor}),true);
  assert.ok(values.length>100);
  colors.push(values.join('/')); frames++;
 }
 assert.ok(new Set(colors).size>=4);
}
console.log(`${frames} native renders pass with preserved lot dimensions, anchor, night/decor and seasons.`);
