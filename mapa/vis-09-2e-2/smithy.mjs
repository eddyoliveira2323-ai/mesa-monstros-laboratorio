// VIS-09.2E.2 — roof layer only; the accepted implantation stays authoritative.
import {paintModule as sketch} from '../vis-09-2e-1/smithy.mjs';
import {paintCover} from './roof-layer.mjs';
export {SPEC,MODULES,WORK,APRON,smithyNavigation,keepDecoration,smithyLayers,paintApron} from '../vis-09-2e-1/smithy.mjs';
const r=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
function poly(c,col,pts){const lo=Math.min(...pts.map(q=>q[1])),hi=Math.max(...pts.map(q=>q[1]));for(let y=lo;y<hi;y+=.5){const xs=[];for(let i=0;i<pts.length;i++){const [a,b]=pts[i],[d,e]=pts[(i+1)%pts.length];if((b<=y+.25&&e>y+.25)||(e<=y+.25&&b>y+.25))xs.push(a+(d-a)*(y+.25-b)/(e-b));}xs.sort((a,b)=>a-b);for(let j=0;j+1<xs.length;j+=2){const x=Math.ceil(xs[j]*2)/2,z=Math.ceil(xs[j+1]*2)/2;if(z>x)r(c,col,x,y,z-x,.5);}}}
const C={edge:'#463a31',wall:'#b4a28b',wallShade:'#8c7d69',roof:'#526b7a',roofDark:'#3b505e',beam:'#74563e',recess:'#403932',stone:'#8a8171',opening:'#2c2926'};

function paintLocal(c,a,season='spring'){
 const {x,y,w,h,module:id}=a;

 if(id==='wood'){
  r(c,C.edge,x+1,y+13,w-2,h-13);r(c,C.recess,x+3,y+17,w-6,h-19);
  poly(c,C.wallShade,[[x,y+15],[x+w/2,y+8],[x+w,y+15]]);
  r(c,C.edge,x,y+15,w,3);r(c,C.beam,x+.5,y+15.5,w-1,1.5);
  paintCover(c,'wood',season);
  r(c,C.beam,x+1,y+18,3,h-18);r(c,C.beam,x+w-4,y+18,3,h-18);
  r(c,C.beam,x+4,y+h-3,w-8,2);
  // Simple stock marker, not final log art.
  r(c,'#9a7950',x+5,y+h-15,w-10,11);r(c,'#6b5038',x+5,y+h-9,w-10,1);
 }else if(id==='shop'){
  r(c,C.edge,x,y+40,w,h-40);r(c,C.wall,x+2,y+42,w-4,h-44);
  r(c,C.wallShade,x+2,y+h-6,w-4,4);
  poly(c,C.wall,[[x,y+41],[x+w/2,y+21],[x+w,y+41]]);
  paintCover(c,'shop',season);
  r(c,C.beam,x,y+41,w,2);
  // Door and two windows are size/location placeholders only.
  r(c,C.edge,x+29,y+h-24,14,24);r(c,C.beam,x+30,y+h-23,12,22);
  r(c,C.edge,x+7,y+h-30,17,13);r(c,'#d2b582',x+9,y+h-28,13,9);
  r(c,C.edge,x+19,y+30,10,7);r(c,'#d2b582',x+20,y+31,8,5);
 }else if(id==='forge'){
  // Open working bay; slab and posts establish space, not final assets.
  r(c,C.edge,x,y+19,w,h-19);r(c,C.recess,x+2,y+22,w-4,h-24);
  r(c,C.stone,x+3,y+h-5,w-6,4);
  paintCover(c,'forge',season);
  const axis=x+36;
  // Broad cold hearth; temporary geometric outline and dark opening.
  poly(c,C.stone,[[axis-13,y+h-6],[axis-13,y+35],[axis-8,y+28],[axis+8,y+28],[axis+13,y+35],[axis+13,y+h-6]]);
  poly(c,C.opening,[[axis-9,y+h-7],[axis-9,y+36],[axis-5,y+32],[axis+5,y+32],[axis+9,y+36],[axis+9,y+h-7]]);
  r(c,C.beam,x+4,y+32,10,3);r(c,C.beam,x+w-11,y+42,7,3);
  r(c,C.beam,x,y+22,3,h-22);r(c,C.beam,x+w-3,y+22,3,h-22);
 }else if(id==='anvil'){
  r(c,C.beam,x+2,y+4,4,4);r(c,'#30383c',x+1,y+2,6,2);
  r(c,'#8d979a',x+.5,y+1,7,.75);r(c,'#4d585c',x+3,y+4,2,1);
 }else return false;
 return true;
}

const cache=new Map();
export function paintModule(c,a,mode='i',season='spring'){
 if(mode!=='i'||a.module==='anvil')return sketch(c,a,mode);
 const key=a.module+':'+season,top=16;
 if(typeof document==='undefined'||!c.drawImage){
  // Pure adapter for tests or non-browser renderers, with local geometry translated.
  const local={set fillStyle(v){c.fillStyle=v;},fillRect(x,y,w,h){c.fillRect(a.x+x,a.y+y,w,h);}};
  return paintLocal(local,{...a,x:0,y:0},season);
 }
 let img=cache.get(key);
 if(!img){img=document.createElement('canvas');img.width=a.w*2;img.height=(a.h+top)*2;
  const g=img.getContext('2d');g.scale(2,2);g.translate(0,top);paintLocal(g,{...a,x:0,y:0},season);cache.set(key,img);
 }
 c.save();c.imageSmoothingEnabled=false;c.drawImage(img,a.x,a.y-top,a.w,a.h+top);c.restore();return true;
}
