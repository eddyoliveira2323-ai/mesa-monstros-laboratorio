import assert from 'node:assert/strict';
import {createEffect,sampleEffect,paintEffect} from '../personagens/combate-c2-5-1/effects.mjs';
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
// Relative to the previous version: more painted pixels and longer readable impact.
console.log(JSON.stringify({cases,samples,paints}));

import {createEffect as priorPlan,sampleEffect as priorSample,paintEffect as priorPaint} from '../personagens/combate-c2-5/effects.mjs';
function area(paint,p,s){const pts=new Set;const c={canvas:{width:1400,height:600},clearRect(){pts.clear()},fillRect(x,y,w,h){for(let yy=Math.floor(y);yy<y+h;yy++)for(let xx=Math.floor(x);xx<x+w;xx++)if(xx>=0&&yy>=0&&xx<1400&&yy<600)pts.add(yy*1400+xx)}};paint(c,p,s);return pts.size;}
let comparisons=0;
for(const kind of ['arrow','cast','heal'])for(const size of [22,32,48,64,88]){const a=priorPlan(kind,{x:200,y:220},{x:900,y:230},size,[160,220,240,130,240],3),b=createEffect(kind,{x:200,y:220},{x:900,y:230},size,[160,220,240,130,240],3);assert.ok(b.impact>a.impact&&b.flight>=a.flight);for(const phase of ['flight','impact']){const t=p=>phase==='flight'?p.release+p.flight*.5:p.arrival+p.impact*.5;assert.ok(area(paintEffect,b,sampleEffect(b,t(b)))>area(priorPaint,a,priorSample(a,t(a))));comparisons++;}}
assert.equal(comparisons,30);console.log(JSON.stringify({comparisons}));
