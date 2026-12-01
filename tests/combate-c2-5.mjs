import assert from 'node:assert/strict';
import {createEffect,sampleEffect,paintEffect} from '../personagens/combate-c2-5/effects.mjs';
let cases=0,samples=0,paints=0;
for(const kind of ['arrow','cast','heal'])for(const size of [22,32,48,64,88])for(const dx of [-500,-50,0,50,500])for(const dy of [-90,0,90]){
 const times=kind==='heal'?[150,180,320,150,240]:[160,220,240,130,240],contact=kind==='heal'?2:3;
 const p=createEffect(kind,{x:600,y:200},{x:600+dx,y:200+dy},size,times,contact);
 const release=sampleEffect(p,p.release),arrival=sampleEffect(p,p.arrival);assert.equal(release.phase,p.flight?'flight':'impact');assert.equal(release.frame,contact);assert.equal(arrival.phase,'impact');assert.equal(arrival.x,p.to.x);assert.equal(arrival.y,p.to.y);assert.equal(sampleEffect(p,p.total).done,true);
 for(let t=0;t<=p.total;t+=10){const s=sampleEffect(p,t);assert.ok(s.frame>=0&&s.frame<times.length);if(['charge','flight','impact'].includes(s.phase)){assert.ok(Number.isFinite(s.x)&&Number.isFinite(s.y));}samples++;}
 const c={canvas:{width:1200,height:400},clearRect(){},fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);paints++;}};
 for(const time of [0,p.release,p.release+p.flight/2,p.arrival,p.arrival+p.impact/2,p.total])paintEffect(c,p,sampleEffect(p,time));
 cases++;
}
console.log(JSON.stringify({cases,samples,paints}));
