// VIS-08 — Lia's rural carpenter shop, workshop annex integrated in the existing lot.
import {TILE} from '../map-01-5-1/model.mjs';
export const SHOP_SIZE=Object.freeze({w:96,h:80,top:-8,base:72,door:52});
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


const B=['#30424a','#40565e','#536b73','#647f85','#81979a','#a5b5b1'];
const A=['#503b2a','#715038','#956b46','#ac8559','#c39b6b','#dfbc87'];
function planks(c,x,y,w,h,dark=false){
 r(c,W[0],x,y,w,h);
 for(let i=.5;i<w-.5;i+=4){const ww=Math.min(3.5,w-i-.5);if(ww<=0)continue;
 r(c,dark?W[1]:W[2],x+i,y+.5,ww,h-1);r(c,dark?W[2]:W[4],x+i,y+1,.5,h-2);
 for(let j=3;j<h-2;j+=4)if(hash(x+i,y+j,67)>.48)r(c,dark?W[0]:W[1],x+i+1,y+j,.5,2);
 }
}
function rubble(c,x,y,w,h){
 r(c,S[0],x,y,w,h);
 for(let j=0;j<h;j+=3){let i=0,k=0;while(i<w){const ww=Math.min(w-i,3+Math.floor(hash(k,j,74)*4)),hh=Math.min(2.5,h-j);if(ww>1&&hh>0){r(c,S[1+Math.floor(hash(k,j,75)*3)],x+i+.5,y+j,ww-.5,hh);if(hh>1)r(c,S[4],x+i+1,y+j,Math.max(.5,ww-1.5),.5);}i+=ww;k++;}}
}
function door(c){
 r(c,W[0],44,43,16,27);planks(c,45,44,14,25);
 timber(c,43,42,3,28);timber(c,58,42,3,28);timber(c,43,41,18,2);
 timber(c,46,48,12,1.5);timber(c,46,64,12,1.5);
 r(c,'#4d493e',55,56,2,2);r(c,'#c9a770',55.5,56,1,1);
 rubble(c,43,70,18,2);
}
function carpenterSign(c,x,y){
 timber(c,x-1,y-2,15,11);r(c,W[1],x,y-1,13,9);
 // A hand saw painted on a wood plaque: toothed steel blade and handle.
 poly(c,'#d7d5bf',[[x+2,y+1],[x+9,y+4],[x+8,y+6],[x+1,y+2.5]]);
 for(let i=0;i<4;i++)r(c,'#eee3ca',x+2+i*1.5,y+3+i*.5,1,.5);
 r(c,'#c19b60',x+9,y+3,2.5,3.5);r(c,W[0],x+9.5,y+4,1,1.5);
}
function cutLog(c,x,y,w){
 r(c,W[0],x,y,w,5);r(c,W[2],x+.5,y+.5,w-1,4);r(c,W[4],x+.5,y+.5,w-1,.5);
 r(c,W[1],x+1,y+2,w-2,.5);
 r(c,W[0],x+w-4,y,4,5);r(c,'#d8b17a',x+w-3.5,y+.5,3,4);
 r(c,'#a3784c',x+w-3,y+1.5,2,2);r(c,'#e7c890',x+w-2.5,y+2,1,1);
}
function toolRack(c){
 timber(c,68,45,18,2);
 // Hammer and hanging saw are distinguishable at normal zoom.
 r(c,'#c9a476',72,48,1.5,8);r(c,'#c0c1af',70,48,5,2.5);r(c,'#777b73',70,50,5,.5);
 r(c,'#b9beb4',79,48,2,7);for(let j=0;j<3;j++)r(c,'#e2dfc9',81,50+j*1.5,.5,.5);
 r(c,'#c19b60',78,47,4,2);r(c,W[0],79,47.5,2,.5);
}
function workbench(c,winter){
 // Counter slab, vice, unfinished board, and two legs anchored at ground.
 timber(c,65,60,25,3);timber(c,66,63,3,8);timber(c,86,63,3,8);
 timber(c,68,67,19,1.5);
 timber(c,70,58,12,2);r(c,'#d0ab73',71,58,10,.5);
 r(c,'#52564f',84,57,5,4);r(c,'#a3aaa0',84.5,57,4,1);r(c,'#60665b',88,60,2,1);
 r(c,'#9e8061',89,59,.5,3);
 if(winter)r(c,'#dbe5d9',65,60,3,.5);
}
export function paintShop(c,season='spring'){
 const winter=season==='winter';
 // Enclosed left/main room and recessed workshop on the right. All roof
 // planes have continuous supporting structure, including the side annex.
 planks(c,4,26,59,40);wall(c,7,31,31,35);planks(c,62,36,30,30,true);
 r(c,W[0],63,43,28,23);r(c,'#624b37',65,45,24,21);
 rubble(c,4,65,88,7);
 // Main roof blue-grey, distinct timber shingle lean-to for the work bay.
 tiles(c,[[1,29],[13,5],[51,5],[63,29]],B,winter);
 tiles(c,[[51,5],[59,12],[68,29],[63,29]],B,winter,true);
 r(c,B[1],13,4,38,1.5);r(c,B[4],13,4,38,.5);eave(c,1,29,67,B);
 // One small vent on roof, seated on the roof plane.
 poly(c,B[0],[[19,16],[27,16],[30,20],[19,20]]);
 planks(c,20,9,6,9,true);r(c,W[0],19,8,8,2);r(c,W[4],19,8,8,.5);
 if(winter)r(c,'#e3ebe0',19,7.5,8,.5);
 // Timber-framed enclosed wall with a single warm workshop window.
 for(const x of [4,36,60])timber(c,x,31,3,34);
 timber(c,4,31,59,2);timber(c,4,63,59,2);
 window(c,12,40,17,14);timber(c,10,38,21,2);timber(c,10,54,21,2);
 beam(c,[7,34],[11,38],1.5);beam(c,[34,34],[30,38],1.5);
 door(c);carpenterSign(c,45,33);
 // Lower lean-to: roof attached to the main wall, not a detached slab.
 tiles(c,[[62,29],[82,31],[95,43],[62,43]],A,winter);
 poly(c,A[1],[[62,29],[63,29.5],[63,43],[62,43]]);
 eave(c,61,43,34,A);
 timber(c,62,45,3,26);timber(c,90,45,3,26);
 timber(c,62,45,31,2);
 beam(c,[65,51],[70,47],1.5);beam(c,[87,47],[90,51],1.5);
 toolRack(c);workbench(c,winter);
 // Lumber stack and sawhorse in the sheltered front of the main room.
 cutLog(c,8,64,22);cutLog(c,8,59,22);cutLog(c,10,54,20);
 timber(c,6,69,26,2);
 timber(c,32,59,9,2);beam(c,[33,61],[31,69],1.5);beam(c,[38,61],[40,69],1.5);
 timber(c,32,65,8,1.5);
 if(winter){r(c,'#e1e9dd',8,59,5,.5);r(c,'#e1e9dd',6,69,26,.5);}
}
const cache=new Map();
export function drawShop(c,lot,season='spring',mode='detail'){
 if(mode==='volume')return false;
 const {w,h,top}=SHOP_SIZE,x=lot.x*TILE,y=lot.y*TILE;
 if(typeof document==='undefined'||!c.drawImage){paintShop({fillStyle:'',fillRect(a,b,ww,hh){c.fillStyle=this.fillStyle;c.fillRect(x+a,y+b,ww,hh);}},season);return true;}
 let img=cache.get(season);if(!img){img=document.createElement('canvas');img.width=w*RASTER;img.height=h*RASTER;const g=img.getContext('2d');g.scale(RASTER,RASTER);g.translate(0,-top);paintShop(g,season);cache.set(season,img);}c.drawImage(img,x,y+top,w,h);return true;
}
