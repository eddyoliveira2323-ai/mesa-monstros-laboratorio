// MAP-02.2: experimental historic plaza. World coordinates, not official gameplay.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {tile} from '../map-01-5-1/regions.mjs';
export const OAK=Object.freeze({id:'historic-oak',kind:'plaza',type:'oak',x:87.5*TILE,y:77*TILE,base:77*TILE,w:116});
const item=(id,type,x,y,w=1)=>Object.freeze({id,kind:'plaza',type,x:(x+w/2)*TILE,y:(y+1)*TILE,base:(y+1)*TILE,w:w*TILE,cellX:x,cellY:y,cells:w});
export const FURNITURE=Object.freeze([item('bench-west','bench',80,74,2),item('bench-east','bench',94,74,2),item('bench-south','bench',84,84,2),item('community-well','well',79,79,2),item('notice-board','board',96,80,1)]);
export const FAIR=Object.freeze({x:91,y:81,w:5,h:4});
export const plazaLayers=()=>[OAK,...FURNITURE];
export function footprint(){
 const cells=[];for(let y=74;y<=76;y++)for(let x=85;x<=89;x++)if(y!==74||x!==85&&x!==89)cells.push([x,y]);
 cells.push([84,76],[90,76]);
 for(const a of FURNITURE)for(let dx=0;dx<a.cells;dx++)cells.push([a.cellX+dx,a.cellY]);
 // the well has a second row in the original plan
 cells.push([79,78],[80,78]);return cells;
}
export function plazaNavigation(nav,original,enabled=true){
 if(!enabled)return nav;
 const m=nav.village,cells=m.cells.slice(),o=original.village;
 const set=(x,y,t)=>{if(m.owns(x,y))cells[(y-m.y)*m.w+x-m.x]=t;};
 for(let y=70;y<=78;y++)for(let x=83;x<=91;x++)if(Math.hypot(x-87,y-74)<=3.1&&tile(o,x,y)===T.tree)set(x,y,T.plaza);
 for(const [x,y] of footprint())set(x,y,T.building);
 return {...nav,village:{...m,cells}};
}
// Only visual ground changes: old plaza boundary becomes organic, connections remain walkable.
export function plazaShape(x,y){
 const e=(a,b,rx,ry)=>((x-a)/rx)**2+((y-b)/ry)**2;
 const jitter=(hash(Math.floor(x),Math.floor(y),51)-.5)*.11;
 return Math.min(e(86.8,76.5,10.2,8.8),e(86.5,82.1,8.1,5.4),e(93,80.3,6.7,5.6),e(83.2,75.4,7.3,6.8))<1+jitter;
}
export function reshapeGround(ground,original,enabled=true){
 if(!enabled)return ground;const m=ground.village,o=original.village,cells=m.cells.slice();
 for(let y=65;y<=90;y++)for(let x=73;x<=102;x++){
  if(!m.owns(x,y))continue;const i=(y-m.y)*m.w+x-m.x,t=tile(m,x,y),old=tile(o,x,y);
  if(t===T.plaza)cells[i]=plazaShape(x+.5,y+.5)?T.plaza:T.grass;
  else if((t===T.grass||t===T.path)&&old!==T.building&&old!==T.tree&&plazaShape(x+.5,y+.5))cells[i]=T.plaza;
  // preserve the existing paths wherever the new plaza does not meet them
  if(t===T.plaza&&!plazaShape(x+.5,y+.5)&&(Math.abs(x-87)<=1||Math.abs(y-80)<=1))cells[i]=T.path;
 }
 return {...ground,village:{...m,cells}};
}
function hash(x,y,k=0){let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
const r=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
function ellipse(c,color,x,y,rx,ry){for(let j=-Math.ceil(ry);j<=ry;j++){const d=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/ry)**2)));if(d)r(c,color,x-d,y+j,d*2,1);}}
function poly(c,color,pts){let lo=Math.floor(Math.min(...pts.map(p=>p[1]))),hi=Math.ceil(Math.max(...pts.map(p=>p[1])));for(let y=lo;y<hi;y++){const xs=[];for(let i=0;i<pts.length;i++){const [a,b]=pts[i],[d,e]=pts[(i+1)%pts.length];if((b<=y+.5&&e>y+.5)||(e<=y+.5&&b>y+.5))xs.push(a+(d-a)*(y+.5-b)/(e-b));}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){const l=Math.ceil(xs[i]),rr=Math.floor(xs[i+1]);if(rr>l)r(c,color,l,y,rr-l,1);}}}
export const PALETTES=Object.freeze({spring:['#294629','#3a602d','#547b36','#789b43','#a0bd5b','#c0d97d'],summer:['#203b27','#31542b','#476f32','#658a3b','#88aa4e','#acc46a'],autumn:['#66391f','#895124','#aa672a','#cd8d37','#e4af54','#f0cb78'],winter:[]});
const wood=['#463326','#674631','#8d6241','#b18a59','#c5a274'];
const limbs=[
 [[0,-24],[-12,-43],[-30,-59],[-45,-70]],[[2,-29],[15,-47],[33,-62],[48,-72]],
 [[-1,-38],[-8,-63],[-6,-85],[-14,-101]],[[4,-39],[12,-63],[21,-84],[20,-96]],
 [[-12,-44],[-32,-48],[-49,-51]],[[16,-46],[38,-49],[51,-57]]
];
// Irregular crown: upper/back masses, middle lobes and lower/front lobes.
const fans=[[-30,-100,17,14],[-10,-111,18,14],[10,-105,18,17],[29,-96,16,14],[-44,-85,15,12],[-25,-88,20,18],[-3,-88,21,19],[19,-85,20,17],[43,-81,13,15],[-40,-68,15,13],[-22,-69,20,16],[-2,-66,21,14],[20,-67,20,13],[37,-62,14,12],[-12,-57,13,9],[13,-56,15,9]];
function branch(c,points,w,snow){for(let i=1;i<points.length;i++){const [x,y]=points[i-1],[xx,yy]=points[i],n=Math.ceil(Math.hypot(xx-x,yy-y));for(let j=0;j<=n;j++){const t=j/Math.max(1,n),u=Math.round(x+(xx-x)*t),v=Math.round(y+(yy-y)*t),d=Math.max(1,Math.round(w*(1-(i-1)*.22-t*.19)));r(c,wood[0],u-Math.floor(d/2),v,d,d);if(d>2)r(c,wood[2],u-Math.floor(d/2)+1,v,Math.max(1,d-3),d);if(snow&&d>2)r(c,'#dce7dc',u-Math.floor(d/2),v-1,d,1);}}}
export function paintOakShadow(c){ellipse(c,'#3b493b28',10,3,48,10);ellipse(c,'#263b2930',2,2,32,6);ellipse(c,'#263b2924',0,0,20,3);}
export function paintOakWood(c,season='spring'){
 const winter=season==='winter';
 // roots: distinct silhouette and old, bifurcated trunk; no shared normal-tree record
 for(const root of [[[-12,-13],[-25,-5],[-34,1],[-29,4],[-16,2],[-7,-3]],[[10,-14],[24,-6],[34,2],[25,5],[13,2],[5,-1]],[[-5,-9],[-15,2],[-13,7],[-4,9],[4,6],[10,-4]],[[3,-8],[15,2],[20,7],[10,6],[4,2]]]){
  poly(c,wood[0],root);poly(c,wood[2],root.map(([x,y])=>[x*.84,y*.76]));poly(c,wood[3],root.map(([x,y])=>[x*.7-1,y*.38-1]));}
 for(const l of limbs){branch(c,l,9,winter);const [x,y]=l[l.length-1];if(winter)for(const d of [-1,1]){branch(c,[[x,y],[x+d*8,y-11],[x+d*14,y-18]],3,true);branch(c,[[x+d*8,y-11],[x+d*15,y-7]],1,true);}}
 for(let y=-64;y<=0;y++){const t=-y/64,center=Math.round(2*Math.sin(t*4)-t*2),half=Math.round(8+9*(1-t)**2+2.5*Math.sin(t*5)+Math.sin(y*.21));
  r(c,wood[0],center-half,y,2*half,1);for(let x=center-half+1;x<center+half-1;x++){const n=hash(x,Math.floor(y/5),4),f=(x-center+half)/(2*half),groove=Math.sin((x-center)*1.03+Math.sin(y*.1)*1.5);r(c,f<.18?wood[3]:f>.81?wood[0]:groove>.79?wood[1]:groove<-.83&&f<.65?wood[3]:n<.12?wood[1]:n>.94?wood[4]:wood[2],x,y,1,1);}}
 // knotted hollow and split scars; no interactive opening
 ellipse(c,wood[1],-4,-18,5,8);ellipse(c,wood[0],-4,-18,3,6);r(c,wood[4],-9,-23,1,7);r(c,wood[1],5,-34,2,11);r(c,wood[3],4,-33,1,7);
 if(winter){for(let x=-24;x<25;x++)if(hash(x,0,7)>.45)r(c,'#dfe9df',x,2+Math.abs(x)%3,2,1);}
}
export function paintOakFoliage(c,season='spring',part='back'){
 if(season==='winter')return;const p=PALETTES[season]||PALETTES.spring;
 const start=part==='back'?0:9,end=part==='back'?9:fans.length;
 for(let i=start;i<end;i++){const [cx,cy,rx,ry]=fans[i];for(let y=cy-ry-1;y<=cy+ry+1;y++)for(let x=cx-rx-1;x<=cx+rx+1;x++){
  const u=(x-cx)/rx,v=(y-cy)/ry,d=1-Math.hypot(u,v)+(hash(x,y,i)-.5)*.21;if(d<=0)continue;
  const patch=hash(Math.floor((x+Math.sin(y*.4)*1.4)/4),Math.floor((y+Math.sin(x*.3)*1.5)/4),i+17),grain=hash(x,y,i+70);let tone=Math.floor(2.35-v*1.55-u*.68+(patch-.5)*1.65+(grain-.5)*.9+(d>.4?.45:0)+(i>=9&&v>.25?-.22:0));tone=Math.min(5,Math.max(0,tone));if(d<.13||v>.55)tone=Math.min(2,tone);r(c,p[tone],x,y,1,1);
  if(season==='spring'&&tone>=3&&hash(x,y,i+120)>.997){r(c,'#f0cbb2',x,y,2,1);r(c,'#fff0d3',x+1,y-1,1,2);}
 }}
}
export function paintHistoricOak(c,season='spring'){paintOakShadow(c);paintOakWood(c,season);paintOakFoliage(c,season,'back');paintOakFoliage(c,season,'front');}
export {drawHistoricOak,drawHistoricShadow,createOcclusion,occlusionTargets} from './occlusion.mjs';
import {drawHistoricOak} from './occlusion.mjs';
function drawBench(c){ellipse(c,'#45473545',1,1,11,3);r(c,'#4d493a',-7,-5,2,6);r(c,'#4d493a',5,-5,2,6);r(c,'#684832',-10,-11,20,5);r(c,'#a37b4c',-9,-11,18,2);r(c,'#704d32',-10,-6,20,5);r(c,'#c59b61',-9,-6,18,2);r(c,'#8a633d',-9,-4,18,2);r(c,'#584b3a',-8,-10,1,8);r(c,'#584b3a',7,-10,1,8);}
function drawWell(c){ellipse(c,'#3b493b49',2,1,12,4);r(c,'#575c55',-10,-12,20,12);r(c,'#8b8e7f',-9,-10,18,9);for(let j=0;j<3;j++)for(let i=0;i<4;i++){r(c,'#666c62',-9+i*5+(j%2),-9+j*3,1,3);}ellipse(c,'#b9baaa',0,-12,11,5);ellipse(c,'#3e565a',0,-12,7,3);r(c,'#739699',-5,-13,8,1);r(c,'#5c432d',-10,-28,3,16);r(c,'#5c432d',7,-28,3,16);r(c,'#a27b4f',-9,-27,1,14);poly(c,'#574036',[[-14,-28],[0,-39],[14,-28],[14,-25],[-14,-25]]);poly(c,'#9b6641',[[-12,-28],[0,-37],[12,-28]]);r(c,'#bc8b58',-11,-28,22,1);r(c,'#664932',-1,-26,2,7);}
function drawBoard(c){ellipse(c,'#424c3640',2,1,9,3);r(c,'#513b2a',-7,-20,3,20);r(c,'#513b2a',4,-20,3,20);r(c,'#604531',-10,-25,20,17);r(c,'#a77b4c',-8,-23,16,13);r(c,'#e2d4a7',-6,-21,6,8);r(c,'#e9dfbe',1,-20,5,6);r(c,'#8d7957',-5,-19,4,1);r(c,'#8d7957',2,-18,3,1);poly(c,'#66472e',[[-12,-25],[0,-30],[12,-25],[12,-23],[-12,-23]]);r(c,'#b18751',-10,-25,20,1);}
export function drawPlazaObject(c,a,season,alpha){if(a.type==='oak'){drawHistoricOak(c,season,a.x,a.y,alpha);return true;}c.save();c.translate(a.x,a.y);if(a.type==='bench')drawBench(c);else if(a.type==='well')drawWell(c);else if(a.type==='board')drawBoard(c);if(season==='winter'&&a.type==='bench')r(c,'#dce7df',-9,-12,18,2);c.restore();return true;}
export function drawPlazaGround(c,map,season,style='earth'){
 if(map.id!=='village')return 0;
 const tones=style==='stone'?['#b0aa96','#bcb5a1','#a6a18f','#c6bea9']:season==='winter'?['#c7c6b7','#ccc9b9','#c0bdad','#d2d0bf']:['#c1ac80','#c4af84','#bda77c','#c8b48a'];
 let count=0;for(let y=65;y<=90;y++)for(let x=73;x<=102;x++){if(tile(map,x,y)!==T.plaza)continue;const px=x*TILE,py=y*TILE,n=hash(x,y,39);r(c,tones[0],px,py,8,8);
  if(style==='stone'){r(c,tones[Math.floor(n*4)],px,py,8,8);r(c,'#938f80',px,py+7,8,1);r(c,'#938f80',px+((y%2)*4),py,1,7);r(c,'#d3cbb7',px+1,py+1,3,1);}
  else{for(let k=0;k<4;k++){const u=hash(x,y,k+70),v=hash(x,y,k+80),w=1+Math.floor(hash(x,y,k+90)*3);r(c,tones[1+Math.floor(hash(x,y,k+100)*3)],px+Math.floor(u*(8-w)),py+Math.floor(v*7),w,1);}
   // Uneven sparse edging, not a continuous ring of identical paving blocks.
   for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){const t=tile(map,x+dx,y+dy);if(t!==T.grass||hash(x,y,dx*11+dy+120)<.37)continue;const sx=px+(dx===1?5:dx===-1?0:Math.floor(n*4)),sy=py+(dy===1?6:dy===-1?0:Math.floor(n*4));r(c,'#9e9178',sx,sy,3,2);r(c,'#d1c2a2',sx,sy,2,1);}
  }
  // subtle compacted earth around the roots; circulation stays unobstructed
  const d=Math.hypot((x+.5-87.5)*.94,y+.5-77);
  if(style==='earth'&&d>3.7&&d<4.8&&n>.4)r(c,tones[2],px+2,py+4,3,1);
  count++;
 }return count;
}
