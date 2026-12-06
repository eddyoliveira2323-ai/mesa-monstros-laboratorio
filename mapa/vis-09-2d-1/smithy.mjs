// VIS-09.2D.1 — procedural material study. The approved geometry and navigation are imported, never changed.
import {TILE} from '../map-01-5-1/model.mjs';
import {SPEC,GABLE,ANNEX,gableFaces,drawSmithy as previous} from '../vis-09-2d/smithy.mjs';
import {paintRoof,paintFlashing} from '../vis-09-2c/roofs.mjs';
export {SPEC,smithyNavigation,keepDecoration} from '../vis-09-2d/smithy.mjs';
const P={ink:'#332d29',timber:['#49362b','#71503a','#a77b4d','#d0a06a'],stone:['#514b45','#75695b','#978873','#b6a58b','#d0c1a2'],roof:['#263b49','#3b5364','#4c697b','#648093','#8ba2ae'],glass:['#664229','#d8953b','#f4c574','#ffe3a1']};
const r=(c,col,x,y,w=1,h=1)=>{if(w>0&&h>0){c.fillStyle=col;c.fillRect(x,y,w,h);}};
const hash=(x,y,s=0)=>((Math.imul(x+71,73856093)^Math.imul(y+37,19349663)^Math.imul(s+1,83492791))>>>0)%101;
function poly(c,col,pts){const ymin=Math.min(...pts.map(p=>p[1])),ymax=Math.max(...pts.map(p=>p[1]));for(let y=ymin;y<ymax;y+=.5){const xs=[];for(let i=0;i<pts.length;i++){const [a,b]=pts[i],[d,e]=pts[(i+1)%pts.length];if((b<=y+.25&&e>y+.25)||(e<=y+.25&&b>y+.25))xs.push(a+(d-a)*(y+.25-b)/(e-b));}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){const x=Math.ceil(xs[i]*2)/2,z=Math.ceil(xs[i+1]*2)/2;r(c,col,x,y,z-x,.5);}}}
function line(c,col,a,b,w=1){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2);for(let i=0;i<=n;i++){const t=i/n;r(c,col,Math.round((a[0]+(b[0]-a[0])*t)*2)/2,Math.round((a[1]+(b[1]-a[1])*t)*2)/2,w,w);}}

