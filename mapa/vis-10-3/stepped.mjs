// VIS-10.3 — option D: stepped slate roof, raised central hall and guard facade.
import {MASS} from '../vis-10-1/guard.mjs';
export const DESIGN=Object.freeze({width:96,height:72,top:-28,center:Object.freeze({x:30,w:44,top:-8,eave:6}),wings:Object.freeze({eave:33}),door:MASS.door,crest:Object.freeze({x:46,y:22,w:12,h:15})});
const C={ink:'#403b35',stone:'#a29b8b',shade:'#78766b',light:'#bcb29e',seam:'#858174',beam:'#58483b',wood:'#795e44',metal:'#4f585b',brass:'#bd9b5e',cloth:'#405e76'};
const r=(c,col,x,y,w,h)=>{if(w>0&&h>0){c.fillStyle=col;c.fillRect(x,y,w,h);}};
const mod=(x,n)=>(x%n+n)%n;
function poly(c,col,pts){
 const min=Math.min(...pts.map(p=>p[1])),max=Math.max(...pts.map(p=>p[1]));
 for(let y=min;y<max;y+=.5){const xs=[];for(let k=0;k<pts.length;k++){const [a,b]=pts[k],[d,e]=pts[(k+1)%pts.length];if((b<=y+.25&&e>y+.25)||(e<=y+.25&&b>y+.25))xs.push(a+(d-a)*(y+.25-b)/(e-b));}
 xs.sort((a,b)=>a-b);for(let k=0;k+1<xs.length;k+=2){const x=Math.ceil(xs[k]*2)/2,z=Math.ceil(xs[k+1]*2)/2;r(c,col,x,y,z-x,.5);}}
}
function wall(c,x,y,w,h,dark=false){
 r(c,C.ink,x,y,w,h);r(c,dark?'#969184':C.stone,x+1,y+1,w-2,h-2);
 r(c,C.shade,x+1,y+1,w-2,2);
 for(let j=5;j<h-1;j+=6){r(c,C.seam,x+1,y+j,w-2,.5);
  const offset=j%12===5?5:10;
  for(let k=offset;k<w-2;k+=13)r(c,C.seam,x+k,y+j+.5,.5,Math.min(5.5,h-j-1.5));
 }
}
function roof(c,x,y,w,h,hip,season){
 const snow=season==='winter',p=snow?['#a7b7ba','#bac7c7','#d2dcd9','#829399']:['#4b6371','#59727f','#718995','#374d5b'];
 // A true trapezoidal roof plane, with alternating rectangular slate courses.
 for(let yy=0;yy<h;yy+=.5){
  const edge=Math.ceil(hip*Math.max(0,1-(yy+.25)/(h-3))*2)/2;
  for(let xx=edge;xx<w-edge;xx+=.5){
   const row=Math.floor(yy/4),v=mod(yy,4),u=mod(xx+(row%2)*4,8);
   let col=v===0||u===0&&v>=1?p[3]:v===.5?p[2]:v===3.5?p[0]:p[1];
   if(xx<edge+1||xx>=w-edge-1)col=p[3];r(c,col,x+xx,y+yy,.5,.5);
  }
 }
 r(c,p[3],x+hip,y,w-2*hip,1);r(c,p[2],x+hip,y+.5,w-2*hip,.5);
 r(c,C.ink,x,y+h-2,w,2);r(c,'#957452',x,y+h-2,w,.5);
}
function pier(c,x,y,h){
 r(c,C.shade,x,y,5,h);r(c,C.light,x+.5,y,.75,h);
 for(let j=5;j<h;j+=7)r(c,'#676459',x,y+j,5,.5);
 r(c,'#69675d',x-.5,y+h-3,6,3);r(c,C.light,x-.5,y+h-3,6,.5);
}
function window(c,x,y,w,h){
 r(c,'#69675f',x-1,y-1,w+2,h+2);r(c,'#c1b8a4',x-1,y-1,w+2,.75);
 r(c,'#373d40',x,y,w,h);r(c,'#71848b',x+1,y+1,w-2,h-2);
 r(c,'#a6b9bd',x+1,y+1,.5,h-2);r(c,'#4b5354',x+w/2-.5,y+1,1,h-2);
 r(c,'#4b5354',x+1,y+h/2-.5,w-2,1);
 r(c,'#b2aa97',x-2,y+h, w+4,1);r(c,'#6c695f',x-2,y+h+1,w+4,.5);
}
function emblem(c){
 const x=46,y=22;
 poly(c,C.ink,[[x,y],[x+12,y],[x+12,y+8],[x+6,y+15],[x,y+8]]);
 poly(c,C.cloth,[[x+1,y+1],[x+11,y+1],[x+11,y+8],[x+6,y+13],[x+1,y+8]]);
 // A provisional shield and sword emblem, not a canonical faction crest.
 r(c,C.brass,x+5.5,y+2,1,7);r(c,C.brass,x+3.5,y+7,5,1);r(c,'#e0c391',x+5.5,y+9,1,2);
}
export function paintLocal(c,season='spring'){
 // Lower hall and roof remain continuous behind the taller central block.
 wall(c,0,28,96,44);
 roof(c,0,0,96,33,9,season);
 // Upper hall is structurally continuous down to the entrance. No detached tower.
 wall(c,30,-3,44,75);
 roof(c,27,-28,50,34,9,season);
 // Recessed overlap/shadow at the meeting of the three volumes.
 r(c,'#50483e',28,7,2,26);r(c,'#50483e',74,7,2,26);
 pier(c,1,34,34);pier(c,90,34,34);pier(c,31,7,61);pier(c,68,7,61);
 window(c,16,44,8,12);window(c,78,44,8,12);
 window(c,47,9,10,10);
 emblem(c);
 // Stone lintel and reinforced double door; same center, height and threshold as A/B.
 const d=DESIGN.door;
 r(c,'#77746a',d.x-3,d.y-4,d.w+6,4);r(c,C.light,d.x-3,d.y-4,d.w+6,.75);
 r(c,C.ink,d.x-2,d.y-1,d.w+4,d.h+1);
 r(c,C.wood,d.x,d.y,d.w,d.h);
 for(let x=d.x+2;x<d.x+d.w;x+=3.5)r(c,'#594532',x,d.y+1,.5,d.h-1);
 r(c,'#46372b',d.x+d.w/2-.5,d.y,1,d.h);
 for(const y of [d.y+4,d.y+15]){r(c,C.metal,d.x+1,y,d.w/2-2,1.5);r(c,C.metal,d.x+d.w/2+1,y,d.w/2-2,1.5);}
 r(c,C.brass,d.x+5.5,d.y+12,1,1.5);r(c,C.brass,d.x+9.5,d.y+12,1,1.5);
 // Foundation stops at the existing lot and leaves the entry unobstructed.
 for(const [x,w] of [[0,d.x-2],[d.x+d.w+2,96-d.x-d.w-2]]){
  r(c,'#6c6a60',x,68,w,4);r(c,'#b0a795',x,68,w,.75);
 }
}
