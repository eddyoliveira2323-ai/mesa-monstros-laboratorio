// VIS-06 — Nilo's rural general store; preserve the 13×9 lot and center entrance.
import {TILE} from '../map-01-5-1/model.mjs';
import {drawMarket as prosperous} from '../map-03-2-3b/market.mjs';
export const MARKET_SIZE=Object.freeze({w:104,h:72,top:0,base:72,door:52});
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
 for(let i=2;i<w-1;i+=4){r(c,W[1],x+i,y+5.5,.5,3);r(c,W[4],x+i+.5,y+5.5,.5,2);}
 r(c,W[0],x+.5,y+8,w-1,.5);
 if(w>=10){r(c,'#d6b780',x+w/2-1.5,y+6,3,1.5);r(c,'#755c3c',x+w/2-.5,y+6.5,1,.5);}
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
 // Recessed, double-leaf oak door; 52 is the unchanged local entrance axis.
 const top=b-21,cx=x+6;
 r(c,W[0],x-1.5,top-1.5,15,22.5);r(c,S[2],x-1,top-1,14,22);
 r(c,S[4],x-1,top-1,14,.5);
 for(let j=3;j<21;j+=4){r(c,S[0],x-1,top+j,1.5,.5);r(c,S[0],x+11.5,top+j,1.5,.5);}
 r(c,W[0],x+.5,top+.5,11,20.5);r(c,W[2],x+1.5,top+1.5,9,19);
 for(let k=0;k<2;k++){
  const a=x+1.5+k*4.75;
  r(c,W[1],a,top+1.5,4.25,18.5);r(c,W[3],a+.5,top+2,3.25,17.5);
  for(let i=0;i<2;i++){let xx=a+.5+i*1.5;r(c,W[2],xx,top+2,.5,17.5);for(let j=2;j<17;j+=.5)if(hash(k*7+i,Math.floor(j*2),27)>.7)r(c,W[4],xx+.5,top+j,.5,.5);}
  // Small glazed upper panel differentiates the shop from the inn.
  r(c,W[0],a+.5,top+2.5,3.25,5.5);r(c,'#a86d38',a+1,top+3,2.25,4.5);
  r(c,'#efbf70',a+1,top+3,2.25,1.5);r(c,'#f9df9e',a+1,top+3,.5,2);
  r(c,W[0],a+2,top+3,.5,4.5);r(c,W[1],a+1,top+5,2.25,.5);
  for(const yy of [top+9,b-5]){r(c,'#4c4136',a+.25,yy,3.75,1.25);r(c,'#a18b6c',a+.75,yy,2.75,.5);}
 }
 r(c,W[0],cx-.25,top+1.5,.5,19.5);
 for(const dx of [-1.25,1.25]){r(c,'#4c3829',cx+dx-.5,b-10,1.5,2);r(c,'#e0b876',cx+dx-.5,b-9.5,1.5,.75);}
 masonry(c,x-1.5,b,15,2);r(c,S[4],x-1,b,14,.5);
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

