import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {drawSprite} from '../personagens/v1.0/renderer.mjs';
import {villageCast} from '../personagens/v1.0/data/npcs/village-cast.mjs';
import {villageNpcPresets} from '../personagens/v1.0/data/npcs/village-initial.mjs';

const cast=[...Object.values(villageNpcPresets),...villageCast];
assert.equal(cast.length,15);
assert.equal(new Set(cast.map(a=>a.name)).size,cast.length);
const hashes=new Set();
let frames=0;
for(const {name,appearance} of cast)for(const dir of ['down','up','left','right'])for(const frame of [0,1,2,3]){
 const grid=Array(32*40).fill(null), stack=[];
 const ctx={flip:false,save(){stack.push(this.flip)},restore(){this.flip=stack.pop()},translate(){},scale(x){if(x===-1)this.flip=!this.flip},clearRect(x,y,w,h){assert.deepEqual([x,y,w,h],[0,0,32,40]);grid.fill(null)},fillRect(x,y,w,h){
  if(w===0||h===0)return;
  assert.ok(w>0&&h>0&&x>=0&&y>=0&&x+w<=32&&y+h<=40,`${name} ${dir} ${frame} extends beyond native raster`);
  for(let row=y;row<y+h;row++)for(let col=x;col<x+w;col++)grid[row*32+(this.flip?31-col:col)]=this.fillStyle;
 }};
 drawSprite(ctx,dir,'walk',frame,appearance);
 assert.ok(grid.filter(Boolean).length>120);
 assert.equal(stack.length,0);
 if(dir==='down'&&frame===0)hashes.add(createHash('sha256').update(JSON.stringify(grid)).digest('hex'));
 frames++;
}
assert.equal(hashes.size,15,'each character needs a distinct front appearance');
console.log(`15 visual presets, ${frames} frames in four directions, distinct front views.`);
