// MAP-02.8.3: mature monumental oak, original procedural pixel art.
import {TILE} from '../map-01-5-1/model.mjs';
import {OAK,HEIGHT,elevation} from '../map-02-4/layout.mjs';
import {PARTS,OPAQUE,maskOverlap} from '../map-02-2/occlusion.mjs';
export const SIZE=Object.freeze({w:152,h:150,ox:76,oy:137});
export const SEASONS=['spring','summer','autumn','winter'];

// Drawn on a native pixel grid, with continuous tapered wood and tiny leaf fans.
const palettes={
 spring:['#233c38','#2d4b40','#3d6542','#527d40','#729b48','#97b855','#b5d16d','#d1e18a'],
 summer:['#213b38','#2b4a3d','#375f3d','#4b783d','#69913f','#87ab4d','#a7c563','#c3d77d'],
 autumn:['#493c2c','#644a2f','#845a30','#a67436','#c18a3c','#d6a34e','#e9bd69','#f2d58a']
};
const bark=['#3e3732','#51443b','#695544','#82684e','#a1835d','#bca078','#d0b58b'];
function hash(x,y,k=0){let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
const r=(c,col,x,y,w=1,h=1)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function ellipse(c,col,x,y,rx,ry){for(let dy=-ry;dy<=ry;dy++){const d=Math.floor(rx*Math.sqrt(Math.max(0,1-(dy/ry)**2)));if(d)r(c,col,x-d,y+dy,2*d+1,1);}}
const limbs=[
 [[-3,-5,11.5],[-4,-18,10],[-2,-33,9],[-6,-49,9],[-3,-66,6.8],[-9,-82,4.5],[-15,-99,2],[-12,-114,.4]],
 [[-5,-42,7],[-18,-53,6],[-33,-66,4],[-43,-78,2.5],[-51,-91,.4]],
 [[-4,-25,5.5],[-15,-38,4.3],[-27,-42,2.8],[-37,-37,1.8],[-47,-42,1.1],[-52,-53,.4]],
 [[1,-35,6.7],[12,-46,5.6],[27,-53,4.1],[39,-66,2.6],[51,-77,.4]],
 [[-3,-51,6],[9,-68,5],[16,-84,3.2],[27,-99,1.8],[34,-112,.4]],
 [[-9,-69,3.5],[-20,-84,2.7],[-32,-97,1.6],[-39,-109,.4]],
 [[15,-47,3.4],[30,-43,2.8],[41,-48,1.8],[53,-59,.4]]
];
const roots=[
 [[-9,-8,7.2],[-14,-3,5.8],[-22,0,3.8],[-30,4,1.9],[-35,6,.4]],
 [[-6,-7,6.4],[-10,0,4.8],[-15,5,3.1],[-22,9,.4]],
 [[0,-7,6.6],[1,0,4.5],[5,5,2.9],[10,10,.4]],
 [[7,-8,6.4],[13,-3,5],[20,0,3.6],[27,3,1.7],[34,5,.4]],
 [[5,-5,4.3],[11,1,2.7],[17,6,1.4],[21,7,.35]]
];
const winterTwigs=[
 [[-39,-65,2.2],[-47,-83,1.4],[-44,-94,.35]], [[-28,-57,2.1],[-33,-72,1.2],[-30,-86,.35]],
 [[-1,-79,2.5],[7,-96,1.5],[8,-116,.4]], [[-13,-75,2.2],[-17,-94,1.1],[-24,-111,.35]],
 [[40,-73,2.1],[42,-90,1.2],[38,-102,.35]], [[28,-60,2],[37,-56,1.1],[52,-58,.35]],
 [[-39,-43,1.5],[-50,-39,.9],[-60,-44,.35]], [[24,-79,1.7],[36,-89,1.1],[43,-105,.35]]
];
function cat(a,b,c,d,t){return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);}
function segments(paths,isRoot=false){
 const out=[];
 for(const path of paths){
  let prev=path[0];
  for(let j=0;j<path.length-1;j++){const a=path[Math.max(0,j-1)],b=path[j],c=path[j+1],d=path[Math.min(path.length-1,j+2)],n=Math.max(3,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/3));
   for(let i=1;i<=n;i++){const t=i/n,q=[0,1,2].map(k=>cat(a[k],b[k],c[k],d[k],t));q[2]=Math.max(.28,q[2]);out.push({a:prev,b:q,root:isRoot});prev=q;}
  }
 }return out;
}
const normal=[...segments(limbs),...segments(roots,true)],winter=[...normal,...segments(winterTwigs)];
function woodAt(x,y,seg){
 let best=null,depth=-1e6;
 for(const s of seg){
  const [ax,ay,ar]=s.a,[bx,by,br]=s.b,ys=s.root?1.5:1,dx=bx-ax,dy=(by-ay)*ys;
  if(x<Math.min(ax,bx)-Math.max(ar,br)-1||x>Math.max(ax,bx)+Math.max(ar,br)+1||y<Math.min(ay,by)-Math.max(ar,br)-1||y>Math.max(ay,by)+Math.max(ar,br)+1)continue;
  const t=clamp(((x-ax)*dx+(y-ay)*ys*dy)/(dx*dx+dy*dy||1),0,1),cx=ax+(bx-ax)*t,cy=ay+(by-ay)*t,rr=ar+(br-ar)*t;
  const ux=x-cx,uy=(y-cy)*ys,d=Math.hypot(ux,uy),inside=rr-d;
  if(inside>depth&&inside>=0){depth=inside;best={u:(ux*(-dy)+uy*dx)/(Math.hypot(dx,dy)||1)/rr,ux:ux/rr,uy:uy/rr,depth,rr,root:s.root};}
 }return best;
}
const woodCache=new Map();
function woodRaster(season){
 const cold=season==='winter';if(woodCache.has(cold))return woodCache.get(cold);
 const rows=[],seg=cold?winter:normal;
 for(let y=-130;y<=11;y++)for(let x=-66;x<=66;x++){
  const a=woodAt(x,y,seg);if(!a)continue;
  // Shared silhouette: internal junctions have no black borders. Light changes continuously over the curved surface.
  const light=clamp(.42-.46*a.ux-.18*a.uy,0,1),flow=x+2.4*Math.sin(y*.071)+1.2*Math.sin(y*.16+x*.065),groove=Math.sin(flow*.94);
  let tone=Math.round(.7+light*5.4+(groove>.70?-.9:groove<-.72?.6:0)+(hash(Math.floor(flow),Math.floor(y/7),8)-.5)*.55);
  if(a.depth<.45)tone=Math.min(tone,2);if(!a.root&&y<-32)tone=Math.max(0,tone-1);
  let color=bark[clamp(tone,0,6)];
  // Roots partly disappear into grass: modest moss near their tips, not a separate grass patch.
  if(!cold&&a.root&&y>=1&&Math.abs(x)>13&&hash(Math.floor(x/2),Math.floor(y/2),72)>.59)color=['#677b49','#7f9258','#8c9f61'][hash(x,y,9)>.6?2:hash(x,y,9)>.25?1:0];
  if(cold&&a.uy<-.48&&a.rr>=2&&y<-25&&hash(Math.floor(x/3),Math.floor(y/2),31)>.4)color='#d2ded2';
  rows.push([x,y,color]);
 }
 woodCache.set(cold,rows);return rows;
}
export function paintShadow(c){ellipse(c,'#263b2924',9,3,44,8);ellipse(c,'#263b2930',2,2,31,6);ellipse(c,'#263b2926',0,0,20,3);}
export function paintWood(c,season){
 for(const [x,y,color] of woodRaster(season))r(c,color,x,y);
 // Small uneven knot with a curved lip. Avoid a large black hole and bright hard outline.
 for(let y=-25;y<=-15;y++)for(let x=-8;x<=1;x++){
  const u=(x+3.7+.6*Math.sin(y*.5))/3.1,v=(y+20)/4.7,d=Math.hypot(u,v);if(d>1)continue;
  r(c,d>.78?(u<0?bark[4]:bark[2]):d>.52?bark[1]:'#40372d',x,y);
 }
 r(c,bark[4],-7,-20,1,4);r(c,bark[2],-6,-14,2,1);
}
// Open, asymmetrical crown: separated boughs and intentional negative space.
// The darker rear crown remains behind wood; selected foreground leaf sprays overlap branches.
const back=[
 [-44,-94,15,15,2],[-29,-109,18,15,3],[-9,-116,18,12,4],[11,-108,19,15,3],[31,-100,17,15,1],
 [49,-85,13,14,0],[-56,-76,12,12,2],[-38,-78,17,13,2],[-17,-88,19,15,2],[5,-88,18,15,1],
 [25,-77,17,15,0],[48,-65,15,13,0],[35,-57,14,11,0],[-22,-64,14,10,1]
];
const front=[
 [-37,-101,13,11,4],[-12,-106,16,12,4],[14,-98,14,12,3],
 [-48,-80,13,12,3],[-25,-82,15,12,3],[-1,-80,13,11,3],[24,-85,12,10,1],
 [-28,-58,14,11,3],[-49,-53,10,9,3],[12,-64,12,11,2],[42,-63,12,10,1],
 [26,-48,11,9,1]
];
// Sparse gaps run between boughs, not through the central crown or wood. Each opening has an uneven edge.
const gaps=[[-40,-58,5.5,4.3],[-14,-48,6,5],[5,-53,4.7,3.8],[37,-77,4.7,3.2],[57,-74,3,4],[-42,-88,2.8,3.5],[18,-93,3.8,2.7]];
function gapAt(x,y){
 return gaps.some(([cx,cy,rx,ry],i)=>Math.hypot((x-cx)/rx,(y-cy)/ry)<.93+.12*Math.sin(x*.8+y*.5+i));
}
function leaf(c,p,x,y,t,dir){
 const col=p[clamp(t,0,7)],hi=p[clamp(t+1,0,7)];
 if(dir===0){r(c,col,x,y,2,2);r(c,col,x-1,y+1,3,1);r(c,hi,x,y-1,1,1);}
 else if(dir===1){r(c,col,x-1,y,3,2);r(c,col,x,y-1,1,1);r(c,hi,x-1,y,1,1);}
 else if(dir===2){r(c,col,x,y,2,3);r(c,col,x+2,y,1,1);r(c,hi,x,y,1,1);}
 else{r(c,col,x,y,2,2);r(c,col,x-1,y-1,2,1);r(c,hi,x-1,y-1,1,1);}
}
function paintFoliageRaster(c,season,list,frontLayer){
 const p=palettes[season];if(!p)return;
 // Individual leaf stamps use a clipped pixel sink; gaps remain genuine transparent pixels.
 const sink={fillStyle:'',fillRect(x,y,w,h){c.fillStyle=this.fillStyle;for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(!gapAt(i,j))c.fillRect(i,j,1,1);}};
 for(let i=0;i<list.length;i++){
  const [cx,cy,rx,ry,base]=list[i],seed=i+(frontLayer?150:10),leaves=[];
  for(let y=-ry;y<=ry;y+=3)for(let x=-rx;x<=rx;x+=3){
   const jx=x+Math.floor(hash(x,y,seed)*3)-1,jy=y+Math.floor(hash(x,y,seed+1)*3)-1;
   const u=jx/rx,v=jy/ry,ang=Math.atan2(v,u),d=1+.12*Math.sin(ang*5+seed)+.07*Math.cos(ang*9-seed)-Math.hypot(u,v);
   if(d<0||hash(x,y,seed+6)<(d<.18?.48:frontLayer?.20:.10))continue;
   const wx=cx+jx,wy=cy+jy;
   // Light is chosen per bough and surface, not a single bright lower hemisphere.
   const sun=Math.max(0,1-Math.hypot((u+.36)*.78,(v+.42)*.86)),patch=hash(Math.floor(wx/5),Math.floor(wy/5),seed+20);
   let tone=Math.round(base*.77+sun*2.7+(patch-.5)*1.5+(hash(wx,wy,seed+9)-.5)*.7);
   if(!frontLayer)tone=Math.min(tone,4);else if(base<=1)tone=Math.min(tone,3);
   if(v>.38)tone-=1;
   leaves.push({x:wx,y:wy,t:clamp(tone,0,6),dir:Math.floor(hash(wx,wy,seed+42)*4)});
  }
  // Dark leaf underlayer: stays continuous within each bough, not across the gaps.
  for(const g of leaves){leaf(sink,p,g.x,g.y+1,Math.max(0,g.t-2),(g.dir+1)%4);leaf(sink,p,g.x-1,g.y,Math.max(0,g.t-2),g.dir);}
  for(const g of leaves){leaf(sink,p,g.x,g.y,g.t,g.dir);if(hash(g.x,g.y,seed+82)>.56)leaf(sink,p,g.x+2,g.y-1,g.t,(g.dir+2)%4);if(g.t>=4&&hash(g.x,g.y,seed+83)>.76)leaf(sink,p,g.x-1,g.y-2,Math.min(7,g.t+1),(g.dir+1)%4);}
 }
}
export function paintFoliage(c,season,part){if(season!=='winter')paintFoliageRaster(c,season,part==='back'?back:front,part==='front');}
export function paintBasePart(c,season,part){if(part==='shadow')paintShadow(c);else if(part==='wood')paintWood(c,season);else paintFoliage(c,season,part);}
// A second, 2x texture pass. Every detail is confined to the original alpha silhouette.
// All coordinates of the original artist, collision and occlusion masks stay in world pixels.
export const DETAIL_SCALE=2;
export const DETAIL_SIZE=Object.freeze({w:SIZE.w*2,h:SIZE.h*2,ox:SIZE.ox*2,oy:SIZE.oy*2});
const detailCache=new Map();
function baseRaster(season,part){
 const data=new Uint8ClampedArray(SIZE.w*SIZE.h*4);
 paintBasePart({fillStyle:'',fillRect(x,y,w,h){
  const s=this.fillStyle.slice(1),col=[0,2,4].map(k=>parseInt(s.slice(k,k+2),16)),a=s.length===8?parseInt(s.slice(6),16):255;
  for(let j=y+SIZE.oy;j<y+SIZE.oy+h;j++)for(let i=x+SIZE.ox;i<x+SIZE.ox+w;i++){
   if(i<0||j<0||i>=SIZE.w||j>=SIZE.h)throw Error('base clipped');
   const k=(j*SIZE.w+i)*4;data.set([...col,a],k);
  }
 }},season,part);return data;
}
export function detailedRaster(season,part){
 const key=season+':'+part;if(detailCache.has(key))return detailCache.get(key);
 const b=baseRaster(season,part),{w,h,ox,oy}=DETAIL_SIZE,rgba=new Uint8ClampedArray(w*h*4);
 const at=(x,y)=>((y>>1)*SIZE.w+(x>>1))*4;
 const pixel=(x,y)=> (y*w+x)*4;
 const valid=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&b[at(x,y)+3]!==0;
 const shade=(x,y,d,kind='neutral')=>{
  if(!valid(x,y))return;const k=pixel(x,y),q=at(x,y),col=b[q],green=b[q+1],blue=b[q+2];
  const tint=kind==='leaf'?[1.12,1.02,.57]:kind==='wood'?[1.06,.88,.62]:[.78,1,.93];
  rgba[k]=clamp(Math.round(col+d*tint[0]),0,255);rgba[k+1]=clamp(Math.round(green+d*tint[1]),0,255);rgba[k+2]=clamp(Math.round(blue+d*tint[2]),0,255);
 };
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=pixel(x,y),q=at(x,y);rgba[k]=b[q];rgba[k+1]=b[q+1];rgba[k+2]=b[q+2];rgba[k+3]=b[q+3];}
 if(part==='wood'){
  // Longitudinal fissures, lit edges and cross-grain on the curved bark, following existing branch/root axes.
  const seg=season==='winter'?winter:normal;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   if(!valid(x,y))continue;
   const u=(x-ox+.5)/2,v=(y-oy+.5)/2,q=at(x,y);
   if(b[q+2]>b[q]||b[q+1]>b[q])continue; // protect snow and moss
   if(u>-9&&u<2&&v>-27&&v<-13)continue; // protect knot silhouette
   const surf=woodAt(u,v,seg);if(!surf)continue;
   const flow=(surf.root?(v*.91-u*.22*Math.sign(u||1)):(u+2.4*Math.sin(v*.071)+1.2*Math.sin(v*.16+u*.065)));
   const ridge=Math.sin(flow*2.2+.35*Math.sin(v*.38)),fine=Math.sin(flow*4.6+.4*Math.sin(v*.31));
   let d=ridge>.87?-19:ridge<-.86?15:0;
   if(fine>.94&&hash(Math.floor(flow*2),Math.floor(v/4),17)>.38)d-=7;
   if(surf.root&&Math.abs(u)>10&&surf.depth>.6&&surf.uy<-.18&&surf.uy>-.74)d+=7;
   if(!surf.root&&v<-37)d*=.75;
   if(d)shade(x,y,d,'wood');
  }
  // Small tapered splits following the root flare, no painted marks outside original wood.
  for(const [ax,ay,bx,by] of [[-12,-7,-27,3],[-7,-8,-17,7],[2,-7,8,8],[11,-6,29,4]]){
   const n=Math.ceil(Math.hypot(bx-ax,by-ay)*2);
   for(let j=0;j<=n;j++){const t=j/n,x=Math.round(ox+2*(ax+(bx-ax)*t)),y=Math.round(oy+2*(ay+(by-ay)*t+.65*Math.sin(t*8)));
    if(t<.9){shade(x,y,-20,'wood');shade(x,y-1,17,'wood');}
   }
  }
 }else if(part==='back'||part==='front'){
  // Small directional leaf pairs with vein highlights. Keep the dark lower boughs dark.
  for(let y=3;y<h-3;y+=4)for(let x=3;x<w-3;x+=4){
   const px=x+Math.floor(hash(x,y,31)*3)-1,py=y+Math.floor(hash(x,y,32)*3)-1;
   if(!valid(px,py))continue;const q=at(px,py),lum=.24*b[q]+.64*b[q+1]+.12*b[q+2];
   const patch=hash(Math.floor(px/12),Math.floor(py/10),part==='front'?75:74);
   if(hash(px,py,33)<.34||lum<56)continue;
   const sign=hash(px,py,37)>.5?1:-1,bright=lum>125?22:lum>85?15:9;
   const d=bright*(.7+patch*.6);
   // Two asymmetric leaf blades, plus a finer stem. Shading follows the local underlying color.
   for(const [dx,dy,m] of [[0,0,-.6],[-1,-1,.7],[-2,-2,1],[-1,-2,.75],[0,-1,.5],[1,0,.4],[2,-1,.8],[3,-2,1],[2,-2,.7],[1,-1,.5],[0,1,-.4]]){
    shade(px+dx*sign,py+dy,d*m,'leaf');
   }
   if(lum>144&&patch>.56){shade(px-sign,py-3,d*1.12,'leaf');shade(px+2*sign,py-3,d*.92,'leaf');}
  }
  // Lift a little of the reflected green in shaded leaf clusters, leaving holes and silhouette untouched.
  if(season!=='autumn')for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   if(!valid(x,y))continue;const q=at(x,y),k=pixel(x,y);
   if(b[q+1]<88&&hash(Math.floor(x/9),Math.floor(y/8),93)>.66)rgba[k+1]=Math.min(255,rgba[k+1]+6);
  }
 }
 const result={rgba,base:b};detailCache.set(key,result);return result;
}
export function paintPart(c,season,part){
 const {w,h,ox,oy}=DETAIL_SIZE,{rgba}=detailedRaster(season,part);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=(y*w+x)*4;if(!rgba[k+3])continue;
  c.fillStyle='#'+Array.from(rgba.slice(k,k+4),v=>v.toString(16).padStart(2,'0')).join('');c.fillRect(x-ox,y-oy,1,1);
 }
}
const cache=new Map();
export function oakCacheStats(){return {seasons:cache.size,canvases:cache.size*4,textureScale:2};}
function layers(season){
 if(cache.has(season))return cache.get(season);
 const {w,h}=DETAIL_SIZE,q={};
 for(const part of ['shadow',...PARTS]){
  const img=document.createElement('canvas');img.width=w;img.height=h;const g=img.getContext('2d');
  const d=detailedRaster(season,part),im=g.createImageData(w,h);im.data.set(d.rgba);g.putImageData(im,0,0);
  q[part]={img,mask:part==='shadow'?null:d.base};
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
export function drawShadow(c,x,y){c.save();c.translate(x,y);if(typeof document==='undefined'||!c.drawImage)paintBasePart(c,'spring','shadow');else{c.imageSmoothingEnabled=false;c.drawImage(layers('spring').shadow.img,-SIZE.ox,-SIZE.oy,SIZE.w,SIZE.h);}c.restore();}
export function drawOak(c,season,x,y,alpha=OPAQUE){
 c.save();c.translate(x,y);if(typeof document==='undefined'||!c.drawImage){for(const k of ['back','wood','front'])paintBasePart(c,season,k);}else{const q=layers(season);c.imageSmoothingEnabled=false;for(const k of ['back','wood','front']){c.save();c.globalAlpha=alpha[k];c.drawImage(q[k].img,-SIZE.ox,-SIZE.oy,SIZE.w,SIZE.h);c.restore();}}c.restore();
}
