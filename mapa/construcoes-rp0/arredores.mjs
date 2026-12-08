// RP-0: four existing landmarks. These renderers never mutate lots, tile data or routes.
import {rect,poly,beam,plaster,stone,roof,window,door,planter,lantern,makeDrawer,WOOD} from './pixel.mjs';

const spec = (id,x,y,w,h,ex,ey) => Object.freeze({
 id,w:w*8,h:h*8,door:(ex-x+.5)*8,lot:Object.freeze({x,y,w,h,ex,ey}),
});
export const TOREN_HOME=spec('torenhome',94,112,8,8,98,121);
export const KAEL_CABIN=spec('kael',58,13,11,8,70,20);
export const MARINA_HOME=spec('marina',98,145,13,8,104,154);
export const MINE_ENTRANCE=spec('mine',91,7,13,9,98,17);

export function paintTorenHome(c,spring='spring',{night=false,decor=true}={}){
 plaster(c,0,24,64,40,['#78604e','#c8ab86','#e4c7a1']);
 stone(c,0,56,64,8); beam(c,0,27,3,30); beam(c,61,27,3,30); beam(c,0,54,64,3);
 roof(c,64,['#4d3636','#6a4943','#95675a','#b48169'],spring,4,32);
 window(c,8,36,14,13,night); window(c,48,36,9,11,night);
 door(c,29,40,14,22); stone(c,27,62,18,2); lantern(c,45,41,night);
 if(decor)planter(c,8,50,14,spring,true);
}
export function paintMarinaHome(c,season='spring',{night=false,decor=true}={}){
 plaster(c,0,26,104,38,['#776f55','#c5ba94','#e7d6ab']);
 stone(c,0,57,104,7); beam(c,0,30,3,27); beam(c,101,30,3,27); beam(c,0,55,104,3);
 roof(c,104,['#3c5052','#516d6e','#6c8687','#91a39d'],season,4,34);
 window(c,13,38,16,13,night); window(c,74,38,15,13,night);
 door(c,45,40,14,22,{green:true}); stone(c,43,62,18,2); lantern(c,63,42,night);
 if(decor){
  // Net drying on the front wall; all ropes are rasterized within the lot.
  beam(c,6,41,1.5,13); beam(c,37,41,1.5,13); rect(c,'#b49b6c',7,42,31,1);
  for(let x=8;x<36;x+=3)for(let y=0;y<8;y++){
   if((x+y)%3!==0)rect(c,'#766649',x+y*.5,y+43,.5,1);
  }
 }
}
export function paintKaelCabin(c,season='spring',{night=false,decor=true}={}){
 const width=88;
 // Horizontal logs are unstained and darker than the village’s plaster.
 rect(c,'#524539',0,24,width,35);
 for(let y=28;y<58;y+=5){
  rect(c,(y%2?'#7f694e':'#8b7756'),1,y,86,4.5);
  rect(c,'#a99169',1,y+.5,86,.5);
 }
 stone(c,0,58,88,6); beam(c,2,27,4,32); beam(c,76,27,4,32);
 roof(c,width,['#394438','#4f5940','#666f4d','#8b8962'],season,4,32);
 window(c,15,38,14,13,night); window(c,50,40,12,11,night);
 // East-facing entrance: the original approach is at (70,20), outside the east edge.
 rect(c,'#4d3b33',80,32,8,31); beam(c,82,39,6,24);
 rect(c,'#382c27',84,43,4,19); rect(c,'#a38a65',86,51,1,1);
 stone(c,82,61,6,3); lantern(c,78,42,night);
 if(decor)for(let i=0;i<3;i++){beam(c,34+i*4,53-i,5,5);rect(c,'#c39a60',35+i*4,54-i,2,2);}
}
export function paintMineEntrance(c,season='spring',{night=false,decor=true}={}){
 const rock=[[0,72],[3,42],[11,32],[15,22],[33,15],[38,9],[54,8],[68,16],[78,17],[96,35],[103,55],[104,72]];
 poly(c,'#414139',rock);
 poly(c,'#706c5b',[[1,71],[5,44],[19,25],[39,13],[52,12],[63,19],[57,30],[42,31],[38,43],[34,71]]);
 poly(c,'#595847',[[66,24],[73,20],[93,38],[98,53],[102,71],[73,71],[76,48]]);
 poly(c,season==='winter'?'#cbd8d4':'#88836b',[[13,35],[22,24],[40,14],[53,13],[62,20],[58,23],[43,19],[31,25],[22,33]]);
 poly(c,season==='winter'?'#bdcbc4':'#777660',[[74,24],[81,26],[92,39],[93,45],[86,45],[82,37]]);
 stone(c,9,62,23,10); stone(c,75,62,19,10);
 // The portal is centered under the existing approach x=98.
 const opening=[[40,71],[40,48],[43,41],[48,38],[72,38],[77,43],[79,47],[79,71]];
 poly(c,'#252722',opening);
 poly(c,'#33312a',[[44,72],[46,51],[73,51],[76,72]]);
 beam(c,39,39,5,32); beam(c,76,39,5,32); beam(c,38,36,44,5);
 rect(c,'#40372c',44,66,32,6);
 poly(c,'#6f5843',[[46,72],[52,72],[56,61],[55,61]]);
 poly(c,'#806a50',[[67,72],[72,72],[64,61],[62,61]]);
 if(decor){lantern(c,32,47,night);lantern(c,82,47,night);}
}
export const drawTorenHome=makeDrawer(TOREN_HOME,paintTorenHome);
export const drawMarinaHome=makeDrawer(MARINA_HOME,paintMarinaHome);
export const drawMineEntrance=makeDrawer(MINE_ENTRANCE,paintMineEntrance);
// The shared helper specifically validates southern entrances. Delegate raster caching only
// after validating Kael’s east-facing lot here, adapting the private helper anchor.
const kaelSouth=Object.freeze({...KAEL_CABIN,door:84});
const drawKaelSprite=makeDrawer(kaelSouth,paintKaelCabin);
export function drawKaelCabin(c,lot,season,options){
 if(!lot||lot.id!=='kael'||lot.w*8!==KAEL_CABIN.w||lot.h*8!==KAEL_CABIN.h||
    lot.ex!==lot.x+lot.w+1||lot.ey!==lot.y+lot.h-1)return false;
 return drawKaelSprite(c,{...lot,ex:lot.x+lot.w-1,ey:lot.y+lot.h+1},season,options);
}
