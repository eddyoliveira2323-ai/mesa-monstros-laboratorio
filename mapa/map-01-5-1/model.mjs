// MAP-01.5.1 — extend only the southern coast. Original map remains unchanged.
import {W,H as OLD_H,TILE,T,SPEED,SPAWN,LOTS,POINTS as OLD_POINTS,makeMap as oldMap,riverX,metrics} from '../map-00/model.mjs';
export {W,TILE,T,SPEED,SPAWN,LOTS,metrics};
export const H=182,BEACH_Y=127,SHORE_Y=168;
export const EVENT_ZONE=Object.freeze({x:47,y:138,w:32,h:24});
export const POINTS=Object.freeze([...OLD_POINTS.map(p=>p.id==='pier'?Object.freeze({...p,y:175}):p.id==='beach'?Object.freeze({...p,y:152}):p),Object.freeze({id:'beachevent',name:'Reserva para eventos',x:63,y:150}),Object.freeze({id:'beachshore',name:'Beira-mar',x:73,y:165})]);
export function makeMap(options={}){
 const old=oldMap(options),cells=new Uint8Array(W*H);
 cells.set(old.cells.subarray(0,W*BEACH_Y));
 for(let y=BEACH_Y;y<H;y++)for(let x=0;x<W;x++){
  let t=y>=SHORE_Y?T.sea:T.sand;
  if(y<SHORE_Y&&Math.abs(x-riverX(y))<=3)t=T.river;
  if(y<136){const prior=old.cells[y*W+x];t=prior===T.pier?T.path:prior;}
  if(y>=136&&y<SHORE_Y-4&&x>=85&&x<=89)t=T.path;
  if(x>=86&&x<=88&&y>=SHORE_Y-4&&y<SHORE_Y+8)t=T.pier;
  if(x>=83&&x<=91&&y>=SHORE_Y+7&&y<SHORE_Y+9)t=T.pier;
  cells[y*W+x]=t;
 }
 return {cells,east:old.east,forest:old.forest};
}
export function tile(map,x,y){x=Math.floor(x);y=Math.floor(y);return x>=0&&x<W&&y>=0&&y<H?map.cells[y*W+x]:T.sea;}
export function eventContains(x,y){const e=EVENT_ZONE;return x>=e.x&&x<e.x+e.w&&y>=e.y&&y<e.y+e.h;}
