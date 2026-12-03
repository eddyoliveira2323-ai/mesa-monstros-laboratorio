// MAP-01.2 — global-coordinate pixel terrain. No gameplay changes.
import {T,TILE,W,H} from '../map-00/model.mjs';
import {regionAt,tile} from '../map-00-2-1/regions.mjs';
import {seed} from '../map-01-1/natural.mjs';
export const MODES=Object.freeze(['combined','grass','trail','previous']);
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);
export const isGrass=t=>[T.grass,T.tree,T.building,T.reserve].includes(t);
export function sampler(maps){return (x,y)=>{x=Math.floor(x);y=Math.floor(y);const id=regionAt(x,y);return id?tile(maps[id],x,y):T.sea;};}
export function noise(x,y,scale,key){const u=x/scale,v=y/scale,i=Math.floor(u),j=Math.floor(v),a=smooth(u-i),b=smooth(v-j);return mix(mix(seed(i,j,key),seed(i+1,j,key),a),mix(seed(i,j+1,key),seed(i+1,j+1,key),a),b);}
const meadow=[138,162,91],farm=[142,169,94],forest=[116,149,77],coast=[151,167,99];
const land=[190,159,109],farmDirt=[185,151,100],forestDirt=[172,143,96],coastDirt=[205,181,132];
function blend(a,b,t){return a.map((v,i)=>mix(v,b[i],t));}
function regional(x,y,base,west,north,south){
 const f=(1-smooth(clamp((x-40)/8)))*smooth(clamp((y-35)/8))*(1-smooth(clamp((y-92)/8)));
 return blend(blend(blend(base,west,f),north,1-smooth(clamp((y-35)/8))),south,smooth(clamp((y-115)/8)));
}
function color(rgb,delta){return '#'+rgb.map((v,i)=>Math.round(clamp(v+delta*(i===2?.7:1),0,255)).toString(16).padStart(2,'0')).join('');}
export function grassColor(x,y,flat=false){
 const base=regional(x,y,meadow,farm,forest,coast);
 if(flat)return color(base,0);
 const patch=(noise(x,y,7,41)-.5)*18+(noise(x,y,2.3,42)-.5)*6;
 return color(base,Math.round(patch/2)*2);
}
// Interpolate occupancy at cell centers. Smoothly curved contours, anchored to original route.
export function trailWeight(sample,x,y){
 const i=Math.floor(x-.5),j=Math.floor(y-.5),u=x-.5-i,v=y-.5-j;
 const val=(a,b)=>sample(a,b)===T.path?1:0;
 const raw=mix(mix(val(i,j),val(i+1,j),u),mix(val(i,j+1),val(i+1,j+1),u),v);
 const irregular=(noise(x,y,1.9,63)-.5)*.19+(noise(x,y,.62,64)-.5)*.055;
 return clamp(raw+irregular);
}
export function surfaceColor(sample,x,y,mode='combined'){
 const g=grassColor(x,y,mode==='trail'),weight=mode==='grass'?0:trailWeight(sample,x,y);
 if(weight<.39)return g;
 const base=regional(x,y,land,farmDirt,forestDirt,coastDirt);
 const tone=Math.round(((noise(x,y,3.2,65)-.5)*12+(noise(x,y,.8,66)-.5)*5)/2)*2;
 const edge=weight<.52? -13:weight<.65?-5:3;
 if(weight<.46){// blend the grass and dirt palettes
  const gr=[parseInt(g.slice(1,3),16),parseInt(g.slice(3,5),16),parseInt(g.slice(5,7),16)];
  return color(blend(gr,base,.55),-4);
 }
 return color(base,tone+edge);
}
export function drawSurfaceCell(c,sample,x,y,mode){
 // 8x8 samples per logical cell, aligned to integer world pixels, run-length fill.
 let runs=0;
 for(let row=0;row<8;row++){let start=0,last=null;for(let col=0;col<=8;col++){
  const next=col===8?null:surfaceColor(sample,x+(col+.5)/8,y+(row+.5)/8,mode);
  if(next!==last){if(last!==null){c.fillStyle=last;c.fillRect(x*TILE+start,y*TILE+row,col-start,1);runs++;}start=col;last=next;}
 }}
 // Low-contrast embedded texture, independent of the optional vegetation layer.
 for(let k=0;k<3;k++){const u=Math.floor(seed(x,y,81+k)*14)*.5,v=Math.floor(seed(x,y,91+k)*14)*.5;
  const w=mode==='grass'?0:trailWeight(sample,x+(u+.25)/8,y+(v+.25)/8);
  if(mode==='trail'&&w<.46)continue;
  c.fillStyle=w>=.46?(k===0?'#8e724a28':'#e1cba34a'):(k===0?'#56763d32':'#b7ca8240');
  c.fillRect(x*TILE+u,y*TILE+v,k===1?1.5:1,.5);runs++;
 }
 return runs;
}
