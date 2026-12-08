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
 ['marta-coast','rural','beach',49,118,86,135,1,0,'Trilha costeira para a praia'],
 ['coast-marta','beach','rural',85,135,48,118,-1,0,'Trilha costeira para a fazenda de Marta'],
].map(([id,from,to,x,y,tx,ty,dx,dy,name])=>Object.freeze({id,from,to,x:x+.5,y:y+.5,tx:tx+.5,ty:ty+.5,dx,dy,name})));

const roads={
 farm:[[[38,39],[38,71],[41,74]],[[41,76],[41,89],[38,92],[26,92],[26,95]]],
 forest:[[[38,38],[38,36],[83,36],[84,37]]],
 village:[[[44,75],[49,75],[53,76],[60,79],[68,79]],[[49,66],[49,75],[49,102]]],
 rural:[[[26,96],[26,107],[30,108],[43,108],[46,112],[46,116],[48,118],[49,118]],[[48,103],[48,108],[46,112]]],
 beach:[[[85,135],[88,135],[88,137]]],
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

export function paintPondDrop(ctx,view,time,animate){
 const {x,y,z}=view,px=29.75*TILE,py=61*TILE;
 // Raised banks and a narrow ribbon of water at the head of the existing pond.
 ctx.save();ctx.translate(x,y);ctx.scale(z,z);ctx.translate(px,py);
 const rect=(col,x,y,w,h)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h);};
 for(const [x,y,w,h] of [[-18,-8,11,13],[-12,-6,7,16],[5,-8,12,14],[10,-4,11,13],[-20,2,6,7]]){
  rect('#514539',x,y,w,h);rect('#826b50',x,y,w-2,h-4);rect('#a18a64',x+1,y,w-3,3);rect('#5b723f',x,y-2,w,3);rect('#809850',x+1,y-3,w-2,2);
 }
 rect('#24637d',-5,-9,11,19);rect('#3b94ab',-4,-8,8,18);rect('#90d9d8',-2,-8,3,17);rect('#d0f2e6',-3,-3,1,10);
 const phase=animate?Math.floor(time/95)%9:0;
 for(let i=0;i<5;i++){const dy=(i*3+phase)%16;rect(i%2?'#c6f1ed':'#74cbd6',-4+(i*2)%9,-7+dy,i%2?1:2,2);}
 rect('#60b6c6',-8,8,18,3);rect('#b7e7de',-5,8,12,1);rect('#8bcfd3',-2+phase%3,11,8,1);
 ctx.restore();
}
