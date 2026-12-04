// MAP-03.1 — Cora and Augusto's tavern and inn, original pixel art.
import {TILE} from '../map-01-5-1/model.mjs';
export const TAVERN_SIZE=Object.freeze({w:112,h:96,top:-16,base:80,door:60});
const r=(c,col,x,y,w=1,h=1)=>{if(w<=0||h<=0)return;c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);};
function hash(x,y,k=0){let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
function poly(c,col,pts){const lo=Math.floor(Math.min(...pts.map(p=>p[1]))),hi=Math.ceil(Math.max(...pts.map(p=>p[1])));for(let y=lo;y<hi;y++){const xs=[];for(let i=0;i<pts.length;i++){const [a,b]=pts[i],[d,e]=pts[(i+1)%pts.length];if((b<=y+.5&&e>y+.5)||(e<=y+.5&&b>y+.5))xs.push(a+(d-a)*(y+.5-b)/(e-b));}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){const l=Math.ceil(xs[i]),rr=Math.ceil(xs[i+1]);if(rr>l)r(c,col,l,y,rr-l);}}}
const wood=['#432e27','#624332','#80573c','#a8794d','#c49a65','#dbb781'];
const plaster=['#a98b66','#c3a276','#d7b98a','#e5cda4','#f0dbb4'];
const stone=['#5d574d','#777063','#9b9080','#b5a894','#cfc0a7'];
const roof=['#522e2e','#753c3b','#944b47','#ad5b51','#c16c5c','#d48b73'];
function timber(c,x,y,w,h){r(c,wood[0],x,y,w,h);if(w>2&&h>2){r(c,wood[2],x+1,y+1,w-2,h-2);r(c,wood[4],x+1,y+1,w-2);if(h>5)r(c,wood[3],x+1,y+2,1,h-3);}}
function beam(c,a,b,w=3){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));for(let i=0;i<=n;i++){const t=i/Math.max(1,n),x=Math.round(a[0]+(b[0]-a[0])*t),y=Math.round(a[1]+(b[1]-a[1])*t);r(c,wood[0],x,y,w,w);r(c,wood[3],x,y,w-1);}}
function wall(c,x,y,w,h,side=false){r(c,wood[0],x,y,w,h);r(c,side?plaster[1]:plaster[2],x+1,y+1,w-2,h-2);for(let j=2;j<h-2;j+=2)for(let i=2;i<w-2;i+=3)if(hash(x+i,y+j,3)>.78)r(c,side?plaster[0]:plaster[3],x+i,y+j,2);r(c,plaster[4],x+1,y+1,w-2);}
function masonry(c,x,y,w,h){r(c,stone[0],x,y,w,h);for(let j=1;j<h-1;j+=4){const offset=j%8===1?0:3;for(let i=1-offset;i<w-1;i+=6){const a=Math.max(1,i),b=Math.min(w-1,i+5);if(b<=a)continue;r(c,stone[1+Math.floor(hash(x+i,y+j,5)*3)],x+a,y+j,b-a,Math.min(3,h-j-1));r(c,stone[4],x+a,y+j,b-a);}}}
function roofFace(c,pts,dark=false,winter=false){
 const minX=Math.floor(Math.min(...pts.map(a=>a[0]))),maxX=Math.ceil(Math.max(...pts.map(a=>a[0]))),minY=Math.floor(Math.min(...pts.map(a=>a[1]))),maxY=Math.ceil(Math.max(...pts.map(a=>a[1])));
 function inside(x,y){let hit=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [a,b]=pts[i],[d,e]=pts[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)hit=!hit;}return hit;}
 for(let y=minY;y<maxY;y++)for(let x=minX;x<maxX;x++)if(inside(x+.5,y+.5)){
 const row=Math.floor((y-minY)/5),xx=(x-minX+(row%2)*4)%8,yy=(y-minY)%5,n=hash(Math.floor((x-minX+(row%2)*4)/8),row,17);
 let col=yy===4||xx===7?roof[1]:yy===0?roof[4]:roof[n>.75?4:n<.22?2:3];
 if(dark)col=yy===4||xx===7?roof[0]:yy===0?roof[3]:roof[n>.65?3:2];
 if(winter&&y-minY<3+Math.floor(hash(x,0,7)*4))col=yy===4?'#bfcad0':'#e6e9e1';r(c,col,x,y);
 }}
