// M1.2.4.1 — only tabletop accessories; share approved furniture.
import {WOOD} from '../mesa-m1-2-4/furniture.mjs';
import {ellipse} from '../mesa-m1/scene.mjs';
import {rect} from '../v1.0/palette.mjs';
export {drawChair,drawTable} from '../mesa-m1-2-4/furniture.mjs';
export const PROP_LAYOUT=Object.freeze({
 screen:Object.freeze({x:160,y:76,w:64,h:18}),
 gmMug:Object.freeze({x:228,y:91}),
 playerMug:Object.freeze({x:220,y:135}),
 book:Object.freeze({x:172,y:134,w:16,h:8})
});
export function drawScreen(c){
 const p=(col,x,y,w,h)=>rect(c,col,x,y,w,h);
 p('#4b362c',160,90,64,4);
 for(const [x,y,w,h] of [[160,80,20,14],[179,76,26,17],[204,80,20,14]]){
  p(WOOD.outline,x,y,w,h);p(WOOD.shade,x+1,y+1,w-2,h-2);p(WOOD.edge,x+1,y+1,w-2,1);
  p(WOOD.light,x+1,y+2,1,h-4);p(WOOD.dark,x+w-2,y+2,1,h-4);
  p('#34463f',x+3,y+3,w-6,h-6);p('#526557',x+4,y+4,w-8,1);p('#28382f',x+3,y+h-4,w-6,1);
  for(const [dx,dy] of [[2,2],[w-3,2],[2,h-3],[w-3,h-3]])p('#e6c98b',x+dx,y+dy,1,1);
 }
 for(const x of [179,204])for(const y of [83,89]){
  p('#60472c',x-1,y,3,3);p('#c8a565',x-1,y,2,2);p('#f0d298',x-1,y,1,1);
 }
 // A faceted golden crest, not a replacement for the official mark.
 const mid=192,cy=84;
 for(let dy=-5;dy<=5;dy++){const dx=dy<=0?Math.min(5,dy+5):Math.max(0,5-dy);p('#c6a568',mid-dx,cy+dy,2*dx+1,1);}
 p('#f3d89b',mid-1,79,3,1);p('#f3d89b',mid-4,83,9,1);
 p('#795f3c',mid,80,1,9);p('#795f3c',mid-3,85,7,1);p('#f6e1a8',mid-1,83,3,3);
 for(const x of [170,214]){p('#c7aa6b',x,84,1,6);p('#e6cb88',x-2,86,5,1);p('#a78b56',x-1,85,3,3);}
}
export function drawMug(c,{x,y}){
 const p=(col,dx,dy,w,h)=>rect(c,col,x+dx,y+dy,w,h);
 ellipse(c,x+2,y+1,6,3,'#805335');ellipse(c,x+2,y,5,2,'#c5a06b');
 p(WOOD.outline,0,-7,7,8);p('#aa7347',1,-6,5,6);p('#d5ad72',1,-6,1,5);
 p('#dfc18a',1,-7,5,2);p('#6c4c38',2,-7,3,1);p(WOOD.dark,7,-5,3,4);p('#c4975e',7,-4,2,2);
}
export function drawBook(c,{x,y,w,h}){
 const p=(col,dx,dy,width,height)=>rect(c,col,x+dx,y+dy,width,height);
 p('#432f2a',0,1,w,h-1);p('#d4b983',1,1,w-2,h-2);
 p('#eddbad',1,0,7,h-2);p('#f4e1b5',8,0,7,h-2);p('#9b8053',7,1,1,h-2);
 for(const dy of [1,3,5]){p('#b19a76',2,dy,4,1);p('#b19a76',9,dy,4,1);}
 p('#a75043',8,h-2,1,2);
}
export function drawProps(c){
 drawScreen(c);drawMug(c,PROP_LAYOUT.gmMug);drawMug(c,PROP_LAYOUT.playerMug);drawBook(c,PROP_LAYOUT.book);
 const p=(col,x,y,w,h)=>rect(c,col,x,y,w,h);
 p('#50302b',149,125,6,6);p('#b75f50',150,126,4,4);p('#e99176',150,126,3,1);p('#ffe9b3',151,127,1,1);p('#ffe9b3',153,129,1,1);
 p('#68553b',157,132,5,5);p('#dcc59a',158,133,3,3);p('#7b6546',159,134,1,1);
}
