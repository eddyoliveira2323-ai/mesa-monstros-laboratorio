// HYB-02.2–03 — non-destructive partition of the approved raster; experimental placement.
import {TILE} from '../map-01-5-1/model.mjs';
export const SIZE=Object.freeze({w:176,h:105,doorX:74,doorY:99,groundY:103});
export const LOT=Object.freeze({w:11,h:10,door:44});
export const LAYERS=Object.freeze(['structure','wood','hearth','foreground']);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// One owner per source pixel. No background reconstruction or inpainting.
export function layerAt(x,y){
 if(x>=101&&y>=82)return 3;
 if(x>=125&&x<148&&y>=67&&y<82)return 2;
 if(x<32&&y>=58)return 1;
 return 0;
}
export function splitPixels(data){
 if(data.length!==SIZE.w*SIZE.h*4)throw Error('source size');
 const layers=LAYERS.map(()=>new Uint8ClampedArray(data.length));
 for(let y=0;y<SIZE.h;y++)for(let x=0;x<SIZE.w;x++){
  const p=(y*SIZE.w+x)*4;layers[layerAt(x,y)].set(data.subarray(p,p+4),p);
 }return layers;
}
export function fit(lot){
 const w=lot.w*TILE,h=lot.h*TILE,door=(lot.ex-lot.x)*TILE+TILE/2;
 const s=Math.min(w/SIZE.w,door/SIZE.doorX,(w-door)/(SIZE.w-SIZE.doorX));
 return {x:lot.x*TILE+door-SIZE.doorX*s,y:lot.y*TILE+h-SIZE.groundY*s,w:SIZE.w*s,h:SIZE.h*s,s,door,base:lot.y*TILE+h};
}
export function glowPixels(data,phase){
 const out=new Uint8ClampedArray(data),gain=[1,1.08,.90,1.04][phase%4];
 for(let y=67;y<82;y++)for(let x=125;x<148;x++){
  const i=(y*SIZE.w+x)*4;
  if(out[i+3]&&out[i]>125&&out[i]>out[i+2]*1.45&&out[i]>out[i+1]*1.10&&out[i+1]>out[i+2]*1.2){
   out[i]=clamp(Math.round(out[i]*gain),0,255);out[i+1]=clamp(Math.round(out[i+1]*gain),0,255);
  }
 }return out;
}
let asset=null,status='idle',promise=null;
export const newSmithyStatus=()=>status;
function canvas(){const c=document.createElement('canvas');c.width=SIZE.w;c.height=SIZE.h;return c;}
function asCanvas(data){const c=canvas(),g=c.getContext('2d');g.putImageData(new ImageData(data,SIZE.w,SIZE.h),0,0);return c;}
export function loadNewSmithy(){
 if(promise)return promise;status='loading';
 promise=(async()=>{try{
  const img=new Image();img.src=new URL('../hyb-02-1/smithy-preview.png',import.meta.url).href;await img.decode();
  if(img.naturalWidth!==SIZE.w||img.naturalHeight!==SIZE.h)throw Error('PNG dimensions');
  const c=canvas(),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);const raw=g.getImageData(0,0,SIZE.w,SIZE.h).data;
  const layers=splitPixels(raw);asset={original:img,layers:layers.map(asCanvas),fire:[0,1,2,3].map(p=>asCanvas(glowPixels(layers[2],p)))};status='ready';return true;
 }catch(e){status='fallback';return false;}})();return promise;
}
export function newShadow(c,lot,season){
 const p=fit(lot);c.save();c.fillStyle=season==='winter'?'#52675b':'#4a5037';c.globalAlpha=.15;
 c.fillRect(p.x+2,p.base-2,p.w-4,4);c.globalAlpha=.22;c.fillRect(p.x+4,p.base-1,p.w-8,2);c.restore();
}
export function drawNewSmithy(c,lot,mode,ms=0,effects=true){
 if(status!=='ready')return false;
 const p=fit(lot),draw=img=>c.drawImage(img,p.x,p.y,p.w,p.h);c.save();c.imageSmoothingEnabled=false;
 if(mode==='new-png')draw(asset.original);
 else{
  draw(asset.layers[0]);draw(asset.layers[1]);draw(asset.fire[effects?Math.floor(Math.max(0,ms)/150)%4:0]);draw(asset.layers[3]);
  // Existing chimney is retained pending art correction. No smoke at a false vent.
 }
 c.restore();return true;
}
