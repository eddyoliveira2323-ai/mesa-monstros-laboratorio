// MAP-03.2 — Nilo's market. Authored green-roofed timber shop and produce stalls.
import {TILE} from '../map-01-5-1/model.mjs';
export const MARKET_SIZE=Object.freeze({w:104,h:88,top:-16,base:72,door:52});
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

function awning(c,x,y,w,season){poly(c,W[0],[[x-1,y],[x+w+1,y],[x+w+3,y+11],[x-3,y+11]]);
 for(let j=0;j<9;j+=.5){let ext=Math.floor(j/3)*.5;for(let i=-ext;i<w+ext;i+=.5){const red=Math.floor((i+ext)/5)%2===0,p=red?['#9b433a','#c35c4e','#da826c']:['#bda37c','#e9d4ac','#fff0ce'];r(c,p[j<1.5?2:j>7?0:1],x+i,y+j,.5,.5);}}
 for(let i=0;i<w;i+=5){let n=Math.min(5,w-i),red=Math.floor(i/5)%2===0;r(c,red?'#a14a3e':'#c3a77d',x+i,y+9,n,2.5);r(c,red?'#d16f58':'#ead7b0',x+i+.5,y+9,n-1,1.5);}
 if(season==='winter')r(c,'#e2eae0',x,y,w,1);}

