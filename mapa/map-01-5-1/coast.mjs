// MAP-01.5: dry and wet sand, surf and coastal shallows; visual only.
import {T,TILE,SHORE_Y} from './model.mjs';
import {seed} from '../map-01-1/natural.mjs';
import {noise,grassColor} from '../map-01-2/surface.mjs';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const rect=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
const isSea=t=>t===T.sea, isSand=t=>t===T.sand;
const isGrass=t=>[T.grass,T.reserve,T.tree,T.building].includes(t);
export function weight(sample,x,y,predicate){
 const i=Math.floor(x-.5),j=Math.floor(y-.5),u=x-.5-i,v=y-.5-j;
 const q=(a,b)=>predicate(sample(a,b))?1:0;
 return mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),v);
}
export function coastHeight(x){return SHORE_Y+(noise(x,0,9,301)-.5)*.56+(noise(x,0,2.5,302)-.5)*.21;}
export function sandStart(x){return 126+(noise(x,0,7,303)-.5)*.76+(noise(x,0,2,304)-.5)*.22;}
const sandPalette=[[222,202,157],[229,210,164],[215,194,148],[204,181,136]];
const seaPalette=[[121,174,174],[96,157,166],[72,132,153],[58,111,139],[48,94,124]];
const color=(rgb,d=0)=>'#'+rgb.map(v=>Math.round(clamp(v+d,0,255)).toString(16).padStart(2,'0')).join('');
function sandColor(x,y,wet){const n=(noise(x,y,3.3,305)-.5)*10+(noise(x,y,.55,306)-.5)*4;return color(sandPalette[wet?3:y>SHORE_Y-2?2:y>130?0:1],Math.round(n/2)*2);}
function seaColor(x,y){const d=y-coastHeight(x),k=d<.65?0:d<1.8?1:d<4?2:d<8?3:4;return color(seaPalette[k],Math.round((noise(x,y,4,307)-.5)*6));}
export function coastalPixel(sample,x,y,t){
 const shore=coastHeight(x),start=sandStart(x);
 // Only the actual coast, never the river or a wooden structure.
 if(t===T.sea){if(y<SHORE_Y-1)return seaColor(x,y);return y<shore?sandColor(x,y,true):seaColor(x,y);}
 if(t===T.sand){
  if(y>shore)return seaColor(x,y);
  if(y<start&&weight(sample,x,y,isGrass)>.32)return grassColor(x,y);
  return sandColor(x,y,shore-y<1.3);
 }
 if(isGrass(t)&&Math.abs(y-126)<1&&weight(sample,x,y,isSand)>.28&&y>start)return sandColor(x,y,false);
 return null;
}
function raster(c,sample,x,y,t){let n=0;for(let row=0;row<16;row++){let start=0,last=null;for(let col=0;col<=16;col++){const next=col===16?null:coastalPixel(sample,x+(col+.5)/16,y+(row+.5)/16,t);if(last!==next){if(last){rect(c,last,x*TILE+start*.5,y*TILE+row*.5,(col-start)*.5,.5);n++;}start=col;last=next;}}}return n;}
export function drawCoastCell(c,sample,x,y,t,low=false){
 let n=raster(c,sample,x,y,t);
 if(t===T.sand){
  for(let i=0;i<3;i++){const u=Math.floor(seed(x,y,310+i)*15)*.5,v=Math.floor(seed(x,y,314+i)*15)*.5,yy=y+(v+.25)/8,xx=x+(u+.25)/8;if(yy<sandStart(xx)||yy>coastHeight(xx)-.25)continue;rect(c,i===0?'#bda57955':'#f5e5bc77',x*TILE+u,y*TILE+v,1,.5);n++;}
  if(low&&seed(x,y,318)>.98&&y<SHORE_Y-2){rect(c,'#aa8968',x*TILE+3,y*TILE+4,2,1);rect(c,'#f3e4c5',x*TILE+3.5,y*TILE+3.5,1,1);n+=2;}
 }
 return n;
}
export function drawCoastEdge(c,sample,x,y,t){if(!isGrass(t)||y<125||y>127)return 0;return raster(c,sample,x,y,t);}
export function coastMotion(c,sample,x,y,t,phase){
 if(t!==T.sea&&t!==T.sand)return 0;
 let n=0;
 // Crest approaches the shore, fades, then repeats; world aligned across regions.
 const p=phase/24,fade=Math.sin(Math.PI*p),offset=.12+1.05*(1-p);
 for(let i=0;i<8;i++){const u=x+(i+.5)/8,crest=coastHeight(u)+offset+.12*Math.sin(u*.7+p*6.28),yy=Math.floor(crest*16)/16;
  if(yy>=y&&yy<y+1&&fade>.16&&coastalPixel(sample,u,yy,t)!==null&&yy>=coastHeight(u)&&noise(u,0,1.2,319)>.23){rect(c,fade>.65?'#e5f1dfcc':'#d8eddf77',x*TILE+i,y*TILE+(yy-y)*TILE,1,.5);n++;}
 }
 if(t===T.sea&&y>SHORE_Y+1&&seed(x,y,320)<.38){const shift=Math.sin(p*Math.PI*2+seed(x,y,321)*6.28)*.75;rect(c,'#a8d1da66',x*TILE+2+shift,y*TILE+3,3,.5);n++;}
 return n;
}
