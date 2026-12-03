import {W,H,TILE,T,SPAWN,POINTS,LOTS,makeMap,tile as originalTile} from '../map-00/model.mjs';
export const REGIONS=Object.freeze({
 farm:Object.freeze({id:'farm',name:'Fazenda do jogador',x:0,y:39,w:44,h:57}),
 village:Object.freeze({id:'village',name:'Aldeia do Carvalho',x:44,y:39,w:136,h:88}),
 forest:Object.freeze({id:'forest',name:'Bosque Vivo',x:0,y:0,w:180,h:39}),
 rural:Object.freeze({id:'rural',name:'Fazendas dos moradores',x:0,y:96,w:50,h:31}),
 beach:Object.freeze({id:'beach',name:'Praia e cais',x:0,y:127,w:180,h:23})
});
export function regionAt(x,y){if(x<0||x>=W||y<0||y>=H)return null;if(y<39)return 'forest';if(y>=127)return 'beach';if(x<44&&y<96)return 'farm';if(y>=96&&(x<44||(y>=103&&x<50)))return 'rural';return 'village';}
export const PORTALS=Object.freeze([
 {id:'farm-east',from:'farm',to:'village',x:43.5,y:75.5,tx:45.5,ty:75.5,dx:1,dy:0,name:'Saída para a aldeia'},
 {id:'village-west',from:'village',to:'farm',x:44.5,y:75.5,tx:42.5,ty:75.5,dx:-1,dy:0,name:'Caminho para a fazenda'},
 {id:'village-north',from:'village',to:'forest',x:84.5,y:39.5,tx:84.5,ty:37.5,dx:0,dy:-1,name:'Caminho para o bosque'},
 {id:'forest-south',from:'forest',to:'village',x:84.5,y:38.5,tx:84.5,ty:40.5,dx:0,dy:1,name:'Saída para a aldeia'},
 {id:'village-rural',from:'village',to:'rural',x:50.5,y:104.5,tx:48.5,ty:104.5,dx:-1,dy:0,name:'Caminho para as fazendas dos moradores'},
 {id:'rural-east',from:'rural',to:'village',x:49.5,y:104.5,tx:51.5,ty:104.5,dx:1,dy:0,name:'Caminho para a aldeia'},
 {id:'village-south',from:'village',to:'beach',x:87.5,y:126.5,tx:87.5,ty:128.5,dx:0,dy:1,name:'Caminho para a praia'},
 {id:'beach-north',from:'beach',to:'village',x:87.5,y:127.5,tx:87.5,ty:125.5,dx:0,dy:-1,name:'Caminho para a aldeia'}
].map(Object.freeze));
export function buildRegions(options={}){const source=makeMap(options),out={};for(const def of Object.values(REGIONS)){
 const cells=new Uint8Array(def.w*def.h).fill(255),halo=new Map();
 const owns=(x,y)=>regionAt(x,y)===def.id;
 for(let y=def.y;y<def.y+def.h;y++)for(let x=def.x;x<def.x+def.w;x++){if(!owns(x,y))continue;cells[(y-def.y)*def.w+x-def.x]=originalTile(source,x,y);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(!owns(x+dx,y+dy))halo.set((x+dx)+','+(y+dy),originalTile(source,x+dx,y+dy));}
 const map={...def,cells,owns,east:source.east,forest:source.forest,edgeTile(x,y){return owns(x,y)?tile(map,x,y):halo.get(x+','+y)??T.sea;}};out[def.id]=map;
 }return out;}
