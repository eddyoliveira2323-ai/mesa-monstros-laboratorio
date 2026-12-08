import {drawSprite} from '../../personagens/v1.0/renderer.mjs';
import {villageNpcPresets} from '../../personagens/v1.0/data/npcs/village-initial.mjs';
import {villageCast} from '../../personagens/v1.0/data/npcs/village-cast.mjs';
import {TILE} from '../map-01-5-1/model.mjs';
import {canStand,route} from '../map-01-5-1/regions.mjs';

const cast=new Map(Object.entries(villageNpcPresets));
for(const npc of villageCast)cast.set(npc.id,npc);

export const residents=Object.freeze([
 ['dona-cora','cora','Taverna',1],['helena','helena','Quartel',-1],
 ['toren','toren','Ferraria',1],['lidia','lidia','Viveiro',1],['elysia','elysia','Casa de Cura',-1]
].map(([key,lot,place,side])=>Object.freeze({key,lot,place,side,...cast.get(key)})));

// Only read navigability. Preview sprites never occupy collision cells.
export function placeResidents(map, lots){
 if(map.id!=='village')return [];
 return residents.flatMap((npc,index)=>{
  const lot=lots.find(l=>l.id===npc.lot);
  if(!lot)return [];
  const visit={x:lot.ex+.5,y:lot.ey+.5};
  if(!canStand(map,visit.x,visit.y))return [];
  const s=npc.side,candidates=[[s*2,1],[-s*2,1],[s*3,1],[-s*3,1],[s*2,2],[-s*2,2],[0,3]];
  for(const [dx,dy] of candidates){
   const px=visit.x+dx,py=visit.y+dy;
   if(!canStand(map,px,py))continue;
   const path=route(map,visit,{x:px,y:py});
   if(!path||path.length>8)continue;
   return [{...npc,id:'npc-preview-'+npc.key,kind:'plaza',npcPreview:true,x:px*TILE,y:py*TILE,base:py*TILE,visit,index,dir:dx>0?'left':dx<0?'right':'up'}];
  }
  return [];
 });
}

const frames=new Map();
export function paintResident(ctx,npc,time){
 const frame=Math.floor((time+npc.index*231)/580)%2;
 const key=npc.key+'-'+npc.dir+'-'+frame;
 if(!frames.has(key)){
  const sprite=document.createElement('canvas');sprite.width=32;sprite.height=40;
  drawSprite(sprite.getContext('2d'),npc.dir,'idle',frame,npc.appearance);
  frames.set(key,sprite);
 }
 ctx.fillStyle='#4e593a88';
 ctx.beginPath();ctx.ellipse(npc.x,npc.y,5,2,0,0,Math.PI*2);ctx.fill();
 ctx.drawImage(frames.get(key),npc.x-8,npc.y-18,16,20);
}
