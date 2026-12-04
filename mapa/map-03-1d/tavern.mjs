// MAP-03.1D — a hand-authored inn façade guided by the approved village concept.
import {TILE} from '../map-01-5-1/model.mjs';
import {TAVERN_SIZE,drawTavern as prior} from '../map-03-1/tavern.mjs';
export {TAVERN_SIZE};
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
function flowerbox(c,x,y,w,season){timber(c,x,y,w,3);const green=season==='winter'?'#9bad9e':season==='autumn'?'#777f3c':'#53783b';for(let i=0;i<w-1;i+=1.5){r(c,green,x+i+.5,y-1.5,1.5,2);if(season!=='winter'){r(c,i%3===0?'#f5d9ab':'#dfa1ab',x+i+.5,y-2,.75,1);r(c,'#91ab58',x+i,y-1,.5,.5);}else r(c,'#e3ebe0',x+i,y-2,1,.5);}}
function barrel(c,x,y){r(c,W[0],x,y+1,6,7);r(c,W[3],x+.5,y+1,5,6.5);for(let i=1;i<5;i+=1.5)r(c,W[1],x+i,y+1,.5,6.5);r(c,W[0],x-.5,y+2,7,1);r(c,W[0],x-.5,y+6,7,1);r(c,W[4],x+.5,y,5,1.5);r(c,W[1],x+1,y+.5,4,.5);}
function crate(c,x,y){timber(c,x,y,7,6);beam(c,[x+.5,y+.5],[x+5,y+4],1);beam(c,[x+5,y+.5],[x+.5,y+4],1);}
function lamp(c,x,y){r(c,W[0],x,y,3.5,5.5);r(c,'#e8a248',x+.5,y+1,2.5,4);r(c,'#ffe3a0',x+1,y+1.5,1.5,2);r(c,W[1],x-.5,y-.5,4.5,1);}
function door(c,x,b){r(c,W[0],x,b-23,14,23);r(c,W[3],x+1,b-22,12,22);for(let i=0;i<2;i++){let xx=x+1.5+i*6;r(c,W[1],xx,b-21,5,20);r(c,W[3],xx+.5,b-20,4,19);r(c,W[0],xx+.5,b-8,4,1);r(c,W[4],xx+3.5,b-12,1,1.5);}r(c,W[0],x+6.5,b-22,1,21);masonry(c,x-1,b,16,2);}
function awning(c,x,y,w,season){poly(c,W[0],[[x-1,y],[x+w+1,y],[x+w+3,y+11],[x-3,y+11]]);
 for(let j=0;j<9;j+=.5){let ext=Math.floor(j/3)*.5;for(let i=-ext;i<w+ext;i+=.5){const red=Math.floor((i+ext)/5)%2===0,p=red?['#9b433a','#c35c4e','#da826c']:['#bda37c','#e9d4ac','#fff0ce'];r(c,p[j<1.5?2:j>7?0:1],x+i,y+j,.5,.5);}}
 for(let i=0;i<w;i+=5){let n=Math.min(5,w-i),red=Math.floor(i/5)%2===0;r(c,red?'#a14a3e':'#c3a77d',x+i,y+9,n,2.5);r(c,red?'#d16f58':'#ead7b0',x+i+.5,y+9,n-1,1.5);}
 if(season==='winter')r(c,'#e2eae0',x,y,w,1);}
function sign(c,x,y){timber(c,x-3,y-3,14,2.5);r(c,W[0],x+1,y-.5,1,3);r(c,W[0],x+9,y-.5,1,3);
 poly(c,W[0],[[x,y+2],[x+11,y+2],[x+14,y+5],[x+14,y+15],[x+11,y+18],[x,y+18],[x-3,y+15],[x-3,y+5]]);
 poly(c,W[4],[[x+.5,y+3],[x+10.5,y+3],[x+13,y+5.5],[x+13,y+14.5],[x+10.5,y+17],[x+.5,y+17],[x-2,y+14.5],[x-2,y+5.5]]);
 poly(c,W[1],[[x+1,y+4],[x+10,y+4],[x+12,y+6],[x+12,y+14],[x+10,y+16],[x+1,y+16],[x-1,y+14],[x-1,y+6]]);
 r(c,'#f4d6a2',x+2,y+7,6,7);r(c,'#d98a36',x+2.5,y+9,5,4.5);r(c,'#fff0d0',x+1.5,y+6.5,7,2);r(c,'#efcf9c',x+8,y+8.5,2.5,4);r(c,W[1],x+8.5,y+9.5,1,2);}