const G=['#304435','#405b40','#527048','#658454','#82a065','#a2b583'];
function frame(c,x,y,w,h){timber(c,x,y,w,h);for(let j=2;j<h-1;j+=2)if(hash(x,j,19)>.45)r(c,W[1],x+w-1,y+j,.5,1);}
function stall(c,x,y,w,kind,season){
 const colors=[['#713e2b','#c66b3d','#e9ab55'],['#405c2e','#648e3e','#aec76b'],['#853c3b','#c85b4b','#ed9a6a'],['#93632f','#d9ad53','#f0d78b']];
 timber(c,x,y,w,9);r(c,W[1],x+.5,y+.5,w-1,4);
 for(let i=0;i<Math.floor((w-1)/3);i++)for(let j=0;j<2;j++){
  const xx=x+1+i*3+(j%2)*.5,yy=y+.5+j*2,p=colors[(kind+i%2)%4];
  r(c,p[0],xx,yy,2.5,2);r(c,p[1],xx+.5,yy,1.5,1.5);r(c,p[2],xx+.5,yy,.75,.5);
  if(kind===1)r(c,'#bdc779',xx+1,yy-.5,.5,1);
 }
 r(c,W[0],x,y+4,w,1);r(c,W[4],x+.5,y+4,w-1,.5);
 for(let i=2;i<w-1;i+=4)r(c,W[1],x+i,y+6,.5,2.5);
}
function jar(c,x,y){poly(c,'#6e5037',[[x+1,y-9],[x+5,y-9],[x+5,y-7],[x+6,y-5],[x+5,y],[x+1,y],[x,y-5],[x+1,y-7]]);poly(c,'#c7a575',[[x+1.5,y-8],[x+4.5,y-8],[x+5,y-5],[x+4.5,y-.5],[x+1.5,y-.5],[x+.5,y-5]]);r(c,'#eed4a4',x+1,y-8.5,4,.5);r(c,'#805c41',x+1.5,y-3,3.5,.5);}
function crate(c,x,y){timber(c,x,y,7,6);beam(c,[x+.5,y+.5],[x+5,y+4],1);beam(c,[x+5,y+.5],[x+.5,y+4],1);}
function sign(c,x,y){
 timber(c,x-2,y-3,14,2);r(c,W[0],x+1,y-1,1,3);r(c,W[0],x+9,y-1,1,3);
 poly(c,W[0],[[x,y+1],[x+11,y+1],[x+13,y+4],[x+13,y+15],[x+11,y+17],[x,y+17],[x-2,y+15],[x-2,y+4]]);
 r(c,W[4],x,y+3,11,12);r(c,'#513a29',x+.5,y+3.5,10,11);
 const gold='#f3dfae';r(c,gold,x+5,y+5,1,8);r(c,gold,x+1.5,y+6.5,8,1);r(c,gold,x+3,y+13,5,1);
 for(const dx of [2,8]){r(c,gold,x+dx,y+7.5,.5,3);poly(c,gold,[[x+dx-1.5,y+10],[x+dx+2,y+10],[x+dx+.5,y+12],[x+dx-.5,y+12]]);}
}
function door(c,x,b){
 r(c,W[0],x,b-22,12,22);r(c,W[3],x+.5,b-21.5,11,21);r(c,W[1],x+1.5,b-20.5,9,20);
 for(let j=0;j<4;j++){r(c,W[2],x+2+j*2,b-20,1.5,19);r(c,W[4],x+2+j*2,b-20,.5,19);}
 r(c,'#533d2c',x+1.5,b-7,9,1.5);r(c,'#e4ba73',x+8,b-11,1,1.5);
 masonry(c,x-1,b,14,2);
}
function canopy(c,season){
 // Separate small side stall. Ochre/red umbrella, its pole behind the baskets.
 frame(c,88,42,2,25);
 const pts=[[79,45],[87,37],[91,37],[101,45]];
 poly(c,W[0],pts);
 poly(c,'#b75a49',[[80,44],[87,38],[89,38],[88,44]]);
 poly(c,'#f1d5a7',[[88,44],[89,38],[91,38],[94,44]]);
 poly(c,'#b75a49',[[94,44],[91,38],[100,44]]);
 r(c,W[0],79,45,22,1);r(c,'#d29865',80,44.5,20,.5);
 if(season==='winter')r(c,'#e6ece3',87,37,4,1);
 stall(c,82,60,17,2,season);
}
export function paintMarket(c,season='spring'){
 const winter=season==='winter';
 // Broad timber shop and low right wing, with a projecting green roof.
 wall(c,7,23,78,45);wall(c,78,30,16,38,true);masonry(c,6,66,88,5);
 for(const x of [7,22,34,45,60,75,91])frame(c,x,28,2.5,38);
 timber(c,7,40,86,2.5);timber(c,7,64,86,2.5);
 // Upper facade windows with connected half-timber framing.
 window(c,17,29,10,9);window(c,67,29,10,9);
 beam(c,[9,28],[14,36],1.5);beam(c,[76,28],[82,36],1.5);
 tiles(c,[[72,26],[77,6],[88,6],[97,29],[78,29]],G,winter,true);eave(c,76,29,21,G);
 tiles(c,[[2,24],[17,-8],[64,-8],[86,24]],G,winter);eave(c,2,24,84,G);
 r(c,G[0],17,-9,47,1.5);r(c,G[4],17,-9,47,.5);
 poly(c,W[0],[[30,39],[30,22],[49,3],[68,22],[68,39]]);
 poly(c,P[3],[[32,37],[32,22],[49,6],[66,22],[66,37]]);
 beam(c,[32,22],[48,5],2);beam(c,[49,5],[65,22],2);frame(c,48,9,2,11);
 timber(c,33,21,32,2);frame(c,34,23,2.5,14);frame(c,62,23,2.5,14);
 window(c,41,23,16,13);
 tiles(c,[[27,22],[49,0],[52,3],[31,25]],G,winter);tiles(c,[[49,0],[71,22],[67,25],[49,4]],G,winter,true);
 beam(c,[27,22],[48,0],2);beam(c,[49,0],[69,22],2);timber(c,31,37,36,2);
 // Recessed shopfront with distinct open display bays and a centered accessible door.
 r(c,W[0],10,48,34,17);r(c,'#785338',11,49,32,16);
 r(c,W[0],60,48,23,17);r(c,'#785338',61,49,21,16);
 for(const x of [14,25,35,64,75]){r(c,'#d4ae71',x,50,5,7);r(c,'#b77a41',x,54,5,3);r(c,W[0],x,53,5,.5);}
 door(c,46,69);
 awning(c,9,39,70,season);for(const x of [9,42,60,78])frame(c,x,50,1.5,16);
 stall(c,11,60,15,0,season);stall(c,27,60,15,1,season);stall(c,62,60,16,2,season);
 sign(c,84,28);canopy(c,season);
 jar(c,1,71);jar(c,7,71);crate(c,97,65);
 // Low basket by the wall, no extra solid object outside the footprint.
 stall(c,92,62,5,3,season);
}
const cache=new Map();
export function drawMarket(c,lot,season='spring'){
 const {w,h,top}=MARKET_SIZE,x=lot.x*TILE,y=lot.y*TILE;
 if(typeof document==='undefined'||!c.drawImage){paintMarket({fillStyle:'',fillRect(a,b,ww,hh){c.fillStyle=this.fillStyle;c.fillRect(x+a,y+b,ww,hh);}},season);return true;}
 let img=cache.get(season);if(!img){img=document.createElement('canvas');img.width=w*RASTER;img.height=h*RASTER;const g=img.getContext('2d');g.scale(RASTER,RASTER);g.translate(0,-top);paintMarket(g,season);cache.set(season,img);}c.drawImage(img,x,y+top,w,h);return true;
}
