// M1.2.4 furniture: original logical coordinates, modular pixel-art layers.
import {ellipse} from '../mesa-m1/scene.mjs';
import {rect} from '../v1.0/palette.mjs';
export const WOOD=Object.freeze({outline:'#342720',dark:'#50372b',shade:'#704a32',base:'#9f6c40',light:'#c29156',edge:'#dfb678'});
const r=(c,col,x,y,w,h)=>rect(c,col,x,y,w,h);
function grain(c,x,y,rx,ry){
 for(let dy=-ry+1;dy<ry;dy+=6){
  const dx=Math.floor((rx-1)*Math.sqrt(1-(dy/ry)**2));
  r(c,'#805333',x-dx,y+dy,dx*2,1);r(c,'#b47c49',x-dx+1,y+dy+1,dx*2-2,1);
  for(let i=0;i<4;i++){const span=4+((i*13+dy+60)%12),left=x-dx+3+Math.floor((dx*2-8)*((i+.35)/4));if(left+span<x+dx-1)r(c,i%2?'#b7814b':'#8c5b36',left,y+dy+3,span,1);}
 }
}
export function shadow(c,x,y,rx,ry){
 c.save();c.globalAlpha=.23;ellipse(c,x,y,rx,ry,'#252a27');c.globalAlpha=.16;ellipse(c,x,y,Math.max(1,rx-4),Math.max(1,ry-2),'#252a27');c.restore();
}
export function drawChair(c,s,front=false){
 const {x,y,dir}=s,back=dir==='up';
 const p=(col,dx,dy,w,h)=>r(c,col,x+dx,y+dy,w,h);
 if(!front){
  shadow(c,x,y+12,15,5);
  for(const dx of [-12,9]){p(WOOD.outline,dx,1,4,13);p(WOOD.shade,dx+1,2,2,10);p(WOOD.light,dx+1,2,1,7);}
  p(WOOD.outline,-14,-4,28,8);p(WOOD.base,-13,-3,26,5);p('#754b39',-10,-3,20,4);p('#956349',-9,-3,18,1);
  if(!back){
   // Tall narrator's chair, behind the body. Carved crest and vertical posts.
   p(WOOD.outline,-15,-26,30,25);p(WOOD.shade,-13,-24,26,22);p('#614c3a',-10,-21,20,18);p('#847051',-9,-20,18,1);
   p(WOOD.base,-14,-25,28,4);p(WOOD.edge,-13,-25,26,1);
   for(const dx of [-14,11]){p(WOOD.dark,dx,-25,3,25);p(WOOD.light,dx,-23,1,20);p(WOOD.edge,dx,-27,3,2);}
   p(WOOD.base,-5,-27,10,3);p(WOOD.edge,-3,-28,6,1);
  }
 }else if(back){
  // Low backrest: preserves head, shoulders and torso above the rail.
  for(const dx of [-13,10]){p(WOOD.outline,dx,-4,3,18);p(WOOD.light,dx+1,-3,1,15);}
  p(WOOD.outline,-14,0,28,8);p(WOOD.base,-13,1,26,6);p(WOOD.edge,-12,1,24,1);
  p(WOOD.shade,-10,4,20,2);p(WOOD.light,-9,3,18,1);
 }else{
  // Armrests beside, never across face or chest.
  for(const dx of [-15,10]){p(WOOD.outline,dx,-7,5,9);p(WOOD.base,dx+1,-6,3,6);p(WOOD.edge,dx,-7,5,1);}
 }
}
export function drawTable(c,t){
 const {x,y,rx,ry}=t;
 shadow(c,x,y+32,rx-5,24);
 // Separate visible legs and the narrow apron rather than a solid dark pedestal.
 for(const dx of [-49,49]){
  r(c,WOOD.outline,x+dx-4,y+18,9,32);r(c,WOOD.dark,x+dx-3,y+20,7,28);
  r(c,WOOD.base,x+dx-2,y+20,3,26);r(c,WOOD.light,x+dx-2,y+21,1,23);
  r(c,WOOD.outline,x+dx-5,y+47,10,3);
 }
 ellipse(c,x,y+7,rx,ry,WOOD.outline);ellipse(c,x,y+5,rx-1,ry-1,WOOD.dark);
 ellipse(c,x,y+3,rx-2,ry-2,WOOD.shade);
 ellipse(c,x,y,rx,ry,WOOD.outline);ellipse(c,x,y-1,rx-2,ry-2,WOOD.edge);
 ellipse(c,x,y-1,rx-5,ry-5,WOOD.shade);ellipse(c,x,y-1,rx-7,ry-7,WOOD.base);
 grain(c,x,y-1,rx-7,ry-7);
 // Rim joinery and small bronze rivets, restricted to wood.
 for(const dx of [-57,57])for(const dy of [-15,15]){r(c,WOOD.dark,x+dx,y+dy,2,2);r(c,'#d8b16c',x+dx,y+dy,1,1);}
 // Campaign board: parchment edge, hand-drawn routes, wooded patches and water.
 ellipse(c,x,y+6,40,22,'#65462f');ellipse(c,x,y+4,39,21,'#e2ca98');
 ellipse(c,x,y+4,36,18,'#879963');ellipse(c,x,y+4,34,16,'#94a36e');
 for(const [dx,dy,n] of [[-25,-2,5],[24,3,4],[-19,12,4],[13,-9,3]]){
  for(let i=0;i<n;i++){const px=x+dx+i*2,py=y+dy+(i%2)*2;r(c,'#61794d',px,py,2,2);r(c,'#b0bd7c',px,py,1,1);}
 }
 for(let i=0;i<17;i++){const dx=i-8,dy=Math.round(Math.sin(i*.48)*2);r(c,'#bead7a',x+dx,y+9+dy,2,1);}
 for(let i=0;i<13;i++){const dx=19+Math.round(Math.sin(i*.55)*2);r(c,'#6b9396',x+dx,y-4+i,2,1);}
}
export function drawProps(c){
 const p=(col,x,y,w,h)=>r(c,col,x,y,w,h);
 // Three-leaf screen, hinged wood frame, green leather and golden ornaments.
 p('#4b362c',164,82,56,12);
 for(const [x,y,w] of [[165,80,17],[182,78,20],[202,80,17]]){
  p(WOOD.outline,x,y,w,14);p(WOOD.light,x+1,y+1,w-2,12);p('#526052',x+2,y+2,w-4,10);p('#65715b',x+3,y+3,w-6,1);
  const mid=x+Math.floor(w/2);p('#cfb274',mid-1,y+5,3,5);p('#e8d09a',mid-2,y+7,5,1);p('#f0d9a0',mid,y+4,1,2);
 }
 for(const x of [182,202]){p('#b99860',x-1,83,2,2);p('#b99860',x-1,88,2,2);}
 for(const [x,y] of [[139,107],[245,109]]){
  ellipse(c,x+2,y+2,6,3,'#805335');ellipse(c,x+2,y+1,5,2,'#c5a06b');
  p(WOOD.outline,x,y-7,7,8);p('#aa7347',x+1,y-6,5,6);p('#d5ad72',x+1,y-6,1,5);
  p('#dfc18a',x+1,y-7,5,2);p('#6c4c38',x+2,y-7,3,1);p(WOOD.dark,x+7,y-5,3,4);p('#c4975e',x+7,y-4,2,2);
 }
 // Open grimoire, two pages with writing and a leather cover.
 p('#432f2a',227,122,15,10);p('#d4b983',228,122,13,9);p('#eddbad',228,121,6,8);p('#f4e1b5',235,121,6,8);p('#9b8053',234,122,1,8);
 for(const y of [123,125,127]){p('#b19a76',229,y,4,1);p('#b19a76',236,y,4,1);}
 // Red die and ivory die, both off the miniature slots.
 p('#50302b',149,125,6,6);p('#b75f50',150,126,4,4);p('#e99176',150,126,3,1);p('#ffe9b3',151,127,1,1);p('#ffe9b3',153,129,1,1);
 p('#68553b',157,132,5,5);p('#dcc59a',158,133,3,3);p('#7b6546',159,134,1,1);
}
