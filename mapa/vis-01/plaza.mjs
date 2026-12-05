// VIS-01: rustic, level civic square; existing map mask and historic oak retained.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {tile} from '../map-01-5-1/regions.mjs';
import {CORE} from '../map-03-1d-1/urban.mjs';
import {OAK,FAIR} from '../map-02-10-1/decor.mjs';
const r=(c,col,x,y,w=1,h=1)=>{if(w>0&&h>0){c.fillStyle=col;c.fillRect(x,y,w,h);}};
function hash(x,y,k=0){let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
const earth={spring:['#c6a472','#cbae7c','#c9a777','#d3b584','#bda071'],summer:['#c7a36e','#d0ae79','#cbaa75','#d8b983','#bd9967'],autumn:['#c0a173','#c9aa7b','#c6a575','#d1b484','#b59a6c'],winter:['#c5c8b9','#cdd0c2','#c9ccbd','#d9ddd0','#b4baab']};
const greens={spring:['#637d43','#7e9853','#8ba65b','#9daf68'],summer:['#5a733e','#708b48','#7f9b50','#9caf61'],autumn:['#777943','#8f8c4c','#a19b57','#b5a96a'],winter:['#9cafa0','#bdcbb9','#ccd7c8','#e0e8da']};
const insideFair=(x,y)=>x>=FAIR.x&&x<FAIR.x+FAIR.w&&y>=FAIR.y&&y<FAIR.y+FAIR.h;
function weight(m,x,y){
 const u=x-.5,v=y-.5,ix=Math.floor(u),iy=Math.floor(v),fx=u-ix,fy=v-iy;
 const a=Number(tile(m,ix,iy)===T.plaza),b=Number(tile(m,ix+1,iy)===T.plaza),d=Number(tile(m,ix,iy+1)===T.plaza),e=Number(tile(m,ix+1,iy+1)===T.plaza);
 return (a*(1-fx)+b*fx)*(1-fy)+(d*(1-fx)+e*fx)*fy;
}
// Overlay only the civic square. All streets keep MAP-03.1C until VIS-02.
export function paintRuralSquare(c,m,season='spring'){
 if(m.id!=='village')return 0;
 const p=earth[season]||earth.spring;let pixels=0;
 for(let y=68*TILE;y<93*TILE;y++){
  let last=null,start=74*TILE;
  for(let x=73*TILE;x<=103*TILE;x++){
   let col=null;
   if(x<103*TILE){
    const xx=(x+.5)/TILE,yy=(y+.5)/TILE,t=tile(m,xx,yy),a=weight(m,xx,yy);
    // Same logical footprint; preserve existing road painter outside the square.
    if(t===T.plaza||([T.grass,T.path].includes(t)&&a>=.47)){
     const q=hash(Math.floor(x/5),Math.floor(y/4),9),n=hash(x,y,12);
     col=a<.54?p[4]:n>.985?p[3]:n<.018?p[4]:p[Math.floor(q*3)];
     pixels++;
    }
   }
   if(col!==last||x===103*TILE){if(last!==null)r(c,last,start,y,x-start,1);start=x;last=col;}
  }
 }
 // Small, worn, flush stones in irregular clusters, never solid obstacles.
 const stones=[[77.4,80.8],[80,82],[86.2,81.4],[92.8,80.5],[96.5,83],[83.2,85.2],[89.1,88],[96,87.5],[79.6,88],[86,90]];
 for(const [i,[xx,yy]] of stones.entries()){
  const x=Math.round(xx*TILE),y=Math.round(yy*TILE);
  for(let k=0;k<3;k++){
   const u=x+k*4-3,v=y+Math.floor(hash(i,k,33)*4),w=3+Math.floor(hash(i,k,4)*3);
   for(let j=0;j<3;j++)for(let dx=0;dx<w;dx++){
    const a=u+dx,b=v+j;if(tile(m,(a+.5)/TILE,(b+.5)/TILE)!==T.plaza)continue;
    if((dx===0||dx===w-1)&&j===0)continue;
    r(c,season==='winter'?(j===0?'#e1e5d9':'#aeb6a7'):(j===0?'#d9c5a1':j===2?'#a59578':'#b9a88b'),a,b);
   }
  }
 }
 return pixels;
}
// Bed is a flat grass island around the existing oak's roots, not a new solid wall.
export const BED=Object.freeze({x:OAK.x,y:OAK.y-4,rx:34,ry:20});
export function paintRuralBed(c,season='spring'){
 const p=greens[season]||greens.spring,{x:cx,y:cy,rx,ry}=BED;
 let pixels=0;
 for(let dy=-ry-3;dy<=ry+3;dy+=.5)for(let dx=-rx-3;dx<=rx+3;dx+=.5){
  const d=Math.hypot(dx/rx,dy/ry),noise=hash(Math.floor(dx/3),Math.floor(dy/3),7);
  if(d>1+(noise-.5)*.10)continue;
  const n=hash(Math.floor(dx*2),Math.floor(dy*2),8);
  const col=d>.91?p[0]:n>.91?p[3]:n>.48?p[2]:p[1];
  r(c,col,cx+dx,cy+dy,.5,.5);pixels++;
 }
 // Scattered fieldstones at the rim: small, shallow and imperfectly spaced.
 // These are ground decorations, walkable, unlike the old raised retaining wall.
 for(let i=0;i<26;i++){
  if([3,11,19].includes(i))continue;
  const a=i*Math.PI*2/26,xx=Math.round(cx+Math.cos(a)*rx),yy=Math.round(cy+Math.sin(a)*ry);
  const w=4+Math.floor(hash(i,2,1)*5),h=3+Math.floor(hash(i,3,1)*3);
  for(let j=0;j<h;j++)for(let k=0;k<w;k++){
   if((j===0||j===h-1)&&(k===0||k===w-1))continue;
   const tone=j===0?'#d5c8af':j===h-1?'#827967':hash(i,k+j,11)>.6?'#b7ac95':'#a69b85';
   r(c,tone,xx-Math.floor(w/2)+k,yy-Math.floor(h/2)+j);
   if(season==='winter'&&j===0)r(c,'#e3e9de',xx-Math.floor(w/2)+k,yy-Math.floor(h/2)+j);
  }
 }
 // Sparse wildflowers and grass tufts, clustered beside roots rather than formal beds.
 for(const [i,[dx,dy]] of [[-25,5],[-19,12],[21,10],[27,-3],[-26,-9],[17,-13],[-10,15],[10,15]].entries()){
  const x=cx+dx,y=cy+dy;
  r(c,p[0],x,y-2,1,3);r(c,p[2],x-1,y,3,1);
  if(season!=='winter'&&i%3!==1){const col=season==='autumn'?'#e0b46a':i%2?'#e3b0b6':'#f2e4b7';r(c,col,x-1,y-3,3,1);r(c,col,x,y-4,1,3);r(c,'#e7bc71',x,y-3);}
 }
 return pixels;
}
