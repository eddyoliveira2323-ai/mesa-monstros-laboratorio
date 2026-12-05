// VIS-09.1 — Toren's smithy: articulated stonework, deep open forge and connected flue.
import {TILE} from '../map-01-5-1/model.mjs';
import {drawSmithy as previous} from '../vis-09/smithy.mjs';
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

const ROCK=['#4c463d','#6a6355','#81796a','#978d79','#b0a28a','#c3b69b'];
const ROOF=['#27363b','#3b4c51','#4a5d63','#5c7075','#74858a','#9aa9a7'];
const HOT=['#302b28','#63352a','#a94a29','#d77735','#f5af52','#ffe19b'];
// Each stone receives a varied shape, face and tiny chipped highlight.
function stones(c,x,y,w,h,shade=0){
 r(c,ROCK[0],x,y,w,h);
 for(let j=.5,row=0;j<h-.5;j+=4.5,row++){
  let i=row%2===0?.5:-2.5,k=0;
  while(i<w-.5){
   const ww=4+Math.floor(hash(k,row,82)*5),l=Math.max(.5,i),rr=Math.min(w-.5,i+ww-.5),hh=Math.min(4,h-j-.5);
   if(rr>l&&hh>0){
    const n=hash(k,row,83),t=Math.max(1,(n<.15?2:n>.78?4:3)-shade);
    r(c,ROCK[t],x+l,y+j,rr-l,hh);
    if(rr-l>2&&hh>1){r(c,ROCK[Math.min(5,t+1)],x+l+.5,y+j,rr-l-1,.5);r(c,ROCK[Math.max(0,t-1)],x+l,y+j+hh-.5,rr-l,.5);}
    if(n>.55&&rr-l>3&&hh>2)r(c,ROCK[Math.min(5,t+1)],x+l+1,y+j+1,1,.5);
    if(n<.25&&rr-l>2&&hh>2)r(c,ROCK[Math.max(0,t-1)],x+rr-1,y+j+1,.5,1.5);
   }i+=ww;k++;
  }
 }
}
function shingles(c,pts,p,winter=false,dark=false){
 const minX=Math.min(...pts.map(a=>a[0])),maxX=Math.max(...pts.map(a=>a[0])),minY=Math.min(...pts.map(a=>a[1])),maxY=Math.max(...pts.map(a=>a[1]));
 for(let y=minY;y<maxY;y+=.5)for(let x=minX;x<maxX;x+=.5)if(inside(x+.25,y+.25,pts)){
  const row=Math.floor((y-minY)/3.5),v=(y-minY)%3.5,shift=row%2*2.5,u=(x-minX+shift)%5,ix=Math.floor((x-minX+shift)/5),n=hash(ix,row,91);
  let t=n<.19?2:n>.79?4:3;if(v===3)t=1;else if(u===4.5)t=1;else if(v===0)t=Math.min(5,t+1);else if(hash(x*2,y*2,92)>.95)t=Math.min(5,t+1);
  if(dark)t=Math.max(0,t-1);
  let col=p[t];if(winter&&y-minY<2+Math.floor(hash(ix,0,93)*6))col=v===3?'#c4d0c9':'#e3ebe0';r(c,col,x,y,.5,.5);
 }
}
function arch(c,x,y,w,h){
 // Stone voussoirs surrounding a dark firebox; open arch, not a glazed window.
 const cx=x+w/2,rx=w/2,ry=6;
 for(let j=0;j<h;j+=.5)for(let i=0;i<w;i+=.5){
  const xx=i+.25-rx,yy=j+.25;
  if(yy<ry&&((xx/rx)**2+((yy-ry)/ry)**2>1))continue;
  const inner=yy>=ry?Math.abs(xx)<rx-2.5:((xx/(rx-2.5))**2+((yy-ry)/(ry-2))**2<1);
  let col;
  if(inner)col=yy>h-4?HOT[1]:HOT[0];
  else{const ang=Math.atan2(yy-ry,xx);col=yy<ry&&Math.abs((ang*5)%1)<.13?ROCK[0]:xx<0?ROCK[4]:ROCK[2];}
  r(c,col,x+i,y+j,.5,.5);
 }
}
function doorNew(c){
 // Thick stone jambs and a slightly recessed wooden door.
 stones(c,33,45,22,34,1);r(c,'#3c3328',36,47,16,31);
 r(c,W[2],37,48,14,29);
 for(let i=0;i<4;i++){const x=37+i*3.5;r(c,W[1],x,48,.5,29);r(c,W[4],x+.5,49,.5,26);for(let j=2;j<24;j+=4)if(hash(i,j,99)>.4)r(c,W[1],x+1,49+j,.5,2);}
 for(const y of [52,68]){r(c,I[0],37,y,14,2);r(c,I[2],37.5,y,13,.5);r(c,I[3],38,y+.5,.5,.5);r(c,I[3],49,y+.5,.5,.5);}
 r(c,I[0],47,61,2.5,2.5);r(c,'#d1b17c',47.5,61,.5,1);
 r(c,ROCK[4],34,78,20,1);r(c,ROCK[1],34,79,20,1);
}
function anvilNew(c,x,y){
 // A large distinct horn, face, waist and stump, with readable negative silhouette.
 r(c,'#4b3b2a',x+6,y+1,12,9);r(c,'#8b6745',x+7,y+1,10,8);
 for(let i=0;i<5;i++)r(c,i%2?W[1]:W[3],x+7+i*2,y+2,.5,7);
 r(c,'#b99466',x+7,y+1,10,1);r(c,I[0],x+6,y+4,12,1);r(c,I[2],x+6,y+4,12,.5);
 poly(c,I[0],[[x,y-7],[x+4,y-9],[x+22,y-9],[x+23,y-6],[x+17,y-5],[x+15,y-1],[x+18,y+1],[x+18,y+3],[x+6,y+3],[x+6,y+1],[x+9,y-1],[x+8,y-5],[x+4,y-5]]);
 poly(c,I[2],[[x+.5,y-7],[x+4,y-8.5],[x+21.5,y-8.5],[x+22,y-7],[x+17,y-6],[x+5,y-6]]);
 r(c,I[4],x+5,y-8.5,15,.5);r(c,I[1],x+10,y-5,5,4);
 r(c,I[2],x+10,y-1,4,1);r(c,I[3],x+7,y+1,10,.5);
 // Hammer resting on the face.
 r(c,'#b28a57',x+11,y-11,8,1.5);r(c,I[0],x+9,y-13,4,4);r(c,I[3],x+9,y-13,4,.5);
}
function quench(c,x,y){
 poly(c,W[0],[[x,y],[x+9,y],[x+8,y+9],[x+1,y+9]]);
 poly(c,W[2],[[x+.5,y+1],[x+8.5,y+1],[x+7.5,y+8.5],[x+1.5,y+8.5]]);
 for(let i=2;i<8;i+=2)r(c,W[1],x+i,y+2,.5,6);
 r(c,I[0],x+.5,y+2,8,1);r(c,I[0],x+1,y+6,7,1);
 r(c,'#3b4c4b',x+1,y,7,2);r(c,'#779b9c',x+2,y+.5,5,.5);r(c,W[4],x+.5,y-.5,8,.5);
}
function rack(c){
 // Tongs, shovel, hammer and spare iron on the main wall.
 timber(c,8,60,22,2);timber(c,8,69,22,2);
 r(c,I[0],11,57,1,13);r(c,I[3],11.5,57,.5,12);
 beam(c,[11,59],[9,56],1);beam(c,[11,59],[13,56],1);
 r(c,'#b68a58',17,56,1.5,12);r(c,I[0],14,56,6,3);r(c,I[3],14,56,6,.5);
 r(c,I[0],24,55,1.5,12);r(c,I[3],24,55,.5,11);r(c,I[1],22,64,5,5);r(c,I[3],22,64,4,.5);
}
function plaque(c){
 timber(c,36,35,16,10);r(c,'#483e32',37,36,14,8);
 poly(c,'#d4cbb5',[[38,38],[50,38],[47,40],[45,40],[44,42],[46,43],[41,43],[43,41],[42,40],[39,40]]);
 r(c,'#e9d9bb',39,38,10,.5);
}
export function paintSmithy(c,season='spring'){
 const winter=season==='winter';
 // Taller front room to the left, deep sheltered forge bay to the right.
 stones(c,3,27,54,46);stones(c,53,34,32,39,1);rubble(c,3,73,82,7);
 r(c,ROCK[1],3,30,54,4);
 // Rear hearth chimney directly over the forge. Side plane and stepped cap.
 stones(c,70,-8,12,44,1);stones(c,70,-8,8,44);r(c,ROCK[0],78,-8,4,44);r(c,ROCK[2],78,-7,2,42);
 r(c,ROCK[0],68,-10,16,3);r(c,ROCK[4],68.5,-10,15,.5);r(c,'#302e29',71,-9,10,1.5);
 r(c,ROCK[2],69,-6,14,1);if(winter)r(c,'#e3ebe0',68,-10.5,16,.5);
 // Wider roof with clear hip, tapered fascia, chipped slate and shadow line.
 shingles(c,[[0,29],[12,2],[46,2],[58,29]],ROOF,winter);
 shingles(c,[[46,2],[55,9],[63,29],[58,29]],ROOF,winter,true);
 poly(c,ROOF[1],[[46,2],[47,2.5],[59,29],[58,29]]);
 r(c,ROOF[1],12,1,34,1.5);r(c,ROOF[4],12,1,34,.5);
 eave(c,0,29,63,ROOF);r(c,'#4d4136',3,31.5,54,1.5);
 // Quoins and framed recessed window, with dark sill and iron grille.
 for(const x of [3,29,53])for(let y=34;y<73;y+=6){r(c,ROCK[1],x,y,4,5);r(c,ROCK[4],x+.5,y,3,.5);r(c,ROCK[3],x+.5,y+.5,2.5,4);}
 r(c,ROCK[0],9,39,20,17);window(c,11,41,16,13);
 r(c,I[1],16,42,.5,11);r(c,I[1],22,42,.5,11);
 stones(c,8,37,22,3);r(c,ROCK[4],8,55,22,1);r(c,ROCK[0],8,56,22,1);
 rack(c);doorNew(c);plaque(c);
 // Broad low lean-to, with visible front fascia, rafters and two anchored posts.
 r(c,'#44362c',55,40,30,32);r(c,'#574437',57,42,26,26);
 for(let y=45;y<68;y+=4)r(c,'#40342b',57,y,26,.5);
 // Recess floor projects toward the player to make the bay read as a room.
 poly(c,ROCK[1],[[57,66],[83,66],[85,78],[55,78]]);
 for(let y=67;y<78;y+=3)for(let x=57+(y%2);x<83;x+=5){r(c,ROCK[2],x,y,4,2);r(c,ROCK[3],x,y,4,.5);}
 // Roof comes forward below the masonry flue, which remains visible above.
 shingles(c,[[54,27],[75,28],[87,39],[54,39]],A,winter);
 eave(c,53,39,34,A);r(c,W[1],55,41.5,30,1.5);
 for(const x of [55,83]){stones(c,x-1,73,5,6);timber(c,x,42,3,32);}
 timber(c,55,42,30,2);beam(c,[58,50],[64,44],1.5);beam(c,[77,44],[82,49],1.5);
 // Fireplace with arch and tapered hood, stone mass clearly joined to the flue.
 poly(c,ROCK[0],[[69,44],[80,44],[83,51],[83,65],[65,65],[65,51]]);
 poly(c,ROCK[3],[[70,44],[78,44],[81,51],[81,64],[66,64],[66,51]]);
 r(c,ROCK[1],79,47,2,16);r(c,ROCK[2],67,49,12,1);
 arch(c,66,51,16,13);
 r(c,HOT[1],69,60,10,4);r(c,HOT[2],69,62,10,2);
 for(const [x,y,h] of [[70,58,5],[72,55,8],[75,57,6],[77,59,4]]){poly(c,HOT[3],[[x,y+h],[x+.5,y+1],[x+1.5,y],[x+2.5,y+h]]);r(c,HOT[4],x+1,y+2,1,Math.max(1,h-3));}
 r(c,HOT[5],72,62,5,.5);
 for(const [x,y] of [[72,54],[77,56],[74,52]])r(c,HOT[4],x,y,.5,.5);
 // Copper glow on stone rim; hearth projects above the floor.
 r(c,'#a37d50',66,63,2,1);r(c,'#ae8152',80,63,2,1);
 stones(c,64,64,19,4);r(c,ROCK[4],64,64,19,.5);
 // Bellows and coal tub separated from the door, in the shadowed left corner.
 poly(c,'#5c4432',[[57,57],[62,55],[66,58],[64,62],[57,62]]);
 poly(c,'#92704e',[[58,57],[62,56],[64,58],[63,60],[58,60]]);
 r(c,I[0],63,58,3,1);r(c,W[3],57,56,4,1);
 r(c,I[0],59,51,1,5);r(c,I[3],58.5,51,2,.5);
 // The anvil is foreground, well below the hearth; its horn extends left.
 anvilNew(c,56,70);quench(c,77,70);
 if(winter){r(c,'#e0e8dc',3,73,5,.5);r(c,'#e0e8dc',83,74,2,.5);}
}
const cache=new Map();
export function drawSmithy(c,lot,season='spring',mode='detail'){
 if(mode==='volume')return false;
 if(mode==='previous')return previous(c,lot,season);
 const {w,h,top}=SMITHY_SIZE,x=lot.x*TILE,y=lot.y*TILE;
 if(typeof document==='undefined'||!c.drawImage){paintSmithy({fillStyle:'',fillRect(a,b,ww,hh){c.fillStyle=this.fillStyle;c.fillRect(x+a,y+b,ww,hh);}},season);return true;}
 let img=cache.get(season);if(!img){img=document.createElement('canvas');img.width=w*RASTER;img.height=h*RASTER;const g=img.getContext('2d');g.scale(RASTER,RASTER);g.translate(0,-top);paintSmithy(g,season);cache.set(season,img);}c.drawImage(img,x,y+top,w,h);return true;
}
