// MAP-02.8.1: mature monumental oak, original procedural pixel art.
import {TILE} from '../map-01-5-1/model.mjs';
import {OAK,HEIGHT,elevation} from '../map-02-4/layout.mjs';
import {PARTS,OPAQUE,maskOverlap} from '../map-02-2/occlusion.mjs';
export const SIZE=Object.freeze({w:152,h:150,ox:76,oy:137});
export const SEASONS=['spring','summer','autumn','winter'];

// Drawn on a native pixel grid, with continuous tapered wood and tiny leaf fans.
const palettes={
 spring:['#263d37','#314c38','#3e6338','#547e3d','#719849','#96b85b','#b9d477','#d2e58a'],
 summer:['#233b34','#2d4b35','#3b6035','#507638','#6b913f','#88ab50','#a9c66a','#c0d77b'],
 autumn:['#493c2c','#644a2f','#845a30','#a67436','#c18a3c','#d6a34e','#e9bd69','#f2d58a']
};
const bark=['#43372e','#564639','#6d5541','#87694e','#a1815d','#bd9e76','#d4b890'];
function hash(x,y,k=0){let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
const r=(c,col,x,y,w=1,h=1)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function ellipse(c,col,x,y,rx,ry){for(let dy=-ry;dy<=ry;dy++){const d=Math.floor(rx*Math.sqrt(Math.max(0,1-(dy/ry)**2)));if(d)r(c,col,x-d,y+dy,2*d+1,1);}}
const limbs=[
 // x, y, radius. Curve endpoints gradually vanish instead of ending in rectangular stamps.
 [[-2,0,13],[-3,-15,11],[-5,-32,10],[-2,-48,10],[3,-64,8],[-1,-79,5],[-5,-97,2],[-7,-111,.45]],
 [[-4,-35,8],[-15,-48,7],[-28,-57,5.5],[-39,-65,3.5],[-51,-74,1.8],[-57,-83,.4]],
 [[-5,-19,6],[-16,-35,5],[-27,-43,3.5],[-39,-43,2.5],[-49,-50,1.5],[-55,-58,.4]],
 [[3,-38,7],[15,-51,6],[28,-60,4.5],[40,-73,3],[48,-82,1.5],[56,-91,.4]],
 [[2,-49,7],[14,-65,5.5],[24,-79,3.5],[26,-96,1.7],[31,-111,.4]],
 [[-2,-63,4],[-15,-77,3.5],[-27,-88,2],[-34,-103,.4]],
 [[15,-55,3.5],[31,-59,3],[44,-62,1.6],[54,-69,.4]]
];
const roots=[
 [[-9,-9,7],[-15,-3,5.5],[-23,0,3.6],[-29,4,1.8],[-34,7,.45]],
 [[-6,-8,6],[-11,0,4.8],[-15,5,2.8],[-19,9,.4]],
 [[1,-8,6],[3,0,4],[7,5,2.5],[10,10,.45]],
 [[7,-8,6],[14,-2,5],[21,1,3.2],[29,3,1.6],[34,5,.45]],
 [[-1,-4,4],[-3,2,3],[-6,7,1.7],[-7,10,.35]]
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
  const light=clamp(.55-.36*a.ux-.17*a.uy,0,1),flow=x+2.4*Math.sin(y*.071)+1.2*Math.sin(y*.16+x*.065),groove=Math.sin(flow*.94);
  let tone=Math.round(1.0+light*4.4+(groove>.75?-.85:groove<-.72?.64:0)+(hash(Math.floor(flow),Math.floor(y/5),8)-.5)*.75);
  if(a.depth<.45)tone=Math.min(tone,2);
  let color=bark[clamp(tone,0,6)];
  // Roots partly disappear into grass: modest moss near their tips, not a separate grass patch.
  if(!cold&&a.root&&y>=0&&Math.abs(x)>13&&hash(Math.floor(x/2),Math.floor(y/2),72)>.73)color=['#677b49','#7f9258','#8c9f61'][hash(x,y,9)>.6?2:hash(x,y,9)>.25?1:0];
  if(cold&&a.uy<-.48&&a.rr>=2&&y<-25&&hash(Math.floor(x/3),Math.floor(y/2),31)>.4)color='#d2ded2';
  rows.push([x,y,color]);
 }
 woodCache.set(cold,rows);return rows;
}
export function paintShadow(c){ellipse(c,'#263b2924',9,3,44,8);ellipse(c,'#263b2930',2,2,31,6);ellipse(c,'#263b2926',0,0,20,3);}
export function paintWood(c,season){
 for(const [x,y,color] of woodRaster(season))r(c,color,x,y);
 // Small uneven knot with a curved lip. Avoid a large black hole and bright hard outline.
 for(let y=-25;y<=-13;y++)for(let x=-8;x<=3;x++){
  const u=(x+2.7+.6*Math.sin(y*.5))/4.3,v=(y+19)/6.1,d=Math.hypot(u,v);if(d>1)continue;
  r(c,d>.78?(u<0?bark[4]:bark[2]):d>.52?bark[1]:'#40372d',x,y);
 }
 r(c,bark[4],-7,-20,1,4);r(c,bark[2],-6,-14,2,1);
}
// Airy asymmetrical crown: each cluster has a distinct branch endpoint and dozens of tiny leaf fans.
// No per-lobe dark outline. Shared shadow colors connect the crown; edges are formed by individual leaves.
const back=[
 [-43,-93,20,17],[-23,-109,22,16],[-2,-112,22,17],[20,-105,21,18],[40,-94,20,17],[51,-80,13,15],
 [-51,-75,15,15],[-30,-83,23,19],[-7,-87,24,20],[17,-83,25,19],[39,-72,20,18]
];
const front=[
 [-53,-64,11,11],[-40,-70,15,13],[-20,-76,17,14],[1,-76,18,14],[23,-74,17,14],[46,-61,15,12],
 [-26,-54,15,11],[-5,-57,16,12],[16,-53,16,11],[34,-56,13,11],[-49,-49,8,8]
];
function leaf(c,p,x,y,t,dir,size){
 const col=p[clamp(t,0,7)],hi=p[clamp(t+1,0,7)];
 // Lobed 3–5 pixel silhouette, different orientation for every fan.
 if(dir===0){r(c,col,x,y,2,3);r(c,col,x-1,y+1,4,1);if(size>1)r(c,col,x,y-1,1,1);r(c,hi,x,y,1,1);}
 else if(dir===1){r(c,col,x-2,y,4,2);r(c,col,x-1,y-1,2,3);if(size>1)r(c,col,x-3,y,1,1);r(c,hi,x-1,y-1,2,1);}
 else if(dir===2){r(c,col,x,y,3,2);r(c,col,x+1,y-1,2,3);if(size>1)r(c,col,x+3,y+1,1,1);r(c,hi,x+1,y-1,1,1);}
 else{r(c,col,x,y,2,2);r(c,col,x-1,y-1,2,1);r(c,col,x+1,y+2,1,1);r(c,hi,x-1,y-1,1,1);}
}
function fan(c,p,x,y,t,i){
 const dir=Math.floor(hash(x,y,i)*4);leaf(c,p,x,y,t,dir,2);
 leaf(c,p,x-2,y+1,t-1,(dir+1)%4,1);
 leaf(c,p,x+2,y-1,t,(dir+2)%4,1);
 if(hash(x,y,i+2)>.45)leaf(c,p,x+1,y+3,t-1,(dir+3)%4,1);
 if(hash(x,y,i+5)>.62)leaf(c,p,x-1,y-3,t+1,dir,1);
}
function foliage(c,season,list,frontLayer){
 const p=palettes[season];if(!p)return;
 // Irregular silhouettes with gaps in lower lobes: sampled fans rather than filled ellipses.
 const groups=[];
 for(let i=0;i<list.length;i++){
  const [cx,cy,rx,ry]=list[i],seed=i+(frontLayer?150:10);
  for(let y=-ry;y<=ry;y+=3)for(let x=-rx;x<=rx;x+=3){
   const jx=x+Math.floor(hash(x,y,seed)*3)-1,jy=y+Math.floor(hash(x,y,seed+1)*3)-1;
   const u=jx/rx,v=jy/ry,ang=Math.atan2(v,u),edge=1+.10*Math.sin(ang*5+seed)+.06*Math.cos(ang*9-seed),d=edge-Math.hypot(u,v);
   if(d<0||hash(x,y,seed+6)<(d<.19?.32:frontLayer?.16:.10))continue;
   const wx=cx+jx,wy=cy+jy,light=.54-.22*u-.29*v-.18*(wx/66),patch=hash(Math.floor(wx/7),Math.floor(wy/6),seed+20);
   let tone=Math.round((frontLayer?2.1:1.1)+light*3.7+(patch-.5)*2.0+(hash(wx,wy,seed+9)-.5)*.85);
   if(d<.15&&v>.1)tone-=1;
   groups.push({x:wx,y:wy,t:clamp(tone,0,6),i:seed});
  }
 }
 // Depth-ordered dark underleaves and selected sunlit fans; no hard concentric rims.
 groups.sort((a,b)=>a.y-b.y||a.x-b.x);
 for(const g of groups)fan(c,p,g.x,g.y+1,Math.max(0,g.t-2),g.i);
 for(const g of groups){
  fan(c,p,g.x,g.y,g.t,g.i+5);
  if(g.t>=4&&hash(g.x,g.y,g.i+82)>.73)leaf(c,p,g.x-1,g.y-2,Math.min(7,g.t+1),g.i%4,1);
 }
}
export function paintFoliage(c,season,part){if(season!=='winter')foliage(c,season,part==='back'?back:front,part==='front');}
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
