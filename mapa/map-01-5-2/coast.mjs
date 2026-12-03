// MAP-01.5.2: expanded beach composition; geometry and navigation unchanged.
import {T,TILE,SHORE_Y,eventContains} from '../map-01-5-1/model.mjs';
import {seed} from '../map-01-1/natural.mjs';
import {noise,grassColor} from '../map-01-2/surface.mjs';
import {weight,coastHeight,sandStart,coastalPixel as oldPixel,coastMotion as oldMotion} from '../map-01-5-1/coast.mjs';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);
const rect=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
const grass=t=>[T.grass,T.reserve,T.tree,T.building].includes(t),path=t=>t===T.path,sand=t=>t===T.sand;
const color=(rgb,d=0)=>'#'+rgb.map(v=>Math.round(clamp(v+d,0,255)).toString(16).padStart(2,'0')).join('');
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
export function pathStrength(sample,x,y){
 const occupancy=weight(sample,x,y,path),wear=clamp((occupancy-.20)/.62);
 // Approaching the sea, the worn sand route loses contrast rather than ending abruptly.
 return smooth(wear)*(1-.72*smooth(clamp((y-128)/(SHORE_Y-132))));
}
export function sandTone(x,y){
 const d=coastHeight(x)-y;
 const wet=smooth(clamp((2.0-d)/1.85));
 const dry=blend([230,211,166],[218,196,151],smooth(clamp((y-126)/18)));
 const broad=(noise(x,y,9,401)-.5)*9+(noise(x,y,2.6,402)-.5)*5;
 return color(blend(dry,[197,172,128],wet),Math.round(broad/2)*2);
}
export function coastalPixel(sample,x,y,t){
 if(t===T.river||t===T.pier||t===T.bridge)return null;
 if(t===T.sea)return y<coastHeight(x)?sandTone(x,y):oldPixel(sample,x,y,t);
 if(t===T.sand||t===T.path&&y>=126){
  if(y>coastHeight(x))return oldPixel(sample,x,y,T.sea);
  const start=sandStart(x);
  const base=sandTone(x,y);
  if(y<start&&weight(sample,x,y,grass)>.32)return grassColor(x,y);
  const p=pathStrength(sample,x,y);
  return color(blend(rgb(base),[184,157,109],p*.66));
 }
 if(grass(t)&&y>=125&&y<127&&weight(sample,x,y,sand)>.28&&y>sandStart(x))return sandTone(x,y);
 return null;
}
function raster(c,sample,x,y,t){
 let n=0;for(let row=0;row<16;row++){let start=0,last=null;for(let col=0;col<=16;col++){
 const next=col===16?null:coastalPixel(sample,x+(col+.5)/16,y+(row+.5)/16,t);
 if(last!==next){if(last){rect(c,last,x*TILE+start*.5,y*TILE+row*.5,(col-start)*.5,.5);n++;}start=col;last=next;}
 }}return n;
}
export function drawCoastCell(c,sample,x,y,t,low=false){
 let n=raster(c,sample,x,y,t);
 if(t===T.sand||t===T.path){
  for(let i=0;i<3;i++){const u=Math.floor(seed(x,y,410+i)*14)*.5,v=Math.floor(seed(x,y,415+i)*14)*.5,xx=x+(u+.25)/8,yy=y+(v+.25)/8;
  if(yy<sandStart(xx)||yy>=coastHeight(xx)-.25)continue;
  rect(c,i===0?'#ae946744':'#f4e5ba66',x*TILE+u,y*TILE+v,i===1?1.5:1,.5);n++;}
  // Event reserve only receives ground texture; never optional object-like details.
  if(low&&t===T.sand&&!eventContains(x,y)&&y<SHORE_Y-2&&seed(x,y,418)>.985){rect(c,'#ac8c69',x*TILE+3,y*TILE+4,2,1);rect(c,'#f4e6ca',x*TILE+3.5,y*TILE+3.5,1,1);n+=2;}
 }
 return n;
}
export function drawCoastEdge(c,sample,x,y,t){if(!grass(t)||y<125||y>126)return 0;return raster(c,sample,x,y,t);}
export function coastMotion(c,sample,x,y,t,phase){
 if(t!==T.sea&&t!==T.sand)return 0;
 let n=oldMotion(c,sample,x,y,t,phase);
 // Secondary broken swell, well inside sea; no wave is drawn over river or pier.
 if(t===T.sea&&y>=SHORE_Y+1&&y<=SHORE_Y+4){
 const p=phase/24,fade=Math.sin(Math.PI*p);
 for(let i=0;i<8;i++){const u=x+(i+.5)/8,crest=coastHeight(u)+2.8-1.25*p+.18*Math.sin(u*.47+p*6.28),yy=Math.floor(crest*16)/16;
 if(yy>=y&&yy<y+1&&fade>.25&&noise(u,0,1.7,420)>.38){rect(c,fade>.75?'#c6e2db99':'#b1d6d366',x*TILE+i,y*TILE+(yy-y)*TILE,1,.5);n++;}
 }}
 return n;
}
