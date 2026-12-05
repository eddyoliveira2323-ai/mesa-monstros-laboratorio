// VIS-05 — Rural inn and lodging. Preserve approved 16×10 lot and door axis.
import {TILE} from '../map-01-5-1/model.mjs';
import {drawTavern as prosperous} from '../map-03-2-3b/tavern.mjs';
export const TAVERN_SIZE=Object.freeze({w:128,h:88,top:-8,base:80,door:76});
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
// Arched oak double door: masonry jambs, a timber frame, individual vertical boards.
function door(c,x,b){
 const cx=x+7,top=b-23;
 const outer=[[x-1.5,b],[x-1.5,top+6],[x+.5,top+2.5],[cx-3,top],[cx+3,top],[x+13.5,top+2.5],[x+15.5,top+6],[x+15.5,b]];
 poly(c,S[0],outer);
 poly(c,S[2],[[x-.5,b],[x-.5,top+6],[x+1,top+3],[cx-2.5,top+1],[cx+2.5,top+1],[x+13,top+3],[x+14.5,top+6],[x+14.5,b]]);
 for(let y=top+7;y<b;y+=4){r(c,S[4],x-.5,y,1.5,.5);r(c,S[1],x+13,y,1.5,.5);}
 const inner=[[x+1,b],[x+1,top+7],[x+2.5,top+4],[cx-2,top+2],[cx+2,top+2],[x+11.5,top+4],[x+13,top+7],[x+13,b]];
 poly(c,W[0],inner);
 const face=[[x+2,b-1],[x+2,top+7],[x+3.5,top+4.5],[cx-1.5,top+3],[cx+1.5,top+3],[x+10.5,top+4.5],[x+12,top+7],[x+12,b-1]];
 poly(c,W[2],face);
 for(let i=0;i<5;i++){const xx=x+2+i*2;for(let yy=top+3;yy<b-1;yy+=.5){if(!inside(xx+.25,yy+.25,face))continue;const n=hash(i,Math.floor(yy/2),43);r(c,i===0||i===4?W[1]:i%2===0?W[3]:W[2],xx,yy,.5,.5);if(n>.78&&inside(xx+1.25,yy+.25,face))r(c,W[4],xx+1,yy,.5,.5);}}
 r(c,W[0],cx-.5,top+3,1,b-top-4);
 // Two bands, rivets and a pair of ring pulls; metal distinct from wood grain.
 for(const yy of [b-14,b-6])for(const dx of [2,8]){r(c,'#493d31',x+dx,yy,4,1.5);r(c,'#85715a',x+dx+.5,yy,3,.5);r(c,'#baa17b',x+dx+1,yy+.5,.5,.5);}
 for(const dx of [-1.5,1.5]){const xx=cx+dx;r(c,'#493629',xx-.5,b-11,1.5,2);r(c,'#e2b96e',xx-.5,b-10.5,1.5,1);r(c,W[1],xx,b-10,.5,.5);}
 masonry(c,x-1,b,16,2);
}
// Continuous half-timbered gable: perimeter braces, collar beam, posts and window lintel.
function grainBeam(c,a,b,w=2.5){
 const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2);
 for(let i=0;i<=n;i++){const t=i/n,xx=Math.round((a[0]+(b[0]-a[0])*t)*2)/2,yy=Math.round((a[1]+(b[1]-a[1])*t)*2)/2;r(c,W[0],xx,yy,w,w);r(c,W[2],xx+.5,yy+.5,w-1,w-1);r(c,W[4],xx+.5,yy+.5,.5,w-1);}
}
function oakPost(c,x,y,w,h){timber(c,x,y,w,h);for(let j=2;j<h-1;j+=.5){const n=hash(x,Math.floor(j/2),54);if(n>.32)r(c,W[1],x+w-1,y+j,.5,.5);if(n>.7&&w>=2.5)r(c,W[3],x+1,y+j,.5,.5);}}
function gable(c,season){
 poly(c,W[0],[[58,42],[58,24],[76,7],[94,24],[94,42]]);
 poly(c,P[3],[[60,40],[60,24],[76,10],[92,24],[92,40]]);
 // Plaster panels with subtle shade at the corners, not stripes across the wall.
 for(let y=25;y<40;y+=1.5)for(let x=61;x<92;x+=2)if(hash(x,y,61)>.86)r(c,P[2],x,y,1,.5);
 grainBeam(c,[59,24],[75,9],2.5);grainBeam(c,[76,9],[91,24],2.5);
 oakPost(c,59,24,3,17);oakPost(c,91,24,2.5,17);
 // King post actually meets the collar beam; diagonals meet the frame.
 oakPost(c,74.5,12,3,12.5);timber(c,61,23,30,2.5);
 grainBeam(c,[62,26],[66,30],2);grainBeam(c,[88,26],[84,30],2);
 oakPost(c,65,25,2.5,16);oakPost(c,84.5,25,2.5,16);
 timber(c,65,25,22,2);timber(c,65,38.5,22,2.5);
 // Window inset in the structural frame, with a narrow projecting sill.
 window(c,69,27,14,11);r(c,W[4],68,38,16,.5);flowerbox(c,68.5,39,15,season);
 timber(c,59,41,34,2);
}
function awning(c,x,y,w,season){poly(c,W[0],[[x-1,y],[x+w+1,y],[x+w+3,y+11],[x-3,y+11]]);
 for(let j=0;j<9;j+=.5){let ext=Math.floor(j/3)*.5;for(let i=-ext;i<w+ext;i+=.5){const red=Math.floor((i+ext)/5)%2===0,p=red?['#9b433a','#c35c4e','#da826c']:['#bda37c','#e9d4ac','#fff0ce'];r(c,p[j<1.5?2:j>7?0:1],x+i,y+j,.5,.5);}}
 for(let i=0;i<w;i+=5){let n=Math.min(5,w-i),red=Math.floor(i/5)%2===0;r(c,red?'#a14a3e':'#c3a77d',x+i,y+9,n,2.5);r(c,red?'#d16f58':'#ead7b0',x+i+.5,y+9,n-1,1.5);}
 if(season==='winter')r(c,'#e2eae0',x,y,w,1);}