export function tile(map,x,y){x=Math.floor(x);y=Math.floor(y);return map.owns(x,y)?map.cells[(y-map.y)*map.w+x-map.x]:T.sea;}
export function walkable(map,x,y){return ![T.river,T.sea,T.building,T.tree,T.field].includes(tile(map,x,y));}
export function canStand(map,x,y){return [[-.22,-.22],[.22,-.22],[-.22,.22],[.22,.22]].every(([dx,dy])=>walkable(map,x+dx,y+dy));}
export function pointsFor(id){return [...POINTS.filter(p=>regionAt(p.x,p.y)===id),...PORTALS.filter(p=>p.from===id).map(p=>({...p,portal:true}))];}
export function route(map,start,end){const sx=Math.floor(start.x),sy=Math.floor(start.y),ex=Math.floor(end.x),ey=Math.floor(end.y);if(!walkable(map,sx,sy)||!walkable(map,ex,ey))return null;
 const idx=(x,y)=>(y-map.y)*map.w+x-map.x,prev=new Int32Array(map.cells.length).fill(-1),q=new Int32Array(map.cells.length),a=idx(sx,sy),b=idx(ex,ey);let h=0,t=1;q[0]=a;prev[a]=a;
 while(h<t){const i=q[h++];if(i===b)break;const x=map.x+i%map.w,y=map.y+Math.floor(i/map.w);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(!walkable(map,nx,ny))continue;const j=idx(nx,ny);if(prev[j]!==-1)continue;prev[j]=i;q[t++]=j;}}
 if(prev[b]===-1)return null;const result=[];for(let i=b;;i=prev[i]){result.push({x:map.x+i%map.w+.5,y:map.y+Math.floor(i/map.w)+.5});if(i===a)break;}return result.reverse();}
export function walk(regions,state,dx,dy,allowTransition=true){let {region,x,y}=state;const m=regions[region],steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.12));for(let i=0;i<steps;i++){
 const nx=x+dx/steps,ny=y+dy/steps;
 for(const p of PORTALS){if(!allowTransition||p.from!==region||dx*p.dx+dy*p.dy<=0)continue;
 const aligned=p.dx?Math.abs(y-p.y)<=.7:Math.abs(x-p.x)<=.7;
 const before=p.dx?(x-p.x)*p.dx:(y-p.y)*p.dy,after=p.dx?(nx-p.x)*p.dx:(ny-p.y)*p.dy;
 if(aligned&&before>=-1.2&&after>=-.65&&canStand(regions[p.to],p.tx,p.ty))return {region:p.to,x:p.tx,y:p.ty,transition:p.id};}
 if(canStand(m,nx,y))x=nx;if(canStand(m,x,ny))y=ny;
 }return {region,x,y,transition:null};}
// Each camera rectangle is wholly inside the region, including the L-shaped village.
export function cameraRects(map){return map.id==='village'?[[44,39,136,64],[50,39,130,88]]:map.id==='rural'?[[0,96,44,31],[0,103,50,24]]:[[map.x,map.y,map.w,map.h]];}
export function camera(width,height,map,pos,zoom=1){
 const requested=2.5*zoom,clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const rects=cameraRects(map).filter(([x,y,w,h])=>pos.x>=x&&pos.x<=x+w&&pos.y>=y&&pos.y<=y+h);
 if(!rects.length)throw Error('position outside region');
 const z=Math.max(requested,Math.min(...rects.map(([x,y,w,h])=>Math.max(width/(w*TILE),height/(h*TILE)))));
 const vw=width/(TILE*z),vh=height/(TILE*z),candidates=[];
 for(const [x,y,w,h] of rects){
  if(vw>w+1e-8||vh>h+1e-8)continue;
  const left=clamp(pos.x-vw/2,x,x+w-vw),top=clamp(pos.y-vh/2,y,y+h-vh);
  candidates.push({z,requested,x:-left*TILE*z,y:-top*TILE*z,score:(left+vw/2-pos.x)**2+(top+vh/2-pos.y)**2});
 }
 candidates.sort((a,b)=>a.score-b.score);
 return candidates[0];
}
export function bounds(map){return map.id==='village'?[[44,39,136,64],[50,103,130,24]]:map.id==='rural'?[[0,96,44,7],[0,103,50,24]]:[[map.x,map.y,map.w,map.h]];}
export const START=Object.freeze({region:'village',x:87.5,y:82.5});
export const FARM_START=Object.freeze({region:'farm',...SPAWN});
