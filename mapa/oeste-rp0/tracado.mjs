import {T,TILE} from '../map-01-5-1/model.mjs';
import {tile} from '../map-01-5-1/regions.mjs';

export const CROSSING=Object.freeze({region:'village',x:49.5,y:75.5});
export const POND_VIEW=Object.freeze({region:'farm',x:37.5,y:62.5});
export const ROAD_PORTALS=Object.freeze([
 ['farm-forest','farm','forest',38,39,38,37,0,-1,'Trilha para o Bosque Vivo'],
 ['forest-farm','forest','farm',38,38,38,40,0,1,'Trilha para a fazenda do jogador'],
 ['farm-bento','farm','rural',26,95,26,97,0,1,'Caminho para a avicultura de Bento'],
 ['bento-farm','rural','farm',26,96,26,94,0,-1,'Caminho para a fazenda do jogador'],
 ['crossing-marta','village','rural',49,102,48,104,0,1,'Desvio para a fazenda de Marta'],
 ['marta-crossing','rural','village',48,103,49,101,0,-1,'Voltar ao cruzamento oeste'],
 ['marta-coast','rural','village',49,118,51,118,1,0,'Estrada de Marta para a praia'],
 ['coast-marta','village','rural',50,118,48,118,-1,0,'Estrada da praia para a fazenda de Marta'],
].map(([id,from,to,x,y,tx,ty,dx,dy,name])=>Object.freeze({id,from,to,x:x+.5,y:y+.5,tx:tx+.5,ty:ty+.5,dx,dy,name})));

const roads={
 farm:[[[38,39],[38,71],[41,74]],[[41,76],[41,89],[38,92],[26,92],[26,95]]],
 forest:[[[38,38],[38,36],[83,36],[84,37]]],
 village:[[[44,75],[49,75],[53,76],[60,79],[68,79]],[[49,66],[49,75],[49,102]],[[50,118],[64,118],[77,121],[85,125],[87,126]]],
 rural:[[[26,96],[26,107],[30,108],[43,108],[46,112],[46,116],[48,118],[49,118]],[[48,103],[48,108],[46,112]]],

};
function stroke(m,points){
 for(let i=0;i<points.length-1;i++){
  const [a,b]=points[i],[c,d]=points[i+1],n=Math.max(Math.abs(c-a),Math.abs(d-b));
  for(let j=0;j<=n;j++){
   const x=Math.round(a+(c-a)*j/n),y=Math.round(b+(d-b)*j/n);
   for(const [dx,dy] of [[0,0],[1,0],[0,1],[-1,0],[0,-1]]){
    const px=x+dx,py=y+dy;if(!m.owns(px,py))continue;
    // Preserve fields, lots, water and existing bridges.
    if(![T.grass,T.path,T.sand,T.reserve].includes(tile(m,px,py)))continue;
    m.cells[(py-m.y)*m.w+px-m.x]=T.path;
   }
  }
 }
}
export function withWestRoads(regions){
 const out={...regions};
 for(const [id,segments] of Object.entries(roads)){
  const prev=regions[id];const m={...prev,cells:prev.cells.slice(),edgeTile(x,y){return m.owns(x,y)?tile(m,x,y):prev.edgeTile(x,y);}};
  for(const p of segments)stroke(m,p);
  out[id]=m;
 }
 return out;
}

// Clear three connected, walkable work areas only in this experimental layout.
// Existing houses, water and carved lanes remain; the old map is untouched.
export const OPEN_YARDS=Object.freeze({
 farm:Object.freeze([[3,78,36,92]]),
 rural:Object.freeze([[3,111,25,124],[30,119,45,125],[31,97,43,106]])
});
export function openYards(regions){
 const result={...regions};
 for(const [id,parcels] of Object.entries(OPEN_YARDS)){
  const prev=regions[id],m={...prev,cells:prev.cells.slice(),edgeTile(x,y){return m.owns(x,y)?tile(m,x,y):prev.edgeTile(x,y);}};
  for(const [x0,y0,x1,y1] of parcels)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   if(m.owns(x,y)&&[T.tree,T.field,T.reserve].includes(tile(m,x,y)))m.cells[(y-m.y)*m.w+x-m.x]=T.grass;
  }
  result[id]=m;
 }
 return result;
}

export function paintPondDrop(ctx,view,time,animate){
 const {x,y,z}=view,px=31.75*TILE,py=61.25*TILE;
 // Raised banks and a narrow ribbon of water at the head of the existing pond.
 ctx.save();ctx.translate(x,y);ctx.scale(z,z);ctx.translate(px,py);
 const rect=(col,x,y,w,h)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h);};
 const banks=[[-30,-7,8,8],[-25,-6,7,11],[-21,-5,9,13],[-16,-3,8,12],[-11,-2,7,11],[5,-3,7,12],[10,-5,7,11],[15,-7,8,10],[21,-9,9,8]];
 for(const [x,y,w,h] of banks){
  rect('#554b3c',x,y,w,h);rect('#7a6850',x,y,w-1,h-3);
  rect('#967d5d',x+1,y+2,w-3,2);rect('#5c743f',x,y-2,w,3);rect('#7c9451',x+1,y-3,w-2,2);
  if(w>7)rect('#625740',x+2,y+5,2,2);
 }
 rect('#24637d',-5,-9,11,19);rect('#3b94ab',-4,-8,8,18);rect('#90d9d8',-2,-8,3,17);rect('#d0f2e6',-3,-3,1,10);
 const phase=animate?Math.floor(time/95)%9:0;
 for(let i=0;i<5;i++){const dy=(i*3+phase)%16;rect(i%2?'#c6f1ed':'#74cbd6',-4+(i*2)%9,-7+dy,i%2?1:2,2);}
 rect('#60b6c6',-8,8,18,3);rect('#b7e7de',-5,8,12,1);rect('#8bcfd3',-2+phase%3,11,8,1);
 ctx.restore();
}
