import assert from 'node:assert/strict';
import {T} from '../mapa/map-01-5-1/model.mjs';
import {SEASONS,groundCell,drawSeasonGround,makeBurst,particleAt,drawBursts,MAX_AGE} from '../mapa/map-01-8a/seasonal.mjs';
let ops=[],draws=0,frames=0,checks=0;
const c={fillStyle:'',globalAlpha:1,save(){},restore(){},fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);ops.push([this.fillStyle,x,y,w,h]);draws++;}};
const map={x:0,y:0,w:20,h:20,owns:(x,y)=>x>=0&&x<20&&y>=0&&y<20};
const sample=(x,y)=>x===0?T.river:y===0?T.path:T.grass;
const signatures=new Set();
for(const season of SEASONS){
 ops=[];const a=drawSeasonGround(c,map,sample,season);const signature=JSON.stringify(ops);signatures.add(signature);ops=[];assert.deepEqual(drawSeasonGround(c,map,sample,season),a);assert.equal(JSON.stringify(ops),signature);checks++;
 for(const t of [T.river,T.sea,T.path,T.plaza,T.field,T.sand,T.pier,T.bridge]){ops=[];assert.equal(groundCell(c,()=>t,4,4,season),0);assert.equal(ops.length,0);checks++;}
 for(const species of ['pine','oak','birch','willow','cherry-ornamental'])for(const scale of [3,4,5]){
 const tree={x:100,y:100,cellX:12,cellY:12,species,region:'forest'},b=makeBurst(tree,season,scale,360,1);
 assert.deepEqual(b,makeBurst(tree,season,scale,360,1));assert.ok(b.particles.length<=12);
 if(season==='winter')assert.ok(b.particles.some(p=>p.kind==='snow'));
 for(const t of [0,120,400,800,1099]){for(const p of b.particles){const q=particleAt(p,t);assert.ok(q&&q.y<=p.ground&&q.alpha>0&&q.alpha<=1);}assert.equal(drawBursts(c,[b],{x:0,y:0,z:5},360+t,'forest'),b.particles.length);frames++;}
 assert.equal(drawBursts(c,[b],{x:0,y:0,z:5},360+MAX_AGE,'forest'),0);assert.equal(drawBursts(c,[b],{x:0,y:0,z:5},359,'forest'),0);assert.equal(drawBursts(c,[b],{x:0,y:0,z:5},500,'farm'),0);checks+=3;
 }
}
assert.equal(signatures.size,4);assert.deepEqual(drawSeasonGround(c,map,sample,'winter',false),{cells:0,draws:0});
console.log(JSON.stringify({draws,frames,checks,groundVariants:signatures.size}));