function trim(c,x,y,w){r(c,wood[0],x,y,w,3);r(c,roof[5],x,y,w);r(c,wood[3],x+1,y+1,w-2);}
function window(c,x,y,w=12,h=16,shutters=true){
 if(shutters){timber(c,x-3,y+2,3,h-3);timber(c,x+w,y+2,3,h-3);}
 r(c,wood[0],x,y,w,h);r(c,wood[3],x+1,y+1,w-2,h-2);r(c,'#593c2e',x+2,y+2,w-4,h-4);r(c,'#f0b75f',x+3,y+3,w-6,h-6);r(c,'#ffe2a2',x+3,y+3,w-6,2);r(c,'#ce8045',x+3,y+h-6,w-6,2);
 r(c,wood[1],x+Math.floor(w/2),y+2,1,h-4);r(c,wood[1],x+2,y+Math.floor(h/2),w-4);r(c,stone[0],x-1,y+h,w+2,2);r(c,plaster[3],x-1,y+h,w+2);
}
function chimney(c,x,y,winter){masonry(c,x,y,10,23);r(c,stone[0],x-2,y-2,14,4);r(c,stone[3],x-2,y-2,14);r(c,'#3a302b',x+1,y-1,8);if(winter)r(c,'#e7ede2',x-2,y-3,14);}
function door(c,x,b){r(c,wood[0],x-1,b-25,15,25);r(c,wood[3],x+1,b-23,11,23);r(c,wood[1],x+2,b-22,9,22);for(let i=0;i<3;i++)r(c,wood[3],x+3+i*3,b-20,1,19);r(c,wood[0],x+2,b-8,9,2);r(c,'#e8b45d',x+9,b-12,2,2);r(c,stone[0],x-2,b-1,17,2);r(c,stone[3],x-2,b-1,17);}
function awning(c,x,y,w,winter){poly(c,wood[0],[[x-2,y],[x+w+2,y],[x+w+5,y+12],[x-5,y+12]]);for(let j=0;j<10;j++){const ext=Math.floor(j/4);for(let i=-ext;i<w+ext;i++){const red=Math.floor((i+ext)/7)%2===0;const p=red?['#a04c40','#bf6552','#d68167']:['#cab38c','#e7d2ab','#f5e4c4'];r(c,p[j<2?2:j>7?0:1],x+i,y+j);}}for(let i=0;i<w;i+=7){const n=Math.min(7,w-i),red=Math.floor(i/7)%2===0;r(c,red?'#904137':'#bda37d',x+i,y+10,n,3);if(n>2)r(c,red?'#b96650':'#e0c79d',x+i+1,y+10,n-2,2);}if(winter)r(c,'#e0e6dc',x,y,w,2);}
function sign(c,x,y){timber(c,x-5,y-2,14,3);r(c,'#c2a16b',x+6,y+1,1,4);poly(c,wood[0],[[x-1,y+3],[x+12,y+3],[x+15,y+7],[x+15,y+19],[x+11,y+23],[x,y+23],[x-4,y+19],[x-4,y+7]]);poly(c,'#956d40',[[x,y+5],[x+11,y+5],[x+13,y+8],[x+13,y+18],[x+10,y+21],[x+1,y+21],[x-2,y+18],[x-2,y+8]]);r(c,'#f1d39a',x+1,y+10,8,9);r(c,'#d78c3c',x+2,y+12,6,6);r(c,'#f3e5bd',x+1,y+9,8,3);r(c,'#e8bb76',x+9,y+12,3,5);r(c,'#956d40',x+9,y+13,1,3);}
export function paintTavern(c,season='spring'){
 const winter=season==='winter';
 wall(c,23,24,83,54);wall(c,7,46,26,31,true);masonry(c,7,72,99,7);
 for(const x of [23,38,53,76,91,103])timber(c,x,28,3,48);
 timber(c,24,42,81,4);timber(c,24,69,81,3);beam(c,[26,30],[35,40]);beam(c,[92,30],[101,40]);
 window(c,31,29,13,12,false);window(c,83,29,13,12,false);window(c,40,55,12,13,true);window(c,80,55,12,13,true);door(c,54,77);
 roofFace(c,[[16,26],[28,-6],[96,-6],[109,26]],false,winter);roofFace(c,[[96,-6],[104,2],[111,26],[109,26]],true,winter);trim(c,16,26,95);r(c,roof[0],28,-7,69,2);r(c,roof[4],29,-8,67);chimney(c,83,-13,winter);
 poly(c,wood[0],[[45,39],[45,19],[64,2],[82,19],[82,39]]);poly(c,plaster[3],[[48,37],[48,20],[64,6],[79,20],[79,37]]);timber(c,62,11,4,26);beam(c,[49,21],[59,15]);beam(c,[68,15],[77,21]);window(c,56,21,16,14,false);
 roofFace(c,[[42,21],[63,-1],[66,2],[46,24]],false,winter);roofFace(c,[[63,-1],[85,21],[81,24],[63,4]],true,winter);beam(c,[42,21],[63,-1],3);beam(c,[64,-1],[83,20],3);timber(c,46,37,35,3);
 roofFace(c,[[1,49],[17,32],[34,36],[35,49]],false,winter);trim(c,1,49,34);r(c,'#45352c',8,53,23,18);r(c,'#8d6744',10,55,19,16);window(c,14,55,10,10,false);timber(c,5,50,4,24);timber(c,29,50,4,24);
 for(let i=0;i<3;i++){r(c,wood[0],8,65+i*3,20,2);r(c,wood[4],8,65+i*3,20);}r(c,wood[0],6,73,27,3);
 awning(c,34,44,63,winter);for(const x of [35,95]){r(c,wood[1],x,55,2,8);r(c,wood[4],x,55,1,7);}sign(c,95,25);
 for(const x of [49,72]){r(c,'#463b2e',x,58,3,6);r(c,'#f1c477',x+1,59,1,4);r(c,'#ce9452',x,57,3);}
 masonry(c,53,77,16,3);r(c,wood[0],11,69,15,4);r(c,wood[3],12,69,13,2);
 if(!winter)for(let i=0;i<6;i++){const x=12+i*2;r(c,'#41663a',x,67,2,2);r(c,i%2?'#d998af':'#e9d1a1',x,66,1,2);}else r(c,'#e3e9dd',12,68,13);
}
const cache=new Map();
export function drawTavern(c,lot,season='spring'){
 const {w,h,top}=TAVERN_SIZE,x=lot.x*TILE,y=lot.y*TILE;
 if(typeof document==='undefined'||!c.drawImage){const proxy={fillStyle:'',fillRect(a,b,ww,hh){c.fillStyle=this.fillStyle;c.fillRect(x+a,y+b,ww,hh);}};paintTavern(proxy,season);return true;}
 let img=cache.get(season);if(!img){img=document.createElement('canvas');img.width=w;img.height=h;const g=img.getContext('2d');g.translate(0,-top);paintTavern(g,season);cache.set(season,img);}c.drawImage(img,x,y+top);return true;
}
