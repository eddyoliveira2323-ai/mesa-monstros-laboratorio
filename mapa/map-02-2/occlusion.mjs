// Layered historic oak renderer. Alpha masks are generated once from procedural pixels.
import {paintOakShadow,paintOakWood,paintOakFoliage,OAK} from './plaza.mjs';
import {TILE} from '../map-01-5-1/model.mjs';
export const PARTS=Object.freeze(['wood','back','front']);
const W=152,H=150,OX=76,OY=137;
const cache=new Map();
function getLayers(season){
 let q=cache.get(season);if(q)return q;q={};
 for(const name of ['shadow',...PARTS]){
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.translate(OX,OY);
  if(name==='shadow')paintOakShadow(g);else if(name==='wood')paintOakWood(g,season);else paintOakFoliage(g,season,name);
  q[name]={canvas:c,mask:name==='shadow'?null:g.getImageData(0,0,W,H).data};
 }cache.set(season,q);return q;
}
export const OPAQUE=Object.freeze({wood:1,back:1,front:1});
export const TEST_POSITIONS=Object.freeze({front:{region:'village',x:87.5,y:82.5},crown:{region:'village',x:87.5,y:66.5},trunk:{region:'village',x:87.5,y:73.5},side:{region:'village',x:97.5,y:75.5}});
export function actorRect(pos,oak=OAK){const x=pos.x*TILE-oak.x,y=pos.y*TILE-oak.y;return {left:x-6,right:x+6,top:y-17,bottom:y+1};}
export function maskOverlap(mask,rect,width=W,height=H,ox=OX,oy=OY){
 const l=Math.max(0,Math.floor(rect.left+ox)),r=Math.min(width,Math.ceil(rect.right+ox)),t=Math.max(0,Math.floor(rect.top+oy)),b=Math.min(height,Math.ceil(rect.bottom+oy));let hit=0;
 for(let y=t;y<b;y++)for(let x=l;x<r;x++)if(mask[(y*width+x)*4+3]>160&&++hit>=4)return true;return false;
}
export function targetsFor(pos,masks,enabled=true,oak=OAK){
 if(!enabled||pos.region!=='village'||pos.y*TILE>=oak.base)return {...OPAQUE};
 const rect=actorRect(pos,oak);return Object.fromEntries(PARTS.map(k=>[k,maskOverlap(masks[k],rect)?(k==='wood'?.24:.28):1]));
}
export function occlusionTargets(pos,season,enabled=true){
 if(!enabled||pos.region!=='village'||pos.y*TILE>=OAK.base)return {...OPAQUE};
 const layers=getLayers(season);return targetsFor(pos,Object.fromEntries(PARTS.map(k=>[k,layers[k].mask])),enabled);
}
export function createOcclusion(){
 let alpha={...OPAQUE},last=null;
 return {reset(){alpha={...OPAQUE};last=null;},update(target,t,instant=false){
  const dt=last===null?0:Math.max(0,Math.min(50,t-last));last=t;
  for(const k of PARTS){const d=target[k]-alpha[k],step=dt/(d<0?120:180);alpha[k]=instant?target[k]:Math.abs(d)<=step?target[k]:alpha[k]+Math.sign(d)*step;}
  return {...alpha};
 }};
}
export function drawHistoricShadow(c,x,y){c.save();c.translate(x,y);if(typeof document==='undefined'||!c.drawImage)paintOakShadow(c);else c.drawImage(getLayers('spring').shadow.canvas,-OX,-OY);c.restore();}
export function drawHistoricOak(c,season,x,y,alpha=OPAQUE){
 c.save();c.translate(x,y);if(typeof document==='undefined'||!c.drawImage){paintOakWood(c,season);paintOakFoliage(c,season,'back');paintOakFoliage(c,season,'front');}
 else{const layers=getLayers(season);c.imageSmoothingEnabled=false;for(const k of PARTS){c.save();c.globalAlpha=alpha[k];c.drawImage(layers[k].canvas,-OX,-OY);c.restore();}}
 c.restore();
}
