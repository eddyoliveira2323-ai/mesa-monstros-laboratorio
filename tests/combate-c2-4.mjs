import assert from 'node:assert/strict';
import {createStrikePlan,createSwapPlan,sampleStrike,sampleSwap} from '../personagens/combate-c2-4/motion.mjs';
function run(){
let attack=0,swap=0,samples=0,detours=0,fail=[];
for(const [w,h] of [[280,300],[350,300],[700,178],[1240,360],[1780,650]]){const s=Math.max(22,Math.min(88,Math.floor((h*.30-19)/1.40),Math.floor(w*.115))),bounds={left:s*.48,right:w-s*.48,top:s*.65,bottom:h-s*.04};
const A=[[13,18],[13,50],[13,82],[34,34],[34,66]].map(([x,y])=>({x:w*x/100,y:h*y/100+s*.40})),B=[[66,34],[66,66],[87,50]].map(([x,y])=>({x:w*x/100,y:h*y/100+s*.10})),all=[...A,...B];
for(const a of A)for(const b of B){const obs=all.filter(x=>x!==a);const p=createStrikePlan(a,b,s,[130,180,110,180,220],obs,bounds);if(!p){fail.push({type:"attack",w,h,a,b,s});continue;}if(p.path.points.length>2)detours++;for(let t=0;t<p.total;t+=10){const q=sampleStrike(p,t);if(obs.some(o=>Math.hypot(a.x+q.x-o.x,a.y+q.y-o.y)<p.r-1e-5))throw Error("collision");samples++;}attack++;}
for(let i=0;i<5;i++)for(let j=i+1;j<5;j++){const a=A[i],b=A[j],obs=all.filter(x=>x!==a&&x!==b),p=createSwapPlan(a,b,s,obs,bounds);if(!p){fail.push({type:"swap",w,h,i,j,s});continue;}for(let t=0;t<=p.total;t+=10){const [x,y]=sampleSwap(p,t);const aa={x:a.x+x.x,y:a.y+x.y},bb={x:b.x+y.x,y:b.y+y.y};if(Math.hypot(aa.x-bb.x,aa.y-bb.y)<p.r-1e-5||obs.some(o=>Math.min(Math.hypot(aa.x-o.x,aa.y-o.y),Math.hypot(bb.x-o.x,bb.y-o.y))<p.r-1e-5))throw Error("swap collision");samples++;}const end=sampleSwap(p,p.total);if(!end.every(x=>x.done)||Math.hypot(a.x+end[0].x-b.x,a.y+end[0].y-b.y)>1e-6)throw Error("end");swap++;}
}
return {attack,swap,samples,detours,fail};
}
const r=run();assert.deepEqual(r.fail,[]);assert.equal(r.attack,75);assert.equal(r.swap,50);assert.equal(r.samples,24537);assert.equal(r.detours,31);console.log(JSON.stringify(r));
