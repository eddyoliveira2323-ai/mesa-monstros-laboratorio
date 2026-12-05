// VIS-04 — Aldren's modest rural community house. Same lot and entrance as MAP-03.3.
import {TILE} from '../map-01-5-1/model.mjs';
import {drawHall as prosperous} from '../map-03-3/hall.mjs';
export const HALL_SIZE=Object.freeze({w:104,h:80,top:0,base:80,door:52});
export const RASTER=2;
const r=(c,col,x,y,w=1,h=1)=>{if(w>0&&h>0){c.fillStyle=col;c.fillRect(x,y,w,h);}};
function hash(x,y,k=0){let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
function inside(x,y,pts){let hit=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [a,b]=pts[i],[d,e]=pts[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)hit=!hit;}return hit;}
function poly(c,col,pts){const lo=Math.min(...pts.map(p=>p[1])),hi=Math.max(...pts.map(p=>p[1]));for(let y=lo;y<hi;y+=.5){let xs=[];for(let i=0;i<pts.length;i++){const [a,b]=pts[i],[d,e]=pts[(i+1)%pts.length];if((b<=y+.25&&e>y+.25)||(e<=y+.25&&b>y+.25))xs.push(a+(d-a)*(y+.25-b)/(e-b));}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){const l=Math.ceil(xs[i]*2)/2,rr=Math.ceil(xs[i+1]*2)/2;r(c,col,l,y,rr-l,.5);}}}
const W=['#432c22','#68452f','#8d603a','#b5834d','#d6a568','#efcb91'];
const P=['#a6855c','#c4a374','#dec298','#f0d9b1','#fae7c6'];
const S=['#5b5349','#82776a','#a29580','#c4b39b','#e0d0b6'];
const R=['#542d2c','#793b3b','#9a4745','#b45751','#c76a61','#db8b77'];
const O=['#563823','#825332','#a46d3b','#bf8951','#dcad70','#efd09a'];
function timber(c,x,y,w,h){r(c,W[0],x,y,w,h);r(c,W[2],x+.5,y+.5,w-1,h-1);r(c,W[4],x+.5,y+.5,w-1,.5);if(h>3)r(c,W[3],x+.5,y+1,.5,h-2);if(w>4)for(let i=2;i<w-2;i+=4)r(c,W[1],x+i,y+h-1,1,.5);}
function beam(c,a,b,w=2){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2);for(let i=0;i<=n;i++){let t=i/n,x=Math.round((a[0]+(b[0]-a[0])*t)*2)/2,y=Math.round((a[1]+(b[1]-a[1])*t)*2)/2;r(c,W[0],x,y,w,w);r(c,W[3],x+.5,y,w-1,.5);}}
function wall(c,x,y,w,h,side=false){r(c,W[0],x,y,w,h);r(c,side?P[1]:P[2],x+.5,y+.5,w-1,h-1);r(c,P[4],x+.5,y+.5,w-1,.5);for(let j=2;j<h-1;j+=1.5)for(let i=1;i<w-1;i+=2)if(hash(x+i,y+j,3)>.82)r(c,side?P[0]:P[3],x+i,y+j,1.5,.5);}
function masonry(c,x,y,w,h){r(c,S[0],x,y,w,h);for(let j=.5;j<h-.5;j+=3){const off=Math.floor(j/3)%2*2;for(let i=.5-off;i<w-.5;i+=4.5){const a=Math.max(.5,i),b=Math.min(w-.5,i+4);if(b<=a)continue;let hh=Math.min(2.5,h-j-.5);r(c,S[1+Math.floor(hash(x+i,y+j,5)*3)],x+a,y+j,b-a,hh);r(c,S[4],x+a,y+j,b-a,.5);}}}
function tiles(c,pts,p=R,winter=false,dark=false){
 const minX=Math.min(...pts.map(a=>a[0])),maxX=Math.max(...pts.map(a=>a[0])),minY=Math.min(...pts.map(a=>a[1])),maxY=Math.max(...pts.map(a=>a[1]));
 for(let y=minY;y<maxY;y+=.5)for(let x=minX;x<maxX;x+=.5)if(inside(x+.25,y+.25,pts)){
  const row=Math.floor((y-minY)/3),v=(y-minY)%3,shift=row%2*2.5,u=(x-minX+shift)%5,ix=Math.floor((x-minX+shift)/5),n=hash(ix,row,17);
  let t=v===2.5||u===4.5?1:v===0?4:n>.78?4:n<.25?2:3;
  if(dark)t=Math.max(0,t-1);if(u===0&&v>0&&v<2.5)t=Math.min(5,t+1);
  let col=p[t];if(winter&&y-minY<2+Math.floor(hash(ix,0,7)*5))col=v===2.5?'#c6d0cc':'#e7eee3';
  r(c,col,x,y,.5,.5);
 }
}
function eave(c,x,y,w,p=R){r(c,W[0],x,y,w,2.5);r(c,p[4],x,y,w,.5);r(c,W[4],x+.5,y+1,w-1,.5);r(c,W[1],x+.5,y+2,w-1,.5);}
function window(c,x,y,w=10,h=12){
 r(c,W[0],x-.5,y-.5,w+1,h+1);r(c,W[3],x,y,w,h);r(c,W[0],x+1,y+1,w-2,h-2);
 for(let j=0;j<h-3;j+=.5)r(c,j<1.5?'#ffe8a5':j<h/2?'#f4c36b':'#d9934a',x+1.5,y+1.5+j,w-3,.5);
 r(c,W[1],x+w/2-.5,y+1,1,h-2);r(c,W[1],x+1,y+h/2-.5,w-2,1);r(c,'#fff3c5',x+2,y+2,.5,2);r(c,S[0],x-1,y+h,w+2,1.5);r(c,S[3],x-1,y+h,w+2,.5);
}


