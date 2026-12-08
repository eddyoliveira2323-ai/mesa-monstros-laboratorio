// VIV-01 — Viveiro de Lídia. Nursery shop, not a new greenhouse mechanic.
import {rect,poly,beam,plaster,stone,roof,window,door,planter,lantern,makeDrawer,WOOD} from './pixel.mjs';
export const SPEC=Object.freeze({id:'lidia',w:112,h:72,door:60,base:72,lot:Object.freeze({x:54,y:85,w:14,h:9,ex:61,ey:95})});
const R=['#49392d','#664c35','#8b6744','#a88355'];
function leafSign(c){beam(c,52,34,16,12);rect(c,'#e0c89b',53,35,14,10);rect(c,'#46603c',59.5,37,1,6);poly(c,'#557d42',[[60,39],[55,36.5],[55.5,40],[60,41]]);poly(c,'#71944d',[[60,39],[65,36],[64.5,40],[60,41]]);rect(c,'#6a5435',57,42.5,6,1);}
function displayBay(c,x,y,night,season,decor){beam(c,x,y,29,20);rect(c,'#493b30',x+1,y+1,27,18);rect(c,night?'#b48c57':'#8aa29b',x+2,y+2,25,15);rect(c,night?'#e4b979':'#b8c9b2',x+2,y+2,25,2);for(const dx of [10,19])rect(c,WOOD[1],x+dx,y+1,1,18);if(decor){for(const dx of [3,12,21]){rect(c,'#93664a',x+dx,y+13,5,5);rect(c,'#543c2b',x+dx,y+13,5,1);rect(c,'#4c6b41',x+dx+2,y+7,1,6);rect(c,season==='winter'?'#a1ae8c':'#779b52',x+dx,y+8,2.5,2);rect(c,'#789259',x+dx+2.5,y+6,2.5,2.5);}}beam(c,x-1,y+19,31,2);}
export function paintNursery(c,season='spring',{night=false,decor=true}={}){
 const w=SPEC.w;
 plaster(c,0,27,w,45,['#9a7d55','#d3bd8e','#e2cfa3']);stone(c,0,65,w,7);
 for(const x of [0,39,77,109])beam(c,x,30,3,35);
 beam(c,0,62,w,3);roof(c,w,R,season,5,34);
 displayBay(c,7,40,night,season,decor);displayBay(c,80,40,night,season,decor);
 door(c,52,47,16,23,{green:true});stone(c,50,70,20,2);leafSign(c);lantern(c,46,48,night);lantern(c,70,48,night);
 if(decor){planter(c,8,60,26,season,false);planter(c,81,60,26,season,true);}
}
export const drawNursery=makeDrawer(SPEC,paintNursery);
