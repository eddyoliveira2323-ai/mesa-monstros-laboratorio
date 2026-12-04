// MAP-02.4 — enlarged event plaza, same historic oak art.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {tile} from '../map-01-5-1/regions.mjs';
import {OAK as OLD_OAK,plazaShape as oldShape,drawPlazaGround as oldGround,drawPlazaObject as oldDraw,drawHistoricShadow,createOcclusion,occlusionTargets as oldTargets} from '../map-02-2/plaza.mjs';
import {HEIGHT,BOUNDS,GATES,SAMPLES,SHRUBS,FLOWERS,inside,gate,wall,gardenCells,gardenBlocked,elevation,drawGardenGround,drawPlazaObject as gardenDraw} from '../map-02-3/garden.mjs';
export {HEIGHT,BOUNDS,GATES,SAMPLES,SHRUBS,FLOWERS,inside,gate,wall,gardenCells,gardenBlocked,elevation,drawGardenGround,drawHistoricShadow,createOcclusion};
export const OAK=Object.freeze({...OLD_OAK,y:75*TILE,base:75*TILE});
export const FAIR=Object.freeze({x:81,y:83,w:13,h:7});
export const EVENT_SAMPLE=Object.freeze({region:'village',x:87.5,y:86.5});
const item=(id,type,x,y,w=1)=>Object.freeze({id,kind:'plaza',type,x:(x+w/2)*TILE,y:(y+1)*TILE,base:(y+1)*TILE,w:w*TILE,cellX:x,cellY:y,cells:w});
export const FURNITURE=Object.freeze([item('bench-west','bench',78,74,2),item('bench-east','bench',95,74,2),item('bench-stair-left','bench',83,80,2),item('bench-stair-right','bench',90,80,2),item('community-well','well',75,80,2),item('notice-board','board',99,80)]);
export const TEST_POSITIONS=Object.freeze({front:{region:'village',x:87.5,y:82.5},crown:{region:'village',x:87.5,y:65.5},trunk:{region:'village',x:87.5,y:71.5},side:{region:'village',x:97.5,y:75.5}});
export function eventContains(x,y){return x>=FAIR.x&&x<FAIR.x+FAIR.w&&y>=FAIR.y&&y<FAIR.y+FAIR.h;}
export function plazaShape(x,y){
 const e=(cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2;
 return oldShape(x,y)||eventContains(x,y)||Math.min(e(87,78,15,10),e(87.5,85,11,6),e(97,80,5.5,5),e(77,80,5.5,5))<1;
}
export function reservePlaza(original){
 const m=original.village,cells=m.cells.slice();
 for(let y=65;y<=91;y++)for(let x=71;x<=103;x++){
  if(!m.owns(x,y))continue;const i=(y-m.y)*m.w+x-m.x,t=tile(m,x,y);
  if((x===79||x===80)&&(y===78||y===79)&&t===T.building){cells[i]=T.plaza;continue;} // old well only
  if(plazaShape(x+.5,y+.5)&&[T.grass,T.path,T.plaza].includes(t))cells[i]=T.plaza;
 }
 return {...original,village:{...m,cells}};
}
export function reshapeGround(ground,original,enabled=true){return enabled?reservePlaza(ground):ground;}
export function footprint(raised=true){
 const out=[];for(let y=72;y<=74;y++)for(let x=85;x<=89;x++)if(y!==72||x!==85&&x!==89)out.push([x,y]);out.push([84,74],[90,74]);
 for(const a of FURNITURE){for(let dx=0;dx<a.cells;dx++)out.push([a.cellX+dx,a.cellY]);if(a.type==='well')for(let dx=0;dx<a.cells;dx++)out.push([a.cellX+dx,a.cellY-1]);}
 if(raised)out.push(...gardenBlocked());return out;
}
export function plazaNavigation(nav,original,enabled=true,raised=true){
 if(!enabled)return nav;const m=nav.village,o=original.village,cells=m.cells.slice();
 for(let y=70;y<=78;y++)for(let x=83;x<=91;x++)if(Math.hypot(x-87,y-74)<=3.1&&tile(o,x,y)===T.tree)cells[(y-m.y)*m.w+x-m.x]=T.plaza;
 for(const [x,y] of footprint(raised))cells[(y-m.y)*m.w+x-m.x]=T.building;
 return {...nav,village:{...m,cells}};
}
export const plazaLayers=(raised=true)=>[OAK,...FURNITURE,...(raised?SHRUBS:[])];
export function drawPlazaObject(c,a,season,alpha,raised=true){return a.type==='shrub'?gardenDraw(c,a,season,alpha,raised):oldDraw(c,a.type==='oak'&&raised?{...a,y:a.y-HEIGHT}:a,season,alpha);}
export function occlusionTargets(pos,season,raised=true){
 if(pos.region!=='village'||pos.y*TILE>=OAK.base)return {wood:1,back:1,front:1};
 return oldTargets({...pos,y:pos.y+(OLD_OAK.y-OAK.y+(raised?HEIGHT-elevation(pos):0))/TILE},season);
}
// Preserve the ground rendering style and extend its bounds using a translated proxy for the edges.
export function drawPlazaGround(c,map,season,style){
 if(map.id!=='village')return 0;
 let count=oldGround(c,map,season,style);
 // Old artist's ground painter covers x73..102/y65..90. Remaining new edge cells get matching tones.
 for(let y=65;y<=91;y++)for(let x=71;x<=103;x++){
  if(x>=73&&x<=102&&y<=90||tile(map,x,y)!==T.plaza)continue;
  const px=x*TILE,py=y*TILE;c.fillStyle=style==='stone'?'#b0aa96':season==='winter'?'#c7c6b7':'#c1ac80';c.fillRect(px,py,8,8);
  c.fillStyle=style==='stone'?'#938f80':season==='winter'?'#c0bdad':'#bda77c';c.fillRect(px+2,py+5,3,1);count++;
 }
 return count;
}
