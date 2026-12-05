// VIS-07 — Elian's rural library: modest adapted reading house.
import {TILE} from '../map-01-5-1/model.mjs';
export const LIBRARY_SIZE=Object.freeze({w:80,h:72,top:-8,base:64,door:44});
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


const B=['#26333e','#394956','#465d70','#536e83','#69879a','#92a7b0'];
function rubble(c,x,y,w,h){
 r(c,S[0],x,y,w,h);
 for(let j=0;j<h;j+=3){let i=0,k=0;while(i<w){const ww=Math.min(w-i,3+Math.floor(hash(k,j,74)*4)),hh=Math.min(2.5,h-j);if(ww>1&&hh>0){r(c,S[1+Math.floor(hash(k,j,75)*3)],x+i+.5,y+j,ww-.5,hh);if(hh>1)r(c,S[4],x+i+1,y+j,Math.max(.5,ww-1.5),.5);}i+=ww;k++;}}
}
function bookSign(c,x,y){
 timber(c,x-1,y-2,14,10);r(c,'#415362',x,y-1,12,8);
 poly(c,'#d7c49d',[[x+1,y],[x+4.5,y+.5],[x+6,y+1.5],[x+7.5,y+.5],[x+11,y],[x+11,y+5],[x+7.5,y+5.5],[x+6,y+6],[x+4.5,y+5.5],[x+1,y+5]]);
 r(c,'#917c5b',x+5.5,y+1.5,.5,4.5);
 for(const dy of [2,3.5]){r(c,'#a69778',x+2,y+dy,2.5,.5);r(c,'#a69778',x+7.5,y+dy,2.5,.5);}
}
function readingWindow(c,x,y,w,h){
 // Window opens onto warm shelves; distinct from the commercial counter.
 r(c,P[0],x-2,y-2,w+4,h+4);window(c,x,y,w,h);
 r(c,'#805c3d',x+1.5,y+h-4,w-3,2);
 for(let i=0;i<w-4;i+=2){const col=['#955a43','#6e7950','#bba371','#62798c'][Math.floor(i/2)%4];r(c,col,x+2+i,y+h-6-(i%3)*.5,1.5,3+(i%3)*.5);}
 timber(c,x-1,y-2,w+2,2);timber(c,x-1,y+h,w+2,1.5);
 r(c,W[1],x+w/2-.5,y+1,1,h-1);
}
function entry(c){
 r(c,W[0],37,39,14,23);r(c,W[2],38,40,12,21);
 for(let i=0;i<4;i++){r(c,W[1],39+i*3,41,.5,19);r(c,W[4],39.5+i*3,42,.5,18);}
 r(c,W[0],39,42,10,6);r(c,'#ca934e',40,43,8,4);r(c,'#f2cf88',40,43,8,1.5);r(c,W[1],43.5,43,1,4);
 timber(c,38,51,12,1.5);timber(c,38,58,12,1.5);r(c,'#d4b176',47,53,1.5,1.5);
 timber(c,35,38,3,24);timber(c,50,38,3,24);timber(c,35,37,18,2);
 rubble(c,34,62,20,2);
}
export function paintLibrary(c,season='spring'){
 const winter=season==='winter';
 // A compact converted house, main reading room plus a modest lower side bay.
 wall(c,4,24,72,34);wall(c,4,29,17,29,true);rubble(c,4,57,72,7);
 // Continuous roof with a long ridge and shaded right return.
 tiles(c,[[2,27],[14,3],[60,3],[69,27]],B,winter);
 tiles(c,[[60,3],[70,11],[78,27],[69,27]],B,winter,true);
 poly(c,B[0],[[60,3],[61,3.5],[70,27],[69,27]]);
 r(c,B[1],14,2,46,1.5);r(c,B[4],14,2,46,.5);eave(c,2,27,76,B);
 // Small brick chimney seated in the main plane.
 poly(c,B[0],[[56,11],[64,11],[67,14],[56,14]]);
 rubble(c,57,-3,6,15);r(c,S[0],56,-4,8,2);r(c,S[3],56,-4,8,.5);
 if(winter)r(c,'#e3ebe0',56,-4.5,8,.5);
 for(const x of [4,29,53,73])timber(c,x,29,3,28);
 timber(c,4,29,72,2);timber(c,4,55,72,2);
 // Broad left reading window and smaller right window with shutters.
 readingWindow(c,10,36,16,15);readingWindow(c,58,38,11,13);
 for(const x of [54,70]){timber(c,x,38,3,13);for(let y=40;y<50;y+=3)r(c,W[1],x+.5,y,2,.5);}
 // A shallow central gabled hood, mounted on posts; not a grand institutional pediment.
 entry(c);
 poly(c,W[0],[[31,36],[44,24],[57,36],[57,38],[31,38]]);
 poly(c,P[2],[[33,36],[44,27],[55,36],[55,37],[33,37]]);
 tiles(c,[[30,36],[44,22],[47,25],[33,38]],B,winter);
 tiles(c,[[44,22],[58,36],[55,38],[44,26]],B,winter,true);
 beam(c,[31,36],[43,24],1.5);beam(c,[44,24],[56,36],1.5);timber(c,31,37,26,1.5);
 bookSign(c,38,29);
 // Small outdoor bench and plain herb box kept inside the building footprint.
 timber(c,8,54,18,2);timber(c,9,56,2,4);timber(c,23,56,2,4);
 timber(c,58,54,13,4);for(let i=0;i<10;i+=2){const yy=52-(i%3)*.5;r(c,winter?'#aebeb0':'#577444',59+i,yy,2,2.5);r(c,winter?'#e4ebe0':'#96ac65',59+i,yy,1,1);}
 if(winter)r(c,'#e0e9dd',8,54,18,.5);
}
const cache=new Map();
export function drawLibrary(c,lot,season='spring',mode='detail'){
 if(mode==='volume')return false;
 const {w,h,top}=LIBRARY_SIZE,x=lot.x*TILE,y=lot.y*TILE;
 if(typeof document==='undefined'||!c.drawImage){paintLibrary({fillStyle:'',fillRect(a,b,ww,hh){c.fillStyle=this.fillStyle;c.fillRect(x+a,y+b,ww,hh);}},season);return true;}
 let img=cache.get(season);if(!img){img=document.createElement('canvas');img.width=w*RASTER;img.height=h*RASTER;const g=img.getContext('2d');g.scale(RASTER,RASTER);g.translate(0,-top);paintLibrary(g,season);cache.set(season,img);}c.drawImage(img,x,y+top,w,h);return true;
}
