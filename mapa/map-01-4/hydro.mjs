// MAP-01.4 — visual freshwater, no hydraulic or collision simulation.
import {T,TILE,forestY,riverX} from '../map-00/model.mjs';
import {seed} from '../map-01-1/natural.mjs';
import {noise} from '../map-01-2/surface.mjs';
const wet=t=>t===T.river||t===T.sea||t===T.bridge||t===T.pier;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const r=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
const palette=['#a0bca0','#80b5ad','#67a3ab','#578fa2','#477d94','#3d7088'];
export function basin(x,y){
 if(((x-29)/6.6)**2+((y-68)/7.6)**2<=1)return 'farm-lake';
 if(((x-116)/7.6)**2+((y-16)/6.6)**2<=1)return 'mine-lake';
 return 'river';
}
export function flow(x,y){
 if(basin(x,y)!=='river')return {dx:0,dy:0};
 if(y<35&&x<riverX(y)-4&&Math.abs(y-forestY(x))<=4)return {dx:1,dy:0};
 return {dx:0,dy:1};
}
// A bounded signed-distance proxy: each sample measures to actual dry tile squares.
// The same global neighborhood is used on both sides of region boundaries.
export function drySquares(sample,x,y){
 const out=[];
 for(let j=y-3;j<=y+3;j++)for(let i=x-3;i<=x+3;i++)if(!wet(sample(i,j)))out.push([i,j]);
 return out;
}
export function shoreDistance(dry,x,y){
 let d=2.5;
 for(const [i,j] of dry){const dx=Math.max(i-x,0,x-i-1),dy=Math.max(j-y,0,y-j-1);d=Math.min(d,Math.hypot(dx,dy));}
 return d;
}
export function depthBand(dry,x,y){
 const d=shoreDistance(dry,x,y);
 // Irregular inner bands follow the actual boundary; land/water coverage stays exact.
 const q=d+(noise(x,y,1.35,105)-.5)*.24+(noise(x,y,.55,106)-.5)*.09;
 return q<.105?0:q<.31?1:q<.69?2:q<1.13?3:q<1.8?4:5;
}
export function drawRiverCell(c,sample,x,y){
 const dry=drySquares(sample,x,y);let runs=0;
 for(let row=0;row<8;row++){let start=0,last=-1;for(let col=0;col<=8;col++){
  const band=col===8?-1:depthBand(dry,x+(col+.5)/8,y+(row+.5)/8);
  if(band!==last){if(last>=0){r(c,palette[last],x*TILE+start,y*TILE+row,col-start,1);runs++;}start=col;last=band;}
 }}
 const n=seed(x,y,119);
 if(n<.34){r(c,'#b6d9cf45',x*TILE+1.5,y*TILE+3,2.5,.5);r(c,'#315c7440',x*TILE+4,y*TILE+6,2,.5);runs+=2;}
 return runs;
}
export function drawRiverBank(c,sample,x,y){
 let runs=0;
 // Damp, fragmented soil/grass rim, inside the land cell only.
 for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){
  if(sample(x+dx,y+dy)!==T.river)continue;
  for(let k=0;k<8;k++){const n=noise(x+(dx?0:(k+.5)/8),y+(dy?0:(k+.5)/8),.7,120),d=n<.42?.5:n<.7?1:1.5;
   const px=x*TILE,py=y*TILE,col=n<.45?'#6b8b5055':'#536f4a55';
   if(dx===0)r(c,col,px+k,py+(dy<0?0:8-d),1,d);else r(c,col,px+(dx<0?0:8-d),py+k,d,1);
   runs++;
  }
 }
 return runs;
}
export function riverMotion(c,x,y,phase){
 const n=seed(x,y,130);if(n>.63)return 0;
 const f=flow(x+.5,y+.5),lake=f.dx===0&&f.dy===0;
 const p=(phase+Math.floor(seed(x,y,131)*24))%24;
 // Closed periodic displacement, continuous time phase, no per-frame randomness.
 const v=lake?Math.sin(p/24*Math.PI*2)*.9:Math.sin(p/24*Math.PI*2)*1.3;
 const px=x*TILE+2.5+(f.dx|| (lake?.65:0))*v,py=y*TILE+2.5+(f.dy||(lake?.35:0))*v;
 const len=lake?2.5:3,alpha=p<12?'#b6e1dc99':'#91c5cc77';
 r(c,alpha,px,py,len,.5);if(n<.24)r(c,'#d7ebe788',px+.5,py-.5,1,.5);
 return n<.24?2:1;
}
