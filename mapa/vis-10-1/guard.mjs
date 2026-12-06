// VIS-10.1 — architectural massing only. Keep the authored lot, paths and navigation.
import {BUILDINGS,TRAINING} from '../vis-09-2e-1/urban.mjs';
import {TILE} from '../map-01-5-1/model.mjs';
const lot=BUILDINGS.find(a=>a.id==='helena');
export const SPEC=Object.freeze({x:lot.x,y:lot.y,w:lot.w,h:lot.h,ex:lot.ex,ey:lot.ey});
export const YARD=TRAINING;
// Local logical pixels; a 96×72 lot, one continuous physical footprint.
// The portico projects visually from the main block, not into the road.
export const MASS=Object.freeze({width:96,height:72,main:Object.freeze({x:0,y:0,w:96,h:67}),front:Object.freeze({x:34,y:36,w:36,h:36}),door:Object.freeze({x:44,y:49,w:16,h:23}),roofTop:-14});
const C={ink:'#403b37',stone:'#9a9485',shade:'#777569',light:'#b7ae9b',base:'#6d6b61',roof:'#526773',roofDark:'#394c59',roofLight:'#647b88',beam:'#5c4838',recess:'#453c34'};
function rect(c,col,x,y,w,h){if(w>0&&h>0){c.fillStyle=col;c.fillRect(x,y,w,h);}}
function poly(c,col,pts){
 const min=Math.min(...pts.map(p=>p[1])),max=Math.max(...pts.map(p=>p[1]));
 for(let y=min;y<max;y+=.5){const xs=[];for(let k=0;k<pts.length;k++){const [a,b]=pts[k],[d,e]=pts[(k+1)%pts.length];if((b<=y+.25&&e>y+.25)||(e<=y+.25&&b>y+.25))xs.push(a+(d-a)*(y+.25-b)/(e-b));}
 xs.sort((a,b)=>a-b);for(let k=0;k+1<xs.length;k+=2){const x=Math.ceil(xs[k]*2)/2,z=Math.ceil(xs[k+1]*2)/2;rect(c,col,x,y,z-x,.5);}}
}
export function paintLocal(c,season='spring'){
 const winter=season==='winter';
 // Broad low stone hall, with a modest central forward entrance bay.
 rect(c,C.ink,0,28,96,44);rect(c,C.stone,1,29,94,42);
 rect(c,C.shade,1,29,94,4);rect(c,C.base,1,67,94,4);
 rect(c,C.light,2,67,92,1);
 // A single long roof with a raised ridge; flat colors intentionally, no final tile pattern.
 poly(c,C.ink,[[0,4],[12,-14],[84,-14],[96,4],[96,33],[0,33]]);
 poly(c,C.roofDark,[[1,5],[13,-13],[83,-13],[95,5],[95,30],[1,30]]);
 poly(c,winter?'#b8c3c1':C.roof,[[2,6],[14,-12],[82,-12],[94,6],[94,19],[2,19]]);
 poly(c,winter?'#d3dcd7':C.roofLight,[[2,6],[14,-12],[82,-12],[94,6],[93,8],[3,8]]);
 rect(c,C.beam,0,30,96,3);
 // Two broad stone wings and strong corner piers; no turret or fortification yet.
 for(const x of [1,89]){
  rect(c,C.shade,x,34,6,33);rect(c,C.light,x+.5,34,1.5,33);rect(c,C.base,x,65,6,3);
 }
 // A roofed entrance projection reads as a small gabled gate, not a residential facade.
 rect(c,C.ink,34,35,36,37);rect(c,C.stone,35,36,34,35);
 poly(c,C.ink,[[32,36],[52,14],[72,36],[72,40],[32,40]]);
 poly(c,winter?'#c5ceca':C.roof,[[33,36],[52,16],[71,36],[71,38],[33,38]]);
 poly(c,C.shade,[[36,39],[52,22],[68,39]]);
 rect(c,C.beam,33,38,38,2);
 for(const x of [35,65]){rect(c,C.base,x,40,4,31);rect(c,C.light,x,40,1,30);}
 // Door and narrow windows indicate function and scale only; final details later.
 const d=MASS.door;
 rect(c,C.ink,d.x-1,d.y-1,d.w+2,d.h+1);rect(c,C.recess,d.x,d.y,d.w,d.h);
 rect(c,'#786047',d.x+1,d.y+1,d.w-2,d.h-1);rect(c,C.beam,d.x+7.5,d.y+1,1,d.h-1);
 for(const x of [16,78]){rect(c,C.base,x-1,44,8,15);rect(c,'#454744',x,45,6,12);rect(c,'#a6b4ae',x+1,46,4,9);rect(c,C.shade,x-2,58,10,2);}
}
export function paintGuard(c,a,mode='a',season='spring'){
 if(a.id!=='helena'||mode!=='a')return false;
 if(a.w!==MASS.width||a.h!==MASS.height)return false;
 paintLocal({set fillStyle(v){c.fillStyle=v;},fillRect(x,y,w,h){c.fillRect(a.x+x,a.y+y,w,h);}},season);
 return true;
}
