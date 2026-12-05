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
export const SCALES=Object.freeze([100,115,120,125,130,140,145]);
export const DEFAULT_SCALE=145;
// Localized raster reconstruction at source coordinates, independent of native resolution.
// Original source remains immutable. Old chimney: x95–116; new axis x136 over hearth.
export function correctChimney(data,w,h){
 if(data.length!==w*h*4)throw Error('source dimensions');
 const out=new Uint8ClampedArray(data);
 const src=(x,y)=>{const i=clamp(Math.floor(x*w/176),0,w-1),j=clamp(Math.floor(y*h/105),0,h-1);return data.subarray((j*w+i)*4,(j*w+i)*4+4);};
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=(i+.5)*176/w,y=(j+.5)*105/h,k=(j*w+i)*4;
  if(x>=95&&x<116&&y<35.5){
   const edge=103-(y-14)*.45;
   if(y<14||(y<30&&x>edge))out.fill(0,k,k+4);
   else if(x<=edge){const p=x>edge-1.5?src(y<20?90:89,y):src(x-(y<21?25:48),y);out.set(p,k);}
   else out.set(src(x+25,y),k);
  }
  const sx=x-31,sy=y-9;
  if((sy>=0&&sy<7&&sx>=95&&sx<116)||(sy>=7&&sy<33&&sx>=98&&sx<114)||(sy>=33&&sy<35.5&&sx>=98&&sx<115)){
   const p=src(sx,sy);if(p[3]>0)out.set(p,k);
  }
 }
 return out;
}

export function fit(lot,percent=DEFAULT_SCALE){
 const w=lot.w*TILE,h=lot.h*TILE,door=(lot.ex-lot.x)*TILE+TILE/2;
 const nominal=Math.min(w/SIZE.w,door/SIZE.doorX,(w-door)/(SIZE.w-SIZE.doorX));
 const s=nominal*(SCALES.includes(Number(percent))?Number(percent):DEFAULT_SCALE)/100;
 const aligned=lot.x*TILE+door-SIZE.doorX*s;
 // Toren's residence begins two tiles east of the old lot. Keep a 2px gap.
 const rightLimit=(lot.x+lot.w+2)*TILE-2,x=Math.min(aligned,rightLimit-SIZE.w*s);
 return {x,y:lot.y*TILE+h-SIZE.groundY*s,w:SIZE.w*s,h:SIZE.h*s,s,door,doorOffset:x-aligned,base:lot.y*TILE+h};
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
function buildAsset(img){const w=img.naturalWidth,h=img.naturalHeight,c=canvas(w,h),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);const source=g.getImageData(0,0,w,h).data;if(!source.some((v,i)=>i%4===3&&v===0))throw Error('PNG sem transparência');const raw=correctChimney(source,w,h);g.putImageData(new ImageData(raw,w,h),0,0);const layers=splitNative(raw,w,h);return {original:c,layers:layers.map(a=>asCanvas(a,w,h)),fire:[0,1,2,3].map(p=>asCanvas(nativeGlow(layers[2],w,h,p),w,h))};}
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
export function newShadow(c,lot,season,percent=DEFAULT_SCALE){
 const p=fit(lot,percent);c.save();const col=season==='winter'?'#52675b':'#4a5037';
 // Irregular, compact contact shadow following the three volumes, not a dark rectangular mat.
 for(const [l,r,depth] of [[.04,.96,2],[.10,.88,3],[.15,.61,4],[.61,.93,3]]){c.fillStyle=col;c.globalAlpha=depth===2?.16:.08;const x=Math.round(p.x+p.w*l),w=Math.round(p.w*(r-l));c.fillRect(x,Math.round(p.base-1),w,depth);}
 c.restore();
}
export function drawNewSmithy(c,lot,mode,ms=0,effects=true,percent=DEFAULT_SCALE){
 if(status!=='ready')return false;
 const p=fit(lot,percent),a=localAsset||asset,draw=img=>c.drawImage(img,p.x,p.y,p.w,p.h);c.save();c.imageSmoothingEnabled=false;
 if(mode==='new-png')draw(a.original);
 else{
  draw(a.layers[0]);draw(a.layers[1]);draw(a.fire[effects?Math.floor(Math.max(0,ms)/150)%4:0]);draw(a.layers[3]);
  // New chimney is aligned with the hearth. Full smoke animation is reserved for HYB-02.4.
 }
 c.restore();return true;
}
