// MAP-01.5.3 — continuous eastern river and estuary shading.
// Purely visual: the existing navigation grid, bridge, and pier remain unchanged.
import {T,TILE,SHORE_Y} from '../map-01-5-1/model.mjs';
import {noise,surfaceColor} from '../map-01-2/surface.mjs';
import {coastHeight} from '../map-01-5-1/coast.mjs';
import {coastalPixel,sandTone,coastMotion as oldCoastMotion} from '../map-01-5-2/coast.mjs';
import {riverMotion as oldRiverMotion} from '../map-01-4-1/banks.mjs';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hex=(a,alpha=1)=>'#'+a.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('')+(alpha<.999?Math.round(alpha*255).toString(16).padStart(2,'0'):'');
const grass=t=>[T.grass,T.tree,T.building,T.reserve].includes(t);
const land=t=>grass(t)||t===T.path||t===T.sand;
export const riverCenter=y=>132.5+3*Math.sin((y-.5)/14);
export function riverHalfWidth(y){
 return 3.5+(noise(0,y,7,505)-.5)*.24+.38*smooth((y-SHORE_Y+7)/7);
}
export function riverDepth(x,y){return riverHalfWidth(y)-Math.abs(x-riverCenter(y));}
export function mouthDepth(x,y){
 const river=riverDepth(x,y),sea=y-coastHeight(x);
 // Smooth maximum rounds the two corners where the water bodies meet.
 const k=.78,h=Math.max(k-Math.abs(river-sea),0)/k;
 return Math.max(river,sea)+h*h*k*.25;
}
const fresh=[[118,165,157],[98,153,157],[81,137,150],[67,121,141],[61,111,132]];
const marine=[[121,174,174],[96,157,166],[72,132,153],[58,111,139],[48,94,124]];
function ramp(palette,d,stops){
 let k=0;while(k<stops.length-2&&d>stops[k+1])k++;
 return blend(palette[k],palette[k+1],smooth((d-stops[k])/(stops[k+1]-stops[k])));
}
export function affected(x,y,t){return y>=35&&y<SHORE_Y+10&&(land(t)||t===T.river||t===T.sea)&&Math.abs(x+.5-riverCenter(y+.5))<riverHalfWidth(y+.5)+3.7;}
export function waterTone(x,y){
 const d=riverDepth(x,y),shore=coastHeight(x),s=y-shore;
 const fd=Math.max(0,d)+(noise(x,y,2.7,509)-.5)*.10;
 const f=ramp(fresh,fd,[0,.35,.95,1.85,3.3]);
 const plume=Math.max(0,d)*1.10*(1-smooth(s/7));
 const od=Math.max(0,s)+plume;
 const o=ramp(marine,od,[0,.65,1.8,4,8]);
 const t=smooth((s+7)/8);
 return blend(f,o,t);
}
function landTone(sample,x,y,t,mode){
 if(t===T.sand||y>=126&&(t===T.river||t===T.sea))return rgb(sandTone(x,y));
 if(t===T.path&&y>=126)return rgb(coastalPixel(sample,x,y,T.path)||sandTone(x,y));
 return rgb(surfaceColor(sample,x,y,mode==='grass'?'grass':'combined'));
}
export function mouthPixel(sample,x,y,t,mode='combined'){
 if(!affected(Math.floor(x),Math.floor(y),t))return null;
 const d=riverDepth(x,y),shore=coastHeight(x),s=y-shore;
 const distance=s<-1?d:mouthDepth(x,y);
 const radius=riverHalfWidth(y)+1.15;
 const a=smooth((y-35)/6)*(1-smooth((Math.abs(x-riverCenter(y))-radius)/2))*(1-smooth((s-6)/3));
 if(a<.004)return null;
 let col;
 if(distance<0){
  const dry=landTone(sample,x,y,t,mode),wet=y>=126?[180,160,119]:[110,128,77];
  col=blend(dry,wet,.52*smooth((distance+.55)/.55));
 }else{
  col=waterTone(x,y);
  const edge=smooth(distance/.20);
  // Match moist sand/soil right at the waterline, with no green rim on the beach.
  col=blend(y>=126?[180,160,119]:[110,128,77],col,edge);
 }
 return hex(col,a);
}
export function drawMouthCell(c,sample,x,y,t,mode='combined'){
 if(!affected(x,y,t))return 0;
 let n=0;for(let j=0;j<16;j++){let start=0,last=null;for(let i=0;i<=16;i++){
 const next=i===16?null:mouthPixel(sample,x+(i+.5)/16,y+(j+.5)/16,t,mode);
 if(next!==last){if(last){c.fillStyle=last;c.fillRect(x*TILE+start*.5,y*TILE+j*.5,(i-start)*.5,.5);n++;}start=i;last=next;}
 }}return n;
}
export function foamAllowed(x,y){
 const s=y-coastHeight(x);
 // Do not paint a wave crest straight across the outlet.
 return !(s>=-.4&&s<3.3&&riverDepth(x,y)>-.28);
}
export function coastMotion(c,sample,x,y,t,phase){
 if(y<SHORE_Y-2||y>SHORE_Y+4||Math.abs(x+.5-riverCenter(y+.5))>riverHalfWidth(y+.5)+2)return oldCoastMotion(c,sample,x,y,t,phase);
 let n=0;const proxy={set fillStyle(v){c.fillStyle=v;},fillRect(px,py,w,h){if(foamAllowed((px+w*.5)/TILE,(py+h*.5)/TILE)){c.fillRect(px,py,w,h);n++;}}};
 oldCoastMotion(proxy,sample,x,y,t,phase);return n;
}
export function riverMotion(c,x,y,phase,sample){
 if(y>=35&&Math.abs(x+.5-riverCenter(y+.5))<6){
  if(y>=SHORE_Y-1||riverDepth(x+.55,y+.4)<.65)return 0;
 }
 return oldRiverMotion(c,x,y,phase,sample);
}
