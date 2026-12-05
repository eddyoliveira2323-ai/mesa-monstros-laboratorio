// VIS-02: unified worn earth roads and civic square. Rendering only.
// Preserve exact path/plaza masks and avoid buildings, water, tree cells and farmland.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {tile} from '../map-01-5-1/regions.mjs';
import {CORE} from '../map-03-1d-1/urban.mjs';
import {FAIR} from '../map-02-10-1/decor.mjs';
const r=(c,col,x,y,w=1,h=1)=>{if(w>0&&h>0){c.fillStyle=col;c.fillRect(x,y,w,h);}};
function hash(x,y,k=0){let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
const earth={spring:['#c6a472','#cbae7c','#c9a777','#d3b584','#bda071'],summer:['#c7a36e','#d0ae79','#cbaa75','#d8b983','#bd9967'],autumn:['#c0a173','#c9aa7b','#c6a575','#d1b484','#b59a6c'],winter:['#c5c8b9','#cdd0c2','#c9ccbd','#d9ddd0','#b4baab']};

const floor=t=>t===T.path||t===T.plaza;
const allowed=t=>floor(t)||t===T.grass;
const fair=(x,y)=>x>=FAIR.x*TILE&&x<(FAIR.x+FAIR.w)*TILE&&y>=FAIR.y*TILE&&y<(FAIR.y+FAIR.h)*TILE;
const edgeGrass={spring:['#829952','#a1b469','#657f43'],summer:['#768e4c','#94a45e','#5e773e'],autumn:['#92914e','#b1a65d','#79783e'],winter:['#cbd6c7','#e1e8dc','#a7b5a5']};
function field(m,x,y){
 const u=x-.5,v=y-.5,ix=Math.floor(u),iy=Math.floor(v),fx=u-ix,fy=v-iy;
 const a=Number(floor(tile(m,ix,iy))),b=Number(floor(tile(m,ix+1,iy))),d=Number(floor(tile(m,ix,iy+1))),e=Number(floor(tile(m,ix+1,iy+1)));
 return (a*(1-fx)+b*fx)*(1-fy)+(d*(1-fx)+e*fx)*fy;
}
// Low-frequency, interpolated edge variation avoids tile-sized teeth and stone curbs.
function noise(x,y,scale,k){
 const a=x/scale,b=y/scale,ix=Math.floor(a),iy=Math.floor(b),fx=a-ix,fy=b-iy;
 const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
 return (hash(ix,iy,k)*(1-u)+hash(ix+1,iy,k)*u)*(1-v)+(hash(ix,iy+1,k)*(1-u)+hash(ix+1,iy+1,k)*u)*v;
}
export function paintTerrain(c,m,season='spring'){
 const result={cells:0,roadPixels:0,squarePixels:0,edgePixels:0,details:0};
 if(m.id!=='village')return result;
 const p=earth[season]||earth.spring,g=edgeGrass[season]||edgeGrass.spring;
 const left=CORE.x*TILE,right=(CORE.x+CORE.w)*TILE,top=CORE.y*TILE,bottom=(CORE.y+CORE.h)*TILE;
 for(let y=CORE.y;y<CORE.y+CORE.h;y++)for(let x=CORE.x;x<CORE.x+CORE.w;x++)if(floor(tile(m,x,y)))result.cells++;
 for(let y=top;y<bottom;y++){
  let last=null,start=left;
  for(let x=left;x<=right;x++){
   let col=null;
   if(x<right){
    const xx=(x+.5)/TILE,yy=(y+.5)/TILE,t=tile(m,xx,yy);
    if(allowed(t)){
     const a=field(m,xx,yy),threshold=.48+(noise(x,y,7,44)-.5)*.23+(hash(x,y,52)-.5)*.045;
     // At the transition only, leave some existing grass visible and tint other pixels.
     if(a>=threshold||fair(x,y)&&t===T.plaza){
      const q=hash(Math.floor(x/5),Math.floor(y/4),9),n=hash(x,y,12),patch=noise(x,y,22,61);
      col=n>.985?p[3]:n<.018?p[4]:p[Math.floor(q*3)];
      if(patch<.24&&n<.45)col=p[0];else if(patch>.76&&n<.35)col=p[1];
      if(a<.68&&!fair(x,y)){result.edgePixels++;if(n<.12)col=g[0];else if(n<.28)col=p[4];}
      if(t===T.plaza)result.squarePixels++;else result.roadPixels++;
     }
    }
   }
   if(col!==last||x===right){if(last!==null)r(c,last,start,y,x-start,1);start=x;last=col;}
  }
 }
 // Tiny worn grit, clustered along the paths, not continuous paving. No solids.
 for(let cy=CORE.y;cy<CORE.y+CORE.h;cy++)for(let cx=CORE.x;cx<CORE.x+CORE.w;cx++){
  if(tile(m,cx,cy)!==T.path||hash(cx,cy,82)>.22)continue;
  const x=cx*TILE+1+Math.floor(hash(cx,cy,83)*4),y=cy*TILE+1+Math.floor(hash(cx,cy,84)*4);
  if(field(m,(x+.5)/TILE,(y+.5)/TILE)<.8)continue;
  r(c,p[4],x,y+1,2,1);r(c,p[3],x,y,2,1);if(hash(cx,cy,85)>.5)r(c,p[4],x+3,y+2,1,1);result.details++;
 }
 // Same authored groups of worn stones from VIS-01.1, including event floor.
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

 return result;
}