function sign(c,x,y){timber(c,x-3,y-3,14,2.5);r(c,W[0],x+1,y-.5,1,3);r(c,W[0],x+9,y-.5,1,3);
 poly(c,W[0],[[x,y+2],[x+11,y+2],[x+14,y+5],[x+14,y+15],[x+11,y+18],[x,y+18],[x-3,y+15],[x-3,y+5]]);
 poly(c,W[4],[[x+.5,y+3],[x+10.5,y+3],[x+13,y+5.5],[x+13,y+14.5],[x+10.5,y+17],[x+.5,y+17],[x-2,y+14.5],[x-2,y+5.5]]);
 poly(c,W[1],[[x+1,y+4],[x+10,y+4],[x+12,y+6],[x+12,y+14],[x+10,y+16],[x+1,y+16],[x-1,y+14],[x-1,y+6]]);
 r(c,'#f4d6a2',x+2,y+7,6,7);r(c,'#d98a36',x+2.5,y+9,5,4.5);r(c,'#fff0d0',x+1.5,y+6.5,7,2);r(c,'#efcf9c',x+8,y+8.5,2.5,4);r(c,W[1],x+8.5,y+9.5,1,2);}
// Individually authored extra-wide volume, not a scaled copy.
function shutter(c,x,y,h){timber(c,x,y,3.5,h);for(let j=1;j<h-1;j+=2)r(c,W[1],x+.5,y+j,2.5,.5);r(c,W[4],x+.5,y+.5,.5,h-1);}
function braces(c,x,y,w,h){beam(c,[x,y],[x+w,y+h],1.5);beam(c,[x+w,y],[x,y+h],1.5);}
function bench(c,x,y,w){timber(c,x+1,y-4,2,4);timber(c,x+w-3,y-4,2,4);timber(c,x,y-6,w,2);r(c,W[4],x+.5,y-6,w-1,.5);}
function pot(c,x,y,season,seed){r(c,'#68452f',x,y-4,5,4);r(c,'#b77e4b',x+.5,y-3.5,4,3);r(c,'#d5a16b',x,y-4.5,5,1);const greens=season==='winter'?['#73877a','#d8e3d7']:season==='autumn'?['#747c3c','#b1a45d']:['#3d6135','#84a64c'];for(let j=0;j<4;j++){const dx=1+Math.floor(hash(seed,j,4)*3),dy=5+Math.floor(hash(seed,j,5)*3);r(c,greens[0],x+dx-.5,y-dy,2,2);r(c,greens[1],x+dx,y-dy,.75,1);if(season!=='winter'&&j%2===0)r(c,seed%2?'#e0a3af':'#f4dbad',x+dx,y-dy-.5,1,1);}}

