import assert from 'node:assert/strict';
import {villageFauna,drawVillageAnimal} from '../personagens/v1.0/data/animals/village-fauna.mjs';
assert.deepEqual(villageFauna.map(({id})=>id),['galinha','lobo','cervo','javali','urso']);
function render(species,direction,frame) {
 let stack=[],pixels=new Map();
 const ctx={fillStyle:'',globalAlpha:.8,
 save(){stack.push([this.fillStyle,this.globalAlpha]);},
 restore(){[this.fillStyle,this.globalAlpha]=stack.pop();},
 fillRect(x,y,w,h) {
  assert.equal(w,2); assert.equal(h,2);
  assert.match(this.fillStyle,/^#[\da-f]{6}$/i);
  assert.ok(this.globalAlpha>0&&this.globalAlpha<=.8);
  pixels.set(`${x},${y}`,this.fillStyle);
 }};
 drawVillageAnimal(ctx,species.id,100,100,{direction,frame,scale:2});
 assert.equal(stack.length,0);assert.equal(ctx.globalAlpha,.8);
 return pixels;
}
for(const species of villageFauna){
 assert.ok(Object.isFrozen(species)); assert.ok(species.pixels.length>55);
 const right=render(species,'right',0),left=render(species,'left',0),idle=render(species,'right',1);
 assert.equal(right.size,left.size);
 assert.deepEqual([...right.keys()],[...idle.keys()]);
 let bottom=0;
 for(const [key,color] of right){
  const [x,y]=key.split(',').map(Number);
  assert.ok(y>=100-species.height*2&&y<=98);
  assert.ok(x>=100-species.width&&x<=98+species.width);
  assert.equal(left.get(`${198-x},${y}`),color);
  bottom=Math.max(bottom,y);
 }
 assert.equal(bottom,98);
}
assert.throws(()=>drawVillageAnimal({},'unknown',0,0),/Unknown/);
console.log('Five animals: mirrored renders, same idle silhouettes, preserved baselines/context, no clipping.');
