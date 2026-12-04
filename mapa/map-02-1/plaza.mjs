// MAP-02.1: experimental historic plaza. World coordinates, not official gameplay.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {tile} from '../map-01-5-1/regions.mjs';
export const OAK=Object.freeze({id:'historic-oak',kind:'plaza',type:'oak',x:87.5*TILE,y:77*TILE,base:77*TILE,w:120});
const item=(id,type,x,y,w=1)=>Object.freeze({id,kind:'plaza',type,x:(x+w/2)*TILE,y:(y+1)*TILE,base:(y+1)*TILE,w:w*TILE,cellX:x,cellY:y,cells:w});
export const FURNITURE=Object.freeze([item('bench-west','bench',81,74,2),item('bench-east','bench',92,76,2),item('bench-south','bench',89,83,2),item('community-well','well',79,79,2),item('notice-board','board',94,80,1)]);
export const FAIR=Object.freeze({x:91,y:81,w:4,h:3});
export const plazaLayers=()=>[OAK,...FURNITURE];
export function footprint(){
 const cells=[];for(let y=74;y<=76;y++)for(let x=85;x<=89;x++)if(y!==74||x!==85&&x!==89)cells.push([x,y]);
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
const fans=[[-44,-64,19,14],[-25,-61,22,16],[-4,-60,22,17],[20,-59,23,15],[43,-64,19,15],[-47,-78,17,14],[-23,-80,23,18],[1,-81,23,20],[27,-81,22,17],[46,-78,15,12],[-30,-94,19,13],[-8,-100,19,15],[16,-99,21,14],[35,-91,16,12],[-9,-108,13,9],[13,-108,13,9]];
function branch(c,points,w,snow){for(let i=1;i<points.length;i++){const [x,y]=points[i-1],[xx,yy]=points[i],n=Math.ceil(Math.hypot(xx-x,yy-y));for(let j=0;j<=n;j++){const t=j/Math.max(1,n),u=Math.round(x+(xx-x)*t),v=Math.round(y+(yy-y)*t),d=Math.max(1,Math.round(w*(1-(i-1)*.22-t*.19)));r(c,wood[0],u-Math.floor(d/2),v,d,d);if(d>2)r(c,wood[2],u-Math.floor(d/2)+1,v,Math.max(1,d-3),d);if(snow&&d>2)r(c,'#dce7dc',u-Math.floor(d/2),v-1,d,1);}}}
export function paintHistoricOak(c,season='spring'){
 const winter=season==='winter',p=PALETTES[season]||PALETTES.spring;
 ellipse(c,'#3b493b38',9,2,52,9);ellipse(c,'#263b2938',2,2,32,6);
 // roots: distinct silhouette and old, bifurcated trunk; no shared normal-tree record
 for(const root of [[[-9,-10],[-28,0],[-36,6],[-18,3],[-5,-3]],[[7,-12],[26,-3],[35,3],[14,4],[4,-1]],[[-4,-7],[-10,7],[-1,9],[7,4],[9,-4]]]){
  poly(c,wood[0],root);poly(c,wood[2],root.map(([x,y])=>[x*.8,y*.65]));}
 for(const l of limbs){branch(c,l,9,winter);const [x,y]=l[l.length-1];for(const d of [-1,1]){branch(c,[[x,y],[x+d*8,y-11],[x+d*14,y-18]],3,winter);branch(c,[[x+d*8,y-11],[x+d*15,y-7]],1,winter);}}
 for(let y=-64;y<=0;y++){const t=-y/64,center=Math.round(2*Math.sin(t*4)-t*2),half=Math.round(7+6*(1-t)**2+2*Math.sin(t*5));
  r(c,wood[0],center-half,y,2*half,1);for(let x=center-half+1;x<center+half-1;x++){const n=hash(x,Math.floor(y/4),4),f=(x-center+half)/(2*half);r(c,f<.24?wood[3]:f>.79?wood[0]:n<.18?wood[1]:n>.89?wood[3]:wood[2],x,y,1,1);}}
 // knotted hollow and split scars; no interactive opening
 ellipse(c,wood[1],-3,-17,4,7);ellipse(c,wood[0],-3,-18,2,5);r(c,wood[4],-7,-22,1,8);
 if(winter){for(let x=-24;x<25;x++)if(hash(x,0,7)>.45)r(c,'#dfe9df',x,2+Math.abs(x)%3,2,1);return;}
 // layered leaf fans; each lobe contains broad shade patches, directional light, jagged pixel edges.
 for(let i=0;i<fans.length;i++){const [cx,cy,rx,ry]=fans[i];for(let y=cy-ry-1;y<=cy+ry+1;y++)for(let x=cx-rx-1;x<=cx+rx+1;x++){
  const u=(x-cx)/rx,v=(y-cy)/ry,d=1-Math.hypot(u,v)+(hash(x,y,i)-.5)*.21;if(d<=0)continue;
  const patch=hash(Math.floor(x/4),Math.floor(y/4),i+17),grain=hash(x,y,i+70);let tone=Math.floor(2.5-v*1.4-u*.62+(patch-.5)*1.65+(grain-.5)*.85+(d>.4?.38:0));tone=Math.min(5,Math.max(0,tone));if(d<.13||v>.55)tone=Math.min(2,tone);r(c,p[tone],x,y,1,1);
  if(season==='spring'&&tone>=3&&hash(x,y,i+120)>.997){r(c,'#f0cbb2',x,y,2,1);r(c,'#fff0d3',x+1,y-1,1,2);}
 }}
}
const cache=new Map();
export function drawHistoricOak(c,season,x,y){c.save();c.translate(x,y);if(typeof document==='undefined'||!c.drawImage)paintHistoricOak(c,season);else{let img=cache.get(season);if(!img){img=document.createElement('canvas');img.width=144;img.height=140;const g=img.getContext('2d');g.translate(72,128);paintHistoricOak(g,season);cache.set(season,img);}c.imageSmoothingEnabled=false;c.drawImage(img,-72,-128);}c.restore();}
function drawBench(c){ellipse(c,'#45473545',1,1,11,3);r(c,'#4d493a',-7,-5,2,6);r(c,'#4d493a',5,-5,2,6);r(c,'#684832',-10,-11,20,5);r(c,'#a37b4c',-9,-11,18,2);r(c,'#704d32',-10,-6,20,5);r(c,'#c59b61',-9,-6,18,2);r(c,'#8a633d',-9,-4,18,2);r(c,'#584b3a',-8,-10,1,8);r(c,'#584b3a',7,-10,1,8);}
function drawWell(c){ellipse(c,'#3b493b49',2,1,12,4);r(c,'#575c55',-10,-12,20,12);r(c,'#8b8e7f',-9,-10,18,9);for(let j=0;j<3;j++)for(let i=0;i<4;i++){r(c,'#666c62',-9+i*5+(j%2),-9+j*3,1,3);}ellipse(c,'#b9baaa',0,-12,11,5);ellipse(c,'#3e565a',0,-12,7,3);r(c,'#739699',-5,-13,8,1);r(c,'#5c432d',-10,-28,3,16);r(c,'#5c432d',7,-28,3,16);r(c,'#a27b4f',-9,-27,1,14);poly(c,'#574036',[[-14,-28],[0,-39],[14,-28],[14,-25],[-14,-25]]);poly(c,'#9b6641',[[-12,-28],[0,-37],[12,-28]]);r(c,'#bc8b58',-11,-28,22,1);r(c,'#664932',-1,-26,2,7);}
function drawBoard(c){ellipse(c,'#424c3640',2,1,9,3);r(c,'#513b2a',-7,-20,3,20);r(c,'#513b2a',4,-20,3,20);r(c,'#604531',-10,-25,20,17);r(c,'#a77b4c',-8,-23,16,13);r(c,'#e2d4a7',-6,-21,6,8);r(c,'#e9dfbe',1,-20,5,6);r(c,'#8d7957',-5,-19,4,1);r(c,'#8d7957',2,-18,3,1);poly(c,'#66472e',[[-12,-25],[0,-30],[12,-25],[12,-23],[-12,-23]]);r(c,'#b18751',-10,-25,20,1);}
export function drawPlazaObject(c,a,season){if(a.type==='oak'){drawHistoricOak(c,season,a.x,a.y);return true;}c.save();c.translate(a.x,a.y);if(a.type==='bench')drawBench(c);else if(a.type==='well')drawWell(c);else if(a.type==='board')drawBoard(c);if(season==='winter'&&a.type==='bench')r(c,'#dce7df',-9,-12,18,2);c.restore();return true;}
export function drawPlazaGround(c,map,season,style='earth'){
 if(map.id!=='village')return 0;
 const tones=style==='stone'?['#b0aa96','#bcb5a1','#a6a18f','#c6bea9']:season==='winter'?['#c4c5b5','#d0cdbb','#bcbba9','#d9d5c4']:['#bda678','#c4ad80','#b29a70','#cab78e'];
 let count=0;for(let y=67;y<=87;y++)for(let x=75;x<=99;x++){if(tile(map,x,y)!==T.plaza)continue;const px=x*TILE,py=y*TILE,n=hash(x,y,39);r(c,tones[Math.floor(n*4)],px,py,TILE,TILE);
  if(style==='stone'){r(c,'#938f80',px,py+7,8,1);r(c,'#938f80',px+((y%2)*4),py,1,7);r(c,'#d3cbb7',px+1,py+1,3,1);}
  else{if(n>.48)r(c,tones[2],px+2,py+5,3,1);if(n<.4)r(c,tones[3],px+4,py+2,2,1);const edge=[[0,-1],[1,0],[0,1],[-1,0]].some(([dx,dy])=>tile(map,x+dx,y+dy)!==T.plaza);if(edge&&n>.18){r(c,'#958970',px+1,py+3,5,3);r(c,'#c8b99b',px+1,py+3,4,1);}}
  count++;
 }return count;
}
