import assert from 'node:assert/strict';import {NODES,start,current,choose,back} from '../personagens/mesa-m1-2-3/dialogue.mjs';
let paths=0,transitions=0,rejections=0;
function visit(s){const n=current(s);assert.ok(Object.isFrozen(s)&&Object.isFrozen(s.history)&&Object.isFrozen(n));assert.ok(n.text.every(t=>t.length>0));assert.equal(new Set(n.choices.map(c=>c.id)).size,n.choices.length);
 if(!n.choices.length){assert.equal(s.node,'end');assert.equal(s.history.length,4);let b=s;while(b.history.length)b=back(b);assert.deepEqual(b,start());paths++;return;}
 for(const c of n.choices){assert.ok(Object.hasOwn(NODES,c.to));const next=choose(s,c.id);assert.deepEqual(back(next),s);assert.notEqual(next,s);transitions++;visit(next);}
}
visit(start());assert.equal(paths,6);assert.deepEqual(back(start()),start());
for(const [s,id] of [[start(),'invalid'],[start(),'continue'],[choose(start(),'wager'),'farm']]){assert.throws(()=>choose(s,id));rejections++;}
assert.throws(()=>current({node:'toString'}));rejections++;console.log(JSON.stringify({paths,transitions,rejections}));
