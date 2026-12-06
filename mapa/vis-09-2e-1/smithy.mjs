// VIS-09.2E.1 — layer 1 only. Functional massing with independent depth and physical footprints.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {BUILDINGS} from './urban.mjs';
export const SPEC=Object.freeze({x:90,y:97,w:17,h:10,door:[98,108],hearthAxis:104});
export const MODULES=Object.freeze([
 Object.freeze({id:'wood',x:0,y:5,w:3,h:5,kind:'building'}),
 Object.freeze({id:'shop',x:4,y:0,w:6,h:10,kind:'building'}),
 Object.freeze({id:'forge',x:10,y:1,w:7,h:7,kind:'building'}),
 Object.freeze({id:'anvil',x:12,y:8,w:1,h:1,kind:'plaza'})
]);
export const WORK=Object.freeze({x:103,y:105});
export const APRON=Object.freeze({x:10,y:8,w:7,h:2});
export const contains=(a,x,y)=>x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h;
export const occupied=(x,y)=>MODULES.some(a=>contains(a,x,y));
export const keepDecoration=a=>a.owner!=='toren'&&!(a.cellX>=89&&a.cellX<=108&&a.cellY>=96&&a.cellY<=107);
export function smithyNavigation(nav,original,mode,enabled=true){
 if(!enabled)return nav;
 const m=nav.village,o=original.village,cells=m.cells.slice();
 for(let y=0;y<SPEC.h;y++)for(let x=0;x<SPEC.w;x++){
  if(occupied(x,y))continue;
  const wx=SPEC.x+x,wy=SPEC.y+y,i=(wy-m.y)*m.w+wx-m.x,j=(wy-o.y)*o.w+wx-o.x;
  if(m.owns(wx,wy)&&cells[i]===T.building&&o.cells[j]===T.building)cells[i]=T.grass;
 }
 return {...nav,village:{...m,cells}};
}
export function smithyLayers(layers){
 return layers.flatMap(a=>a.id!=='toren'?[a]:MODULES.map(m=>{
  const x=(a.lot.x+m.x)*TILE,y=(a.lot.y+m.y)*TILE,w=m.w*TILE,h=m.h*TILE;
  return {...a,id:'toren-'+m.id,kind:m.kind,module:m.id,x,y,w,h,base:y+h,lot:{...a.lot,x:a.lot.x+m.x,y:a.lot.y+m.y,w:m.w,h:m.h}};
 }));
}
const r=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
function poly(c,col,pts){const lo=Math.min(...pts.map(q=>q[1])),hi=Math.max(...pts.map(q=>q[1]));for(let y=lo;y<hi;y+=.5){const xs=[];for(let i=0;i<pts.length;i++){const [a,b]=pts[i],[d,e]=pts[(i+1)%pts.length];if((b<=y+.25&&e>y+.25)||(e<=y+.25&&b>y+.25))xs.push(a+(d-a)*(y+.25-b)/(e-b));}xs.sort((a,b)=>a-b);for(let j=0;j+1<xs.length;j+=2){const x=Math.ceil(xs[j]*2)/2,z=Math.ceil(xs[j+1]*2)/2;if(z>x)r(c,col,x,y,z-x,.5);}}}
const C={edge:'#463a31',wall:'#b4a28b',wallShade:'#8c7d69',roof:'#526b7a',roofDark:'#3b505e',beam:'#74563e',recess:'#403932',stone:'#8a8171',opening:'#2c2926'};
export function paintApron(c,mode='h',season='spring'){
 const x=(SPEC.x+APRON.x)*TILE,y=(SPEC.y+APRON.y)*TILE,w=APRON.w*TILE,h=APRON.h*TILE;
 r(c,season==='winter'?'#b7baac':'#b9a582',x,y,w,h);
 r(c,'#88795f',x,y,w,.5);
 if(mode==='plan'){r(c,'#d7c69c',(WORK.x+.25)*TILE,(WORK.y+.25)*TILE,4,4);}
}
export function paintModule(c,a,mode='h'){
 const {x,y,w,h,module:id}=a;
 if(mode==='plan'){
  r(c,C.edge,x,y,w,h);r(c,id==='wood'?'#b7986c':id==='shop'?'#9eadaf':id==='forge'?'#b48766':'#535d62',x+.5,y+.5,w-1,h-1);
  return true;
 }
 if(id==='wood'){
  r(c,C.edge,x+1,y+13,w-2,h-13);r(c,C.recess,x+3,y+17,w-6,h-19);
  // Low roof proxy; final geometry and material are layer 2.
  poly(c,C.roof,[[x,y+15],[x+w/2,y+4],[x+w,y+15],[x+w,y+18],[x,y+18]]);
  r(c,C.beam,x+1,y+18,3,h-18);r(c,C.beam,x+w-4,y+18,3,h-18);
  r(c,C.beam,x+4,y+h-3,w-8,2);
  // Simple stock marker, not final log art.
  r(c,'#9a7950',x+5,y+h-15,w-10,11);r(c,'#6b5038',x+5,y+h-9,w-10,1);
 }else if(id==='shop'){
  r(c,C.edge,x,y+40,w,h-40);r(c,C.wall,x+2,y+42,w-4,h-44);
  r(c,C.wallShade,x+2,y+h-6,w-4,4);
  poly(c,C.roof,[[x,y+41],[x,y+4],[x+w/2,y-16],[x+w/2,y+21]]);
  poly(c,C.roofDark,[[x+w/2,y-16],[x+w,y+4],[x+w,y+41],[x+w/2,y+21]]);
  poly(c,C.wall,[[x,y+41],[x+w/2,y+21],[x+w,y+41]]);
  r(c,C.beam,x,y+41,w,2);
  // Door and two windows are size/location placeholders only.
  r(c,C.edge,x+29,y+h-24,14,24);r(c,C.beam,x+30,y+h-23,12,22);
  r(c,C.edge,x+7,y+h-30,17,13);r(c,'#d2b582',x+9,y+h-28,13,9);
  r(c,C.edge,x+19,y+30,10,7);r(c,'#d2b582',x+20,y+31,8,5);
 }else if(id==='forge'){
  // Open working bay; slab and posts establish space, not final assets.
  r(c,C.edge,x,y+19,w,h-19);r(c,C.recess,x+2,y+22,w-4,h-24);
  r(c,C.stone,x+3,y+h-5,w-6,4);
  r(c,C.roofDark,x,y+3,w,17);r(c,C.roof,x+1,y+4,w-2,15);r(c,C.edge,x,y+19,w,3);
  const axis=(SPEC.hearthAxis+.5)*TILE;
  r(c,C.stone,axis-6,y-12,12,31);r(c,C.wallShade,axis+3,y-12,3,31);
  r(c,C.edge,axis-7,y-14,14,3);r(c,C.stone,axis-6,y-14,12,2);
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
