// VIS-03: modest public fixtures and organic, sparse planting; no new tree or lot positions.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {plazaLayers as oldLayers,plazaNavigation as oldNav,FAIR} from '../map-02-10-1/decor.mjs';
import {drawPlazaObject as oldDraw} from '../map-03-1b/furniture.mjs';
import {landscapePlan as authoredPlan,drawLandscapeGround as authoredGround} from '../map-03-1d-1/landscape.mjs';
import {landscapePlan as priorPlan,drawLandscapeGround as priorGround} from '../map-02-10-2/landscape.mjs';
const keep=new Set(['bench-west','bench-east','community-well','notice-board','lantern-nw','lantern-se']);
export function ruralLayers(decor=true){return oldLayers(false,decor).filter(a=>a.type==='oak'||keep.has(a.id));}
const footprint=a=>Array.from({length:a.cells||1},(_,i)=>[a.cellX+i,a.cellY]).concat(a.type==='well'?Array.from({length:a.cells||1},(_,i)=>[a.cellX+i,a.cellY-1]):[]);
export function ruralNavigation(nav,original,enabled=true,decor=true){
 if(!enabled)return nav;
 const n=oldNav(nav,original,true,false,false),m=n.village,cells=m.cells.slice(),before=nav.village;
 const set=(x,y,t)=>{if(m.owns(x,y))cells[(y-m.y)*m.w+x-m.x]=t;};
 const saved=new Set(ruralLayers(decor).filter(a=>a.type!=='oak').flatMap(footprint).map(a=>a.join(',')));
 // Restore the underlying navigation tile, never assume an empty cell.
 for(const a of oldLayers(false,false))if(a.type!=='oak'&&!keep.has(a.id))for(const [x,y] of footprint(a))if(!saved.has([x,y].join(','))&&before.owns(x,y))set(x,y,before.cells[(y-before.y)*before.w+x-before.x]);
 for(const a of ruralLayers(decor))if(a.type!=='oak')for(const [x,y] of footprint(a))set(x,y,T.building);
 return {...n,village:{...m,cells}};
}
const r=(c,col,x,y,w=1,h=1)=>{if(w>0&&h>0){c.fillStyle=col;c.fillRect(x,y,w,h);}};
const wood=['#4e3928','#715033','#946a42','#b98c59','#d5ae79'];
const stone=['#6b6456','#8b8171','#aaa08a','#c3b69d','#d9ccb2'];
function oval(c,col,x,y,rx,ry){for(let j=-ry;j<=ry;j+=.5){const k=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/ry)**2))*2)/2;r(c,col,x-k,y+j,k*2+.5,.5);}}
function plank(c,x,y,w,h){r(c,wood[0],x,y,w,h);r(c,wood[2],x+.5,y+.5,w-1,h-1);r(c,wood[4],x+.5,y+.5,w-1,.5);if(h>=2)r(c,wood[1],x+.5,y+h-.5,w-1,.5);for(let k=2;k<w-1;k+=4)r(c,wood[1],x+k,y+1,1.5,.5);}
function shadow(c,x,y,w){oval(c,'#45432e32',x+.5,y,w,1.5);}
function bench(c,x,y,s){
 shadow(c,x,y,9);for(const d of [-1,1]){plank(c,x+d*6-1.25,y-9,2.5,9);r(c,wood[0],x+d*6-1.5,y-1,3,1);}
 plank(c,x-8.5,y-10,17,3);plank(c,x-9,y-5.5,18,3.5);r(c,wood[3],x-8,y-5.5,16,1);r(c,wood[0],x-9,y-2,18,.5);
 for(const d of [-1,1])r(c,'#5c5344',x+d*6,y-8.5,.5,.5);
 if(s==='winter')r(c,'#e5ebe0',x-8,y-10,16,.5);
}
function lantern(c,x,y,s){
 shadow(c,x,y,4);plank(c,x-1.5,y-23,3,23);r(c,wood[0],x-2,y-1,4,1);plank(c,x-2,y-24,7,2);
 r(c,'#51483b',x+1.5,y-22,1.5,3);
 r(c,'#504437',x-.5,y-20,6,8);r(c,'#d69a45',x+.5,y-19,4,6);r(c,'#f4c975',x+1,y-18,3,4);r(c,'#ffe6a2',x+1.5,y-17,1,2);
 r(c,'#51483b',x+2.5,y-19,.5,6);r(c,'#524637',x-1,y-21,7,1.5);r(c,'#7a6a50',x,y-22,5,1);r(c,'#554a3b',x-.5,y-12,6,1);
 if(s==='winter')r(c,'#e1e9dc',x,y-22,5,.5);
}
function well(c,x,y,s){
 shadow(c,x,y,9);
 for(let j=0;j<10;j+=.5){const h=j<8?8:7.5;r(c,stone[0],x-h,y-10+j,2*h,.5);for(let i=-h+.5;i<h-.5;i+=.5){const seam=Math.floor((i+16+Math.floor(j/3)*2)*2)%9===0||Math.floor(j*2)%6===5;r(c,seam?stone[0]:i<-3?stone[3]:i>3?stone[1]:stone[2],x+i,y-10+j,.5,.5);}}
 oval(c,stone[0],x,y-10,9,4);oval(c,stone[3],x,y-11,8.5,3);oval(c,'#354b4a',x,y-11,6.5,2);r(c,'#7aa6ac',x-4,y-11.5,5,.5);
 for(const d of [-1,1])plank(c,x+d*6.5-1,y-26,2.5,16);
 plank(c,x-7.5,y-25,15,2.5);plank(c,x-6,y-21,12,2.5);
 r(c,'#b7a078',x,y-19,.5,8);r(c,wood[0],x-1.5,y-14,3.5,3);r(c,wood[3],x-1,y-13.5,2.5,2);r(c,'#54493c',x+7,y-21,3,1);r(c,'#54493c',x+9,y-21,1,3);
 // Plain plank shelter, low pitched, without ornamental finials.
 for(let j=0;j<8;j+=.5){const h=5+j*.75;r(c,wood[0],x-h,y-33+j,2*h,.5);if(j>0&&j<7.5)r(c,Math.floor(j*2)%5===0?wood[1]:wood[3],x-h+.5,y-33+j,2*h-1,.5);}
 r(c,wood[0],x-11,y-25,22,1.5);r(c,wood[4],x-10.5,y-25,21,.5);if(s==='winter')r(c,'#e1e9dc',x-5,y-33,10,.5);
}
function board(c,x,y,s){
 shadow(c,x,y,6);for(const d of [-1,1])plank(c,x+d*5-1,y-17,2.5,17);
 plank(c,x-8,y-22,16,14);for(let j=0;j<3;j++)r(c,wood[1],x-7.5,y-18+j*3,15,.5);
 for(const [dx,dy,w,h] of [[-6,-20,5,8],[1,-18,5,7]]){r(c,'#a5916e',x+dx+.5,y+dy+.5,w,h);r(c,'#e9d8ad',x+dx,y+dy,w,h);for(let j=2;j<h-1;j+=2)r(c,'#a69472',x+dx+.5,y+dy+j,w-1,.5);r(c,'#5a4a39',x+dx+w/2,y+dy,.5,.5);}
 plank(c,x-9,y-23,18,2);if(s==='winter')r(c,'#e3ebe0',x-8.5,y-23,17,.5);
}
export function paintRuralFurniture(c,a,s='spring'){
 const {x,y}=a;switch(a.type){case 'bench':bench(c,x,y,s);break;case 'lantern':lantern(c,x,y,s);break;case 'well':well(c,x,y,s);break;case 'board':board(c,x,y,s);break;default:return false;}return true;
}
const cache=new Map();
export function drawRuralFurniture(c,a,s,alpha,raised,oakArt,refined,enabled){
 if(a.type==='oak'||!refined||!enabled)return oldDraw(c,a,s,alpha,raised,oakArt,refined,enabled);
 if(typeof document==='undefined'||!c.drawImage)return paintRuralFurniture(c,a,s);
 const k=s+':'+a.type;let img=cache.get(k);if(!img){img=document.createElement('canvas');img.width=64;img.height=80;const g=img.getContext('2d');g.scale(2,2);paintRuralFurniture(g,{...a,x:16,y:36},s);cache.set(k,img);}c.drawImage(img,a.x-16,a.y-36,32,40);return true;
}
// Subset of the authored/prior arrangement: no arbitrary relocation, no new solids.
export function ruralLandscape(m,layout='authored'){
 const src=(layout==='authored'?authoredPlan:priorPlan)(m),counts=new Map();
 return src.filter(a=>{
  if(a.type==='ornamental')return false;
  const key=a.owner+':'+a.type,n=counts.get(key)||0;
  const cap=a.type==='flowers'?(a.owner==='public'?5:a.owner==='aldren'?1:2):a.type==='pot'?1:a.type==='edge'?12:a.type==='basket'?2:a.type==='crate'?3:a.type==='barrel'?2:Infinity;
  if(n>=cap)return false;counts.set(key,n+1);return true;
 });
}
export function ruralLandscapeNav(nav,original,enabled=true,layout='authored'){
 if(!enabled)return nav;const m=nav.village,cells=m.cells.slice();
 for(const a of ruralLandscape(original.village,layout))if(a.solid)cells[(a.cellY-m.y)*m.w+a.cellX-m.x]=T.building;
 return {...nav,village:{...m,cells}};
}
const greens={spring:['#557a43','#789b50','#a7b96b','#f0d6b7','#dca9b5'],summer:['#50713b','#6e9347','#9aaf60','#efdbab','#e8ba8f'],autumn:['#6c773e','#92994f','#b5ab65','#e7c47c','#cc9b68'],winter:['#93a695','#bacab7','#e2e9dc','#e5ece0','#d9e4d7']};
export function drawRuralLandscapeGround(c,items,s,layout='authored'){
 const p=greens[s]||greens.spring;
 let count=(layout==='authored'?authoredGround:priorGround)(c,items.filter(a=>a.type!=='flowers'),s);
 for(const a of items.filter(a=>a.type==='flowers')){
  const x=a.cellX*TILE,y=a.cellY*TILE;
  for(const [i,[dx,dy]] of [[2,5],[5,3],[5,6]].entries()){
   if((a.cellX+a.cellY+i)%4===0)continue;
   r(c,p[0],x+dx,y+dy-2,1,3);r(c,p[1],x+dx-1,y+dy,3,1);r(c,p[2],x+dx+1,y+dy-1,1,1);
   if(s!=='winter'&&i!==2){r(c,p[3+(a.variant+i)%2],x+dx-1,y+dy-3,3,1);r(c,p[3+(a.variant+i)%2],x+dx,y+dy-4,1,3);r(c,'#d3ab65',x+dx,y+dy-3);}
   else if(s==='winter')r(c,p[2],x+dx-1,y+dy-2,3,1);
  }count++;
 }return count;
}
