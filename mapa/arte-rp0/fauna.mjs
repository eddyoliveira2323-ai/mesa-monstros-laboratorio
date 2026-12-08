import {villageFauna,drawVillageAnimal} from '../../personagens/v1.0/data/animals/village-fauna.mjs';
import {TILE,T} from '../map-01-5-1/model.mjs';
import {canStand,tile} from '../map-01-5-1/regions.mjs';

const subjects=new Map(villageFauna.map(animal=>[animal.id,animal]));
// Inspection locations only, not spawns. Each pair is animal tile / preferred viewer side.
export const fauna=Object.freeze([
 ['galinha','rural','Avicultura de Bento',26,108,1],
 ['lobo','forest','Trilha do bosque',84,23,1],
 ['cervo','forest','Clareira',85,12,-1],
 ['javali','forest','Margem do lago',108,23,-1],
 ['urso','forest','Margem sul do rio',91,36,-1],
].map(([key,region,place,x,y,side])=>Object.freeze({key,region,place,x,y,side,name:subjects.get(key).name})));

export function placeFauna(map){
 return fauna.filter(a=>a.region===map.id).flatMap((a,index)=>{
  for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]]){
   const px=a.x+dx+.5,py=a.y+dy+.5;
   if(![T.grass,T.path].includes(tile(map,px,py))||!canStand(map,px,py))continue;
   for(const [side,distance] of [[a.side,2],[-a.side,2],[a.side,1],[-a.side,1]]){
    // Keep an unobstructed viewing spot, with room between the sprite and player.
    const visit={x:px+side*distance,y:py+1};
    if(!canStand(map,visit.x,visit.y)||!canStand(map,px+side,visit.y)||!canStand(map,px,visit.y))continue;
    return [{...a,id:'fauna-preview-'+a.key,kind:'plaza',faunaPreview:true,x:px*TILE,y:py*TILE,base:py*TILE,index,visit,direction:side<0?'left':'right',width:subjects.get(a.key).width,height:subjects.get(a.key).height}];
   }
  }
  return [];
 });
}

const frames=new Map();
export function paintFauna(ctx,animal,time){
 const frame=Math.floor((time+animal.index*197)/720)%2;
 const key=animal.key+'-'+animal.direction+'-'+frame;
 if(!frames.has(key)){
  const sprite=document.createElement('canvas');sprite.width=animal.width;sprite.height=animal.height;
  drawVillageAnimal(sprite.getContext('2d'),animal.key,Math.floor(animal.width/2),animal.height,{direction:animal.direction,frame});
  frames.set(key,sprite);
 }
 ctx.save();
 ctx.fillStyle='#302d2555';
 ctx.beginPath();ctx.ellipse(animal.x,animal.y,animal.width*.36,1.8,0,0,Math.PI*2);ctx.fill();
 ctx.drawImage(frames.get(key),Math.round(animal.x)-Math.floor(animal.width/2),Math.round(animal.y)-animal.height);
 ctx.restore();
}
