import assert from 'node:assert/strict';
import {createStrikePlan,sampleStrike} from '../personagens/combate-c2-3/motion.mjs';
let cases=0,samples=0;
for(const [w,h] of [[280,300],[350,300],[700,178],[1240,360],[1780,650]]){
 const size=Math.max(22,Math.min(88,Math.floor((h*.30-19)/1.40),Math.floor(w*.115)));
 for(const [ax,ay] of [[13,18],[13,50],[13,82],[34,34],[34,66]])for(const [ex,ey] of [[66,34],[66,66],[87,50]]){
 const plan=createStrikePlan({x:w*ax/100,y:h*ay/100},{x:w*ex/100,y:h*ey/100-size*.25},size,[130,180,110,180,220]);let phases=new Set,hit=false;
 for(let time=0;time<=plan.total;time+=10){const p=sampleStrike(plan,time);assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=-.001&&p.x<=plan.goal.x+.01);phases.add(p.phase);if(p.phase==='strike'&&p.frame===2)hit=true;samples++;}
 const end=sampleStrike(plan,plan.total+1);assert.ok(end.done&&end.x===0&&end.y===0&&hit&&phases.size>=7);cases++;
 }}
assert.equal(cases,75);assert.equal(samples,20719);console.log(JSON.stringify({cases,samples}));
