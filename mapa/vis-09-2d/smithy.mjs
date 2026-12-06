// VIS-09.2D — front-facing gable, three masses, actual 13×11 lot.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {BUILDINGS} from './urban.mjs';
import {paintRoof,paintFlashing} from '../vis-09-2c/roofs.mjs';
export const SPEC=Object.freeze({width:104,depth:88,top:-18,doorX:52,hearthX:92});
export const VOLUMES=Object.freeze([
 Object.freeze({id:'wood',x:0,y:6,w:3,h:5}),
 Object.freeze({id:'shop',x:3,y:0,w:6,h:11}),
 Object.freeze({id:'forge',x:9,y:3,w:4,h:8})
]);
export const occupied=(x,y)=>VOLUMES.some(v=>x>=v.x&&x<v.x+v.w&&y>=v.y&&y<v.y+v.h);
export const GABLE=Object.freeze({ridgeRear:[48,-18],ridgeFront:[48,27],eaveRearL:[23,7],eaveRearR:[73,7],eaveFrontL:[23,52],eaveFrontR:[73,52]});
export function gableFaces(){const g=GABLE;return [{points:[g.ridgeRear,g.eaveRearL,g.eaveFrontL,g.ridgeFront],shade:0},{points:[g.ridgeRear,g.eaveRearR,g.eaveFrontR,g.ridgeFront],shade:-1}];}
export const ANNEX=Object.freeze({wood:Object.freeze({type:'shed',x:1,frontY:58,width:22,depth:9,rise:4,overhang:1,material:'slate',rowHeight:3,tileWidth:5}),forge:Object.freeze({type:'shed',x:73,frontY:47,width:30,depth:17,rise:8,overhang:1,material:'slate'})});
const P={ink:'#332d29',timber:['#49362b','#71503a','#a77b4d','#d0a06a'],stone:['#514b45','#75695b','#978873','#b6a58b','#d0c1a2'],roof:['#263b49','#3b5364','#4c697b','#648093','#8ba2ae'],glass:['#664229','#d8953b','#f4c574','#ffe3a1']};
const r=(c,col,x,y,w=1,h=1)=>{if(w>0&&h>0){c.fillStyle=col;c.fillRect(x,y,w,h);}};
const hash=(x,y,s=0)=>((Math.imul(x+71,73856093)^Math.imul(y+37,19349663)^Math.imul(s+1,83492791))>>>0)%101;
function poly(c,col,pts){const ymin=Math.min(...pts.map(p=>p[1])),ymax=Math.max(...pts.map(p=>p[1]));for(let y=ymin;y<ymax;y+=.5){const xs=[];for(let i=0;i<pts.length;i++){const [a,b]=pts[i],[d,e]=pts[(i+1)%pts.length];if((b<=y+.25&&e>y+.25)||(e<=y+.25&&b>y+.25))xs.push(a+(d-a)*(y+.25-b)/(e-b));}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){const x=Math.ceil(xs[i]*2)/2,z=Math.ceil(xs[i+1]*2)/2;r(c,col,x,y,z-x,.5);}}}
function line(c,col,a,b,w=1){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2);for(let i=0;i<=n;i++){const t=i/n;r(c,col,Math.round((a[0]+(b[0]-a[0])*t)*2)/2,Math.round((a[1]+(b[1]-a[1])*t)*2)/2,w,w);}}
function beam(c,x,y,w,h){const p=P.timber;r(c,P.ink,x,y,w,h);r(c,p[1],x+.5,y+.5,w-1,h-1);r(c,p[2],x+.5,y+.5,w-1,.5);if(h>3)r(c,p[0],x+w-1,y+1,.5,h-2);if(w>4)for(let i=2;i<w-1;i+=5)r(c,p[0],x+i,y+h-1,2,.5);}
function stone(c,x,y,w,h,seed=0){const p=P.stone;r(c,p[0],x,y,w,h);for(let j=1;j<h-1;j+=3.5){const off=(Math.floor(j/3.5)%2)*2.5;for(let i=1-off;i<w-1;i+=5){const a=Math.max(1,i),b=Math.min(w-1,i+4.5),hh=Math.min(3,h-j-.5);if(b<=a||hh<=0)continue;const k=hash(Math.floor(x+i),Math.floor(y+j),seed);r(c,p[1+k%3],x+a,y+j,b-a,hh);r(c,p[4],x+a,y+j,b-a,.5);}}}
function logEnd(c,x,y,rad){const p=P.timber;for(let j=-rad;j<=rad;j+=.5){const q=Math.floor(Math.sqrt(Math.max(0,rad*rad-j*j))*2)/2;r(c,p[0],x-q,y+j,2*q+.5,.5);if(q>1)r(c,p[3],x-q+.5,y+j,2*q-.5,.5);}r(c,p[2],x-.5,y-.5,1.5,1.5);}
function arch(c,x,y,w,h){for(let j=0;j<h;j+=.5){const mid=x+w/2,rr=w/2,span=j<rr?Math.sqrt(Math.max(0,rr*rr-(j-rr)**2)):rr;r(c,P.ink,mid-span,y+j,2*span,.5);const ir=Math.max(1,rr-2.5),j2=j-2.5;if(j2<0)continue;const inner=j2<ir?Math.sqrt(Math.max(0,ir*ir-(j2-ir)**2)):ir;if(inner>0)r(c,'#33241f',mid-inner,y+j,inner*2,.5);if(span-inner>.5){r(c,P.stone[3],mid-span+.5,y+j,Math.max(.5,span-inner-1),.5);r(c,P.stone[2],mid+inner+.5,y+j,Math.max(.5,span-inner-1),.5);}}}

