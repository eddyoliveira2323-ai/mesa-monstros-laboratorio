// MAP-02.6: provisional built volumes and walkable paths, no official house art.
import {LOTS,T,TILE,POINTS as BASE_POINTS,EVENT_ZONE} from '../map-01-5-1/model.mjs';
import {tile,route,START,regionAt,PORTALS,canStand} from '../map-01-5-1/regions.mjs';
import {reservePlaza,plazaNavigation,FAIR,eventContains} from '../map-02-4/layout.mjs';
const home=LOTS.find(l=>l.id==='residences');
export const HOMES=Object.freeze([{...home,id:'home-a',name:'Residência A',x:68,y:44,w:5,h:8,ex:70,ey:53},{...home,id:'home-b',name:'Residência B',x:75,y:44,w:6,h:8,ex:77,ey:53}].map(Object.freeze));
export const MOVED=Object.freeze({
 marina:{x:98,y:145,ex:104,ey:154},
 lia:{x:48,y:60,ex:54,ey:70},
 lidia:{x:48,y:84,ex:54,ey:94},
 torenhome:{x:96,y:105,ex:101,ey:114}
});
export const BUILDINGS=Object.freeze(LOTS.flatMap(l=>l.id==='residences'?HOMES:[Object.freeze({...l,...MOVED[l.id]})]));
export const POINTS=Object.freeze([...BASE_POINTS.filter(p=>!LOTS.some(l=>l.id===p.id)),...BUILDINGS.map(l=>Object.freeze({id:l.id,name:l.name,x:l.ex,y:l.ey}))]);
export const pointsFor=id=>[...POINTS.filter(p=>regionAt(p.x,p.y)===id),...PORTALS.filter(p=>p.from===id).map(p=>({...p,portal:true}))];
export const SHORT=Object.freeze({lia:'Carpintaria · Lia',lidia:'Viveiro · Lídia',cora:'Taverna · Cora/Augusto',aldren:'Administração · Aldren',nilo:'Mercado · Nilo',elian:'Biblioteca · Elian','home-a':'Residência A','home-b':'Residência B',warehouse:'Armazém',elysia:'Casa de Cura · Elysia',helena:'Guarda · Helena',toren:'Ferraria · Toren',torenhome:'Casa · Toren/Maelis',marina:'Casa · Marina',farm:'Fazenda',bento:'Bento',marta:'Marta',kael:'Kael',mine:'Mina'});
export function buildingsFor(map){return BUILDINGS.filter(l=>map.owns(l.x,l.y));}

export function prepareTown(raw){
 const base=reservePlaza(raw),result={...base};
 for(const id of ['village','beach']){const m=base[id];result[id]={...m,cells:m.cells.slice()};}
 const set=(x,y,t)=>{const m=result[regionAt(x,y)];if(!m||!['village','beach'].includes(m.id)||!m.owns(x,y))throw Error('unexpected edit '+x+','+y);m.cells[(y-m.y)*m.w+x-m.x]=t;};
 const at=(x,y)=>tile(result[regionAt(x,y)],x,y);
 for(const l of LOTS.filter(l=>l.id==='residences'||MOVED[l.id]))for(let y=l.y;y<l.y+l.h;y++)for(let x=l.x;x<l.x+l.w;x++)if(at(x,y)===T.building)set(x,y,T.grass);
 for(let y=117;y<=125;y++)for(let x=94;x<=111;x++)if(at(x,y)===T.path)set(x,y,T.grass);
 for(const l of BUILDINGS.filter(l=>MOVED[l.id]||HOMES.includes(l))){
  const id=regionAt(l.x,l.y);
  for(let y=l.y;y<l.y+l.h;y++)for(let x=l.x;x<l.x+l.w;x++){
   if(regionAt(x,y)!==id||![T.grass,T.path,T.sand].includes(at(x,y)))throw Error('invalid new footprint '+l.id+' '+x+','+y+' '+at(x,y));
   set(x,y,T.building);
  }
 }
 for(const id of ['village','beach']){
  const anchor=id==='village'?START:PORTALS.find(p=>p.id==='beach-north');
  for(const l of buildingsFor(result[id])){
   const nav=id==='village'?plazaNavigation(result,result,true,true).village:result[id];
   const path=route(nav,anchor,{x:l.ex+.5,y:l.ey+.5});
   if(!path)throw Error('No entrance route: '+l.id);
   for(const q of path){const x=Math.floor(q.x),y=Math.floor(q.y);if([T.grass,T.sand].includes(at(x,y)))set(x,y,T.path);}
  }
 }
 return result;
}
export function coastalGround(ground,original){
 const m=ground.beach,cells=m.cells.slice(),l=BUILDINGS.find(a=>a.id==='marina');
 for(let y=l.y;y<l.y+l.h;y++)for(let x=l.x;x<l.x+l.w;x++)cells[(y-m.y)*m.w+x-m.x]=T.sand;
 return {...ground,beach:{...m,cells}};
}
