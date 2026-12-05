// VIS-09 — Toren's rural smithy; masonry workshop and covered forge.
import {TILE} from '../map-01-5-1/model.mjs';
export const SMITHY_SIZE=Object.freeze({w:88,h:96,top:-16,base:80,door:44});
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


function rubble(c,x,y,w,h){
 r(c,S[0],x,y,w,h);
 for(let j=0;j<h;j+=3){let i=0,k=0;while(i<w){const ww=Math.min(w-i,3+Math.floor(hash(k,j,74)*4)),hh=Math.min(2.5,h-j);if(ww>1&&hh>0){r(c,S[1+Math.floor(hash(k,j,75)*3)],x+i+.5,y+j,ww-.5,hh);if(hh>1)r(c,S[4],x+i+1,y+j,Math.max(.5,ww-1.5),.5);}i+=ww;k++;}}
}

const B=['#293940','#394e59','#4c6370','#607984','#78929b','#9eafb2'];
const A=['#49382b','#674a35','#886344','#a37d54','#bc9767','#d7b58a'];
const I=['#343b3d','#4d5555','#666f6e','#87908b','#b6bcb0'];
function stoneWall(c,x,y,w,h){
 r(c,S[0],x,y,w,h);
 for(let j=.5;j<h-.5;j+=4){const shift=Math.floor(j/4)%2*3;
 for(let i=-shift+.5;i<w-.5;i+=6){const a=Math.max(.5,i),b=Math.min(w-.5,i+5.5),hh=Math.min(3.5,h-j-.5);if(b<=a||hh<=0)continue;
 const n=hash(x+i,y+j,71);r(c,S[n<.22?1:n>.8?3:2],x+a,y+j,b-a,hh);
 r(c,S[3],x+a,y+j,b-a,.5);if(hh>1)r(c,S[1],x+a,y+j+hh-.5,b-a,.5);}}
}
function door(c){
 r(c,W[0],35,48,18,30);r(c,W[2],36,49,16,28);
 for(let i=0;i<4;i++){r(c,W[1],37+i*4,50,.5,26);r(c,W[4],37.5+i*4,51,.5,24);}
 timber(c,34,47,3,31);timber(c,51,47,3,31);timber(c,34,46,20,2);
 for(const y of [54,69]){r(c,I[0],37,y,14,2);r(c,I[3],38,y,1,1);r(c,I[3],49,y,1,1);}
 r(c,I[0],47,62,2,2);r(c,I[3],47.5,62,1,1);rubble(c,33,78,22,2);
}
function smithSign(c,x,y){
 timber(c,x-1,y-2,15,11);r(c,W[1],x,y-1,13,9);
 poly(c,'#c8cbbd',[[x+1,y+1],[x+12,y+1],[x+9,y+3],[x+8,y+3],[x+7,y+5],[x+9,y+6],[x+9,y+7],[x+4,y+7],[x+4,y+6],[x+6,y+5],[x+5,y+3],[x+2,y+3]]);
 r(c,'#e2e1cb',x+2,y+1,9,.5);
}
function forge(c){
 stoneWall(c,65,47,18,20);r(c,'#51473b',66,50,16,12);
 poly(c,'#2f2b28',[[68,61],[68,55],[70,52],[78,52],[81,55],[81,61]]);
 r(c,'#692d24',68,58,13,4);r(c,'#c45a2b',69,59,11,3);
 for(const [x,y,h] of [[70,57,4],[72,55,6],[75,56,5],[78,58,3]]){r(c,'#e78c37',x,y,2,h);r(c,'#f6c36b',x+.5,y+1,1,Math.max(1,h-2));}
 r(c,'#ffe1a0',72,60,6,.5);r(c,S[0],64,63,20,3);r(c,S[3],64,63,20,.5);
 r(c,'#b1a08a',66,54,.5,6);r(c,'#927c64',82,54,.5,6);
}
function anvil(c,x,y){
 timber(c,x+3,y-1,10,8);
 poly(c,I[0],[[x,y-9],[x+19,y-9],[x+16,y-5],[x+12,y-5],[x+10,y-2],[x+13,y-1],[x+13,y+1],[x+3,y+1],[x+3,y-1],[x+6,y-2],[x+5,y-5],[x+1,y-6]]);
 r(c,I[3],x+1,y-9,16,1);r(c,I[2],x+5,y-8,10,2);r(c,I[1],x+7,y-5,4,3);r(c,I[4],x+5,y-9,10,.5);
}
function coal(c,x,y){
 timber(c,x,y,11,7);r(c,'#3a3630',x+1,y+1,9,3);
 for(const [dx,dy] of [[2,0],[5,1],[7,0],[3,2],[8,2]]){r(c,'#55524a',x+dx,y+dy,2,2);r(c,'#77716a',x+dx,y+dy,1,.5);}
}
export function paintSmithy(c,season='spring'){
 const winter=season==='winter';
 stoneWall(c,4,25,57,49);stoneWall(c,60,36,24,38);rubble(c,4,74,80,6);
 r(c,'#4e4339',61,44,23,28);
 tiles(c,[[1,29],[13,4],[47,4],[59,29]],B,winter);
 tiles(c,[[47,4],[55,11],[64,29],[59,29]],B,winter,true);
 r(c,B[1],13,3,34,1.5);r(c,B[4],13,3,34,.5);eave(c,1,29,63,B);
 poly(c,B[0],[[49,15],[59,15],[62,19],[49,19]]);
 stoneWall(c,50,-10,10,28);r(c,S[0],48.5,-12,13,2.5);r(c,S[3],49,-12,12,.5);r(c,'#38362f',51,-11.5,8,1);
 if(winter)r(c,'#e3ebe1',49,-12.5,12,.5);
 timber(c,4,32,57,2);timber(c,4,72,57,2);
 window(c,12,43,16,15);timber(c,10,41,20,2);timber(c,10,58,20,2);
 for(const x of [5,29,56]){r(c,S[1],x,35,3,37);for(let y=36;y<72;y+=6)r(c,S[3],x,y,3,.5);}
 door(c);smithSign(c,37.5,37);
 // Attached lower roof, open-looking work area recessed into masonry.
 tiles(c,[[59,29],[75,30],[87,43],[59,43]],A,winter);
 eave(c,58,43,29,A);timber(c,59,45,3,29);timber(c,83,45,3,29);
 timber(c,59,45,27,2);beam(c,[62,51],[67,47],1.5);beam(c,[80,47],[83,51],1.5);
 forge(c);anvil(c,63,71);
 r(c,I[0],63,50,1,10);r(c,I[3],62.5,50,2,.5);
 coal(c,8,67);
 timber(c,21,65,9,8);for(let i=0;i<3;i++){r(c,I[0],22+i*2,62-i,1.5,8);r(c,I[3],22+i*2,62-i,.5,7);}
 if(winter){r(c,'#e1e9dd',8,67,11,.5);r(c,'#e1e9dd',21,65,9,.5);}
}
const cache=new Map();
export function drawSmithy(c,lot,season='spring',mode='detail'){
 if(mode==='volume')return false;
 const {w,h,top}=SMITHY_SIZE,x=lot.x*TILE,y=lot.y*TILE;
 if(typeof document==='undefined'||!c.drawImage){paintSmithy({fillStyle:'',fillRect(a,b,ww,hh){c.fillStyle=this.fillStyle;c.fillRect(x+a,y+b,ww,hh);}},season);return true;}
 let img=cache.get(season);if(!img){img=document.createElement('canvas');img.width=w*RASTER;img.height=h*RASTER;const g=img.getContext('2d');g.scale(RASTER,RASTER);g.translate(0,-top);paintSmithy(g,season);cache.set(season,img);}c.drawImage(img,x,y+top,w,h);return true;
}
