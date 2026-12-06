// MAP-02.9.3 — rebuild from a single authored ground plan, not successive patches.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {tile,regionAt,route,START} from '../map-01-5-1/regions.mjs';
import {prepareTown as priorTown,BUILDINGS as PRIOR,SHORT,POINTS as OLD_POINTS,coastalGround} from '../map-02-7/town.mjs';
import {PORTALS,walk,closedRuralEdge,urbanPlan as oldPlan,drawPlan as oldDrawPlan} from '../map-02-9-1/urban.mjs';
import {FAIR,plazaNavigation} from '../map-02-8-3/layout.mjs';
export {PORTALS,walk,closedRuralEdge,SHORT,coastalGround};
export const CORE=Object.freeze({x:44,y:39,w:82,h:88});
// The image is the composition reference, not a bitmap. Footprints are deliberately provisional.
const positions={
 lia:[50,49,12,9,56,59],'home-a':[65,49,6,8,68,58],elian:[73,49,10,8,78,58],
 aldren:[93,48,13,10,99,59],warehouse:[110,49,11,9,115,59],
 cora:[56,63,16,10,65,74],nilo:[103,63,13,9,109,73],
 lidia:[54,85,14,9,61,95],elysia:[68,96,13,9,74,106],
 helena:[113,85,12,9,119,95],toren:[90,97,17,10,98,108],
 torenhome:[94,112,8,8,98,121],'home-b':[113,97,8,9,117,107]
};
export const BUILDINGS=Object.freeze(PRIOR.map(l=>{const p=positions[l.id];if(!p)return l;const [x,y,w,h,ex,ey]=p;return Object.freeze({...l,x,y,w,h,ex,ey});}));
export const buildingsFor=m=>BUILDINGS.filter(l=>m.owns(l.x,l.y));
export const TRAINING=Object.freeze({x:102,y:85,w:10,h:10,ex:107,ey:94});
export const POINTS=Object.freeze([{id:'smith-work',name:'Posto de trabalho de Toren',x:103,y:105},{id:'training',name:'Campo de treinamento',x:TRAINING.ex,y:TRAINING.ey},...OLD_POINTS.filter(p=>!PRIOR.some(l=>l.id===p.id)),...BUILDINGS.map(l=>Object.freeze({id:l.id,name:l.name,x:l.ex,y:l.ey}))]);
export const pointsFor=id=>[...POINTS.filter(p=>regionAt(p.x,p.y)===id),...PORTALS.filter(p=>p.from===id).map(p=>({...p,portal:true}))];
// Round-rect signed distance. A single contiguous civic court, not a cross or a stack of expanding bands.
function rounded(x,y,l,t,r,b,k){
 const dx=Math.abs(x-(l+r)/2)-(r-l)/2+k,dy=Math.abs(y-(t+b)/2)-(b-t)/2+k;
 return Math.hypot(Math.max(dx,0),Math.max(dy,0))+Math.min(Math.max(dx,dy),0)-k;
}
export function squareDistance(x,y){
 // Compact upper terrace, generous but shallower rectangular event court. A smooth union joins them.
 const a=rounded(x,y,77.5,69.5,97.5,84,3.7),b=rounded(x,y,74,76.5,101,91.5,4.3);
 const h=Math.max(0,1-Math.abs(a-b)/2.1);
 return Math.min(a,b)-h*h*.525;
}
export const squareContains=(x,y)=>squareDistance(x+.5,y+.5)<=0;
export const STREETS=Object.freeze([
 // four directional axes: north, west, east (future bridge), south
 {id:'north',r:1.5,p:[[84.5,39.5],[84.5,54],[85,57],[87.5,60.5],[87.5,69.5]]},
 {id:'west',r:1.6,p:[[44.5,75.5],[49,75.5],[53,77],[57,80.5],[75.5,80.5]]},
 {id:'east',r:1.6,p:[[99.5,80.5],[123.5,80.5]]},
 {id:'south',r:1.5,p:[[87.5,90.5],[87.5,126.5]]},
 // northern service street and the two green pockets flanking the oak
 {id:'north-row',r:1.25,p:[[54.5,59.5],[67.5,60.5],[87.5,60.5],[115.5,60.5],[122,62.5],[122,76.5],[123.5,80.5]]},
 {id:'left-lane',r:1.25,p:[[74.5,60.5],[74.5,65],[75.5,70],[76.5,74],[77.5,79]]},
 {id:'right-lane',r:1.25,p:[[101,60.5],[101,65],[100,70],[99,74],[97.5,79]]},
 // local southern loop, fully internal (no former rural portal or branch)
 {id:'local-loop',r:1.45,p:[[49,75.5],[49,85],[50,93],[53,100],[59,106],[65,109],[87,109],[115,109],[121,107],[124,102],[125,97],[125,85],[123.5,80.5]]},
 {id:'tavern',r:1,p:[[65.5,74.5],[65.5,80.5]]},
 {id:'market',r:1,p:[[109.5,73.5],[109.5,80.5]]},
 {id:'nursery',r:1,p:[[61.5,95.5],[61.5,102.5],[65,109]]},
 {id:'healer',r:.85,p:[[74.5,106.5],[74.5,109]]},
 {id:'guard',r:.85,p:[[119.5,95.5],[119.5,96.5],[125,96.5]]},
 {id:'smith',r:1.05,p:[[98.5,107.5],[98.5,109]]},
 {id:'smith-home',r:.85,p:[[98.5,121.5],[87.5,121.5]]},
 {id:'training-north',r:1,p:[[107.5,80.5],[107.5,85.5]]},
 {id:'training-south',r:1,p:[[107.5,94.5],[107.5,96.5],[125,96.5]]},
 {id:'guard-home',r:.85,p:[[117.5,107.5],[117.5,108.5]]},
 {id:'lia',r:.8,p:[[56.5,59.5],[56.5,60.5]]},
 {id:'elian-home',r:.8,p:[[68.5,58.5],[68.5,60.5]]},
 {id:'library',r:.8,p:[[78.5,58.5],[78.5,60.5]]},
 {id:'admin',r:.8,p:[[99.5,59.5],[99.5,60.5]]},
 {id:'warehouse',r:.8,p:[[115.5,59.5],[115.5,60.5]]}
]);
// Round every road bend with a quadratic fillet, leaving endpoints unchanged.
export function smoothRoad(p){
 const out=[p[0]];
 for(let i=1;i<p.length-1;i++){
  const a=p[i-1],b=p[i],c=p[i+1],d1=Math.hypot(a[0]-b[0],a[1]-b[1]),d2=Math.hypot(c[0]-b[0],c[1]-b[1]),r=Math.min(2.2,d1*.35,d2*.35);
  const q=b.map((v,j)=>v+(a[j]-v)*r/(d1||1)),s=b.map((v,j)=>v+(c[j]-v)*r/(d2||1));
  out.push(q);for(let k=1;k<=8;k++){const t=k/8;out.push(q.map((v,j)=>(1-t)**2*v+2*(1-t)*t*b[j]+t*t*s[j]));}
 }
 out.push(p[p.length-1]);return out;
}
const segs=STREETS.flatMap(s=>{const p=smoothRoad(s.p);return p.slice(1).map((b,i)=>{const a=p[i],dx=b[0]-a[0],dy=b[1]-a[1];return {a,b,dx,dy,d2:dx*dx+dy*dy,r:s.r};});});
export const GREEN_POCKETS=Object.freeze([{x:78,y:64,w:7,h:5},{x:90,y:64,w:7,h:5}]);
export const PLAN_FRAME=Object.freeze({left:44,top:39,right:140,bottom:117});
export function planCamera(width,height){
 const {left,top,right,bottom}=PLAN_FRAME,z=Math.min(width/((right-left)*TILE),height/((bottom-top)*TILE));
 return {z,requested:z,x:(width-(right-left)*TILE*z)/2-left*TILE*z,y:(height-(bottom-top)*TILE*z)/2-top*TILE*z};
}
export function roadDistance(x,y){
 let d=1e6;
 for(const s of segs){const t=Math.max(0,Math.min(1,((x-s.a[0])*s.dx+(y-s.a[1])*s.dy)/(s.d2||1)));d=Math.min(d,Math.hypot(x-s.a[0]-t*s.dx,y-s.a[1]-t*s.dy)-s.r);}
 return d;
}
const inCore=(x,y)=>x>=CORE.x&&x<CORE.x+CORE.w&&y>=CORE.y&&y<CORE.y+CORE.h;
const historic=(x,y)=>Math.hypot(x-87,y-74)<=3.1;
export function prepareTown(raw){
 const p=priorTown(raw),m=p.village,cells=m.cells.slice(),v={...m,cells},out={...p,village:v};
 const set=(x,y,t)=>{if(v.owns(x,y))cells[(y-m.y)*m.w+x-m.x]=t;};
 // Erase all inherited urban roads, civic paving, and old lot footprints before authoring new ones.
 for(let y=CORE.y;y<CORE.y+CORE.h;y++)for(let x=CORE.x;x<CORE.x+CORE.w;x++){
  const t=tile(v,x,y);if(t===T.path||t===T.plaza)set(x,y,T.grass);
 }
 for(const l of PRIOR.filter(l=>m.owns(l.x,l.y)))for(let y=l.y;y<l.y+l.h;y++)for(let x=l.x;x<l.x+l.w;x++)if(tile(v,x,y)===T.building)set(x,y,T.grass);
 for(const l of buildingsFor(v))for(let y=l.y;y<l.y+l.h;y++)for(let x=l.x;x<l.x+l.w;x++){
  if(!v.owns(x,y)||![T.grass,T.tree,T.path].includes(tile(v,x,y)))throw Error('new lot '+l.id+' '+x+','+y+' type '+tile(v,x,y));set(x,y,T.building);
 }
 for(let y=CORE.y;y<CORE.y+CORE.h;y++)for(let x=CORE.x;x<CORE.x+CORE.w;x++){
  if(!v.owns(x,y)||closedRuralEdge(x,y)||historic(x,y)&&tile(v,x,y)===T.tree||![T.grass,T.tree].includes(tile(v,x,y)))continue;
  if(squareContains(x,y))set(x,y,T.plaza);
  else if(roadDistance(x+.5,y+.5)<=0)set(x,y,T.path);
 }
 // Reserve an actual traversable surface before procedural planting; never overwrite water or buildings.
 for(let y=TRAINING.y;y<TRAINING.y+TRAINING.h;y++)for(let x=TRAINING.x;x<TRAINING.x+TRAINING.w;x++){
  if(!v.owns(x,y)||![T.grass,T.tree,T.path].includes(tile(v,x,y)))throw Error('training terrain '+x+','+y+' type '+tile(v,x,y));set(x,y,T.path);
 }
 // All entrance thresholds lie on the new street network, with no inherited dead ends.
 for(const l of buildingsFor(v)){
  if(!v.owns(l.ex,l.ey)||![T.path,T.grass].includes(tile(v,l.ex,l.ey)))throw Error('entrance blocked '+l.id);
  set(l.ex,l.ey,T.path);
 }
 return out;
}
export const reshapeGround=g=>g;
// Render the smooth authored silhouette over a neutral ground, not over legacy rectangular paving.
export function neutralGround(g){
 const m=g.village,cells=m.cells.slice();
 for(let y=CORE.y;y<CORE.y+CORE.h;y++)for(let x=CORE.x;x<CORE.x+CORE.w;x++)if(m.owns(x,y)&&[T.path,T.plaza].includes(tile(m,x,y)))cells[(y-m.y)*m.w+x-m.x]=T.grass;
 return {...g,village:{...m,cells,edgeTile(x,y){return m.owns(x,y)?tile(this,x,y):m.edgeTile(x,y);}}};
}
const r=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
const noise=(x,y)=>((Math.imul(x+13,73856093)^Math.imul(y+31,19349663))>>>0)%11;
const palette={
 earth:{path:['#c6a575','#c9aa78','#ccae7e'],square:['#ceb38a','#d1b78d','#d3ba91'],edge:'#ad9875',hi:'#dfc69d',joint:'#c3aa83'},
 stone:{path:['#b3a999','#b7ad9c','#bbb19f'],square:['#c0b6a3','#c3b9a7','#c6bca9'],edge:'#918b7e',hi:'#d7cdb8',joint:'#afa38e'},
 winter:{path:['#c7c7b8','#cacabb','#cdcdbe'],square:['#d0cec0','#d4d2c4','#d7d5c7'],edge:'#a8ab9e',hi:'#e3e4d7',joint:'#c0bfb1'}
};
// Sample the cell map continuously; rounding only the visual corners, not changing logical walkability.
function field(m,x,y,pred){
 const u=x-.5,v=y-.5,ix=Math.floor(u),iy=Math.floor(v),fx=u-ix,fy=v-iy;
 const a=Number(pred(tile(m,ix,iy))),b=Number(pred(tile(m,ix+1,iy))),c=Number(pred(tile(m,ix,iy+1))),d=Number(pred(tile(m,ix+1,iy+1)));
 return (a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy;
}
const isFloor=t=>t===T.path||t===T.plaza;
export function drawUrbanFloor(c,m,season,style='earth',mosaic=true){
 if(m.id!=='village')return 0;
 const p=season==='winter'?palette.winter:palette[style]||palette.earth;let count=0;
 for(let y=CORE.y;y<CORE.y+CORE.h;y++)for(let x=CORE.x;x<CORE.x+CORE.w;x++)if(isFloor(tile(m,x,y)))count++;
 // 1 world-pixel sampling, run-length grouped fills. No tile-sized stairs on diagonal streets.
 for(let py=CORE.y*TILE;py<(CORE.y+CORE.h)*TILE;py++){
  let last=null,start=0;
  for(let px=CORE.x*TILE;px<=(CORE.x+CORE.w)*TILE;px++){
   let col=null;
   if(px<(CORE.x+CORE.w)*TILE){
    const x=(px+.5)/TILE,y=(py+.5)/TILE,cell=tile(m,x,y);
    if([T.grass,T.path,T.plaza].includes(cell)){
     const a=field(m,x,y,isFloor);
     if(a>=.47){
      const sq=field(m,x,y,t=>t===T.plaza)>=.48,n=noise(Math.floor(px/5),Math.floor(py/3)),seam=py%4===3||((px+(Math.floor(py/4)%2)*3)%6===0&&py%4!==3);
      if(a<.64)col=p.edge;
      else if(a<.74)col=p.hi;
      else if(sq||style==='stone')col=seam&&n%4!==0?p.joint:p.square[n%3];
      else col=p.path[n%3];
     }
    }
   }
   if(col!==last||px===(CORE.x+CORE.w)*TILE){if(last!==null&&px>start)r(c,last,start,py,px-start,1);start=px;last=col;}
  }
 }
 if(mosaic){
  const cx=(FAIR.x+FAIR.w/2)*TILE,cy=(FAIR.y+FAIR.h/2)*TILE,ink=p.edge;
  for(let y=-16;y<=16;y++)for(let x=-20;x<=20;x++){const q=Math.hypot(x/20,y/16);if(q>=.90&&q<=1||q>=.75&&q<=.80)r(c,ink,cx+x,cy+y,1,1);}
  // A restrained leaf shape, entirely flat on the event floor.
  for(let y=-11;y<=11;y++)for(let x=-9;x<=9;x++){const w=Math.max(0,9-Math.abs(y)*.63+1.7*Math.cos(y*1.1));if(Math.abs(x)<=w&&Math.abs(x)>=w-1)r(c,ink,cx+x,cy+y,1,1);}
  r(c,ink,cx,cy-11,1,25);
  for(let i=0;i<3;i++)for(const sign of [-1,1])for(let k=1;k<6;k++)r(c,ink,cx+sign*k,cy-5+i*5-k,1,1);
 }
 return count;
}
const key=(x,y)=>x+','+y;
export function urbanPlan(map,original,raised=true,decor=true){
 const plan=oldPlan(map,original,raised,decor);if(map.id!=='village')return plan;
 const lots=buildingsFor(original),yards=[],claimed=new Set();
 for(const l of lots)for(let y=l.y-1;y<=l.y+l.h+1;y++)for(let x=l.x-1;x<=l.x+l.w+1;x++){
  if(!original.owns(x,y)||tile(original,x,y)!==T.grass||claimed.has(key(x,y))||plan.fixtures.some(a=>x>=a.cellX&&x<a.cellX+a.width&&y>=a.top&&y<a.top+a.height))continue;
  claimed.add(key(x,y));yards.push({x,y,id:l.id});
 }
 return {...plan,lots,yards,pockets:GREEN_POCKETS};
}
// More readable footprints, with a clear difference between building area, garden and threshold.
export function drawPlan(c,plan,raised=true){
 // Reuse exact fixture/tree marks, but replace the old dotted foundations.
 oldDrawPlan(c,{...plan,lots:[],yards:[]},raised);
 const {yards,lots}=plan;
 for(const a of yards){
  const x=a.x*TILE,y=a.y*TILE;
  r(c,'#78965336',x,y,TILE,TILE);
 }
 for(const l of lots){
  const x=l.x*TILE,y=l.y*TILE,w=l.w*TILE,h=l.h*TILE;
  r(c,'#bca782',x,y,w,h);r(c,'#cdbb99',x+1,y+1,w-2,h-2);
  r(c,'#a38d66',x,y,w,1);r(c,'#a38d66',x,y+h-1,w,1);r(c,'#a38d66',x,y,1,h);r(c,'#a38d66',x+w-1,y,1,h);
  for(let j=1;j<h-1;j+=4)for(let i=2;i<w-2;i+=5)if(noise(i+x,j+y)%5===0)r(c,'#c4b18d',x+i,y+j,2,1);
  const ex=l.ex*TILE,ey=l.ey*TILE;r(c,'#aa916b',ex+1,ey,6,1);r(c,'#d9c49a',ex+2,ey+1,4,4);r(c,'#a38a62',ex+3,ey+2,2,3);
 }
 return lots.length+yards.length+plan.fixtures.length+plan.trees.length;
}
