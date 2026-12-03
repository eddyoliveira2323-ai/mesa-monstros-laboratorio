// MAP-01.6 — deterministic low vegetation; no gameplay or collision changes.
import {T,TILE,POINTS,SHORE_Y,EVENT_ZONE,eventContains} from '../map-01-5-1/model.mjs';
import {PORTALS,regionAt} from '../map-01-5-1/regions.mjs';
import {seed} from '../map-01-1/natural.mjs';
import {noise} from '../map-01-2/surface.mjs';
export const MODES=Object.freeze(['off','light','balanced','dense']);
const factor={off:0,light:.55,balanced:1,dense:1.48};
const base={farm:.13,village:.11,forest:.32,rural:.18,beach:.085};
const dry=t=>t===T.grass||t===T.sand;
const water=t=>t===T.river||t===T.sea;
const blocked=t=>[T.path,T.plaza,T.building,T.tree,T.field,T.bridge,T.pier,T.reserve].includes(t);
const near=(sample,x,y,p,r=1)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(p(sample(x+i,y+j)))return true;return false;};
const eventBuffer=(x,y)=>x>=EVENT_ZONE.x-2&&x<EVENT_ZONE.x+EVENT_ZONE.w+2&&y>=EVENT_ZONE.y-2&&y<EVENT_ZONE.y+EVENT_ZONE.h+2;
export function eligible(sample,x,y){
 const id=regionAt(x,y),t=sample(x,y);
 if(!id||!dry(t)||eventBuffer(x,y))return false;
 if(PORTALS.some(p=>p.from===id&&Math.hypot(x+.5-p.x,y+.5-p.y)<3))return false;
 if(POINTS.some(p=>regionAt(p.x,p.y)===id&&Math.hypot(x+.5-p.x,y+.5-p.y)<2))return false;
 if(near(sample,x,y,blocked))return false;
 if(id==='beach'&&(y>=SHORE_Y-3||!(x<37||x>147||y<137)))return false;
 return true;
}
export function decoration(sample,x,y,mode='balanced'){
 if(!factor[mode]||!eligible(sample,x,y))return null;
 const id=regionAt(x,y),t=sample(x,y),wet=near(sample,x,y,q=>q===T.river,2),close=near(sample,x,y,water);
 // Keep the visual bank itself clear: rounded water may extend inside a dry tile.
 if(close)return null;
 const patch=noise(x,y,5.4,610),micro=noise(x,y,1.8,611);
 const density=base[id]*(.35+1.2*patch+.35*micro)*factor[mode]*(wet&&t===T.grass?1.25:1);
 if(seed(x,y,612)>=density)return null;
 const n=seed(x,y,613),variant=Math.floor(seed(x,y,614)*3);
 let kind;
 if(t===T.sand)kind=n<.66?'dune':n<.87?'shell':'pebble';
 else if(wet&&n<.37)kind='reed';
 else if(n<.55)kind='grass';
 else if(n<.77)kind='flower';
 else if(n<.94)kind='pebble';
 else kind='fern';
 return {kind,variant,x:x*TILE+3+Math.floor(seed(x,y,615)*3)*.5,y:y*TILE+5+Math.floor(seed(x,y,616)*3)*.5,region:id};
}
const palette={
 farm:['#526f3d','#73944a','#a7b968'],village:['#557342','#79954d','#b4c47a'],
 forest:['#3f6039','#5a8146','#91ad62'],rural:['#526f3d','#77954c','#aabf70'],beach:['#877c44','#a69a59','#d1c080']
};
export function drawDecoration(c,d){
 const {kind,x,y,variant,region}=d,[dark,mid,light]=palette[region];let n=0;
 const r=(col,dx,dy,w,h)=>{c.fillStyle=col;c.fillRect(x+dx,y+dy,w,h);n++;};
 // All details stay inside their own cell (anchor is 3..4,5..6).
 if(kind==='grass'||kind==='dune'){
  r('#41513630',-2,.25,4,.5);r(dark,-1.5,-1.5,.5,2);r(mid,-1,-2,.5,2.5);
  r(mid,0,-3+variant*.5,.5,3-variant*.5);r(light,.5,-2,.5,2);r(dark,1.5,-1.5,.5,2);r(mid,1,-2.5,.5,2.5);
 }else if(kind==='flower'){
  const colors=['#f2e5ae','#d7a1a3','#bdb0e1'];
  r(dark,-.5,-2,.5,2.5);r(mid,-1.5,-.5,1.5,.5);r(mid,0,-1,1,.5);
  r(colors[variant],-1,-3,1.5,1.5);r('#e1bd63',-.5,-2.5,.5,.5);r(dark,1,-1.5,.5,2);r(colors[(variant+1)%3],.5,-2.5,1.5,1);
 }else if(kind==='reed'){
  r('#41513630',-2,.25,4,.5);r(dark,-1,-3,.5,3.5);r(mid,0,-4,.5,4.5);r(dark,1,-2.5,.5,3);
  r('#a48751',-1,-3.5,.5,1);r('#b29860',0,-4.5,.5,1);r(light,.5,-2,1,.5);
 }else if(kind==='fern'){
  r(dark,-.5,-3,.5,3.5);for(let i=0;i<3;i++){r(mid,-1.5-i*.25,-2.5+i,1.5+i*.25,.5);r(light,0,-2.5+i,1.5+i*.25,.5);}
 }else if(kind==='pebble'){
  r('#4b534738',-1.5,0,3.5,.5);r('#777c68',-1,-1,2.5,1.5);r('#a8ad91',-.5,-1.5,1.5,.5);r('#c4c6ae',-.5,-1.5,.5,.5);
 }else if(kind==='shell'){
  r('#907b5c44',-1,0,2.5,.5);r('#b59673',-1,-1,2,1);r('#f0dec0',-.5,-1.5,1.5,1);r('#d7b894',0,-.5,.5,.5);
 }
 return n;
}
export function drawVegetation(c,map,sample,mode='balanced'){
 const counts={grass:0,flower:0,reed:0,fern:0,dune:0,pebble:0,shell:0};
 if(mode==='off')return {total:0,counts,draws:0};
 let total=0,draws=0;
 for(let y=map.y;y<map.y+map.h;y++)for(let x=map.x;x<map.x+map.w;x++){
  if(!map.owns(x,y))continue;const d=decoration(sample,x,y,mode);if(!d)continue;
  counts[d.kind]++;total++;draws+=drawDecoration(c,d);
 }
 return {total,counts,draws};
}
