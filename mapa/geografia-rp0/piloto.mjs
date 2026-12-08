import {T,TILE} from '../map-01-5-1/model.mjs';
import {hash} from '../construcoes-rp0/pixel.mjs';
import {RURAL_BUILDINGS,RURAL_SPECS} from '../construcoes-rp0/rurais.mjs';
import {LOTS,tile,canStand} from './modelo.mjs';

export const PILOT_POINTS=Object.freeze([
 {id:'soleira',name:'Porta da casa',at:[34,64]},
 {id:'lago',name:'Margem da cachoeira',at:[57,45]},
]);
const cols={grass:['#718551','#73884e','#76894f'],trail:['#ab8b5a','#ad8e5c','#b29361'],water:['#306779','#326c7c','#34717f'],bank:['#6a6652','#74705b','#827961']};
const fill=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
export function buildFarmPilot(g,map){
 const {x:lotX,y:lotY,w,h}=LOTS.find(l=>l.id==='casa');
 for(let y=28;y<110;y++)for(let x=10;x<96;x++){
  const t=tile(map,x,y);
  const wet=t===T.river&&x>=53&&x<=69&&y<=55;
  const land=x<74&&y>=38;
  if(!wet&&!(land&&(t===T.grass||t===T.field||t===T.building||t===T.path))&&!(t===T.path&&y>=59&&y<=64&&x>=74))continue;
  const a=x*TILE,b=y*TILE,n=hash(x,y,512);
  if(wet){
   fill(g,cols.water[Math.floor(n*3)],a,b,8,8);
   if(tile(map,x-1,y)!==T.river)fill(g,'#6d9b83',a,b,1,8);
   if(tile(map,x+1,y)!==T.river)fill(g,'#244e5b',a+6,b,2,8);
   if(tile(map,x,y-1)!==T.river)fill(g,'#5d8f83',a+2,b,5,1);
   if(tile(map,x,y+1)!==T.river)fill(g,'#548e87',a,b+6,8,2);
   if(n>.38&&n<.63)fill(g,'#54848a',a+1,b+3,Math.floor(n*8),1);
   continue;
  }
  if(t===T.field){
   // Tilted turf and exposed strata, with tapered ends instead of a floating wall.
   const edge=tile(map,x-1,y)!==T.field||tile(map,x+1,y)!==T.field;
   const toe=edge?6:7+(n>.48?1:0),top=edge?3:1+Math.floor(n*2);
   fill(g,'#617748',a,b,8,8);
   fill(g,'#555345',a,b+top,8,toe-top);
   fill(g,cols.bank[Math.floor(n*3)],a,b+top+1,8,Math.max(1,toe-top-2));
   fill(g,'#9d936a',a+1,b+top,7,1);
   fill(g,'#4c4b3b',a+1+Math.floor(n*4),b+top+2,1,Math.max(1,toe-top-3));
   continue;
  }
  if(t===T.path){
   fill(g,cols.trail[Math.floor(n*3)],a,b,8,8);
   if(n>.61) fill(g,n>.8?'#c3a573':'#967b50',a+1,b+2+(x%4),2,1);
   for(const [i,j,dx,dy,ww,hh] of [[-1,0,0,0,1,8],[1,0,7,0,1,8],[0,-1,0,0,8,1],[0,1,0,7,8,1]])if(tile(map,x+i,y+j)===T.grass)fill(g,'#8f8a57',a+dx,b+dy,ww,hh);
   continue;
  }
  fill(g,cols.grass[Math.floor(n*3)],a,b,8,8);
  if(n>.66){
   const u=a+1+((x+y)%4),v=b+4;
   fill(g,'#526c43',u,v,3,2);fill(g,'#a1aa64',u+1,v-1,1,2);
   if(n>.96)fill(g,'#cebd70',u+2,v-1,1,1);
  }
  if(t===T.grass&&y>=44&&y<56&&x>=52&&x<=70&&([[-1,0],[1,0],[0,-1],[0,1]].some(([dx,dy])=>tile(map,x+dx,y+dy)===T.river))){
   fill(g,'#83835c',a+2,b+4,4,2);fill(g,'#ada07b',a+3,b+4,2,1);
  }
 }
 // An approach stays walkable; the small dirt spur reaches the doorway.
 for(let x=30;x<=35;x++){
  const a=x*TILE,b=64*TILE;fill(g,'#ad8e5c',a,b+1,8,6);
  if(x%2===0)fill(g,'#c1a977',a+2,b+3,3,1);
 }
 const spec=RURAL_SPECS.farm;
 // Same house as the art lab, adapted to this lot, without adding a second building.
 g.save();g.beginPath();g.rect(lotX*TILE,lotY*TILE,w*TILE,h*TILE);g.clip();
 fill(g,'#6c7851',lotX*TILE,lotY*TILE,120,80);
 fill(g,'#97835a',33*TILE,62*TILE,3*TILE,8);
 g.translate(lotX*TILE-27-spec.x*TILE*1.23,lotY*TILE-spec.y*TILE*.91);
 g.scale(1.23,.91);RURAL_BUILDINGS.farm(g,spec,'spring',{decor:true});g.restore();
}
export function paintFall(g,map,ms=0){
 const wet=(x,y)=>tile(map,x,y)===T.river;
 const fps=Math.floor(ms/145);
 for(let x=60;x<=65;x++)if(wet(x,44)&&wet(x,45)){
  const a=x*TILE,b=44*TILE;
  fill(g,'#79b4b8',a,b+1,8,2);
  fill(g,'#67a7b0',a,b+3,8,7);
  fill(g,'#bcd5c8',a+1+(fps+x)%5,b+3,2,7);
  fill(g,'#d1e2d0',a+(x+fps)%4,b+9,4,1);
  fill(g,'#87bcb9',a+(x+fps+2)%3,b+12,4,1);
 }
}
export function pilotPoint(map,id){
 const p=PILOT_POINTS.find(s=>s.id===id);
 if(!p)return null;
 const at={x:p.at[0]+.5,y:p.at[1]+.5};
 return canStand(map,at.x,at.y)?at:null;
}