const clay=['#56352c','#79483a','#985945','#ad6951','#c07e60','#d79778'];
const boards=['#58402c','#765237','#976c43','#b18a58','#c5a16b','#e0bf87'];
function rubble(c,x,y,w,h){
 r(c,S[0],x,y,w,h);
 for(let j=0;j<h;j+=3.5){let i=0,k=0;while(i<w){const ww=Math.min(w-i,3+Math.floor(hash(k,j,74)*5)),hh=Math.min(3,h-j);if(ww>1&&hh>0){r(c,S[1+Math.floor(hash(k,j,75)*3)],x+i+.5,y+j,ww-.5,hh);if(hh>1)r(c,S[4],x+i+1,y+j,Math.max(.5,ww-1.5),.5);}i+=ww;k++;}}
}
function cottageWindow(c,x,y,w=12,h=12){
 r(c,P[0],x-4,y-2,w+8,h+5);
 window(c,x,y,w,h);shutter(c,x-4,y,h);shutter(c,x+w+.5,y,h);
 timber(c,x-1,y-2,w+2,2);timber(c,x-1,y+h,w+2,1.5);
}
function cloth(c,x,y,w,season){
 poly(c,W[0],[[x-1,y],[x+w+1,y],[x+w+2,y+8],[x-2,y+8]]);
 for(let j=0;j<7;j+=.5){const ext=Math.floor(j/3)*.5;for(let i=-ext;i<w+ext;i+=.5){const stripe=Math.floor((i+ext)/7)%2===0,p=stripe?['#925e45','#b27858','#ca9870']:['#a98e65','#d0b990','#e3cfaa'];r(c,p[j<1?2:j>5?0:1],x+i,y+j,.5,.5);}}
 for(let i=0;i<w;i+=7){const n=Math.min(w-i,7);r(c,Math.floor(i/7)%2===0?'#a46a4d':'#bda680',x+i,y+7,n,1.5);}
 if(season==='winter')r(c,'#e3ebe1',x,y,w,.5);
}
function mugSign(c,x,y){
 timber(c,x-1,y-3,13,2);r(c,W[0],x+1,y-1,.5,3);r(c,W[0],x+9,y-1,.5,3);
 timber(c,x,y+1,11,12);r(c,W[1],x+1,y+2,9,10);
 r(c,'#dbc295',x+2,y+4,5,6);r(c,'#b78043',x+2.5,y+5.5,4,4);r(c,'#f0ddba',x+1.5,y+3.5,6,1.5);
 r(c,'#d8b98a',x+7,y+5.5,2,3);r(c,W[1],x+7,y+6.5,1,1);
}
export function paintTavern(c,season='spring'){
 const winter=season==='winter';
 // One broad, supported two-storey body, with a lower service annex to the west.
 // The wing is complete all the way down to its foundation; no transparent gaps.
 wall(c,29,26,96,50);wall(c,3,45,36,31,true);rubble(c,3,75,122,5);
 r(c,P[1],29.5,29,95,4);
 // Main roof has one long ridge and a shaded hip; no discontinuous raised slabs.
 tiles(c,[[25,29],[39,3],[103,3],[116,29]],clay,winter);
 tiles(c,[[103,3],[114,10],[127,29],[116,29]],clay,winter,true);
 poly(c,clay[0],[[103,3],[104,3.5],[117,29],[116,29]]);
 r(c,clay[1],39,2,64,1.5);r(c,clay[4],39,2,64,.5);
 eave(c,25,29,102,clay);
 // Modest stone chimney seated in roof; no finials.
 poly(c,clay[0],[[96,12],[105,12],[108,16],[96,16]]);
 rubble(c,97,-4,8,19);r(c,S[0],96,-6,10,2);r(c,S[3],96,-6,10,.5);
 if(winter)r(c,'#e3ebe1',96,-6.5,10,.5);
 // Timber framing follows the walls and joins the beams. Three upstairs guest rooms.
 for(const x of [29,48,65,87,107,122])timber(c,x,32,3,43);
 timber(c,29,32,96,2);timber(c,29,46,96,2.5);timber(c,29,72,96,3);
 cottageWindow(c,35,35,9,9);cottageWindow(c,71,35,10,9);cottageWindow(c,111,35,9,9);
 // Small central front gable, giving the inn an identifiable silhouette without a grand facade.
 poly(c,W[0],[[60,34],[76,19],[92,34],[92,47],[60,47]]);
 poly(c,P[2],[[62,34],[76,22],[90,34],[90,45],[62,45]]);
 timber(c,74.5,24,3,10);timber(c,62,33,28,2);
 window(c,70,35,12,9);timber(c,68,44,16,2);
 tiles(c,[[58,34],[76,17],[79,20],[62,37]],clay,winter);
 tiles(c,[[76,17],[94,34],[90,37],[76,21]],clay,winter,true);
 beam(c,[59,34],[75,19],2);beam(c,[76,19],[92,34],2);timber(c,60,45,32,2);
 // West annex: plain wood roof sloping from the main wall to the front.
 tiles(c,[[0,48],[12,35],[35,35],[40,48]],boards,winter);
 tiles(c,[[35,35],[40,38],[43,48],[40,48]],boards,winter,true);
 eave(c,0,48,43,boards);
 r(c,W[1],4,51,34,23);r(c,W[2],5,52,32,21);
 for(let y=65;y<73;y+=2){r(c,W[1],5,y,32,.5);r(c,W[4],5,y+.5,32,.5);}
 window(c,9,54,12,12);
 for(const x of [3,36])timber(c,x,49,3,26);
 beam(c,[6,55],[10,51],1.5);timber(c,6,51,30,2);
 bench(c,8,74,15);barrel(c,28,67);
 // Small faded fabric canopy over the public entrance rather than full storefront.
 window(c,49,58,11,12);window(c,92,58,12,12);
 shutter(c,45,59,11);shutter(c,105,59,11);
 door(c,69,77);
 cloth(c,61,48,30,season);
 timber(c,60,55,2,20);timber(c,90,55,2,20);
 lamp(c,64,58);
 mugSign(c,112,49);crate(c,115,73);flowerbox(c,94,72,12,season);
 r(c,S[4],68,79,16,.5);
}
const cache=new Map();
export function drawTavern(c,lot,season='spring',mode='detail'){
 if(mode==='volume')return false;
 if(mode!=='detail')return prosperous(c,lot,season,mode==='prosperous'?'detail':mode);
 const {w,h,top}=TAVERN_SIZE,x=lot.x*TILE,y=lot.y*TILE;
 if(typeof document==='undefined'||!c.drawImage){paintTavern({fillStyle:'',fillRect(a,b,ww,hh){c.fillStyle=this.fillStyle;c.fillRect(x+a,y+b,ww,hh);}},season);return true;}
 let img=cache.get(season);if(!img){img=document.createElement('canvas');img.width=w*RASTER;img.height=h*RASTER;const g=img.getContext('2d');g.scale(RASTER,RASTER);g.translate(0,-top);paintTavern(g,season);cache.set(season,img);}c.drawImage(img,x,y+top,w,h);return true;
}
