import assert from 'node:assert/strict';
import {buildRegions,route,PORTALS,START,FARM_START,tile} from '../mapa/map-01-5-1/regions.mjs';
import {T} from '../mapa/map-01-5-1/model.mjs';
import {layersFor} from '../mapa/map-01-7b/world-view.mjs';
import {SPECIES} from '../mapa/map-01-7/trees.mjs';
import {FRUIT_SPECIES,canHarvest,harvestRecord,HARVEST_MS} from '../mapa/map-01-9e/orchard.mjs';
import {drawTree,phaseAt,strike,HIT_MS,FALL_MS,IMPACT_MS,STUMP_BREAK_MS} from '../mapa/map-01-9e/trees-drawn.mjs';
import {plantRegions,treeLayers,eligible,nearWater,speciesCounts} from '../mapa/map-01-9f/distribution.mjs';
import {frameMeter} from '../mapa/map-01-9f/inspection.mjs';
let checks=0;const counts={};
for(const opts of [{},{east:true,forest:'restored'}]){
 const base=buildRegions(opts),next=plantRegions(base),again=plantRegions(base),all=new Set();
 for(const [id,m] of Object.entries(next)){
  assert.deepEqual(m.cells,again[id].cells);checks++;
  let added=0;for(let y=m.y;y<m.y+m.h;y++)for(let x=m.x;x<m.x+m.w;x++){
   if(!m.owns(x,y))continue;const before=tile(base[id],x,y),after=tile(m,x,y);
   if(before!==after){assert.equal(before,T.grass);assert.equal(after,T.tree);assert.ok(eligible(base[id],x,y));added++;checks+=3;}
  }
  const trees=treeLayers(layersFor(m),m);assert.deepEqual(trees,treeLayers(layersFor(again[id]),again[id]));checks++;
  for(const a of trees){all.add(a.species);assert.ok(SPECIES.includes(a.species));if(a.species==='willow')assert.ok(nearWater(m,a.cellX,a.cellY));checks++;}
  if(id==='farm'||id==='rural')for(const s of FRUIT_SPECIES){assert.ok(trees.some(a=>a.species===s),id+' missing '+s);checks++;}
  if(id==='beach'||id==='forest')assert.equal(added,0);
  const anchor=id==='farm'?FARM_START:id==='village'?START:PORTALS.find(p=>p.from===id);
  for(const p of PORTALS.filter(p=>p.from===id)){assert.ok(route(m,anchor,p),id+' portal '+p.id);checks++;}
  counts[id]={added,species:speciesCounts(trees)};
 }
 assert.deepEqual([...all].sort(),[...SPECIES].sort());checks++;
}
const c={fillStyle:'',globalAlpha:1,save(){},restore(){},translate(){},scale(){},rotate(){},fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);}};
for(const species of SPECIES)for(const season of ['spring','summer','autumn','winter'])for(const pose of ['front','left','right'])for(let variant=0;variant<3;variant++){
 const a={species,pose,variant,x:100,y:100};for(const stage of ['seed','sapling','young','adult','stump-aged'])assert.equal(drawTree(c,a,season,4,null,0,stage,{mode:'ripe'}),true);
 let rec;for(let i=0;i<3;i++)rec=strike(rec,i*1000,1,'tree');const t=2000+HIT_MS+FALL_MS+IMPACT_MS+1;assert.equal(phaseAt(rec,t).phase,'stump');rec=strike(rec,t,1,'stump');rec=strike(rec,t+HIT_MS+1,1,'stump');assert.equal(phaseAt(rec,t+HIT_MS+1+STUMP_BREAK_MS+1).phase,'removed');
 if(FRUIT_SPECIES.includes(species)){const allowed=season==='summer'||season==='autumn';assert.equal(canHarvest(species,season,'ripe','adult','adult',null),allowed);if(allowed){const at=harvestRecord(species,season,'ripe','adult','adult',null,100);assert.equal(at,100);assert.equal(harvestRecord(species,season,'ripe','adult','adult',at,100+HARVEST_MS),100);}}
 checks+=7;
}
const meter=frameMeter(60);let stats;for(let i=0;i<=120;i++)stats=meter.add(i*16,4)||stats;assert.equal(stats.samples,60);assert.equal(stats.fps,62.5);assert.equal(stats.renderP95,4);
console.log(JSON.stringify({checks,counts,metricUnit:stats}));
