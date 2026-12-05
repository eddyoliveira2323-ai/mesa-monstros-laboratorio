// HYB-01: use a transparent indexed PNG atlas, preserving the original world anchor.
import {TILE} from '../map-01-5-1/model.mjs';
import {drawSmithy as procedural,SMITHY_SIZE,RASTER} from '../vis-09-1/smithy.mjs';
export const ASSET=Object.freeze({w:176,h:192,atlasWidth:528,atlasHeight:384,top:-16,base:80,door:44});
export const atlasURL=new URL('./smithy-atlas.png',import.meta.url).href;
let atlas=null,status='idle',loading=null;
export const atlasStatus=()=>status;
export function loadSmithyAtlas(){
 if(loading)return loading;status='loading';
 loading=(async()=>{try{
 const img=new Image();img.src=atlasURL;await img.decode();
 if(img.naturalWidth!==ASSET.atlasWidth||img.naturalHeight!==ASSET.atlasHeight)throw Error('atlas dimensions');
 atlas=img;status='ready';return true;
 }catch(e){status='fallback';return false;}})();
 return loading;
}
const r=(c,col,x,y,w=1,h=1)=>{if(w>0&&h>0){c.fillStyle=col;c.fillRect(x,y,w,h);}};
function hash(x,y,k=0){let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
function inside(x,y,pts){let hit=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [a,b]=pts[i],[d,e]=pts[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)hit=!hit;}return hit;}
function poly(c,col,pts){const lo=Math.min(...pts.map(p=>p[1])),hi=Math.max(...pts.map(p=>p[1]));for(let y=lo;y<hi;y+=.5){let xs=[];for(let i=0;i<pts.length;i++){const [a,b]=pts[i],[d,e]=pts[(i+1)%pts.length];if((b<=y+.25&&e>y+.25)||(e<=y+.25&&b>y+.25))xs.push(a+(d-a)*(y+.25-b)/(e-b));}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){const l=Math.ceil(xs[i]*2)/2,rr=Math.ceil(xs[i+1]*2)/2;r(c,col,l,y,rr-l,.5);}}}

const HOT=['#302b28','#63352a','#a94a29','#d77735','#f5af52','#ffe19b'];
export function smithyPhaseAt(ms){return Math.floor(Math.max(0,ms||0)/150)%4;}
export function paintFire(c,phase=0){
 r(c,HOT[1],69,60,10,4);r(c,HOT[2],69,62,10,2);
 for(const [i,[x,y0,h0]] of [[70,58,5],[72,55,8],[75,57,6],[77,59,4]].entries()){const shift=[[0,0,0,0],[1,-1,0,1],[-1,1,-1,0],[0,-1,1,-1]][phase%4][i],h=h0+shift,y=y0-shift;poly(c,HOT[3],[[x,y+h],[x+.5,y+1],[x+1.5,y],[x+2.5,y+h]]);r(c,HOT[4],x+1,y+2,1,Math.max(1,h-3));}
 r(c,HOT[5],72,62,5,.5);
 for(const [x,y] of [[72,54],[77,56],[74,52]])r(c,HOT[4],x,y,.5,.5);

}
export function paintContactShadow(c,lot,season='spring'){
 const x=lot.x*TILE,y=lot.y*TILE+SMITHY_SIZE.base;
 // Drawn on the world ground, BEFORE depth-sorted actors. Subtle and pixel-aligned.
 const col=season==='winter'?'#52675b':'#4a5037';
 c.save();c.globalAlpha=.12;r(c,col,x+2,y-4,85,8);r(c,col,x+6,y+4,77,1);
 c.globalAlpha=.20;r(c,col,x+3,y-2,83,4);c.restore();
}
function smoke(c,ms){
 // Bounded pixel clusters above the chimney; no smooth blur or oversized plume.
 const t=Math.max(0,ms||0)/1000;
 for(let i=0;i<3;i++){
  const age=(t*.48+i/3)%1,yy=-10-Math.floor(age*12),xx=76+Math.floor(age*6);
  c.save();c.globalAlpha=(1-age)*.30;
  r(c,'#66685f',xx-2,yy,4,2);r(c,'#a6aa98',xx-1,yy-1,3,2);c.restore();
 }
}
function part(c,col,season,x,y){const sy=season==='winter'?ASSET.h:0;c.drawImage(atlas,col*ASSET.w,sy,ASSET.w,ASSET.h,x,y+ASSET.top,SMITHY_SIZE.w,SMITHY_SIZE.h);}
export function drawSmithy(c,lot,season='spring',mode='detail',ms=0,effects=true){
 if(mode==='volume')return false;
 if(mode!=='png'&&mode!=='hybrid')return procedural(c,lot,season,mode);
 if(status!=='ready')return procedural(c,lot,season,'detail');
 const x=lot.x*TILE,y=lot.y*TILE;
 c.save();c.imageSmoothingEnabled=false;
 if(mode==='png'){part(c,0,season,x,y);}
 else{
  part(c,1,season,x,y);
  c.save();c.translate(x,y);paintFire(c,effects?smithyPhaseAt(ms):0);c.restore();
  part(c,2,season,x,y);
  if(effects){c.save();c.translate(x,y);smoke(c,ms);c.restore();}
 }
 c.restore();return true;
}
export {SMITHY_SIZE,RASTER};