export function paintTavern(c,season='spring'){
 const winter=season==='winter';
 // Wide two-storey main volume, distinct right wing and warm open porch.
 wall(c,23,26,70,50);wall(c,90,32,20,44,true);wall(c,2,48,31,28,true);masonry(c,2,74,108,5);
 for(const x of [23,36,48,72,86,90,107])timber(c,x,28+(x>=90?7:0),2.5,46-(x>=90?7:0));
 timber(c,23,42,86,3);timber(c,23,71,86,2.5);
 window(c,28,31,10,10);window(c,77,31,10,10);window(c,96,39,9,11);
 window(c,33,58,10,12);window(c,78,58,10,12);door(c,53,77);
 // Main roof is lower and horizontally extended; secondary roof reads separately.
 tiles(c,[[86,29],[90,9],[103,9],[111,33],[91,33]],R,winter,true);eave(c,90,33,21);
 tiles(c,[[16,28],[28,-3],[83,-3],[97,28]],R,winter);eave(c,16,28,81);r(c,R[1],28,-4,55,1.5);r(c,R[4],28,-4,55,.5);
 masonry(c,76,-12,9,23);r(c,S[0],74,-14,13,3);r(c,S[4],74,-14,13,.5);r(c,W[0],77,-13,7,.5);if(winter)r(c,'#e6ece3',74,-15,13,1);
 // Compact central gable with exposed framing and upper flowerbox.
 poly(c,W[0],[[43,42],[43,24],[60,8],[77,24],[77,42]]);
 poly(c,P[3],[[45,40],[45,24],[60,11],[75,24],[75,40]]);
 timber(c,59,14,2.5,27);beam(c,[45,25],[55,19],1.5);beam(c,[64,19],[74,25],1.5);
 window(c,53,26,14,12);flowerbox(c,53,39,14,season);
 tiles(c,[[40,24],[60,5],[63,8],[44,27]],R,winter);
 tiles(c,[[60,5],[80,24],[76,27],[60,9]],R,winter,true);beam(c,[40,24],[59,5],2);beam(c,[60,5],[78,24],2);
 // Brown lean-to roof and a recessed furnished porch on the left.
 tiles(c,[[0,48],[22,35],[34,40],[34,48]],O,winter);eave(c,0,48,34,O);
 r(c,W[0],4,51,27,22);r(c,W[1],5,52,25,20);window(c,10,54,10,11);
 timber(c,2,48,3,26);timber(c,29,48,3,26);beam(c,[5,51],[12,49],1.5);
 for(let i=0;i<3;i++){r(c,W[2],6,65+i*2,21,1.5);r(c,W[4],6,65+i*2,21,.5);}timber(c,6,72,21,2);
 barrel(c,4,69);crate(c,24,72);
 // Shallow red and cream canopy with slim supports and amber lights.
 awning(c,32,46,60,season);for(const x of [32,91])timber(c,x,56,1.5,18);
 lamp(c,46,58);lamp(c,71,58);flowerbox(c,33,71,11,season);flowerbox(c,78,71,11,season);
 sign(c,98,45);barrel(c,98,71);crate(c,105,73);
 // Small vessels and leafy accents integrated into the footprint, not new obstacles.
 for(const [x,y] of [[43,74],[89,74],[94,72]]){r(c,'#704c33',x,y,4,5);r(c,'#c28c55',x+.5,y,3,3.5);r(c,'#44643a',x+1,y-3,2,3);r(c,winter?'#dce7dc':'#8ca954',x+.5,y-2,3,1);}
}
const cache=new Map();
export function drawTavern(c,lot,season='spring',mode='detail'){
 if(mode==='previous')return prior(c,lot,season);
 const {w,h,top}=TAVERN_SIZE,x=lot.x*TILE,y=lot.y*TILE;
 if(typeof document==='undefined'||!c.drawImage){const proxy={fillStyle:'',fillRect(a,b,ww,hh){c.fillStyle=this.fillStyle;c.fillRect(x+a,y+b,ww,hh);}};paintTavern(proxy,season);return true;}
 let img=cache.get(season);if(!img){img=document.createElement('canvas');img.width=w*RASTER;img.height=h*RASTER;const g=img.getContext('2d');g.scale(RASTER,RASTER);g.translate(0,-top);paintTavern(g,season);cache.set(season,img);}c.drawImage(img,x,y+top,w,h);return true;
}