const B=['#303e48','#455866','#586f7d','#69838e','#819ba3','#a0b5b8'];
function shutter(c,x,y,w,h){
 timber(c,x,y,w,h);
 for(let j=2;j<h-2;j+=3)r(c,W[1],x+.5,y+j,w-1,.5);
 r(c,'#595346',x+w-1,y+2,.5,2);r(c,'#595346',x+w-1,y+h-4,.5,2);
}
function windowWithShutters(c,x,y){
 window(c,x,y,13,15);shutter(c,x-5,y,4,15);shutter(c,x+14,y,4,15);
}
function door(c){
 r(c,W[0],41,48,22,30);timber(c,42,49,20,28);
 for(let x=45;x<61;x+=4){r(c,W[1],x,50,.5,26);r(c,W[4],x+.5,51,.5,24);}
 timber(c,43,53,18,2);timber(c,43,70,18,2);
 r(c,'#534a3b',43,54,2,2);r(c,'#534a3b',43,70,2,2);
 r(c,'#524b3d',58,63,2,2);r(c,'#b79a65',58.5,63,1,1);
 timber(c,40,47,3,31);timber(c,61,47,3,31);timber(c,40,46,24,3);
 masonry(c,39,78,26,2);
}
function plaque(c){
 // Small hand-painted oak sign rather than a heraldic shield.
 timber(c,45,35,14,10);r(c,B[1],46,36,12,8);r(c,'#bdc29a',51.5,37.5,1,5);
 for(const [x,y,w,h] of [[49.5,38,2,2],[53,38,2,2],[50,40,2,1.5],[52.5,40,2,1.5],[51,36.5,2,2]])r(c,'#bdc29a',x,y,w,h);
 r(c,W[0],46,36,.5,.5);r(c,W[0],57.5,36,.5,.5);
}
function lamp(c,x,y){
 timber(c,x-1,y-3,6,1.5);r(c,W[0],x+3,y-2,1,2);
 r(c,'#4c4539',x,y,5,7);r(c,'#d19e52',x+.5,y+1,4,5);r(c,'#f1d49a',x+1,y+1.5,2,3);r(c,'#51473a',x+2.5,y+.5,.5,6);
 r(c,'#52483c',x-.5,y-1,6,1.5);r(c,'#52483c',x-.5,y+6,6,1);
}
export function paintHall(c,season='spring'){
 const winter=season==='winter';
 // Single low storey, common plaster and fieldstone foundation. No monumental wings.
 wall(c,5,31,94,43);masonry(c,5,72,94,8);
 // Joined roof planes on one building, low wide ridge, visible timber eave.
 tiles(c,[[2,34],[17,10],[79,10],[90,34]],B,winter);
 tiles(c,[[79,10],[92,18],[102,34],[90,34]],B,winter,true);
 poly(c,B[1],[[79,10],[80,10.5],[91,34],[90,34]]);
 r(c,B[1],17,9,62,1.5);r(c,B[4],17,9,62,.5);
 eave(c,2,34,100,B);
 // A practical short stone chimney, firmly placed on the rear roof plane.
 masonry(c,71,4,7,15);r(c,S[0],70,3,9,2);r(c,S[3],70,3,9,.5);
 if(winter)r(c,'#e6ede3',70,2.5,9,.5);
 // Structural timbers form connected bays, not floating ornamental diagonals.
 for(const x of [5,35,66,96])timber(c,x,36,3,37);
 timber(c,5,36,94,2.5);timber(c,5,70,94,3);
 beam(c,[8,39],[14,45],1.5);beam(c,[33,39],[28,44],1.5);
 beam(c,[69,39],[75,45],1.5);beam(c,[94,39],[89,44],1.5);
 windowWithShutters(c,16,48);windowWithShutters(c,75,48);
 door(c);plaque(c);lamp(c,65,49);
 // A plain wooden seat, one low herb box; no formal symmetrical garden.
 timber(c,9,66,17,2.5);timber(c,10,68,2,4);timber(c,23,68,2,4);
 timber(c,79,68,15,4);
 for(let i=0;i<12;i+=2){const yy=66-(i%3)*.5;r(c,winter?'#aebeb0':'#5b7544',80+i,yy,2,2);r(c,winter?'#e5ece1':'#91a660',80+i,yy,1,1);}
}
const cache=new Map();
export function drawHall(c,lot,season='spring',mode='detail'){
 if(mode==='prosperous')return prosperous(c,lot,season);
 if(mode==='volume')return false;
 const {w,h,top}=HALL_SIZE,x=lot.x*TILE,y=lot.y*TILE;
 if(typeof document==='undefined'||!c.drawImage){paintHall({fillStyle:'',fillRect(a,b,ww,hh){c.fillStyle=this.fillStyle;c.fillRect(x+a,y+b,ww,hh);}},season);return true;}
 let img=cache.get(season);if(!img){img=document.createElement('canvas');img.width=w*RASTER;img.height=h*RASTER;const g=img.getContext('2d');g.scale(RASTER,RASTER);paintHall(g,season);cache.set(season,img);}c.drawImage(img,x,y+top,w,h);return true;
}
