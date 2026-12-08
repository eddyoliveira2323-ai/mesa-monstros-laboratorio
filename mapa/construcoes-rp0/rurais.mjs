// RP-0: three lot-bounded exteriors. No collision, map, save or gameplay changes.
import {TILE,RASTER,rect,beam,plaster,stone,roof,window,door,lantern,hash,poly} from './pixel.mjs';

const spec=(id,name,region,x,y,w,h,ex,ey)=>Object.freeze({
 id,name,region,x,y,w,h,ex,ey,pixelW:w*TILE,pixelH:h*TILE,
 approach:ey>y+h-1?'southeast':'east',
});
export const RURAL_SPECS=Object.freeze({
 farm:spec('farm','Casa do jogador','farm',8,55,15,11,22,67),
 bento:spec('bento','Avicultura de Bento','rural',12,101,13,9,26,106),
 marta:spec('marta','Criação de Marta','rural',32,110,13,9,46,114),
});
const seasons=new Set(['spring','summer','autumn','winter']);
const clay=['#4d342a','#734936','#986348','#b98059'];
const brown=['#4b392d','#67503b','#8d6c48','#ab8657'];
const slate=['#414847','#535a57','#707870','#899183'];
const earth={spring:'#a49a64',summer:'#ad9d67',autumn:'#ab8c62',winter:'#d3d5be'};
const trim=(c,x,y)=>({fillStyle:'',fillRect(a,b,w,h){c.fillStyle=this.fillStyle;c.fillRect(x+a,y+b,w,h);}});
const surface=(c,x,y,w,h,s,seed)=>{rect(c,earth[s],x,y,w,h);if(s==='winter')rect(c,'#e2e4d5',x+.5,y+.5,w-1,.5);for(let a=x+2;a<x+w-2;a+=3)for(let b=y+2;b<y+h-2;b+=3)if(hash(a,b,seed)>.72)rect(c,s==='winter'?'#e5e4d0':'#beac78',a,b,1.5,.5);};
function planks(c,x,y,w,h,p=['#654532','#a57950','#c29262']){
 rect(c,p[0],x,y,w,h);for(let i=1;i<w-1;i+=4){const ww=Math.min(3.5,w-i-.5);rect(c,p[1],x+i,y+.5,ww,h-1);rect(c,p[2],x+i,y+1,.5,h-2);if(ww>=2)rect(c,p[2],x+i+1,y+Math.floor(h/2),1,.5);}
}
function boards(c,x,y,w,h){
 rect(c,'#422f27',x,y,w,h);for(let j=1;j<h-.5;j+=3){const d=Math.min(2.5,h-j-.5);rect(c,'#90613e',x+.5,y+j,w-1,d);rect(c,'#ba8956',x+.5,y+j,w-1,.5);}
}
function hatch(c,x,y,w,h,night=false){
 rect(c,'#48352b',x,y,w,h);rect(c,night?'#b88e53':'#503e34',x+1,y+1,w-2,h-2);
 for(let i=2;i<w-1;i+=3)rect(c,'#b88751',x+i,y+1,.5,h-2);
 for(let j=2;j<h-1;j+=3)rect(c,'#977346',x+1,y+j,w-2,.5);
 beam(c,x-.5,y+h,w+1,1.5);
}
function feedTray(c,x,y,w){
 poly(c,'#554532',[[x,y],[x+w,y],[x+w-2,y+5],[x+2,y+5]]);
 rect(c,'#947348',x+2,y+1,w-4,2);
 rect(c,'#c4a86a',x+3,y+1,w-6,.5);
}
function paintFarm(c,s,{night,decor}){
 // Left: an unused courtyard, no object silhouettes or blocked paths added.
 surface(c,7,66,32,19,s,31);
 surface(c,96,73,24,15,s,32);
 const house=trim(c,24,10),w=92;
 plaster(house,0,26,w,44,['#8e7757','#d5bd92','#e4cda4']);
 stone(house,0,64,w,6);
 for(const x of [1,31,62,88])beam(house,x,29,3,34);
 beam(house,0,61,w,3);
 roof(house,w,clay,s,3,35);
 window(house,11,40,16,16,night);
 window(house,47,40,15,16,night);
 door(house,78,43,11,25);
 stone(house,76,68,15,2);
 stone(c,103,80,15,3);stone(c,107,83,11,3);
 lantern(house,69,45,night);
 // Weathered patch serves as the one identifying detail; no crates or barrels.
 if(decor){rect(c,'#aa8361',31,64,6,.5);rect(c,'#af8d69',32,65,4,.5);}
}
function paintBento(c,s,{night,decor}){
 // External access remains to the east. Connect the screen-door to the lot edge.
 surface(c,67,34,37,19,s,33);
 surface(c,10,52,93,17,s,34);
 const hut=trim(c,5,6),w=77;
 planks(hut,0,22,w,42);stone(hut,0,59,w,5);
 roof(hut,w,brown,s,4,31);
 beam(hut,1,30,3,29);beam(hut,72,30,4,29);
 hatch(hut,11,39,22,11,night);
 hatch(hut,42,39,23,11,night);
 // Narrow ramp below the eastern access, visually aligned to y=106.
 planks(c,65,33,27,18,['#563d2e','#9c7046','#c79b5d']);
 hatch(c,75,36,11,10,night);beam(c,86,34,6,14);
 beam(c,89,42,15,2);
 beam(c,90,36,2,15);beam(c,101,38,2,13);
 if(decor)feedTray(c,23,60,13);
}
function paintMarta(c,s,{night,decor}){
 surface(c,75,27,29,20,s,35);
 surface(c,20,58,80,14,s,36);
 const shed=trim(c,4,4),w=91;
 planks(shed,0,20,w,45,['#624a40','#9a7259','#c59a75']);
 stone(shed,0,61,w,4);roof(shed,w,slate,s,3,31);
 beam(shed,0,29,4,31);beam(shed,87,29,4,31);
 const lamp=night?'#7a5c3c':'#544139';
 rect(shed,'#3e302a',22,33,43,28);rect(shed,lamp,24,35,39,25);
 boards(shed,22,45,43,16);beam(shed,40,34,4,26);
 rect(shed,'#cfac70',48,51,2,1);
 hatch(shed,7,39,9,7,night);
 lantern(shed,71,39,night);
 // Slatted livestock gate at the east-facing service entrance.
 planks(c,79,26,16,18,['#513927','#80634d','#b38758']);
 beam(c,91,29,8,2);beam(c,91,37,13,2);
 beam(c,97,27,2,14);beam(c,102,30,2,13);
 if(decor)feedTray(c,11,60,18);
}
function drawer(id, paint){
 const s=RURAL_SPECS[id],cache=new Map();
 return function(c,lot,season='spring',{night=false,decor=true}={}){
  if(!lot||lot.id!==s.id||['x','y','w','h','ex','ey'].some(key=>lot[key]!==s[key]))return false;
  const mode=seasons.has(season)?season:'spring', opts={night:!!night,decor:decor!==false};
  const x=s.x*TILE,y=s.y*TILE;
  if(typeof document==='undefined'||typeof c.drawImage!=='function'){paint(trim(c,x,y),mode,opts);return true;}
  const key=mode+':'+opts.night+':'+opts.decor;
  let image=cache.get(key);
  if(!image){
   image=document.createElement('canvas');image.width=s.pixelW*RASTER;image.height=s.pixelH*RASTER;
   const g=image.getContext('2d');g.scale(RASTER,RASTER);paint(g,mode,opts);cache.set(key,image);
  }
  c.save();c.imageSmoothingEnabled=false;c.drawImage(image,x,y,s.pixelW,s.pixelH);c.restore();
  return true;
 };
}
export const RURAL_BUILDINGS=Object.freeze({
 farm:drawer('farm',paintFarm),
 bento:drawer('bento',paintBento),
 marta:drawer('marta',paintMarta),
});
