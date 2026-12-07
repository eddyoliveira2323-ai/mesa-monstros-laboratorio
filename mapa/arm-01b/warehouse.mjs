// ARM-01B — armazém comunitário; desenho Canvas em malha de 0,5 unidade.
import {TILE} from '../map-01-5-1/model.mjs';
export const SIZE=Object.freeze({w:88,h:72,door:44,base:72,raster:2});
const W=['#392821','#573a2b','#785035','#9e6b40','#c18b54','#e0b478'];
const S=['#4c4540','#6d6861','#898178','#aaa094','#c2b6a5'];
const R=['#382a27','#503633','#725047','#986b57','#b78a6a'];
const f=(c,k,x,y,w=1,h=1)=>{if(w>0&&h>0){c.fillStyle=k;c.fillRect(x,y,w,h);}};
function hash(x,y,k=0){let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
function inside(x,y,p){let h=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [a,b]=p[i],[d,e]=p[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)h=!h;}return h;}
function pixels(c,p,paint){const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]);for(let y=Math.min(...ys);y<Math.max(...ys);y+=.5)for(let x=Math.min(...xs);x<Math.max(...xs);x+=.5)if(inside(x+.25,y+.25,p))f(c,paint(x,y),x,y,.5,.5);}
const poly=(c,k,p)=>pixels(c,p,()=>k);
function wood(c,x,y,w,h,dark=false){f(c,W[0],x,y,w,h);f(c,W[dark?2:3],x+.5,y+.5,w-1,h-1);for(let i=1;i<w-1;i+=3.5){let n=hash(i,x,3);f(c,W[dark?1:2],x+i,y+.5,.5,h-1);f(c,W[n>.5?4:3],x+i+.5,y+1,.5,h-2);for(let j=2;j<h-1;j+=2.5)if(hash(i,j,x)>.63)f(c,W[dark?1:2],x+i+1.5,y+j,.5,1.5);}f(c,W[4],x+.5,y+.5,w-1,.5);}
function timber(c,x,y,w,h){f(c,W[0],x,y,w,h);f(c,W[2],x+.5,y+.5,w-1,h-1);f(c,W[4],x+.5,y+.5,w-1,.5);f(c,W[3],x+.5,y+1,.5,h-1.5);}
function beam(c,x,y,xx,yy,w=1.5){let n=Math.ceil(Math.hypot(xx-x,yy-y)*2);for(let i=0;i<=n;i++){let a=Math.round((x+(xx-x)*i/n)*2)/2,b=Math.round((y+(yy-y)*i/n)*2)/2;f(c,W[0],a,b,w,w);f(c,W[4],a+.5,b,.5,.5);}}
function stone(c,x,y,w,h){f(c,S[0],x,y,w,h);for(let j=.5;j<h-.5;j+=3){for(let i=.5-(Math.floor(j/3)%2)*2.5;i<w-.5;i+=5){let a=Math.max(.5,i),b=Math.min(w-.5,i+4.5),hh=Math.min(2.5,h-j-.5);if(b>a){f(c,S[1+Math.floor(hash(i,j,9)*3)],x+a,y+j,b-a,hh);f(c,S[4],x+a,y+j,b-a,.5);}}}}
// Long-side view of a simple gable roof. The ridge is part of the silhouette,
 // never a separate beam. The rear plane is narrow in the elevated camera.
