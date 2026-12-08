// RES-01 — residências locais de Elian e Helena. Dois lotes originais, sem anexos.
import {rect,beam,plaster,stone,roof,window,door,planter,lantern,makeDrawer,WOOD} from './pixel.mjs';
export const ELIAN=Object.freeze({id:'home-a',w:48,h:64,door:28,base:64,lot:Object.freeze({x:65,y:49,w:6,h:8,ex:68,ey:58})});
export const HELENA=Object.freeze({id:'home-b',w:64,h:72,door:36,base:72,lot:Object.freeze({x:113,y:97,w:8,h:9,ex:117,ey:107})});
export function paintElianHome(c,season='spring',{night=false,decor=true}={}){
 plaster(c,0,23,48,41,['#8b7154','#d2bb93','#e4d1ad']);stone(c,0,57,48,7);
 beam(c,0,26,3,31);beam(c,45,26,3,31);beam(c,0,54,48,3);
 roof(c,48,['#493631','#66483e','#885d4c','#ab7c63'],season,3,31);
 window(c,5,36,12,13,night);door(c,22,40,12,22);stone(c,20,62,16,2);
 lantern(c,36,42,night);if(decor)planter(c,5,50,12,season,true);
}
export function paintHelenaHome(c,season='spring',{night=false,decor=true}={}){
 plaster(c,0,27,64,45,['#817c65','#c5c2a4','#dfd9b8']);stone(c,0,64,64,8);
 beam(c,0,30,3,34);beam(c,61,30,3,34);beam(c,0,61,64,3);
 roof(c,64,['#424d4a','#586660','#738078','#939b8c'],season,4,35);
 window(c,7,42,14,14,night);door(c,29,47,14,23);stone(c,27,70,18,2);
 window(c,49,42,10,12,night);lantern(c,44,48,night);
 if(decor)planter(c,7,56,14,season,false);
}
export const drawElianHome=makeDrawer(ELIAN,paintElianHome);
export const drawHelenaHome=makeDrawer(HELENA,paintHelenaHome);
