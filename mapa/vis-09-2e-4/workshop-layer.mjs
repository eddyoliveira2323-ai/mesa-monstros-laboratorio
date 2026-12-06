// VIS-09.2E.4 — cold workshop structure; static, no texture noise or animated fire.
// Coordinates are local logical pixels. All drawing stays below the approved roof.
export const BAY=Object.freeze({width:56,height:56,roofBottom:22,axis:36});
export const HEARTH=Object.freeze({axis:36,left:22,right:50,top:28,bottom:51,openingLeft:27,openingRight:45,openingTop:33,openingBottom:49,centerY:42});
export const STATIONS=Object.freeze({bench:Object.freeze({x:4,y:37,w:16,h:12}),rack:Object.freeze({x:5,y:27,w:14,h:8}),side:Object.freeze({x:50,y:39,w:3,h:10})});
const C={ink:'#372d28',back:'#403831',shadow:'#302922',floor:'#968875',floorDark:'#6c6154',wood:'#77563d',woodLight:'#a77e53',woodDark:'#4d382c',stone:'#8e8170',stoneLight:'#b0a18c',stoneDark:'#63594e',metal:'#49575d',metalLight:'#a6b0ad',cold:'#241e1c'};
const r=(c,col,x,y,w,h)=>{if(w>0&&h>0){c.fillStyle=col;c.fillRect(x,y,w,h);}};
function timber(c,x,y,w,h){r(c,C.ink,x,y,w,h);r(c,C.wood,x+.5,y+.5,w-1,h-1);r(c,C.woodLight,x+.5,y+.5,w-1,.5);r(c,C.woodDark,x+w-1,y+.5,.5,h-1);}
function brace(c,x1,y1,x2,y2){
 const n=Math.ceil(Math.hypot(x2-x1,y2-y1)*2);
 for(let j=0;j<=n;j++){const x=Math.round((x1+(x2-x1)*j/n)*2)/2,y=Math.round((y1+(y2-y1)*j/n)*2)/2;r(c,C.ink,x,y,2.5,2.5);r(c,C.wood,x+.5,y+.5,1.5,1.5);}
}
export function paintHearth(c){
 const h=HEARTH;
 // Stone flue continues below the roof along the existing chimney axis.
 r(c,C.stoneDark,30,22,12,11);r(c,C.stone,30.5,22,9.5,11);
 r(c,C.stoneLight,31,26,9,.5);r(c,C.stoneDark,35,26.5,.5,4);
 // Broad masonry body and a genuinely recessed semicircular mouth.
 r(c,C.ink,h.left,h.top,h.right-h.left,h.bottom-h.top);
 for(let y=28.5;y<51;y+=.5)for(let x=22.5;x<49.5;x+=.5){
  const dx=x+.25-h.axis,dy=y+.25-h.centerY;
  const d=dy<0?Math.hypot(dx,dy):Math.abs(dx);
  let col=C.stone;
  if(d<9&&y+.25>=h.openingTop&&y+.25<h.openingBottom){
   col=d>8?C.ink:d>7?C.shadow:C.cold;
  }else if(d>=9&&d<13&&y<49){
   const a=Math.atan2(-dy,dx),k=a/(Math.PI/9);
   const joint=dy<0?Math.abs(k-Math.round(k))<.055:((y-42)%4<.5);
   col=joint?C.stoneDark:d>12?C.stoneDark:d<9.7?C.stoneLight:(x<36?C.stoneLight:C.stone);
  }else{
   const row=Math.floor((y-28.5)/4),u=(x-22.5+(row%2)*3)%6;
   col=(y-28.5)%4<.5||u<.5?C.stoneDark:(x>46?C.stoneDark:C.stone);
  }
  r(c,col,x,y,.5,.5);
 }
 // Separate hearth sill; empty ash bed, never a baked flame.
 r(c,'#56483e',27.5,48,17,1);r(c,'#746659',28,48,16,.5);
 r(c,C.ink,21.5,50,29,2.5);r(c,C.stone,22,50.5,28,1.5);r(c,C.stoneLight,22,50.5,28,.5);
}
export function paintWorkshop(c){
 // Remove the prior flat wall/placeholder furniture under the eave, without touching roof pixels.
 r(c,C.ink,0,22,56,34);r(c,C.back,3,24,50,27);
 r(c,C.shadow,3,24,50,3);r(c,'#50453a',3,27,2,24);
 for(const y of [30,35,40,45])r(c,'#352e28',5,y,48,.5);
 r(c,C.floorDark,0,51,56,5);r(c,C.floor,1,51.5,54,3.5);r(c,'#b1a18a',1,51.5,54,.5);
 // Work bench on the left, rack behind; reserve the front edge for circulation in a later phase.
 const q=STATIONS.bench;
 timber(c,q.x+1,q.y+2,3,10);timber(c,q.x+q.w-4,q.y+2,3,10);
 timber(c,q.x+1,q.y+9,q.w-2,2);timber(c,q.x,q.y,q.w,3);
 r(c,C.ink,5,27,14,2);r(c,C.wood,5.5,27.5,13,1);
 // Three restrained functional tool silhouettes; elaborate props are layer 5.
 r(c,C.metalLight,7,29,1,5);r(c,C.metal,5.5,29,4,1.5);
 r(c,C.woodLight,12,30,1,5);r(c,C.metalLight,10.5,29,4,1.5);
 r(c,C.metalLight,16,29,1,5);r(c,C.metal,15,33,3,1);
 paintHearth(c);
 // Right-hand ledge and connected load-bearing braces.
 timber(c,50,39,3,10);
 brace(c,1,30,8,22.5);brace(c,52,30,45,22.5);
 timber(c,0,22,56,3);timber(c,0,25,3,29);timber(c,53,25,3,29);
 for(const x of [0,53]){r(c,C.ink,x,53,3,3);r(c,C.stone,x+.5,53.5,2,2);}
}
export function paintAnvil(c){
 // Exterior anvil has its own footprint and depth order. No pixel protrudes into Toren's standing cell.
 r(c,'#554339',2,4.5,4,3.5);r(c,'#8d6847',2.5,5,2.5,2.5);
 r(c,'#323b3f',2,3.5,4,1.5);r(c,'#343e44',3,2.5,2,2);
 r(c,'#344047',.5,1,7,1.5);r(c,C.metalLight,.5,1,7,.5);
 r(c,'#65747a',1,2.5,6,.5);r(c,'#a6b0ad',3,3.5,.5,1);
}
