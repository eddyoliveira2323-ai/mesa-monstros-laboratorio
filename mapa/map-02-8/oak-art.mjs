// MAP-02.8: mature monumental oak, original procedural pixel art.
import {TILE} from '../map-01-5-1/model.mjs';
import {OAK,HEIGHT,elevation} from '../map-02-4/layout.mjs';
import {PARTS,OPAQUE,maskOverlap} from '../map-02-2/occlusion.mjs';
export const SIZE=Object.freeze({w:152,h:150,ox:76,oy:137});
export const SEASONS=['spring','summer','autumn','winter'];
const palettes={
 spring:['#263f27','#34532c','#456a31','#5a8136','#769a3f','#9ab94e','#b6cf65'],
 summer:['#203a29','#2c4c2c','#3b6230','#517c32','#70963c','#8bac49','#a8c35c'],
 autumn:['#593923','#774723','#925b29','#b2772d','#cc9438','#e0b04e','#f0ca72']
};
const bark=['#39291f','#503724','#68452c','#875b36','#a97845','#c09354','#d1aa6a'];
function hash(x,y,k=0){let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
const r=(c,col,x,y,w=1,h=1)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);};
function ellipse(c,col,x,y,rx,ry){for(let dy=-ry;dy<=ry;dy++){const d=Math.floor(rx*Math.sqrt(Math.max(0,1-(dy/ry)**2)));if(d)r(c,col,x-d,y+dy,2*d+1,1);}}
function stroke(c,pts,widths,snow=false){
 // Tapered branch/root rasterized once; continuous grain rather than flat horizontal beams.
 for(let i=1;i<pts.length;i++){
  const [x,y]=pts[i-1],[xx,yy]=pts[i],n=Math.max(1,Math.ceil(Math.hypot(xx-x,yy-y)));
  for(let j=0;j<=n;j++){
   const t=j/n,u=Math.round(x+(xx-x)*t),v=Math.round(y+(yy-y)*t),w=Math.max(1,Math.round(widths[i-1]+(widths[i]-widths[i-1])*t)),a=Math.floor(w/2);
   r(c,bark[0],u-a,v-a,w,w);
   if(w>2){r(c,bark[2],u-a+1,v-a+1,w-2,w-2);r(c,bark[4],u-a+1,v-a+1,Math.max(1,Math.floor(w*.25)),w-2);}
   if(w>5)r(c,bark[3],u-1,v-a+1,2,w-2);
   if(snow&&w>3)r(c,'#d9e6da',u-a+1,v-a,w-2,1);
  }
 }
}
const ROOTS=[
 [[-10,-12],[-15,-5],[-23,0],[-31,3],[-34,6]],
 [[-6,-8],[-10,0],[-17,7],[-21,8]],
 [[3,-9],[7,-1],[13,5],[18,8]],
 [[11,-13],[18,-6],[26,-1],[32,3]],
 [[-1,-6],[-2,1],[-5,8]],
 [[8,-6],[10,1],[10,6]]
];
const LIMBS=[
 {p:[[-3,-24],[-11,-41],[-23,-52],[-39,-66],[-51,-80]],w:[15,13,10,6,2]},
 {p:[[7,-27],[17,-42],[30,-53],[44,-69],[55,-81]],w:[14,12,8,5,2]},
 {p:[[-3,-39],[-8,-60],[-16,-79],[-13,-103],[-19,-114]],w:[13,10,7,4,1]},
 {p:[[7,-39],[14,-59],[20,-77],[31,-92],[29,-108]],w:[12,10,6,3,1]},
 {p:[[-13,-43],[-28,-47],[-43,-56],[-54,-68]],w:[9,7,4,1]},
 {p:[[12,-41],[28,-45],[42,-53],[53,-64]],w:[9,7,4,1]}
];
export function paintShadow(c){ellipse(c,'#263b2930',9,3,51,9);ellipse(c,'#263b292e',2,2,33,6);ellipse(c,'#263b2926',0,0,21,3);}
export function paintWood(c,season){
 const winter=season==='winter';
 for(const p of ROOTS)stroke(c,p,p.map((_,i)=>Math.max(1,13-i*3)),false);
 for(const {p,w} of LIMBS){
  stroke(c,p,w,winter);
  if(winter)for(const i of [2,3]){const [x,y]=p[i],sign=x<0?-1:1;stroke(c,[[x,y],[x+sign*9,y-8],[x+sign*14,y-18]],[3,2,1],true);stroke(c,[[x,y],[x-sign*5,y-12],[x-sign*8,y-21]],[3,2,1],true);}
 }
 for(let y=-63;y<=1;y++){
  const t=Math.max(0,-y/63),center=Math.round(2*Math.sin(t*5)-2*t),half=Math.round(8+9*(1-t)**2+2*Math.sin(t*6)+Math.sin(y*.19));
  for(let x=center-half;x<=center+half;x++){
   const u=(x-center+half)/(2*half),v=x-center+2*Math.sin(y*.07)+Math.sin(y*.16),groove=Math.sin(v*.9),n=hash(Math.floor(v),Math.floor(y/4),52);
   let shade=u<.08||u>.94?0:u>.78?2:u<.28?5:3;
   if(shade>0){if(groove>.7)shade-=1;if(groove<-.72&&u<.65)shade+=1;if(n<.12)shade-=1;if(n>.92&&u<.7)shade+=1;}
   r(c,bark[Math.max(0,Math.min(6,shade))],x,y);
  }
 }
 // Irregular hollow with golden rim; dark recessed center.
 ellipse(c,bark[2],-3,-20,6,10);ellipse(c,bark[5],-5,-21,4,8);ellipse(c,bark[0],-3,-20,4,7);ellipse(c,'#2b231c',-2,-21,2,5);
 r(c,bark[4],-8,-22,1,7);r(c,bark[1],6,-35,2,9);r(c,bark[5],5,-34,1,5);
 if(winter)for(let x=-30;x<=30;x++)if(hash(x,2,9)>.4)r(c,'#dbe6d9',x,2+Math.abs(x)%3,2,1);
}
// Overlapping irregular lobes, coherent light from upper left, dark recesses between masses.
// Each group is an independently cached alpha layer.
const back=[[-42,-83,18,18],[-29,-101,22,18],[-7,-111,21,15],[15,-106,22,18],[36,-94,20,19],[49,-79,15,17],[-52,-69,12,15],[-18,-89,23,20],[9,-87,24,19],[33,-78,23,19]];
const front=[[-43,-67,18,14],[-25,-72,23,17],[-3,-76,22,18],[19,-70,23,18],[40,-62,19,14],[-14,-56,19,12],[12,-53,19,12],[-34,-53,12,9]];
function lobe(c,season,p,i){
 const [cx,cy,rx,ry]=p,pal=palettes[season];if(!pal)return;
 for(let y=cy-ry-3;y<=cy+ry+3;y++)for(let x=cx-rx-3;x<=cx+rx+3;x++){
  const u=(x-cx)/rx,v=(y-cy)/ry,angle=Math.atan2(v,u);
  const edge=1+.065*Math.sin(angle*7+i)+.047*Math.cos(angle*11-i)+.10*(hash(x,y,i)-.5);
  const d=edge-Math.hypot(u,v);if(d<=0)continue;
  const px=Math.floor((x+2*Math.sin(y*.24))/4),py=Math.floor((y+2*Math.cos(x*.23))/4);
  const patch=hash(px,py,i+77),small=hash(Math.floor(x/2),Math.floor(y/2),i+111),grain=hash(x,y,i+190);
  let tone=Math.floor(3.1-v*1.75-u*.8+(patch-.5)*2.15+(small-.5)*.95+(grain-.5)*.65);
  if(d<.10)tone=Math.min(tone,1);else if(v>.56)tone=Math.min(tone,2);
  if(d>.28&&v<-.18&&patch>.68)tone++;
  tone=Math.max(0,Math.min(6,tone));r(c,pal[tone],x,y);
  // Tiny oak-leaf clusters, not blossom speckles; rare highlights connect to the lobe lighting.
  if(tone>=4&&d>.16&&grain>.975){r(c,pal[Math.min(6,tone+1)],x,y,2,1);if(small>.5)r(c,pal[tone],x+1,y+1);}
 }
}
export function paintFoliage(c,season,part){
 if(season==='winter')return;const list=part==='back'?back:front;list.forEach((p,i)=>lobe(c,season,p,i+(part==='back'?0:100)));
}
export function paintPart(c,season,part){if(part==='shadow')paintShadow(c);else if(part==='wood')paintWood(c,season);else paintFoliage(c,season,part);}
const cache=new Map();
export function oakCacheStats(){return {seasons:cache.size,canvases:cache.size*4};}
function layers(season){
 if(cache.has(season))return cache.get(season);
 const {w,h,ox,oy}=SIZE,q={};
 for(const part of ['shadow',...PARTS]){
  const img=document.createElement('canvas');img.width=w;img.height=h;const g=img.getContext('2d',{willReadFrequently:true});g.translate(ox,oy);paintPart(g,season,part);
  q[part]={img,mask:part==='shadow'?null:g.getImageData(0,0,w,h).data};
 }
 cache.set(season,q);return q;
}
export function actorRect(pos,raised=true){
 const x=pos.x*TILE-OAK.x,y=pos.y*TILE-OAK.y+(raised?HEIGHT-elevation(pos):0);
 return {left:x-6,right:x+6,top:y-17,bottom:y+1};
}
export function targetsFor(pos,masks,raised=true){
 if(pos.region!=='village'||pos.y*TILE>=OAK.base)return {...OPAQUE};
 const rect=actorRect(pos,raised),{w,h,ox,oy}=SIZE;
 return Object.fromEntries(PARTS.map(k=>[k,maskOverlap(masks[k],rect,w,h,ox,oy)?(k==='wood'?.24:.28):1]));
}
export function occlusionTargets(pos,season,raised=true){
 if(pos.region!=='village'||pos.y*TILE>=OAK.base)return {...OPAQUE};
 const q=layers(season);return targetsFor(pos,Object.fromEntries(PARTS.map(k=>[k,q[k].mask])),raised);
}
export function drawShadow(c,x,y){c.save();c.translate(x,y);if(typeof document==='undefined'||!c.drawImage)paintShadow(c);else c.drawImage(layers('spring').shadow.img,-SIZE.ox,-SIZE.oy);c.restore();}
export function drawOak(c,season,x,y,alpha=OPAQUE){
 c.save();c.translate(x,y);if(typeof document==='undefined'||!c.drawImage){for(const k of PARTS)paintPart(c,season,k);}else{const q=layers(season);c.imageSmoothingEnabled=false;for(const k of PARTS){c.save();c.globalAlpha=alpha[k];c.drawImage(q[k].img,-SIZE.ox,-SIZE.oy);c.restore();}}c.restore();
}
