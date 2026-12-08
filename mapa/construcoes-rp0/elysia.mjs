// CUR-01 — Casa de Cura de Elysia. Exterior only; original lot and door axis.
import {rect,poly,beam,plaster,stone,roof,window,door,planter,lantern,makeDrawer,WOOD} from './pixel.mjs';
export const SPEC=Object.freeze({id:'elysia',w:104,h:72,door:52,base:72,lot:Object.freeze({x:68,y:96,w:13,h:9,ex:74,ey:106})});
const R=['#394a3b','#4c634a','#637b57','#81916c'];
function healingSign(c){beam(c,44,35,16,12);rect(c,'#395a47',45,36,14,10);rect(c,'#eadfbc',50.5,37.5,3,7);rect(c,'#eadfbc',48.5,39.5,7,3);rect(c,'#b6c49a',45.5,36.5,13,.5);}
export function paintHealingHouse(c,season='spring',{night=false,decor=true}={}){
 const w=SPEC.w;
 plaster(c,0,27,w,45,['#8c785a','#d7c8a4','#eadcbd']);stone(c,0,64,w,8);
 for(const x of [0,33,68,101])beam(c,x,30,3,34);
 beam(c,0,61,w,3);
 roof(c,w,R,season,3,35);
 window(c,11,43,19,15,night);window(c,74,43,19,15,night);
 // Shutters visually warm the clinic without competing with the identifying sign.
 for(const x of [7,30,70,93]){beam(c,x,43,4,15);for(let y=45;y<57;y+=3)rect(c,'#876641',x+.5,y,3,.5);}
 door(c,44,48,16,22,{green:true});stone(c,42,70,20,2);healingSign(c);
 lantern(c,37,49,night);lantern(c,63,49,night);
 if(decor){planter(c,10,58,21,season,true);planter(c,73,58,21,season,true);}
}
export const drawHealingHouse=makeDrawer(SPEC,paintHealingHouse);
