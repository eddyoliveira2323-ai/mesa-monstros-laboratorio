import assert from 'node:assert/strict';
import {DEFAULT_STATE, hairPal, shirtPal} from '../personagens/v1.0/palette.mjs';
import {drawSprite} from '../personagens/v1.0/renderer.mjs';
import {villageNpcPresets} from '../personagens/v1.0/data/npcs/village-initial.mjs';

function canvas() {
 const pixels = Array(32 * 40).fill(null), stack = [];
 let flipped = false;
 return {pixels, stack, clearRect() {pixels.fill(null);}, save() {stack.push(flipped);},
  restore() {flipped = stack.pop();}, translate() {}, scale(x) {if (x === -1) flipped = !flipped;},
  fillRect(x,y,w,h) {for (let dy=y;dy<y+h;dy++) for (let dx=x;dx<x+w;dx++) {
   assert.ok(dx>=0 && dx<32 && dy>=0 && dy<40, 'renderer clipped the sprite');
   pixels[dy*32+(flipped?31-dx:dx)]=this.fillStyle;
  }},
 };
}
assert.deepEqual(Object.keys(villageNpcPresets),['dona-cora','helena']);
const before = {...DEFAULT_STATE};
let pairs = 0;
for (const dir of ['down','up','left','right']) for(const [action,count] of [['idle',2],['walk',4]]) {
 for(let frame=0;frame<count;frame++) {
  const rendered = Object.values(villageNpcPresets).map(({appearance}) => {
   assert.ok(Object.isFrozen(appearance));
   const ctx = canvas(); drawSprite(ctx,dir,action,frame,appearance);
   assert.ok(ctx.pixels.some(p => hairPal[appearance.hairColor].includes(p)));
   assert.ok(ctx.pixels.some(p => shirtPal[appearance.shirt].includes(p)));
   assert.ok(ctx.pixels.slice(32*31,32*36).some(Boolean), 'feet should stay in the common anchor area');
   assert.equal(ctx.stack.length,0);
   return ctx.pixels;
  });
  assert.ok(rendered[0].filter((p,i) => p!==rendered[1][i]).length>70);
  pairs++;
 }
}
assert.deepEqual(DEFAULT_STATE,before);
console.log(`Dona Cora / Helena: ${pairs} distinct paired renders (four directions, idle and walk).`);
