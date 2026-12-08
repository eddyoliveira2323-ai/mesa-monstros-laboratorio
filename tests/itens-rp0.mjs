import assert from 'node:assert/strict';
import {ITEM_ICONS, ITEM_ICON_SIZE, itemIcon, drawItemIcon} from '../personagens/itens-rp0/icons.mjs';

const expected = {
 fazenda:['turnip_seed','turnip','chicken_feed','egg','hay','milk'],
 materiais:['wood','iron'],
 pesca:['lambari','carpa','bagre'],
};
assert.equal(ITEM_ICON_SIZE,16);
assert.deepEqual(new Set(ITEM_ICONS.map(x=>x.id)),new Set(Object.values(expected).flat()));
const occupied = [];
for (const [group, ids] of Object.entries(expected)) {
 assert.deepEqual(ITEM_ICONS.filter(e=>e.group===group).map(e=>e.id), ids);
 for (const id of ids) {
  const e=itemIcon(id);
  assert.ok(Object.isFrozen(e) && Object.isFrozen(e.rows) && Object.isFrozen(e.colors));
  assert.ok(e.rows.length>0 && e.rows.length<=ITEM_ICON_SIZE);
  assert.ok(e.rows.every(r=>r.length===ITEM_ICON_SIZE));
  const used=new Set(e.rows.join('').replaceAll('.',''));
  assert.ok(used.size>=4 && used.has('x'));
  for (const c of used) assert.match(e.colors[c],/^#[0-9a-f]{6}$/);
  const draw=(x,y,scale)=>{
   const pixels=[];
   const ctx={fillStyle:'#000000',fillRect(...r){pixels.push([...r,this.fillStyle]);}};
   assert.equal(drawItemIcon(ctx,id,{x,y,scale}),true);
   assert.equal(ctx.fillStyle,'#000000');
   return pixels;
  };
  const p=draw(0,0,1);
  assert.ok(p.length>=30 && p.length<=150);
  assert.ok(p.every(([x,y,w,h])=>w===1&&h===1&&x>=0&&x<16&&y>=0&&y<16));
  assert.equal(new Set(p.map(([x,y])=>x+':'+y)).size,p.length);
  assert.deepEqual(draw(3,5,3),p.map(([x,y,w,h,c])=>[x*3+3,y*3+5,w*3,h*3,c]));
  occupied.push(e.rows.map(r=>r.replace(/[^.]/g,'1')).join(''));
 }
}
assert.equal(new Set(occupied).size,ITEM_ICONS.length,'the icons use distinct silhouettes');
assert.equal(itemIcon('toString'),null);
for (const args of [['not-real',{}],['egg',{scale:0}],['egg',{scale:2.2}],['egg',{x:Infinity}]]){
 const ctx={fillRect(){assert.fail('invalid data must not paint');}};
 assert.equal(drawItemIcon(ctx,...args),false);
}
console.log('Itens RP-0: 11 silhuetas únicas; paleta, limites, escala, deslocamento e entradas inválidas verificados.');
