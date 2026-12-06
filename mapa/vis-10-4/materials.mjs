// VIS-10.4 — material finish over the approved D geometry.
// Rasterize the existing procedural artwork at 2 samples per world pixel.
// Only existing opaque pixels may be changed. No expanded footprint or new props.
import {paintLocal as base,DESIGN} from '../vis-10-3/stepped.mjs';
export const WIDTH=DESIGN.width*2,HEIGHT=(DESIGN.height-DESIGN.top)*2,TOP=DESIGN.top*2;
const mod=(x,n)=>(x%n+n)%n;
const hash=(x,y,s=0)=>((Math.imul(x+137,73856093)^Math.imul(y+211,19349663)^Math.imul(s+31,83492791))>>>0);
const stone=new Set(['#a29b8b','#969184','#78766b','#bcb29e','#858174','#666459','#676459','#69675d','#6c6a60','#b0a795','#77746a','#69675f','#c1b8a4','#b2aa97','#6c695f']);
const slate=new Set(['#4b6371','#59727f','#718995','#374d5b','#a7b7ba','#bac7c7','#d2dcd9','#829399']);
const timber=new Set(['#795e44','#594532','#46372b','#957452']);
const iron=new Set(['#4f585b','#bd9b5e']);
const glass=new Set(['#71848b','#a6b9bd','#4b5354','#373d40']);
export function materialAt(x,y,col){
 if(!col)return null;
 if(x>=46&&x<58&&y>=22&&y<37)return 'crest';
 if(slate.has(col))return 'slate';
 if(stone.has(col))return 'stone';
 if(timber.has(col))return 'wood';
 if(iron.has(col))return 'metal';
 if(glass.has(col))return 'window';
 return 'fixed';
}
const colorCache=new Map();
function tint(col,d,temperature=0){
 const key=col+':'+d+':'+temperature;
 if(colorCache.has(key))return colorCache.get(key);
 const n=parseInt(col.slice(1),16),clamp=v=>Math.max(0,Math.min(255,Math.round(v)));
 const a=clamp((n>>16)+d+temperature),b=clamp(((n>>8)&255)+d),c=clamp((n&255)+d-temperature);
 const out='#'+[a,b,c].map(v=>v.toString(16).padStart(2,'0')).join('');colorCache.set(key,out);return out;
}
export function sourcePixels(season='spring'){
 const p=Array(WIDTH*HEIGHT).fill(null);
 base({fillStyle:'',fillRect(x,y,w,h){
  for(let yy=Math.ceil(y*2-.5);yy<(y+h)*2-.5;yy++)for(let xx=Math.ceil(x*2-.5);xx<(x+w)*2-.5;xx++){
   if(xx>=0&&xx<WIDTH&&yy>=TOP&&yy<TOP+HEIGHT)p[(yy-TOP)*WIDTH+xx]=this.fillStyle;
  }
 }},season);return p;
}
function finish(p,xx,yy,season){
 const index=(yy-TOP)*WIDTH+xx,old=p[index],x=(xx+.5)/2,y=(yy+.5)/2,m=materialAt(x,y,old);
 if(!m||m==='fixed'||m==='crest')return old;
 const get=(dx,dy)=>xx+dx>=0&&xx+dx<WIDTH&&yy+dy>=TOP&&yy+dy<TOP+HEIGHT?p[(yy+dy-TOP)*WIDTH+xx+dx]:null;
 let delta=0,temp=0;
 if(m==='stone'){
  // Block-scale tonal variation, edge bevels and contact shading, not random speckles.
  const upper=x>=30&&x<74,ox=upper?30:0,oy=upper?-3:28;
  const row=Math.floor((y-oy-5)/6),shift=mod(row,2)===0?5:10;
  const block=Math.floor((x-ox-shift)/13),n=hash(block,row,upper?1:2);
  delta=[-8,-4,0,4,8][n%5];temp=(n%3)-1;
  if(old==='#a29b8b'||old==='#969184'){
   if(get(0,-1)==='#858174')delta+=13;
   if(get(0,1)==='#858174')delta-=11;
   if(get(-1,0)==='#858174')delta+=6;
   if(get(1,0)==='#858174')delta-=5;
   // Darker immediately below the roof and around the centre/wing junction.
   if(upper&&y<10||!upper&&y<37)delta-=8;
   if(!upper&&((x>=24&&x<30)||(x>=74&&x<80)))delta-=6;
   if(y>=65)delta-=6;
   const grain=hash(Math.floor(x/2),Math.floor(y/1.5),3)%17;
   if(grain===0)delta-=3;else if(grain===1)delta+=3;
  }else if(old==='#858174')delta-=5;
 }else if(m==='slate'){
  const upper=y<0||x>=27&&x<77&&y<6,ox=upper?27:0,oy=upper?-28:0;
  const row=Math.floor((y-oy)/4),u=x-ox+mod(row,2)*4,tile=Math.floor(u/8),n=hash(tile,row,upper?7:8);
  delta=[-10,-5,0,5,9][n%5];temp=-1;
  if(old==='#374d5b'||old==='#829399')delta-=5;
  else if(old==='#718995'||old==='#d2dcd9')delta+=5;
  else{
   if(mod(y-oy,4)>2.75)delta-=5;
   if(mod(u,8)<1)delta+=4;
   if(!upper&&((x>=21&&x<28)||(x>=75&&x<82)))delta-=9;
   if(season==='winter')delta+=3;
  }
 }else if(m==='wood'){
  if(y>=DESIGN.door.y&&x>=DESIGN.door.x&&x<DESIGN.door.x+DESIGN.door.w){
   const board=Math.floor((x-DESIGN.door.x-2)/3.5),n=hash(board,0,11);
   delta=[-10,-4,4,8][n%4];temp=2;
   if(old==='#795e44'){
    if(get(-1,0)==='#594532'||get(-1,0)==='#46372b')delta+=11;
    if(get(1,0)==='#594532'||get(1,0)==='#46372b')delta-=9;
    if(mod(xx+board*3,7)===0)delta-=4;
    if(y<DESIGN.door.y+2||y>DESIGN.door.y+20)delta-=6;
   }
  }else delta=mod(xx,12)<6?5:-4;
 }else if(m==='metal'){
  if(old==='#4f585b'){
   delta=get(0,-1)!==old?17:get(0,1)!==old?-12:2;
   const d=DESIGN.door;
   if([d.x+2.5,d.x+5.5,d.x+10.5,d.x+13.5].some(q=>Math.abs(x-q)<.5)&&[d.y+4.75,d.y+15.75].some(q=>Math.abs(y-q)<.5))delta+=26;
  }else delta=get(0,-1)!==old?14:-6;
 }else if(m==='window'){
  if(old==='#71848b')delta=get(0,-1)!==old?-14:y%4<1?5:0;
  else if(old==='#a6b9bd')delta+=7;
  else delta-=5;
 }
 return delta===0&&temp===0?old:tint(old,delta,temp);
}
const cache=new Map();
export function materialOverlay(season='spring'){
 if(cache.has(season))return cache.get(season);
 const p=sourcePixels(season),out=[];
 for(let yy=TOP;yy<TOP+HEIGHT;yy++){
  let start=0,last=null;
  for(let xx=0;xx<=WIDTH;xx++){
   let col=null;
   if(xx<WIDTH){const old=p[(yy-TOP)*WIDTH+xx],next=finish(p,xx,yy,season);if(old&&next!==old)col=next;}
   if(col!==last){if(last)out.push(Object.freeze([start/2,yy/2,(xx-start)/2,.5,last]));start=xx;last=col;}
  }
 }
 const result=Object.freeze(out);cache.set(season,result);return result;
}
export function paintMaterials(c,season='spring'){for(const [x,y,w,h,col] of materialOverlay(season)){c.fillStyle=col;c.fillRect(x,y,w,h);}}
