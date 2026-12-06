// ARM-01 — armazém comunitário; desenho Canvas em malha de 0,5 unidade.
import {TILE} from '../map-01-5-1/model.mjs';
export const SIZE=Object.freeze({w:88,h:72,door:44,base:72,raster:2});
const W=['#392821','#573a2b','#785035','#9e6b40','#c18b54','#e0b478'];
const S=['#4c4540','#6d6861','#898178','#aaa094','#c2b6a5'];
const R=['#3f2c2b','#563b38','#70504a','#8c6255','#aa7e68'];
const f=(c,k,x,y,w=1,h=1)=>{if(w>0&&h>0){c.fillStyle=k;c.fillRect(x,y,w,h);}};
function hash(x,y,k=0){let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
function inside(x,y,p){let h=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [a,b]=p[i],[d,e]=p[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)h=!h;}return h;}
function pixels(c,p,paint){const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]);for(let y=Math.min(...ys);y<Math.max(...ys);y+=.5)for(let x=Math.min(...xs);x<Math.max(...xs);x+=.5)if(inside(x+.25,y+.25,p))f(c,paint(x,y),x,y,.5,.5);}
const poly=(c,k,p)=>pixels(c,p,()=>k);
function wood(c,x,y,w,h,dark=false){f(c,W[0],x,y,w,h);f(c,W[dark?2:3],x+.5,y+.5,w-1,h-1);for(let i=1;i<w-1;i+=3.5){let n=hash(i,x,3);f(c,W[dark?1:2],x+i,y+.5,.5,h-1);f(c,W[n>.5?4:3],x+i+.5,y+1,.5,h-2);for(let j=2;j<h-1;j+=2.5)if(hash(i,j,x)>.63)f(c,W[dark?1:2],x+i+1.5,y+j,.5,1.5);}f(c,W[4],x+.5,y+.5,w-1,.5);}
function timber(c,x,y,w,h){f(c,W[0],x,y,w,h);f(c,W[2],x+.5,y+.5,w-1,h-1);f(c,W[4],x+.5,y+.5,w-1,.5);f(c,W[3],x+.5,y+1,.5,h-1.5);}
function beam(c,x,y,xx,yy,w=1.5){let n=Math.ceil(Math.hypot(xx-x,yy-y)*2);for(let i=0;i<=n;i++){let a=Math.round((x+(xx-x)*i/n)*2)/2,b=Math.round((y+(yy-y)*i/n)*2)/2;f(c,W[0],a,b,w,w);f(c,W[4],a+.5,b,.5,.5);}}
function stone(c,x,y,w,h){f(c,S[0],x,y,w,h);for(let j=.5;j<h-.5;j+=3){for(let i=.5-(Math.floor(j/3)%2)*2.5;i<w-.5;i+=5){let a=Math.max(.5,i),b=Math.min(w-.5,i+4.5),hh=Math.min(2.5,h-j-.5);if(b>a){f(c,S[1+Math.floor(hash(i,j,9)*3)],x+a,y+j,b-a,hh);f(c,S[4],x+a,y+j,b-a,.5);}}}}
function roof(c,p,season,dark=false){pixels(c,p,(x,y)=>{let row=Math.floor(y/3.5),v=y%3.5,u=(x+(row%2)*3)%6,ix=Math.floor((x+(row%2)*3)/6),n=hash(ix,row,12),t=v===3||u===5.5?1:v===0?4:n>.75?3:2;if(dark)t=Math.max(0,t-1);if(season==='winter'&&y<6+Math.floor(hash(ix,0,19)*7))return v===3?'#c3d3db':'#e7eee8';return R[t];});}
function window(c,x,y,w,h,night){timber(c,x,y,w,h);f(c,W[0],x+1,y+1,w-2,h-2);f(c,night?'#e9ac54':'#6c8d90',x+1.5,y+1.5,w-3,h-3);f(c,night?'#ffe2a0':'#b9cebf',x+2,y+2,w-4,1);f(c,W[1],x+w/2-.5,y+1,1,h-2);f(c,W[1],x+1,y+h/2-.5,w-2,1);timber(c,x-.5,y+h,w+1,1.5);}
function lantern(c,x,y,night){f(c,W[0],x+1,y-2,1,3);f(c,'#40372e',x,y,4,6);f(c,night?'#ffd37d':'#c69d56',x+.5,y+1,3,4);f(c,night?'#fff2bb':'#e4c188',x+1,y+1.5,1,2.5);f(c,'#40372e',x,y+5,4,1);}
function door(c,x,y,w,h){timber(c,x-1.5,y-1.5,w+3,h+1.5);wood(c,x,y,w,h,true);f(c,W[0],x+w/2-.5,y,1,h);for(const j of [3,h-5])for(const dx of [0,w/2]){f(c,'#413b36',x+dx+.5,y+j,w/2-1,1.5);f(c,'#91867b',x+dx+1,y+j,w/2-2,.5);f(c,'#d4b881',x+dx+1.5,y+j+.5,.5,.5);}for(const dx of [-2,1]){f(c,'#332c27',x+w/2+dx,y+h/2,1.5,2);f(c,'#c2ab78',x+w/2+dx,y+h/2,.5,1.5);}}
export function crate(c,x,y,w=8,h=7){poly(c,W[0],[[x,y],[x+2,y-2],[x+w+2,y-2],[x+w+2,y+h-2],[x+w,y+h],[x,y+h]]);f(c,W[4],x+2,y-1.5,w-1,1);wood(c,x,y,w,h);beam(c,x+1,y+1,x+w-2,y+h-2,1);beam(c,x+w-2,y+1,x+1,y+h-2,1);f(c,W[1],x+w,y,.5,h-1);}
export function barrel(c,x,y){poly(c,W[0],[[x+1,y],[x+6,y],[x+7,y+2],[x+7,y+7],[x+6,y+9],[x+1,y+9],[x,y+7],[x,y+2]]);f(c,W[3],x+1,y+1,5,7);for(let i=1;i<6;i+=1.5)f(c,W[2],x+i,y+1,.5,7);f(c,W[4],x+1,y+.5,5,1);for(const j of [2,6.5]){f(c,'#413d36',x+.5,y+j,6,1.5);f(c,'#a29a8b',x+1,y+j,5,.5);}}
export function sack(c,x,y){poly(c,'#70543c',[[x+2,y],[x+6,y],[x+7,y+2],[x+8,y+4],[x+7,y+6],[x+1,y+6],[x,y+4],[x+1,y+2]]);poly(c,'#c5a77a',[[x+2,y+.5],[x+6,y+.5],[x+7,y+3],[x+6.5,y+5],[x+1.5,y+5],[x+1,y+3]]);f(c,'#e1c59a',x+2,y+1,3,.5);f(c,'#97794e',x+2,y+3,4,.5);}
function awning(c,season){timber(c,2,47,2,22);timber(c,24,47,2,22);const p=[[3,39],[23,39],[27,49],[0,49]];pixels(c,p,(x,y)=>season==='winter'&&y<41?'#e0e8e5':y>=47?'#a38761':Math.floor(x/4)%2?'#d9c29a':'#edd7ad');f(c,'#8f7353',0,49,27,1);}
function plaque(c){timber(c,35,37,18,2);f(c,W[0],38,39,1,2);f(c,W[0],49,39,1,2);timber(c,37,41,14,8);f(c,W[0],41,42.5,6,5);f(c,W[4],41.5,43,5,4);beam(c,42,43.5,45.5,46,1);beam(c,45.5,43.5,42,46,1);}
export function paintWarehouse(c,season='spring',{night=false,decor=true}={}){
 // Lote inteiro mantém ocupação original; sem elementos sólidos fora dele.
 wood(c,0,29,88,43);stone(c,0,63,88,9);
 for(const x of [0,26,60,85])timber(c,x,29,3,43);
 timber(c,0,36,88,3);timber(c,0,61,88,2);
 // Plano frontal da cobertura e empena central, em perspectiva ortográfica elevada.
 poly(c,R[0],[[0,36],[0,13],[44,0],[88,13],[88,36]]);
 roof(c,[[1,34],[1,14],[44,1],[87,14],[87,34]],season);
 poly(c,W[0],[[21,37],[44,14],[67,37]]);
 pixels(c,[[23,36],[44,16],[65,36]],(x,y)=>Math.floor(x/3)%2?W[2]:W[3]);
 beam(c,21,36,43,14,2);beam(c,44,14,65,36,2);
 timber(c,43,17,2,19);beam(c,34,29,43,22,1.5);beam(c,44,22,53,29,1.5);
 timber(c,0,34,22,3);timber(c,66,34,22,3);
 timber(c,36,1,16,2);
 // Chaminé de pedra e cumeeira, sem fumaça nesta revisão.
 stone(c,70,4,8,17);stone(c,69,3,10,3);
 if(season==='winter')f(c,'#e7eee8',69,3,10,.5);
 door(c,33,49,22,23);timber(c,31,47,26,2);plaque(c);
 window(c,12,40,10,8,night);wood(c,70,53,11,19,true);timber(c,69,52,13,2);window(c,72,55,7,6,night);f(c,'#d4b881',78,65,1,1.5);
 lantern(c,28,49,night);lantern(c,57,49,night);
 if(decor){awning(c,season);crate(c,4,63,9,8);crate(c,14,65,9,6);sack(c,6,57);sack(c,14,59);barrel(c,61,63);crate(c,79,63,7,8);}
}
const cache=new Map();
export function drawWarehouse(c,lot,season='spring',options={}){
 const x=lot.x*TILE,y=lot.y*TILE,key=season+':'+Boolean(options.night)+':'+(options.decor!==false);
 if(typeof document==='undefined'||!c.drawImage){paintWarehouse({fillStyle:'',fillRect(a,b,w,h){c.fillStyle=this.fillStyle;c.fillRect(x+a,y+b,w,h);}},season,options);return true;}
 let img=cache.get(key);if(!img){img=document.createElement('canvas');img.width=SIZE.w*SIZE.raster;img.height=SIZE.h*SIZE.raster;let g=img.getContext('2d');g.scale(SIZE.raster,SIZE.raster);paintWarehouse(g,season,options);cache.set(key,img);}c.drawImage(img,x,y,SIZE.w,SIZE.h);return true;
}
