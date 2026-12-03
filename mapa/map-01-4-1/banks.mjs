// MAP-01.4.1: rounded pixel shoreline over the original collision grid.
import {T,TILE} from '../map-00/model.mjs';
import {seed} from '../map-01-1/natural.mjs';
import {noise,grassColor} from '../map-01-2/surface.mjs';
import {drySquares,depthBand,riverMotion as priorMotion} from '../map-01-4/hydro.mjs';
const wet=t=>[T.river,T.sea,T.bridge,T.pier].includes(t),mix=(a,b,t)=>a+(b-a)*t;
const r=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
const colors=['#96b5a0','#80b5ad','#67a3ab','#578fa2','#477d94','#3d7088'];
export function shoreWeight(sample,x,y){
 const i=Math.floor(x-.5),j=Math.floor(y-.5),u=x-.5-i,v=y-.5-j;
 const q=(a,b)=>wet(sample(a,b))?1:0;
 const raw=mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),v);
 return Math.max(0,Math.min(1,raw+(noise(x,y,1.4,201)-.5)*.23+(noise(x,y,.45,202)-.5)*.07));
}
export function shoreColor(sample,x,y,isRiver,dry){
 const w=shoreWeight(sample,x,y),n=noise(x,y,.72,203);
 if(w<.28)return isRiver?grassColor(x,y):null;
 if(w<.39)return isRiver?grassColor(x,y):'#536f382d';
 if(w<.48)return isRiver?(n<.52?'#788b50':'#89945e'):(n<.52?'#657b465c':'#8b80524f');
 if(w<.54)return n<.48?'#8c9873':'#9da481';
 if(w<.65)return n<.48?'#96b5a0':'#88ad9e';
 if(!isRiver)return '#80b5ad';
 return colors[depthBand(dry,x,y)];
}
function raster(c,x,y,pixel){let runs=0;for(let j=0;j<16;j++){let start=0,last=null;for(let i=0;i<=16;i++){const next=i===16?null:pixel(x+(i+.5)/16,y+(j+.5)/16);if(next!==last){if(last){r(c,last,x*TILE+start*.5,y*TILE+j*.5,(i-start)*.5,.5);runs++;}start=i;last=next;}}}return runs;}
export function drawRiverCell(c,sample,x,y){const dry=drySquares(sample,x,y);return raster(c,x,y,(u,v)=>shoreColor(sample,u,v,true,dry));}
export function drawRiverBank(c,sample,x,y){
 let near=false;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(sample(x+i,y+j)===T.river)near=true;
 if(!near)return 0;return raster(c,x,y,(u,v)=>shoreColor(sample,u,v,false,[]));
}
export function riverMotion(c,x,y,phase,sample){
 if(!sample)return priorMotion(c,x,y,phase);
 // Avoid highlights crossing the rounded shallow-bank edge.
 if(shoreWeight(sample,x+.35,y+.35)<.68||shoreWeight(sample,x+.7,y+.55)<.68)return 0;
 return priorMotion(c,x,y,phase);
}
