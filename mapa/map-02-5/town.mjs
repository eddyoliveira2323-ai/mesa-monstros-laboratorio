// MAP-02.5: provisional built volumes and walkable paths, no official house art.
import {LOTS,T,TILE} from '../map-01-5-1/model.mjs';
import {tile,route,START} from '../map-01-5-1/regions.mjs';
import {reservePlaza,plazaNavigation,FAIR,eventContains} from '../map-02-4/layout.mjs';
const home=LOTS.find(l=>l.id==='residences');
export const HOMES=Object.freeze([{...home,id:'home-a',name:'Residência A',x:68,y:44,w:5,h:8,ex:70,ey:53},{...home,id:'home-b',name:'Residência B',x:75,y:44,w:6,h:8,ex:77,ey:53}].map(Object.freeze));
export const BUILDINGS=Object.freeze(LOTS.flatMap(l=>l.id==='residences'?HOMES:[l]));
export const SHORT=Object.freeze({lia:'Carpintaria · Lia',lidia:'Viveiro · Lídia',cora:'Taverna · Cora/Augusto',aldren:'Administração · Aldren',nilo:'Mercado · Nilo',elian:'Biblioteca · Elian','home-a':'Residência A','home-b':'Residência B',warehouse:'Armazém',elysia:'Casa de Cura · Elysia',helena:'Guarda · Helena',toren:'Ferraria · Toren',torenhome:'Casa · Toren/Maelis',marina:'Casa · Marina',farm:'Fazenda',bento:'Bento',marta:'Marta',kael:'Kael',mine:'Mina'});
export function buildingsFor(map){return BUILDINGS.filter(l=>map.owns(l.x,l.y));}
export function prepareTown(raw){
 const original=reservePlaza(raw),m=original.village,cells=m.cells.slice();
 const set=(x,y,t)=>{if(m.owns(x,y))cells[(y-m.y)*m.w+x-m.x]=t;};
 for(let y=home.y;y<home.y+home.h;y++)for(let x=home.x;x<home.x+home.w;x++)if(tile(m,x,y)===T.building)set(x,y,T.grass);
 for(const l of HOMES)for(let y=l.y;y<l.y+l.h;y++)for(let x=l.x;x<l.x+l.w;x++)set(x,y,T.building);
 let result={...original,village:{...m,cells}};
 for(const l of buildingsFor(m)){
  const nav=plazaNavigation(result,result,true,true).village;
  const p=route(nav,START,{x:l.ex+.5,y:l.ey+.5});
  if(!p)throw Error('No entrance route: '+l.id);
  for(const q of p){const x=Math.floor(q.x),y=Math.floor(q.y);if(tile(result.village,x,y)===T.grass)set(x,y,T.path);}
 }
 return result;
}
