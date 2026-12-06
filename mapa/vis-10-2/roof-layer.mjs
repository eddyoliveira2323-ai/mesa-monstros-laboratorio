// VIS-10.2 — tiled hipped roof, gabled entrance and structural trim.
// All changes are clipped to the approved A silhouette; no collision changes.
import {paintLocal as base,MASS} from '../vis-10-1/guard.mjs';
export const ROOF=Object.freeze({ridge:Object.freeze([12,-14,84,-14]),eave:30,entrance:Object.freeze({x:52,peak:14,left:32,right:72,eave:38}),course:4});
const palette=Object.freeze({spring:['#506675','#596e7c','#637985','#465c6b','#344b59','#758a94'],winter:['#a9b6b8','#b6c3c3','#c9d2cf','#919fa3','#75858c','#dbe2df']});
const roofColors=new Set(['#526773','#394c59','#647b88','#b8c3c1','#d3dcd7','#c5ceca']);
const k=(x,y)=>x+','+y;
const mod=(x,n)=>(x%n+n)%n;
const hash=(x,y)=>((Math.imul(x+117,73856093)^Math.imul(y+73,19349663))>>>0);
export function basePixels(season='spring'){
 const p=new Map(),c={fillStyle:'',fillRect(x,y,w,h){for(let yy=Math.ceil(y*2-.5);yy<(y+h)*2-.5;yy++)for(let xx=Math.ceil(x*2-.5);xx<(x+w)*2-.5;xx++)p.set(k(xx,yy),this.fillStyle);}};
 base(c,season);return p;
}
export function regionAt(x,y,old){
 if(roofColors.has(old)){
  const e=ROOF.entrance;
  if(y>=16&&y<38&&Math.abs(x-e.x)<=(y-16)*19/20+.8)return 'entrance-roof';
  return 'main-roof';
 }
 if(old==='#5c4838'&&((y>=30&&y<33)||(y>=38&&y<40)))return 'eaves';
 if(y>=34&&y<71&&((x>=1&&x<7)||(x>=89&&x<95)||(y>=40&&((x>=35&&x<39)||(x>=65&&x<69))))&&['#777569','#b7ae9b','#6d6b61'].includes(old))return 'pier';
 return 'fixed';
}
function tile(x,y,entry,season){
 const p=season==='winter'?palette.winter:palette.spring;
 // Main roof: one long front slope and two shaded hip planes.
 // The tile joints follow the slope, and alternate half a tile each course.
 let u=x,v=y+14,hip=0;
 if(entry){u=Math.abs(x-52);v=y-16;u+=v*.42;hip=x<52?0:1;}
 else{
  const left=12*(1-(y+14)/44),right=96-left;
  if(x<left){u=x+(y+14)*.27;hip=-1;}
  else if(x>right){u=96-x+(y+14)*.27;hip=1;}
 }
 const row=Math.floor(v/ROOF.course),yy=mod(v,ROOF.course),xx=mod(u+(row%2)*4,8);
 const variant=hash(Math.floor((u+(row%2)*4)/8),row)%5;
 if(yy<.5)return p[4];
 if(yy<1)return p[5];
 if(xx<.5&&yy>=1)return p[4];
 if(yy>=3.5)return p[3];
 return p[hip!==0?3:variant===0?2:variant===1?0:1];
}
function finish(x,y,old,region,season){
 if(region==='main-roof'){
  // Continuous ridge cap and diagonal hip seams.
  if(y>=-13&&y<-10.5&&x>=13&&x<83)return y<-12?'#8b9ba0':season==='winter'?'#c1cecf':'#435965';
  const hip=12*(1-(y+14)/44);
  if(y<28&&y>=-12&&(Math.abs(x-hip)<.65||Math.abs(x-(96-hip))<.65))return season==='winter'?'#a2b0b2':'#425866';
  return tile(x,y,false,season);
 }
 if(region==='entrance-roof'){
  if(Math.abs(x-52)<.75)return season==='winter'?'#dbe2df':'#83949a';
  return tile(x,y,true,season);
 }
 if(region==='eaves'){
  const local=y>=38?y-38:y-30;
  return local<.5?'#9a7754':local<1.5?'#71543e':'#44372e';
 }
 if(region==='pier'){
  const row=mod(y-34,8);
  if(row<.5)return '#666459';
  if(row<1)return '#a9a18e';
  if(y>=65&&y<68)return old==='#b7ae9b'?'#bdb29e':'#807d70';
  return old;
 }
 return old;
}
const cache=new Map();
export function roofOverlay(season='spring'){
 if(cache.has(season))return cache.get(season);
 const p=basePixels(season),out=[];
 // Horizontal runs rather than repeated full-surface drawing.
 for(let yy=MASS.roofTop*2;yy<MASS.height*2;yy++){
  let start=0,last=null;
  for(let xx=0;xx<=MASS.width*2;xx++){
   let col=null;
   const old=p.get(k(xx,yy));
   if(old){const x=(xx+.5)/2,y=(yy+.5)/2,region=regionAt(x,y,old),next=finish(x,y,old,region,season);if(next!==old)col=next;}
   if(col!==last){if(last)out.push(Object.freeze([start/2,yy/2,(xx-start)/2,.5,last]));start=xx;last=col;}
  }
 }
 const result=Object.freeze(out);cache.set(season,result);return result;
}
export function paintRoof(c,season='spring'){for(const [x,y,w,h,col] of roofOverlay(season)){c.fillStyle=col;c.fillRect(x,y,w,h);}}
