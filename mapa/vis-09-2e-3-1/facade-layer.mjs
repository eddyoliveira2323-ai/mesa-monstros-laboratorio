// VIS-09.2E.3.1 — connected timber joints and restrained facade relief.
import {ROOF_SPECS,gableBounds} from '../vis-09-2e-2/roof-layer.mjs';
export const FACADE=Object.freeze({
 width:48,height:80,upper:Object.freeze({x:19,y:31,w:10,h:8}),
 window:Object.freeze({x:5,y:50,w:20,h:16}),
 door:Object.freeze({x:29,y:56,w:14,h:24,axis:36})
});
export const JOINTS=Object.freeze({left:Object.freeze([[1,48],[8,41.5]]),right:Object.freeze([[45,48],[38,41.5]]),upperLeft:Object.freeze([[17.5,27],[23,29.5]]),upperRight:Object.freeze([[28.5,27],[23,29.5]])});
const C={ink:'#403229',woodDark:'#523b2b',wood:'#79563c',woodLight:'#ad8052',plaster:'#baa58b',plasterShade:'#9b856d',stone:'#887e70',stoneLight:'#b4a38a',glass:'#bf934e',glassLight:'#e5b96d'};
const r=(c,col,x,y,w,h)=>{if(w>0&&h>0){c.fillStyle=col;c.fillRect(x,y,w,h);}};
function clipped(c,col,x,y,w,h){
 // Clip every half-pixel to the facade, with the existing rake board protected.
 for(let xx=x;xx<x+w;xx+=.5){const [,edge]=gableBounds(ROOF_SPECS.shop,xx+.25);
 const start=Math.max(y,Math.ceil((edge+.75)*2)/2);
 if(start<y+h)r(c,col,xx,start,Math.min(.5,x+w-xx),y+h-start);}
}
function timber(c,x,y,w,h,clip=false){
 const p=clip?clipped:r;
 p(c,C.ink,x,y,w,h);p(c,C.wood,x+.5,y+.5,w-1,h-1);
 p(c,C.woodLight,x+.5,y+.5,w-1,.5);
 p(c,C.woodDark,x+w-1,y+.5,.5,h-1);
}
function diagonal(c,a,b,width=2){
 const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2);
 for(let i=0;i<=n;i++){const t=i/n,x=Math.round((a[0]+(b[0]-a[0])*t)*2)/2,y=Math.round((a[1]+(b[1]-a[1])*t)*2)/2;
 clipped(c,C.ink,x,y,width,width);clipped(c,C.wood,x+.5,y+.5,width-1,width-1);}
}
function window(c,{x,y,w,h},upper=false){
 const p=upper?clipped:r;
 p(c,C.ink,x,y,w,h);p(c,C.wood,x+.5,y+.5,w-1,h-1);
 p(c,'#594c3a',x+1.5,y+1.5,w-3,h-3);
 p(c,C.glass,x+2,y+2,w-4,h-4);
 p(c,C.glassLight,x+2,y+2,w-4,1);
 p(c,'#936c37',x+2,y+2,1,h-4);p(c,'#a47a3d',x+2,y+h-3,w-4,1);
 p(c,C.woodLight,x+.5,y+.5,w-1,.5);
 p(c,C.woodDark,x+w/2-.5,y+2,1,h-4);
 if(!upper)p(c,C.woodDark,x+2,y+h/2-.5,w-4,1);
 p(c,C.ink,x-.5,y+h-1,w+1,1.5);
 p(c,C.woodLight,x,y+h-1,w,.5);
}
export function paintFacade(c){
 // Cover only the front wall and triangle. No final noise or weathering.
 for(let x=.5;x<47.5;x+=.5){const [,edge]=gableBounds(ROOF_SPECS.shop,x+.25);
 const start=Math.ceil((edge+.75)*2)/2;r(c,C.plaster,x,start,.5,41-start);}
 r(c,C.ink,0,41,48,39);r(c,C.plaster,2,44,44,30);
 r(c,C.plasterShade,2,44,44,2.5);
 // King post and diagonal braces terminate at the rake and tie, not in empty plaster.
 timber(c,23,22,2,9,true);
 diagonal(c,...JOINTS.upperLeft,2);diagonal(c,...JOINTS.upperRight,2);
 timber(c,14,29,20,2.5,true);
 window(c,FACADE.upper,true);
 // Horizontal tie and load-bearing posts.
 // Each brace overlaps the upper tie and its outer post. Draw posts last to finish the joint.
 r(c,'#78614c',3,44,41,1.5);
 diagonal(c,...JOINTS.left,2.5);diagonal(c,...JOINTS.right,2.5);
 timber(c,0,41,48,3.5);timber(c,0,44,3.5,30);timber(c,26,44,3,30);timber(c,44,44,4,30);
 r(c,'#ad8052',44.5,45,.75,28);
 // Staggered small blocks; final material weathering remains layer 5.
 r(c,C.ink,0,74,48,6);
 for(const [row,breaks] of [[0,[1,6.5,13,18,25.5,32,38,43,47]],[1,[1,4,10,16,22,28,35,41,47]]]){
  const y=74.5+row*2.5;
  for(let j=0;j<breaks.length-1;j++){const x=breaks[j],w=breaks[j+1]-x-.5;
   r(c,['#887e70','#938574','#a59782'][((j+row*2)%3)],x,y,w,2);
   r(c,'#b4a38a',x,y,w,.5);
  }
 }
 // Wide display window and a fixed sill suggest commercial use, not a new gameplay interaction.
 window(c,FACADE.window);
 // Door threshold aligned with the approved south entrance, not the centre of the building.
 const {x,y,w,h}=FACADE.door;
 r(c,C.ink,x,y,w,h);timber(c,x+.5,y+.5,w-1,h-1);
 r(c,C.woodDark,x+2,y+2,w-4,h-3);
 r(c,'#30251d',x+1.5,y+2,1,h-3);r(c,'#30251d',x+2,y+1.5,w-4,1);
 for(let j=x+2.5;j<x+w-2;j+=2.5){r(c,C.wood,j,y+2.5,2,20);r(c,C.woodLight,j,y+2.5,.5,19);}
 r(c,C.ink,x+2,y+5,w-4,1.5);r(c,C.ink,x+2,y+18,w-4,1.5);
 r(c,'#b9a589',x+w-4,y+12,1.5,1.5);
 timber(c,x-.5,y-1,w+1,2);r(c,C.stoneLight,x,79,w,.5);
}
