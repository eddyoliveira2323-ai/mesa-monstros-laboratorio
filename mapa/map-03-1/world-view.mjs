// MAP-00.1 — elevated orthographic world rendering, no change to MAP-00 collisions.
import {TILE,T,LOTS} from '../map-01-5-1/model.mjs';
import {tile,walkable} from '../map-01-5-1/regions.mjs';
import {buildingsFor} from '../map-02-10/urban.mjs';
export const EXPLORE_ZOOM=2.5;
export const SPRITE_SCALE=.5;
export const GROUND_COLORS=['#829e60','#c5ae7a','#608e9e','#4d819c','#deca98','#8c9d63','#829e60','#99734b','#9b754c','#d6c39a','#ae8457','#a0b57a'];
const hash=(x,y)=>((Math.imul(x+17,73856093)^Math.imul(y+9,19349663))>>>0)%101;
const r=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
function oval(c,col,x,y,rx,ry){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
function poly(c,col,p){c.fillStyle=col;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}

export function layersFor(map){
 const result=buildingsFor(map).map(l=>({kind:'building',id:l.id,base:(l.y+l.h)*TILE,lot:l,x:l.x*TILE,y:l.y*TILE,w:l.w*TILE,h:l.h*TILE}));
 for(let y=map.y;y<map.y+map.h;y++)for(let x=map.x;x<map.x+map.w;x++)if(map.owns(x,y)&&tile(map,x,y)===T.tree&&!(Math.hypot(x-87,y-74)<=3.1))result.push({kind:'tree',id:'tree-'+x+'-'+y,x:(x+.5)*TILE,y:(y+1)*TILE,base:(y+1)*TILE,variant:hash(x,y)%3});
 if(map.id==='village')result.push({kind:'oak',id:'oak',x:87.5*TILE,y:77*TILE,base:77*TILE},{kind:'well',id:'well',x:80*TILE,y:80*TILE,base:80*TILE});
 return result;
}
export function orderedLayers(layers,pos){return [...layers,{kind:'actor',id:'actor',base:pos.y*TILE}].sort((a,b)=>a.base-b.base||(a.id==='actor'?1:b.id==='actor'?-1:a.id.localeCompare(b.id)));}
export function drawGround(c,map,collision=false){
 for(let y=map.y;y<map.y+map.h;y++)for(let x=map.x;x<map.x+map.w;x++){
  if(!map.owns(x,y))continue;
  const t=tile(map,x,y),px=x*TILE,py=y*TILE,n=hash(x,y);r(c,GROUND_COLORS[t],px,py,8,8);
  if([T.grass,T.building,T.tree,T.reserve].includes(t)){
   if(n<32){r(c,'#729052',px+1,py+5,3,1);r(c,'#a0b66f',px+3,py+3,1,2);}if(n<7){r(c,'#d5c477',px+5,py+2,1,1);}
  }else if(t===T.path||t===T.plaza){
   if(n<40)r(c,t===T.path?'#b29a69':'#bda981',px+2,py+5,2,1);
   if(t===T.plaza){r(c,'#c0ae88',px,py+7,8,1);r(c,'#c0ae88',px+(y%2?4:0),py,1,7);}
  }else if(t===T.river||t===T.sea){
   if(n<30){r(c,'#92b9c2',px+1,py+3,5,1);r(c,'#79a5b4',px+3,py+4,4,1);}
   const wet=(a,b)=>[T.river,T.sea].includes(map.edgeTile(a,b));if(!wet(x,y-1))r(c,'#a4c8c5',px,py,8,1);if(!wet(x,y+1))r(c,'#a4c8c5',px,py+7,8,1);if(!wet(x-1,y))r(c,'#a4c8c5',px,py,1,8);if(!wet(x+1,y))r(c,'#a4c8c5',px+7,py,1,8);
  }else if(t===T.sand){if(n<22)r(c,'#c9b77f',px+2,py+3,2,1);}
  else if(t===T.field){r(c,'#765639',px,py+6,8,2);r(c,'#b28b59',px,py+1,8,1);if(n<70){r(c,'#547d45',px+3,py+2,2,3);r(c,'#9fb75d',px+2,py+2,4,1);}}
  else if(t===T.bridge||t===T.pier){r(c,'#735438',px,py+7,8,1);r(c,'#c3a26a',px,py+1,8,1);}
  if(collision&&!walkable(map,x,y))r(c,'#a94a47',px+3,py+3,2,2);
 }
}
const styles={farm:['#a46746','#d4bd92'],lia:['#8a6947','#c3a477'],lidia:['#627e53','#c2bd8d'],cora:['#9b5947','#d9c099'],aldren:['#7a7d71','#c4bfa8'],nilo:['#9a704c','#e0c699'],elian:['#677d7d','#c6b999'],residences:['#96674e','#d1b38b'],'home-a':['#96674e','#d1b38b'],'home-b':['#788269','#d4bd9b'],warehouse:['#89704e','#b49b74'],elysia:['#617e53','#d5d0ad'],helena:['#686e78','#b8b6a4'],toren:['#5e6264','#a7a393'],torenhome:['#9e694b','#d0b08a'],bento:['#9f7350','#c7ad7b'],marta:['#946449','#c0a278'],marina:['#6e8990','#d2c6a6'],kael:['#6a6946','#ae9671'],mine:['#717775','#a6aa9d']};
function building(c,l){
 const x=l.x*TILE,y=l.y*TILE,w=l.w*TILE,b=(l.y+l.h)*TILE,[roof,wall]=styles[l.id]||styles.farm,mid=x+w/2;
 // Front wall at footprint base; roof extends above footprint, like the existing farm renderer.
 const front=Math.min(22,Math.round(l.h*TILE*.38)),eave=b-front,peak=y-15;
 oval(c,'#65774a',mid+3,b+1,w*.52,5);
 if(l.id==='mine'){poly(c,'#515953',[[x-3,b],[x+3,y+3],[mid-11,peak],[mid+16,peak+7],[x+w+3,b]]);poly(c,'#8c9488',[[x+4,y+9],[mid-11,peak],[mid+7,y+8],[mid-4,b-8],[x+8,b-3]]);r(c,'#303632',mid-12,b-29,24,29);r(c,'#614a35',mid-15,b-31,4,31);r(c,'#927451',mid+11,b-31,4,31);r(c,'#a58557',mid-15,b-32,30,4);return;}
 r(c,'#574735',x,b-front,w,front);r(c,wall,x+2,eave+1,w-4,front-3);r(c,'#8b765a',x+2,b-5,w-4,3);
 for(let xx=x+3;xx<x+w-2;xx+=Math.max(15,Math.floor(w/4)))r(c,'#78583e',xx,eave,2,front-3);
 const side=l.ex<l.x?'left':l.ex>=l.x+l.w?'right':l.ey<l.y?'north':'south';const doorX=Math.max(x+8,Math.min(x+w-8,l.ex*TILE+4));
 r(c,'#5c4835',doorX-5,b-17,10,17);r(c,'#9a724a',doorX-3,b-16,6,15);r(c,'#ead39a',doorX+2,b-8,1,1);
 for(let xx=x+10;xx<x+w-8;xx+=20){if(Math.abs(xx-doorX)<12)continue;r(c,'#634f3b',xx-5,eave+4,10,10);r(c,'#8eb0b1',xx-3,eave+5,6,7);r(c,'#d8d8bc',xx-3,eave+5,6,1);r(c,'#705b45',xx,eave+5,1,7);r(c,'#cdb18a',xx-6,eave+14,12,2);}
 poly(c,'#504238',[[x-5,eave+1],[x-5,y+6],[mid,peak-3],[x+w+5,y+6],[x+w+5,eave+1]]);
 poly(c,roof,[[x-3,eave-2],[x-3,y+7],[mid,peak],[x+w+3,y+7],[x+w+3,eave-2]]);
 poly(c,'#ffffff18',[[x-3,eave-2],[x-3,y+7],[mid,peak],[mid,eave-2]]);
 for(let yy=y+10;yy<eave-1;yy+=5){r(c,'#49372b22',x-1,yy,w+2,1);for(let xx=x+((yy%2)?3:8);xx<x+w;xx+=12)r(c,'#e7bc7629',xx,yy+1,6,1);}
 r(c,'#bb9971',x-5,eave-3,w+10,2);r(c,'#624a37',x-5,eave,w+10,2);
 if(l.id==='cora'||l.id==='toren'||l.id==='farm'){r(c,'#6e665c',x+w-18,y-8,8,17);r(c,'#a19a86',x+w-19,y-10,10,3);}
 if(l.id==='elysia'){r(c,'#465d3c',mid-8,eave+2,16,10);r(c,'#d9e4bb',mid-1,eave+3,2,7);r(c,'#d9e4bb',mid-4,eave+5,8,2);}
 if(side!=='south'){const ex=l.ex*TILE+4,ey=l.ey*TILE+4;r(c,'#e2c991',ex-3,ey-3,6,6);r(c,'#796141',ex-2,ey-2,4,4);}
}
function tree(c,a){
 const big=a.kind==='oak',s=big?2.5:1,x=a.x,y=a.y;
 oval(c,'#657d4b',x+3*s,y,12*s,4*s);
 r(c,'#59452f',x-2*s,y-18*s,5*s,18*s);r(c,'#a17b4d',x-1*s,y-16*s,2*s,15*s);
 for(const [dx,dy,rx,ry] of [[-6,-15,9,9],[7,-16,9,10],[0,-25,10,11],[0,-14,12,9]])oval(c,'#40663a',x+dx*s,y+dy*s,rx*s,ry*s);
 for(const [dx,dy,rx,ry] of [[-6,-19,7,7],[5,-24,7,8],[-1,-28,7,7],[5,-15,7,7]])oval(c,a.variant===1?'#6f914c':'#648849',x+dx*s,y+dy*s,rx*s,ry*s);
 oval(c,'#8aa65b',x-5*s,y-28*s,5*s,3*s);oval(c,'#78974e',x+4*s,y-23*s,4*s,3*s);
}
function naturalTree(c,a){
 const x=a.x,y=a.y,v=a.variant||0;
 oval(c,'#526c424f',x+5,y+1,13,4);
 r(c,'#5e4731',x-3,y-19,6,19);r(c,'#a58151',x-1,y-17,2,16);r(c,'#735637',x-5,y-2,10,2);
 const base=v===2?'#365f3b':'#3e693b',mid=v===1?'#73984b':v===2?'#557f48':'#658b47',light=v===1?'#a2b863':'#8eae5d';
 if(v===2){poly(c,base,[[x,y-42],[x-11,y-24],[x-6,y-24],[x-16,y-12],[x+16,y-12],[x+6,y-24],[x+11,y-24]]);poly(c,mid,[[x,y-39],[x-9,y-24],[x-4,y-24],[x-12,y-15],[x+2,y-15],[x+6,y-24]]);r(c,light,x-2,y-31,3,2);}
 else{
 for(const [dx,dy,rx,ry] of [[-7,-17,10,9],[7,-18,10,10],[0,-28,11,11],[0,-14,13,8]])oval(c,base,x+dx,y+dy,rx,ry);
 for(const [dx,dy,rx,ry] of [[-7,-22,7,7],[6,-25,7,9],[-2,-31,8,7],[5,-16,8,6],[-5,-15,7,6]])oval(c,mid,x+dx,y+dy,rx,ry);
 for(const [dx,dy] of [[-7,-28],[-1,-35],[5,-29],[-9,-20],[3,-19]]){r(c,light,x+dx,y+dy,4,1);r(c,light,x+dx+1,y+dy-1,2,1);}
 }
}
function well(c,a){oval(c,'#6e7753',a.x,a.y,9,4);r(c,'#7d7e70',a.x-7,a.y-10,14,10);oval(c,'#b5b7a0',a.x,a.y-10,8,4);oval(c,'#527b86',a.x,a.y-10,5,2);r(c,'#68553c',a.x-8,a.y-21,2,13);r(c,'#68553c',a.x+6,a.y-21,2,13);poly(c,'#966849',[[a.x-10,a.y-21],[a.x,a.y-28],[a.x+10,a.y-21]]);}
export function drawDepth(c,layers,pos,sprite,view,w,h,treePainter=null,buildingPainter=null){
 const {x,y,z}=view;
 c.save();c.translate(x,y);c.scale(z,z);c.imageSmoothingEnabled=false;
 const left=-x/z,right=(w-x)/z,top=-y/z,bottom=(h-y)/z;
 let count=0;
 for(const a of orderedLayers(layers,pos)){
  if(a.kind==='actor'){const px=pos.x*TILE,py=pos.y*TILE-(pos.elevation||0);oval(c,'#4e593a88',px,py,5,2);c.drawImage(sprite,px-16*SPRITE_SCALE,py-36*SPRITE_SCALE,32*SPRITE_SCALE,40*SPRITE_SCALE);count++;continue;}
  const ax=a.x,ay=a.kind==='building'?a.y:a.base;if(ax+(a.w||80)<left-16||ax-(a.kind==='building'?8:85)>right||a.base<top-8||ay-(a.kind==='plaza'?144:100)>bottom)continue;
  if(a.kind==='plaza'){if(treePainter)treePainter(c,a);}else if(a.kind==='building'){if(!buildingPainter||!buildingPainter(c,a))building(c,a.lot);}else if(a.kind==='well')well(c,a);else if(a.kind==='oak')tree(c,a);else if(!treePainter||!treePainter(c,a))naturalTree(c,a);count++;
 }
 c.restore();return count;
}
