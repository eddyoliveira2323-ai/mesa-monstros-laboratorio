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
export const SCALES=Object.freeze([100,115,120,125]);
export function fit(lot,percent=120){
 const w=lot.w*TILE,h=lot.h*TILE,door=(lot.ex-lot.x)*TILE+TILE/2;
 const nominal=Math.min(w/SIZE.w,door/SIZE.doorX,(w-door)/(SIZE.w-SIZE.doorX));
 const s=nominal*(SCALES.includes(Number(percent))?Number(percent):120)/100;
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
let asset=null,localAsset=null,status='idle',promise=null,localRequest=0;
export const activeAssetSize=()=>{const a=localAsset||asset;return a?[a.original.width,a.original.height]:[0,0];};
export const usingLocalAsset=()=>Boolean(localAsset);
export const clearLocalAsset=()=>{localRequest++;localAsset=null;};
export const omitLegacyProp=a=>a.owner==='toren'&&['logs','crate','barrel'].includes(a.type);
export const newSmithyStatus=()=>status;
function canvas(w=SIZE.w,h=SIZE.h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function asCanvas(data,w,h){const c=canvas(w,h),g=c.getContext('2d');g.putImageData(new ImageData(data,w,h),0,0);return c;}
export function splitNative(data,w,h){
 if(data.length!==w*h*4)throw Error('source dimensions');
 const layers=LAYERS.map(()=>new Uint8ClampedArray(data.length));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=(y*w+x)*4;layers[layerAt(Math.floor(x*SIZE.w/w),Math.floor(y*SIZE.h/h))].set(data.subarray(k,k+4),k);}
 return layers;
}
function nativeGlow(data,w,h,phase){const out=new Uint8ClampedArray(data),gain=[1,1.08,.90,1.04][phase%4];for(let i=0;i<out.length;i+=4)if(out[i+3]&&out[i]>125&&out[i]>out[i+2]*1.45&&out[i]>out[i+1]*1.10&&out[i+1]>out[i+2]*1.2){out[i]=clamp(Math.round(out[i]*gain),0,255);out[i+1]=clamp(Math.round(out[i+1]*gain),0,255);}return out;}
function buildAsset(img){const w=img.naturalWidth,h=img.naturalHeight,c=canvas(w,h),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);const raw=g.getImageData(0,0,w,h).data;if(!raw.some((v,i)=>i%4===3&&v===0))throw Error('PNG sem transparência');const layers=splitNative(raw,w,h);return {original:c,layers:layers.map(a=>asCanvas(a,w,h)),fire:[0,1,2,3].map(p=>asCanvas(nativeGlow(layers[2],w,h,p),w,h))};}
export async function loadLocalSmithy(file){
 if(!file||file.type!=='image/png'||file.size>4*1024*1024)throw Error('Selecione um PNG transparente de até 4 MB.');
 const request=++localRequest,url=URL.createObjectURL(file);try{const img=new Image();img.src=url;await img.decode();const w=img.naturalWidth,h=img.naturalHeight;if(w<176||w>1024||h>1024||Math.abs(w/h-SIZE.w/SIZE.h)>.035)throw Error('Proporção incompatível com o sprite escolhido.');const next=buildAsset(img);if(request!==localRequest)return false;localAsset=next;return true;}finally{URL.revokeObjectURL(url);}
}
export function loadNewSmithy(){
 if(promise)return promise;status='loading';
 promise=(async()=>{try{
  const img=new Image();img.src=new URL('../hyb-02-1/smithy-preview.png',import.meta.url).href;await img.decode();
  if(img.naturalWidth!==SIZE.w||img.naturalHeight!==SIZE.h)throw Error('PNG dimensions');
  asset=buildAsset(img);status='ready';return true;
 }catch(e){status='fallback';return false;}})();return promise;
}
export function newShadow(c,lot,season,percent=120){
 const p=fit(lot,percent);c.save();const col=season==='winter'?'#52675b':'#4a5037';
 // Irregular, compact contact shadow following the three volumes, not a dark rectangular mat.
 for(const [l,r,depth] of [[.04,.96,2],[.10,.88,3],[.15,.61,4],[.61,.93,3]]){c.fillStyle=col;c.globalAlpha=depth===2?.16:.08;const x=Math.round(p.x+p.w*l),w=Math.round(p.w*(r-l));c.fillRect(x,Math.round(p.base-1),w,depth);}
 c.restore();
}
export function drawNewSmithy(c,lot,mode,ms=0,effects=true,percent=120){
 if(status!=='ready')return false;
 const p=fit(lot,percent),a=localAsset||asset,draw=img=>c.drawImage(img,p.x,p.y,p.w,p.h);c.save();c.imageSmoothingEnabled=false;
 if(mode==='new-png')draw(a.original);
 else{
  draw(a.layers[0]);draw(a.layers[1]);draw(a.fire[effects?Math.floor(Math.max(0,ms)/150)%4:0]);draw(a.layers[3]);
  // Existing chimney is retained pending art correction. No smoke at a false vent.
 }
 c.restore();return true;
}