function contains(x,y,pts){let b=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [a,p]=pts[i],[d,q]=pts[j];if((p>y)!==(q>y)&&x<(d-a)*(y-p)/(q-p)+a)b=!b;}return b;}
export function paintGable(c,season='spring'){
 const g=GABLE,p=P.roof;
 for(const face of gableFaces()){
  const left=face.shade===0;
  for(let x=left?23:48;x<(left?48:73);x+=.5)for(let y=-18;y<52;y+=.5){
   if(!contains(x+.25,y+.25,face.points))continue;
   const t=Math.abs(x+.25-48),row=Math.floor(t/3.5),v=t%3.5;
   // Each row follows the slope; shingle joints follow the receding ridge.
   const z=y+.25-(t*25/25),u=((z+(row%2)*3)%6+6)%6,n=hash(row,Math.floor((z+(row%2)*3)/6),19);
   let k=v>3||u>5.5?1:v<.65?3:n<15?1:n>80?3:2;k=Math.max(0,k+face.shade);
   r(c,season==='winter'&&v<.65&&n>69?'#c2cfcc':p[k],x,y,.5,.5);
  }
 }
 line(c,p[0],g.eaveRearL,g.eaveFrontL,1);line(c,p[0],g.eaveRearR,g.eaveFrontR,1);
 line(c,p[0],g.ridgeRear,g.ridgeFront,1.5);line(c,p[3],[47.5,-17],[47.5,25.5],.5);
}
export function paintSmithy(c,season='spring'){
 // Foundation and three independent walls, no external movable props.
 r(c,'#40503944',0,86,104,2);
 stone(c,24,48,48,39,3);
 r(c,'#947c61',27,54,42,23);
 stone(c,24,78,48,9,4);
 r(c,P.ink,0,60,24,27);r(c,'#5d4533',2,62,20,22);
 stone(c,72,42,32,45,5);r(c,'#342c27',74,48,28,33);stone(c,72,81,32,6,8);
 // Structural gable triangle in front of the two roof planes, not a flat roof facade.
 poly(c,P.stone[0],[[23,52],[48,27],[73,52]]);
 poly(c,'#b1a084',[[25,51],[48,29],[71,51]]);
 for(let y=35;y<51;y+=3){const x=48-(y-28);r(c,'#99866c',x+2,y,Math.max(1,2*(y-28)-4),.5);}
 beam(c,47,29,2,23);
 beam(c,24,52,4,26);beam(c,68,52,4,26);beam(c,24,52,48,3);
 // Front door stays aligned with the new southern access x52.
 r(c,P.ink,44,57,16,28);beam(c,45,58,14,26);
 for(let x=48;x<58;x+=2.5)r(c,P.timber[0],x,60,.5,23);
 beam(c,46,62,12,2);beam(c,46,78,12,2);r(c,'#d1aa6b',56,72,1.5,1.5);stone(c,43,84,18,3,4);
 r(c,P.ink,29,59,12,16);r(c,P.timber[1],30,60,10,14);r(c,P.glass[1],31,61,8,12);r(c,P.glass[2],31,61,8,3);
 r(c,P.glass[0],34.5,61,1,12);r(c,P.glass[0],31,66,8,1);beam(c,28,74,14,2);
 // Lower annex roofs. Gable drawn last across the join to keep the main building dominant.
 const shed=paintRoof(c,ANNEX.wood,season);
 const forge=paintRoof(c,ANNEX.forge,season);
 paintFlashing(c,forge,{x:92,y:25,width:14,height:5});
 stone(c,87,-11,10,40,11);stone(c,85,-13,14,4,12);
 if(season==='winter')r(c,'#d8e0d9',86,-13,12,1);
 paintGable(c,season);
 line(c,P.ink,[23,52],[48,27],2);line(c,P.ink,[48,27],[72,51],2);
 line(c,P.timber[2],[24,51],[48,28],1);line(c,P.timber[2],[48,28],[72,52],1);
 beam(c,24,52,48,3);
 // Covered log storage; the wood is functional to the structure, not loose decoration.
 for(const x of [1,21])beam(c,x,62,3,24);
 for(const [y,xs] of [[81,[5,10,15,19]],[76,[6,11,16]],[71,[5,10,15,19]],[66,[6,11,16]]])for(const x of xs)logEnd(c,x,y,2);
 // Open workshop, supports and arch. Hearth and flue share the x92 axis.
 for(const x of [72,101]){beam(c,x,51,3,34);stone(c,x,84,3,3,6);}
 beam(c,75,51,26,3);line(c,P.timber[1],[75,57],[81,52],2);line(c,P.timber[1],[99,57],[94,52],2);
 stone(c,82,57,20,22,13);arch(c,83,59,18,18);r(c,'#702f24',86,72,12,4);
 for(const [x,y,h] of [[86,68,7],[89,65,10],[92,67,8],[95,69,6]]){poly(c,'#e38434',[[x,y+h],[x+1,y],[x+3,y+h]]);r(c,'#ffd17c',x+1,y+3,1,Math.max(1,h-3));}
 stone(c,82,77,20,3,17);
 // Leave the rest of the workshop floor open for the next detailing phase.
 r(c,'#4b3b2d',77,82,6,5);r(c,'#323a3d',74,79,12,3);r(c,'#87979b',74,79,12,1);
}
const cache=new Map();
export function drawSmithy(c,lot,season='spring',mode='f'){
 if(mode==='volume')return false;
 const x=lot.x*TILE,y=lot.y*TILE;
 if(typeof document==='undefined'||!c.drawImage){c.save();c.translate(x,y);paintSmithy(c,season);c.restore();return true;}
 let img=cache.get(season);if(!img){img=document.createElement('canvas');img.width=208;img.height=212;const g=img.getContext('2d');g.scale(2,2);g.translate(0,18);paintSmithy(g,season);cache.set(season,img);}
 c.save();c.imageSmoothingEnabled=false;c.drawImage(img,x,y-18,104,106);c.restore();return true;
}
export const inStudyMargin=(x,y)=>x>=93&&x<=107&&y>=95&&y<=107;
export const keepDecoration=a=>a.owner!=='toren'&&!inStudyMargin(a.cellX,a.cellY);
export function smithyNavigation(nav,original,mode,enabled=true){
 if(mode==='volume'||!enabled)return nav;
 const l=BUILDINGS.find(a=>a.id==='toren'),m=nav.village,o=original.village,cells=m.cells.slice();
 for(let y=0;y<l.h;y++)for(let x=0;x<l.w;x++){
  if(occupied(x,y))continue;
  const wx=l.x+x,wy=l.y+y,i=(wy-m.y)*m.w+wx-m.x,j=(wy-o.y)*o.w+wx-o.x;
  if(m.owns(wx,wy)&&cells[i]===T.building&&o.cells[j]===T.building)cells[i]=T.grass;
 }
 return {...nav,village:{...m,cells}};
}