const moss=['#344537','#465d43','#58734e','#69855a','#839b6b','#a1b48b'];
function rubble(c,x,y,w,h){
 r(c,S[0],x,y,w,h);
 for(let j=0;j<h;j+=3.5){let i=0,k=0;while(i<w){const ww=Math.min(w-i,3+Math.floor(hash(k,j,74)*5)),hh=Math.min(3,h-j);if(ww>1&&hh>0){r(c,S[1+Math.floor(hash(k,j,75)*3)],x+i+.5,y+j,ww-.5,hh);if(hh>1)r(c,S[4],x+i+1,y+j,Math.max(.5,ww-1.5),.5);}i+=ww;k++;}}
}
function shutter(c,x,y,h){
 timber(c,x,y,4,h);for(let j=2;j<h-1;j+=3)r(c,W[1],x+.5,y+j,3,.5);
 r(c,'#554c3c',x+3,y+2,.5,2);r(c,'#554c3c',x+3,y+h-4,.5,2);
}
function linen(c,x,y,w,season){
 poly(c,W[0],[[x-1,y],[x+w+1,y],[x+w+3,y+9],[x-3,y+9]]);
 for(let j=0;j<8;j+=.5){const ext=Math.floor(j/3)*.5;for(let i=-ext;i<w+ext;i+=.5){const stripe=Math.floor((i+ext)/7)%2===0,p=stripe?['#98634d','#b68162','#cb9c7b']:['#a99570','#d2bc94','#e6d3ae'];r(c,p[j<1?2:j>6?0:1],x+i,y+j,.5,.5);}}
 for(let i=0;i<w;i+=7)r(c,Math.floor(i/7)%2===0?'#9b684d':'#b9a680',x+i,y+8,Math.min(7,w-i),1);
 if(season==='winter')r(c,'#e1e9dd',x,y,w,.5);
}
function scalePlaque(c,x,y){
 // A small painted balance, hanging from a timber lintel.
 timber(c,x-1,y-3,14,2);r(c,W[0],x+2,y-1,.5,2);r(c,W[0],x+9,y-1,.5,2);
 timber(c,x,y+1,12,11);r(c,W[1],x+1,y+2,10,9);
 const ink='#e4cc96';r(c,ink,x+5.5,y+3,1,7);r(c,ink,x+2,y+4,8,1);
 for(const d of [3,9]){r(c,ink,x+d,y+5,.5,2);poly(c,ink,[[x+d-1.5,y+7],[x+d+1.5,y+7],[x+d+.5,y+9],[x+d-.5,y+9]]);}
 r(c,ink,x+4,y+10,4,.5);
}
function produceCounter(c,x,y,season){
 // One modest counter, two shallow trays and a few individually drawn goods.
 timber(c,x,y,30,10);r(c,W[1],x+1,y+1,28,4);r(c,W[0],x+14.5,y+1,1,4);
 const goods=[[2,1,'#b76a43','#e1a66b'],[6,2,'#b76a43','#e1a66b'],[10,1,'#a65b43','#e7a37a'],[17,1,'#55773d','#a0bd67'],[21,2,'#55773d','#a0bd67'],[25,1,'#6b8b45','#bbcc79']];
 for(const [dx,dy,a,b] of goods){r(c,a,x+dx,y+dy,2.5,2);r(c,b,x+dx+.5,y+dy,.75,1);}
 r(c,W[0],x,y+5,30,1);r(c,W[4],x+.5,y+5,29,.5);
 for(const dx of [1,14,27])timber(c,x+dx,y+6,2,4);
 if(season==='winter')r(c,'#e2e9df',x,y,30,.5);
}
export function paintMarket(c,season='spring'){
 const winter=season==='winter';
 // Continuous low single-storey shop with shaded service end.
 wall(c,5,27,94,39);wall(c,84,30,15,36,true);rubble(c,5,65,94,7);
 r(c,P[1],5.5,30,93,4);
 // Broad roof, joined hip, no isolated slabs or tall pointed peak.
 tiles(c,[[2,30],[17,6],[76,6],[88,30]],moss,winter);
 tiles(c,[[76,6],[92,14],[102,30],[88,30]],moss,winter,true);
 poly(c,moss[0],[[76,6],[77,6.5],[89.5,30],[88,30]]);
 r(c,moss[1],17,5,59,1.5);r(c,moss[4],17,5,59,.5);
 eave(c,2,30,100,moss);
 // Timber frame with connected posts and lintels, no loose diagonal boards.
 for(const x of [5,38,63,96])frame(c,x,32,3,34);
 timber(c,5,32,94,2);timber(c,5,64,94,2);
 // Shop window and shelves under the small awning, with room around the door.
 r(c,W[0],10,42,27,19);r(c,'#765336',11,43,25,17);
 timber(c,11,52,25,2);
 for(const [x,y] of [[13,46],[23,46],[30,46]]){r(c,'#b99a66',x,y,3,5);r(c,'#e1c694',x,y,3,1);r(c,'#785a3d',x+.5,y+3,2,.5);}
 // Door recessed in a framed entry, central axis unchanged.
 r(c,P[0],41,36,22,30);timber(c,40,35,24,3);
 door(c,46,70);
 // Small projecting entrance cap, lower than the ridge, distinct from the stall awning.
 tiles(c,[[40,36],[46,28],[58,28],[64,36]],moss,winter);
 eave(c,39,36,26,moss);
 timber(c,40,38,2,28);timber(c,62,38,2,28);
 // Counter is sheltered by faded linen; two posts meet beam and ground.
 linen(c,8,38,29,season);
 timber(c,7,47,2,19);timber(c,37,47,2,19);
 produceCounter(c,8,57,season);
 // Right bay: window, hand-painted balance and a couple of working supplies.
 window(c,72,44,14,14);shutter(c,67,44,14);shutter(c,87,44,14);
 timber(c,71,42,16,2);timber(c,70,58,18,2);
 scalePlaque(c,73,32);
 jar(c,91,69);crate(c,83,64);
 // Shallow stone threshold, no staircase or auxiliary umbrella.
 rubble(c,43,70,18,2);r(c,S[4],44,70,16,.5);
}
const cache=new Map();
export function drawMarket(c,lot,season='spring',mode='detail'){
 if(mode==='volume')return false;
 if(mode!=='detail')return prosperous(c,lot,season,mode==='prosperous'?'detail':mode);
 const {w,h,top}=MARKET_SIZE,x=lot.x*TILE,y=lot.y*TILE;
 if(typeof document==='undefined'||!c.drawImage){paintMarket({fillStyle:'',fillRect(a,b,ww,hh){c.fillStyle=this.fillStyle;c.fillRect(x+a,y+b,ww,hh);}},season);return true;}
 let img=cache.get(season);if(!img){img=document.createElement('canvas');img.width=w*RASTER;img.height=h*RASTER;const g=img.getContext('2d');g.scale(RASTER,RASTER);paintMarket(g,season);cache.set(season,img);}c.drawImage(img,x,y+top,w,h);return true;
}
