// MAP-03.3 — Aldren's civic hall, authored stone architecture at the existing lot.
import {TILE} from '../map-01-5-1/model.mjs';
export const HALL_SIZE=Object.freeze({w:104,h:96,top:-16,base:80,door:52});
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


const B=['#28374a','#354a64','#476482','#587594','#7593af','#9bb2c5'];
const K=['#63594c','#8d7b65','#b09a7f','#c7b297','#dfccb0','#f2e2c8'];
const gold=['#71512d','#ad8546','#dfb765','#f4d896'];
function ashlar(c,x,y,w,h){
 r(c,K[0],x,y,w,h);
 for(let j=.5;j<h-.5;j+=4){
  const off=Math.floor(j/4)%2*3.5;
  for(let i=.5-off;i<w-.5;i+=7){
   const a=Math.max(.5,i),b=Math.min(w-.5,i+6.5),hh=Math.min(3.5,h-j-.5);
   if(b<=a||hh<=0)continue;
   const n=hash(Math.round(x+i),Math.round(y+j),3);
   r(c,K[2+Math.floor(n*3)],x+a,y+j,b-a,hh);
   r(c,K[5],x+a,y+j,b-a,.5);
   if(hh>1.5)r(c,K[2],x+a,y+j+hh-.5,b-a,.5);
   if(b-a>3&&hh>2&&n>.55)r(c,K[3],x+a+1.5,y+j+1.5,1.5,.5);
  }
 }
}
function course(c,x,y,w,h){
 r(c,K[0],x,y,w,h);r(c,K[3],x+.5,y+.5,w-1,h-1);r(c,K[5],x+.5,y+.5,w-1,.5);r(c,K[1],x+.5,y+h-1,w-1,.5);
}
function pilaster(c,x,y,h){
 course(c,x-1,y,6,3);course(c,x,y+3,4,h-6);
 for(let j=7;j<h-4;j+=5)r(c,K[2],x+.5,y+j,3,.5);
 r(c,K[5],x+.5,y+4,.5,h-8);course(c,x-1,y+h-3,6,3);
}
function arched(c,x,y,w,h,shade){
 const pts=[[x,y+h],[x,y+5],[x+1.5,y+2],[x+4,y],[x+w-4,y],[x+w-1.5,y+2],[x+w,y+5],[x+w,y+h]];
 poly(c,shade,pts);
}
function archWindow(c,x,y){
 arched(c,x-2,y-2,16,22,K[1]);arched(c,x-1,y-1,14,20,K[5]);arched(c,x,y,12,18,W[0]);arched(c,x+1.5,y+1.5,9,15,'#c48a47');
 arched(c,x+2,y+2,8,8,'#f1c374');
 r(c,'#ffe5a0',x+3,y+4,1,5);r(c,W[1],x+5.5,y+2,1,14);
 r(c,W[1],x+1.5,y+8,9,1);r(c,W[1],x+1.5,y+12,9,1);
 course(c,x-2,y+18,16,2.5);
 for(const q of [0,1,2]){r(c,K[2],x-1.5,y+5+q*4,1,.5);r(c,K[2],x+12.5,y+5+q*4,1,.5);}
}
function oakEmblem(c,x,y,scale=1){
 const f=(col,a,b,w,h)=>r(c,col,x+a*scale,y+b*scale,w*scale,h*scale);
 f(gold[2],-.5,0,1,10);f(gold[3],-.5,0,.5,9);
 for(let j=0;j<3;j++)for(const side of [-1,1]){
  const yy=1+j*2.5;f(gold[1],side*2-.75,yy+1,1.5,1.5);f(gold[2],side*1.5-.5,yy,1,2);f(gold[3],side*2.5-.5,yy-.5,1,1);
 }
 f(gold[3],-.75,-1,1.5,2);
}
function shield(c,x,y){
 const outer=[[x-9,y],[x+9,y],[x+9,y+11],[x+6,y+15],[x,y+19],[x-6,y+15],[x-9,y+11]];
 poly(c,K[0],outer);
 poly(c,gold[2],[[x-8,y+.5],[x+8,y+.5],[x+8,y+11],[x+5,y+14.5],[x,y+18],[x-5,y+14.5],[x-8,y+11]]);
 poly(c,B[0],[[x-7,y+1.5],[x+7,y+1.5],[x+7,y+10.5],[x+4.5,y+13.5],[x,y+16.5],[x-4.5,y+13.5],[x-7,y+10.5]]);
 oakEmblem(c,x,y+4);
}
function banner(c,x,y){
 r(c,K[0],x-6,y-1,12,2);r(c,gold[2],x-5.5,y-1,11,.5);
 for(const s of [-1,1])r(c,gold[2],x+s*6-.75,y-1.5,1.5,2.5);
 poly(c,gold[2],[[x-4.5,y+1],[x+4.5,y+1],[x+4.5,y+17],[x,y+21],[x-4.5,y+17]]);
 poly(c,B[0],[[x-4,y+1.5],[x+4,y+1.5],[x+4,y+16.5],[x,y+20],[x-4,y+16.5]]);
 r(c,B[2],x-3.5,y+2,1,15);r(c,B[1],x+1,y+2,2,15);
 oakEmblem(c,x,y+5,.65);
}
function lantern(c,x,y,winter){
 ashlar(c,x-2.5,y+6,5,6);course(c,x-3,y+5,6,2);
 poly(c,gold[0],[[x-3,y+1],[x+3,y+1],[x+2.5,y+5],[x-2.5,y+5]]);
 r(c,'#d79b45',x-2,y+1.5,4,3);r(c,'#ffe3a0',x-1.5,y+1.5,2,2.5);r(c,gold[0],x,y+1,.5,4);
 poly(c,gold[0],[[x-3.5,y+1],[x,y-2],[x+3.5,y+1]]);r(c,gold[2],x-1,y-1,2,.5);r(c,gold[2],x-2.5,y+.5,5,.5);
 if(winter)r(c,'#e5ece4',x-2,y-.5,4,.5);
}
function mainDoor(c,x,b){
 arched(c,x-3,b-34,26,34,K[1]);arched(c,x-2,b-33,24,33,K[5]);
 arched(c,x,b-31,20,31,W[0]);arched(c,x+1,b-30,18,29,W[2]);
 const face=[[x+1,b-1],[x+1,b-25],[x+2.5,b-28],[x+5,b-30],[x+15,b-30],[x+17.5,b-28],[x+19,b-25],[x+19,b-1]];
 for(let i=0;i<7;i++){const xx=x+1.5+i*2.5;for(let yy=b-30;yy<b-1;yy+=.5)if(inside(xx+.25,yy+.25,face)){r(c,i%2?W[1]:W[3],xx,yy,.5,.5);if(hash(i,Math.floor(yy*2),27)>.78&&inside(xx+1.25,yy+.25,face))r(c,W[4],xx+1,yy,.5,.5);}}
 r(c,W[0],x+9.5,b-30,1,29);
 for(const yy of [b-19,b-7])for(const dx of [2,11]){r(c,'#4b4238',x+dx,yy,7,1.5);r(c,'#9b8569',x+dx+.5,yy,6,.5);r(c,gold[2],x+dx+1,yy+.5,.5,.5);}
 for(const dx of [7,13]){r(c,gold[0],x+dx-1,b-13,2,2);r(c,gold[2],x+dx-1,b-12.5,2,1);r(c,W[1],x+dx-.5,b-12,1,.5);}
 for(let j=0;j<5;j++){r(c,K[1],x-2.5,b-23+j*4,2,.5);r(c,K[1],x+20.5,b-23+j*4,2,.5);}
 course(c,x+8,b-34,4,3);
}
export function paintHall(c,season='spring'){
 const winter=season==='winter';
 // Build continuous masonry before roofs. The lower wings have real supporting walls.
 ashlar(c,5,24,94,49);ashlar(c,28,17,48,56);
 course(c,4,70,96,4);course(c,5,25,94,3);
 // Slate roof of moderate slope, with independently supported lower wings.
 tiles(c,[[2,25],[10,6],[35,6],[44,25]],B,winter,true);
 tiles(c,[[60,25],[69,6],[94,6],[102,25]],B,winter,true);
 tiles(c,[[19,21],[31,-3],[73,-3],[85,21]],B,winter);
 poly(c,B[1],[[73,-3],[74,-2],[86,21],[84.5,21]]);
 r(c,B[1],31,-4,42,1.5);r(c,B[4],31,-4,42,.5);
 course(c,2,25,100,3);
 // Central classical pediment rests directly on the projecting stone facade.
 poly(c,K[0],[[24,23],[52,3],[80,23],[80,27],[24,27]]);
 poly(c,K[4],[[27,23],[52,6],[77,23],[77,25],[27,25]]);
 poly(c,K[2],[[28,22],[52,7],[53,8],[30,23]]);
 poly(c,B[0],[[23,22],[52,1],[81,22],[79,24],[52,5],[25,24]]);
 poly(c,B[3],[[24,21],[52,2],[53,3],[26,22]]);
 poly(c,B[2],[[52,2],[80,22],[78,22],[52,4]]);
 course(c,24,24,56,3);
 // Stone central bay; pediment and columns stay connected, not floating.
 pilaster(c,27,27,43);pilaster(c,73,27,43);
 pilaster(c,6,28,42);pilaster(c,94,28,42);
 archWindow(c,13,39);archWindow(c,79,39);
 mainDoor(c,42,73);
 banner(c,34,36);banner(c,70,36);
 shield(c,52,15);
 // Three architectural lanterns, no smoke or exaggerated chimneys.
 lantern(c,15,-1,winter);lantern(c,89,-1,winter);lantern(c,52,-12,winter);
 // Central threshold and broad stair, entirely inside the lot.
 course(c,35,73,34,2);course(c,33,75,38,2);course(c,31,77,42,3);
 for(const x of [32,69]){course(c,x,69,4,7);r(c,K[4],x,69,4,.5);}
 // Low stone planters, symmetrical and integrated with the base.
 for(const x of [11,77]){
  course(c,x,65,16,5);
  for(let i=1;i<15;i+=1.5){const yy=64-(i%3)*.5;r(c,winter?'#91a195':'#43683b',x+i,yy,1.5,2);r(c,winter?'#e3ebe1':'#92a95b',x+i,yy,.75,1);if(!winter&&i%3===1)r(c,i%2?'#ebc1c8':'#f4deb0',x+i,yy-.5,1,1);}
 }
}
const cache=new Map();
export function drawHall(c,lot,season='spring'){
 const {w,h,top}=HALL_SIZE,x=lot.x*TILE,y=lot.y*TILE;
 if(typeof document==='undefined'||!c.drawImage){paintHall({fillStyle:'',fillRect(a,b,ww,hh){c.fillStyle=this.fillStyle;c.fillRect(x+a,y+b,ww,hh);}},season);return true;}
 let img=cache.get(season);if(!img){img=document.createElement('canvas');img.width=w*RASTER;img.height=h*RASTER;const g=img.getContext('2d');g.scale(RASTER,RASTER);g.translate(0,-top);paintHall(g,season);cache.set(season,img);}c.drawImage(img,x,y+top,w,h);return true;
}