const TILE_PALETTES=[['#283a46','#344a59','#415b6c','#4d697c','#5e7b8c','#7794a3'],['#202f3a','#293b48','#354a5b','#405769','#4e6577','#637d90']];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const contains=(x,y,pts)=>{let b=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [a,p]=pts[i],[d,q]=pts[j];if((p>y)!==(q>y)&&x<(d-a)*(y-p)/(q-p)+a)b=!b;}return b;};
export function tileSample(x,y,side,season='spring'){
 const t=Math.abs(x-48),row=Math.floor(t/4.5),v=t-row*4.5;
 const z=y-t+(row%2)*3.25,ix=Math.floor(z/6.5),u=z-ix*6.5;
 const n=hash(row,ix,side+33),pal=TILE_PALETTES[side];
 let k=n<25?2:n>76?4:3;
 // Tiles are individual staggered units, with a 1px shadow at the downhill lip and a bevel.
 if(u<.75||u>5.9)k=1;
 else if(v>3.65)k=0;
 else if(v<.65)k=2;
 else if(v>2.9)k=5;
 else if(u<1.25)k=4;
 if(v>3.65&&(u<.75||u>5.9))k=0;
 if(season==='winter'&&v>2.9&&v<3.65&&n>64)return '#bacbcf';
 return pal[k];
}
export function paintGable(c,season='spring'){
 const g=GABLE;
 for(const [side,face] of gableFaces().entries()){
  for(let x=side===0?23:48;x<(side===0?48:73);x+=.5)for(let y=-18;y<52;y+=.5){
   if(contains(x+.25,y+.25,face.points))r(c,tileSample(x+.25,y+.25,side,season),x,y,.5,.5);
  }
 }
 // Raised, segmented ridge caps; each end fits the silhouette.
 line(c,'#233541',g.eaveRearL,g.eaveFrontL,1);line(c,'#20303b',g.eaveRearR,g.eaveFrontR,1);
 for(let y=-18;y<27;y+=4.5){const h=Math.min(4.5,27-y);
  r(c,'#273b48',46.5,y,3,h);
  r(c,'#688797',47,y+.5,.75,Math.max(0,h-1));
  r(c,'#496574',47.75,y+.5,1.25,Math.max(0,h-1));
  r(c,'#324957',49,y+.5,.5,Math.max(0,h-1));
  if(h>=2)r(c,season==='winter'?'#bdcdd0':'#829ba7',47,y+.5,1.5,.5);
 }
}
function beam(c,x,y,w,h){
 const p=P.timber;r(c,P.ink,x,y,w,h);r(c,p[1],x+.5,y+.5,w-1,h-1);
 r(c,p[2],x+.5,y+.5,w-1,.5);r(c,p[0],x+w-.75,y+.5,.5,h-1);
 if(h>w){r(c,p[2],x+1,y+1,.5,h-2);for(let j=3;j<h-2;j+=4.5)r(c,p[0],x+w/2,y+j,.5,2);}
 else {r(c,p[0],x+.5,y+h-.75,w-1,.5);for(let j=3;j<w-2;j+=6)r(c,p[2],x+j,y+1,2,.5);}
}
function brace(c,a,b,w=2.5){
 line(c,P.ink,a,b,w);line(c,P.timber[1],[a[0]+.5,a[1]+.5],[b[0]+.5,b[1]+.5],w-1);
 line(c,P.timber[2],[a[0]+.5,a[1]+.5],[b[0]+.5,b[1]+.5],.5);
}
function bolt(c,x,y){r(c,'#352e29',x,y,1.5,1.5);r(c,'#a5aaa5',x+.5,y+.25,.5,.5);}
function stone(c,x,y,w,h,seed=0,dark=false){
 const p=dark?['#413b37','#57514a','#73695c','#8d7d69','#a99880']:P.stone;
 r(c,p[0],x,y,w,h);
 for(let j=.5,row=0;j<h-.5;j+=4,row++){
  let k=-((row%2)*2),col=0;
  while(k<w-.5){
   const n=hash(row,col++,seed),len=3.5+(n%4)*.5,lo=Math.max(.5,k),hi=Math.min(w-.5,k+len-.5),hh=Math.min(3.5,h-j-.5);
   if(hi>lo&&hh>0){r(c,p[1+n%3],x+lo,y+j,hi-lo,hh);
    r(c,p[4],x+lo,y+j,hi-lo,.5);
    r(c,p[0],x+lo,y+j+hh-.5,hi-lo,.5);
    if(hi-lo>2&&hh>2)r(c,p[2],x+lo+.75,y+j+1.5,.5,.5);
   }k+=len;
  }
 }
}
function plaster(c,x,y,w,h){
 r(c,'#aa9479',x,y,w,h);r(c,'#8d765e',x,y,w,2);r(c,'#bca68a',x+.5,y+2,.5,h-2);
 for(let j=3;j<h-.5;j+=.5)for(let i=1;i<w-1;i+=.5){const n=hash(Math.floor(i*2),Math.floor(j*2),5);if(n<5)r(c,n<2?'#8e795f':'#baa58a',x+i,y+j,.5,.5);}
}
function chimney(c,forge,season){
 // Six projected pixels shorter, two wider; chimney centre remains x92.
 paintFlashing(c,forge,{x:92,y:24,width:18,height:9});
 stone(c,85.5,-5,13,34,11);r(c,'#51493f',95.5,-4,2.5,32.5);
 for(let y=-3;y<27;y+=4)r(c,'#78695a',96,y,.5,3);
 r(c,'#372f2a',84,-8,16,4.5);stone(c,84.5,-7.5,15,3.5,12);
 r(c,'#312c29',86,-7.5,12,1.5);r(c,'#b9a992',84.5,-8,15,.5);
 if(season==='winter')r(c,'#d0d9d3',84.5,-8,15,.5);
 for(const x of [84.5,98.5])bolt(c,x,31);
}
function logEnd(c,x,y,rad,seed){
 const n=hash(seed,5,18),outer=['#503627','#5c402b','#745036'][n%3],wood=['#b78b55','#caa06b','#ae804e','#d0a46d'][n%4];
 for(let j=-rad;j<=rad;j+=.5){
  const q=Math.floor(Math.sqrt(Math.max(0,rad*rad-j*j))*2)/2;
  r(c,outer,x-q,y+j,2*q+.5,.5);
  if(q>.75&&Math.abs(j)<rad-.25)r(c,wood,x-q+.5,y+j,2*q-.5,.5);
 }
 if(rad>1.5){r(c,'#8f623c',x-.5,y-.5,1,1);r(c,'#d9b17c',x-rad+.75,y-.5,.5,1);r(c,'#8a613e',x+.5,y+.5,.5,.5);}
}
export const LOGS=Object.freeze([[6,81,2.5],[11,81,2.5],[16.5,81,2.5],[19,76,1.5],[5,76,1.5],[9,76,2],[14,76.5,2.5],[6.5,71.5,2],[11,71,2.5],[16,71,2],[8,66.5,2],[13,66,2.5],[17.5,67.5,1.5]]);
function hearth(c){
 stone(c,81,56,21,25,13,true);
 // Segment the arch in polar coordinates so the stones are radially jointed.
 const cx=92,cy=67,rx=10,inner=7;
 for(let y=57;y<78;y+=.5)for(let x=82;x<102;x+=.5){
  const dx=x+.25-cx,dy=y+.25-cy,d=dy<0?Math.hypot(dx,dy):Math.abs(dx);
  if(d>rx)continue;
  let color;
  if(d>=inner){
   const angle=dy<0?Math.atan2(-dy,dx):0,sector=Math.floor(angle/(Math.PI/8));
   const seam=dy<0?Math.abs(angle/(Math.PI/8)-Math.round(angle/(Math.PI/8)))<.055:(y-67)%3.5<.6;
   color=seam?'#40342c':d>9.25?'#50463b':d<7.65?'#b17b4e':['#81715f','#9b8974','#766858'][hash(sector,Math.floor(y/4),2)%3];
  }else {
   const glow=clamp((y-63)/14,0,1);
   color=glow>.78?'#863d24':glow>.5?'#602d20':glow>.25?'#48291f':'#2b211e';
   if((y-61)%3.5<.5)color='#37231d';
  }r(c,color,x,y,.5,.5);
 }
 r(c,'#e87a2c',86,75,12,1.5);r(c,'#fbb04b',88,75.5,8,1);
 for(const [x,y,h] of [[86.5,69,6],[89,66,9],[91.5,63,12],[94,68,7],[96,70,5]]){
  poly(c,'#e48632',[[x,y+h],[x+.5,y],[x+2.5,y+h]]);
  r(c,'#ffd783',x+.75,y+2,1,Math.max(1,h-2));
  if(h>8)r(c,'#fff2b4',x+1,y+h-3,.5,2.5);
 }
 stone(c,81,78,21,3,17,true);r(c,'#d59350',84,78,15,.5);
}
function anvil(c){
 beam(c,76,82,9,5);r(c,'#383c40',75,78,12,2);
 poly(c,'#343d43',[[73.5,78],[88,78],[85,80],[83,80.5],[82.5,83],[85,83],[85,84],[76,84],[76,83],[79,83],[78,80.5],[75.5,80]]);
 r(c,'#acb4b1',74,78,13.5,.75);r(c,'#65747a',78,79,6,1);r(c,'#6a777a',80,81,1,2);
}
export function paintSmithy(c,season='spring'){
 r(c,'#40503944',0,86,104,2);
 stone(c,24,48,48,39,3);plaster(c,27,54,42,24);stone(c,24,78,48,9,4);
 r(c,'#332721',0,60,24,27);r(c,'#483429',2,62,20,23);
 stone(c,72,42,32,45,5,true);r(c,'#2e2824',74,48,28,33);
 for(let y=52;y<81;y+=4)r(c,'#40332b',75,y,25,.5);
 stone(c,72,81,32,6,8,true);
 // Framed gable: truss with diagonals, no extra window.
 poly(c,'#554638',[[23,52],[48,27],[73,52]]);
 poly(c,'#b3a083',[[25,51],[48,29],[71,51]]);
 for(let y=33;y<51;y+=.5)for(let x=26;x<71;x+=.5)if(x>48-(y-29)&&x<48+(y-29)&&hash(x*2,y*2,6)<5)r(c,'#9a856b',x,y,.5,.5);
 brace(c,[35,41],[47,50],2.5);brace(c,[59,41],[49,50],2.5);beam(c,46.5,30,3,22);
 beam(c,24,52,4,26);beam(c,68,52,4,26);beam(c,24,52,48,3.5);
 r(c,'#4d392c',28,55.5,40,1.5);
 brace(c,[28,56],[33,60],2);brace(c,[66,56],[61,60],2);
 // Deep door opening and window, iron hardware kept readable at normal zoom.
 r(c,P.ink,43,56,18,29);beam(c,44,56,16,28);r(c,'#38291f',46,59,12,24);
 for(let x=46.5;x<57.5;x+=2.5){r(c,'#8c603c',x,59.5,2,23);r(c,'#ad7c4e',x,60,.5,21);}
 r(c,'#3a302b',46,62,12,2);r(c,'#66645b',46.5,62,11,.5);
 r(c,'#3a302b',46,78,12,2);r(c,'#66645b',46.5,78,11,.5);
 for(const y of [62.5,78.5])for(const x of [47,55.5])bolt(c,x,y);
 r(c,'#3c3d3b',54.5,71,2.5,2.5);r(c,'#b5b5a6',55,71.5,1.5,1.5);r(c,'#6a4b32',55.5,72,1,.5);
 stone(c,43,84,18,3,4);beam(c,42.5,56,19,2.5);
 r(c,P.ink,28,58,14,17);beam(c,29,59,12,15);
 r(c,'#513323',30.5,60.5,9,12.5);
 r(c,'#e59b41',31,61,8,11);r(c,'#ffda82',31,61,8,3);r(c,'#bd6c2c',31,69,8,3);
 r(c,'#66452e',34.5,60.5,1,12);r(c,'#66452e',30.5,65.5,9,1);
 beam(c,27.5,73,15,2.5);beam(c,27.5,57.5,15,2);
 // Roofs and supports; eaves cast shadows onto their own walls.
 paintRoof(c,ANNEX.wood,season);const forge=paintRoof(c,ANNEX.forge,season);chimney(c,forge,season);
 paintGable(c,season);
 brace(c,[23,51],[47,27],2.5);brace(c,[48,27],[71,51],2.5);
 beam(c,24,52,48,3.5);bolt(c,47.5,53);bolt(c,25,53);bolt(c,69,53);
 r(c,'#423126',1,61,22,1.5);for(const x of [1,21]){beam(c,x,62,3,24);bolt(c,x+1,64);}
 brace(c,[4,63],[9,66],2);brace(c,[17,66],[20,63],2);
 for(const [idx,[x,y,rad]] of LOGS.entries())logEnd(c,x,y,rad,idx);
 beam(c,3,84,18,2);
 r(c,'#261e19',75,50.5,26,2.5);
 for(const x of [72,101]){beam(c,x,51,3,34);stone(c,x,84,3,3,6);bolt(c,x+1,53);}
 beam(c,75,51,26,3);brace(c,[75,57],[81,52],2.5);brace(c,[98,57],[93,52],2.5);
 hearth(c);anvil(c);
 // Quiet warm highlights on the stone floor and inside-facing timber.
 r(c,'#a86b3d',82,83.5,17,.5);r(c,'#b68149',100.5,64,.5,10);
}
const cache=new Map();
export function drawSmithy(c,lot,season='spring',mode='g'){
 if(mode!=='g')return previous(c,lot,season,mode);
 const x=lot.x*TILE,y=lot.y*TILE;
 if(typeof document==='undefined'||!c.drawImage){c.save();c.translate(x,y);paintSmithy(c,season);c.restore();return true;}
 let img=cache.get(season);
 if(!img){img=document.createElement('canvas');img.width=208;img.height=212;const g=img.getContext('2d');g.scale(2,2);g.translate(0,18);paintSmithy(g,season);cache.set(season,img);}
 c.save();c.imageSmoothingEnabled=false;c.drawImage(img,x,y-18,104,106);c.restore();return true;
}
