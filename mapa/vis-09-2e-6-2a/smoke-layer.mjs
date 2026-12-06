// VIS-09.2E.6.2A — readable, overlapping smoke puffs, no PNG or new timer.
import {FLUE} from '../vis-09-2e-2/roof-layer.mjs';
import {WIND} from '../vis-09-2e-6-2/smoke-layer.mjs';
export {WIND};
export const LIFE_MS=3000,EMIT_MS=500,STEP_MS=100;
const snap=n=>Math.round(n*2)/2;
const cache=new Map();
export function smokePuffs(time,lit=true,enabled=true,condition='sun'){
 if(!lit||!enabled)return [];
 const weather=Object.hasOwn(WIND,condition)?condition:'sun',phase=Math.floor(Math.max(0,Number.isFinite(time)?time:0)/STEP_MS)*STEP_MS%LIFE_MS;
 const key=weather+':'+phase;if(cache.has(key))return cache.get(key);
 const list=[];
 for(let n=5;n>=0;n--){
  const age=(phase%EMIT_MS+n*EMIT_MS)/LIFE_MS,idx=(Math.floor(phase/EMIT_MS)-n+6)%6;
  const x=snap(FLUE.axis+WIND[weather]*age**1.3+Math.sin(age*5+idx*1.7)*1.1*age);
  const y=snap(FLUE.top-.5-23*age),radius=snap(2.3+2.1*age);
  const alpha=Math.round(.85*(1-age)**1.05*255);
  if(alpha>=5)list.push(Object.freeze({x,y,radius,alpha,age}));
 }
 const out=Object.freeze(list);cache.set(key,out);return out;
}
const rectCache=new Map();
export function smokeRects(time,lit=true,enabled=true,condition='sun'){
 if(!lit||!enabled)return [];
 const weather=Object.hasOwn(WIND,condition)?condition:'sun',phase=Math.floor(Math.max(0,Number.isFinite(time)?time:0)/STEP_MS)*STEP_MS%LIFE_MS,key=weather+':'+phase;
 if(rectCache.has(key))return rectCache.get(key);
 const out=[];
 const hex=a=>Math.round(a).toString(16).padStart(2,'0');
 for(const p of smokePuffs(phase,true,true,weather)){
  const {x,y,radius:r,alpha,age}=p;
  for(let dy=-r;dy<r;dy+=.5){
   if(y+dy+.5>FLUE.top)continue;
   const half=Math.floor(Math.sqrt(Math.max(0,r*r-(dy+.25)**2))*2)/2;
   if(half<.5)continue;
   // A translucent cool-grey rim plus a lighter, denser core.
   // No black outline: old puffs disperse naturally, younger puffs overlap.
   out.push(Object.freeze([x-half,y+dy,half*2,.5,'#909894'+hex(alpha*.56)]));
   const core=Math.max(0,half-.5);
   if(core>=.5)out.push(Object.freeze([x-core,y+dy,core*2,.5,(dy<-.5?'#d6d8d1':'#c4c8c2')+hex(alpha*.86)]));
  }
 }
 const result=Object.freeze(out);rectCache.set(key,result);return result;
}
export function paintSmoke(c,x,y,time,lit=true,enabled=true,condition='sun'){
 const p=smokeRects(time,lit,enabled,condition);
 for(const [a,b,w,h,col] of p){c.fillStyle=col;c.fillRect(x+a,y+b,w,h);}
 return p.length;
}
