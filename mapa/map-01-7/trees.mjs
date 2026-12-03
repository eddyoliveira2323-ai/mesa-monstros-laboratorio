// MAP-01.7 — official tree atlases, experimental presentation state only.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {tile,canStand,route,PORTALS,START,FARM_START} from '../map-01-5-1/regions.mjs';
import {seed} from '../map-01-1/natural.mjs';
export const SPECIES=Object.freeze(['oak','pine','birch','willow','cherry-ornamental','apple','orange','pear','plum','peach']);
export const LABELS=Object.freeze(['Carvalho','Pinheiro','Bétula','Salgueiro','Cerejeira ornamental','Macieira','Laranjeira','Pereira','Ameixeira','Pessegueiro']);
export const SEASONS=Object.freeze(['spring','summer','autumn','winter']);
export const STAGES=Object.freeze(['seed','sapling','young-spring','young-summer','young-autumn','young-winter','stump-fresh','stump-aged','fallen-log']);
export const FILES=Object.freeze(['trees-atlas.png','fruit-trees-atlas.png','fruit-overlay-atlas.png','tree-lifecycle-atlas.png']);
export const HIT_MS=240,FALL_MS=760,HITS=3;
export function loadAssets(){
 return Promise.all(FILES.map((file,i)=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{const [w,h]=i===3?[432,480]:[192,240];if(img.naturalWidth!==w||img.naturalHeight!==h){reject(Error('Atlas dimensions '+file));return;}resolve(img);};img.onerror=()=>reject(Error('Atlas unavailable '+file));img.src=new URL('./assets/'+file,import.meta.url).href;})));
}
export function atlasRect(species,season,stage='adult'){
 const row=SPECIES.indexOf(species),col=SEASONS.indexOf(season);if(row<0||col<0)return null;
 if(stage==='adult')return {atlas:row<5?0:1,sx:col*48,sy:(row%5)*48};
 if(stage==='young')stage='young-'+season;
 const i=STAGES.indexOf(stage);return i<0?null:{atlas:3,sx:i*48,sy:row*48};
}
export function speciesFor(a,map){
 const x=Math.floor(a.x/TILE),y=Math.ceil(a.y/TILE)-1,n=seed(x,y,701);
 if(map.id==='forest')return SPECIES[n<.35?1:n<.62?0:n<.82?2:n<.95?3:4];
 if(map.id==='farm'||map.id==='rural')return SPECIES[n<.45?0:n<.65?2:5+Math.min(4,Math.floor((n-.65)/.35*5))];
 return SPECIES[n<.38?0:n<.6?2:n<.79?4:n<.92?3:1];
}
export function treeLayers(layers,map){return layers.filter(a=>a.kind==='tree').map(a=>({...a,species:speciesFor(a,map),cellX:Math.floor(a.x/TILE),cellY:Math.ceil(a.y/TILE)-1}));}
export function treeNavigation(original,ground,active,volumes,collision){
 if(volumes||collision)return original;if(!active)return ground;
 const maps={};for(const [id,m] of Object.entries(ground)){const cells=m.cells.slice();for(let y=m.y;y<m.y+m.h;y++)for(let x=m.x;x<m.x+m.w;x++){
  if(!m.owns(x,y)||tile(original[id],x,y)!==T.tree||Math.hypot(x-87,y-74)<=3.1)continue;cells[(y-m.y)*m.w+x-m.x]=T.tree;
 }maps[id]={...m,cells};}return maps;
}
export function phaseAt(record,now){
 if(!record)return {phase:'adult',angle:0,shake:0,hits:0};
 const dt=Math.max(0,now-record.at);
 if(record.hits>=HITS){if(dt>=FALL_MS)return {phase:'stump',angle:0,shake:0,hits:HITS};const p=dt/FALL_MS;return {phase:'fall',angle:record.direction*(Math.PI/2)*p*p,shake:0,hits:HITS};}
 return {phase:dt<HIT_MS?'hit':'adult',angle:0,shake:dt<HIT_MS?Math.sin(dt/HIT_MS*Math.PI*4)*(1-dt/HIT_MS)*1.2:0,hits:record.hits};
}
export function strike(record,now,direction=1){
 const f=phaseAt(record,now);if(f.phase==='hit'||f.phase==='fall'||f.phase==='stump')return record;
 return {hits:f.hits+1,at:now,direction:direction<0?-1:1};
}
export function drawTree(c,a,assets,season,scale,record,now,stage='adult',fruit=true){
 if(!assets||assets.length!==4)return false;
 const span=scale*TILE,ax=span/2,ay=span*46/48,f=phaseAt(record,now);
 const r=(species,stage)=>atlasRect(species,season,stage);
 const draw=(part,x,y,size=span)=>{c.drawImage(assets[part.atlas],part.sx,part.sy,48,48,x-size/2,y-size*46/48,size,size);};
 c.save();c.imageSmoothingEnabled=false;
 if(f.phase==='stump'){
  draw(r(a.species,'stump-fresh'),a.x,a.y);
  draw(r(a.species,'fallen-log'),a.x+record.direction*span*.72,a.y,span);
 }else{
  c.translate(a.x+f.shake,a.y);if(f.phase==='fall')c.rotate(f.angle);
  const part=r(a.species,record?'adult':stage);draw(part,0,0);
  if(part.atlas===1&&fruit&&['summer','autumn'].includes(season)&&stage==='adult'){
   c.drawImage(assets[2],part.sx,part.sy,48,48,-ax,-ay,span,span);
  }
 }
 c.restore();return true;
}
export function findTestTree(map,layers){
 const anchor=map.id==='farm'?FARM_START:map.id==='village'?START:PORTALS.find(p=>p.from===map.id);
 for(const a of layers){
  for(const [dx,dy] of [[0,1],[-1,0],[1,0],[0,-1]]){
   const pos={region:map.id,x:a.cellX+dx+.5,y:a.cellY+dy+.5};
   if(canStand(map,pos.x,pos.y)&&route(map,pos,anchor))return {tree:a,pos};
  }
 }return null;
}
export function nearestTree(layers,pos,records,now,range=2.1){
 return layers.filter(a=>Math.hypot(a.cellX+.5-pos.x,a.cellY+.5-pos.y)<=range&&phaseAt(records.get(a.id),now).phase!=='stump').sort((a,b)=>Math.hypot(a.cellX+.5-pos.x,a.cellY+.5-pos.y)-Math.hypot(b.cellX+.5-pos.x,b.cellY+.5-pos.y))[0]||null;
}
