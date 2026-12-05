// VIS-04 — Aldren's modest rural community house. Same lot and entrance as MAP-03.3.
import {TILE} from '../map-01-5-1/model.mjs';
import {drawHall as prosperous} from '../map-03-3/hall.mjs';
import {drawHall as prior} from '../vis-04/hall.mjs';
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


const B=['#283b46','#3e5463','#506b7c','#607e91','#7794a5','#a1b6bf'];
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
// Irregular rubble foundation rather than fine dressed blocks.
function rubble(c,x,y,w,h){
 r(c,'#655b4d',x,y,w,h);
 for(let j=0;j<h;j+=3.5){let i=0,k=0;while(i<w){const ww=Math.min(w-i,3+Math.floor(hash(k,j,41)*5)),hh=Math.min(3,h-j);if(ww>1&&hh>0){r(c,S[1+Math.floor(hash(k,j,42)*3)],x+i+.5,y+j,ww-.5,hh);if(hh>1)r(c,S[4],x+i+1,y+j,Math.max(.5,ww-1.5),.5);if(hh>2)r(c,S[1],x+i+.5,y+j+hh-.5,ww-.5,.5);}i+=ww;k++;}}
}
function porchPost(c,x){
 rubble(c,x-1,73,6,7);timber(c,x,44,4,30);r(c,W[1],x+3,46,1,26);
 timber(c,x-1,44,6,2);timber(c,x-1,71,6,2);
}
function broadWindow(c,x,y){
 r(c,'#ae8e65',x-5,y-2,26,23);
 window(c,x,y,16,17);shutter(c,x-5,y,4,17);shutter(c,x+17,y,4,17);
 timber(c,x-1,y-2,18,2);timber(c,x-2,y+17,20,2);
 r(c,W[4],x-1,y+17,18,.5);
}
export function paintHall(c,season='spring'){
 const winter=season==='winter';
 wall(c,5,29,94,44);rubble(c,5,73,94,7);
 r(c,P[1],5.5,32,93,4);r(c,P[1],5.5,68,93,4);
 tiles(c,[[2,32],[17,8],[76,8],[89,32]],B,winter);
 tiles(c,[[76,8],[91,16],[102,32],[89,32]],B,winter,true);
 poly(c,B[0],[[76,8],[77,8.5],[90.5,32],[89,32]]);
 r(c,B[1],17,7,59,1.5);r(c,B[4],17,7,59,.5);
 eave(c,2,32,100,B);r(c,W[1],5,34.5,94,1.5);
 poly(c,B[0],[[73,14],[81,14],[84,18],[72,18]]);
 rubble(c,74,3,7,14);r(c,S[0],73,2,9,2);r(c,S[3],73,2,9,.5);
 if(winter)r(c,'#e6ede3',73,1.5,9,.5);
 for(const x of [5,32,69,96])timber(c,x,35,3,38);
 timber(c,5,35,94,2);timber(c,5,71,94,2);
 // Braces connected at both ends to a post and a cross beam.
 beam(c,[8,43],[14,37],2);beam(c,[30,43],[24,37],2);
 beam(c,[72,43],[78,37],2);beam(c,[94,43],[88,37],2);
 timber(c,8,43,8,1.5);timber(c,23,43,9,1.5);
 timber(c,72,43,8,1.5);timber(c,87,43,9,1.5);
 broadWindow(c,12,47);broadWindow(c,77,47);
 r(c,P[0],35,40,34,33);r(c,P[1],38,43,28,30);
 door(c);r(c,W[1],43,50,18,1);r(c,'#c4a574',58,63.5,.5,.5);
 // Modest roofed entrance with a front gable and posts bearing on stone feet.
 poly(c,W[0],[[31,43],[52,24],[73,43],[73,46],[31,46]]);
 poly(c,P[2],[[35,43],[52,28],[69,43],[69,45],[35,45]]);
 poly(c,P[1],[[52,28],[69,43],[65,43],[52,31]]);
 timber(c,50.5,30,3,13);
 tiles(c,[[29,43],[52,22],[55,25],[33,46]],B,winter);
 tiles(c,[[52,22],[75,43],[71,46],[52,26]],B,winter,true);
 beam(c,[30,43],[51,24],2);beam(c,[52,24],[73,43],2);
 eave(c,30,44,44,B);porchPost(c,33);porchPost(c,67);
 timber(c,45,34,14,8);r(c,B[1],46,35,12,6);
 r(c,'#ccd0a1',51.5,35.5,1,5);for(const [x,y] of [[49.5,36],[53,36],[50,38],[52.5,38]])r(c,'#ccd0a1',x,y,2,1.5);
 rubble(c,38,77,28,3);r(c,S[3],39,77,26,.5);
 lamp(c,61.5,53);
 timber(c,9,68,18,2.5);timber(c,10,70,2,3);timber(c,24,70,2,3);
 timber(c,81,68,15,5);for(let i=0;i<12;i+=2){const yy=66-(i%3)*.5;r(c,winter?'#aebeb0':'#557645',82+i,yy,2,3);r(c,winter?'#e5ece1':'#94ad65',82+i,yy,1,1.5);}
 if(winter){r(c,'#e1e9dd',9,68,18,.5);r(c,'#e1e9dd',81,68,15,.5);}
}
const cache=new Map();
export function drawHall(c,lot,season='spring',mode='detail'){
 if(mode==='prosperous')return prosperous(c,lot,season);
 if(mode==='previous')return prior(c,lot,season);
 if(mode==='volume')return false;
 const {w,h,top}=HALL_SIZE,x=lot.x*TILE,y=lot.y*TILE;
 if(typeof document==='undefined'||!c.drawImage){paintHall({fillStyle:'',fillRect(a,b,ww,hh){c.fillStyle=this.fillStyle;c.fillRect(x+a,y+b,ww,hh);}},season);return true;}
 let img=cache.get(season);if(!img){img=document.createElement('canvas');img.width=w*RASTER;img.height=h*RASTER;const g=img.getContext('2d');g.scale(RASTER,RASTER);paintHall(g,season);cache.set(season,img);}c.drawImage(img,x,y+top,w,h);return true;
}
