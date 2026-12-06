// VIS-09.2E.6.2 — deterministic chimney smoke; independent of fire and ambient renderers.
import {FLUE} from '../vis-09-2e-2/roof-layer.mjs';
export const LIFE_MS=3200,EMIT_MS=800,STEP_MS=100;
export const WIND=Object.freeze({sun:5,'partly-cloudy':6,cloudy:5,rain:7,storm:16,wind:18,fog:3,snow:5,blizzard:17});
const snap=n=>Math.round(n*2)/2;
const cache=new Map();
export function smokePuffs(time,lit=true,enabled=true,condition='sun'){
 if(!lit||!enabled)return [];
 const t=Math.floor(Math.max(0,Number.isFinite(time)?time:0)/STEP_MS)*STEP_MS;
 const weather=Object.hasOwn(WIND,condition)?condition:'sun',phase=t%LIFE_MS,k=weather+':'+phase;
 if(cache.has(k))return cache.get(k);
 const list=[];
 // Steady-state preview: oldest puffs first, four simultaneous puffs at most.
 for(let n=3;n>=0;n--){
  const age=(phase%EMIT_MS+n*EMIT_MS)/LIFE_MS,idx=(Math.floor(phase/EMIT_MS)-n+4)%4;
  const x=snap(FLUE.axis+WIND[weather]*age**1.3+Math.sin(age*5+idx*1.7)*1.25*age);
  const y=snap(FLUE.top-1-26*age);
  const radius=snap(1.5+2.5*age),alpha=Math.max(0,Math.round((.68*(1-age)**1.25)*255));
  if(alpha<5)continue;
  list.push(Object.freeze({x,y,radius,alpha,age}));
 }
 const out=Object.freeze(list);cache.set(k,out);return out;
}
export function smokeRects(time,lit=true,enabled=true,condition='sun'){
 const out=[];
 for(const p of smokePuffs(time,lit,enabled,condition)){
  const {x,y,radius:r,alpha}=p;
  const hex=a=>Math.round(a).toString(16).padStart(2,'0');
  // Pixel stepped silhouette: avoid an opaque circle or a blurred PNG.
  for(let dy=-r;dy<r;dy+=.5){
   const half=Math.floor(Math.sqrt(Math.max(0,r*r-(dy+.25)**2))*2)/2;
   if(half<.5||y+dy+.5>FLUE.top)continue;
   out.push([x-half,y+dy,half*2,.5,'#898e89'+hex(alpha*(dy<0?.86:1))]);
  }
 }
 return out;
}
export function paintSmoke(c,x,y,time,lit=true,enabled=true,condition='sun'){
 const p=smokeRects(time,lit,enabled,condition);
 for(const [a,b,w,h,col] of p){c.fillStyle=col;c.fillRect(x+a,y+b,w,h);}
 return p.length;
}