export const ROOF=Object.freeze({top:4,ridge:11,eave:37,left:0,right:88});
export function paintRoof(c,season='spring'){
 const outline=[[4,4],[84,4],[88,11],[88,37],[0,37],[0,11]];
 poly(c,R[0],outline);
 const rear=[[4.5,5],[83.5,5],[86.5,10.5],[1.5,10.5]];
 pixels(c,rear,(x,y)=>season==='winter'?'#c2d1d5':y<6?R[2]:R[1]);
 const front=[[1,11],[87,11],[87,34.5],[1,34.5]];
 pixels(c,front,(x,y)=>{
   const row=Math.floor((y-11)/4),v=(y-11)%4,xx=x+(row%2)*2.5;
   const u=((xx%5)+5)%5,n=hash(Math.floor(xx/5),row,12);
   if(season==='winter'&&y<15+Math.floor(hash(Math.floor(x/5),0,19)*9))
     return v>=3.5?'#bacbd0':v<.5?'#edf1ec':'#dce6e5';
   // Shingles overlap in soft horizontal courses; no brick-like high-contrast grid.
   if(v>=3.5)return R[1];
   if(v<.5)return R[3];
   if(u>=4.5&&v>=1.5)return R[1];
   return n>.8?R[3]:R[2];
 });
 // Continuous eave, flush to both sides. Ridge has no independent ornament.
 f(c,R[1],1,34.5,86,.5);
 f(c,W[2],0,35,88,1);
 f(c,W[4],.5,35,87,.5);
 f(c,W[0],0,36,88,1);
}
function window(c,x,y,w,h,night){timber(c,x,y,w,h);f(c,W[0],x+1,y+1,w-2,h-2);f(c,night?'#e9ac54':'#6c8d90',x+1.5,y+1.5,w-3,h-3);f(c,night?'#ffe2a0':'#b9cebf',x+2,y+2,w-4,1);f(c,W[1],x+w/2-.5,y+1,1,h-2);f(c,W[1],x+1,y+h/2-.5,w-2,1);timber(c,x-.5,y+h,w+1,1.5);}
function lantern(c,x,y,night){f(c,W[0],x+1,y-2,1,3);f(c,'#40372e',x,y,4,6);f(c,night?'#ffd37d':'#c69d56',x+.5,y+1,3,4);f(c,night?'#fff2bb':'#e4c188',x+1,y+1.5,1,2.5);f(c,'#40372e',x,y+5,4,1);}
function door(c,x,y,w,h){timber(c,x-1.5,y-1.5,w+3,h+1.5);wood(c,x,y,w,h,true);f(c,W[0],x+w/2-.5,y,1,h);for(const j of [3,h-5])for(const dx of [0,w/2]){f(c,'#413b36',x+dx+.5,y+j,w/2-1,1.5);f(c,'#91867b',x+dx+1,y+j,w/2-2,.5);f(c,'#d4b881',x+dx+1.5,y+j+.5,.5,.5);}for(const dx of [-2,1]){f(c,'#332c27',x+w/2+dx,y+h/2,1.5,2);f(c,'#c2ab78',x+w/2+dx,y+h/2,.5,1.5);}}
export function crate(c,x,y,w=8,h=7){poly(c,W[0],[[x,y],[x+2,y-2],[x+w+2,y-2],[x+w+2,y+h-2],[x+w,y+h],[x,y+h]]);f(c,W[4],x+2,y-1.5,w-1,1);wood(c,x,y,w,h);beam(c,x+1,y+1,x+w-2,y+h-2,1);beam(c,x+w-2,y+1,x+1,y+h-2,1);f(c,W[1],x+w,y,.5,h-1);}
export function barrel(c,x,y){poly(c,W[0],[[x+1,y],[x+6,y],[x+7,y+2],[x+7,y+7],[x+6,y+9],[x+1,y+9],[x,y+7],[x,y+2]]);f(c,W[3],x+1,y+1,5,7);for(let i=1;i<6;i+=1.5)f(c,W[2],x+i,y+1,.5,7);f(c,W[4],x+1,y+.5,5,1);for(const j of [2,6.5]){f(c,'#413d36',x+.5,y+j,6,1.5);f(c,'#a29a8b',x+1,y+j,5,.5);}}
export function sack(c,x,y){poly(c,'#70543c',[[x+2,y],[x+6,y],[x+7,y+2],[x+8,y+4],[x+7,y+6],[x+1,y+6],[x,y+4],[x+1,y+2]]);poly(c,'#c5a77a',[[x+2,y+.5],[x+6,y+.5],[x+7,y+3],[x+6.5,y+5],[x+1.5,y+5],[x+1,y+3]]);f(c,'#e1c59a',x+2,y+1,3,.5);f(c,'#97794e',x+2,y+3,4,.5);}
// Solid goods stay inside the original blocked footprint.
export const LOAD_ZONE=Object.freeze({left:[0,26],right:[60,71],entrance:[30,58]});
function shelter(c,season){
 timber(c,2,48,2.5,22);timber(c,24,48,2.5,22);
 beam(c,3,53,8,48,1.5);beam(c,19,48,24,53,1.5);
 const p=[[2,39],[24,39],[28,49],[0,49]];
 poly(c,W[0],p);pixels(c,[[2.5,39.5],[23.5,39.5],[26.5,47.5],[1,47.5]],(x,y)=>{
 const v=(x+Math.floor((y-39)/3))%4;
 return season==='winter'&&y<41?'#d7e2df':y>46.5?W[1]:v<.5?W[1]:v<1?W[4]:W[2+(hash(Math.floor(x/4),Math.floor(y),21)>.65?1:0)];});
 timber(c,0,48,28,2);
}
function plaque(c){
 timber(c,33,34,22,2);f(c,W[0],36,36,1,2);f(c,W[0],51,36,1,2);
 timber(c,34,38,20,9);f(c,'#b98952',35,39,18,7);
 // A readable crate pictogram, not a miniature X.
 poly(c,W[0],[[40,41],[44,39.5],[48,41],[48,44.5],[44,46],[40,44.5]]);
 poly(c,'#e4b576',[[40.5,41],[44,40],[47.5,41],[44,42.5]]);
 poly(c,'#86532e',[[44,43],[47.5,41.5],[47.5,44],[44,45.5]]);
 poly(c,'#b57d42',[[40.5,41.5],[43.5,43],[43.5,45.5],[40.5,44]]);
}
function cargoDoor(c){
 door(c,31,46,26,24);
 for(const x of [31.5,44.5]){beam(c,x+1,68,x+11,48,1.5);for(const y of [49,59,66]){f(c,'#383634',x,y,12,1.5);f(c,'#8a8276',x+.5,y,11,.5);f(c,'#c8b28b',x+1,y+.5,.5,.5);f(c,'#c8b28b',x+10,y+.5,.5,.5);}}
 stone(c,29,70,30,2);f(c,S[4],30,70,28,.5);
}
export function paintWarehouse(c,season='spring',{night=false,decor=true}={}){
 wood(c,0,29,88,43);stone(c,0,58,88,14);
 for(const x of [0,26,58,84]){timber(c,x,29,4,43);stone(c,x,64,4,8);}
 timber(c,0,35,88,3);timber(c,0,56,88,2);
 // A single continuous roof replaces the central gable, chimney and isolated ridge beam.
 paintRoof(c,season);
 cargoDoor(c);plaque(c);
 window(c,11,39,11,8,night);
 wood(c,73,49,11,23,true);timber(c,72,48,13,2);window(c,74,51,9,8,night);f(c,'#d4b881',81,65,1,1.5);
 lantern(c,26,47,night);lantern(c,58,47,night);
 if(decor){
   shelter(c,season);crate(c,3,61,11,10);crate(c,15,64,9,7);sack(c,6,56);sack(c,14,58);
   crate(c,61,55,8,6);barrel(c,61,63);
 }
}
// Ground only: no collision or raised platform. Connect threshold to original entrance.
export function paintApron(c,lot,season='spring'){
 const x=lot.x*TILE,y=(lot.y+lot.h)*TILE;
 const colors=season==='winter'?['#c7c4b3','#d9d9ce','#a7a99d']:['#aa9470','#c8b491','#887b64'];
 for(let j=0;j<15;j+=.5)for(let i=25;i<63;i+=.5){
   const dx=Math.abs(i+.25-44),width=19-j*.7;
   if(dx>width+hash(i*2,j*2,51)*1.5)continue;
   const n=hash(i*2,j*2,52);f(c,colors[n>.89?2:n>.52?1:0],x+i,y+j,.5,.5);
 }
 for(let j=0;j<5;j+=2.5)for(let i=30;i<58;i+=4){const dx=(j?2:0),xx=Math.min(i+dx,56);f(c,colors[2],x+xx,y+j,Math.min(4,58-xx),2.5);f(c,colors[1],x+xx+.5,y+j+.5,Math.min(3,57.5-xx),1.5);}
}
const cache=new Map();
export function drawWarehouse(c,lot,season='spring',options={}){
 const x=lot.x*TILE,y=lot.y*TILE,key=season+':'+Boolean(options.night)+':'+(options.decor!==false);
 if(typeof document==='undefined'||!c.drawImage){paintWarehouse({fillStyle:'',fillRect(a,b,w,h){c.fillStyle=this.fillStyle;c.fillRect(x+a,y+b,w,h);}},season,options);return true;}
 let img=cache.get(key);if(!img){img=document.createElement('canvas');img.width=SIZE.w*SIZE.raster;img.height=SIZE.h*SIZE.raster;let g=img.getContext('2d');g.scale(SIZE.raster,SIZE.raster);paintWarehouse(g,season,options);cache.set(key,img);}c.drawImage(img,x,y,SIZE.w,SIZE.h);return true;
}
